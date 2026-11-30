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

  return {exports: {assistente, monitorarAreas: monitorarAreasDiario}, tipos: {areas: monitorarAreas}, _teste: {alertasNovos}};
};
