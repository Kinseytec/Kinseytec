/* ================= KINSEY CAPITAL · UNIDADE DE EXIBIÇÃO: DOSSIÊ EM R$ MI E RELATÓRIOS EM R$ MIL OU R$ =================
   Carregado por último: o dossiê (renderSupBody) passa a mostrar R$ mi; os geradores de relatório (PDF e PowerPoint)
   rodam na unidade escolhida em "Relatórios em" (R$ mil ou reais); as telas continuam em R$ mil. */
if (window.KT_UN) (() => {
  /* dossiê: resumo em R$ milhões */
  if (typeof renderSupBody === "function"){ const _r = renderSupBody; renderSupBody = function(){ return KT_UN.com("mi", () => _r.apply(this, arguments)); }; }
  /* relatórios: unidade escolhida */
  const embrulha = (obj, nomes) => { if (!obj) return; nomes.forEach(n => { const fn = obj[n]; if (typeof fn !== "function" || fn._un) return;
    const w = function(){ return KT_UN.com(KT_UN.prefRel(), () => fn.apply(this, arguments)); }; w._un = true; obj[n] = w; }); };
  embrulha(window.KT_REL, ["analises", "valuation", "ddPdf", "papeisPdf"]);
  embrulha(window.KT_IMP, ["pdf", "ppt"]);
  embrulha(window.KT_POS, ["ppaPdf"]);
  embrulha(window.KT_PAINEL, ["redPdf"]);
  embrulha(window.KT_ESGR, ["pdf", "carteiraPdf", "alvoPdf"]);
  /* seletor "Relatórios em" ao lado dos botões de relatório das telas */
  const RX = /^(relat[oó]rio|emitir relat|laudo|pdf|powerpoint|papéis de trabalho)/i;
  function seletor(){
    const v = document.querySelector("section.view:not([hidden])"); if (!v || v.querySelector(".kt-unrel")) return;
    const b = [...v.querySelectorAll("button")].find(x => RX.test((x.textContent || "").trim()) && !x.closest(".kt-unrel")); if (!b) return;
    const p = KT_UN.prefRel(), el = document.createElement("label");
    el.className = "kt-unrel sub"; el.style.cssText = "display:flex;align-items:center;gap:6px;font-size:12px;margin:0 0 6px;flex-basis:100%";
    el.innerHTML = `Relatórios em <select aria-label="Unidade dos relatórios" style="height:30px;font-size:12px;padding:0 6px"><option value="mil" ${p === "mil" ? "selected" : ""}>R$ mil</option><option value="reais" ${p === "reais" ? "selected" : ""}>R$ (reais)</option></select>`;
    el.querySelector("select").onchange = e => { KT_UN.setPrefRel(e.target.value); toast(`Relatórios em ${e.target.value === "reais" ? "reais" : "R$ mil"}`); };
    b.parentElement.insertBefore(el, b);
  }
  if (typeof renderView === "function"){ const _rv = renderView; renderView = function(){ const r = _rv.apply(this, arguments); try{ setTimeout(seletor, 0); }catch(e){} return r; }; }
})();
