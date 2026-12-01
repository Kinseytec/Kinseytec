/* ================= REFORMA TRIBUTÁRIA · OBJETO DO CNPJ × OPERAÇÕES =================
   Compara as atividades do CNPJ na Receita Federal (CNAE principal e secundários, situação cadastral) com o que a
   empresa de fato vende e compra (notas e SPED): mercadorias, serviços, frete e produtos regulados (medicamentos,
   bebidas, combustíveis, fumo, armas). Divergência vira red flag ou ponto de atenção no diagnóstico, no dossiê e na
   Órbita, com a orientação de atualizar o cadastro (contrato social e CNPJ pela REDESIM).
   Por que importa na reforma: o CNAE é usado para enquadrar reduções e regimes por atividade, para a classificação
   tributária (cClassTrib), para o Simples Nacional e para os cruzamentos da fiscalização; operação fora do objeto
   pode levar à glosa de créditos e de reduções e a autuação. */
if (window.KT_RT && window.RT_BASE) (() => {
  const R_ = KT_RT, miP = R_.miP, pcs = R_.pcs;
  const ehSup = e => !!(e && e.nivel);
  const IMPORTA = "O objeto social e os CNAEs precisam refletir o que a empresa vende e compra: a reforma usa a atividade para enquadrar reduções e regimes específicos, a classificação tributária (cClassTrib) e o Simples Nacional, e a fiscalização cruza CNAE, notas e apuração. Operar fora do objeto pode levar à glosa de créditos e de reduções e a autuação. Atualizar o contrato social e o CNPJ (REDESIM) antes de 2027.";
  const REG = [["30", "medicamentos", ["2121", "2123", "4644", "4771"]], ["2203|2204|2205|2206|2208", "bebidas alcoólicas", ["11", "4635", "4723", "5611", "5612"]], ["2710|2711|2207", "combustíveis", ["1921", "1922", "1931", "1932", "4681", "4731", "4732", "06"]], ["24", "fumo e cigarros", ["12", "4636", "4729"]], ["93", "armas e munições", ["2550", "4789"]]];
  const dig = v => String(v || "").replace(/\D/g, "");
  function cnaes(e){ const rf = e.rf || e.receita || (ehSup(e) ? e.rt?.rf : null) || {}, L = [];
    const p = dig(rf.cnae || e.cnae).slice(0, 7); if (p) L.push({c:p, d:rf.cnaeDesc || e.cnaeDesc || "", princ:true});
    [...(rf.cnaesSec || []), ...(e.cnaesSec || [])].forEach(t => { const c = dig(String(t).slice(0, 12)).slice(0, 7); if (c && !L.some(z => z.c === c)) L.push({c, d:String(t).replace(/^[\d.\-/\s]+/, ""), princ:false}); });
    return {L, rf}; }
  const tem = (L, prefs) => L.some(z => prefs.some(p => z.c.startsWith(p)));
  const bens = c => { const d = +c.slice(0, 2); return (d >= 1 && d <= 3) || (d >= 5 && d <= 33) || (d >= 45 && d <= 47) || d === 35; };
  const servico = c => { const d = +c.slice(0, 2); return d >= 41 && !(d >= 45 && d <= 47); };
  function analisar(e){ const {L, rf} = cnaes(e), E = window.KT_RTD ? KT_RTD.comFiscal(e) : e, F = E.fiscal, I = [], add = (nv, t, rec) => I.push({nv, t, rec});
    if (rf.situacao && !/ATIVA/i.test(rf.situacao)) add("red", `CNPJ com situação "${String(rf.situacao).toLowerCase()}" na Receita Federal`, "Regularizar a situação cadastral antes de qualquer outra medida: CNPJ irregular compromete a emissão de notas, o crédito dos clientes e o regime.");
    if (!L.length){ add("aten", "Atividades do CNPJ não consultadas", "Consultar o CNPJ na Receita (botão no dossiê na tela) para comparar o objeto com as vendas e compras."); return {L, rf, I, sem:true, IMPORTA}; }
    if (!F || !F.vend?.rb){ return {L, rf, I, semDados:true, IMPORTA}; }
    const tot = F.vend.rb || 1, N = F.ncm || {}, vB = Object.entries(N).filter(([k]) => /^\d{8}$/.test(k)).reduce((a, [, x]) => a + x.v, 0), vS = (N.servico?.v || 0) + (F.vend.iss > 0 && !N.servico ? tot * .5 : 0), vF = N.frete?.v || 0;
    const bensC = L.some(z => bens(z.c)), servC = L.some(z => servico(z.c));
    if (vB / tot > .05 && !bensC) add("red", `Vende mercadorias (${miP(vB)} no período, ${pcs(vB / tot)} das vendas) sem CNAE de indústria ou comércio no CNPJ`, "Incluir no objeto social e no CNPJ a atividade de comércio ou indústria praticada; sem isso, reduções por produto e créditos dos clientes ficam expostos.");
    if (vS / tot > .05 && !servC) add("aten", `Presta serviços (${pcs(vS / tot)} das vendas) sem CNAE de serviço no CNPJ`, "Incluir o CNAE do serviço prestado (afeta ISS até 2032, o IBS de serviços e eventuais reduções por atividade).");
    if (vF / tot > .05 && !tem(L, ["49", "50", "51", "52"])) add("aten", `Fatura frete (${pcs(vF / tot)} das vendas) sem CNAE de transporte`, "Incluir o CNAE de transporte de cargas ou deixar de emitir CT-e próprio.");
    REG.forEach(([cap, nome, prefs]) => { const re = new RegExp(`^(${cap})`), v = Object.entries(N).filter(([k]) => /^\d{8}$/.test(k) && re.test(k)).reduce((a, [, x]) => a + x.v, 0);
      if (v / tot > .01 && !tem(L, prefs)) add("red", `Vende ${nome} (${pcs(v / tot)} das vendas) sem CNAE próprio da atividade regulada`, `Atividade com regras próprias (licenças, regime específico ou Imposto Seletivo): incluir o CNAE correspondente e conferir autorizações dos órgãos reguladores.`); });
    const princ = L.find(z => z.princ); if (princ && vB / tot > .6 && !bens(princ.c) && bensC) add("aten", "A atividade principal no CNPJ não é a principal fonte de receita (mercadorias)", "Atualizar o CNAE principal para a atividade que mais fatura: ele orienta o segmento, o enquadramento e a fiscalização.");
    if (princ && vS / tot > .6 && !servico(princ.c) && servC) add("aten", "A atividade principal no CNPJ não é a principal fonte de receita (serviços)", "Atualizar o CNAE principal para o serviço que mais fatura.");
    const C = F.comp || {}, vIns = (C.insumo?.v || 0) + (C.importacao?.v || 0), vComp = Object.values(C).reduce((a, c) => a + (c.v || 0), 0) || 1;
    if (vIns / vComp > .5 && !bensC) add("aten", "Compra insumos e mercadorias em volume relevante sem atividade de indústria ou comércio no CNPJ", "Conferir se as compras são para a atividade (crédito) e se o objeto social cobre a revenda ou a industrialização.");
    return {L, rf, I, IMPORTA}; }
  function alertas(e){ try{ const X = analisar(e); return X.I.filter(i => !X.sem || i.nv !== "aten").map(i => ({lvl:i.nv === "red" ? "alto" : "medio", t:`Objeto do CNPJ × operações: ${i.t}`, rec:`${i.rec} ${X.IMPORTA}`})); }catch(er){ return []; } }
  const _b = R_.bandeiras; R_.bandeiras = (e, R) => { const F = _b(e, R); try{ alertas(e).forEach(a => F.push(a)); }catch(er){} return F; };
  window.KT_RTCNAE = {analisar, alertas, cnaes, IMPORTA};
})();
