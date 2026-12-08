# Registro de versões

## v3.66 — 2026-12-08 · Acesso ao sistema direto da Base inicial

- **Acesso ao sistema** (Base inicial › 1 · Contratante e convites): lista o responsável da contratante, o administrador do
  projeto, os consultores e a equipe que responde, com o perfil sugerido (Editor para contratante e administrador do
  projeto; Colaborador para consultores e equipe) e a situação de cada um no sistema publicado: com acesso, convidado e
  ainda não entrou, sem acesso, acesso a outro cliente ou administrador. **Liberar acesso** cria o convite com o perfil e o
  cliente certos, ajusta o usuário que já existe (sem rebaixar administradores), gera pelo servidor o link para criar a
  senha e abre a mensagem pronta por e-mail ou WhatsApp; há também reenviar, remover acesso e liberar para todos. Só o
  administrador libera ou remove (mesmas regras do botão Usuários); os demais veem a situação e o aviso. No modo de
  teste a liberação fica registrada.

## v3.65 — 2026-12-01 · Stakeholders em flag própria

- **Stakeholders** saiu de dentro da Materialidade e virou flag própria na barra de navegação, logo depois da Matriz
  (no celular, "Stakeh."); a Materialidade fica só com a análise de dupla materialidade. A consulta continua alimentando
  a matriz com o peso definido em Materialidade › Parâmetros.

## v3.64 — 2026-12-01 · Stakeholders e frameworks

- **Stakeholders** (flag Materialidade): mapa de influência × interesse (gerenciar de perto, manter satisfeito, manter
  informado, monitorar), cadastro com grupo, canal e contato e mensagem pronta de convite; consulta por grupo (link ou
  questionário) com respostas e taxa de resposta, e lançamento de oficina presencial; resultado com a visão da empresa ×
  a de cada grupo e as maiores divergências; registro de engajamento e reclamações (mecanismo de queixas), com ponto de
  atenção quando uma reclamação fica mais de 30 dias sem resposta. Seção no relatório (sem nomes) e texto automático do
  GRI 2-29. A consulta aos stakeholders agora vale também no modo pequenas e médias.
- **Frameworks** (flag Relatórios): cobertura dos que estruturam o sistema (CBPS/IFRS S1 e S2, VSME, GRI, FR 1.9 e B3,
  ESRS, SASB, ODS) e aderência a **TNFD, TCFD, Taxonomia Sustentável Brasileira, CDP, SBTi, Pacto Global e Princípios do
  Equador**, item a item, com sugestão automática pelas evidências e confirmação do consultor; liga e desliga por empresa;
  PDF, planilha e quadro-resumo no relatório. Situação de cada framework registrada em NORMAS.md com as fontes.
- Os 5 exemplos ganharam stakeholders, respostas de consulta e registros de engajamento.
- Correção: notas decimais com ponto ("4.5", do campo numérico e das respostas do link) eram lidas como 45 e viravam 5
  na materialidade; agora são lidas como 4,5.

## v3.63 — 2026-11-30 · Globo mais limpo

- Rótulos do globo mostram só o primeiro nome da empresa (sem "EXEMPLO", sem o nível e sem o município); a empresa
  avaliada também aparece só pelo primeiro nome.
- Botões N1, N2, N3 e Rotas viraram uma linha de etiquetas pequenas (no celular, só N1 · N2 · N3 · Rotas; o significado
  aparece ao passar o mouse ou segurar o dedo), liberando a visão do globo.

## v3.62 — 2026-11-30 · Anexos por documento com análise automática; exemplos e exclusão de clientes só por sócios

- **Documentos necessários** (Base inicial): cada item mostra os anexos (vários por item, com link para baixar e remover),
  tem o botão **Anexar** individual e **Não se aplica**. Ao anexar, o sistema lê o arquivo na hora e distribui o que
  encontrou para as demais bases (respostas ESG, indicadores, dados do imóvel para o crédito de carbono); balancetes e
  demonstrações vão direto para o Financeiro e valuation. Só preenche o que está vazio: o que conflita com dados já
  informados e os alertas ficam para revisão na Leitura pela IA, e o resumo da análise fica registrado no documento.
  A importação de vários documentos de uma vez faz a mesma análise; os alertas entram no Monitoramento.
- **Clientes e exemplos** (Base inicial): os 5 exemplos continuam na publicação para o consultor aprender o sistema;
  cada exemplo pode ser aberto, excluído da base e restaurado.
- **Excluir cliente só por sócio, com registro**: no sistema publicado, a função **excluirClienteESG** confere no servidor
  se quem pede é sócio (sócios fundadores ou a lista de sócios, que só eles alteram), exige o nome digitado e o motivo,
  guarda um backup completo do cliente no Storage antes de apagar, desvincula os usuários e grava a trilha de
  **auditoria** (inclusive as tentativas negadas). As regras do banco não permitem mais apagar um cliente pelo navegador
  e ninguém altera a auditoria. No modo de teste, o sócio confirma com PIN e a trilha fica no navegador.

## v3.61 — 2026-11-30 · Dados de mercado: comparáveis CVM, fatores de referência, benchmark, exportador e financiamento verde

- **Comparáveis da B3 (CVM)** (flag Valuation): função **comparaveisESG** (todo dia 5; o administrador pode disparar) lê o
  cadastro, o FCA e a DFP das companhias abertas (CVM dados abertos) e a cotação pública e calcula EV, EBITDA e receita;
  a tela filtra pelo setor da empresa e inclui as marcadas no valuation com fonte e data.
- **Fatores de referência** (flag Ambiental): fator médio do SIN 2023 do MCTI (0,0385 tCO2/MWh, oficial) e fatores de
  diesel, gasolina e GLP de referência secundária (marcados "conferir" na ferramenta do Programa Brasileiro GHG Protocol),
  carregáveis no inventário.
- **Benchmark** (flag Painel): nota da empresa contra a base anônima de clientes Kinsey por setor, porte e geral (quartis;
  grupos com menos de 3 empresas ocultos), pela função **benchmarkESG**; cada cliente publica só um resumo sem identificação.
- **Exportador (EUDR e CBAM)** (flag Ambiental): situação de cada origem (geolocalização, desmatamento após 31/12/2020,
  legalidade), arquivo GeoJSON para a declaração de diligência; custo estimado do CBAM por produto e ano (2,5% em 2026 a 100%
  em 2034, preço do EU ETS, câmbio, preço de carbono já pago).
- **Financiamento verde** (flag Valuation): indicadores-chave com linha de base e metas sugeridas (emissões, intensidade,
  energia renovável, água, acidentes, mulheres na liderança, reciclagem), linhas a avaliar e pacote em PDF para o banco.
- Correção (também no M&A): os comparáveis da CVM somavam o exercício anterior ao atual.

## v3.60 — 2026-11-30 · Comercial: diagnóstico expresso público, proposta, selo, relatório web e pacote do auditor

- **Diagnóstico ESG expresso** (página pública /diagnostico.html do site): 14 perguntas, nota preliminar com E, S e G e os
  principais riscos na hora; o contato (com consentimento LGPD, proteção contra robôs e limite diário) vai pela função
  **leadESG** e aparece em Base › **Leads do diagnóstico** (função **leadsESG**, só para o administrador).
- **Proposta comercial** (Base): serviços à escolha (diagnóstico, relatório, cadeia, monitoramento mensal, carbono, valuation,
  exportador), honorários pela tabela da Kinsey (editável; valores de EXEMPLO marcados até definir), ajustes por número de
  fornecedores e listada, desconto, validade e pagamento; PDF e Word.
- **Selo de maturidade ESG** (Relatórios): Bronze, Prata e Ouro com 10 critérios objetivos, código de verificação, selo em
  SVG e certificado em PDF (deixa claro que não é certificação de terceira parte).
- **Relatório web** (Relatórios): página HTML única, responsiva, com destaques, mensagem, matriz de materialidade, temas
  materiais com os textos aprovados e indicadores, para publicar no site do cliente; pré-visualização no sistema.
- **Pacote do auditor** (Relatórios): ZIP com trilha das respostas (quem, quando, fonte, evidência), red flags, plano de ação,
  materialidade, GEE com fatores e fontes, índice e arquivos dos documentos.

## v3.59 — 2026-11-30 · Monitoramento contínuo, plano de ação e campanha de fornecedores

- **Monitoramento** (flag Painel): situação do CNPJ da empresa na Receita e nas listas oficiais, fornecedores em alto risco,
  alertas das áreas de carbono, ações atrasadas, notícias que pedem atenção e red flags altas, com marcação do que é NOVO desde a
  última verificação, histórico e resumo por e-mail ou WhatsApp para o administrador e os consultores. No Firebase, a função
  agendada **monitorarESG** (todo dia às 6h50, depois das listas oficiais) cruza a empresa e todos os fornecedores de cada cliente
  com as listas (formatos em blocos e antigo) e grava o resultado.
- **Plano de ação**: uma ação por red flag (gerada sozinha) e ações próprias, com responsável (equipe e consultores), prazo,
  situação e evidência; progresso, atrasos (entram no monitoramento), "red flag resolvida" quando o problema some, exportação .csv.
- **Campanha de fornecedores**: andamento dos questionários do Portal do Fornecedor, lembretes por WhatsApp ou e-mail a quem
  foi convidado há mais de N dias (com registro do lembrete), lembrete em massa por e-mail e envio pelo fluxo do Portal.

## v3.58 — 2026-11-30 · IA lê os documentos e escreve o rascunho do relatório

- **Leitura pela IA** (flag Base): lê PDF com texto, Word, Excel e TXT/CSV/XML (os importados na Base, os escolhidos ou os já
  anexados) e sugere respostas das perguntas do nível da empresa, indicadores e dados do imóvel (matrícula, proprietário, área,
  ônus, CAR), sempre com o trecho que comprova; o consultor revisa e aplica (a resposta guarda fonte e evidência para o auditor).
  Alerta quando a área da matrícula diverge do projeto de carbono ou do mapa; ônus na matrícula marca a pergunta de anuência.
  Sem IA: regras por palavras-chave (licença, MTR/CDF, PGR, LGPD, código de conduta, integridade, auditoria, matrícula, área, ônus, CAR).
- **Textos do relatório (IA)** (flag Relatórios): rascunho da mensagem da administração e da gestão de cada tema material
  (GRI 3-3) a partir das respostas, evidências, red flags e indicadores; editável; só o aprovado entra no relatório (a mensagem
  aprovada preenche o campo da mensagem da administração). Sem IA: modelo montado com os mesmos dados.
- Função assistente aceita documento longo (até 150 mil caracteres) e pedido avulso, com esforço maior nesse modo.

## v3.57 — 2026-11-30 · Crédito de carbono: neutralização, viabilidade, mapa da área (INPE), dossiê, contrato, registro e SBCE

- **Neutralização e viabilidade** (flag Carbono): emissões do inventário (escopos à escolha) × créditos dos projetos;
  hectares necessários para neutralizar em cada bioma, com custo de referência com fonte (Cerrado R$ 23–29 mil/ha, SFB 2025;
  Mata Atlântica R$ 8–25 mil/ha, fonte comercial; regeneração R$ 3.455/ha, Portaria IBAMA 118/2022). Viabilidade de cada
  projeto: curva de crescimento (Chapman-Richards normalizada), verificação periódica, custos (implantação, manutenção,
  validação, verificação, monitoramento, taxas, comissão, tributos), VPL (taxa = WACC do valuation, quando houver), TIR,
  payback, **preço mínimo do crédito** e sensibilidade preço × remoção.
- **Mapa da área**: importação de KML, KMZ ou GeoJSON; área geodésica; consulta automática às bases públicas do INPE
  (TerraBrasilis): bioma, Terras Indígenas, Unidades de Conservação, desmatamento PRODES por ano (marcos 2008 e 2020) e alertas
  DETER; desenho da área com desmatamento e alertas; sugestão de respostas de elegibilidade; área e bioma levados ao projeto;
  verificação de alertas novos. Red flags automáticas (sobreposição com TI, UC de proteção integral, desmatamento após 2020,
  alertas novos). No Firebase, função agendada **monitorarAreas** (todo dia às 7h10).
- **Dossiê de pré-viabilidade (PDF)** no roteiro das certificadoras e **minuta do contrato de cessão de direitos de carbono (Word)**.
- **Registro de créditos**: lotes emitidos, vendidos e aposentados (padrão, série, safra, comprador, preço), alerta de
  dupla contagem, compensação própria no relatório (à parte das emissões brutas).
- **Mercado regulado (SBCE)**: obrigações por faixa, custo futuro estimado das cotas (alocação gratuita e preço como premissa).
- Estoque de referência da Amazônia para REDD+ (INPA: 167,7 tC/ha = 615 tCO2e/ha), substituível pelo inventário.

## v3.56 — 2026-11-30 · Kim, assistente de IA (dúvidas sobre o sistema e os cálculos)

- Botão com a foto da **Kim** no canto inferior direito dos dois sistemas ESG; abre um chat para tirar dúvidas sobre
  as telas, os cálculos (nota ESG, teto de 59, red flags, materialidade dupla, níveis da B3, GEE, crédito de carbono,
  WACC, FCD × múltiplos) e os números da tela atual. Sugestões de perguntas, botão Parar, respostas com negrito e listas.
- Três motores, escolhidos sozinhos: (1) página de teste publicada: IA da própria página, com autorização de quem usa;
  (2) sistema publicado no Firebase: nova função **assistente** (só nos sistemas ESG, em functions/extra.js), com a chave
  no segredo ANTHROPIC_API_KEY e o modelo no parâmetro ASSISTENTE_MODELO, login obrigatório, até 150 perguntas por pessoa
  por dia, modelo reserva automático em caso de recusa; (3) sem IA: manual embutido com 17 perguntas e respostas.
- O que vai para a IA: a pergunta, as últimas mensagens e um resumo da tela (empresa, notas, red flags, temas materiais,
  valuation, carbono). E-mails e telefones da equipe não vão. Aviso no rodapé do chat.
- No globo, a legenda abre espaço para o botão; no celular o botão fica acima da faixa de empresas e some com o cartão aberto.
- Guia de publicação: como cadastrar a chave da IA e o modelo.

## v3.55 — 2026-11-30 · Valuation: dados da Base, análise dos 3 exercícios, FCD × múltiplos e relatório em PDF e PowerPoint

- Nova primeira aba da flag Valuation, **Resumo e relatório**:
  - **Dados da empresa**: os balancetes e demonstrações importados na Base inicial › Documentos entram sozinhos; mostra
    quantos dos 3 últimos exercícios estão na base e leva à importação do que falta.
  - **Análise automática dos exercícios**: receita líquida e crescimento, EBITDA e margem, lucro líquido, dívida líquida,
    DL/EBITDA, liquidez corrente e ROE, com comentários (tendência de receita e margem, alavancagem acima de 3x,
    liquidez abaixo de 1, balancete que não fecha).
  - **FCD × múltiplos**: gráfico de faixas (FCD com WACC ±1 p.p., EV/EBITDA e EV/Receita dos comparáveis p25 a p75),
    EV/EBITDA implícito × mediana de mercado e veredito: dentro do mercado, perto (atenção) ou muito fora (alerta
    piscando, revisar premissas).
  - **Relatório de valuation em PDF** (resumo, histórico, premissas e WACC com fontes, projeção, comparáveis, FCD ×
    múltiplos, ponte EV → patrimônio, alertas e ressalvas) e **apresentação em PowerPoint** (8 slides, com o gráfico de faixas).
- Casos de exemplo: 3 exercícios coerentes (2023, 2024 e 2025; a base da skill trazia 2023 em outra escala).

## v3.54 — 2026-11-30 · Flag Crédito de carbono (Lei 15.042/2024 · SBCE)

- Nova flag **Crédito de carbono** no menu (depois de Valuation), nos dois sistemas ESG:
  - **Como funciona**, em poucas linhas: 1 crédito = 1 tCO2e; mercado regulado (acima de 10 mil tCO2e/ano monitora e
    relata; acima de 25 mil também entrega CBE ou CRVE); caminho do crédito (metodologia credenciada → medição e relato →
    verificação independente → Registro Central do SBCE → CRVE); parcela mínima de povos indígenas e comunidades
    tradicionais (50% remoção, 70% REDD+); link para o texto da lei.
  - **A empresa no SBCE**: enquadramento automático pelas emissões diretas (escopo 1) do inventário de GEE.
  - **Perguntas iniciais (elegibilidade)**: documentação fundiária, direito ao carbono (propriedade, arrendamento ou cessão),
    desmatamento e embargos, CAR e sobreposição, adicionalidade, comunidades, ônus na matrícula, monitoramento.
  - **Áreas e projetos com cálculo automático**: restauração (área × taxa do bioma; referências com fonte para Amazônia,
    Mata Atlântica e Cerrado), REDD+ (área × desmatamento evitado × estoque), solo/ILPF, energia renovável (MWh × fator da
    rede) e metano (t CH4 × 28); descontos de 20% (não permanência, florestais) e 10% (incerteza e vazamento); parcela
    das comunidades em terras tradicionais; período e valor estimado (preço com fonte).
  - **Documentos do projeto** (matrícula, CCIR/ITR, SIGEF, CAR, contrato de direito ao carbono, licenças, inventário
    florestal, imagens de satélite, consulta prévia, plano de monitoramento, metodologia).
  - **Declaração de potencial de créditos (PDF)** — estimativa, com aviso de que não é certificado nem CRVE.
- O relatório de pontos inclui o potencial estimado quando houver projetos.
- Firebase: nova configuração por cliente esg_carbono.

## v3.53 — 2026-11-30 · Notícias, contratante e convites, materialidade em destaque e flag de Valuation

- **Notícias ESG** no lugar da faixa "Mercado": manchetes rolando no topo (as que pedem atenção marcadas) e aba
  **Últimas notícias** com resumo do que exige atenção (com "o que fazer"), filtros (práticas contábeis, CVM e B3,
  normas ESG, sustentabilidade e clima) e, em cada notícia, título em português (traduzido quando a fonte é em inglês,
  com o original abaixo), resumo, fonte, data e link direto. Levantamento de 30/11/2026 (16 notícias: Res. CVM 244,
  CPC 51/IFRS 18, CPC 52, Revisão NBC 33, OT CFC 01/2026 IBS/CBS, ISSB natureza, ESRS simplificadas, Omnibus,
  COP31, SBCE, GHG Protocol escopo 2, ISE B3…). No site publicado, um arquivo noticias.json substitui a lista sem novo build.
- **Base inicial · 1 · Contratante e convites** (novo primeiro passo): cliente contratante (quem contrata: a própria empresa,
  controladora, banco, investidor, comprador), responsável, e-mail e WhatsApp; consultores que farão as análises (nome, papel,
  e-mail, WhatsApp) e **convite por e-mail ou WhatsApp** com texto pronto (empresa, papel, link de acesso), registro de
  quando e por onde foi convidado e "convidar todos por e-mail". A empresa avaliada passa a ser o passo 2.
- **Materialidade**: matriz logo no início, em cores vivas (quadrantes coloridos, bolhas com brilho); faixa de
  **ATENÇÃO piscando** quando há red flag alta e anel vermelho piscando nos temas com red flag alta (âmbar nas médias).
- **Flag Valuation** (depois de Governança): Financeiro e valuation (balancetes importados na Base, WACC e taxas,
  FCD, múltiplos) e Viabilidade econômica. Botão **Sugerir comparáveis do segmento (B3)** pelo setor do cadastro
  (só nomes e códigos; EV, EBITDA e receita com fonte, CVM ou RI) e atalho às demonstrações na CVM. Comparável sem
  EV e EBITDA não entra no cálculo.
- Menu de baixo: uma linha só até 899 px de largura (antes quebrava em 2 linhas entre 761 e 899 px); com 10 itens,
  rola de lado quando não cabe.

## v3.52 — 2026-11-30 · ESG e Sustentabilidade volta ao tema escuro, agora verde e com as cores KinseyTec

- Sai o tema claro (branco e verde) da v3.50. Volta o visual escuro de antes, com letras claras (Fog KinseyTec #E6E8EC),
  mas sem preto: fundos em verde-floresta profundo (#0C3A2E, #114536, #175443).
- Barra superior em navy KinseyTec (#011F4B) em degradê para o verde; menu e faixa de cotação em verde escuro.
- Globo: céu verde-noite, oceano em azul KinseyTec e azul oceano (#0A5CA8), continentes verdes, Brasil verde com borda ouro,
  atmosfera menta e ciano, rotas em menta e mira em Ciano Tec (#38B6FF).
- Destaques e botões principais em verde (#2E9E5B a #1B5E20, menta #3DDC97); ouro (#D4A72C) nos detalhes; links em Ciano Tec.

## v3.51 — 2026-11-30 · Globo do ESG e Sustentabilidade mais claro de entender

- Legenda com nomes diretos: "Boa" (75 a 100, árvores), "Atenção" (50 a 74), "Crítica" (abaixo de 50, área degradada)
  e "Bandeira vermelha · red flag (problema grave)" — saem "floresta", "cerrado" e "brejo". No celular, rótulos curtos.
- Botões de camadas explicados: "Mostrar no mapa" · N1 diretos · N2 do fornecedor · N3 origem (fazenda, mina, fábrica) · Rotas.
- Consulta de empresa (nome ou CNPJ) sai do meio do globo: botão "Consultar" no canto inferior esquerdo, que abre a caixa;
  os resultados aparecem acima dela. Some quando o cartão de uma empresa está aberto.

## v3.50 — 2026-11-30 · ESG e Sustentabilidade com tema claro (sustentabilidade)

- Saem os fundos pretos e navy escuro: fundo verde muito suave, superfícies brancas, texto navy KinseyTec (#011F4B),
  azul KinseyTec (#0473C3) nos links, verde da sustentabilidade (#2E9E5B e verde-mata #1B5E20) nos destaques e
  botões principais, ouro (#D4A72C) nos detalhes. Barra de cima e menu brancos; item ativo do menu em verde.
- Globo "de dia": céu claro, oceano azul KinseyTec, continentes verdes, Brasil verde-folha com divisas em verde-mata;
  rotas, rótulos, caixa de busca, legenda, cartão da empresa e botões de zoom em tons claros.
- Cores de alerta escurecidas para leitura sobre o branco (verde, âmbar e vermelho).
- Núcleo: as cores do globo passam a aceitar um tema do produto (ORB_TEMA); os demais sistemas continuam escuros.
- Arquivo novo: produtos/esg/segmentos/sustentabilidade/app/esgs_tema.js (carregado por último).

## v3.49 — 2026-11-30 · Base inicial: primeira flag (cadastro, perguntas por nível da B3, documentos e matriz)

- Nova flag **Base inicial**, antes do globo no menu do ESG e Sustentabilidade (e primeira flag no ESG corporativo), em 4 etapas:
  1. **Cadastro**: empresa avaliada (razão social, CNPJ, município/UF, setor, receita, empregados, listada, segmento B3, candidata ao ISE, modo),
     administrador do projeto e equipe que responde, com a área de cada pessoa. No modo local, o cadastro vira o cliente contratante (nome no topo e ponto no globo pela UF).
  2. **Perguntas por nível da B3**: essenciais (todas as empresas), Anexo ASG e FR item 1.9 (listadas), Nível 2 e Novo Mercado (regulamento de listagem)
     e ISE B3, em E, S e G — 47 perguntas no total (as 19 do diagnóstico + 28 novas), com referência normativa, observação, nome de quem respondeu e data.
     O cadastro decide os níveis: fechada = 25 perguntas; listada no Novo Mercado = 39; com ISE = 47. O link de resposta usa as mesmas perguntas.
  3. **Documentos**: importação de vários arquivos de uma vez, com identificação automática pelo nome e, em texto/SPED, pelo conteúdo (ECD, ECF, balancete);
     a equipe confirma ou corrige o tipo; financeiros vão para a leitura automática do valuation; lista de obrigatórios e complementares com o que falta.
  4. **Matriz e resultado**: matriz de pontuação pilar × nível da B3, matriz de risco (red flags altas e médias por pilar) e o que já foi gerado nas flags
     E, S, G (inclui valuation), Materialidade e Relatórios, com botão para cada uma.
- Notas, red flags, materialidade e relatório passam a usar as respostas da Base na hora (a nota conta só as perguntas do nível da empresa).
- Novas red flags: sanção/corrupção/CEIS-CNEP (alta), cotas legais, riscos psicossociais (NR-1), requisitos do Novo Mercado e diversidade do Anexo ASG (médias).
- Os 5 casos fictícios ganharam cadastro, administrador, equipe e respostas às perguntas novas.

## v3.48 — 2026-11-30 · Cartão da empresa no globo mais enxuto (ESG e Sustentabilidade)

- O cartão que abre ao tocar numa empresa no globo ficou menor: o × de fechar fica sempre à vista no canto.
- "Por que ALTO risco" virou um botão pequeno (com o número de motivos); a lista só aparece ao tocar.
- Coordenadas saíram do cartão (continuam no Satélite e no dossiê); o aviso "nenhuma foto" também.
- Botões menores e altura máxima do cartão no celular reduzida para 46% da tela.

## v3.47 — 2026-11-29 · 5 casos de demonstração de ponta a ponta e ajustes de regras
- ESG e Sustentabilidade: Painel › Casos de exemplo carrega uma de 5 empresas fictícias (tudo EXEMPLO), cada uma com cadeia de fornecedores, respostas, indicadores, inventário de emissões, balancete, valuation, projetos, materialidade, documentos, respostas às normas e textos do relatório: Alfa Alimentos (listada, cadeia com desmatamento e terra indígena, CBPS), Beta Embalagens (média, VSME, fragilidades de governança), Gama Mineração (área contaminada, conflito com comunidade, acidentes, GRI, brejo), Delta Energia Renovável (exemplar, Relato Integrado, declaração de conformidade) e Épsilon Varejo de Moda (trabalho análogo à escravidão e infantil na cadeia, CBPS voluntário). Ao carregar, o sistema preenche com os próprios dados o que já sabe calcular. Gerador em produtos/esg/segmentos/sustentabilidade/ferramentas/gerar_casos.py.
- Regras: tema material de prioridade máxima passa a ser atenção (não red flag) e impacto positivo não entra; novas red flags de cadeia por evidência real (trabalho análogo à escravidão e trabalho infantil: altas; embargo ambiental e listas de sanções: atenção), sem contar perguntas de processo respondidas "não"; pontos bons do painel com redação afirmativa; relatório GRI sem a declaração do CBPS; métricas transversais da IFRS S2 no relatório usam as respostas da coleta.

## v3.46 — 2026-11-29 · Menu do ESG e Sustentabilidade pelas flags e roteiros de cada pilar
- Menu principal (barra de baixo no celular, lateral no computador): Globo ESG · Painel · Materialidade · E Ambiental · S Social · G Governança · Relatórios · Cadeia. "Dados da empresa" (perfil, documentos, coleta, links, cadeias importadas) fica dentro do Painel. Evidências e o relatório de pontos da cadeia saem do menu deste produto.
- Roteiro em cada flag, com a situação de cada etapa calculada pelos dados (feito, em andamento, pendente) e atalho "Ir":
  - E · o que avaliamos no ambiental (licenças, emissões, riscos climáticos, energia, água, resíduos, biodiversidade, metas, projetos e viabilidade);
  - S · o que é feito no social quando a empresa é cadastrada (quadro de pessoal, saúde e segurança, igualdade salarial, diversidade, capacitação, relações de trabalho, direitos humanos na cadeia, comunidades, consumidores e dados, investimento social);
  - G · os 5 princípios do Código do IBGC (integridade, transparência, equidade, responsabilização, sustentabilidade) ligados às práticas, e o que avaliamos na governança, incluindo valor da empresa (valuation), viabilidade econômica dos projetos e efeito financeiro dos riscos;
  - Materialidade · as 7 etapas da dupla materialidade.

## v3.45 — 2026-11-29 · Valuation calculado nos dados de exemplo
- Dados de exemplo do ESG com o balancete fictício da skill de valuation (2024-12) e o exercício anterior da planilha de exemplo (2023-12), parâmetros de mercado, beta, crescimento, comparáveis e preço de carbono, todos marcados EXEMPLO: a flag G › Financeiro e valuation abre já calculada (WACC 13,45%, valor da empresa R$ 19,98 mi, faixa R$ 17,78 a 22,83 mi, patrimônio R$ 17,84 mi), com o efeito financeiro dos riscos climáticos.
- A viabilidade dos projetos de exemplo passa a usar o WACC do valuation como taxa de desconto.

## v3.44 — 2026-11-29 · ESG e Sustentabilidade organizado no celular
- Topo: no celular aparece só "KinseyTec" com o subtítulo cortado com reticências; o nome não fica mais por baixo do PT/EN.
- Globo: com o cartão de uma empresa aberto, a busca, a legenda e os botões de nível saem de cena e o cartão rola por dentro (até 52% da altura da tela); legenda em uma linha acima da lista de empresas; linha do HUD mais curta ("KINSEYTEC ESG · GLOBO").
- Flags E, S, G, Materialidade e Relatórios em uma linha com rolagem lateral no celular.
- Conferido sem sobreposição em telas de 390, 430 e 480 px.

## v3.43 — 2026-11-29 · ESG importa as cadeias dos sistemas de commodities
- Nova aba Cadeias importadas (Dados da empresa): importa os pacotes "kinseytec-esg-cadeia" (v1) exportados pelos sistemas de cadeias (aba ESG › Notas para M&A), com validação (CPF nunca entra), um pacote por cliente (o mais antigo não substitui o mais novo) e registro de quem, quando e qual arquivo.
- Ligação pelo CNPJ: o pacote do cliente que é a própria empresa vira a cadeia de valor dela (nota da cadeia quando não há fornecedores avaliados aqui, temas da cadeia como fonte da materialidade, red flags de EUDR, terra indígena, rastreio e fornecedores críticos, capítulo da cadeia no relatório com o índice GRI/ESRS da cadeia); fornecedores daqui com o mesmo CNPJ mostram a nota da cadeia de origem ao lado da local; a empresa como fornecedora em outra cadeia com nota abaixo de 50 vira red flag.
- Conforme a nova versão da skill ESG (references/base_esg_cadeias.md e pacote_cadeia.md); o esg.js da base das cadeias é idêntico ao usado aqui.

## v3.42 — 2026-11-29 · Lições da skill ESG (etapa 1) aplicadas
- Modo local com chave própria por produto (kinseytec-esg-v1 e kinseytec-esg-sust-v1): os dados de demonstração do ESG não se misturam com os sistemas de cadeias nem entre os dois ESG no mesmo navegador.
- Flags com rótulo curto no celular (E, S, G, Materialid., Relatórios, Dados), trocado por matchMedia.
- A etapa 1 da nova versão da skill (identidade, abas, perfil da empresa, requisitos do catálogo, exemplos) já estava coberta pelas versões 3.38 a 3.41; o catálogo de normas da skill não mudou.

## v3.41 — 2026-11-29 · Flags E, S, G, Materialidade e Relatórios; estudos de viabilidade econômica; norma do relatório
- Tela ESG organizada em flags: Painel · **E · Ambiental** (visão ambiental, Clima e GEE) · **S · Social** (visão social) · **G · Governança** (visão de governança, Governança e B3, Financeiro e valuation, Viabilidade econômica) · **Materialidade** · **Relatórios** (relatório e índices) · Dados da empresa (Empresa, Documentos, Coleta, Links e respostas).
- Visão de cada pilar: notas da empresa e da cadeia, red flags e plano de ação, temas do pilar na materialidade, perguntas do diagnóstico (respondidas ali), indicadores, requisitos das normas com situação, documentos, fornecedores com pior nota no pilar e normas vigentes; relatório do pilar em PDF. A flag G mostra também conselho, valuation e viabilidade.
- Estudos de viabilidade econômica de projetos ESG: VPL, TIR real, payback simples e descontado, índice de lucratividade, sensibilidade (fluxos ±20%, taxa ±2 p.p.), custo marginal de abatimento (R$/tCO2e) e curva MACC; taxa de desconto = WACC do valuation ou taxa informada com fonte; preço de carbono opcional, com fonte. Entra no relatório de sustentabilidade.
- Relatórios: escolha da norma (automático pelo modo, CBPS 01/02 com regime CVM, Normas GRI 2021 "de acordo com" ou "com referência", VSME, Relato Integrado pela Resolução CVM 14/2020), com quadro da situação vigente de cada norma; capa e declaração conforme a norma escolhida.
- Núcleo: configuração esg_viab por cliente.

## v3.40 — 2026-11-29 · Novo sistema KinseyTec – ESG e Sustentabilidade, valuation, documentos, link de resposta e relatório de referência
- Novo sistema somente ESG: segmento `produtos/esg/segmentos/sustentabilidade` (projeto Firebase `kinseytec-esg-sustentabilidade`), herdando o ESG corporativo. O construtor passa a aceitar segmento-base ("base" no seg.json).
- Globo natureza: continentes verdes; cada empresa vira floresta (nota 75+), cerrado dourado (50 a 74) ou brejo apagado (abaixo de 50), com bandeira vermelha e árvores cortadas nas red flags; legenda. Tocar na empresa avaliada ou num fornecedor abre o painel ESG com problemas e riscos, pontos bons e exemplares e recomendações, em ambiental, social e governança. Paleta do branding KinseyTec com amarelo ouro e verdes; sem as abas de auditoria e Jurídico.
- Documentos: lista do que a empresa envia (39 itens por área e por modo, com obrigatórios), situação, upload ou link, PDF para enviar à empresa; documentos financeiros vão direto para a leitura automática.
- Links e respostas: link automático (`responder.html`, sem login, só para link ativo; regras esg_links e esg_respostas), questionário em arquivo (.html → respostas .json) e caixa de respostas com aplicação automática na coleta, no diagnóstico, na materialidade (por grupo de partes interessadas) e nos documentos.
- Financeiro e valuation (núcleos do M&A: KT_FIN, KT_VALN, KT_SPED, KT_BEV): importação de balancetes, planilhas completas, ECD e ECF; conferências; versões da mesma data-base sem sobreposição; números obrigatórios, GRI 201-1, intensidades; WACC/CAPM com parâmetros sempre com fonte e data, FCD 5 anos + perpetuidade com faixa, comparáveis, ponte EV → equity; efeito financeiro estimado do preço de carbono e de cada risco climático; gastos não usuais com tema ESG sugerido.
- Relatório no padrão dos melhores do mercado (Gerdau, Itaú, Natura, Ambev): nova capa, destaques do ano, compromissos e metas, desempenho econômico e base financeira, efeito financeiro de riscos climáticos, valor da empresa (opcional), casos e boas práticas, capitais do Relato Integrado (opcional). Padrão, documentos e perguntas em produtos/esg/MODELO_RELATORIO.md.
- Núcleo: configurações esg_fin e esg_docs por cliente; páginas públicas do segmento (fb/publico) publicadas no Hosting; o teste automático do GitHub constrói os dois sistemas ESG.

## v3.39 — 2026-11-29 · KinseyTec – ESG completo: dois modos, normas CVM/B3/IFRS, dupla materialidade, GEE e relatório
- Dois modos com sugestão automática: **Pequenas e médias** (VSME da EFRAG, módulos B1–B11 e C1–C9, adaptado ao Brasil) e **Grandes e listadas na B3** (CBPS 01 e 02 = IFRS S1 e S2, regime CVM, Formulário de Referência item 1.9, Anexo ASG e ISE B3, GRI, ESRS e SASB). Sugestão: listada, receita acima de R$ 300 mi ou 250+ empregados → Grandes.
- Situação regulatória registrada: Resolução CVM 244/2026 tornou o relatório de sustentabilidade voluntário (quem opta segue o CBPS 01 e 02 por inteiro, com asseguração de auditor registrado na CVM e compromisso de 3 exercícios); item 1.9 do FR e Anexo ASG continuam "pratique ou explique". Base e fontes em produtos/esg/NORMAS.md.
- Catálogo normativo único (esgc_catalogo.js): requisitos por norma e porte, obrigações brasileiras (Lei 14.611/2023, NR-1, LGPD, Lei Anticorrupção, licenciamento, SBCE), 18 temas com ESRS, GRI, SASB e ODS, setores SICS, partes interessadas, escopos e categorias de GEE, ISE B3 e fontes oficiais para conferir.
- Tela ESG em abas: Painel, Empresa, Materialidade, Coleta, Clima e GEE, Governança e B3 (só grandes), Índices e Relatório.
- Dupla materialidade com todas as bases: impacto (GRI 3 e ESRS 1: escala, alcance, irremediabilidade e probabilidade), financeira (IFRS S1 por horizonte), partes interessadas, sugestão a partir da cadeia, do SASB do setor, das lacunas de prática e da IFRS S2; limiar configurável, clima sempre avaliado, validação com ata e comparação com o período anterior; matriz numerada.
- Coleta de requisitos com situação, resposta, evidência, responsável, prazo e histórico; preenchimento com os dados do sistema (materialidade, GEE, riscos, cadeia, indicadores); planilha de coleta (.csv). Gestão de cada tema material (GRI 3-3) entra sozinha.
- Clima e GEE: tabela de fatores com fonte, ano e versão (nenhum fator no código; linhas-modelo sem valores), escopos 1, 2 (localização e escolha de compra) e 3 (15 categorias), intensidade, alerta do mercado regulado de carbono, riscos e oportunidades climáticos, 7 métricas transversais da IFRS S2 e metas; inventário (.csv).
- Governança e B3: pratique ou explique do FR 1.9 e do Anexo ASG, composição do conselho e da diretoria com consentimento (LGPD), autoavaliação ISE B3.
- Índices de conteúdo: CBPS 01/02 ou VSME, GRI, ESRS, SASB, ODS e FR/B3, com glossário e exportação.
- Relatório por modo (VSME enxuto ou CBPS 01/02 + GRI com declaração de conformidade, regime CVM, governança, estratégia, riscos, métricas, temas materiais, índices e metodologia), prontidão, versão congelada com SHA-256 e pacote do auditor (.json com a trilha de cada requisito e os fatores).
- Núcleo: configurações esg_mat, esg_coleta e esg_ghg por cliente; backup do cliente passa a ler todas as configurações (antes, só as 10 primeiras).

## v3.38 — 2026-11-29 · Novo produto: KinseyTec – ESG (empresa e cadeia de suprimentos)
- Novo sistema `produtos/esg/` (segmento `corporativo`, projeto Firebase `kinseytec-esg`), montado sobre o núcleo das cadeias: a empresa avaliada no centro (N0), fornecedores diretos (N1), subfornecedores e terceirizados (N2) e origens das matérias-primas (N3), para qualquer setor. Conteúdo multissetor: investigação com CEIS/CNEP, licença ambiental e área contaminada; questionários, documentos, inspeções, cláusulas, minuta de NDA/LGPD e testes de asseguração ligados a IFRS S1 e S2 (CVM 193/2023), mercado regulado de carbono (Lei 15.042/2024), EUDR e CSDDD; exemplos de demonstração.
- Aba ESG (logo depois da Órbita): nota consolidada = 60% práticas da empresa + 40% cadeia (máximo 59 com red flag alta), notas E, S e G da empresa e da cadeia; questionário de 19 práticas da empresa e setor; red flags da empresa e da cadeia com a ação recomendada; matriz de dupla materialidade da empresa (cadeia + lacunas de prática + risco do setor); indicadores (emissões escopos 1, 2 e 3, energia, água, resíduos, pessoas e segurança); aderência às normas; fornecedores com menor nota.
- Relatório de sustentabilidade em PDF (capa, sumário, materialidade, red flags e plano de ação, indicadores, cadeia, práticas e normas) e resumo ESG da empresa no relatório de pontos.
- Exportar para M&A: gera o pacote "kinseytec-esg-cadeia" (versão 1) que a aba ESG do M&A já importa, ligado ao target pelo CNPJ da empresa.
- Núcleo: configuração esg_empresa por cliente no Firebase; o construtor inclui o módulo esg_corp.js quando o segmento o tiver (demais sistemas sem mudança de tela). O teste automático do GitHub passa a construir também o ESG.
- Metodologia em produtos/esg/segmentos/corporativo/fb/ESG_METODOLOGIA.md e visão do produto em produtos/esg/LEIA-ME.md.

## v3.37 — 2026-11-29 · Análise de risco da materialidade e relatório ESG em Relatórios
- Análise de risco da materialidade automática: índice de risco de 0 a 100 por tema (60% impacto + 40% relevância financeira; alto a partir de 60, médio a partir de 35), com os motivos (endereço e setor, red flags das cadeias, lacunas do questionário de práticas e evidências do dossiê), a ação de gestão e a recomendação para o contrato. Risco ESG do target = o maior índice.
- Aba ESG: matriz de materialidade consolidada da carteira (desenhada), temas que mais pesam e mapa de calor targets × temas, com o botão do relatório da carteira. Dossiê do target (aba Risco): análise dos temas de risco médio e alto.
- Relatórios: novo grupo "ESG e materialidade" com o Relatório ESG e materialidade do target (com a matriz desenhada e a análise de risco) e o Relatório ESG da carteira (matriz consolidada, mapa de risco e materialidade de cada target com risco médio ou alto). O relatório de Due Diligence recebe a mesma análise na seção ESG.

## v3.36 — 2026-11-29 · Menu: aba "ESG"
- A aba do menu passa a se chamar só "ESG" (a dica ao passar o mouse continua "ESG e sustentabilidade"). Conteúdo da aba sem mudança.

## v3.35 — 2026-11-29 · ESG e sustentabilidade: práticas, endereço, materialidade, investidores e relatórios
- Aba "ESG e sustentabilidade" (antes de Relatórios): todos os targets com local, nota de sustentabilidade, nota de práticas, temas materiais e investidores ESG aderentes; lista dos investidores que exigem ESG (tese ESG cadastrada ou estrangeiros, pelo padrão internacional: SFDR e Taxonomia da UE, Padrões de Desempenho do IFC) com quantos targets são aderentes.
- Risco ESG pelo endereço e pelo setor: Amazônia Legal, Matopiba e Cerrado, semiárido (risco hídrico) e polos industriais, combinados com a atividade (CNAE): agro, extrativa, alimentos, química e metalurgia, energia e saneamento, construção, logística e saúde.
- Questionário de práticas ESG no dossiê do target (aba Risco): 19 perguntas ligadas aos 6 temas (licença ambiental, emissões, metas, resíduos, água, origem livre de desmatamento, passivo ambiental, saúde e segurança, processos trabalhistas, diversidade, fornecedores, comunidades, LGPD, conselho, canal de denúncias, integridade, auditoria, relatório de sustentabilidade, partes relacionadas). Nota de práticas por pilar; nota de sustentabilidade = média da nota ESG consolidada e da nota de práticas (limitada a 59 com red flag alta).
- Matriz de materialidade do target: impacto (riscos do dossiê, endereço, setor, lacunas de prática e red flags) × relevância financeira (exigência dos investidores que pedem ESG e exposição do setor), com os quadrantes.
- Relatório de sustentabilidade (PDF) do target (sumário, pilares, cadeia monitorada, risco pelo endereço, materialidade, red flags e recomendações para o contrato, questionário e investidores) e do investidor (targets pela aderência ESG e resumo dos aderentes, pelo nome-código).
- Relatório de Due Diligence: nova seção "ESG e sustentabilidade" no completo e resumo ESG no resumo. Investidor que exige ESG ganha o cartão de aderência na aba M&A do dossiê.

## v3.34 — 2026-11-29 · ESG dos targets (método das cadeias)
- Nova aba ESG no menu (depois do Impairment): carteira de targets com nota consolidada, própria e da cadeia, cobertura e principal red flag; importação dos pacotes "kinseytec-esg-cadeia" exportados pelos sistemas de cadeias (ESG › Notas para M&A), ligados ao target pelo CNPJ do cliente.
- Mesmo método ESG das cadeias (esg.js, cópia fiel): 6 temas (clima e biodiversidade, poluição, trabalho, comunidades, conduta, rastreabilidade), nota por pilar e nota = 35% E + 35% S + 30% G. Nota consolidada = 60% própria + 40% cadeia; com red flag alta, no máximo 59.
- Dossiê do target (aba Risco): cartão "ESG do target" com a cadeia monitorada, as red flags ESG e as recomendações para o contrato (condição precedente, declaração e garantia, escrow, ajuste de preço).
- Red flags ESG entram no painel do mandato e no PDF de red flags; linha ESG anônima no teaser (sem nomes de clientes ou fornecedores); tese ESG do investidor no cadastro (nota mínima, exclusões e cadeia monitorada), aplicada no matching e no ranking de investidores (fora da tese elimina; dentro soma até 10 pontos).
- Textos do ESG mantêm "cadeia" e "fornecedores" (são da cadeia do cliente) e não passam pela troca de termos do M&A. Configurações esg_cadeias e esg_validacao por cliente no Firebase. Metodologia em produtos/ma/segmentos/capital/fb/ESG_METODOLOGIA.md.

## v3.33 — 2026-11-28 · Publicação por aprovação, volta de versão e manual de publicação
- Cada versão enviada ao repositório é montada e testada no GitHub, mas só vai ao ar quando aprovada na conversa de desenvolvimento (a aprovação dispara a publicação), quando entra na branch main ou quando a mensagem da versão contém [publicar].
- Volta de versão: a publicação aceita o número da versão (ex.: v3.31) e publica de novo exatamente aquela versão. O site também pode voltar em 1 minuto pelo histórico do Firebase Hosting. O banco e os arquivos não mudam.
- Manual de publicação automática (página com link e PDF): configuração única com um bloco só para copiar e colar no terminal do Google Cloud e duas variáveis no GitHub, links úteis, backups, recuperação de dados e plano B (publicação à mão).

## v3.32 — 2026-11-28 · Leitura correta das planilhas de balanço e DRE (datas-base e valores)
- Correção: valores da planilha eram confundidos com datas-base (ex.: 2.031 virava "2031" e 45.000 em R$ mil virava uma data do Excel), o que gerava dezenas de "exercícios", data-base futura e receita errada. Agora o período só é lido da linha de títulos (rótulo vazio ou "Descrição", "Conta", "Ativo", "R$ mil"…), como ano plausível ou data de fim de mês; projeções (2026E, orçamento), análise vertical e horizontal (AV%, AH%) e LTM ficam de fora; no máximo os 16 períodos mais recentes.
- Correção: "IR/CS", "IR e CS", "Provisão para IR" e "Impostos sobre o lucro" passam a ser imposto sobre o lucro (antes podiam entrar no EBITDA).
- Conferência automática: para cada período, receita líquida, EBITDA, lucro líquido e ativo total calculados pelo sistema são comparados com os totais escritos na própria planilha; o resultado aparece na importação ("Conferido com os totais da planilha" ou "Atenção" com a diferença).
- Limpeza uma vez só: ao tocar em "Analisar documentos", os períodos gravados pela leitura anterior das planilhas (datas tiradas de valores, data-base futura) são retirados e a planilha é relida inteira com o leitor corrigido. Balancetes importados de outras fontes não são mexidos.

## v3.31 — 2026-11-28 · Ranking de investidores e gatilhos de venda
- Ranking automático de investidores no dossiê de cada target (aba M&A): os investidores da base pontuados pela tese (matching) e pela atividade recente (interações nos últimos 90 dias, outros targets do mesmo setor, propostas já feitas), junto com os consolidadores listados do setor e as gestoras de private equity que ainda não estão na base. Cada nome vem com o porquê; um toque indica o investidor ou cadastra o candidato de mercado e já indica.
- Gatilhos de venda: temperatura de 0 a 100 (quente, morno, frio) com os sinais que costumam anteceder uma venda: idade da empresa (sucessão), sócio único ou empresa familiar, endividamento alto, queda de margem ou de receita, crescimento que consome caixa, tributos em atraso e parcelamentos, setor em consolidação, recuperação judicial, situação cadastral irregular, notícias sobre os sócios e contato parado. Os 10 mais quentes aparecem no topo da Prospecção; a temperatura aparece no cartão e no dossiê do target.

## v3.30 — 2026-11-28 · Painel do mandato, ponte de valor e red flags
- Painel do mandato no dossiê do target (aba M&A): nove etapas da prospecção ao fechamento (prospecção, NDA, mandato, documentos, Due Diligence, valuation, investidores, propostas, SPA), calculadas com o que já está no sistema, percentual concluído, próxima ação com o botão "Ir agora" e a lista do que mais falta. Nada a preencher.
- Ponte de valor: EBITDA reportado → ajustes com OK → EBITDA ajustado × múltiplo implícito → enterprise value (meio da faixa) → dívida líquida ajustada → equity value, com o efeito potencial dos ajustes ainda sem OK. No painel do mandato e na Síntese do valuation.
- Red flags: pontos da Due Diligence, contingências, versões divergentes e jurídico numa lista só, com gravidade e efeito no valor em R$ mi (ajuste de EBITDA × múltiplo implícito e ajuste de dívida; contingências pelo valor qualificado). Botão "PDF de uma página" com a ponte de valor e os pontos, para a negociação.

## v3.29 — 2026-11-28 · Planilhas completas (BEV), confronto entre fontes e gastos não usuais
- Planilha com várias abas (ex.: BEV): todas as abas são lidas. Balancetes (código, descrição, saldo) viram balancetes; balanço e DRE em colunas (um período por coluna: 31/12/2024, dez/24, 2024, 9M25, 1S25, 3T25) viram as demonstrações de cada período, sem os subtotais (pelo nome e porque somam um bloco inteiro de linhas); valores em R$ mil ou R$ milhões são convertidos pelo título; fluxo de caixa fica guardado como referência; abas de percentuais são ignoradas; aba de razão vai para a análise de gastos.
- Mesma data-base com números diferentes (balancete × BEV × ECF × ECD): o sistema não duplica nem substitui. Mantém a versão em uso, guarda a outra e pergunta qual usar no sininho dos documentos ("Escolher a base de análise", com ativo, PL, receita, EBITDA e lucro lado a lado). Balancete igual a um já importado não entra de novo.
- ECD: além dos balancetes mensais, os lançamentos das contas de resultado (I200/I250) vão para a análise de gastos.
- Gastos não usuais (razão ou ECD): multas e juros de mora, indenizações, acordos e processos, doações e brindes, sinistros e perdas, despesas de exercícios anteriores, indedutíveis, possíveis despesas pessoais dos sócios, custos da transação e reestruturação, e lançamentos muito acima do padrão da conta. Os não recorrentes revelados pelo histórico viram sugestão de ajuste de EBITDA na Due Diligence (OK do consultor); os demais ficam listados para investigar.
- Novos procedimentos da Due Diligence: "Confronto entre fontes" (balancete, ECD, ECF, planilhas e razão, com as divergências), "Gastos não usuais (razão e ECD)" e "Despesas de natureza não usual nas contas do balancete".
- Documentos já importados e lidos pelo leitor anterior são relidos uma vez com o leitor novo ao tocar em "Analisar documentos" (e sempre que a Due Diligence estiver sem balancetes).

## v3.28 — 2026-11-27 · Arquivos organizados por empresa e natureza; publicação automática avisa quando falta a configuração
- Documentos importados passam a ser guardados no Storage em evidences/<cliente>/<empresa>/<natureza>/<data>_<nome original>, com o nome original, a empresa e a natureza também nos metadados do arquivo. Naturezas: 01 Financeiro e contábil, 02 Fiscal e tributário, 03 Trabalhista e previdenciário, 04 Societário, 05 Jurídico e contratos, 06 Valuation e laudos, 07 Comercial e apresentações, 08 Ativos e imóveis, 99 Outros.
- O registro de cada documento grava a natureza. Nova tela "Arquivo do dossiê" (junto do sininho dos documentos) com os documentos de cada empresa agrupados por natureza e o botão "Baixar o dossiê organizado (.zip)", já nas pastas. Arquivos enviados antes continuam onde estão (nada é movido nem apagado) e aparecem organizados do mesmo jeito.
- Regras do Storage aceitam as subpastas por empresa e natureza, com o mesmo controle de acesso por cliente.
- Publicação automática: enquanto as variáveis GCP_WIF_PROVIDER e GCP_SERVICE_ACCOUNT não existem, o GitHub monta e testa o sistema e mostra "aguardando a configuração única", em vez de falhar.
- Guia de atualização e arquivos também publicado como página (link).

## v3.27 — 2026-11-27 · Padrão em R$ milhões e modelagem de valuation em Excel
- **Padrão do sistema: R$ milhões (R$ mi).** Balancetes (saldo das contas em R$ mi, 3 casas), efeitos dos ajustes de Due Diligence (digitados e mostrados em R$ mi), dívida analítica e complementos do valuation, revisão analítica e relatórios em PDF (demonstrações da DD e do valuation, contingências) passam para R$ mi.
- **Onde o padrão não se aplica (indicado na tela):** workbook da Due Diligence em R$ mil; abas Balancete AAAA-MM do workbook em R$ (saldo contábil exato); valores de contratos e processos do Jurídico, honorários e success fee em R$ mil; inventário de ativos e imóveis em R$ (valor por item); planilha do PPA em R$; percentuais, múltiplos (x), dias e preço por ação nas suas unidades.
- **Workbook da Due Diligence em R$ mil (milhares de reais):** Sumário, Posição patrimonial, DRE comparativa, Análise do EBITDA, Capital de giro (inclusive a NCG mês a mês), Endividamento, Resumo financeiro e Ajustes. A importação reconhece a unidade pelo cabeçalho (workbooks antigos, em R$, continuam aceitos).
- **Modelagem do valuation em Excel, com fórmulas, em R$ mi:** botão "Exportar modelagem em Excel (com fórmulas)" na Síntese, no FCD e no Relatório do valuation. Abas Resumo, Premissas, WACC (CAPM), Histórico, DRE projetada, Capital de giro em dias, FCD (meio do período, Gordon, sensibilidade WACC × g), Múltiplos, Conferências e Plano de contas; células em azul são entradas e as demais são fórmulas vivas. A planilha revisada pelos especialistas de Finanças volta pelo botão "Importar planilha do consultor", com a conferência sistema × planilha.

## v3.26 — 2026-11-27 · Convite enviado pelo próprio sistema
- O convite de novos usuários sai pelo KinseyTec – M&A, e não mais pelo e-mail automático do Firebase: o servidor cria o acesso e gera o link de senha, e o administrador envia a mensagem do sistema pelo **próprio e-mail** (botão "Enviar por e-mail", que abre o aplicativo de e-mail, ou "Abrir no Gmail") ou pelo **WhatsApp**.
- A mensagem chega com o remetente da Kinsey (não cai como "noreply do Firebase" no spam) e traz o assunto "Convite: acesso ao KinseyTec – M&A", o link para criar a senha e o passo a passo.
- O e-mail automático do Firebase ficou como alternativa, num botão. O convite registra data, quem enviou e o canal.

## v3.25 — 2026-11-27 · Novo branding KinseyTec
- Logo do sistema trocado pelo símbolo oficial do branding book KinseyTec (globo com as Américas, anel navy e quatro órbitas com pontos de conexão), na versão negativa sobre o navy: barra superior, tela de login, ícone do app no iPhone e favicon.
- Cores predominantes mantidas (Navy Kinsey #011F4B, Azul Kinsey #0473C3, Fog #E6E8EC). O azul claro de destaque passa a ser o Ciano Tec #38B6FF (o "Tec" do nome, links, gráficos e abas); entram os tons Azul Oceano #0A5CA8 e Azul Américas #7CCBFF.
- Símbolo na barra com 40 px (mínimo do branding book para telas). Fonte Montserrat mantida.
- Os relatórios em PDF continuam com o logo da Kinsey BR (marca da assessoria), como antes.

## v3.24 — 2026-11-27 · Publicação automática simplificada e backups enxutos
- Cada versão enviada daqui (branch de trabalho) é publicada sozinha, sem pull request, sem aprovação no GitHub e sem mexer na main. A main continua publicando também.
- Não precisa mais criar o ambiente "producao" no GitHub: a configuração única tem só dois passos (Cloud Shell e duas variáveis no GitHub).
- Backup antes de cada publicação guarda só o último e o penúltimo; os mais antigos são removidos. O backup diário do banco passa a ser guardado por 7 dias, junto com a recuperação a um ponto no tempo (7 dias) e a lixeira do Storage (30 dias).
- O configurador atualiza a regra de entrada do GitHub no Google Cloud se ela já existir (pode rodar de novo sem erro).

## v3.23 — 2026-11-27 · Publicação automática com as correções do Firebase
- Um único fluxo de publicação no GitHub Actions (publicar.yml), sem chave guardada: o GitHub entra no Google Cloud pela federação de identidade, só a partir da branch main. O fluxo antigo deploy-firebase.yml (publicava sem montar o sistema e dependia de chave) foi retirado.
- A cada publicação: monta e testa o sistema, faz o backup do banco (e liga PITR, backup diário e lixeira do Storage), publica site, regras e funções, libera o Storage para os endereços reais do site (inclusive kinseytec-ma.web.app), libera o acesso das funções chamadas pelo sistema (lerArquivo, convidar, consultas) e confere site, banco e função de leitura, com o resumo na aba Actions.
- Configuração única (configurar_publicacao_automatica.sh): agora também ativa as APIs que as funções exigem (Cloud Functions, Cloud Build, Artifact Registry, Cloud Run, Eventarc, Pub/Sub, Scheduler, Secret Manager, Firestore, Storage), cria os segredos das bases contratadas com "nao configurado" (sem eles o deploy das funções parava) e dá ao publicador os papéis de backup do banco.

## v3.22 — 2026-11-27 · Gravação dos balancetes no Firebase corrigida e documentos sem repetição
- Causa encontrada pelo sininho na versão publicada: "Nested arrays are not supported". O Firestore não aceita lista dentro de lista, e as contas dos balancetes são listas de listas (código, descrição, valor, grupo). Toda gravação de balancete, demonstração e workbook era recusada no Firebase, embora funcionasse no teste local. Agora cada lista interna é gravada como {__a:[…]} e volta como lista na leitura, em todas as coleções, sem mudar o resto do sistema.
- Documentos repetidos: a importação compara a impressão digital do arquivo (ou o nome e o tamanho) e não guarda de novo o que já está no dossiê da empresa ("documento já estava no dossiê"). O sininho conta os repetidos já guardados e oferece "Remover repetidos" (fica a primeira cópia de cada um).
- Nomes de arquivo com acento quebrado (inclusive quebrados duas vezes) aparecem corrigidos.

## v3.21 — 2026-11-25 · Segurança dos dados nas publicações
- Pacote de publicação traz o script backup_antes_de_publicar.sh: liga, uma vez, a recuperação a um ponto no tempo do banco (7 dias), o backup automático diário (14 semanas) e a lixeira do Storage (30 dias), e faz uma exportação completa e datada do banco antes de cada publicação.
- Usuários e convites › "Backup e segurança dos dados": o administrador baixa o backup do cliente atual em JSON (cadastros, prospecção, balancetes, contratos, pareceres, operações, ativos, documentos com os links dos arquivos, configurações e convites).
- Revisão do código: nenhuma rotina automática apaga dados. As exclusões só acontecem por ação do usuário com confirmação (a importação que exclui ausentes exige digitar EXCLUIR), e a migração dos balancetes copia antes de remover a cópia antiga.
- Tutorial de publicação com a seção "Seus dados ficam guardados" e o passo de backup antes do deploy.

## v3.20 — 2026-11-20 · Diagnóstico do Firebase e função de leitura mais robusta
- Na versão publicada, os documentos guardados não abriam com "servidor indisponível": a função lerArquivo não respondia (não publicada, bloqueada pela política da organização no Google Cloud ou limitada a 1 instância).
- Função lerArquivo: até 10 instâncias e 20 chamadas simultâneas, acesso público ao endpoint declarado (a função continua conferindo login, perfil e cliente), bucket explícito e mensagem de erro real do Storage. O sistema tenta de novo uma vez antes de desistir e guarda o código e a mensagem do último erro.
- Novo "Diagnóstico do Firebase" (no sininho vermelho da Importação de documentos e no card do Valuation): testa o banco, a função lerArquivo, o download direto do Storage (CORS), a leitura de um documento pelo servidor e a função de convites, e permite copiar o resultado.
- Novo tutorial "Resolver a leitura automática dos documentos": plano Blaze e faturamento, deploy, funções, acesso público às funções (política da organização) e liberação do Storage para o endereço do sistema (solução definitiva).

## v3.19 — 2026-11-19 · Setor com 5 a 10 empresas abertas e possíveis investidores
- "Empresas de capital aberto do setor": de 5 a 10 empresas listadas do setor da empresa consultada (o subsetor, como terceirização ou frigoríficos, é completado com o setor principal), com preço, variação do dia e valor de mercado na versão publicada.
- Novo quadro "Possíveis investidores" (5): investidores da Órbita já indicados ou com tese aderente, consolidadores listados do setor e gestoras de private equity, com o perfil e o porquê. Aparece nas Análises financeiras, em Relatórios (Apresentação) e no PDF.
- Títulos dos quadros e cabeçalhos das tabelas em negrito.

## v3.18 — 2026-11-19 · Nova ordem do menu
- Menu na ordem do trabalho: Prospecção, Base inicial, Órbita, Análises financeiras, Valuation, Due Diligence, Jurídico, PPA, Avaliação de ativos, Impairment e Relatórios.
- "Pós-aquisição" aparece como "PPA" e "Apresentação" como "Relatórios" (a tela que consolida todos os relatórios, teaser e apresentação).

## v3.17 — 2026-11-19 · Prospecção com filtros recolhidos
- A busca por nome ou CNPJ fica à vista; segmento, região, estado, tipo, origem, investidor, responsável e "Sou" ficam dentro do botão "Filtros", que abre e fecha e mostra quantos filtros estão em uso.
- No celular, as abas de situação (Ativos, Livres, Novos…) e de modo (Lista, Consulta geral, Consulta rápida) ficam numa linha só, que rola para o lado.

## v3.16 — 2026-11-19 · Prospecção em abas e política de faturamento mínimo
- Prospecção com abas: Prospecção (lista e controle), Cadastros gerais de times (sócios, time de M&A, novos negócios e SDR, com "Editar equipe" e "Regras de mérito"), Importações gerais (importar listas, prospectar para investidor, consulta rápida e o histórico das listas importadas) e Fora da política.
- Política Kinsey nas importações: empresa com faturamento abaixo de R$ 15 milhões não entra na prospecção; vai para "Fora da política" (standby), fora das listas e dos contadores do time. Sem faturamento informado, a empresa entra e o time confere.
- O standby só volta para a prospecção com a autorização de um sócio cadastrado na equipe (escolhido em "Sou"), com o motivo da exceção registrado. Também é possível excluir.
- Revisão da base: as empresas importadas antes da regra, abaixo de R$ 15 mi e ainda sem abordagem, podem ser movidas para o standby com um toque.

## v3.15 — 2026-11-19 · Convites enviados por e-mail e WhatsApp
- Antes o convite só era gravado: nenhum e-mail saía, e a pessoa dependia de receber o link à mão e criar a conta em "Primeiro acesso" (com mais um e-mail de confirmação).
- Agora "Salvar e enviar convite" cria o acesso no servidor (função convidar, só para administradores, com o e-mail já confirmado) e o Firebase envia o e-mail para a pessoa criar a senha. A tela mostra se o e-mail saiu e, se não saiu, o motivo.
- Envio por WhatsApp: campo com DDD e botão "Enviar por WhatsApp", com a mensagem pronta e o link para criar a senha (válido por 1 hora; depois, "Esqueci a senha"). Também "Copiar mensagem".
- Lista de usuários: "Reenviar" para convites ainda não aceitos, com a data do último envio.

## v3.14 — 2026-11-19 · Menu lateral com barra de rolagem no computador
- No computador, o menu do lado esquerdo rola quando os itens não cabem na altura da janela, com barra de rolagem amarela visível: dá para chegar até Apresentação, o último item. Em telas mais baixas, os itens ficam um pouco mais compactos. No celular, o menu de baixo continua igual.

## v3.13 — 2026-11-19 · Faixa do mercado com PIB, Ibovespa, Bitcoin e ações do setor
- Faixa do topo: PIB realizado (variação real do último ano, IBGE via Banco Central) e PIB projetado do ano (Focus), além de Ibovespa, dólar, Selic, CDI, IPCA e Bitcoin (com fonte reserva quando a principal falhar).
- Com uma empresa em consulta, a faixa mostra as 5 principais ações do setor dela, com preço e variação do dia. O setor é identificado pela atividade: frigoríficos (JBS, MBRF, Minerva), laticínios e bebidas, hospitais e planos (Hapvida, Rede D'Or, Odontoprev…), farmácias e medicamentos, diagnósticos, terceirização e facilities, além dos setores gerais (alimentos, saúde, agro, indústria, tecnologia, serviços, logística, educação, construção, varejo, energia, financeiro, óleo e gás, mineração).
- As mesmas informações vão para o quadro de mercado das Análises financeiras, para a Apresentação (quadro "Mercado e setor") e para os relatórios em PDF (análises financeiras e apresentação pós-NDA).

## v3.12 — 2026-11-19 · Abas com cores diferentes
- Abas de cada área mantêm o contorno amarelo, mas cada uma tem a sua cor (ex.: PPA azul, Base de modelos verde; no Valuation, Síntese, Base, FCD, Múltiplos e Dívida líquida em cores distintas). A aba escolhida fica preenchida com a sua cor e contorno amarelo.
- No menu, Pós-aquisição (PPA) com ícone azul e Impairment com ícone coral.

## v3.11 — 2026-11-19 · Jurídico mais prático e celular sem tela "congelada"
- Parecer por documento (e validações de NDA e contratos): só Aprovar, Aprovar com ressalvas ou Reprovar, com a explicação; sem nome e OAB do advogado. Nome e OAB ficam só no Parecer do advogado final, que consolida todos os pontos.
- Celular: as faixas presas no topo deixam de ficar fixas; o cabeçalho (marca, cliente e faixa do mercado) some ao rolar para baixo e volta ao rolar para cima, liberando a tela.
- Abas do Jurídico seguem o padrão amarelo (v3.10). Texto do card do workbook atualizado.

## v3.10 — 2026-11-19 · Abas e flags em amarelo
- Abas e flags de todas as áreas (Síntese, Base, FCD, Múltiplos, Dívida líquida, Relatório; filtros e abas da Prospecção, da Due Diligence, do dossiê etc.) passam a usar o amarelo da marca: letra e contorno amarelos; a aba escolhida fica preenchida em amarelo com letra escura.

## v3.09 — 2026-11-19 · Valuation usa os balanços que já estão no dossiê
- O card "Relatório de valuation" não pede mais para importar de novo: mostra quantos documentos financeiros já estão no dossiê, analisa sozinho ao abrir e tem o botão "Analisar documentos do dossiê". "Importar outro balanço" fica como alternativa; em trabalho novo (fora da Órbita), continua "Importar balanços".
- Análises financeiras e Due Diligence sem balancete mostram o mesmo aviso, com o botão de análise.
- Quando algum documento não abre, o card diz o motivo; se a causa for a função do servidor não publicada, avisa para republicar com as funções.

## v3.08 — 2026-11-19 · Fechar a tela em todo lugar
- Todas as áreas (Base inicial, Prospecção, Due Diligence, Análises financeiras, Valuation, Avaliação de ativos, Jurídico, Pós-aquisição, Impairment, Apresentação) têm um × no topo à direita, que fica visível ao rolar (na faixa "Em consulta" quando há empresa escolhida), e o botão "Fechar esta tela" no fim. Fechar volta para a tela de onde veio; sem histórico, volta para a Órbita.
- Todas as janelas têm o × no topo e, quando não tinham botão de fechar embaixo, ganham "Fechar" no fim.

## v3.07 — 2026-11-19 · Workbook de Due Diligence já montado com as informações do sistema
- O workbook exportado segue a estrutura dos relatórios de diligência Kinsey e já vem preenchido desde o cadastro: Sumário (reportado × ajustado de receita, EBITDA, dívida líquida, capital de giro, PL e lucro), Posição patrimonial comparativa, DRE comparativa, Análise do EBITDA (do reportado ao ajustado, ajuste por ajuste), Capital de giro (NCG, prazos, ciclo e média mensal para o peg), Endividamento (dívida bancária, itens equivalentes a dívida, DL/EBITDA e cobertura de juros), Revisão analítica, balancetes, Ajustes, Contingências, Conferências e Pontos.
- Ajustes, contingências e pontos do sistema já vêm nas abas de trabalho, com as colunas Situação e Ref. sistema: o consultor mantém, altera o valor ou escreve "Excluir"; linhas novas entram como ajustes do workbook. Na importação, cada linha atualiza o registro de origem, sem duplicar.
- Períodos só com balanço (sem DRE) ficam em branco nas linhas de resultado. Contingências ficam à parte do EBITDA e da dívida.

## v3.06 — 2026-11-19 · Due Diligence puxa e analisa os documentos do início
- Ao abrir Due Diligence, Análises financeiras, Valuation, Jurídico, Pós-aquisição ou Impairment, tudo o que foi importado no início e ainda não foi analisado passa sozinho pela análise automática completa: balanços, DRE, balancetes e ECD/ECF viram períodos da Due Diligence (e seguem para valuation e análises); contrato social, cartão CNPJ e certidões vão para o jurídico, o cadastro e o checklist.
- Documentos enviados por qualquer caminho (Importação de documentos, Evidências, dossiê) entram nessa leitura. Trabalho novo (fora da Órbita) é outro cadastro e usa só os próprios documentos.
- Quadro "Balanços, balancetes e relatórios" da Due Diligence: mostra quantos documentos financeiros do início ainda não viraram balancete e o motivo quando algum não abriu; botão "Analisar documentos do início".

## v3.05 — 2026-11-19 · Órbita: linha pontilhada entre target e investidor
- No mapa da Órbita, cada target fica ligado por linha pontilhada animada a cada investidor indicado (2 ou 3 investidores = 2 ou 3 linhas), direto, sem passar pelo intermediador (em geral a própria Kinsey). A linha aparece sempre, sem precisar ligar as rotas.
- Ao escolher um target ou um investidor, as linhas dele ficam em destaque e as demais esmaecem.
- Tocar na linha abre o par "Target ↔ investidor" com os botões "Dossiê do target" e "Dossiê do investidor".

## v3.04 — 2026-11-19 · Prospecção: segmento empresarial, região e estado
- Cada empresa da prospecção tem "Segmento empresarial" (Agro, Alimentos, Construção, Educação, Industrial, Logística, Saúde, Serviços, Tecnologia, Varejo, Outros). Em branco, o sistema sugere pela atividade, CNAE ou tese; a equipe confirma ou troca na ficha da empresa e no cadastro de prospecção.
- Filtros no topo da lista: segmento empresarial, região do Brasil e estado (com a quantidade de empresas em cada um), além da busca por nome ou CNPJ. "Limpar filtros" volta para a lista completa.
- O segmento aparece em destaque em cada linha da lista, para a conversa no celular ("qual é o seu segmento?").

## v3.03 — 2026-11-19 · Documentos reconhecidos e analisados também na versão publicada
- Causa 1 (Firebase Storage): no sistema publicado os arquivos ficam no Storage, que não libera o download direto para o navegador (CORS). Toda releitura (análise automática, reprocessar, analisar individual, jurídico) falhava em silêncio. Agora a leitura segue: arquivo ainda na memória (acabou de ser importado) → download direto → nova função lerArquivo no servidor, com as mesmas regras de acesso do Storage.
- Causa 2 (limite de 1 MB do Firestore): os balancetes ficavam dentro do registro da empresa; um ECD mês a mês estoura o limite de 1 MB e, a partir daí, nenhuma gravação da empresa passava. Cada período passa a ter registro próprio (ddbal); os períodos antigos são migrados sozinhos na primeira abertura, sem perda.
- Documentos que não abriram deixam de ser marcados como lidos: voltam para a análise automática na próxima abertura (os já importados na versão publicada são relidos uma vez).
- Sininho na Importação de documentos, ao escolher a empresa: amarelo (nenhum documento), vermelho (documento que não abriu, sem tipo, DRE, balanço/balancete ou contrato social faltando, análise não rodada, gravação recusada pelo Firebase) e verde (tudo certo). Toque para ver os pontos; botão "Analisar documentos" sempre disponível.
- Mensagem de erro ao gravar diz o motivo real (limite de 1 MB, permissão, cota do plano, sem conexão).

## v3.02 — 2026-11-18 · Impairment em pasta própria
- O Impairment sai do Pós-aquisição e ganha item próprio no menu, logo depois do Pós-aquisição; o Pós-aquisição fica com o PPA e a base de modelos.
- "Cliente da Órbita?": Sim usa os números e documentos das análises automáticas; "Não, trabalho novo" cria uma base nova, sem as informações automáticas, com o cadastro básico do projeto (CNPJ ou cartão CNPJ, razão social, data-base, finalidade, local, contratante e balanços ou balancetes).
- Laudo em PDF e PowerPoint, planilha modelo (exportar e importar) e os atalhos da análise automática e dos Relatórios passam a abrir a nova pasta.

## v3.01 — 2026-11-18 · Importação: documentos "A confirmar" com Ver, Aprovar e Excluir
- Quando o sistema não identifica o documento (sem tipo, erro de leitura, tipo genérico, demonstração sem contas ou planilha que não parece balancete, como uma lista de leads), a linha fica destacada "A confirmar" com Ver, Aprovar e Excluir.
- Aprovar pede o tipo do documento; só entram na importação os documentos reconhecidos ou aprovados (o botão mostra quantos vão).
- Os nomes dos arquivos aparecem com acentos corretos na importação.

## v3.00 — 2026-11-18 · Resumo do investidor com os números dos documentos já importados
- Ao abrir o dossiê, o sistema lê sozinho os documentos que ainda não viraram números (balanços, DRE e balancetes guardados como "A classificar" ou importados antes), mesmo que a empresa já tenha outros períodos; cada documento lido fica registrado e não é relido.
- Análises financeiras, Due Diligence e Valuation também passam a ler os documentos novos, e não só quando a empresa não tinha nenhum balancete.
- Resumo para o investidor: faturamento (receita líquida anual, com o ano), EBITDA, margem e faixa de valuation pelo último período com DRE.
- Releitura automática nunca substitui um período revisado no workbook da Due Diligence: o documento fica para conferência.

## v2.99 — 2026-11-18 · Dossiê: analisar documentos importados (automático ou um por vez)
- Na aba Documentos do dossiê, depois do checklist: "Analisar documentos importados de forma automática" com Sim (padrão) ou "Não, analisar um por vez".
- Com Sim, cada importação já faz as consultas públicas (Receita, listas oficiais e notícias, na versão publicada), as análises financeiras e leva números e documentos ao valuation, à Due Diligence, ao PPA e ao jurídico; "Analisar todos agora" refaz tudo e mostra o quadro da análise.
- "Analisar um documento": tipo identificado, CNPJ (avisa se difere do cadastro), período, contas lidas, ativo, patrimônio, receita, EBITDA, lucro e dívida líquida; sócios, capital e administração do contrato social; situação e validade da certidão (avisa quando vencida); cláusulas desfavoráveis de NDA, mandato, MOU e SPA; botão "Levar às análises".

## v2.98 — 2026-11-18 · Jurídico: documentos do questionário localizados pelo sistema
- Em cada pergunta do questionário de diligência jurídica, a lista com todos os arquivos da empresa foi trocada por uma caixa com o documento: "Localizado pelo sistema", "Validado" ou "Sem documento", com Ver, Validar e Documentos.
- O sistema localiza e vincula sozinho o documento esperado (contrato social, certidões, apólices, licenças…) quando o arquivo traz todos os termos específicos; na dúvida, só sugere.
- "Documentos" abre a lista da empresa com os mais prováveis primeiro (demonstrações e balancetes separados): Ver, Vincular e validar, Classificar (trocar o tipo), Excluir, Enviar documento, Desvincular e "Documento não se aplica".
- Nomes de arquivos com acentos quebrados ("BalanÃ§o") aparecem corrigidos nas listas, e os novos arquivos importados já entram com o nome certo.
- A análise automática da importação também vincula os documentos do questionário jurídico.

## v2.97 — 2026-11-18 · Jurídico: validação dos documentos e parecer final do advogado
- "Contratos e pareceres" vira "Validação dos documentos": o sistema lê cada documento (leitura automática ao abrir) e aponta fragilidades e cláusulas desfavoráveis ou ausentes; o advogado só escolhe Validar, Validar com ressalva ou Não validar, com observação opcional, sem parecer nem OAB por documento. Saem do M&A o checklist de cláusulas e a cotação do cacau.
- Nova aba "Parecer do advogado": base consolidada com todos os pontos da diligência, por nível de risco: questionário jurídico, processos e contingências, contratos da empresa (mudança de controle, exclusividade), documentos validados e não validados, contrato social (ônus, preferência), pré-diligência, procedimentos automáticos, workbook e recomendações para o SPA.
- O advogado escolhe a conclusão (favorável, com ressalvas ou desfavorável), revisa as considerações sugeridas e emite o parecer final em PDF: minuta sem credenciais ou parecer assinado com nome e OAB (validados). O parecer também aparece em Relatórios.

## v2.96 — 2026-11-18 · Análise automática ao importar documentos, SPED (ECD e ECF) e gestão dos documentos
- Ao importar, o sistema analisa cada empresa na hora e mostra o quadro "Análise automática dos documentos": análises financeiras, Due Diligence (pré-diligência, procedimentos e revisão analítica), valuation, PPA, impairment (quando houver aquisição) e jurídico, com atalho para cada área. O mesmo quadro aparece no dossiê.
- Base inicial: novo botão "Analisar documentos importados", logo abaixo da Importação de documentos: busca a empresa, lista os documentos do dossiê com "Ler documento" e "Excluir" (o período que veio do documento é refeito com os demais), "Importar novo documento" e "Analisar de novo".
- Na importação, cada arquivo tem "Ler de novo" e "Remover" antes de importar.
- SPED: ECD (SPED Contábil) com os 12 balancetes mensais (I050, I155 e encerramento pelo I355), que alimentam a revisão analítica mês a mês; ECF com balanço (L100) e DRE (L300) do plano referencial. Circulante e não circulante pela hierarquia do plano.
- Sem DRE no período, o quadro pede a DRE (ou balancete, ECD, ECF) em vez de mostrar EBITDA e valuation zerados.

## v2.95 — 2026-11-18 · Análise automática das demonstrações contábeis (teste com balanços e DRE reais)
- EBITDA sem o resultado não operacional: "Receitas/despesas não operacionais" da DRE passam a um grupo próprio, abaixo do EBIT (antes inflavam o EBITDA). Os itens não recorrentes operacionais continuam no EBITDA reportado e são normalizados pela Due Diligence, como antes.
- Classificação: "Disponível" entra como caixa (dívida líquida correta); "Obrigações trabalhistas" como trabalhistas; "Partes relacionadas" do passivo como mútuos/partes relacionadas (dívida equivalente).
- Circulante × não circulante pela posição da conta no balanço (ex.: parcelamento de impostos ou mútuo no circulante), quando o plano de contas traz os códigos.
- Demonstrações, relatório de análises e planilha de valuation com a linha "Resultado não operacional", conciliando EBIT com o lucro líquido; períodos só com balanço aparecem como "— (sem DRE)".
- Revisão analítica e procedimentos sem falsos alertas quando o exercício anterior não tem DRE ("conta nova", "receita −100%"); natureza invertida não acusa receita não operacional; DRE sintética pede o analítico para o pró-labore.
- Novos pontos de diligência: resultado não operacional relevante (natureza e recorrência) e outros créditos sem composição.
- Valuation: múltiplo P/L sobre o lucro recorrente (sem o resultado não operacional líquido de IR).

## v2.94 — 2026-11-18 · Planilha modelo de impairment e revisão dos dados automáticos do cadastro
- Impairment: "Exportar planilha modelo (Excel)" no padrão das planilhas padronizadas do PPA (CPC 15): Resumo, Premissas, UGCs, Fluxo de caixa, Carrying amount, Teste por UGC, Indícios, Sensibilidade, Conferências e CPC 01, com fórmulas vivas e células azuis para o consultor.
- Aba UGCs com opções prontas (empresa toda, cada linha de negócio com o % da receita, marca e operações que a usam, filial): o consultor marca Sim nas que são UGC, informa o % da receita e do ágio e o indício.
- "Importar planilha revisada": premissas, UGCs, indícios, carrying amount e fluxo de caixa alterados pelo consultor passam a valer no sistema, no laudo em PDF e no PowerPoint; conferência sistema × planilha e opção de voltar ao fluxo do sistema.
- Opções prontas de UGC também na tela (empresa toda, uma por linha de negócio, marca).
- Cartão CNPJ: leitura do endereço completo (logradouro, número, complemento, bairro, CEP), natureza jurídica, porte, e-mail, telefone e atividades secundárias; na Importação de documentos, o cartão completa o cadastro.
- Contrato social: qualificação dos sócios e administrador identificados; o administrador passa a ser o representante no mandato, NDA, MOU e SPA, e a qualificação do contrato entra no lugar dos campos em branco.
- MOU e SPA citam o capital social e o registro na Junta; se o contrato social tem ônus sobre quotas (penhor, alienação fiduciária), o texto prevê a liberação até o fechamento em vez de só "livre de ônus".
- Ficha cadastral única (razão, CNPJ, natureza, endereço, CNAE, sócios, administração, capital, registro) no workbook da Due Diligence, nas planilhas de valuation, PPA e impairment e no laudo de impairment; CNPJ na capa dos relatórios com o nome da empresa (os anônimos continuam sem identificação).

## v2.93 — 2026-11-18 · Impairment por unidade geradora de caixa e CAPEX no valuation
- Valuation, aba FCD: novo quadro "Investimentos · CAPEX" com CAPEX e outros investimentos ano a ano (R$ mi). Ano sem CAPEX informado reinveste a própria depreciação; o CAPEX acima da depreciação passa a ser depreciado. Vale para o moderado, o otimista, o PPA e o impairment.
- Impairment (Pós-aquisição): "Cliente da Órbita?" como nas outras áreas (trabalho novo com cadastro básico quando "Não").
- Resumo no topo: fluxo de caixa descontado (valor em uso), valor justo líquido, carrying amount com a composição (marca, carteira de clientes, outros intangíveis, mais-valia de ativos, imobilizado, capital de giro e ágio) e o resultado: impairment sim ou não, valor excedente ou valor a reduzir, e indício sim ou não.
- Fonte por prioridade: workbook da Due Diligence, fluxo do PPA, valuation pelos balancetes. Data-base do teste própria, WACC da data do teste e WACC da aquisição (indício de juros).
- Unidades geradoras de caixa: a própria empresa ou várias unidades com o % da receita (ex.: Rio de Janeiro 40%), que leva esse % do fluxo de caixa e do valor contábil; % do ágio e dos intangíveis opcional; indício por UGC.
- Perda alocada ao ágio e depois pro rata; contabilização (débito na DRE, crédito na conta redutora do ativo) e efeito fiscal (Lei 12.973).
- Laudo de impairment em PDF e PowerPoint e memória em Excel; o laudo também aparece em "Relatórios" (Órbita e Apresentação), junto com o PPA.

## v2.92 — 2026-11-18 · Impairment (CPC 01) no Pós-aquisição
- Nova aba "Impairment · CPC 01" no Pós-aquisição: teste de recuperabilidade da unidade geradora de caixa adquirida, com o ágio testado todo ano.
- Valor recuperável = o maior entre o valor em uso (FCD moderado do valuation, 5 anos + perpetuidade, sem expansões) e o valor justo líquido de despesas de venda (múltiplos de mercado − despesas de venda).
- Valor contábil da UGC pelo PPA: capital de giro, imobilizado a valor justo, intangíveis líquidos da amortização acumulada e ágio (ajustado a 100% quando há não controladores).
- Taxa antes dos impostos equivalente, indícios de desvalorização (desempenho realizado × projetado apurado sozinho), alocação da perda (ágio primeiro, depois pro rata), sensibilidade taxa × crescimento e ponto de equilíbrio.
- Premissas editáveis pelo consultor; relatório em PDF e memória de cálculo em Excel.

## v2.91 — 2026-11-18 · Dívida líquida em síntese
- Valuation, aba "Dívida líquida": mostra só a dívida líquida (sem o quadro do trabalho e sem os avisos de justificativa), com letras menores.
- No alto, a fonte: "Não revisado em diligência · fonte: balancete" ou "Revisado na diligência · fonte: workbook da Due Diligence" quando o workbook do auditor foi importado.
- Síntese por grupo (dívida financeira, caixa, equivalentes, partes relacionadas, contingências, ajustes da DD, complementos), dívida líquida em destaque e a conta enterprise value − dívida líquida = equity value.
- "Verificar a dívida analítica" abre os itens um a um, o caixa mínimo, a ponte e o complemento de dívida.

## v2.90 — 2026-11-18 · Busca de empresa por nome ou CNPJ
- Due Diligence, Jurídico (questionário, NDA, mandatos, SPA e MOU) e Imóveis: no lugar da lista com todas as empresas, um campo para digitar parte do nome, do nome-código ou do CNPJ; o sistema mostra até 8 empresas e a escolhida aparece logo abaixo ("Selecionada: … · CNPJ")

## v2.89 — 2026-11-18 · Pré-diligência resumida e pontos de mercado e concorrência
- Due Diligence: os pontos da pré-diligência aparecem resumidos (total por nível e por área) e a lista completa abre em "Ver pontos de diligência"; os relatórios (prévio e completo, PDF e PowerPoint) ficam logo acima
- Novos pontos de "Mercado e concorrência": atividade exposta a importados, principalmente da China e da Ásia (têxteis, vestuário, calçados, químicos, plásticos, cerâmica, aço, metal, eletrônicos, máquinas, autopeças, móveis, brinquedos, pelo CNAE principal e secundários), medida antidumping ou concorrência chinesa citadas em notícias e materiais, preço de commodities, exposição ao câmbio e comércio atacadista
- A seção entra também nos relatórios de pré-diligência em PDF e PowerPoint; "Jurídico" e "Jurídica" unificados

## v2.88 — 2026-11-18 · Amarelo Kinsey nos destaques
- O amarelo das Reuniões da Prospecção (#F4C440) passa a destacar, com moderação, os números que resumem cada tela: equity value no Valuation, faixa de valuation no resumo do dossiê, valor no quadro de PPA estimado, potencial de ajuste de EBITDA na revisão analítica, Ibovespa no quadro de mercado e o moderado projetado no crescimento
- Barra de mercado do topo com os nomes dos indicadores em amarelo; ponte do EBITDA com a barra final em amarelo
- Relatórios em PDF: EBITDA em amarelo nos gráficos de evolução e o dourado dos gráficos mais claro

## v2.87 — 2026-11-18 · "Cliente da Órbita?" também no PPA
- Pós-aquisição (PPA): o mesmo quadro "Trabalho" das demais áreas; "Não, trabalho novo" cadastra o cliente (CNPJ ou cartão CNPJ, data-base, finalidade: PPA CPC 15, ágio para fins fiscais pela Lei 12.973, PPA avulso, teste de recuperabilidade do ágio) e importa o balanço do ano ou os balancetes mensais
- Agora vale para Valuation, Avaliação de ativos, Due Diligence e PPA

## v2.86 — 2026-11-18 · "Cliente da Órbita?" também no Valuation e na Due Diligence
- Avaliação de ativos, Valuation e Due Diligence: quadro "Trabalho" com "Cliente da Órbita?" e o "Sim" já marcado; com Sim, cadastro, Receita, balancetes e análises vêm do cadastro inicial
- "Não, trabalho novo": só então aparece o cadastro do cliente novo (CNPJ digitado ou lido do cartão CNPJ, razão social, data-base, finalidade da área, local e contratante) e a importação do balanço do ano e demais documentos (reconhecidos automaticamente) ou dos balancetes mensais do ano (abre a importação por ano); o trabalho fica marcado como avulso e fora do globo da Órbita
- "Dados do trabalho" revisa data-base, finalidade, local e contratante de cada área

## v2.85 — 2026-11-18 · Indicadores de mercado e barra do topo em movimento
- Análises financeiras: quadro "Mercado e indicadores macroeconômicos" com Ibovespa, small caps, IFIX, dólar, euro, S&P 500, Nasdaq, petróleo Brent, ouro e bitcoin (com a variação do dia), Selic, CDI, IPCA 12 meses e Treasury de 10 anos; expectativas do Focus (Selic, IPCA e PIB); as 5 maiores empresas listadas do setor da empresa consultada (ação, preço, variação e valor de mercado); maiores altas e baixas do dia entre as maiores da B3
- Servidor: nova rotina "bolsa" a cada 30 minutos no pregão (9h às 18h, dias úteis), com cotações do Yahoo Finance (atraso de até 15 minutos) e as empresas da CVM/B3
- Relatórios: a seção "Indicadores macroeconômicos e mercado" entra no relatório de análises financeiras e no teaser e na apresentação (prospecção)
- Barra de mercado do topo corre em movimento contínuo com os indicadores (pausa ao passar o dedo ou o mouse; parada para quem prefere menos movimento)

## v2.84 — 2026-11-18 · Valuation: apuração da dívida líquida no lugar de "Outras"
- Abas: Síntese, Base, FCD, Múltiplos e outras (as outras avaliações passam para dentro de Múltiplos), Dívida líquida, Relatório
- Dívida líquida apurada pelo balancete: empréstimos de curto e longo prazo, (−) caixa e equivalentes, parcelamentos tributários, partes relacionadas pelo líquido (mútuos no passivo menos mútuos no ativo), provisões para contingências, contingências prováveis da diligência jurídica não provisionadas (sem contar em dobro com a Due Diligence) e, para o consultor marcar, contingências possíveis e fornecedores acima do prazo usual (prazo médio de pagamento acima de 90 dias)
- Na Síntese, o quadro sintético mostra enterprise value − dívida líquida = equity value; "+ Composição da dívida líquida" abre a apuração

## v2.83 — 2026-11-18 · Valuation: perpetuidade pelo PIB do setor e beta usado em destaque
- Abas do Valuation: "Base" logo depois da "Síntese"
- Crescimento real na perpetuidade: média do PIB projetado do setor para os próximos 5 anos, pelo Focus do Banco Central (agropecuária, indústria ou serviços, conforme o segmento); sem o setor, PIB total; sem Focus, o valor da base de apuração. O consultor pode alterar por empresa em FCD › Premissas
- Base: tabela do PIB projetado (total e por setor, com a média) e a perpetuidade usada na empresa em consulta; o servidor passa a buscar o PIB no Focus todo dia
- Base: quadro em destaque com o beta usado no WACC da empresa em consulta (setor, beta desalavancado, dívida/patrimônio, beta realavancado, custo do capital próprio e WACC) e a linha do segmento marcada "usado no WACC" na tabela de betas
- Planilha de valuation usa a mesma perpetuidade

## v2.82 — 2026-11-18 · Importação de documentos: busca da empresa, tipo de documento e identificação manual
- Empresa: em vez da lista com todas as empresas, busca pelo nome ou pelo CNPJ (em branco, o sistema acha a empresa pelo CNPJ de cada documento)
- "Como importar": vários documentos (o sistema identifica cada um) ou um tipo de documento (contrato social, balanço, CND, posição financeira etc.: todos os arquivos entram com o tipo escolhido)
- Documento não reconhecido: "Identificar documento" com o botão Ver, que mostra o arquivo (PDF ou foto), o texto lido e o link para abrir; depois é só escolher o tipo na lista

## v2.81 — 2026-11-18 · Avaliação de ativos: cliente da Órbita ou trabalho novo
- Avaliação de ativos: quadro "Trabalho" no topo com a pergunta "Cliente da Órbita?"
- Sim: usa a empresa em consulta; razão social, CNPJ, endereço e data-base vêm sozinhos do cadastro, da Receita Federal e do valuation (ou do último balancete)
- Não, trabalho novo: cadastro básico do laudo (CNPJ obrigatório com consulta à Receita, razão social, data-base, finalidade do laudo, local dos bens e contratante); o trabalho fica marcado como avulso e não aparece no globo da Órbita
- "Dados do laudo" permite revisar data-base, finalidade, local e contratante; finalidade e local entram no laudo em Word

## v2.80 — 2026-11-18 · Apresentação por último, com todos os relatórios e o mercado
- Menu: Apresentação passa a ser a última área, depois de Jurídico e Pós-aquisição, porque consolida o trabalho das outras
- Apresentação: quadro "Todos os relatórios" (prospecção antes e depois do NDA, valuation, due diligence, papéis de trabalho, análises financeiras, avaliação de ativos, laudos de imóveis e jurídico) num só lugar
- Novo quadro "Mercado e setor" da empresa consultada: EV/EBITDA das companhias abertas do setor (faixa e mediana), margem EBITDA do setor contra a da empresa, múltiplos de transações, beta do setor e WACC, Selic, IPCA, dólar e Ibovespa, leitura de mercado, notícias do segmento e notícias da empresa

## v2.79 — 2026-11-18 · Crescimento no fluxo de caixa: moderado justificado e otimista com motivos e estudo de viabilidade
- Valuation · FCD: quadro "Crescimento" com o histórico (nominal e real, total e por linha), o último ano e o crescimento projetado nos cenários moderado e otimista, com a diferença sobre o histórico
- Moderado: segue o histórico; o consultor pode informar outro crescimento por linha, mas acima do histórico em mais que a tolerância da base de apuração (3 p.p.) a emissão exige a explicação do motivo
- Otimista: cada crescimento extra tem um motivo (novo negócio, nova unidade ou filial, nova fábrica ou ampliação, novo contrato, novo mercado ou exportação, aquisição) e exige justificativa; nunca fica abaixo do moderado
- "Importar estudo de viabilidade" (Excel, CSV ou PDF): o sistema lê receita, EBITDA e investimento por ano (R$, R$ mil ou R$ mi), calcula o ano de início, o crescimento real e a margem, guarda o estudo no dossiê e inclui no otimista, só para comparação

## v2.78 — 2026-11-18 · Valuation: EV, dívida líquida e equity no topo, com os relatórios à vista
- Valuation: quadro no topo com enterprise value (FCD e múltiplos de mercado), (−) dívida líquida pelo balancete e = equity value; "+ Composição da dívida líquida" abre os itens (empréstimos de curto e longo prazo, caixa e aplicações, parcelamentos, mútuos, ajustes da Due Diligence e complementos do consultor), com o que está dentro ou fora do cálculo
- Botões "Relatório de valuation (PDF)" e "(PowerPoint)" no topo de todas as abas; se houver pontos a justificar, o sistema mostra quantos e leva até eles
- Sem balanços: o Valuation explica que o valuation completo e o relatório saem sozinhos com os balanços e traz o botão "Importar balanços"; documentos já guardados no dossiê são lidos automaticamente

## v2.77 — 2026-11-18 · Pré-diligência e diligência completa, com relatórios em PDF e PowerPoint
- Due Diligence: quadro "Balanços, balancetes e relatórios" no topo. Mostra os balanços já importados no cadastro (com "Alterar o balanço importado"), os balancetes do ano e se o workbook do auditor já foi importado
- "Importar balancetes do ano": o consultor informa o ano e seleciona todos os balancetes de uma vez (Excel, CSV ou PDF); o sistema identifica o mês de cada arquivo (conteúdo, nome ou ordem), reconhece se são acumulados e monta a revisão analítica
- Pré-diligência = tudo o que vem do cadastro inicial: consultas públicas (Receita, listas oficiais, notícias da empresa e dos sócios), certidões e documentos (CND federal, CNDT, CRF, estaduais e municipais: positivas, vencidas ou com ressalva viram ponto tributário, trabalhista ou previdenciário; as não apresentadas ficam pendentes), procedimentos automáticos, revisão analítica e jurídico
- Diligência completa: depois que o auditor ou consultor importa o workbook analisado (botões "Workbook preenchido" e "Importar workbook analisado" no mesmo quadro)
- Relatórios: pré-diligência em PDF e PowerPoint; diligência completa em PDF e PowerPoint

## v2.76 — 2026-11-18 · Revisão analítica dos balancetes na Due Diligence
- Due Diligence: nova aba "Revisão analítica" com as contas de resultado ano a ano (3 a 5 exercícios; aviso quando há menos de 3) e período a período no ano (balancetes acumulados viram o movimento de cada mês ou trimestre)
- Alertas automáticos: picos e quedas fora do padrão nas contas que mexem no EBITDA (ex.: aluguel de 200 mil por mês que vira 500 mil em abril: alto risco de ajuste de EBITDA), variações acima de 30% (revisar) ou de 100% e contas novas (alto risco), saldo credor em conta de despesa, e contas de natureza sensível (gastos de sócios, pró-labore, despesas diversas, brindes, viagens, consultorias, multas, indenizações, não recorrentes); potencial de ajuste de EBITDA somado
- Workbook da Due Diligence já preenchido com a base dos balanços e três abas novas: "Revisão analítica anual", "Revisão analítica mensal" (células em amarelo para revisar e em vermelho para alto risco) e "Alertas para o consultor" (documentos a pedir, conclusão do consultor e ajuste proposto)

## v2.75 — 2026-11-18 · Análises financeiras com os documentos já importados, PPA estimado e pontos da diligência
- Balanços, DRE e balancetes que já estavam no dossiê (importados antes da leitura automática) são lidos de novo, sozinhos, ao abrir Análises financeiras, Due Diligence ou Valuation, e viram os balancetes de cada período (balanço e DRE do mesmo período juntos), sem duplicar os arquivos
- Análises financeiras: novo quadro "Valor, PPA estimado e pontos da diligência", com faixa de valuation, FCD com WACC e beta do setor, PPA estimado numa aquisição (marca, carteira de clientes, contratos e goodwill, pelos critérios do PPA Kinsey) e os principais pontos da diligência (achados automáticos, ajustes de EBITDA, exposições e contingências jurídicas)
- Relatório de análises financeiras (resumo e completo) e apresentação depois do NDA trazem as seções "Valor e PPA estimado" e "Principais pontos da diligência"

## v2.74 — 2026-11-18 · Central de relatórios do target e risco sem pendência de NDA
- Órbita: botão "Relatórios" no quadro do target, ao lado de Abrir dossiê e Resumo rápido (também no resumo do dossiê)
- Relatórios num só lugar: prospecção antes do NDA (teaser, one-pager e PowerPoint, sem o nome da empresa), prospecção depois do NDA (apresentação, resumo e PowerPoint), valuation (PDF e PowerPoint), due diligence (relatório, papéis de trabalho e análises financeiras), avaliação de ativos (laudo em Word e planilha Excel, e laudo de cada imóvel) e diligência jurídica; o que ainda não tem dados aparece desativado com o motivo
- Risco do target: NDA não assinado e questionário em aberto deixam de contar como risco (são pendências de documento acompanhadas pelo Jurídico)

## v2.73 — 2026-11-18 · Resumo para investidores por WhatsApp
- Consulta rápida do target: "Resumo para investidores (WhatsApp)" com até 30 linhas, sem identificar a empresa (nome-código), pronto para enviar antes do NDA
- Conteúdo: a empresa (segmento, região, tempo de operação, atividade, faturamento, EBITDA e margem, crescimento); valor esperado (faixa de valuation, fluxo de caixa descontado com WACC, múltiplos de mercado, comparação entre os dois, múltiplo implícito, operação mínima e transação); riscos da empresa e do setor (beta do setor) e endividamento; destaques e próximo passo (NDA)
- O texto completo aparece na tela antes de enviar ("Ver o resumo"); Compartilhar e Copiar usam o mesmo texto
- Teaser: caixa líquido (dívida líquida negativa) aparece como "a empresa tem mais caixa do que dívida"

## v2.72 — 2026-11-18 · Dossiê para o investidor e teaser anônimo de verdade
- Dossiê do target: "Resumo para o investidor" no topo, com risco e principais preocupações, faturamento, EBITDA e margem, faixa de valuation, comparabilidade entre o fluxo de caixa descontado e os múltiplos de mercado, WACC apurado, beta do setor (desalavancado) e beta usado no custo do capital próprio, success fee, operação mínima, sucesso mínimo e retainer sugerido
- Do dossiê saem o teaser antes do NDA (sem nome) e a apresentação depois do NDA (com o nome), além do atalho para o Valuation
- Teaser antes do NDA: nome, razão social, nome fantasia, CNPJ, site, sócios e e-mails da empresa são trocados pelo nome-código em todo o conteúdo (tela, PDF e PowerPoint), inclusive no nome do arquivo
- Valuation: o WACC mostra o beta do setor do cadastro (com o CNAE) e o beta realavancado usado no custo do capital próprio, com a fórmula
- O questionário (perguntas jurídicas e documentais) sai do dossiê e vai para o Jurídico, aba "Questionário", com a empresa em consulta; os atalhos antigos levam para lá

## v2.71 — 2026-11-18 · Modelos Kinsey emitidos pelo consultor, em Word
- Os modelos (NDA, NDA do mandato, mandato, MOU, SPA, acordo de originação) ficam no Jurídico e já são validados pelo Jurídico: o consultor emite e envia sem passar pela validação da advogada; sai o aviso de "modelo provisório"
- "Emitir em Word" já preenchido com os dados da empresa (Receita Federal e cadastro: razão social, CNPJ, endereço, representante e sócios); no mandato, também success fee de 6%, operação mínima (valuation ou múltiplo do faturamento, arredondada ao milhão), sucesso mínimo, retainer sugerido em parcelas e o sócio responsável do projeto
- O mandato emitido pelo consultor sai sem o cabeçalho de minuta para revisão; a emissão de minuta para revisão jurídica continua disponível em Jurídico · Mandatos
- Dossiê: o botão "Gerar documento" virou "Documentos no Jurídico" e abre o Jurídico já com a empresa e os modelos

## v2.70 — 2026-11-18 · CNPJ obrigatório no cadastro e sem duplicados
- Cadastro da empresa (Base inicial e Novo projeto): CNPJ obrigatório para empresa brasileira, digitado só com números ou com pontos; ao completar os 14 números o sistema consulta a Receita Federal sozinho e preenche razão social, cidade, UF e segmento, e mostra o tipo de negócio pelo CNAE (setor, atividade principal e secundárias) e os sócios
- Botão "Importar cartão CNPJ" no cadastro: lê o PDF, preenche CNPJ, razão social, cidade, UF e CNAE e consulta a Receita; sem Receita no momento, os dados do cartão ficam gravados e a consulta é refeita depois
- Sem duplicar: CNPJ já cadastrado abre o cadastro existente; empresa importada antes só com o nome (sem CNPJ) é completada no mesmo registro, mantendo investidores, observações e o nome antigo como apelido
- Ao salvar, as consultas automáticas começam sem clique (Receita, listas oficiais, CVM, B3, notícias da empresa e dos sócios) e alimentam investigação, risco, jurídico, mandato e as demais áreas
- Base inicial: aviso de empresas cadastradas duas vezes com "Unificar duplicados" (junta dados, investidores, documentos e ligações no registro com CNPJ) e filtro "Sem CNPJ" na consulta

## v2.69 — 2026-11-18 · NDA no Jurídico
- Jurídico: nova aba "NDA". O advogado emite o NDA em Word já preenchido com os dados da empresa consultada (razão social, CNPJ, endereço, representante e sócios da Receita Federal e do cadastro); o que faltar sai marcado no Word. Para investidores, escolhe o NDA geral ou o NDA do mandato (nome-código)
- NDA padrão: importar o modelo da Kinsey (Word, PDF ou TXT); o sistema reconhece as cláusulas, troca os dados da outra parte por campos automáticos (empresa, CNPJ, endereço, representante e data) e guarda como modelo oficial; até lá vale o modelo provisório
- NDA assinado (importado no Jurídico ou na Importação de documentos da Base inicial): comparação automática com o padrão, "conforme o padrão" ou a lista de cláusulas alteradas; prazo, multa e não abordagem lidos do texto; validação pelo advogado
- Painel "NDAs por empresa" com a situação (pendente, enviado, assinado, validado)
- Dossiê: a aba "NDA / LGPD" sai do dossiê; a aba M&A mostra a situação do NDA com atalho para o Jurídico, e os atalhos antigos levam ao Jurídico
- Órbita no computador: a legenda de cores (Target, Investidor, Intermediador) passa para o canto direito, acima da busca, e não fica mais em cima do quadro do dossiê nem dos botões; no celular continua igual

## v2.68 — 2026-11-18 · Importação de documentos na Base inicial e leitura de PDF corrigida
- Base inicial: "Importação de documentos" com vários arquivos de uma vez (PDF, Word, Excel, CSV, XML, fotos ou .zip); o sistema reconhece o tipo (balanço, DRE, balancete, auditoria, cartão CNPJ, contrato social, certidões, licenças, mandato, NDA, MOU, SPA, laudo, matrícula e IPTU), acha a empresa pelo CNPJ (e cadastra o target quando é novo) e leva cada documento ao lugar certo
- Balanço patrimonial e DRE em PDF do sistema contábil (sem código de conta) viram o balancete do período na Due Diligence, com a hierarquia lida pelo recuo; se o período já tem balancete detalhado, o balanço fica para conferência
- Contrato social vai para a diligência jurídica; mandato, MOU e SPA para o Jurídico; todos os arquivos ficam no dossiê e marcam o checklist documental; o cartão CNPJ é dispensado quando a Receita Federal já foi consultada
- Dossiê: a importação sai da aba Documentos (fica um atalho para a mesma importação da Base inicial)
- Leitor de PDF: usa o mapa de caracteres de cada fonte e só o conteúdo em uso da página (PDFs assinados digitalmente traziam a versão antiga embaralhada); números e letras de balanços, DRE e certidões agora saem corretos

## v2.67 — 2026-11-17 · Prospecção do Econodata e nova Base inicial
- Importação de listas: o nome da empresa vem da razão social ou do nome fantasia, nunca do link do Econodata (o link é descartado); sem nome, o sistema busca a razão social na Receita pelo CNPJ e corrige também os prospects já importados com o link
- Faturamento, funcionários, decisores e sócios (com cargo), telefones e e-mails; a mesma empresa em várias linhas do arquivo vira um só prospect; contatos repetidos entre Econodata, Lemitti e Ramper se juntam (o celular e o e-mail completam a pessoa já cadastrada)
- Base inicial: consulta logo no início (Todos, Cliente, Investidor, Target, Consultor, Parceiro) por nome, CNPJ, cidade ou segmento; botões "Cadastro da empresa" (novo projeto, target com o investidor indicado, investidor, parceiro ou consultor) e "Importação de dados" (mapa M&A, modelo, listas e exportação para cadências)

## v2.66 — 2026-11-17 · Tela de entrada: cliente, usuário e senha
- Entrada com Cliente (empresa), Usuário (e-mail) e Senha, botão para mostrar a senha e Enter para entrar; "Entrar com Google" passa a ser a alternativa abaixo
- Mensagens claras: primeiro acesso sem senha criada, login por e-mail e senha desativado no Firebase, muitas tentativas, domínio não autorizado, usuário desativado
- O administrador entra direto no espaço do cliente digitado; o usuário de outro cliente é avisado de que não pertence ao cliente informado
- Guia: passo a passo do primeiro acesso (criar senha, confirmar o e-mail) e confirmação de que não é preciso cadastrar usuários no console do Firebase

## v2.65 — 2026-11-17 · Avaliação de ativos, imóveis (NBR 14653) e marca por cliente
- Nova pasta "Avaliação de ativos" (depois do Valuation) sobre o controle individual de bens do cliente (importação com custo, depreciação, valor contábil, vida útil e remanescente contábil)
- Valor justo para o PPA: amostra por representatividade (80% do valor), inspeção com nota de 1 a 5, vida remanescente, cotações com fonte (Brasil e exterior, PTAX da data-base buscada no Banco Central), custo de reposição depreciado por Ross-Heidecke ou fator Kinsey, ociosidade e baixa; mais ou menos-valia levada ao PPA
- Inventário físico: leitura do código de barras ou QR Code pela câmera (ou digitação), foto do bem e da plaqueta, nota, vida remanescente e situação; conciliação com o CIB (localizados, não localizados, sobras)
- Nova depreciação (CPC 27): valor residual de venda por grupo, líquido das despesas de venda, e vida remanescente; planilha completa e laudo em Word com os responsáveis técnicos
- Imóveis: leitura de matrícula, escritura e IPTU (matrícula, cartório, inscrição, áreas, valor venal, ônus); método comparativo com tratamento por fatores (oferta, área, localização, padrão, conservação, vagas, andar), saneamento de Chauvenet, IC 80%, campo de arbítrio e graus de fundamentação e precisão (NBR 14653-2); método evolutivo; laudo e planilha de homogeneização; revisão de laudo de terceiro com memorando; mais ou menos-valia de imóveis no PPA
- Marca por cliente: logotipo e nome Kinsey só quando a empresa contratante cadastrada é da Kinsey; para outro cliente, só as cores, o nome do cliente e sem nomes de pessoas
- Nova coleção "ativos" no banco, com regras de acesso por cliente

## v2.64 — 2026-11-17 · Resumo da operação, SPA e MOU pró-vendedor, earn-out por Monte Carlo e fiscal do PPA
- Resumo da operação no painel do target e no Jurídico: valor da operação e como foi apurado (FCD, múltiplos de faturamento e EBITDA, P/L, transações), valor mínimo arredondado, success fee de 6%, retainer sugerido e início após o NDA
- Jurídico · SPA e MOU: termos da operação (comprador, preço, à vista, parcelas, earn-out, retenção, exclusividade, auditoria, permanência); emissão do MOU (resumo não vinculante) e do SPA pelos modelos Kinsey pró-vendedor, em Word
- Importação do MOU ou SPA do advogado do investidor (Word ou PDF): análise pró-vendedor e duas versões em Word, uma corrigida pelo sistema e outra com controle de alterações e as observações nas margens; versão revisada pelo nosso advogado importada de novo e comparada com a anterior
- PPA: importar o SPA (preço, à vista, parcelas, earn-out e retenção); earn-out a valor justo por Monte Carlo sobre o fluxo de caixa (metas, mínimo, teto, proporcional ou tudo ou nada, volatilidade, desconto); fluxo do valuation ou importado; PPA avulso pelo fluxo de caixa do cliente
- PPA: contratos e exclusividade como intangível, mais ou menos-valia do imobilizado, desdobramento fiscal do custo (Lei 12.973/2014, art. 20), prazo do laudo (13º mês) e novas abas na planilha (Fiscal, Earn-out Monte Carlo, Fluxo de caixa)

## v2.63 — 2026-11-17 · Mandato de venda automático no Jurídico
- Modelo Kinsey BR de mandato (sell-side) no sistema, com as correções da revisão: sócios como intervenientes anuentes, "Cliente" definido, contratadas que assinam iguais às do preâmbulo, cláusula do retainer completa, sucesso mínimo definido (base da multa), testemunhas e quadro de conferência
- Jurídico · Mandatos: escolhe o target e o sistema preenche razão social, CNPJ, endereço, atividade e sócios do cadastro (Receita e contrato social)
- Condições calculadas: success fee de 6% do valor total; valor mínimo da operação pelo valuation ou, sem ele, pelo múltiplo de mercado sobre o faturamento (ou EBITDA) do balancete, arredondado ao milhão; sucesso mínimo = valor mínimo × 6%; retainer = 10% do sucesso mínimo em 10 parcelas, a 1ª 15 dias após o primeiro NDA assinado com investidor, abatido do success fee; tudo ajustável por mandato
- Minuta em Word para revisão jurídica (campos a completar em amarelo), versões, aprovação ou pedido de ajustes, cronograma do retainer a partir do NDA e resumo no dossiê do target

## v2.62 — 2026-11-17 · Publicação automática do M&A
- Publicação automática pelo GitHub Actions ajustada para o M&A: a cada versão na branch main, constrói, testa e publica o projeto kinsey-capital-ma (antes apontava para os sistemas de cadeias e nunca tinha rodado)
- Script de configuração única no Cloud Shell (ferramentas/configurar_publicacao_automatica.sh): conta de serviço e federação de identidade, sem chave guardada, restrita à branch main deste repositório
- Guia de publicação: Parte H, publicação automática com aprovação antes de ir ao ar

## v2.61 — 2026-11-17 · Prospecção: investidores da Órbita, investidor novo e importação de qualquer planilha
- Espaço de trabalho padrão "Kinsey Capital · M&A" criado no primeiro acesso do administrador: sem ele a versão publicada abria sem cliente, a Órbita ficava vazia (nenhum investidor para escolher) e as listas importadas não apareciam; o que foi gravado sem cliente é recuperado automaticamente
- Importar listas: "Prospectado para o investidor" mostra os investidores ativos da Órbita (com o tipo) e a opção "+ Cadastrar novo investidor…", que cria o investidor na Órbita (N1) na própria importação
- Leitura de planilhas tolerante: cabeçalho achado em qualquer uma das 30 primeiras linhas (títulos acima são ignorados), nome da empresa reconhecido também por Corretora, Companhia, Cliente, Conta, Lead, Nome etc., planilha sem cabeçalho com colunas deduzidas pelo conteúdo, CNPJ sem zeros à esquerda corrigido; aceita .ods e orienta salvar .xls antigo como .xlsx ou CSV
- Resumo da importação: empresas lidas, novas, atualizadas, já no cadastro, linhas ignoradas e colunas reconhecidas

## v2.60 — 2026-11-16 · Pacote de publicação do M&A com guia próprio
- Guia "como publicar e instalar" próprio do KinseyTec M&A (produtos/ma/segmentos/capital/fb/COMO_PUBLICAR.md): preparação do Firebase, publicação pelo Cloud Shell, chaves das integrações da Prospecção (Econodata, Ramper, Lemitti) no Secret Manager, perfis do time, instalação no iPhone, Android e computador, conferência pós-publicação e mensagens prontas
- Construtor usa o guia do segmento quando existir (os demais produtos seguem com o guia do núcleo)

## v2.59 — 2026-11-16 · KinseyTec SDR sai deste repositório
- O sistema de SDRs passa a ser desenvolvido à parte, como KinseyTec SDR (outra base e outro projeto), ligado ao M&A só pela ponte de prospects
- Desfeita a v2.58: produto `sdr` removido, motor da Prospecção do M&A sem o modo SDR, construtor sem módulos compartilhados; o M&A fica exatamente como na v2.57 (painel de novos negócios, frequência, consultas geral e rápida, importar listas)

## v2.57 — 2026-11-16 · Frequência no sistema, consulta geral e consulta rápida
- Frequência de uso: o sistema conta, minuto a minuto, o tempo em que cada pessoa está ativa (computador ou celular), por dia, hora, aparelho e tempo na Prospecção; a pessoa não vê, só os sócios (administradores)
- Aba "Frequência no sistema" no painel de novos negócios (só para sócios): horas hoje, na semana e no mês, média por dia, dias úteis sem acesso em vermelho, % no celular e na Prospecção, gráfico dos últimos 14 dias (computador e celular), horas por mês e tabela com entrada, saída e horas de cada dia
- Coleção nova "presenca" com regra própria: cada pessoa só soma os próprios minutos; só administradores leem
- Consulta geral: empresa, CNPJ, site, local e endereço, atividade e tipo de negócio, porte, faturamento, funcionários, sócios, diretores e decisores, e-mails e telefones e fontes
- Consulta rápida (pensada para o celular): cartões com empresa, local, faturamento, funcionários, sócios e botões de ligar, WhatsApp e e-mail; botão "Consulta rápida" no topo da Prospecção
- Ficha do prospect com "Sócios, diretores e decisores" e as ações de contato; leitura de listas com coluna de sócios, todos os e-mails, endereço, porte e tipo de negócio; o celular tem prioridade sobre o fixo no WhatsApp

## v2.56 — 2026-11-16 · Importar listas de qualquer origem, busca na plataforma e celulares sem duplicar
- "Importar listas" aceita qualquer origem (arquivo CSV ou Excel); Econodata, Lemitti e Ramper aparecem como sugestão, com a orientação de como filtrar e exportar; "Outra plataforma" com o nome da origem
- Aba "Buscar na plataforma": a pessoa descreve as empresas (ex.: indústrias têxteis do Sudeste, frigoríficos do Sul), CNAE, região, UFs, cidade, faixa de faturamento e de funcionários; na versão publicada o sistema busca pela API oficial com a chave da Kinsey guardada no servidor (ninguém digita senha); na versão local, copia os critérios para buscar na plataforma
- Aba "Celulares dos sócios": consulta o Lemitti pelos CNPJs dos prospects (sem celular ou todos) ou exporta os CNPJs e importa o arquivo devolvido
- Mesma empresa não duplica: contatos, celulares, e-mails, funcionários e dados vazios são somados ao prospect existente, com a fonte de cada contato; todos os telefones da linha e a coluna de funcionários são lidos

## v2.55 — 2026-11-16 · Evolução mês a mês, comparativo da equipe, horários e SDR
- Painel de novos negócios com abas: semana a semana, mês a mês (6 meses, gráfico e tabela com variação), comparativo da equipe (mês atual contra o anterior, por pessoa) e agenda e horários (atividades com data e hora e contatos por horário)
- Cada contato registra a hora; a reunião registra data, hora e quem conduz (padrão: novos negócios)
- SDRs (Giovana e Andressa) na equipe: painel de ligações e reuniões agendadas para o M&A; podem registrar contatos e agendar reuniões nos prospects de novos negócios sem tirar a exclusividade; quem conduz e fecha é o profissional de novos negócios

## v2.54 — 2026-11-16 · Controle de novos negócios na Prospecção
- Painel "Evolução" no topo da Prospecção, por pessoa (padrão: novos negócios): abordagens e reuniões por semana nas últimas 12 semanas, com meta semanal (15 abordagens e 1 reunião); semana fechada com zero fica em vermelho
- Alerta "Necessidade de prospecção" quando passam 7 dias sem abordagem ou sem reunião
- Indicadores do mês: abordagens, reuniões marcadas e realizadas, empresas que ela(e) levou à Órbita, NDAs assinados, mandatos e semanas zeradas
- Controle de reuniões: data da reunião, empresa, situação (agendada, realizada ou sem registro do resultado), possibilidade de negociação, Órbita e NDA
- Toque registra a possibilidade de negociação (alta, média, baixa ou sem possibilidade) e, em "Reunião marcada", a data da reunião (obrigatória)
- Reunião agendada: o target entra na hora na Órbita de M&A (pré-cadastro, morno), ligado aos investidores aderentes; a aprovação após a reunião aproveita o mesmo cadastro, sem duplicar; arquivar o prospect retira o pré-cadastro da Órbita

## v2.53 — 2026-11-16 · Prospecção de investidores (N1)
- Prospecção passa a ter dois tipos: target (empresa vendedora, N3) e investidor (comprador estratégico ou financeiro, N1), com filtro "Só targets / Só investidores"
- Cadastro manual e importação de listas com o tipo, o tipo de investidor, a tese (o que compra), o grupo e observações; a coluna "Tipo" do arquivo é detectada sozinha
- Para cada investidor prospectado, o sistema mostra os targets da base aderentes à tese ("targets para apresentar")
- Aprovação do consultor de M&A envia o investidor à Órbita como N1, com a tese, liga os targets escolhidos e registra a originação do investidor para o mérito (5%), que já aparece marcada no dossiê dos targets ligados

## v2.52 — 2026-11-16 · Administradores gerais e titularidade KinseyTec
- Dois administradores gerais (IA Kinsey e Newton Kao): ambos convidam, liberam e removem usuários e podem dar acesso completo ao time de M&A (regras do banco, arquivos, funções, login e Portal)
- Tela de acesso bloqueado mostra os dois administradores para pedir liberação
- Titularidade: "KinseyTec Inovação Tecnológica, empresa do grupo Kinsey BR" no sistema e no guia de publicação

## v2.51 — 2026-11-16 · Teaser com números e quadros maiores; Análises financeiras antes da Due Diligence
- Menu: Análises financeiras logo após a Órbita, antes da Due Diligence (desktop e celular)
- Teaser pré-NDA, one-pager e apresentação pós-NDA redesenhados: Visão geral com indicadores em quadros grandes (tamanho ajustado ao espaço), destaques ampliados, fichas da companhia (atividade, tempo de operação, sede, clientes, atuação, linhas de negócio, controle), destaques financeiros com indicadores, gráfico e tabela maiores, tese em cartões numerados e próximos passos em etapas
- Destaques mais completos: anos de operação, margem acima da referência do setor, lucro do último exercício e base de clientes; referência de múltiplos de mercado quando não há comparáveis
- Pré-NDA sem cidade (apenas região) e sem informação desconhecida nas fichas

## v2.50 — 2026-11-16 · Planilhas padronizadas Kinsey (valuation e PPA) com fórmulas
- Gerador de Excel passa a gravar fórmulas vivas, estilos da marca (entradas em azul sobre Fog, cabeçalhos Navy, histórico em cinza e projetado em Acent), painéis congelados e recálculo ao abrir
- Planilha padronizada de valuation (modelo dos trabalhos Kinsey): Resumo, Premissas (cadastro, macro, crescimento moderado e otimista, % operacionais, dias de capital de giro, tributação, ponte para o equity, ajuste de WACC ±3 p.p.), WACC pelo CAPM, Histórico (DRE e balanço dos balancetes), DRE projetada (lucro real ou presumido), Capital de giro em dias, FCD (meio do período, Gordon, sensibilidade WACC × g), Múltiplos, Conferências e Plano de contas
- Planilha padronizada de PPA (CPC 15 / IFRS 3): PPA Goodwill, Premissas PPA, CAC, carteira de clientes (MPEEM com churn e TAB), marca e tecnologia (relief-from-royalty), não concorrência (com e sem), força de trabalho (custo de reposição), contingências, earn-out por cenários ponderados e Monte Carlo (1.000 simulações, meta mínima/teto, correção pelo CDI), WARA, conferências e classes de intangíveis
- Já saem preenchidas com o cadastro e os números do sistema; "Importar planilha do consultor" lê os resultados da versão revisada e mostra a conferência sistema × consultor (Valuation > Relatório e Pós-aquisição)
- Motor de valuation alinhado aos modelos Kinsey: desconto no meio do período e perpetuidade de Gordon com o capital de giro crescendo à taxa g; PPA usa o capital de giro normalizado no encargo dos ativos contributivos
- Validação: planilhas recalculadas sem erro de fórmula; valuation da planilha a 2,3% do sistema e intangíveis do PPA a menos de 2%

## v2.49 — 2026-11-16 · Relatórios no padrão do branding book Kinsey BR
- Cores oficiais do branding book: Navy #011F4B (capas, títulos e cabeçalhos de tabela), Acent #0473C3 (numeração de seções, filetes, destaques e demonstrações projetadas), Fog #E6E8EC (quadros de indicadores e linhas alternadas), Gray #7F7F7F (demonstrações históricas) e White; substitui o azul provisório #0070C0
- Logotipo oficial KINSEY BR (Audit / Consulting / M&A / BPO / ESG): versão branca nas capas sobre o navy e versão navy, pequena, no topo das páginas internas, respeitando a margem de segurança
- Motor de PDF passa a aceitar imagens JPEG (logotipo)
- Tipografia: textos dos PDFs em Helvetica, equivalente métrica da Arial (fonte secundária oficial para textos longos); a interface já usa Montserrat
- Gráficos mantêm as cores vivas

## v2.48 — 2026-11-16 · Histórico em cinza, projetado em azul
- Demonstrações históricas e realizadas (DRE, balanços, indicadores, EBITDA, capital de giro, endividamento, pro forma e contingências) com títulos em cinza-escuro e cabeçalhos de tabela em cinza
- Demonstrações projetadas do valuation (DRE, balanço e fluxo de caixa livre) com títulos e cabeçalhos em azul Kinsey; nas tabelas que juntam histórico e projeção, as colunas históricas (H e base) ficam em cinza e as projetadas (E) em azul, como no laudo de avaliação Kinsey
- Legenda no relatório: período histórico/realizado em cinza, projetado em azul

## v2.47 — 2026-11-16 · Cores da marca Kinsey BR nos relatórios
- Relatórios em PDF e PowerPoint com o azul Kinsey BR dos modelos oficiais: #0070C0 nas capas, títulos de seção e cabeçalhos de tabela; azul escuro #085090 nos títulos e valores; azul claro #DDEBF7 nos destaques e linhas alternadas; filete ciano #00B0F0
- Capas com a assinatura KINSEY BR · Audit | Consulting | M&A | BPO | ESG
- Gráficos mantêm as cores vivas da paleta

## v2.46 — 2026-11-16 · Demonstrações financeiras nos relatórios
- Novo bloco de demonstrações nos relatórios de Due Diligence, Análises financeiras e Valuation, depois dos sumários e gráficos (modelos Kinsey Mão Colorida e CPL Medicals):
  - DRE histórica por período com margens; balanço patrimonial (ativo e passivo) classificado em capital de giro, endividamento líquido, capex e outros; indicadores econômico-financeiros por período
  - Análise do EBITDA (reportado, ajustes e ajustado), do capital de giro líquido (reportado, potenciais ajustes, normalizado e prazos médios) e do endividamento líquido (reportado, itens equivalentes, ajustes e normalizado)
  - Ajustes da diligência com efeitos e situação; DRE e balanço pro forma (visão do capital investido) depois dos ajustes contábeis
  - Contingências à parte, fora do pro forma (mínimo, máximo e qualificado), para tratamento na negociação
- Valuation: demonstrações projetadas dos cenários moderado e otimista — DRE projetada com histórico, balanço projetado (capital investido, dívida líquida e PL) e fluxo de caixa livre com fator de desconto, valor presente, perpetuidade, EV e equity
- Resumos: quadro pro forma resumido
- Due Diligence usa os potenciais ajustes (propostos e aprovados); Análises e Valuation usam os ajustes com OK
- Linhas contábeis de "Fornecedores" mantidas nas demonstrações

## v2.45 — 2026-11-16 · Prospecção pelas intenções dos investidores
- "Prospectar para investidor": escolhe um investidor da Órbita e a tese dele (atividades, CNAEs, segmentos, UFs e regiões, faixa de faturamento dentro da política Kinsey) vira o filtro da busca no Econodata, no Lemitti e no Ramper
- Versão publicada: busca direta pelas APIs oficiais (função "prospeccao", tokens como segredos); sem token ou na versão local, critérios para filtrar na plataforma e importação do arquivo já ligada ao investidor
- Cada prospect mostra os investidores da Órbita com tese aderente (calculado sozinho) e os investidores para quem foi prospectado; filtro por investidor
- Exportar cadência para o Ramper com os prospects aderentes ao investidor e os contatos
- Listas importadas pelo dossiê do investidor também entram na Prospecção ligadas a ele

## v2.44 — 2026-11-15 · Prospecção como primeiro passo e equipe M&A/SDR
- Prospecção passa a ser o primeiro item do menu, antes da Base inicial (cadastro M&A)
- Lead quente (reunião concluída, proposta de serviços enviada ou mandato em negociação) fica "Aguardando aprovação M&A"; só um sócio ou consultor de M&A aprova, e a empresa vai sozinha para o cadastro M&A (Base inicial, Órbita, cadastro inicial e demais áreas), com a origem e o histórico
- Cadastro de prospecção com interesse (venda/mandato, serviços, captação), temperatura (frio, morno, quente) e observações; a temperatura sobe sozinha com reunião marcada ou lead quente
- Equipe M&A e SDR: cadastro de novos membros (time de M&A, sócio, novos negócios, SDR) com cargo e e-mail; os membros aparecem também nos consultores da Due Diligence, no sócio do projeto e nos relatórios
- Incluído Samuel Lima, sócio de M&A e finanças
- Regras de mérito em tela própria

## v2.43 — 2026-11-15 · Órbita com todos os níveis
- A consulta da Órbita abre com todos: targets (verde), investidores (losango azul) e parceiros/intermediadores (quadrado lilás); antes abria só com os targets
- O botão da consulta mostra a contagem por tipo (ex.: 40 targets · 62 investidores · 6 parceiros); ao escolher um investidor, a consulta passa a mostrar os targets aderentes a ele

## v2.42 — 2026-11-15 · Prospecção (contato frio) e mérito
- Nova área Prospecção no menu, depois da Base inicial: antessala do cadastro inicial para o SDR, a área de novos negócios e as listas do Econodata, do Lemitti e do Ramper; coleção própria, fora da Base inicial, da Órbita, das indicações e das análises
- Importação de listas (CSV ou Excel) com origem e responsável; prospect manual; duplicidade conferida por CNPJ e nome contra a prospecção e a base
- Histórico de abordagem (canal, resultado, quem abordou, anotação) e situação (novo, em abordagem, reunião marcada, reunião realizada, promovido, arquivado)
- Controle de quem abordou: um responsável por empresa, exclusivo por 90 dias sem contato (configurável); depois fica livre para outra pessoa assumir
- "Promover a target" só depois da reunião realizada e da confirmação da possibilidade de venda: cria o target com a origem e o histórico e abre o cadastro inicial
- Listas do Econodata/Lemitti e do Ramper importadas pelas integrações passam a entrar na Prospecção (empresas já na base continuam sendo enriquecidas)
- Origem e mérito no dossiê do target (regras provisórias até a política de M&A): originação do mandato 10% e do investidor 5% do success fee, só time de M&A, sócios e novos negócios, divididos entre os participantes; SDR 5% em serviços separados quando participa ativamente; sócios e novos negócios 15% em serviços separados ou retainers; success fee estimado pelo valuation e pelo modelo de honorários, ou informado; aprovação da divisão
- Equipe e regras de mérito editáveis (percentuais, prazo de exclusividade, pessoas e papéis: sócio, time de M&A, novos negócios, SDR)

## v2.41 — 2026-11-15 · Relatório de análises financeiras e ajustes nos relatórios
- Novo relatório de Análises financeiras (resumo e completo), com o botão "Emitir relatório" na tela: sumário executivo com leitura automática, evolução histórica, ponte do EBITDA, ajustes da Due Diligence e situação do OK, DRE reportada × ajustada, balanço e endividamento, capital de giro e prazos médios, indicadores e limitações
- Valuation completo: sem companhias comparáveis carregadas, traz a referência Kinsey de múltiplos do setor aplicada ao EBITDA ajustado e o confronto do FCD moderado e otimista com o mercado; títulos das projeções não ficam soltos no fim da página

## v2.40 — 2026-11-15 · Cores Kinsey nas telas de trabalho
- Fundo navy Kinsey (gradiente) em todas as telas de trabalho (Base inicial, Due Diligence, Análises, Valuation, Apresentação, Jurídico, Pós-aquisição); o fundo escuro do espaço fica só na Órbita
- Cartões, indicadores e campos em tons de azul Kinsey, com contraste para leitura, também no celular

## v2.39 — 2026-11-15 · WACC automático com ajuste limitado e justificado
- O WACC vem sempre calculado automaticamente pelo CAPM (beta e estrutura de capital do setor, prêmio de tamanho da base)
- O consultor pode ajustar os componentes (dívida/patrimônio, prêmio de tamanho) ou a taxa, com fundamento e justificativa obrigatória, até 3 p.p. acima ou abaixo do automático; fora disso o sistema não salva
- A tela mostra o WACC usado, o automático, a diferença em p.p., a faixa permitida e a justificativa; "Voltar ao automático" desfaz o ajuste
- WACC ajustado sem justificativa bloqueia a emissão do valuation; o relatório traz o WACC automático e o ajuste com a justificativa
- Campos de WACC saíram das premissas do otimista (o ajuste fica só na folha com justificativa)

## v2.38 — 2026-11-15 · Valuation prático: FCD e Múltiplos
- Abas curtas: Síntese, FCD, Múltiplos, Outras, Dívida líquida, Base, Relatório
- FCD e Múltiplos funcionam também sem balanços (prévia com o faturamento do cadastro e a margem de referência do setor)
- FCD abre com o resumo da apuração (data-base, exercícios, moderado e otimista), receita, EBITDA, margens bruta, EBITDA (e média histórica) e líquida, EV moderado e otimista, perpetuidade; WACC com "Alterar WACC", "Usar o calculado" e "Revisar cálculo do WACC" (componentes do CAPM, D/E, prêmio de tamanho)
- Múltiplos abre com os múltiplos apurados por grupo (mesmo segmento, semelhantes e todos): EV/EBITDA, EV/Receita, P/L e margem; EV pela mediana e pela faixa; sem as fontes na tela (as fontes saem nos relatórios); referência Kinsey do setor enquanto não há comparáveis carregados
- Confronto com o mercado: múltiplo implícito do FCD moderado, do otimista e da proposta frente à faixa de mercado, com alerta ao consultor quando o moderado está muito fora (revisar WACC, margem, crescimento, capex, giro e perpetuidade)
- Otimista: novos negócios com a origem da informação (sócios, administração, estudo de viabilidade, contrato, operação em funcionamento) e a comprovação; margem acima da histórica exige justificativa

## v2.37 — 2026-11-15 · Declinados fora da Órbita, com consulta e retomada
- Órbita: declinados não aparecem mais no globo nem na faixa de empresas (só se forem buscados e selecionados); a contagem da consulta considera apenas os ativos; legenda sem "Declinado"
- Base inicial > Mandatos e standby: botão "Declinados (n)" abre a consulta com busca por nome, CNPJ, segmento ou motivo, mostrando o tipo, o motivo do declínio e o histórico de retomadas
- Retomar: escolhe etapa (mapeada, abordada, reunião ou NDA), temperatura e o motivo da retomada; a empresa volta como target ativo e o declínio anterior fica no histórico
- Dossiê de empresa declinada mostra o aviso com o motivo e o botão Retomar

## v2.36 — 2026-11-15 · Due Diligence com base no cadastro e no workbook
- Due Diligence não importa mais balancete: os balancetes vêm do cadastro inicial; o botão do topo passa a ser "Cadastro do projeto" (proposta à parte, com informações adicionais)
- Visão geral mostra o quadro "Cadastro do projeto" com tudo o que veio do cadastro inicial (CNPJ, razão social, CNAE, cidade/UF, segmento, regime, due diligence e diligência jurídica contratadas, períodos, data-base, sócio, mandato e balancetes com a origem)
- Sem workbook: due diligence prévia automática sobre os balancetes do cadastro; sem balanços, aviso de aguardando e análise preliminar
- Workbook do auditor prevalece: abas "Balancete AAAA-MM" são lidas e substituem os balancetes do cadastro (que ficam guardados), mantendo os grupos de conta; o cartão indica a base da due diligence (workbook ou balancetes do cadastro)
- Planilha modelo já leva os balancetes do cadastro em abas próprias para o auditor revisar e devolver

## v2.35 — 2026-11-15 · Análise preliminar automática sem balanços
- Análises financeiras, Valuation e Pós-aquisição não pedem mais para importar balancete: target sem balanços abre com a análise preliminar calculada pelo sistema (faturamento do cadastro, mapa ou Econodata; margem EBITDA e múltiplo de referência do setor pelas companhias comparáveis ou pela referência Kinsey; EBITDA estimado; enterprise value indicativo com desconto de liquidez; política; situação do pedido de balanços)
- Botão para pedir ou reenviar os balanços ao target; a análise completa entra sozinha quando os balanços chegam pelo cadastro do projeto
- A Due Diligence segue com a importação da versão revisada durante os trabalhos

## v2.34 — 2026-11-15 · Planilha modelo do workbook de Due Diligence
- Due Diligence > Visão geral: "Exportar planilha modelo" ao lado de "Importar workbook"; o Excel já vem com o cadastro do cliente (razão social, CNPJ, CNAE, cidade, segmento, regime, data-base, períodos contratados, diligência jurídica, sócio, consultores e sócios da Receita), o resumo dos balancetes, os procedimentos do sistema com o resultado automático e as sugestões de ajustes e achados
- Abas de preenchimento (Ajustes, Contingências, Conferências, Pontos) com os cabeçalhos que a importação reconhece; abas informativas não são importadas, sem duplicar o que o sistema já tem
- Modelo provisório, a ser substituído pelo modelo de workbook da Kinsey
- Segmento: CNAE da Receita prevalece sobre o texto do mapa (ex.: terceirização de mão de obra em Serviços, administradoras de benefícios em Saúde); "folha de pagamento" e "recursos humanos" passam a ser Serviços

## v2.33 — 2026-11-15 · Órbita com nomes curtos e legenda por tipo
- Rótulos da Órbita e da faixa de empresas sem o nível (N1, N2, N3) e só com o nome fantasia ou o primeiro nome (ex.: Ruplast, Agrolave, Fiedler, All Care, Ivory Serviços); o nome completo fica no dossiê
- Tipo pela cor e pelo formato: target (círculo verde), investidor (losango azul), intermediador (quadrado roxo), declinado (cinza); legenda compacta visível também no celular
- Núcleo: gancho ORB_ROTULO para o rótulo dos pontos e da faixa; a faixa usa a cor do tipo (ORB_COR)

## v2.32 — 2026-11-15 · Cadastro do projeto preenchido automaticamente
- Ao informar o CNPJ, a Receita preenche razão social, cidade, UF e segmento (pelo CNAE da atividade principal); ao abrir um projeto com CNPJ ainda não consultado, a consulta roda sozinha
- Novo campo no topo do cadastro: anexar o cartão CNPJ, o contrato social ou a ficha da Junta; o sistema lê e preenche CNPJ, razão social, cidade, UF e segmento na hora, e leva sócios, quotas e cláusulas para a diligência jurídica
- Sem a Receita (prévia ou serviço fora do ar), os dados do cartão CNPJ ficam gravados no cadastro; a consulta à Receita é refeita depois
- Segmento pelo CNAE (agro, alimentos, industrial, energia, construção, varejo, logística, tecnologia, educação, saúde, serviços) no lugar do texto do mapa quando há CNAE

## v2.31 — 2026-11-15 · Ligação investidor × target só com mesma atividade e porte compatível
- Atividade: subsetores (plásticos e embalagens, planos de saúde e benefícios, medicamentos, hospitais, lavanderia, terceirização, química, metalurgia, papel, logística, tecnologia e outros) pelo texto do mapa, CNAE, descrição e linhas de negócio; estratégico precisa atuar no mesmo subsetor; fundo ou private equity precisa ter o subsetor, o CNAE ou o setor na tese; frases negativas da tese ("não é foco") são ignoradas
- Porte: estratégico com faturamento ≥ 3× o do target ou capacidade ≥ 1,5× o valuation; fundo com ticket ou capacidade ≥ valuation (ou patrimônio ≥ 5×); valuation pela expectativa da administração, pelo valuation do sistema ou estimado pelo faturamento
- Investidor sem porte informado não é ligado automaticamente: aparece em "a qualificar" no target; dossiê com os campos de porte (target: faturamento e valuation esperado pela administração; investidor: faturamento, patrimônio e ticket máximo)
- Vale para o cartão e o painel de indicações, os investidores sugeridos do dossiê e a consulta de investidores prováveis; indicação manual continua livre
- Correção do classificador de segmento do mapa ("laminados planos" era lido como planos de saúde) e ajuste automático dos registros já importados
- Desempenho: cálculos de matching e porte guardados por versão do registro (a Base inicial deixa de recalcular o valuation de cada par)

## v2.30 — 2026-11-15 · Workbooks de diligência e relatório de DD com impacto na negociação
- Workbook de Due Diligence (Excel do auditor): leitura de todas as abas pelos cabeçalhos (ajustes de EBITDA, dívida, capital de giro, PL e lucro; exposições com mínimo, máximo e avaliação; conferências; pontos e recomendações); ajustes vão para as Análises, exposições para a aba Exposições; reimportar substitui a versão anterior
- Due diligence prévia (balancetes e informações do sistema) até o workbook; depois, relatório completo identificado com o arquivo do auditor
- Relatório completo de DD: painel executivo, mapa de risco por área, red flags por gravidade, impacto na negociação (equity pelo EBITDA reportado → ajuste × múltiplo, itens de dívida, retenção, indenização, capital de giro de referência) com gráfico, proteções recomendadas para o SPA e anexos de conferências e pontos do workbook; o resumo também traz o impacto na negociação
- Diligência jurídica por setor: biblioteca de riscos setoriais (saúde, terceirização de mão de obra, indústria, alimentos, varejo, tecnologia, logística, construção, agro, educação, energia, financeiro); perguntas do setor no questionário; workbook jurídico gerado pelo sistema (questionário, documentos, contratos, processos e matriz de riscos) e importado de volta; matriz de riscos do setor no relatório jurídico (resumo e completo)
- Gráficos: sinal negativo correto nos valores

## v2.29 — 2026-11-15 · Mandato com entrada única, substituição e aditivos
- O mandato entra pelo cadastro do projeto, pela aba M&A do dossiê ou pelo Jurídico: é sempre o mesmo registro, com leitura e análise automáticas
- Sem duplicidade: o mesmo documento importado de novo é ignorado; o target tem um só mandato no Jurídico
- Substituição: minuta não assinada → mandato assinado (ou minuta mais nova), com o histórico de versões; mandato assinado só é trocado depois do vencimento ou da rescisão; minuta não substitui mandato assinado
- Aditivo, aditamento ou renovação: anexado ao mandato, atualiza só as condições alteradas (success fee, prazo, prazo final na renovação) e encerra o pedido de renovação
- Jurídico mostra o mandato do target em consulta (situação, assinatura, prazo final, aditivos, versões anteriores e alerta de vencimento)

## v2.28 — 2026-11-15 · Vigência do mandato e standby de targets
- Prazo final do mandato no dossiê (assinatura + prazo, ou data informada), com os dias restantes; a 60 dias do fim, bandeira vermelha "Mandato prestes a vencer · necessidade de renovação"; vencido, pedido de renovação (registrado em Interações); alertas também no cartão do target e na Base inicial
- Standby: o target sai do globo, da faixa, das listas das áreas e das indicações, sem apagar nada; reativação a qualquer momento
- Regras: mandato assinado e vigente não vai para standby (só com a rescisão registrada, com data, motivo e documento, ou com o mandato vencido, conferido pelo sistema); frio vai direto, com motivo; morno só depois do questionário (contato recente, NDA, interesse em vender ou investidor em conversa impedem); quente só com o prazo do mandato perdido, e o sistema solicita a renovação
- Sugestões automáticas: frios sem mandato, sem NDA e com menor faturamento, com opção de colocar todos em standby

## v2.27 — 2026-11-15 · Versões dos relatórios e teaser pós-NDA completo
- Due diligence, diligência jurídica, valuation e PPA: sempre perguntam "Resumo para apresentação" ou "Relatório completo"
- Teaser com duas versões fixas: antes do NDA (destaques positivos, sem identificar a empresa) e depois do NDA (tudo); a escolha resumo/completo deixa de aparecer no teaser
- Pós-NDA ampliado: due diligence e ajustes validados (tabela e ponte do EBITDA), exposições fiscais, trabalhistas e previdenciárias, diligência jurídica (processos, pontos de atenção e encaminhamento no contrato), produtos e serviços, site e material institucional

## v2.26 — 2026-11-15 · Diligência jurídica automática
- Contrato social, última alteração, ficha da Junta ou cartão CNPJ anexados no cadastro do projeto ou no Jurídico são lidos: sócios e quotas, capital, administração, registro na Junta, cláusulas de preferência, tag/drag along, lock-up, ônus sobre quotas, procuradores, filiais, participações e espólio; o CNPJ lido completa o cadastro e dispara as consultas
- Questionário jurídico respondido pelo sistema com a fonte: documento societário, QSA da Receita (com aviso de divergência), contratos analisados (mudança de controle, exclusividade, não concorrência, multas, garantias, dívida), processos, CND e PJ da due diligence, investigação (CEIS/CNEP, PEP, IBAMA) e licenças exigidas pelo CNAE
- O advogado complementa: resposta ou observação à mão prevalece sobre a automática
- Consulta de notícias dos sócios do target (versão publicada) alimenta a mídia negativa da investigação

## v2.25 — 2026-11-15 · Target em consulta único em todas as áreas
- A empresa escolhida na busca da Órbita (ou na faixa, no globo, no dossiê) vira o target em consulta de Due Diligence, Análises financeiras, Valuation, Apresentação, Jurídico e Pós-aquisição
- Trocar em qualquer área (Pasta de análise · Trocar, ou a faixa "Em consulta" com busca por nome, codinome ou CNPJ) vale para todas; a escolha fica guardada no aparelho

## v2.24 — 2026-11-15 · Investidores prováveis do target e prospecção no mercado
- No dossiê do target (aba M&A): lista de investidores prováveis com a situação do contato (a contatar, contatado, interessado, NDA enviado, NDA assinado, sem interesse) e com quem falou
- "Você quer consultar prováveis investidores para este target?": consulta a base Kinsey (tese, aquisições recentes), o mercado (notícias de aquisições no setor por private equity, fundos e estratégicos, com o comprador extraído) e as bases Econodata, Ramper e Lemitti (empresas maiores do mesmo CNAE, com sócios e decisores)
- Resultado resumido com orientação de contato para o consultor ou o SDR, botão para incluir cada um como provável (cria o N1 quando não existe) e PDF interno com as informações e os contatos
- Função investidoresProvaveis no Firebase (notícias e APIs das bases); a versão local usa a base, as notícias guardadas e as listas importadas
- Indicações do sistema: cartão e painel legíveis no celular (linhas empilhadas) e motivos sem repetição

## v2.23 — 2026-11-15 · Investigação do target preenchida automaticamente
- A aba Investigação abre respondida pelo sistema, sem clique: situação na Receita, listas oficiais (CEIS/CNEP, MTE, IBAMA), mídia negativa nas notícias, CND e tributos ou encargos em atraso da due diligence, exposições registradas e processos da diligência jurídica, sempre com fonte e data
- As respostas entram pelo motor automático do núcleo (gancho EXT_RESPINV): só substituem o que estava inconclusivo e o que o analista marca à mão prevalece
- Target sem CNPJ (comum no mapa): campo na própria aba para informar e consultar na hora; itens sem fonte automática mostram o link da consulta manual (protestos, PEP, sanções, tribunais)

## v2.22 — 2026-11-15 · Política de abordagem: faturamento de R$ 15 milhões a R$ 10 bilhões
- Política Kinsey passa a ser uma faixa: faturamento anual de R$ 15 mi a R$ 10 bi (e valuation a partir de R$ 15 mi); acima de R$ 10 bi o target fica fora da política, com o motivo
- Vale para o cartão e o dossiê do target, o filtro da Órbita, as importações do Econodata, Lemitti e Ramper, as indicações e os critérios de prospecção

## v2.21 — 2026-11-15 · Relatórios com gráficos (resumo ou completo), teaser robusto, indicações e prospecção
- Todas as áreas emitem "Resumo para apresentação" ou "Relatório completo": due diligence, valuation, diligência jurídica, PPA e teaser (one-pager ou completo)
- Gráficos vetoriais nos PDFs, com todos os valores escritos: rosca (alocação do PPA, exposições por área, processos por prognóstico), cascata (ponte do EBITDA, EV → equity, dívida líquida, PL → consideração), barras horizontais (exposições, comparáveis com o múltiplo do target, WARA × WACC, custo de capital), colunas com linha de margem e mapa de calor da sensibilidade do EV ao WACC
- Teaser na estrutura Kinsey: capa, sumário executivo, companhia, operações, portfólio, destaques financeiros (evolução com margem), tese, setor e mercado (comparáveis), transação e próximos passos; nome-código automático e números arredondados antes do NDA
- Teaser: importação do release, apresentação institucional ou folder (PDF, PPTX, DOCX) com extração da descrição, números e destaques; leitura do site da empresa (página inicial e páginas internas) na versão publicada
- Indicações do sistema: principais targets para cada investidor e investidores para cada target (tese, o que compra, política, temperatura e capacidade), com aquisições recentes e, para investidores internacionais, notícias em inglês e movimentos no Brasil; indicar com um clique e lista para cadência no Ramper
- Prospecção pelas APIs oficiais do Econodata, Ramper e Lemitti (versão publicada, token no Secret Manager, endereço e campos em config/integracoes); sem API, critérios da tese para filtrar e importar o arquivo exportado
- Celular: tipografia padronizada (títulos, indicadores em 2 colunas, tabelas e botões menores), sem zoom nos campos

## v2.20 — 2026-11-15 · Base dos cálculos em Excel, exposições e relatório de due diligence no padrão Kinsey
- PPA: "Base dos cálculos (Excel)" com 15 abas (resumo, premissas, consideração, carteira de clientes ano a ano, perda de clientes, encargos contributivos, marca, tecnologia, não concorrência, força de trabalho, WARA, amortização, sensibilidade, impairment e checagens), gerada sem bibliotecas externas
- PPA: perda de clientes calculada pela base de clientes (receita por cliente e ano), por faixa (10% maiores, 40% seguintes, 50% menores), com média ponderada pela receita usada no MPEEM
- PPA: sensibilidade do ágio e da carteira (prêmio × perda de clientes) e teste de recuperabilidade do ágio (CPC 01), na tela, no PDF e no Excel
- Cadastro do projeto: diligência jurídica (Kinsey, assessores do cliente ou não), período contratado contábil e financeiro (exercícios + LTM) e fiscal, trabalhista e previdenciário (padrão 5 anos); balanços dos últimos 5 exercícios importados uma única vez no cadastro
- Análises, valuation, apresentação e PPA não pedem mais balancete: apontam para o cadastro do projeto; só a due diligence importa a versão revisada durante os trabalhos, guardando a original
- Due diligence: aba Exposições com principal por ano do fato gerador, juros Selic, cenários mínimo (multa de 20%), máximo (75%) e qualificado (150%), avaliação de risco, decadência de 5 anos e sugestões a partir dos achados
- Relatório de due diligence na estrutura Kinsey: mensagem a pessoas não autorizadas, carta, objetivo e limitações, índice, sumário das exposições, decadência, grupo econômico e quadro societário, balanço reclassificado, EBITDA reportado e ajustado, capital de giro, dívida líquida, aspectos tributários e trabalhistas, pontos e recomendações e equipe
- Base de modelos aceita relatórios de due diligence, workbooks de diligência e propostas de serviços

## v2.19 — 2026-11-15 · PPA avançado, checagens Kinsey e revisão automática de laudos
- PPA (CPC 15 / IFRS 3) refeito com as técnicas de laudo: consideração transferida com parcelas diferidas a valor presente (Kd) e earn-out a valor justo (probabilidade × VP no WACC)
- Carteira de clientes pelo MPEEM com encargos de ativos contributivos: capital de giro (Selic LP + spread, líquido), imobilizado (Kd), força de trabalho (WACC), não concorrência e marca/tecnologia pelo royalty; vida útil calculada até 90% do valor
- Marca e tecnologia por relief-from-royalty (marca com vida definida ou indefinida; tecnologia com obsolescência), não concorrência pelo método com e sem (probabilidade de competir × receita exposta), força de trabalho pela abordagem de custo (fica no ágio)
- TAB calculado por fórmula para cada vida útil e alíquota, com opção de desligar; alíquota única em todo o laudo
- Reconciliação WARA × WACC com o retorno implícito do ágio, que precisa ser o maior; tabela de amortização dos intangíveis e IR diferido; compra vantajosa sinalizada
- Checagens automáticas a partir dos checklists Kinsey de valuation e PPA (data, controle, regime e alíquota, ágio, vidas úteis, royalty × margem, imobilizado, contingências, preço diferido, histórico)
- Revisão automática de laudos e modelos recebidos (PDF, DOCX, PPTX): datas divergentes, codinomes diferentes, anos projetados com rótulo errado, regime × alíquota, ágio com retorno menor que os intangíveis, nomes de outras empresas e marcações não preenchidas
- PDF do PPA na estrutura de laudo: sumário, escopo e normas, transação, tangíveis, intangíveis, fluxo do lucro excedente, WARA, amortização e checagens
- Leitura do mandato: retainer em parcelas mensais, prazo, cauda contada do término, bônus de desempenho, tributos por fora ou incluídos e situação (minuta, assinatura eletrônica ou fecho do contrato, com aviso para confirmar)

## v2.18 — 2026-11-15 · Política de abordagem e fontes de prospecção (Econodata, Lemitti, Ramper)
- Política Kinsey: empresas com faturamento anual ou valuation abaixo de R$ 15 milhões ficam fora da abordagem; o target mostra "dentro", "fora" ou "sem dado" no cartão e no dossiê, a consulta da Órbita filtra por política e as importações deixam os fora da política de fora, salvo escolha
- Leitura de faturamento em texto ("50MM", "R$ 500 milhões", "de 30 a 90 milhões", "R$ 1,2 bi")
- Importação de listas exportadas do Econodata (empresas, CNAE, faturamento, funcionários, sócios, decisores e e-mails), do Lemitti (celulares dos sócios) e do Ramper: enriquece quem já está na base pelo CNPJ e inclui os novos como prospecção, com consultas automáticas e opção de ligar a um investidor
- Dossiê do investidor: "Importar targets do Econodata para este investidor" e lista de critérios para a prospecção
- Dossiê do target: sócios, decisores, cargos, e-mails, celulares, funcionários e faturamento das fontes, para uso interno do M&A (não entram em materiais antes do NDA)
- Nenhuma senha de serviço externo é guardada no sistema; ligação direta só por token de API oficial, como segredo do Firebase

## v2.17 — 2026-11-15 · Cadastro principal do projeto, painéis e Ramper
- Cadastro principal do projeto na Base inicial ("+ Novo projeto"): target pelo CNPJ (consultas automáticas), nome-código, lado; equipe Kinsey (sócio do projeto, sócio que trouxe o mandato, sócio que trouxe o investidor), parceiro N2 e investidores (inclusive novo); mandato (situação e anexo em PDF ou Word, lido e enviado ao Jurídico); due diligence pela Kinsey ou self due, com 2, 3 ou 5 exercícios e os balanços ou balancetes anexados já importados (análise prévia automática); valuation pela Kinsey e data-base, que já preenche o Valuation; informações iniciais
- Política de honorários Kinsey como padrão: 6% de success fee e retainer negociável, usualmente devido após a apresentação do NDA com investidor
- Base de due diligence para envio: pedido de documentos dos exercícios definidos (demonstrações, balancetes e documentos da diligência) para copiar, com envio do questionário pelo portal e registro do envio
- Painel do projeto no dossiê do target (N3): equipe, mandato e fee, due diligence (exercícios recebidos, achados e ajustes sem OK), valuation prévio (FCD e múltiplos), Jurídico, investidores, próximos passos e atalhos para cada área
- Painel de novos negócios no dossiê do investidor (N1): o que compra, região, ticket, targets da base que ele compra e lista de prospecção para o Ramper
- Ramper: importar a lista exportada do Ramper (novos targets como prospecção, com consultas automáticas dos CNPJs) e exportar a base para as cadências; ligação direta pela API do Ramper quando houver token (segredo do Firebase, sem senha no sistema)
- Balancete em PDF com tabela de contas legível também é aceito na importação

## v2.16 — 2026-11-15 · Busca por empresa ou CNPJ na Órbita
- Campo de busca logo abaixo do cartão da empresa: encontra na base por nome, razão social, nome-código ou CNPJ (parcial), com os targets primeiro; ao escolher, o mapa vai até a empresa e abre o cartão (investidor abre no modo "o que ele compra")
- CNPJ completo fora da base: oferece cadastrar na Base inicial, já com a consulta à Receita iniciada

## v2.15 — 2026-11-15 · Preenchimento automático pelos documentos
- Balancetes preenchem sozinhos os dados do target: receita líquida, EBITDA normalizado (com os ajustes que já têm OK), dívida líquida e ano do último exercício, a data-base do valuation e o regime tributário (lucro real quando o IR e a CSLL ficam entre 20% e 45% do lucro antes dos impostos; Simples pela Receita)
- Consulta do CNPJ preenche cidade, UF, CNAE, segmento (pelo CNAE) e ano de fundação, quando vazios
- Mandato importado (PDF ou Word) na aba M&A do dossiê: o sistema lê situação (assinado, em negociação ou enviado), success fee (com a divisão entre co-contratados), retainer, exclusividade, prazo, cauda, mínimo, participação e data de assinatura, mostra o que leu para confirmar, preenche o mandato e registra o documento no Jurídico (Contratos e pareceres)
- Mandato já registrado no Jurídico com texto também preenche os campos vazios do mandato; mapa que dizia "assinado" sem data é corrigido pelo documento
- NDA importado: registra o documento, se há assinatura eletrônica, prazo, multa e cláusula de não abordagem, para validação do Jurídico
- O que o consultor salva à mão prevalece sobre o preenchimento automático

## v2.14 — 2026-11-15 · Cartão do target com valuation
- Cartão do target na Órbita mais compacto (menos espaço, botões menores e, no celular, só as linhas principais)
- O cartão mostra o valuation moderado pelo fluxo de caixa descontado e o valuation por múltiplos (EV/EBITDA), com o equity de cada um; "preliminar" quando o histórico ainda não atinge o mínimo; sem balancete, usa o EBITDA do cadastro × múltiplo do segmento

## v2.13 — 2026-11-15 · Pré-due diligence pelos pronunciamentos do CPC e equipe Kinsey
- Pré-ajustes automáticos para avaliação do auditor: gastos com natureza de imobilizado lançados no resultado (CPC 27, itens 7, 12, 16 e 17; CPC 23), com estimativa de ativação e alerta para manutenção que pode ser reforma; gastos de implantação de nova unidade (CPC 27, item 19; CPC 04, item 69: não ativáveis, mas fora do EBITDA normalizado); despesas que cresceram acima da receita frente ao exercício anterior (revisão analítica)
- Projeto de expansão na Due Diligence (ex.: nova distribuidora): o consultor informa a parte ativável e a pré-operacional e o sistema gera os dois pré-ajustes (ativação e depreciação, normalização do EBITDA), que seguem para o OK do auditor
- Terceirização e pejotização: serviços tomados, comissões e ajudas de custo comparados com a folha
- Itens não recorrentes passam a ajustar também o lucro (líquido de 34%), o que corrige o método P/L
- Classificação do balancete: pró-labore com hífen ou espaços, "capital giro" sem "de", juros e multas ativas como receita financeira; "clientes diversos" e "fornecedores diversos" deixam de ser tratados como contas transitórias; perdas e ganhos na venda de imobilizado e mão de obra não são lidos como investimento
- Importador do mapa da Kinsey aceita a aba "Investidores" (no lugar de "Compradoras") e a coluna Econodata
- Equipe de M&A da Kinsey (Newton KA Oliveira, Juçara Haverot, Monica Flissak e Camilla Pazzini) como opções nos responsáveis pelas áreas da diligência, nos OKs dos ajustes e no advogado da diligência jurídica

## v2.12 — 2026-11-15 · Honorários pela condição própria do mandato
- Quando o mandato traz um percentual único sobre o valor da transação (ex.: 6%, dividido entre parceiro e Kinsey), a estimativa de honorários usa essa condição, sem retainer e sem mínimo quando o mandato diz, e reparte o success fee com o parceiro (N2) pelo acordo dele
- Mandato não assinado aparece indicado na estimativa
- Sem valuation nem LOI, a estimativa usa o valor estimado do target (EBITDA ou faturamento × múltiplo do segmento)

## v2.11 — 2026-11-15 · Órbita: consulta no painel lateral
- O globo fica livre: no lugar dos seletores, um botão discreto "Consulta" no canto mostra o que está no mapa (ex.: "7 targets · que Alsco Uniformes compra") e quantos filtros estão ativos
- Ao tocar, abre um painel lateral com a consulta: tipo (targets N3, investidores N1, intermediadores e parceiros N2 ou todos), o que o investidor compra, segmento, CNAE cadastrado (divisão ou atividade), região, estado, cidade e temperatura do mapa, com a contagem de cada opção, o total e a lista das empresas encontradas (tocar leva ao ponto no mapa)
- "Limpar" volta ao padrão (só os targets); "Ver no mapa" fecha o painel

## v2.10 — 2026-11-15 · Pastas de análise recolhidas
- Due Diligence, Análises financeiras, Valuation, Apresentação, Pós-aquisição e Jurídico: a pasta de análise fica recolhida, mostrando só o target escolhido; a lista de targets abre ao tocar em "Trocar" (com filtro quando a lista é longa) e fecha ao escolher
- O conteúdo da análise passa a ocupar a largura toda, no computador e no celular
- No celular, o topo dessas telas fica curto: sem o texto descritivo e com as abas em uma linha com rolagem

## v2.9 — 2026-11-14 · Órbita por investidor: o mapa mostra só os targets (N3)
- O mapa mostra apenas os targets vendedores (N3); investidores e intermediadores não poluem mais o globo, e os nomes não se sobrepõem ao aproximar
- Escolha do investidor (N1) no topo da Órbita: o mapa passa a mostrar só os N3 que ele compra, ligados a ele por linhas, com o total e o critério ("7 targets que Alsco Uniformes compra · lavanderia")
- O que o investidor compra vem do cadastro: atividades (ex.: lavanderia industrial; soja, milho, fertilizantes), CNAEs, CNPJs de targets específicos, estados, cidades e regiões; também valem as ligações do mapa da Kinsey e o texto da tese importado da planilha
- Modo consulta (sem investidor escolhido): todos os targets, com filtro por segmento e por estado, para o N2 ou um investidor consultar N3
- "Ver na órbita" de um investidor abre o mapa já no modo dele; as condições de compra do dossiê do N1 usam os mesmos critérios

## v2.8 — 2026-11-14 · KinseyTec – M&A: Base inicial, consultas automáticas e dossiês do N1 e do N3
- Nome do sistema: KinseyTec – M&A, um sistema da KinseyTec, empresa do grupo KinseyBR (a Kinsey Capital segue como intermediador N2 e emissora dos relatórios)
- Base inicial como primeiro item do menu: cadastro geral de investidores e compradores (N1), intermediadores e parceiros (N2) e targets vendedores (N3); sem a análise prévia solta na Órbita, toda empresa entra pelo cadastro
- Com o CNPJ, consultas automáticas: Receita Federal (cadastro, atividade, capital e sócios, que preenchem o cadastro), listas oficiais (CEIS, CNEP, Cadastro de Empregadores e IBAMA), CVM (companhia aberta), B3 (código, cotação e valor de mercado), demonstrações da CVM, notícias e mercado (Ibovespa, Selic, IPCA e dólar); certidões que exigem verificação de segurança ficam como atalhos para o site de cada órgão
- Nova função na versão publicada (consultarEmpresa): roda sozinha ao gravar o CNPJ ou o nome de um N1 ou N3 e pelo botão "Atualizar agora"; comparáveis da CVM passam a guardar CNPJ, caixa e dívida; mercado passa a trazer o Ibovespa (também na barra de indicadores)
- Dossiê do investidor (N1): consultas, tese, condições de compra (ticket e capacidade financeira: capital disponível, ou até 3,0x o EBITDA menos a dívida líquida) com cada target ligado ou aderente marcado como "Tem condições", "No limite" ou "Acima da capacidade", e últimas aquisições e notícias
- Dossiê do target (N3), mais completo: consultas e certidões, números e valor estimado (valuation ou EBITDA × múltiplo do segmento), risco, situação da diligência, compradores ligados com as condições de compra de cada um e notícias
- Dossiês em PDF (uso interno); item Evidências e o botão "+ Evidência" retirados

## v2.7 — 2026-11-14 · M&A no celular: Órbita livre e dossiê compacto
- Órbita no celular: o globo aparece inteiro, sem empresa aberta por cima; busca no topo, filtros por nível em uma linha, sem textos técnicos sobre o globo; o menu fica em uma linha com rolagem lateral
- Faixa de empresas com os targets (N3) primeiro; ao tocar, cartão curto (local, nível, risco, etapa, mandato) com "Abrir dossiê" sempre visível
- Dossiê compacto: título curto, resumo do target logo abaixo (risco, segmento, temperatura, etapa, mandato e próximo passo) e abas em uma linha com rolagem; no computador também ganha o resumo
- A Órbita deixa de abrir automaticamente uma empresa ao carregar (também no computador)
- Teste local com ajuste de tela para celular

## v2.6 — 2026-11-14 · Valuation: EBITDA apurado × múltiplos de mercado, sempre
- Comparativo fixo no Valuation (Síntese e Múltiplos de mercado), no relatório em PDF e no PowerPoint: EBITDA do target pela base contábil (balancete, sem ajustes) e pela base financeira (ajustes da Due Diligence com OK no valuation; também com OK só nas análises e a média ajustada dos exercícios) frente ao EV/EBITDA de companhias do mesmo segmento e de segmentos semelhantes, e às transações comparáveis
- Para cada EBITDA: enterprise value pela mediana do mesmo segmento e dos semelhantes, faixa p25 a p75 e equity, com desconto de liquidez de empresa fechada
- Múltiplo implícito do FCD moderado, do FCD otimista, do meio da faixa moderada e da proposta (LOI, MOU ou SPA, quando houver) sobre o EBITDA contábil e o ajustado, com a posição frente ao mercado
- Novos avisos: sem comparável do mesmo segmento (usa semelhantes), EBITDA ajustado mais de 20% diferente do contábil e proposta fora da faixa de mercado

## v2.5 — 2026-11-14 · M&A: base simplificada, mapa da Kinsey e risco só do target (N3)
- Importador do mapa de M&A da Kinsey em Excel com várias abas: vendedoras viram targets (N3), compradoras viram investidores (N1), assessorias e parcerias viram intermediadores (N2); blocos comprador × vendedor viram as ligações da Órbita; temperatura, mandato, faturamento, contato, site, observações e fichas ficam na "Situação no mapa" de cada empresa
- CNPJs das ligações conferidos na Receita pela semelhança do nome: CNPJ deslocado para a empresa vizinha é reatribuído à empresa certa, e CNPJ de outra empresa é rejeitado com aviso
- Risco sempre do vendedor: só os targets (N3) têm matriz de risco, investigação, NDA, questionário, documentos e diligência; investidores (N1) e intermediadores (N2) ficam com cadastro simples (Dados e M&A); o target fica "Em avaliação" até haver dado real
- Base M&A enxuta: abas Targets, Investidores, Intermediadores e Pipeline, com busca, filtros por temperatura e segmento, etapa, mandato, compradores ligados, último contato e próximo passo
- Menu simplificado: Órbita, Base M&A, Due Diligence, Análises financeiras, Valuation, Apresentação, Jurídico e Pós-aquisição; sem Evidências e Relatório soltos no menu
- Exemplo de demonstração reduzido ao Projeto Ipê; os dados reais do mapa não ficam no repositório nem na publicação, só no teste local entregue à Kinsey

## v2.4 — 2026-11-14 · M&A: diligência jurídica no Jurídico, globo só na tela principal
- Diligência jurídica dentro do Jurídico (sai da Due Diligence): o Jurídico passa a ter abas — Diligência jurídica (targets, questionário numerado, contratos dos últimos 3 a 5 anos, processos e contingências, evidências, relatório, procedimentos automáticos J-01 a J-04 e ajustes jurídicos), NDAs, mandatos e modelos, Honorários, e Contratos e pareceres
- Os ajustes jurídicos (ex.: contingências prováveis não provisionadas) continuam no fluxo de OK do consultor nas Análises financeiras e no Valuation
- Globo só na tela principal (Órbita), para ligar os pontos da rede: investidor (N1) → intermediador ou Kinsey Capital (N2) → target (N3); ao selecionar um ponto, a cadeia inteira fica em destaque; sem o ponto de "cliente contratante"
- Pastas de análise (Análises financeiras, Valuation, Apresentação, Pós-aquisição, Jurídico) sem globo: o mini globo virou o emblema que identifica cada pasta, com a lista dos targets
- Exemplo da cadeia informada pela Kinsey no teste local: Elis / Lavevras (N1) → Kinsey Capital (N2) → ServBrasil (N3), com local provisório até o CNPJ

## v2.3.1 — 2026-11-14 · Valuation: dívida líquida automática e equity value em todos os métodos
- Dívida líquida automática pelo balancete da data-base: empréstimos e financiamentos de curto e longo prazo, caixa e aplicações, parcelamentos tributários, mútuos com sócios e provisões para contingências; cada valor editável pelo consultor (com volta ao valor do balancete) e cada item pode ser excluído
- Ajustes de dívida da Due Diligence entram com o OK no valuation (pendentes aparecem, sem somar); complementos do consultor com tipo, valor base, ponderação e justificativa (contingências prováveis e possíveis, passivos trabalhistas e tributários, earn-out, dividendos e JCP, arrendamentos, mútuos, vencidos); botão para trazer as contingências possíveis da diligência jurídica; caixa mínimo operacional opcional
- Nova aba "Dívida líquida · EV → Equity" com a ponte do enterprise value ao equity value; síntese com enterprise value e equity value (líquido de dívidas) por método, em tabela e em dois gráficos de faixas; múltiplos, transações e P/L com EV e equity; relatório de valuation (PDF e PowerPoint) e apresentação pós-NDA com a ponte e o equity
- A mesma dívida líquida ajustada alimenta FCD, múltiplos, outras avaliações, PPA, matching e honorários

## v2.3 — 2026-11-14 · M&A: diligência jurídica, honorários, matching, buy-side e mapa da Kinsey
- Termos do M&A em todas as telas, PDFs e PowerPoints: sem "fornecedores"; N1 investidores, N2 intermediadores e parceiros, N3 targets (vendedores), Kinsey Capital no lugar de "cliente contratante", Base M&A no lugar de "cadeia"
- Diligência jurídica como área da Due Diligence: questionário inicial de 40 pontos (societário, contratos, endividamento, trabalhista, tributário, cível e consumidor, imobiliário, ambiental e regulatório, propriedade intelectual, compliance, LGPD e seguros) com documento esperado e evidência por resposta; inventário de contratos dos últimos 3 ou 5 anos e vigentes, com leitura automática de mudança de controle, exclusividade, não concorrência, multa, garantias, cessão vedada e renovação automática; processos e matriz de contingências (provável, possível, remota); evidências jurídicas; recomendações para o contrato conforme o lado da Kinsey; relatório em PDF com o advogado responsável
- Procedimentos jurídicos automáticos (J-01 a J-04): provisões × processos prováveis (gera ajuste de dívida sujeito ao OK do consultor), depósitos judiciais, contratos com mudança de controle e questionário; respostas de risco entram na matriz de risco do target; painel da diligência jurídica dos targets no Jurídico
- Modelo de honorários Kinsey no Jurídico: retainer mensal, success fee escalonado por faixa do valor da operação, mínimo, abatimento do retainer, cauda e parceiro originador, para venda e para compra, com simulador; preenche os modelos de mandato e mostra os honorários estimados de cada mandato (faixa do valuation ou LOI/SPA)
- Lado da Kinsey em cada target: vendedor (sell-side) ou comprador (buy-side, com o investidor cliente); análise de contratos pró-vendedor ou pró-comprador com redação sugerida para cada lado
- Matching investidor × target com pontuação explicada (segmento ou CNAE, faturamento, EBITDA, ticket frente ao valor, região, participação e restrições eliminatórias): investidores sugeridos no target e targets aderentes (ou busca buy-side) no investidor
- Interações e próximos passos por empresa; pipeline dos targets por etapa do funil e próximos passos na Base M&A
- Importação do mapa de M&A da Kinsey (Excel, LibreOffice, CSV ou colado) com modelo de planilha: nível, CNPJ, segmento, linhas de negócio, local, valores, intermediador e investidores de interesse; ligações automáticas, posição no globo e consulta dos CNPJs na Receita Federal (razão social, CNAE, endereço, sócios e situação)

## v2.2 — 2026-11-14 · M&A: Valuation comparativo, apresentação, pós-aquisição, relatórios e mercado
- Cadastro para valuation no dossiê do target: local, segmento e semelhantes, linhas de negócio (com % da receita), data-base, regime tributário, atuação, fundação, funcionários, clientes, sazonalidade e descrição; o valuation não é emitido com o cadastro incompleto
- Valuation · fluxo de caixa descontado: histórico de 2 a 3 exercícios (bloqueia com menos de 2) e períodos comparativos quebrados (ex.: 9 meses até setembro × mesmo período do ano anterior), receita por linha de negócio com crescimento nominal e real (IPCA de cada ano), WACC pelo CAPM com a base de apuração Kinsey (fonte, data e metodologia de cada parâmetro), cenário moderado (crescimento histórico e margem média) e otimista (premissas do consultor e novos negócios)
- Alertas que exigem justificativa do consultor (fundamento, documento de suporte e motivos reais): crescimento acima do histórico além da tolerância, margem acima da maior histórica, novos negócios e FCD com múltiplo implícito fora da faixa dos comparáveis; avisos de margem fora do setor, ajustes pendentes e Selic de mercado diferente da base; relatório sempre com os dois cenários e a faixa moderada como recomendada
- Valuation · múltiplos de mercado (EV/EBITDA, EV/Receita, P/L, margem do setor) com companhias do segmento e semelhantes, inclusão e exclusão por companhia, desconto de liquidez de empresa fechada; base Kinsey por cadastro ou planilha e atualização automática pela CVM (cadastro, FCA e DFP) com cotação pública
- Valuation · outras avaliações: transações comparáveis e patrimônio líquido ajustado; síntese comparativa com faixas por método
- Base de apuração e mercado: Selic, CDI, IPCA, PTAX, Focus (Selic e IPCA esperados) e IPCA anual do Banco Central, US Treasury 10 anos e notícias de juros, inflação e câmbio; aviso quando o mercado se afasta da base
- Apresentação: teaser antes do NDA (nome-código, região, números arredondados, gráficos de receita e EBITDA e de linhas de negócio, destaques automáticos, mercado e notícias positivas do segmento) e apresentação depois do NDA (empresa identificada, Due Diligence, materiais do vendedor, pesquisa da empresa, setor e região, faixa indicativa opcional); PDF e PowerPoint; reaproveitada no relatório de valuation
- Jurídico: análise inicial pró-vendedor de MOU, LOI e SPA (arquivo PDF/Word ou texto colado) em 17 pontos — teto e franquia de indenização, prazo das declarações, escrow, earn-out, ajuste de preço, MAC, sandbagging, solidariedade, garantias pessoais, pagamento a prazo, não concorrência, exclusividade, condições precedentes, rescisão, encargos e foro — com redação sugerida; validação do advogado
- Pós-aquisição: PPA (CPC 15 / IFRS 3) com preço do SPA ou do valuation, PL ajustado pela Due Diligence, mais-valias, carteira de clientes (MPEEM), marca (relief-from-royalty), tecnologia, contingências, IR diferido, não controladores e ágio; PDF; base de modelos (SPA, PPA e outros) com minuta SPA pró-vendedor e montagem de minutas com os dados do target
- Due Diligence: papéis de trabalho (código, objetivo, procedimento, resultado, evidência, preparado e revisado por) e relatório de alto nível em PDF (versão preliminar enquanto houver pendências); textos-padrão dos relatórios editáveis
- Firebase: funções "mercado" (diária) e "comparaveis" (mensal) do produto M&A, carregadas pelo núcleo quando o segmento traz functions/extra.js; "Atualizar agora" também para mercado e comparáveis
- Exemplos: Projeto Ipê com 3 exercícios, comparativo de 9 meses, linhas de negócio, premissas otimistas justificadas, comparáveis e transações de exemplo

## v2.1 — 2026-11-14 · M&A: Due Diligence, Análises financeiras e Valuation
- Due Diligence no lugar de Auditoria (a base de auditoria anterior continua numa aba): importação de balancete (Excel, LibreOffice, CSV ou colado), com leitura das colunas de conta, descrição e saldo (D/C ou sinal), só contas analíticas, classificação automática de cada conta (revisável na prévia) e anualização de balancetes parciais
- Procedimentos automáticos por área — contábil (fechamento, contas transitórias, saldos invertidos, depreciação CPC 27, perdas com clientes CPC 48, estoques CPC 16, arrendamentos CPC 06), financeira (não recorrentes, pró-labore, mútuos com sócios, liquidez, endividamento, capital de giro), trabalhista (férias e 13º CPC 33, INSS e FGTS em atraso, processos, pejotização) e tributária (parcelamentos, tributos em atraso, contingências, carga sobre a receita, regime) — e procedimentos mínimos de cada consultor especialista, com conclusão registrada; consultor responsável por área
- Ajustes propostos pelos procedimentos e ajustes do consultor vão para as Análises financeiras aguardando OK; o consultor pode revisar o valor, aprova ou recusa com fundamento, e só então os indicadores mudam
- Análises financeiras com mini globo dos targets: EBITDA reportado, ajustado e informado; ponte do EBITDA; resultado e balanço reportado × ajustes × ajustado; dívida líquida; capital de giro e prazos; liquidez, endividamento, margens e retorno
- Valuation com mini globo: ajustes com OK nas análises aguardam um segundo OK no valuation, com o impacto estimado no enterprise value e no equity antes da aprovação; múltiplos de EBITDA e de receita por segmento, fluxo de caixa descontado (5 anos e perpetuidade, com sensibilidade), faixas de valor por método, ponte do equity e premissas editáveis
- Exemplos: balancetes do Projeto Ipê e do Projeto Aroeira, consultores por área e ajustes em várias etapas de aprovação

## v2.0 — 2026-11-14 · Kinsey Capital – M&A (primeira versão do produto)
- Órbita mundial do M&A: investidores (N1, inclusive no exterior), intermediadores e parceiros (N2, com a Kinsey Capital) e targets (N3, empresas com potencial de venda); cores por nível (alternável para risco), targets descartados em cinza; ligações target → intermediador → Kinsey e target → investidores indicados (em destaque ao selecionar); país no cartão e na lista; visão inicial com Américas e Europa
- Cartão da órbita com o resumo M&A: etapa do funil, segmento, receita e EBITDA, mandato e investidores indicados (target); tese, ticket e oportunidades (investidor); acordo e targets originados (parceiro)
- Dossiê · aba M&A: tese do investidor e oportunidades (nome do target protegido até o NDA do mandato); acordo de originação do parceiro; funil do target com motivo de descarte, financeiros (margem e dívida líquida/EBITDA), intermediador, mandato (nome-código sugerido, exclusividade, prazo, retainer, success fee) e acesso de cada investidor ao mandato (teaser, NDA, data room, IOI, LOI, declinou)
- Jurídico · Modelos padronizados Kinsey: NDA geral, NDA do mandato, mandato de venda (sell-side), mandato de compra (buy-side) e acordo de originação; textos provisórios até o Jurídico incluir o oficial pelo próprio sistema (versão registrada, volta ao provisório quando quiser); o NDA oficial passa a valer no aceite do dossiê
- Jurídico · NDAs, mandatos e acordos por empresa, com "Gerar": documento preenchido com os dados do cadastro e do mandato, para copiar ou baixar em PDF (marcado como provisório enquanto não houver o oficial)
- Conteúdo M&A: questionário (tese e KYC do investidor, acordo do parceiro, societário, financeiro, fiscal, trabalhista, ambiental e contratos do target), checklist do data room, investigação (CEIS/CNEP, sanções, recuperação judicial, contingências), cláusulas de SPA, tipos de contrato (LOI, SPA, acordo de investimento e de sócios, mandato), indicadores de mercado (Selic, IPCA, dólar, Ibovespa) no lugar das cotações
- Exemplos fictícios: 6 investidores (São Paulo, Belo Horizonte, Porto Alegre, Nova York, Londres e Madri), 4 intermediadores e parceiros (Kinsey Capital, Recife, Curitiba e Lisboa), 8 targets e 2 mandatos (Projeto Ipê e Projeto Aroeira)
- Núcleo: pontos de extensão da órbita (ORB_HOME, ORB_COR, EXT_ORB, EXT_TARGET), país da empresa, órbita não trava a tela se as bibliotecas do globo não carregarem, segmento pode dispensar os exemplos de notas fiscais (OPS_SEM_DEMO) e construção inclui `app/ma.js` quando o segmento tiver

## v1.9.11 — 2026-11-13
- Botão "Relatório de pontos" do topo funciona com qualquer ficha aberta e abre um menu: relatório geral (PDF, todos os fornecedores), resumido e completo do fornecedor aberto ou selecionado, análise prévia/WhatsApp e tela Relatório
- Relatório por fornecedor em duas versões, com os mesmos pontos da base: resumido (1 página: risco, situação da análise, andamento, principais pontos com recomendação e revisões) e completo; disponíveis na consulta rápida (celular e computador), na tela Relatório, no dossiê e no menu do topo
- Tela Relatório: o quadro geral passa a se chamar "Relatório geral · todos os fornecedores"

## v1.9.10 — 2026-11-13
- Órbita: a busca leva o título "Análise prévia do fornecedor"; depois de escolher, o botão "Análise prévia" ao lado do nome reabre o resumo do fornecedor

## v1.9.9 — 2026-11-13
- Consulta por CNPJ (celular e computador): ao digitar um CNPJ que não está no sistema, o fornecedor é pré-cadastrado (N1, ajustável) e passa na hora por todas as análises automáticas (Receita Federal, listas oficiais da empresa e dos sócios, atividade/CNAE, investigação, questionário, mapeamento e risco); em seguida abre o resumo; perfis só de leitura veem a análise prévia sem gravar
- Situação da análise no resumo e no PDF: "Análise prévia, sujeita a auditoria, monitoramento e compliance jurídica" (sem auditoria ainda), "Fornecedor em inspeção de auditoria e investigação jurídica" (em andamento) ou "Análise concluída"
- Resumo de até 20 linhas (WhatsApp, compartilhar, copiar) e relatório completo em PDF na hora, mesmo prévio
- Correção: consulta avulsa às listas oficiais não grava registro na base

## v1.9.8 — 2026-11-13
- Notas fiscais confrontadas com a cotação da commodity na data de emissão (histórico diário da função agendada; sem histórico, cotação manual ou atual): abaixo do mercado (mais de 20% médio, mais de 40% alto: compra sem nota ou em dinheiro, subfaturamento, origem ilícita) e acima do mercado (mais de 30% médio, mais de 60% alto: superfaturamento, lavagem de dinheiro, vantagem a terceiros); preço por kg fora da média do próprio fornecedor; valores redondos; conferência "Preço × cotação do dia" no detalhe da nota e recomendação com Lei 9.613/1998 no relatório
- Consulta rápida do fornecedor (celular e computador): busca por nome ou CNPJ abre o resumo do risco, principais riscos para a compra, andamento e revisões (auditoria e Jurídico), com relatório prévio em PDF, envio por WhatsApp, compartilhar e copiar; também pelo botão "Resumo rápido" na Órbita e na tela Relatório
- Relatório por fornecedor identificado como "prévio" enquanto a análise não está concluída

## v1.9.7 — 2026-11-13
- Rastreio da origem pelas notas fiscais (Auditoria · Operações comerciais e dossiê · Testes): liga as notas de venda e de compra pelo CNPJ/CPF e mostra, por fornecedor, de quem comprou (N2) e de quem esses compraram (N3), com toneladas, valor e notas; aponta venda maior que a compra com nota (origem sem nota), quem vende sem estar na cadeia, quem está cadastrado vendendo para outro e elos de risco alto; para o N3, pede a conferência do documento de origem; exportação para Excel
- Período padrão do ano em análise: de 1º de janeiro até o fim do último mês com nota emitida (rastreio e balanço de massa)
- Balanço de massa: compras identificadas também nas notas de entrada emitidas pelo próprio comprador

## v1.9.6 — 2026-11-13
- Importação de documentos de fornecedor não cadastrado: o sistema prepara o cadastro com os dados do cartão CNPJ ou do documento (razão social, CNPJ, município, UF, abertura, CNAE; nível e para quem vende ajustáveis na prévia); "+ Novo fornecedor" para cadastrar na hora; sem razão social legível, entra com nome provisório substituído pela Receita Federal
- Depois de cadastrar: Receita, listas oficiais, investigação, checklist, mapeamento (posição na cadeia pelo CNAE/objeto) e risco automáticos
- Questionário respondido automaticamente onde os dados permitem (empresa ativa na Receita, certidões negativas, licença e alvará, lista do MTE, embargos IBAMA, CAR, pagamentos bancários ou em espécie, NDA); marcado "respondido automaticamente" com a fonte; resposta da equipe nunca é sobrescrita
- Cartão CNPJ: leitura dos dois layouts da Receita (data de abertura ou data de inscrição/constituição, CNAE com "(*)", título em duas linhas); idade do cartão pela data de emissão
- Arquivos .rar, .7z e .tar recusados com aviso (usar .zip ou arquivos soltos)

## v1.9.5 — 2026-11-13
- Satélite e Google Earth 3D abrem com marcador no endereço do fornecedor (mapeamento, Receita Federal ou cartão CNPJ anexado) ou, sem endereço, na coordenada exata; satélite com aproximação de 600 m
- Cadeia: tabela compacta, cabe inteira na tela (andamento menor, motivo em até 3 linhas, classificação mais estreita)

## v1.9.4 — 2026-11-13
- Menu: Órbita volta a ser o primeiro item; Relatório passa a ser o último

## v1.9.3 — 2026-11-13
- Relatório de pontos geral com painel gráfico: fornecedores por nível de risco, risco alto por nível da cadeia, documentos pendentes por nível e andamento da análise por etapa
- Relatório de pontos por fornecedor (N1, N2 ou N3), na tela Relatório (busca e gerar) e no dossiê: risco e pontuação, gráficos dos pontos por critério, do andamento e dos documentos, todos os pontos com recomendação e norma, checklist com comentários, investigação, Jurídico (NDA, contratos, pareceres e ressalvas com OAB), cadeia abaixo do fornecedor e notícias do local

## v1.9.2 — 2026-11-13
- Andamento do projeto: percentual de conclusão por fornecedor e geral, por etapa (questionário, documentos, investigação, inspeção, pareceres do Jurídico e NDA, fotos) e por nível; painel "Andamento do projeto" na Cadeia e no Relatório; coluna "Andamento" na lista da Cadeia; quadro "Andamento da análise" com o que falta no dossiê (aba Dados)
- Evidências: escolha do fornecedor (mostra só os documentos dele) e busca por fornecedor, CNPJ ou documento; "Baixar documentos (.zip)" com pastas por nível, fornecedor e tipo e um índice em planilha (pré-análise e pareceres com advogado e OAB) para advogados e para o cliente contratante
- Publicação: o script libera no Storage o download dos documentos pelo próprio sistema (necessário para o .zip)

## v1.9.1 — 2026-11-13
- Balanço de massa: período (de/até, padrão últimos 12 meses) com a explicação de cada campo (estoque inicial no início do período, compras e vendas do período, estoque final contado na inspeção) e botão para calcular compras e vendas pelas notas fiscais importadas; aviso da cotação de referência aponta para Auditoria · Operações comerciais
- Cobre e Metal · Mapeamento:
  - endereço preenchido automaticamente pela Receita Federal ou pelo cartão CNPJ anexado (editável; avisa se o endereço informado for diferente)
  - posição na cadeia, produtos e mercados marcados automaticamente pelo objeto social e pelo CNAE; alerta (e +3 na matriz de risco) quando a atividade da empresa não confere com cobre e metais (ex.: restaurante)
  - bloco 6 renomeado para "Para quem o fornecedor vende" (opcional), com explicação e a primeira linha preenchida (cliente contratante ou comprador da cadeia, com o volume das notas)
- Cobre e Metal · Conformidade: cada requisito mostra o documento esperado, tem "+ Anexar" (com identificação automática do tipo e pré-análise) e lista os arquivos ligados; a evidência objetiva é preenchida com o documento anexado
- Cartão CNPJ: leitura do endereço (logradouro, número, bairro, CEP)

## v1.9 — 2026-11-13
- Investigação do fornecedor respondida automaticamente, sem clicar: Cadastro de Empregadores do MTE e embargos do IBAMA (listas oficiais); dívida ativa (CND federal, estadual e municipal anexadas); processos trabalhistas (CNDT); protestos (certidão de protestos); licenças e alvarás (documentos anexados e validade); notas frias (notas importadas: chave, sequência, datas, emitente); pagamento em espécie (pagamentos importados)
- O que o sistema não consegue concluir fica "Não consultado" com o motivo ao lado (ex.: falta a CND municipal; lista ainda não carregada; sem base pública unificada para processos criminais; PEP exige CPF completo)
- Respostas marcadas "AUTOMÁTICO" com a data; resposta ou observação manual da equipe nunca é sobrescrita; respostas já registradas antes também são preservadas
- Observação em linha inteira, para ler o motivo completo

## v1.8.9 — 2026-11-13
- Dossiê · Documentos: título e botões fixos no topo ao rolar; "Importar vários documentos ou .zip" no topo; botão "+ Anexar" ao lado de cada item do checklist (abre a evidência já com o fornecedor e o tipo do item) e os arquivos ligados a cada item aparecem nele; comentário só aparece quando há ressalva ou texto
- Importação de documentos aceita .zip (vários documentos dentro); depois da importação, os itens do checklist sem documento ficam "Pendente" com o comentário para solicitar ao fornecedor
- Alvará, AVCB, MTR, CDF, CTF e CNDs reconhecidos são encaixados no tipo de evidência de cada sistema (ex.: "Licença / alvará" no Cobre e Metal)

## v1.8.8 — 2026-11-13
- Checklist documental: novo estado "Com ressalva" com comentário; ao anexar e analisar um documento, o sistema marca sozinho o item correspondente: "Conferido" quando a pré-análise não aponta problema, ou "Com ressalva" com o que não fecha (ex.: contrato social sem assinatura, certidão vencida, positiva, município diferente); documento em foto fica com ressalva para conferência manual; o parecer do advogado prevalece; a marcação manual do revisor não é sobrescrita
- Pré-análise: contrato social e contratos sem indício de assinatura passam a ser apontados

## v1.8.7 — 2026-11-13
- Evidências: "Importar vários documentos" (na tela e dentro de Nova evidência); o sistema lê cada arquivo, identifica o tipo pelo conteúdo (ou pelo nome do arquivo) e o fornecedor N1, N2 ou N3 pelo CNPJ/CPF do documento (ou o fornecedor escolhido), avisa quando o CNPJ é de outro fornecedor e já roda a pré-análise; o que não for identificado fica em "A classificar", com fila para o revisor em Evidências
- Pré-análise automática de mais documentos: CND IBAMA, CTF IBAMA (Certificado de Regularidade), CND estadual, CND municipal, AVCB (Corpo de Bombeiros), MTR nacional (SINIR), MTR INEA (RJ), CDF (destinação final) e alvará de funcionamento; aponta certidão positiva, documento vencido ou a vencer, situação irregular ou cancelada, município diferente do cadastro, fornecedor fora do manifesto, falta de confirmação de recebimento e atividade que não cobre o produto; os pontos entram na matriz de risco e na fila do Jurídico

## v1.8.6 — 2026-11-13
- Cadeia: busca corrigida; encontra fornecedores N1, N2 e N3 por nome (sem diferença de acentos e com acentos corrompidos), CNPJ/CPF com ou sem pontuação, município, tipo ou nível; a linha do cliente (N0) some enquanto há busca
- Auditoria e Jurídico: caixa de busca de fornecedor no topo; mostra os encontrados (nível, CNPJ/CPF, local e risco), abre o dossiê (Auditoria) ou a ficha jurídica (Jurídico) e filtra a tela (mini globos, alertas, cadeia, tabela de inspeções, fila do Jurídico, contratos, NDA e ressalvas)

## v1.8.5 — 2026-11-13
- Órbita: busca de fornecedor por nome, CNPJ/CPF ou município no topo do globo; mostra nível, documento, local e risco; ao escolher (clique ou Enter), o globo aproxima e seleciona o fornecedor, ligando o nível se estiver oculto
- Celular: o botão Relatório do topo fica só no menu de baixo, para não apertar o cabeçalho

## v1.8.4 — 2026-11-13
- Importar notas fiscais, pedidos ou pagamentos: escolha do fornecedor das operações (automático pelo CNPJ/CPF, ligando cada nota ao N1, N2 ou N3 já cadastrado; ou um fornecedor específico para as operações sem cadastro correspondente) e período de importação (de/até); a prévia mostra a qual fornecedor e nível cada registro será ligado e quantos ficam fora do período
- Lista de operações: filtros por fornecedor e por período, além de nível e alertas

## v1.8.3 — 2026-11-13
- Relatório de pontos virou o primeiro item do menu principal ("Relatório"): tela própria com download do PDF e do PowerPoint, distribuição de risco, cadeias com risco alto, ressalvas do Jurídico, principais pontos com fornecedores e recomendação, e fornecedores em risco alto; o botão do canto superior direito abre essa tela; saiu do meio da Auditoria
- Cotações automáticas de hora em hora, das 8h15 às 19h15 (antes 3 vezes ao dia); a barra mostra o horário da última atualização

## v1.8.2 — 2026-11-13
- Dossiê do fornecedor: a barra de abas (Dados, Investigação, NDA / LGPD, Questionário, Documentos, Inspeção…) era espremida pelo quadro "Por que ALTO risco" e os nomes ficavam cortados; agora a barra mantém a altura e só o conteúdo rola

## v1.8.1 — 2026-11-13
- Cobre e Metal, Açaí, Gado e Café: retirado o termo "trader", que é próprio das cadeias de cacau e soja. Cada sistema usa os termos da própria cadeia: Cobre e Metal com fornecedores (recicladoras, distribuidoras, fundições), subfornecedores (ferros-velhos, depósitos, sucateiros e intermediários) e origens do material. Importação da base, mensagens, Jurídico, guia, NDA, cadeia N1 → N2 → N3 e relatório
- Cobre e Metal: tipo "Trading de metais" passa a "Comercial / importadora de metais" (cadastros antigos continuam reconhecidos) e mapeamento "T4 · Importador / comercializador"

## v1.8 — 2026-11-13
Cotações automáticas
- Função agendada no Firebase grava as cotações públicas do dia: dólar PTAX (Banco Central), soja, café arábica e robusta e boi gordo (CEPEA/ESALQ), cacau (ICCO, convertido para R$/@) e cobre e alumínio (LME, convertidos para R$/kg); histórico diário e indicação de "última disponível" quando a fonte não publica
- Barra de cotações e janela "Cotações" mostram as automáticas quando não há valor manual; o valor manual continua com prioridade; administrador tem "Atualizar agora"
- Açaí, aço, sucata e praças locais do cacau não têm fonte pública diária: continuam manuais, com aviso na janela
- Cotação de referência saiu do Jurídico e foi para Auditoria · Operações comerciais (pesos, valores e transações); nota com preço por kg mais de 20% abaixo da referência vira alerta

Listas oficiais automáticas
- A mesma função baixa todo dia às 6h30 o Cadastro de Empregadores (MTE, Portaria Interministerial MTE/MDHC/MIR nº 18/2024), CEIS e CNEP (CGU) e embargos do IBAMA; só regrava quando a lista muda
- Listas gravadas em blocos (um documento por prefixo), lidas sob demanda; a tabela mostra "automática · fonte · conferida em"; administrador tem "Atualizar listas oficiais agora"
- Leitor de PDF corrigido para documentos com janela de compressão maior que a declarada (a lista do MTE passou de 134 para 496 documentos)

Relatório de pontos
- Botão fixo no canto superior direito, em todas as telas: resumo da distribuição de risco, principais pontos e download
- Novas seções: cadeia N1 → N2 → N3 e exposição; notícias públicas nos locais de operação; ressalvas e considerações do Jurídico com nome e OAB

Auditoria
- Alertas prioritários no início: fornecedores em risco alto (com motivos), quem tem risco alto abaixo na cadeia, listas restritivas, notas com alerta alto e notícias no local
- Cadeia N1 → N2 → N3: risco de cada elo, exposição herdada pela trader, notícias que citam o município ou o estado (com busca de notícias do local e da empresa) e exportação para Excel
- Tabela "Auditoria e inspeções": filtros por nível (N1, N2, N3) e por risco, ordenação (maior risco, nível, A–Z, UF), expandir/recolher e exportação para Excel

Jurídico
- Modos Síntese e Expandido
- "Importar contrato social, cartão CNPJ e outros": estatuto, procurações, certidões, licenças e contratos importantes com pré-análise automática (sócios cruzados com as listas oficiais e com a Receita)
- "Registrar consideração / ressalva": consideração, ressalva, aprovação com ressalvas ou reprovação, com nome e OAB; soma na matriz de risco e entra no relatório de pontos
- NDA "Sem aceite": ordem alfabética, filtros por nível e por risco e cor do risco em cada fornecedor

Correções
- Nomes com acentos corrompidos em importações antigas (ex.: "IMPORTAÃ‡ÃƒO") exibidos corretamente e corrigidos no cadastro

## v1.7.1 — 2026-11-13
- Correção: o quadro "Órgãos públicos e listas restritivas" aparecia no fim da página, fora da seção "Análise técnica completa"; agora fica dentro dela

## v1.7 — 2026-11-13
Auditoria
- Visão geral com mini globos por fornecedor (N1, N2 e N3 em colunas; cor do risco; ponto da localização), filtros por risco e contagem de alto risco por nível; clique abre a análise técnica do fornecedor (dossiê, aba Risco)
- Análise técnica completa (tabelas, alertas, testes, inspeções, órgãos públicos, critérios) recolhida em uma seção que abre ao clicar; relatório de pontos logo abaixo do painel

Jurídico
- Fila por prioridade: 1 alto risco, 2 médio, 3 baixo, em avaliação; ícones por nível (◆ N1, ■ N2, ● N3) e número de pendências (contratos sem parecer, documentos aguardando parecer, NDA a validar); filtro por nível
- Ficha jurídica do fornecedor com contratos, documentos e NDA; listas completas recolhidas

Questionários aos fornecedores
- "Enviar questionários" (Auditoria e dossiê): e-mail e WhatsApp de cada fornecedor, registro do convite ao Portal (perfil fornecedor, cadastro pré-preenchido), mensagem pronta e editável para WhatsApp, e-mail ou cópia, e situação (sem convite, convidado, respondido)
- A equipe do cliente (auditoria e jurídico) pode convidar fornecedores do próprio cliente; os demais perfis continuam só com o administrador
- No questionário, cada resposta mostra se foi dada pelo fornecedor (Portal) ou pela equipe

## v1.6 — 2026-11-13
Diligência automática (sem clicar no dossiê)
- Fornecedor cadastrado, importado, vindo do Portal ou do mapeamento pelas notas: Receita Federal consultada e listas restritivas cruzadas em segundo plano, logo após a inclusão (quem acabou de entrar vai para a frente da fila)
- Nota fiscal, pagamento ou pedido importado: CNPJs de emitentes e favorecidos ainda fora da cadeia também são consultados; a nota recebe alertas de CNPJ inapto, nota anterior à abertura do CNPJ, atividade sem o produto e emitente em lista restritiva; o mapeamento automático mostra a situação de cada um
- Documento anexado (contrato social etc.): sócios encontrados cruzados com as listas e risco recalculado
- Lista oficial atualizada: todos os fornecedores verificados de novo
- Receita renovada a cada 30 dias (nova tentativa em 6 horas se o serviço falhar); listas sempre que mudar o que deve ser verificado
- Riscos atualizados no globo, na cadeia, na auditoria e no relatório; aviso "Diligência automática: consultando…" enquanto há consultas
- Continuam manuais apenas consultas que exigem certificado digital ou autorização do cliente (situação da nota na SEFAZ, e-CAC)

## v1.5.1 — 2026-11-12
- Correção: links "Satélite" (Google Maps) e "Earth 3D" (Google Earth) dos fornecedores e o link do GPS das evidências não abriam nos sistemas Cobre e Metal, Soja, Café e Açaí (a troca da unidade de preço "/@" alterava o endereço do mapa). Os links agora são montados por função e a construção confere que estão corretos.

## v1.5 — 2026-11-12
Portal do Fornecedor (N1, N2 e N3)
- O Portal não recebe critérios de avaliação: a construção gera os dados do Portal só com o texto das perguntas e dos documentos (sem a resposta considerada risco, pesos, testes de auditoria, regras de análise, cláusulas, fontes e alertas) e para com erro se algum desses dados aparecer
- Telas sem sinal de risco: botões neutros (sem vermelho em "Não tenho"), sem classificação, pontuação ou matriz
- NDA e termo LGPD obrigatórios antes do questionário, documentos, fotos e envio; aceite só depois de abrir o termo completo; novo aceite quando a versão do termo muda; registro de data, versão, e-mail e navegador
- Quadro "Seus dados e a LGPD" na entrada: finalidade, quem acessa, o que o fornecedor vê e direitos do titular
- Questionamentos e documentos adicionais do cliente aparecem no Portal (cópia sem peso e sem critério, liberada pelas regras do banco só ao fornecedor do próprio cliente)
- "Não tenho" e "Não se aplica" exigem justificativa; seção "Outros documentos" com descrição e justificativa obrigatórias
- Situação do envio (enviado, recebido pela Kinsey BR) e reenvio para completar documentos

Sistema
- Dossiê → Documentos mostra as respostas do fornecedor pelo Portal: documentos que não tem ou não se aplicam, com justificativa, e outros documentos enviados
- Documentos do Portal entram na pré-análise do Jurídico com a justificativa do fornecedor

## v1.4 — 2026-11-12
Questionamentos e documentos adicionais
- Inclusão manual, por importação (Excel, ODS, Word, CSV, TXT, PDF; colunas Pergunta/Documento, Níveis, Tema, Risco quando, Peso, ou uma pergunta por linha) ou por sugestões automáticas
- Sugestões automáticas a partir dos alertas encontrados na cadeia (notas sequenciais, pagamentos a terceiros ou em espécie, objeto da nota, capacidade, CNAE, listas restritivas, certidões) e de um banco de boas práticas
- Aviso de duplicados: na inclusão manual, na pré-visualização da importação e das sugestões (duplicados já vêm desmarcados) e no quadro "Possíveis duplicados" da lista, com exclusão direta; compara com os obrigatórios do sistema e com os adicionais
- Planilha modelo para download

## v1.3 — 2026-11-12
Pré-análise de documentos para o Jurídico (N1, N2 e N3)
- Documentos anexados em Evidências ou enviados pelo Portal do Fornecedor são lidos na entrada (PDF com texto, Word, TXT/XML) e classificados: contrato social/alteração, cartão CNPJ, certidões (federal, CNDT, FGTS), licença ambiental, CAR, procuração e contrato comercial
- Pontos a investigar com a providência sugerida: CNPJ e razão social diferentes do cadastro, registro na Junta, capital social baixo para o volume, objeto social sem o produto, CPF de sócio inválido, sócio também fornecedor, sócio em comum com outro fornecedor, sócio que recebe pagamentos, sócio em lista restritiva, quadro de sócios diferente da Receita, certidão positiva ou vencida, cartão CNPJ irregular, licença vencida, CAR cancelado/pendente, procuração vencida, contrato sem cláusulas de compliance
- Fila "Pré-análise de documentos" no Jurídico, com parecer do advogado (aprovar, ressalvas, reprovar), minuta automática, nome e OAB; o parecer prevalece sobre a pré-análise na matriz de risco

Órgãos públicos e listas restritivas
- Receita Federal consultada automaticamente pelo CNPJ ao abrir o dossiê (e em lote): situação, abertura, CNAE, capital, natureza, porte/MEI, endereço e sócios; situação e abertura preenchidas na Investigação; alertas de CNAE sem o produto, MEI ou capital incompatível com o volume, UF/município e razão social divergentes
- Listas oficiais carregadas pelo administrador (Cadastro de Empregadores do MTE, CEIS, CNEP, áreas embargadas do IBAMA, lista própria) cruzadas com fornecedor, sócios (contrato social e Receita) e favorecidos de pagamentos, sem enviar CPFs a terceiros

Mapeamento automático da cadeia
- Fornecedores identificados nas notas (XML, PDF, SPED, planilha e notas anexadas em Evidências) que vendem ao cliente, a um N1 ou a um N2 são sugeridos como N1, N2 ou N3 com o comprador, volume e local; inclusão individual ou em lote, com consulta à Receita e às listas e classificação de risco automática

Organização
- Operações comerciais passam para dentro da Auditoria (conferência pelos auditores do cliente); Jurídico concentra documentos societários, contratos e pareceres
- Notas fiscais anexadas como evidência entram automaticamente nas operações comerciais

## v1.2 — 2026-11-12
Questionamentos e documentos adicionais
- Além dos obrigatórios, o administrador e os editores do cliente incluem questionamentos de risco e compliance e documentos adicionais, por nível (N1/N2/N3) e tema
- Cada item tem peso na matriz de risco: Alto (6 pontos, leva o fornecedor a alto risco), Médio (3) ou Baixo (1); questionamento define se o risco é a resposta Sim ou Não; documento conta quando está Pendente
- Itens podem ser editados, desativados ou excluídos (com confirmação); ficam separados por cliente

Operações comerciais (nova tela "Operações" e aba no dossiê do fornecedor)
- Importação de notas fiscais: XML da NF-e (um, vários ou ZIP), evento de cancelamento, DANFE em PDF (cópia ou espelho), foto, planilha da base de notas e SPED Fiscal (EFD)
- Importação de pedidos de compra (planilha, Word, PDF, foto) e pagamentos (retorno CNAB 240, extrato OFX, planilha, comprovante em PDF ou foto)
- Pré-visualização, conferência dos dados lidos de PDF e foto, lançamento manual, substituição de registros já importados e desfazer importação
- Conferências automáticas: chave de acesso (dígito e coerência), situação (protocolo, cancelamento, SPED ou consulta registrada), emitente (CNPJ, cadastro, situação na Receita, abertura, UF), comprador da cadeia, produto (NCM do segmento) e CFOP, numeração repetida, fora de ordem ou sequencial (possível noteira), soma dos itens, preço por kg, volume × capacidade, pedido × nota (fornecedor, produto, preço, quantidade, data) e pagamento × nota (favorecido terceiro ou pessoa física, espécie, nota cancelada paga, valor acima, antecipação, fracionamento, pagamento sem nota)
- Alertas alto/médio/baixo entram na matriz de risco e no relatório de pontos (seção própria, recomendações e base legal)
- Produto de cada segmento (NCM aceitos) definido no data.js do segmento (OPS_PROD)

Outros
- Relatório do Cobre e Metal: títulos da tabela de conformidade não se sobrepõem mais

## v1.1 — 2026-11-12
- Parecer jurídico com advogado responsável: nome completo e OAB (UF e número) obrigatórios para aprovar, aprovar com ressalvas ou reprovar
- OAB conferida e padronizada (ex.: "sp 123456" vira "OAB/SP 123.456"); campos preenchidos com o último advogado usado
- Minuta do parecer termina com bloco de assinatura (local e data, nome, OAB)
- Lista de contratos e tela do contrato mostram o advogado responsável
- Validação jurídica do NDA/LGPD também registra o advogado e a OAB
- Relatório de pontos: coluna "Advogado responsável" nos contratos e linha de responsáveis técnicos (PDF e PowerPoint)

## v1.0-cadeias — 2026-11-12
Primeira versão da plataforma. Os sistemas gerados são idênticos aos pacotes entregues em 12/11/2026
(conferido arquivo por arquivo nos 6 sistemas).

Sistemas: Cacau, Soja, Açaí, Gado, Café, Cobre e Metal.

Inclui:
- Vários clientes por sistema ("Cliente – nome", CNPJ), usuários cadastrados pelo administrador, dados separados por cliente
- Importação de fornecedores N1/N2/N3 em Excel, ODS, CSV/TXT, Word e PDF; substituição pelo CNPJ; exclusão com confirmação
- Relatório de pontos (riscos, envolvidos, recomendações, normas e legislação) em PDF; PowerPoint para o administrador
- Cobre e Metal: mapeamento da cadeia e conformidade com requisitos (questionário setorial), com sugestões automáticas
- Cacau: N1 Traders, N2 Fornecedores, N3 Produtores
- Testes de auditoria, guia de evidências e análise de cláusulas

Pacote de referência anterior à plataforma: KinseyTec_v1.0_cadeias_2026-11-12.zip
(sha256 0b91094f1adcd1c18614cf6e9df52a2c06044115c23ce22d2065d07077378701)

## Próximas
- v1.1 — produto M&A (`produtos/ma`)
- v1.2 — produto Fraudes e Investigações (`produtos/fraudes`)
