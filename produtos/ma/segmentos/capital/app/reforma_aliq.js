/* ================= REFORMA TRIBUTÁRIA · ALÍQUOTAS UTILIZADAS =================
   Quadro em destaque com as alíquotas de CBS e IBS usadas no cálculo (débito nas vendas e crédito nas compras),
   ano a ano de 2026 a 2033, na tela, nos relatórios em PDF e nas planilhas (com fórmulas).
   Alíquotas de referência: Leis e alíquotas (configuração), com a situação da resolução do Senado. */
if (window.KT_RT && window.RT_BASE) (() => {
  const B = RT_BASE, R_ = KT_RT, f1 = (v, d = 2) => v == null || !isFinite(v) ? "-" : fmt(v, d).replace(/(,\d*?)0+$/, "$1").replace(/,$/, "") + "%";
  /* situação oficial das alíquotas (atualizar quando o Senado publicar a resolução) */
  const SITUACAO = {
    cbs2027:10.5, fonte:"Resolução do Senado Federal nº 61/2026, publicada no DOU de 11/12/2026 (TCU havia calculado 11,3% no Acórdão 2933/2026)", prazo:"15/12/2026", resolucao:"Resolução do Senado Federal nº 61, de 10/12/2026, DOU de 11/12/2026", /* resolucao: número e data da resolução do Senado, quando publicada (ex.: "Resolução do Senado nº 1/2026, de 16/12/2026") */
    txt:"Alíquotas de referência da CBS e do IBS fixadas por resolução do Senado com base no cálculo do TCU. CBS de referência para 2027 fixada pelo Senado em 10,5% (Resolução do Senado Federal nº 61, de 10/12/2026, publicada no DOU de 11/12/2026); o TCU havia calculado 11,3% (Acórdão 2933/2026). Em 2027 e 2028 a CBS cobrada é 10,4% mais 0,1% de IBS. IBS de referência: a fixar (a partir de 2029). Cada estado e município pode fixar alíquota própria."};
  /* cenário de alíquota escolhido em Leis e alíquotas: oficial (segue o sistema, atualizado automaticamente), projeção anterior ou manual */
  const PRESETS = {oficial:{n:"Oficial", d:"segue a alíquota oficial do sistema (hoje: CBS de 10,5% fixada pelo Senado para 2027), atualizada automaticamente"}, anterior:{n:"Projeção anterior", d:"CBS 8,8% + IBS 17,7% = 26,5% (estimativa usada antes do cálculo do TCU), para estudo", cbsRef:8.8, ibsRef:17.7}, manual:{n:"Manual", d:"alíquotas digitadas pelo consultor"}};
  function cenario(){ const o = (R_.cfg().aliq || {}); if (o.cenario && PRESETS[o.cenario]) return o.cenario; if (o.cbsRef == null && o.ibsRef == null) return "oficial"; const a = R_.aliq(); return Math.abs(a.cbsRef - 8.8) < .001 && Math.abs(a.ibsRef - 17.7) < .001 ? "anterior" : "manual"; }
  /* alíquotas por ano: nominais, sobre a base sem o tributo (por fora), já com a redução do tratamento */
  function anos(R){ const A = R.A || R_.aliq(), red = R.red || 0, k = 1 - red, ttRef = (A.cbsRef + A.ibsRef) * k;
    return R.anos.map(a => { const T = a.T || B.TRANS[a.y]; let cbs, ibs, nota = "";
      if (a.y === 2026){ cbs = A.cbsTeste; ibs = A.ibsTeste; nota = "teste: compensável com PIS/Cofins (efeito zero no cálculo)"; }
      else if (a.y <= 2028){ const t = A.ibs2728 ?? .1; cbs = (A.cbsRef - t) * k; ibs = t * k; nota = "CBS = referência − 0,1 p.p.; IBS 0,05% estadual + 0,05% municipal"; }
      else { cbs = A.cbsRef * k; ibs = A.ibsRef * k * T.ibs; nota = T.ibs < 1 ? `IBS a ${fmt(T.ibs * 100, 0)}% da referência; ICMS/ISS a ${fmt(T.ii * 100, 0)}%` : "sistema pleno: ICMS e ISS extintos"; }
      const liq = a.y === 2026 ? 0 : (R.cbsP || 0) * T.cbs + (R.ibsP || 0) * T.ibs;
      return {y:a.y, cbs, ibs, tot:cbs + ibs, ii:T.ii, pc:T.pc, liq, nota, ttRef}; }); }
  function resumo(R){ const A = R.A || R_.aliq(), red = R.red || 0, k = 1 - red, tr = B.TRAT[R.p?.trat]?.n || "Regime geral";
    const L = [];
    if (red > 0 && red < 1) L.push(`Tratamento: ${tr} → CBS ${f1(A.cbsRef * k)} + IBS ${f1(A.ibsRef * k)} = ${f1((A.cbsRef + A.ibsRef) * k)} sobre as vendas.`);
    else if (red >= 1) L.push(`Tratamento: ${tr} → alíquota zero nas vendas.`);
    L.push(`Crédito nas compras: as mesmas alíquotas sobre os insumos creditáveis (${R_.pcs(R.p?.c, 0)} da receita, ${R.p?.cFonte || "parâmetro"}); compras de optantes do Simples geram crédito só do que foi pago no DAS.`);
    if (R.FX) L.push(`Débitos e créditos da apuração comparada pelos documentos fiscais importados, com estas alíquotas (base: ${String(R.FX.fonte || "notas").replace(/^documentos fiscais \(?/, "").replace(/\)$/, "")}).`);
    if (R.simples) L.push(R.fica ? "Empresa no Simples Nacional: CBS e IBS recolhidos dentro do DAS; as alíquotas valem para quem compra dela com crédito." : "Empresa do Simples com opção pelo regime regular de CBS e IBS.");
    if (R.calibrado) L.push("Serviços financeiros e planos de saúde: regime específico calibrado para manter a carga atual.");
    if (R.zfmCred || R.unidades?.some(u => u.zfmCred)) L.push("Zona Franca de Manaus: créditos presumidos de IBS e CBS (LC 214/2025, arts. 444 a 470) descontados.");
    const st = SITUACAO.resolucao && Math.abs(A.cbsRef - SITUACAO.cbs2027) < .05 ? `CBS de referência de ${f1(SITUACAO.cbs2027)} fixada pelo Senado (${SITUACAO.resolucao}). IBS de referência ainda projetado (fixação pelo Senado para 2029).` : Math.abs(A.cbsRef - SITUACAO.cbs2027) < .05 ? `Usando a CBS de ${f1(SITUACAO.cbs2027)} calculada pelo TCU (${SITUACAO.fonte}); resolução do Senado até ${SITUACAO.prazo}. IBS de referência ainda projetado (fixação pelo Senado para 2029).`
      : `Atenção: a CBS de referência para 2027 é ${f1(SITUACAO.cbs2027)} (${SITUACAO.resolucao || "cálculo do TCU, " + SITUACAO.fonte}), diferente da usada neste estudo (${f1(A.cbsRef)}); resolução do Senado até ${SITUACAO.prazo}. Ajuste em Leis e alíquotas.`;
    return {A, red, k, L, st}; }

  /* ---------- tela ---------- */
  function html(R, o = {}){ if (!R || !R.anos) return ""; const {A, L, st} = resumo(R), Y = anos(R), chip = (n, v, s) => `<div style="background:rgba(255,255,255,.14);border-radius:10px;padding:8px 14px;min-width:110px"><div style="font-size:11px;opacity:.85;font-weight:700;letter-spacing:.04em">${n}</div><div style="font-size:24px;font-weight:800;line-height:1.15">${v}</div>${s ? `<div style="font-size:11px;opacity:.85">${s}</div>` : ""}</div>`;
    const ok = Math.abs(A.cbsRef - SITUACAO.cbs2027) < .05;
    return `<div class="rt-aliq" style="display:flex;flex-direction:column;gap:8px;${o.mt ? "margin-top:12px" : ""}">
      <div style="background:#0b3a75;color:#fff;border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:10px">
        <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center"><div style="font-size:12px;font-weight:800;letter-spacing:.06em">ALÍQUOTAS UTILIZADAS NO CÁLCULO · DÉBITO E CRÉDITO</div><span style="font-size:11.5px;font-weight:700;background:rgba(255,255,255,.16);border-radius:99px;padding:3px 10px" title="Escolha em Leis e alíquotas">Cenário: ${PRESETS[cenario()].n} · alterar em Leis</span></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">${chip("CBS (federal)", f1(A.cbsRef, 2), "referência")}${chip("IBS (estados e municípios)", f1(A.ibsRef, 2), "referência")}${chip("CBS + IBS", f1(A.cbsRef + A.ibsRef, 2), `trava legal ${f1(A.trava, 1)}`)}${R.red > 0 && R.red < 1 ? chip("Com o tratamento", f1((A.cbsRef + A.ibsRef) * (1 - R.red), 2), `redução de ${fmt(R.red * 100, 0)}%`) : ""}</div>
        <div style="font-size:12.5px;line-height:1.45">${L.map(t => esc(t)).join("<br>")}</div>
        <div style="font-size:12px;font-weight:700;background:${ok ? "rgba(47,191,113,.35)" : "#d98c00"};border-radius:8px;padding:6px 10px">${esc(st)}</div></div>
      ${o.semTabela ? "" : `<div class="tbl"><table><thead><tr><th>Ano</th><th class="dd-num">CBS débito</th><th class="dd-num">CBS crédito</th><th class="dd-num">IBS débito</th><th class="dd-num">IBS crédito</th><th class="dd-num">CBS + IBS</th><th class="dd-num">ICMS/ISS mantido</th><th class="dd-num">CBS+IBS líquido / receita</th><th>Observação</th></tr></thead><tbody>${Y.map(a => `<tr><td><b>${a.y}</b></td><td class="dd-num"><b>${f1(a.cbs)}</b></td><td class="dd-num">${f1(a.cbs)}</td><td class="dd-num"><b>${f1(a.ibs)}</b></td><td class="dd-num">${f1(a.ibs)}</td><td class="dd-num" style="background:rgba(11,58,117,.08)"><b>${f1(a.tot)}</b></td><td class="dd-num">${fmt(a.ii * 100, 0)}%</td><td class="dd-num">${R_.pcs(a.liq, 2)}</td><td style="font-size:11.5px;min-width:280px">${esc(a.nota)}</td></tr>`).join("")}</tbody></table></div>
      <p class="sub" style="margin:0;font-size:11px">Alíquotas nominais sobre o valor sem o tributo (por fora). O crédito usa a mesma alíquota do débito sobre as compras creditáveis; a carga líquida é o débito menos o crédito, em % da receita bruta.</p>`}</div>`; }

  /* ---------- PDF ---------- */
  function pdf(P, R, o = {}){ if (!R || !R.anos) return; const rr = window.KT_REL, T = rr ? rr.T : (s => String(s)), {A, L, st} = resumo(R), Y = anos(R);
    const ok = Math.abs(A.cbsRef - SITUACAO.cbs2027) < .05, sl = P.wrap(T(st), 7.8, true, P.CW - 36).slice(0, 3), linhas = L.flatMap(t => P.wrap(T(t), 8.3, false, P.CW - 24)), h = 66 + linhas.length * 11 + sl.length * 10 + 10;
    P.ensure(h + 10); const y0 = P.y; P.rect(P.M, y0, P.CW, h, [11,58,117]);
    P.text(P.M + 12, y0 + 16, T(`ALÍQUOTAS UTILIZADAS NO CÁLCULO · DÉBITO E CRÉDITO · CENÁRIO: ${PRESETS[cenario()].n.toUpperCase()}`), 8.5, true, [201,224,250]);
    const it = [["CBS", f1(A.cbsRef, 2)], ["IBS", f1(A.ibsRef, 2)], ["CBS + IBS", f1(A.cbsRef + A.ibsRef, 2)]]; if (R.red > 0 && R.red < 1) it.push(["Com o tratamento", f1((A.cbsRef + A.ibsRef) * (1 - R.red), 2)]);
    const w = (P.CW - 24) / it.length; it.forEach(([n, v], i) => { P.text(P.M + 12 + i * w, y0 + 32, T(n), 7.5, true, [201,224,250]); P.text(P.M + 12 + i * w, y0 + 48, T(v), 15, true, [255,255,255]); });
    let y = y0 + 64; linhas.forEach(l => { P.text(P.M + 12, y, l, 8.3, false, [255,255,255]); y += 11; });
    P.rect(P.M + 10, y - 4, P.CW - 20, 8 + sl.length * 10, ok ? [36,140,90] : [214,140,0]); sl.forEach((l, i) => P.text(P.M + 16, y + 6 + i * 10, l, 7.8, true, [255,255,255]));
    P.y = y0 + h + 8;
    if (!o.semTabela){ P.rtAliq = true; P.table([{t:"Ano", w:.07}, {t:"CBS débito", w:.1}, {t:"CBS crédito", w:.1}, {t:"IBS débito", w:.1}, {t:"IBS crédito", w:.1}, {t:"CBS + IBS", w:.1}, {t:"ICMS/ISS", w:.08}, {t:"Líquido/receita", w:.12}, {t:"Observação", w:.23}],
        Y.map(a => [{t:String(a.y), b:true}, {t:f1(a.cbs), b:true}, f1(a.cbs), {t:f1(a.ibs), b:true}, f1(a.ibs), {t:f1(a.tot), b:true}, fmt(a.ii * 100, 0) + "%", R_.pcs(a.liq, 2), T(a.nota.replace("−", "-"))]), {size:7.4});
      P.y += 2; P.wrap(T("Alíquotas nominais sobre o valor sem o tributo (por fora). O crédito usa a mesma alíquota do débito sobre as compras creditáveis; a carga líquida é o débito menos o crédito, em % da receita bruta."), 7.2, false, P.CW).forEach(l => { P.ensure(10); P.text(P.M, P.y + 7, l, 7.2, false, [90,101,120]); P.y += 9; }); P.y += 6; } }

  /* ---------- planilha: aba "Alíquotas" com fórmulas (entradas em azul) ---------- */
  function aba(R){ if (!R || !R.anos) return null; const {A, L, st} = resumo(R), Y = anos(R), Tt = v => ({v, s:"t"}), Hd = v => ({v, s:"h"}), Ip = v => ({v:+(+v || 0).toFixed(6), s:"ip"}), Fp = f => ({f, s:"fp"});
    const li = [[Tt("Alíquotas utilizadas no cálculo · CBS e IBS (débito e crédito)")], ["Entradas em azul; as demais são fórmulas. Alterar as referências recalcula a tabela."], [],
      [Hd("Parâmetro"), Hd("Valor"), Hd("Origem")],
      ["CBS de referência", Ip(A.cbsRef / 100), `Leis e alíquotas · cenário ${PRESETS[cenario()].n.toLowerCase()}`],                                  /* 5 */
      ["IBS de referência", Ip(A.ibsRef / 100), "Leis e alíquotas do sistema"],                                  /* 6 */
      ["Redução do tratamento", Ip(R.red || 0), B.TRAT[R.p?.trat]?.n || "Regime geral"],                        /* 7 */
      ["CBS de teste (2026)", Ip(A.cbsTeste / 100), "LC 214/2025 (transição)"],                                    /* 8 */
      ["IBS de teste (2026)", Ip(A.ibsTeste / 100), "LC 214/2025 (transição)"],                                    /* 9 */
      ["IBS em 2027 e 2028 (estadual + municipal)", Ip((A.ibs2728 ?? .1) / 100), "LC 214/2025 (transição)"], /* 10 */
      ["CBS + IBS de referência", Fp("B5+B6"), "fórmula"],                                                        /* 11 */
      ["CBS + IBS com o tratamento", Fp("(B5+B6)*(1-B7)"), "fórmula"],                                            /* 12 */
      [], [Hd("Ano"), Hd("Fração do IBS"), Hd("ICMS/ISS mantido"), Hd("CBS débito"), Hd("CBS crédito"), Hd("IBS débito"), Hd("IBS crédito"), Hd("CBS + IBS"), Hd("Líquido / receita (cálculo)"), Hd("Observação")]];
    Y.forEach((a, i) => { const k = 15 + i, T = R.anos[i].T || B.TRANS[a.y];
      const cbs = a.y === 2026 ? "B8" : a.y <= 2028 ? "(B5-B10)*(1-B7)" : "B5*(1-B7)", ibs = a.y === 2026 ? "B9" : a.y <= 2028 ? "B10*(1-B7)" : `B6*(1-B7)*B${k}`;
      li.push([a.y, Ip(T.ibs), Ip(T.ii), Fp(cbs.replace(/B(\d+)/g, (m, n) => +n === k ? m : `$B$${n}`)), Fp(`D${k}`), Fp(ibs.replace(/B(\d+)/g, (m, n) => +n === k ? m : `$B$${n}`)), Fp(`F${k}`), Fp(`D${k}+F${k}`), Ip(a.liq), a.nota]); });
    li.push([], ...L.map(t => [t]), [st], ["Alíquotas nominais sobre o valor sem o tributo (por fora). Crédito = mesma alíquota do débito sobre as compras creditáveis. EC 132/2023 e LC 214/2025."]);
    return {nome:"Alíquotas", larguras:[34, 14, 14, 13, 13, 13, 13, 13, 18, 60], linhas:li}; }
  function linhaTexto(R){ const {A} = resumo(R); return `Alíquotas utilizadas: CBS ${f1(A.cbsRef)} + IBS ${f1(A.ibsRef)} = ${f1(A.cbsRef + A.ibsRef)} (referência; débito e crédito)${R.red > 0 && R.red < 1 ? `; com o tratamento ${f1((A.cbsRef + A.ibsRef) * (1 - R.red))}` : ""}. Detalhe ano a ano na aba Alíquotas.`; }

  /* inclui a aba "Alíquotas" logo depois da primeira aba de uma planilha */
  function comAba(abas, R){ try{ const a = aba(R); if (a && !abas.some(z => z.nome === a.nome)) abas.splice(1, 0, a); }catch(er){ console.warn(er); } return abas; }
  window.KT_RTALQ = {cenario, PRESETS, comAba, SITUACAO, anos, resumo, html, pdf, aba, linhaTexto};
})();
