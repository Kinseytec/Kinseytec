/* ================= ESTUDOS DE VIABILIDADE ECONÔMICA DE PROJETOS ESG (flag G) =================
   Para cada projeto (energia solar, eficiência energética, reúso de água, frota elétrica, programa social etc.):
   investimento, vida útil, economia ou receita anual, custo de operação e manutenção, valor residual e, quando houver,
   emissões evitadas (tCO2e/ano). Fluxos em termos reais, em R$ mi.
   · VPL = Σ fluxo ÷ (1 + taxa)^t; TIR por bisseção; payback simples e descontado; índice de lucratividade;
     sensibilidade (fluxos ±20% e taxa ±2 p.p.).
   · Custo marginal de abatimento (R$/tCO2e) = −VPL (sem receita de carbono) ÷ total de tCO2e evitadas na vida útil;
     negativo = o projeto gera valor e reduz emissões. Curva de custo marginal de abatimento (MACC), como a usada nas
     metas climáticas de grandes emissores.
   · Taxa de desconto: o WACC do valuation (aba Financeiro e valuation) ou uma taxa informada com fonte.
   · Preço de carbono (opcional): o mesmo do efeito financeiro dos riscos climáticos, com fonte.
   Documento de configuração: esg_viab. Estimativas: dependem das premissas informadas. */
const ESGC_VIAB = (() => {
  if (!ESGC) return null;
  const d = () => ESGC.doc("esg_viab");
  const n = v => { const t = String(v ?? "").trim().replace(/\s|%/g, ""); if (/^-?\d+\.\d+$/.test(t)) return parseFloat(t); const x = parseFloat(t.replace(/\./g, "").replace(",", ".")); return isFinite(x) ? x : null; };
  const f2 = v => v == null || !isFinite(v) ? "—" : fmt(v, 2), pc = v => v == null || !isFinite(v) ? "—" : fmt(v * 100, 1) + "%";
  function taxa(){ const T = d().taxa || {}; if (T.origem !== "manual" && typeof ESGC_FIN !== "undefined" && ESGC_FIN){ const v = ESGC_FIN.valuation(); if (!v.erro) return {r: v.W.wacc, fonte: "WACC do valuation (aba Financeiro e valuation)"}; }
    const r = n(T.v); return r != null && T.fonte ? {r: r / 100, fonte: T.fonte} : null; }
  const carbono = () => { const C = ESGC.doc("esg_fin").carbono || {}; return n(C.preco) != null && C.fonte ? {p: n(C.preco), fonte: C.fonte} : null; };
  function fluxos(p, comCarbono, mult = 1){ const vida = Math.max(1, Math.round(n(p.vida) || 10)), cx = n(p.capex) || 0, ben = ((n(p.economia) || 0) + (n(p.receita) || 0)) * mult - (n(p.om) || 0), C = carbono();
    const co2 = comCarbono && p.carbono && C ? (n(p.tco2) || 0) * C.p / 1e6 : 0, F = [-cx]; for (let t = 1; t <= vida; t++) F.push(ben + co2 + (t === vida ? (n(p.residual) || 0) : 0)); return F; }
  const vpl = (F, r) => F.reduce((s, f, t) => s + f / Math.pow(1 + r, t), 0);
  function tir(F){ let lo = -.99, hi = 10, a = vpl(F, lo), b = vpl(F, hi); if (a * b > 0) return null; for (let i = 0; i < 200; i++){ const m = (lo + hi) / 2, v = vpl(F, m); if (Math.abs(v) < 1e-9) return m; if (a * v < 0){ hi = m; b = v; } else { lo = m; a = v; } } return (lo + hi) / 2; }
  function payback(F, r){ let acc = F[0], accD = F[0], ps = null, pd = null; for (let t = 1; t < F.length; t++){ const a0 = acc, d0 = accD; acc += F[t]; accD += F[t] / Math.pow(1 + r, t);
      if (ps == null && acc >= 0) ps = t - 1 + (F[t] ? -a0 / F[t] : 0); if (pd == null && accD >= 0){ const fd = F[t] / Math.pow(1 + r, t); pd = t - 1 + (fd ? -d0 / fd : 0); } } return {ps, pd}; }
  function calc(p){ const T = taxa(); if (!T) return {erro: "Informe a taxa de desconto (ou complete o valuation para usar o WACC)."}; const r = T.r, F = fluxos(p, true), F0 = fluxos(p, false);
    const V = vpl(F, r), V0 = vpl(F0, r), cx = n(p.capex) || 0, vida = F.length - 1, co2 = (n(p.tco2) || 0) * vida, pb = payback(F, r);
    return {r, fonte: T.fonte, F, vpl: V, tir: tir(F), ps: pb.ps, pd: pb.pd, il: cx ? (V + cx) / cx : null, custoAbat: co2 ? -V0 * 1e6 / co2 : null, co2ano: n(p.tco2) || 0,
      sens: {menos20: vpl(fluxos(p, true, .8), r), mais20: vpl(fluxos(p, true, 1.2), r), taxaMais2: vpl(F, r + .02), taxaMenos2: vpl(F, Math.max(-.5, r - .02))}, viavel: V > 0}; }
  function todos(){ return (d().projetos || []).map(p => ({p, c: calc(p)})); }
  /* curva de custo marginal de abatimento (SVG) */
  function macc(L){ const X = L.filter(x => !x.c.erro && x.c.custoAbat != null && x.c.co2ano > 0).sort((a, b) => a.c.custoAbat - b.c.custoAbat); if (!X.length) return "";
    const W = 640, H = 280, tot = X.reduce((s, x) => s + x.c.co2ano, 0), mx = Math.max(...X.map(x => Math.abs(x.c.custoAbat)), 1), x0 = 50, y0 = H / 2, sx = (W - 70) / tot, sy = (H / 2 - 30) / mx; let acc = 0;
    return `<svg viewBox="0 0 ${W} ${H}" class="esg-mat" role="img" aria-label="Curva de custo marginal de abatimento"><line x1="${x0}" y1="${y0}" x2="${W - 10}" y2="${y0}" stroke="#5A6578"/>
      <text x="${x0 - 6}" y="20" text-anchor="end" class="t">R$/tCO2e</text><text x="${W - 12}" y="${y0 + 14}" text-anchor="end" class="t">tCO2e evitadas por ano → (total ${fmt(tot, 0)})</text>
      ${X.map((x, i) => { const w = x.c.co2ano * sx, h = x.c.custoAbat * sy, xx = x0 + acc * sx; acc += x.c.co2ano; const neg = x.c.custoAbat < 0;
        return `<rect x="${xx}" y="${neg ? y0 : y0 - h}" width="${Math.max(2, w - 2)}" height="${Math.max(1, Math.abs(h))}" fill="${neg ? "#2E9E5B" : "#D4A72C"}"><title>${esc(x.p.nome)}: R$ ${fmt(x.c.custoAbat, 0)}/tCO2e · ${fmt(x.c.co2ano, 0)} tCO2e/ano</title></rect><text x="${xx + 3}" y="${neg ? y0 - 4 : y0 + 12}" class="lb" style="font-size:10px">${i + 1}</text>`; }).join("")}</svg>
      <ol style="margin:0;padding-left:22px;font-size:12.5px">${X.map(x => `<li>${esc(x.p.nome)} · R$ ${fmt(x.c.custoAbat, 0)}/tCO2e · ${fmt(x.c.co2ano, 0)} tCO2e/ano</li>`).join("")}</ol>`; }

  function render(h){ const D = d(), P = D.projetos || [], T = taxa(), C = carbono(), ro = ESGC.ro(), L = todos(), ok = L.filter(x => !x.c.erro);
    const inp = (i, k, v, w = 80, ph = "") => `<input data-vb="${i}" data-k="${k}" value="${esc(v ?? "")}" placeholder="${esc(ph)}" style="width:${w}px" ${ro}>`;
    h.innerHTML = `
    ${ESGC.card("Estudos de viabilidade econômica de projetos ESG", `<div class="form" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))"><div class="fld"><label>Taxa de desconto</label>${ESGC.sel('id="vb-or"', D.taxa?.origem || "wacc", [["wacc", "WACC do valuation"], ["manual", "Informada (real, % a.a.)"]])}</div>
        ${D.taxa?.origem === "manual" ? `<div class="fld"><label>Taxa real (% a.a.)</label><input id="vb-tx" value="${esc(D.taxa?.v || "")}" ${ro}></div><div class="fld"><label>Fonte da taxa</label><input id="vb-tf" value="${esc(D.taxa?.fonte || "")}" ${ro}></div>` : ""}</div>
      <p class="sub" style="margin:0">${T ? `Taxa em uso: <b>${pc(T.r)}</b> · ${esc(T.fonte)}` : `<span style="color:var(--warn)">Sem taxa: complete o valuation (parâmetros com fonte) ou informe a taxa.</span>`} · Preço de carbono: ${C ? `R$ ${fmt(C.p, 0)}/tCO2e (${esc(C.fonte)})` : "não informado (aba Financeiro e valuation)"}.</p>
      <div class="stats" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">${ESGC.stat(P.length, "Projetos", "var(--fog)")}${ESGC.stat(ok.filter(x => x.c.viavel).length, "Viáveis (VPL > 0)", "var(--ok)")}${ESGC.stat(f2(ok.reduce((s, x) => s + x.c.vpl, 0)), "VPL total (R$ mi)", "var(--fog)")}${ESGC.stat(fmt(ok.reduce((s, x) => s + x.c.co2ano, 0), 0), "tCO2e evitadas por ano", "var(--ok)")}${ESGC.stat(f2(P.reduce((s, p) => s + (n(p.capex) || 0), 0)), "Investimento (R$ mi)", "var(--fog)")}</div>`,
      "Valores em R$ milhões e em termos reais (sem inflação). Estimativas que dependem das premissas: o relatório mostra as premissas e a sensibilidade.")}
    ${ESGC.card("Projetos", `<div class="tbl"><table><thead><tr><th>Projeto</th><th>Pilar</th><th>Investimento</th><th>Vida (anos)</th><th>Economia/ano</th><th>Receita/ano</th><th>O&amp;M/ano</th><th>Residual</th><th>tCO2e evitadas/ano</th><th>Carbono</th>${ro ? "" : "<th></th>"}</tr></thead><tbody>${P.map((p, i) => `<tr><td>${inp(i, "nome", p.nome, 170, "ex.: Usina solar Campinas")}</td><td>${ESGC.sel(`data-vb="${i}" data-k="pilar"`, p.pilar || "E", [["E", "E"], ["S", "S"], ["G", "G"]])}</td><td>${inp(i, "capex", p.capex, 70)}</td><td>${inp(i, "vida", p.vida, 50, "10")}</td><td>${inp(i, "economia", p.economia, 70)}</td><td>${inp(i, "receita", p.receita, 70)}</td><td>${inp(i, "om", p.om, 60)}</td><td>${inp(i, "residual", p.residual, 60)}</td><td>${inp(i, "tco2", p.tco2, 70)}</td><td><input type="checkbox" data-vbc="${i}" ${p.carbono ? "checked" : ""} ${ro} title="Somar a receita do carbono evitado"></td>${ro ? "" : `<td><button type="button" class="btn sm ghost" data-vbdel="${i}">×</button></td>`}</tr>`).join("") || `<tr><td colspan="11" class="sub">Nenhum projeto.</td></tr>`}</tbody></table></div>${ro ? "" : `<div><button type="button" class="btn sm ghost" id="vb-add">+ Projeto</button></div>`}`)}
    ${ok.length ? ESGC.card("Resultados", `<div class="tbl"><table><thead><tr><th>Projeto</th><th>VPL (R$ mi)</th><th>TIR real</th><th>Payback simples</th><th>Payback descontado</th><th>Índice de lucratividade</th><th>Custo de abatimento (R$/tCO2e)</th><th>Sensibilidade do VPL</th><th>Parecer</th></tr></thead><tbody>${ok.map(({p, c}) => `<tr><td><b>${esc(p.nome || "—")}</b></td><td class="mono" style="color:${c.vpl > 0 ? "var(--ok)" : "var(--bad)"}"><b>${f2(c.vpl)}</b></td><td class="mono">${pc(c.tir)}</td><td class="mono">${c.ps != null ? fmt(c.ps, 1) + " anos" : "não paga"}</td><td class="mono">${c.pd != null ? fmt(c.pd, 1) + " anos" : "não paga"}</td><td class="mono">${c.il != null ? fmt(c.il, 2) : "—"}</td><td class="mono">${c.custoAbat != null ? fmt(c.custoAbat, 0) : "—"}</td><td style="font-size:11.5px">fluxos −20%: ${f2(c.sens.menos20)} · +20%: ${f2(c.sens.mais20)}<br>taxa +2 p.p.: ${f2(c.sens.taxaMais2)} · −2 p.p.: ${f2(c.sens.taxaMenos2)}</td><td style="font-size:12px">${c.vpl > 0 && c.sens.menos20 > 0 ? "Viável e robusto" : c.vpl > 0 ? "Viável, sensível às premissas" : c.custoAbat != null && c.custoAbat > 0 ? "Não viável só pela economia: avaliar pelo custo de abatimento e pela estratégia" : "Não viável nas premissas atuais"}</td></tr>`).join("")}</tbody></table></div>`) : ""}
    ${macc(L) ? ESGC.card("Curva de custo marginal de abatimento (MACC)", macc(L), "Cada barra é um projeto: a largura é a redução anual de emissões e a altura, o custo por tCO2e evitada. Barras verdes (abaixo da linha) geram valor e reduzem emissões; comece por elas.") : ""}`;
    const sv = patch => ESGC.grava("esg_viab", patch), re = () => render(h), PJ = () => [...(d().projetos || [])];
    const or = $("#vb-or", h); if (or) or.onchange = () => { sv({taxa: {...(d().taxa || {}), origem: or.value}}); re(); };
    ["#vb-tx", "#vb-tf"].forEach(s => { const e = $(s, h); if (e) e.onchange = () => { sv({taxa: {...(d().taxa || {}), [s === "#vb-tx" ? "v" : "fonte"]: e.value.trim()}}); re(); }; });
    $$("[data-vb]", h).forEach(i => i.onchange = () => { const L2 = PJ(); L2[+i.dataset.vb] = {...L2[+i.dataset.vb], [i.dataset.k]: i.value.trim()}; sv({projetos: L2}); re(); });
    $$("[data-vbc]", h).forEach(i => i.onchange = () => { const L2 = PJ(); L2[+i.dataset.vbc] = {...L2[+i.dataset.vbc], carbono: i.checked}; sv({projetos: L2}); re(); });
    $$("[data-vbdel]", h).forEach(b => b.onclick = () => { sv({projetos: PJ().filter((_, j) => j !== +b.dataset.vbdel)}); re(); });
    const ad = $("#vb-add", h); if (ad) ad.onclick = () => { sv({projetos: [...PJ(), {id: uid(), pilar: "E", vida: "10"}]}); re(); };
  }
  ESGC.aba({id: "viab", nome: "Viabilidade econômica", ordem: 5.7, render});
  return {calc, todos, taxa, macc, vpl, tir};
})();
window.ESGC_VIAB = ESGC_VIAB;
