/* KinseyTec – Reforma Tributária · notícias automáticas pelo GitHub Actions (workflow "Notícias da reforma").
   Roda a mesma rotina da função agendada rtNoticias (Google Notícias, RSS público) e grava o resultado em
   cotacoes/rt_noticias no Firestore do projeto, pela API REST, com o acesso temporário da conta de publicação
   (gcloud auth print-access-token). Serve enquanto as funções do Firebase não puderem ser publicadas no projeto e
   continua valendo depois como reserva (gravar de novo o mesmo documento não causa problema).
   Uso: node ferramentas/noticias_ci.js <projeto> <pasta das funções montadas> [--seco]
   Sem bibliotecas externas: os módulos do Firebase usados pelas funções são substituídos por versões mínimas. */
"use strict";
const Module = require("module"), path = require("path"), {execSync} = require("child_process");
const [, , PROJ, DIR, SECO] = process.argv;
if (!PROJ || !DIR){ console.error("uso: node ferramentas/noticias_ci.js <projeto> <pasta das funções>"); process.exit(2); }

/* módulos do Firebase trocados por versões mínimas: só a rotina de notícias é executada */
const nada = () => ({});
const STUB = {"firebase-functions/v2/firestore":{onDocumentWritten:nada}, "firebase-functions/v2/https":{onCall:nada, HttpsError:class extends Error{}},
  "firebase-functions/params":{defineSecret:() => ({value:() => ""})}};
const orig = Module._load; Module._load = function(req, ...r){ return STUB[req] || orig.call(this, req, ...r); };

/* Firestore pela API REST */
const val = v => v === null || v === undefined ? {nullValue:null} : typeof v === "boolean" ? {booleanValue:v} : typeof v === "number" ? (Number.isInteger(v) ? {integerValue:String(v)} : {doubleValue:v})
  : typeof v === "string" ? {stringValue:v} : Array.isArray(v) ? {arrayValue:{values:v.map(val)}} : {mapValue:{fields:Object.fromEntries(Object.entries(v).map(([k, x]) => [k, val(x)]))}};
async function gravar(caminho, obj){
  if (SECO){ console.log("[seco]", caminho, JSON.stringify(obj).slice(0, 400)); return; }
  const tk = execSync("gcloud auth print-access-token", {encoding:"utf8"}).trim();
  const u = `https://firestore.googleapis.com/v1/projects/${PROJ}/databases/(default)/documents/${caminho}`;
  const r = await fetch(u, {method:"PATCH", headers:{Authorization:"Bearer " + tk, "Content-Type":"application/json"}, body:JSON.stringify({fields:val(obj).mapValue.fields})});
  if (!r.ok) throw new Error(`Firestore respondeu ${r.status}: ${(await r.text()).slice(0, 300)}`); }
const db = {doc:c => ({set:o => gravar(c, o), get:async () => ({exists:false, data:() => ({})})})};

(async () => {
  const F = require(path.resolve(DIR, "fontes.js")), extra = require(path.resolve(DIR, "extra.js"));
  const X = extra({db, logger:{info:(...a) => console.log(...a), warn:(...a) => console.warn(...a)}, onSchedule:nada, F});
  const r = await X._interno.gravarRtNoticias();
  console.log(`Notícias gravadas: ${r.noticias} (alertas: ${r.alertas})`);
  if (!r.noticias) process.exit(1);
})().catch(e => { console.error("::error::" + e.message); process.exit(1); });
