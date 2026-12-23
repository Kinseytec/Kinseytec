/* ================= REFORMA TRIBUTÁRIA · PRODUTOS POR NCM QUE GERAM CRÉDITO OU RESTITUIÇÃO =================
   Usado pela aba "Recuperação". Lê as vendas e as compras por NCM dos XML e da EFD importados e separa os produtos que
   costumam gerar recuperação:
   1. Monofásicos de PIS/Cofins (tributação concentrada no fabricante ou importador; revenda com alíquota zero):
      combustíveis, medicamentos, perfumaria e higiene, autopeças, pneus, veículos e máquinas, bebidas frias.
      - Simples Nacional: a receita desses produtos deve ser segregada no PGDAS-D; quem não segregou pagou PIS e Cofins
        dentro do DAS sem dever (LC 123/2006, art. 18, § 4º-A).
      - Lucro presumido ou real: PIS/Cofins destacados na revenda desses produtos são pagamento a maior.
   2. Alíquota zero de PIS/Cofins (cesta básica, hortifrúti, carnes, leite, café, açúcar, livros, adubos, defensivos…):
      PIS/Cofins destacados na venda são pagamento a maior.
   3. ICMS-ST: produtos comprados com substituição tributária.
      - Simples: receita a segregar no PGDAS-D (ICMS já recolhido pelo substituto).
      - Demais regimes: ressarcimento pela legislação do estado (vendas a outro estado, base presumida maior que a real,
        STF Tema 201), que depende da apuração item a item.
   4. Estoque de 2027: o percentual de compras de monofásicos sugere a parcela do estoque sem crédito de PIS/Cofins, que
      entra no crédito presumido de CBS do art. 381 da LC 214/2025.
   As listas por prefixo de NCM são para triagem: conferir sempre a lei de cada produto e as exceções (Ex-TIPI, destinação
   e especificação) antes do pedido. Estimativas de 5 anos pela anualização do período importado. */
window.KT_RTNCM = (() => {
  const dg = v => String(v || "").replace(/\D/g, "");
  /* regras por prefixo de NCM: id, classe, nome, base legal */
  const R = [
    {id:"comb", cls:"mono", n:"Combustíveis (monofásico)", lei:"Lei 9.718/1998, art. 4º e 5º; Lei 10.865/2004; Lei 11.116/2005",
      p:["27101259", "2710192", "271112", "271113", "271119", "2711", "2207", "3826"]},
    {id:"farma", cls:"mono", n:"Medicamentos (monofásico)", lei:"Lei 10.147/2000, art. 1º, I, a",
      p:["3001", "3002", "3003", "3004", "30051010", "300630", "300660"]},
    {id:"perf", cls:"mono", n:"Perfumaria, toucador e higiene (monofásico)", lei:"Lei 10.147/2000, art. 1º, I, b",
      p:["3303", "3304", "3305", "3306", "3307", "34011190", "34012010", "96032100"]},
    {id:"pneu", cls:"mono", n:"Pneus e câmaras de ar (monofásico)", lei:"Lei 10.485/2002, art. 5º",
      p:["4011", "4013"]},
    {id:"auto", cls:"mono", n:"Autopeças (monofásico)", lei:"Lei 10.485/2002, art. 3º e Anexos I e II",
      p:["8707", "8708", "8511", "8512", "850710", "842123", "842131", "8409", "848310", "841330", "902910", "902920", "91040000", "6813", "70071100", "70072100", "70091000", "8544300"]},
    {id:"veic", cls:"mono", n:"Veículos e máquinas autopropulsadas (monofásico)", lei:"Lei 10.485/2002, art. 1º",
      p:["8701", "8702", "8703", "8704", "8705", "8706", "8711", "8429", "8432", "8433"]},
    {id:"beb", cls:"mono", n:"Bebidas frias: água, refrigerante, cerveja (tributação concentrada)", lei:"Lei 13.097/2015, arts. 14 a 36",
      p:["2201", "2202", "2203", "21069010"]},
    {id:"cesta", cls:"zero", n:"Alíquota zero de PIS/Cofins (cesta básica e alimentos)", lei:"Lei 10.925/2004, art. 1º; Lei 12.839/2013",
      p:["1006", "071333", "110620", "0401", "0402", "040510", "0406", "0407", "0201", "0202", "0203", "0204", "0206", "0207", "0210", "0302", "0303", "0304",
        "0901", "170114", "170199", "1507", "151710", "1101", "19021", "19059090", "0701", "0702", "0703", "0704", "0705", "0706", "0707", "0708", "0709", "0710", "0713", "0714",
        "0803", "0804", "0805", "0806", "0807", "0808", "0809", "0810", "330610", "481810"]},
    {id:"livro", cls:"zero", n:"Livros, jornais e periódicos (alíquota zero)", lei:"Lei 10.865/2004, art. 28, VI; Lei 11.033/2004, art. 6º", p:["4901", "4902", "4903"]},
    {id:"agro", cls:"zero", n:"Adubos, sementes e defensivos (alíquota zero)", lei:"Lei 10.925/2004, art. 1º, I e II", p:["31", "1209", "3808"]}];
  /* o prefixo mais longo decide (ex.: sabonete 3401.11.90 e creme dental 3306.10 têm alíquota zero na revenda) */
  const IDX = R.flatMap(r => r.p.map(p => [p, r])).sort((a, b) => b[0].length - a[0].length);
  function classe(ncm){ const s = dg(ncm); if (s.length < 4) return null; const m = IDX.find(([p]) => s.startsWith(p)); return m ? m[1] : null; }
  const CLS = {mono:"Monofásico de PIS/Cofins", zero:"Alíquota zero de PIS/Cofins", st:"ICMS por substituição tributária"};

  /* Simples Nacional, Anexo I (comércio): faixa, alíquota nominal, parcela a deduzir e participação de PIS+Cofins e de ICMS no DAS */
  const AN1 = [[180e3, .04, 0, .155, .34], [360e3, .073, 5940, .155, .34], [720e3, .095, 13860, .155, .335], [1.8e6, .107, 22500, .155, .335], [3.6e6, .143, 87300, .155, .335], [4.8e6, .19, 378000, .344, 0]];
  function das(rbt12){ const r = Math.max(1, rbt12 || 0), f = AN1.find(x => r <= x[0]) || AN1[AN1.length - 1], ef = Math.max(0, (r * f[1] - f[2]) / r); return {ef, pc:ef * f[3], icms:ef * f[4], faixa:AN1.indexOf(f) + 1}; }

  /* análise: F = dados fiscais agregados; o = {simples, real, fa, rbt12} */
  function analisar(F, o){ o = o || {}; const V = F?.ncm || {}, Cp = F?.ncmC || {}, rbP = (F?.vend?.rb || 0) * (o.fa || 1),
      fa = (o.fa || 1) * (o.simples && o.rbt12 > 0 && rbP > o.rbt12 * 1.2 ? o.rbt12 / rbP : 1), /* no Simples, a receita anualizada não passa da RBT12 informada */ ks = new Set([...Object.keys(V), ...Object.keys(Cp)].filter(k => /^\d{8}$/.test(k)));
    const L = [...ks].map(k => { const v = V[k] || {}, c = Cp[k] || {}, r = classe(k), st = (c.st || 0) > 0 || (v.stAnt || 0) > 0;
      if (!r && !st) return null;
      return {ncm:k, d:v.d || c.d || "", r, cls:r ? r.cls : "st", st, vend:v.v || 0, pcV:v.pc || 0, stAntV:v.stAnt || 0, comp:c.v || 0, stC:c.st || 0, pcC:c.pc || 0, revenda:(c.v || 0) > 0}; }).filter(Boolean)
      .sort((a, b) => (b.vend + b.comp) - (a.vend + a.comp));
    const D = o.simples ? das(o.rbt12) : null, I = [];
    L.forEach(x => { x.hip = ""; x.est = 0;
      if (o.simples){ if (x.cls === "mono" && x.vend > 0){ x.est = x.vend * fa * D.pc * 5; x.hip = "segregar a receita monofásica no PGDAS-D e pedir a restituição do PIS/Cofins pago no DAS"; }
        else if (x.cls === "zero" && x.vend > 0) x.hip = "alíquota zero não reduz o DAS (só monofásico e ST são segregados): sem recuperação no Simples";
        if (x.st && x.vend > 0){ const e = (x.stAntV || x.vend) * fa * D.icms * 5; x.estSt = e; x.est += e; x.hip = [x.hip, "segregar a receita com ICMS-ST no PGDAS-D e pedir a restituição do ICMS pago no DAS"].filter(Boolean).join("; "); } }
      else { if ((x.cls === "mono" || x.cls === "zero") && x.pcV > 0){ x.est = x.pcV * fa * 5; x.hip = x.cls === "mono" && !x.revenda ? "PIS/Cofins destacados na venda: conferir se a empresa é fabricante ou importadora (paga a alíquota concentrada) ou revendedora (alíquota zero)" : x.cls === "mono" ? "PIS/Cofins destacados na revenda de produto monofásico (alíquota zero na revenda): pagamento a maior" : "PIS/Cofins destacados na venda de produto com alíquota zero: pagamento a maior"; x.duvida = x.cls === "mono" && !x.revenda; }
        else if (x.cls === "mono") x.hip = x.vend > 0 ? "vendas sem PIS/Cofins: tratamento correto na revenda" : "comprado para revenda ou consumo: sem crédito de PIS/Cofins (STJ Tema 1.093); entra no crédito presumido do estoque de 2027";
        else if (x.cls === "zero") x.hip = x.vend > 0 ? "vendas sem PIS/Cofins: tratamento correto" : "compra com alíquota zero: sem crédito de PIS/Cofins";
        if (x.st) x.hip = [x.hip, `ICMS-ST pago na compra${x.stC ? ` (${miP(x.stC)})` : ""}: avaliar ressarcimento nas vendas a outro estado e quando o preço final for menor que a base presumida (STF Tema 201)`].filter(Boolean).join("; "); } });
    const soma = (f, g) => L.filter(f).reduce((a, x) => a + g(x), 0);
    const tot = {mono:soma(x => x.cls === "mono", x => x.vend), zero:soma(x => x.cls === "zero", x => x.vend), st:soma(x => x.st, x => x.stAntV || x.vend), stC:soma(x => x.st, x => x.stC),
      monoPc:soma(x => x.cls === "mono" && !x.duvida, x => x.pcV), monoPcDuv:soma(x => x.duvida, x => x.pcV), zeroPc:soma(x => x.cls === "zero", x => x.pcV)};
    const compT = (F?.comp?.insumo?.v || 0) + (F?.comp?.importacao?.v || 0),
      compMono = soma(x => x.cls === "mono", x => x.comp), pctMono = compT > 0 ? Math.min(1, compMono / compT) : null;
    /* itens de crédito para a aba Recuperação */
    const lin = (f, ref) => L.filter(f).slice(0, 25).map(x => ({origem:x.revenda && !x.vend ? "XML/EFD de compra" : "XML de venda", doc:`NCM ${x.ncm.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1.$2.$3")} · ${x.d || "—"}`, ref:x.r ? x.r.n : CLS.st, v:ref(x), obs:x.r ? x.r.lei : "legislação estadual do ICMS-ST"}));
    const calc = (t, v) => ({origem:"Cálculo", doc:t, ref:"", v, obs:""});
    if (o.simples && D){ const pcS = soma(x => x.cls === "mono", x => x.vend);
      if (pcS > 0) I.push({id:"ncm_sn_mono", grupo:"Produtos por NCM", tp:"das", t:`Simples: PIS/Cofins pagos no DAS sobre produtos monofásicos (${miP(pcS * fa)} de receita por ano)`, v:pcS * fa * D.pc * 5, fonte:"XML de venda e de compra por NCM (estimativa de 5 anos)",
        nota:`DAS efetivo de ${(D.ef * 100).toFixed(2).replace(".", ",")}% (Anexo I, faixa ${D.faixa}); PIS+Cofins = ${(D.pc * 100).toFixed(2).replace(".", ",")}% da receita`,
        comp:[...lin(x => x.cls === "mono" && x.vend > 0, x => x.vend), calc(`receita monofásica × ${fa.toFixed(2).replace(".", ",")} (anualização) × ${(D.pc * 100).toFixed(2).replace(".", ",")}% (PIS+Cofins no DAS) × 5 anos`, pcS * fa * D.pc * 5)]});
      const stS = soma(x => x.st, x => x.stAntV || x.vend);
      if (stS > 0 && D.icms > 0) I.push({id:"ncm_sn_st", grupo:"Produtos por NCM", tp:"das", t:`Simples: ICMS pago no DAS sobre produtos com substituição tributária (${miP(stS * fa)} de receita por ano)`, v:stS * fa * D.icms * 5, fonte:"XML de venda (CST 60 ou CSOSN 500) e compras com ICMS-ST",
        nota:`ICMS = ${(D.icms * 100).toFixed(2).replace(".", ",")}% da receita no DAS`, comp:[...lin(x => x.st && x.vend > 0, x => x.stAntV || x.vend), calc(`receita com ST × ${fa.toFixed(2).replace(".", ",")} × ${(D.icms * 100).toFixed(2).replace(".", ",")}% (ICMS no DAS) × 5 anos`, stS * fa * D.icms * 5)]}); }
    if (!o.simples){
      if (tot.monoPc > 0) I.push({id:"ncm_mono", grupo:"Produtos por NCM", tp:"pc", t:`PIS/Cofins destacados na revenda de produtos monofásicos (${miP(tot.monoPc * fa)} por ano)`, v:tot.monoPc * fa * 5, fonte:"XML de venda e de compra por NCM (estimativa de 5 anos)", cbs:"nao",
        uso:"Pagamento a maior (indébito): corrigir o CST para 04 no ERP, retificar a EFD Contribuições e a DCTF e pedir restituição ou compensar com tributos federais por PER/DCOMP", base:"Leis 10.147/2000 e 10.485/2002 (alíquota zero na revenda); Lei 9.430/1996, art. 74",
        comp:[...lin(x => x.cls === "mono" && !x.duvida && x.pcV > 0, x => x.pcV), calc(`PIS/Cofins × ${fa.toFixed(2).replace(".", ",")} (anualização) × 5 anos`, tot.monoPc * fa * 5)]});
      if (tot.monoPcDuv > 0) I.push({id:"ncm_mono_dv", grupo:"Produtos por NCM", tp:"pc", prop:false, conf:"verificar", t:`Monofásicos vendidos com PIS/Cofins sem compra do mesmo NCM (${miP(tot.monoPcDuv * fa)} por ano): conferir se é fabricação própria`, v:tot.monoPcDuv * fa * 5, fonte:"XML de venda por NCM", cbs:"nao",
        uso:"Se a empresa for revendedora, é pagamento a maior como no item acima; se for fabricante ou importadora, a alíquota concentrada é devida", base:"Leis 10.147/2000 e 10.485/2002",
        comp:lin(x => x.duvida && x.pcV > 0, x => x.pcV)});
      if (tot.zeroPc > 0) I.push({id:"ncm_zero", grupo:"Produtos por NCM", tp:"pc", t:`PIS/Cofins destacados na venda de produtos com alíquota zero (${miP(tot.zeroPc * fa)} por ano)`, v:tot.zeroPc * fa * 5, fonte:"XML de venda por NCM (estimativa de 5 anos)", cbs:"nao",
        uso:"Conferir a especificação do produto na lei; corrigir o CST para 06, retificar a EFD Contribuições e a DCTF e pedir restituição ou compensar por PER/DCOMP", base:"Lei 10.925/2004, art. 1º; Lei 10.865/2004, art. 28; Lei 9.430/1996, art. 74",
        comp:[...lin(x => x.cls === "zero" && x.pcV > 0, x => x.pcV), calc(`PIS/Cofins × ${fa.toFixed(2).replace(".", ",")} × 5 anos`, tot.zeroPc * fa * 5)]});
      if (tot.stC > 0) I.push({id:"ncm_st", grupo:"Produtos por NCM", tp:"icmsst", prop:false, conf:"verificar", t:`ICMS-ST pago nas compras (${miP(tot.stC * fa)} por ano): avaliar ressarcimento`, v:0, fonte:"XML e EFD de compra por NCM",
        nota:"o valor a ressarcir depende das vendas a outro estado e do preço final de cada item: apurar pela legislação do estado", comp:lin(x => x.stC > 0, x => x.stC)}); }
    return {L, tot, I, das:D, pctMono, compMono, compT}; }
  const miP = v => window.KT_RT ? KT_RT.miP(v) : String(Math.round(v));
  return {R, classe, CLS, das, analisar};
})();
