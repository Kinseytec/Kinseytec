/* Relatório geral da empresa: consolida, num só PDF ou PowerPoint, todos os relatórios e análises do target
   (apresentação e mercado, pré-diligência, análises financeiras, due diligence, jurídico, valuation, SPA e PPA,
   ativos, impairment e ESG), com capa, índice paginado, resumo geral e um capítulo de mercado e custo de capital. */
(() => { "use strict";
  const D = window.KT_DD; if (!D || typeof KTPdf !== "function") return;
  const G = {ativo:false, P:null, slides:null};
  /* durante a consolidação, todo relatório escreve no mesmo documento e nada é baixado em separado */
  { const _K = KTPdf; KTPdf = function(){ return G.ativo && G.P ? G.P : _K.apply(this, arguments); }; }
  if (typeof rptSave === "function"){ const _S = rptSave; rptSave = async function(){ if (G.ativo) return; return _S.apply(this, arguments); }; }
  if (typeof ktPptx === "function"){ const _P = ktPptx; ktPptx = function(slides){ if (G.ativo){ if (G.slides) G.slides.push(...(slides || [])); return new Uint8Array(0); } return _P.apply(this, arguments); }; }

  const NAVY = [1, 31, 75], ACC = [4, 115, 195], MUT = [90, 101, 120];
  const mi = v => v == null || !isFinite(v) ? "—" : D.mi(v), pc = (v, d = 1) => v == null || !isFinite(v) ? "—" : `${fmt(v * 100, d)}%`, x2 = v => v == null || !isFinite(v) ? "—" : `${fmt(v, 1)}×`;
  const tenta = f => { try{ return f(); }catch(e){ return null; } };
  const BRp = p => String(p || "").split("-").reverse().join("/");
  const limite = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("demorou demais")), ms))]);

  /* ---------------- o que entra ---------------- */
  function capitulos(s){
    const R = window.KT_REL, per = D.perUltimo(s) || (D.periodos(s) || [])[0] || "", bal = !!per, atv = tenta(() => KT_ATV.bens(s).length) || 0;
    return [
      {k:"emp", t:"Apresentação da empresa e do mercado", ok:!!R?.teaser, pdf:() => R.teaser(s, "pos", "pdf", "completo"), ppt:() => R.teaser(s, "pos", "pptx")},
      {k:"pre", t:"Pré-diligência", ok:!!window.KT_PREDD && bal, falta:"importe os balancetes", pdf:() => KT_PREDD.prePdf(s), ppt:() => KT_PREDD.ppt(s)},
      {k:"fin", t:"Análises financeiras", ok:!!R?.analises && bal, falta:"importe os balancetes", pdf:() => R.analises(s, "completo")},
      {k:"dd", t:"Due diligence financeira", ok:!!R?.ddPdf && bal, falta:"importe os balancetes", pdf:() => R.ddPdf(s, per)},
      {k:"jur", t:"Diligência jurídica", ok:!!window.KT_JDD?.relatorio, pdf:() => KT_JDD.relatorio(s, "completo")},
      {k:"val", t:"Valuation", ok:!!R?.valuation && bal, falta:"importe os balancetes", pdf:() => R.valuation(s, "pdf"), ppt:() => R.valuation(s, "pptx")},
      {k:"ppa", t:"SPA, PPA e mais-valias", ok:!!window.KT_POS?.ppaPdf && bal, falta:"importe os balancetes", pdf:() => KT_POS.ppaPdf(s)},
      {k:"atv", t:"Avaliação de ativos", ok:!!window.KT_ATV?.confPdf && atv > 0, falta:"importe o controle individual de bens", pdf:() => KT_ATV.confPdf(s)},
      {k:"imp", t:"Impairment", ok:!!window.KT_IMP?.pdf && bal, falta:"importe os balancetes", pdf:() => KT_IMP.pdf(s), ppt:() => KT_IMP.ppt(s)},
      {k:"esg", t:"ESG e materialidade", ok:!!window.KT_ESGP?.pdfTarget, pdf:() => KT_ESGP.pdfTarget(s)}];
  }
  /* números do resumo geral */
  function numeros(s){
    const F0 = tenta(() => typeof finAuto === "function" ? finAuto(s) : null), F = F0 ? {...F0.v, divida:F0.v.divLiq, anual:F0.anual} : {}, Vr = tenta(() => KT_VAL.resumo(s)), Z = tenta(() => KT_POS.ppa(s)), W = tenta(() => Vr?.X?.W) || tenta(() => KT_VAL.wacc(s, KT_VAL.base(), s.dd?.vl || {}));
    const C = tenta(() => KT_VAL.refC(KT_VAL.comparaveis(s))), T = tenta(() => KT_VAL.transacoes(s)), cg = tenta(() => KT_JDD.contingencias(s)), I = tenta(() => KT_IMP.calc(s)), E = tenta(() => KT_ESGM.analise(s)), r = tenta(() => riskOf(s));
    return {F, Vr, Z, W, C, T, cg, I, E, r, per:D.perUltimo(s) || ""};
  }
  function linhasResumo(s, N){
    const L = [], a = (k, v, o) => { if (v != null && v !== "—" && v !== "") L.push([k, v, o || ""]); }, F = N.F, M = v => v == null || !isFinite(v) ? null : `R$ ${fmt(v, 1)} mi`;
    a("Data-base dos números", N.per ? BRp(N.per) : null, "último balancete em condição de análise");
    a("Receita", M(F.receita), F.anual ? "acumulado do ano até a data-base" : F.ano ? `exercício ${F.ano}` : ""); a("EBITDA", M(F.ebitda), F.receita > 0 && F.ebitda != null ? `margem ${fmt(F.ebitda / F.receita * 100, 1)}%` : ""); a("Dívida líquida", M(F.divida), F.ebitda > 0 && F.divida != null ? `${fmt(F.divida / F.ebitda, 1)}× o EBITDA` : "");
    if (N.Vr?.rec) a("Valor da empresa (EV) · faixa moderada", `${mi(N.Vr.rec[0])} a ${mi(N.Vr.rec[1])}`, N.Vr.X ? `valor do capital ${mi(N.Vr.rec[0] - N.Vr.X.dl)} a ${mi(N.Vr.rec[1] - N.Vr.X.dl)}` : "");
    if (N.W) a("WACC", pc(N.W.wacc, 2), `Ke ${pc(N.W.ke, 2)} · Kd líquido ${pc(N.W.kdLiq, 2)} · beta ${fmt(N.W.bu ?? 0, 2)}`);
    if (N.C?.eb) a("EV/EBITDA do setor", `${x2(N.C.eb.p25)} a ${x2(N.C.eb.p75)}`, N.C.ref ? "referência Kinsey do setor" : `${N.C.eb.n} companhias abertas`);
    if (N.Z){ a("Valor total da operação", mi(N.Z.preco), N.Z.fonte); a("Ativos líquidos a valor justo", mi(N.Z.liqVJ), `intangíveis identificados ${mi(N.Z.intang)}`); a(N.Z.goodwill < 0 ? "Ganho por compra vantajosa" : "Ágio (goodwill)", mi(N.Z.goodwill), N.Z.rGw != null ? `retorno implícito ${pc(N.Z.rGw)}` : ""); }
    if (N.cg && (N.cg.provavel || N.cg.possivel)) a("Contingências jurídicas", `${mi(N.cg.provavel || 0)} prováveis`, `${mi(N.cg.possivel || 0)} possíveis · ${N.cg.n} processo(s)`);
    if (N.I && N.I.U) N.I.perda = (N.I.U || []).reduce((t, u) => t + (u.perda || 0), 0);
    if (N.I && N.I.perda != null) a("Impairment", N.I.perda > 0 ? `perda de ${mi(N.I.perda)}` : "sem perda", "teste de redução ao valor recuperável (CPC 01)");
    if (N.E && N.E.idx != null) a("Risco ESG", `${fmt(N.E.idx, 0)} de 100`, "matriz de materialidade");
    if (N.r?.level) a("Risco geral do dossiê", ({alto:"Alto", medio:"Médio", baixo:"Baixo", pend:"Em avaliação"})[N.r.level] || N.r.level, (N.r.reasons || []).slice(0, 2).map(q => q.crit).join("; "));
    return L;
  }
  /* mercado, setor e custo de capital: comparáveis, transações, WACC, WARA e encargos dos ativos contributivos (CAC) */
  function mercadoPdf(P, Rl, s, N){
    const seg = s.perfil?.segmento || s.segmento || "setor";
    Rl.par(P, `Segmento: ${seg}${s.receita?.cnaeDesc ? ` · ${s.receita.cnaeDesc}` : ""}.`, {bold:true});
    const I = tenta(() => KT_MERC.indicadores()) || [], Mk = {...(typeof VAL_BASE !== "undefined" ? VAL_BASE.mercado : {}), ...(S.mercado?.atual || {})};
    const eco = [["Selic", Mk.selic != null ? `${fmt(Mk.selic, 2)}%` : null, "Banco Central"], ["IPCA 12 meses", Mk.ipca12 != null ? `${fmt(Mk.ipca12, 2)}%` : null, "IBGE"], ["Dólar (PTAX)", Mk.ptax != null ? `R$ ${fmt(Mk.ptax, 2)}` : null, "Banco Central"], ...I.filter(q => !/^(selic|ipca|d[oó]lar)/i.test(q.rot || "")).map(q => [q.rot, q.txt, q.fonte || ""])].filter(q => q[1]);
    if (eco.length){ P.h2("Indicadores econômicos"); Rl.tab(P, ["Indicador", "Valor", "Fonte"], eco, [.44, .28, .28]); }
    if (N.C?.eb){ P.h2("Múltiplos do setor"); Rl.tab(P, ["Múltiplo", "p25", "Mediana", "p75", "Base"], [["EV/EBITDA", x2(N.C.eb.p25), x2(N.C.eb.med), x2(N.C.eb.p75), N.C.ref ? "referência Kinsey" : `${N.C.eb.n} companhias abertas`], ...(N.C.rec ? [["EV/Receita", x2(N.C.rec.p25), x2(N.C.rec.med), x2(N.C.rec.p75), ""]] : []), ...(N.C.mg?.med ? [["Margem EBITDA do setor", "", pc(N.C.mg.med), "", ""]] : []), ...(N.T?.eb ? [["Transações · EV/EBITDA", x2(N.T.eb.p25), x2(N.T.eb.med), x2(N.T.eb.p75), `${N.T.eb.n} aquisições`]] : [])], [.3, .13, .15, .13, .29]);
      const ok = (N.C.ok || []).slice(0, 12); if (ok.length) Rl.tab(P, ["Companhia comparável", "EV/EBITDA", "EV/Receita", "Margem EBITDA"], ok.map(c => [c.nome || c.ticker || "", x2(c.evEb), x2(c.evRec), pc(c.mg)]), [.46, .18, .18, .18]); }
    const W = N.W; if (W){ P.h2("Custo de capital (WACC)"); Rl.tab(P, ["Componente", "Valor"], [["Custo do capital próprio (Ke)", pc(W.ke, 2)], ["Custo da dívida (Kd)", pc(W.kd, 2)], ["Custo da dívida líquido de impostos", pc(W.kdLiq, 2)], ["Beta desalavancado do setor", fmt(W.bu ?? 0, 2)], ...(W.bl != null ? [["Beta realavancado", fmt(W.bl, 2)]] : []), ...(W.we != null ? [["Peso do capital próprio", pc(W.we, 1)], ["Peso da dívida", pc(W.wd ?? 1 - W.we, 1)]] : []), ["WACC", pc(W.wacc, 2)]].filter(q => q[1] !== "—"), [.66, .34]); }
    const Z = N.Z; if (Z && Z.wara?.length){ P.h2("Retorno médio ponderado dos ativos (WARA)"); Rl.tab(P, ["Ativo", "Valor justo", "Retorno exigido"], [...Z.wara.map(([n, v, r]) => [n, mi(v), pc(r)]), ...(Z.gwResto > 0 ? [["Ágio (resíduo)", mi(Z.gwResto), Z.rGw != null ? pc(Z.rGw) : "—"]] : []), ["Valor da empresa (100%)", mi(Z.bev), `WACC ${pc(Z.wacc)}`]], [.5, .25, .25]);
      const a1 = (Z.anosC || [])[0]; if (a1){ P.h2("Encargos dos ativos contributivos (CAC) · ano 1 da carteira de clientes"); Rl.tab(P, ["Ativo contributivo", "Encargo", "% da receita"], [["Capital de giro", a1.cNcg], ["Imobilizado", a1.cImob], ["Força de trabalho", a1.cWf], ["Marca", a1.cM], ["Tecnologia", a1.cT], ["Não concorrência", a1.cNc]].filter(q => q[1] > 0).map(([n, v]) => [n, mi(v), pc(v / a1.r, 2)]).concat([["Lucro excedente atribuído à carteira", mi(a1.exc), pc(a1.exc / a1.r, 2)]]), [.5, .25, .25]); } }
  }

  /* ---------------- PDF ---------------- */
  async function montarPdf(s, P, Rl, C, N, pag){
    let n = 0, pg = 0; const _page = P.page; P.page = function(){ pg++; return _page.apply(this, arguments); };
    const ini = {}, falhas = {}, nome = s.nome;
    try{
      Rl.capa(P, "Relatório geral da empresa", nome, [["Conteúdo", "Consolidação de todas as análises e relatórios da empresa"], ["Data-base dos números", N.per ? BRp(N.per) : "sem balancete"], ["Segmento", s.perfil?.segmento || s.segmento || "—"], ["Emitido em", new Date().toLocaleDateString("pt-BR")]]);
      /* índice */
      P.page(); P.h1("•", "Índice"); const itens = [["Resumo geral", "res"], ["Mercado, setor e custo de capital", "mer"], ...C.map(c => [c.t, c.k])];
      Rl.tab(P, ["Capítulo", "Situação", "Página"], itens.map(([t, k], i) => { const c = C.find(q => q.k === k), f = pag?.falhas?.[k]; return [`${i + 1}. ${t}`, !c ? "incluído" : !c.ok ? `não incluído: ${c.falta || "sem dados"}` : f ? `não incluído: ${f}` : "incluído", pag?.ini?.[k] ? String(pag.ini[k]) : "—"]; }), [.5, .36, .14]);
      Rl.par(P, "Cada capítulo reproduz o relatório da área correspondente, com a numeração própria das seções. Os números vêm da mesma base usada nas telas do sistema, na data-base indicada.", {size:8.5, color:MUT});
      /* capítulos próprios */
      const divisor = (t, linhas, num) => { n = num || n + 1; P.page(); P.rect(0, 0, P.W, 150, NAVY); P.rect(0, 150, P.W, 4, ACC); P.text(P.M, 62, `CAPÍTULO ${n}`, 11, true, [127, 184, 230]); P.wrap(t, 24, true, P.CW).forEach((l, i) => P.text(P.M, 100 + i * 29, l, 24, true, [255, 255, 255])); P.y = 186;
        (linhas || []).slice(0, 6).forEach(([k, v]) => { P.text(P.M, P.y, String(k).toUpperCase(), 8, true, MUT); P.text(P.M, P.y + 14, String(v ?? "—").slice(0, 96), 11.5, true, NAVY); P.y += 34; }); P.y += 6; };
      divisor("Resumo geral", [["Empresa", nome]]); ini.res = pg;
      const LR = linhasResumo(s, N); if (LR.length) Rl.tab(P, ["Indicador", "Valor", "Observação"], LR, [.36, .26, .38]); else Rl.par(P, "Sem números para o resumo: importe os balancetes na Base inicial.");
      divisor("Mercado, setor e custo de capital", [["Segmento", s.perfil?.segmento || s.segmento || "—"]]); ini.mer = pg; try{ mercadoPdf(P, Rl, s, N); }catch(e){ console.warn("relatório geral · mercado", e); }
      /* capítulos das áreas: a capa de cada relatório vira a folha de abertura do capítulo */
      for (const c of C){ if (!c.ok) continue; const y0 = pg, num = 3 + C.indexOf(c);
        P._cap = (eyebrow, titulo, linhas) => { divisor(c.t, [["Relatório", eyebrow], ...(linhas || [])], num); ini[c.k] = pg; };
        try{ await limite(Promise.resolve(c.pdf()), 90000); if (!ini[c.k]) ini[c.k] = y0 + 1; }
        catch(e){ console.warn("relatório geral ·", c.k, e); falhas[c.k] = String(e?.message || e).slice(0, 80); if (pg === y0){ divisor(c.t, [], num); ini[c.k] = pg; } Rl.par(P, `Este capítulo não pôde ser gerado por completo: ${falhas[c.k]}. O relatório da área pode ser emitido em separado.`, {color:[198, 40, 40]}); }
      }
    } finally { P._cap = null; P.page = _page; }
    return {ini, falhas, pg};
  }
  async function pdf(s){
    s = supById(s.id) || s; const Rl = window.KT_REL, C = capitulos(s), N = numeros(s), _t = toast; let P = null, r = null;
    G.ativo = true; toast = () => {};
    try{ /* duas passadas: a primeira descobre as páginas de cada capítulo, a segunda escreve o índice paginado */
      let pag = null;
      for (let i = 0; i < 2; i++){ G.P = null; P = KTPdf(); const _out = P.out; P.out = () => new Uint8Array(0); G.P = P; r = await montarPdf(s, P, Rl, C, N, pag); P.out = _out; pag = r; }
    } finally { G.ativo = false; G.P = null; toast = _t; }
    const bytes = P.out(`Relatório geral · ${s.nome}`, `Kinsey BR · Relatório geral da empresa · ${s.mandato?.codinome || s.nome} · Confidencial`, true);
    await rptSave(bytes, Rl.arq(s, "relatorio_geral", "pdf"), "application/pdf");
    const nf = Object.keys(r.falhas).length; toast(`Relatório geral gerado: ${r.pg} páginas${nf ? ` · ${nf} capítulo(s) incompleto(s), ver o índice` : ""}`);
    return r;
  }

  /* ---------------- PowerPoint ---------------- */
  async function ppt(s){
    s = supById(s.id) || s; const Rl = window.KT_REL, C = capitulos(s), N = numeros(s), _t = toast, nome = s.nome, falhas = {};
    const SL = [], rod = () => ({x:.6, y:7.0, w:11, h:.35, p:[{t:`Kinsey Capital · Relatório geral da empresa · ${s.mandato?.codinome || nome} · Confidencial`, s:9, c:"5A6578"}]});
    const titulo = (t, sub) => [{x:0, y:0, w:13.333, h:.12, f:"0473C3"}, {x:.6, y:.35, w:12, h:.7, p:[{t, s:26, b:true, c:"011F4B"}]}, ...(sub ? [{x:.6, y:1.0, w:12, h:.45, p:[{t:sub, s:13, c:"5A6578"}]}] : []), rod()];
    const tabela = (sh, rows, ws, y = 1.6) => { const tot = ws.reduce((a, b) => a + b, 0); rows.slice(0, 14).forEach((r, i) => { let x = .6; r.forEach((c, j) => { const w = 12.1 * ws[j] / tot; sh.push({x, y:y + i * .37, w, h:.35, f:i === 0 ? "011F4B" : i % 2 ? "EEF5FC" : null, v:"ctr", p:[{t:String(c ?? ""), s:i === 0 ? 10.5 : 11, b:i === 0, c:i === 0 ? "FFFFFF" : "1B2433"}]}); x += w; }); }); };
    const divisor = t => SL.push({bg:"011F4B", sh:[{x:.8, y:2.6, w:11.5, h:.5, p:[{t:"RELATÓRIO GERAL DA EMPRESA", s:14, b:true, c:"7FB8E6"}]}, {x:.8, y:3.2, w:11.5, h:1.4, p:[{t, s:36, b:true, c:"FFFFFF"}]}]});
    SL.push({bg:"011F4B", sh:[{x:.8, y:1.2, w:11, h:.5, p:[{t:"KINSEY CAPITAL", s:18, b:true, c:"7FB8E6"}]}, {x:.8, y:1.9, w:11.5, h:1.6, p:[{t:"Relatório geral da empresa", s:40, b:true, c:"FFFFFF"}]}, {x:.8, y:3.5, w:11.5, h:.6, p:[{t:nome, s:22, c:"FFFFFF"}]}, {x:.8, y:4.4, w:11.5, h:.5, p:[{t:`Data-base ${N.per ? BRp(N.per) : "sem balancete"} · emitido em ${new Date().toLocaleDateString("pt-BR")} · Confidencial`, s:13, c:"C9D6EA"}]}]});
    const LR = linhasResumo(s, N); for (let i = 0; i < LR.length; i += 13){ const sh = titulo("Resumo geral", i ? "continuação" : "Principais números de todas as análises"); tabela(sh, [["Indicador", "Valor", "Observação"], ...LR.slice(i, i + 13)], [.34, .24, .42]); SL.push({sh}); }
    if (N.C?.eb || N.W){ const sh = titulo("Mercado, setor e custo de capital", s.perfil?.segmento || s.segmento || ""), W = N.W;
      tabela(sh, [["Item", "Valor", "Base"], ...(N.C?.eb ? [["EV/EBITDA do setor", `${x2(N.C.eb.p25)} a ${x2(N.C.eb.p75)} · mediana ${x2(N.C.eb.med)}`, N.C.ref ? "referência Kinsey" : `${N.C.eb.n} companhias abertas`]] : []), ...(N.C?.mg?.med ? [["Margem EBITDA do setor", pc(N.C.mg.med), ""]] : []), ...(N.T?.eb ? [["Transações · EV/EBITDA", x2(N.T.eb.med), `${N.T.eb.n} aquisições`]] : []), ...(W ? [["WACC", pc(W.wacc, 2), `Ke ${pc(W.ke, 2)} · Kd líquido ${pc(W.kdLiq, 2)}`], ["Beta do setor", fmt(W.bu ?? 0, 2), ""]] : [])], [.34, .36, .3]); SL.push({sh}); }
    G.ativo = true; toast = () => {};
    try{ for (const c of C){ if (!c.ok) continue; divisor(c.t);
        if (c.ppt){ G.slides = []; try{ await limite(Promise.resolve(c.ppt()), 90000); SL.push(...G.slides.filter(q => !(q.bg && /011F4B/i.test(q.bg)))); }catch(e){ falhas[c.k] = String(e?.message || e).slice(0, 80); } G.slides = null; }
        const X = resumoArea(s, c.k, N); if (X && X.length){ for (let i = 0; i < X.length; i += 13){ const sh = titulo(c.t, i ? "continuação" : "Principais pontos"); tabela(sh, [["Item", "Valor ou conclusão"], ...X.slice(i, i + 13)], [.46, .54]); SL.push({sh}); } }
      } } finally { G.ativo = false; G.slides = null; toast = _t; }
    await rptSave(ktPptx(SL, `Relatório geral · ${nome}`), Rl.arq(s, "relatorio_geral", "pptx"), "application/vnd.openxmlformats-officedocument.presentationml.presentation");
    toast(`Relatório geral gerado: ${SL.length} slides`); return {slides:SL.length, falhas};
  }
  /* pontos de cada área para os slides (as áreas sem apresentação própria ganham um quadro com os números) */
  function resumoArea(s, k, N){
    const L = [], a = (t, v) => { if (v != null && v !== "" && v !== "—") L.push([String(t).slice(0, 70), String(v).slice(0, 90)]); }, Z = N.Z;
    try{
      if (k === "fin" || k === "dd"){ const per = N.per, b = s.dd?.bal?.[per]; if (!b) return L; const K = D.calc(b), AJ = tenta(() => D.ajustes(s, per)) || [], I = D.indic(K, D.soma(AJ.filter(D.okFin)));
        if (k === "fin"){ a("Receita líquida", mi(K.recLiq)); a("EBITDA ajustado", mi(I.ebitda)); a("Margem EBITDA", pc(I.mEbitda)); a("Lucro líquido", mi(I.ll)); a("Dívida líquida", mi(I.dl)); a("Dívida líquida / EBITDA", x2(I.dlEbitda)); a("Capital de giro", mi(I.ncg)); a("Patrimônio líquido", mi(K.PL)); }
        else { a("Ajustes de due diligence identificados", `${AJ.length}`); a("EBITDA informado", mi(K.ebitda)); a("EBITDA ajustado", mi(I.ebitda)); AJ.slice(0, 9).forEach(j => a(j.t || j.desc || j.nome || "Ajuste", mi(j.ebitda ?? j.v ?? j.valor))); } }
      if (k === "jur"){ const cg = N.cg; if (cg){ a("Processos", `${cg.n}`); a("Contingências prováveis", mi(cg.provavel)); a("Contingências possíveis", mi(cg.possivel)); a("Provisionado", mi(cg.provisao)); } (tenta(() => KT_JDD.recomendacoes(s)) || []).slice(0, 8).forEach((r, i) => a(`Recomendação ${i + 1}`, r)); }
      if (k === "ppa" && Z){ tenta(() => KT_SPA.dados(s)); a("Valor total da operação", mi(Z.preco)); a("À vista", mi(Z.avista)); a("A prazo, a valor presente", mi(Z.vpDif)); a("Escrow", mi(Z.escrow)); a("Earn-out a valor justo", mi(Z.vpEo)); a(`Patrimônio líquido${Z.plPer ? ` · ${BRp(Z.plPer)}` : ""}`, mi(Z.plContabil)); a("Mais-valias tangíveis", mi((Z.imob || 0) + (Z.imovMV || 0) + (Z.est || 0))); a("Carteira de clientes", mi(Z.vC)); a("Marca", mi(Z.vM)); a("Tecnologia", mi(Z.vT)); a("Não concorrência", mi(Z.vNc)); a("Ativos líquidos a valor justo", mi(Z.liqVJ)); a(Z.goodwill < 0 ? "Ganho por compra vantajosa" : "Ágio (goodwill)", mi(Z.goodwill)); }
      if (k === "atv"){ const R = tenta(() => KT_ATV.resumo(s)); const B = tenta(() => KT_ATV.bens(s)) || []; a("Bens no controle individual", `${B.length}`); if (R){ a("Valor original", mi(R.orig ?? R.original)); a("Valor contábil", mi(R.liq ?? R.contabil)); a("Valor justo", mi(R.vj ?? R.justo)); a("Mais ou menos-valia", mi(R.mv ?? R.maisValia)); } }
      if (k === "esg" && N.E){ a("Risco ESG", `${fmt(N.E.idx, 0)} de 100`); (N.E.temas || N.E.L || []).slice(0, 10).forEach(t => a(t.nome || t.t || t.tema || "Tema", t.nivel || t.txt || (t.nota != null ? fmt(t.nota, 1) : ""))); }
    }catch(e){ console.warn("relatório geral · resumo da área", k, e); }
    return L;
  }

  /* ---------------- onde aparece ---------------- */
  function cartao(s){ const C = capitulos(s), dentro = C.filter(c => c.ok), fora = C.filter(c => !c.ok);
    return `<div class="card" id="rg-card" style="display:flex;flex-direction:column;gap:8px;border-color:#E8B923"><div><div class="eyebrow">Consolidação de tudo</div><h3 style="margin:0">Relatório geral da empresa</h3><p class="sub" style="margin:2px 0 0;font-size:12.5px">Um só documento com todas as análises de ${esc(s.mandato?.codinome || s.nome)}: resumo geral, mercado e custo de capital (comparáveis, WACC, WARA, CAC) e ${dentro.length} capítulo(s): ${esc(dentro.map(c => c.t).join(", "))}.${fora.length ? ` Ficam de fora por falta de dados: ${esc(fora.map(c => `${c.t} (${c.falta || "sem dados"})`).join("; "))}.` : ""}</p></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm primary" data-rg="pdf">Relatório geral (PDF)</button><button type="button" class="btn sm" data-rg="ppt">Relatório geral (PowerPoint)</button></div></div>`; }
  function ligar(host, s){ host.querySelectorAll("[data-rg]").forEach(b => { if (b.dataset.on) return; b.dataset.on = "1"; b.onclick = async () => { const t0 = b.textContent; b.disabled = true; b.textContent = "Gerando… (pode levar um minuto)"; try{ await (b.dataset.rg === "ppt" ? ppt(s) : pdf(s)); }catch(e){ console.error(e); toast("Não foi possível gerar o relatório geral: " + (e.message || "erro")); } b.disabled = false; b.textContent = t0; }; }); }
  /* no dossiê da empresa */
  if (typeof renderSupBody === "function"){ const _rb = renderSupBody; renderSupBody = function(){ const r = _rb.apply(this, arguments); try{ const s = supById(S.openSup), ref = $("#dv-inv"); if (s && s.nivel === "N3" && ref && !document.querySelector("#rg-dos")){ ref.insertAdjacentHTML("afterend", `<div id="rg-dos">${cartao(s)}</div>`); ligar($("#rg-dos"), s); } }catch(e){} return r; }; }
  window.KT_GERAL = {pdf, ppt, capitulos, numeros, cartao, ligar};
})();
