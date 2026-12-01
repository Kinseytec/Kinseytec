/* ================= KINSEYTEC – REFORMA TRIBUTÁRIA · SISTEMA PRÓPRIO =================
   Só neste sistema (produtos/reforma): o menu passa a ter as partes da reforma tributária (Painel, Empresas,
   Segmentos, Legislação, Comercial, Controles, Curso) e as telas do M&A (órbita, valuation, due diligence etc.)
   ficam fora. O sistema abre no Painel da reforma. A Kim fica no canto inferior direito. */
if (typeof EXT_VIEWS !== "undefined" && EXT_VIEWS.reforma) (() => {
  window.KT_SO_REFORMA = true;
  const SUB = [
    ["orbita", "Órbita", '<circle cx="12" cy="12" r="8"/><path d="M4 12h16"/><path d="M12 4c2.5 2.2 3.8 5 3.8 8s-1.3 5.8-3.8 8c-2.5-2.2-3.8-5-3.8-8s1.3-5.8 3.8-8z"/>'],
    ["cadastro", "Cadastro", '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M17 8v6M14 11h6"/>'],
    ["documentos", "Documentos", '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/><path d="M9 13l2 2 4-4"/>'],
    ["empresas", "Empresas", '<path d="M4 20V8l6-4v16"/><path d="M10 20V10l10 3v7"/><path d="M3 20h18"/>'],
    ["diagnostico", "Diagnóst.", '<path d="M4 4h16v16H4z"/><path d="M8 15l3-3 2 2 4-5"/><path d="M8 8h3"/>'],
    ["precos", "Preços", '<path d="M20 12l-8 8-8-8V4h8z"/><circle cx="8.5" cy="8.5" r="1.5"/>'],
    ["splitbase", "Split", '<path d="M3 12h7"/><path d="M10 12l4-5h7"/><path d="M10 12l4 5h7"/><circle cx="3" cy="12" r="1.5"/>'],
    ["estudo", "Estudo", '<path d="M4 19V5"/><path d="M4 19h16"/><path d="M7 15l4-4 3 3 5-6"/>'],
    ["segmentos", "Segmentos", '<circle cx="12" cy="12" r="8"/><path d="M12 4v8l6 4"/>'],
    ["transfer", "Transfer.", '<path d="M4 8h13l-3-3"/><path d="M20 16H7l3 3"/>'],
    ["controles", "Controles", '<path d="M5 6h14M5 12h14M5 18h14"/><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="8" cy="18" r="1.6"/>'],
    ["leis", "Leis", '<path d="M6 3h9l3 3v15H6z"/><path d="M9 10h6M9 14h6M9 18h4"/>'],
    ["painel", "Prospec.", '<path d="M4 13h6V4H4z"/><path d="M14 20h6V11h-6z"/><path d="M4 20h6v-3H4z"/><path d="M14 7h6V4h-6z"/>'],
    ["comercial", "Comercial", '<path d="M4 12l5 5L20 6"/>'],
    ["propostas", "Propostas", '<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4"/><path d="M10 12h6M10 16h6"/><path d="M4 7v14h3"/>'],
    ["curso", "Curso", '<rect x="3" y="5" width="18" height="13" rx="2"/><path d="M10 9l5 2.5-5 2.5z"/>'],
    ["noticias", "Notícias", '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/>'],
    ["valuation", "Valuation", '<path d="M4 19h16"/><path d="M6 16l4-5 3 3 5-7"/><circle cx="18" cy="7" r="1.6"/>'],
    ["relatorios", "Relatórios", '<path d="M6 3h9l3 3v15H6z"/><path d="M9 15v-3M12 15V9M15 15v-5"/>']];
  /* nome completo (dica ao passar o mouse e leitor de tela) e cor de cada grupo do menu */
  const NOME = {precos:"Preços e repasse", valuation:"Valuation (consulta)", orbita:"Órbita", documentos:"Documentos", cadastro:"Cadastro", empresas:"Empresas", diagnostico:"Diagnóstico", splitbase:"Split payment", estudo:"Estudo geral", segmentos:"Segmentos", painel:"Prospecção", comercial:"Comercial", leis:"Legislação", controles:"Controles", noticias:"Notícias", transfer:"Preços de transferência", propostas:"Propostas", curso:"Curso e vídeo", relatorios:"Relatórios"};
  const COR = k => k === "orbita" ? "#38B6FF" : k === "valuation" ? "#F2C14E" : ["cadastro", "empresas", "documentos"].includes(k) ? "#38B6FF" : ["diagnostico", "precos", "splitbase", "estudo", "segmentos", "transfer", "controles", "leis"].includes(k) ? "#2DD4BF" : ["painel", "comercial", "propostas", "curso"].includes(k) ? "#B69CFF" : "#F5B14C";
  const GRUPO = {"orbita": "KinseyTec", "cadastro": "Cadastro e documentos", "diagnostico": "Análises", "painel": "Comercial e cursos", "noticias": "Notícias", "valuation": "Consulta e relatórios"}; /* títulos dos grupos no menu lateral */
  const st = document.createElement("style");
  st.textContent = `nav.tabs button:not([data-go^="rt-"]){display:none!important} #pricebar,#kim-tour,.vw-top,.vw-fim{display:none!important}
    nav.tabs [data-go^="rt-"] svg{fill:none;stroke:currentColor} #rtab .dd-tabs{display:none}
    nav.tabs .rt-grupo{display:none;font-size:9.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);padding:10px 6px 2px;text-align:center}
    @media (min-width:900px){nav.tabs .rt-grupo{display:block}}
    nav.tabs [data-go^="rt-"]{color:#d6e4ff;font-weight:600;border-radius:10px;transition:background .15s,color .15s}
    nav.tabs [data-go^="rt-"] svg{stroke:var(--c);opacity:.95}
    nav.tabs [data-go^="rt-"]:hover{background:color-mix(in srgb,var(--c) 14%,transparent)}
    nav.tabs [data-go^="rt-"][aria-current="page"]{color:#fff;background:color-mix(in srgb,var(--c) 30%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--c) 70%,transparent)}
    nav.tabs [data-go^="rt-"][aria-current="page"] svg{stroke:#fff}
    nav.tabs [data-go^="rt-"][aria-current="page"]::before{background:var(--c)!important;box-shadow:0 0 10px var(--c)!important}
    nav.tabs .rt-grupo{color:#9fb6da}`;
  document.head.appendChild(st);
  const nav = $("nav.tabs");
  if (nav && !$("[data-go^=rt-]", nav)) nav.insertAdjacentHTML("afterbegin", SUB.map(([k, l, ic]) => `${GRUPO[k] ? `<div class="rt-grupo" aria-hidden="true">${GRUPO[k]}</div>` : ""}<button type="button" data-go="rt-${k}" title="${NOME[k] || l}" aria-label="${NOME[k] || l}" style="--c:${COR(k)}"><svg viewBox="0 0 24 24" stroke-width="1.8">${ic}</svg>${l}</button>`).join(""));
  const marca = () => $$("nav.tabs [data-go^=rt-]").forEach(b => b.dataset.go === "rt-" + (S.rtTab || "orbita") ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  /* toda navegação leva à reforma; os botões do menu escolhem a parte */
  const _go = go;
  go = function(v){ if (/^rt-/.test(String(v))) S.rtTab = String(v).slice(3); _go("reforma"); marca(); };
  $$("nav.tabs [data-go^=rt-]").forEach(b => b.onclick = () => go(b.dataset.go));
  /* dentro da aba, os atalhos internos (ex.: "Ir para Legislação") também atualizam o menu */
  { const _r = EXT_VIEWS.reforma; EXT_VIEWS.reforma = function(){ const x = _r.apply(this, arguments); marca(); return x; }; }
  const abrir = () => { if (S.view !== "reforma"){ S.rtTab = S.rtTab || "orbita"; go("rt-" + S.rtTab); } };
  setTimeout(abrir, 0); window.addEventListener("load", () => setTimeout(abrir, 200));
  document.title = "KinseyTec – Reforma Tributária";
})();
