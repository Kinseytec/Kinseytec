/* ================= KINSEY CAPITAL · CORES DO MENU =================
   Cada item do menu tem a sua cor (ícone e nome, um pouco apagados); o item em uso fica com a cor forte,
   fundo levemente tingido, ícone mais grosso e a barra de destaque na mesma cor. */
(() => {
  /* cores vivas: azuis fortes, verdes, amarelos, laranja, rosa e roxo */
  const FIXA = {prospeccao:"#1E90FF", cadeia:"#00C2FF", orbita:"#8B5CFF", financas:"#FF3DAE", valuation:"#00E676", reforma:"#FFD600", auditoria:"#FF8C00", juridico:"#FFEA00", pos:"#76FF03", spa:"#FFB74D", ativos:"#00E5A0", impairment:"#00B8D4", esg:"#2EE59D", apresentacao:"#2979FF", evidencias:"#B388FF", relatorio:"#FFC400"};
  const COR = ["#40C4FF", "#FFD740", "#69F0AE", "#FF6E40"];
  const css = document.createElement("style");
  css.textContent = `nav.tabs button[data-go]{color:var(--mc,var(--muted));opacity:.86;transition:opacity .15s,background .15s;border-radius:10px}
nav.tabs button[data-go] svg{stroke:currentColor !important;color:currentColor !important}
nav.tabs button[data-go]:hover{opacity:.9}
nav.tabs button[data-go][aria-current="page"]{opacity:1;color:var(--mc);font-weight:800;background:rgba(255,255,255,.06);background:color-mix(in srgb,var(--mc) 24%,transparent);text-shadow:0 0 8px color-mix(in srgb,var(--mc) 55%,transparent)}
nav.tabs button[data-go][aria-current="page"] svg{stroke-width:2.4;filter:drop-shadow(0 0 7px var(--mc))}
nav.tabs button[data-go][aria-current="page"]::before{background:var(--mc);box-shadow:0 0 12px var(--mc);left:22%;right:22%;height:3px}
@media (max-width:899px){nav.tabs button[data-go]{min-width:58px!important;padding:7px 4px 6px!important}}
@media (min-width:900px){nav.tabs button[data-go][aria-current="page"]::before{left:0;right:auto;width:3px;height:auto}}`;
  document.head.appendChild(css);
  const pinta = () => { const nav = document.querySelector("nav.tabs"); if (!nav) return;
    [...nav.querySelectorAll("button[data-go]")].forEach((b, i) => { if (!b.style.getPropertyValue("--mc")) b.style.setProperty("--mc", FIXA[b.dataset.go] || COR[i % COR.length]); }); };
  const ordena = () => { const nav = document.querySelector("nav.tabs"); if (!nav) return; const g = k => nav.querySelector(`button[data-go="${k}"]`);
    const v = g("valuation"), r = g("reforma"); if (v && r && v.nextElementSibling !== r) v.after(r);
    const a = g("apresentacao"); if (a && nav.lastElementChild !== a) nav.appendChild(a); };
  /* nomes curtos no menu inferior (celular); o nome completo fica no title e volta no computador */
  const CURTO = {prospeccao:"Prospec.", cadeia:"Base", orbita:"Órbita", financas:"An. financ.", valuation:"Valuation", reforma:"Ref. trib.", auditoria:"Due dilig.", juridico:"Jurídico", pos:"PPA", spa:"SPA", ativos:"Ativos", impairment:"Impair.", esg:"ESG", apresentacao:"Relat.", evidencias:"Evid.", relatorio:"Relat."};
  const mq = window.matchMedia ? matchMedia("(max-width:899px)") : {matches:true};
  const encurta = () => { const nav = document.querySelector("nav.tabs"); if (!nav) return;
    nav.querySelectorAll("button[data-go]").forEach(b => { const t = [...b.childNodes].reverse().find(n => n.nodeType === 3 && n.textContent.trim()); if (!t) return;
      const atual = t.textContent.trim(), c = CURTO[b.dataset.go];
      if (atual !== c && atual !== b.dataset.cheio) b.dataset.cheio = atual; /* nome novo (troca de idioma) */
      const cheio = b.dataset.cheio || atual; if (!c) return; b.title = cheio; b.setAttribute("aria-label", cheio);
      const quer = mq.matches ? c : cheio; if (atual !== quer) t.textContent = quer; }); };
  const tudo = () => { ordena(); pinta(); encurta(); };
  if (mq.addEventListener) mq.addEventListener("change", encurta);
  tudo(); setTimeout(tudo, 0);
  /* itens incluídos depois (Ref. tributária e outros) também ganham cor */
  const nav = document.querySelector("nav.tabs"); if (nav && window.MutationObserver) { let ocupado = false; new MutationObserver(() => { if (ocupado) return; ocupado = true; tudo(); setTimeout(() => { ocupado = false; }, 0); }).observe(nav, {childList:true, subtree:true, characterData:true}); }
})();
