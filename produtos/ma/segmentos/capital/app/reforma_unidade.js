/* ================= REFORMA TRIBUTÁRIA · UNIDADE DOS VALORES =================
   Na tela, os estudos aparecem em milhares de reais (R$ mil); o valuation pode usar milhões (R$ mi), sempre indicado.
   Ao gerar PDF, Excel ou PowerPoint, o sistema pergunta a unidade: milhares de reais (recomendado) ou reais.
   No Excel, as células guardam os valores em reais (as fórmulas continuam certas) e, em milhares, a exibição é dividida
   por mil a partir de R$ 1 mil (números pequenos, como prazos em dias, aparecem como estão). Propostas, modelos zerados,
   cursos e tutoriais não perguntam. */
(() => {
  if (!window.KT_RT) return;
  window.KT_UN = window.KT_UN || "mil";
  /* valores do grupo do M&A usados nas telas da Reforma (balancete, capital de giro) também em milhares */
  if (window.KT_DD) KT_DD.mi = (v, d) => KT_RT.miP(v, d);
  const EXCLUI = /word|aditivo|modelo|proposta|importar|anexar|curso|treinamento|tutorial|cartilha|roteiro|legenda|trilha|v[ií]deo|kim/i;
  const ALVO = '[data-rtrel],[data-rt-rel],[data-rtsb],[data-rtdg],[data-rtlt-pdf],#rt-dossie,#rt-xlsx,#rt-diag,#rtval-pdf,#rtval-xlsx';
  const ehRelatorio = el => { if (!el || el.dataset.unOk) return false; const id = el.dataset.rtrel || el.dataset.rtRel || el.dataset.rtdg || "";
    if (/^(mod-|imp$|prop$|rt-prop$|ficha$|aditivos$)/.test(id)) return false; const t = (el.textContent || "") + " " + (el.getAttribute("aria-label") || "");
    if (EXCLUI.test(t)) return false; return el.matches(ALVO) || /\b(PDF|Excel|PowerPoint)\b/.test(t); };
  function perguntar(){ return new Promise(ok => { const d = document.createElement("div");
    d.innerHTML = `<div style="position:fixed;inset:0;z-index:2147483600;background:rgba(1,10,30,.6);display:flex;align-items:center;justify-content:center;padding:16px"><div class="card" role="dialog" aria-modal="true" style="max-width:420px;width:100%;display:flex;flex-direction:column;gap:10px">
      <b style="font-size:16px">Unidade dos valores</b><span class="sub" style="margin:0;font-size:12.5px">Os estudos são apresentados em milhares de reais. Gere em reais só se a empresa pedir. No Excel, as fórmulas continuam valendo nas duas opções.</span>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" data-un="mil">Milhares de reais (R$ mil)</button><button type="button" class="btn" data-un="reais">Reais (R$)</button><button type="button" class="btn ghost" data-un="">Cancelar</button></div></div></div>`;
    document.body.appendChild(d); const fim = v => { d.remove(); ok(v); }; d.querySelectorAll("[data-un]").forEach(b => b.onclick = () => fim(b.dataset.un)); d.firstElementChild.onclick = ev => { if (ev.target === d.firstElementChild) fim(""); }; setTimeout(() => d.querySelector("[data-un=mil]")?.focus(), 30); }); }
  let volta = null;
  document.addEventListener("click", async ev => { const el = ev.target.closest && ev.target.closest("button,a"); if (!el || !ehRelatorio(el)) return;
    ev.preventDefault(); ev.stopImmediatePropagation(); const u = await perguntar(); if (!u) return;
    window.KT_UN = u; clearTimeout(volta); el.dataset.unOk = "1"; el.click(); delete el.dataset.unOk;
    /* volta a milhares na tela quando o arquivo termina (ou em 3 minutos) */
    volta = setTimeout(() => { window.KT_UN = "mil"; }, 180000); }, true);
  if (typeof rptSave === "function"){ const _s = rptSave; window.rptSave = rptSave = async function(){ try{ return await _s.apply(this, arguments); } finally{ setTimeout(() => { window.KT_UN = "mil"; }, 400); } }; }
})();
