/* ================= REFORMA TRIBUTÁRIA · IMPACTOS FINANCEIROS: FLUXO DE CAIXA, CAPITAL DE GIRO E VALUATION =================
   Aba "8. Impactos financeiros" da ficha (e resumo no diagnóstico): com o balanço, os balancetes, a ECD e a ECF
   importados no cadastro, o sistema monta o estudo financeiro da empresa de 2025 (base) a 2033, em moeda constante:
   - crescimento pelo histórico de receita (CAGR dos exercícios importados, descontada a inflação) ou informado;
   - EBITDA sem e com a reforma (efeito ano a ano da carga, depois do repasse ao preço);
   - capital de giro: necessidade pelos prazos do balanço e efeito do split payment;
   - IR/CSLL, depreciação e investimentos (proporções do balanço ou premissas), fluxo de caixa livre e caixa acumulado
     sem e com a reforma;
   - valuation (fluxo de caixa descontado pela taxa real do valuation, com perpetuidade) e viabilidade: diferença de
     valor, pior posição de caixa acumulado e anos com caixa negativo;
   - Excel com fórmulas (Premissas, Fluxo de caixa, Valuation) e gráficos na tela.
   Pré-modelagem para decisão; o número final depende da apuração com os documentos e das premissas do consultor. */
if (window.KT_RT && window.RT_BASE) (() => {
  const B = RT_BASE, R_ = KT_RT, mi = v => KT_DD.mi(v), miP = R_.miP, pcs = R_.pcs;
  const ehSup = e => !!(e && e.nivel), parP = e => (ehSup(e) ? e.rt?.p : e.p) || {}, ctDe = e => ehSup(e) ? e.rt?.contabil : e.contabil;
  const n = (v, d) => v === "" || v == null || !isFinite(+v) ? d : +v;
  /* histórico de receita (exercícios importados) → crescimento real */
  function historico(e){ const c = ctDe(e); const H = [...(c?.hist || [])]; if (c && c.recBruta > 0){ const a = +String(c.fim || "").slice(0, 4) || null; if (a && !H.some(h => h.ano === a)) H.push({ano:a, rb:c.recBruta, eb:c.ebitda}); }
    return H.filter(h => h.ano && h.rb > 0).sort((a, b) => a.ano - b.ano); }
  /* investimento e depreciação padrão pelo perfil do segmento (editáveis) */
  const perfilInv = R => { const pf = R.p.seg?.perfil || ""; return /Atacado|Varejo/.test(pf) ? {capex:1, da:1, fonte:"padrão de distribuição e varejo (1% da receita)"} : /Indústria|Exportador/.test(pf) ? {capex:4, da:3.5, fonte:"padrão de indústria (4% da receita)"} : {capex:2, da:2, fonte:"padrão (2% da receita)"}; };
  function premissas(e, R){ const P = parP(e), x = R.x || {wr:.09, inf:.045, t:.34, fonte:"padrão"}, H = historico(e), b = window.KT_RTGIRO ? KT_RTGIRO.balDe(e) : null;
    let gHist = null; if (H.length >= 2){ const a = H[0], z = H[H.length - 1], k = z.ano - a.ano; if (k > 0) gHist = Math.pow(z.rb / a.rb, 1 / k) - 1; }
    const gReal = gHist != null ? (1 + gHist) / (1 + x.inf) - 1 : .02, rb = R.p.rb || 0, eb = R.p.b?.eb;
    return {cresc:n(P.fcCresc, null) != null ? +P.fcCresc / 100 : Math.max(-.1, Math.min(.25, gReal)), crescFonte:n(P.fcCresc, null) != null ? "informado" : gHist != null ? `histórico ${H[0].ano}–${H[H.length - 1].ano} (${pcs(gHist)} nominal, IPCA ${pcs(x.inf)})` : "padrão (2% real)",
      margem:n(P.fcMargem, null) != null ? +P.fcMargem / 100 : eb != null && rb ? eb / rb : .12, margemFonte:n(P.fcMargem, null) != null ? "informado" : eb != null ? (R.p.b?.fonte || "balanço") : "padrão 12%",
      mult:n(P.fcMult, 6), multFonte:n(P.fcMult, null) != null ? "informado" : "padrão 6× (ajuste pelo setor)", da:n(P.fcDa, perfilInv(R).da) / 100, capex:n(P.fcCapex, perfilInv(R).capex) / 100, invFonte:perfilInv(R).fonte, ir:n(P.fcIr, x.t * 100) / 100, wr:x.wr, taxaFonte:x.fonte, inf:x.inf, H, gHist, ...ncgDe(e, R, b)}; }
  /* capital de giro: o mesmo do split payment (prazos de recebimento, estoque e pagamento do balanço); sem balanço, 12% da receita */
  function ncgDe(e, R, b){ try{ const G = b && window.KT_RTGIRO ? KT_RTGIRO.projetar(e, R) : null; if (G && G.rb > 0) return {ncg:G.anos[0].ncgSem / G.rb, ncgFonte:`balanço (${G.fonteBal}): prazos de ${Math.round(G.pmr)}, ${Math.round(G.pme)} e ${Math.round(G.pmp)} dias`}; }catch(er){}
    return {ncg:b && b.recBruta ? (b.ncg || 0) / b.recBruta || .12 : .12, ncgFonte:b ? "balanço" : "padrão 12% da receita"}; }
  function calcular(e, R){ R = R || R_.simular(e); const P = premissas(e, R), rb = R.p.rb || 0, G = window.KT_RTGIRO ? (() => { try{ return KT_RTGIRO.projetar(e, R); }catch(er){ return null; } })() : null;
    const ANOS = [2025, ...B.ANOS]; let cxS = 0, cxC = 0, pre = null;
    const L = ANOS.map((y, k) => { const f = Math.pow(1 + P.cresc, k), rec = rb * f, a = R.anos.find(z => z.y === y), efeito = a ? a.de * f : 0, g = G ? (G.anos.find(z => z.y === y)?.giro || 0) * f : 0;
      const ebS = rec * P.margem, ebC = ebS + efeito, da = rec * P.da, irS = Math.max(0, ebS - da) * P.ir, irC = Math.max(0, ebC - da) * P.ir, capex = rec * P.capex, ncgS = rec * P.ncg, ncgC = ncgS + g;
      const dS = pre ? ncgS - pre.ncgS : 0, dC = pre ? ncgC - pre.ncgC : 0, fcS = k ? ebS - irS - capex - dS : 0, fcC = k ? ebC - irC - capex - dC : 0; cxS += fcS; cxC += fcC;
      const o = {y, rec, ebS, ebC, efeito, da, irS, irC, capex, ncgS, ncgC, giro:g, dS, dC, fcS, fcC, cxS, cxC, dif:fcC - fcS, desc:1 / Math.pow(1 + P.wr, k)}; pre = o; return o; });
    const F = L.slice(1), vp = k => F.reduce((s, a) => s + a[k] * a.desc, 0), ult = F[F.length - 1], gT = Math.min(P.cresc, P.wr - .01);
    /* perpetuidade com o fluxo normalizado de 2033: o salto do capital de giro na transição (split) não se repete; a NCG só cresce com a empresa */
    const norm = (eb, ir, ncg) => eb - ir - ult.capex - ncg * gT / (1 + gT), tv = f => f * (1 + gT) / (P.wr - gT) * ult.desc;
    const evS = vp("fcS") + tv(norm(ult.ebS, ult.irS, ult.ncgS)), evC = vp("fcC") + tv(norm(ult.ebC, ult.irC, ult.ncgC));
    const pior = F.reduce((m, a) => a.cxC < m.v ? {v:a.cxC, y:a.y} : m, {v:Infinity, y:null}), negs = F.filter(a => a.fcC < 0).map(a => a.y);
    /* múltiplo de EBITDA: hoje × com o efeito pleno da reforma (2033) */
    const eb0 = L[0].ebS, ebP = eb0 + R.de2033, mS = eb0 * P.mult, mC = ebP * P.mult;
    return {P, L, F, G, R, evS, evC, dEV:evC - evS, pct:evS > 0 && Math.abs(evS) >= Math.abs(evC) * .2 ? (evC - evS) / Math.abs(evS) : null, eb0, ebP, mS, mC, dM:mC - mS, pctM:mS ? (mC - mS) / Math.abs(mS) : 0, pior, negs, difAcum:ult.cxC - ult.cxS}; }

  /* ---------- tela ---------- */
  const cor = v => v > 0 ? "var(--ok)" : v < 0 ? "var(--bad)" : "";
  const kp = (l, v, s, c) => `<div class="dd-k"><span>${l}</span><b${c ? ` style="color:${c}"` : ""}>${v}</b>${s ? `<small>${s}</small>` : ""}</div>`;
  function grafico(C){ const L = C.F, W = 620, H = 210, vals = L.flatMap(a => [a.fcS, a.fcC]), mx = Math.max(...vals.map(Math.abs), 1) * 1.15, y0 = H / 2 - 8, y = v => y0 - v / mx * (H / 2 - 28), bw = W / L.length;
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:700px" role="img" aria-label="Fluxo de caixa livre sem e com a reforma">${L.map((a, i) => { const x = i * bw; const r = (v, dx, c) => { const t = y(v), top = Math.min(t, y0), h = Math.max(1, Math.abs(t - y0)); return `<rect x="${x + dx}" y="${top}" width="${bw * .3}" height="${h}" rx="2" fill="${c}"><title>${a.y}: ${mi(v)}</title></rect>`; };
      return r(a.fcS, bw * .17, "#338ced") + r(a.fcC, bw * .53, "#e76624") + `<text x="${x + bw / 2}" y="${H - 4}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".75">${a.y}</text>`; }).join("")}<line x1="0" x2="${W}" y1="${y0}" y2="${y0}" stroke="currentColor" stroke-opacity=".35"/></svg>
      <div style="display:flex;gap:14px;font-size:12px"><span><i style="display:inline-block;width:10px;height:10px;background:#338ced;border-radius:2px"></i> Fluxo de caixa livre sem a reforma</span><span><i style="display:inline-block;width:10px;height:10px;background:#e76624;border-radius:2px"></i> Com a reforma e o split</span></div>`; }
  function view(x, ed){ const e = x.e, C = calcular(e, x.R), P = C.P, pv = parP(e);
    const campo = (k, l, v, ph) => `<label style="display:flex;flex-direction:column;gap:3px;font-size:12px"><span class="sub" style="margin:0">${l}</span><input type="number" step="any" data-rtfin="${k}" value="${pv[k] ?? ""}" placeholder="${ph}" ${ed}></label>`;
    const tb = (h, Lr) => `<div class="tbl"><table><thead><tr>${h.map((c, i) => `<th${i ? ' class="dd-num"' : ""}>${c}</th>`).join("")}</tr></thead><tbody>${Lr.map(r => `<tr>${r.map((c, i) => `<td${i ? ' class="dd-num"' : ""}>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    return `<div class="card" style="display:flex;flex-direction:column;gap:12px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:flex-end"><div><div class="eyebrow">Fluxo de caixa, capital de giro e valuation · 2025 a 2033 · moeda constante</div><h3 style="margin:2px 0 0">Impactos financeiros e viabilidade econômica</h3></div><button type="button" class="btn sm primary" id="rtfin-xlsx">Estudo de fluxo de caixa (Excel)</button></div>
      <div class="dd-kpis">${kp("Valor da empresa", `${miP(C.evS)} → ${miP(C.evC)}`, `${C.dEV >= 0 ? "+" : ""}${miP(C.dEV)} com a reforma${C.pct != null ? ` (${C.pct >= 0 ? "+" : ""}${pcs(C.pct)})` : ""}`, cor(C.dEV))}${kp("Caixa acumulado até 2033", `${C.difAcum >= 0 ? "+" : ""}${miP(C.difAcum)}`, "com × sem a reforma", cor(C.difAcum))}${kp("Pior posição de caixa", miP(C.pior.v), C.pior.y ? `acumulado em ${C.pior.y}` : "", cor(C.pior.v))}${kp("Crescimento real", pcs(P.cresc), P.crescFonte)}</div>
      <div class="card" style="display:flex;flex-direction:column;gap:8px"><h4 style="margin:0">Impacto no valuation (valor econômico da empresa)</h4>
        <p style="margin:0;font-size:13.5px">${C.dEV < -1 ? "Com mais imposto sobre o consumo" : C.dEV > 1 ? "Com a economia de imposto" : "Com a carga estável"}, a empresa que vale <b>${miP(C.evS)}</b> sem a reforma passa a valer <b>${miP(C.evC)}</b> ${C.pct != null ? `(${C.pct >= 0 ? "+" : ""}${pcs(C.pct)})` : ""} pelo fluxo de caixa descontado, e de <b>${miP(C.mS)}</b> para <b>${miP(C.mC)}</b> (${C.pctM >= 0 ? "+" : ""}${pcs(C.pctM)}) pelo múltiplo de ${String(P.mult).replace(".", ",")}× EBITDA.</p>
        <div class="tbl"><table><thead><tr><th>Método</th><th class="dd-num">Sem a reforma</th><th class="dd-num">Com a reforma</th><th class="dd-num">Variação</th><th class="dd-num">%</th></tr></thead><tbody>
          <tr><td>Fluxo de caixa descontado (2026–2033 e perpetuidade)</td><td class="dd-num">${mi(C.evS)}</td><td class="dd-num">${mi(C.evC)}</td><td class="dd-num" style="color:${cor(C.dEV)}">${mi(C.dEV)}</td><td class="dd-num" style="color:${cor(C.dEV)}">${C.pct != null ? pcs(C.pct) : "—"}</td></tr>
          <tr><td>Múltiplo de EBITDA (${String(P.mult).replace(".", ",")}×)</td><td class="dd-num">${mi(C.mS)}</td><td class="dd-num">${mi(C.mC)}</td><td class="dd-num" style="color:${cor(C.dM)}">${mi(C.dM)}</td><td class="dd-num" style="color:${cor(C.dM)}">${pcs(C.pctM)}</td></tr>
          <tr><td>EBITDA (hoje × com o efeito pleno de 2033)</td><td class="dd-num">${mi(C.eb0)}</td><td class="dd-num">${mi(C.ebP)}</td><td class="dd-num" style="color:${cor(C.ebP - C.eb0)}">${mi(C.ebP - C.eb0)}</td><td class="dd-num">${pcs(C.eb0 ? (C.ebP - C.eb0) / Math.abs(C.eb0) : 0)}</td></tr></tbody></table></div>
        <p class="sub" style="margin:0;font-size:11.5px">Enterprise value, moeda constante. Fluxo descontado pela taxa real (${esc(P.taxaFonte)}); múltiplo ${esc(P.multFonte)}. O efeito da reforma no EBITDA já considera o repasse ao preço.</p></div>
      ${C.negs.length ? `<div class="banner" style="border-color:var(--bad)"><b style="color:var(--bad)">Atenção:</b> fluxo de caixa livre negativo em ${C.negs.join(", ")} no cenário com a reforma. Prever financiamento ou rever preço, prazos e investimentos.</div>` : ""}
      <div><h4 style="margin:0 0 6px">Fluxo de caixa livre por ano</h4>${grafico(C)}</div>
      ${tb(["R$", ...C.L.map(a => a.y === 2025 ? "2025 (base)" : a.y)], [["Receita bruta", ...C.L.map(a => mi(a.rec))], ["EBITDA sem a reforma", ...C.L.map(a => mi(a.ebS))], ["Efeito da reforma", ...C.L.map(a => `<span style="color:${cor(a.efeito)}">${mi(a.efeito)}</span>`)], ["EBITDA com a reforma", ...C.L.map(a => mi(a.ebC))],
        ["(−) IR/CSLL", ...C.L.map(a => mi(-a.irC))], ["(−) Investimentos", ...C.L.map(a => mi(-a.capex))], ["Capital de giro (NCG) com o split", ...C.L.map(a => mi(a.ncgC))], ["(−) Investimento em capital de giro", ...C.L.map(a => a.y === 2025 ? "—" : mi(-a.dC))],
        ["<b>Fluxo de caixa livre sem a reforma</b>", ...C.L.map(a => a.y === 2025 ? "—" : mi(a.fcS))], ["<b>Fluxo de caixa livre com a reforma</b>", ...C.L.map(a => a.y === 2025 ? "—" : `<b>${mi(a.fcC)}</b>`)], ["Diferença no ano", ...C.L.map(a => a.y === 2025 ? "—" : `<span style="color:${cor(a.dif)}">${mi(a.dif)}</span>`)], ["Caixa acumulado com a reforma", ...C.L.map(a => mi(a.cxC))]])}
      <details><summary style="cursor:pointer;font-weight:700;font-size:13px">Premissas do estudo</summary><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin-top:8px">
        ${campo("fcCresc", "Crescimento real ao ano (%)", P.cresc * 100, `${(P.cresc * 100).toFixed(1)} (${P.crescFonte})`)}${campo("fcMargem", "Margem EBITDA (%)", P.margem * 100, `${(P.margem * 100).toFixed(1)} (${P.margemFonte})`)}${campo("fcCapex", "Investimentos (% da receita)", P.capex * 100, `${(P.capex * 100).toFixed(1)} (${P.invFonte})`)}${campo("fcDa", "Depreciação (% da receita)", P.da * 100, `${(P.da * 100).toFixed(1)}`)}${campo("fcIr", "IR/CSLL (% do lucro)", P.ir * 100, "34")}${campo("fcMult", "Múltiplo EV/EBITDA (×)", P.mult, `${P.mult} (${P.multFonte})`)}</div>
        <p class="sub" style="margin:6px 0 0;font-size:12px">Histórico importado: ${P.H.length ? P.H.map(h => `${h.ano}: ${mi(h.rb)}`).join(" · ") : "nenhum exercício (importe ECD, ECF ou balanços de anos diferentes para calcular o crescimento)"}. Necessidade de capital de giro de ${pcs(P.ncg)} da receita (${P.ncgFonte}). Desconto pela taxa real de ${pcs(P.wr)} (${P.taxaFonte}), com perpetuidade a partir de 2033.</p></details>
      <p class="sub" style="margin:0;font-size:11.5px">Pré-modelagem em moeda constante: receita pelo crescimento, EBITDA pela margem, efeito da reforma ano a ano (depois do repasse ao preço) e capital de giro com o split payment (simulação).</p></div>`; }
  function bind(h, x, salvar){ $$("[data-rtfin]", h).forEach(i => i.onchange = () => salvar({p:{[i.dataset.rtfin]:i.value}})); const b = $("#rtfin-xlsx", h); if (b) b.onclick = () => xlsx(x).catch(e => { console.error(e); toast("Não foi possível gerar"); }); }
  /* ---------- Excel com fórmulas ---------- */
  async function xlsx(x){ if (!window.KT_XLSX) return toast("Gerador de planilhas indisponível"); const e = x.e, C = calcular(e, x.R), P = C.P, nome = e.nome || x.nome;
    const T = v => ({v, s:"t"}), Hd = v => ({v, s:"h"}), In = v => ({v:Math.round((+v || 0) * 100) / 100, s:"i"}), Ip = v => ({v:+(+v || 0).toFixed(6), s:"ip"}), Fn = f => ({f, s:"n"});
    const PR = "Premissas", r = k => `'${PR}'!$B$${k}`, col = i => String.fromCharCode(66 + i);
    const pr = [[T(`Estudo de fluxo de caixa e impactos da reforma · ${nome}`)], ["Kinsey BR · moeda constante · células em azul são entradas; as demais são fórmulas."], [], [Hd("Premissa"), Hd("Valor"), Hd("Origem")],
      ["Receita bruta base (2025)", In(C.L[0].rec), C.R.p.b?.fonte || "cadastro"], ["Crescimento real ao ano", Ip(P.cresc), P.crescFonte], ["Margem EBITDA", Ip(P.margem), P.margemFonte], ["Depreciação / receita", Ip(P.da), "premissa"], ["Investimentos / receita", Ip(P.capex), "premissa"],
      ["IR/CSLL sobre o lucro", Ip(P.ir), "premissa"], ["Capital de giro / receita", Ip(P.ncg), P.ncgFonte], ["Taxa real de desconto", Ip(P.wr), P.taxaFonte], ["Crescimento na perpetuidade", Ip(Math.min(P.cresc, P.wr - .01)), "limitado à taxa"], ["Múltiplo EV/EBITDA", In(P.mult), P.multFonte], ["Efeito pleno da reforma no EBITDA (2033)", In(C.R.de2033), "simulação da reforma"]];
    const fl = [[T("Fluxo de caixa (R$)")], [], [Hd("Linha"), ...C.L.map(a => Hd(String(a.y)))]], lin = (rot, fn) => fl.push([rot, ...C.L.map((a, i) => fn(col(i), a, i))]);
    lin("Fator de crescimento", (c, a, i) => Fn(`(1+${r(6)})^${i}`));                                    /* 4 */
    lin("Receita bruta", c => Fn(`${r(5)}*${c}4`));                                                        /* 5 */
    lin("EBITDA sem a reforma", c => Fn(`${c}5*${r(7)}`));                                                 /* 6 */
    lin("Efeito da reforma (sistema, × crescimento)", (c, a) => Fn(`${Math.round(a.efeito / Math.pow(1 + P.cresc, C.L.indexOf(a)) * 100) / 100}*${c}4`)); /* 7 */
    lin("EBITDA com a reforma", c => Fn(`${c}6+${c}7`));                                                   /* 8 */
    lin("Depreciação", c => Fn(`${c}5*${r(8)}`));                                                          /* 9 */
    lin("IR/CSLL sem a reforma", c => Fn(`MAX(0,${c}6-${c}9)*${r(10)}`));                                  /* 10 */
    lin("IR/CSLL com a reforma", c => Fn(`MAX(0,${c}8-${c}9)*${r(10)}`));                                  /* 11 */
    lin("Investimentos", c => Fn(`${c}5*${r(9)}`));                                                        /* 12 */
    lin("NCG sem o split", c => Fn(`${c}5*${r(11)}`));                                                     /* 13 */
    lin("Efeito do split no capital de giro", (c, a) => In(a.giro));                                       /* 14 */
    lin("NCG com o split", c => Fn(`${c}13+${c}14`));                                                      /* 15 */
    lin("Fluxo de caixa livre sem a reforma", (c, a, i) => i ? Fn(`${c}6-${c}10-${c}12-(${c}13-${col(i - 1)}13)`) : In(0));   /* 16 */
    lin("Fluxo de caixa livre com a reforma", (c, a, i) => i ? Fn(`${c}8-${c}11-${c}12-(${c}15-${col(i - 1)}15)`) : In(0));   /* 17 */
    lin("Diferença no ano", c => Fn(`${c}17-${c}16`));                                                     /* 18 */
    lin("Caixa acumulado sem a reforma", (c, a, i) => i ? Fn(`${col(i - 1)}19+${c}16`) : In(0));          /* 19 */
    lin("Caixa acumulado com a reforma", (c, a, i) => i ? Fn(`${col(i - 1)}20+${c}17`) : In(0));          /* 20 */
    lin("Fator de desconto", (c, a, i) => Fn(`1/(1+${r(12)})^${i}`));                                     /* 21 */
    const u = col(C.L.length - 1), F = "'Fluxo de caixa'";
    const va = [[T("Valuation (fluxo de caixa descontado)")], [], [Hd("Item"), Hd("Sem a reforma"), Hd("Com a reforma")],
      ["Valor presente dos fluxos 2026–2033", Fn(`SUMPRODUCT(${F}!C16:${u}16,${F}!C21:${u}21)`), Fn(`SUMPRODUCT(${F}!C17:${u}17,${F}!C21:${u}21)`)],
      ["Perpetuidade a valor presente (fluxo normalizado de 2033)", Fn(`(${F}!${u}6-${F}!${u}10-${F}!${u}12-${F}!${u}13*${r(13)}/(1+${r(13)}))*(1+${r(13)})/(${r(12)}-${r(13)})*${F}!${u}21`), Fn(`(${F}!${u}8-${F}!${u}11-${F}!${u}12-${F}!${u}15*${r(13)}/(1+${r(13)}))*(1+${r(13)})/(${r(12)}-${r(13)})*${F}!${u}21`)],
      ["Valor da empresa (enterprise value)", Fn("B4+B5"), Fn("C4+C5")], [], ["Efeito da reforma no valor", Fn("C6-B6")], ["Variação percentual", {f:"(C6-B6)/ABS(B6)", s:"fp"}], ["Pior caixa acumulado com a reforma", Fn(`MIN(${F}!C20:${u}20)`)], [],
      [Hd("Múltiplo de EBITDA"), Hd("Sem a reforma"), Hd("Com a reforma")], ["EBITDA", Fn(`${F}!B6`), Fn(`${F}!B6+${r(15)}`)], ["Valor da empresa (EBITDA × múltiplo)", Fn(`B13*${r(14)}`), Fn(`C13*${r(14)}`)], ["Efeito da reforma no valor", Fn("C14-B14")], ["Variação percentual", {f:"(C14-B14)/ABS(B14)", s:"fp"}]];
    const ab = [{nome:PR, larguras:[40, 18, 60], linhas:pr}, {nome:"Fluxo de caixa", larguras:[42, ...C.L.map(() => 15)], linhas:fl}, {nome:"Valuation", larguras:[42, 20, 20], linhas:va}]; if (window.KT_RTALQ) KT_RTALQ.comAba(ab, x.R || R_.simular(e));
    await rptSave(KT_XLSX.gerar(ab),
      `Kinsey_fluxo_de_caixa_reforma_${String(nome).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/^EXEMPLO /, "").replace(/[^\w]+/g, "_").slice(0, 40)}.xlsx`, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"); }
  window.KT_RTFIN = {historico, premissas, calcular, view, bind, xlsx, grafico};
})();
