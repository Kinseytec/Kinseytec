/* ================= FINANCEIRO E VALUATION NO ESG =================
   Usa os núcleos reaproveitados do KinseyTec M&A (fin_nucleo.js = KT_FIN, valuation_nucleo.js = KT_VALN, sped.js =
   KT_SPED, bev.js = KT_BEV), sem bibliotecas externas:
   1. Importação: balancete (CSV, TXT, Excel, ODS, PDF com tabela), planilhas completas com várias abas (balanço, DRE e
      balancetes; razão), ECD e ECF do SPED. Base única por data-base, com origem; duas versões da mesma data-base com
      números diferentes não se sobrepõem: a nova fica guardada e o usuário escolhe.
   2. Conferências: balancete fecha, ativo = passivo + PL, meses do período (anualização avisada).
   3. Números obrigatórios do relatório (mesma entidade e período das demonstrações, IFRS S1), valor econômico gerado e
      distribuído (GRI 201-1, estimativa) e intensidades (tCO2e, água e resíduos por R$ mi de receita).
   4. Valuation: WACC/CAPM com parâmetros de mercado SEMPRE com valor, fonte e data (o núcleo recusa sem fonte), FCD de
      5 anos + perpetuidade com faixa de ±1 p.p., múltiplos de comparáveis (com fonte), ponte EV → equity.
   5. Efeito financeiro estimado de riscos e oportunidades climáticos (IFRS S1/S2): preço de carbono sobre os escopos 1
      e 2 e variação de margem por risco, em EBITDA e EV, sempre como estimativa com premissas e faixa.
   6. Gastos não usuais do razão ou da ECD (multas, indenizações, doações, sinistros) com o tema ESG sugerido.
   Valores guardados em R$; telas e relatórios em R$ mi. Documento de configuração: esg_fin. */
const ESGC_FIN = (() => {
  if (!ESGC || typeof KT_FIN === "undefined" || typeof KT_VALN === "undefined") return null;
  if (!KT_FIN.mi) KT_FIN.mi = v => "R$ " + fmt(v / 1e6, 2) + " mi";
  /* número digitado: "4,5" ou "4.5" (um só ponto, sem vírgula = decimal); "1.234,5" = milhar brasileiro */
  const num = v => { const t = String(v ?? "").trim().replace(/\s|%/g, ""); if (/^-?\d+\.\d+$/.test(t)) return parseFloat(t); const n = parseFloat(t.replace(/\./g, "").replace(",", ".")); return isFinite(n) ? n : null; };
  const nrm = t => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const d = () => ESGC.doc("esg_fin"), mi = v => v == null || !isFinite(v) ? "—" : fmt(v / 1e6, 2), pc = v => v == null || !isFinite(v) ? "—" : fmt(v * 100, 1) + "%";
  const PAR = [["rf", "Taxa livre de risco (EUA, longo prazo)", "% a.a."], ["erp", "Prêmio de risco de mercado", "% a.a."], ["crp", "Risco-país (EMBI+ ou CDS)", "% a.a."], ["infBR", "Inflação Brasil de longo prazo (Focus)", "% a.a."], ["infUS", "Inflação EUA de longo prazo", "% a.a."], ["selic", "Selic média projetada (Focus)", "% a.a."], ["spread", "Spread de crédito", "% a.a."], ["ir", "IR/CS", "%"]];
  const mesesDe = p => { if (!p?.ini || !p?.fim) return 12; const a = new Date(p.ini), b = new Date(p.fim); return Math.max(1, Math.min(12, (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() + 1)); };
  const bals = () => d().bal || {};
  const dataBases = () => Object.keys(bals()).sort();
  const usada = () => { const B = bals(), u = d().uso; if (u && B[u]) return u; const L = dataBases(), doze = L.filter(k => (+B[k].meses || 12) === 12); return doze.pop() || L.pop() || null; };
  function calc(db){ const b = bals()[db]; if (!b) return null; const K = KT_FIN.calc({contas: b.contas, meses: b.meses}), I = KT_FIN.indic(K), pass = K.PC + K.PNC + K.PL; return {b, K, I, fecha: K.fecha, bp: Math.abs(K.AT - pass) <= Math.max(1000, Math.abs(K.AT) * .005), difBP: K.AT - pass}; }

  /* ---------- importação ---------- */
  async function gravaPeriodo(db, contas, meses, origem, M){ const B = M, atual = B[db], novo = {dataBase: db, meses, contas, origem, em: nowISO(), por: Store.me.id || ""};
    if (atual){ const r = x => KT_FIN.calc({contas: x.contas, meses: x.meses}), a = r(atual), n = r(novo), dif = (u, v) => Math.abs(u - v) > Math.max(1000, Math.abs(u) * .005);
      if (dif(a.recLiq, n.recLiq) || dif(a.AT, n.AT)){ B[db] = {...atual, alt: [...(atual.alt || []).slice(-2), novo]}; return "conflito"; } }
    B[db] = novo; return "ok"; }
  async function importar(files){ const M = {...bals()}, msgs = [], raz = [...(d().gastos || [])]; let n = 0, conf = 0;
    for (const f of files){ try{
      const nome = f.name, low = nome.toLowerCase(), head = /\.(txt|csv)$/.test(low) ? (await f.slice(0, 64).text()) : "";
      if (/^\|0000\|/.test(head) && typeof KT_SPED !== "undefined"){ const o = await KT_SPED.ler(f); if (!o){ msgs.push(`${nome}: SPED não reconhecido`); continue; }
        const porAno = {}; o.multi.forEach(m => { porAno[m.periodo.fim.slice(0, 4)] = m; });
        for (const m of Object.values(porAno)){ const st = await gravaPeriodo(m.periodo.fim.slice(0, 7), m.contas, mesesDe(m.periodo), {arquivo: nome, formato: o.formato}, M); st === "ok" ? n++ : conf++; }
        if (o.razao?.analise?.itens?.length) raz.push(...o.razao.analise.itens.map(i => ({...i, fonte: nome})));
        msgs.push(`${nome}: ${o.formato} com ${Object.keys(porAno).length} encerramento(s)`); continue; }
      if (/\.(xlsx|xlsm)$/.test(low) && typeof KT_BEV !== "undefined"){ const r = await KT_BEV.analisar(f);
        if (r && r.multi.length){ for (const m of r.multi){ const st = await gravaPeriodo(m.periodo.fim.slice(0, 7), m.contas, +m.periodo.fim.slice(5, 7) || 12, {arquivo: nome, aba: m.aba, formato: m.tipo}, M); st === "ok" ? n++ : conf++; }
          if (r.razao?.analise?.itens?.length) raz.push(...r.razao.analise.itens.map(i => ({...i, fonte: nome})));
          msgs.push(`${nome}: ${r.multi.length} período(s) de ${r.nAbas} aba(s)${r.alertas.length ? " · atenção: " + r.alertas.join("; ") : ""}`); continue; } }
      const contas = await KT_FIN.lerArquivo(f); if (!contas || contas.length < 5){ msgs.push(`${nome}: nenhuma tabela de contas reconhecida`); continue; }
      let db = typeof KT_BEV !== "undefined" ? KT_BEV.perDe(nome) : ""; if (!db) db = (prompt(`Data-base do arquivo ${nome} (AAAA-MM):`, `${new Date().getFullYear() - 1}-12`) || "").trim();
      if (!/^\d{4}-\d{2}$/.test(db)){ msgs.push(`${nome}: data-base não informada`); continue; }
      const st = await gravaPeriodo(db, contas, +db.slice(5, 7) || 12, {arquivo: nome, formato: "balancete"}, M); st === "ok" ? n++ : conf++; msgs.push(`${nome}: balancete ${db} (${contas.length} contas)`);
    }catch(e){ msgs.push(`${f.name}: ${e.message}`); } }
    await ESGC.grava("esg_fin", {bal: M, gastos: raz.slice(-80)});
    toast(`${n} período(s) importado(s)${conf ? ` · ${conf} com números diferentes da versão em uso (escolha na aba Financeiro)` : ""}`);
    return {ok: n + conf > 0, n, conf, msgs}; }

  /* ---------- números do relatório ---------- */
  function numeros(){ const db = usada(); if (!db) return null; const c = calc(db), K = c.K, G = K.G, f = K.f, ext = d().ext || {};
    const doacoes = num(ext.doacoes) != null ? num(ext.doacoes) * 1e6 : (d().gastos || []).filter(x => /doac|patrocin/.test(nrm(x.motivo))).reduce((t, x) => t + (+x.v || 0), 0);
    const div = num(ext.dividendos) != null ? num(ext.dividendos) * 1e6 : 0;
    const gerado = K.recBruta + G.recFin * f + (G.outrasOp < 0 ? -G.outrasOp * f : 0), custos = K.cpv + (G.adm + G.vendas + G.aluguel + Math.max(0, G.outrasOp)) * f, sal = (G.pessoal + G.prolabore) * f, fin = K.despFin + div, gov = K.deducoes + K.ir;
    const dist = custos + sal + fin + gov + doacoes, gt = typeof ESGC_GHG !== "undefined" ? ESGC_GHG.total() : null, ind = ESGC.cfg().ind || {}, rl = K.recLiq / 1e6;
    return {db, c, K, I: c.I, dva: {gerado, custos, sal, fin, gov, doacoes, retido: gerado - dist, div},
      intens: {ghg: gt && gt.temDados && rl ? (gt.e1 + gt.e2loc) / rl : null, agua: num(ind.agua) != null && rl ? num(ind.agua) / rl : null, resid: num(ind.residuos) != null && rl ? num(ind.residuos) / rl : null, custoPessoa: num(ind.empregados) ? sal / num(ind.empregados) : null}}; }

  /* ---------- valuation ---------- */
  const Pmerc = () => { const P = {}, X = d().P || {}; PAR.forEach(([k]) => { const x = X[k] || {}; P[k] = {v: num(x.v), fonte: x.fonte || "", data: x.data || ""}; }); return P; };
  function valuation(){ const nb = numeros(); if (!nb) return {erro: "Importe o balancete ou as demonstrações do exercício."}; const V = d().val || {}, K = nb.K;
    try{ const P = Pmerc(), beta = num(V.beta); if (beta == null || !V.betaFonte) throw new Error("Beta desalavancado do setor exige valor e fonte.");
      const W = KT_VALN.wacc({P, beta, de: num(V.de) ?? 0, size: num(V.size) ?? 0, manual: num(V.manual), just: V.just || ""});
      const base = {ano: +nb.db.slice(0, 4), receitaBruta: K.recBruta, receitaLiquida: K.recLiq, ebitda: K.ebitda};
      const prem = {cresc: {Receita: num(V.cresc) ?? 0}, margem: num(V.margem) != null ? num(V.margem) / 100 : undefined, capexRL: K.recLiq ? K.da / K.recLiq : 0, ncgRL: K.recLiq ? K.ncg / K.recLiq : 0, gReal: num(V.gReal), gFonte: V.gFonte || ""};
      const fx = KT_VALN.faixa({base, premissas: prem, W, P}), ponte = KT_VALN.ponte(fx.c.ev, [...KT_VALN.itensDoBalancete(K), ...(V.extras || []).filter(x => num(x.v) != null).map(x => ({rot: x.rot, grupo: x.grupo || "Complemento do analista", v: num(x.v) * 1e6, origem: "Analista"}))]);
      let mult = null; const comp = (V.comp || []).filter(c => c.nome && num(c.ev) && num(c.ebitda)).map(c => ({nome: c.nome, fonte: c.fonte, data: c.data, ev: num(c.ev) * 1e6, ebitda: num(c.ebitda) * 1e6, receita: num(c.receita) * 1e6}));
      if (comp.length) mult = KT_VALN.multiplos({ebitda: K.ebitda, receita: K.recLiq, pl: K.PL, comparaveis: comp});
      const anos = dataBases().filter(k => (+bals()[k].meses || 12) === 12).length, alertas = [];
      if (anos < 2) alertas.push("Menos de 2 exercícios completos: valuation indicativo (o ideal são 3).");
      if (W.limitado) alertas.push("WACC manual limitado a ±3 p.p. do calculado.");
      if (!comp.length) alertas.push("Sem comparáveis com fonte: o EV implícito não foi confrontado com o mercado.");
      if (mult?.evEbitda && fx.c.multEbitda && (fx.c.multEbitda < mult.evEbitda.p25 * .75 || fx.c.multEbitda > mult.evEbitda.p75 * 1.25)) alertas.push("EV/EBITDA implícito fora da faixa dos comparáveis: justificar.");
      return {nb, W, base, prem, P, fx, ponte, mult, alertas}; }
    catch(e){ return {erro: e.message, nb}; } }
  /* efeito financeiro de riscos e oportunidades (cenário − base) */
  function efeitos(){ const v = valuation(); if (v.erro) return {erro: v.erro}; const V = d().val || {}, C = d().carbono || {}, out = [], K = v.nb.K, mg0 = v.prem.margem ?? (K.recLiq ? K.ebitda / K.recLiq : 0);
    const roda = (dm, rot, premissa) => { try{ const fx = KT_VALN.faixa({base: v.base, premissas: {...v.prem, margem: mg0 + dm}, W: v.W, P: v.P}); out.push({rot, premissa, dEbitda: dm * K.recLiq, dEv: fx.c.ev - v.fx.c.ev, dEvMin: fx.min - v.fx.min, dEvMax: fx.max - v.fx.max}); }catch(e){} };
    const gt = typeof ESGC_GHG !== "undefined" ? ESGC_GHG.total() : null;
    if (num(C.preco) != null && C.fonte && gt && gt.temDados){ const cob = (num(C.cob) ?? 100) / 100, custo = (gt.e1 + gt.e2loc) * cob * num(C.preco); roda(-custo / (K.recLiq || 1), "Preço de carbono sobre os escopos 1 e 2", `${fmt(gt.e1 + gt.e2loc, 0)} tCO2e × ${Math.round(cob * 100)}% × R$ ${C.preco}/tCO2e (${C.fonte}${C.data ? ", " + C.data : ""}) = R$ ${mi(custo)} mi por ano`); }
    const R = typeof ESGC_GHG !== "undefined" ? (ESGC.doc("esg_ghg").riscos || []) : [], E = V.efeitos || {};
    R.forEach(r => { const pp = num(E[r.id]); if (pp != null) roda(pp / 100, r.desc || r.tipo, `margem EBITDA ${pp > 0 ? "+" : ""}${fmt(pp, 1)} p.p. (premissa do analista: ${E[r.id + "_j"] || "sem justificativa"})`); });
    return {v, out}; }

  /* ---------- tela ---------- */
  function render(h){ const ro = ESGC.ro(), D = d(), B = bals(), L = dataBases(), u = usada(), V = D.val || {}, X = D.P || {}, C = D.carbono || {};
    const nb = numeros(), va = nb ? valuation() : null, ef = va && !va.erro ? efeitos() : null, gastos = D.gastos || [];
    const inp = (attr, val, w = 90, ph = "") => `<input ${attr} value="${esc(val ?? "")}" placeholder="${esc(ph)}" style="width:${w}px" ${ro}>`;
    const TEMA_G = [[/multa|autuac|infrac/, "Conformidade (ambiental ou trabalhista): verificar a origem"], [/indeniza|acordo|reclamat|processo/, "Trabalho e pessoas / conduta"], [/doac|patrocin/, "Comunidades (GRI 201-1, 413)"], [/sinistro|perda|incendio/, "Clima e riscos físicos (verificar evento)"]];
    h.innerHTML = `
    ${ESGC.card("Documentos financeiros", `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${ro ? "" : `<label class="btn sm primary" style="cursor:pointer">Importar balancete, demonstrações, ECD ou ECF<input type="file" id="fn-up" multiple accept=".csv,.txt,.xlsx,.xlsm,.ods,.pdf" hidden></label>`}<span class="sub" style="margin:0">CSV, TXT, Excel (todas as abas), ODS, PDF com tabela e SPED (ECD/ECF). Vários arquivos de uma vez.</span></div>
      ${L.length ? `<div class="tbl"><table><thead><tr><th>Data-base</th><th>Meses</th><th>Origem</th><th>Fecha</th><th>Ativo = Passivo + PL</th><th>Receita líq. (R$ mi)</th><th>EBITDA (R$ mi)</th><th>Uso</th></tr></thead><tbody>${L.map(k => { const c = calc(k), b = B[k];
        return `<tr><td class="mono">${k}</td><td>${b.meses}${+b.meses !== 12 ? " <span class='sub' style='margin:0'>(anualizado)</span>" : ""}</td><td style="font-size:12px">${esc(b.origem?.arquivo || "")}${b.origem?.aba ? ` · ${esc(b.origem.aba)}` : ""}</td><td>${c.fecha ? "✓" : "<span style='color:var(--bad)'>não fecha</span>"}</td><td>${c.bp ? "✓" : `<span style='color:var(--warn)'>dif. R$ ${mi(c.difBP)} mi</span>`}</td><td class="mono">${mi(c.K.recLiq)}</td><td class="mono">${mi(c.K.ebitda)}</td>
          <td>${k === u ? "<b>em uso</b>" : ro ? "" : `<button type="button" class="btn sm ghost" data-fnuso="${k}">Usar</button>`}${b.alt?.length ? ` <button type="button" class="btn sm" data-fnalt="${k}" style="border-color:var(--warn)">Outra versão (${b.alt.length})</button>` : ""}${ro ? "" : ` <button type="button" class="btn sm ghost" data-fndel="${k}">×</button>`}</td></tr>`; }).join("")}</tbody></table></div>` : `<p class="sub" style="margin:0">Nenhum período importado.</p>`}`,
      "Regra: a mesma entidade e o mesmo período das demonstrações financeiras (IFRS S1). Versões diferentes da mesma data-base não se sobrepõem: você escolhe qual usar.")}
    ${nb ? ESGC.card(`Números do relatório · data-base ${nb.db}`, `<div class="tbl"><table><thead><tr><th>Número</th><th>R$ mi</th><th>Uso no ESG</th></tr></thead><tbody>${[["Receita bruta", nb.K.recBruta, "base das intensidades"], ["Receita líquida", nb.K.recLiq, "denominador: tCO2e, água e resíduos por R$ mi"], ["Custo dos produtos e serviços", nb.K.cpv, "peso dos insumos (cadeia de valor)"], ["EBITDA", nb.K.ebitda, `margem ${pc(nb.I.mEbitda)} · efeito financeiro de riscos`], ["Depreciação e amortização", nb.K.da, "capex de manutenção"], ["Lucro líquido", nb.K.ll, "valor retido"], ["Ativo total", nb.K.AT, "ativos expostos a riscos (IFRS S2)"], ["Imobilizado", nb.K.G.imobilizado, "ativos físicos expostos"], ["Dívida líquida", nb.K.dl, `DL/EBITDA ${nb.I.dlEbitda != null ? fmt(nb.I.dlEbitda, 2) + "x" : "—"} · custo de capital`], ["Patrimônio líquido", nb.K.PL, ""], ["Despesas com pessoal e pró-labore", (nb.K.G.pessoal + nb.K.G.prolabore) * nb.K.f, "remuneração (GRI 2-21)"]].map(([l, v, x]) => `<tr><td>${l}</td><td class="mono">${mi(v)}</td><td style="font-size:12px">${x}</td></tr>`).join("")}</tbody></table></div>
      <h3 style="margin-top:6px">Valor econômico gerado e distribuído (GRI 201-1) · estimativa a partir do balancete</h3>
      <div class="tbl"><table><tbody>${[["Valor econômico gerado", nb.dva.gerado, true], ["Custos operacionais", nb.dva.custos], ["Salários e benefícios", nb.dva.sal], ["Pagamentos a financiadores", nb.dva.fin], ["Pagamentos ao governo (tributos sobre receita e IR/CS)", nb.dva.gov], ["Investimentos na comunidade", nb.dva.doacoes], ["Valor econômico retido", nb.dva.retido, true]].map(([l, v, b]) => `<tr><td>${b ? `<b>${l}</b>` : l}</td><td class="mono">${b ? `<b>${mi(v)}</b>` : mi(v)}</td></tr>`).join("")}</tbody></table></div>
      <div class="form" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))"><div class="fld"><label>Dividendos e JCP pagos (R$ mi)</label>${inp('data-fnext="dividendos"', D.ext?.dividendos, 120)}</div><div class="fld"><label>Doações e patrocínios (R$ mi, se não vier do razão)</label>${inp('data-fnext="doacoes"', D.ext?.doacoes, 120)}</div></div>
      <h3 style="margin-top:6px">Intensidades</h3><p style="margin:0">${[["tCO2e (escopos 1 e 2) por R$ mi de receita", nb.intens.ghg, 2], ["m³ de água por R$ mi", nb.intens.agua, 1], ["t de resíduos por R$ mi", nb.intens.resid, 2], ["Custo médio por empregado (R$ mi/ano)", nb.intens.custoPessoa != null ? nb.intens.custoPessoa / 1e6 : null, 3]].map(([l, v, dd]) => `${l}: <b>${v == null ? "—" : fmt(v, dd)}</b>`).join(" · ")}</p>`) : ""}
    ${nb ? ESGC.card("Valuation · fluxo de caixa descontado e múltiplos", `<p class="sub" style="margin:0">Nada de número inventado: cada parâmetro de mercado precisa de valor, fonte e data (Focus/BCB, Tesouro, Damodaran, EMBI+). Sem fonte, o cálculo não roda.</p>
      <div class="tbl"><table><thead><tr><th>Parâmetro</th><th>Valor</th><th>Fonte</th><th>Data</th></tr></thead><tbody>${PAR.map(([k, l, un]) => `<tr><td>${l} <span class="sub" style="margin:0">(${un})</span></td><td>${inp(`data-fnp="${k}" data-k="v"`, X[k]?.v, 70)}</td><td>${inp(`data-fnp="${k}" data-k="fonte"`, X[k]?.fonte, 170)}</td><td>${inp(`data-fnp="${k}" data-k="data"`, X[k]?.data, 95, "AAAA-MM-DD")}</td></tr>`).join("")}
        <tr><td>Beta desalavancado do setor</td><td>${inp('data-fnv="beta"', V.beta, 70)}</td><td colspan="2">${inp('data-fnv="betaFonte"', V.betaFonte, 270, "fonte (tabela setorial)")}</td></tr>
        <tr><td>D/E-alvo · prêmio de tamanho (%)</td><td>${inp('data-fnv="de"', V.de, 70, "0,4")}</td><td colspan="2">${inp('data-fnv="size"', V.size, 70, "0")}</td></tr>
        <tr><td>WACC manual (% a.a., opcional, ±3 p.p.)</td><td>${inp('data-fnv="manual"', V.manual, 70)}</td><td colspan="2">${inp('data-fnv="just"', V.just, 270, "justificativa (obrigatória)")}</td></tr>
        <tr><td>Crescimento real da receita (% a.a.)</td><td>${inp('data-fnv="cresc"', V.cresc, 70)}</td><td colspan="2">margem EBITDA (% · em branco = histórica) ${inp('data-fnv="margem"', V.margem, 70)}</td></tr>
        <tr><td>Crescimento real na perpetuidade (% a.a.)</td><td>${inp('data-fnv="gReal"', V.gReal, 70)}</td><td colspan="2">${inp('data-fnv="gFonte"', V.gFonte, 270, "fonte (PIB setorial, Focus)")}</td></tr></tbody></table></div>
      ${va.erro ? `<p style="margin:0;color:var(--warn)">${esc(va.erro)}</p>` : `
      <div class="stats" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">${ESGC.stat(pc(va.W.wacc), "WACC", "var(--fog)")}${ESGC.stat(mi(va.fx.c.ev), "EV (R$ mi)", "var(--fog)")}${ESGC.stat(`${mi(va.fx.min)} a ${mi(va.fx.max)}`, "Faixa ±1 p.p.", "var(--fog)")}${ESGC.stat(va.fx.c.multEbitda ? fmt(va.fx.c.multEbitda, 1) + "x" : "—", "EV/EBITDA implícito", "var(--fog)")}${ESGC.stat(mi(va.ponte.equity), "Equity (R$ mi)", "var(--ok)")}${ESGC.stat(pc(va.fx.c.pesoTV), "Peso da perpetuidade", "var(--fog)")}</div>
      <div class="tbl"><table><thead><tr><th>Ano</th><th>Receita líq.</th><th>EBITDA</th><th>Margem</th><th>IR/CS</th><th>Capex</th><th>Δ Capital de giro</th><th>Fluxo livre</th></tr></thead><tbody>${va.fx.c.anos.map(a => `<tr><td>${a.y}</td><td class="mono">${mi(a.rl)}</td><td class="mono">${mi(a.eb)}</td><td class="mono">${pc(a.mg)}</td><td class="mono">${mi(a.ir)}</td><td class="mono">${mi(a.capex)}</td><td class="mono">${mi(a.dncg)}</td><td class="mono"><b>${mi(a.fcl)}</b></td></tr>`).join("")}</tbody></table></div>
      <p class="sub" style="margin:0">WACC: Ke ${pc(va.W.ke)} (beta realavancado ${fmt(va.W.bl, 2)}; CAPM em US$ ${pc(va.W.keUSD)} convertido pela inflação) · Kd líquido ${pc(va.W.kdLiq)} · pesos ${pc(va.W.we)} capital próprio e ${pc(va.W.wd)} dívida. Ponte EV → equity: ${va.ponte.grupos.map(([g, v]) => `${g} R$ ${mi(v)} mi`).join(" · ")}.</p>
      ${va.alertas.length ? `<p style="margin:0;color:var(--warn)">${va.alertas.map(esc).join(" ")}</p>` : ""}`}
      <h3 style="margin-top:6px">Comparáveis (R$ mi, com fonte e data)</h3>
      <div class="tbl"><table><thead><tr><th>Empresa ou transação</th><th>EV</th><th>EBITDA</th><th>Receita</th><th>Fonte</th><th>Data</th>${ro ? "" : "<th></th>"}</tr></thead><tbody>${(V.comp || []).map((c, i) => `<tr>${["nome", "ev", "ebitda", "receita", "fonte", "data"].map(k => `<td>${inp(`data-fncp="${i}" data-k="${k}"`, c[k], k === "nome" || k === "fonte" ? 150 : 75)}</td>`).join("")}${ro ? "" : `<td><button type="button" class="btn sm ghost" data-fncpdel="${i}">×</button></td>`}</tr>`).join("")}</tbody></table></div>
      ${ro ? "" : `<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm ghost" id="fn-cpadd">+ Comparável</button><button type="button" class="btn sm" id="fn-cpsug">Sugerir comparáveis do segmento (B3)</button><a class="btn sm ghost" href="https://dados.cvm.gov.br/dataset/cia_aberta-doc-dfp" target="_blank" rel="noopener noreferrer">Demonstrações na CVM ↗</a></div>
      <p class="sub" style="margin:0">A sugestão traz empresas listadas do mesmo segmento (setor do cadastro). Preencha EV, EBITDA e receita com fonte e data (DFP/ITR na CVM ou site de RI); comparável sem EV e EBITDA não entra no cálculo.</p>`}
      ${va && va.mult?.evEbitda ? `<p style="margin:0">EV/EBITDA dos comparáveis: p25 ${fmt(va.mult.evEbitda.p25, 1)}x · mediana ${fmt(va.mult.evEbitda.med, 1)}x · p75 ${fmt(va.mult.evEbitda.p75, 1)}x → EV por múltiplos R$ ${mi(va.mult.evPorEbitda?.min)} a R$ ${mi(va.mult.evPorEbitda?.max)} mi.</p>` : ""}`) : ""}
    ${nb ? ESGC.card("Efeito financeiro de riscos e oportunidades climáticos (estimativa · IFRS S1/S2)", `<div class="form" style="grid-template-columns:repeat(auto-fit,minmax(180px,1fr))"><div class="fld"><label>Preço de carbono (R$/tCO2e)</label>${inp('data-fnc="preco"', C.preco, 100)}</div><div class="fld"><label>% das emissões cobertas</label>${inp('data-fnc="cob"', C.cob, 80, "100")}</div><div class="fld"><label>Fonte do preço</label>${inp('data-fnc="fonte"', C.fonte, 180)}</div><div class="fld"><label>Data</label>${inp('data-fnc="data"', C.data, 100)}</div></div>
      ${(ESGC.doc("esg_ghg").riscos || []).length ? `<div class="tbl"><table><thead><tr><th>Risco ou oportunidade (aba Clima e GEE)</th><th>Efeito na margem EBITDA (p.p.)</th><th>Justificativa da premissa</th></tr></thead><tbody>${ESGC.doc("esg_ghg").riscos.map(r => `<tr><td>${esc(r.desc || r.tipo)}</td><td>${inp(`data-fnef="${r.id}"`, V.efeitos?.[r.id], 70, "-0,5")}</td><td>${inp(`data-fnef="${r.id}_j"`, V.efeitos?.[r.id + "_j"], 260)}</td></tr>`).join("")}</tbody></table></div>` : ""}
      ${ef && !ef.erro && ef.out.length ? `<div class="tbl"><table><thead><tr><th>Cenário</th><th>Δ EBITDA/ano (R$ mi)</th><th>Δ EV (R$ mi)</th><th>Faixa Δ EV</th><th>Premissa</th></tr></thead><tbody>${ef.out.map(x => `<tr><td>${esc(x.rot)}</td><td class="mono">${mi(x.dEbitda)}</td><td class="mono"><b>${mi(x.dEv)}</b></td><td class="mono">${mi(Math.min(x.dEvMin, x.dEvMax))} a ${mi(Math.max(x.dEvMin, x.dEvMax))}</td><td style="font-size:12px">${esc(x.premissa)}</td></tr>`).join("")}</tbody></table></div>` : `<p class="sub" style="margin:0">${va?.erro ? "Complete os parâmetros do valuation para calcular os efeitos." : "Informe o preço de carbono (com fonte) ou o efeito de cada risco na margem."}</p>`}`,
      "Efeito = cenário com o risco − cenário base, no EBITDA e no valor da empresa, com a faixa de WACC. É estimativa: o relatório mostra as premissas, nunca como valor certo.") : ""}
    ${gastos.length ? ESGC.card(`Gastos não usuais do razão ou da ECD (${gastos.length})`, `<div class="tbl"><table><thead><tr><th>Data</th><th>Conta / histórico</th><th>R$</th><th>Motivo</th><th>Tema ESG sugerido</th></tr></thead><tbody>${gastos.slice(0, 40).map(x => `<tr><td class="mono">${esc(x.data || "")}</td><td style="font-size:12px">${esc(x.conta || "")}<div class="sub" style="margin:0">${esc(x.hist || "")}</div></td><td class="mono">${fmt(x.v, 0)}</td><td style="font-size:12px">${esc(x.motivo || "")}</td><td style="font-size:12px">${esc((TEMA_G.find(([re]) => re.test(nrm(x.motivo) + " " + nrm(x.hist))) || [, "Avaliar"])[1])}</td></tr>`).join("")}</tbody></table></div>`, "Multas, indenizações, doações e sinistros costumam ser temas de sustentabilidade (conformidade, comunidades, riscos físicos).") : ""}`;
    /* gravação */
    const sv = p => ESGC.grava("esg_fin", p), re = () => render(h);
    const up = $("#fn-up", h); if (up) up.onchange = async () => { const r = await importar([...up.files]); if (r.msgs.length) alert(r.msgs.join("\n")); re(); };
    $$("[data-fnuso]", h).forEach(b => b.onclick = () => { sv({uso: b.dataset.fnuso}); re(); });
    $$("[data-fndel]", h).forEach(b => b.onclick = () => { if (!confirm(`Excluir o período ${b.dataset.fndel}?`)) return; const M = {...bals()}; delete M[b.dataset.fndel]; sv({bal: M}); re(); });
    $$("[data-fnalt]", h).forEach(b => b.onclick = () => { const k = b.dataset.fnalt, M = {...bals()}, a = M[k], nv = a.alt[a.alt.length - 1], r = x => KT_FIN.calc({contas: x.contas, meses: x.meses});
      const A = r(a), N = r(nv); if (!confirm(`Data-base ${k}\nEm uso (${a.origem?.arquivo || ""}): receita líquida R$ ${mi(A.recLiq)} mi, EBITDA R$ ${mi(A.ebitda)} mi, ativo R$ ${mi(A.AT)} mi\nOutra versão (${nv.origem?.arquivo || ""}): receita líquida R$ ${mi(N.recLiq)} mi, EBITDA R$ ${mi(N.ebitda)} mi, ativo R$ ${mi(N.AT)} mi\n\nUsar a outra versão? A atual fica guardada.`)) return;
      const {alt, ...semAlt} = a; M[k] = {...nv, alt: [...alt.slice(0, -1), {...semAlt}], escolhidoPor: Store.me.id || "", escolhidoEm: nowISO()}; sv({bal: M}); toast("Versão trocada (a anterior ficou guardada)"); re(); });
    $$("[data-fnext]", h).forEach(i => i.onchange = () => { sv({ext: {...(d().ext || {}), [i.dataset.fnext]: i.value.trim()}}); re(); });
    $$("[data-fnp]", h).forEach(i => i.onchange = () => { const P = {...(d().P || {})}; P[i.dataset.fnp] = {...(P[i.dataset.fnp] || {}), [i.dataset.k]: i.value.trim()}; sv({P}); re(); });
    $$("[data-fnv]", h).forEach(i => i.onchange = () => { sv({val: {...(d().val || {}), [i.dataset.fnv]: i.value.trim()}}); re(); });
    $$("[data-fnc]", h).forEach(i => i.onchange = () => { sv({carbono: {...(d().carbono || {}), [i.dataset.fnc]: i.value.trim()}}); re(); });
    $$("[data-fnef]", h).forEach(i => i.onchange = () => { const V2 = d().val || {}; sv({val: {...V2, efeitos: {...(V2.efeitos || {}), [i.dataset.fnef]: i.value.trim()}}}); re(); });
    $$("[data-fncp]", h).forEach(i => i.onchange = () => { const V2 = d().val || {}, L2 = [...(V2.comp || [])]; L2[+i.dataset.fncp] = {...L2[+i.dataset.fncp], [i.dataset.k]: i.value.trim()}; sv({val: {...V2, comp: L2}}); re(); });
    $$("[data-fncpdel]", h).forEach(b => b.onclick = () => { const V2 = d().val || {}; sv({val: {...V2, comp: (V2.comp || []).filter((_, j) => j !== +b.dataset.fncpdel)}}); re(); });
    const ca = $("#fn-cpadd", h); if (ca) ca.onclick = () => { const V2 = d().val || {}; sv({val: {...V2, comp: [...(V2.comp || []), {}]}}); re(); };
  }
  /* empresas listadas na B3 por setor do cadastro (só nomes e códigos: os números vêm de fonte informada) */
  const COMP_SETOR = {ind: ["WEG (WEGE3)", "Tupy (TUPY3)", "Randon (RAPT4)", "Marcopolo (POMO4)"], quim: ["Braskem (BRKM5)", "Unipar (UNIP6)", "Vibra (VBBR3)"], extr: ["Vale (VALE3)", "CSN Mineração (CMIN3)", "CBA (CBAV3)"],
    agro: ["SLC Agrícola (SLCE3)", "BrasilAgro (AGRO3)", "Boa Safra (SOJA3)", "Jalles Machado (JALL3)"], alim: ["M. Dias Branco (MDIA3)", "Camil (CAML3)", "Minerva (BEEF3)", "Ambev (ABEV3)"],
    ener: ["Engie Brasil (EGIE3)", "Copasa (CSMG3)", "Sabesp (SBSP3)", "Auren (AURE3)"], constr: ["Cyrela (CYRE3)", "MRV (MRVE3)", "Direcional (DIRR3)", "Even (EVEN3)"], logi: ["Rumo (RAIL3)", "JSL (JSLG3)", "Simpar (SIMH3)", "Localiza (RENT3)"],
    varejo: ["Lojas Renner (LREN3)", "Guararapes (GUAR3)", "Vivara (VIVA3)", "Magazine Luiza (MGLU3)"], fin: ["Itaú Unibanco (ITUB4)", "Bradesco (BBDC4)", "B3 (B3SA3)", "BB Seguridade (BBSE3)"],
    serv: ["Totvs (TOTS3)", "Locaweb (LWSA3)", "Intelbras (INTB3)", "Positivo (POSI3)"], saude: ["Rede D'Or (RDOR3)", "Hypera (HYPE3)", "Fleury (FLRY3)", "Raia Drogasil (RADL3)"]};
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("#fn-cpsug"); if (!b || Store.me.canWrite === false) return;
    const st = ESGC.cfg().setor, L = COMP_SETOR[st]; if (!L){ toast("Informe o setor da empresa na Base inicial › Cadastro"); return; }
    const V = d().val || {}, ja = new Set((V.comp || []).map(c => c.nome)), novos = L.filter(n => !ja.has(n)).map(nome => ({nome, ev: "", ebitda: "", receita: "", fonte: "", data: ""}));
    if (!novos.length){ toast("As sugestões do segmento já estão na lista"); return; }
    ESGC.grava("esg_fin", {val: {...V, comp: [...(V.comp || []), ...novos]}}).then(() => { toast(`${novos.length} comparável(is) do segmento incluído(s): preencha os números com fonte`); ESGC.render(); }); });
  ESGC.aba({id: "financeiro", nome: "Financeiro e valuation", ordem: 5.5, render});
  return {importar, numeros, valuation, efeitos, calc, usada, dataBases, mi};
})();
window.ESGC_FIN = ESGC_FIN;
