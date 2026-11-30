/* Kinsey Collections · funções próprias do produto (carregadas pelo index.js do núcleo)
   colMercado  : todo dia às 7h10, Banco Central (SGS): índices mensais para os cálculos (IPCA, INPC, IGP-M, IPCA-E,
                 IPCA-15, Selic, CDI, taxa legal) e inadimplência de crédito de pessoas jurídicas; notícias de recuperações
                 judiciais, falências, inadimplência de empresas e FIDCs → cotacoes/col_mercado
   colFidc     : toda segunda às 6h, CVM dados abertos: cadastro de fundos (registro_fundo_classe) e informe mensal de
                 FIDC mais recente → ranking de fundos com direitos creditórios vencidos/inadimplidos, gestoras e
                 administradoras → cotacoes/col_fidc (prospecção automática)
   colProcesso : consulta de processo pelo número CNJ na API pública do DataJud (CNJ): classe, órgão julgador, assuntos e
                 movimentos. Chave pública do CNJ (pode ser trocada pelo segredo DATAJUD_KEY)
   colAtualizar: o administrador dispara colMercado e colFidc na hora
   colPixAviso : endereço para o aviso de pagamento Pix do banco (padrão da API Pix do Banco Central: {pix:[{txid,
                 valor, horario, endToEndId}]}), cadastrado no portal do BTG ou do C6 com o segredo PIX_AVISO_CHAVE na
                 URL (?k=...). Baixa a cobrança pelo identificador (txid), registra a recuperação e o êxito.
   colBoleto   : registro de boleto pela API do banco; depende das credenciais (BTG_CLIENT_ID/SECRET, C6_CLIENT_ID/SECRET e
                 certificado) e do contrato de cobrança da conta PJ. Até lá, a linha digitável vem do internet banking.
   Só fontes públicas; nenhum dado de cliente ou devedor sai do Firebase (no DataJud vai apenas o número do processo). */
"use strict";
const {onCall, onRequest, HttpsError} = require("firebase-functions/v2/https");
const {defineSecret} = require("firebase-functions/params");
const PIX_AVISO = defineSecret("PIX_AVISO_CHAVE");
const DATAJUD_PUB = "cDZHYzlZa0JadVREZDJCendQbXY6SkJlTzNjLV9TRENyQk1RdnFKZGRQdw==";
module.exports = ({db, logger, onSchedule, F}) => {
  const SGS = {IPCA:433, INPC:188, IGPM:189, IPCAE:10764, IPCA15:7478, SELIC:4390, CDI:4391, TAXALEGAL:29543};
  const INAD = {total:21082, pj:21083, pf:21084, livresPJ:21086};
  const br = d => d.toLocaleDateString("pt-BR", {timeZone:"America/Sao_Paulo"});
  async function serie(cod, anos){ const ini = new Date(); ini.setFullYear(ini.getFullYear() - anos);
    const j = await (await F.pega(`https://api.bcb.gov.br/dados/serie/bcdata.sgs.${cod}/dados?formato=json&dataInicial=${br(ini)}&dataFinal=${br(new Date())}`)).json(), m = {};
    j.forEach(x => { const [d, mm, y] = String(x.data).split("/"); const v = parseFloat(String(x.valor).replace(",", ".")); if (isFinite(v)) m[`${y}-${mm}`] = v; }); return m; }
  async function rss(q, n = 6){
    const x = await (await F.pega(`https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=pt-BR&gl=BR&ceid=BR:pt-419`)).text();
    return [...x.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, n).map(m => { const g = t => (m[1].match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)) || [])[1] || "";
      const fonte = F.txt(g("source")); return {titulo:F.txt(g("title").replace(/<!\[CDATA\[|\]\]>/g, "")).replace(" - " + fonte, ""), url:F.txt(g("link")), fonte, data:new Date(g("pubDate") || Date.now()).toISOString().slice(0, 10), tema:q}; });
  }
  async function gravarMercado(){
    const erros = [], series = {}, inad = {}, tenta = async (k, f) => { try{ return await f(); }catch(e){ erros.push(k + ": " + e.message); return null; } };
    for (const [k, c] of Object.entries(SGS)){ const m = await tenta(k, () => serie(c, 12)); if (m) series[k] = m; }
    for (const [k, c] of Object.entries(INAD)){ const m = await tenta("inad_" + k, () => serie(c, 3)); if (m) inad[k] = m; }
    const temas = ["recuperação judicial pedido empresa", "pedido de falência empresa", "inadimplência empresas Serasa", "FIDC direitos creditórios inadimplência", "hospitais atraso pagamento fornecedores"];
    const noticias = []; for (const q of temas){ const L = await tenta("noticias", () => rss(q, 6)); if (L) noticias.push(...L); }
    await db.doc("cotacoes/col_mercado").set({em:new Date().toISOString(), fonte:"Banco Central do Brasil (SGS) e notícias públicas", series, inad, noticias:noticias.slice(0, 30), erros});
    logger.info("col_mercado", {series:Object.keys(series).length, noticias:noticias.length, erros}); return {series:Object.keys(series).length, noticias:noticias.length, erros};
  }
  /* ---------------- CVM ---------------- */
  const CVM = "https://dados.cvm.gov.br/dados/";
  const latin = b => new TextDecoder("latin1").decode(b);
  const tabela = t => { const L = F.csvLinhas(t), H = (L[0] || []).map(h => h.trim().toUpperCase()); return {H, L:L.slice(1), ix:k => H.indexOf(k)}; };
  async function gravarFidc(){
    const buf = await (await F.pega(CVM + "FI/CAD/DADOS/registro_fundo_classe.zip")).arrayBuffer();
    const RF = tabela(latin(await F.zipBytes(buf, "registro_fundo.csv"))), fundos = new Map();
    RF.L.forEach(r => { if (!/FIDC/i.test(r[RF.ix("TIPO_FUNDO")] || "") || /cancel/i.test(r[RF.ix("SITUACAO")] || "")) return;
      fundos.set((r[RF.ix("CNPJ_FUNDO")] || "").replace(/\D/g, ""), {cnpj:r[RF.ix("CNPJ_FUNDO")], nome:r[RF.ix("DENOMINACAO_SOCIAL")], admin:r[RF.ix("ADMINISTRADOR")], cnpjAdmin:r[RF.ix("CNPJ_ADMINISTRADOR")], gestor:r[RF.ix("GESTOR")], cnpjGestor:r[RF.ix("CPF_CNPJ_GESTOR")], pl:parseFloat(r[RF.ix("PATRIMONIO_LIQUIDO")]) || 0}); });
    /* informe mensal: o mais recente disponível (até 4 meses atrás) */
    let inf = null, comp = "";
    for (let k = 1; k <= 4 && !inf; k++){ const d = new Date(); d.setMonth(d.getMonth() - k); const ym = d.toISOString().slice(0, 7).replace("-", "");
      try{ const b = await (await F.pega(`${CVM}FIDC/DOC/INF_MENSAL/DADOS/inf_mensal_fidc_${ym}.zip`, {}, 1)).arrayBuffer(); if (b.byteLength > 1000){ inf = tabela(latin(await F.zipBytes(b, `inf_mensal_fidc_tab_I_${ym}.csv`))); comp = ym; } }catch(e){} }
    const venc = [], VK = ["TAB_I2A2_VL_CRED_VENC_INAD", "TAB_I2A3_VL_CRED_INAD", "TAB_I2A5_VL_CRED_VENCIDO_PENDENTE", "TAB_I2A6_VL_CRED_EMP_RECUP", "TAB_I2A8_VL_CRED_ACAO_JUDIC", "TAB_I2B2_VL_CRED_VENC_INAD", "TAB_I2B3_VL_CRED_INAD"];
    if (inf){ const c = inf.ix("CNPJ_FUNDO_CLASSE") >= 0 ? inf.ix("CNPJ_FUNDO_CLASSE") : inf.ix("CNPJ_FUNDO"), ks = VK.map(inf.ix).filter(i => i >= 0);
      inf.L.forEach(r => { const v = ks.reduce((a, i) => a + (parseFloat(r[i]) || 0), 0); if (v <= 0) return; const cn = (r[c] || "").replace(/\D/g, ""), f = fundos.get(cn) || {};
        venc.push({cnpj:r[c], nome:r[inf.ix("DENOM_SOCIAL")] || f.nome, admin:r[inf.ix("ADMIN")] || f.admin, gestor:f.gestor || "", cnpjGestor:f.cnpjGestor || "", carteira:parseFloat(r[inf.ix("TAB_I2_VL_CARTEIRA")]) || 0, vencido:v}); }); }
    const ag = k => { const m = new Map(); fundos.forEach(f => { const n = f[k]; if (!n) return; const x = m.get(n) || {nome:n, cnpj:f[k === "admin" ? "cnpjAdmin" : "cnpjGestor"], n:0, pl:0}; x.n++; x.pl += f.pl; m.set(n, x); }); return [...m.values()].sort((a, b) => b.pl - a.pl).slice(0, 60); };
    const out = {em:new Date().toISOString(), fonte:"CVM · dados abertos", competencia:comp, nFidc:fundos.size, fundos:venc.sort((a, b) => b.vencido - a.vencido).slice(0, 200), gestoras:ag("gestor"), administradoras:ag("admin")};
    await db.doc("cotacoes/col_fidc").set(out); logger.info("col_fidc", {fidc:fundos.size, vencidos:venc.length, comp}); return {fidc:fundos.size, fundos:out.fundos.length, competencia:comp};
  }
  /* ---------------- DataJud ---------------- */
  const TRIB = {"8.26":"tjsp", "8.19":"tjrj", "8.13":"tjmg", "8.16":"tjpr", "8.24":"tjsc", "8.21":"tjrs", "8.05":"tjba", "8.09":"tjgo", "8.07":"tjdft", "8.04":"tjam", "8.06":"tjce", "8.17":"tjpe", "8.08":"tjes", "8.11":"tjmt", "8.12":"tjms", "8.14":"tjpa", "8.10":"tjma", "8.15":"tjpb", "8.18":"tjpi", "8.20":"tjrn", "8.22":"tjro", "8.23":"tjrr", "8.25":"tjse", "8.27":"tjto", "8.01":"tjac", "8.02":"tjal", "8.03":"tjap", "4.01":"trf1", "4.02":"trf2", "4.03":"trf3", "4.04":"trf4", "4.05":"trf5", "4.06":"trf6"};
  async function processo(cnj){
    const m = String(cnj || "").match(/(\d{7})-?(\d{2})\.?(\d{4})\.?(\d)\.?(\d{2})\.?(\d{4})/); if (!m) throw new HttpsError("invalid-argument", "Número CNJ inválido");
    const alias = TRIB[`${m[4]}.${m[5]}`]; if (!alias) throw new HttpsError("failed-precondition", "Tribunal ainda não mapeado para o DataJud");
    const r = await F.pega(`https://api-publica.datajud.cnj.jus.br/api_publica_${alias}/_search`, {method:"POST", headers:{"Authorization":"APIKey " + (process.env.DATAJUD_KEY || DATAJUD_PUB), "Content-Type":"application/json"}, body:JSON.stringify({query:{match:{numeroProcesso:m.slice(1).join("")}}})});
    const j = await r.json(), h = j.hits?.hits?.[0]?._source; if (!h) return {achou:false, tribunal:alias.toUpperCase()};
    return {achou:true, tribunal:alias.toUpperCase(), numero:h.numeroProcesso, classe:h.classe?.nome, orgao:h.orgaoJulgador?.nome, ajuizamento:h.dataAjuizamento, assuntos:(h.assuntos || []).map(a => a.nome).filter(Boolean), grau:h.grau,
      atualizado:h.dataHoraUltimaAtualizacao, movimentos:(h.movimentos || []).map(x => ({d:x.dataHora, t:[x.nome, ...(x.complementosTabelados || []).map(c => c.nome)].filter(Boolean).join(" · ")})).sort((a, b) => String(b.d).localeCompare(a.d)).slice(0, 40)};
  }
  /* ---------------- aviso de pagamento Pix ---------------- */
  async function baixaPix(p){
    const txid = String(p.txid || "").trim(); if (!txid) return {ok:false, motivo:"sem txid"};
    const q = await db.collection("cobranca").where("tipo", "==", "cob").where("txid", "==", txid).limit(1).get(); if (q.empty) return {ok:false, motivo:"txid desconhecido"};
    const d = q.docs[0], cb = d.data(); if (cb.status === "paga") return {ok:true, repetido:true};
    const valor = parseFloat(p.valor) || cb.valor, data = String(p.horario || new Date().toISOString()).slice(0, 10);
    const op = cb.opId ? (await db.doc("cobranca/" + cb.opId).get()).data() || {} : {}, taxa = +op.taxa || 0, conta = ((await db.doc("config/col_banco__" + cb.clienteId).get()).data()?.contas || []).find(c => c.id === cb.contaId) || {}, kin = conta.titular === "kinsey";
    const recId = "rec-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    await db.doc("cobranca/" + recId).set({tipo:"rec", clienteId:cb.clienteId, opId:cb.opId || "", titId:cb.titId || "", devedorNome:cb.devedorNome || "", data, valor, taxa, taxaValor:valor * taxa / 100, recebidoEm:kin ? data : "", forma:"acordo", litigio:false, profs:op.profs || [], origem:op.origem || "", cobrancaId:d.id, obs:"Baixa automática · aviso Pix " + (p.endToEndId || ""), criadoEm:new Date().toISOString(), criadoPor:"aviso Pix"});
    await d.ref.set({status:"paga", valorPago:valor, pagoEm:data, origemBaixa:"aviso Pix", endToEndId:p.endToEndId || "", taxa, recId, repasseStatus:kin ? "a_repassar" : "faturar"}, {merge:true});
    if (cb.titId){ const tr = db.doc("cobranca/" + cb.titId), t = (await tr.get()).data(); if (t){ const pg = [...(t.pagamentos || []), {data, valor}]; await tr.set({pagamentos:pg}, {merge:true}); } }
    return {ok:true};
  }
  return {exports:{
    colPixAviso:onRequest({memory:"256MiB", timeoutSeconds:60, maxInstances:3, secrets:[PIX_AVISO]}, async (req, res) => {
      const chave = PIX_AVISO.value(); if (!chave || req.query.k !== chave){ res.status(403).send("chave inválida"); return; }
      if (req.method !== "POST"){ res.status(200).send("ok"); return; }   /* validação do cadastro do endereço pelo banco */
      const L = Array.isArray(req.body?.pix) ? req.body.pix : []; const out = [];
      for (const p of L){ try{ out.push(await baixaPix(p)); }catch(e){ logger.error("colPixAviso", e); out.push({ok:false}); } }
      logger.info("colPixAviso", {itens:L.length, out}); res.status(200).json({recebidos:L.length}); }),
    colBoleto:onCall({memory:"256MiB", timeoutSeconds:60}, async req => { if (!req.auth) throw new HttpsError("unauthenticated", "Entre no sistema");
      throw new HttpsError("failed-precondition", "Integração de boleto ainda não configurada: cadastre as credenciais da API do banco (conta PJ) e o contrato de cobrança. Enquanto isso, informe a linha digitável do internet banking."); }),
    colMercado:onSchedule({schedule:"10 7 * * *", timeZone:"America/Sao_Paulo", memory:"512MiB", timeoutSeconds:300}, () => gravarMercado()),
    colFidc:onSchedule({schedule:"0 6 * * 1", timeZone:"America/Sao_Paulo", memory:"2GiB", timeoutSeconds:540}, () => gravarFidc()),
    colProcesso:onCall({memory:"256MiB", timeoutSeconds:60, maxInstances:5}, async req => { if (!req.auth) throw new HttpsError("unauthenticated", "Entre no sistema"); return processo(req.data?.cnj); }),
    colAtualizar:onCall({memory:"2GiB", timeoutSeconds:540}, async req => { if (!req.auth) throw new HttpsError("unauthenticated", "Entre no sistema");
      const e = String(req.auth.token?.email || "").toLowerCase(), u = await db.doc("users/" + req.auth.uid).get().catch(() => null);
      if (!(["ia@kinsey.com.br", "newton.kao@gmail.com"].includes(e) && req.auth.token?.email_verified) && !(u?.exists && u.data().role === "admin")) throw new HttpsError("permission-denied", "Só o administrador");
      const o = {}; if (req.data?.tipo !== "fidc") o.mercado = await gravarMercado(); if (req.data?.tipo !== "mercado") o.fidc = await gravarFidc(); return o; })
  }};
};
