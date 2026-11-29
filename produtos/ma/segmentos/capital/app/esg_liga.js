/* ================= ESG NO M&A · LIGAÇÕES =================
   Liga o ESG (esg.js, método das cadeias, e esg_ma.js, adaptação ao M&A) às telas do M&A:
   - aba ESG no menu (carteira de targets e pacotes importados das cadeias), depois do Impairment;
   - o cartão "ESG do target" do dossiê fica no lugar do cartão de fornecedor das cadeias (sem duplicar);
   - o relatório usa a seção "ESG dos targets" (a seção de materialidade da cadeia de fornecedores não se aplica ao M&A);
   - red flags ESG no painel do mandato, linha ESG anônima no teaser e tese ESG do investidor no matching
     (ligados em painel_ma.js, teaser.js, matching.js e base_inicial.js). */
if (typeof ESGMA !== "undefined" && ESGMA.avaliar) (() => {
  /* aba ESG */
  (() => { const nav = $("nav.tabs"), ref = nav && ($("[data-go=impairment]", nav) || $("[data-go=apresentacao]", nav)); if (!nav || $("[data-go=esg]", nav)) return;
    const bt = `<button type="button" data-go="esg"><svg viewBox="0 0 24 24"><path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15"/><path d="M5 19c3-4 6-7 10-9"/></svg>ESG</button>`;
    if (ref) ref.insertAdjacentHTML("afterend", bt); else nav.insertAdjacentHTML("beforeend", bt);
    const v = document.querySelector("main .view:last-of-type") || document.querySelector("main"); if (!$("#v-esg")) v.insertAdjacentHTML("afterend", `<section class="view" id="v-esg" data-view="esg" hidden><div class="pad"><div id="esg"></div></div></section>`);
    $("[data-go=esg]", nav).onclick = () => go("esg"); })();
  /* sem duplicar o cartão ESG no dossiê; cor do ícone */
  const st = document.createElement("style"); st.textContent = `#sup-body #esg-forn{display:none!important}nav.tabs [data-go="esg"] svg{stroke:#3DDC97;color:#3DDC97;fill:none}`; document.head.appendChild(st);
  /* relatório: tira a seção de materialidade da cadeia de fornecedores (própria das cadeias) */
  if (typeof RPT_EXT !== "undefined"){ for (let i = RPT_EXT.length - 1; i >= 0; i--) if (/materialidade da cadeia/.test(String(RPT_EXT[i]))) RPT_EXT.splice(i, 1); }
  /* textos do ESG falam da cadeia de fornecimento do cliente: não passam pela troca de termos do M&A */
  const marca = () => { const e = document.getElementById("v-esg"); if (e) e.setAttribute("data-sem-termos", ""); const c = document.getElementById("esgma-forn"); if (c) c.setAttribute("data-sem-termos", ""); };
  marca(); { const _r = renderSupBody; renderSupBody = function(){ const x = _r.apply(this, arguments); marca(); return x; }; } /* marca na hora em que o cartão é criado, antes da troca de termos */
  window.KT_ESGMA = {avaliar:ESGMA.avaliar, teaser:ESGMA.teaser, aderencia:ESGMA.aderencia};
})();
