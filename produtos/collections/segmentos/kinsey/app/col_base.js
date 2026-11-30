/* ================= KINSEY COLLECTIONS · BASE =================
   Marca (navy e azul predominantes, amarelo-ouro nos detalhes), política de recuperação de créditos (Anexo I),
   filtros de elegibilidade (só pessoa jurídica; pessoa física só grandes valores), dados de cobrança (coleção
   "cobranca": carteiras, títulos, recebimentos, contratos, processos, propostas e comunicações) e as três áreas:
   Recuperação, Comercial e Remuneração, cada uma com abas que os demais módulos registram. */
if (typeof COL_POLITICA !== "undefined") (() => {
  const GOLD = "#F2B705", OURO = "#D99A00", AZUL = "#0473C3", CLARO = "#6FA8DC", NEVOA = "#EAF2FA";
  const nrm = t => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const dig = v => String(v || "").replace(/\D/g, "");
  const r2 = v => Math.round((+v || 0) * 100) / 100;
  const brl = (v, d = 2) => v == null || !isFinite(v) ? "—" : (v < 0 ? "−" : "") + "R$ " + Math.abs(v).toLocaleString("pt-BR", {minimumFractionDigits:d, maximumFractionDigits:d});
  const brlC = v => { if (v == null || !isFinite(v)) return "—"; const a = Math.abs(v); return a >= 1e6 ? "R$ " + fmt(v / 1e6, 2) + " mi" : a >= 1e4 ? "R$ " + fmt(v / 1e3, 1) + " mil" : brl(v); };
  const pc = (v, d = 1) => v == null || !isFinite(v) ? "—" : fmt(v, d) + "%";
  const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const dBR = d => d ? new Date(String(d).slice(0, 10) + "T12:00").toLocaleDateString("pt-BR") : "—";
  const DIA = 864e5, dias = (a, b) => Math.round((new Date(String(b).slice(0, 10) + "T12:00") - new Date(String(a).slice(0, 10) + "T12:00")) / DIA);
  const addDias = (d, n) => { const x = new Date(String(d).slice(0, 10) + "T12:00"); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
  /* valor digitado em reais: "1.234,56", "1234.56", "R$ 1,2 mi", "500 mil" */
  function valor(t){
    if (t == null || t === "") return null; if (typeof t === "number") return t;
    const s = nrm(t).replace(/r\$\s*/g, "").trim(), mult = /\bbi(lh)?/.test(s) ? 1e9 : /\bmi\b|milh|\bmm\b/.test(s) ? 1e6 : /\bmil\b|\bk\b/.test(s) ? 1e3 : 1;
    const m = s.match(/-?\d[\d.,]*/); if (!m) return null; let x = m[0];
    if (/,\d{1,2}$/.test(x)) x = x.replace(/\./g, "").replace(",", "."); else if (/\.\d{1,2}$/.test(x) && (x.match(/\./g) || []).length === 1) x = x.replace(/,/g, ""); else x = x.replace(/[.,]/g, "");
    const n = parseFloat(x) * mult; return isFinite(n) ? n : null;
  }
  /* data: "31/12/2025", "2025-12-31", número de série do Excel */
  function data(t){
    if (t == null || t === "") return ""; if (typeof t === "number" && t > 20000 && t < 80000) return new Date(Date.UTC(1899, 11, 30) + t * DIA).toISOString().slice(0, 10);
    const s = String(t).trim(); let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) return m[0];
    m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/); if (m){ const y = m[3].length === 2 ? "20" + m[3] : m[3]; return `${y}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`; }
    return "";
  }
  /* dias úteis (sem feriados nacionais fixos) */
  const FERIADOS = ["01-01", "04-21", "05-01", "09-07", "10-12", "11-02", "11-15", "11-20", "12-25"];
  const util = d => { const x = new Date(d + "T12:00"), w = x.getDay(); return w && w !== 6 && !FERIADOS.includes(d.slice(5)); };
  function diaUtilMesSeguinte(d, n){ const x = new Date(String(d).slice(0, 7) + "-01T12:00"); x.setMonth(x.getMonth() + 1); let k = 0, s = x.toISOString().slice(0, 10);
    while (true){ if (util(s)){ k++; if (k >= n) return s; } s = addDias(s, 1); } }

  /* ---------------- política (parâmetros gravados pelo gestor sobrepõem os padrões) ---------------- */
  const P = () => { const c = S.config?.col_politica || {}; return {...COL_POLITICA, ...c, filtro:{...COL_POLITICA.filtro, ...(c.filtro || {})}, metas:{...COL_POLITICA.metas, ...(c.metas || {})}, pesos:{...COL_POLITICA.pesos, ...(c.pesos || {})}, faixas:c.faixas || COL_POLITICA.faixas}; };
  const faixa = id => P().faixas.find(f => f[0] === id) || null;
  const dentroFaixa = (taxa, id) => { const f = faixa(id); return f ? taxa >= f[2] && taxa <= f[3] : taxa >= P().exitoMin && taxa <= P().exitoMax; };
  /* sugestão de perfil pela idade média, documentação e situação do devedor */
  function perfilSugerido({idadeDias, docCompleta, rj, resistente, volume}){
    if (rj || resistente || (idadeDias > 3 * 365) || docCompleta === false && idadeDias > 365) return "f4";
    if (docCompleta === false || idadeDias > 365) return "f3";
    if (idadeDias > 90 || (volume || 0) < 5e6) return "f2";
    return "f1";
  }

  /* ---------------- elegibilidade (filtros da Kinsey Collections) ---------------- */
  const ehPF = doc => dig(doc).length === 11;
  const ehPJ = doc => dig(doc).length === 14;
  function elegivel(doc, saldo){
    const F = P().filtro, v = +saldo || 0;
    if (ehPF(doc)){ if (!F.pfAceita) return {ok:false, txt:"Pessoa física fora do escopo"}; return v >= F.pfMin ? {ok:true, txt:`Pessoa física de grande valor (≥ ${brlC(F.pfMin)})`} : {ok:false, txt:`Pessoa física abaixo de ${brlC(F.pfMin)}: fora do escopo`}; }
    if (!ehPJ(doc)) return {ok:v >= F.pjMin, txt:v >= F.pjMin ? "Sem CNPJ/CPF válido: confira o documento" : `Abaixo de ${brlC(F.pjMin)} e sem documento`, semDoc:true};
    return v >= F.pjMin ? {ok:true, txt:`Pessoa jurídica ≥ ${brlC(F.pjMin)}`} : {ok:false, txt:`Pessoa jurídica abaixo de ${brlC(F.pjMin)}: avaliar em lote ou recusar`};
  }

  /* ---------------- equipe ---------------- */
  const equipe = () => (S.config?.col_equipe?.lista || COL_EQUIPE);
  const pessoa = id => equipe().find(p => p.id === id) || null;
  const RT = () => equipe().find(p => p.papel === "rt") || {nome:"Advogada responsável técnica", cargo:""};
  const GESTOR = () => equipe().find(p => p.papel === "gestor") || {nome:"Gestor da área", cargo:""};
  /* importar e exportar listas: os administradores do sistema (ia@kinsey.com.br e newton.kao@kinsey.com.br) e o gestor da área */
  const souSocio = () => { const e = (Store.me?.email || "").toLowerCase(); return !Store.db || (typeof ADMINS !== "undefined" && ADMINS.includes(e)) || equipe().some(p => p.papel === "gestor" && p.email && p.email.toLowerCase() === e); };
  const souGestor = () => { const e = (Store.me?.email || "").toLowerCase(); return !Store.db || (typeof ADMINS !== "undefined" && ADMINS.includes(e)) || equipe().some(p => p.papel === "gestor" && p.email && p.email.toLowerCase() === e); };

  /* ---------------- dados de cobrança ---------------- */
  S.cobranca = S.cobranca || [];
  const lista = tipo => (S.cobranca || []).filter(x => x.tipo === tipo);
  const ops = () => lista("op").sort((a, b) => String(b.criadoEm || "").localeCompare(a.criadoEm || ""));
  const titulos = opId => lista("tit").filter(t => !opId || t.opId === opId);
  const recs = opId => lista("rec").filter(r => !opId || r.opId === opId);
  const byId = id => (S.cobranca || []).find(x => x.id === id);
  const ed = () => Store.me?.canEdit !== false;
  const novoId = p => p + "-" + uid();
  const grava = (id, obj) => save(Store.set("cobranca", id, {criadoEm:nowISO(), criadoPor:Store.me?.email || "", ...obj}));
  const altera = (id, patch) => save(Store.update("cobranca", id, {...patch, alteradoEm:nowISO()}));
  const apaga = id => save(Store.del("cobranca", id));
  const credores = () => S.suppliers.filter(s => s.nivel === "N1").sort((a, b) => (a.nome || "").localeCompare(b.nome || "", "pt"));
  const devedores = () => S.suppliers.filter(s => s.nivel === "N3").sort((a, b) => (a.nome || "").localeCompare(b.nome || "", "pt"));
  /* saldo do título: valor original menos pagamentos */
  const pago = t => (t.pagamentos || []).reduce((a, p) => a + (+p.valor || 0), 0);
  const saldo = t => Math.max(0, (+t.valor || 0) - pago(t));
  const etapa = id => COL_REGUA.find(e => e[0] === id) || COL_REGUA[0];
  /* próxima ação da régua: a etapa seguinte com prazo, contada da entrada na régua */
  function proxima(t){
    const e = t.etapa || "analise"; if (["recuperado", "baixado", "acordo", "judicial", "rj"].includes(e)) return null;
    const i = COL_REGUA.findIndex(x => x[0] === e), nx = COL_REGUA.slice(i + 1).find(x => x[2] != null && x[3] !== "fim");
    if (!nx) return null; const base = t.reguaInicio || t.criadoEm?.slice(0, 10) || hoje(); const quando = addDias(base, nx[2]);
    return {id:nx[0], nome:nx[1], quando, atraso:dias(quando, hoje())};
  }
  /* devedor (N3) pelo documento ou pelo nome; cria se não existir */
  async function devedor(doc, nome, extra = {}){
    const d = dig(doc), n = nrm(nome);
    let s = S.suppliers.find(x => x.nivel === "N3" && ((d && dig(x.doc) === d) || (!d && n && nrm(x.nome) === n)));
    if (s) return s.id;
    const id = "dev-" + uid(), fmtDoc = d.length === 14 ? d.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5") : d.length === 11 ? d.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4") : doc || "";
    const uf = extra.uf || "SP", c = UF_CENTER[uf] || [-23.55, -46.63];
    await Store.set("suppliers", id, {nivel:"N3", tipo:ehPF(d) ? "Devedor · pessoa física (grande valor)" : "Devedor · pessoa jurídica", nome:nome || fmtDoc, doc:fmtDoc, uf, municipio:extra.municipio || "", lat:c[0] + (Math.random() - .5) * .6, lng:c[1] + (Math.random() - .5) * .6, pais:"Brasil", parentId:extra.credorId || "", criadoEm:nowISO(), criadoPor:Store.me?.id || "", insp:{}, balanco:{}, invest:{}});
    return id;
  }

  /* ---------------- marca: cores, símbolo e nome ---------------- */
  const img = k => window.KC_MARCA?.[k] ? `data:${KC_MARCA[k].mime};base64,${KC_MARCA[k].b64}` : "";
  const pdfImg = k => { const m = window.KC_MARCA?.[k]; if (!m || m.mime !== "image/jpeg") return null; return {data:atob(m.b64), w:m.w, h:m.h}; };
  { const st = document.createElement("style"); st.id = "kc-tema"; st.textContent = `
:root{--glow:${CLARO};--gold:${GOLD};--ouro:${OURO};--accent:${AZUL}}
.topbar .brand b span,.brand b span{color:${GOLD}!important}
html{-webkit-text-size-adjust:100%;text-size-adjust:100%}.brand small{color:${CLARO}!important;letter-spacing:.04em}
.view:not(#v-orbita){background:linear-gradient(180deg,#022B63 0%,var(--navy) 38%,#011A40 100%)}
.view:not(#v-orbita) .card{background:#0A2D60;border-color:rgba(150,190,240,.22)}
.view:not(#v-orbita) .card .card{background:#0D3570}
.view:not(#v-orbita) input,.view:not(#v-orbita) select,.view:not(#v-orbita) textarea{background:#01183D}
nav.tabs button[aria-current=page]{color:#fff;box-shadow:inset 0 -3px 0 ${GOLD}}
nav.tabs button[aria-current=page] svg{stroke:${GOLD}}
.btn.primary{background:${AZUL};border-color:${AZUL}}
.btn.gold{background:${GOLD};border-color:${GOLD};color:#011F4B;font-weight:700}
.kc-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 14px}
.kc-tabs button{border:1px solid var(--line-2);background:rgba(1,24,61,.6);color:var(--fog);border-radius:999px;padding:7px 14px;font-size:13px;font-weight:600;cursor:pointer}
.kc-tabs button[aria-pressed=true]{background:${AZUL};border-color:${AZUL};color:#fff;box-shadow:inset 0 -2px 0 ${GOLD}}
.kc-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}
.kc-kpi{background:#0A2D60;border:1px solid rgba(150,190,240,.22);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:2px;min-width:0}
.kc-kpi b{font-family:var(--f-display);font-size:21px;color:#fff;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.kc-kpi b.g{color:${GOLD}}.kc-kpi span{font-size:11.5px;color:var(--muted);text-transform:uppercase;letter-spacing:.08em}.kc-kpi small{font-size:12px;color:var(--muted)}
.kc-bar{height:8px;border-radius:99px;background:rgba(150,190,240,.18);overflow:hidden}.kc-bar i{display:block;height:100%;background:linear-gradient(90deg,${AZUL},${GOLD})}
.kc-gold{color:${GOLD}}.kc-tag{display:inline-block;font-size:11px;font-weight:700;border-radius:6px;padding:2px 7px;background:rgba(242,183,5,.16);color:${GOLD};letter-spacing:.04em}
.kc-tag.azul{background:rgba(4,115,195,.22);color:#9CCBF2}.kc-tag.verde{background:rgba(54,211,153,.16);color:var(--ok)}.kc-tag.verm{background:rgba(255,107,107,.16);color:var(--bad)}
.kc-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch}
.kc-tbl{width:100%;border-collapse:collapse;font-size:13px}.kc-tbl th{text-align:left;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);font-weight:600;padding:8px 8px;border-bottom:1px solid var(--line-2);white-space:nowrap}
.kc-tbl td{padding:8px;border-bottom:1px solid var(--line);vertical-align:top}.kc-tbl td.n,.kc-tbl th.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.kc-tbl tr[data-k]{cursor:pointer}.kc-tbl tr[data-k]:hover td{background:rgba(56,182,255,.07)}
.kc-tbl tfoot td{font-weight:700;border-top:1px solid var(--line-2)}
.kc-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.kc-sp{flex:1}
.kc-grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px}
.kc-pre{white-space:pre-wrap;background:#01183D;border:1px solid var(--line);border-radius:10px;padding:12px;font-size:13px;line-height:1.5;max-height:420px;overflow:auto}
.kc-lad{display:flex;gap:4px;align-items:flex-end;height:90px}.kc-lad div{flex:1;background:linear-gradient(180deg,${GOLD},${OURO});border-radius:6px 6px 0 0;color:#011F4B;font-size:11px;font-weight:700;display:flex;align-items:flex-start;justify-content:center;padding-top:4px}
@media (max-width:760px){.kc-kpi b{font-size:18px}}
/* amarelo-ouro predominante, com o navy e o azul Kinsey */
.topbar{border-bottom:2px solid ${GOLD}!important}
nav.tabs{border-top:2px solid rgba(242,183,5,.5)}
nav.tabs button[aria-current=page]{color:${GOLD}!important;background:rgba(242,183,5,.12)}
.btn.primary{background:${GOLD};border-color:${GOLD};color:#011F4B}.btn.primary:hover{background:#FFC92A;border-color:#FFC92A}
.btn:hover{border-color:${GOLD}}
.kc-tabs button[aria-pressed=true]{background:${GOLD};border-color:${GOLD};color:#011F4B;box-shadow:none}
.kc-tabs button:hover{border-color:${GOLD}}
.view .eyebrow,.sheet .eyebrow{color:${GOLD}!important}
.view:not(#v-orbita) .card{border-top:2px solid rgba(242,183,5,.55)}
.kc-kpi{border-top:2px solid ${GOLD}}.kc-kpi span{color:#F7D46B}
.kc-tbl th{color:#F7D46B}
.kc-tag.azul{background:rgba(111,168,220,.2);color:#BFDCF5}
.sheet .stabs button[aria-selected=true]{color:${GOLD}!important;border-color:${GOLD}!important}
.sheet .sheet-h{border-bottom:2px solid rgba(242,183,5,.5)}
.fbtn[aria-pressed=true]{background:${GOLD}!important;border-color:${GOLD}!important;color:#011F4B!important}
`; document.head.appendChild(st); }
  function marca(){
    const b = $(".topbar .brand"); if (!b || b.dataset.kc) return; b.dataset.kc = "1";
    const lg = $(".logo", b); if (lg && img("simbNeg")){ lg.src = img("simbNeg"); lg.alt = "Kinsey Collections"; lg.style.borderRadius = "8px"; }
    const t = $("b", b); if (t) t.innerHTML = `Kinsey <span>Collections</span>`;
    document.title = "Kinsey Collections · Recuperação de Créditos";
    const fav = document.querySelector("link[rel~=icon]"); if (fav && img("simbNeg")) fav.href = img("simbNeg");
  }
  [0, 200, 800].forEach(t => setTimeout(marca, t));

  /* ---------------- áreas e abas ---------------- */
  const ICO = {
    carteiras:`<svg viewBox="0 0 24 24"><path d="M12 3.5a8.5 8.5 0 1 0 8.2 6.3"/><path d="M20.5 4.5v5h-5"/><text x="8.6" y="16" font-size="8.5" font-weight="700" stroke="none" fill="currentColor">K</text></svg>`,
    prospeccao:`<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21M8 10.5h5M10.5 8v5"/></svg>`,
    relatorios:`<svg viewBox="0 0 24 24"><path d="M4 20.5h16"/><path d="M6.5 17v-5M11 17V8M15.5 17v-7M20 17V5"/></svg>`,
    cadastro:`<svg viewBox="0 0 24 24"><rect x="3.5" y="4" width="17" height="16" rx="2"/><circle cx="9" cy="10" r="2.3"/><path d="M5.8 16.2c.6-1.9 1.8-2.9 3.2-2.9s2.6 1 3.2 2.9M14.5 9h4M14.5 12.5h4"/></svg>`,
    remuneracao:`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M14.8 9.2c-.5-1-1.6-1.5-2.8-1.5-1.6 0-2.8.8-2.8 2.1 0 2.9 5.8 1.6 5.8 4.4 0 1.3-1.3 2.2-3 2.2-1.3 0-2.5-.6-3-1.6M12 6v1.7M12 16.4V18"/></svg>`
  };
  const AREAS = {carteiras:{nome:"Recuperação", abas:[]}, prospeccao:{nome:"Comercial", abas:[]}, remuneracao:{nome:"Financeiro", abas:[]}, cadastro:{nome:"Cadastro", abas:[]}, relatorios:{nome:"Relatórios", abas:[]}};
  const aba = (area, id, nome, render, ordem = 50) => { AREAS[area].abas.push({id, nome, render, ordem}); AREAS[area].abas.sort((a, b) => a.ordem - b.ordem); };
  S.kcAba = S.kcAba || {};
  function renderArea(area){
    const host = $("#" + area); if (!host) return; const A = AREAS[area]; if (!A.abas.length){ host.innerHTML = ""; return; }
    const cur = A.abas.find(x => x.id === S.kcAba[area]) || A.abas[0]; S.kcAba[area] = cur.id;
    host.innerHTML = `<div class="kc-tabs" role="tablist">${A.abas.map(x => `<button type="button" data-kab="${x.id}" aria-pressed="${x.id === cur.id}">${esc(x.nome)}</button>`).join("")}</div><div id="kc-${area}-body" style="display:flex;flex-direction:column;gap:14px"></div>`;
    $$("[data-kab]", host).forEach(b => b.onclick = () => { S.kcAba[area] = b.dataset.kab; renderArea(area); });
    try{ cur.render($(`#kc-${area}-body`)); }catch(e){ console.warn(e); $(`#kc-${area}-body`).innerHTML = `<div class="banner">Não foi possível abrir esta aba: ${esc(e.message || e)}</div>`; }
  }
  const abrir = (area, id) => { S.kcAba[area] = id; if (S.view === area) renderArea(area); else go(area); };
  Object.keys(AREAS).forEach(area => { EXT_VIEWS[area] = () => renderArea(area); });
  (() => { const nav = $("nav.tabs"); if (!nav) return;
    const v = $("#v-cadeia");
    ["relatorios", "cadastro", "remuneracao", "prospeccao", "carteiras"].forEach(area => { if ($(`[data-go=${area}]`, nav)) return;
      const b = document.createElement("button"); b.type = "button"; b.dataset.go = area; b.innerHTML = ICO[area] + AREAS[area].nome; b.onclick = () => go(area); nav.prepend(b);
      if (v) v.insertAdjacentHTML("afterend", `<section class="view" id="v-${area}" data-view="${area}" hidden><div class="pad" id="${area}"></div></section>`); });
    /* abas do núcleo que não fazem sentido na recuperação de créditos ficam fora do menu */
    ["auditoria"].forEach(k => { const x = $(`[data-go=${k}]`, nav); if (x) x.hidden = true; });
    const ord = () => { ["remuneracao", "prospeccao", "carteiras"].forEach(a => { const b = $(`[data-go=${a}]`, nav); if (b && nav.firstElementChild !== b) nav.prepend(b); }); };
    if (/^#(carteiras|prospeccao|remuneracao|cadastro|relatorios)$/.test(location.hash)) setTimeout(() => go(location.hash.slice(1)), 400);
  })();

  /* ---------------- arquivos ---------------- */
  const nomeArq = t => String(t || "arquivo").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w]+/g, "_").replace(/^_|_$/g, "").slice(0, 60);
  const baixaXlsx = (abas, nome) => rptSave(KT_XLSX.gerar(abas), `KinseyCollections_${nomeArq(nome)}_${hoje()}.xlsx`, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  const baixaDocx = (P, o, nome) => rptSave(KT_DOCX.build(P, {headerColor:"011F4B", ...o}), `KinseyCollections_${nomeArq(nome)}_${hoje()}.docx`, "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
  const baixaPdf = (bytes, nome) => rptSave(bytes, `KinseyCollections_${nomeArq(nome)}_${hoje()}.pdf`, "application/pdf");
  const copia = t => { try{ navigator.clipboard.writeText(t); toast("Copiado"); }catch(e){ toast("Não foi possível copiar"); } };
  /* leitura de arquivo (PDF, Word, Excel, CSV, texto) com os leitores do núcleo */
  async function lerTexto(f){
    const n = f.name.toLowerCase(), buf = await f.arrayBuffer();
    if (/\.pdf$/.test(n)){ const r = await IMP.lerPDF(buf, true); return (r || []).map(x => x[0]).join("\n"); }
    if (/\.docx$/.test(n)){ const r = await IMP.lerDOCX(buf); return r.linhas ? r.linhas.join("\n") : (r.tabela || []).map(x => x.join(" ; ")).join("\n"); }
    if (/\.(xlsx|xlsm|ods|csv)$/.test(n)) return (await lerTabela(f)).map(r => r.join(" ; ")).join("\n");
    const t = new TextDecoder("utf-8").decode(buf); return /\uFFFD/.test(t) ? new TextDecoder("latin1").decode(buf) : t;
  }
  function csv(t){
    const ls = t.split(/\r?\n/).filter(l => l.trim()); if (!ls.length) return [];
    const sep = ["\t", ";", "|", ","].map(c => [c, ls[0].split(c).length - 1]).sort((a, b) => b[1] - a[1])[0][0];
    return ls.map(l => { const out = []; let cur = "", q = false; for (const ch of l){ if (ch === '"') q = !q; else if (ch === sep && !q){ out.push(cur.trim()); cur = ""; } else cur += ch; } out.push(cur.trim()); return out; });
  }
  async function lerTabela(f){
    const n = f.name.toLowerCase(), buf = await f.arrayBuffer();
    if (/\.xlsx$|\.xlsm$/.test(n)) return IMP.lerXLSX(buf);
    if (/\.ods$/.test(n)) return IMP.lerODS(buf);
    let t = new TextDecoder("utf-8").decode(buf); if (/\uFFFD/.test(t)) t = new TextDecoder("latin1").decode(buf);
    return csv(t);
  }
  /* tabela → objetos pelas colunas reconhecidas */
  function colunas(rows, mapa){
    const L = (rows || []).filter(r => r && r.some(c => String(c ?? "").trim())); if (!L.length) return [];
    let hi = L.findIndex(r => r.some(c => Object.values(mapa).some(re => re.test(nrm(c))))); if (hi < 0) hi = 0;
    const H = L[hi].map(c => nrm(c)), idx = {};
    Object.entries(mapa).forEach(([k, re]) => { const i = H.findIndex(h => re.test(h)); if (i >= 0) idx[k] = i; });
    return L.slice(hi + 1).map(r => Object.fromEntries(Object.entries(idx).map(([k, i]) => [k, r[i]])));
  }

  window.KT_COL = {GOLD, OURO, AZUL, CLARO, NEVOA, nrm, dig, r2, brl, brlC, pc, hoje, dBR, dias, addDias, valor, data, util, diaUtilMesSeguinte,
    P, faixa, dentroFaixa, perfilSugerido, ehPF, ehPJ, elegivel, equipe, pessoa, RT, GESTOR, souGestor, souSocio,
    lista, ops, titulos, recs, byId, ed, novoId, grava, altera, apaga, credores, devedores, pago, saldo, etapa, proxima, devedor,
    img, pdfImg, aba, abrir, renderArea, AREAS, nomeArq, baixaXlsx, baixaDocx, baixaPdf, copia, lerTexto, lerTabela, csv, colunas};
})();
