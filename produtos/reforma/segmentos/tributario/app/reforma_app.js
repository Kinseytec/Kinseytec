/* ================= KINSEYTEC – REFORMA TRIBUTÁRIA · SISTEMA PRÓPRIO =================
   Só neste sistema (produtos/reforma): o menu passa a ter as partes da reforma tributária (Painel, Empresas,
   Segmentos, Legislação, Comercial, Controles, Curso) e as telas do M&A (órbita, valuation, due diligence etc.)
   ficam fora. O sistema abre no Painel da reforma. A Kim fica no canto inferior direito. */
if (typeof EXT_VIEWS !== "undefined" && EXT_VIEWS.reforma) (() => {
  window.KT_SO_REFORMA = true;
  const SUB = [
    ["orbita", "Órbita", '<circle cx="12" cy="12" r="8"/><path d="M4 12h16"/><path d="M12 4c2.5 2.2 3.8 5 3.8 8s-1.3 5.8-3.8 8c-2.5-2.2-3.8-5-3.8-8s1.3-5.8 3.8-8z"/>'],
    ["cadastro", "Cadastro", '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M17 8v6M14 11h6"/>'],
    ["empresas", "Empresas", '<path d="M4 20V8l6-4v16"/><path d="M10 20V10l10 3v7"/><path d="M3 20h18"/>'],
    ["documentos", "Documentos", '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/><path d="M9 13l2 2 4-4"/>'],
    ["diagnostico", "Diagnóst.", '<path d="M4 4h16v16H4z"/><path d="M8 15l3-3 2 2 4-5"/><path d="M8 8h3"/>'],
    ["splitbase", "Split", '<path d="M3 12h7"/><path d="M10 12l4-5h7"/><path d="M10 12l4 5h7"/><circle cx="3" cy="12" r="1.5"/>'],
    ["precos", "Preços", '<path d="M20 12l-8 8-8-8V4h8z"/><circle cx="8.5" cy="8.5" r="1.5"/>'],
    ["transfer", "Transfer.", '<path d="M4 8h13l-3-3"/><path d="M20 16H7l3 3"/>'],
    ["estudo", "Estudo", '<path d="M4 19V5"/><path d="M4 19h16"/><path d="M7 15l4-4 3 3 5-6"/>'],
    ["segmentos", "Segmentos", '<circle cx="12" cy="12" r="8"/><path d="M12 4v8l6 4"/>'],
    ["propostas", "Propostas", '<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4"/><path d="M10 12h6M10 16h6"/><path d="M4 7v14h3"/>'],
    ["valuation", "Valuation", '<path d="M4 19h16"/><path d="M6 16l4-5 3 3 5-7"/><circle cx="18" cy="7" r="1.6"/>'],
    ["relatorios", "Relatórios", '<path d="M6 3h9l3 3v15H6z"/><path d="M9 15v-3M12 15V9M15 15v-5"/>'],
    ["controles", "Controles", '<path d="M5 6h14M5 12h14M5 18h14"/><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="8" cy="18" r="1.6"/>'],
    ["painel", "Prospec.", '<path d="M4 13h6V4H4z"/><path d="M14 20h6V11h-6z"/><path d="M4 20h6v-3H4z"/><path d="M14 7h6V4h-6z"/>'],
    ["comercial", "Comercial", '<path d="M4 12l5 5L20 6"/>'],
    ["noticias", "Notícias", '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/>'],
    ["leis", "Leis", '<path d="M6 3h9l3 3v15H6z"/><path d="M9 10h6M9 14h6M9 18h4"/>'],
    ["curso", "Curso", '<rect x="3" y="5" width="18" height="13" rx="2"/><path d="M10 9l5 2.5-5 2.5z"/>']];
  /* nome completo (dica ao passar o mouse e leitor de tela) e cor de cada grupo do menu */
  const NOME = {precos:"Preços e repasse", valuation:"Valuation (consulta)", orbita:"Órbita", documentos:"Documentos", cadastro:"Cadastro", empresas:"Empresas", diagnostico:"Diagnóstico", splitbase:"Split payment", estudo:"Estudo geral", segmentos:"Segmentos", painel:"Prospecção", comercial:"Comercial", leis:"Legislação", controles:"Controles", noticias:"Notícias", transfer:"Preços de transferência", propostas:"Propostas", curso:"Curso e vídeo", relatorios:"Relatórios"};
  const COR = k => k === "orbita" ? "#38B6FF" : ["cadastro", "empresas", "documentos"].includes(k) ? "#38B6FF" : ["diagnostico", "splitbase", "precos", "transfer", "estudo", "segmentos"].includes(k) ? "#2DD4BF" : ["relatorios", "propostas", "valuation", "controles"].includes(k) ? "#F5B14C" : ["painel", "comercial", "noticias"].includes(k) ? "#B69CFF" : "#9FB6DA";
  const GRUPO = {"orbita": "KinseyTec", "cadastro": "Cadastro", "documentos": "Documentos importados", "diagnostico": "Diagnósticos", "propostas": "Trabalhos gerais", "painel": "Comercial e notícias", "leis": "Base e aprendizado"}; /* títulos dos grupos no menu lateral */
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
    nav.tabs .rt-grupo{color:#9fb6da}
    #rtab select,#rtab input{max-width:100%;box-sizing:border-box}
    .kt-logo-gl{position:relative;display:inline-block;flex:none;line-height:0} .kt-logo-gl canvas{position:absolute;pointer-events:none}`;
  document.head.appendChild(st);
  /* tipografia no celular: 5 níveis (apoio 12,5 · corpo 14 · subtítulo 16 · título 19 · destaque 20); ?tipo=antigo volta ao formato anterior */
  { const ant = /[?&]tipo=antigo/.test(location.search); try{ if (/[?&]tipo=/.test(location.search)) localStorage.setItem("kt-tipo", ant ? "antigo" : "novo"); }catch(e){}
    let usa = !ant; try{ if (!/[?&]tipo=/.test(location.search) && localStorage.getItem("kt-tipo") === "antigo") usa = false; }catch(e){}
    if (usa){ document.body.classList.add("kt-tipo"); const tp = document.createElement("style"); tp.textContent = `@media (max-width:860px){
body.kt-tipo :is(#rtab,#layer){font-size:14px;line-height:1.45}
body.kt-tipo :is(#rtab,#layer) h2{font-size:19px!important;line-height:1.25}
body.kt-tipo :is(#rtab,#layer) :is(h3,h4){font-size:16px!important;line-height:1.3}
body.kt-tipo :is(#rtab,#layer) .eyebrow{font-size:11px!important;letter-spacing:.06em}
body.kt-tipo :is(#rtab,#layer) :is(p,li,td,label,summary,.banner,select,input,textarea){font-size:14px}
body.kt-tipo :is(#rtab,#layer) :is(.sub,small,th,.hint,.rt-chip,.fbtn,.tbl-msg,.tbl-modo){font-size:12.5px!important}
body.kt-tipo :is(#rtab,#layer) .btn{font-size:13.5px}
body.kt-tipo :is(#rtab,#layer) .dd-k > span{font-size:11px!important;letter-spacing:.04em}
body.kt-tipo :is(#rtab,#layer) .dd-k > b,body.kt-tipo :is(#rtab,#layer) .rt-big{font-size:20px!important;line-height:1.15}
body.kt-tipo :is(#rtab,#layer) .tbl.cartao td{text-align:left!important;font-size:14px}
body.kt-tipo :is(#rtab,#layer) .tbl.cartao td::before{font-size:11px}
body.kt-tipo :is(#rtab,#layer) .dd-k > small{font-size:12.5px!important}
body.kt-tipo :is(#rtab,#layer) [style*="font-size:9.5px"],body.kt-tipo :is(#rtab,#layer) [style*="font-size:10px"],body.kt-tipo :is(#rtab,#layer) [style*="font-size:10.5px"],body.kt-tipo :is(#rtab,#layer) [style*="font-size:11px"],body.kt-tipo :is(#rtab,#layer) [style*="font-size:11.5px"],body.kt-tipo :is(#rtab,#layer) [style*="font-size:12px"]{font-size:12.5px!important}
body.kt-tipo :is(#rtab,#layer) [style*="font-size:12.5px"],body.kt-tipo :is(#rtab,#layer) [style*="font-size:13px"],body.kt-tipo :is(#rtab,#layer) [style*="font-size:13.5px"],body.kt-tipo :is(#rtab,#layer) [style*="font-size:14px"]{font-size:14px!important}
body.kt-tipo :is(#rtab,#layer) [style*="font-size:15px"],body.kt-tipo :is(#rtab,#layer) [style*="font-size:16px"]{font-size:16px!important}
body.kt-tipo :is(#rtab,#layer) [style*="font-size:18px"],body.kt-tipo :is(#rtab,#layer) [style*="font-size:19px"],body.kt-tipo :is(#rtab,#layer) [style*="font-size:20px"]{font-size:19px!important}
body.kt-tipo :is(#rtab,#layer) [style*="font-size:22px"],body.kt-tipo :is(#rtab,#layer) [style*="font-size:24px"],body.kt-tipo :is(#rtab,#layer) [style*="font-size:26px"],body.kt-tipo :is(#rtab,#layer) [style*="font-size:28px"],body.kt-tipo :is(#rtab,#layer) [style*="font-size:30px"]{font-size:20px!important}
}`; document.head.appendChild(tp); } }
  /* globo do símbolo da KinseyTec girando como a Terra: eixo em pé, de oeste para leste, uma volta a cada 30 s.
     Os anéis e os satélites da imagem ficam parados; só o globo (desenhado por cima, com os continentes) gira.
     Parado para quem pede menos movimento; sem os mapas, fica a imagem original. */
  const globoLogo = () => { try{ const img = $(".brand .logo"); if (!img || img.dataset.gl || !window.d3 || !window.topojson) return; const w = JSON.parse(($("#geo-world") || {}).textContent || "null"); if (!w) return;
    img.dataset.gl = 1; const box = document.createElement("span"); box.className = "kt-logo-gl"; img.parentNode.insertBefore(box, img); box.appendChild(img);
    const sz = img.getBoundingClientRect().width || 40, R = sz * .262, c = document.createElement("canvas"), dpr = Math.min(3, window.devicePixelRatio || 1), L = R * 2 + 2;
    c.width = c.height = Math.round(L * dpr); Object.assign(c.style, {width:L + "px", height:L + "px", left:(sz * .496 - L / 2) + "px", top:(sz * .496 - L / 2) + "px"}); box.appendChild(c);
    const g = c.getContext("2d"); g.scale(dpr, dpr); const terra = topojson.feature(w, w.objects.land || w.objects.countries), pr = d3.geoOrthographic().scale(R).translate([L / 2, L / 2]).clipAngle(90), path = d3.geoPath(pr, g), grat = d3.geoGraticule10();
    const oceano = g.createRadialGradient(L / 2 - R * .35, L / 2 - R * .35, R * .1, L / 2, L / 2, R); oceano.addColorStop(0, "#1C7FD6"); oceano.addColorStop(1, "#063F86");
    const desenha = lon => { g.clearRect(0, 0, L, L); pr.rotate([lon, -12, 0]);
      g.beginPath(); g.arc(L / 2, L / 2, R, 0, 2 * Math.PI); g.fillStyle = oceano; g.fill();
      g.beginPath(); path(grat); g.strokeStyle = "rgba(170,215,250,.28)"; g.lineWidth = .45; g.stroke();
      g.beginPath(); path(terra); g.fillStyle = "#7CC6F4"; g.fill();
      g.beginPath(); g.arc(L / 2, L / 2, R - .3, 0, 2 * Math.PI); g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = .7; g.stroke(); };
    const parado = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches, T0 = performance.now(); let ult = 0;
    desenha(45); if (parado) return;
    const passo = t => { if (t - ult > 50){ ult = t; desenha(45 + (t - T0) / 30000 * 360); } requestAnimationFrame(passo); }; requestAnimationFrame(passo);
  }catch(er){ console.warn(er); } };
  setTimeout(globoLogo, 300);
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
