/* ================= TEMA CLARO DO ESG E SUSTENTABILIDADE =================
   O núcleo é escuro (navy e "espaço"); este produto usa um tema claro de sustentabilidade com as cores do branding
   KinseyTec: fundo verde muito suave, superfícies brancas, texto navy KinseyTec (#011F4B), azul KinseyTec (#0473C3)
   nos links, verde da sustentabilidade (#2E9E5B e mata #1B5E20) nos destaques e ouro (#D4A72C) nos detalhes.
   O globo fica de dia: céu claro, oceano azul KinseyTec, continentes verdes e Brasil em verde-folha.
   Carregado por último: sobrepõe as variáveis do núcleo e as cores fixas pensadas para o fundo escuro. */
(() => {
  const C = {fundo: "#F2F7F0", sup: "#FFFFFF", sup2: "#E8F3E5", texto: "#0E2A47", muted: "#5A6B7E", navy: "#011F4B", azul: "#0473C3", verde: "#2E9E5B", mata: "#1B5E20", folha: "#7BC67E", ouro: "#D4A72C",
    ok: "#1E8E4E", warn: "#B7791F", bad: "#D64545"};
  window.KT_TEMA = C;
  /* globo de dia */
  window.ORB_TEMA = {ceu0: "#F7FBF5", ceu1: "#D9ECE3", estrela: "rgba(0,0,0,0)", atm0: "rgba(46,158,91,.30)", atm1: "rgba(4,115,195,.12)", atm2: "rgba(4,115,195,0)",
    mar0: "#9BD0EC", mar1: "#5FA6D6", mar2: "#3B82BE", grade: "rgba(255,255,255,.35)", terra: "#CFE5BF", fronteira: "rgba(27,94,32,.30)",
    brilho: "rgba(46,158,91,.45)", brasil: "#A9D693", brasilBorda: "rgba(27,94,32,.75)", ufLinha: a => `rgba(27,94,32,${a})`, ufTexto: "rgba(14,42,71,.62)",
    rota: "rgba(1,31,75,.35)", rotaSel: "rgba(4,115,195,.95)", cliente: C.navy, marcaBorda: "#FFFFFF", rotulo: "rgba(14,42,71,.85)", rotuloAlvo: C.navy, mira: C.azul};
  const st = document.createElement("style"); st.id = "kt-tema-claro";
  st.textContent = `:root{--space:${C.fundo};--navy:${C.sup};--panel:${C.sup};--panel-2:${C.sup2};--line:rgba(1,31,75,.12);--line-2:rgba(1,31,75,.22);
      --fog:${C.texto};--muted:${C.muted};--glow:${C.verde};--accent:${C.azul};--ok:${C.ok};--warn:${C.warn};--bad:${C.bad};--menta:${C.verde};color-scheme:light}
    body{background:${C.fundo}}
    .topbar{background:linear-gradient(90deg,#FFFFFF,#F1F8EE)!important;box-shadow:0 1px 8px rgba(1,31,75,.06)}
    .brand b{color:${C.navy}}.brand b span{color:${C.verde}!important}.brand small{color:${C.mata}}
    .kimbtn{background:rgba(46,158,91,.10);border-color:${C.verde};color:${C.mata}}
    .pricebar{background:linear-gradient(90deg,#E6F2E3,#F4FAF2)!important;color:${C.texto}}
    nav.tabs{background:#FFFFFF;box-shadow:0 -1px 8px rgba(1,31,75,.06)}nav.tabs button{color:${C.muted}}
    nav.tabs button[aria-current="page"]{color:${C.mata}!important;background:linear-gradient(180deg,rgba(46,158,91,.10),transparent)}
    nav.tabs [data-go="orbita"] svg{stroke:${C.verde}!important}
    .ctrls button,.lvl button{background:rgba(255,255,255,.9)!important;color:${C.navy};box-shadow:0 2px 8px rgba(1,31,75,.10)}
    .target{background:rgba(255,255,255,.96)!important;box-shadow:0 6px 24px rgba(1,31,75,.16);color:${C.texto}}
    .chip{background:rgba(255,255,255,.92)!important;color:${C.texto};box-shadow:0 2px 8px rgba(1,31,75,.08)}.chip[aria-pressed="true"]{border-color:${C.verde}}
    .orb-tit{color:${C.mata}!important;text-shadow:0 0 6px rgba(255,255,255,.9)}
    .orb-res{background:rgba(255,255,255,.98)!important;box-shadow:0 10px 30px rgba(1,31,75,.18)!important}.orb-res button:hover,.orb-res button.on{background:rgba(46,158,91,.10)!important}
    .orb-busca input{background:rgba(255,255,255,.95)!important;color:${C.texto};box-shadow:0 2px 10px rgba(1,31,75,.10)}
    .hud,.hud b{color:${C.navy}}.hud{text-shadow:0 0 6px rgba(255,255,255,.9)}
    .card,.stat,.node,.ct,.ev{box-shadow:0 1px 4px rgba(1,31,75,.05)}
    .btn{background:#FFFFFF;color:${C.texto}}.btn:hover{border-color:${C.verde}}.btn.ghost{background:transparent}
    .btn.primary,#esgc .btn.primary,.sheet .btn.primary{background:linear-gradient(120deg,${C.verde},${C.mata})!important;border-color:${C.mata}!important;color:#fff!important}
    .fbtn[aria-pressed="true"]{border-color:${C.verde};background:rgba(46,158,91,.10)}
    #esgc .fbtn[aria-pressed="true"]{color:#fff}
    .fld input,.fld select,.fld textarea,.qcls,.search{background:#FFFFFF;color:${C.texto}}
    .scrim{background:rgba(14,42,71,.35)}.sheet{box-shadow:0 -8px 30px rgba(1,31,75,.18)}
    .lightbox{background:rgba(14,42,71,.88)}.ev .th .gps{background:rgba(255,255,255,.85);color:${C.texto}}
    .toast{background:${C.navy}!important;color:#fff!important}
    .langbtn button[aria-pressed="true"]{background:${C.azul};color:#fff}
    .prog{background:rgba(1,31,75,.08)}.prog i{background:linear-gradient(90deg,${C.verde},${C.folha})}
    #esgc .eyebrow,.eyebrow{color:${C.mata}}
    #esgc .card h3{border-left-color:${C.verde}!important}
    table th{color:${C.muted}}
    .nat-leg{background:rgba(255,255,255,.92)!important;color:${C.texto}!important;border-color:rgba(46,158,91,.45)!important;box-shadow:0 2px 10px rgba(1,31,75,.10)}
    .nat-why{background:rgba(1,31,75,.05);border-color:rgba(1,31,75,.25);color:${C.texto}}
    .nat-why-alto{background:rgba(214,69,69,.08);border-color:rgba(214,69,69,.5);color:#B83232}.nat-why-medio{background:rgba(183,121,31,.08);border-color:rgba(183,121,31,.5);color:#8F5E12}.nat-why-baixo{background:rgba(30,142,78,.08);border-color:rgba(30,142,78,.5);color:${C.ok}}
    .pill.r-alto{color:#B83232}.pill.r-medio{color:#8F5E12}.pill.r-baixo{color:${C.ok}}
    /* cores fixas pensadas para o fundo escuro (estilos em linha dos módulos) */
    [style*="color:#3DDC97"],[style*="color: #3DDC97"]{color:${C.ok}!important}
    [style*="color:#E6E8EC"],[style*="color:#C8D3E3"],[style*="color:#cfe3ff"]{color:${C.texto}!important}
    [style*="color:#F5C86B"],[style*="color:#F2B33D"],[style*="color:#D4A72C"]{color:#9A7311!important}
    [style*="color:#FF9A9A"],[style*="color:#FF6B6B"]{color:#B83232!important}
    [style*="color:#38B6FF"]{color:${C.azul}!important}[style*="color:#7BC67E"]{color:${C.verde}!important}
    [style*="background:#011F4B"],[style*="background: #011F4B"],[style*="background:rgba(1,31,75"]{background:#FFFFFF!important;color:${C.texto}}
    [style*="border:2px solid #3DDC97"]{border-color:${C.verde}!important}`;
  document.head.appendChild(st);
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = "#FFFFFF";
  if (typeof G !== "undefined" && G) G.dirty = true;
})();
