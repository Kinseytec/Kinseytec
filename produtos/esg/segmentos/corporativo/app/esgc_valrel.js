/* ================= VALUATION · RESUMO, FCD × MÚLTIPLOS E RELATÓRIO (PDF e PowerPoint) =================
   Primeira aba da flag Valuation:
     1. De onde vêm os dados: os balancetes e demonstrações importados na Base inicial › Documentos (ou aqui) já
        alimentam o valuation; mostra quantos dos 3 últimos exercícios estão na base e o que falta;
     2. Análise automática dos exercícios: receita líquida e crescimento, EBITDA e margem, lucro líquido, dívida líquida,
        dívida líquida/EBITDA, liquidez corrente e ROE, com comentários;
     3. Fluxo de caixa descontado × múltiplos de mercado ("campo de futebol"): faixa do FCD (WACC ±1 p.p.) contra as
        faixas por EV/EBITDA e EV/Receita dos comparáveis (p25 a p75), com diferença em relação à mediana e alerta
        quando o FCD sai da faixa de mercado;
     4. Relatório de valuation em PDF e em PowerPoint com capa, resumo, histórico, premissas e WACC (com fontes),
        projeção, comparáveis, FCD × múltiplos, ponte EV → equity, alertas e ressalvas. */
const ESGC_VALREL = (() => {
  if (!ESGC || typeof ESGC_FIN === "undefined" || !ESGC_FIN) return null;
  const F = ESGC_FIN, mi = v => v == null || !isFinite(v) ? "—" : fmt(v / 1e6, 2), pc = v => v == null || !isFinite(v) ? "—" : fmt(v * 100, 1) + "%", xx = v => v == null || !isFinite(v) ? "—" : fmt(v, 1) + "x";
  const dfin = () => ESGC.doc("esg_fin");

  /* ---------- histórico dos exercícios ---------- */
  function historico(){ const L = F.dataBases().map(db => ({db, c: F.calc(db)})).filter(x => x.c);
    const anuais = L.filter(x => (+x.c.b.meses || 12) === 12);
    const R = anuais.map((x, i) => { const K = x.c.K, I = x.c.I, ant = anuais[i - 1]?.c.K;
      return {db: x.db, origem: x.c.b.origem?.arquivo || x.c.b.origem || "", rl: K.recLiq, cresc: ant && ant.recLiq ? K.recLiq / ant.recLiq - 1 : null, ebitda: I.ebitda, mE: I.mEbitda, ll: I.ll, mL: I.mLiq, dl: I.dl, dlE: I.dlEbitda, lc: I.lc, roe: I.roe, fecha: x.c.fecha, bp: x.c.bp}; });
    const ult = R.slice(-3), com = [];
    if (ult.length >= 2){ const c = ult.filter(r => r.cresc != null).map(r => r.cresc), m = c.length ? c.reduce((a, b) => a + b, 0) / c.length : null;
      if (m != null) com.push(`Receita líquida ${m >= 0 ? "cresceu" : "caiu"} em média ${pc(Math.abs(m))} ao ano no período.`);
      const a = ult[0].mE, b = ult[ult.length - 1].mE; if (a != null && b != null) com.push(`Margem EBITDA ${b > a + .005 ? "melhorou" : b < a - .005 ? "piorou" : "ficou estável"}: de ${pc(a)} para ${pc(b)}.`); }
    const u = ult[ult.length - 1];
    if (u){ if (u.dlE != null && u.dlE > 3) com.push(`Alavancagem alta: dívida líquida de ${xx(u.dlE)} o EBITDA (acima de 3x).`); else if (u.dlE != null) com.push(`Dívida líquida de ${xx(Math.max(0, u.dlE))} o EBITDA.`);
      if (u.lc != null && u.lc < 1) com.push(`Liquidez corrente abaixo de 1 (${fmt(u.lc, 2)}): atenção ao capital de giro.`);
      if (!u.fecha || !u.bp) com.push("O balancete mais recente não fecha ou o ativo difere de passivo + PL: conferir antes de usar."); }
    return {R, ult, parciais: L.length - anuais.length, com, falta: Math.max(0, 3 - anuais.length)}; }

  /* ---------- FCD × múltiplos ---------- */
  function comparar(){ const va = F.valuation(); if (va.erro) return {erro: va.erro};
    const fcd = {min: va.fx.min, c: va.fx.c.ev, max: va.fx.max}, m = va.mult, fx = [];
    fx.push({rot: "Fluxo de caixa descontado (WACC ±1 p.p.)", min: fcd.min, med: fcd.c, max: fcd.max, cor: "#3DDC97"});
    if (m?.evPorEbitda) fx.push({rot: `EV/EBITDA dos comparáveis (${xx(m.evEbitda.p25)} a ${xx(m.evEbitda.p75)})`, ...m.evPorEbitda, cor: "#38B6FF"});
    if (m?.evPorReceita) fx.push({rot: `EV/Receita dos comparáveis (${xx(m.evReceita.p25)} a ${xx(m.evReceita.p75)})`, ...m.evPorReceita, cor: "#D4A72C"});
    let veredito = "sem", txt = "Sem comparáveis com números e fonte: inclua EV e EBITDA das empresas do segmento para confrontar o FCD com o mercado.", dif = null;
    if (m?.evPorEbitda){ const r = m.evPorEbitda; dif = fcd.c / r.med - 1;
      if (fcd.c >= r.min && fcd.c <= r.max){ veredito = "ok"; txt = `O FCD (R$ ${mi(fcd.c)} mi) está dentro da faixa de mercado por EV/EBITDA (R$ ${mi(r.min)} a ${mi(r.max)} mi), ${pc(Math.abs(dif))} ${dif >= 0 ? "acima" : "abaixo"} da mediana.`; }
      else if (fcd.c >= r.min * .75 && fcd.c <= r.max * 1.25){ veredito = "atencao"; txt = `O FCD (R$ ${mi(fcd.c)} mi) está perto, mas fora da faixa de mercado (R$ ${mi(r.min)} a ${mi(r.max)} mi): ${pc(Math.abs(dif))} ${dif >= 0 ? "acima" : "abaixo"} da mediana. Justifique as premissas.`; }
      else { veredito = "fora"; txt = `O FCD (R$ ${mi(fcd.c)} mi) está muito fora do mercado (R$ ${mi(r.min)} a ${mi(r.max)} mi por EV/EBITDA; ${pc(Math.abs(dif))} ${dif >= 0 ? "acima" : "abaixo"} da mediana). Revise crescimento, margem, WACC e perpetuidade.`; } }
    return {va, fcd, fx, veredito, txt, dif}; }
  /* gráfico de faixas (SVG) */
  function campo(fx, W = 640){ if (!fx.length) return ""; const lo = Math.min(...fx.map(f => f.min)) * .85, hi = Math.max(...fx.map(f => f.max)) * 1.1, H = 40 + fx.length * 46;
    const x = v => 200 + (v - lo) / (hi - lo) * (W - 220);
    return `<svg viewBox="0 0 ${W} ${H}" class="vr-campo" role="img" aria-label="Fluxo de caixa descontado comparado aos múltiplos">${fx.map((f, i) => { const y = 24 + i * 46;
      return `<text x="8" y="${y + 6}" class="vr-r">${esc(f.rot.split(" (")[0])}</text><rect x="${x(f.min)}" y="${y - 8}" width="${Math.max(3, x(f.max) - x(f.min))}" height="20" rx="5" fill="${f.cor}" fill-opacity=".55" stroke="${f.cor}"/>
        <line x1="${x(f.med)}" x2="${x(f.med)}" y1="${y - 12}" y2="${y + 16}" stroke="#fff" stroke-width="2.5"/><text x="${x(f.min)}" y="${y + 30}" class="vr-v">${mi(f.min)}</text><text x="${x(f.max)}" y="${y + 30}" text-anchor="end" class="vr-v">${mi(f.max)}</text>`; }).join("")}
      <line x1="${x(fx[0].med)}" x2="${x(fx[0].med)}" y1="8" y2="${H - 4}" stroke="#3DDC97" stroke-dasharray="4 3"/><text x="${W - 6}" y="${H - 4}" text-anchor="end" class="vr-v">R$ mi</text></svg>`; }

  /* ---------- tela ---------- */
  function render(h){ const H = historico(), C = comparar(), cli = CLI();
    h.innerHTML = `
    ${ESGC.card(`Dados da empresa · ${3 - H.falta} de 3 exercícios`, `<div class="vr-fonte"><span class="${H.falta ? "vr-pend" : "vr-ok"}">${H.falta ? `Faltam ${H.falta} exercício(s) completo(s)` : "Últimos 3 exercícios na base"}</span>
        <span>Os balancetes e demonstrações importados na <b>Base inicial › Documentos</b> entram aqui sozinhos e o sistema já faz a análise${H.parciais ? ` (${H.parciais} balancete(s) parcial(is) do ano guardado(s) à parte)` : ""}.</span></div>
      ${H.falta && !ESGC.ro() ? `<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm primary" id="vr-base">Importar na Base inicial</button><button type="button" class="btn sm ghost" id="vr-fin">Importar aqui</button></div>` : ""}
      ${H.R.length ? `<div class="tbl"><table><thead><tr><th>Exercício</th><th>Receita líq. (R$ mi)</th><th>Cresc.</th><th>EBITDA</th><th>Margem</th><th>Lucro líq.</th><th>Dív. líq.</th><th>DL/EBITDA</th><th>Liq. corr.</th><th>ROE</th></tr></thead><tbody>${H.R.map(r => `<tr><td>${esc(r.db)}</td><td class="mono">${mi(r.rl)}</td><td class="mono">${pc(r.cresc)}</td><td class="mono">${mi(r.ebitda)}</td><td class="mono">${pc(r.mE)}</td><td class="mono">${mi(r.ll)}</td><td class="mono">${mi(r.dl)}</td><td class="mono">${xx(r.dlE)}</td><td class="mono">${r.lc == null ? "—" : fmt(r.lc, 2)}</td><td class="mono">${pc(r.roe)}</td></tr>`).join("")}</tbody></table></div>` : ""}
      ${H.com.length ? `<ul class="vr-com">${H.com.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}`)}
    ${ESGC.card("Fluxo de caixa descontado × múltiplos de mercado", C.erro ? `<p style="margin:0;color:var(--warn)">${esc(C.erro)} Complete os parâmetros na aba Financeiro e valuation.</p>` : `
      <div class="stats" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">${ESGC.stat(mi(C.fcd.c), "EV pelo FCD (R$ mi)", "var(--fog)")}${ESGC.stat(C.va.mult?.evPorEbitda ? mi(C.va.mult.evPorEbitda.med) : "—", "EV por múltiplos (mediana)", "var(--fog)")}${ESGC.stat(xx(C.va.fx.c.multEbitda), "EV/EBITDA implícito do FCD", "var(--fog)")}${ESGC.stat(C.va.mult?.evEbitda ? xx(C.va.mult.evEbitda.med) : "—", "EV/EBITDA mediano do mercado", "var(--fog)")}${ESGC.stat(mi(C.va.ponte.equity), "Valor do patrimônio (R$ mi)", "var(--ok)")}</div>
      ${campo(C.fx)}
      <div class="vr-ver vr-${C.veredito}">${esc(C.txt)}</div>
      <p class="sub" style="margin:0">Comparáveis: ${(C.va.mult?.evEbitda?.n || 0)} empresa(s) com números e fonte. Use "Sugerir comparáveis do segmento (B3)" na aba Financeiro e valuation e preencha EV, EBITDA e receita (DFP/ITR na CVM ou RI).</p>`)}
    ${ESGC.card("Relatório de valuation", `<p style="margin:0">Capa, resumo, histórico dos exercícios, premissas e WACC com fontes, projeção do fluxo de caixa, comparáveis, FCD × múltiplos, ponte para o valor do patrimônio, alertas e ressalvas.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm primary" id="vr-pdf" ${C.erro ? "disabled" : ""}>Relatório em PDF</button><button type="button" class="btn sm" id="vr-ppt" ${C.erro ? "disabled" : ""}>Apresentação em PowerPoint</button></div>
      ${C.erro ? `<p class="sub" style="margin:0">Disponível quando o cálculo rodar (balancete e parâmetros com fonte).</p>` : ""}`)}`;
    const q = (id, f) => { const x = $(id, h); if (x) x.onclick = f; };
    q("#vr-base", () => { ESGC.irFlag("base"); if (window.ESGC_BASE) { ESGC_BASE.ir("docs"); ESGC.ir("base"); } });
    q("#vr-fin", () => ESGC.ir("financeiro")); q("#vr-pdf", () => pdf(H, C)); q("#vr-ppt", () => ppt(H, C)); }

  const nomeArq = ext => `KinseyTec_Valuation_${String(CLI().nome).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w]+/g, "_").slice(0, 40)}_${new Date().toISOString().slice(0, 10)}.${ext}`;
  const premissas = va => { const V = dfin().val || {}, X = dfin().P || {}, PAR = [["rf", "Taxa livre de risco"], ["erp", "Prêmio de risco de mercado"], ["crp", "Risco-país"], ["infBR", "Inflação Brasil (longo prazo)"], ["infUS", "Inflação EUA (longo prazo)"]];
    return [...PAR.filter(([k]) => X[k]).map(([k, l]) => [l, `${X[k].v}%`, `${X[k].fonte || "—"}${X[k].data ? " · " + X[k].data : ""}`]), ["Beta desalavancado do setor", String(V.beta || "—"), V.betaFonte || "—"], ["Crescimento real da receita", `${V.cresc || 0}% a.a.`, "premissa do analista"],
      ["Crescimento real na perpetuidade", `${V.gReal || "—"}% a.a.`, V.gFonte || "—"], ["WACC", pc(va.W.wacc), `Ke ${pc(va.W.ke)} · Kd líquido ${pc(va.W.kdLiq)} · ${pc(va.W.we)} capital próprio`]]; };

  function pdf(H, C){ const cli = CLI(), P = KTPdf(), NAVY = [1, 31, 75], VERDE = [46, 158, 91], MUT = [90, 101, 120], va = C.va;
    P.page(); P.rect(0, 0, P.W, 90, NAVY); P.rect(0, 90, P.W, 4, VERDE); P.text(P.M, 40, "Relatório de valuation", 20, true, [255, 255, 255]); P.text(P.M, 62, `${cli.nome}${cli.doc ? " · CNPJ " + cli.doc : ""}`, 11, false, [200, 210, 225]); P.text(P.M, 78, `Data-base ${va.nb.db} · emitido em ${new Date().toLocaleDateString("pt-BR")}`, 9, false, [200, 210, 225]); P.y = 112;
    P.h2("Resumo"); P.table([{t: "Indicador", w: .6}, {t: "Valor", w: .4}], [["Valor da empresa (EV) pelo fluxo de caixa descontado", `R$ ${mi(C.fcd.c)} mi`], ["Faixa (WACC ±1 p.p.)", `R$ ${mi(C.fcd.min)} a ${mi(C.fcd.max)} mi`], ["EV por múltiplos (EV/EBITDA, p25 a p75)", va.mult?.evPorEbitda ? `R$ ${mi(va.mult.evPorEbitda.min)} a ${mi(va.mult.evPorEbitda.max)} mi` : "sem comparáveis"],
      ["EV/EBITDA implícito × mercado (mediana)", `${xx(va.fx.c.multEbitda)} × ${va.mult?.evEbitda ? xx(va.mult.evEbitda.med) : "—"}`], ["Dívida líquida e ajustes", `R$ ${mi(va.ponte.dividaLiquida)} mi`], ["Valor do patrimônio (equity)", `R$ ${mi(va.ponte.equity)} mi`], ["WACC", pc(va.W.wacc)]], {size: 8.5});
    P.para(C.txt, {size: 9, color: C.veredito === "ok" ? [30, 120, 70] : C.veredito === "sem" ? MUT : [170, 60, 40]});
    P.h2("Histórico dos exercícios"); P.table([{t: "Exercício", w: .14}, {t: "Receita líq.", w: .14}, {t: "Cresc.", w: .1}, {t: "EBITDA", w: .13}, {t: "Margem", w: .1}, {t: "Lucro líq.", w: .13}, {t: "Dív. líq.", w: .13}, {t: "DL/EBITDA", w: .13}], H.R.map(r => [r.db, mi(r.rl), pc(r.cresc), mi(r.ebitda), pc(r.mE), mi(r.ll), mi(r.dl), xx(r.dlE)]), {size: 7.8});
    H.com.forEach(t => P.para("• " + t, {size: 8.5}));
    P.h2("Premissas e WACC"); P.table([{t: "Parâmetro", w: .36}, {t: "Valor", w: .16}, {t: "Fonte", w: .48}], premissas(va), {size: 7.8});
    P.h2("Projeção do fluxo de caixa (R$ mi)"); P.table([{t: "Ano", w: .1}, {t: "Receita líq.", w: .15}, {t: "EBITDA", w: .14}, {t: "Margem", w: .11}, {t: "IR/CS", w: .12}, {t: "Capex", w: .12}, {t: "Δ Giro", w: .12}, {t: "Fluxo livre", w: .14}], va.fx.c.anos.map(a => [String(a.y), mi(a.rl), mi(a.eb), pc(a.mg), mi(a.ir), mi(a.capex), mi(a.dncg), mi(a.fcl)]), {size: 7.8});
    P.para(`Valor presente dos fluxos R$ ${mi(va.fx.c.vp)} mi + perpetuidade R$ ${mi(va.fx.c.vtv)} mi (${pc(va.fx.c.pesoTV)} do EV) = EV R$ ${mi(va.fx.c.ev)} mi.`, {size: 8.5});
    const comp = (dfin().val?.comp || []).filter(c => c.nome);
    P.h2("Comparáveis e múltiplos"); P.table([{t: "Empresa", w: .3}, {t: "EV", w: .12}, {t: "EBITDA", w: .12}, {t: "EV/EBITDA", w: .12}, {t: "Fonte e data", w: .34}], comp.map(c => { const ev = parseFloat(String(c.ev).replace(",", ".")), eb = parseFloat(String(c.ebitda).replace(",", ".")); return [c.nome, c.ev || "—", c.ebitda || "—", ev && eb ? xx(ev / eb) : "—", `${c.fonte || "sem fonte"}${c.data ? " · " + c.data : ""}`]; }), {size: 7.6});
    P.h2("FCD × múltiplos"); P.table([{t: "Método", w: .5}, {t: "Mínimo", w: .17}, {t: "Central", w: .16}, {t: "Máximo", w: .17}], C.fx.map(f => [f.rot, mi(f.min), mi(f.med), mi(f.max)]), {size: 7.8});
    P.h2("Ponte EV → valor do patrimônio"); P.table([{t: "Item", w: .7}, {t: "R$ mi", w: .3}], [["Valor da empresa (EV)", mi(va.ponte.ev)], ...va.ponte.grupos.map(([g, v]) => [`(−) ${g}`, mi(v)]), ["Valor do patrimônio (equity)", mi(va.ponte.equity)]], {size: 8});
    if (va.alertas.length){ P.h2("Alertas"); va.alertas.forEach(t => P.para("• " + t, {size: 8.5, color: [170, 60, 40]})); }
    P.para("Ressalvas: valuation indicativo a partir das demonstrações e dos parâmetros informados, com fonte e data. Não é laudo de avaliação nem recomendação de investimento. Comparáveis e parâmetros de mercado devem ser atualizados na data do uso.", {size: 7.5, color: MUT});
    rptSave(P.out("Valuation", `${cli.nome} · relatório de valuation`, false), nomeArq("pdf"), "application/pdf").then(() => toast("Relatório de valuation gerado")).catch(() => {}); }

  function ppt(H, C){ if (typeof ktPptx !== "function"){ toast("Gerador de PowerPoint indisponível nesta versão"); return; }
    const cli = CLI(), va = C.va, NAVY = "011F4B", VERDE = "2E9E5B", OURO = "D4A72C", MUT = "5A6578", S = [];
    const frame = (t, sub) => [{x: 0, y: 0, w: 13.333, h: .12, f: VERDE}, {x: .6, y: .32, w: 12, h: .7, p: [{t, s: 28, b: true, c: NAVY}]}, ...(sub ? [{x: .6, y: .98, w: 12, h: .4, p: [{t: sub, s: 13, c: MUT}]}] : []),
      {x: .6, y: 7.0, w: 10, h: .35, p: [{t: `KinseyTec – Valuation · ${cli.nome} · Confidencial`, s: 9, c: MUT}]}, {x: 11.7, y: 7.0, w: 1.05, h: .35, al: "r", p: [{t: String(S.length + 1), s: 9, c: MUT}]}];
    const tabela = (sh, cab, linhas, y0, ws) => { let x = .6; cab.forEach((t, i) => { sh.push({x, y: y0, w: ws[i], h: .38, f: NAVY, p: [{t, s: 11, b: true, c: "FFFFFF"}]}); x += ws[i]; });
      linhas.forEach((L, k) => { let x2 = .6; L.forEach((t, i) => { sh.push({x: x2, y: y0 + .4 + k * .36, w: ws[i], h: .36, f: k % 2 ? "FFFFFF" : "F1F6F3", p: [{t: String(t), s: 10.5, c: "1B2433"}]}); x2 += ws[i]; }); }); };
    S.push({bg: NAVY, sh: [{x: .8, y: 1.3, w: 11, h: .5, p: [{t: "KinseyTec – Valuation", s: 20, b: true, c: "7BC67E"}]}, {x: .8, y: 2.0, w: 11.5, h: 1.2, p: [{t: "Relatório de valuation", s: 42, b: true, c: "FFFFFF"}]},
      {x: .8, y: 3.4, w: 11.5, h: .6, p: [{t: "Fluxo de caixa descontado comparado aos múltiplos de mercado", s: 18, c: "C9D6EA"}]},
      {x: .8, y: 4.6, w: 11.5, h: 1.3, p: [{t: cli.nome, s: 22, b: true, c: "FFFFFF"}, {t: `Data-base ${va.nb.db} · ${new Date().toLocaleDateString("pt-BR")}`, s: 13, c: "C9D6EA", sb: 400}]}, {x: .8, y: 6.7, w: 11.5, h: .4, p: [{t: "CONFIDENCIAL · KinseyTec, uma empresa do Grupo Kinsey BR", s: 10, b: true, c: "7BC67E"}]}]});
    const s1 = frame("Resumo do valuation", `Data-base ${va.nb.db} · WACC ${pc(va.W.wacc)}`);
    [[`R$ ${mi(C.fcd.c)} mi`, "EV pelo fluxo de caixa", VERDE], [va.mult?.evPorEbitda ? `R$ ${mi(va.mult.evPorEbitda.med)} mi` : "—", "EV por múltiplos (mediana)", "0473C3"], [xx(va.fx.c.multEbitda), "EV/EBITDA implícito", NAVY], [`R$ ${mi(va.ponte.equity)} mi`, "Valor do patrimônio", OURO]]
      .forEach(([n, l, c], i) => s1.push({x: .6 + i * 3.08, y: 1.6, w: 2.9, h: 1.5, f: "F1F6F3", round: true, p: [{t: n, s: 26, b: true, c}, {t: l, s: 12, c: MUT}]}));
    s1.push({x: .6, y: 3.4, w: 12, h: 1.2, f: C.veredito === "ok" ? "E6F4EA" : C.veredito === "sem" ? "EEF1F5" : "FDECEA", round: true, p: [{t: C.veredito === "ok" ? "Dentro do mercado" : C.veredito === "sem" ? "Sem comparáveis" : "Atenção: fora da faixa de mercado", s: 15, b: true, c: C.veredito === "ok" ? VERDE : C.veredito === "sem" ? MUT : "C62828"}, {t: C.txt, s: 12, c: "1B2433"}]});
    s1.push({x: .6, y: 4.9, w: 12, h: 1.9, p: [{t: "Destaques", s: 14, b: true, c: NAVY}, ...H.com.slice(0, 4).map(t => ({t: "• " + t, s: 12, sb: 200}))]}); S.push({sh: s1});
    const s2 = frame("Histórico dos exercícios", "R$ mi · balancetes importados na Base inicial"); tabela(s2, ["Exercício", "Receita líq.", "Cresc.", "EBITDA", "Margem", "Lucro líq.", "Dív. líq.", "DL/EBITDA"], H.R.slice(-4).map(r => [r.db, mi(r.rl), pc(r.cresc), mi(r.ebitda), pc(r.mE), mi(r.ll), mi(r.dl), xx(r.dlE)]), 1.6, [1.5, 1.5, 1.3, 1.5, 1.3, 1.5, 1.6, 1.8]); S.push({sh: s2});
    const s3 = frame("Premissas e WACC", "Parâmetros de mercado sempre com fonte e data"); tabela(s3, ["Parâmetro", "Valor", "Fonte"], premissas(va), 1.6, [4.2, 1.8, 6]); S.push({sh: s3});
    const s4 = frame("Projeção do fluxo de caixa", `R$ mi · VP dos fluxos ${mi(va.fx.c.vp)} + perpetuidade ${mi(va.fx.c.vtv)} (${pc(va.fx.c.pesoTV)} do EV)`); tabela(s4, ["Ano", "Receita líq.", "EBITDA", "Margem", "IR/CS", "Capex", "Δ Giro", "Fluxo livre"], va.fx.c.anos.map(a => [a.y, mi(a.rl), mi(a.eb), pc(a.mg), mi(a.ir), mi(a.capex), mi(a.dncg), mi(a.fcl)]), 1.6, [1.2, 1.6, 1.5, 1.3, 1.5, 1.5, 1.5, 1.9]); S.push({sh: s4});
    const comp = (dfin().val?.comp || []).filter(c => c.nome).slice(0, 10), s5 = frame("Comparáveis e múltiplos", va.mult?.evEbitda ? `EV/EBITDA p25 ${xx(va.mult.evEbitda.p25)} · mediana ${xx(va.mult.evEbitda.med)} · p75 ${xx(va.mult.evEbitda.p75)}` : "Sem comparáveis com números e fonte");
    tabela(s5, ["Empresa", "EV (R$ mi)", "EBITDA (R$ mi)", "Fonte e data"], comp.map(c => [c.nome, c.ev || "—", c.ebitda || "—", `${c.fonte || "sem fonte"}${c.data ? " · " + c.data : ""}`]), 1.6, [4, 1.8, 1.9, 4.3]); S.push({sh: s5});
    /* campo de futebol com formas */
    const s6 = frame("Fluxo de caixa × múltiplos", "Faixas de valor da empresa (R$ mi); traço = valor central"), lo = Math.min(...C.fx.map(f => f.min)) * .85, hi = Math.max(...C.fx.map(f => f.max)) * 1.1, X = v => 4.2 + (v - lo) / (hi - lo) * 8.4;
    C.fx.forEach((f, i) => { const y = 1.8 + i * 1.1, cor = f.cor.replace("#", ""); s6.push({x: .6, y, w: 3.5, h: .55, p: [{t: f.rot.split(" (")[0], s: 12, b: true, c: NAVY}]}, {x: X(f.min), y, w: Math.max(.08, X(f.max) - X(f.min)), h: .5, f: cor, round: true, p: []},
      {x: X(f.med) - .02, y: y - .08, w: .05, h: .66, f: "1B2433", p: []}, {x: X(f.min) - .4, y: y + .52, w: 1.2, h: .3, p: [{t: mi(f.min), s: 10, c: MUT}]}, {x: X(f.max) - .8, y: y + .52, w: 1.2, h: .3, al: "r", p: [{t: mi(f.max), s: 10, c: MUT}]}); });
    s6.push({x: .6, y: 1.8 + C.fx.length * 1.1 + .3, w: 12, h: 1, p: [{t: C.txt, s: 13, c: C.veredito === "ok" ? VERDE : C.veredito === "sem" ? MUT : "C62828", b: true}]}); S.push({sh: s6});
    const s7 = frame("Do valor da empresa ao valor do patrimônio", "Ponte EV → equity"); tabela(s7, ["Item", "R$ mi"], [["Valor da empresa (EV)", mi(va.ponte.ev)], ...va.ponte.grupos.map(([g, v]) => [`(−) ${g}`, mi(v)]), ["Valor do patrimônio (equity)", mi(va.ponte.equity)]], 1.6, [8, 4]);
    s7.push({x: .6, y: 5.3, w: 12, h: 1.5, p: [{t: "Alertas e ressalvas", s: 13, b: true, c: NAVY}, ...va.alertas.slice(0, 3).map(t => ({t: "• " + t, s: 11, c: "C62828"})), {t: "Valuation indicativo; não é laudo de avaliação nem recomendação de investimento.", s: 10, c: MUT, sb: 200}]}); S.push({sh: s7});
    rptSave(ktPptx(S, `Valuation · ${cli.nome}`), nomeArq("pptx"), "application/vnd.openxmlformats-officedocument.presentationml.presentation").then(() => toast("Apresentação gerada")).catch(() => {}); }

  ESGC.aba({id: "valres", nome: "Resumo e relatório", ordem: 5.4, render});
  { const V = ESGC.FLAGS.find(f => f[0] === "val"); if (V && !V[3].includes("valres")) V[3].unshift("valres"); }
  const st = document.createElement("style");
  st.textContent = `.vr-fonte{display:flex;flex-direction:column;gap:4px;font-size:13px}.vr-fonte .vr-ok,.vr-fonte .vr-pend{font-weight:800;font-size:12px;letter-spacing:.04em;text-transform:uppercase}.vr-ok{color:var(--ok)}.vr-pend{color:var(--warn)}
    .vr-com{margin:0;padding-left:18px;font-size:13px;display:flex;flex-direction:column;gap:3px}
    .vr-campo{width:100%;max-width:720px;background:radial-gradient(120% 100% at 80% 0%,#124a3a 0%,#08261E 70%);border-radius:12px;border:1px solid rgba(166,226,196,.25)}.vr-r{font:700 11px Montserrat,Arial;fill:#E6E8EC}.vr-v{font:10px Montserrat,Arial;fill:#A6C2B5}
    .vr-ver{border-radius:10px;padding:9px 12px;font-size:13.5px;font-weight:600;border:1px solid var(--line)}.vr-ok,.vr-ver.vr-ok{border-color:var(--ok)}.vr-ver.vr-ok{background:rgba(61,220,151,.10)}.vr-ver.vr-atencao{border-color:var(--warn);background:rgba(242,179,61,.10)}
    .vr-ver.vr-fora{border:2px solid #FF4D4F;background:rgba(229,72,77,.14);animation:mt-borda 1.1s ease-in-out infinite}`;
  document.head.appendChild(st);
  return {historico, comparar, pdf: () => pdf(historico(), comparar()), ppt: () => ppt(historico(), comparar())};
})();
window.ESGC_VALREL = ESGC_VALREL;
