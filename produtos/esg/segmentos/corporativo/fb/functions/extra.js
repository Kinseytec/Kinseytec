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
    let mensagens = (Array.isArray(req.data?.mensagens) ? req.data.mensagens : []).slice(-12)
      .filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
      .map(m => ({role: m.role, content: m.content.slice(0, 4000)}));
    while (mensagens.length && mensagens[0].role !== "user") mensagens.shift();
    if (!mensagens.length || mensagens[mensagens.length - 1].role !== "user") throw new HttpsError("invalid-argument", "Envie uma pergunta.");
    const {Anthropic} = require("@anthropic-ai/sdk"), client = new Anthropic({apiKey: ANTHROPIC_API_KEY.value()});
    try{
      const r = await client.beta.messages.create({
        model: ASSISTENTE_MODELO.value(), max_tokens: 8000,
        betas: ["server-side-fallback-2026-07-01"], fallbacks: "default",   /* recusa de segurança: outro modelo responde no mesmo pedido */
        output_config: {effort: "low"},                                        /* chat de dúvidas: respostas diretas */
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
  return {exports: {assistente}, tipos: {}};
};
