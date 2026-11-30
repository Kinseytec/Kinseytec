/* ================= REFORMA TRIBUTÁRIA · FORNECEDORES, SIMPLES NACIONAL E TIPOS DE CRÉDITO =================
   Aba "5. Fornecedores e Simples" da ficha, alertas no diagnóstico e no dossiê, aba na memória de cálculo e Excel:
   - tipos de crédito (hoje × CBS/IBS) e o que muda em cada um;
   - análise de cada fornecedor das notas e do SPED: regime (Simples, MEI, regime normal, Simples que optou pelo regime
     regular, pessoa física), identificado pelo CRT do XML e pelo CST/CSOSN, com ajuste manual e consulta ao CNPJ;
     tipo de contrato; compras no ano; crédito de hoje (PIS/Cofins no lucro real) e no modelo novo (2027 e 2033);
     crédito perdido e o ganho se o fornecedor optar por recolher CBS e IBS por fora do Simples;
   - fontes, na ordem de preferência: lista de fornecedores ou de transações do cliente (Excel/CSV), notas e SPED de
     compras, balancete analítico (contas do grupo Fornecedores). Com o CNPJ, o regime vem da Receita Federal (Simples,
     MEI, situação); sem o CNPJ, o nome é procurado na base interna, nas notas e nas bases contratadas; o que não for
     identificado entra na "base para identificação", com busca assistida e CNPJ informado pelo consultor;
   - regra (LC 214/2025): comprar de optante do Simples gera crédito limitado ao valor de CBS e IBS pago no regime
     (parcela do DAS); se o fornecedor optar pelo regime regular, o crédito é integral; de pessoa física e de não
     contribuinte não há crédito, salvo créditos presumidos previstos (ex.: produtor rural não contribuinte). */
if (window.KT_RT && window.RT_BASE) (() => {
  const R_ = KT_RT, mi = v => KT_DD.mi(v), miP = R_.miP, pcs = R_.pcs;
  const ehSup = e => !!(e && e.nivel), parP = e => (ehSup(e) ? e.rt?.p : e.p) || {}, infoDe = e => (ehSup(e) ? e.rt?.fornec : e.fornec) || {};
  const TIPOS = [["Insumos e mercadorias para revenda", "PIS/Cofins (lucro real) e ICMS destacado", "Crédito integral da CBS e do IBS pagos na etapa anterior"],
    ["Energia elétrica e comunicação", "PIS/Cofins; ICMS de energia só em parte das atividades", "Crédito integral"], ["Frete e transporte", "PIS/Cofins e ICMS do CT-e", "Crédito integral"],
    ["Serviços tomados", "PIS/Cofins quando o serviço é insumo; sem crédito de ISS", "Crédito integral, inclusive de serviços administrativos e de apoio"], ["Uso e consumo", "Em regra, sem crédito", "Crédito integral, exceto uso e consumo pessoal"],
    ["Ativo imobilizado", "PIS/Cofins pela depreciação; ICMS em 48 meses (CIAP)", "Crédito integral e imediato na aquisição"], ["Aluguel e arrendamento", "PIS/Cofins no lucro real", "Crédito integral quando o locador é contribuinte"],
    ["Importação de bens e serviços", "PIS/Cofins-importação e ICMS", "Crédito da CBS e do IBS pagos na importação"], ["Compras de optantes do Simples Nacional", "PIS/Cofins integral no lucro real; ICMS no percentual informado na nota", "Crédito limitado ao valor de CBS e IBS pago no Simples; integral se o fornecedor recolher CBS e IBS por fora do Simples"],
    ["Compras de MEI", "Sem crédito de ICMS", "Crédito limitado ao valor pago no regime (baixo)"], ["Pessoa física e não contribuinte", "Sem crédito", "Sem crédito, salvo créditos presumidos previstos (ex.: produtor rural não contribuinte)"], ["Bens de uso pessoal e itens vedados", "Sem crédito", "Crédito vedado"]];
  const REGS = [["normal", "Regime normal"], ["simples", "Simples Nacional"], ["regular", "Simples com CBS/IBS por fora (regime regular)"], ["mei", "MEI"], ["pf", "Pessoa física / não contribuinte"], ["ind", "A identificar (tratado como regime normal)"]];
  const CONTR = [["", "—"], ["recorrente", "Fornecimento recorrente"], ["servico", "Serviço contínuo"], ["locacao", "Locação"], ["pontual", "Compra pontual"], ["sem", "Sem contrato"]];
  const impDe = e => (ehSup(e) ? e.rt?.fornImp : e.fornImp) || {}, rfDe = e => (ehSup(e) ? e.rt?.fornRF : e.fornRF) || {}, idDe = e => (ehSup(e) ? e.rt?.fornId : e.fornId) || {};
  const dg = v => String(v ?? "").replace(/\D/g, ""), nrm = t => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/\b(LTDA|S\.?\/?A|EIRELI|ME|EPP|MEI|CIA|COMPANHIA|COMERCIO|INDUSTRIA)\b/g, " ").replace(/[^A-Z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  const fmtCnpj = k => /^\d{14}$/.test(k) ? k.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5") : /^\d{11}$/.test(k) ? k.replace(/^(\d{3})\d{6}(\d{2})$/, "$1.***.***-$2") : "";
  const cnpjOk = d => d.length === 14 && (!window.IMP?.docValido || IMP.docValido(d));
  const regRF = r => r ? (r.mei ? "mei" : r.simples ? "simples" : "normal") : "";
  /* base compartilhada de identificação (nome → CNPJ, CNPJ → regime): só dados públicos, sem indicar de qual cliente veio */
  const BK = "rt_fornbase", LSK = "kinseytec-rt-fornbase";
  function base(){ let l = {}; try{ l = JSON.parse(localStorage.getItem(LSK)) || {}; }catch(er){} const c = S.config?.[BK] || {}; return {nomes:{...(l.nomes || {}), ...(c.nomes || {})}, cnpj:{...(l.cnpj || {}), ...(c.cnpj || {})}}; }
  async function gravarBase(nomes, cnpj){ const b = base(); Object.assign(b.nomes, nomes || {}); Object.assign(b.cnpj, cnpj || {});
    const ks = Object.keys(b.cnpj); if (ks.length > 4000) ks.sort((a, c) => String(b.cnpj[a].em).localeCompare(String(b.cnpj[c].em))).slice(0, ks.length - 4000).forEach(k => delete b.cnpj[k]);
    const kn = Object.keys(b.nomes); if (kn.length > 6000) kn.slice(0, kn.length - 6000).forEach(k => delete b.nomes[k]);
    try{ localStorage.setItem(LSK, JSON.stringify(b)); }catch(er){} try{ S.config = S.config || {}; S.config[BK] = b; await Store.set("config", BK, b); }catch(er){} }

  /* ---------- leitura de planilhas: lista de fornecedores, transações e balancete analítico ---------- */
  const numBR = v => { if (typeof v === "number") return v; let t = String(v ?? "").trim(); if (!t) return NaN; const neg = /^\(.*\)$/.test(t) || /-\s*$/.test(t) || /^-/.test(t); t = t.replace(/[^\d,.-]/g, "").replace(/^-|-$/g, "");
    if (/,\d{1,2}$/.test(t)) t = t.replace(/\./g, "").replace(",", "."); else if (/\.\d{3}(\.|$)/.test(t) && !/\.\d{1,2}$/.test(t)) t = t.replace(/\./g, ""); else t = t.replace(/,/g, ""); const n = parseFloat(t); return isNaN(n) ? NaN : neg ? -n : n; };
  const dataDe = v => { if (typeof v === "number" || /^\d{5}(\.\d+)?$/.test(String(v))){ const n = +v; if (n > 20000 && n < 80000) return new Date(Date.UTC(1899, 11, 30) + n * 864e5); return null; }
    const t = String(v || "").trim(); let m = t.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/); if (m) return new Date(Date.UTC(+m[3] < 100 ? 2000 + +m[3] : +m[3], +m[2] - 1, +m[1]));
    m = t.match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null; };
  async function linhas(f, buf){ buf = buf || await f.arrayBuffer(); if (/\.xlsx$|\.xlsm$/i.test(f.name)) return (await IMP.lerXLSX(buf)).map(r => Array.from(r || [], c => c ?? ""));
    let t = new TextDecoder("utf-8").decode(buf); if (t.includes(String.fromCharCode(65533))) t = new TextDecoder("latin1").decode(buf); const L = t.split(/\r?\n/).filter(l => l.trim()), amostra = L.slice(0, 20).join("\n");
    const sep = (amostra.match(/;/g) || []).length > 3 ? ";" : (amostra.match(/\t/g) || []).length > 3 ? "\t" : (amostra.match(/\|/g) || []).length > 3 ? "|" : ",";
    return L.map(l => { const o = []; let q = false, c = ""; for (const ch of l){ if (ch === '"') q = !q; else if (ch === sep && !q){ o.push(c.trim()); c = ""; } else c += ch; } o.push(c.trim()); return o; }); }
  const COL = {cnpj:/cnpj|cpf|documento|^doc\b|inscri/i, nome:/fornecedor|raz[aã]o|^nome|favorecido|benefici|emitente|prestador|participante/i, valor:/^valor|vl\.? ?(total|pago|l[ií]q)|total|montante|compras|pago/i, data:/^data|dt\.?|emiss|pagamento|compet|lan[cç]amento|vencimento/i, contrato:/contrato|tipo de (contrato|fornec)|modalidade/i, desc:/hist[oó]rico|descri|produto|servi[cç]o|natureza|categoria/i};
  function cabecalho(rows){ for (let i = 0; i < Math.min(rows.length, 20); i++){ const r = rows[i].map(c => String(c || "").trim()), m = {};
      r.forEach((c, j) => { if (!c || c.length > 60) return; for (const k of Object.keys(COL)) if (m[k] == null && COL[k].test(c) && !(k === "valor" && /cnpj|data/i.test(c))){ m[k] = j; break; } });
      if ((m.nome != null || m.cnpj != null) && m.valor != null) return {i, m}; } return null; }
  /* lista de fornecedores ou de transações (pagamentos, notas, contas a pagar) */
  function lerLista(rows, arquivo){ const h = cabecalho(rows); if (!h) return null; const {i, m} = h, A = {}; let n = 0, d0 = null, d1 = null;
    for (const r of rows.slice(i + 1)){ const doc = m.cnpj != null ? dg(r[m.cnpj]) : "", nome = String(m.nome != null ? r[m.nome] : "").trim(), v = numBR(r[m.valor]); if ((!doc && !nome) || !isFinite(v) || /^total/i.test(nome)) continue;
      const d = m.data != null ? dataDe(r[m.data]) : null; if (d){ d0 = !d0 || d < d0 ? d : d0; d1 = !d1 || d > d1 ? d : d1; }
      const k = doc.length === 14 || doc.length === 11 ? doc : "n:" + nrm(nome), x = A[k] = A[k] || {k, cnpj:doc.length === 14 || doc.length === 11 ? doc : "", nome:nome.slice(0, 70), v:0, n:0, contrato:""}; x.v += Math.abs(v); x.n++; n++;
      if (!x.nome && nome) x.nome = nome.slice(0, 70); if (m.contrato != null && r[m.contrato] && !x.contrato) x.contrato = String(r[m.contrato]).slice(0, 40); }
    const itens = Object.values(A).sort((a, b) => b.v - a.v).slice(0, 3000); if (!itens.length) return null;
    const meses = d0 && d1 ? Math.max(1, Math.round((d1 - d0) / (864e5 * 30.44)) + 1) : null;
    return {fonte:"cliente", tipo:n > itens.length * 1.2 || m.data != null ? "transacoes" : "lista", arquivo, em:new Date().toISOString().slice(0, 10), linhas:n, meses, periodo:d0 ? `${d0.toISOString().slice(0, 10)} a ${d1.toISOString().slice(0, 10)}` : "", itens}; }
  /* balancete analítico: contas analíticas abaixo do grupo Fornecedores (passivo) */
  function lerBalancete(rows, arquivo){ let hc = null; const C = {};
    for (let i = 0; i < Math.min(rows.length, 40); i++){ const r = rows[i].map(c => String(c || "").toLowerCase()); if (r.some(c => /d[eé]bito/.test(c)) && r.some(c => /cr[eé]dito/.test(c))){ hc = i; r.forEach((c, j) => { if (/d[eé]bito/.test(c) && C.d == null) C.d = j; else if (/cr[eé]dito/.test(c) && C.c == null) C.c = j; else if (/saldo/.test(c)) C.s = j; }); break; } }
    const cod = r => { for (const c of r.slice(0, 4)){ const t = String(c || "").trim(); if (/^\d+([.\-]\d+)+$|^\d{3,}$/.test(t)) return t; } return ""; };
    const des = r => { for (const c of r){ const t = String(c || "").trim(); if (/[A-Za-zÀ-ú]{3,}/.test(t) && !/^\d+([.\-]\d+)*$/.test(t)) return t; } return ""; };
    const val = r => { if (C.c != null){ const v = numBR(r[C.c]); if (isFinite(v) && v) return Math.abs(v); } if (C.s != null){ const v = numBR(r[C.s]); if (isFinite(v) && v) return Math.abs(v); } const ns = r.map(numBR).filter(v => isFinite(v) && v); return ns.length ? Math.abs(ns[ns.length - 1]) : 0; };
    const R = rows.slice((hc ?? -1) + 1).map(r => ({r, c:cod(r), d:des(r)})).filter(x => x.d), grp = R.filter(x => /fornecedor/i.test(x.d) && !/adiantamento|adto/i.test(x.d) && x.c), A = {};
    const add = (d, v) => { const doc = (d.match(/\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}/) || [""])[0].replace(/\D/g, ""), nome = d.replace(/\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}/, "").replace(/^[\s\-–:]+|[\s\-–:]+$/g, "").slice(0, 70); if (!nome && !doc) return;
      const k = doc.length === 14 ? doc : "n:" + nrm(nome), x = A[k] = A[k] || {k, cnpj:doc.length === 14 ? doc : "", nome, v:0, n:0, contrato:""}; x.v += v; x.n++; };
    if (grp.length){ const G = grp.map(g => g.c); R.forEach((x, i) => { if (!x.c) return; const g = G.find(g => x.c !== g && x.c.startsWith(g) && (/[.\-]/.test(g) ? /[.\-]/.test(x.c[g.length] || "") : true)); if (!g) return; if (R.some(y => y.c && y.c !== x.c && y.c.startsWith(x.c))) return; if (/^fornecedores?\b/i.test(x.d)) return; const v = val(x.r); if (v) add(x.d, v); }); }
    else { let on = false; for (const x of R){ if (/fornecedor/i.test(x.d) && !/adiantamento/i.test(x.d)){ on = true; continue; } if (!on) continue; if (/^total|clientes|obriga[cç][oõ]es|impostos|empr[eé]stimo|sal[aá]rio|patrim[oô]nio|receita/i.test(x.d)) break; const v = val(x.r); if (v) add(x.d, v); } }
    const itens = Object.values(A).sort((a, b) => b.v - a.v).slice(0, 3000); if (!itens.length) return null;
    return {fonte:"balancete", tipo:"balancete", arquivo, em:new Date().toISOString().slice(0, 10), linhas:itens.length, meses:null, periodo:"", valor:C.c != null ? "créditos do período" : "saldo", itens}; }
  /* reconhece o arquivo (usado também pela aba Documentos) */
  async function reconhecer(f, buf){ try{ const rows = await linhas(f, buf); if (!rows.length) return null;
      const ehBal = /balancete|raz[aã]o|plano de contas/i.test(f.name) || rows.slice(0, 40).some(r => r.some(c => /balancete/i.test(String(c || ""))));
      if (ehBal) return lerBalancete(rows, f.name); if (!/fornec|pagamento|contas.a.pagar|compras|transa|cadastro/i.test(f.name) && !rows.slice(0, 20).some(r => r.some(c => /fornecedor|favorecido/i.test(String(c || ""))))) return null;
      return lerLista(rows, f.name); }catch(er){ console.warn(er); return null; } }

  /* ---------- análise: a lista do cliente prevalece; depois as notas e o SPED; por último o balancete ---------- */
  function fontes(e){ const E = window.KT_RTD ? KT_RTD.comFiscal(e) : e, F = E.fiscal, I = impDe(e), out = [];
    if (I.cliente?.itens?.length) out.push({id:"cliente", nome:I.cliente.tipo === "transacoes" ? "transações de fornecedores do cliente" : "lista de fornecedores do cliente", o:I.cliente});
    if (F?.forn && Object.keys(F.forn).length){ const meses = Math.max(1, Object.keys(F.meses || {}).length); out.push({id:"notas", nome:"notas fiscais e SPED de compras", o:{meses, itens:Object.entries(F.forn).map(([k, x]) => ({k, cnpj:/^\d{11}$|^\d{14}$/.test(k) ? k : "", nome:x.nome, uf:x.uf, v:x.v, nota:x.simples, rf:x.rf}))}}); }
    if (I.balancete?.itens?.length) out.push({id:"balancete", nome:"balancete analítico (contas de fornecedores)", o:I.balancete});
    return {out, F}; }
  function analisar(e){ const {out, F} = fontes(e); if (!out.length) return null; const src = out[0], P = parP(e), A = R_.aliq(), INF = infoDe(e), RF = rfDe(e), ID = idDe(e), B = base();
    const meses = src.o.meses || +P.fornMeses || 12, fa = 12 / meses, real = R_.regimeDe(e) === "Lucro real", sC = (P.simplesCred ?? 3) / 100, aT = (A.cbsRef + A.ibsRef) / 100, aC = A.cbsRef / 100;
    const taxa = (reg, pleno) => { const full = pleno ? aT : aC, parc = pleno ? sC : sC * A.cbsRef / (A.cbsRef + A.ibsRef); return ["normal", "regular", "ind"].includes(reg) ? full : reg === "simples" ? parc : reg === "mei" ? parc / 3 : 0; };
    const notaDe = d => d && F?.forn?.[d], porNome = {}; Object.entries(F?.forn || {}).forEach(([k, x]) => { if (/^\d{14}$/.test(k) && x.nome) porNome[nrm(x.nome)] = k; });
    const L = src.o.itens.map(it => { let doc = it.cnpj || ""; if (!doc){ const t = ID[it.k]; doc = t && t !== "?" ? t : (B.nomes[nrm(it.nome)] || porNome[nrm(it.nome)] || ""); }
      const ch = doc || it.k, inf = INF[ch] || INF[it.k] || {}, rf = (doc && (RF[doc] || B.cnpj[doc])) || it.rf || notaDe(doc)?.rf, nota = it.nota || notaDe(doc)?.simples;
      const r0 = rf && !rf.erro ? regRF(rf) : "", daNota = src.id === "notas", reg = inf.reg || r0 || (nota ? "simples" : /^\d{11}$/.test(doc) ? "pf" : doc || daNota ? "normal" : "ind"), v = it.v * fa;
      const orig = inf.reg ? "ajustado" : r0 ? "Receita Federal" : nota || (daNota && !doc) ? "pela nota" : /^\d{11}$/.test(doc) ? "CPF" : doc ? "CNPJ sem consulta" : "a identificar";
      return {k:ch, ik:it.k, doc, nome:it.nome || rf?.razao || doc, uf:it.uf || rf?.uf || "", v, reg, orig, auto:!inf.reg, situacao:rf?.situacao || "", contrato:inf.contrato || it.contrato || "", hoje:real && !["pf"].includes(reg) ? v * .0925 : 0, c27:v * taxa(reg, false), c33:v * taxa(reg, true), perda33:v * (aT - taxa(reg, true)), ganhoReg:["simples", "mei"].includes(reg) ? v * (aT - taxa(reg, true)) : 0}; }).sort((a, b) => b.v - a.v);
    const tot = L.reduce((s, z) => s + z.v, 0), sim = L.filter(z => ["simples", "mei"].includes(z.reg)), vs = sim.reduce((s, z) => s + z.v, 0), pend = L.filter(z => z.reg === "ind" || z.orig === "a identificar"), semRF = L.filter(z => /^\d{14}$/.test(z.doc) && z.orig !== "Receita Federal" && z.orig !== "ajustado");
    return {L, tot, sim, vs, share:tot ? vs / tot : 0, perda:sim.reduce((s, z) => s + z.ganhoReg, 0), perda27:sim.reduce((s, z) => s + z.v * (aC - taxa(z.reg, false)), 0), sC, aT, aC, meses, real, fonte:src, fontes:out, pend, vPend:pend.reduce((s, z) => s + z.v, 0), semRF}; }

  /* ---------- identificação automática: nome → CNPJ (bases internas e contratadas) e CNPJ → regime (Receita Federal) ---------- */
  let rodando = false;
  const prog = t => { let b = document.getElementById("rtfo-prog"); if (!t){ b && b.remove(); return; } if (!b){ b = document.createElement("div"); b.id = "rtfo-prog"; b.style.cssText = "position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:9999;background:var(--card,#10223f);border:1px solid var(--line,#2a4470);border-radius:10px;padding:9px 14px;font-size:12.5px;box-shadow:0 6px 24px rgba(0,0,0,.35);max-width:92vw"; document.body.appendChild(b); } b.textContent = t; };
  const pausa = ms => new Promise(ok => setTimeout(ok, ms));
  async function buscarNome(nome, fontesOk){ if (!window.firebase?.functions || !Store?.db) return ""; const alvo = nrm(nome), tk = alvo.split(" ").filter(w => w.length > 2);
    for (const fonte of ["econodata", "lemitti", "ramper"]){ if (!fontesOk[fonte]) continue;
      try{ const fn = firebase.app().functions("southamerica-east1").httpsCallable("prospeccao", {timeout:60000}), r = (await fn({fonte, modo:"buscar", filtros:{nome, razao:nome, q:nome}})).data, L = r?.lista || [];
        const m = L.map(o => { const t = nrm(o.nome).split(" "); return {d:o.d, s:tk.length ? tk.filter(w => t.includes(w)).length / tk.length : 0}; }).filter(o => o.s >= .7 && o.d.length === 14).sort((a, b) => b.s - a.s); if (m.length) return m[0].d; }
      catch(er){ fontesOk[fonte] = false; } }
    return ""; }
  async function identificar(x, salvar, {silencioso} = {}){ if (rodando) return toast("Identificação em andamento"); rodando = true;
    try{ x = (window.KT_RTC?.empresas?.() || []).find(y => y.id === x.id) || x; const X = analisar(x.e); if (!X) return; const B = base(), ID = {}, RF = {}, novosNomes = {}, novosCnpj = {}, fontesOk = {econodata:true, lemitti:true, ramper:true}, hoje = new Date().toISOString().slice(0, 10); let achados = 0, cons = 0;
      const semDoc = X.L.filter(z => !z.doc && z.orig === "a identificar").slice(0, 150);
      for (const [i, z] of semDoc.entries()){ prog(`Identificando CNPJ pelo nome: ${i + 1}/${semDoc.length} · ${z.nome}`); const d = await buscarNome(z.nome, fontesOk); if (d){ ID[z.ik] = d; novosNomes[nrm(z.nome)] = d; z.doc = d; achados++; } else ID[z.ik] = "?";
        if (!Object.values(fontesOk).some(Boolean)){ semDoc.slice(i + 1).forEach(y => { ID[y.ik] = "?"; }); break; } }
      const velho = d => { const r = B.cnpj[d] || rfDe(x.e)[d]; return !r || r.erro || (Date.now() - new Date(r.em || 0)) / 864e5 > 180; };
      const fila = [...new Set(X.L.filter(z => /^\d{14}$/.test(z.doc) && z.orig !== "ajustado").map(z => z.doc))].filter(velho);
      if (typeof ORG !== "undefined" && ORG.receita) for (const [i, d] of fila.entries()){ prog(`Consultando a Receita Federal (Simples e MEI): ${i + 1}/${fila.length}`);
        try{ const r = await ORG.receita(d); RF[d] = novosCnpj[d] = {simples:!!r.simples, mei:!!r.mei, situacao:r.situacao || "", razao:String(r.razao || "").slice(0, 70), uf:r.uf || "", cnae:r.cnae || "", em:hoje}; cons++; }
        catch(er){ RF[d] = {erro:true, em:hoje}; if (/429/.test(er.message || "")) await pausa(5000); }
        await pausa(450); if (i && i % 40 === 0) await salvar({fornRF:{...rfDe(x.e), ...RF}}).catch(() => {}); }
      prog(""); await gravarBase(novosNomes, novosCnpj); await salvar({fornId:{...idDe(x.e), ...ID}, fornRF:{...rfDe(x.e), ...RF}});
      const Y = analisar(x.e); if (!silencioso || cons || achados) toast(`${cons} CNPJ(s) consultado(s) na Receita · ${achados} identificado(s) pelo nome · ${Y?.pend.length || 0} na base para identificação`, 6000); }
    finally{ rodando = false; prog(""); } }
  async function importar(f, x, salvar, tipo){ const o = tipo === "balancete" ? lerBalancete(await linhas(f), f.name) : await reconhecer(f) || lerLista(await linhas(f), f.name);
    if (!o) throw new Error("Não encontrei fornecedores no arquivo: use colunas como CNPJ, Fornecedor e Valor (ou o balancete com o grupo Fornecedores)");
    await salvar({fornImp:{[o.fonte]:o}}); toast(`${o.itens.length} fornecedor(es) importado(s) de ${f.name}: identificando e consultando a Receita…`, 5000); setTimeout(() => identificar(x, salvar, {silencioso:true}), 300); return o; }
  function modeloLista(){ const Hd = v => ({v, s:"h"});
    return rptSave(KT_XLSX.gerar([{nome:"Fornecedores", larguras:[20, 44, 16, 14, 26, 40], linhas:[[{v:"Lista de fornecedores ou transações · preencha uma linha por fornecedor ou por pagamento/nota", s:"t"}], [], [Hd("CNPJ/CPF"), Hd("Fornecedor"), Hd("Valor"), Hd("Data"), Hd("Tipo de contrato"), Hd("Descrição")], ["00.000.000/0001-00", "Fornecedor exemplo Ltda.", 0, "", "Fornecimento recorrente", "Matéria-prima"]]}]), "Kinsey_modelo_lista_fornecedores.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"); }
  /* alerta para o diagnóstico e o dossiê */
  function alerta(e){ const X = analisar(e); if (!X || !X.sim.length) return null;
    return {lvl:X.share > .15 ? "alto" : "medio", t:`${X.sim.length} fornecedor(es) do Simples Nacional ou MEI: ${pcs(X.share)} das compras (${miP(X.vs)} por ano)`, rec:`Pela LC 214/2025, o crédito de CBS e IBS dessas compras fica limitado ao valor pago no Simples: cerca de ${miP(X.perda)} por ano a menos de crédito no sistema pleno (${miP(X.perda27)} já em 2027, com a CBS). Negociar com os fornecedores a opção pelo regime regular (CBS e IBS por fora), rever preços ou substituir fornecedores.${X.pend.length ? ` Ainda há ${X.pend.length} fornecedor(es) sem CNPJ identificado (${miP(X.vPend)} por ano) na base para identificação.` : ""}`}; }
  const kp = (l, v, s, c) => `<div class="dd-k"><span>${l}</span><b${c ? ` style="color:${c}"` : ""}>${v}</b>${s ? `<small>${s}</small>` : ""}</div>`;
  const opt = (L, v) => L.map(([k, n]) => `<option value="${k}" ${k === v ? "selected" : ""}>${n}</option>`).join("");
  function vImport(x, ed, X){ const I = impDe(x.e), P = parP(x.e), f = X?.fonte, outras = (X?.fontes || []).slice(1).map(o => o.nome);
    const linha = o => o ? `${esc(o.arquivo || "")} · ${o.itens.length} fornecedor(es)${o.linhas && o.tipo === "transacoes" ? ` em ${o.linhas} lançamentos` : ""}${o.periodo ? ` · ${o.periodo}` : ""} · importado em ${o.em}` : "";
    return `<div class="banner" style="font-size:12.5px;display:flex;flex-direction:column;gap:8px">
      <div><b>Fonte da análise:</b> ${f ? esc(f.nome) : "nenhuma ainda"}${f && f.id !== "notas" ? ` (${linha(f.o)})` : ""}${outras.length ? ` · também disponível: ${esc(outras.join("; "))}` : ""}. <span class="sub">Ordem de preferência: lista ou transações do cliente → notas e SPED → balancete analítico.</span></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
        <label class="btn sm primary" style="cursor:pointer">Importar lista de fornecedores ou transações (Excel/CSV)<input type="file" id="rtfo-imp" accept=".xlsx,.csv,.txt" hidden ${ed}></label>
        <label class="btn sm" style="cursor:pointer">Importar balancete analítico<input type="file" id="rtfo-bal" accept=".xlsx,.csv,.txt" hidden ${ed}></label>
        <button type="button" class="btn sm" id="rtfo-id" ${ed}>Identificar e conferir na Receita</button>
        <button type="button" class="btn sm" id="rtfo-mod">Modelo de lista (Excel)</button>
        <label style="display:flex;gap:5px;align-items:center;font-size:12px"><span class="sub" style="margin:0">Período do arquivo sem datas</span><select id="rtfo-meses" ${ed}>${[1, 3, 6, 12].map(m => `<option value="${m}" ${(+P.fornMeses || 12) === m ? "selected" : ""}>${m} ${m > 1 ? "meses" : "mês"}</option>`).join("")}</select></label>
        ${I.cliente ? `<button type="button" class="btn sm" data-rtfo-del="cliente" ${ed}>Excluir lista do cliente</button>` : ""}${I.balancete ? `<button type="button" class="btn sm" data-rtfo-del="balancete" ${ed}>Excluir balancete</button>` : ""}</div>
      <div class="sub" style="margin:0;font-size:11.5px">Com o CNPJ, o sistema consulta a Receita Federal e identifica Simples, MEI e situação. Sem o CNPJ (ex.: balancete), procura pelo nome na base interna, nas notas e nas bases contratadas; o que não identificar vai para a base para identificação, abaixo.</div></div>`; }
  function vPend(X, ed){ if (!X.pend.length) return ""; const P = X.pend.slice(0, 100);
    return `<details open><summary style="cursor:pointer;font-weight:700;font-size:13px">Base para identificação: ${X.pend.length} fornecedor(es) sem CNPJ · ${miP(X.vPend)} por ano (tratados como regime normal até a identificação)</summary>
      <div class="tbl" style="margin-top:8px"><table><thead><tr><th>Fornecedor</th><th class="dd-num">Compras/ano</th><th>CNPJ</th><th>Buscar</th></tr></thead><tbody>${P.map(z => `<tr><td><b style="font-size:12.5px">${esc(z.nome)}</b></td><td class="dd-num">${mi(z.v)}</td>
        <td><input data-rtfo-cnpj="${esc(z.ik)}" data-nome="${esc(z.nome)}" placeholder="00.000.000/0000-00" inputmode="numeric" style="width:170px" ${ed}></td><td><a class="btn sm" target="_blank" rel="noopener" href="https://www.google.com/search?q=${encodeURIComponent(z.nome + " CNPJ")}">Google</a></td></tr>`).join("")}</tbody></table></div>
      <p class="sub" style="margin:4px 0 0;font-size:11.5px">Informe o CNPJ: o sistema consulta a Receita na hora e guarda o nome na base interna, para identificar sozinho nas próximas importações.${X.pend.length > 100 ? ` Mostrando os 100 maiores de ${X.pend.length}.` : ""}</p></details>`; }
  function view(x, ed){ const X = analisar(x.e);
    const tipos = `<details ${X ? "" : "open"}><summary style="cursor:pointer;font-weight:700;font-size:13px">Tipos de crédito: hoje × CBS e IBS</summary><div class="tbl" style="margin-top:8px"><table><thead><tr><th>Tipo de compra</th><th>Hoje</th><th>Modelo novo</th></tr></thead><tbody>${TIPOS.map(([a, b, c]) => `<tr><td><b>${esc(a)}</b></td><td style="font-size:12.5px">${esc(b)}</td><td style="font-size:12.5px">${esc(c)}</td></tr>`).join("")}</tbody></table></div></details>`;
    const topo = `<div><div class="eyebrow">Fornecedores, Simples Nacional e tipos de crédito${X ? ` · ${X.meses} ${X.meses > 1 ? "meses" : "mês"} de dados, anualizados` : ""}</div><h3 style="margin:2px 0 0">Fornecedores e crédito</h3></div>`;
    if (!X) return `<div class="card" style="display:flex;flex-direction:column;gap:10px">${topo}${vImport(x, ed, null)}<div class="empty" style="font-size:13px">Importe a lista de fornecedores ou de transações do cliente, o balancete analítico, ou os XML de compra e o SPED (aba Documentos e perguntas): o sistema lista cada fornecedor, identifica quem é do Simples e calcula o crédito de hoje e do modelo novo.</div>${tipos}</div>`;
    const A = R_.aliq(), nR = X.L.filter(z => z.orig === "Receita Federal").length;
    return `<div class="card" style="display:flex;flex-direction:column;gap:12px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:flex-end">${topo}<button type="button" class="btn sm primary" id="rtfo-xlsx">Análise de fornecedores (Excel)</button></div>
      ${vImport(x, ed, X)}
      <div class="dd-kpis">${kp("Fornecedores", String(X.L.length), `${miP(X.tot)} em compras por ano · ${nR} conferido(s) na Receita`)}${kp("Simples e MEI", pcs(X.share), `${X.sim.length} fornecedor(es) · ${miP(X.vs)}`, X.share > .15 ? "var(--bad)" : "")}${kp("Crédito perdido (2033)", miP(X.perda), `${miP(X.perda27)} já em 2027`, X.perda > 0 ? "var(--bad)" : "")}${kp("A identificar", String(X.pend.length), X.pend.length ? `${miP(X.vPend)} por ano` : "todos identificados", X.pend.length ? "var(--warn)" : "")}</div>
      ${X.sim.length ? `<div class="banner" style="border-color:var(--warn);font-size:13px"><b style="color:var(--warn)">Alerta:</b> ${esc(alerta(x.e).rec)}</div>` : ""}
      ${X.semRF.length && typeof ORG !== "undefined" ? `<div class="sub" style="margin:0;font-size:12px">${X.semRF.length} CNPJ(s) ainda sem consulta na Receita: clique em "Identificar e conferir na Receita".</div>` : ""}
      ${vPend(X, ed)}
      <div class="tbl"><table><thead><tr><th>Fornecedor</th><th>Regime</th><th>Contrato</th><th class="dd-num">Compras/ano</th><th class="dd-num">Crédito hoje</th><th class="dd-num">Crédito 2027</th><th class="dd-num">Crédito 2033</th><th class="dd-num">Perda × regime normal</th></tr></thead><tbody>
        ${X.L.filter(z => z.orig !== "a identificar").slice(0, 80).map(z => `<tr><td><b style="font-size:12.5px">${esc(z.nome || z.k)}</b><div class="sub" style="font-size:11px">${esc(fmtCnpj(z.doc))}${z.uf ? " · " + esc(z.uf) : ""} · ${esc(z.orig)}${z.situacao && !/ATIVA/.test(z.situacao) ? ` · <b style="color:var(--bad)">${esc(z.situacao)}</b>` : ""}</div></td>
          <td><select data-rtfo-reg="${esc(z.k)}" ${ed} style="max-width:200px">${opt(REGS, z.reg)}</select></td><td><select data-rtfo-ct="${esc(z.k)}" ${ed}>${opt(CONTR, CONTR.some(c => c[0] === z.contrato) ? z.contrato : "")}</select>${z.contrato && !CONTR.some(c => c[0] === z.contrato) ? `<div class="sub" style="font-size:11px">${esc(z.contrato)}</div>` : ""}</td>
          <td class="dd-num">${mi(z.v)}</td><td class="dd-num">${mi(z.hoje)}</td><td class="dd-num">${mi(z.c27)}</td><td class="dd-num">${mi(z.c33)}</td><td class="dd-num" style="color:${z.perda33 > 0 ? "var(--bad)" : ""}">${z.perda33 > 0 ? mi(z.perda33) : "—"}</td></tr>`).join("")}</tbody></table></div>
      ${X.L.length > 80 ? `<p class="sub" style="margin:0;font-size:11.5px">Mostrando os 80 maiores; o Excel traz todos.</p>` : ""}
      <p class="sub" style="margin:0;font-size:11.5px">Crédito hoje: PIS/Cofins não cumulativo (9,25%, lucro real), sem o ICMS. Modelo novo: CBS ${String(A.cbsRef).replace(".", ",")}% em 2027 e CBS + IBS ${String(A.cbsRef + A.ibsRef).replace(".", ",")}% em 2033 sobre as compras de fornecedores do regime normal; do Simples, crédito do valor pago no regime (premissa de ${pcs(X.sC)} das compras, ajustável na aba Premissas), conforme a LC 214/2025 e a Resolução CGSN 196/2026; de pessoa física, sem crédito. Itens com redução de alíquota geram crédito proporcional.</p>
      ${tipos}</div>`; }
  function bind(h, x, salvar){ $$("[data-rtfo-reg]", h).forEach(s => s.onchange = () => salvar({fornec:{[s.dataset.rtfoReg]:{reg:s.value}}}));
    $$("[data-rtfo-ct]", h).forEach(s => s.onchange = () => salvar({fornec:{[s.dataset.rtfoCt]:{contrato:s.value}}}));
    const b = $("#rtfo-xlsx", h); if (b) b.onclick = () => xlsx(x).catch(er => { console.error(er); toast("Não foi possível gerar"); });
    const md = $("#rtfo-mod", h); if (md) md.onclick = () => modeloLista().catch(er => console.error(er));
    const ms = $("#rtfo-meses", h); if (ms) ms.onchange = () => salvar({p:{fornMeses:ms.value}});
    [["#rtfo-imp", ""], ["#rtfo-bal", "balancete"]].forEach(([s, t]) => { const i = $(s, h); if (i) i.onchange = async () => { const f = i.files[0]; if (!f) return; try{ await importar(f, x, salvar, t); }catch(er){ toast(er.message || "Não foi possível importar", 7000); } }; });
    $$("[data-rtfo-del]", h).forEach(d => d.onclick = () => { if (confirm("Excluir esta base de fornecedores da análise?")) salvar({fornImp:{[d.dataset.rtfoDel]:null}}); });
    const id = $("#rtfo-id", h); if (id) id.onclick = () => identificar(x, salvar);
    $$("[data-rtfo-cnpj]", h).forEach(i => i.onchange = async () => { const d = dg(i.value); if (d.length !== 14 && d.length !== 11) return toast("Informe um CNPJ (14 dígitos) ou CPF (11)"); if (d.length === 14 && !cnpjOk(d)) return toast("CNPJ inválido");
      const RF = {}; if (d.length === 14 && typeof ORG !== "undefined") try{ const r = await ORG.receita(d); RF[d] = {simples:!!r.simples, mei:!!r.mei, situacao:r.situacao || "", razao:String(r.razao || "").slice(0, 70), uf:r.uf || "", cnae:r.cnae || "", em:new Date().toISOString().slice(0, 10)}; toast(`${RF[d].razao || "CNPJ"}: ${r.mei ? "MEI" : r.simples ? "Simples Nacional" : "regime normal"}`); }catch(er){ toast("Receita indisponível agora: o CNPJ foi guardado"); }
      await gravarBase({[nrm(i.dataset.nome)]:d}, RF); salvar({fornId:{[i.dataset.rtfoCnpj]:d}, fornRF:RF}); }); }
  /* abas para o Excel (também entram na memória de cálculo) */
  function abas(x){ const X = analisar(x.e); if (!X) return [];
    const T = v => ({v, s:"t"}), Hd = v => ({v, s:"h"}), In = v => ({v:Math.round((+v || 0) * 100) / 100, s:"i"}), Ip = v => ({v:+(+v || 0).toFixed(6), s:"ip"}), Fn = f => ({f, s:"n"}), A = R_.aliq();
    const pr = [[T("Simples Nacional e crédito de CBS e IBS")], ["Células em azul são entradas; as demais são fórmulas."], [], [Hd("Premissa"), Hd("Valor"), Hd("Origem")],
      ["CBS de referência", Ip(A.cbsRef / 100), "projeção"], ["IBS de referência", Ip(A.ibsRef / 100), "projeção"], ["Crédito de compras do Simples (% das compras)", Ip(X.sC), "valor de CBS e IBS pago no DAS (premissa)"], ["PIS/Cofins não cumulativo (crédito de hoje)", Ip(X.real ? .0925 : 0), X.real ? "lucro real" : "não se aplica"], [],
      ["Como fica a apuração do Simples"], ["• O Simples continua: CBS e IBS passam a compor o DAS no lugar de PIS, Cofins, ICMS e ISS, conforme a transição."], ["• O optante pode escolher recolher CBS e IBS por fora do Simples (regime regular) e transferir crédito integral."], ["• O comprador do regime regular toma crédito só do valor de CBS e IBS pago pelo fornecedor no Simples (LC 214/2025)."], ["• MEI: crédito do valor pago no regime; pessoa física e não contribuinte: sem crédito, salvo créditos presumidos."]];
    const fo = [[T("Fornecedores: crédito de hoje × modelo novo (R$ por ano)")], [`Fonte: ${X.fonte.nome}${X.fonte.o.arquivo ? " (" + X.fonte.o.arquivo + ")" : ""} · regime pela Receita Federal quando há CNPJ; "a identificar" tratado como regime normal`], [Hd("Fornecedor"), Hd("CNPJ/CPF"), Hd("Regime"), Hd("Contrato"), Hd("Compras/ano"), Hd("Crédito hoje"), Hd("Crédito 2033"), Hd("Crédito se regime normal"), Hd("Perda")]], r = k => `'Simples (premissas)'!$B$${k}`;
    X.L.forEach((z, i) => { const k = 4 + i, ref = `(${r(5)}+${r(6)})`; fo.push([z.nome || z.k, fmtCnpj(z.doc) || "a identificar", (REGS.find(g => g[0] === z.reg) || [, z.reg])[1], (CONTR.find(c => c[0] === z.contrato) || [, ""])[1], In(z.v), Fn(`${z.reg === "pf" ? 0 : 1}*E${k}*${r(8)}`), Fn(z.reg === "simples" ? `E${k}*${r(7)}` : z.reg === "mei" ? `E${k}*${r(7)}/3` : z.reg === "pf" ? "0" : `E${k}*${ref}`), Fn(`E${k}*${ref}`), Fn(`H${k}-G${k}`)]); });
    const n = 3 + X.L.length; fo.push([], ["Total", "", "", "", Fn(`SUM(E4:E${n})`), Fn(`SUM(F4:F${n})`), Fn(`SUM(G4:G${n})`), Fn(`SUM(H4:H${n})`), Fn(`SUM(I4:I${n})`)]);
    const tp = [[T("Tipos de crédito: hoje × CBS e IBS")], [], [Hd("Tipo de compra"), Hd("Hoje"), Hd("Modelo novo")], ...TIPOS];
    return [{nome:"Simples (premissas)", larguras:[52, 16, 46], linhas:pr}, {nome:"Fornecedores", larguras:[40, 18, 30, 24, 16, 16, 16, 18, 16], linhas:fo}, {nome:"Tipos de crédito", larguras:[40, 50, 60], linhas:tp}]; }
  async function xlsx(x){ const L = abas(x); if (!L.length) return toast("Importe as notas de compra ou o SPED para analisar os fornecedores");
    await rptSave(KT_XLSX.gerar(L), `Kinsey_fornecedores_Simples_${String(x.e.nome || x.nome).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/^EXEMPLO /, "").replace(/[^\w]+/g, "_").slice(0, 40)}.xlsx`, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"); }
  const _b = R_.bandeiras; R_.bandeiras = (e, R) => { const F = _b(e, R); try{ const a = alerta(e); if (a) F.push(a); }catch(er){} return F; };
  window.KT_RTFORN = {TIPOS, analisar, alerta, view, bind, abas, xlsx, reconhecer, importar, identificar, linhas, lerLista, lerBalancete, modeloLista, base};
})();
