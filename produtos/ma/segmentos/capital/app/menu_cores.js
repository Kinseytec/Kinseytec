/* ================= KINSEY CAPITAL · CORES DO MENU =================
   Cada item do menu tem a sua cor (ícone e nome, um pouco apagados); o item em uso fica com a cor forte,
   fundo levemente tingido, ícone mais grosso e a barra de destaque na mesma cor. */
(() => {
  const FIXA = {prospeccao:"#38B6FF", cadeia:"#7C8CFF", orbita:"#B07CFF", financas:"#FF7CC8", valuation:"#FF6B6B", auditoria:"#FF9F43", juridico:"#F2C14E", pos:"#C8E04E", ativos:"#4ED18A", impairment:"#2ED3C6", esg:"#6EE7B7", reforma:"#E08AFF", apresentacao:"#5AC8FA", evidencias:"#A0A8FF", relatorio:"#FFD166"};
  const COR = ["#A0A8FF", "#FFD166", "#FF8A65", "#9AE6B4"];
  const css = document.createElement("style");
  css.textContent = `nav.tabs button[data-go]{color:var(--mc,var(--muted));opacity:.68;transition:opacity .15s,background .15s;border-radius:10px}
nav.tabs button[data-go] svg{stroke:currentColor !important;color:currentColor !important}
nav.tabs button[data-go]:hover{opacity:.9}
nav.tabs button[data-go][aria-current="page"]{opacity:1;color:var(--mc);font-weight:800;background:rgba(255,255,255,.06);background:color-mix(in srgb,var(--mc) 18%,transparent)}
nav.tabs button[data-go][aria-current="page"] svg{stroke-width:2.3;filter:drop-shadow(0 0 6px var(--mc))}
nav.tabs button[data-go][aria-current="page"]::before{background:var(--mc);box-shadow:0 0 12px var(--mc);left:22%;right:22%;height:3px}
@media (min-width:900px){nav.tabs button[data-go][aria-current="page"]::before{left:0;right:auto;width:3px;height:auto}}`;
  document.head.appendChild(css);
  const pinta = () => { const nav = document.querySelector("nav.tabs"); if (!nav) return;
    [...nav.querySelectorAll("button[data-go]")].forEach((b, i) => { if (!b.style.getPropertyValue("--mc")) b.style.setProperty("--mc", FIXA[b.dataset.go] || COR[i % COR.length]); }); };
  pinta();
  /* itens incluídos depois (Ref. tributária e outros) também ganham cor */
  const nav = document.querySelector("nav.tabs"); if (nav && window.MutationObserver) new MutationObserver(pinta).observe(nav, {childList:true});
})();
