/* ================= ROTEIROS DE CADA FLAG: O QUE É AVALIADO E EM QUE PÉ ESTÁ =================
   Cada flag (Materialidade, E, S, G) abre com o roteiro do pilar: o que se avalia quando a empresa é cadastrada,
   por que (norma de referência) e a situação de cada etapa, calculada com o que já está no sistema
   (✓ feito · ◐ em andamento · ○ pendente), com o atalho para onde se faz. Na G, os 5 princípios de governança do
   Código das Melhores Práticas de Governança Corporativa do IBGC (6ª edição, 2023), ligados às práticas, e a
   sustentabilidade econômica da empresa (valuation e viabilidade). Os roteiros não criam regra nova: leem os dados. */
const ESGC_ROT = (() => {
  if (!ESGC) return null;
  const cfg = () => ESGC.cfg(), A = id => { const x = (cfg().respostas || {})[id]; return x?.v ?? x; }, I = k => String((cfg().ind || {})[k] ?? "").trim();
  const doc = id => typeof ESGC_DOCS !== "undefined" ? ESGC_DOCS.item(id).st : null, req = id => typeof ESGC_COL !== "undefined" ? ESGC_COL.item(id).st : null;
  const OKR = st => ["respondido", "revisado", "aprovado", "na", "nm"].includes(st);
  const ghg = () => typeof ESGC_GHG !== "undefined" ? ESGC_GHG.total() : {temDados: false, e3: 0};
  const gd = n => ESGC.doc(n), gov = () => gd("esg_coleta").gov || {};
  const val = () => { try{ return typeof ESGC_FIN !== "undefined" && ESGC_FIN ? ESGC_FIN.valuation() : {erro: "—"}; }catch(e){ return {erro: e.message}; } };
  const viab = p => typeof ESGC_VIAB !== "undefined" && ESGC_VIAB ? ESGC_VIAB.todos().filter(x => !x.c.erro && (!p || (x.p.pilar || "E") === p)) : [];
  const st = (feito, parcial) => feito ? 2 : parcial ? 1 : 0;
  const algum = (...v) => v.some(Boolean);
  /* [título, o que se faz, referência, situação(), aba] */
  const R = {
    E: [
      ["Licenças e conformidade ambiental", "Licença de operação de cada unidade, condicionantes, CTF/RAPP e autuações conhecidas.", "Lei 6.938/1981 · CONAMA 237/1997 · VSME B4", () => st(A("e1") === "sim" && doc("lic") === "rec", algum(A("e1"), doc("lic") === "rec")), "documentos"],
      ["Inventário de emissões (escopos 1, 2 e 3)", "Fontes de emissão com fatores oficiais (com fonte e ano), escopo 2 por localização e escopo 3 por categoria.", "GHG Protocol · IFRS S2 · Lei 15.042/2024", () => st(ghg().temDados && ghg().e3 > 0, ghg().temDados || I("esc1")), "clima"],
      ["Riscos e oportunidades climáticos", "Riscos físicos (enchentes, secas, calor) e de transição (preço de carbono, regulação, mercado), por horizonte, com efeito financeiro.", "IFRS S2 / CBPS 02", () => st((gd("esg_ghg").riscos || []).length >= 2, (gd("esg_ghg").riscos || []).length), "clima"],
      ["Energia", "Consumo total e parcela renovável; contratos de mercado livre e I-REC.", "VSME B3 · GRI 302 · ESRS E1", () => st(I("energia") && I("energiaRenov"), I("energia") || I("energiaRenov")), "amb"],
      ["Água e efluentes", "Captação, consumo, outorgas e laudos de efluentes; estresse hídrico do local.", "VSME B6 · GRI 303 · ESRS E3", () => st(I("agua") && A("e5") === "sim", I("agua") || A("e5")), "amb"],
      ["Resíduos e economia circular", "Resíduos perigosos e não perigosos, destinação comprovada (MTR/CDF) e reciclagem.", "VSME B7 · GRI 306 · Lei 12.305/2010", () => st(I("residuos") && I("reciclados") && A("e4") === "sim", algum(I("residuos"), A("e4"), doc("resid") === "rec")), "amb"],
      ["Biodiversidade e desmatamento", "Áreas sensíveis perto das unidades; origens sem desmatamento após 31/12/2020 (satélite) na cadeia.", "VSME B5 · GRI 101/304 · ESRS E4 · EUDR", () => { const c = ESGC.avaliar().c; return st(c.eudr.n3 && c.eudr.verificados === c.eudr.n3, c.eudr.verificados || doc("areas") === "rec"); }, "amb"],
      ["Metas e plano de transição", "Metas de redução (ano-base, ano-alvo, escopos, intensidade ou absoluta) e uso de créditos de carbono.", "IFRS S2 · VSME C3", () => st((gd("esg_ghg").metas || []).length && A("e3") === "sim", (gd("esg_ghg").metas || []).length || A("e3")), "clima"],
      ["Projetos ambientais e viabilidade", "Projetos de energia, eficiência, água e frota, com VPL, TIR e custo por tCO2e evitada.", "Curva de abatimento (MACC)", () => st(viab("E").length >= 2, viab("E").length), "viab"]],
    S: [
      ["Quadro de pessoal", "Empregados por gênero, idade, região e tipo de contrato; rotatividade; terceiros.", "VSME B8 · GRI 2-7, 401 · ESRS S1", () => st(I("empregados") && doc("pessoal") === "rec", I("empregados") || doc("pessoal") === "rec"), "soc"],
      ["Saúde e segurança do trabalho", "PGR com riscos psicossociais, PCMSO, CATs, taxa de frequência de acidentes e óbitos.", "NR-1 · VSME B9 · GRI 403", () => st(I("acidentes") && A("s1") === "sim" && doc("sst") === "rec", algum(I("acidentes"), A("s1"), doc("sst") === "rec")), "soc"],
      ["Remuneração justa e igualdade salarial", "Piso da categoria, diferença salarial entre mulheres e homens e Relatório de Transparência Salarial do MTE.", "Lei 14.611/2023 · VSME B10 · GRI 405-2", () => st(I("difSalarial") && (doc("transp") === "rec" || doc("transp") === "na"), algum(I("difSalarial"), doc("transp") === "rec", OKR(req("br-igual")))), "soc"],
      ["Diversidade, equidade e inclusão", "Mulheres e grupos sub-representados na liderança e no conselho; política com metas.", "GRI 405 · Anexo ASG B3 · ESRS S1", () => st(I("mulheresLid") && A("s3") === "sim", algum(I("mulheresLid"), A("s3"), gov().consM)), "soc"],
      ["Desenvolvimento e capacitação", "Horas de treinamento por empregado e programas de desenvolvimento.", "GRI 404 · VSME B10", () => st(I("treinamento") && doc("trein") === "rec", I("treinamento") || doc("trein") === "rec"), "soc"],
      ["Relações de trabalho", "Convenções coletivas, cobertura, processos trabalhistas e autuações do MTE.", "GRI 2-30, 407 · VSME B10", () => st(A("s2") && doc("cct") === "rec", algum(A("s2"), doc("cct") === "rec", doc("proctrab") === "rec")), "soc"],
      ["Direitos humanos na cadeia", "Fornecedores avaliados quanto a trabalho escravo e infantil (lista suja, embargos, CEIS/CNEP), com plano de ação.", "GRI 408, 409, 414 · ESRS S2 · CSDDD", () => { const c = ESGC.avaliar().c; return st(A("s4") === "sim" && c.comDados, A("s4") || c.comDados); }, "soc"],
      ["Comunidades e povos tradicionais", "Impactos no entorno, conflitos, consulta prévia a indígenas e quilombolas, mecanismo de queixas.", "GRI 411, 413 · ESRS S3 · Convenção 169 da OIT", () => st(A("s5") === "nao", A("s5")), "soc"],
      ["Clientes, consumidores e dados pessoais", "Segurança do produto, práticas de venda e proteção de dados (encarregado, inventário, incidentes).", "LGPD · GRI 416-418 · ESRS S4", () => st(A("s6") === "sim" && OKR(req("br-lgpd")), algum(A("s6"), req("br-lgpd") && req("br-lgpd") !== "aberto")), "soc"],
      ["Investimento social e valor distribuído", "Doações, patrocínios e programas sociais; valor econômico distribuído a empregados, governo e comunidade.", "GRI 201-1, 413", () => { const n = typeof ESGC_FIN !== "undefined" && ESGC_FIN ? ESGC_FIN.numeros() : null; return st(n && n.dva.doacoes > 0, n || doc("social") === "rec"); }, "financeiro"]],
    G: [
      ["Estrutura de governança", "Conselho e comitês (auditoria, riscos, ESG), membros independentes, diversidade e atribuições sobre sustentabilidade.", "IFRS S1 · GRI 2-9 a 2-21 · Anexo ASG B3", () => st(gov().cons && gov().indep && A("g1") === "sim", gov().cons || A("g1")), "gov"],
      ["Ética e integridade", "Código de conduta, canal de denúncias independente, programa de integridade e diligência de terceiros.", "Lei 12.846/2013 · Decreto 11.129/2022 · GRI 205", () => st(A("g2") === "sim" && A("g3") === "sim", algum(A("g2"), A("g3"))), "govv"],
      ["Gestão de riscos e controles", "Processo para identificar, avaliar e monitorar riscos de sustentabilidade, integrado à gestão de riscos da empresa.", "IFRS S1 (gestão de riscos)", () => st(OKR(req("s1-ris-proc")) && OKR(req("s1-ris-int")), algum(req("s1-ris-proc") && req("s1-ris-proc") !== "aberto", doc("riscos") === "rec")), "coleta"],
      ["Transparência e prestação de contas", "Relatório de sustentabilidade, Formulário de Referência item 1.9, auditoria das demonstrações e asseguração.", "CVM 59 e 193/244 · GRI 2-3, 2-5", () => st(A("g5") === "sim" && A("g4") === "sim", algum(A("g5"), A("g4"), (cfg().rel || {}).auditor)), "relatorio"],
      ["Remuneração ligada a metas ESG", "Parcela da remuneração variável dos executivos ligada a metas de sustentabilidade e clima.", "IFRS S2 (métrica transversal) · GRI 2-19", () => st(Number(String(gov().remESG || "").replace(",", ".")) > 0, gov().remESG), "gov"],
      ["Partes relacionadas e equidade", "Transações com partes relacionadas formalizadas e a valor de mercado; tratamento justo dos sócios.", "IBGC · CPC 05", () => st(A("g6") === "sim", A("g6")), "govv"],
      ["Valor da empresa (valuation)", "Fluxo de caixa descontado com WACC e múltiplos, a partir do balancete, com parâmetros de mercado com fonte.", "Metodologia KinseyTec (skill de valuation)", () => { const v = val(); return st(!v.erro && !(v.alertas || []).length, !v.erro); }, "financeiro"],
      ["Viabilidade econômica dos projetos", "VPL, TIR, payback e custo de abatimento dos projetos ESG, com o WACC como taxa.", "Estudos de viabilidade", () => st(viab().length >= 2, viab().length), "viab"],
      ["Efeito financeiro dos riscos de sustentabilidade", "Cenário com o risco × cenário base: efeito no EBITDA e no valor da empresa, com faixa.", "IFRS S1 e S2 (efeitos financeiros)", () => { try{ const e = typeof ESGC_FIN !== "undefined" && ESGC_FIN ? ESGC_FIN.efeitos() : null; return st(e && !e.erro && e.out.length >= 2, e && !e.erro && e.out.length); }catch(x){ return 0; } }, "financeiro"]],
    mat: [
      ["1. Contexto da empresa", "Setor SASB, porte, modelo de negócio e cadeia de valor.", "IFRS S1 · GRI 3-1", () => st(cfg().setor && cfg().porte, cfg().setor), "empresa"],
      ["2. Lista longa de temas", "Temas do SASB do setor, do GRI e do ESRS, clima (IFRS S2) e temas da cadeia.", "IFRS S1 · ESRS 1", () => st(typeof ESGC_MAT !== "undefined" && ESGC_MAT.lista().length >= 10, typeof ESGC_MAT !== "undefined"), "materialidade"],
      ["3. Impacto nas pessoas e no meio ambiente", "Escala, alcance, irremediabilidade e probabilidade de cada tema.", "GRI 3 · ESRS 1", () => { const T = typeof ESGC_MAT !== "undefined" ? ESGC_MAT.calcular() : []; const n = T.filter(t => t.avaliado).length; return st(n >= T.length * .8, n); }, "materialidade"],
      ["4. Efeito financeiro na empresa", "Probabilidade × magnitude do efeito em caixa, financiamento e custo de capital, por horizonte.", "IFRS S1 / CBPS 01", () => { const T = gd("esg_mat").temas || {}; const n = Object.values(T).filter(x => x.fin || x.finSimples).length; return st(n >= 6, n); }, "materialidade"],
      ["5. Consulta às partes interessadas", "Investidores, colaboradores, clientes, fornecedores, comunidade e governo dão nota a cada tema.", "GRI 2-29 · GRI 3-1", () => { const T = gd("esg_mat").temas || {}; const n = Object.values(T).filter(x => x.partes || x.partesResp).length; return st(n >= 6, n); }, "links"],
      ["6. Limiar e validação", "Tema material a partir do limiar; a administração valida em ata; clima sempre avaliado.", "IFRS S1 (governança) · IFRS S2", () => st(typeof ESGC_MAT !== "undefined" && ESGC_MAT.validada(), gd("esg_mat").limiar), "materialidade"],
      ["7. Comparação com o ano anterior", "A matriz anterior fica guardada e o relatório mostra o que mudou.", "GRI 3-2", () => st(!!gd("esg_mat").anterior, false), "materialidade"]]};
  const IBGC = [["Integridade", "Agir com ética e coerência: código de conduta, canal de denúncias e programa de integridade.", ["g2", "g3"]],
    ["Transparência", "Informar além do obrigatório, inclusive o que é desfavorável: relatório de sustentabilidade e Formulário de Referência.", ["g5"]],
    ["Equidade", "Tratar sócios e partes interessadas de forma justa: partes relacionadas formalizadas e a valor de mercado.", ["g6"]],
    ["Responsabilização (accountability)", "Prestar contas com clareza e assumir as consequências: auditoria independente e conselho com independentes.", ["g4", "g1"]],
    ["Sustentabilidade", "Zelar pela viabilidade econômico-financeira de longo prazo e pelos impactos sociais e ambientais: valuation, viabilidade e materialidade.", []]];
  const ICON = ["○", "◐", "✓"], COR = ["var(--bad)", "var(--warn)", "var(--ok)"], TXT = ["pendente", "em andamento", "feito"];
  const TIT = {E: "O que avaliamos no ambiental", S: "O que é feito no social quando a empresa é cadastrada", G: "O que avaliamos na governança", mat: "Como a materialidade é feita"};
  function card(k){ const L = R[k] || []; let ok = 0, tot = L.length;
    const linhas = L.map(([t, d, ref, f, ab], i) => { let s = 0; try{ s = f(); }catch(e){} if (s === 2) ok++; return `<tr><td style="color:${COR[s]};font-size:15px;width:22px">${ICON[s]}</td><td><b>${esc(t)}</b> <span style="font-size:11.5px;color:${COR[s]};white-space:nowrap">· ${TXT[s]}</span><div class="sub" style="margin:2px 0 0;font-size:12px">${esc(d)}</div><div style="margin-top:2px;font-size:11px;color:var(--muted)">${esc(ref)}</div></td><td><button type="button" class="btn sm ghost" data-rotir="${ab}">Ir</button></td></tr>`; }).join("");
    let princ = "";
    if (k === "G") princ = `<h3 style="margin-top:6px">Princípios de governança (IBGC, Código das Melhores Práticas, 6ª edição)</h3><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px">${IBGC.map(([n, d, qs]) => { const r = qs.map(A), s = n === "Sustentabilidade" ? (() => { const v = val(); return st(!v.erro && viab().length && typeof ESGC_MAT !== "undefined" && ESGC_MAT.validada(), !v.erro || viab().length); })() : st(r.length && r.every(x => x === "sim"), r.some(Boolean));
      return `<div class="card" style="padding:10px 12px;gap:4px;display:flex;flex-direction:column;border-color:${COR[s]}"><b>${ICON[s]} ${n}</b><span class="sub" style="margin:0;font-size:12px">${esc(d)}</span></div>`; }).join("")}</div><p class="sub" style="margin:0;font-size:11.5px">Os cinco princípios do Código do IBGC (2023): integridade, transparência, equidade, responsabilização e sustentabilidade. Confira o texto vigente no site do IBGC.</p>`;
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:baseline"><h3>${TIT[k]}</h3><span class="sub" style="margin:0">${ok} de ${tot} etapas feitas</span></div>
      <div class="prog" style="height:6px"><i style="width:${tot ? ok / tot * 100 : 0}%"></i></div>${princ}<div class="tbl"><table><tbody>${linhas}</tbody></table></div></div>`; }
  /* "Ir": abre a aba certa; se já é esta página, rola até os indicadores e perguntas */
  function liga(h){ $$("[data-rotir]", h).forEach(b => b.onclick = () => { if (b.dataset.rotir === ESGC.atual()){ const alvo = h.querySelector("[data-pli]") || h.querySelector("[data-plq]"); if (alvo){ alvo.closest(".card").scrollIntoView({behavior: "smooth", block: "start"}); alvo.focus({preventScroll: true}); } return; } ESGC.ir(b.dataset.rotir); }); }
  return {card, liga, R, IBGC};
})();
window.ESGC_ROT = ESGC_ROT;
