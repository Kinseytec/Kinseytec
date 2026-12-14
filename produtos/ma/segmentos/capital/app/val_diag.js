/* Valuation: diagnóstico das premissas do FCD moderado.
   Quando o valor da empresa sai negativo (ou muito baixo) com EBITDA positivo, alguma premissa calculada
   sozinha a partir dos balancetes está distorcida. Este cartão refaz o FCD trocando uma premissa por vez
   pela referência e mostra qual delas derruba o valor, com o que conferir. Não altera o valuation. */
(function(){
  if (!window.KT_VAL || !window.KT_DD || typeof EXT_VIEWS === "undefined" || !EXT_VIEWS.valuation) return;
  const D = KT_DD, V = KT_VAL, pcx = (v, d = 1) => v == null || !isFinite(v) ? "—" : fmt(v * 100, d) + "%", dv = (a, b) => b ? a / b : null;

  function diag(s){
    const X = V.contexto(s); if (!X || X.vazio) return null;
    const ev = o => { try{ return V.cenario(o.X || X, "mod", 0, o.op || {}).ev; }catch(e){ return null; } };
    const base = V.cenario(X, "mod"), eb = X.bp.eb, rl = X.bp.rl, mgBase = dv(eb, rl), u = base.anos[base.anos.length - 1], a1 = base.anos[0];
    const anos = (X.H.anuais || []).map(p => ({ano:p.ano, mg:p.mg, rl:p.rl, eb:p.eb}));
    const T = [];
    /* 1) margem do cenário moderado = média das margens históricas */
    { const fora = anos.filter(a => a.mg != null && (a.mg < 0 || Math.abs(a.mg - mgBase) > .15)), alt = ev({X:{...X, mgHist:mgBase}});
      T.push({k:"mg", nome:"Margem EBITDA do cenário moderado", usado:pcx(X.mgHist), ref:`margem do ano-base ${pcx(mgBase)}`, alt, ruim:fora.length > 0 || X.mgHist < 0 || Math.abs(X.mgHist - mgBase) > .08,
        det:X.bb?.mg ? `Mediana das margens dos ${X.bb.n} último(s) balancete(s) analítico(s): ${X.bb.pers.join(", ")}.` : `Média das margens anuais: ${anos.map(a => `${a.ano} ${pcx(a.mg)}`).join(" · ") || "sem exercício anual"}.`,
        fazer:fora.length ? `Confira o exercício de ${fora.map(a => a.ano).join(", ")}: margem fora do padrão costuma ser demonstração incompleta ou em outra unidade (reais contra milhares). Reimporte ou corrija em Análises financeiras.` : ""}); }
    /* 2) depreciação / reinvestimento */
    { const alt = ev({X:{...X, capex:.03}});
      T.push({k:"cx", nome:"Depreciação e reinvestimento (% da receita)", usado:pcx(X.capex), ref:"referência 3,0%", alt, ruim:X.capex > .15 || X.capex < 0,
        det:X.vl.capex != null ? "Informado nas premissas." : "Calculado pela depreciação do ano-base sobre a receita.", fazer:X.capex > .15 ? "Percentual alto: confira a depreciação do balancete do ano-base ou informe o percentual nas premissas do valuation." : ""}); }
    /* 3) capital de giro */
    { const alt = ev({X:{...X, ncgp:.10}});
      T.push({k:"cg", nome:"Capital de giro (% da receita)", usado:pcx(X.ncgp), ref:"referência 10,0%", alt, ruim:X.ncgp > .4 || X.ncgp < -.2,
        det:X.vl.ncgp != null ? "Informado nas premissas." : "Calculado pelo capital de giro do balanço do ano-base sobre a receita.", fazer:X.ncgp > .4 || X.ncgp < -.2 ? "Fora do usual: o balanço patrimonial pode estar em unidade diferente da demonstração de resultado, ou há contas classificadas no giro que são dívida ou investimento. Confira a classificação das contas." : ""}); }
    /* 4) reforma tributária */
    if (X.rf){ const alt = ev({op:{semRef:true}}), d = u ? dv(u.dRef, u.rl) : null;
      T.push({k:"rf", nome:"Reforma tributária no EBITDA (regime pleno)", usado:d == null ? "—" : pcx(d) + " da receita", ref:"sem a reforma", alt, ruim:d != null && d < -.04,
        det:u ? `Efeito em ${u.y}: ${D.mi(u.dRef)} por ano sobre EBITDA de ${D.mi(u.eb - u.dRef)} antes da reforma.` : "", fazer:d != null && d < -.04 ? "Efeito alto: revise na aba Reforma tributária o percentual de clientes empresas (que tomam crédito), o repasse ao preço e os custos com crédito." : ""});
      const sp = u ? u.sp : 0; if (sp){ const alt2 = ev({op:{semSplit:true}});
        T.push({k:"sp", nome:"Capital de giro do split payment", usado:D.mi(sp), ref:"sem o split payment", alt:alt2, ruim:Math.abs(sp) > Math.abs(eb), det:"Saldo retido pelo recolhimento automático no regime pleno.", fazer:Math.abs(sp) > Math.abs(eb) ? "Saldo maior que o EBITDA: revise prazos de recebimento e de ressarcimento na aba Reforma tributária." : ""}); } }
    /* 5) crescimento */
    { const cres = base.anos.map(a => a.cres).filter(x => x != null), md = cres.length ? cres.reduce((a, b) => a + b, 0) / cres.length : null;
      T.push({k:"cr", nome:"Crescimento médio da receita (nominal)", usado:pcx(md), ref:"", alt:null, ruim:md != null && (md > .25 || md < -.05), det:`Receita de ${D.mi(rl)} no ano-base para ${D.mi(u.rl)} em ${u.y}.`, fazer:md != null && md > .25 ? "Crescimento muito alto consome caixa no capital de giro: revise o crescimento por linha nas premissas." : ""}); }
    const neg = base.ev <= 0, baixo = !neg && eb > 0 && base.ev < 2 * eb, causa = T.filter(t => t.alt != null && t.alt > 0 && base.ev <= 0).sort((a, b) => b.alt - a.alt)[0] || T.filter(t => t.ruim)[0] || null;
    return {X, base, T, neg, baixo, causa, eb, rl, mgBase, a1, u, alerta:(neg || baixo) && eb > 0 || T.some(t => t.ruim && ["mg", "cx", "cg"].includes(t.k))};
  }

  function card(s){
    const R = diag(s); if (!R || !R.alerta) return "";
    const {base, T, neg, causa, eb, a1, u} = R, cor = neg ? "#FF5C5C" : "var(--warn)";
    return `<div class="card" id="vd-card" style="display:flex;flex-direction:column;gap:10px;border:1.5px solid ${cor}">
      <div><div class="eyebrow" style="color:${cor}">Conferência do valuation</div><h3 style="margin:0">${neg ? "Valor negativo com EBITDA positivo: há premissa distorcida" : "Premissa fora do padrão no fluxo de caixa"}</h3>
        <p class="sub" style="margin:4px 0 0;font-size:13px">EBITDA ajustado de <b>${D.mi(eb)}</b> e FCD moderado de <b>${D.mi(base.ev)}</b>. Fluxo de caixa livre de ${D.mi(a1.fcl)} em ${a1.y} e ${D.mi(u.fcl)} em ${u.y}. A lista refaz o cálculo trocando uma premissa por vez; nada foi alterado no valuation.</p></div>
      ${causa ? `<div class="banner" style="border-color:${cor};font-size:13px"><b>Causa mais provável: ${esc(causa.nome.toLowerCase())}</b> (usado ${esc(causa.usado)}).${causa.alt != null ? ` Com ${esc(causa.ref)}, o valor seria ${D.mi(causa.alt)}.` : ""} ${esc(causa.fazer || "")}</div>` : ""}
      <div style="display:flex;flex-direction:column;gap:8px">${T.map(t => `<div style="border:1px solid ${t.ruim ? cor : "var(--line-2)"};border-radius:10px;padding:8px 10px;display:flex;flex-direction:column;gap:3px">
        <div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline;flex-wrap:wrap"><b style="font-size:13.5px${t.ruim ? `;color:${cor}` : ""}">${esc(t.nome)}</b><span style="white-space:nowrap"><b>${esc(t.usado)}</b>${t.ruim ? ` <span class="pill" style="font-size:10px;background:rgba(255,92,92,.18);color:${cor}">conferir</span>` : ""}</span></div>
        <div class="sub" style="margin:0;font-size:11.5px">${esc(t.det)}</div>
        ${t.alt == null ? "" : `<div style="font-size:12.5px">Com ${esc(t.ref)}, o valor seria <b>${D.mi(t.alt)}</b>.</div>`}
        ${t.ruim && t.fazer ? `<div style="font-size:11.5px;color:${cor}">${esc(t.fazer)}</div>` : ""}</div>`).join("")}</div>
      <p class="sub" style="margin:0;font-size:12px">Para corrigir: ajuste a origem (balancete ou classificação das contas em Análises financeiras) ou informe a premissa em Valuation › Cenários › Premissas. Enquanto isso, não use este valor em teaser, dossiê ou relatório.</p></div>`;
  }

  const _v = EXT_VIEWS.valuation;
  EXT_VIEWS.valuation = function(){ const r = _v.apply(this, arguments); try{ const host = $("#valuation"), s = D.alvoSel(); if (!host || !s) return r;
      const old = host.querySelector("#vd-card"); if (old) old.remove(); const h = card(s); if (!h) return r;
      const w = document.createElement("div"); w.innerHTML = h; const el = w.firstElementChild, ref = host.querySelector(".dd-tabs") || host.querySelector(".head");
      if (ref) ref.after(el); else host.prepend(el); el.style.margin = "12px 0"; }catch(e){ console.warn("diagnóstico do valuation", e); }
    return r; };
  window.KT_VDIAG = {diag, card};
})();
