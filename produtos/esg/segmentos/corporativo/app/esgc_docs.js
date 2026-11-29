/* ================= DOCUMENTOS DA EMPRESA (o que importar para o relatório) =================
   Lista do que a empresa envia, por área e por modo (pequenas e médias / grandes e listadas), com a norma ou o uso de
   cada documento. Cada item tem situação (pendente, recebido, não se aplica), arquivo (upload) ou link e observação.
   Documentos financeiros (balancete, balanço e DRE, ECD, ECF) seguem direto para a leitura automática da aba
   Financeiro e valuation. A lista pode ser enviada à empresa (PDF ou .csv) ou incluída no link de resposta.
   Documento de configuração: esg_docs. */
const ESGC_DOCS = (() => {
  if (!ESGC) return null;
  const P = ["pme", "grande"], G = ["grande"];
  /* [id, área, documento, para que serve (norma/uso), portes, extra] — fin: leitura automática; obr: obrigatório */
  const D = (id, area, nome, uso, porte = P, x = {}) => ({id, area, nome, uso, porte, ...x});
  const LISTA = [
    D("cnpj", "Cadastro e governança", "Cartão CNPJ, contrato social ou estatuto e alterações", "Entidade do relatório, perímetro (IFRS S1, VSME B1, GRI 2-1)", P, {obr: true}),
    D("unid", "Cadastro e governança", "Lista de unidades, controladas e coligadas, com endereço", "Perímetro de consolidação e riscos físicos por local (GHG Protocol, IFRS S2)", P, {obr: true}),
    D("org", "Cadastro e governança", "Organograma e composição do conselho, comitês e diretoria", "Governança (IFRS S1, GRI 2-9 a 2-21); diversidade (Anexo ASG B3)", P),
    D("regim", "Cadastro e governança", "Regimentos do conselho e dos comitês (atribuições de sustentabilidade)", "Governança de riscos e oportunidades (IFRS S1/S2)", G),
    D("atas", "Cadastro e governança", "Atas em que o conselho ou a diretoria tratou de sustentabilidade e clima", "Frequência e decisões (IFRS S1); validação da materialidade", G),
    D("codigo", "Cadastro e governança", "Código de conduta e política de direitos humanos", "GRI 2-23, VSME C6, ESRS G1/S1", P),
    D("integ", "Cadastro e governança", "Programa de integridade e política anticorrupção", "Lei 12.846/2013, Decreto 11.129/2022, GRI 205, VSME B11", P),
    D("denun", "Cadastro e governança", "Estatísticas do canal de denúncias (sem dados pessoais)", "GRI 2-26, ESRS G1", G),
    D("remun", "Cadastro e governança", "Política de remuneração (metas ESG na remuneração variável)", "IFRS S1/S2 (remuneração ligada a clima), Anexo ASG B3", G),
    D("riscos", "Cadastro e governança", "Política e matriz de gestão de riscos corporativos", "Gestão de riscos (IFRS S1/S2)", G),
    D("lgpd", "Cadastro e governança", "Política de privacidade, inventário de dados e nomeação do encarregado (DPO)", "LGPD, GRI 418", P),
    D("fre", "Cadastro e governança", "Formulário de Referência (último) e relatórios anteriores de sustentabilidade", "Item 1.9 ASG (Res. CVM 59), comparativos", G, {listada: true}),
    D("bal", "Financeiro", "Balancete analítico de encerramento do exercício (Excel ou CSV)", "Base de todos os números financeiros; intensidades; valuation", P, {obr: true, fin: true}),
    D("dfs", "Financeiro", "Balanço patrimonial e DRE (publicados ou assinados), com notas explicativas", "Mesma entidade e período (IFRS S1); conferência do balancete", P, {fin: true}),
    D("ant", "Financeiro", "Balancetes ou demonstrações dos 2 exercícios anteriores", "Tendências, comparativos e valuation (crescimento e margem)", P, {fin: true}),
    D("ecd", "Financeiro", "ECD (SPED Contábil) do exercício", "Balancetes mensais e razão (gastos não usuais: multas, doações, indenizações)", G, {fin: true}),
    D("ecf", "Financeiro", "ECF (SPED Fiscal) do exercício", "Conferência no plano referencial e IR/CS", G, {fin: true}),
    D("dfc", "Financeiro", "Demonstração dos fluxos de caixa e DVA (se publicada)", "Capex realizado; valor econômico distribuído (GRI 201-1)", G),
    D("capex", "Financeiro", "Orçamento e plano de investimentos (capex) dos próximos anos", "Efeitos financeiros esperados e capex de clima (IFRS S1/S2)", G),
    D("lic", "Ambiental e clima", "Licenças ambientais de operação e condicionantes", "Conformidade (VSME B4, GRI 2-27); risco legal", P, {obr: true}),
    D("ctf", "Ambiental e clima", "CTF/IBAMA e RAPP entregues", "Atividades potencialmente poluidoras", P),
    D("energia", "Ambiental e clima", "Contas de energia elétrica dos 12 meses (todas as unidades) e contratos do mercado livre/I-REC", "Escopo 2 por localização e por escolha de compra; VSME B3", P, {obr: true}),
    D("comb", "Ambiental e clima", "Consumo de combustíveis (diesel, gasolina, etanol, gás natural, GLP) por unidade e frota", "Escopo 1 (combustão estacionária e móvel)", P, {obr: true}),
    D("refrig", "Ambiental e clima", "Registro de recargas de gases refrigerantes e extintores", "Escopo 1 (emissões fugitivas)", P),
    D("agua", "Ambiental e clima", "Contas de água, outorgas e laudos de efluentes", "VSME B6, GRI 303", P),
    D("resid", "Ambiental e clima", "MTR, CDF e inventário de resíduos (perigosos e não perigosos)", "VSME B7, GRI 306", P),
    D("gee", "Ambiental e clima", "Inventário de GEE anterior e verificação (se houver)", "Comparativos, Registro Público de Emissões, ICO2 B3", P),
    D("autos", "Ambiental e clima", "Autos de infração, TACs e passivos ambientais conhecidos", "Red flags e provisões (GRI 2-27)", P),
    D("areas", "Ambiental e clima", "Mapas, CAR ou KML das áreas (agro, mineração, florestas)", "Biodiversidade, desmatamento e EUDR (VSME B5, ESRS E4)", P),
    D("pessoal", "Social e pessoas", "Quadro de pessoal no fim do período por gênero, idade, região e tipo de contrato (eSocial)", "VSME B8, GRI 2-7, 405", P, {obr: true}),
    D("folha", "Social e pessoas", "Resumo da folha: piso, média por gênero e cargo, benefícios", "VSME B10, GRI 405-2; Lei 14.611/2023", P),
    D("transp", "Social e pessoas", "Relatório de Transparência Salarial do MTE (empresas com 100+ empregados)", "Lei 14.611/2023", P),
    D("sst", "Social e pessoas", "PGR (inclusive riscos psicossociais), PCMSO, CATs e taxa de acidentes", "NR-1, VSME B9, GRI 403", P, {obr: true}),
    D("trein", "Social e pessoas", "Registros de treinamento (horas por empregado)", "VSME B10, GRI 404", P),
    D("cct", "Social e pessoas", "Convenções e acordos coletivos vigentes", "VSME B10, GRI 2-30", P),
    D("proctrab", "Social e pessoas", "Relação de processos trabalhistas e autuações do MTE", "Red flags, provisões", P),
    D("social", "Social e pessoas", "Investimentos sociais, doações e patrocínios (com comprovantes)", "GRI 201-1 e 413", G),
    D("forn", "Cadeia de fornecimento", "Lista de fornecedores com CNPJ, município e valor ou volume comprado", "Escopo 3 categoria 1; diligência da cadeia (aba Cadeia)", P, {obr: true}),
    D("compras", "Cadeia de fornecimento", "Política de compras responsáveis e contratos-modelo com cláusulas ESG", "GRI 308/414, ESRS S2, CSDDD", P),
    D("avforn", "Cadeia de fornecimento", "Avaliações e auditorias de fornecedores já feitas", "Due diligence de direitos humanos (VSME C6, GRI 414)", G)
  ];
  const ST = [["pend", "Pendente"], ["rec", "Recebido"], ["na", "Não se aplica"]];
  const d = () => ESGC.doc("esg_docs"), item = id => (d().d || {})[id] || {};
  const lista = () => { const op = ESGC.opcoes(); return LISTA.filter(x => x.porte.includes(op.porte) && (!x.listada || op.listada)); };
  const progresso = () => { const L = lista(), ok = L.filter(x => ["rec", "na"].includes(item(x.id).st)).length, obr = L.filter(x => x.obr && item(x.id).st !== "rec" && item(x.id).st !== "na").length; return {n: L.length, ok, pct: L.length ? Math.round(ok / L.length * 100) : 0, obrPend: obr}; };
  function salva(id, patch){ const M = {...(d().d || {})}; M[id] = {...(M[id] || {}), ...patch, em: nowISO(), por: Store.me.id || ""}; return ESGC.grava("esg_docs", {d: M}); }

  function render(h){ const L = lista(), pr = progresso(), ro = ESGC.ro(), areas = [...new Set(L.map(x => x.area))];
    h.innerHTML = `${ESGC.card(`Documentos da empresa · ${pr.ok} de ${pr.n} (${pr.pct}%)${pr.obrPend ? ` · <span style="color:var(--warn)">${pr.obrPend} obrigatório(s) pendente(s)</span>` : ""}`, `<div class="prog" style="height:8px"><i style="width:${pr.pct}%"></i></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm primary" id="dc-pdf">Lista para enviar à empresa (PDF)</button><button type="button" class="btn sm" id="dc-csv">Lista (.csv)</button>${typeof ESGC_LINK !== "undefined" ? `<button type="button" class="btn sm ghost" id="dc-link">Pedir por link de resposta</button>` : ""}</div>`,
      "Os documentos financeiros vão direto para a leitura automática (aba Financeiro e valuation). Dados pessoais e sensíveis só com base legal e consentimento (LGPD).")}
      ${areas.map(a => ESGC.card(esc(a), `<div class="tbl"><table><thead><tr><th>Documento</th><th>Para que serve</th><th>Situação</th><th>Arquivo ou link</th></tr></thead><tbody>${L.filter(x => x.area === a).map(x => { const i = item(x.id);
        return `<tr><td style="min-width:220px"><b>${esc(x.nome)}</b>${x.obr ? ` <span class="pill r-medio" style="font-size:10px">obrigatório</span>` : ""}</td><td style="font-size:12px;min-width:170px">${esc(x.uso)}</td>
          <td>${ESGC.sel(`data-dcst="${x.id}"`, i.st || "pend", ST)}</td>
          <td style="min-width:210px">${i.url ? `<a href="${esc(i.url)}" target="_blank" rel="noopener">${esc(i.nome || "abrir")}</a> ` : ""}${ro ? "" : `<label class="btn sm ghost" style="cursor:pointer">${x.fin ? "Importar" : "Anexar"}<input type="file" data-dcup="${x.id}" ${x.fin ? 'accept=".csv,.txt,.xlsx,.xlsm,.ods,.pdf"' : ""} multiple hidden></label> <input data-dclink="${x.id}" placeholder="ou cole um link" value="${esc(i.url && !/^data:/.test(i.url) ? i.url : "")}" style="width:130px">`}</td></tr>`; }).join("")}</tbody></table></div>`)).join("")}`;
    $$("[data-dcst]", h).forEach(s => s.onchange = () => { salva(s.dataset.dcst, {st: s.value}); render(h); });
    $$("[data-dclink]", h).forEach(i => i.onchange = () => { const v = i.value.trim(); salva(i.dataset.dclink, {url: v, nome: v ? "link" : "", st: v ? "rec" : item(i.dataset.dclink).st}); render(h); });
    $$("[data-dcup]", h).forEach(i => i.onchange = async () => { const id = i.dataset.dcup, x = LISTA.find(y => y.id === id), fs = [...i.files]; if (!fs.length) return;
      if (x.fin && typeof ESGC_FIN !== "undefined"){ const r = await ESGC_FIN.importar(fs); if (r.ok) salva(id, {st: "rec", nome: fs.map(f => f.name).join(", ")}); render(h); return; }
      const f = fs[0]; if (!Store.db && f.size > 1.5e6){ toast("No modo local, anexe arquivos de até 1,5 MB ou cole um link"); return; }
      try{ const u = await Store.upload(f, {nome: f.name, natureza: "esg"}); salva(id, {st: "rec", url: u.url, nome: f.name}); toast("Documento anexado"); }catch(e){ toast("Não foi possível anexar"); } render(h); });
    const q = (id, fn) => { const e = $(id, h); if (e) e.onclick = fn; };
    q("#dc-csv", () => { const qq = v => `"${String(v ?? "").replace(/"/g, '""')}"`, sl = Object.fromEntries(ST);
      rptSave(new TextEncoder().encode("﻿" + [["Área", "Documento", "Para que serve", "Obrigatório", "Situação"].map(qq).join(";"), ...L.map(x => [x.area, x.nome, x.uso, x.obr ? "sim" : "", sl[item(x.id).st || "pend"]].map(qq).join(";"))].join("\n")), `KinseyTec_ESG_documentos_${new Date().toISOString().slice(0, 10)}.csv`, "text/csv").catch(() => {}); });
    q("#dc-pdf", () => pdf(L));
    q("#dc-link", () => { ESGC_LINK.novo({tipo: "docs"}); });
  }
  function pdf(L){ const cli = CLI(), P = KTPdf(), NAVY = [1, 31, 75], OURO = [212, 167, 44], MUT = [90, 101, 120];
    P.page(); P.rect(0, 0, P.W, 70, NAVY); P.rect(0, 70, P.W, 4, OURO); P.text(P.M, 34, "Documentos para o relatório de sustentabilidade", 16, true, [255, 255, 255]); P.text(P.M, 54, `${cli.nome} · ${ESGC.PORTES[ESGC.opcoes().porte][0]}`, 10, false, [200, 210, 225]); P.y = 92;
    P.para("Envie os documentos abaixo pelo link de resposta ou à equipe Kinsey. Os marcados como obrigatórios são necessários para o relatório; os demais melhoram a qualidade e a asseguração. Dados pessoais só com base legal (LGPD).", {size: 9, color: MUT});
    [...new Set(L.map(x => x.area))].forEach(a => { P.h2(a); P.table([{t: "Documento", w: .5}, {t: "Para que serve", w: .36}, {t: "Situação", w: .14}], L.filter(x => x.area === a).map(x => [{t: x.nome + (x.obr ? " (obrigatório)" : ""), b: !!x.obr}, x.uso, ({pend: "pendente", rec: "recebido", na: "não se aplica"})[item(x.id).st || "pend"]]), {size: 7.8}); });
    rptSave(P.out("Documentos ESG", `${cli.nome} · documentos para o relatório de sustentabilidade`, false), `KinseyTec_ESG_lista_documentos_${new Date().toISOString().slice(0, 10)}.pdf`, "application/pdf").then(() => toast("Lista gerada")).catch(() => {}); }
  ESGC.aba({id: "documentos", nome: "Documentos", ordem: 2.5, render});
  return {LISTA, lista, item, progresso, salva, ST};
})();
window.ESGC_DOCS = ESGC_DOCS;
