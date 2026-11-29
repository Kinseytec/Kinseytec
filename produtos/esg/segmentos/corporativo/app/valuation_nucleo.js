/* ================= KINSEYTEC · NÚCLEO DE VALUATION (FCD, WACC/CAPM, MÚLTIPLOS E PONTE EV → EQUITY) =================
   Mesma metodologia do KinseyTec M&A, em funções puras: nenhuma tela, nenhum acesso ao banco e nenhum número de mercado
   fixo no código. Os parâmetros de mercado (taxa livre de risco, prêmio de risco, risco-país, inflação, Selic, betas
   setoriais) entram pelo objeto P, sempre com valor, fonte e data: {v, fonte, data}. Sem fonte, a função recusa.
   Unidade: entradas e saídas em R$ (reais). Telas e relatórios mostram em R$ mi.
   Uso:
     const W = KT_VALN.wacc({P, beta, de, size, ir});                     // custo de capital
     const F = KT_VALN.fcd({base, premissas, W, P});                       // 5 anos explícitos + perpetuidade (Gordon)
     const fx = KT_VALN.faixa({base, premissas, W, P});                    // sensibilidade ±1 p.p. no WACC
     const M = KT_VALN.multiplos({ebitda, receita, pl, comparaveis});       // EV/EBITDA, EV/Receita, P/PL (p25, mediana, p75)
     const E = KT_VALN.ponte(ev, itens);                                   // EV → equity value, item a item */
(() => {
  const div = (a, b) => b ? a / b : null;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const OBRIG = ["rf", "erp", "crp", "infBR", "infUS", "selic", "spread", "ir"];
  const LIM_WACC = .03; /* ajuste manual do analista: no máximo 3 p.p. acima ou abaixo do WACC calculado, com justificativa */

  /* Confere se cada parâmetro de mercado tem valor, fonte e data (regra: nada de número inventado) */
  function conferir(P){
    const falta = OBRIG.filter(k => !P?.[k] || !isFinite(+P[k].v) || !P[k].fonte || !P[k].data);
    if (falta.length) throw new Error("Parâmetros de mercado sem valor, fonte ou data: " + falta.join(", "));
    return true;
  }

  /* ---------------- WACC / CAPM ----------------
     Beta desalavancado do setor realavancado pela estrutura de capital (Hamada); custo do capital próprio em dólar
     (CAPM com risco-país e prêmio de tamanho) convertido para reais pelo diferencial de inflação (Fisher);
     custo da dívida = Selic média projetada + spread, líquido de IR/CS. Percentuais em P estão em % ao ano. */
  function wacc({P, beta, de, size = 0, manual = null, just = ""}){
    conferir(P); const t = P.ir.v / 100, selic = P.selicLP?.v ?? P.selic.v, kd = (selic + P.spread.v) / 100;
    const calc = (de, size) => { const bl = beta * (1 + (1 - t) * de), keUSD = (P.rf.v + bl * P.erp.v + P.crp.v + size) / 100;
      const ke = (1 + keUSD) * (1 + P.infBR.v / 100) / (1 + P.infUS.v / 100) - 1, wd = de / (1 + de), we = 1 - wd;
      return {bl, keUSD, ke, wd, we, w:we * ke + wd * kd * (1 - t)}; };
    const C = calc(de, size), alvo = manual != null ? manual / 100 : C.w;
    if (manual != null && !String(just).trim()) throw new Error("WACC manual exige justificativa.");
    const w = Math.min(C.w + LIM_WACC, Math.max(C.w - LIM_WACC, alvo));
    return {beta, de, size, ...C, kd, kdLiq:kd * (1 - t), t, waccCalc:C.w, wacc:w, limitado:Math.abs(w - alvo) > 1e-9, lim:[C.w - LIM_WACC, C.w + LIM_WACC], just};
  }

  /* ---------------- FCD (5 anos + perpetuidade) ----------------
     base: {ano, receitaBruta, receitaLiquida, ebitda, linhas?:{nome: receita bruta}}
     premissas: {cresc:{linha|"Receita": real a.a.}, margem (EBITDA/RL; padrão = histórica), capexRL (padrão = D&A/RL),
                 ncgRL (capital de giro / RL), gReal (crescimento real na perpetuidade, %), ipca:{ano: %}, capexAno:{ano: R$}}
     Fluxo livre = EBITDA − IR/CS sobre o EBIT − CAPEX − investimentos − variação do capital de giro; desconto no meio do ano. */
  function fcd({base, premissas = {}, W, P, dw = 0}){
    conferir(P); const pr = premissas, fRL = div(base.receitaLiquida, base.receitaBruta) || 1, w = W.wacc + dw;
    if (pr.gReal == null || !pr.gFonte) throw new Error("Crescimento na perpetuidade exige valor e fonte (ex.: PIB setorial projetado, Focus).");
    const g = (1 + pr.gReal / 100) * (1 + P.infBR.v / 100) - 1, ipca = y => (pr.ipca?.[y] ?? P.infBR.v) / 100;
    const mg = pr.margem ?? div(base.ebitda, base.receitaLiquida), capexRL = pr.capexRL ?? 0, ncgRL = pr.ncgRL ?? 0;
    let rec = {...(base.linhas || {})}; if (!Object.keys(rec).length) rec = {Receita:base.receitaBruta};
    const anos = []; let rlAnt = base.receitaLiquida, vp = 0, daExtra = 0;
    for (let t = 1; t <= 5; t++){ const y = base.ano + t; let rb = 0;
      Object.keys(rec).forEach(l => { const gr = cl((pr.cresc?.[l] ?? pr.cresc?.Receita ?? 0) / 100, -.1, .15); rec[l] = rec[l] * (1 + gr) * (1 + ipca(y)); rb += rec[l]; });
      const rl = rb * fRL, eb = rl * mg, daB = rl * capexRL, cxI = pr.capexAno?.[y], capex = cxI != null && isFinite(cxI) ? +cxI : daB;
      const da = daB + daExtra, ebit = eb - da, ir = Math.max(0, ebit) * W.t, dncg = (rl - rlAnt) * ncgRL, fcl = eb - ir - capex - dncg;
      daExtra += (capex - daB) / 10; /* CAPEX acima da depreciação deprecia em 10 anos */
      vp += fcl / Math.pow(1 + w, t - .5); anos.push({t, y, rl, eb, mg:div(eb, rl), da, ir, capex, dncg, fcl}); rlAnt = rl; }
    const u = anos[4], fclP = u.eb * (1 + g) - Math.max(0, u.eb - u.rl * capexRL) * (1 + g) * W.t - u.rl * capexRL * (1 + g) - u.rl * ncgRL * g;
    const tv = w > g ? fclP / (w - g) : 0, vtv = tv / Math.pow(1 + w, 4.5), ev = vp + vtv;
    return {anos, vp, vtv, pesoTV:div(vtv, ev), ev, g, w, mg, multEbitda:div(ev, base.ebitda)};
  }
  const faixa = X => { const c = fcd(X), a = fcd({...X, dw:.01}), b = fcd({...X, dw:-.01}); return {c, min:Math.min(a.ev, b.ev), max:Math.max(a.ev, b.ev)}; };

  /* ---------------- MÚLTIPLOS DE MERCADO ----------------
     comparaveis: [{nome, fonte, data, ev, ebitda, receita, valorMercado, pl}] (CVM/B3, transações publicadas) */
  const quartis = L => { const a = L.filter(v => isFinite(v) && v > 0).sort((x, y) => x - y); if (!a.length) return null;
    const q = p => { const i = (a.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i); return a[lo] + (a[hi] - a[lo]) * (i - lo); };
    return {n:a.length, p25:q(.25), med:q(.5), p75:q(.75)}; };
  function multiplos({ebitda, receita, pl, comparaveis = []}){
    const sem = comparaveis.filter(c => !c.fonte || !c.data); if (sem.length) throw new Error("Comparável sem fonte ou data: " + sem.map(c => c.nome).join(", "));
    const eb = quartis(comparaveis.map(c => div(c.ev, c.ebitda))), rl = quartis(comparaveis.map(c => div(c.ev, c.receita))), pv = quartis(comparaveis.map(c => div(c.valorMercado, c.pl)));
    const v = (q, x) => q && x > 0 ? {min:q.p25 * x, med:q.med * x, max:q.p75 * x} : null;
    return {evEbitda:eb, evReceita:rl, pPl:pv, evPorEbitda:v(eb, ebitda), evPorReceita:v(rl, receita), eqPorPl:v(pv, pl)};
  }

  /* ---------------- PONTE: ENTERPRISE VALUE → EQUITY VALUE ----------------
     itens: [{rot, grupo, v, inc}] com v positivo = dívida ou equivalente (reduz o equity); caixa entra negativo.
     Grupos usuais: Dívida financeira, Caixa, Equivalente a dívida (parcelamentos tributários, fornecedores vencidos),
     Partes relacionadas, Contingências (prováveis não provisionadas; possíveis ponderadas), Ajuste de diligência. */
  function ponte(ev, itens = []){
    const L = itens.filter(x => x.inc !== false), soma = f => L.filter(f).reduce((t, x) => t + (+x.v || 0), 0);
    const grupos = [...new Set(L.map(x => x.grupo))].map(g => [g, soma(x => x.grupo === g)]);
    const dl = soma(() => true); return {ev, dividaLiquida:dl, equity:ev - dl, grupos};
  }

  /* dívida líquida automática a partir do núcleo financeiro (KT_FIN.calc) */
  const itensDoBalancete = K => [
    ["empCP", "Empréstimos e financiamentos · curto prazo", "Dívida financeira"], ["empLP", "Empréstimos e financiamentos · longo prazo", "Dívida financeira"],
    ["caixa", "(−) Caixa e aplicações financeiras", "Caixa"], ["parcTrib", "Parcelamentos tributários", "Equivalente a dívida"],
    ["mutuoPassivo", "Mútuos com sócios e partes relacionadas (passivo)", "Partes relacionadas"], ["mutuoAtivo", "(−) Mútuos e partes relacionadas (ativo)", "Partes relacionadas"],
    ["provisoes", "Provisões para contingências registradas", "Contingências"]
  ].map(([g, rot, grupo]) => ({rot, grupo, v:["caixa", "mutuoAtivo"].includes(g) ? -(K.G[g] || 0) : (K.G[g] || 0), origem:"Balancete"})).filter(x => Math.abs(x.v) >= 1);

  window.KT_VALN = {conferir, wacc, fcd, faixa, quartis, multiplos, ponte, itensDoBalancete, LIM_WACC};
})();
