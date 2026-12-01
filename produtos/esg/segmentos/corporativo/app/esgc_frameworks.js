/* Relatórios · Frameworks: aderência da empresa a cada framework ESG, num só lugar.
   - Os que já estruturam o sistema (CBPS/IFRS S1 e S2, GRI, VSME, B3 e FR 1.9, ESRS, SASB, ODS) vêm dos índices de conteúdo.
   - Os que entraram nesta versão têm a lista de itens de cada um, com sugestão automática a partir das respostas, documentos,
     inventário, materialidade, stakeholders, cadeia e mapa da área, e a confirmação do consultor item a item:
     TNFD (natureza), TCFD (clima), Taxonomia Sustentável Brasileira, CDP, SBTi, Pacto Global da ONU e Princípios do Equador.
   Situação de cada framework registrada em 01/12/2026, com a fonte; itens marcados [conferir] mudam com frequência.
   Documento: esg_frameworks ({usa: {fw: bool}, itens: {"fw.item": {st, obs, por, em}}}). */
const ESGC_FW = (() => {
  if (typeof ESGC === "undefined" || !ESGC) return null;
  const d = () => ESGC.doc("esg_frameworks"), sv = p => ESGC.grava("esg_frameworks", p);
  const R_ = ESGC.FLAGS.find(f => f[0] === "rel"); if (R_ && !R_[3].includes("frameworks")) R_[3].splice(Math.max(0, R_[3].indexOf("indices") + 1), 0, "frameworks");
  const VAL = {sim: 1, parcial: .5, nao: 0}, INV = new Set(["e7", "s2", "s5", "g8"]);
  const ST = [["", "Sugestão do sistema"], ["sim", "Atende"], ["parcial", "Parcial"], ["nao", "Não atende"], ["na", "Não se aplica"]], STV = {sim: 1, parcial: .5, nao: 0};

  /* ---------- evidências do sistema ---------- */
  const resp = id => { const v = ((ESGC.cfg().respostas || {})[id] || {}).v ?? (ESGC.cfg().respostas || {})[id]; if (!(v in VAL)) return null; return INV.has(id) ? 1 - VAL[v] : VAL[v]; };
  const QN = Object.fromEntries([...(ESGC.Q || []), ...((window.ESGC_BASE && ESGC_BASE.NOVAS) || [])].map(([id, , txt]) => [id, txt]));
  /* média das respostas conhecidas; devolve {v, por} */
  const q = (...ids) => { const v = ids.map(resp).filter(x => x != null); return v.length ? {v: v.reduce((a, b) => a + b, 0) / v.length, por: `Base inicial: ${ids.filter(i => resp(i) != null).map(i => (QN[i] || i).replace(/\?$/, "")).slice(0, 2).join("; ")}`} : null; };
  const sim = (ok, por, parcial) => ({v: ok ? 1 : parcial ? .5 : 0, por});
  const ghg = () => { try{ return typeof ESGC_GHG !== "undefined" ? ESGC_GHG.total() : null; }catch(e){ return null; } };
  const gd = n => ESGC.doc(n) || {};
  const doc = id => { try{ return typeof ESGC_DOCS !== "undefined" && ESGC_DOCS.item(id).st === "rec"; }catch(e){ return false; } };
  const partes = () => window.ESGC_PARTES ? ESGC_PARTES.status() : null;
  const matOk = () => typeof ESGC_MAT !== "undefined" && ESGC_MAT.validada();
  const cad = () => { try{ return ESGC.cadeia(); }catch(e){ return {n: 0}; } };
  const areas = () => Object.values(gd("esg_carbono").areas || {}).filter(a => a && a.an);
  const melhor = (...xs) => xs.filter(Boolean).sort((a, b) => b.v - a.v)[0] || null;
  /* itens comuns */
  const E_ = {
    inv12: () => { const t = ghg(); return t && t.temDados ? sim(t.e1 + t.e2loc > 0, `Inventário: escopo 1 ${fmt(t.e1, 0)} e escopo 2 ${fmt(t.e2loc, 0)} tCO2e`) : q("e2"); },
    inv3: () => { const t = ghg(); return t && t.e3 > 0 ? sim(true, `Escopo 3: ${fmt(t.e3, 0)} tCO2e`) : q("e6"); },
    metas: () => { const n = (gd("esg_ghg").metas || []).length; return n ? sim(true, `${n} meta(s) no inventário`) : q("e3"); },
    riscosClima: () => { const n = (gd("esg_ghg").riscos || []).length; return melhor(n ? sim(true, `${n} risco(s) climático(s) avaliado(s)`) : null, q("a2")); },
    govConselho: () => q("i8", "g1"), govGestao: () => q("e8", "g1"), riscos: () => q("g7"),
    natureza: () => melhor(q("i2"), areas().length ? sim(true, `${areas().length} área(s) cruzada(s) com as bases do INPE`, false) : null),
    local: () => { const c = cad(), a = areas().length; return c.n || a ? sim(true, `${c.n || 0} empresa(s) da cadeia no Globo ESG${a ? ` e ${a} área(s) analisada(s)` : ""}`) : null; },
    cadeiaDD: () => melhor(q("s4", "i5"), cad().n ? sim(cad().rastreio && cad().rastreio.n1ComCadeiaAteN3 > 0, `Cadeia monitorada: ${cad().n} empresa(s)`, true) : null),
    partes: () => { const s = partes(); return s ? sim(s.consulta && s.registro, `${s.n} stakeholder(s) mapeado(s), ${s.resp} resposta(s), ${s.eng} registro(s)`, s.n || s.resp || s.eng) : q("a5"); },
    queixas: () => { const s = partes(); return s && s.queixas ? sim(!s.atrasadas, `${s.queixas} reclamação(ões) registrada(s), ${s.atrasadas} atrasada(s)`, true) : q("g2"); },
    verif: () => q("a6"), relato: () => q("g5"), agua: () => q("e5"), residuos: () => q("e4"), circular: () => q("i3"),
    dh: () => q("i5", "s5"), trabalho: () => q("s4"), diversidade: () => q("s3", "i4"), integridade: () => q("g3", "g2", "g8"),
    transicao: () => q("i1"), cenarios: () => q("a2"), remuneracao: () => q("i7"), licenca: () => melhor(q("e1"), doc("lic") ? sim(true, "Licença anexada em Documentos") : null),
    matDupla: () => matOk() ? sim(true, "Materialidade validada pela administração") : q("a5"),
    eudr: () => { const e = cad().eudr; return e && e.n3 ? sim(e.verificados === e.n3 && !e.comDesmatamento, `${e.verificados} de ${e.n3} origem(ns) verificada(s); ${e.comDesmatamento} com desmatamento`, e.verificados > 0) : null; },
    setor: () => ESGC.cfg().setor ? sim(true, `Setor informado no cadastro`) : sim(false, "Setor não informado no cadastro"),
    projetos: () => { const P = gd("esg_carbono").proj || []; return P.length ? sim(true, `${P.length} projeto(s) cadastrado(s) em Crédito de carbono`) : null; },
    sobreposicao: () => { const A = areas(); if (!A.length) return null; const ti = A.filter(a => (a.an.ti || []).length).length, uc = A.filter(a => a.an.ucPI).length; return sim(!ti && !uc, ti || uc ? `${ti} área(s) em Terra Indígena e ${uc} em UC de proteção integral` : "Nenhuma sobreposição com Terra Indígena ou UC de proteção integral", true); }
  };

  /* ---------- frameworks incluídos nesta versão ---------- */
  const I = (id, pilar, txt, auto, onde) => ({id, pilar, txt, auto, onde});
  const FW = [
    {id: "tnfd", sigla: "TNFD", nome: "Natureza e biodiversidade (TNFD)", cor: "#3DDC97", padrao: true,
      sit: "Recomendações de 2023 com a abordagem LEAP (Localizar, Avaliar, Analisar, Preparar). Em 2026 o ISSB decidiu propor a divulgação de natureza como IFRS Practice Statement com base no TNFD; a minuta está em consulta [conferir].",
      fonte: "https://tnfd.global/standards-alignment/", para: "Empresas com dependência ou impacto relevante sobre a natureza (agro, mineração, alimentos, florestas, energia).",
      itens: [I("g-a", "Governança", "Supervisão do conselho sobre dependências, impactos, riscos e oportunidades da natureza", E_.govConselho, "G"),
        I("g-b", "Governança", "Papel da diretoria na avaliação e gestão dos temas de natureza", E_.govGestao, "G"),
        I("g-c", "Governança", "Políticas de direitos humanos e engajamento com povos indígenas, comunidades locais e stakeholders", () => melhor(E_.dh(), E_.partes()), "stakeholders"),
        I("e-a", "Estratégia", "Dependências, impactos, riscos e oportunidades identificados no curto, médio e longo prazo", E_.natureza, "E"),
        I("e-b", "Estratégia", "Efeitos no modelo de negócio, na estratégia e no plano de transição", E_.transicao, "E"),
        I("e-c", "Estratégia", "Resiliência da estratégia em diferentes cenários", E_.cenarios, "clima"),
        I("e-d", "Estratégia", "Localização de ativos e operações em áreas prioritárias (integridade, sensibilidade, povos indígenas)", () => melhor(E_.local(), E_.sobreposicao()), "orbita"),
        I("r-a1", "Gestão de riscos e impactos", "Processos para identificar e priorizar os temas de natureza nas operações diretas", E_.natureza, "E"),
        I("r-a2", "Gestão de riscos e impactos", "Processos para a cadeia de valor (fornecedores e clientes)", E_.cadeiaDD, "cadeia"),
        I("r-b", "Gestão de riscos e impactos", "Processos para gerir os temas de natureza", E_.riscos, "G"),
        I("r-c", "Gestão de riscos e impactos", "Integração à gestão de riscos geral da empresa", E_.riscos, "G"),
        I("r-d", "Gestão de riscos e impactos", "Engajamento das partes interessadas afetadas", E_.partes, "stakeholders"),
        I("m-a", "Métricas e metas", "Métricas de riscos e oportunidades de natureza", () => melhor(E_.agua(), E_.residuos()), "E"),
        I("m-b", "Métricas e metas", "Métricas de dependências e impactos (uso da terra, água, poluição, resíduos)", () => melhor(E_.eudr(), E_.agua()), "E"),
        I("m-c", "Métricas e metas", "Metas e desempenho em relação às metas", E_.circular, "E")]},
    {id: "tcfd", sigla: "TCFD", nome: "Clima (TCFD)", cor: "#38B6FF", padrao: true,
      sit: "As 11 recomendações de 2017 foram incorporadas pela IFRS S2 (CBPS 02); desde 2024 o ISSB acompanha o progresso das empresas. O FR item 1.9 da CVM ainda pergunta se a empresa segue a TCFD.",
      fonte: "https://www.ifrs.org/sustainability/tcfd/", para: "Todas as empresas que relatam clima; companhias abertas no Formulário de Referência.",
      itens: [I("g-a", "Governança", "Supervisão do conselho sobre riscos e oportunidades climáticos", E_.govConselho, "G"),
        I("g-b", "Governança", "Papel da diretoria na avaliação e gestão do clima", E_.govGestao, "G"),
        I("e-a", "Estratégia", "Riscos e oportunidades climáticos no curto, médio e longo prazo", E_.riscosClima, "clima"),
        I("e-b", "Estratégia", "Impacto no negócio, na estratégia e no planejamento financeiro", () => melhor(E_.transicao(), E_.riscosClima()), "clima"),
        I("e-c", "Estratégia", "Resiliência da estratégia em cenários, incluindo 2 °C ou menos", E_.cenarios, "clima"),
        I("r-a", "Gestão de riscos", "Processo para identificar e avaliar riscos climáticos", E_.riscosClima, "clima"),
        I("r-b", "Gestão de riscos", "Processo para gerir riscos climáticos", E_.riscos, "G"),
        I("r-c", "Gestão de riscos", "Integração à gestão de riscos geral", E_.riscos, "G"),
        I("m-a", "Métricas e metas", "Métricas usadas para avaliar riscos e oportunidades climáticos", () => { const T = gd("esg_ghg").transv || {}, n = Object.values(T).filter(x => x && x.v).length; return n ? sim(n >= 4, `${n} de 7 métricas transversais da IFRS S2 preenchidas`, true) : null; }, "clima"),
        I("m-b", "Métricas e metas", "Emissões de escopos 1, 2 e, se apropriado, 3", () => { const a = E_.inv12(), b = E_.inv3(); return a ? {v: b ? (a.v + b.v) / 2 : a.v * .75, por: [a.por, b && b.por].filter(Boolean).join(" · ")} : null; }, "clima"),
        I("m-c", "Métricas e metas", "Metas climáticas e desempenho", E_.metas, "clima")]},
    {id: "tsb", sigla: "TSB", nome: "Taxonomia Sustentável Brasileira", cor: "#2E9E5B", padrao: true,
      sit: "Instituída pelo Decreto 12.705/2025 para uso voluntário e gradual, com sistema de monitoramento, relato e verificação (MRV) regulado pela Portaria MF 1.039/2026. A obrigatoriedade prevista para 2026 no plano de 2023 não foi mantida [conferir prazos e cadernos setoriais].",
      fonte: "https://www.gov.br/fazenda/pt-br/assuntos/noticias/2025/novembro/governo-publica-decreto-que-institui-a-taxonomia-sustentavel-brasileira", para: "Empresas que captam recursos (crédito, debêntures, títulos verdes) ou querem classificar receita, CAPEX e OPEX como sustentáveis.",
      itens: [I("a1", "Elegibilidade", "Atividade econômica (CNAE) identificada e coberta pelos cadernos setoriais da TSB", E_.setor, "base"),
        I("a2", "Contribuição substancial", "Atividade contribui substancialmente para ao menos um objetivo climático, ambiental ou social, pelos critérios técnicos do caderno do setor", () => melhor(E_.metas(), E_.projetos()), "E"),
        I("a3", "Não causar dano significativo", "Não prejudica os demais objetivos (água, biodiversidade, poluição, economia circular, adaptação)", () => melhor(E_.licenca(), q("e7")), "E"),
        I("a4", "Não causar dano significativo", "Sem desmatamento ilegal ou após a data de corte na cadeia e nas áreas próprias", () => melhor(E_.eudr(), E_.sobreposicao()), "orbita"),
        I("s1", "Salvaguardas mínimas", "Direitos humanos e trabalho decente (sem trabalho escravo ou infantil, diligência na cadeia)", () => melhor(E_.trabalho(), E_.dh()), "S"),
        I("s2", "Salvaguardas mínimas", "Integridade e anticorrupção", E_.integridade, "G"),
        I("s3", "Salvaguardas mínimas", "Conformidade legal, trabalhista e tributária (sem sanções relevantes)", () => q("s2", "g8"), "G"),
        I("r1", "Relato", "Parcela da receita, do CAPEX e do OPEX alinhada à taxonomia, por atividade", () => null, "financeiro"),
        I("r2", "Relato", "Verificação independente e relato ao sistema de MRV", E_.verif, "relatorio")]},
    {id: "cdp", sigla: "CDP", nome: "Questionário CDP", cor: "#93A3BC", padrao: true,
      sit: "Questionário corporativo único com módulos de clima, florestas e água (pontuados separadamente), alinhado à IFRS S2 desde 2024; em 2026 entraram perguntas de oceanos, sem pontuação. Respostas em ciclo anual pelo portal do CDP [conferir prazos].",
      fonte: "https://www.cdp.net/en/disclosure-2026", para: "Empresas pedidas por investidores ou grandes clientes (cadeia de suprimentos) ou que querem a nota CDP.",
      itens: [I("c1", "Governança", "Supervisão do conselho e responsabilidade da diretoria sobre clima, florestas e água", E_.govConselho, "G"),
        I("c2", "Riscos e oportunidades", "Identificação e avaliação de riscos e oportunidades ambientais", E_.riscosClima, "clima"),
        I("c3", "Estratégia", "Plano de transição climática e uso de cenários", () => melhor(E_.transicao(), E_.cenarios()), "clima"),
        I("c4", "Metas", "Metas de redução de emissões e de outras questões ambientais", E_.metas, "clima"),
        I("c5", "Emissões", "Emissões de escopos 1 e 2 com metodologia (GHG Protocol)", E_.inv12, "clima"),
        I("c6", "Emissões", "Emissões de escopo 3 por categoria", E_.inv3, "clima"),
        I("c7", "Verificação", "Verificação de terceiros das emissões", E_.verif, "relatorio"),
        I("c8", "Cadeia", "Engajamento de fornecedores em clima e desmatamento", E_.cadeiaDD, "cadeia"),
        I("c9", "Florestas", "Rastreabilidade das commodities de risco florestal e compromisso de desmatamento zero", E_.eudr, "orbita"),
        I("c10", "Água", "Captação, consumo e riscos hídricos", E_.agua, "E"),
        I("c11", "Biodiversidade", "Dependências e impactos na biodiversidade (sem pontuação)", E_.natureza, "E")]},
    {id: "sbti", sigla: "SBTi", nome: "Metas baseadas na ciência (SBTi)", cor: "#F2B33D", padrao: true,
      sit: "Corporate Net-Zero Standard: a versão 1.3.1 aceita novos pedidos até 31/01/2028; a versão 2.0 (2026) passa a ter validação a partir de 2027 e exige meta de curto prazo de 5 anos cobrindo 100% dos escopos 1 e 2 [conferir critérios de escopo 3 e categoria da empresa].",
      fonte: "https://files.sciencebasedtargets.org/production/files/Corporate-Net-Zero-Standard-V2-Criteria.pdf", para: "Empresas que querem meta climática validada (pedido comum de clientes e investidores).",
      itens: [I("s1", "Inventário", "Inventário completo de escopos 1 e 2 (GHG Protocol)", E_.inv12, "clima"),
        I("s2", "Inventário", "Triagem do escopo 3 por categoria", E_.inv3, "clima"),
        I("s3", "Meta de curto prazo", "Meta de redução dos escopos 1 e 2 alinhada a 1,5 °C (ordem de 4,2% ao ano, absoluta) [conferir]", E_.metas, "clima"),
        I("s4", "Meta de curto prazo", "Meta de escopo 3 quando relevante", () => { const m = (gd("esg_ghg").metas || []).some(x => /3/.test(String(x.escopo || x.nome || x.desc || ""))); return m ? sim(true, "Meta com escopo 3 no inventário") : null; }, "clima"),
        I("s5", "Net zero", "Meta de longo prazo e plano de transição publicado", E_.transicao, "clima"),
        I("s6", "Compromisso", "Compromisso formal e envio para validação", () => null, "clima"),
        I("s7", "Relato", "Relato anual de emissões e do progresso das metas", () => melhor(E_.relato(), q("a1")), "relatorio")]},
    {id: "pacto", sigla: "Pacto Global", nome: "Pacto Global da ONU (10 Princípios)", cor: "#38B6FF", padrao: true,
      sit: "Participantes enviam todo ano a Comunicação de Progresso (CoP): questionário na plataforma digital mais declaração do principal executivo. Quem aderiu até 2025 envia a CoP 2026; quem não envia pode ser excluído [conferir prazo do ciclo].",
      fonte: "https://unglobalcompact.org/library/6141", para: "Empresas signatárias ou que pretendem aderir (Rede Brasil do Pacto Global).",
      itens: [I("p1", "Direitos humanos", "1. Apoiar e respeitar os direitos humanos reconhecidos internacionalmente", E_.dh, "S"),
        I("p2", "Direitos humanos", "2. Não ser cúmplice de abusos de direitos humanos (inclui a cadeia)", E_.cadeiaDD, "cadeia"),
        I("p3", "Trabalho", "3. Liberdade de associação e reconhecimento da negociação coletiva", () => doc("cct") ? sim(true, "Convenção coletiva anexada em Documentos") : null, "S"),
        I("p4", "Trabalho", "4. Eliminação do trabalho forçado ou compulsório", E_.trabalho, "S"),
        I("p5", "Trabalho", "5. Abolição do trabalho infantil", E_.trabalho, "S"),
        I("p6", "Trabalho", "6. Eliminação da discriminação no emprego", E_.diversidade, "S"),
        I("p7", "Meio ambiente", "7. Abordagem preventiva aos desafios ambientais", () => q("e8", "g7"), "E"),
        I("p8", "Meio ambiente", "8. Iniciativas de maior responsabilidade ambiental", () => q("e1", "e4", "e5"), "E"),
        I("p9", "Meio ambiente", "9. Desenvolvimento e difusão de tecnologias ambientalmente amigáveis", () => q("e9", "i3"), "E"),
        I("p10", "Anticorrupção", "10. Combate à corrupção em todas as formas, inclusive extorsão e propina", E_.integridade, "G"),
        I("cop", "Relato", "Comunicação de Progresso (CoP) anual com declaração do principal executivo", E_.relato, "relatorio")]},
    {id: "ep", sigla: "Equador", nome: "Princípios do Equador (EP4)", cor: "#D4A72C", padrao: false,
      sit: "EP4, em vigor desde outubro de 2020, aplicado por mais de 120 instituições financeiras a financiamento de projetos e créditos corporativos ligados a projetos; revisão em andamento desde 2024, sem EP5 publicado. No Brasil (país não designado) valem também os Padrões de Desempenho da IFC.",
      fonte: "https://equator-principles.com/about-us/", para: "Projetos financiados por bancos signatários (expansões, usinas, projetos florestais e de carbono).",
      itens: [I("e1", "Princípio 1", "Revisão e categorização do projeto (A: impactos significativos e irreversíveis; B: limitados; C: mínimos)", () => { const s = E_.sobreposicao(); return s ? {v: 1, por: s.v === 1 ? "Sem sobreposição sensível: categoria B ou C provável" : "Sobreposição sensível: categoria A provável"} : E_.projetos(); }, "carbono"),
        I("e2", "Princípio 2", "Avaliação ambiental e social do projeto, incluindo riscos climáticos e de direitos humanos", () => melhor(E_.licenca(), E_.natureza()), "E"),
        I("e3", "Princípio 3", "Padrões aplicáveis: legislação brasileira e Padrões de Desempenho da IFC", E_.licenca, "E"),
        I("e4", "Princípio 4", "Sistema de gestão ambiental e social e plano de ação (ESMS e ESAP)", () => melhor(E_.govGestao(), window.ESGC_MONIT ? sim(!!ESGC_MONIT.plano, "Plano de ação no Painel", true) : null), "plano"),
        I("e5", "Princípio 5", "Engajamento das partes interessadas e consulta livre, prévia e informada a povos indígenas", E_.partes, "stakeholders"),
        I("e6", "Princípio 6", "Mecanismo de queixas acessível às comunidades afetadas", E_.queixas, "stakeholders"),
        I("e7", "Princípio 7", "Revisão independente por consultor ambiental e social", E_.verif, "relatorio"),
        I("e8", "Princípio 8", "Obrigações contratuais (covenants) ambientais e sociais", () => null, "documentos"),
        I("e9", "Princípio 9", "Monitoramento e relato independentes durante o financiamento", () => window.ESGC_MONIT ? sim(true, "Monitoramento contínuo ativo no Painel", true) : null, "monitor"),
        I("e10", "Princípio 10", "Relato e transparência, inclusive emissões acima de 100 mil tCO2e/ano", E_.relato, "relatorio")]}
  ];

  /* ---------- cálculo ---------- */
  const usa = fw => { const U = d().usa || {}; return U[fw.id] ?? (fw.id === "ep" ? !!(gd("esg_carbono").proj || []).length : fw.padrao); };
  function itemSt(fw, it){ const m = (d().itens || {})[`${fw.id}.${it.id}`] || {}; let a = null; try{ a = it.auto(); }catch(e){ a = null; }
    const v = m.st === "na" ? null : m.st ? STV[m.st] : a ? a.v : null;
    return {...it, man: m.st || "", obs: m.obs || "", auto: a, v, na: m.st === "na", fonte: m.st ? "consultor" : a ? "sistema" : ""}; }
  function avaliar(fw){ const L = fw.itens.map(it => itemSt(fw, it)), V = L.filter(x => !x.na), com = V.filter(x => x.v != null);
    const pct = V.length ? Math.round(V.reduce((s, x) => s + (x.v || 0), 0) / V.length * 100) : 0;
    return {fw, L, pct, avaliados: com.length, total: V.length, atende: V.filter(x => x.v === 1).length, parcial: V.filter(x => x.v === .5).length, falta: V.filter(x => !x.v).length}; }
  /* frameworks que já estruturam o sistema: cobertura pelos índices de conteúdo */
  function base(){ if (typeof ESGC_COL === "undefined") return []; let X; try{ X = ESGC_COL.indices(); }catch(e){ return []; } const pme = ESGC.opcoes().porte === "pme";
    const p = L => L.length ? Math.round(L.filter(x => /^Respondido|^Omitido/.test(x.sit)).length / L.length * 100) : null;
    return [!pme && ["CBPS 01 e 02 (IFRS S1 e S2)", p(X.ifrs), X.ifrs.length, "Relatório › Índices"], pme && ["VSME (EFRAG)", p(X.vsme), X.vsme.length, "Relatório › Índices"], ["GRI 2021", p(X.gri), X.gri.length, "Relatório › Índices"],
      !pme && ["Formulário de Referência 1.9, B3 e GHG Protocol", p(X.b3), X.b3.length, "Relatório › Índices"], ["ESRS (correspondência)", X.esrs.length ? Math.round(X.esrs.filter(x => !/Não material/.test(x.sit)).length / X.esrs.length * 100) : null, X.esrs.length, "temas materiais", true],
      ["SASB do setor", X.sasb.length ? 100 : null, X.sasb.length, "temas materiais", true], ["ODS", X.ods.length ? 100 : null, X.ods.length, "ligados a temas materiais", true]].filter(Boolean); }

  /* ---------- tela ---------- */
  let ABERTO = "";
  const corPct = p => p >= 75 ? "#3DDC97" : p >= 40 ? "#F2B33D" : "#FF8A8A";
  function anel(p, c, r = 26){ const L = 2 * Math.PI * r; return `<svg viewBox="0 0 ${2 * r + 12} ${2 * r + 12}" class="fw-anel"><circle cx="${r + 6}" cy="${r + 6}" r="${r}" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="7"/><circle cx="${r + 6}" cy="${r + 6}" r="${r}" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${L * p / 100} ${L}" transform="rotate(-90 ${r + 6} ${r + 6})"/><text x="${r + 6}" y="${r + 11}" text-anchor="middle">${p}%</text></svg>`; }
  function render(h){ const ro = ESGC.ro(), A = FW.map(fw => ({...avaliar(fw), usa: usa(fw)})), B = base();
    const cards = A.map(a => `<div class="fw-c ${a.usa ? "" : "off"} ${ABERTO === a.fw.id ? "on" : ""}"><div class="fw-ch">${anel(a.usa ? a.pct : 0, a.usa ? corPct(a.pct) : "#93A3BC")}<div><b>${esc(a.fw.nome)}</b><small>${a.usa ? `${a.atende} atende · ${a.parcial} parcial · ${a.falta} falta` : "não aplicado a esta empresa"}</small></div></div>
        <div class="fw-cb"><button type="button" class="btn sm ${ABERTO === a.fw.id ? "primary" : "ghost"}" data-fwab="${a.fw.id}">${ABERTO === a.fw.id ? "Fechar" : "Ver itens"}</button>${ro ? "" : `<label class="fw-sw"><input type="checkbox" data-fwusa="${a.fw.id}" ${a.usa ? "checked" : ""}> aplicar</label>`}</div></div>`).join("");
    const det = A.find(a => a.fw.id === ABERTO); let detalhe = "";
    if (det){ const grupos = [...new Set(det.L.map(x => x.pilar))];
      detalhe = ESGC.card(`${esc(det.fw.nome)} · ${det.pct}% de aderência`, `<p style="margin:0"><b>Situação:</b> ${esc(det.fw.sit)} <a href="${esc(det.fw.fonte)}" target="_blank" rel="noopener">fonte ↗</a></p><p class="sub" style="margin:0"><b>Para quem:</b> ${esc(det.fw.para)}</p>
        ${grupos.map(g => `<h4 class="fw-g">${esc(g)}</h4><div class="tbl"><table class="fw-t"><tbody>${det.L.filter(x => x.pilar === g).map(x => { const c = x.na ? "#93A3BC" : x.v == null ? "#93A3BC" : x.v === 1 ? "#3DDC97" : x.v ? "#F2B33D" : "#FF8A8A";
          return `<tr><td style="width:12px"><i class="fw-dot" style="background:${c}"></i></td><td><b>${esc(x.txt)}</b>${x.auto && x.auto.por ? `<div class="sub" style="margin:2px 0 0;font-size:11.5px">Sistema: ${esc(x.auto.por)}</div>` : x.v == null && !x.na ? `<div class="sub" style="margin:2px 0 0;font-size:11.5px">Sem evidência no sistema: confirme com a empresa.</div>` : ""}
            ${ro ? (x.obs ? `<div class="sub" style="margin:2px 0 0;font-size:11.5px">${esc(x.obs)}</div>` : "") : `<input class="fw-obs" data-fwobs="${det.fw.id}.${x.id}" value="${esc(x.obs)}" placeholder="Evidência ou observação do consultor">`}</td>
            <td style="width:150px">${ESGC.sel(`data-fwst="${det.fw.id}.${x.id}"`, x.man, ST.map(([k, l]) => [k, k ? l : (x.auto ? `Sugestão: ${x.auto.v === 1 ? "atende" : x.auto.v ? "parcial" : "não atende"}` : "Sem sugestão")]))}</td>
            <td style="width:70px"><button type="button" class="btn sm ghost" data-fwir="${x.onde}">Ir</button></td></tr>`; }).join("")}</tbody></table></div>`).join("")}`,
        "A sugestão vem das respostas da Base inicial, dos documentos, do inventário, da materialidade, dos stakeholders, da cadeia e do mapa da área. Confirme ou corrija item a item: a escolha do consultor prevalece.");
    }
    h.innerHTML = ESGC.card("Frameworks que estruturam o sistema", `<div class="tbl"><table><thead><tr><th>Framework</th><th>Itens</th><th>Cobertura</th><th>Onde</th></tr></thead><tbody>${B.map(([n, p, k, o, mat]) => `<tr><td><b>${esc(n)}</b></td><td class="mono">${k}</td><td style="min-width:140px">${p == null ? "–" : `<div class="fw-bar"><i style="width:${p}%;background:${mat ? "#38B6FF" : corPct(p)}"></i></div><span class="mono" style="font-size:11.5px">${p}%${mat ? " material" : " respondido"}</span>`}</td><td style="font-size:12px">${esc(o)}</td></tr>`).join("")}</tbody></table></div>`,
        "Requisitos que o sistema coleta e cruza nos índices de conteúdo do relatório.")
      + ESGC.card("Outros frameworks: aderência da empresa", `<div class="fw-grid">${cards}</div>`, "Natureza, clima, taxonomia, questionários de investidores e compromissos voluntários. Marque \"aplicar\" só nos que fazem sentido para a empresa.")
      + detalhe + `<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm" id="fw-pdf">Aderência aos frameworks (PDF)</button><button type="button" class="btn sm ghost" id="fw-csv">Planilha (.csv)</button></div>` + CSS;
    $$("[data-fwab]", h).forEach(b => b.onclick = () => { ABERTO = ABERTO === b.dataset.fwab ? "" : b.dataset.fwab; render(h); });
    $$("[data-fwusa]", h).forEach(c => c.onchange = () => { sv({usa: {...(d().usa || {}), [c.dataset.fwusa]: c.checked}}); render(h); });
    $$("[data-fwst]", h).forEach(s => s.onchange = () => { const k = s.dataset.fwst, I_ = {...(d().itens || {})}; I_[k] = {...(I_[k] || {}), st: s.value, por: Store.me.id || "", em: nowISO()}; sv({itens: I_}); render(h); });
    $$("[data-fwobs]", h).forEach(i => i.onchange = () => { const k = i.dataset.fwobs, I_ = {...(d().itens || {})}; I_[k] = {...(I_[k] || {}), obs: i.value.trim(), por: Store.me.id || "", em: nowISO()}; sv({itens: I_}); });
    $$("[data-fwir]", h).forEach(b => b.onclick = () => { const o = b.dataset.fwir; if (["E", "S", "G", "val", "carb", "mat", "rel", "painel"].includes(o)) ESGC.irFlag(o); else if (o === "orbita" || o === "cadeia") go(o === "orbita" ? "orbita" : "cadeia"); else if (o === "carbono") ESGC.irFlag("carb"); else ESGC.ir(o); });
    $("#fw-pdf", h).onclick = pdf; $("#fw-csv", h).onclick = csv;
  }
  function csv(){ const qq = v => `"${String(v ?? "").replace(/"/g, '""')}"`, out = [["Framework", "Grupo", "Item", "Situação", "Origem", "Evidência"].map(qq).join(";")];
    FW.filter(usa).forEach(fw => avaliar(fw).L.forEach(x => out.push([fw.nome, x.pilar, x.txt, x.na ? "Não se aplica" : x.v == null ? "Sem informação" : x.v === 1 ? "Atende" : x.v ? "Parcial" : "Não atende", x.fonte, [x.auto && x.auto.por, x.obs].filter(Boolean).join(" · ")].map(qq).join(";"))));
    rptSave(new TextEncoder().encode("﻿" + out.join("\n")), `KinseyTec_ESG_frameworks_${new Date().toISOString().slice(0, 10)}.csv`, "text/csv").then(() => toast("Planilha gerada")).catch(() => {}); }
  function pdf(){ try{ const cli = CLI(), P = KTPdf(), M = P.M, NAVY = [6, 40, 29], MUT = [90, 101, 120];
      P.page(); P.rect(0, 0, P.W, 86, NAVY); P.rect(0, 86, P.W, 5, [61, 220, 151]); P.text(M, 38, "Aderência aos frameworks ESG", 22, true, [255, 255, 255]); P.text(M, 62, `${cli.nome} · ${new Date().toLocaleDateString("pt-BR")}`, 10, false, [200, 225, 214]);
      const B = base(); if (B.length){ P.h2("Frameworks que estruturam o relatório"); P.table([{t: "Framework", w: .5}, {t: "Itens", w: .15}, {t: "Cobertura", w: .35}], B.map(([n, p, k, , mat]) => [n, String(k), p == null ? "–" : `${p}% ${mat ? "material" : "respondido"}`]), {size: 8.5}); }
      const A = FW.filter(usa).map(avaliar); P.h2("Outros frameworks"); P.table([{t: "Framework", w: .5}, {t: "Aderência", w: .15}, {t: "Atende", w: .12}, {t: "Parcial", w: .11}, {t: "Falta", w: .12}], A.map(a => [a.fw.nome, `${a.pct}%`, String(a.atende), String(a.parcial), String(a.falta)]), {size: 8.5});
      A.forEach(a => { P.h2(`${a.fw.nome} · ${a.pct}%`); P.para(a.fw.sit, {size: 8, color: MUT});
        P.table([{t: "Item", w: .52}, {t: "Situação", w: .14}, {t: "Evidência", w: .34}], a.L.map(x => [x.txt, x.na ? "Não se aplica" : x.v == null ? "Sem informação" : x.v === 1 ? "Atende" : x.v ? "Parcial" : "Não atende", [x.auto && x.auto.por, x.obs].filter(Boolean).join(" · ") || "—"]), {size: 7.4}); });
      P.para("Pré-análise automática a partir das evidências e respostas registradas, confirmada pelo consultor onde indicado. Não substitui a verificação independente nem a validação pelas organizações responsáveis por cada framework.", {size: 7.6, color: MUT});
      rptSave(P.out(`Frameworks · ${cli.nome}`, `${cli.nome} · aderência aos frameworks · confidencial`, false), `KinseyTec_ESG_frameworks_${String(cli.nome).normalize("NFD").replace(/[^\w]+/g, "_").slice(0, 30)}.pdf`, "application/pdf").then(() => toast("PDF gerado")).catch(() => {});
    }catch(e){ console.error(e); toast("Não foi possível gerar o PDF"); } }
  /* relatório principal: quadro-resumo */
  function relatorio(P, H){ const A = FW.filter(usa).map(avaliar); if (!A.length) return; H("Aderência a outros frameworks");
    P.para("Pré-análise da aderência da empresa a frameworks voluntários e de mercado, a partir das evidências registradas no sistema e da confirmação do consultor.");
    P.table([{t: "Framework", w: .46}, {t: "Aderência", w: .14}, {t: "Atende", w: .13}, {t: "Parcial", w: .13}, {t: "Falta", w: .14}], A.map(a => [a.fw.nome, `${a.pct}%`, String(a.atende), String(a.parcial), String(a.falta)]), {size: 8}); }
  const CSS = `<style>.fw-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:8px}.fw-c{border:1px solid var(--line-2);border-radius:14px;padding:10px 12px;display:flex;flex-direction:column;gap:8px}.fw-c.on{border-color:#3DDC97}.fw-c.off{opacity:.55}
    .fw-ch{display:flex;gap:10px;align-items:center}.fw-ch b{display:block;font-size:13.5px}.fw-ch small{color:var(--muted);font-size:11.5px}.fw-anel{width:62px;height:62px;flex:none}.fw-anel text{font-size:13px;font-weight:800;fill:var(--fog);font-family:var(--f-mono,monospace)}
    .fw-cb{display:flex;gap:8px;align-items:center;justify-content:space-between}.fw-sw{font-size:12px;display:flex;gap:5px;align-items:center;cursor:pointer}.fw-g{margin:8px 0 2px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#D4A72C}
    .fw-t td{vertical-align:top}.fw-dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-top:4px}.fw-obs{width:100%;margin-top:5px;font-size:12px}.fw-bar{height:6px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden;margin-bottom:2px}.fw-bar i{display:block;height:100%}</style>`;
  ESGC.aba({id: "frameworks", nome: "Frameworks", ordem: 7.05, render});
  return {FW, avaliar, base, usa, relatorio, pdf};
})();
window.ESGC_FW = ESGC_FW;
