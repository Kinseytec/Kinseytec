/* ================= REFORMA TRIBUTÁRIA · VALUATION (CONSULTA) =================
   Item "Valuation" no fim do menu: valor da empresa pelo mesmo método do sistema de M&A, para enriquecer o estudo
   da reforma (não substitui o valuation de M&A):
   - WACC pela mesma base do M&A (KT_VAL.base e KT_VAL.wacc: CAPM em dólar convertido para reais, beta do setor,
     risco-país, prêmio de tamanho, custo da dívida pela Selic projetada no Focus);
   - fluxo de caixa descontado de 2026 a 2033 com a reforma (efeito no EBITDA ano a ano, tributos sobre consumo
     projetados, IRPJ/CSLL, investimentos e capital de giro com o split payment) e perpetuidade pelo PIB do setor;
   - crescimento automático = inflação (Focus) + PIB do setor (Focus) + crescimento histórico real da empresa
     (balancetes de 2 ou 3 exercícios); margem automática = média histórica do EBITDA;
   - múltiplos de mercado (companhias abertas do mesmo setor na CVM/B3; sem base, referência Kinsey por setor);
   - dívida líquida com destaque para as dívidas tributárias (tributos a recolher, parcelamentos, contingências fiscais);
   - premissas do consultor (crescimento e margem) só com justificativa registrada; o número automático permanece e o
     do consultor é comparado com ele e com os múltiplos, com alerta quando fica fora do mercado. */
if (window.KT_RT && window.RT_BASE && typeof EXT_VIEWS !== "undefined" && EXT_VIEWS.reforma) (() => {
  const B = RT_BASE, R_ = KT_RT, miP = R_.miP, pcs = R_.pcs, mi = v => KT_DD.mi(v);
  const ehSup = e => !!(e && e.nivel), parP = e => (ehSup(e) ? e.rt?.p : e.p) || {}, ctDe = e => ehSup(e) ? e.rt?.contabil : e.contabil;
  /* segmento da reforma → setor do M&A (beta, múltiplos e PIB do setor) */
  const SETOR = {agro:"Agro", atacagro:"Agro", alim:"Alimentos", atacalim:"Alimentos", atacbeb:"Alimentos", ind:"Industrial", quim:"Industrial", text:"Industrial", auto:"Industrial", papel:"Industrial", miner:"Industrial", farma:"Saúde", atacfarma:"Saúde", saude:"Saúde",
    atac:"Varejo", var:"Varejo", ataccomb:"Energia", ener:"Energia", log:"Logística", constr:"Construção", edu:"Educação", serv:"Tecnologia", tel:"Tecnologia", prof:"Serviços", fin:"Serviços", hosp:"Serviços", outros:"Outros"};
  const REF = {Serviços:[5.5, 7, 9], Industrial:[5, 6.5, 8.5], Saúde:[7, 9, 12], Alimentos:[5.5, 7, 9], Varejo:[4.5, 6, 8], Logística:[5, 6.5, 8], Tecnologia:[7, 10, 14], Agro:[4.5, 6, 8], Construção:[4, 5.5, 7], Educação:[6, 8, 10], Energia:[6, 7.5, 9], Outros:[5, 6.5, 8.5]};
  const num = v => v === "" || v == null ? null : +String(v).replace(",", ".");
  function base(){ try{ return window.KT_VAL ? KT_VAL.base() : null; }catch(er){ return null; } }
  function taxa(setor, Bs){ if (window.KT_VAL && Bs){ try{ const W = KT_VAL.wacc({segmento:setor, perfil:{segmento:setor}}, Bs, {}), g = KT_VAL.gPerp(setor, Bs, {}); return {W, wacc:W.wacc, gReal:g.v / 100, gFonte:g.fonte, inf:Bs.P.infBR.v / 100, fonte:"mesma base do valuation de M&A (CAPM, beta do setor, risco-país, prêmio de tamanho e Selic projetada)"}; }catch(er){} }
    return {W:null, wacc:.155, gReal:.015, gFonte:"referência Kinsey", inf:.04, fonte:"referência Kinsey (base do M&A indisponível)"}; }
  function multiplos(setor, eb){ let C = null; try{ C = window.KT_VAL ? KT_VAL.comparaveis({segmento:setor, perfil:{segmento:setor}, dd:{}}) : null; }catch(er){}
    if (C && C.eb && C.eb.n >= 3) return {p25:C.eb.p25, med:C.eb.med, p75:C.eb.p75, n:C.eb.n, fonte:`${C.eb.n} companhias abertas do setor (CVM/B3)`};
    const r = REF[setor] || REF.Outros; return {p25:r[0], med:r[1], p75:r[2], n:0, fonte:"referência Kinsey por setor (sem base de comparáveis carregada)"}; }
  /* histórico: 2 ou 3 exercícios (balancetes, ECD, ECF) */
  const hist = e => { try{ return window.KT_RTFIN ? KT_RTFIN.historico(e) : []; }catch(er){ return []; } };
  function premissas(e, R){ const P = parP(e), seg = R.p.seg?.id || "outros", setor = SETOR[seg] || "Outros", Bs = base(), T = taxa(setor, Bs), H = hist(e), FP = (() => { try{ return KT_RTFIN.premissas(e, R); }catch(er){ return {}; } })();
    let gHist = null; if (H.length >= 2){ const a = H[0], z = H[H.length - 1], k = z.ano - a.ano; if (k > 0 && a.rb > 0) gHist = Math.pow(z.rb / a.rb, 1 / k) - 1; }
    const gHistReal = gHist != null ? Math.max(-.05, Math.min(.15, (1 + gHist) / (1 + T.inf) - 1)) : null;
    const crescAuto = (1 + T.inf) * (1 + T.gReal) * (1 + (gHistReal != null ? gHistReal / 2 : 0)) - 1;
    const mgs = H.filter(h => h.rb > 0 && h.eb != null).map(h => h.eb / h.rb), margemAuto = mgs.length ? mgs.reduce((a, b) => a + b, 0) / mgs.length : (R.p.eb && R.p.rb ? R.p.eb / R.p.rb : .12);
    const ov = P.valOv || {};
    return {setor, Bs, T, H, gHist, gHistReal, crescAuto, margemAuto, crescFonte:`inflação ${pcs(T.inf)} + PIB do setor ${pcs(T.gReal)} + ${gHistReal != null ? `metade do crescimento real histórico (${pcs(gHistReal)}, ${H[0].ano}–${H[H.length - 1].ano})` : "sem histórico (importe 2 ou 3 balancetes)"}`,
      margemFonte:mgs.length ? `média do EBITDA de ${mgs.length} exercício(s)` : "EBITDA informado ou padrão de 12%", da:FP.da ?? .02, capex:FP.capex ?? .03, ncg:FP.ncg ?? .12, ir:FP.ir ?? .34, ov:{cresc:num(ov.cresc), margem:num(ov.margem), just:ov.just || "", por:ov.por || "", em:ov.em || ""}, log:P.valLog || []}; }
  /* dívida líquida, com as dívidas tributárias em destaque */
  /* empresas-modelo: dívidas tributárias de exemplo, para demonstrar o destaque */
  const EXDIV = {"ex-rt-ind":{parc:2.4e6, cont:1.1e6}, "ex-rt-atac":{trib:.8e6, parc:4.2e6, cont:3e6}, "ex-rt-alim":{cont:.9e6}, "ex-rt-split":{parc:1.5e6}};
  function divida(e, R){ const P = parP(e), b = (() => { try{ return KT_RTGIRO.balDe(e); }catch(er){ return null; } })() || {}, o = P.valDiv || {}, ex = (e.exemplo && EXDIV[e.id]) || {}, v = (k, d) => num(o[k]) != null ? num(o[k]) * 1e6 : ex[k] != null ? ex[k] : d;
    const L = [["fin", "Dívida financeira (empréstimos e financiamentos)", v("fin", b.divBruta || 0), "Dívida financeira", !!b.divBruta],
      ["caixa", "(−) Caixa e aplicações financeiras", -v("caixa", b.caixa || 0), "Caixa", !!b.caixa],
      ["trib", "Tributos a recolher em atraso ou acima do mês corrente", v("trib", 0), "Dívida tributária", false],
      ["parc", "Parcelamentos tributários (REFIS, PERT, transação)", v("parc", b.parcTrib || 0), "Dívida tributária", !!b.parcTrib],
      ["cont", "Contingências tributárias prováveis (autos de infração, glosas)", v("cont", b.provisoes || 0), "Dívida tributária", !!b.provisoes],
      ["saldos", "(−) Saldos credores de ICMS e PIS/Cofins a valor presente", -v("saldos", Math.max(0, (R.p.saldoIcms || 0) + (R.p.saldoPc || 0) - (R.hIcms || 0) - (R.hPc || 0))), "Crédito tributário", false],
      ["outras", "Outras dívidas (trabalhistas, partes relacionadas, arrendamentos)", v("outras", 0), "Outras", false]];
    const tot = L.reduce((a, l) => a + l[2], 0), sub = g => L.filter(l => l[3] === g).reduce((a, l) => a + l[2], 0), tributaria = sub("Dívida tributária"), fin = sub("Dívida financeira");
    return {L, tot, tributaria, fin, sub, fonte:b.fonte || "sem balanço importado (preencher)"}; }
  /* fluxo de caixa descontado com a reforma: cenário automático e, se houver, o do consultor */
  function fcd(e, R, P, cresc, margem, sem, juros){ juros = juros || 0; const rb = R.p.rb || 0, G = (() => { try{ return KT_RTGIRO.projetar(e, R); }catch(er){ return null; } })(), w = P.T.wacc, gT = Math.min((1 + P.T.inf) * (1 + P.T.gReal) - 1, w - .02);
    const ANOS = B.ANOS.filter(y => y >= 2026); let pre = {ncg:rb * P.ncg}, vp = 0; const L = ANOS.map((y, k) => { const f = Math.pow(1 + cresc, k + 1), rec = rb * f, a = R.anos.find(z => z.y === y), ef = sem ? 0 : a ? a.de * f : 0, carga = sem ? R.atual : a ? a.c : R.atual;
      const ebSem = rec * margem, eb = ebSem + ef, da = rec * P.da, ir = Math.max(0, eb - da) * P.ir, capex = rec * P.capex, giro = sem ? 0 : G ? (G.anos.find(z => z.y === y)?.giro || 0) * f : 0, ncg = rec * P.ncg + giro, dN = ncg - pre.ncg;
      const fc = eb - ir - capex - dN, desc = 1 / Math.pow(1 + w, k + .5); vp += fc * desc; pre = {ncg}; const ebit = eb - da, lair = ebit - juros, ll = lair - Math.max(0, lair) * P.ir; return {y, rec, carga, tribCons:rec * carga, ebSem, ef, eb, mg:rec ? eb / rec : 0, da, ebit, ir, nopat:ebit - ir, juros, ll, mll:rec ? ll / rec : 0, capex, giro, dN, fc, desc, vpFc:fc * desc}; });
    const u = L[L.length - 1], fcN = u.eb - u.ir - u.capex - u.rec * P.ncg * gT / (1 + gT), tv = fcN * (1 + gT) / (w - gT) * u.desc, ev = vp + tv;
    return {L, vp, tv, ev, gT, w, eb0:rb * margem, fcN}; }
  function calcular(e, R){ R = R || R_.simular(e); const P = premissas(e, R), D = divida(e, R), M = multiplos(P.setor), J = Math.max(0, D.fin) * (P.T.W ? P.T.W.kd : .17), A = fcd(e, R, P, P.crescAuto, P.margemAuto, false, J), A0 = fcd(e, R, P, P.crescAuto, P.margemAuto, true, J);
    const temOv = P.ov.cresc != null || P.ov.margem != null, C = temOv ? fcd(e, R, P, P.ov.cresc != null ? P.ov.cresc / 100 : P.crescAuto, P.ov.margem != null ? P.ov.margem / 100 : P.margemAuto, false, J) : null;
    const eb0 = (R.p.eb > 0 ? R.p.eb : A.eb0), mult = {p25:eb0 * M.p25, med:eb0 * M.med, p75:eb0 * M.p75}, impl = ev => eb0 > 0 ? ev / eb0 : null;
    const alertas = []; const chk = (X, nome) => { const m = impl(X.ev); if (m != null && m > M.p75 * 1.15) alertas.push({nv:"alto", t:`${nome}: ${m.toFixed(1).replace(".", ",")}× o EBITDA, acima da faixa de mercado do setor (${M.p25.toFixed(1).replace(".", ",")}× a ${M.p75.toFixed(1).replace(".", ",")}×)`, rec:"Revise as premissas: o valor está fora dos múltiplos de mercado."}); if (m != null && m < M.p25 * .75) alertas.push({nv:"medio", t:`${nome}: ${m.toFixed(1).replace(".", ",")}× o EBITDA, abaixo da faixa de mercado`, rec:"Conferir margem, investimentos e capital de giro: o valor está abaixo dos múltiplos do setor."}); };
    chk(A, "Valuation automático"); if (C){ chk(C, "Valuation do consultor"); const d = A.ev ? C.ev / A.ev - 1 : 0; if (d > .2) alertas.push({nv:"alto", t:`Valuation do consultor ${pcs(d)} acima do automático (premissas otimistas)`, rec:"Revise suas premissas: crescimento e margem acima do histórico e do mercado precisam de justificativa forte e documentada."}); else if (d < -.2) alertas.push({nv:"medio", t:`Valuation do consultor ${pcs(-d)} abaixo do automático (premissas conservadoras)`, rec:"Registrar o motivo da visão conservadora."}); }
    const ct = ctDe(e), cpv = ct?.bal?.cpv || ct?.cpv || 0, rl = ct?.recLiq || 0, custo = cpv && rl ? cpv / rl : null, imp = {ev:A.ev - A0.ev, pct:A0.ev ? A.ev / A0.ev - 1 : 0};
    return {R, P, D, M, A, A0, C, eb0, mult, impl, alertas, temOv, custo, imp}; }
  /* ---------- tela ---------- */
  const kp = (l, v, s, c) => `<div class="dd-k"><span>${l}</span><b${c ? ` style="color:${c}"` : ""}>${v}</b>${s ? `<small>${s}</small>` : ""}</div>`;
  const xm = v => v == null ? "—" : v.toFixed(1).replace(".", ",") + "×";
  function emps(){ const L = window.KT_RTC ? KT_RTC.empresas() : []; return [...L.filter(x => !x.e.exemplo), ...L.filter(x => x.e.exemplo)]; }
  function view(){ const L = emps(); if (!L.length) return `<div class="empty">Cadastre uma empresa para calcular o valuation.</div>`; const x = L.find(y => y.id === S.rtValId) || L[0], ed = D_ed() ? "" : "disabled";
    let V; try{ V = calcular(x.e, x.R); }catch(er){ console.error(er); return `<div class="empty">Não foi possível calcular o valuation desta empresa.</div>`; }
    const {P, D, M, A, A0, C, mult, impl, alertas, imp, custo} = V, W = P.T.W, eqA = A.ev - D.tot, eqC = C ? C.ev - D.tot : null, u = A.L[A.L.length - 1], u0 = A0.L[A0.L.length - 1], cor = v => v < 0 ? "var(--bad)" : "var(--ok,#2fbf71)";
    const q = S.rtValQ || "", dg = t => String(t || "").replace(/\D/g, ""), nr = t => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(), achados = q ? L.filter(y => nr(y.nome || y.e.nome).includes(nr(q)) || (dg(q).length >= 3 && dg(y.e.doc).includes(dg(q)))) : [];
    const sinal = v => (v >= 0 ? "+" : "") + pcs(v);
    /* demonstrativo do fluxo de caixa: itens nas linhas, anos nas colunas */
    const LIN = [["Receita bruta", l => mi(l.rec), 1], ["Carga sobre consumo (% da receita)", l => pcs(l.carga)], ["Tributos sobre consumo (CBS, IBS, ICMS, ISS, PIS/Cofins)", l => mi(l.tribCons)], ["EBITDA sem a reforma", l => mi(l.ebSem)], ["Efeito da reforma no EBITDA", l => `<span style="color:${cor(l.ef)}">${mi(l.ef)}</span>`], ["EBITDA com a reforma", l => `<b>${mi(l.eb)}</b>`, 1], ["Margem EBITDA", l => pcs(l.mg)],
      ["(−) Depreciação e amortização", l => mi(-l.da)], ["EBIT (lucro operacional)", l => mi(l.ebit)], ["(−) IRPJ e CSLL", l => mi(-l.ir)], ["Lucro líquido estimado (após juros)", l => mi(l.ll)], ["Margem líquida", l => pcs(l.mll)], ["(+) Depreciação e amortização", l => mi(l.da)], ["(−) Investimentos (capex)", l => mi(-l.capex)], ["(−) Variação do capital de giro (com o split payment)", l => mi(-l.dN)],
      ["Fluxo de caixa livre", l => `<b>${mi(l.fc)}</b>`, 1], ["Fator de desconto (WACC)", l => l.desc.toFixed(3).replace(".", ",")], ["Valor presente", l => mi(l.vpFc)]];
    const fluxo = `<div class="tbl" data-modo="tabela"><table><thead><tr><th>R$ por ano</th>${A.L.map(l => `<th class="dd-num">${l.y}</th>`).join("")}</tr></thead><tbody>${LIN.map(([r, f, b]) => `<tr${b ? ' style="background:rgba(56,182,255,.07)"' : ""}><td${b ? ' style="font-weight:700"' : ""}>${r}</td>${A.L.map(l => `<td class="dd-num">${f(l)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      <div class="tbl" data-modo="tabela" style="margin-top:6px"><table><tbody><tr><td>Valor presente dos fluxos de 2026 a 2033</td><td class="dd-num">${miP(A.vp)}</td></tr><tr><td>Valor presente da perpetuidade (crescimento de ${pcs(A.gT)} a.a.)</td><td class="dd-num">${miP(A.tv)}</td></tr><tr style="background:rgba(56,182,255,.07)"><td><b>Valor da empresa (EV)</b></td><td class="dd-num"><b>${miP(A.ev)}</b></td></tr><tr><td>(−) Dívida líquida (com as dívidas tributárias)</td><td class="dd-num">${miP(-D.tot)}</td></tr><tr style="background:rgba(56,182,255,.07)"><td><b>Valor para os sócios (equity)</b></td><td class="dd-num"><b>${miP(eqA)}</b></td></tr></tbody></table></div>`;
    /* dívida com subtotais; as tributárias em destaque, dentro do total */
    const GR = ["Dívida financeira", "Caixa", "Dívida tributária", "Crédito tributário", "Outras"];
    const divT = `<div class="tbl" data-modo="tabela"><table><thead><tr><th>Item</th><th class="dd-num">R$</th><th class="dd-num">Ajuste (R$ mi)</th></tr></thead><tbody>${GR.map(g => { const it = D.L.filter(l => l[3] === g); if (!it.length) return ""; const trib = g === "Dívida tributária";
        return it.map(([k, rot, v, , auto]) => `<tr style="${trib ? "background:rgba(229,72,77,.10)" : ""}"><td>${trib ? "<b>" + esc(rot) + "</b>" : esc(rot)}${auto ? ` <span class="sub" style="font-size:10.5px">(balanço)</span>` : ""}</td><td class="dd-num"${trib ? ' style="color:var(--bad);font-weight:700"' : ""}>${mi(v)}</td><td><input data-rtval-div="${k}" inputmode="decimal" placeholder="automático" value="${esc((parP(x.e).valDiv || {})[k] ?? "")}" style="width:110px" ${ed}></td></tr>`).join("")
          + `<tr style="${trib ? "background:rgba(229,72,77,.18)" : "background:rgba(255,255,255,.03)"}"><td style="font-size:12px"><b>Subtotal · ${g.toLowerCase()}</b></td><td class="dd-num"${trib ? ' style="color:var(--bad)"' : ""}><b>${mi(D.sub(g))}</b></td><td></td></tr>`; }).join("")}
      <tr style="background:rgba(56,182,255,.09)"><td><b>Dívida líquida total</b> <span class="sub" style="font-size:11px">(das quais tributárias: <b style="color:var(--bad)">${mi(D.tributaria)}</b>)</span></td><td class="dd-num"><b>${mi(D.tot)}</b></td><td class="sub" style="font-size:11px">${esc(D.fonte)}</td></tr></tbody></table></div>`;
    return `<div class="card" style="display:flex;flex-direction:column;gap:12px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:flex-end"><div><div class="eyebrow">Valuation · consulta · mesmo método do sistema de M&A</div><h3 style="margin:2px 0 0">Valuation</h3></div><button type="button" class="btn sm primary" id="rtval-xlsx">Valuation (Excel)</button></div>
      <div style="display:flex;flex-direction:column;gap:6px"><label style="display:flex;flex-direction:column;gap:4px;font-size:13px"><b>Consultar empresa por nome ou CNPJ</b><input id="rtval-q" placeholder="Digite o nome ou o CNPJ" value="${esc(q)}" autocomplete="off"></label>
        ${q ? `<div style="display:flex;flex-direction:column;gap:4px;max-height:220px;overflow:auto">${achados.map(y => `<button type="button" class="btn sm" data-rtval-sel="${esc(y.id)}" style="justify-content:space-between;text-align:left"><span>${esc(y.nome || y.e.nome)}${y.e.exemplo ? " (exemplo)" : ""}</span><span class="sub" style="margin:0;font-size:11px">${esc(y.e.doc || "")}</span></button>`).join("") || `<div class="sub" style="margin:0;font-size:12.5px">Nenhuma empresa encontrada na base.</div>`}</div>` : ""}
        <div style="font-size:13px">Empresa: <b>${esc(x.nome || x.e.nome)}</b>${x.e.doc ? ` <span class="sub">· ${esc(x.e.doc)}</span>` : ""}${x.e.exemplo ? ` <span class="sub">(exemplo)</span>` : ""}</div></div>
      ${P.H.length < 2 ? `<div class="banner" style="font-size:12.5px;border-color:var(--warn)">Para o valuation automático completo, importe os balancetes ou a ECD de 2 ou 3 exercícios (aba Documentos da ficha): o crescimento e a margem históricos passam a vir deles.</div>` : ""}
      ${alertas.map(a => `<div class="banner" style="font-size:13px;border-color:${a.nv === "alto" ? "var(--bad)" : "var(--warn)"}"><b style="color:${a.nv === "alto" ? "var(--bad)" : "var(--warn)"}">${esc(a.t)}.</b> ${esc(a.rec)}</div>`).join("")}
      <div class="card" style="padding:12px;border-color:${cor(imp.ev)};background:${imp.ev < 0 ? "rgba(229,72,77,.08)" : "rgba(47,191,113,.08)"}"><div class="eyebrow">Impacto da reforma tributária no valuation</div>
        <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:baseline;margin-top:4px"><span style="font-size:13px">Sem a reforma <b>${miP(A0.ev)}</b></span><span style="font-size:13px">Com a reforma <b>${miP(A.ev)}</b></span><span style="font-size:20px;font-weight:800;color:${cor(imp.ev)}">${imp.ev >= 0 ? "+" : ""}${miP(imp.ev)} (${sinal(imp.pct)})</span></div>
        <div class="sub" style="margin:4px 0 0;font-size:12px">${imp.ev < 0 ? "A reforma reduz o valor da empresa: mais imposto sobre o consumo, menos benefício ou mais capital de giro." : "A reforma aumenta o valor da empresa: menos imposto sobre o consumo ou mais crédito."} EBITDA de 2033 ${miP(u0.eb)} sem a reforma × ${miP(u.eb)} com a reforma.</div></div>
      <div class="dd-kpis">${kp("Valor da empresa (FCD)", miP(A.ev), `${xm(impl(A.ev))} o EBITDA · WACC ${pcs(A.w)}`)}${kp("Valor para os sócios", miP(eqA), `após a dívida líquida de ${miP(D.tot)}`, eqA < 0 ? "var(--bad)" : "")}${kp("Múltiplos de mercado", `${miP(mult.p25)} a ${miP(mult.p75)}`, `mediana ${miP(mult.med)} · ${xm(M.p25)} a ${xm(M.p75)}`)}${kp("Dívida líquida", miP(D.tot), `das quais tributárias ${miP(D.tributaria)}`, D.tributaria > 0 ? "var(--bad)" : "")}</div>
      <div class="tbl" data-modo="tabela"><table><thead><tr><th>Indicador</th><th class="dd-num">Hoje</th><th class="dd-num">2033 sem a reforma</th><th class="dd-num">2033 com a reforma</th><th class="dd-num">Efeito da reforma</th></tr></thead><tbody>
        <tr><td>EBITDA</td><td class="dd-num">${miP(V.eb0)}</td><td class="dd-num">${miP(u0.eb)}</td><td class="dd-num">${miP(u.eb)}</td><td class="dd-num" style="color:${cor(u.eb - u0.eb)}">${miP(u.eb - u0.eb)}</td></tr>
        <tr><td>Margem EBITDA</td><td class="dd-num">${pcs(P.margemAuto)}</td><td class="dd-num">${pcs(u0.mg)}</td><td class="dd-num">${pcs(u.mg)}</td><td class="dd-num" style="color:${cor(u.mg - u0.mg)}">${R_.pp(u.mg - u0.mg)}</td></tr>
        <tr><td>Lucro líquido estimado</td><td class="dd-num">${miP(A.L[0].ll / (1 + P.crescAuto))}</td><td class="dd-num">${miP(u0.ll)}</td><td class="dd-num">${miP(u.ll)}</td><td class="dd-num" style="color:${cor(u.ll - u0.ll)}">${miP(u.ll - u0.ll)}</td></tr>
        <tr><td>Margem líquida</td><td class="dd-num">${pcs(A.L[0].mll)}</td><td class="dd-num">${pcs(u0.mll)}</td><td class="dd-num">${pcs(u.mll)}</td><td class="dd-num" style="color:${cor(u.mll - u0.mll)}">${R_.pp(u.mll - u0.mll)}</td></tr>
        <tr><td>Custos (custo das vendas ÷ receita líquida)</td><td class="dd-num">${custo != null ? pcs(custo) : "—"}</td><td class="dd-num" colspan="3" style="font-size:11.5px;text-align:left">${custo != null ? "do balanço importado; com a reforma, o custo cai pelo crédito amplo das compras" : "importe o balanço ou a ECD para a margem de custos"}</td></tr>
        <tr><td>Carga sobre consumo</td><td class="dd-num">${pcs(V.R.atual)}</td><td class="dd-num">${pcs(V.R.atual)}</td><td class="dd-num">${pcs(u.carga)}</td><td class="dd-num" style="color:${cor(V.R.atual - u.carga)}">${R_.pp(u.carga - V.R.atual)}</td></tr>
        <tr><td>Valor da empresa</td><td class="dd-num">—</td><td class="dd-num">${miP(A0.ev)}</td><td class="dd-num">${miP(A.ev)}</td><td class="dd-num" style="color:${cor(imp.ev)}"><b>${miP(imp.ev)}</b></td></tr></tbody></table></div>
      ${C ? `<div class="dd-kpis">${kp("Valuation do consultor", miP(C.ev), `${xm(impl(C.ev))} o EBITDA · ${sinal(A.ev ? C.ev / A.ev - 1 : 0)} × automático`, C.ev > A.ev * 1.2 ? "var(--bad)" : "")}${kp("Equity do consultor", miP(eqC), "")}${kp("Premissas do consultor", `${P.ov.cresc != null ? "cresc. " + String(P.ov.cresc).replace(".", ",") + "%" : ""}${P.ov.margem != null ? " · margem " + String(P.ov.margem).replace(".", ",") + "%" : ""}`, `${esc(P.ov.por)} · ${esc(P.ov.em)}`)}</div>` : ""}
      <div><b style="font-size:14px">Fluxo de caixa projetado com a reforma</b>${fluxo}</div>
      <div><b style="font-size:14px">Dívida líquida · dívidas tributárias em destaque</b>${divT}<p class="sub" style="margin:4px 0 0;font-size:11.5px">Dívidas tributárias reduzem o valor para os sócios: parcelamentos, tributos em atraso e contingências fiscais prováveis. Saldos credores de ICMS e PIS/Cofins entram a valor presente, como crédito.</p></div>
      <div class="tbl"><table><thead><tr><th>Premissa automática</th><th class="dd-num">Valor</th><th>Origem</th></tr></thead><tbody>
        <tr><td>Crescimento da receita (nominal, a.a.)</td><td class="dd-num">${pcs(P.crescAuto)}</td><td style="font-size:12px">${esc(P.crescFonte)}</td></tr>
        <tr><td>Margem EBITDA (antes da reforma)</td><td class="dd-num">${pcs(P.margemAuto)}</td><td style="font-size:12px">${esc(P.margemFonte)}</td></tr>
        <tr><td>WACC (custo médio de capital)</td><td class="dd-num">${pcs(A.w)}</td><td style="font-size:12px">${esc(P.T.fonte)}${W ? ` · Ke ${pcs(W.ke)}, Kd líquido ${pcs(W.kdLiq)}, beta ${W.bl.toFixed(2).replace(".", ",")}, D/E ${pcs(W.de)}` : ""}</td></tr>
        <tr><td>Crescimento na perpetuidade (nominal)</td><td class="dd-num">${pcs(A.gT)}</td><td style="font-size:12px">${esc(P.T.gFonte)} + inflação</td></tr>
        <tr><td>Investimentos · depreciação · capital de giro</td><td class="dd-num">${pcs(P.capex)} · ${pcs(P.da)} · ${pcs(P.ncg)}</td><td style="font-size:12px">% da receita (perfil do segmento e balanço); split payment pela simulação da aba Split</td></tr>
        <tr><td>Setor (beta e múltiplos)</td><td class="dd-num">${esc(P.setor)}</td><td style="font-size:12px">${esc(M.fonte)}</td></tr></tbody></table></div>
      <details><summary style="cursor:pointer;font-weight:700;font-size:13px">Premissas do consultor (exigem justificativa)</summary><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin-top:8px">
        <label style="display:flex;flex-direction:column;gap:3px;font-size:12px"><span class="sub" style="margin:0">Crescimento da receita (% a.a., nominal)</span><input id="rtval-cresc" inputmode="decimal" value="${esc(P.ov.cresc ?? "")}" placeholder="${(P.crescAuto * 100).toFixed(1)}" ${ed}></label>
        <label style="display:flex;flex-direction:column;gap:3px;font-size:12px"><span class="sub" style="margin:0">Margem EBITDA (%)</span><input id="rtval-mg" inputmode="decimal" value="${esc(P.ov.margem ?? "")}" placeholder="${(P.margemAuto * 100).toFixed(1)}" ${ed}></label>
        <label style="display:flex;flex-direction:column;gap:3px;font-size:12px;grid-column:1/-1"><span class="sub" style="margin:0">Justificativa (obrigatória)</span><textarea id="rtval-just" rows="2" ${ed}>${esc(P.ov.just)}</textarea></label></div>
        <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap"><button type="button" class="btn sm primary" id="rtval-ok" ${ed}>Registrar premissas</button>${C ? `<button type="button" class="btn sm" id="rtval-limpa" ${ed}>Voltar ao automático</button>` : ""}</div>
        ${P.log.length ? `<div style="margin-top:8px"><b style="font-size:12.5px">Registro de alterações</b><ul style="margin:4px 0 0;padding-left:18px;font-size:12px">${P.log.slice().reverse().slice(0, 10).map(l => `<li>${esc(l.em)} · ${esc(l.por)}: ${esc(l.txt)}</li>`).join("")}</ul></div>` : ""}</details>
      <p class="sub" style="margin:0;font-size:11.5px">Consulta para enriquecer o estudo da reforma: o valuation automático permanece calculado com o histórico e os indicadores; as premissas do consultor ficam registradas e são comparadas com o automático e com os múltiplos de mercado. O fluxo projetado é o mesmo usado para os tributos e o capital de giro até 2033.</p></div>`; }
  const D_ed = () => (window.KT_DD && KT_DD.ed ? KT_DD.ed() : true);
  function bind(h){ const x0 = () => emps().find(y => y.id === S.rtValId) || emps()[0], sv = patch => KT_RTC.salvarEmp(x0(), patch).then(() => renderView());
    const q = $("#rtval-q", h); if (q){ q.oninput = () => { clearTimeout(q._t); q._t = setTimeout(() => { S.rtValQ = q.value; renderView(); setTimeout(() => { const n = $("#rtval-q"); if (n){ n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 30); }, 350); }; }
    $$("[data-rtval-sel]", h).forEach(b => b.onclick = () => { S.rtValId = b.dataset.rtvalSel; S.rtValQ = ""; renderView(); });
    $$("[data-rtval-div]", h).forEach(i => i.onchange = () => sv({p:{valDiv:{[i.dataset.rtvalDiv]:i.value}}}));
    const ok = $("#rtval-ok", h); if (ok) ok.onclick = () => { const c = $("#rtval-cresc", h).value.trim(), m = $("#rtval-mg", h).value.trim(), j = $("#rtval-just", h).value.trim(); if (!c && !m) return toast("Informe o crescimento ou a margem"); if (j.length < 15) return toast("Escreva a justificativa (obrigatória)");
      const x = x0(), quem = Store.me?.email || "modo local", em = new Date().toLocaleString("pt-BR"), log = [...(parP(x.e).valLog || []), {em, por:quem, txt:`crescimento ${c || "automático"}%, margem ${m || "automática"}% · ${j}`}];
      sv({p:{valOv:{cresc:c.replace(",", "."), margem:m.replace(",", "."), just:j, por:quem, em}, valLog:log.slice(-30)}}); };
    const lp = $("#rtval-limpa", h); if (lp) lp.onclick = () => { const x = x0(), log = [...(parP(x.e).valLog || []), {em:new Date().toLocaleString("pt-BR"), por:Store.me?.email || "modo local", txt:"voltou às premissas automáticas"}]; sv({p:{valOv:{cresc:"", margem:"", just:"", por:"", em:""}, valLog:log.slice(-30)}}); };
    const xb = $("#rtval-xlsx", h); if (xb) xb.onclick = () => xlsx(x0()).catch(er => { console.error(er); toast("Não foi possível gerar"); }); }
  async function xlsx(x){ const V = calcular(x.e, x.R), {P, D, M, A, C} = V, T = v => ({v, s:"t"}), Hd = v => ({v, s:"h"}), In = v => ({v:Math.round((+v || 0) * 100) / 100, s:"i"}), Ip = v => ({v:+(+v || 0).toFixed(6), s:"ip"}), Fn = f => ({f, s:"n"});
    const pr = [[T(`Valuation · ${x.e.nome}`)], ["Consulta para o estudo da reforma: mesmo método do valuation de M&A."], [], [Hd("Premissa"), Hd("Valor"), Hd("Origem")], ["WACC", Ip(A.w), P.T.fonte], ["Crescimento na perpetuidade (nominal)", Ip(A.gT), P.T.gFonte], ["Crescimento automático (nominal)", Ip(P.crescAuto), P.crescFonte], ["Margem EBITDA automática", Ip(P.margemAuto), P.margemFonte], ["Múltiplo EV/EBITDA · p25, mediana, p75", `${M.p25.toFixed(1)} · ${M.med.toFixed(1)} · ${M.p75.toFixed(1)}`, M.fonte]];
    const A0 = V.A0, cols = A.L.map((l, i) => String.fromCharCode(66 + i)), n = A.L.length, CL = String.fromCharCode(66 + n);
    const fl = [[T(`Fluxo de caixa projetado com a reforma · ${x.e.nome}`)], ["Células em azul são entradas; as demais são fórmulas. R$ por ano."], [Hd("Item"), ...A.L.map(l => Hd(String(l.y)))]];
    const row = (rot, f) => fl.push([rot, ...A.L.map((l, i) => f(l, cols[i], i))]);
    row("Receita bruta", l => In(l.rec));                                   /* 4 */
    row("Carga sobre consumo (% da receita)", l => Ip(l.carga));             /* 5 */
    row("Tributos sobre consumo", (l, c) => Fn(`${c}4*${c}5`));               /* 6 */
    row("EBITDA sem a reforma", l => In(l.ebSem));                           /* 7 */
    row("Efeito da reforma no EBITDA", l => In(l.ef));                       /* 8 */
    row("EBITDA com a reforma", (l, c) => Fn(`${c}7+${c}8`));                 /* 9 */
    row("Margem EBITDA", (l, c) => ({f:`${c}9/${c}4`, s:"fp"}));              /* 10 */
    row("(−) Depreciação e amortização", l => In(l.da));                     /* 11 */
    row("EBIT", (l, c) => Fn(`${c}9-${c}11`));                                /* 12 */
    row("(−) IRPJ e CSLL", l => In(l.ir));                                   /* 13 */
    row("(−) Juros da dívida financeira", l => In(l.juros));                 /* 14 */
    row("Lucro líquido estimado", l => In(l.ll));                            /* 15 */
    row("(−) Investimentos (capex)", l => In(l.capex));                      /* 16 */
    row("(−) Variação do capital de giro (com o split payment)", l => In(l.dN)); /* 17 */
    row("Fluxo de caixa livre", (l, c) => Fn(`${c}9-${c}13-${c}16-${c}17`));  /* 18 */
    row("Fator de desconto", l => Ip(l.desc));                               /* 19 */
    row("Valor presente", (l, c) => Fn(`${c}18*${c}19`));                     /* 20 */
    fl.push([], ["Valor presente 2026–2033", Fn(`SUM(B20:${cols[n - 1]}20)`)], ["Valor presente da perpetuidade", In(A.tv)], ["Valor da empresa com a reforma (EV)", Fn("B22+B23")], ["Valor da empresa sem a reforma", In(A0.ev)], ["Impacto da reforma no valuation", Fn("B24-B25")], ["(−) Dívida líquida (com as tributárias)", In(D.tot)], ["Valor para os sócios", Fn("B24-B27")]);
    const dv = [[T("Dívida líquida · dívidas tributárias em destaque")], [], [Hd("Item"), Hd("Grupo"), Hd("R$")]]; let k0 = 4;
    ["Dívida financeira", "Caixa", "Dívida tributária", "Crédito tributário", "Outras"].forEach(g => { const it = D.L.filter(l => l[3] === g); if (!it.length) return; const ini = k0; it.forEach(l => { dv.push([l[1], g, In(l[2])]); k0++; }); dv.push([`Subtotal · ${g.toLowerCase()}`, "", Fn(`SUM(C${ini}:C${k0 - 1})`)]); k0++; });
    dv.push(["Dívida líquida total", "", In(D.tot)], ["Das quais tributárias", "", In(D.tributaria)]);
    const cs = C ? [[T("Valuation do consultor × automático × múltiplos")], [], [Hd("Item"), Hd("R$")], ["EV automático", In(A.ev)], ["EV do consultor", In(C.ev)], ["EV por múltiplos (mediana)", In(V.mult.med)], ["Justificativa", P.ov.just], ["Registrado por", `${P.ov.por} · ${P.ov.em}`]] : null;
    await rptSave(KT_XLSX.gerar([{nome:"Premissas", larguras:[46, 18, 70], linhas:pr}, {nome:"Fluxo de caixa", larguras:[50, ...A.L.map(() => 15)], linhas:fl, congela:[3, 1]}, {nome:"Dívida líquida", larguras:[60, 22, 16], linhas:dv}, ...(cs ? [{nome:"Consultor", larguras:[40, 60], linhas:cs}] : [])]),
      `Kinsey_valuation_reforma_${String(x.e.nome || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/^EXEMPLO /, "").replace(/[^\w]+/g, "_").slice(0, 40)}.xlsx`, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"); }
  /* aba própria no fim do menu */
  const _v = EXT_VIEWS.reforma; EXT_VIEWS.reforma = function(){ const tab = S.rtTab; _v.apply(this, arguments); const h = $("#rtab"); if (!h) return; const tb = $(".dd-tabs", h); if (!tb) return;
    if (!$("[data-rt-tab=valuation]", tb)){ const b = document.createElement("button"); b.type = "button"; b.className = "fbtn"; b.dataset.rtTab = "valuation"; b.textContent = "Valuation"; b.setAttribute("aria-pressed", String(tab === "valuation")); b.onclick = () => { S.rtTab = "valuation"; renderView(); }; tb.appendChild(b); }
    if (tab === "valuation"){ const c = tb.nextElementSibling; if (c){ c.innerHTML = view(); bind(c); } } };
  window.KT_RTVAL = {calcular, premissas, divida, multiplos, view, xlsx, SETOR};
})();
