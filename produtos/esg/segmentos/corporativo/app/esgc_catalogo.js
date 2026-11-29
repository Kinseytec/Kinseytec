/* ================= CATÁLOGO NORMATIVO · KinseyTec – ESG =================
   Base única das telas, da coleta, da materialidade, dos índices e do relatório. Cada item traz a norma de origem, a
   pergunta de coleta, a evidência esperada e para qual porte vale:
     pme    · pequenas e médias empresas (base: VSME da EFRAG, módulos básico e abrangente, adaptado ao Brasil);
     grande · grandes empresas e companhias abertas (IFRS S1 e S2 / CBPS 01 e 02, CVM, B3, GRI e ESRS).
   Itens com conferir: true dependem do texto vigente (CVM, CBPS, B3, EFRAG): confira na fonte antes de cada versão.
   Situação regulatória registrada em 29/11/2026:
   - Resolução CVM 193/2023, com as Resoluções CVM 217, 218 e 219/2024, tornava o relatório pelo CBPS 01 e 02 obrigatório
     para companhias abertas a partir dos exercícios iniciados em 2026;
   - Resolução CVM 244/2026 (29/05/2026) tornou o relatório voluntário. Quem optar por divulgar segue o CBPS 01 e 02 por
     inteiro, com asseguração de auditor independente registrado na CVM e compromisso de 3 exercícios seguidos.
   - Formulário de Referência (Resolução CVM 59/2021), item 1.9 (ASG), e Anexo ASG da B3 continuam "pratique ou explique".
   Fatores de emissão NÃO ficam no código (regra do inventário): são carregados na tabela de fatores com fonte e versão. */
const ESGCAT = (() => {
  /* ---------- lista longa de temas (dupla materialidade) ----------
     base: tema ESG das cadeias (esg.js) que traz as evidências da cadeia (null: sem evidência da cadeia);
     cad: peso da evidência da cadeia na sugestão (1 = tema da cadeia; padrão 0,25 = tema da operação própria);
     s2: clima (sempre avaliado, IFRS S2). */
  const T = (id, nome, p, base, esrs, gri, sasb, ods, extra = {}) => ({id, nome, p, base, esrs, gri, sasb, ods, ...extra});
  const TEMAS = [
    T("clima", "Mudança do clima (emissões, energia e adaptação)", "E", "bio", "ESRS E1", ["GRI 302", "GRI 305", "GRI 201-2"], ["Emissões de GEE", "Gestão de energia", "Efeitos físicos da mudança do clima"], [7, 13], {s2: true, cad: .5}),
    T("polu", "Poluição do ar, da água e do solo", "E", "pol", "ESRS E2", ["GRI 305-7", "GRI 303-4"], ["Qualidade do ar", "Gestão de resíduos e materiais perigosos"], [3, 12]),
    T("agua", "Água e recursos hídricos", "E", "pol", "ESRS E3", ["GRI 303"], ["Gestão de água e efluentes"], [6, 14]),
    T("biod", "Biodiversidade, ecossistemas e desmatamento", "E", "bio", "ESRS E4", ["GRI 101", "GRI 304"], ["Impactos ecológicos"], [14, 15], {cad: 1}),
    T("resid", "Recursos, economia circular e resíduos", "E", "pol", "ESRS E5", ["GRI 301", "GRI 306"], ["Gestão de resíduos e materiais perigosos", "Design de produto e ciclo de vida", "Abastecimento e eficiência de materiais"], [12]),
    T("sst", "Saúde e segurança do trabalho", "S", "trab", "ESRS S1", ["GRI 403"], ["Saúde e segurança dos empregados"], [3, 8]),
    T("trab", "Condições de trabalho, remuneração e relações trabalhistas", "S", "trab", "ESRS S1", ["GRI 2-30", "GRI 401", "GRI 402", "GRI 407"], ["Práticas trabalhistas"], [8]),
    T("divers", "Diversidade, equidade e inclusão", "S", "trab", "ESRS S1", ["GRI 405", "GRI 406"], ["Engajamento, diversidade e inclusão dos empregados"], [5, 10]),
    T("capac", "Desenvolvimento e capacitação das pessoas", "S", "trab", "ESRS S1", ["GRI 404"], ["Engajamento, diversidade e inclusão dos empregados"], [4, 8]),
    T("dhcad", "Direitos humanos na cadeia (trabalho escravo e infantil)", "S", "trab", "ESRS S2", ["GRI 408", "GRI 409", "GRI 414"], ["Gestão da cadeia de suprimentos", "Direitos humanos e relações com comunidades"], [8, 16], {cad: 1}),
    T("comun", "Comunidades afetadas e povos tradicionais", "S", "com", "ESRS S3", ["GRI 411", "GRI 413"], ["Direitos humanos e relações com comunidades"], [1, 11], {cad: .8}),
    T("cons", "Clientes e consumidores (segurança do produto e práticas de venda)", "S", "cond", "ESRS S4", ["GRI 416", "GRI 417"], ["Qualidade e segurança do produto", "Bem-estar do cliente", "Práticas de venda e rotulagem"], [3, 12]),
    T("dados", "Privacidade e segurança da informação", "G", "cond", "ESRS S4", ["GRI 418"], ["Privacidade do cliente", "Segurança de dados"], [16]),
    T("etica", "Ética, anticorrupção e concorrência leal", "G", "cond", "ESRS G1", ["GRI 205", "GRI 206"], ["Ética nos negócios", "Comportamento competitivo"], [16]),
    T("gov", "Governança, conselho e gestão de riscos", "G", "cond", "ESRS 2 (GOV)", ["GRI 2-9 a 2-21"], ["Gestão do ambiente legal e regulatório", "Gestão de riscos críticos de incidentes"], [16]),
    T("forn", "Gestão de fornecedores e rastreabilidade da origem", "G", "orig", "ESRS G1 (G1-2)", ["GRI 204", "GRI 308", "GRI 414"], ["Gestão da cadeia de suprimentos", "Abastecimento e eficiência de materiais"], [12], {cad: 1}),
    T("econ", "Desempenho econômico, tributos e valor distribuído", "G", null, "—", ["GRI 201", "GRI 207"], ["Adaptação do modelo de negócio"], [8, 9]),
    T("inov", "Inovação, produtos e modelo de negócio sustentáveis", "G", null, "ESRS 2 (SBM)", ["GRI 2-6"], ["Adaptação do modelo de negócio", "Resiliência do modelo de negócio"], [9, 12])
  ];
  /* temas reduzidos da PME (VSME): os mesmos ids, menos itens */
  const TEMAS_PME = ["clima", "polu", "agua", "biod", "resid", "sst", "trab", "divers", "dhcad", "comun", "etica", "forn"];

  /* ---------- setores (SASB · SICS) e relevância típica dos temas (0 a 2) ----------
     Referência inicial a partir do Mapa de Materialidade SASB, por setor; o analista confirma (conferir: true). */
  const S_ = (nome, sics, rel) => ({nome, sics, rel});
  const SETORES = {
    ind: S_("Indústria de transformação", "Transformação de recursos", {clima: 2, polu: 2, resid: 2, sst: 2, forn: 1, agua: 1, cons: 1}),
    quim: S_("Química, petróleo e plásticos", "Transformação de recursos / Extrativos", {clima: 2, polu: 2, agua: 2, resid: 2, sst: 2, comun: 1, cons: 1}),
    extr: S_("Mineração e extração", "Extrativos e processamento mineral", {clima: 2, polu: 2, agua: 2, biod: 2, comun: 2, sst: 2, etica: 1, resid: 2}),
    agro: S_("Agronegócio", "Alimentos e bebidas / Recursos renováveis", {clima: 2, biod: 2, agua: 2, dhcad: 2, comun: 1, forn: 2, sst: 1}),
    alim: S_("Alimentos e bebidas", "Alimentos e bebidas", {clima: 1, agua: 2, resid: 1, forn: 2, dhcad: 2, cons: 2, biod: 1}),
    ener: S_("Energia e saneamento", "Infraestrutura / Energia renovável", {clima: 2, agua: 2, biod: 2, comun: 2, sst: 1, gov: 1}),
    constr: S_("Construção e imobiliário", "Infraestrutura", {clima: 1, resid: 2, sst: 2, trab: 1, comun: 1, etica: 1}),
    logi: S_("Transporte e logística", "Transportes", {clima: 2, polu: 1, sst: 2, trab: 1}),
    varejo: S_("Varejo e bens de consumo", "Bens de consumo", {forn: 2, dhcad: 2, cons: 2, dados: 1, resid: 1, clima: 1}),
    fin: S_("Serviços financeiros", "Financeiro", {etica: 2, dados: 2, cons: 2, clima: 1, gov: 2, econ: 1}),
    serv: S_("Serviços e tecnologia", "Serviços / Tecnologia e comunicações", {dados: 2, divers: 1, capac: 1, etica: 1, clima: 1}),
    saude: S_("Saúde e farmacêutico", "Saúde", {cons: 2, etica: 2, dados: 2, resid: 1, sst: 1})
  };

  /* ---------- partes interessadas (consulta, GRI 3 e ESRS 1) ---------- */
  const PARTES = [["inv", "Investidores e credores", 1.5], ["col", "Colaboradores", 1], ["cli", "Clientes", 1], ["forn", "Fornecedores", .8], ["com", "Comunidade e sociedade civil", 1], ["gov", "Governo e reguladores", .8]];

  /* ---------- requisitos de coleta ---------- */
  const R = (id, norma, grupo, titulo, pergunta, evidencia, porte, extra = {}) => ({id, norma, grupo, titulo, pergunta, evidencia, porte, tipo: "texto", ...extra});
  const P = ["pme"], G = ["grande"], AMB = ["pme", "grande"];
  const REQ = [
    /* ===== PME · VSME módulo básico (B1 a B11), adaptado ===== */
    R("b1", "VSME B1", "Base", "Base de preparação", "Qual módulo é usado (básico ou básico + abrangente)? Qual o perímetro (individual ou consolidado, controladas e unidades), o porte, o setor (CNAE) e o período? Houve omissão por informação sensível?", "Cartão CNPJ, lista de unidades", P, {conferir: true}),
    R("b2", "VSME B2", "Base", "Práticas, políticas e iniciativas", "Quais práticas, políticas ou iniciativas a empresa tem para clima, poluição, água, biodiversidade, economia circular, pessoas, cadeia e conduta? São públicas? Há metas?", "Políticas e procedimentos", P),
    R("b3", "VSME B3", "Ambiental", "Energia e emissões de GEE", "Consumo total de energia (MWh), separado em renovável e não renovável; emissões dos escopos 1 e 2 (tCO2e) e intensidade por receita.", "Contas de energia e combustíveis; inventário", P, {tipo: "numero", unidade: "MWh / tCO2e", modulo: "ghg"}),
    R("b4", "VSME B4", "Ambiental", "Poluição do ar, da água e do solo", "A empresa precisa reportar emissões de poluentes por lei ou sistema de gestão (licença, CETESB/órgão estadual, CTF/IBAMA)? Quais poluentes e quantidades?", "Licença, relatórios ao órgão ambiental", P),
    R("b5", "VSME B5", "Ambiental", "Biodiversidade", "Quantas unidades estão em ou perto de área sensível (UC, Terra Indígena, APP, bioma ameaçado)? Qual a área total usada e a área impermeabilizada (ha)?", "Mapa das unidades, CAR, licença", P),
    R("b6", "VSME B6", "Ambiental", "Água", "Captação total de água (m³) e, se houver, em áreas de estresse hídrico; consumo (captação menos descarte).", "Contas de água, outorgas", P, {tipo: "numero", unidade: "m³"}),
    R("b7", "VSME B7", "Ambiental", "Recursos, economia circular e resíduos", "A empresa aplica princípios de economia circular? Resíduos gerados (t), perigosos e não perigosos, e quanto foi reciclado ou reaproveitado.", "MTR, CDF, contratos de destinação", P, {tipo: "numero", unidade: "t"}),
    R("b8", "VSME B8", "Social", "Força de trabalho: características", "Número de empregados (total e por tipo de contrato, gênero e estado); taxa de rotatividade.", "eSocial, folha de pagamento", P, {tipo: "numero", unidade: "pessoas"}),
    R("b9", "VSME B9", "Social", "Saúde e segurança", "Número e taxa de acidentes de trabalho registráveis e número de óbitos por acidente ou doença do trabalho.", "CAT, PGR, PCMSO", P, {tipo: "numero"}),
    R("b10", "VSME B10", "Social", "Remuneração, negociação coletiva e treinamento", "Todos recebem pelo menos o piso (salário mínimo ou piso da categoria)? Diferença salarial entre homens e mulheres (%); cobertura de convenção coletiva (%); horas de treinamento por empregado.", "Folha, convenção coletiva, registros de treinamento", P),
    R("b11", "VSME B11", "Governança", "Condenações e multas por corrupção ou suborno", "Houve condenação ou multa por corrupção ou suborno no período? Quantas e de que valor?", "Certidões, processos", P),
    /* ===== PME · VSME módulo abrangente (C1 a C9), opcional ===== */
    R("c1", "VSME C1", "Abrangente", "Estratégia: modelo de negócio e sustentabilidade", "Quais produtos, mercados e relações de negócio principais? Como a estratégia considera temas de sustentabilidade?", "Plano de negócios", P, {opcional: true, conferir: true}),
    R("c2", "VSME C2", "Abrangente", "Descrição das práticas e políticas", "Descreva as práticas, políticas e iniciativas informadas no B2, com responsáveis.", "Políticas", P, {opcional: true, conferir: true}),
    R("c3", "VSME C3", "Abrangente", "Metas de redução de GEE e transição climática", "Há metas de redução de emissões (ano-base, ano-alvo, escopos)? Há plano de transição?", "Plano de metas", P, {opcional: true, conferir: true}),
    R("c4", "VSME C4", "Abrangente", "Riscos climáticos", "Quais riscos físicos e de transição a empresa identificou e como responde?", "Registro de riscos", P, {opcional: true, conferir: true, modulo: "clima"}),
    R("c5", "VSME C5", "Abrangente", "Características adicionais da força de trabalho", "Proporção de gênero na gestão; número de trabalhadores não empregados (terceiros, autônomos).", "Organograma, contratos de terceiros", P, {opcional: true, conferir: true}),
    R("c6", "VSME C6", "Abrangente", "Políticas de direitos humanos", "A empresa tem código ou política de direitos humanos que cubra trabalho infantil, trabalho forçado, tráfico de pessoas, discriminação e acidentes? Há canal de reclamação?", "Código de conduta", P, {opcional: true, conferir: true}),
    R("c7", "VSME C7", "Abrangente", "Incidentes graves de direitos humanos", "Houve incidente confirmado de trabalho infantil, forçado, tráfico ou discriminação na operação ou na cadeia? O que foi feito?", "Registros e processos", P, {opcional: true, conferir: true}),
    R("c8", "VSME C8", "Abrangente", "Receita de setores sensíveis", "A empresa tem receita de armas controversas, cultivo ou produção de tabaco, ou de combustíveis fósseis (carvão, petróleo, gás)?", "DRE por atividade", P, {opcional: true, conferir: true}),
    R("c9", "VSME C9", "Abrangente", "Diversidade de gênero no órgão de governança", "Qual a proporção de mulheres no conselho ou na diretoria?", "Atas, organograma", P, {opcional: true, conferir: true}),
    /* ===== obrigações brasileiras (PME e grandes) ===== */
    R("br-igual", "Lei 14.611/2023", "Brasil", "Igualdade salarial e Relatório de Transparência Salarial", "Empresas com 100 ou mais empregados: o Relatório de Transparência Salarial foi publicado nos prazos do MTE? Há plano de ação se houver diferença entre mulheres e homens?", "Relatório do MTE, plano de mitigação", AMB, {conferir: true}),
    R("br-nr1", "NR-1 (GRO/PGR)", "Brasil", "Gerenciamento de riscos ocupacionais, inclusive psicossociais", "O Programa de Gerenciamento de Riscos inclui os fatores de risco psicossociais exigidos pela NR-1 atualizada?", "PGR e inventário de riscos", AMB, {conferir: true}),
    R("br-lgpd", "Lei 13.709/2018", "Brasil", "Proteção de dados (LGPD)", "Há encarregado (DPO), inventário de dados pessoais, base legal por finalidade e plano de resposta a incidentes?", "Registro de operações, política de privacidade", AMB),
    R("br-integ", "Lei 12.846/2013 e Decreto 11.129/2022", "Brasil", "Programa de integridade", "A empresa tem programa de integridade com análise de riscos, código, treinamento, canal de denúncias e diligência de terceiros?", "Programa de integridade", AMB),
    R("br-lic", "Lei 6.938/1981 e CONAMA 237/1997", "Brasil", "Licenciamento ambiental", "Todas as unidades têm licença de operação válida (ou dispensa) e cumprem as condicionantes? Há CTF/IBAMA e RAPP entregues, quando exigidos?", "Licenças, CTF, RAPP", AMB),
    R("br-sbce", "Lei 15.042/2024 (SBCE)", "Brasil", "Mercado regulado de carbono", "A empresa emite mais de 10 mil tCO2e/ano (obrigação de monitorar e relatar) ou mais de 25 mil tCO2e/ano (também conciliar com cotas)? Qual o cronograma da regulamentação aplicável?", "Inventário de GEE", AMB, {conferir: true, modulo: "ghg"}),
    /* ===== grandes · regime CVM ===== */
    R("cvm-opcao", "Resolução CVM 244/2026", "Regime CVM", "Opção pelo relatório de sustentabilidade", "A companhia optou por divulgar o relatório de informações financeiras relacionadas à sustentabilidade (CBPS 01 e 02)? Se sim, desde qual exercício (compromisso de 3 exercícios seguidos)? Se não, como comunicou a opção ao mercado?", "Ata do conselho, comunicado ao mercado", G, {conferir: true, listada: true}),
    R("cvm-assegur", "Resoluções CVM 193/2023 e 244/2026", "Regime CVM", "Asseguração por auditor registrado na CVM", "Quem assegura o relatório (auditor independente registrado na CVM) e em qual nível (limitada ou razoável)?", "Carta de contratação, relatório de asseguração", G, {conferir: true, listada: true}),
    R("cvm-data", "Resolução CVM 193/2023", "Regime CVM", "Divulgação junto com as demonstrações financeiras", "O relatório é divulgado no mesmo período e para a mesma entidade das demonstrações financeiras? Data prevista de divulgação.", "Calendário de eventos corporativos", G, {conferir: true, listada: true}),
    /* ===== grandes · IFRS S1 (CBPS 01) ===== */
    R("s1-base-ent", "CBPS 01 / IFRS S1", "Base", "Entidade e período do relatório", "O relatório cobre a mesma entidade e o mesmo período das demonstrações financeiras? Indique a data de aprovação destas.", "Demonstrações financeiras aprovadas", G),
    R("s1-base-conf", "CBPS 01 / IFRS S1", "Base", "Declaração de conformidade e alívios de transição", "A empresa atende a todos os requisitos do CBPS 01 e 02? Quais alívios de transição usa (ex.: só clima no primeiro ano, sem comparativos, escopo 3 no segundo ano)?", "Ata ou aprovação da administração", G, {conferir: true}),
    R("s1-base-fontes", "CBPS 01 / IFRS S1", "Base", "Fontes para identificar riscos e oportunidades", "Quais normas SASB do setor e outras fontes (GRI, ESRS, CDSB) foram consideradas?", "Lista longa de temas com a fonte (aba Materialidade)", G, {modulo: "mat"}),
    R("s1-base-horiz", "CBPS 01 / IFRS S1", "Base", "Horizontes de curto, médio e longo prazo", "Como a empresa define curto, médio e longo prazo e por quê?", "Planejamento estratégico", G),
    R("s1-base-julg", "CBPS 01 / IFRS S1", "Base", "Julgamentos, estimativas e incertezas", "Quais julgamentos e incertezas de mensuração afetam as informações?", "Memória de cálculo", G),
    R("s1-gov-orgao", "CBPS 01 / IFRS S1", "Governança", "Órgão ou pessoa responsável", "Qual órgão (conselho, comitê) ou pessoa supervisiona os riscos e oportunidades de sustentabilidade? Como isso está nas atribuições?", "Regimento, estatuto ou política", G),
    R("s1-gov-comp", "CBPS 01 / IFRS S1", "Governança", "Competências", "Como o órgão garante que tem competências para supervisionar as estratégias de resposta?", "Currículos, treinamentos", G),
    R("s1-gov-freq", "CBPS 01 / IFRS S1", "Governança", "Como e com que frequência é informado", "Como e com que frequência o órgão é informado sobre riscos e oportunidades de sustentabilidade?", "Atas e pautas", G),
    R("s1-gov-dec", "CBPS 01 / IFRS S1", "Governança", "Consideração na estratégia e nas grandes decisões", "Como o órgão considera esses riscos e oportunidades na estratégia, nas grandes transações e na gestão de riscos, incluindo trade-offs?", "Atas", G),
    R("s1-gov-metas", "CBPS 01 / IFRS S1", "Governança", "Metas e remuneração", "Como o órgão acompanha as metas e se há metas de sustentabilidade nas políticas de remuneração?", "Política de remuneração", G),
    R("s1-gov-adm", "CBPS 01 / IFRS S1", "Governança", "Papel da administração", "Qual o papel da administração? Há delegação a um cargo ou comitê, com quais controles?", "Organograma, procedimentos", G),
    R("s1-est-ro", "CBPS 01 / IFRS S1", "Estratégia", "Riscos e oportunidades", "Quais riscos e oportunidades de sustentabilidade podem afetar as perspectivas da empresa e em que horizonte?", "Matriz de materialidade financeira", G, {modulo: "mat"}),
    R("s1-est-cadeia", "CBPS 01 / IFRS S1", "Estratégia", "Efeitos no modelo de negócio e na cadeia de valor", "Onde, no modelo de negócio e na cadeia de valor, os riscos e oportunidades se concentram?", "Mapa da cadeia (aba Cadeia)", G),
    R("s1-est-decisao", "CBPS 01 / IFRS S1", "Estratégia", "Efeitos na estratégia e nas decisões", "Como a empresa respondeu ou planeja responder na estratégia e nas decisões?", "Planejamento estratégico", G),
    R("s1-est-fin-at", "CBPS 01 / IFRS S1", "Estratégia", "Efeitos financeiros atuais", "Quais efeitos os riscos e oportunidades tiveram na posição financeira, no desempenho e nos fluxos de caixa do período? Há risco relevante de ajuste nos valores contábeis no próximo ano?", "Notas das demonstrações financeiras", G),
    R("s1-est-fin-ant", "CBPS 01 / IFRS S1", "Estratégia", "Efeitos financeiros esperados", "Quais efeitos são esperados no curto, médio e longo prazo, considerando a estratégia e os planos de investimento?", "Orçamento e plano de investimento", G),
    R("s1-est-resil", "CBPS 01 / IFRS S1", "Estratégia", "Resiliência", "Qual a capacidade da estratégia e do modelo de negócio de se ajustar a esses riscos?", "Análise de resiliência", G),
    R("s1-ris-proc", "CBPS 01 / IFRS S1", "Gestão de riscos", "Identificação, avaliação e priorização", "Quais processos, dados e parâmetros a empresa usa para identificar, avaliar, priorizar e monitorar os riscos? Houve mudança no período?", "Política de gestão de riscos", G),
    R("s1-ris-op", "CBPS 01 / IFRS S1", "Gestão de riscos", "Processo para oportunidades", "Como a empresa identifica, avalia e prioriza as oportunidades?", "Procedimento", G),
    R("s1-ris-int", "CBPS 01 / IFRS S1", "Gestão de riscos", "Integração com a gestão de riscos geral", "Como esses processos se integram à gestão de riscos geral da empresa?", "Matriz de riscos corporativos", G),
    R("s1-met-set", "CBPS 01 / IFRS S1", "Métricas e metas", "Métricas do setor (SASB)", "Quais métricas da norma SASB do setor se aplicam e quais os valores?", "Memória de cálculo por métrica", G),
    R("s1-met-metas", "CBPS 01 / IFRS S1", "Métricas e metas", "Metas", "Quais metas a empresa definiu ou deve cumprir por lei: métrica, objetivo, período, base, marcos e progresso?", "Plano de metas", G),
    /* ===== grandes · IFRS S2 (CBPS 02) ===== */
    R("s2-gov", "CBPS 02 / IFRS S2", "Governança", "Governança de clima", "Os itens de governança acima se aplicam a clima? Detalhe o que é específico de clima.", "Atas, regimentos", G),
    R("s2-est-ro", "CBPS 02 / IFRS S2", "Estratégia", "Riscos e oportunidades climáticos", "Quais riscos físicos (agudos e crônicos) e de transição (política e legal, tecnologia, mercado e reputação) e quais oportunidades, por horizonte?", "Registro de riscos climáticos (aba Clima e GEE)", G, {modulo: "clima"}),
    R("s2-est-trans", "CBPS 02 / IFRS S2", "Estratégia", "Plano de transição", "A empresa tem plano de transição? Quais premissas, dependências, recursos e uso previsto de créditos de carbono?", "Plano de transição", G),
    R("s2-est-cen", "CBPS 02 / IFRS S2", "Estratégia", "Resiliência climática e cenários", "Que análise de cenários foi feita (qualitativa ou quantitativa), com quais cenários, premissas e horizontes, e qual a conclusão sobre resiliência?", "Estudo de cenários", G),
    R("s2-ris", "CBPS 02 / IFRS S2", "Gestão de riscos", "Gestão de riscos de clima", "Como os riscos climáticos entram no processo de gestão de riscos? Usa análise de cenários para identificá-los?", "Política de gestão de riscos", G),
    R("s2-met-ghg", "CBPS 02 / IFRS S2", "Métricas e metas", "Emissões de GEE (escopos 1, 2 e 3)", "Emissões brutas em tCO2e por escopo, abordagem de consolidação, escopo 2 por localização e contratos de energia, e escopo 3 por categoria.", "Inventário (aba Clima e GEE)", G, {tipo: "numero", unidade: "tCO2e", modulo: "ghg"}),
    R("s2-met-trans", "CBPS 02 / IFRS S2", "Métricas e metas", "Exposição a riscos de transição", "Quantidade e percentual de ativos ou atividades vulneráveis a riscos de transição.", "Base de ativos", G, {modulo: "clima"}),
    R("s2-met-fis", "CBPS 02 / IFRS S2", "Métricas e metas", "Exposição a riscos físicos", "Quantidade e percentual de ativos ou atividades vulneráveis a riscos físicos.", "Base de ativos com localização", G, {modulo: "clima"}),
    R("s2-met-op", "CBPS 02 / IFRS S2", "Métricas e metas", "Alinhamento a oportunidades", "Quantidade e percentual de ativos ou atividades alinhados a oportunidades climáticas.", "Base de ativos", G, {modulo: "clima"}),
    R("s2-met-capex", "CBPS 02 / IFRS S2", "Métricas e metas", "Capital investido em clima", "Valor de investimento, financiamento ou despesas destinados a riscos e oportunidades climáticos.", "Orçamento e razão contábil", G, {modulo: "clima"}),
    R("s2-met-preco", "CBPS 02 / IFRS S2", "Métricas e metas", "Preço interno de carbono", "A empresa usa preço interno de carbono? Como e qual o valor por tCO2e?", "Política", G, {modulo: "clima"}),
    R("s2-met-rem", "CBPS 02 / IFRS S2", "Métricas e metas", "Remuneração ligada a clima", "Percentual da remuneração dos executivos ligado a fatores climáticos e como funciona.", "Política de remuneração", G, {modulo: "clima"}),
    R("s2-met-set", "CBPS 02 / IFRS S2", "Métricas e metas", "Métricas de clima do setor", "Quais métricas de clima do guia setorial se aplicam e os valores?", "Memória de cálculo", G),
    R("s2-met-metas", "CBPS 02 / IFRS S2", "Métricas e metas", "Metas climáticas", "Metas de clima, incluindo de GEE: escopos, gases, base, ano-alvo, absoluta ou de intensidade, uso de créditos de carbono, validação externa e progresso.", "Plano de metas", G),
    /* ===== grandes · GRI (lente de impacto) ===== */
    R("gri-2-1", "GRI 2-1 a 2-5", "GRI", "Organização e práticas de relato", "Detalhes da organização, entidades incluídas, período, frequência, contato, reformulações e verificação externa.", "Cadastro e política de relato", G),
    R("gri-2-6", "GRI 2-6", "GRI", "Atividades, cadeia de valor e relações de negócio", "Setores de atuação, cadeia de valor (fornecedores e clientes) e mudanças relevantes.", "Mapa da cadeia", G),
    R("gri-2-22", "GRI 2-22 a 2-24", "GRI", "Estratégia, políticas e compromissos", "Declaração do mais alto executivo sobre a estratégia de sustentabilidade, compromissos de política e como são incorporados.", "Carta da administração, políticas", G),
    R("gri-2-25", "GRI 2-25 e 2-26", "GRI", "Remediação de impactos e mecanismos de reclamação", "Processos para remediar impactos negativos e canais para buscar orientação e levantar preocupações.", "Canal de denúncias, relatórios", G),
    R("gri-2-29", "GRI 2-29", "GRI", "Engajamento de partes interessadas", "Como a empresa identifica e engaja as partes interessadas?", "Consulta às partes interessadas (aba Materialidade)", G, {modulo: "mat"}),
    R("gri-3-1", "GRI 3-1 e 3-2", "GRI", "Processo e lista de temas materiais", "Como os temas materiais foram definidos e quais são, com as mudanças em relação ao período anterior?", "Matriz validada (aba Materialidade)", G, {modulo: "mat"}),
    R("gri-3-3", "GRI 3-3", "GRI", "Gestão de cada tema material", "Para cada tema material: impactos, políticas, ações, metas, acompanhamento da eficácia e engajamento.", "Planos por tema", G, {modulo: "mat"}),
    /* ===== grandes · Formulário de Referência (item 1.9) e B3 ===== */
    R("fr-asg-rel", "FR item 1.9 (Res. CVM 59)", "B3 e CVM", "Divulga relatório ou documento de informações ASG", "A empresa divulga informações ASG em relatório anual ou outro documento? Onde? (pratique ou explique)", "Link do relatório", G, {listada: true, conferir: true}),
    R("fr-asg-met", "FR item 1.9", "B3 e CVM", "Metodologia ou padrão seguido", "Qual padrão é usado (CBPS/IFRS S1-S2, GRI, outro)?", "Relatório", G, {listada: true, conferir: true}),
    R("fr-asg-aud", "FR item 1.9", "B3 e CVM", "Auditoria ou revisão por terceiro", "O relatório é auditado ou revisado por entidade independente? Qual?", "Relatório de asseguração", G, {listada: true, conferir: true}),
    R("fr-asg-mat", "FR item 1.9", "B3 e CVM", "Matriz de materialidade e indicadores-chave", "O relatório traz matriz de materialidade e indicadores-chave ASG? Se não houver política de indicadores-chave, explique.", "Matriz e indicadores", G, {listada: true, conferir: true, modulo: "mat"}),
    R("fr-asg-ods", "FR item 1.9", "B3 e CVM", "Objetivos de Desenvolvimento Sustentável", "O relatório considera os ODS? Quais são materiais?", "Ligação temas → ODS (gerada)", G, {listada: true, conferir: true}),
    R("fr-asg-tcfd", "FR item 1.9", "B3 e CVM", "Recomendações de clima (TCFD / IFRS S2)", "O relatório considera as recomendações da TCFD (hoje incorporadas na IFRS S2)?", "Seção de clima", G, {listada: true, conferir: true}),
    R("fr-asg-gee", "FR item 1.9", "B3 e CVM", "Inventário de emissões de GEE", "A empresa faz inventário de GEE? Quais escopos e onde divulga?", "Inventário", G, {listada: true, conferir: true, modulo: "ghg"}),
    R("b3-div-cons", "B3 · Anexo ASG", "B3 e CVM", "Diversidade no conselho e na diretoria", "Há ao menos uma mulher e um membro de comunidade sub-representada no conselho de administração ou na diretoria estatutária? Informado no Formulário de Referência (pratique ou explique).", "Atas de eleição, autodeclaração com consentimento (dado sensível)", G, {listada: true, conferir: true, sensivel: true}),
    R("b3-div-pol", "B3 · Anexo ASG", "B3 e CVM", "Diversidade e ASG em indicação e remuneração", "As políticas de indicação e remuneração consideram critérios de diversidade e metas ASG?", "Políticas", G, {listada: true, conferir: true}),
    R("b3-ise", "ISE B3", "B3 e CVM", "Prontidão para o questionário do ISE B3", "Autoavaliação por dimensão: capital humano; governança corporativa e alta gestão; modelo de negócio e inovação; capital social; meio ambiente; mudança do clima.", "Autoavaliação (aba Governança e B3)", G, {listada: true, conferir: true}),
    R("b3-ico2", "ICO2 B3", "B3 e CVM", "Inventário para a carteira ICO2", "O inventário atende às regras de elegibilidade da carteira ICO2 B3 (escopos e verificação)?", "Inventário verificado", G, {listada: true, conferir: true, modulo: "ghg"}),
    R("gee-reg", "Programa Brasileiro GHG Protocol", "B3 e CVM", "Registro Público de Emissões", "O inventário é publicado no Registro Público de Emissões? Com qual selo (bronze, prata, ouro)?", "Comprovante de publicação", AMB, {conferir: true, modulo: "ghg"})
  ];

  /* ---------- clima e GEE ---------- */
  const ESCOPO1 = ["Combustão estacionária (caldeiras, fornos, geradores)", "Combustão móvel (frota própria)", "Processos industriais", "Emissões fugitivas (gases de refrigeração, extintores, SF6)", "Atividades agrícolas (fermentação entérica, fertilizantes)", "Mudança no uso do solo", "Tratamento de resíduos e efluentes próprios"];
  const ESCOPO2 = ["Eletricidade comprada · por localização (fator médio do SIN/MCTI)", "Eletricidade comprada · por escolha de compra (contratos, I-REC, mercado livre)", "Vapor, calor ou frio comprados"];
  const ESCOPO3 = [[1, "Bens e serviços comprados", "a montante"], [2, "Bens de capital", "a montante"], [3, "Atividades de combustível e energia não incluídas nos escopos 1 e 2", "a montante"],
    [4, "Transporte e distribuição a montante", "a montante"], [5, "Resíduos gerados nas operações", "a montante"], [6, "Viagens a negócios", "a montante"], [7, "Deslocamento de colaboradores", "a montante"],
    [8, "Bens arrendados a montante", "a montante"], [9, "Transporte e distribuição a jusante", "a jusante"], [10, "Processamento de produtos vendidos", "a jusante"], [11, "Uso de produtos vendidos", "a jusante"],
    [12, "Tratamento de fim de vida dos produtos vendidos", "a jusante"], [13, "Bens arrendados a jusante", "a jusante"], [14, "Franquias", "a jusante"], [15, "Investimentos (inclui emissões financiadas)", "a jusante"]].map(([n, nome, dir]) => ({n, nome, dir}));
  const GASES = ["CO2", "CH4", "N2O", "HFCs", "PFCs", "SF6", "NF3"];
  const CONSOLIDACAO = [["operacional", "Controle operacional"], ["financeiro", "Controle financeiro"], ["participacao", "Participação societária"]];
  const RISCO_CLIMA = [["fis_agudo", "Físico · agudo (secas, enchentes, ondas de calor)"], ["fis_cronico", "Físico · crônico (temperatura, chuvas, nível do mar)"], ["tr_pol", "Transição · política e legal (preço de carbono, regulação, litígios)"],
    ["tr_tec", "Transição · tecnologia"], ["tr_merc", "Transição · mercado (demanda, insumos)"], ["tr_rep", "Transição · reputação"], ["op", "Oportunidade (eficiência, energia, produtos, mercados, resiliência)"]];
  const HORIZONTES = [["curto", "Curto prazo"], ["medio", "Médio prazo"], ["longo", "Longo prazo"]];
  const S2_TRANSVERSAIS = [["s2-met-ghg", "Emissões de GEE"], ["s2-met-trans", "Riscos de transição"], ["s2-met-fis", "Riscos físicos"], ["s2-met-op", "Oportunidades climáticas"], ["s2-met-capex", "Capital investido"], ["s2-met-preco", "Preço interno de carbono"], ["s2-met-rem", "Remuneração"]];
  /* ---------- ISE B3: dimensões (autoavaliação) ---------- */
  const ISE = ["Capital humano", "Governança corporativa e alta gestão", "Modelo de negócio e inovação", "Capital social", "Meio ambiente", "Mudança do clima"];
  /* ---------- ODS ---------- */
  const ODS = ["Erradicação da pobreza", "Fome zero e agricultura sustentável", "Saúde e bem-estar", "Educação de qualidade", "Igualdade de gênero", "Água potável e saneamento", "Energia limpa e acessível", "Trabalho decente e crescimento econômico", "Indústria, inovação e infraestrutura", "Redução das desigualdades", "Cidades e comunidades sustentáveis", "Consumo e produção responsáveis", "Ação contra a mudança global do clima", "Vida na água", "Vida terrestre", "Paz, justiça e instituições eficazes", "Parcerias e meios de implementação"];
  /* ---------- fontes oficiais (para baixar e conferir os textos vigentes) ---------- */
  const FONTES = [
    ["CVM · Resolução 193/2023 (relatório de sustentabilidade)", "https://conteudo.cvm.gov.br/legislacao/resolucoes/resol193.html"],
    ["CVM · Resoluções 217, 218 e 219/2024 (CBPS 01 e 02)", "https://conteudo.cvm.gov.br/legislacao/resolucoes.html"],
    ["CVM · Resolução 244/2026 (relatório voluntário)", "https://conteudo.cvm.gov.br/legislacao/resolucoes.html"],
    ["CVM · Resolução 59/2021 (Formulário de Referência, item 1.9 ASG)", "https://conteudo.cvm.gov.br/legislacao/resolucoes/resol059.html"],
    ["CFC · CBPS (pronunciamentos de sustentabilidade)", "https://cfc.org.br/cbps/"],
    ["IFRS Foundation · IFRS S1 e S2 e normas SASB", "https://www.ifrs.org/issued-standards/ifrs-sustainability-standards-navigator/"],
    ["SASB · Mapa de materialidade por setor", "https://sasb.ifrs.org/standards/materiality-map/"],
    ["GRI · normas (universais, setoriais e temáticas)", "https://www.globalreporting.org/standards/"],
    ["EFRAG · ESRS e VSME (pequenas e médias empresas)", "https://www.efrag.org/en/sustainability-reporting"],
    ["B3 · Regulamento do Emissor e Anexo ASG", "https://www.b3.com.br/pt_br/regulacao/estrutura-normativa/listagem/"],
    ["B3 · ISE B3 (questionário)", "https://iseb3.com.br/"],
    ["Programa Brasileiro GHG Protocol (FGV) · ferramenta e Registro Público", "https://eaesp.fgv.br/centros/centro-estudos-sustentabilidade/projetos/programa-brasileiro-ghg-protocol"],
    ["MCTI · fatores de emissão do Sistema Interligado Nacional", "https://www.gov.br/mcti/pt-br/acompanhe-o-mcti/sirene/dados-e-ferramentas/fatores-de-emissao"],
    ["Pacto Global / ODS", "https://www.pactoglobal.org.br/"]
  ];
  /* requisitos que valem para a empresa (porte, listada, opcionais) */
  function requisitos(op = {}){ const porte = op.porte || "pme";
    return REQ.filter(r => r.porte.includes(porte) && (!r.listada || op.listada) && (!r.opcional || op.abrangente) && (!op.climaPrimeiro || !/^CBPS 01/.test(r.norma) || /^s1-base/.test(r.id))); }
  return {TEMAS, TEMAS_PME, SETORES, PARTES, REQ, ESCOPO1, ESCOPO2, ESCOPO3, GASES, CONSOLIDACAO, RISCO_CLIMA, HORIZONTES, S2_TRANSVERSAIS, ISE, ODS, FONTES, requisitos,
    tema: id => TEMAS.find(t => t.id === id)};
})();
