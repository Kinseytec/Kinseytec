/* Funções próprias dos sistemas ESG (carregadas pelo index.js do núcleo quando o segmento traz functions/extra.js). */
"use strict";
const {onCall, HttpsError} = require("firebase-functions/v2/https");
module.exports = ({db, logger, ADMINS = [], F}) => {
  /* assistente: a Kim, assistente de IA do sistema (dúvidas sobre telas, cálculos e normas). A chave da API fica no segredo
     ANTHROPIC_API_KEY do Firebase (firebase functions:secrets:set ANTHROPIC_API_KEY); o navegador nunca a vê.
     Recebe o manual do produto, um resumo da tela e as últimas mensagens; só para usuários com acesso; até 150 perguntas
     por pessoa por dia. Sem chave configurada, responde failed-precondition e o sistema usa o manual embutido. */
  const {defineSecret, defineString} = require("firebase-functions/params");
  const ANTHROPIC_API_KEY = defineSecret("ANTHROPIC_API_KEY");
  /* identificador do modelo (o Opus mais recente da Anthropic), informado na publicação: o deploy pergunta uma vez e guarda em functions/.env.<projeto> */
  const ASSISTENTE_MODELO = defineString("ASSISTENTE_MODELO", {description: "Identificador do modelo da Anthropic usado pelo assistente (o Opus mais recente)"});
  const ASSIST_LIMITE_DIA = 150;
  const assistente = onCall({memory: "512MiB", timeoutSeconds: 120, maxInstances: 5, concurrency: 20, cpu: 1, invoker: "public", secrets: [ANTHROPIC_API_KEY]}, async req => {
    if (!req.auth || !req.auth.token.email_verified) throw new HttpsError("unauthenticated", "Entre no sistema.");
    const email = String(req.auth.token.email || "").toLowerCase();
    if (!ADMINS.includes(email)){ const u = await db.doc("users/" + req.auth.uid).get(); if (!u.exists || !u.data().role) throw new HttpsError("permission-denied", "Sem acesso ao sistema."); }
    if (!ANTHROPIC_API_KEY.value()) throw new HttpsError("failed-precondition", "Assistente sem chave configurada.");
    /* limite diário por pessoa */
    const dia = new Date().toISOString().slice(0, 10), uso = db.doc(`assistente_uso/${req.auth.uid}_${dia}`);
    const n = await db.runTransaction(async t => { const d = await t.get(uso), v = (d.exists ? d.data().n : 0) + 1; t.set(uso, {n: v, dia, em: new Date().toISOString()}, {merge: true}); return v; });
    if (n > ASSIST_LIMITE_DIA) throw new HttpsError("resource-exhausted", "Limite diário de perguntas atingido.");
    /* entrada: manual e resumo da tela (texto do próprio sistema) + conversa (só papéis user/assistant, textos curtos) */
    const manual = String(req.data?.manual || "").slice(0, 60000), contexto = String(req.data?.contexto || "").slice(0, 8000);
    const pergunta = String(req.data?.pergunta || "").slice(0, 20000), documento = String(req.data?.documento || "").slice(0, 150000);
    let mensagens = pergunta ? [...(documento ? [{role: "user", content: "DOCUMENTO PARA ANÁLISE:\n" + documento}] : []), {role: "user", content: pergunta}] : (Array.isArray(req.data?.mensagens) ? req.data.mensagens : []).slice(-12)
      .filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
      .map(m => ({role: m.role, content: pergunta ? m.content : m.content.slice(0, 4000)}));
    while (mensagens.length && mensagens[0].role !== "user") mensagens.shift();
    if (!mensagens.length || mensagens[mensagens.length - 1].role !== "user") throw new HttpsError("invalid-argument", "Envie uma pergunta.");
    const {Anthropic} = require("@anthropic-ai/sdk"), client = new Anthropic({apiKey: ANTHROPIC_API_KEY.value()});
    try{
      const r = await client.beta.messages.create({
        model: ASSISTENTE_MODELO.value(), max_tokens: 8000,
        betas: ["server-side-fallback-2026-07-01"], fallbacks: "default",   /* recusa de segurança: outro modelo responde no mesmo pedido */
        output_config: {effort: pergunta ? "medium" : "low"},                 /* chat: direto; leitura de documentos e textos: mais cuidado */
        system: [{type: "text", text: manual, cache_control: {type: "ephemeral"}}, {type: "text", text: "RESUMO DA TELA ATUAL:\n" + contexto}],
        messages: mensagens});
      if (r.stop_reason === "refusal") return {texto: "Não posso responder essa pergunta assim. Tente reformular.", recusa: true};
      const texto = r.content.filter(b => b.type === "text").map(b => b.text).join("\n").trim();
      return {texto: texto || "Não consegui formular uma resposta. Tente perguntar de outro jeito.", truncado: r.stop_reason === "max_tokens"};
    }catch(e){
      if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError){ logger.error("assistente: chave", e.status); throw new HttpsError("failed-precondition", "Chave do assistente inválida."); }
      if (e instanceof Anthropic.RateLimitError) throw new HttpsError("resource-exhausted", "Muitas perguntas agora; tente em instantes.");
      if (e instanceof Anthropic.BadRequestError){ logger.error("assistente: pedido", e.message); throw new HttpsError("invalid-argument", "Pergunta não aceita."); }
      if (e instanceof Anthropic.APIConnectionError){ logger.error("assistente: conexão", e.message); throw new HttpsError("unavailable", "Sem conexão com a IA."); }
      if (e instanceof Anthropic.APIError){ logger.error("assistente: API", e.status, e.message); throw new HttpsError("unavailable", "IA indisponível no momento."); }
      throw e;
    }
  });
  /* monitorarAreas: todo dia às 7h10, para cada cliente e cada área de projeto de carbono já analisada, consulta os alertas
     DETER (INPE/TerraBrasilis, Amazônia e Cerrado) publicados depois da última verificação e grava em areas[i].mon, para o
     sistema mostrar o alerta e a red flag. Base pública; nenhum dado do cliente sai do Firebase (só o polígono vai na consulta). */
  const DETER = {"Amazônia": ["deter-amz:deter_amz", "geom"], "Cerrado": ["deter-cerrado-nb:deter_cerrado", "st_multi"]};
  async function alertasNovos(area, desde){ const w = DETER[area?.an?.bioma]; if (!w || !Array.isArray(area.poly) || !area.poly.length) return null;
    const anel = a => { const p = a.length > 120 ? Array.from({length: 120}, (_, i) => a[Math.floor(i * a.length / 120)]) : a.slice(); const f = p[0], l = p[p.length - 1]; if (f[0] !== l[0] || f[1] !== l[1]) p.push(f); return p.map(x => `${(+x[0]).toFixed(5)} ${(+x[1]).toFixed(5)}`).join(","); };
    const geo = area.poly.length === 1 ? `POLYGON((${anel(area.poly[0])}))` : `MULTIPOLYGON(${area.poly.map(a => `((${anel(a)}))`).join(",")})`;
    const q = new URLSearchParams({service: "WFS", version: "2.0.0", request: "GetFeature", typeNames: w[0], outputFormat: "application/json", count: "200", propertyName: "classname,view_date",
      cql_filter: `INTERSECTS(${w[1]},SRID=4674;${geo}) AND view_date > '${String(desde || "2000-01-01").slice(0, 10)}'`});
    const r = await fetch("https://terrabrasilis.dpi.inpe.br/geoserver/ows?" + q); if (!r.ok) throw new Error("INPE " + r.status); const t = await r.text(); if (t.startsWith("<")) throw new Error("INPE recusou a consulta");
    return (JSON.parse(t).features || []).map(f => ({c: f.properties.classname, d: f.properties.view_date})).sort((a, b) => String(b.d).localeCompare(String(a.d))); }
  async function monitorarAreas(){ let n = 0, novos = 0; const erros = [];
    const docs = await db.collection("config").get();
    for (const doc of docs.docs){ if (!/^esg_carbono(__|$)/.test(doc.id)) continue; const D = doc.data(), A = D.areas || {}, mud = {};
      for (const [i, area] of Object.entries(A)){ if (!area || !area.an) continue; n++;
        try{ const desde = (area.mon && area.mon.ult) || area.an.deterUlt || "2000-01-01", L = await alertasNovos(area, desde); if (!L) continue;
          mud[i] = {...area, mon: {em: new Date().toISOString(), desde, novos: L.length, ult: L[0]?.d || desde, lista: L.slice(0, 20), auto: true}}; novos += L.length; }
        catch(e){ erros.push(doc.id + "/" + i + ": " + e.message); } }
      if (Object.keys(mud).length) await doc.ref.set({areas: {...A, ...mud}}, {merge: true}); }
    logger.info("monitorarAreas", {areas: n, novos, erros: erros.length}); return {areas: n, novos, erros: erros.slice(0, 10)}; }
  const {onSchedule} = require("firebase-functions/v2/scheduler");
  const monitorarAreasDiario = onSchedule({schedule: "10 7 * * *", timeZone: "America/Sao_Paulo", memory: "512MiB", timeoutSeconds: 540}, () => monitorarAreas());

  /* monitorarESG: todo dia às 6h50 (depois da atualização das listas oficiais, às 6h30), para cada cliente ESG cruza o CNPJ da
     empresa e os dos fornecedores com as listas oficiais guardadas no Firebase (MTE, CEIS, CNEP, IBAMA; mesmos formatos do
     sistema: blocos por prefixo ou um documento por registro) e grava em esg_empresa.monit.servidor. Nada sai do Firebase. */
  async function listasMeta(){ const q = await db.collection("listas").where("meta", "==", true).get(); return Object.fromEntries(q.docs.map(d => [d.data().base, d.data()])); }
  async function buscarListas(M, keys){ const out = [], cache = new Map();
    const blocos = Object.entries(M).filter(([, m]) => m.formato === "blocos");
    for (const [b, m] of blocos) for (const k of keys){ const id = b + "__" + k.slice(0, 3); if (!cache.has(id)){ const d = await db.collection("listas").doc(id).get(); cache.set(id, d.exists ? d.data() : null); }
      const x = cache.get(id); if (x && x.v === m.versao && x.r && x.r[k]) out.push({base: b, k, n: x.r[k][0], i: x.r[k][1]}); }
    if (Object.values(M).some(m => m.formato !== "blocos")) for (let i = 0; i < keys.length; i += 30){ const q = await db.collection("listas").where("k", "in", keys.slice(i, i + 30)).get();
      q.docs.forEach(d => { const x = d.data(); if (M[x.base] && M[x.base].formato !== "blocos" && x.v === M[x.base].versao) out.push(x); }); }
    return out; }
  const ROT = {lista_suja: "Cadastro de Empregadores (trabalho análogo ao de escravo, MTE)", ceis: "CEIS (CGU)", cnep: "CNEP (CGU)", ibama: "Áreas embargadas (IBAMA)", propria: "lista restritiva própria"};
  async function monitorarESG(){ const M = await listasMeta(), res = {clientes: 0, achados: 0, erros: []};
    if (!Object.keys(M).length){ logger.info("monitorarESG: sem listas carregadas"); return {...res, aviso: "sem listas oficiais carregadas"}; }
    const cfgs = await db.collection("config").get();
    for (const doc of cfgs.docs){ const m = doc.id.match(/^esg_empresa__(.+)$/); if (!m) continue; const cid = m[1], E = doc.data() || {}; res.clientes++;
      try{ const dl = v => String(v || "").replace(/\D/g, ""), alvo = new Map(), emp = dl((E.cad || {}).cnpj);
        if (emp.length === 14) alvo.set(emp, "a empresa avaliada");
        const sup = await db.collection("suppliers").where("clienteId", "==", cid).get();
        sup.docs.forEach(d => { const x = d.data(), c = dl(x.doc); if (c.length === 14 && !alvo.has(c)) alvo.set(c, `fornecedor ${x.nome || ""} (${x.nivel || ""})`); });
        const ach = alvo.size ? await buscarListas(M, [...alvo.keys()]) : [];
        const itens = ach.map(x => ({nivel: "alto", area: alvo.get(x.k) === "a empresa avaliada" ? "Empresa" : "Cadeia", txt: `${alvo.get(x.k) === "a empresa avaliada" ? "Empresa" : alvo.get(x.k)} na lista ${ROT[x.base] || x.base}${x.i ? ` (${String(x.i).slice(0, 80)})` : ""}`}));
        res.achados += itens.length;
        await doc.ref.set({monit: {...(E.monit || {}), servidor: {em: new Date().toISOString(), itens, alvos: alvo.size, listas: Object.keys(M)}}}, {merge: true}); }
      catch(e){ res.erros.push(cid + ": " + e.message); } }
    logger.info("monitorarESG", res); return res; }
  const monitorarESGDiario = onSchedule({schedule: "50 6 * * *", timeZone: "America/Sao_Paulo", memory: "512MiB", timeoutSeconds: 540}, () => monitorarESG());

  /* leadESG: contato deixado na página pública diagnostico.html (sem login). Valida e limita (até 300 por dia no total);
     leadsESG: lista os leads para o administrador. Só nome, empresa, e-mail, WhatsApp, CNPJ, setor e o resultado preliminar. */
  const corta = (v, n) => String(v ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);
  const leadESG = onCall({memory: "256MiB", timeoutSeconds: 30, maxInstances: 3, invoker: "public"}, async req => {
    const d = req.data || {}, email = corta(d.email, 160).toLowerCase();
    if (!corta(d.nome, 120) || !corta(d.empresa, 160) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new HttpsError("invalid-argument", "Preencha nome, empresa e e-mail.");
    const dia = new Date().toISOString().slice(0, 10), cont = db.doc("leads_esg_uso/" + dia);
    const n = await db.runTransaction(async t => { const x = await t.get(cont), v = (x.exists ? x.data().n : 0) + 1; t.set(cont, {n: v, dia}, {merge: true}); return v; });
    if (n > 300) throw new HttpsError("resource-exhausted", "Muitos envios hoje; tente amanhã.");
    const P = d.pilares && typeof d.pilares === "object" ? {E: +d.pilares.E || 0, S: +d.pilares.S || 0, G: +d.pilares.G || 0} : null;
    await db.collection("leads_esg").add({em: new Date().toISOString(), nome: corta(d.nome, 120), empresa: corta(d.empresa, 160), email, whats: corta(d.whats, 30), cnpj: corta(d.cnpj, 20), setor: corta(d.setor, 60),
      nota: Number.isFinite(+d.nota) ? Math.max(0, Math.min(100, Math.round(+d.nota))) : null, pilares: P, riscos: (Array.isArray(d.riscos) ? d.riscos : []).slice(0, 12).map(x => corta(x, 120)), origem: "diagnostico.html"});
    return {ok: true}; });
  const leadsESG = onCall({memory: "256MiB", timeoutSeconds: 30, maxInstances: 3, invoker: "public"}, async req => {
    if (!req.auth || !req.auth.token.email_verified) throw new HttpsError("unauthenticated", "Entre no sistema.");
    const email = String(req.auth.token.email || "").toLowerCase(); let ok = ADMINS.includes(email); if (!ok){ const u = await db.doc("users/" + req.auth.uid).get(); ok = u.exists && u.data().role === "admin"; }
    if (!ok) throw new HttpsError("permission-denied", "Só o administrador vê os leads.");
    const q = await db.collection("leads_esg").orderBy("em", "desc").limit(300).get(); return {leads: q.docs.map(x => x.data())}; });

  /* comparaveisESG: todo dia 5 às 5h20, companhias abertas da CVM (cadastro, FCA e DFP: receita, EBIT, D&A, dívida, caixa, PL,
     ações) com preço público → EV, EBITDA e receita por empresa em cotacoes/comparaveis (mesma base do M&A). */
  const numBR = v => { const n = parseFloat(String(v ?? "").replace(",", ".")); return isFinite(n) ? n : null; };
  const tab = L => { const h = L[0].map(x => x.trim()); return L.slice(1).filter(r => r.length > 2).map(r => Object.fromEntries(h.map((k, i) => [k, r[i]]))); };
  const csvLat = async (buf, nome) => F.csvLinhas(new TextDecoder("latin1").decode(await F.zipBytes(buf, nome)));
  async function comparaveis(){ if (!F) throw new Error("fontes indisponíveis");
    const B = "https://dados.cvm.gov.br/dados/CIA_ABERTA", ano0 = new Date().getFullYear() - 1, ano1 = new Date().getFullYear();
    const cad = tab(F.csvLinhas(new TextDecoder("latin1").decode(await (await F.pega(`${B}/CAD/DADOS/cad_cia_aberta.csv`)).arrayBuffer()), ";")).filter(c => c.SIT === "ATIVO");
    let ano = ano0, dfp = null; for (; ano >= ano0 - 1 && !dfp; ano--){ try{ dfp = await (await F.pega(`${B}/DOC/DFP/DADOS/dfp_cia_aberta_${ano}.zip`, {}, 2)).arrayBuffer(); }catch(e){} } ano++;
    if (!dfp) throw new Error("DFP não encontrada");
    let fca = null; try{ fca = await (await F.pega(`${B}/DOC/FCA/DADOS/fca_cia_aberta_${ano1}.zip`, {}, 2)).arrayBuffer(); }catch(e){}
    const tick = {}; if (fca) tab(await csvLat(fca, `fca_cia_aberta_valor_mobiliario_${ano1}.csv`)).forEach(r => { const t = (r.Codigo_Negociacao || "").trim(); if (/^[A-Z]{4}(3|4|11)$/.test(t) && !tick[r.CNPJ_Companhia]) tick[r.CNPJ_Companhia] = t; });
    const val = {}, put = (c, k, v) => ((val[c] ||= {})[k] = (val[c][k] || 0) + v), esc_ = r => (r.ESCALA_MOEDA || "").toUpperCase() === "MIL" ? 1000 : 1, ult = rows => rows.filter(r => /^.?LTIMO$/i.test(String(r.ORDEM_EXERC || "").trim()));   /* só "ÚLTIMO"; "PENÚLTIMO" é o exercício anterior */
    ult(tab(await csvLat(dfp, `dfp_cia_aberta_DRE_con_${ano}.csv`))).forEach(r => { const v = numBR(r.VL_CONTA) * esc_(r); if (r.CD_CONTA === "3.01") put(r.CNPJ_CIA, "rec", v); if (r.CD_CONTA === "3.05") put(r.CNPJ_CIA, "ebit", v); });
    ult(tab(await csvLat(dfp, `dfp_cia_aberta_DFC_MI_con_${ano}.csv`))).forEach(r => { if (/^6\.01\.01\./.test(r.CD_CONTA) && /deprecia|amortiza|exaust/i.test(r.DS_CONTA)) put(r.CNPJ_CIA, "da", Math.abs(numBR(r.VL_CONTA) * esc_(r))); });
    ult(tab(await csvLat(dfp, `dfp_cia_aberta_BPP_con_${ano}.csv`))).forEach(r => { const v = numBR(r.VL_CONTA) * esc_(r); if (["2.01.04", "2.02.01"].includes(r.CD_CONTA)) put(r.CNPJ_CIA, "div", v); if (r.CD_CONTA === "2.03") put(r.CNPJ_CIA, "pl", v); });
    ult(tab(await csvLat(dfp, `dfp_cia_aberta_BPA_con_${ano}.csv`))).forEach(r => { if (["1.01.01", "1.01.02"].includes(r.CD_CONTA)) put(r.CNPJ_CIA, "caixa", numBR(r.VL_CONTA) * esc_(r)); });
    tab(await csvLat(dfp, `dfp_cia_aberta_composicao_capital_${ano}.csv`)).forEach(r => { const q = numBR(r.QT_ACAO_TOTAL_CAP_INTEGR) - (numBR(r.QT_ACAO_TOTAL_TESOURO) || 0); if (q > 0 && val[r.CNPJ_CIA]) val[r.CNPJ_CIA].acoes = q; });
    const lista = [], erros = [];
    for (const c of cad){ const v = val[c.CNPJ_CIA], t = tick[c.CNPJ_CIA]; if (!v || !t || !(v.rec > 0) || !v.acoes) continue;
      try{ const j = await (await F.pega(`https://query1.finance.yahoo.com/v8/finance/chart/${t}.SA?range=5d&interval=1d`, {}, 1)).json(), pr = j.chart?.result?.[0]?.meta?.regularMarketPrice; if (!(pr > 0)) continue;
        const mcap = pr * v.acoes; lista.push({ticker: t, nome: c.DENOM_COMERC || c.DENOM_SOCIAL, setorCVM: c.SETOR_ATIV || "", ev: mcap + (v.div || 0) - (v.caixa || 0), mcap, rec: v.rec, ebitda: (v.ebit || 0) + (v.da || 0), pl: v.pl || 0, data: new Date().toISOString().slice(0, 10)}); }
      catch(e){ erros.push(t + ": " + e.message); }
      await new Promise(r => setTimeout(r, 250)); if (lista.length >= 400) break; }
    await db.doc("cotacoes/comparaveis").set({em: new Date().toISOString(), ano, fonte: "CVM dados abertos (cadastro, FCA e DFP) e cotação pública", lista, erros: erros.slice(0, 30)});
    logger.info("comparaveisESG", {n: lista.length, erros: erros.length}); return {companhias: lista.length, ano, erros: erros.length}; }
  const comparaveisMensal = onSchedule({schedule: "20 5 5 * *", timeZone: "America/Sao_Paulo", memory: "2GiB", timeoutSeconds: 540}, () => comparaveis());

  /* benchmarkESG: quartis anônimos da nota ESG (e de E, S e G) por setor, por porte e da base toda, a partir dos resumos sem
     identificação (config/esg_resumo__<cliente>); grupo com menos de 3 empresas não é mostrado. */
  const quart = L => { const a = L.filter(v => Number.isFinite(v)).sort((x, y) => x - y); if (a.length < 3) return null; const q = p => { const i = (a.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i); return Math.round(a[lo] + (a[hi] - a[lo]) * (i - lo)); }; return {p25: q(.25), med: q(.5), p75: q(.75)}; };
  async function bench(setor, porte){ const q = await db.collection("config").get(), R = q.docs.filter(d => /^esg_resumo__/.test(d.id)).map(d => d.data()).filter(r => Number.isFinite(r.cons));
    const grupo = L => L.length >= 3 ? {n: L.length, cons: quart(L.map(r => r.cons)), E: quart(L.map(r => r.E)), S: quart(L.map(r => r.S)), G: quart(L.map(r => r.G))} : null;
    return {setor: setor ? grupo(R.filter(r => r.setor === setor)) : null, porte: porte ? grupo(R.filter(r => r.porte === porte)) : null, todos: grupo(R)}; }
  const benchmarkESG = onCall({memory: "256MiB", timeoutSeconds: 60, maxInstances: 3, invoker: "public"}, async req => {
    if (!req.auth || !req.auth.token.email_verified) throw new HttpsError("unauthenticated", "Entre no sistema.");
    return bench(String(req.data?.setor || "").slice(0, 20), String(req.data?.porte || "").slice(0, 10)); });

  /* excluirClienteESG: tira um cliente (ou um exemplo) da base, por inteiro. Cliente real: só sócio (sócios fundadores ou e-mail
     na coleção socios, que só os fundadores alteram). Exemplo: qualquer administrador. Exige o nome digitado e o motivo.
     Antes de apagar, grava um backup JSON completo no Storage (auditoria/backups/…); toda tentativa, aceita ou negada, fica
     na coleção auditoria (que ninguém altera pelo navegador). Os usuários ligados ao cliente perdem o vínculo (sem acesso). */
  const COLS_CLIENTE = ["suppliers", "evidences", "contracts", "pareceres", "operacoes", "prospects", "ativos", "ddbal", "esg_links", "fichas", "fichaFiles", "invites"];
  const CFGS = ["geral", "precos", "relatorio", "relatorio_log", "personalizado", "portal", "consultas", "esg_cadeias", "esg_validacao", "esg_empresa", "esg_mat", "esg_coleta", "esg_ghg", "esg_fin", "esg_docs", "esg_viab", "esg_carbono", "esg_resumo", "esg_partes", "esg_frameworks", "cliente"];
  const normNome = t => String(t || "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ");
  async function ehSocio(email){ if (ADMINS.includes(email)) return true; const d = await db.doc("socios/" + email).get(); return d.exists && d.data().ativo !== false; }
  async function ehAdmin(uid, email){ if (ADMINS.includes(email)) return true; const u = await db.doc("users/" + uid).get(); return u.exists && u.data().role === "admin"; }
  const excluirClienteESG = onCall({memory: "1GiB", timeoutSeconds: 300, maxInstances: 2, invoker: "public"}, async req => {
    if (!req.auth || !req.auth.token.email_verified) throw new HttpsError("unauthenticated", "Entre no sistema.");
    const email = String(req.auth.token.email || "").toLowerCase(), cid = String(req.data?.cid || "").slice(0, 120), motivo = String(req.data?.motivo || "").trim().slice(0, 1000);
    if (!/^[\w-]+$/.test(cid)) throw new HttpsError("invalid-argument", "Cliente inválido.");
    const cref = db.doc("clientes/" + cid), cdoc = await cref.get(); if (!cdoc.exists) throw new HttpsError("not-found", "Cliente não encontrado.");
    const cli = cdoc.data(), exemplo = cli.exemplo === true, aud = db.collection("auditoria"), em = new Date().toISOString();
    const nega = async (msg, por) => { await aud.add({em, acao: "exclusao_negada", cid, cliente: cli.nome || cid, por: email, motivo: `${por}${motivo ? " · motivo informado: " + motivo : ""}`}); logger.warn("exclusão negada", {cid, email, por}); throw new HttpsError("permission-denied", msg); };
    const [admin, socio] = await Promise.all([ehAdmin(req.auth.uid, email), ehSocio(email)]);
    if (!admin) await nega("Só administradores acessam esta função.", "não é administrador");
    if (!exemplo && !socio) await nega("Excluir um cliente da base é exclusivo dos sócios.", "não é sócio");
    if (normNome(req.data?.confirmacao) !== normNome(cli.nome || cid)) throw new HttpsError("failed-precondition", "O nome digitado não confere com o do cliente.");
    if (motivo.length < 8) throw new HttpsError("invalid-argument", "Informe o motivo da exclusão.");
    /* backup completo antes de apagar */
    const backup = {cliente: {id: cid, ...cli}, em, por: email, motivo, colecoes: {}}, refs = [];
    for (const col of COLS_CLIENTE){ const q = await db.collection(col).where("clienteId", "==", cid).get(); backup.colecoes[col] = q.docs.map(d => ({id: d.id, ...d.data()})); q.docs.forEach(d => refs.push(d.ref)); }
    backup.colecoes.config = []; for (const k of CFGS){ const d = await db.doc(`config/${k}__${cid}`).get(); if (d.exists){ backup.colecoes.config.push({id: d.id, ...d.data()}); refs.push(d.ref); } }
    const us = await db.collection("users").where("clienteId", "==", cid).get(); backup.colecoes.users = us.docs.map(d => ({id: d.id, ...d.data()}));
    const caminho = `auditoria/backups/${cid}_${em.replace(/[:.]/g, "-")}.json`;
    try{ const admin2 = require("firebase-admin"); await admin2.storage().bucket().file(caminho).save(JSON.stringify(backup), {contentType: "application/json", resumable: false}); }
    catch(e){ logger.error("backup antes da exclusão", e); throw new HttpsError("internal", "Não foi possível guardar o backup; nada foi excluído."); }
    /* exclusão */
    for (let i = 0; i < refs.length; i += 400){ const b = db.batch(); refs.slice(i, i + 400).forEach(r => b.delete(r)); await b.commit(); }
    for (let i = 0; i < us.docs.length; i += 400){ const b = db.batch(); us.docs.slice(i, i + 400).forEach(d => b.set(d.ref, {clienteId: "", clienteNome: "", desvinculadoEm: em}, {merge: true})); await b.commit(); }
    await cref.delete();
    await aud.add({em, acao: exemplo ? "exemplo_excluido" : "cliente_excluido", cid, cliente: cli.nome || cid, por: email + (socio ? " (sócio)" : ""), motivo, removidos: refs.length + 1, usuariosDesvinculados: us.size, backup: caminho});
    logger.info("cliente excluído", {cid, email, exemplo, removidos: refs.length + 1});
    return {ok: true, removidos: refs.length + 1, usuarios: us.size, backup: caminho}; });

  return {exports: {assistente, monitorarAreas: monitorarAreasDiario, monitorarESG: monitorarESGDiario, leadESG, leadsESG, comparaveisESG: comparaveisMensal, benchmarkESG, excluirClienteESG}, tipos: {areas: monitorarAreas, esg: monitorarESG, comparaveis_esg: comparaveis}, _teste: {alertasNovos, monitorarESG, bench, excluirClienteESG}};
};
