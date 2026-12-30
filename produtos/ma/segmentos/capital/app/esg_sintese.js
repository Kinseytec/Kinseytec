/* ================= ESG NO M&A · VISÃO SINTÉTICA DA ABA ESG =================
   1. Materialidade em primeiro lugar: o target que está sendo analisado no dossiê (o último aberto) aparece no topo,
      com a matriz de materialidade, o risco ESG e os temas que mais pesam. Dá para trocar de target na lista.
      A materialidade da carteira (todos os targets) fica logo abaixo, recolhida.
   2. Filtro por situação, que vale para todas as tabelas de targets da aba:
      red flag (red flag ESG alta ou nota abaixo de 50) · atenção (50 a 74) · verde (75 ou mais) · sem nota.
   3. Listas sintéticas: cada tabela mostra só o target em consulta (destacado, sempre em 1º) e a lista de investidores
      mostra só os ligados a ele pela tese ESG; "Ver os demais" expande. O filtro abre as listas na situação escolhida. */
if (typeof EXT_VIEWS !== "undefined" && EXT_VIEWS.esg && window.KT_ESGM && window.KT_ESGMA) (() => {
  const LIM = 5, FILT = [["todos", "Todos"], ["red", "Red flag"], ["aten", "Atenção"], ["verde", "Verde"], ["sem", "Sem nota"]];
  const COR = {red:"var(--bad)", aten:"var(--warn)", verde:"var(--ok)", sem:"var(--muted)", todos:"var(--glow)"};
  const NCOR = {alto:"var(--bad)", "médio":"var(--warn)", baixo:"var(--ok)"};
  const alvos = () => S.suppliers.filter(s => s.nivel === "N3" && s.etapa !== "descartada");
  const rot = s => s.mandato?.codinome || s.codigo || s.nome || "";
  const norm = t => String(t || "").replace(/\s+/g, " ").trim().toLowerCase();
  function situacao(s){ let a; try{ a = KT_ESGMA.avaliar(s); }catch(e){ return "sem"; }
    if (a.nivel === "alto" || (a.nota != null && a.nota < 50)) return "red";
    if (a.nota == null) return "sem"; return a.nota >= 75 ? "verde" : "aten"; }

  const st = document.createElement("style");
  st.textContent = `#esg .esgs-f{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
    #esg .esgs-f button{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line-2);background:transparent;color:var(--muted);border-radius:99px;padding:6px 12px;font-size:12.5px;font-weight:600;cursor:pointer}
    #esg .esgs-f button i{width:8px;height:8px;border-radius:50%;display:inline-block}
    #esg .esgs-f button b{font-family:var(--f-mono);font-weight:600}
    #esg .esgs-f button[aria-pressed="true"]{background:rgba(4,115,195,.35);color:var(--fog);border-color:var(--glow)}
    #esg .esgs-mais{align-self:flex-start;margin-top:6px}
    #esg details.esgs-cart>summary{cursor:pointer;font-weight:600;padding:12px 14px;list-style:none}
    #esg details.esgs-cart>summary::-webkit-details-marker{display:none}
    #esg details.esgs-cart>summary::before{content:"▸ ";color:var(--glow)} #esg details.esgs-cart[open]>summary::before{content:"▾ "}
    #esg .esgs-temas{display:flex;flex-direction:column;gap:0}
    #esg .esgs-temas>div{display:flex;justify-content:space-between;gap:10px;border-top:1px solid var(--line);padding:7px 0;font-size:13px}
    #esg .esgs-temas>div span{min-width:0}
    #esg .tbl td[style*="font-size:12px"]{min-width:190px}
    #esg>#esgs-mat,#esg>.esgs-cart,#esg>#esgs-filtro,#esg>#esgs-filtro+.stats{margin-top:14px}`;
  document.head.appendChild(st);

  /* o target aberto no dossiê passa a ser o da materialidade no topo da aba ESG */
  { const _r = renderSupBody; renderSupBody = function(){ const x = _r.apply(this, arguments); const s = supById(S.openSup); if (s && s.nivel === "N3") S.esgSel = s.id; return x; }; }

  function cartaoMat(){
    const L = alvos(); if (!L.length) return null;
    const s = foco();
    let X; try{ X = KT_ESGM.analise(s); }catch(e){ return null; }
    const pts = X.T.map(m => ({...m, materiais:m.material ? 1 : 0}));
    const el = document.createElement("div"); el.className = "card"; el.id = "esgs-mat"; el.setAttribute("data-sem-termos", ""); el.style.cssText = "display:flex;flex-direction:column;gap:10px";
    el.innerHTML = `<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:flex-end">
        <div style="min-width:0"><div class="eyebrow">Materialidade · ${S.esgSel === s.id ? "empresa em consulta" : "target de maior risco"}</div>
          <h3 style="margin:2px 0 0">${esc(rot(s))} <span class="mono" style="color:${NCOR[X.nivel]}">risco ${X.idx}</span> <span class="sub" style="font-size:12px">(${X.nivel})</span></h3></div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"><select id="esgs-sel" aria-label="Target da materialidade" style="max-width:220px">${L.map(t => `<option value="${t.id}"${t.id === s.id ? " selected" : ""}>${esc(rot(t))}</option>`).join("")}</select>
          <button type="button" class="btn sm" id="esgs-dos">Abrir dossiê</button></div></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;align-items:start">
        <div>${KT_ESGM.matrizSVG(pts, "Matriz de materialidade de " + rot(s))}</div>
        <div class="esgs-temas"><b style="font-size:13px;padding-bottom:6px">Temas por risco (0 a 100)</b>${X.T.map(m => `<div><span><b>${esc(m.nome)}</b>${m.material ? ` <span class="sub" style="font-size:11px">· material</span>` : ""}${m.validado ? ` <span class="sub" style="font-size:11px">· validado</span>` : ""}</span><span class="mono" style="color:${NCOR[m.nivel]};white-space:nowrap"><b>${m.idx}</b> ${m.nivel}</span></div>`).join("")}</div></div>`;
    $("#esgs-sel", el).onchange = e => { S.esgSel = e.target.value; renderView(); };
    $("#esgs-dos", el).onclick = () => openSupplier(s.id, "risco");
    return el; }

  function barraFiltro(cont){
    const el = document.createElement("div"); el.className = "card"; el.id = "esgs-filtro"; el.style.cssText = "display:flex;flex-direction:column;gap:8px";
    const f = S.esgFiltro || "todos";
    el.innerHTML = `<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:baseline"><b style="font-size:13px">Filtrar targets por situação ESG</b><span class="sub" style="margin:0;font-size:11.5px;flex-basis:100%">As listas mostram o target em consulta${foco() ? " (" + esc(rot(foco())) + ")" : ""} e os investidores ligados a ele. Toque num filtro ou em "Ver os demais" para ver os outros.</span><span class="sub" style="margin:0;font-size:11.5px">red flag: alerta alto ou nota abaixo de 50 · atenção: 50 a 74 · verde: 75 ou mais</span></div>
      <div class="esgs-f" role="group" aria-label="Filtro por situação ESG">${FILT.map(([k, l]) => `<button type="button" data-esgs-f="${k}" aria-pressed="${f === k}"><i style="background:${COR[k]}"></i>${l} <b>${cont[k] || 0}</b></button>`).join("")}</div>`;
    $$("[data-esgs-f]", el).forEach(b => b.onclick = () => { S.esgFiltro = b.dataset.esgsF; renderView(); });
    return el; }

  /* foco: o target em consulta (o último aberto no dossiê; sem dossiê aberto, o de maior risco) */
  function foco(){ const L = alvos();
    /* a empresa em consulta nas outras telas (pasta de análise ou dossiê) passa a ser a do ESG; a escolha feita aqui vale até a empresa em consulta mudar */
    try{ const emC = S.openSup || window.KT_DD?.alvoSel()?.id || S.ddSel || S.sel; if (emC && emC !== S._esgRef && L.some(x => x.id === emC)){ S._esgRef = emC; S.esgSel = emC; } }catch(e){}
    const s = L.find(x => x.id === S.esgSel); if (s) return s;
    let m = null, mi = -1; L.forEach(t => { try{ const i = KT_ESGM.analise(t).idx; if (i > mi){ mi = i; m = t; } }catch(e){} }); return m || L[0] || null; }

  /* cada tabela mostra só o target em consulta (ou os investidores ligados a ele); "Ver os demais" expande.
     O filtro de situação abre as listas com os targets daquela situação. O target em consulta fica sempre em 1º, destacado. */
  function sintetizar(h, sit, fs){
    const mapa = new Map(); alvos().forEach(s => [s.mandato?.codinome, s.codigo, s.nome].filter(Boolean).forEach(n => mapa.set(norm(n), s.id)));
    const inv = new Map(); S.suppliers.filter(v => v.nivel === "N1").forEach(v => inv.set(norm(v.nome), v));
    const f = S.esgFiltro || "todos"; S.esgExp = S.esgExp || {};
    const ligado = v => { if (!fs || !window.KT_ESGP) return false; try{ return !!KT_ESGP.aderencia(v, fs).ok; }catch(e){ return false; } };
    $$("table", h).forEach((tb, i) => {
      if (tb.closest("#esgs-mat")) return;
      const corpo = tb.querySelector("tbody"); if (!corpo) return;
      const linhas = [...corpo.children].filter(tr => tr.children.length > 1); if (!linhas.length) return;
      const nome = tr => norm(tr.children[0].textContent);
      const ehAlvo = linhas.some(tr => mapa.has(nome(tr))), ehInv = !ehAlvo && linhas.some(tr => inv.has(nome(tr)));
      const card = tb.closest(".card") || tb.parentElement, chave = (card.querySelector("h3")?.textContent || "t" + i).slice(0, 40);
      const aberto = !!S.esgExp[chave] || (ehAlvo && f !== "todos");
      let vis, prior = [];
      if (ehAlvo){
        vis = linhas.filter(tr => { const id = mapa.get(nome(tr)); if (id) tr.dataset.alvo = id; return f === "todos" || (id && sit[id] === f) || (fs && id === fs.id); });
        prior = vis.filter(tr => fs && tr.dataset.alvo === fs.id);
      } else if (ehInv){ vis = linhas; prior = linhas.filter(tr => { const v = inv.get(nome(tr)); return v && ligado(v); }); }
      else { vis = linhas; prior = linhas.slice(0, LIM); }
      prior.slice().reverse().forEach(tr => { corpo.prepend(tr); if (ehAlvo) tr.style.background = "rgba(56,182,255,.14)"; });
      const ordem = [...prior, ...vis.filter(tr => !prior.includes(tr))];
      const mostra = aberto ? ordem : prior;
      linhas.forEach(tr => { tr.hidden = !mostra.includes(tr); });
      const resto = ordem.length - prior.length, box = tb.closest(".tbl") || tb;
      let ref = box;
      if (!mostra.length){ const p = document.createElement("p"); p.className = "sub esgs-vazio"; p.style.cssText = "margin:6px 0 0;font-size:12px";
        p.textContent = ehInv ? "Nenhum investidor desta lista ligado a " + (fs ? rot(fs) : "o target") + " pela tese ESG." : ehAlvo ? "Nenhum target nesta situação." : "";
        if (p.textContent){ box.after(p); ref = p; } }
      if (resto > 0 || aberto){ const b = document.createElement("button"); b.type = "button"; b.className = "btn sm ghost esgs-mais";
        const quem = ehInv ? "investidores" : ehAlvo ? "targets" : "linhas";
        b.textContent = aberto ? (ehAlvo && fs ? "Mostrar só " + rot(fs) : "Mostrar menos") : "Ver os demais " + quem + " (" + resto + ")";
        b.onclick = () => { S.esgExp[chave] = !aberto; if (aberto && ehAlvo && f !== "todos") S.esgFiltro = "todos"; renderView(); };
        ref.after(b); } }); }

  const _v = EXT_VIEWS.esg;
  EXT_VIEWS.esg = function(){ _v.apply(this, arguments); const h = $("#esg"); if (!h || $("#esgs-mat", h) || $("#esgs-filtro", h)) return;
    try{
      const sit = {}, cont = {todos:0, red:0, aten:0, verde:0, sem:0}; alvos().forEach(s => { const k = situacao(s); sit[s.id] = k; cont[k]++; cont.todos++; });
      const head = $(".head", h), ap = head || null, ins = el => { if (!el) return; if (ap && ins.ult) ins.ult.after(el); else if (ap) ap.after(el); else h.prepend(el); ins.ult = el; };
      ins(cartaoMat());
      const cart = $("#esgm-aba", h); if (cart){ const d = document.createElement("details"); d.className = "card esgs-cart"; d.style.padding = "0"; d.setAttribute("data-sem-termos", "");
        d.innerHTML = `<summary>Materialidade da carteira · todos os targets</summary>`; cart.classList.remove("card"); cart.style.padding = "0 14px 14px"; d.appendChild(cart); ins(d); }
      ins(barraFiltro(cont));
      sintetizar(h, sit, foco());
    }catch(e){ console.warn("ESG sintético", e); } };
  window.KT_ESGS = {situacao};
})();
