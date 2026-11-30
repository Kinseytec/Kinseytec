/* Funções próprias dos sistemas ESG (carregadas pelo index.js do núcleo quando o segmento traz functions/extra.js). */
"use strict";
const {onCall, HttpsError} = require("firebase-functions/v2/https");
module.exports = ({db, logger, ADMINS = []}) => {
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

  return {exports: {assistente, monitorarAreas: monitorarAreasDiario, monitorarESG: monitorarESGDiario, leadESG, leadsESG}, tipos: {areas: monitorarAreas, esg: monitorarESG}, _teste: {alertasNovos, monitorarESG}};
};
