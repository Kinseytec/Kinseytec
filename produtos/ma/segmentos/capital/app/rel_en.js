/* ================= RELATÓRIOS EM INGLÊS =================
   Com o sistema em inglês (botão EN), os relatórios em PDF, PowerPoint e Excel saem em inglês. A tradução acontece no
   momento em que o texto é desenhado: cada parágrafo, título, célula de tabela e caixa de texto passa pelo dicionário
   dos relatórios (REL_EN, frases inteiras com marcadores para números, valores, datas e nomes de empresas) e, se não
   houver tradução, pelo dicionário das telas (trT). Números e valores seguem o padrão inglês (1,234.5; R$ 1.6M; pp).
   Nomes das abas das planilhas não mudam (as fórmulas apontam para elas). */
(() => {
  const ativo = () => typeof LANG !== "undefined" && LANG === "en";
  const DIC = () => window.REL_EN || {};
  /* números, valores, datas e nomes viram marcadores {0}, {1}… (a mesma regra usada para montar o dicionário) */
  const RE = /\d{2}\/\d{2}\/\d{4}|-?R\$ ?-?[\d.,]*\d(?: (?:mi|bi|mil))?|[+-]?\d[\d.,]*(?:\s?(?:%|p\.p\.))?/g;
  const nomes = () => { try{ return (window.KT_RTC ? KT_RTC.empresas() : []).map(x => x.e.nome || x.nome).filter(n => n && n.length > 3).sort((a, b) => b.length - a.length); }catch(e){ return []; } };
  function forma(s){ const tok = []; let t = s; nomes().forEach(n => { for (const v of [n, n.toUpperCase()]) if (t.includes(v)){ t = t.split(v).join("\u0001" + tok.length + "\u0002"); tok.push({k:"E", v}); } });
    t = t.replace(RE, m => { tok.push({k:"N", v:m}); return "\u0001" + (tok.length - 1) + "\u0002"; });
    let i = 0; const ord = []; t = t.replace(/\u0001(\d+)\u0002/g, (m, k) => { ord.push(tok[+k]); return `{${i++}}`; }); return {t, tok:ord}; }
  const num = v => { let s = v.replace(/\s?p\.p\./, " pp"); s = s.replace(/(\d[\d.]*),(\d+)/g, (m, a, b) => a.replace(/\./g, ",") + "." + b).replace(/(\d)\.(\d{3})(?!\d)/g, "$1,$2"); return s.replace(/ mi\b/, "M").replace(/ bi\b/, "B").replace(/ mil\b/, "K"); };
  function tx(s){ if (!ativo() || s == null) return s; const o = String(s), t = o.trim(); if (!t || !/[A-Za-zÀ-ú]{2}/.test(t)) return s; const D = DIC();
    if (D[t] != null) return o.replace(t, D[t]);
    const f = forma(t); if (f.tok.length && D[f.t] != null) return o.replace(t, D[f.t].replace(/\{(\d+)\}/g, (m, k) => { const z = f.tok[+k]; return !z ? "" : z.k === "E" ? z.v : num(z.v); }));
    if (window.__relCap) window.__relCap.set(f.t, t);
    try{ const u = typeof trT === "function" ? trT(t) : t; if (u !== t) return o.replace(t, u); }catch(e){}
    for (const sep of [" · ", ": ", " — "]) if (t.includes(sep)){ const p = t.split(sep), q = p.map(x => tx(x)); if (q.some((x, i) => x !== p[i])) return o.replace(t, q.join(sep)); }
    return s; }
  window.KT_RELEN = {tx, forma, ativo};
  /* PDF */
  if (typeof KTPdf === "function"){ const K = KTPdf; KTPdf = function(){ const P = K.apply(this, arguments); if (P.__en) return P; P.__en = 1;
    const w = (m, i) => { const f = P[m]; if (typeof f !== "function") return; P[m] = function(){ const a = [...arguments]; if (ativo() && typeof a[i] === "string") a[i] = tx(a[i]); return f.apply(this, a); }; };
    w("para", 0); w("h2", 0); w("h1", 1);
    /* linhas que já saíram de uma quebra (parágrafos) não são traduzidas de novo, linha a linha */
    const L = new Set(), wr = P.wrap; P.wrap = function(){ const a = [...arguments]; if (ativo() && typeof a[0] === "string") a[0] = tx(a[0]); const r = wr.apply(this, a); if (ativo()) r.forEach(x => L.add(x)); return r; };
    const tt = P.text; P.text = function(){ const a = [...arguments]; if (ativo() && typeof a[2] === "string" && !L.has(a[2])) a[2] = tx(a[2]); return tt.apply(this, a); };
    const tb = P.table; P.table = function(cols, rows, o){ if (ativo()){ cols = cols.map(c => ({...c, t:tx(c.t)})); rows = rows.map(r => r.map(c => c && typeof c === "object" ? {...c, t:tx(c.t)} : tx(c))); } return tb.call(this, cols, rows, o); };
    const out = P.out; P.out = function(t, f, sk){ return out.call(this, tx(t), tx(f), sk); }; return P; }; }
  /* PowerPoint */
  if (typeof ktPptx === "function"){ const KP = ktPptx; ktPptx = function(slides, title){ if (ativo()) (slides || []).forEach(s => (s.sh || []).forEach(o => (o.p || []).forEach(q => (Array.isArray(q.r) ? q.r : [q]).forEach(r => { if (r && typeof r.t === "string") r.t = tx(r.t); })))); return KP.call(this, slides, ativo() ? tx(title) : title); }; }
  /* Excel: textos das células (as fórmulas e os nomes das abas ficam como estão) */
  if (window.KT_XLSX?.gerar){ const G = KT_XLSX.gerar; KT_XLSX.gerar = function(abas){ if (ativo()) abas = abas.map(a => ({...a, linhas:(a.linhas || []).map(l => (l || []).map(c => typeof c === "string" ? tx(c) : c && typeof c === "object" && typeof c.v === "string" ? {...c, v:tx(c.v)} : c))})); return G.call(this, abas); }; }
  /* nomes dos arquivos em inglês */
  if (typeof rptSave === "function"){ const RS = rptSave; rptSave = function(bytes, name, mime){ if (ativo() && typeof name === "string") name = name.replace(/^Kinsey_diagnostico_reforma_/, "Kinsey_tax_reform_diagnosis_").replace(/^Kinsey_dossie_reforma_/, "Kinsey_tax_reform_dossier_").replace(/^Kinsey_memoria_calculo_reforma_/, "Kinsey_tax_calculation_").replace(/^Kinsey_fluxo_de_caixa_reforma_/, "Kinsey_cash_flow_").replace(/^Kinsey_split_payment_/, "Kinsey_split_payment_").replace(/^Kinsey_treinamento_reforma_tributaria/, "Kinsey_tax_reform_training").replace(/_-_Reforma_Tributaria\./, "_-_Tax_Reform."); return RS.call(this, bytes, name, mime); }; }
})();
