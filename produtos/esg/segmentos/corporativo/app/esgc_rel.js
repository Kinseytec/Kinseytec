/* ================= RELATÓRIO DE SUSTENTABILIDADE, VERSÃO CONGELADA E PACOTE DO AUDITOR =================
   Dois formatos:
   · Pequenas e médias (VSME): sobre o relatório, práticas (B2), indicadores B3-B11, módulo abrangente se escolhido,
     materialidade simplificada, GEE, cadeia, red flags e plano de ação, índice VSME e metodologia.
   · Grandes e listadas (CBPS 01/02 = IFRS S1/S2, com GRI): sobre o relatório (entidade, período, normas, declaração de
     conformidade, alívios, asseguração, regime CVM), mensagem da administração, perfil e cadeia de valor,
     materialidade, governança, estratégia, gestão de riscos, métricas e metas, temas materiais, índices e anexos.
   Congelamento: SHA-256 de todos os dados ESG usados (empresa, materialidade, coleta, GEE com os fatores e notas da
   cadeia). Só fica "completo" quando todo requisito aplicável estiver respondido ou justificado. Qualquer mudança
   depois exige nova versão. Pacote do auditor: os dados, a trilha de cada requisito e os fatores, com o mesmo hash. */
(() => {
  if (!ESGC) return;
  const C = ESGCAT, NAVY = [1, 31, 75], AZUL = [4, 115, 195], CIANO = [56, 182, 255], MUT = [90, 101, 120], VERDE = [46, 125, 50], AMB = [178, 106, 0], VERM = [198, 40, 40];
  const rel = () => ESGC.cfg().rel || {}, nomeArq = t => String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w]+/g, "_").slice(0, 40);
  const cor = v => v == null ? MUT : v >= 75 ? VERDE : v >= 50 ? AMB : VERM;
  function dados(){ const a = ESGC.avaliar(); return {empresa: ESGC.doc("esg_empresa"), mat: ESGC.doc("esg_mat"), coleta: ESGC.doc("esg_coleta"), ghg: ESGC.doc("esg_ghg"),
    cadeia: a.c.F.map(({s, f}) => ({id: s.id, nivel: s.nivel, doc: s.doc || "", nota: f.nota, E: f.E, S: f.S, G: f.G, semDados: !!f.semDados})), notas: {cons: a.cons, empresa: a.p.nota, cadeia: a.c.nota}}; }
  const limpa = o => JSON.parse(JSON.stringify(o, (k, v) => k === "em" || k === "por" || k === "versoes" ? undefined : v));
  async function hash(o){ const b = new TextEncoder().encode(JSON.stringify(limpa(o))); const h = await crypto.subtle.digest("SHA-256", b); return [...new Uint8Array(h)].map(x => x.toString(16).padStart(2, "0")).join(""); }
  function prontidao(){ const op = ESGC.opcoes(), pr = typeof ESGC_COL !== "undefined" ? ESGC_COL.progresso() : {n: 0, ok: 0, pct: 100}, M = typeof ESGC_MAT !== "undefined" ? ESGC_MAT.calcular() : [], G = typeof ESGC_GHG !== "undefined" ? ESGC_GHG.total() : {temDados: false};
    const L = [["Requisitos respondidos ou justificados", pr.ok === pr.n, `${pr.ok} de ${pr.n}`], ["Materialidade validada pela administração", typeof ESGC_MAT !== "undefined" && ESGC_MAT.validada(), ""], ["Temas sem pendência (clima justificado se não material)", !M.some(t => t.pendente), M.filter(t => t.pendente).map(t => t.nome.split(" (")[0]).join(", ")],
      ["Inventário de GEE com escopos 1 e 2", G.temDados, G.semFator ? `${G.semFator} fonte(s) sem fator` : ""], ["Mensagem da administração", !!String(rel().msg || "").trim(), ""]];
    if (op.porte === "grande") L.push(["Asseguração: auditor e nível informados", !!String(rel().auditor || "").trim(), ""]);
    return {L, completo: L.every(x => x[1]), pr}; }

  /* ---------- PDF ---------- */
  function pdf(versao){
    try{ const a = ESGC.avaliar(), op = a.op, pme = op.porte === "pme", cli = CLI(), e = ESGC.cfg(), R = rel(), I = e.ind || {}, P = KTPdf(), M = P.M, CW = P.CW;
      const col = typeof ESGC_COL !== "undefined" ? ESGC_COL : null, G = typeof ESGC_GHG !== "undefined" ? ESGC_GHG : null, MAT = a.M, mat = MAT.filter(t => t.material), gt = G ? G.total() : null;
      const req = (re, fn) => col ? col.lista().filter(r => re.test(r.grupo) && (!fn || fn(r))) : [];
      const resp = r => { const x = col.item(r.id); return x.st === "na" || x.st === "nm" ? `Omitido (${x.st === "na" ? "não se aplica" : "não material"})${x.resp ? ": " + x.resp : ""}` : String(x.resp || "").trim() || "Informação não disponível no período; com plano para obter."; };
      const blocoReq = L => L.forEach(r => { P.para(`${r.titulo} · ${r.norma}`, {size: 9.5, bold: true, color: NAVY, gap: 1}); P.para(resp(r), {size: 9, gap: 6}); });
      let n = 0; const H = t => P.h1(++n, t);
      const ano = e.exercicio || I.ano || String(new Date().getFullYear() - 1);
      /* capa */
      P.page(); P.rect(0, 0, P.W, P.H, NAVY); P.rect(0, P.H - 8, P.W, 8, AZUL); P.rect(M, 196, 60, 3, CIANO);
      P.text(M, 230, pme ? "Relatório de sustentabilidade" : "Relatório de informações financeiras", 24, true, [255, 255, 255]);
      if (!pme) P.text(M, 258, "relacionadas à sustentabilidade", 24, true, [255, 255, 255]);
      P.text(M, pme ? 262 : 292, cli.nome, 15, true, [61, 220, 151]);
      P.text(M, pme ? 284 : 314, `${cli.doc ? "CNPJ " + cli.doc + " · " : ""}exercício ${ano} · ${pme ? "base VSME (EFRAG)" : "CBPS 01 e 02 (IFRS S1 e S2) e GRI"}`, 10, false, [200, 210, 225]);
      P.text(M, pme ? 320 : 350, `Nota ESG consolidada ${ESGC.n0(a.cons)} · empresa ${ESGC.n0(a.p.nota)} · cadeia ${ESGC.n0(a.c.nota)}`, 12, true, [255, 255, 255]);
      if (versao) P.text(M, P.H - 96, `Versão ${versao.n} congelada em ${dt(versao.em)} · ${versao.completo ? "completa" : "INCOMPLETA (rascunho)"} · SHA-256 ${versao.hash.slice(0, 32)}…`, 7.5, false, [200, 210, 225]);
      P.text(M, P.H - 70, "KinseyTec · Tecnologia que conecta, protege e revela.", 9, true, [200, 210, 225]);
      /* sobre o relatório */
      P.page(); H("Sobre o relatório");
      P.para(`Entidade: ${cli.nome}${cli.doc ? ` (CNPJ ${cli.doc})` : ""}, a mesma das demonstrações financeiras. Período: exercício ${ano}. ${pme ? `Norma: VSME (EFRAG), módulo ${e.abrangente ? "básico e abrangente" : "básico"}, adaptado às obrigações brasileiras.` : `Normas: CBPS 01 e CBPS 02 (IFRS S1 e IFRS S2), com conteúdos GRI e correspondência ESRS, SASB (${(C.SETORES[e.setor] || {sics: "setor a definir"}).sics}) e ODS.`}`);
      if (!pme){ const pr = prontidao(); P.para(pr.completo ? "Declaração: a administração declara que este relatório atende aos requisitos aplicáveis do CBPS 01 e do CBPS 02." : "Este relatório ainda não atende a todos os requisitos do CBPS 01 e 02: a declaração explícita de conformidade não é feita; omissões estão no índice.", {size: 9.5});
        if (e.climaPrimeiro) P.para("Alívio de transição usado: apenas informações de clima (CBPS 02) no primeiro ano de aplicação.", {size: 9.5});
        P.para(`Regime CVM: desde a Resolução CVM 244/2026 o relatório é voluntário para companhias abertas; a companhia que opta segue o CBPS 01 e 02 por inteiro, com asseguração de auditor independente registrado na CVM, por pelo menos 3 exercícios seguidos.${e.listada ? "" : " A empresa não é companhia aberta: relatório voluntário."}`, {size: 9, color: MUT}); }
      P.para(`Asseguração: ${R.auditor ? `${R.auditor}${R.nivel ? `, asseguração ${R.nivel}` : ""}` : "sem asseguração independente neste período"}. Contato: ${R.contato || "—"}.`, {size: 9.5});
      if (R.msg){ H("Mensagem da administração"); P.para(R.msg); }
      /* perfil e cadeia */
      H(pme ? "Perfil e cadeia de fornecimento" : "Perfil e cadeia de valor");
      P.para(`Setor: ${(C.SETORES[e.setor] || {nome: "não informado"}).nome}. ${e.receita ? `Receita bruta: R$ ${e.receita} milhões. ` : ""}${I.empregados || e.empregados ? `Empregados: ${I.empregados || e.empregados}. ` : ""}Cadeia monitorada: ${a.c.n} fornecedores (N1 ${a.c.porNivel.N1} · N2 ${a.c.porNivel.N2} · N3 ${a.c.porNivel.N3}), nota ESG média ${ESGC.n0(a.c.nota)}; ${a.c.faixas.critico} com nota crítica; rastreio até a origem em ${a.c.rastreio.n1ComCadeiaAteN3} de ${a.c.rastreio.n1} fornecedores diretos; ${a.c.eudr.verificados} de ${a.c.eudr.n3} origens verificadas por satélite, ${a.c.eudr.comDesmatamento} com desmatamento após 31/12/2020.`, {size: 9.5});
      /* materialidade */
      H("Materialidade");
      P.para(pme ? "Avaliação simplificada (VSME): uma nota de 0 a 5 para o impacto da empresa nas pessoas e no meio ambiente e outra para o efeito financeiro na empresa." : "Dupla materialidade: impacto (GRI 3 e ESRS 1: escala, alcance, irremediabilidade e probabilidade) e financeira (IFRS S1: probabilidade × magnitude do efeito em caixa, financiamento ou custo de capital, por horizonte). Lista longa a partir do SASB do setor, GRI, ESRS, IFRS S2 e evidências da cadeia; consulta às partes interessadas.", {size: 9});
      P.table([{t: "Tema", w: .36}, {t: "Impacto", w: .1}, {t: "Financeira", w: .11}, {t: "Lente", w: .2}, {t: "Material", w: .23}], MAT.map(t => [{t: t.nome, b: t.material}, fmt(t.impacto, 1), fmt(t.fin, 1), t.lente, {t: t.material ? `Sim · ${t.quadrante}` : "Não", b: t.material, c: t.material ? VERM : MUT}]), {size: 7.8});
      const v = ESGC.doc("esg_mat").validacao; P.para(v?.em ? `Validada pela administração em ${new Date(v.em).toLocaleDateString("pt-BR")}${v.ata ? ` (${v.ata})` : ""}.` : "Matriz ainda não validada pela administração.", {size: 8.5, color: MUT});
      if (pme){
        /* VSME: blocos */
        H("Informações gerais e práticas (B1, B2)"); blocoReq(req(/^Base$/));
        H("Ambiental (B3 a B7)"); blocoReq(req(/^Ambiental$/));
        H("Social (B8 a B10)"); blocoReq(req(/^Social$/));
        H("Governança (B11) e obrigações brasileiras"); blocoReq(req(/^Governança$|^Brasil$/));
        if (e.abrangente){ H("Módulo abrangente (C1 a C9)"); blocoReq(req(/^Abrangente$/)); }
      } else {
        H("Governança"); blocoReq(req(/^Governança$/));
        const g = ESGC.doc("esg_coleta").gov || {}; if (g.cons) P.para(`Conselho: ${g.cons} membros (${g.consM || 0} mulheres, ${g.consSub || 0} de comunidade sub-representada, ${g.indep || 0} independentes). Diretoria estatutária: ${g.dir || "—"} (${g.dirM || 0} mulheres, ${g.dirSub || 0} de comunidade sub-representada). Remuneração variável ligada a metas ESG: ${g.remESG || "—"}%.`, {size: 9});
        H("Estratégia"); blocoReq(req(/^Estratégia$/));
        if (G && G.riscosTexto()){ P.h2("Riscos e oportunidades climáticos"); const RC = ESGC.doc("esg_ghg").riscos || [], tp = Object.fromEntries(C.RISCO_CLIMA), hz = Object.fromEntries(C.HORIZONTES);
          P.table([{t: "Tipo", w: .26}, {t: "Descrição", w: .3}, {t: "Horizonte", w: .1}, {t: "Prob.", w: .06}, {t: "Efeito", w: .12}, {t: "Resposta", w: .16}], RC.map(r => [tp[r.tipo] || r.tipo, r.desc || "", hz[r.horiz] || "—", r.prob || "—", r.efeito || "—", r.resp || "—"]), {size: 7.4}); }
        H("Gestão de riscos"); blocoReq(req(/^Gestão de riscos$/));
        H("Métricas e metas"); blocoReq(req(/^Métricas e metas$/, r => !/^s2-met-(trans|fis|op|capex|preco|rem)$/.test(r.id)));
        if (G){ P.h2("Métricas transversais da IFRS S2"); P.table([{t: "Métrica", w: .35}, {t: "Valor e apuração", w: .65}], C.S2_TRANSVERSAIS.map(([id, l]) => [l, id === "s2-met-ghg" ? `${fmt(gt.e1 + gt.e2loc + gt.e3, 1)} tCO2e` : G.transversal(id) || "não informado"]), {size: 7.8}); }
        H("Temas materiais"); blocoReq(req(/^Temas materiais$/));
        H("Formulário de Referência e B3"); blocoReq(req(/^B3 e CVM$|^Regime CVM$/)); blocoReq(req(/^GRI$|^Brasil$/));
      }
      /* GEE e indicadores (os dois) */
      H("Emissões de GEE e indicadores");
      if (gt && gt.temDados){ P.table([{t: "Escopo", w: .5}, {t: "tCO2e", w: .25}, {t: "Observação", w: .25}], [["Escopo 1 · emissões diretas", fmt(gt.e1, 1), ""], ["Escopo 2 · por localização", fmt(gt.e2loc, 1), "exigido pela IFRS S2"], ["Escopo 2 · por escolha de compra", gt.e2merc ? fmt(gt.e2merc, 1) : "—", "informativo"], ["Escopo 3", gt.e3 ? fmt(gt.e3, 1) : "não calculado", ""], ["Intensidade (1 + 2) por R$ mi de receita", gt.intens != null ? fmt(gt.intens, 2) : "—", ""]], {size: 8});
        const FT = (ESGC.doc("esg_ghg").fatores || []).filter(f => num(f.valor) != null); if (FT.length) P.para("Fatores: " + FT.map(f => `${f.nome} ${f.valor} kgCO2e/${f.unidade} (${f.fonte || "fonte não informada"}${f.ano ? ", " + f.ano : ""}${f.versao ? ", v" + f.versao : ""})`).join("; ") + ".", {size: 7.6, color: MUT}); }
      else P.para(`Inventário de GEE ainda não calculado no sistema.${I.esc1 ? ` Valores informados: escopo 1 ${I.esc1} tCO2e, escopo 2 ${I.esc2 || "—"} tCO2e.` : ""}`, {size: 9});
      const IND = ESGC.IND.filter(([k]) => String(I[k] ?? "").trim());
      if (IND.length) P.table([{t: "Indicador", w: .55}, {t: "Valor", w: .2}, {t: "Unidade", w: .25}], IND.map(([k, l, u]) => [l, String(I[k]), u]), {size: 8});
      /* red flags */
      H("Pontos de atenção e plano de ação");
      if (a.flags.length) P.table([{t: "Nível", w: .08}, {t: "Ponto", w: .44}, {t: "Ação", w: .36}, {t: "Origem", w: .12}], a.flags.map(f => [{t: f.lvl === "alto" ? "Alta" : "Média", b: true, c: f.lvl === "alto" ? VERM : AMB}, f.txt, f.acao, f.origem]), {size: 7.6});
      else P.para("Nenhum ponto de atenção relevante na data do relatório.");
      /* índices */
      if (col){ const X = col.indices(); H("Índices de conteúdo");
        const tb = (t, L) => { if (!L.length) return; P.h2(t); P.table([{t: "Código", w: .22}, {t: "Conteúdo", w: .4}, {t: "Onde", w: .18}, {t: "Situação", w: .2}], L.map(x => [x.cod, x.item, x.onde, x.sit]), {size: 7}); };
        if (pme) tb("VSME", X.vsme); else { tb("CBPS 01 e 02 (IFRS S1 e S2)", X.ifrs); tb("GRI", X.gri); tb("Formulário de Referência, B3 e GHG Protocol", X.b3); tb("ESRS", X.esrs); }
        tb("ODS", X.ods); }
      /* metodologia */
      H("Metodologia");
      P.para("Notas ESG: método das cadeias KinseyTec (6 temas, base ESRS e GRI 13; nota = 35% ambiental + 35% social + 30% governança); práticas da empresa: sim = 1, parcial = 0,5, não = 0, perguntas de risco invertidas; nota consolidada = 60% empresa + 40% cadeia, máximo 59 com red flag alta. Materialidade: limiar " + fmt(typeof ESGC_MAT !== "undefined" ? ESGC_MAT.lim() : 2.5, 1) + " em qualquer lente. GEE: GHG Protocol Corporate Standard e Programa Brasileiro GHG Protocol, com fatores oficiais carregados por ano, fonte e versão. Pré-análise automática a partir das evidências registradas: não substitui a asseguração do auditor independente.", {size: 8, color: MUT});
      if (versao) P.para(`Versão ${versao.n} congelada em ${dt(versao.em)}. Hash SHA-256 dos dados: ${versao.hash}.`, {size: 7.5, color: MUT});
      rptSave(P.out(`Relatório de sustentabilidade · ${cli.nome}`, `${cli.nome} · relatório de sustentabilidade ${ano}${versao ? ` · v${versao.n}` : " · rascunho"} · confidencial`, true), `KinseyTec_Relatorio_Sustentabilidade_${nomeArq(cli.nome)}_${ano}${versao ? "_v" + versao.n : ""}.pdf`, "application/pdf").then(() => toast("Relatório gerado"));
    }catch(err){ console.error(err); toast("Não foi possível gerar o relatório"); }
  }

  /* ---------- tela ---------- */
  function render(h){ const pr = prontidao(), R = rel(), V = ESGC.cfg().versoes || [], op = ESGC.opcoes(), ro = ESGC.ro();
    h.innerHTML = `
    ${ESGC.card(`Prontidão do relatório ${pr.completo ? "· pronto para congelar" : ""}`, `<ul style="margin:0;padding-left:0;list-style:none;display:flex;flex-direction:column;gap:6px">${pr.L.map(([t, ok, x]) => `<li><span style="color:${ok ? "var(--ok)" : "var(--warn)"}">${ok ? "✓" : "○"}</span> ${esc(t)}${x ? ` <span class="sub" style="margin:0">(${esc(x)})</span>` : ""}</li>`).join("")}</ul>`)}
    ${ESGC.card("Informações do relatório", `<div class="fld"><label for="rl-msg">Mensagem da administração (texto da empresa)</label><textarea id="rl-msg" ${ro}>${esc(R.msg || "")}</textarea></div>
      <div class="form" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))"><div class="fld"><label for="rl-aud">Auditor independente${op.porte === "grande" ? " (registrado na CVM)" : ""}</label><input id="rl-aud" value="${esc(R.auditor || "")}" ${ro}></div><div class="fld"><label>Nível de asseguração</label>${ESGC.sel("id=rl-niv", R.nivel || "", [["", "—"], ["limitada", "Limitada"], ["razoável", "Razoável"]])}</div><div class="fld"><label for="rl-ct">Contato do relatório</label><input id="rl-ct" value="${esc(R.contato || "")}" ${ro}></div></div>
      ${ro ? "" : `<div><button type="button" class="btn sm" id="rl-save">Gravar</button></div>`}`)}
    ${ESGC.card("Gerar e congelar", `<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" id="rl-pdf">Relatório ${op.porte === "pme" ? "VSME" : "CBPS 01/02 + GRI"} (PDF, rascunho)</button>${ro ? "" : `<button type="button" class="btn" id="rl-cong">Congelar versão</button>`}<button type="button" class="btn ghost" id="rl-aud-pk">Pacote do auditor (.json)</button></div>
      ${V.length ? `<div class="tbl"><table><thead><tr><th>Versão</th><th>Data</th><th>Situação</th><th>SHA-256</th><th></th></tr></thead><tbody>${V.slice().reverse().map(x => `<tr><td>v${x.n}</td><td>${dt(x.em)}</td><td>${x.completo ? "Completa" : "Incompleta"}</td><td class="mono" style="font-size:11px">${x.hash.slice(0, 20)}…</td><td><button type="button" class="btn sm ghost" data-rlv="${x.n}">PDF</button></td></tr>`).join("")}</tbody></table></div>` : ""}`,
      "A versão congelada guarda o hash de todos os dados ESG usados. Se algo mudar depois, o PDF da versão avisa e é preciso congelar uma nova.")}`;
    const q = (id, f) => { const e = $(id, h); if (e) e.onclick = f; };
    q("#rl-save", () => { ESGC.grava("esg_empresa", {rel: {...rel(), msg: $("#rl-msg", h).value, auditor: $("#rl-aud", h).value.trim(), nivel: $("#rl-niv", h).value, contato: $("#rl-ct", h).value.trim()}}); toast("Gravado"); render(h); });
    q("#rl-pdf", () => pdf(null));
    q("#rl-cong", async () => { const p = prontidao(); if (!p.completo && !confirm("O relatório ainda tem pendências. Congelar como versão INCOMPLETA (rascunho)?")) return;
      const hs = await hash(dados()), L = ESGC.cfg().versoes || [], x = {n: L.length + 1, em: nowISO(), por: Store.me.id || "", hash: hs, completo: p.completo};
      await ESGC.grava("esg_empresa", {versoes: [...L, x]}); toast(`Versão ${x.n} congelada`); render(h); pdf(x); });
    q("#rl-aud-pk", async () => { const D = dados(), hs = await hash(D), cli = CLI();
      const trilha = typeof ESGC_COL !== "undefined" ? ESGC_COL.lista().map(r => { const x = ESGC_COL.item(r.id); return {id: r.id, norma: r.norma, requisito: r.titulo, situacao: x.st || "aberto", resposta: x.resp || "", evidencia: x.evid || "", responsavel: x.respons || "", historico: x.hist || [], fonte: x.fonte || "empresa"}; }) : [];
      const pk = {formato: "kinseytec-esg-auditor", versao: 1, geradoEm: nowISO(), empresa: {nome: cli.nome, cnpj: cli.doc}, sha256: hs, versoesCongeladas: ESGC.cfg().versoes || [], trilha, fatores: (D.ghg.fatores || []), dados: limpa(D)};
      rptSave(new TextEncoder().encode(JSON.stringify(pk, null, 1)), `KinseyTec_ESG_pacote_auditor_${nomeArq(cli.nome)}_${pk.geradoEm.slice(0, 10)}.json`, "application/json").then(() => toast("Pacote do auditor exportado")).catch(() => {}); });
    $$("[data-rlv]", h).forEach(b => b.onclick = async () => { const x = V.find(y => y.n == b.dataset.rlv), hs = await hash(dados()); if (hs !== x.hash) toast("Atenção: os dados mudaram desde esta versão; o PDF mostra os dados atuais"); pdf(x); });
  }
  ESGC.aba({id: "relatorio", nome: "Relatório", ordem: 8, render});
  window.ESGC_REL = {pdf, prontidao, hash, dados};
})();
