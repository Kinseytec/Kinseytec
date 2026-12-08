/* ================= REFORMA TRIBUTÁRIA · MOTOR DE SIMULAÇÃO E LIGAÇÕES NO M&A =================
   Apuração comparada simplificada entre o modelo atual (PIS/Cofins, ICMS, ISS, IPI) e o novo (CBS, IBS, Imposto Seletivo),
   ano a ano de 2026 a 2033, pela cronologia da EC 132/2023 e da LC 214/2025 (RT_BASE.TRANS):
   - carga atual (% da receita bruta): PIS/Cofins pelo regime (real 9,25% com crédito restrito; presumido 3,65% cumulativo;
     Simples dentro do DAS) + ICMS e IPI pela alíquota média nas vendas, menos o crédito restrito do modelo atual (só sobre
     bens: 90% dos insumos no ICMS, 60% no IPI) e o benefício de ICMS + ISS cumulativo, sem crédito;
   - carga nova: alíquota (CBS + IBS de referência, menos a redução do tratamento) aplicada por fora sobre o valor
     adicionado: r/(1+r) × (1 − insumos creditáveis) + Imposto Seletivo; folha de pagamento não gera crédito;
   - efeito no EBITDA: variação de carga × receita × (1 − repasse ao preço); repasse = clientes do regime regular × repasse B2B
     + consumidores e não contribuintes × repasse B2C;
   - efeito no valor (enterprise value): valor presente, em moeda constante, do efeito no EBITDA após IR até 2033 e na
     perpetuidade, pelo WACC do valuation; deságio dos saldos credores de ICMS (240 parcelas a partir de 2033) e de PIS/Cofins.
   Usa os balancetes da Due Diligence quando existem; senão, os dados do cadastro (s.fin) e os médios do segmento.
   É pré-modelagem: não substitui o diagnóstico individualizado com dados por produto e operação. */
if (window.RT_BASE && window.KT_DD) (() => {
  const B = RT_BASE, D = KT_DD, nrm = t => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), num = (v, d) => v === "" || v == null || !isFinite(+v) ? d : +v;
  const pcs = (v, d = 1) => v == null || !isFinite(v) ? "—" : fmt(v * 100, d) + "%", pp = (v, d = 1) => v == null || !isFinite(v) ? "—" : (v > 0 ? "+" : v < 0 ? "−" : "") + fmt(Math.abs(v * 100), d) + " p.p.";
  const miU = v => D.mi(v), miP = (v, d = 1) => { if (v == null || !isFinite(v)) return "-"; const a = Math.abs(v), sg = v < 0 ? "-" : ""; if (window.KT_UN === "reais") return sg + "R$ " + fmt(a, 0); return sg + "R$ " + fmt(a / 1e3, a < 1e4 ? 1 : 0) + " mil"; }, unTxt = () => window.KT_UN === "reais" ? "R$" : "R$ mil", ppP = v => v == null || !isFinite(v) ? "-" : (v > 0 ? "+" : v < 0 ? "-" : "") + fmt(Math.abs(v * 100), 1) + " p.p.";
  const ANO0 = Math.max(2026, Math.min(2032, new Date().getFullYear()));
  /* alíquotas e normas: a configuração do cliente sobrepõe a base */
  const cfg = () => (S.config && S.config.reforma_tributaria) || {};
  const aliq = () => { const o = cfg().aliq || {}, r = {...B.ALIQ, ...o}; if (o.cenario === "oficial"){ r.cbsRef = B.ALIQ.cbsRef; r.ibsRef = B.ALIQ.ibsRef; } else if (o.cenario === "anterior"){ r.cbsRef = 8.8; r.ibsRef = 17.7; } return r; }; /* cenário: oficial (segue o sistema), anterior (8,8% + 17,7%) ou manual */
  const regimeDe = e => { const r = e.rt?.p?.regime || e.p?.regime || e.perfil?.regime || e.regime || (e.receita?.simples ? "Simples Nacional" : ""); return /simples/i.test(r) ? "Simples Nacional" : /presumido/i.test(r) ? "Lucro presumido" : r ? "Lucro real" : "Lucro real"; };
  const ehSup = e => !!(e && e.nivel);
  const parP = e => (ehSup(e) ? e.rt?.p : e.p) || {};

  /* números da empresa: balancete (Due Diligence), cadastro ou informado */
  function base(e){ const o = {fonte:"", rb:null, eb:null, c:null, ded:null, folha:null};
    try{ if (ehSup(e) && D.temBal(e)){ const per = D.periodos(e).slice(-1)[0], K = D.calc(e.dd.bal[per]), f = K.f || 1, G = K.G;
        o.rb = K.recBruta; o.eb = K.ebitda; o.ded = K.recBruta ? K.deducoes / K.recBruta : null; o.folha = K.recBruta ? ((G.pessoal + G.prolabore) * f) / K.recBruta : null;
        o.cCalc = K.recBruta ? cl((K.cpv * .7 + (G.aluguel + .5 * (G.adm + G.vendas + G.outrasOp)) * f) / K.recBruta, .03, .92) : null; o.fonte = `balancete ${per.split("-").reverse().join("/")}`; return o; } }catch(x){}
    const ct = ehSup(e) ? e.rt?.contabil : e.contabil; if (ct && ct.recBruta > 0){ o.rb = ct.recBruta; o.eb = ct.ebitda; o.fonte = `${ct.fonte} ${String(ct.fim || "").slice(0, 4)}`.trim(); return o; } /* ECD/ECF importada no cadastro */
    const fin = ehSup(e) ? e.fin || {} : e; const rb = num(fin.receita ?? fin.rb, null), eb = num(fin.ebitda, null);
    if (rb != null){ o.rb = rb * 1e6; o.eb = eb != null ? eb * 1e6 : null; o.fonte = ehSup(e) ? `cadastro (receita ${fin.ano || ""})`.replace(" )", ")") : "informado"; }
    return o; }
  /* parâmetros: informado > balancete > médio do segmento */
  function params(e){ const P = parP(e), seg = B.SEG.find(x => x.id === P.seg) || B.segDe(e), d = seg.d, b = base(e), reg = regimeDe(e), uf = String(e.uf || e.receita?.uf || "").toUpperCase();
    const v = (k, def) => num(P[k], def);
    return {seg, reg, uf, b, trat:P.trat && B.TRAT[P.trat] ? P.trat : seg.trat, tipo:P.tipo || d.tipo,
      icms:v("icms", d.icms) / 100, iss:v("iss", d.iss) / 100, ipi:v("ipi", d.ipi) / 100, is:v("is", d.is || 0) / 100,
      c:v("c", b.cCalc != null ? Math.round(b.cCalc * 100) : d.c) / 100, cFonte:P.c != null && P.c !== "" ? "informado" : b.cCalc != null ? "balancete" : "médio do segmento",
      b2b:v("b2b", d.b2b) / 100, repB2B:v("repB2B", 90) / 100, repB2C:v("repB2C", 50) / 100, benef:v("benef", 0) / 100,
      saldoIcms:v("saldoIcms", 0) * 1e6, saldoPc:v("saldoPc", 0) * 1e6, das:v("das", 6) / 100, zfm:P.zfm ? P.zfm === "sim" : uf === "AM",
      zfmModo:zfmModo(P, uf), zfmPct:v("zfmPct", 55) / 100, zfmIpiAlto:P.zfmIpiAlto === "sim", zfmEstim:v("zfmEstim", 75) / 100, zfmShare:v("zfmShare", 100) / 100,
      rb:b.rb != null ? b.rb : v("rb", 0) * 1e6, eb:b.eb != null ? b.eb : (P.ebitda != null && P.ebitda !== "" ? +P.ebitda * 1e6 : null)}; }
  /* Zona Franca de Manaus: "nao", "total" (toda a produção na ZFM), "misto" (parte na ZFM e parte no restante do país), "alc" (Área de Livre Comércio) */
  function zfmModo(P, uf){ if (P.zfmModo) return P.zfmModo; if (P.zfm === "sim") return "total"; if (P.zfm === "nao") return "nao"; return uf === "AM" ? "total" : "nao"; }
  /* valuation: WACC, inflação e IR */
  function taxas(e){ let w = .14, inf = .045, t = .34, fonte = "padrão (WACC 14%, IPCA 4,5%)";
    try{ if (ehSup(e) && window.KT_VAL && D.temBal(e)){ const R = KT_VAL.resumo(e); if (R && R.X && !R.X.vazio){ w = R.X.W.wacc; t = R.X.W.t; inf = (R.X.Bs?.P?.infBR?.v ?? 4.5) / 100; fonte = `WACC do valuation ${pcs(w)}`; } } }catch(x){}
    return {w, inf, t, wr:(1 + w) / (1 + inf) - 1, fonte}; }

  function simularUm(e, ov){ ov = ov || {}; const p = params(e), A = aliq(), Ps = parP(e);
    if (ov.seg){ const sg = B.SEG.find(x => x.id === ov.seg); if (sg){ p.seg = sg; p.trat = sg.trat; p.tipo = sg.d.tipo; p.icms = sg.d.icms / 100; p.iss = sg.d.iss / 100; p.ipi = sg.d.ipi / 100; } }
    if (ov.icms != null && isFinite(ov.icms)) p.icms = ov.icms;
    if (ov.semSaldo){ p.saldoIcms = 0; p.saldoPc = 0; p.benef = ov.benef ?? p.benef; }
    const red = (B.TRAT[p.trat]?.red || 0) / 100, simples = p.reg === "Simples Nacional", un = ov.un || "geral";
    const fica = simples && Ps.simplesOpcao !== "regular";
    const rc = A.cbsRef / 100 * (1 - red), ri = A.ibsRef / 100 * (1 - red), r = rc + ri, vaf = 1 - p.c;
    /* com documentos fiscais importados, os componentes vêm da apuração comparada real (KT_RTF), não das médias */
    const FX = !ov.semFiscal && window.KT_RTF && KT_RTF.temDados(e) && !simples ? KT_RTF.componentes(e, Ps) : null; if (FX){ p.rb = FX.rbAno; p.b = {...p.b, fonte:FX.fonte}; p.cFonte = "documentos fiscais"; }
    if (ov.share != null) p.rb = p.rb * ov.share;
    const zf = !FX && (un === "zfm" || un === "alc");
    /* ZFM hoje: IPI isento, PIS/Cofins com alíquotas reduzidas (0,65% + 3%) e crédito estímulo de ICMS do Amazonas sobre o ICMS devido */
    const pcAt = FX ? FX.pc : simples ? 0 : un === "zfm" ? .0365 : p.reg === "Lucro presumido" ? A.pisCofinsPres / 100 : A.pisCofinsReal / 100 * (1 - .85 * p.c);
    const icms = FX ? FX.icms : p.tipo === "icms" ? p.icms * (1 - .9 * p.c) * (1 - p.benef) * (un === "zfm" ? 1 - p.zfmEstim : 1) : 0, iss = FX ? FX.iss : p.iss, ipi = FX ? FX.ipi : zf ? 0 : p.ipi * (1 - .6 * p.c);
    const atual = simples ? p.das : pcAt + icms + iss + ipi;
    let cbsP = FX ? FX.cbs : rc / (1 + r) * vaf, ibsP = FX ? FX.ibs : ri / (1 + r) * vaf; const isP = FX ? FX.is : p.is;
    /* serviços financeiros e planos de saúde: regime específico calibrado em lei para manter a carga atual (sem documentos, a referência é a carga mantida) */
    const calibrado = !FX && !simples && p.trat === "fin"; if (calibrado && cbsP + ibsP > 0){ const k = (pcAt + icms + iss + ipi) / (cbsP + ibsP); cbsP *= k; ibsP *= k; }
    /* ZFM no modelo novo (LC 214/2025): crédito presumido de IBS de 55% a 100% do saldo devedor na venda para fora da área (art. 450), crédito presumido
       de CBS de 6% (ou 2% se o IPI do produto era de 6,5% ou mais) do valor da operação (art. 450) e crédito presumido de 7,5% ou 13,5% nas compras
       nacionais (art. 447, metade das compras como referência). Área de Livre Comércio: só o crédito presumido de CBS de 6% (art. 467). */
    let zfmCred = null;
    if (zf){ const vb = 1 / (1 + r), cCbs = (un === "zfm" && p.zfmIpiAlto ? .02 : .06) * vb, c447 = un === "zfm" ? .105 * p.c * .5 * vb : 0, cIbs = un === "zfm" ? ibsP * p.zfmPct : 0;
      zfmCred = {ibs:cIbs + Math.min(c447, ibsP - cIbs), cbs:Math.min(cCbs, cbsP)}; ibsP = Math.max(0, ibsP - zfmCred.ibs); cbsP = Math.max(0, cbsP - zfmCred.cbs); }
    const nova = cbsP + ibsP + isP;
    const rep = p.b2b * p.repB2B + (1 - p.b2b) * p.repB2C;
    const anos = B.ANOS.map(y => { const T = B.TRANS[y]; let c;
      if (fica) c = atual + (y >= 2027 ? p.is : 0);
      else if (simples) c = y < 2027 ? atual : (y >= 2033 ? nova : p.das * (T.ii) * .5 + cbsP * T.cbs + ibsP * T.ibs + p.is); /* regime regular por fora: estimativa simplificada da parcela estadual ainda no DAS */
      else c = pcAt * T.pc + ipi * T.ipi + (icms + iss) * T.ii + cbsP * T.cbs + ibsP * T.ibs + (y >= 2027 ? isP : 0);
      const dc = c - atual, de = -dc * p.rb * (1 - rep); return {y, c, dc, de, T}; });
    const x = taxas(e), fim = anos[anos.length - 1];
    let vp = 0; anos.filter(a => a.y > ANO0).forEach(a => { vp += a.de * (1 - x.t) / Math.pow(1 + x.wr, a.y - ANO0); });
    const perp = x.wr > .005 ? fim.de * (1 - x.t) / x.wr / Math.pow(1 + x.wr, 2033 - ANO0) : 0, dEV = vp + perp;
    /* saldos credores: ICMS em 240 parcelas mensais a partir de 2033 (cenário conservador); PIS/Cofins usado contra a CBS em ~2 anos */
    const wm = Math.pow(1 + x.wr, 1 / 12) - 1; let fIcms = 0; for (let k = 1; k <= 240; k++) fIcms += 1 / 240 / Math.pow(1 + wm, (2033 - ANO0) * 12 + k);
    let fPc = 0; for (let k = 1; k <= 24; k++) fPc += 1 / 24 / Math.pow(1 + wm, Math.max(0, (2027 - ANO0) * 12) + k);
    const hIcms = p.saldoIcms * (1 - fIcms), hPc = p.saldoPc * (1 - fPc);
    const benefAno = p.benef > 0 && p.benef < 1 ? icms * p.benef / (1 - p.benef) * p.rb : 0;
    const ipiEf = ipi;
    return {un, zfmCred, p, A, FX, calibrado, red, rc, ri, r, atual, nova, cbsP, ibsP, isP, pcAt, icms, iss, ipi:ipiEf, rep, anos, fim, dc2033:fim.dc, de2033:fim.de, x, vp, perp, dEV, fIcms, fPc, hIcms, hPc, benefAno, simples, fica,
      tend:Math.abs(fim.dc) < .005 ? "neutro" : fim.dc > 0 ? "aumento" : "reducao", ebMg:p.eb && p.rb ? fim.de / p.eb : null}; }

  /* empresa com unidades: ZFM (toda ou parte da produção) ou ALC; a parte fora da ZFM segue as regras do restante do país */
  /* soma das unidades (matriz e filiais) ponderada pela receita; sem receita informada, pela participação de cada unidade
     (antes, sem receita, todos os pesos davam zero e a carga aparecia 0,0%) */
  function juntar(U){ const rb = U.reduce((a, u) => a + (u.p.rb || 0), 0), sh = U.reduce((a, u) => a + (u.shareUn ?? 1 / U.length), 0) || 1,
      w = u => rb > 0 ? (u.p.rb || 0) / rb : (u.shareUn ?? 1 / U.length) / sh, R = {...U[0]};
    ["atual", "nova", "cbsP", "ibsP", "isP", "pcAt", "icms", "iss", "ipi", "rep", "r"].forEach(k => R[k] = U.reduce((a, u) => a + (u[k] || 0) * w(u), 0));
    R.anos = U[0].anos.map((a, i) => { const c = U.reduce((s, u) => s + u.anos[i].c * w(u), 0); return {y:a.y, c, dc:c - R.atual, de:U.reduce((s, u) => s + u.anos[i].de, 0), T:a.T}; });
    R.fim = R.anos[R.anos.length - 1]; R.dc2033 = R.fim.dc; R.de2033 = R.fim.de; ["vp", "perp", "dEV", "hIcms", "hPc", "benefAno"].forEach(k => R[k] = U.reduce((a, u) => a + (u[k] || 0), 0));
    R.p = {...U[0].p, rb:U.reduce((a, u) => a + u.p.rb, 0)}; R.unidades = U; R.tend = Math.abs(R.fim.dc) < .005 ? "neutro" : R.fim.dc > 0 ? "aumento" : "reducao"; R.ebMg = R.p.eb ? R.fim.de / R.p.eb : null; return R; }
  function simular(e){ const P = parP(e), p0 = params(e), m = p0.zfmModo;
    /* matriz e filiais: cada filial com o seu estado, produto, ICMS e benefício; estudo consolidado da empresa contratante */
    const FIL = window.KT_RTFIL ? KT_RTFIL.lista(e) : [];
    if (FIL.length){ const shF = Math.min(.95, FIL.reduce((a, f) => a + (+f.share || 0), 0) / 100), shM = Math.max(.05, 1 - shF), U = [];
      const M = simularUm(e, {un:m === "total" ? "zfm" : m === "alc" ? "alc" : "geral", share:shM}); M.nomeUn = `Matriz · ${(window.KT_RTFIL?.cidade ? KT_RTFIL.cidade(e) : String(e.municipio || "").trim()) || "sede"} (${String(e.uf || "").toUpperCase()})`; M.shareUn = shM; M.filId = "matriz"; U.push(M);
      FIL.forEach(f => { const u = simularUm(e, {un:String(f.uf).toUpperCase() === "AM" && f.zfm !== "nao" ? "zfm" : "geral", share:(+f.share || 0) / 100, semFiscal:true, semSaldo:true, seg:f.seg || undefined, icms:f.icms !== "" && f.icms != null ? +f.icms / 100 : undefined, benef:f.benef !== "" && f.benef != null ? +f.benef / 100 : 0});
        u.nomeUn = `Filial · ${f.nome} (${String(f.uf).toUpperCase()})`; u.shareUn = (+f.share || 0) / 100; u.filId = f.id; U.push(u); });
      const R = juntar(U); R.filiais = true; return R; }
    if (m === "misto"){ const sh = Math.min(.99, Math.max(.01, p0.zfmShare)), A = simularUm(e, {un:"zfm", share:sh, semFiscal:true}), Bf = simularUm(e, {un:"geral", share:1 - sh, semFiscal:true, semSaldo:true, seg:P.segFora || undefined});
      A.nomeUn = "Unidade na Zona Franca de Manaus"; Bf.nomeUn = "Unidade no restante do país"; A.shareUn = sh; Bf.shareUn = 1 - sh; return juntar([A, Bf]); }
    const R = simularUm(e, {un:m === "total" ? "zfm" : m === "alc" ? "alc" : "geral"}); return R; }

  /* ---------- questionário de preparação (dossiê e prospecção) ---------- */
  const Q = [
    ["erp", "Os sistemas (ERP, NF-e, NFS-e) já destacam CBS e IBS, com CST e cClassTrib, e estão prontos para o split payment?", "nao", "Sistemas", "alto"],
    ["simul", "A empresa já simulou a nova carga e o preço para 2027 e para cada ano até 2033?", "nao", "Custo e preço", "medio"],
    ["contrCli", "Os contratos de longo prazo com clientes têm cláusula de revisão por mudança tributária?", "nao", "Contratos", "medio"],
    ["contrForn", "Os contratos com fornecedores definem preço sem tributos ou preveem renegociação?", "nao", "Contratos", "medio"],
    ["benef", "A empresa usa benefício fiscal ou regime especial de ICMS (crédito presumido, redução de base, diferimento)?", "sim", "Benefícios", "alto"],
    ["saldo", "Há saldo credor acumulado de ICMS, PIS ou Cofins sem perspectiva de uso?", "sim", "Saldos credores", "medio"],
    ["simplesForn", "Fornecedores relevantes são optantes do Simples (crédito limitado ao adquirente)?", "sim", "Crédito", "medio"],
    ["regForn", "Existe monitoramento da regularidade fiscal dos fornecedores (crédito condicionado ao pagamento)?", "nao", "Crédito", "medio"],
    ["grupo", "O grupo tem empresas ou centros de distribuição montados por razão fiscal (incentivo estadual)?", "sim", "Estrutura societária", "alto"],
    ["seletivo", "Algum produto ou serviço está sujeito ao Imposto Seletivo?", "sim", "Custo e preço", "alto"],
    ["judicial", "Há discussões judiciais de PIS, Cofins ou ICMS com créditos a habilitar antes de 2027?", "sim", "Saldos credores", "medio"],
    ["dono", "Há um responsável pela reforma na diretoria, com cronograma até 2033?", "nao", "Governança", "medio"]];
  function preparo(e){ const A = (ehSup(e) ? e.rt?.q : e.q) || {}; let ok = 0, n = 0; const lac = [];
    Q.forEach(([id, txt, risco, area, lvl]) => { const v = (typeof A[id] === "string" ? A[id] : A[id]?.v); if (!v || v === "na") return; n++; if (v === risco) lac.push({id, txt, area, lvl}); else if (v !== "parcial") ok++; else ok += .5; });
    return {nota:n ? Math.round(ok / n * 100) : null, n, total:Q.length, lac}; }

  /* ---------- red flags e recomendações ---------- */
  function bandeiras(e, R){ R = R || simular(e); const p = R.p, F = [], add = (lvl, t, rec) => F.push({lvl, t, rec});
    if (R.dc2033 > .02 && !R.fica) add(R.dc2033 > .04 ? "alto" : "medio", `Carga sobre consumo sobe ${pp(R.dc2033)} da receita no sistema pleno (${pcs(R.atual)} → ${pcs(R.fim.c)})`, "Ajuste de preço ou mecanismo de earn-out; cláusula de reequilíbrio tributário nos contratos com clientes; plano de repasse por canal");
    if (R.dc2033 < -.02) add("info", `Carga sobre consumo cai ${pp(-R.dc2033).replace("+", "")} da receita no sistema pleno: oportunidade, desde que o preço não repasse o ganho sem necessidade`, "Política de preço que preserve parte do ganho; recalcular custo por produto antes de 2027");
    if (p.benef > 0 || /sim/.test(parP(e).benef || "") || ((ehSup(e) ? e.rt?.q : e.q) || {}).benef?.v === "sim") add("alto", `Benefício de ICMS extinto de forma escalonada entre 2029 e 2032${R.benefAno ? ` (cerca de ${miU(R.benefAno)} por ano)` : ""}`, "Não precificar o benefício além de 2032; avaliar o mecanismo de compensação de benefícios onerosos; declaração e garantia sobre a regularidade do benefício");
    if (R.hIcms > 0) add(R.hIcms > (p.rb || 1) * .01 ? "alto" : "medio", `Saldo credor de ICMS de ${miU(p.saldoIcms)} vale cerca de ${miU(p.saldoIcms - R.hIcms)} a valor presente (deságio ${miU(R.hIcms)})`, "Tratar o saldo pelo valor presente no preço; inventário, homologação e plano de ressarcimento antes de 2033");
    if (R.hPc > 0) add("medio", `Saldo de PIS/Cofins de ${miU(p.saldoPc)}: aproveitamento contra a CBS a partir de 2027 (deságio estimado ${miU(R.hPc)})`, "Inventariar por origem e habilitar antes da extinção de PIS e Cofins");
    if (R.simples && p.b2b > .4) add("medio", `Optante do Simples com ${pcs(p.b2b, 0)} de clientes do regime regular: crédito limitado pode tirar a empresa da cadeia desses clientes`, "Comparar Simples e regime regular com números (Apuração Assistida) antes de decidir; não recomendar a troca sem análise");
    if (p.is > 0 || ["alim", "ener"].includes(p.seg.id) && /bebida|fumo|minera|extra/.test(nrm(e.cnae || e.receita?.cnae || ""))) add("alto", "Produto ou atividade sujeita ao Imposto Seletivo (alíquotas por lei ordinária ainda a publicar)", "Cenário de preço com o Seletivo; cláusula de ajuste se a alíquota for fixada antes do fechamento");
    const m = p.zfmModo; if (m && m !== "nao"){ const cn = String(e.cnae || e.receita?.cnae || e.rf?.cnae || "").replace(/\D/g, ""), c2 = cn.slice(0, 2), c4 = cn.slice(0, 4);
      if (m === "alc") add("medio", "Área de Livre Comércio: na venda para o restante do país só há crédito presumido de CBS de 6%, sem o crédito presumido de IBS da ZFM (art. 467)", "Não aplicar as regras da ZFM à ALC; medir o efeito do IBS cheio na venda para fora");
      else {
        add("alto", "Zona Franca de Manaus: o benefício depende de habilitação na Suframa e de projeto técnico-econômico aprovado; produto fora do projeto não tem benefício (art. 442)", "Confirmar habilitação, projeto e PPB de cada produto antes de contar com o crédito presumido");
        if (["11", "12"].includes(c2) || c4 === "2550" || c4 === "2063" || c2 === "29") add("alto", `Produto possivelmente excluído do regime da ZFM (art. 441: armas, fumo, bebidas alcoólicas, automóveis de passageiros, perfumaria e cosméticos) · CNAE ${cn}`, "Conferir a exclusão produto a produto: o produto excluído segue a regra geral, sem crédito presumido");
        add("medio", `Crédito presumido de IBS de ${fmt(p.zfmPct * 100, 2)}% do saldo devedor na venda para fora (art. 450): o percentual depende da natureza do bem (consumo final, intermediário, capital, informática)`, "Classificar cada produto pela natureza do bem; classificação errada reduz o crédito sem necessidade");
        add("medio", `${p.zfmIpiAlto ? "IPI do produto de 6,5% ou mais na Tipi de 31/12/2023: o IPI é mantido e o crédito presumido de CBS cai para 2%" : "Crédito presumido de CBS de 6% do valor da operação (produto com IPI abaixo de 6,5% na Tipi de 31/12/2023)"} (arts. 450 e 454)`, "Conferir a alíquota de IPI de cada produto na Tipi de 31/12/2023");
        add("medio", "O crédito presumido só compensa o próprio IBS e a própria CBS, em até 5 anos, sem ressarcimento em dinheiro (art. 452); parte dos percentuais cai entre 2029 e 2032 (art. 474)", "Projetar o uso do crédito presumido ano a ano e não contar com devolução em dinheiro");
        add("alto", "Internamento não comprovado ou desvio de finalidade leva a estorno do crédito com acréscimos; perda da habilitação pode obrigar a devolver o benefício já usado", "Controle de internamento, desembaraço e notas com campo Suframa, CST e cClassTrib próprios");
        if (m === "misto") add("alto", "Operação mista: parte da produção na ZFM e parte no restante do país, com regras e benefícios diferentes", "Segregar por estabelecimento e por produto (apuração, custos, preços e contratos) para não estender o benefício da ZFM ao que é produzido fora"); } }
    if (p.b.folha != null && p.b.folha > .35 && R.dc2033 > 0) add("medio", `Folha representa ${pcs(p.b.folha, 0)} da receita e não gera crédito no novo modelo`, "Rever forma de contratação e estrutura antes de 2027");
    preparo(e).lac.forEach(l => add(l.lvl, `${l.area}: ${l.txt.replace(/\?$/, "")} — resposta indica risco`, ({Sistemas:"Plano de adequação do ERP testado em 2026", Contratos:"Inserir cláusula de reequilíbrio tributário", Benefícios:"Mapa de benefícios com prazo e valor", "Saldos credores":"Inventário e habilitação dos créditos", Crédito:"Monitorar regularidade e regime dos fornecedores", "Estrutura societária":"Revisão da estrutura do grupo no novo modelo", "Custo e preço":"Recalcular custo e preço para 2027–2033", Governança:"Nomear responsável na diretoria e cronograma"})[l.area] || "Tratar no diagnóstico"));
    return F; }
  /* produto Kinsey indicado */
  function produto(e, R){ R = R || simular(e); const s = R.p.seg; if (R.simples) return "simples"; if (R.hIcms > 0 || R.hPc > 0) return "diag_cred"; return s.produto || "diag"; }

  /* ---------- HTML ---------- */
  const COR = {alto:"var(--bad)", medio:"var(--warn)", info:"var(--glow)"};
  const tendTxt = t => ({aumento:"tende a aumento de carga", reducao:"tende a redução de carga", misto:"efeito misto: depende do mix", neutro:"efeito neutro"})[t] || t;
  const tendCor = t => t === "aumento" ? "var(--bad)" : t === "reducao" ? "var(--ok)" : "var(--warn)";
  function grafico(R){ const L = R.anos, mx = Math.max(R.atual, ...L.map(a => a.c), .01) * 1.25, W = 560, H = 170, bw = W / L.length, y = v => H - 18 - v / mx * (H - 40);
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Carga sobre consumo por ano, 2026 a 2033" style="width:100%;max-width:640px;height:auto">
      <line x1="0" x2="${W}" y1="${y(R.atual)}" y2="${y(R.atual)}" stroke="var(--muted)" stroke-dasharray="4 4"/><text x="${W - 4}" y="${y(R.atual) - 4}" font-size="10" text-anchor="end" fill="var(--muted)">carga atual ${pcs(R.atual)}</text>
      ${L.map((a, i) => `<rect x="${i * bw + 10}" y="${y(a.c)}" width="${bw - 20}" height="${H - 18 - y(a.c)}" rx="3" fill="${a.dc > .002 ? "var(--bad)" : a.dc < -.002 ? "var(--ok)" : "var(--glow)"}" opacity=".85"/>
        <text x="${i * bw + bw / 2}" y="${y(a.c) - 4}" font-size="10" text-anchor="middle" fill="var(--fog)">${fmt(a.c * 100, 1)}</text><text x="${i * bw + bw / 2}" y="${H - 4}" font-size="10" text-anchor="middle" fill="var(--muted)">${a.y}</text>`).join("")}</svg>`; }
  function tabelaAnos(R){ return `<div class="tbl"><table><thead><tr><th>Ano</th><th class="dd-num">PIS/Cofins</th><th class="dd-num">ICMS/ISS</th><th class="dd-num">CBS/IBS</th><th class="dd-num">Carga</th><th class="dd-num">Variação</th><th class="dd-num">Efeito no EBITDA</th></tr></thead><tbody>${R.anos.map(a => `<tr><td>${a.y}</td><td class="dd-num">${a.T.pc ? "100%" : "extinto"}</td><td class="dd-num">${fmt(a.T.ii * 100, 0)}%</td><td class="dd-num">${a.y === 2026 ? "teste" : fmt(a.T.ibs * 100, 0) + "% IBS"}</td><td class="dd-num"><b>${pcs(a.c)}</b></td><td class="dd-num" style="color:${a.dc > .002 ? "var(--bad)" : a.dc < -.002 ? "var(--ok)" : "inherit"}">${pp(a.dc)}</td><td class="dd-num">${miU(a.de)}</td></tr>`).join("")}</tbody></table></div>`; }
  const kpi = (l, v, sm, c) => `<div class="dd-k"><span>${l}</span><b${c ? ` style="color:${c}"` : ""}>${v}</b>${sm ? `<small>${sm}</small>` : ""}</div>`;
  function kpis(R){ return `<div class="dd-kpis">${kpi("Carga atual sobre consumo", pcs(R.atual), R.simples ? "dentro do DAS (estimada)" : `PIS/Cofins ${pcs(R.pcAt)} + ICMS ${pcs(R.icms)} + ISS ${pcs(R.iss)} + IPI ${pcs(R.ipi)}`)}${kpi("Carga no sistema pleno (2033)", pcs(R.fim.c), R.FX ? `apurada nos ${R.FX.fonte}` : `alíquota ${pcs(R.r)}${R.red ? ` com redução de ${fmt(R.red * 100, 0)}%` : ""} sobre o valor adicionado`)}
    ${kpi("Variação da carga", pp(R.dc2033), tendTxt(R.tend), tendCor(R.tend))}${kpi("Efeito no EBITDA em 2033", miU(R.de2033), `repasse ao preço de ${pcs(R.rep, 0)}${R.ebMg != null ? ` · ${pcs(R.ebMg)} do EBITDA` : ""}`, R.de2033 < 0 ? "var(--bad)" : "var(--ok)")}
    ${kpi("Efeito no enterprise value", miU(R.dEV), R.x.fonte)}${R.hIcms + R.hPc > 0 ? kpi("Deságio dos saldos credores", miU(-(R.hIcms + R.hPc)), "a valor presente") : ""}</div>`; }
  const campo = (k, l, v, ph, ed, tipo = "number") => `<label style="display:flex;flex-direction:column;gap:3px;font-size:12px;min-width:0"><span class="sub" style="margin:0">${l}</span><input type="${tipo}" step="any" data-rtp="${k}" value="${v ?? ""}" placeholder="${ph ?? ""}" ${ed}></label>`;
  const escolha = (k, l, v, ops, ed) => `<label style="display:flex;flex-direction:column;gap:3px;font-size:12px;min-width:0"><span class="sub" style="margin:0">${l}</span><select data-rtp="${k}" ${ed}>${ops.map(([a, b]) => `<option value="${a}" ${String(v) === String(a) ? "selected" : ""}>${esc(b)}</option>`).join("")}</select></label>`;
  function formParams(e, ed){ const P = parP(e), R = simular(e), p = R.p, sug = (k, x) => P[k] == null || P[k] === "" ? `sugerido ${x}` : "";
    return `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px">
      ${escolha("seg", "Segmento", p.seg.id, B.SEG.map(s => [s.id, s.n]), ed)}${escolha("regime", "Regime", p.reg, [["Lucro real", "Lucro real"], ["Lucro presumido", "Lucro presumido"], ["Simples Nacional", "Simples Nacional"]], ed)}
      ${escolha("trat", "Tratamento no novo modelo", p.trat, Object.entries(B.TRAT).map(([k, t]) => [k, t.n]), ed)}${escolha("tipo", "Operação principal", p.tipo, [["icms", "Bens (ICMS)"], ["iss", "Serviços (ISS)"]], ed)}
      ${campo("icms", "Alíquota média de ICMS nas vendas (%)", P.icms, sug("icms", fmt(p.seg.d.icms, 1)), ed)}${campo("iss", "ISS (% da receita)", P.iss, sug("iss", fmt(p.seg.d.iss, 1)), ed)}${campo("ipi", "Alíquota média de IPI (%)", P.ipi, sug("ipi", fmt(p.seg.d.ipi, 1)), ed)}
      ${campo("c", "Insumos creditáveis (% receita)", P.c, `${R.p.cFonte} ${fmt(p.c * 100, 0)}`, ed)}${campo("b2b", "Clientes do regime regular (%)", P.b2b, sug("b2b", p.seg.d.b2b), ed)}
      ${campo("repB2B", "Repasse ao preço · B2B (%)", P.repB2B, "90", ed)}${campo("repB2C", "Repasse · consumidor (%)", P.repB2C, "50", ed)}${campo("is", "Imposto Seletivo (% receita)", P.is, "0", ed)}
      ${campo("benef", "Benefício de ICMS (% da carga de ICMS)", P.benef, "0", ed)}${campo("saldoIcms", "Saldo credor de ICMS (R$ mi)", P.saldoIcms, "0", ed)}${campo("saldoPc", "Saldo de PIS/Cofins (R$ mi)", P.saldoPc, "0", ed)}
      ${p.reg === "Simples Nacional" ? campo("das", "Parcela do DAS sobre consumo (%)", P.das, "6", ed) + escolha("simplesOpcao", "Cenário do Simples", P.simplesOpcao || "fica", [["fica", "Permanecer no Simples"], ["regular", "IBS/CBS no regime regular"]], ed) : ""}
      ${p.b.rb == null ? campo("rb", "Receita bruta (R$ mi)", P.rb, "", ed) + campo("ebitda", "EBITDA (R$ mi)", P.ebitda, "", ed) : ""}
      ${escolha("zfm", "Zona Franca de Manaus", P.zfm || (p.zfm ? "sim" : "nao"), [["nao", "Não"], ["sim", "Sim"]], ed)}</div>
      <p class="sub" style="margin:0;font-size:11.5px">Receita e EBITDA: ${esc(p.b.fonte || "informe acima")}${p.b.ded != null ? ` · deduções no balancete: ${pcs(p.b.ded)} da receita bruta (carga bruta, antes dos créditos)` : ""}. Campos vazios usam o valor sugerido.</p>`; }
  function questionario(e, ed){ const A = (ehSup(e) ? e.rt?.q : e.q) || {}, pr = preparo(e);
    return `<details ${S.rtQ ? "open" : ""} data-rtq-box><summary style="cursor:pointer;font-weight:700;font-size:13px">Preparação para a reforma · ${pr.nota ?? "—"}/100 (${pr.n}/${pr.total} respostas)</summary>
      <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">${Q.map(([id, txt, , area]) => `<div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;font-size:12.5px;border-top:1px solid var(--line);padding-top:6px"><span>${esc(txt)} <span class="sub" style="font-size:11px">· ${area}</span></span>
        <select data-rtq="${id}" aria-label="${esc(txt)}" ${ed}><option value="">—</option>${[["sim", "Sim"], ["parcial", "Parcial"], ["nao", "Não"], ["na", "Não se aplica"]].map(([k, l]) => `<option value="${k}" ${((typeof A[id] === "string" ? A[id] : A[id]?.v)) === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>`).join("")}</div></details>`; }
  function flagsHTML(F){ return F.length ? `<div class="tbl"><table><thead><tr><th>Nível</th><th>Ponto</th><th>Recomendação</th></tr></thead><tbody>${F.map(f => `<tr><td style="color:${COR[f.lvl]};font-weight:700;font-size:12px">${f.lvl === "alto" ? "alto" : f.lvl === "medio" ? "médio" : "oportunidade"}</td><td style="font-size:12.5px;min-width:200px">${esc(f.t)}</td><td style="font-size:12px;min-width:200px">${esc(f.rec)}</td></tr>`).join("")}</tbody></table></div>` : `<p class="sub" style="margin:0">Nenhum ponto de atenção com os dados atuais.</p>`; }
  /* cartão completo (dossiê do target e simulador da aba) */
  function cartao(e, o = {}){ const ed = D.ed() ? "" : "disabled", R = simular(e), F = bandeiras(e, R), pd = B.PRODUTOS[produto(e, R)];
    return `<div class="card" id="${o.id || "rt-alvo"}" data-sem-termos style="display:flex;flex-direction:column;gap:12px">
      <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:flex-start"><div style="min-width:0"><div class="eyebrow">Reforma tributária · EC 132/2023 e LC 214/2025</div>
        <h3 style="margin:2px 0 0">${esc(o.titulo || "Impacto da reforma no target")} <span style="color:${tendCor(R.tend)}">${pp(R.dc2033)}</span></h3>
        <p class="sub" style="margin:2px 0 0;font-size:12px">${esc(parP(e).segNome ? `${parP(e).segNome} (${R.p.seg.n})` : R.p.seg.n)} · ${esc(R.p.reg)} · ${esc(B.TRAT[R.p.trat].n)}${R.p.zfm ? " · Zona Franca de Manaus" : ""}</p></div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${o.semPdf ? "" : `${ehSup(e) && window.KT_RTC ? `<button type="button" class="btn sm primary" data-rt-full="${e.id}">Diagnóstico completo (dados fiscais, créditos, contratos)</button>` : ""}<button type="button" class="btn sm" data-rt-pdf="${e.id}">Diagnóstico preliminar (PDF)</button>`}</div></div>
      ${kpis(R)}${window.KT_RTALQ ? KT_RTALQ.html(R) : ""}${R.unidades ? `<div class="tbl"><table><thead><tr><th>Estudo segregado</th><th class="dd-num">Receita</th><th class="dd-num">Hoje</th><th class="dd-num">2033</th><th class="dd-num">Variação</th><th class="dd-num">EBITDA 2033</th></tr></thead><tbody>${R.unidades.map(u => `<tr><td>${esc(u.nomeUn)}</td><td class="dd-num">${miU(u.p.rb)}</td><td class="dd-num">${pcs(u.atual)}</td><td class="dd-num">${pcs(u.fim.c)}</td><td class="dd-num" style="color:${tendCor(u.tend)}">${pp(u.dc2033)}</td><td class="dd-num">${miU(u.de2033)}</td></tr>`).join("")}</tbody></table></div>` : ""}${grafico(R)}
      <details><summary style="cursor:pointer;font-weight:700;font-size:13px">Curva da transição ano a ano</summary><div style="margin-top:8px">${tabelaAnos(R)}</div></details>
      <details ${S.rtP ? "open" : ""} data-rtp-box><summary style="cursor:pointer;font-weight:700;font-size:13px">Premissas da simulação</summary><div style="display:flex;flex-direction:column;gap:8px;margin-top:8px">${formParams(e, ed)}</div></details>
      ${questionario(e, ed)}
      <div><b style="font-size:13px">Pontos de atenção e recomendações${ehSup(e) && e.nivel === "N3" ? " para o contrato" : ""}</b><div style="margin-top:6px">${flagsHTML(F)}</div></div>
      <p class="sub" style="margin:0;font-size:12px"><b>Produto Kinsey indicado:</b> ${esc(pd.n)}. ${esc(pd.txt)}</p>
      <p class="sub" style="margin:0;font-size:11.5px">Pré-modelagem com alíquotas de referência projetadas (CBS ${fmt(R.A.cbsRef, 1)}% + IBS ${fmt(R.A.ibsRef, 1)}%) até a resolução do Senado. Não é estimativa do caso concreto: o número definitivo sai do diagnóstico por produto, operação e período, com memória de cálculo.</p></div>`; }
  function bind(host, e, salvar){ const sv = salvar || ((patch) => D.up(e, {rt:patch}));
    $$("[data-rtp]", host).forEach(x => x.onchange = () => { S.rtP = true; sv({p:{[x.dataset.rtp]:x.value}}); });
    $$("[data-rtq]", host).forEach(x => x.onchange = () => { S.rtQ = true; sv({q:{[x.dataset.rtq]:{v:x.value, em:nowISO(), por:Store.me?.email || ""}}}); });
    const pb = $("[data-rtp-box]", host); if (pb) pb.ontoggle = () => { S.rtP = pb.open; };
    const qb = $("[data-rtq-box]", host); if (qb) qb.ontoggle = () => { S.rtQ = qb.open; };
    $$("[data-rt-full]", host).forEach(b => b.onclick = () => { S.rtFT = "fiscal"; KT_RTC.abrir(b.dataset.rtFull); });
    $$("[data-rt-pdf]", host).forEach(b => b.onclick = () => pdf(e).catch(x => { console.error(x); toast("Não foi possível gerar o relatório"); })); }

  /* ---------- PDF ---------- */
  const RR = () => window.KT_REL;
  function secoes(P, e, h1, h2){ const R = simular(e), F = bandeiras(e, R), rr = RR(), p = R.p; P.semTermos = true; h2 = h2 || (t => P.h2(t));
    h1("Impacto da reforma tributária (pré-modelagem)");
    rr.kpisPdf(P, [["Carga atual", pcs(R.atual), R.simples ? "Simples (estimada)" : "PIS/Cofins, ICMS, ISS, IPI"], ["Carga 2033", pcs(R.fim.c), `alíquota ${pcs(R.r)}`], ["Variação", ppP(R.dc2033), tendTxt(R.tend)], ["EBITDA 2033", miP(R.de2033), `repasse ${pcs(R.rep, 0)}`]]);
    if (window.KT_RTALQ) KT_RTALQ.pdf(P, R);
    P.para(`Segmento: ${p.seg.n} · regime: ${p.reg} · tratamento: ${B.TRAT[p.trat].n}${p.zfm ? " · Zona Franca de Manaus" : ""}. Receita bruta de referência ${miP(p.rb)} (${p.b.fonte || "informada"}); insumos creditáveis ${pcs(p.c, 0)} da receita (${p.cFonte}).`, {size:9});
    rr.barrasPdf(P, "Carga sobre consumo por ano (% da receita bruta)", R.anos.map(a => String(a.y)), [{n:"Carga", v:R.anos.map(a => a.c * 100), c:[4,115,195]}], v => fmt(v, 1) + "%", 120);
    rr.tab(P, ["Ano", "PIS/Cofins", "ICMS/ISS", "CBS/IBS", "Carga", "Variação", "EBITDA"], R.anos.map(a => [String(a.y), a.T.pc ? "100%" : "extinto", fmt(a.T.ii * 100, 0) + "%", a.y === 2026 ? "teste" : fmt(a.T.ibs * 100, 0) + "% IBS", pcs(a.c), ppP(a.dc), miP(a.de)]), [.1, .13, .13, .15, .13, .16, .2]);
    if (window.KT_RTEST) KT_RTEST.secaoPdf(P, {id:e.id, R}, h2);
    h2("Efeito no valor");
    P.para(`Valor presente do efeito no EBITDA após IR até 2033: ${miP(R.vp)}; perpetuidade a partir de 2033: ${miP(R.perp)}; total no enterprise value: ${miP(R.dEV)} (${R.x.fonte}, em moeda constante).${R.hIcms + R.hPc > 0 ? ` Deságio dos saldos credores a valor presente: ${miP(R.hIcms + R.hPc)} (ICMS em 240 parcelas a partir de 2033; PIS/Cofins contra a CBS).` : ""}`, {size:9});
    if (window.KT_RTPB){ const rz = KT_RTPB.resumo(e, R); h2(`Nível de impacto: ${rz.rot}`); P.para(rz.txt, {size:9.5}); }
    h2("Pontos de atenção e recomendações");
    F.length ? rr.tab(P, ["Nível", "Ponto", "Recomendação"], F.map(f => [f.lvl === "alto" ? "alto" : f.lvl === "medio" ? "médio" : "oportunidade", f.t.replace(/→/g, "->"), f.rec]), [.1, .48, .42]) : P.para("Nenhum ponto de atenção com os dados atuais.", {size:9});
    if (window.KT_RTPB) KT_RTPB.secaoPdf(P, e, R, h2);
    const pr = preparo(e); if (pr.n){ h2(`Preparação para a reforma · ${pr.nota}/100`); const A = (ehSup(e) ? e.rt?.q : e.q) || {}, rot = {sim:"Sim", parcial:"Parcial", nao:"Não", na:"Não se aplica"};
      rr.tab(P, ["Área", "Pergunta", "Resposta"], Q.map(([id, txt, , area]) => [area, txt, (rot[(typeof A[id] === "string" ? A[id] : A[id]?.v)] || "não respondida") + (A[id]?.n ? ` · ${A[id].n}` : "") + (A[id]?.doc ? ` · doc.: ${A[id].doc}` : "")]), [.16, .66, .18]); }
    h2("Segmento: impactos de redução e de aumento");
    p.seg.reduz.forEach(t => P.para("+ " + t, {size:8.5})); p.seg.aumenta.forEach(t => P.para("- " + t, {size:8.5}));
    h2("Controles que a empresa precisa ter"); [...p.seg.controles, ...B.CONTROLES.map(c => `${c[0]}: ${c[1]}`)].forEach(t => P.para("• " + t, {size:8.5}));
    P.para(`Alíquotas de referência projetadas (CBS ${fmt(R.A.cbsRef, 1)}% + IBS ${fmt(R.A.ibsRef, 1)}%) até a resolução do Senado; regulamentos em revisão. Pré-modelagem: não é estimativa do caso concreto; o número definitivo sai do diagnóstico individualizado, com memória de cálculo.`, {size:8});
    P.semTermos = false; return R; }
  async function pdf(e){ if (!e) return; const rr = RR(), P = KTPdf(), nome = e.mandato?.codinome || e.nome, R = simular(e);
    rr.capa(P, "Reforma tributária · diagnóstico preliminar", nome, [["Segmento", R.p.seg.n], ["Regime", R.p.reg], ["Variação da carga em 2033", ppP(R.dc2033)], ["Emitido em", new Date().toLocaleDateString("pt-BR")]]);
    let n = 0; secoes(P, e, t => rr.sec(P, ++n, t));
    await rptSave(P.out(`Reforma tributária · ${nome}`, `Kinsey BR · Reforma tributária · ${nome} · confidencial`), rr.arq(ehSup(e) ? e : {nome}, "reforma_tributaria", "pdf"), "application/pdf"); }
  function ddSecao(P, s, o){ try{ o.sec("Reforma tributária (EC 132/2023 e LC 214/2025)"); secoes(P, s, t => P.h2(t)); }catch(x){ console.warn("reforma na DD", x); } P.semTermos = false; }
  function ddResumo(P, s){ try{ const R = simular(s), F = bandeiras(s, R); P.h2("Reforma tributária"); P.para(`Carga sobre consumo de ${pcs(R.atual)} para ${pcs(R.fim.c)} da receita em 2033 (${ppP(R.dc2033)}); efeito no EBITDA de ${miP(R.de2033)} e no enterprise value de ${miP(R.dEV)}. ${F.filter(f => f.lvl === "alto").length} ponto(s) de atenção alto(s).`, {size:9}); }catch(x){} }

  /* ---------- telas ---------- */
  /* dossiê do target (aba Risco): cartão da reforma depois do ESG */
  const _rsb = renderSupBody;
  renderSupBody = function(){ const r = _rsb.apply(this, arguments); try{ if (S.supTab !== "risco") return r; const s = supById(S.openSup), b = $("#sup-body"); if (!s || !b || s.nivel !== "N3" || $("#rt-alvo", b)) return r;
    const w = document.createElement("div"); w.innerHTML = cartao(s); b.appendChild(w.firstElementChild); bind(b, s); }catch(x){ console.warn("reforma tributária", x); } return r; };
  /* valuation (síntese): efeito da reforma no enterprise value, sem alterar o FCD */
  if (EXT_VIEWS.valuation){ const _v = EXT_VIEWS.valuation; EXT_VIEWS.valuation = function(){ const r = _v.apply(this, arguments); try{ const host = $("#valuation"), s = D.alvoSel(); if (!host || !s || S.valTab !== "sintese" || $("#rt-val", host)) return r;
      const R = simular(s), w = document.createElement("div"); w.className = "card"; w.id = "rt-val"; w.setAttribute("data-sem-termos", ""); w.style.cssText = "display:flex;flex-direction:column;gap:8px;margin-top:14px";
      w.innerHTML = `<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><h3 style="margin:0">Reforma tributária no valor</h3><button type="button" class="btn sm" id="rt-val-dos">Premissas no dossiê</button></div>
        <div class="dd-kpis">${kpi("Variação da carga (2033)", pp(R.dc2033), tendTxt(R.tend), tendCor(R.tend))}${kpi("Efeito no EBITDA (2033)", miU(R.de2033), `repasse ${pcs(R.rep, 0)}`)}${kpi("Efeito no enterprise value", miU(R.dEV), R.x.fonte)}${R.hIcms + R.hPc > 0 ? kpi("Deságio dos saldos credores", miU(-(R.hIcms + R.hPc)), "a valor presente") : ""}</div>
        <p class="sub" style="margin:0;font-size:12px">Não está incluído no FCD nem nos múltiplos acima: use como cenário ou como ajuste de preço na negociação (SPA). Pré-modelagem com alíquotas de referência projetadas.</p>`;
      host.appendChild(w); $("#rt-val-dos", w).onclick = () => openSupplier(s.id, "risco"); }catch(x){ console.warn("reforma no valuation", x); } return r; }; }

  /* sai e entra, tributo a tributo: quanto sai de PIS/Cofins, ICMS, ISS e IPI e quanto entra de CBS, IBS e Imposto Seletivo (receita de hoje) */
  function dePara(e, R){ R = R || simular(e); const rb = R.p.rb || 0, AN = [2026, 2027, 2029, 2031, 2033], T = y => (R.anos.find(a => a.y === y) || {}).T || {};
    const L = [["PIS e Cofins", "sai", y => (R.pcAt || 0) * (T(y).pc ?? 0)], ["IPI", "sai", y => (R.ipi || 0) * (T(y).ipi ?? 0)], ["ICMS", "sai", y => (R.icms || 0) * (T(y).ii ?? 0)], ["ISS", "sai", y => (R.iss || 0) * (T(y).ii ?? 0)],
      ["CBS (federal)", "entra", y => (R.cbsP || 0) * (T(y).cbs ?? 0)], ["IBS (estados e municípios)", "entra", y => (R.ibsP || 0) * (T(y).ibs ?? 0)], ["Imposto Seletivo", "entra", y => (R.isP || 0) * (T(y).cbs ?? 0)]]
      .map(([n, t, f]) => ({n, t, pct:AN.map(f), v:AN.map(y => f(y) * rb)})).filter(r => r.pct.some(x => Math.abs(x) > 1e-6));
    const tot = AN.map((y, i) => L.reduce((a, r) => a + r.v[i], 0)); let G = null, V = null; try{ G = window.KT_RTGIRO ? KT_RTGIRO.fluxoDe(e, R) : null; }catch(er){} try{ V = window.KT_RTVAL ? KT_RTVAL.calcular(e, R) : null; }catch(er){}
    return {AN, L, tot, rb, de2033:R.de2033, rep:R.rep, giro33:G?.a33?.giro ?? null, custo33:G?.a33?.custo ?? null, impEV:V?.imp?.ev ?? R.dEV, impPct:V?.imp?.pct ?? null}; }
  /* selo do percentual: vermelho quando a carga ou o custo sobe, verde quando cai */
  const pctVar = (a, b) => Math.abs(a) < 1 ? (Math.abs(b) < 1 ? 0 : null) : (b - a) / Math.abs(a);
  const selo = (v, bom, txt) => { if (v == null) return `<span class="rt-chip" style="color:var(--warn);font-weight:800">${txt || "novo"}</span>`; const c = Math.abs(v) < .0005 ? "var(--muted,#9fb3d1)" : (bom ? v > 0 : v < 0) ? "var(--ok,#2fbf71)" : "var(--bad)";
    return `<span style="display:inline-block;font-weight:800;font-size:13px;padding:2px 9px;border-radius:99px;color:#fff;background:${c}">${v > 0 ? "▲ +" : v < 0 ? "▼ " : ""}${pcs(v, 1)}</span>`; };
  function deParaHtml(e, R){ const Z = dePara(e, R), cor = v => v > 0 ? "var(--bad)" : "var(--ok,#2fbf71)", n = Z.AN.length - 1, d = Z.tot[n] - Z.tot[0], pv = pctVar(Z.tot[0], Z.tot[n]), ppC = Z.rb ? (Z.tot[n] - Z.tot[0]) / Z.rb : 0;
    const eb0 = R.p.eb || (R.p.rb || 0) * .12, pEb = eb0 ? Z.de2033 / eb0 : null, pGiro = Z.rb && Z.giro33 != null ? Z.giro33 / Z.rb : null;
    return `<div class="card" style="padding:12px;display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center"><b style="font-size:14px">Sai e entra: o impacto tributo a tributo (${unTxt()} por ano, receita de hoje)</b>
        <span style="font-size:13px">Carga sobre consumo até 2033: ${selo(pv, false)} <span class="sub" style="font-size:12px">(${ppP(ppC)} da receita)</span></span></div>
      <div class="tbl" data-modo="tabela"><table><thead><tr><th>Tributo</th>${Z.AN.map(y => `<th class="dd-num">${y}</th>`).join("")}<th class="dd-num">Variação até 2033</th></tr></thead><tbody>${Z.L.map(r => { const dv = r.v[n] - r.v[0], pr = pctVar(r.v[0], r.v[n]);
          return `<tr><td><span class="rt-chip" style="color:${r.t === "sai" ? "var(--ok,#2fbf71)" : "var(--warn)"}">${r.t}</span> ${r.n}</td>${r.v.map((v, i) => Math.abs(v) < 1 ? `<td class="dd-num sub">—</td>` : `<td class="dd-num">${miP(v)}<div class="sub" style="margin:0;font-size:10.5px">${pcs(r.pct[i], 1)}</div></td>`).join("")}<td class="dd-num" style="color:${cor(dv)}"><b>${miP(dv)}</b><div style="margin-top:3px">${pr == null ? selo(null, false, "entra") : selo(pr, false)}</div></td></tr>`; }).join("")}
        <tr style="background:rgba(56,182,255,.08)"><td><b>Total sobre consumo</b></td>${Z.tot.map(v => `<td class="dd-num"><b>${miP(v)}</b><div class="sub" style="margin:0;font-size:10.5px">${pcs(Z.rb ? v / Z.rb : 0, 1)}</div></td>`).join("")}<td class="dd-num" style="color:${cor(d)}"><b>${miP(d)}</b><div style="margin-top:3px">${selo(pv, false)}</div></td></tr></tbody></table></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;font-size:12.5px">
        <div><span class="sub" style="margin:0">Efeito econômico (EBITDA de 2033)</span><div><b style="color:${cor(-Z.de2033)}">${miP(Z.de2033)} por ano</b> ${pEb != null ? selo(pEb, true) : ""}</div><span class="sub" style="font-size:11px">repasse de ${pcs(Z.rep, 0)} ao preço</span></div>
        <div><span class="sub" style="margin:0">Efeito financeiro (capital de giro do split, 2033)</span><div><b style="color:${cor(Z.giro33 || 0)}">${Z.giro33 == null ? "—" : miP(Z.giro33)}</b> ${pGiro != null ? selo(pGiro, false) : ""}</div><span class="sub" style="font-size:11px">${pGiro != null ? "da receita · " : ""}${Z.custo33 ? "custo " + miP(Z.custo33) + "/ano" : (Z.giro33 || 0) < 0 ? "libera caixa" : ""}</span></div>
        <div><span class="sub" style="margin:0">Efeito no valor da empresa</span><div><b style="color:${cor(-(Z.impEV || 0))}">${miP(Z.impEV)}</b> ${Z.impPct != null ? selo(Z.impPct, true) : ""}</div><span class="sub" style="font-size:11px">valuation</span></div></div></div>`; }
  function deParaPdf(P, e, R, h2, tab, par){ const Z = dePara(e, R); h2(`Sai e entra: o impacto tributo a tributo (${unTxt()} por ano)`);
    const n = Z.AN.length - 1, vp = (a, b) => { const v = pctVar(a, b); return v == null ? {t:"entra", c:[196,120,0], b:true} : {t:`${v > 0 ? "+" : ""}${pcs(v, 1)}`, c:Math.abs(v) < .0005 ? [90,101,120] : v > 0 ? [196,40,46] : [20,140,80], b:true}; };
    tab(P, ["Tributo", ...Z.AN.map(String), "Variação", "%"], [...Z.L.map(r => [`${r.t === "sai" ? "(sai) " : "(entra) "}${r.n}`, ...r.v.map(v => Math.abs(v) < 1 ? "-" : miP(v)), miP(r.v[n] - r.v[0]), vp(r.v[0], r.v[n])]), [{t:"Total sobre consumo", b:true}, ...Z.tot.map(v => ({t:miP(v), b:true})), {t:miP(Z.tot[n] - Z.tot[0]), b:true}, vp(Z.tot[0], Z.tot[n])]], [.22, ...Z.AN.map(() => .11), .13, .1]);
    par(`Efeito econômico: ${miP(Z.de2033)} por ano no EBITDA de 2033 (repasse de ${pcs(Z.rep, 0)} ao preço). Efeito financeiro: ${Z.giro33 == null ? "—" : miP(Z.giro33)} de capital de giro pelo split payment em 2033${Z.custo33 ? `, com custo de ${miP(Z.custo33)} por ano` : ""}. Efeito no valor da empresa: ${miP(Z.impEV)}${Z.impPct != null ? ` (${pcs(Z.impPct, 1)})` : ""}.`, {size:9}); }
  window.KT_RT = {dePara, deParaHtml, deParaPdf, unTxt, simular, params, bandeiras, preparo, produto, cartao, bind, pdf, secoes, ddSecao, ddResumo, grafico, tabelaAnos, kpis, Q, aliq, cfg, regimeDe, pcs, pp, miP, ppP, tendTxt, tendCor, COR, flagsHTML};
})();
