/* ================= REFORMA TRIBUTÁRIA · IRPJ E CSLL: LUCRO PRESUMIDO × LUCRO REAL E A TRANSIÇÃO ATÉ 2033 =================
   Aba "9. IRPJ e CSLL" da ficha e Excel na aba Relatórios. Com a ECD, os balancetes e a ECF importados:
   - por exercício (até os 3 últimos): lucro presumido (receita × presunção do segmento, IRPJ 15% + adicional 10% acima
     de R$ 240 mil/ano, CSLL 9%) e lucro real (LAIR + adições − exclusões − compensação de prejuízo limitada a 30%);
   - LALUR/LACS: adições, exclusões e compensações da parte A (registros M300/M350 da ECF) e saldo de prejuízo da parte B
     (M500); sem a ECF, o cálculo sai automático pelo balancete e a memória fica pendente;
   - comparação entre os regimes (economia de um sobre o outro) e a transição de 2026 a 2033: no lucro real, o efeito da
     reforma no resultado; no presumido, a receita bruta sem os tributos que hoje vão embutidos no preço (CBS e IBS são
     cobrados por fora) e o acréscimo de 10% na presunção sobre a receita acima de R$ 5 milhões (LC 224/2025, a confirmar);
   - Excel com fórmulas (Premissas, Exercícios, Transição) para apuração e revisão do consultor.
   Pré-cálculo para revisão: não substitui a apuração oficial nem a ECF. */
if (window.KT_RT && window.RT_BASE) (() => {
  const B = RT_BASE, R_ = KT_RT, mi = v => KT_DD.mi(v), miP = R_.miP, pcs = R_.pcs;
  const ehSup = e => !!(e && e.nivel), parP = e => (ehSup(e) ? e.rt?.p : e.p) || {}, ctDe = e => ehSup(e) ? e.rt?.contabil : e.contabil, lalDe = e => (ehSup(e) ? e.rt?.lalur : e.lalur) || {};
  const nb = v => { const s = String(v ?? "").trim(); if (!s) return 0; const x = parseFloat(s.replace(/\./g, "").replace(",", ".")); return isFinite(x) ? x : 0; };
  /* LALUR/LACS da ECF: parte A (M300 IRPJ, M350 CSLL) e parte B (M500) */
  function lerLalur(t){ const o = {irpj:{ad:0, ex:0, comp:0}, csll:{ad:0, ex:0, comp:0}, prejIrpj:0, baseNegCsll:0, ano:null, n:0};
    for (const ln of String(t).split(/\r?\n/)){ if (ln[0] !== "|") continue; const r = ln.split("|").slice(1);
      if (r[0] === "0000"){ const d = r.find(x => /^\d{8}$/.test(x || "")); if (d) o.ano = +d.slice(4, 8); }
      if (r[0] === "M300" || r[0] === "M350"){ const tp = (r[3] || "").trim().toUpperCase(), v = nb(r[5]), k = r[0] === "M300" ? "irpj" : "csll"; o.n++;
        if (tp === "A") o[k].ad += v; else if (tp === "E") o[k].ex += v; else if (tp === "P") o[k].comp += v; }
      if (r[0] === "M500"){ const trib = (r[2] || "").trim().toUpperCase(), sd = nb(r[9]); if (trib === "I") o.prejIrpj += sd; else if (trib === "C") o.baseNegCsll += sd; o.n++; } }
    return o.n ? o : null; }
  /* ---------- regra do acréscimo na presunção (parametrizável; só sócio altera) ---------- */
  const CFR = "reforma_tributaria", docCfg = () => S.config?.[CFR] || {};
  const REGRA_PADRAO = {pct:10, pct2:20, inicio2:2027, mesCs2:3, modo:"rel", lim:5e6, inicio:2026, ativ:"todas", norma:"LC 224/2025, alterada pela LC 239/2026 (publicada em 24/11/2026)"};
  /* LC 239/2026: acréscimo de 10% em 2026; 20% no IRPJ a partir de 1º/1/2027 e na CSLL a partir de 1º/3/2027 (noventena). Em 2027, a CSLL usa a média do ano. */
  const pctAno = (rg, y, cs) => { const p2 = rg.pct2 ?? rg.pct, i2 = rg.inicio2 || 9999; if (y < rg.inicio) return 0; if (y < i2) return rg.pct; if (y > i2 || !cs) return p2; const m = Math.min(12, Math.max(1, rg.mesCs2 || 1)); return (rg.pct * (m - 1) + p2 * (13 - m)) / 12; };
  const regra = () => { const c = docCfg().irRegra || {}, r = {...REGRA_PADRAO, ...c}; if (!c.pct2 && /informar o número/.test(c.norma || "")) r.norma = REGRA_PADRAO.norma; return r; };
  /* presunção efetiva: sobre a parte da receita acima do limite, a presunção sobe pct (relativo: ×1,10; ou em pontos: +10 p.p.) */
  const presEf = (pres, share, rg, serv, pc) => { if (rg.ativ === "servicos" && !serv) return pres; const a = (pc ?? rg.pct) / 100; return rg.modo === "pp" ? pres + share * a : pres * (1 + share * a); };
  const ATIV = [["com", "Comércio e indústria", .08, .12, 0], ["serv", "Serviços em geral", .32, .32, 1], ["hosp", "Serviços hospitalares", .08, .12, 1], ["tcarga", "Transporte de cargas", .08, .12, 1], ["tpass", "Transporte de passageiros", .16, .12, 1], ["comb", "Revenda de combustíveis", .016, .12, 0]];

  /* ---------- modelos zerados com fórmulas (para o consultor) ---------- */
  const T_ = v => ({v, s:"t"}), H_ = v => ({v, s:"h"}), I_ = v => ({v:Math.round((+v || 0) * 100) / 100, s:"i"}), P_ = v => ({v:+(+v || 0).toFixed(6), s:"ip"}), F_ = f => ({f, s:"n"});
  const PAR = "Parâmetros", rp = k => `'${PAR}'!$B$${k}`;
  function parametros(){ const rg = regra(); const L = [[T_("Parâmetros da apuração")], ["Células em azul são entradas. Revise a regra do acréscimo conforme a norma vigente."], [], [H_("Item"), H_("Valor"), H_("Observação")],
      ["Alíquota do IRPJ", P_(.15), "Lei 9.249/1995"], ["Adicional do IRPJ", P_(.10), "sobre a base acima do limite"], ["Limite do adicional por trimestre", I_(60000), "R$ 20 mil por mês"], ["Limite do adicional no ano", I_(240000), "lucro real anual"], ["Alíquota da CSLL", P_(.09), "Lei 7.689/1988"], ["Limite de compensação de prejuízo e base negativa", P_(.30), "Lei 9.065/1995"],
      ["Acréscimo na presunção", P_(rg.pct / 100), `${rg.norma}: ${rg.pct}% até ${rg.inicio2 - 1}; ${rg.pct2}% no IRPJ a partir de 1º/1/${rg.inicio2} e na CSLL a partir de 1º/${rg.mesCs2}/${rg.inicio2}. Ajuste para o ano da apuração.`], ["Modo do acréscimo (1 = sobre a presunção; 2 = pontos percentuais)", I_(rg.modo === "pp" ? 2 : 1), "conforme a norma"], ["Limite anual de receita para o acréscimo", I_(rg.lim), "o acréscimo vale sobre a parte acima do limite"], ["Ano de início do acréscimo", I_(rg.inicio), ""],
      [], [H_("Atividade"), H_("Presunção IRPJ"), H_("Presunção CSLL"), H_("Acréscimo se aplica (1/0)")]];
    ATIV.forEach(([k, n, ir, cs, sv]) => L.push([n, P_(ir), P_(cs), I_(rg.ativ === "servicos" ? sv : 1)]));
    return L; } /* atividades nas linhas 17 a 22 */
  async function modeloLP(nome){ const C = ["B", "C", "D", "E"], an = "$B$3";
    const ap = [[T_("Memória de cálculo · Lucro presumido")], ["Empresa", nome || ""], ["Ano-calendário", I_(new Date().getFullYear())], ["KINSEYTEC-MODELO-LP", "não altere esta linha (usada na importação)"], [], [H_("Item"), H_("1º trimestre"), H_("2º trimestre"), H_("3º trimestre"), H_("4º trimestre"), H_("Ano")]];
    ATIV.forEach(([k, n], i) => ap.push([`Receita · ${n}`, ...C.map(() => I_(0)), F_(`SUM(B${7 + i}:E${7 + i})`)]));     /* 7 a 12 */
    ap.push(["Outras receitas e ganhos (100%)", ...C.map(() => I_(0)), F_("SUM(B13:E13)")]);                              /* 13 */
    ap.push(["Receita bruta das atividades", ...C.map(c => F_(`SUM(${c}7:${c}12)`)), F_("SUM(B14:E14)")]);                /* 14 */
    ap.push(["Receita acumulada no ano", ...C.map((c, i) => F_(i ? `${C[i - 1]}15+${c}14` : `${c}14`)), F_("E15")]);       /* 15 */
    ap.push(["Parte da receita acima do limite (%)", ...C.map((c, i) => F_(`IF(AND(${an}>=${rp(14)},${c}14>0),MIN(1,MAX(0,${c}15-MAX(${rp(13)},${i ? C[i - 1] + "15" : "0"}))/${c}14),0)`)), ""]); /* 16 */
    const base = (c, col) => ATIV.map((a, i) => `${c}${7 + i}*IF(${rp(12)}=2,'${PAR}'!${col}${17 + i}+${c}16*${rp(11)}*'${PAR}'!$D$${17 + i},'${PAR}'!${col}${17 + i}*(1+${c}16*${rp(11)}*'${PAR}'!$D$${17 + i}))`).join("+");
    ap.push(["Base de cálculo do IRPJ", ...C.map(c => F_(`${base(c, "$B")}+${c}13`)), F_("SUM(B17:E17)")]);              /* 17 */
    ap.push(["Base de cálculo da CSLL", ...C.map(c => F_(`${base(c, "$C")}+${c}13`)), F_("SUM(B18:E18)")]);              /* 18 */
    ap.push(["IRPJ (15%)", ...C.map(c => F_(`${c}17*${rp(5)}`)), F_("SUM(B19:E19)")]);                                    /* 19 */
    ap.push(["Adicional do IRPJ (10%)", ...C.map(c => F_(`MAX(0,${c}17-${rp(7)})*${rp(6)}`)), F_("SUM(B20:E20)")]);       /* 20 */
    ap.push(["CSLL (9%)", ...C.map(c => F_(`${c}18*${rp(9)}`)), F_("SUM(B21:E21)")]);                                       /* 21 */
    ap.push(["(−) Retenções na fonte (IRRF, CSRF)", ...C.map(() => I_(0)), F_("SUM(B22:E22)")]);                          /* 22 */
    ap.push(["IRPJ + CSLL a pagar", ...C.map(c => F_(`${c}19+${c}20+${c}21-${c}22`)), F_("SUM(B23:E23)")]);              /* 23 */
    const ins = [[T_("Como usar")], ["1. Preencha o ano e as receitas por atividade em cada trimestre (células em azul)."], ["2. Confira em Parâmetros as presunções e a regra do acréscimo de 10% (norma, modo, limite e início)."], ["3. As bases, o IRPJ, o adicional e a CSLL são calculados pelas fórmulas."], ["4. Salve e importe no sistema: ficha da empresa → IRPJ e CSLL → Importar memória, ou aba Relatórios."], ["Pré-cálculo para revisão (WP); não substitui a ECF."]];
    await rptSave(KT_XLSX.gerar([{nome:"Apuração", larguras:[52, 16, 16, 16, 16, 18], linhas:ap}, {nome:PAR, larguras:[58, 16, 16, 24], linhas:parametros()}, {nome:"Como usar", larguras:[110], linhas:ins}]), `Kinsey_modelo_lucro_presumido${nome ? "_" + arqN(nome) : ""}.xlsx`, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"); }
  async function modeloLR(nome){ const ap = [[T_("Memória de cálculo · Lucro real (LALUR e LACS)")], ["Empresa", nome || ""], ["Ano-calendário", I_(new Date().getFullYear())], ["KINSEYTEC-MODELO-LR", "não altere esta linha (usada na importação)"], [], [H_("Parte A · IRPJ (LALUR)"), H_("Valor"), H_("Histórico")],
      ["Lucro líquido antes do IRPJ e da CSLL (LAIR)", I_(0), "DRE"], ["Adições", "", ""]];                                                                      /* 7, 8 */
    for (let i = 1; i <= 10; i++) ap.push([`Adição ${i} (descreva)`, I_(0), ""]);                                                                             /* 9 a 18 */
    ap.push(["Total de adições", F_("SUM(B9:B18)"), ""], ["Exclusões", "", ""]);                                                                              /* 19, 20 */
    for (let i = 1; i <= 10; i++) ap.push([`Exclusão ${i} (descreva)`, I_(0), ""]);                                                                           /* 21 a 30 */
    ap.push(["Total de exclusões", F_("SUM(B21:B30)"), ""], ["Lucro real antes da compensação", F_("B7+B19-B31"), ""], ["Saldo de prejuízo fiscal a compensar (parte B)", I_(0), "parte B"],     /* 31-33 */
      ["Compensação de prejuízo (limite de 30%)", F_(`MIN(B33,MAX(0,B32)*${rp(10)})`), ""], ["Lucro real", F_("B32-B34"), ""], ["IRPJ (15%)", F_(`MAX(0,B35)*${rp(5)}`), ""], ["Adicional do IRPJ (10%)", F_(`MAX(0,B35-${rp(8)})*${rp(6)}`), ""],   /* 34-37 */
      ["(−) Incentivos, retenções e estimativas pagas", I_(0), ""], ["IRPJ a pagar", F_("B36+B37-B38"), ""], [], [H_("Parte A · CSLL (LACS)"), H_("Valor"), H_("Histórico")],          /* 38-41 */
      ["Adições à base da CSLL", I_(0), ""], ["Exclusões da base da CSLL", I_(0), ""], ["Base antes da compensação", F_("B7+B42-B43"), ""], ["Saldo de base negativa da CSLL (parte B)", I_(0), "parte B"],   /* 42-45 */
      ["Compensação de base negativa (limite de 30%)", F_(`MIN(B45,MAX(0,B44)*${rp(10)})`), ""], ["Base de cálculo da CSLL", F_("B44-B46"), ""], ["CSLL (9%)", F_(`MAX(0,B47)*${rp(9)}`), ""], ["(−) Retenções e estimativas pagas", I_(0), ""], ["CSLL a pagar", F_("B48-B49"), ""]);  /* 46-50 */
    const pb = [[T_("Parte B · controle de valores para períodos futuros")], [], [H_("Conta"), H_("Saldo inicial"), H_("Constituição no período"), H_("Baixa/compensação"), H_("Saldo final")],
      ["Prejuízo fiscal (IRPJ)", F_("LALUR!B33"), F_("IF(LALUR!B32<0,-LALUR!B32,0)"), F_("LALUR!B34"), F_("B4+C4-D4")], ["Base negativa (CSLL)", F_("LALUR!B45"), F_("IF(LALUR!B44<0,-LALUR!B44,0)"), F_("LALUR!B46"), F_("B5+C5-D5")],
      ["Outros valores (descreva)", I_(0), I_(0), I_(0), F_("B6+C6-D6")]];
    const ins = [[T_("Como usar")], ["1. Preencha o ano, o LAIR, as adições e exclusões (com histórico) e os saldos da parte B (células em azul)."], ["2. A compensação respeita o limite de 30%; IRPJ, adicional e CSLL saem das fórmulas."], ["3. A parte B mostra os saldos finais para o próximo período."], ["4. Salve e importe no sistema: ficha da empresa → IRPJ e CSLL → Importar memória, ou aba Relatórios."], ["Pré-cálculo para revisão (WP); não substitui a ECF."]];
    await rptSave(KT_XLSX.gerar([{nome:"LALUR", larguras:[56, 18, 40], linhas:ap}, {nome:"Parte B", larguras:[40, 18, 22, 20, 18], linhas:pb}, {nome:PAR, larguras:[58, 16, 16, 24], linhas:parametros()}, {nome:"Como usar", larguras:[110], linhas:ins}]), `Kinsey_modelo_lucro_real_LALUR${nome ? "_" + arqN(nome) : ""}.xlsx`, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"); }
  const arqN = n => String(n).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/^EXEMPLO /, "").replace(/[^\w]+/g, "_").slice(0, 40);

  /* ---------- importar a memória preenchida (primeira aba do modelo) ---------- */
  const nv = v => { const s = String(v ?? "").trim(); if (!s) return 0; const x = /,\d{1,2}$/.test(s) ? parseFloat(s.replace(/\./g, "").replace(",", ".")) : parseFloat(s); return isFinite(x) ? x : 0; };
  function lerModelo(rows){ const txt = rows.map(r => (r || []).join("|")).join("\n"); const lp = /KINSEYTEC-MODELO-LP/.test(txt), lr = /KINSEYTEC-MODELO-LR/.test(txt); if (!lp && !lr) return null;
    const lin = re => rows.find(r => re.test(String(r?.[0] || ""))) || [], ano = Math.round(nv(lin(/^Ano-calend/i)[1])) || null;
    if (lr){ const val = re => nv(lin(re)[1]), soma = (a, b) => { const i = rows.findIndex(r => a.test(String(r?.[0] || ""))), j = rows.findIndex(r => b.test(String(r?.[0] || ""))); return i >= 0 && j > i ? rows.slice(i + 1, j).reduce((s, r) => s + nv(r?.[1]), 0) : 0; };
      return {tipo:"real", ano, lair:val(/^Lucro líquido antes/i), lalur:{irpj:{ad:soma(/^Adições$/i, /^Total de adições/i), ex:soma(/^Exclusões$/i, /^Total de exclusões/i), comp:0}, csll:{ad:val(/^Adições à base da CSLL/i), ex:val(/^Exclusões da base da CSLL/i), comp:0}, prejIrpj:val(/^Saldo de prejuízo fiscal/i), baseNegCsll:val(/^Saldo de base negativa/i), ano, n:1, origem:"memória importada (modelo Kinsey)"}}; }
    const rec = {}; ATIV.forEach(([k, n]) => { const r = lin(new RegExp("^Receita · " + n.replace(/[()]/g, "."), "i")); rec[k] = [1, 2, 3, 4].reduce((s, c) => s + nv(r[c]), 0); });
    const out = [1, 2, 3, 4].reduce((s, c) => s + nv(lin(/^Outras receitas e ganhos/i)[c]), 0), ret = [1, 2, 3, 4].reduce((s, c) => s + nv(lin(/^\(−\) Retenções na fonte/i)[c]), 0);
    return {tipo:"presumido", ano, rec, outras:out, ret}; }
  async function importar(file, x, salvar){ const buf = await file.arrayBuffer(), rows = /\.csv$/i.test(file.name) ? String(new TextDecoder().decode(buf)).split(/\r?\n/).map(l => l.split(/[;\t,]/)) : await IMP.lerXLSX(buf), M = lerModelo(rows);
    if (!M) throw new Error("A planilha não é um modelo Kinsey de lucro real ou presumido (baixe o modelo na aba Relatórios).");
    if (!M.ano) throw new Error("Informe o ano-calendário na planilha.");
    const e = x.e, tg = x.k === "t", patch = {};
    if (M.tipo === "real"){ patch.lalur = {...((tg ? e.rt?.lalur : e.lalur) || {}), [M.ano]:M.lalur}; patch.p = {[`irLair${M.ano}`]:M.lair}; }
    else patch.p = {[`irLp${M.ano}`]:JSON.stringify({rec:M.rec, outras:M.outras, ret:M.ret})};
    const docs = [...((tg ? e.rt?.docs : e.docs) || []), {nome:file.name, cat:"memoria_irpj", tipo:`Memória de cálculo · lucro ${M.tipo} ${M.ano}`, rel:"importante", resumo:M.tipo === "real" ? `LAIR ${KT_DD.mi(M.lair)} · adições ${KT_DD.mi(M.lalur.irpj.ad)} · exclusões ${KT_DD.mi(M.lalur.irpj.ex)}` : `receita ${KT_DD.mi(Object.values(M.rec).reduce((a, b) => a + b, 0))}`, em:new Date().toISOString().slice(0, 10)}];
    patch.docs = docs.slice(-200); await salvar(patch); return M; }

  /* presunção pelo segmento (IRPJ, CSLL) */
  const presuncao = R => { const s = R.p.seg?.id || ""; return /prof|serv|tel|edu|fin/.test(s) ? {ir:.32, cs:.32, serv:1, fonte:"serviços (32%)"} : /saude|hosp/.test(s) ? {ir:.08, cs:.12, serv:1, fonte:"serviços hospitalares (8% e 12%)"} : {ir:.08, cs:.12, serv:0, fonte:"comércio e indústria (8% e 12%)"}; };
  const irpj = base => Math.max(0, base) * .15 + Math.max(0, base - 240000) * .10, csll = base => Math.max(0, base) * .09;
  function presumido(rb, P, y, lc224, mix){ const rg = regra(), on = lc224 && y >= rg.inicio, tot = mix ? Object.values(mix.rec).reduce((a, b) => a + b, 0) : rb, share = on && tot > 0 ? Math.max(0, tot - rg.lim) / tot : 0;
    const pI = pctAno(rg, y, false), pC = pctAno(rg, y, true); let bIr, bCs; if (mix){ bIr = mix.outras || 0; bCs = mix.outras || 0; ATIV.forEach(([k, n, ir, cs, sv]) => { const v = mix.rec[k] || 0; bIr += v * presEf(ir, share, rg, sv, pI); bCs += v * presEf(cs, share, rg, sv, pC); }); }
    else { bIr = rb * presEf(P.ir, share, rg, P.serv, pI); bCs = rb * presEf(P.cs, share, rg, P.serv, pC); }
    return {bIr, bCs, ir:irpj(bIr), cs:csll(bCs), tot:irpj(bIr) + csll(bCs) - (mix?.ret || 0)}; }
  function real(lair, L, prej){ const lrA = lair + (L?.irpj.ad || 0) - (L?.irpj.ex || 0), comp = Math.min(Math.max(0, prej || 0), Math.max(0, lrA) * .3), lr = lrA - comp, bc = lair + (L?.csll.ad || 0) - (L?.csll.ex || 0) - Math.min(Math.max(0, L?.baseNegCsll || 0), Math.max(0, lair + (L?.csll.ad || 0) - (L?.csll.ex || 0)) * .3);
    return {lrA, comp, lr, bc, ir:irpj(lr), cs:csll(bc), tot:irpj(lr) + csll(bc)}; }
  function calcular(e, R){ R = R || R_.simular(e); const ct = ctDe(e), P = parP(e), PR = presuncao(R), lc224 = P.irLc224 !== "nao", regime = /presumido/i.test(R.p.reg) ? "presumido" : "real", LA = lalDe(e);
    const FIN = window.KT_RTFIN ? KT_RTFIN.premissas(e, R) : {cresc:.02}, H = window.KT_RTFIN ? KT_RTFIN.historico(e) : [];
    const anos = H.length ? H.slice(-3) : (ct?.recBruta ? [{ano:+String(ct.fim || "").slice(0, 4) || 2025, rb:ct.recBruta, eb:ct.ebitda}] : [{ano:2025, rb:R.p.rb || 0, eb:R.p.b?.eb ?? (R.p.rb || 0) * .12}]);
    const lairDe = h => { const man = +P[`irLair${h.ano}`]; if (P[`irLair${h.ano}`] !== undefined && P[`irLair${h.ano}`] !== "" && isFinite(man)) return {v:man, fonte:"informado"}; if (ct?.lair != null && String(ct.fim || "").startsWith(String(h.ano))) return {v:ct.lair, fonte:"balancete (LAIR)"}; return {v:(h.eb ?? h.rb * .12) * .8, fonte:"estimado (80% do EBITDA)"}; };
    const mixDe = y => { try{ return P[`irLp${y}`] ? JSON.parse(P[`irLp${y}`]) : null; }catch(er){ return null; } };
    const exs = anos.map(h => { const L = LA[h.ano] || null, la = lairDe(h), mx = mixDe(h.ano), pre = presumido(mx ? Object.values(mx.rec).reduce((a, b) => a + b, 0) : h.rb, PR, h.ano, lc224, mx), re = real(la.v, L, L ? L.prejIrpj : +P.irPrej || 0);
      return {ano:h.ano, rb:h.rb, lair:la.v, lairFonte:la.fonte, L, pre, re, atual:regime === "presumido" ? pre : re, alt:regime === "presumido" ? re : pre}; });
    const base = exs[exs.length - 1], rb0 = base.rb, ult = R.anos;
    const pcAt = R.pcAt || 0, icAt = (R.icms || 0) + (R.iss || 0);
    const trans = B.ANOS.map((y, k) => { const f = Math.pow(1 + FIN.cresc, y - base.ano), T = B.TRANS[y], a = ult.find(z => z.y === y), rb = rb0 * f, sai = (y >= 2027 ? pcAt : 0) + icAt * (1 - T.ii), rbP = rb * (1 - Math.max(0, sai));
      const pre = presumido(rbP, PR, y, lc224), lair = base.lair * f + (a ? a.de * f : 0), re = real(lair, base.L, 0); return {y, rb, rbP, sai, lair, pre, re}; });
    const melhor = x => (x.rb || 0) > 78e6 ? "real" : x.pre.tot <= x.re.tot ? "presumido" : "real";
    return {regime, PR, lc224, exs, trans, melhor, R}; }
  /* pendências: últimos 3 exercícios, balancete e LALUR */
  function pendencias(e, C){ const ano = C.exs.length ? C.exs[C.exs.length - 1].ano : 2025, LA = lalDe(e), H = window.KT_RTFIN ? KT_RTFIN.historico(e) : [], L = [];
    for (let y = ano - 2; y <= ano; y++){ const temB = H.some(h => h.ano === y); L.push({y, item:"ECD ou balanço/balancete", ok:temB}); if (C.regime === "real") L.push({y, item:"ECF com LALUR/LACS (partes A e B)", ok:!!LA[y]}); else L.push({y, item:"Receita bruta por atividade (presunção)", ok:temB}); }
    return L; }

  /* ---------- tela ---------- */
  const kp = (l, v, s, c) => `<div class="dd-k"><span>${l}</span><b${c ? ` style="color:${c}"` : ""}>${v}</b>${s ? `<small>${s}</small>` : ""}</div>`;
  const tb = (h, L) => `<div class="tbl"><table><thead><tr>${h.map((c, i) => `<th${i ? ' class="dd-num"' : ""}>${c}</th>`).join("")}</tr></thead><tbody>${L.map(r => `<tr>${r.map((c, i) => `<td${i ? ' class="dd-num"' : ""}>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  function view(x, ed){ const soc = window.KT_RTCAD?.ehSocio ? KT_RTCAD.ehSocio() : true; const e = x.e, C = calcular(e, x.R), P = parP(e), U = C.exs[C.exs.length - 1], pend = pendencias(e, C), econ = U.alt.tot - U.atual.tot;
    return `<div class="card" style="display:flex;flex-direction:column;gap:12px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:flex-end"><div><div class="eyebrow">IRPJ e CSLL · lucro presumido × lucro real · exercícios e transição até 2033</div><h3 style="margin:2px 0 0">Imposto de renda e contribuição social</h3></div><button type="button" class="btn sm primary" id="rtir-xlsx">Memória IRPJ/CSLL (Excel)</button></div>
      <div class="dd-kpis">${kp("Regime atual", C.regime === "presumido" ? "Lucro presumido" : "Lucro real", `exercício ${U.ano}`)}${kp(`IRPJ + CSLL ${U.ano}`, miP(U.atual.tot), C.regime === "presumido" ? `presunção ${C.PR.fonte}` : `lucro real ${miP(U.re.lr)}`)}${kp(`No ${C.regime === "presumido" ? "lucro real" : "lucro presumido"}`, miP(U.alt.tot), econ < 0 ? `economia de ${miP(-econ)} ao ano` : `custaria ${miP(econ)} a mais`, econ < 0 ? "var(--ok)" : "")}${kp("Melhor regime em 2033", C.melhor(C.trans[C.trans.length - 1]) === "presumido" ? "Lucro presumido" : "Lucro real", "com a reforma")}</div>
      <h4 style="margin:4px 0 0">Exercícios</h4>
      ${tb(["Exercício", "Receita bruta", "LAIR", "Adições − exclusões (LALUR)", "Compensação", "Lucro real", "IRPJ + CSLL (real)", "Base presumida (IRPJ)", "IRPJ + CSLL (presumido)", "Base"], C.exs.map(z => [String(z.ano), mi(z.rb), mi(z.lair), z.L ? mi(z.L.irpj.ad - z.L.irpj.ex) : "—", mi(z.re.comp), mi(z.re.lr), mi(z.re.tot), mi(z.pre.bIr), mi(z.pre.tot), esc(z.L ? "ECF (LALUR)" : z.lairFonte)]))}
      <h4 style="margin:4px 0 0">Transição com a reforma (moeda constante)</h4>
      ${tb(["Ano", "Receita bruta", "Tributos que saem do preço", "Receita para a presunção", "LAIR com a reforma", "IRPJ + CSLL (presumido)", "IRPJ + CSLL (real)", "Melhor regime"], C.trans.map(z => [String(z.y), mi(z.rb), pcs(z.sai), mi(z.rbP), mi(z.lair), mi(z.pre.tot), mi(z.re.tot), C.melhor(z) === "presumido" ? "Presumido" : "Real"]))}
      <div class="card"><h4 style="margin:0 0 6px">Pendências da base de cálculo</h4><ul class="rt-l" style="font-size:13px;list-style:none;padding-left:0">${pend.map(p => `<li><b style="color:${p.ok ? "var(--ok)" : "var(--warn)"}">${p.ok ? "✓" : "○"}</b> ${p.y} · ${esc(p.item)} ${p.ok ? "" : '<span class="sub">pendente: cálculo automático pelo balancete até a importação</span>'}</li>`).join("")}</ul>
        <div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn sm" id="rtir-docs">Incluir documentos</button><label class="btn sm primary" style="cursor:pointer">Importar memória preenchida (Excel)<input type="file" id="rtir-imp" accept=".xlsx,.csv" hidden ${ed}></label><button type="button" class="btn sm" data-rtir-mod="lp">Modelo lucro presumido</button><button type="button" class="btn sm" data-rtir-mod="lr">Modelo lucro real (LALUR)</button></div></div>
      <details><summary style="cursor:pointer;font-weight:700;font-size:13px">Premissas e memória informada</summary><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;margin-top:8px">
        ${C.exs.map(z => `<label style="display:flex;flex-direction:column;gap:3px;font-size:12px"><span class="sub" style="margin:0">LAIR ${z.ano} (R$)</span><input type="number" data-rtir="irLair${z.ano}" value="${esc(P[`irLair${z.ano}`] ?? "")}" placeholder="${Math.round(z.lair)}" ${ed}></label>`).join("")}
        <label style="display:flex;flex-direction:column;gap:3px;font-size:12px"><span class="sub" style="margin:0">Prejuízo fiscal a compensar (R$, sem ECF)</span><input type="number" data-rtir="irPrej" value="${esc(P.irPrej ?? "")}" placeholder="0" ${ed}></label>
        <label style="display:flex;flex-direction:column;gap:3px;font-size:12px"><span class="sub" style="margin:0">Acréscimo na presunção (${esc(regra().pct + "% em " + regra().inicio + "; " + regra().pct2 + "% a partir de " + regra().inicio2 + " · " + regra().norma)})</span><select data-rtir="irLc224" ${ed}><option value="sim" ${C.lc224 ? "selected" : ""}>aplicar a partir de 2026</option><option value="nao" ${C.lc224 ? "" : "selected"}>não aplicar</option></select></label></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;margin-top:10px"><b style="grid-column:1/-1;font-size:12.5px">Regra do acréscimo na presunção (vale para todas as empresas; só sócio altera)</b>
          ${[["pct", "Acréscimo inicial (%)", regra().pct], ["inicio", "Ano de início", regra().inicio], ["pct2", "Acréscimo novo (%)", regra().pct2], ["inicio2", "Ano do acréscimo novo", regra().inicio2], ["mesCs2", "Mês de início na CSLL", regra().mesCs2], ["lim", "Limite anual de receita (R$)", regra().lim], ["norma", "Norma", regra().norma]].map(([k, l, v]) => `<label style="display:flex;flex-direction:column;gap:3px;font-size:12px"><span class="sub" style="margin:0">${l}</span><input data-rtir-regra="${k}" value="${esc(v)}" ${soc ? "" : "disabled"}></label>`).join("")}
          <label style="display:flex;flex-direction:column;gap:3px;font-size:12px"><span class="sub" style="margin:0">Modo</span><select data-rtir-regra="modo" ${soc ? "" : "disabled"}><option value="rel" ${regra().modo === "rel" ? "selected" : ""}>sobre a presunção (×1,10)</option><option value="pp" ${regra().modo === "pp" ? "selected" : ""}>pontos percentuais (+10 p.p.)</option></select></label>
          <label style="display:flex;flex-direction:column;gap:3px;font-size:12px"><span class="sub" style="margin:0">Atividades</span><select data-rtir-regra="ativ" ${soc ? "" : "disabled"}><option value="todas" ${regra().ativ === "todas" ? "selected" : ""}>todas</option><option value="servicos" ${regra().ativ === "servicos" ? "selected" : ""}>só prestação de serviços</option></select></label></div>
        <p class="sub" style="margin:6px 0 0;font-size:12px">Presunção: ${esc(C.PR.fonte)}. ${(x.R?.p?.rb || 0) > 78e6 ? "<b>Receita acima de R$ 78 milhões: lucro presumido vedado (Lei 9.718/1998, art. 13); a coluna do presumido é só referência.</b> " : ""}IRPJ 15% + adicional de 10% sobre a base acima de R$ 240 mil/ano; CSLL 9%; compensação de prejuízo limitada a 30% do lucro. Na transição, a receita para a presunção exclui os tributos que hoje vão embutidos no preço e deixam de existir (PIS/Cofins a partir de 2027; ICMS e ISS de 2029 a 2033), porque CBS e IBS são cobrados por fora. Pré-cálculo para revisão do consultor.</p></details></div>`; }
  function bind(h, x, salvar){ $$("[data-rtir]", h).forEach(i => i.onchange = () => salvar({p:{[i.dataset.rtir]:i.value}}));
    const b = $("#rtir-xlsx", h); if (b) b.onclick = () => xlsx(x).catch(er => { console.error(er); toast("Não foi possível gerar"); });
    const d = $("#rtir-docs", h); if (d) d.onclick = () => { S.rtFT = "docs"; KT_RTC.abrir(x.id); };
    const im = $("#rtir-imp", h); if (im) im.onchange = async () => { const f = im.files[0]; if (!f) return; try{ const M = await importar(f, x, salvar); toast(`Memória de lucro ${M.tipo} ${M.ano} importada`); }catch(er){ toast(er.message || "Não foi possível importar", 6000); } };
    $$("[data-rtir-mod]", h).forEach(b => b.onclick = () => (b.dataset.rtirMod === "lp" ? modeloLP(x.e.nome) : modeloLR(x.e.nome)).catch(er => { console.error(er); toast("Não foi possível gerar"); }));
    $$("[data-rtir-regra]", h).forEach(i => i.onchange = () => { const r = {...regra(), [i.dataset.rtirRegra]:["pct", "pct2", "inicio2", "mesCs2", "lim", "inicio"].includes(i.dataset.rtirRegra) ? +i.value : i.value}, o = {...(S.config[CFR] || {}), irRegra:r}; delete o.id; S.config[CFR] = o; Promise.resolve(Store.set("config", CFR, o)).then(() => KT_RTC.abrir(x.id)); }); }
  /* ---------- Excel com fórmulas ---------- */
  async function xlsx(x){ if (!window.KT_XLSX) return toast("Gerador de planilhas indisponível"); const e = x.e, C = calcular(e, x.R), nome = e.nome || x.nome;
    const T = v => ({v, s:"t"}), Hd = v => ({v, s:"h"}), In = v => ({v:Math.round((+v || 0) * 100) / 100, s:"i"}), Ip = v => ({v:+(+v || 0).toFixed(6), s:"ip"}), Fn = f => ({f, s:"n"});
    const PRm = "Premissas", r = k => `'${PRm}'!$B$${k}`;
    const pr = [[T(`IRPJ e CSLL · lucro presumido × lucro real · ${nome}`)], ["Kinsey BR · células em azul são entradas; as demais são fórmulas. Pré-cálculo para revisão do consultor."], [], [Hd("Premissa"), Hd("Valor"), Hd("Origem")],
      ["Presunção IRPJ", Ip(C.PR.ir), C.PR.fonte], ["Presunção CSLL", Ip(C.PR.cs), C.PR.fonte], ["Alíquota IRPJ", Ip(.15), "Lei 9.249/1995"], ["Adicional IRPJ", Ip(.10), "sobre a base acima do limite"], ["Limite anual do adicional", In(240000), "R$ 20 mil por mês"], ["Alíquota CSLL", Ip(.09), "Lei 7.689/1988"], ["Limite da compensação de prejuízo", Ip(.30), "Lei 9.065/1995"], ["Acréscimo na presunção", Ip(C.lc224 ? regra().pct / 100 : 0), `${regra().norma} · modo ${regra().modo === "pp" ? "pontos percentuais" : "sobre a presunção"}`], ["Limite de receita para o acréscimo", In(regra().lim), `a partir de ${regra().inicio} (proporcional por trimestre: R$ 1,25 milhão)`], ["Acréscimo na presunção a partir de " + regra().inicio2 + " (IRPJ)", Ip(C.lc224 ? regra().pct2 / 100 : 0), "LC 239/2026: IRPJ desde 1º/1"], ["Acréscimo na presunção em " + regra().inicio2 + " (CSLL, média do ano)", Ip(C.lc224 ? pctAno(regra(), regra().inicio2, true) / 100 : 0), "LC 239/2026: CSLL desde 1º/3 (noventena)"]];
    const ex = [[T("Exercícios: lucro real e lucro presumido")], [], [Hd("Item"), ...C.exs.map(z => Hd(String(z.ano)))]], col = i => String.fromCharCode(66 + i), ln = (rot, fn) => ex.push([rot, ...C.exs.map((z, i) => fn(col(i), z, i))]);
    ln("Receita bruta", (c, z) => In(z.rb));                                             /* 4 */
    ln("LAIR", (c, z) => In(z.lair));                                                    /* 5 */
    ln("Adições IRPJ (LALUR)", (c, z) => In(z.L?.irpj.ad || 0));                          /* 6 */
    ln("Exclusões IRPJ (LALUR)", (c, z) => In(z.L?.irpj.ex || 0));                        /* 7 */
    ln("Lucro antes da compensação", c => Fn(`${c}5+${c}6-${c}7`));                     /* 8 */
    ln("Saldo de prejuízo (parte B)", (c, z) => In(z.L ? z.L.prejIrpj : 0));              /* 9 */
    ln("Compensação (limitada a 30%)", c => Fn(`MIN(${c}9,MAX(0,${c}8)*${r(11)})`));      /* 10 */
    ln("Lucro real", c => Fn(`${c}8-${c}10`));                                           /* 11 */
    ln("IRPJ (real)", c => Fn(`MAX(0,${c}11)*${r(7)}+MAX(0,${c}11-${r(9)})*${r(8)}`));   /* 12 */
    ln("Adições CSLL", (c, z) => In(z.L?.csll.ad || 0));                                  /* 13 */
    ln("Exclusões CSLL", (c, z) => In(z.L?.csll.ex || 0));                                /* 14 */
    ln("CSLL (real)", c => Fn(`MAX(0,${c}5+${c}13-${c}14)*${r(10)}`));                    /* 15 */
    ln("IRPJ + CSLL (real)", c => Fn(`${c}12+${c}15`));                                  /* 16 */
    ln("Receita acima do limite (acréscimo)", (c, z) => Fn(`IF(${z.ano}>=2026,MAX(0,${c}4-${r(13)}),0)`));   /* 17 */
    ln("Base presumida IRPJ", (c, z) => Fn(`${c}4*${r(5)}+${c}17*${z.ano >= regra().inicio2 ? r(14) : r(12)}*${r(5)}`));         /* 18 */
    ln("Base presumida CSLL", (c, z) => Fn(`${c}4*${r(6)}+${c}17*${z.ano > regra().inicio2 ? r(14) : z.ano === regra().inicio2 ? r(15) : r(12)}*${r(6)}`));         /* 19 */
    ln("IRPJ (presumido)", c => Fn(`${c}18*${r(7)}+MAX(0,${c}18-${r(9)})*${r(8)}`));     /* 20 */
    ln("CSLL (presumido)", c => Fn(`${c}19*${r(10)}`));                                  /* 21 */
    ln("IRPJ + CSLL (presumido)", c => Fn(`${c}20+${c}21`));                             /* 22 */
    ln("Diferença (presumido − real)", c => Fn(`${c}22-${c}16`));                        /* 23 */
    ex.push([], [`Origem: ${C.exs.map(z => `${z.ano}: ${z.L ? "ECF (LALUR partes A e B)" : z.lairFonte}`).join("; ")}.`]);
    const tr = [[T("Transição com a reforma (moeda constante)")], [], [Hd("Ano"), Hd("Receita bruta"), Hd("Tributos que saem do preço"), Hd("Receita para a presunção"), Hd("LAIR com a reforma"), Hd("IRPJ + CSLL presumido"), Hd("IRPJ + CSLL real")]];
    C.trans.forEach((z, i) => { const k = 4 + i, i2 = regra().inicio2, aI = `IF(A${k}>=${i2},${r(14)},${r(12)})`, aC = `IF(A${k}>${i2},${r(14)},IF(A${k}=${i2},${r(15)},${r(12)}))`; tr.push([z.y, In(z.rb), Ip(z.sai), Fn(`B${k}*(1-C${k})`), In(z.lair), Fn(`(D${k}*${r(5)}+MAX(0,D${k}-${r(13)})*${aI}*${r(5)})*${r(7)}+MAX(0,D${k}*${r(5)}+MAX(0,D${k}-${r(13)})*${aI}*${r(5)}-${r(9)})*${r(8)}+(D${k}*${r(6)}+MAX(0,D${k}-${r(13)})*${aC}*${r(6)})*${r(10)}`), Fn(`MAX(0,E${k})*${r(7)}+MAX(0,E${k}-${r(9)})*${r(8)}+MAX(0,E${k})*${r(10)}`)]); });
    await rptSave(KT_XLSX.gerar([{nome:PRm, larguras:[42, 18, 50], linhas:pr}, {nome:"Exercícios", larguras:[40, ...C.exs.map(() => 18)], linhas:ex}, {nome:"Transição", larguras:[10, 18, 22, 22, 20, 22, 20], linhas:tr}]),
      `Kinsey_IRPJ_CSLL_${String(nome).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/^EXEMPLO /, "").replace(/[^\w]+/g, "_").slice(0, 40)}.xlsx`, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"); }
  /* LC 239/2026: alertas por empresa (diagnóstico e dossiê) */
  const _bd = R_.bandeiras; R_.bandeiras = (e, R) => { const F = _bd(e, R); try{ R = R || R_.simular(e); const p = R.p, rg = regra();
      if (/presumido/i.test(p.reg || "") && (p.rb || 0) > rg.lim){ let tx = ""; try{ const C = calcular(e, R), z = C.trans.find(t => t.y === rg.inicio2); if (z) tx = ` Em ${z.y}: IRPJ + CSLL de ${miP(z.pre.tot)} no presumido × ${miP(z.re.tot)} no real.`; }catch(er){}
        F.push({lvl:"alto", t:`Lucro presumido com receita acima de R$ 5 milhões: acréscimo na presunção sobe para ${rg.pct2}% a partir de ${rg.inicio2} (LC 239/2026)`, rec:`Reavaliar o regime antes de ${rg.inicio2}: o acréscimo de ${rg.pct2}% vale para o IRPJ desde 1º/1/${rg.inicio2} e para a CSLL desde 1º/${rg.mesCs2}/${rg.inicio2}, sobre a receita acima de R$ 5 milhões por ano.${tx} Comparação completa na aba IRPJ e CSLL.`}); }
      if ((p.saldoPc || 0) > 0 || (p.saldoIcms || 0) > 0) F.push({lvl:"medio", t:"LC 239/2026 autoriza o Executivo a limitar a compensação de tributos federais", rec:"Saldos de PIS/Cofins e créditos federais a compensar podem ter o uso restringido: priorizar habilitação, compensação e pedidos de ressarcimento já em 2026 e acompanhar a regulamentação."});
      if ((p.benef || 0) > 0 || /sim/.test(parP(e).benefFed || "")) F.push({lvl:"medio", t:"Corte de incentivos federais sobe de 10% para 20% em 2027 (LC 239/2026)", rec:"Benefícios federais (isenção, alíquota zero, crédito presumido, Reidi) passam a ser reduzidos em 20%: isenção e alíquota zero pagam 20% da alíquota padrão e o crédito presumido vale 80%. Revisar margens e projeções."});
    }catch(er){} return F; };
  window.KT_RTIRPJ = {pctAno, modeloLP, modeloLR, importar, lerModelo, regra, lerLalur, calcular, pendencias, view, bind, xlsx, presuncao};
})();
