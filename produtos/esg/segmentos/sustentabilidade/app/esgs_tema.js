/* ================= TEMA DO ESG E SUSTENTABILIDADE (escuro, verde predominante, cores KinseyTec) =================
   O núcleo é escuro em navy e "espaço" quase preto. Este produto mantém o tema escuro (letras claras, alto contraste),
   mas troca o preto pelo verde da sustentabilidade e usa as cores do branding KinseyTec:
     · Navy KinseyTec (#011F4B) na barra superior, em degradê para o verde;
     · fundos em verde-floresta profundo (#0C3A2E, #114536, #175443), sem preto;
     · texto Fog KinseyTec (#E6E8EC); cinza esverdeado nos textos secundários;
     · Azul KinseyTec (#0473C3) e Azul Oceano (#0A5CA8) no oceano do globo; Ciano Tec (#38B6FF) em links e mira;
     · verde (#2E9E5B), verde-mata (#1B5E20) e menta (#3DDC97) nos destaques e botões principais; ouro (#D4A72C) nos detalhes.
   Globo: céu verde-noite, oceano azul KinseyTec, continentes verdes, Brasil verde com borda ouro.
   Carregado por último: sobrepõe as variáveis do núcleo. */
(() => {
  const C = {fundo: "#0C3A2E", sup: "#114536", sup2: "#175443", barra: "#0A3328", texto: "#E6E8EC", muted: "#A6C2B5", navy: "#011F4B", azul: "#0473C3", oceano: "#0A5CA8", ciano: "#38B6FF",
    verde: "#2E9E5B", mata: "#1B5E20", menta: "#3DDC97", folha: "#7BC67E", ouro: "#D4A72C"};
  window.KT_TEMA = C;
  /* globo: céu verde-noite, oceano azul KinseyTec, terra verde */
  window.ORB_TEMA = {ceu0: "#124a3a", ceu1: "#062019", estrela: "#d7f5e6", atm0: "rgba(61,220,151,.45)", atm1: "rgba(56,182,255,.16)", atm2: "rgba(56,182,255,0)",
    mar0: "#0A5CA8", mar1: "#06397A", mar2: "#03245A", grade: "rgba(170,230,200,.10)", terra: "#24614A", fronteira: "rgba(190,235,210,.25)",
    brilho: "rgba(61,220,151,.55)", brasil: "#2F7D56", brasilBorda: "rgba(212,167,44,.85)", ufLinha: a => `rgba(200,240,215,${a})`, ufTexto: "rgba(230,240,232,.62)",
    rota: "rgba(61,220,151,.45)", rotaSel: "rgba(56,182,255,.95)", cliente: C.texto, marcaBorda: "#062019", rotulo: "rgba(230,232,236,.85)", rotuloAlvo: C.texto, mira: C.ciano};
  const st = document.createElement("style"); st.id = "kt-tema-verde";
  st.textContent = `:root{--space:${C.fundo};--navy:${C.barra};--panel:${C.sup};--panel-2:${C.sup2};--line:rgba(166,226,196,.16);--line-2:rgba(166,226,196,.30);
      --fog:${C.texto};--muted:${C.muted};--glow:${C.menta};--accent:${C.azul};--ok:${C.menta};color-scheme:dark}
    body{background:${C.fundo}}
    .topbar{background:linear-gradient(90deg,${C.navy} 0%,#06304A 45%,#0B4A38 100%)!important}
    .brand b span{color:${C.menta}!important}
    .pricebar{background:linear-gradient(90deg,#08402F,#0B4A38)!important}
    nav.tabs{background:linear-gradient(180deg,#0B3D2F,${C.barra})}
    nav.tabs button[aria-current="page"]{color:#FFFFFF;background:linear-gradient(180deg,rgba(61,220,151,.14),transparent)}
    .ctrls button,.lvl button,.chip,.orb-lupa{background:rgba(10,51,40,.85)!important}
    .orb-busca input{background:rgba(10,51,40,.92)!important}.orb-tit{color:${C.menta}!important}
    .orb-res{background:rgba(12,58,46,.98)!important}.orb-res button:hover,.orb-res button.on{background:rgba(61,220,151,.12)!important}
    .target{background:linear-gradient(180deg,rgba(17,69,54,.94),rgba(10,51,40,.96))!important}
    .nat-leg{background:rgba(10,51,40,.88)!important}
    .sheet{background:${C.barra}}.scrim{background:rgba(3,24,18,.66)}
    .btn.primary,#esgc .btn.primary,.sheet .btn.primary{background:linear-gradient(120deg,${C.verde},${C.mata})!important;border-color:${C.menta}!important;color:#fff!important}
    .btn.primary:hover{filter:brightness(1.08)}
    .fbtn[aria-pressed="true"]{border-color:${C.menta}}
    .fld input,.fld select,.fld textarea,.qcls,.why,.reasons li,.result{background:#0A3328}
    .prog i{background:linear-gradient(90deg,${C.verde},${C.menta})}
    a{color:${C.ciano}}`;
  document.head.appendChild(st);
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = C.navy;
  if (typeof G !== "undefined" && G) G.dirty = true;
})();
