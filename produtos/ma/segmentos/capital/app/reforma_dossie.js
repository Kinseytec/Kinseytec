/* ================= REFORMA TRIBUTÁRIA · DIAGNÓSTICO COMPLETO (TELAS E DOSSIÊ EM PDF) =================
   Telas da ficha da empresa (dados fiscais, créditos, erros e oportunidades, apuração comparada) e o dossiê completo em
   PDF: sumário executivo, base analisada, como a empresa apura hoje, como ficará de 2026 a 2033 por tributo, vendas por
   tratamento e por UF, compras e créditos (hoje × novo modelo, créditos novos e em risco, fornecedores do Simples),
   Zona Franca de Manaus, erros e oportunidades de recálculo com valor, contratos, impactos econômicos e financeiros
   (EBITDA, valor da empresa, capital de giro com o split payment, saldos credores), passo a passo até 2033, controles,
   base normativa e limitações. */
if (window.KT_RT && window.KT_RTF) (() => {
  const B = RT_BASE, F_ = KT_RTF, R_ = KT_RT, mi = v => KT_DD.mi(v), pcs = R_.pcs;
  const miP = R_.miP, pP = (v, d = 1) => v == null || !isFinite(v) ? "-" : fmt(v * 100, d) + "%";
  const NIV = {oportunidade:"var(--ok)", risco:"var(--warn)", erro:"var(--bad)"};
  const parP = e => (e.nivel ? e.rt?.p : e.p) || {};
  const fisc = e => e.nivel ? e.rt?.fiscal : e.fiscal;
  const comFiscal = e => e.nivel ? {...e, fiscal:e.rt?.fiscal} : e;

  /* ---------- tela: dados fiscais ---------- */
  function vFiscal(e, ed){ const E = comFiscal(e), F = E.fiscal, X = F_.apuracao(E, parP(e)), P = parP(e), ov = P.ncmTrat || {};
    const como = `<details><summary style="cursor:pointer;font-weight:700;font-size:12.5px">Como obter os arquivos com o cliente</summary><ul class="rt-l">
      <li><b>XML das NF-e de venda e de compra</b> (12 meses): exportação do ERP ou download no portal da SEFAZ do estado / Ambiente Nacional com o certificado digital do cliente. Pode enviar em .zip.</li>
      <li><b>SPED EFD ICMS/IPI</b> (.txt transmitido): traz o CNPJ, a apuração do ICMS (E110), benefícios (E111), CIAP (G110), compras item a item (C170) e o resumo das vendas (C190).</li>
      <li><b>SPED EFD Contribuições</b> (.txt): PIS/Cofins apurados (M200/M600), créditos (M100/M500), saldos de crédito (1100/1500) e CST das compras.</li>
      <li><b>CT-e</b> de frete e <b>NFS-e</b> de serviços tomados e prestados (XML do padrão nacional ou do município).</li>
      <li>O cliente pode enviar pelo Portal da empresa; os arquivos são lidos no navegador e o sistema guarda só os totais.</li></ul></details>`;
    const up = `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><label class="btn sm primary" style="cursor:pointer">Importar XML, ZIP ou SPED<input type="file" id="rtf-file" multiple accept=".xml,.zip,.txt" hidden ${ed}></label>
      ${F ? `<button type="button" class="btn sm" id="rtf-rf" ${ed}>Conferir fornecedores na Receita Federal</button><button type="button" class="btn sm" id="rtf-limpar" ${ed}>Limpar dados fiscais</button>` : ""}<span id="rtf-prog" class="sub" style="margin:0;font-size:12px"></span></div>`;
    if (!X) return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><h3 style="margin:0">Dados fiscais da empresa</h3><p class="sub" style="margin:0;font-size:12.5px">Com os documentos fiscais, o diagnóstico deixa de usar médias do segmento: apura a carga atual real, recalcula cada venda e cada compra no modelo novo, separa os créditos por tipo e procura erros e oportunidades de recálculo.${e.doc ? "" : " <b>Informe o CNPJ da empresa</b> (ou importe um SPED junto) para separar vendas de compras."}</p>${up}${como}</div>`;
    const V = F.vend, top = Object.entries(F.ncm || {}).sort((a, b) => b[1].v - a[1].v).slice(0, 25), ufs = Object.entries(F.uf || {}).sort((a, b) => b[1] - a[1]).slice(0, 12);
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><h3 style="margin:0">Dados fiscais da empresa</h3>${up}
      <div class="dd-kpis"><div class="dd-k"><span>Período analisado</span><b>${X.meses} ${X.meses > 1 ? "meses" : "mês"}</b><small>${Object.keys(F.meses).sort().slice(0, 1)[0] || ""} a ${Object.keys(F.meses).sort().slice(-1)[0] || ""} · ${F.docs} documentos</small></div>
        <div class="dd-k"><span>Receita bruta no período</span><b>${mi(X.rb)}</b><small>anualizada ${mi(X.rbAno)}${X.exp ? ` · exportação ${pcs(X.exp / X.rb, 0)}` : ""}</small></div>
        <div class="dd-k"><span>Carga atual apurada</span><b>${pcs(X.cargaAt)}</b><small>${F.apur?.temE110 ? "ICMS pela apuração do SPED" : "ICMS pelos documentos"}${F.apur?.temM ? " · PIS/Cofins pelo SPED" : ""}</small></div>
        <div class="dd-k"><span>Carga no modelo novo</span><b style="color:${X.cargaNova > X.cargaAt ? "var(--bad)" : "var(--ok)"}">${pcs(X.cargaNova)}</b><small>débitos ${mi(X.novo.deb * X.fa)} − créditos ${mi((X.novo.cred + X.novo.zfmCredIbs + X.novo.zfmCredCbs + X.novo.zfmCompra) * X.fa)} no ano</small></div></div>
      ${como}<div class="tbl"><table><thead><tr><th>Arquivo</th><th>Tipo</th><th>Período</th></tr></thead><tbody>${F.arquivos.slice(-8).map(a => `<tr><td style="font-size:12px">${esc(a.nome)}</td><td style="font-size:12px">${esc(a.tipo || "")}</td><td style="font-size:12px">${esc(a.periodo || a.em || "")}</td></tr>`).join("")}</tbody></table></div>
      <b style="font-size:13px">Vendas por NCM e tratamento no modelo novo</b><p class="sub" style="margin:0;font-size:11.5px">Tratamento sugerido pelo NCM: confirme nos anexos da LC 214/2025 e ajuste quando o produto não estiver na lista. A mudança recalcula todo o diagnóstico.</p>
      <div class="tbl"><table><thead><tr><th>NCM</th><th>Produto</th><th class="dd-num">Vendas</th><th class="dd-num">Carga atual</th><th>Tratamento</th><th class="dd-num">CBS+IBS</th></tr></thead><tbody>${top.map(([k, x]) => { const t = /^\d/.test(k) ? F_.tratNcm(k, ov) : {trat:"geral", sug:false, is:false}, A = R_.aliq(), r = (A.cbsRef + A.ibsRef) / 100 * (1 - B.TRAT[t.trat].red / 100);
        return `<tr><td class="mono" style="font-size:12px">${esc(k)}</td><td style="font-size:12px;min-width:160px">${esc(x.d || "")}${t.is ? ` <span style="color:var(--bad);font-size:11px">· Imposto Seletivo</span>` : ""}</td><td class="dd-num">${mi(x.v * X.fa)}</td><td class="dd-num">${pcs((x.icms + x.ipi + x.pc) / (x.v || 1))}</td>
          <td>${/^\d/.test(k) ? `<select data-rtncm="${esc(k)}" ${ed} style="max-width:230px">${Object.entries(B.TRAT).map(([q, o]) => `<option value="${q}" ${t.trat === q ? "selected" : ""}>${esc(o.n)}${t.trat === q && t.sug ? " (sugerido)" : ""}</option>`).join("")}</select>` : "regime geral"}</td><td class="dd-num">${pcs(x.base * r / (x.v || 1))}</td></tr>`; }).join("")}</tbody></table></div>
      ${ufs.length ? `<b style="font-size:13px">Vendas por UF de destino</b><p class="sub" style="margin:0;font-size:11.5px">Com a tributação no destino, o IBS vai para a UF do cliente e acabam ICMS-ST e DIFAL: a vantagem de origem deixa de existir.</p><div style="display:flex;flex-wrap:wrap;gap:6px">${ufs.map(([u, v]) => `<span class="rt-chip" style="color:var(--fog)">${esc(u)} ${pcs(v / (X.rb - X.exp || 1), 0)}</span>`).join("")}</div>` : ""}
      ${V.nfe26 ? `<p class="sub" style="margin:0;font-size:12px">NF-e de agosto a dezembro de 2026: ${V.nfe26}, ${V.nfe26sem} sem os campos de IBS/CBS de teste.${V.ibsTeste + V.cbsTeste ? ` Destacado em teste: CBS ${mi(V.cbsTeste)} e IBS ${mi(V.ibsTeste)}.` : ""}</p>` : ""}</div>`; }

  /* ---------- tela: créditos ---------- */
  function vCreditos(e){ const E = comFiscal(e), X = F_.apuracao(E, parP(e)); if (!X) return `<div class="empty">Importe os documentos fiscais na aba Dados fiscais para analisar os créditos.</div>`; const F = E.fiscal, fa = X.fa;
    const L = F_.COMPRA.filter(k => X.cred[k]).map(k => ({k, ...X.cred[k]})), tH = L.reduce((a, c) => a + c.hoje, 0), tN = L.reduce((a, c) => a + c.novo, 0);
    const forn = Object.entries(F.forn || {}).sort((a, b) => b[1].v - a[1].v).slice(0, 15), sv = L.reduce((a, c) => a + c.simplesV, 0);
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><h3 style="margin:0">Créditos: hoje × modelo novo</h3><p class="sub" style="margin:0;font-size:12px">Hoje o crédito é restrito (ICMS só sobre mercadorias e insumos; ativo em 48 meses; uso e consumo sem crédito; PIS/Cofins só no lucro real e pelo conceito de insumo). No modelo novo o crédito é amplo sobre tudo o que é adquirido para a atividade, condicionado ao pagamento pelo fornecedor e limitado nas compras de optantes do Simples.</p>
      <div class="tbl"><table><thead><tr><th>Tipo de compra</th><th class="dd-num">Compras no ano</th><th class="dd-num">Crédito hoje</th><th class="dd-num">Crédito novo</th><th class="dd-num">Diferença</th><th>Observação</th></tr></thead><tbody>${L.map(c => `<tr><td><b>${esc(F_.TIPOS[c.k])}</b></td><td class="dd-num">${mi(c.v * fa)}</td><td class="dd-num">${mi(c.hoje * fa)}</td><td class="dd-num">${mi(c.novo * fa)}</td><td class="dd-num" style="color:${c.novo > c.hoje ? "var(--ok)" : "var(--bad)"}">${mi((c.novo - c.hoje) * fa)}</td>
        <td style="font-size:12px;min-width:200px">${esc({insumo:"Crédito integral de CBS/IBS", importacao:"Crédito do IBS/CBS pago no desembaraço", ativo:"Crédito imediato (hoje: ICMS em 48 meses, PIS/Cofins pela depreciação)", uso:"Passa a dar crédito, salvo bens de uso pessoal", energia:"Crédito para qualquer atividade (hoje ICMS só na indústria)", comunicacao:"Passa a dar crédito", frete:"Crédito integral, inclusive frete de compra", servico:"Serviços tomados passam a dar crédito amplo"}[c.k] || "")}${c.simplesV ? ` · ${pcs(c.simplesV / c.v, 0)} de optantes do Simples (crédito limitado)` : ""}</td></tr>`).join("")}
        <tr><td><b>Total</b></td><td class="dd-num"><b>${mi(L.reduce((a, c) => a + c.v, 0) * fa)}</b></td><td class="dd-num"><b>${mi(tH * fa)}</b></td><td class="dd-num"><b>${mi(tN * fa)}</b></td><td class="dd-num"><b>${mi((tN - tH) * fa)}</b></td><td></td></tr></tbody></table></div>
      ${X.zfm ? `<div><b style="font-size:13px">Zona Franca de Manaus</b><p style="margin:4px 0 0;font-size:12.5px">Crédito presumido de IBS nas vendas para fora da área (art. 450, ${parP(e).zfmPct ?? 55}% do saldo devedor${parP(e).zfmPct ? "" : ", percentual conservador: confirme pela natureza do bem"}): ${mi(X.novo.zfmCredIbs * fa)} · crédito presumido de CBS (6% ou 2% pela alíquota de IPI): ${mi(X.novo.zfmCredCbs * fa)} · crédito presumido nas compras nacionais (7,5% Sul/Sudeste, 13,5% demais regiões, art. 447): ${mi(X.novo.zfmCompra * fa)} no ano. Crédito presumido só compensa o próprio IBS/CBS, em até 5 anos (art. 452), e depende de habilitação na Suframa e comprovação do internamento.</p></div>` : ""}
      <b style="font-size:13px">Maiores fornecedores</b><p class="sub" style="margin:0;font-size:11.5px">Optante do Simples: crédito limitado ao valor pago no regime. Fornecedor irregular: no modelo novo o crédito depende do pagamento na etapa anterior. ${sv ? `Compras de optantes: ${mi(sv * fa)} no ano.` : ""}</p>
      <div class="tbl"><table><thead><tr><th>Fornecedor</th><th>UF</th><th class="dd-num">Compras no ano</th><th>Regime / Receita Federal</th></tr></thead><tbody>${forn.map(([k, x]) => `<tr><td style="font-size:12px">${esc(x.nome || k)}<div class="sub mono" style="margin:0;font-size:10.5px">${esc(k)}</div></td><td>${esc(x.uf || "")}</td><td class="dd-num">${mi(x.v * fa)}</td><td style="font-size:12px;color:${x.simples || (x.rf?.situacao && x.rf.situacao !== "ATIVA") ? "var(--warn)" : "inherit"}">${x.simples ? "Simples Nacional" : "regime regular"}${x.rf ? (x.rf.erro ? " · consulta falhou" : ` · ${esc(x.rf.situacao || "")} (consultado ${x.rf.em.split("-").reverse().join("/")})`) : ""}</td></tr>`).join("")}</tbody></table></div></div>`; }

  /* ---------- tela: erros e oportunidades ---------- */
  function vErros(e){ const E = comFiscal(e), X = F_.apuracao(E, parP(e)); if (!X) return `<div class="empty">Importe os documentos fiscais na aba Dados fiscais para procurar erros e oportunidades.</div>`;
    const op = X.ops.filter(o => o.nivel === "oportunidade").reduce((a, o) => a + (o.v || 0), 0);
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><h3 style="margin:0">Erros, riscos e oportunidades no cálculo atual</h3><p class="sub" style="margin:0;font-size:12px">Encontrados nos documentos e na apuração. Valores estimados para conversa técnica; o número a recuperar ou regularizar sai do recálculo com a documentação completa. ${op ? `Oportunidades estimadas: <b>${mi(op)}</b>.` : ""}</p>
      ${X.ops.length ? `<div class="tbl"><table><thead><tr><th>Tipo</th><th>Ponto</th><th class="dd-num">Valor estimado</th><th>Recomendação</th></tr></thead><tbody>${X.ops.map(o => `<tr><td style="color:${NIV[o.nivel]};font-weight:700;font-size:12px">${o.nivel}</td><td style="font-size:12.5px;min-width:200px">${esc(o.t)}${o.ex.length ? `<div class="sub" style="margin:2px 0 0;font-size:11px">${o.ex.map(esc).join(" · ")}</div>` : ""}</td><td class="dd-num">${o.v ? mi(o.v) : "—"}</td><td style="font-size:12px;min-width:220px">${esc(o.rec)}</td></tr>`).join("")}</tbody></table></div>` : `<p class="sub" style="margin:0">Nenhum ponto encontrado nos documentos importados.</p>`}</div>`; }

  /* ---------- tela: apuração comparada ---------- */
  function vComparada(e){ const E = comFiscal(e), X = F_.apuracao(E, parP(e)), R = R_.simular(e); const fa = X ? X.fa : 1;
    const linhas = X ? [["PIS/Cofins", X.atual.pc, 0], ["ICMS", X.atual.icms, 0], ["ISS", X.atual.iss, 0], ["IPI", X.atual.ipi, 0], ["CBS", 0, Math.max(0, X.novo.cbs)], ["IBS", 0, Math.max(0, X.novo.ibs)], ["Imposto Seletivo", 0, X.novo.is]] : [];
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><h3 style="margin:0">Como é hoje e como ficará</h3>
      ${X ? `<div class="tbl"><table><thead><tr><th>Tributo</th><th class="dd-num">Hoje (ano)</th><th class="dd-num">2033 (ano)</th></tr></thead><tbody>${linhas.map(([t, a, b]) => `<tr><td>${t}</td><td class="dd-num">${a ? mi(a * fa) : "—"}</td><td class="dd-num">${b ? mi(b * fa) : "—"}</td></tr>`).join("")}<tr><td><b>Total líquido</b></td><td class="dd-num"><b>${mi(X.atual.total * fa)}</b> <span class="sub">(${pcs(X.cargaAt)})</span></td><td class="dd-num"><b>${mi(X.novo.liq * fa)}</b> <span class="sub">(${pcs(X.cargaNova)})</span></td></tr></tbody></table></div>
        <p class="sub" style="margin:0;font-size:12px">${X.atual.st ? `ICMS-ST retido nas vendas (${mi(X.atual.st * fa)} no ano) não entra na carga da empresa e deixa de existir. ` : ""}Split payment: o tributo das vendas é separado no recebimento; a empresa perde o prazo de cerca de ${X.diasFloat} dias até o recolhimento, o que pede <b>${mi(X.giro)}</b> a mais de capital de giro.</p>` : `<p class="sub" style="margin:0">Sem documentos fiscais: valores pela simulação com parâmetros ${R.p.b.rb != null ? "do balancete" : "médios do segmento"}.</p>`}
      ${R_.kpis(R)}${R_.grafico(R)}${R_.tabelaAnos(R)}</div>`; }

  /* ---------- passo a passo até 2033 ---------- */
  function passos(e, X, R, ct){ const P = [], add = (q, area, t) => P.push([q, area, t]);
    add("Agora (2026)", "Governança", "Nomear o responsável pela reforma na diretoria e aprovar o cronograma até 2033");
    add("Agora (2026)", "Sistemas", "Testar no ERP os campos de CBS/IBS, CST e cClassTrib e a integração com a Apuração Assistida; destacar as alíquotas de teste");
    if (X?.ops.some(o => o.id === "ncm")) add("Agora (2026)", "Cadastro", "Sanear NCM e classificação tributária dos produtos sem NCM válido");
    if (X?.ops.some(o => o.id === "tema69" || o.id === "semCredPc" || o.id === "saldoPc")) add("Até dez/2026", "Créditos", "Recuperar e habilitar créditos de PIS/Cofins antes da extinção em 2027 (Tema 69, insumos, saldos)");
    if (ct?.semReeq) add("Até dez/2026", "Contratos", `Aditar ${ct.semReeq} contrato(s) longo(s) sem cláusula de reequilíbrio tributário`);
    add("Até dez/2026", "Preço", "Recalcular custo e preço por produto para 2027 (CBS cheia, PIS/Cofins e IPI extintos) com tributo por fora");
    add("2027", "Caixa", `Remodelar o ciclo de caixa para o split payment${X ? ` (cerca de ${mi(X.giro)} de capital de giro)` : ""}`);
    add("2027", "Fornecedores", "Monitorar regularidade e regime dos fornecedores: crédito condicionado ao pagamento");
    if (X?.ops.some(o => o.id === "benef") || (R?.p.benef > 0)) add("2028", "Benefícios", "Medir a perda do benefício de ICMS ano a ano e decidir preço e localização antes de 2029");
    add("2029 a 2032", "Preço", "Revisar preço a cada ano da transição (ICMS e ISS a 90%, 80%, 70% e 60%; IBS subindo)");
    if (X?.ops.some(o => o.id === "saldoIcms")) add("Até 2032", "Créditos", "Usar ou pedir o ressarcimento do saldo credor de ICMS antes de 2033");
    add("2033", "Sistema pleno", "Encerrar ICMS e ISS; revisar a estrutura societária e a logística no destino");
    return P; }

  /* ---------- dossiê completo (PDF) ---------- */
  async function pdf(x){ const e = x.e, E = comFiscal(e), Pp = parP(e), X = F_.apuracao(E, Pp), R = R_.simular(e), Fl = R_.bandeiras(e, R), rr = window.KT_REL, P = KTPdf(), nome = e.mandato?.codinome || e.nome || x.nome, seg = R.p.seg;
    const ctL = (e.nivel ? e.rt?.contratos : e.contratos) || [], ct = window.KT_RTCT ? KT_RTCT.resumo(ctL) : null, fa = X ? X.fa : 1; let n = 0; const sec = t => rr.sec(P, ++n, t), par = (t, o) => rr.par(P, t, o || {size:9.5}), tab = rr.tab;
    P.semTermos = true;
    rr.capa(P, "Reforma tributária · dossiê de diagnóstico", nome, [["Segmento", seg.n], ["Regime", R.p.reg], ["Carga hoje -> 2033", `${pcs(R.atual)} -> ${pcs(R.fim.c)}`], ["Base", X ? `documentos fiscais (${X.meses} meses)` : "parâmetros do cadastro e do segmento"], ["Emitido em", new Date().toLocaleDateString("pt-BR")]]);
    sec("Sumário executivo");
    rr.kpisPdf(P, [["Carga hoje", pcs(R.atual), "sobre a receita bruta"], ["Carga em 2033", pcs(R.fim.c), R_.tendTxt(R.tend)], ["EBITDA em 2033", miP(R.de2033), `repasse ${pcs(R.rep, 0)}`], ["Valor da empresa", miP(R.dEV), "valor presente"]]);
    par(`${nome}: a reforma ${R.dc2033 > .002 ? "aumenta" : R.dc2033 < -.002 ? "reduz" : "mantém"} a carga sobre consumo de ${pcs(R.atual)} para ${pcs(R.fim.c)} da receita bruta no sistema pleno (${R_.ppP(R.dc2033)}), com efeito de ${miP(R.de2033)} por ano no EBITDA depois do repasse ao preço e de ${miP(R.dEV)} no valor da empresa.${X ? ` A análise usou ${X.meses} meses de documentos fiscais (receita anualizada de ${miP(X.rbAno)}).` : " Sem documentos fiscais, a análise usou parâmetros do cadastro e médias do segmento."}`);
    if (X){ const op = X.ops.filter(o => o.nivel === "oportunidade"), er = X.ops.filter(o => o.nivel !== "oportunidade");
      par(`Créditos: ${miP(Object.values(X.cred).reduce((a, c) => a + c.hoje, 0) * fa)} por ano hoje e ${miP(Object.values(X.cred).reduce((a, c) => a + c.novo, 0) * fa)} no modelo novo. Split payment: cerca de ${miP(X.giro)} de capital de giro. ${op.length} oportunidade(s) de recálculo (${miP(op.reduce((a, o) => a + (o.v || 0), 0))} estimados) e ${er.length} erro(s) ou risco(s) no cálculo atual.`); }
    if (ct && ct.n) par(`Contratos analisados: ${ct.n}; ${ct.longo} com vigência após 2027, ${ct.semReeq} sem cláusula de reequilíbrio tributário.`);
    P.h2("Pontos principais"); (Fl.length ? Fl.slice(0, 8) : [{t:"Sem pontos de atenção relevantes com os dados atuais.", rec:""}]).forEach(f => par(`• ${f.t.replace(/→/g, "->")}${f.rec ? ` — ${f.rec}` : ""}`, {size:9}));
    if (X){ sec("Base analisada");
      tab(P, ["Arquivo", "Tipo", "Período"], E.fiscal.arquivos.map(a => [a.nome, a.tipo || "", a.periodo || a.em || ""]), [.5, .3, .2]);
      par(`${E.fiscal.docs} documentos, ${X.meses} meses (${Object.keys(E.fiscal.meses).sort()[0]} a ${Object.keys(E.fiscal.meses).sort().slice(-1)[0]}). Valores anualizados pelo número de meses. Fontes: XML de NF-e, CT-e e NFS-e e SPED EFD fornecidos pelo cliente; cadastro na Receita Federal.`, {size:9});
      sec("Como a empresa apura hoje");
      tab(P, ["Tributo", "Valor no ano", "% da receita"], [["PIS/Cofins", miP(X.atual.pc * fa), pP(X.atual.pc / X.rb)], ["ICMS", miP(X.atual.icms * fa), pP(X.atual.icms / X.rb)], ["ISS", miP(X.atual.iss * fa), pP(X.atual.iss / X.rb)], ["IPI", miP(X.atual.ipi * fa), pP(X.atual.ipi / X.rb)], ["Total", miP(X.atual.total * fa), pP(X.cargaAt)]], [.5, .25, .25]);
      par(`Regime: ${R.p.reg}. ${E.fiscal.apur?.temE110 ? "ICMS pela apuração do SPED (E110)." : "ICMS estimado pelos débitos menos os créditos dos documentos."} ${E.fiscal.apur?.temM ? "PIS/Cofins pela apuração do SPED (M200/M600)." : ""}${X.atual.st ? ` ICMS-ST retido nas vendas: ${miP(X.atual.st * fa)} por ano.` : ""}`, {size:9}); }
    sec("Como ficará de 2026 a 2033");
    rr.barrasPdf(P, "Carga sobre consumo por ano (% da receita bruta)", R.anos.map(a => String(a.y)), [{n:"Carga", v:R.anos.map(a => a.c * 100), c:[4,115,195]}], v => fmt(v, 1) + "%", 120);
    tab(P, ["Ano", "PIS/Cofins", "ICMS/ISS", "CBS/IBS", "Carga", "Variação", "EBITDA"], R.anos.map(a => [String(a.y), a.T.pc ? "100%" : "extinto", fmt(a.T.ii * 100, 0) + "%", a.y === 2026 ? "teste" : fmt(a.T.ibs * 100, 0) + "% IBS", pcs(a.c), R_.ppP(a.dc), miP(a.de)]), [.1, .13, .13, .15, .13, .16, .2]);
    if (X) tab(P, ["Tributo", "Hoje (ano)", "2033 (ano)"], [["PIS/Cofins + ICMS + ISS + IPI", miP(X.atual.total * fa), "-"], ["CBS", "-", miP(Math.max(0, X.novo.cbs) * fa)], ["IBS", "-", miP(Math.max(0, X.novo.ibs) * fa)], ["Imposto Seletivo", "-", miP(X.novo.is * fa)], ["Total líquido", miP(X.atual.total * fa), miP(X.novo.liq * fa)]], [.5, .25, .25]);
    if (window.KT_RTEST) KT_RTEST.secaoPdf(P, x.R ? x : {...x, R}, t => P.h2(t));
    P.h2("Mudanças passo a passo"); B.MARCOS.forEach(([d, t, x2]) => par(`${d.slice(0, 4)} · ${t}: ${x2}`, {size:8.5}));
    if (X){ sec("Vendas: tratamento e destino");
      const pT = Object.entries(X.porT).sort((a, b) => b[1] - a[1]); tab(P, ["Tratamento no modelo novo", "Vendas no ano (sem tributos)", "Participação"], pT.map(([t, v]) => [B.TRAT[t]?.n || t, miP(v * fa), pP(v / (pT.reduce((a, q) => a + q[1], 0) || 1), 0)]), [.55, .25, .2]);
      const top = Object.entries(E.fiscal.ncm).sort((a, b) => b[1].v - a[1].v).slice(0, 15); tab(P, ["NCM", "Produto", "Vendas", "Tratamento"], top.map(([k, x2]) => [k, x2.d || "", miP(x2.v * fa), /^\d/.test(k) ? B.TRAT[F_.tratNcm(k, Pp.ncmTrat).trat].n.split(" (")[0] : "regime geral"]), [.14, .4, .16, .3]);
      const ufs = Object.entries(E.fiscal.uf || {}).sort((a, b) => b[1] - a[1]).slice(0, 10); if (ufs.length) par(`Destino das vendas: ${ufs.map(([u, v]) => `${u} ${pP(v / (X.rb - X.exp || 1), 0)}`).join(" · ")}. Com a tributação no destino, acabam ICMS-ST e DIFAL e a vantagem do estado de origem.`, {size:9});
      sec("Compras e créditos");
      tab(P, ["Tipo de compra", "Compras/ano", "Crédito hoje", "Crédito novo", "Diferença"], F_.COMPRA.filter(k => X.cred[k]).map(k => { const c = X.cred[k]; return [F_.TIPOS[k], miP(c.v * fa), miP(c.hoje * fa), miP(c.novo * fa), miP((c.novo - c.hoje) * fa)]; }), [.34, .165, .165, .165, .165]);
      par("Passam a gerar crédito: uso e consumo (salvo uso pessoal), energia para qualquer atividade, comunicação, serviços tomados e ativo imobilizado de forma imediata. Ficam limitados: compras de optantes do Simples (crédito igual ao pago no regime) e compras de fornecedor que não pagou o tributo (crédito condicionado).", {size:9});
      const fs = Object.entries(E.fiscal.forn || {}).sort((a, b) => b[1].v - a[1].v).slice(0, 12); tab(P, ["Fornecedor", "UF", "Compras/ano", "Regime"], fs.map(([k, f]) => [f.nome || k, f.uf || "", miP(f.v * fa), f.simples ? "Simples (crédito limitado)" : "regular"]), [.48, .08, .18, .26]);
      if (X.zfm){ sec("Zona Franca de Manaus");
        par(`Crédito presumido de IBS nas vendas para fora da área (art. 450, ${Pp.zfmPct ?? 55}% do saldo devedor): ${miP(X.novo.zfmCredIbs * fa)}; crédito presumido de CBS de 6% ou 2% (art. 450): ${miP(X.novo.zfmCredCbs * fa)}; crédito presumido nas compras nacionais (art. 447): ${miP(X.novo.zfmCompra * fa)} por ano.`, {size:9});
        tab(P, ["Operação", "Tratamento", "LC 214/2025"], B.ZFM, [.32, .52, .16]); }
      sec("Erros, riscos e oportunidades no cálculo atual");
      X.ops.length ? tab(P, ["Tipo", "Ponto", "Valor estimado", "Recomendação"], X.ops.map(o => [o.nivel, o.t, o.v ? miP(o.v) : "-", o.rec]), [.12, .36, .14, .38]) : par("Nenhum ponto encontrado nos documentos importados.");
      par("Valores estimados para orientar o recálculo; o valor a recuperar ou regularizar depende da documentação completa e da análise técnica.", {size:8.5}); }
    if (ctL.length){ sec("Contratos");
      tab(P, ["Contrato", "Vigência", "Risco", "Pontos"], ctL.filter(c => !c.erro).map(c => [c.nome, c.indet ? "indeterminada" : (c.fim || "-").split("-").reverse().join("/"), c.nota, c.F.filter(f => f.nivel !== "ok").map(f => f.ponto).join("; ") || "sem pontos"]), [.28, .14, .1, .48]);
      if (window.KT_RTCT){ P.h2("Modelo de cláusula de reequilíbrio tributário"); par(KT_RTCT.CLAUSULA, {size:8.5}); } }
    sec("Impactos econômicos e financeiros");
    tab(P, ["Impacto", "Valor", "Como foi calculado"], [["Carga sobre consumo (2033)", R_.ppP(R.dc2033), `${pcs(R.atual)} -> ${pcs(R.fim.c)} da receita`], ["EBITDA por ano (2033)", miP(R.de2033), `variação de carga × receita × (1 - repasse de ${pcs(R.rep, 0)})`],
      ["Valor da empresa", miP(R.dEV), `valor presente até 2033 e perpetuidade (${R.x.fonte})`], ...(X ? [["Capital de giro (split payment)", miP(-X.giro), `${X.diasFloat} dias de tributo das vendas que deixam de ficar no caixa`]] : []),
      ...(R.hIcms + R.hPc > 0 ? [["Deságio dos saldos credores", miP(-(R.hIcms + R.hPc)), "valor presente do ressarcimento"]] : [])], [.3, .18, .52]);
    rr.tab(P, ["Ano", "Carga", "Variação", "EBITDA"], R.anos.map(a => [String(a.y), pcs(a.c), R_.ppP(a.dc), miP(a.de)]), [.25, .25, .25, .25]);
    sec("Passo a passo até 2033"); tab(P, ["Quando", "Área", "Ação"], passos(e, X, R, ct), [.18, .17, .65]);
    P.h2("Controles que a empresa precisa ter"); [...seg.controles, ...B.CONTROLES.map(c => `${c[0]}: ${c[1]}`)].forEach(t => par("• " + t, {size:8.5}));
    sec("Base normativa e limitações");
    tab(P, ["Camada", "Norma", "Situação"], (window.KT_RTC ? KT_RTC.normas() : B.NORMAS).filter(q => q.status !== "pendente").map(q => [q.camada, q.norma, q.vig || ""]), [.2, .5, .3]);
    par(`Alíquotas de referência projetadas (CBS ${fmt(R.A.cbsRef, 1)}% + IBS ${fmt(R.A.ibsRef, 1)}%) até a resolução do Senado; regulamentos da CBS e do IBS em revisão; alíquotas do Imposto Seletivo pendentes. Preço neutro: o valor das vendas sem os tributos atuais é mantido e a CBS/IBS é acrescida por fora. Tratamento de cada NCM sugerido pelo sistema e conferido pelo consultor nos anexos da LC 214/2025. Este dossiê é diagnóstico de consultoria tributária, não auditoria nem opinião de asseguração; as decisões são da diretoria. Responsabilidade técnica: ${B.RESP.nome}, ${B.RESP.cargo}.`, {size:8.5});
    P.semTermos = false;
    await rptSave(P.out(`Dossiê reforma tributária · ${nome}`, `Kinsey BR · Dossiê de diagnóstico da reforma tributária · ${nome} · confidencial`), `Kinsey_dossie_reforma_${String(nome).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/^EXEMPLO /, "").replace(/[^\w]+/g, "_").slice(0, 40)}.pdf`, "application/pdf"); }
  window.KT_RTD = {vFiscal, vCreditos, vErros, vComparada, passos, pdf, fisc, comFiscal};
})();
