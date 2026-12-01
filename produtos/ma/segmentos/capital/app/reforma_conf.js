/* ================= REFORMA TRIBUTÁRIA · CONFERÊNCIA DAS NOTAS (CBS E IBS) =================
   Aba "Conferência das notas" da ficha, alerta no diagnóstico e no dossiê e Excel:
   compara o que cada nota de venda de 2026 destaca no grupo IBSCBS (NT 2025.002) com o tratamento esperado do NCM:
   - nota sem o grupo IBS/CBS (destaque obrigatório desde 1º/08/2026);
   - cClassTrib incompatível com o CST (os 3 primeiros dígitos do cClassTrib são o CST);
   - CST incompatível com o tratamento do NCM (regime geral × redução × alíquota zero × monofásico);
   - alíquotas de teste diferentes das esperadas (CBS 0,9% e IBS 0,1% em 2026, com a redução do NCM);
   - valor de CBS diferente de base × alíquota;
   - base de cálculo que não bate com o valor do item sem ICMS, PIS e Cofins (conferir a composição).
   O tratamento esperado vem da tabela do sistema por NCM, com o ajuste do consultor (aba Dados fiscais). */
if (window.KT_RT && window.RT_BASE && window.KT_RTF) (() => {
  const B = RT_BASE, R_ = KT_RT, F_ = KT_RTF, mi = v => KT_DD.mi(v), miP = R_.miP, pcs = R_.pcs;
  const ehSup = e => !!(e && e.nivel), parP = e => (ehSup(e) ? e.rt?.p : e.p) || {}, getF = e => (ehSup(e) ? e.rt?.fiscal : e.fiscal);
  const CST_N = {"000":"tributação integral", "010":"alíquotas uniformes (regime específico)", "011":"alíquotas uniformes reduzidas", "200":"alíquota reduzida", "220":"alíquota fixa", "221":"alíquota fixa proporcional", "222":"redução de base", "400":"isenção", "410":"imunidade e não incidência", "510":"diferimento", "550":"suspensão", "620":"tributação monofásica", "800":"transferência de crédito", "810":"ajuste", "820":"regime específico em declaração"};
  const esperado = trat => trat === "geral" ? ["000"] : trat === "zero" ? ["200", "410", "400"] : ["r30", "r40", "r50", "r60"].includes(trat) ? ["200"] : trat === "comb" ? ["620"] : trat === "fin" ? ["010", "011"] : ["000"];
  const fmtP = v => String(+(+v).toFixed(4)).replace(".", ",") + "%";
  /* empresas-modelo: notas simuladas a partir das vendas por NCM, com alguns erros típicos para demonstração */
  function exemplo(F, ov){ const out = {}, L = Object.entries(F.ncm || {}).filter(([k]) => /^\d{8}$/.test(k)); if (!L.length) return null;
    L.forEach(([k, x], i) => { const t = F_.tratNcm(k, ov).trat, red = (B.TRAT[t]?.red || 0) / 100, cst = esperado(t)[0], v = x.v * .42, bc = Math.max(0, v - (x.icms + x.pc) * .42), erro = i % 4 === 1 ? (t === "geral" ? "red" : "semred") : i % 4 === 3 ? "aliq" : i % 5 === 2 ? "sem" : "";
      const c = erro === "red" ? "200" : erro === "semred" ? "000" : cst, rr = erro === "red" ? .6 : erro === "semred" ? 0 : red, pC = erro === "aliq" ? .9 : +(0.9 * (1 - rr)).toFixed(4), pB = +(0.1 * (1 - rr)).toFixed(4);
      out[k] = erro === "sem" ? {ncm:k, d:x.d, cst:"sem grupo", cc:"", pCBS:0, pIBS:0, n:Math.max(3, x.n || 40), v, bc:0, vCBS:0, vIBS:0, icms:x.icms * .42, pc:x.pc * .42, calc:0, ex:"NF 18.204 (2026-09)"}
        : {ncm:k, d:x.d, cst:c, cc:c + "001", pCBS:pC, pIBS:pB, n:Math.max(3, x.n || 40), v, bc, vCBS:bc * pC / 100, vIBS:bc * pB / 100, icms:x.icms * .42, pc:x.pc * .42, calc:i % 6 === 5 ? 4 : 0, ex:"NF 18.377 (2026-10)"}; });
    return out; }
  function analisar(e){ const F = getF(e); if (!F) return null; const ov = parP(e).ncmTrat || {}; let C = F.conf, simul = false;
    if ((!C || !Object.keys(C).length) && e.exemplo){ C = exemplo(F, ov); simul = true; } if (!C || !Object.keys(C).length) return null;
    const L = Object.values(C).map(x => { const tn = F_.tratNcm(x.ncm, ov), t = tn.trat, red = (B.TRAT[t]?.red || 0) / 100, esp = esperado(t), A = [];
      const add = (nv, txt, rec) => A.push({nv, txt, rec});
      if (x.cst === "sem grupo") add("erro", "Nota sem o grupo IBS/CBS", "Destaque obrigatório desde 1º/08/2026 (NT 2025.002): ajustar o ERP para preencher CST, cClassTrib, base e alíquotas em todos os itens.");
      else {
        if (x.cc && x.cc.slice(0, 3) !== x.cst) add("erro", `cClassTrib ${x.cc} incompatível com o CST ${x.cst}`, "Os três primeiros dígitos do cClassTrib devem ser o CST: revisar a tabela de classificação no cadastro de produtos.");
        if (!x.cc) add("erro", "Item sem cClassTrib", "Preencher o cClassTrib no cadastro do produto.");
        if (!esp.includes(x.cst)){
          if (esp[0] === "200" && x.cst === "000") add("oport", `NCM com ${B.TRAT[t]?.n || "redução"}, mas a nota usa tributação integral`, "Aplicar o CST 200 e o cClassTrib do anexo da LC 214/2025, se o produto cumprir os requisitos: hoje o cliente paga mais CBS e IBS do que o devido.");
          else if (esp[0] === "000" && ["200", "400", "410"].includes(x.cst)) add("risco", `Redução, isenção ou alíquota zero (CST ${x.cst}) sem previsão para o NCM`, "Confirmar o enquadramento no anexo da LC 214/2025; sem amparo, há risco de cobrança da diferença com multa a partir de 2027.");
          else add("erro", `CST ${x.cst} (${CST_N[x.cst] || "não reconhecido"}) diferente do esperado ${esp.join(" ou ")} para o tratamento "${B.TRAT[t]?.n || t}"`, "Conferir o tratamento do NCM e o CST no ERP."); }
        if (["000", "200"].includes(x.cst)){ const eC = +(0.9 * (1 - (x.cst === "000" ? 0 : red))).toFixed(4), eB = +(0.1 * (1 - (x.cst === "000" ? 0 : red))).toFixed(4);
          if (Math.abs(x.pCBS - eC) > .005 || Math.abs(x.pIBS - eB) > .005) add("erro", `Alíquotas ${fmtP(x.pCBS)} (CBS) e ${fmtP(x.pIBS)} (IBS) diferentes das esperadas ${fmtP(eC)} e ${fmtP(eB)}`, "Em 2026 valem as alíquotas de teste (CBS 0,9% e IBS 0,1%), com a redução do produto: corrigir a parametrização."); }
        if (x.calc) add("erro", `Valor de CBS diferente de base × alíquota em ${x.calc} item(ns)`, "Revisar o arredondamento e o cálculo do ERP item a item.");
        const esperada = x.v - x.icms - x.pc; if (x.bc > 0 && Math.abs(x.bc - esperada) > Math.max(1, x.v * .02)) add("atencao", `Base de CBS/IBS (${mi(x.bc)}) diferente do valor do item sem ICMS, PIS e Cofins (${mi(esperada)})`, "Conferir a composição da base: na transição, ICMS, ISS, PIS e Cofins não integram a base da CBS e do IBS (LC 214/2025, art. 12); frete, seguro e outras despesas cobradas entram."); }
      if (tn.is) add("atencao", "Produto sujeito ao Imposto Seletivo a partir de 2027", "Preparar o destaque do IS e a revisão do preço.");
      const pior = A.some(a => a.nv === "erro") ? "erro" : A.some(a => a.nv === "risco") ? "risco" : A.some(a => a.nv === "oport") ? "oport" : A.length ? "atencao" : "ok";
      return {...x, trat:t, tratN:B.TRAT[t]?.n || t, sug:tn.sug, esp, A, nivel:pior}; }).sort((a, b) => ({erro:0, risco:1, oport:2, atencao:3, ok:4}[a.nivel] - {erro:0, risco:1, oport:2, atencao:3, ok:4}[b.nivel]) || b.v - a.v);
    const tot = L.reduce((s, z) => s + z.v, 0), nItens = L.reduce((s, z) => s + z.n, 0), com = L.filter(z => z.nivel !== "ok" && z.nivel !== "atencao"), vCom = com.reduce((s, z) => s + z.v, 0);
    const cnt = k => L.filter(z => z.nivel === k).length;
    return {L, tot, nItens, com, vCom, share:tot ? vCom / tot : 0, erros:cnt("erro"), riscos:cnt("risco"), oport:cnt("oport"), atencao:cnt("atencao"), ok:cnt("ok"), simul}; }
  function alerta(e){ const X = analisar(e); if (!X || !X.com.length) return null;
    return {lvl:X.erros || X.riscos ? "alto" : "medio", t:`Conferência das notas de 2026: ${X.com.length} grupo(s) de produtos com problema na CBS/IBS (${pcs(X.share)} das vendas conferidas)`, rec:`${X.erros} com erro de preenchimento, ${X.riscos} com redução sem amparo e ${X.oport} com redução não aplicada. Corrigir o ERP e o cadastro de produtos ainda em 2026, quando o erro não gera cobrança: a partir de 2027 a diferença vira débito com multa.`}; }
  const NV = {erro:["Erro", "var(--bad)"], risco:["Risco", "var(--bad)"], oport:["Oportunidade", "var(--ok,#2fbf71)"], atencao:["Atenção", "var(--warn)"], ok:["Correto", "var(--muted)"]};
  const kp = (l, v, s, c) => `<div class="dd-k"><span>${l}</span><b${c ? ` style="color:${c}"` : ""}>${v}</b>${s ? `<small>${s}</small>` : ""}</div>`;
  function view(x){ const X = analisar(x.e);
    const topo = `<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:flex-end"><div><div class="eyebrow">Conferência das notas · CBS e IBS destacados em 2026 (NT 2025.002)</div><h3 style="margin:2px 0 0">Conferência das notas</h3></div>${X ? `<button type="button" class="btn sm primary" id="rtcf-xlsx">Conferência das notas (Excel)</button>` : ""}</div>`;
    if (!X) return `<div class="card" style="display:flex;flex-direction:column;gap:10px">${topo}<div class="empty" style="font-size:13px">Importe os XML das notas de venda de 2026 (aba Documentos e perguntas): o sistema confere, produto a produto, o CST, o cClassTrib, a base e as alíquotas de CBS e IBS destacados com o tratamento esperado de cada NCM.</div></div>`;
    return `<div class="card" style="display:flex;flex-direction:column;gap:12px">${topo}
      ${X.simul ? `<div class="banner" style="font-size:12.5px">Empresa-modelo: notas simuladas a partir das vendas por NCM, com erros típicos para demonstrar a conferência. Com os XML reais, a conferência usa cada item das notas.</div>` : ""}
      <div class="dd-kpis">${kp("Produtos conferidos", String(X.L.length), `${X.nItens.toLocaleString("pt-BR")} itens de nota · ${miP(X.tot)}`)}${kp("Com problema", String(X.com.length), `${pcs(X.share)} do valor conferido`, X.com.length ? "var(--bad)" : "")}${kp("Erros e riscos", String(X.erros + X.riscos), `${X.erros} erro(s) · ${X.riscos} risco(s)`, X.erros + X.riscos ? "var(--bad)" : "")}${kp("Redução não aplicada", String(X.oport), "oportunidade para o cliente", X.oport ? "var(--ok,#2fbf71)" : "")}</div>
      ${X.com.length ? `<div class="banner" style="border-color:var(--warn);font-size:13px"><b style="color:var(--warn)">Alerta:</b> ${esc(alerta(x.e).rec)}</div>` : `<div class="banner" style="font-size:13px">Nenhum problema relevante nas notas conferidas.</div>`}
      <div class="tbl"><table><thead><tr><th>Produto (NCM)</th><th>Na nota</th><th>Esperado</th><th class="dd-num">Valor</th><th>Situação</th><th>O que fazer</th></tr></thead><tbody>
        ${X.L.slice(0, 120).map(z => `<tr><td><b style="font-size:12.5px">${esc(z.d || "—")}</b><div class="sub" style="font-size:11px">NCM ${esc(z.ncm || "—")} · ${z.n} item(ns)${z.ex ? " · ex.: " + esc(z.ex) : ""}</div></td>
          <td style="font-size:12px">${z.cst === "sem grupo" ? "<b>sem grupo IBS/CBS</b>" : `CST ${esc(z.cst)} · ${esc(z.cc || "sem cClassTrib")}<div class="sub" style="font-size:11px">CBS ${fmtP(z.pCBS)} · IBS ${fmtP(z.pIBS)}</div>`}</td>
          <td style="font-size:12px">CST ${esc(z.esp.join(" ou "))}<div class="sub" style="font-size:11px">${esc(z.tratN)}${z.sug ? " (sugerido)" : ""}</div></td><td class="dd-num">${mi(z.v)}</td>
          <td><b style="color:${NV[z.nivel][1]};font-size:12px">${NV[z.nivel][0]}</b>${z.A.map(a => `<div style="font-size:11.5px;margin-top:2px">${esc(a.txt)}</div>`).join("")}</td><td style="font-size:11.5px">${z.A.map(a => esc(a.rec)).join("<br>") || "—"}</td></tr>`).join("")}</tbody></table></div>
      <p class="sub" style="margin:0;font-size:11.5px">Tratamento esperado pela tabela do sistema por NCM, ajustável pelo consultor na aba Dados fiscais; confirmar no anexo da LC 214/2025 e na tabela oficial de cClassTrib antes de orientar a correção. Em 2026 o destaque não gera cobrança, mas é a base da Apuração Assistida e do que passa a valer em 2027.</p></div>`; }
  function bind(h, x){ const b = $("#rtcf-xlsx", h); if (b) b.onclick = () => xlsx(x).catch(er => { console.error(er); toast("Não foi possível gerar"); }); }
  function abas(x){ const X = analisar(x.e); if (!X) return []; const T = v => ({v, s:"t"}), Hd = v => ({v, s:"h"}), In = v => ({v:Math.round((+v || 0) * 100) / 100, s:"i"}), Fn = f => ({f, s:"n"});
    const L = [[T("Conferência das notas · CBS e IBS destacados em 2026")], [X.simul ? "Empresa-modelo: notas simuladas para demonstração." : "Fonte: XML das notas de venda de 2026, agrupados por NCM, CST, cClassTrib e alíquotas."], [Hd("NCM"), Hd("Produto"), Hd("Itens"), Hd("Valor"), Hd("Base CBS/IBS"), Hd("CBS destacada"), Hd("IBS destacado"), Hd("CST"), Hd("cClassTrib"), Hd("pCBS (%)"), Hd("pIBS (%)"), Hd("CBS recalculada"), Hd("Diferença CBS"), Hd("Tratamento esperado"), Hd("CST esperado"), Hd("Situação"), Hd("Achados"), Hd("O que fazer")]];
    X.L.forEach((z, i) => { const k = 4 + i; L.push([z.ncm, z.d, z.n, In(z.v), In(z.bc), In(z.vCBS), In(z.vIBS), z.cst, z.cc, In(z.pCBS), In(z.pIBS), Fn(`E${k}*J${k}/100`), Fn(`F${k}-L${k}`), z.tratN, z.esp.join(" ou "), NV[z.nivel][0], z.A.map(a => a.txt).join(" | "), z.A.map(a => a.rec).join(" | ")]); });
    const n = 3 + X.L.length; L.push([], ["Total", "", Fn(`SUM(C4:C${n})`), Fn(`SUM(D4:D${n})`), Fn(`SUM(E4:E${n})`), Fn(`SUM(F4:F${n})`), Fn(`SUM(G4:G${n})`), "", "", "", "", Fn(`SUM(L4:L${n})`), Fn(`SUM(M4:M${n})`)]);
    const leg = [[T("Como ler")], [], ["Erro: preenchimento incorreto (sem grupo IBS/CBS, cClassTrib incompatível, CST ou alíquota errados, cálculo divergente)."], ["Risco: redução, isenção ou alíquota zero sem previsão para o NCM (cobrança da diferença a partir de 2027)."], ["Oportunidade: NCM com redução prevista, mas a nota tributa integralmente."], ["Atenção: base a conferir ou produto sujeito ao Imposto Seletivo."], [], ["Base normativa: LC 214/2025 (art. 12 e anexos), NT 2025.002 (NF-e e NFC-e) e tabelas oficiais de CST e cClassTrib."]];
    return [{nome:"Conferência das notas", larguras:[11, 36, 8, 14, 14, 13, 13, 10, 12, 9, 9, 14, 13, 40, 12, 13, 70, 80], linhas:L, congela:[3, 2]}, {nome:"Conferência (legenda)", larguras:[110], linhas:leg}]; }
  async function xlsx(x){ const L = abas(x); if (!L.length) return toast("Importe os XML de venda de 2026 para conferir as notas");
    await rptSave(KT_XLSX.gerar(L), `Kinsey_conferencia_notas_${String(x.e.nome || x.nome).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/^EXEMPLO /, "").replace(/[^\w]+/g, "_").slice(0, 40)}.xlsx`, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"); }
  const _b = R_.bandeiras; R_.bandeiras = (e, R) => { const F = _b(e, R); try{ const a = alerta(e); if (a) F.push(a); }catch(er){} return F; };
  window.KT_RTCONF = {analisar, alerta, view, bind, abas, xlsx, esperado};
})();
