# Registro de versões

## v4.04 — 2026-12-23 · Reforma Tributária: produtos por NCM e atualização normativa (em teste)
- Recuperação: novo quadro "Produtos por NCM que geram crédito ou restituição", montado com as vendas e as compras por NCM dos XML e da EFD (registros 0200 e C170):
  1. Monofásicos de PIS/Cofins (combustíveis, medicamentos, perfumaria e higiene, pneus, autopeças, veículos e máquinas, bebidas frias), com a base legal de cada grupo.
  2. Alíquota zero de PIS/Cofins (cesta básica e alimentos, livros, adubos, sementes e defensivos).
  3. ICMS por substituição tributária (ICMS-ST pago nas compras e vendas com CST 60 ou CSOSN 500).
  - Lucro presumido e real: PIS/Cofins destacados na revenda desses produtos viram crédito estimado de 5 anos (pagamento a maior), com o produto que exige conferir se a empresa fabrica; ICMS-ST entra para avaliação de ressarcimento.
  - Simples Nacional: PIS/Cofins e ICMS pagos no DAS sobre receita monofásica e com ST (segregação no PGDAS-D), pela faixa do Anexo I.
  - Novo tributo "Simples Nacional (DAS)" na visão por tributo; composição por NCM; planilha "Produtos NCM" no Excel; itens nos pontos de atenção e no plano de ação.
  - Estoque de 2027: o percentual de compras de monofásicos sugere a parcela do estoque sem crédito no lucro real (crédito presumido do art. 381).
- Base normativa e cronologia: Lei 15.588/2026 (PL 6.155: Imposto Seletivo da MP 1.399, Cide-Digital, CSLL de bancos e títulos isentos), Emenda Constitucional 143/2026 (IPI dos produtos do Seletivo até 01/02/2027), Ato Conjunto RFB/CGIBS 12/2026 (emissão de 18 documentos fiscais eletrônicos) e fim do prazo de opção das cooperativas (15/12/2026); novo aviso de 23/12/2026.

## v4.03 — 2026-12-19 · Reforma Tributária: Recuperação no menu (em teste)
- Recuperação: visão sintética por tributo (PIS e Cofins, ICMS, IPI, IRPJ, CSLL, IRRF e retenções, INSS, ISS, CBS/IBS) com o valor e o uso na CBS; cada tributo abre os créditos e cada crédito abre a origem e a composição: contas do balancete (circulante ou não circulante, com o exercício anterior), registros 1100/1500 da EFD Contribuições por período e código de crédito (alíquota básica, exportação, presumidos…), evolução mensal do E110 e do E520, cada PER/DCOMP, base e cálculo dos créditos estimados e presumidos. Excel com a planilha "Composição" e dossiê com o resumo por tributo e a origem dos valores.
- Novo item "Recuperação" (recuperação de créditos) no menu, logo depois do Diagnóstico: carteira de créditos de todas as empresas (créditos identificados, quanto abate a CBS, PER/DCOMP e compensações não homologadas, documentos essenciais pendentes) e, ao abrir uma empresa, a análise completa da aba Recuperação (importação, créditos, PER/DCOMP, estoques, presumidos e documentos obrigatórios).

## v4.02 — 2026-12-19 · Reforma Tributária: recuperação de créditos (em teste)
- Aba "Recuperação" na ficha da empresa (substitui a antiga "Recuperação de créditos"): com os documentos importados, o sistema procura os créditos e diz o que fazer com cada um, inclusive se pode abater a CBS (Sim, Só CBS, Verificar, Não, IBS após 2032), como usar, prazo e base legal.
  1. Saldos no balancete e na ECD: contas de impostos a recuperar ou a compensar do circulante e do não circulante (PIS, Cofins, ICMS, ICMS-ST, CIAP, IPI, IRPJ, CSLL, IRRF e retenções, INSS, ISS, CBS/IBS), com a evolução sobre o exercício anterior, cruzados com os saldos das EFD (1100/1500, E110, E520) e as premissas.
  2. PER/DCOMP: leitura de recibos, extratos e despachos (PDF ou texto) e de planilhas de controle; tipo de crédito, valor, débitos compensados e situação; pedidos em análise, compensações não homologadas e saldos do balancete sem pedido.
  3. Estoques por tipo (inventário em planilha, bloco H da EFD ou contas do balancete) e crédito presumido de CBS sobre o estoque de 1º/01/2027 (9,25%, art. 381 da LC 214/2025), com as hipóteses (regime cumulativo, monofásicos e ST, atividade mista) e exclusões (alíquota zero, uso e consumo).
  4. Alíquotas presumidas: agroindústria (60%, 50% ou 35% de 9,25%) a partir das compras de pessoa física nos XML, estoque de abertura (3,65%) e crédito presumido de CBS/IBS de 2027; códigos de crédito já usados na EFD (M100/M500).
  5. Documentos obrigatórios para calcular os créditos (12 itens), reconhecidos automaticamente, com situação editável e envio das pendências ao plano de ação.
- Importação direto na aba; Excel com créditos, PER/DCOMP, estoques e documentos; itens nos pontos de atenção, no plano de ação, no dossiê em PDF e na proposta por êxito.
- Lista de documentos-base: PER/DCOMP com 5 anos e novo item "Inventário de estoques".
- Virada 2027: correção na identificação de empresas de bens e de serviços pelo segmento.

## v4.01 — 2026-12-19 · Reforma Tributária: virada de 2027 (em teste)
- Nova aba "Virada 2027" na ficha da empresa:
  1. Imposto Seletivo por produto (MP 1.399/2026): alíquotas de 2027 por categoria (editáveis), para quem fabrica ou importa (recolhe) e para quem compra (custo sem crédito), com o valor de 2027 (efeitos a partir de 02/02/2027).
  2. Calendário de pagamentos de janeiro a outubro de 2027 (Ato Conjunto RFB/CGIBS 15/2026): estimativa e saldo da CBS e do IBS, com feriados nacionais e valores estimados pela simulação.
  3. Notas fiscais e ERP: lista de verificação (NT 2026.011, NT 008, cadastros, créditos nas compras, apuração assistida, vencimentos, split, Seletivo, saldo de PIS/Cofins), com situação e envio ao plano de ação.
  4. Decisões de interpretação (Ato Conjunto RFB/CGIBS 9/2026): registro com fundamento, responsável e documentos, com exportação em Excel.
- Os itens entram nos pontos de atenção, no plano de ação e no dossiê em PDF.
- Split payment: escolha do início (adesão em 2027, obrigatório só em 2028 ou adesão parcial em 2027), com quadro comparando o capital de giro de 2027 e 2028; a escolha vale para o relatório em PDF e o Excel do split.

## v4.00 — 2026-12-19 · Reforma Tributária: atualização de dezembro (em teste)
- Base normativa: Imposto Seletivo pela MP 1.399/2026 (alíquotas de 2027, efeitos a partir de 02/02/2027; PL 6.155/2026 no Senado), Ato Conjunto RFB/CGIBS 9/2026 (programa de conformidade de 2027), Ato Conjunto RFB/CGIBS 15/2026 (prazo transitório de pagamento de janeiro a outubro de 2027), NT 2026.011 da NF-e e NT 008 da NFS-e (novos eventos e leiautes) e a cartilha da Receita sobre a CBS.
- Split payment: opcional entre empresas em 2027; obrigatoriedade entre empresas anunciada para 2028, ainda sem ato oficial (cronologia, Kim e curso).
- Cronologia em ordem de data, com os novos marcos (04/11, 02/12, 14/12/2026; 18/01 e 02/02/2027).
- Mineração: Imposto Seletivo sobre minerais a zero em 2027.
- Kim: respostas novas sobre as alíquotas do Imposto Seletivo, o prazo maior para pagar em 2027 e o programa de conformidade; cronograma e split payment atualizados. Uma fala do curso regravada.
- Aviso em destaque nas Notícias com o resumo das mudanças. Alíquotas de CBS e IBS das simulações não mudam.

## v3.99 — 2026-12-16 · Reforma Tributária: Resolução do Senado nº 61/2026 publicada
- A Resolução do Senado Federal nº 61, de 10/12/2026, publicada no DOU de 11/12/2026, confirma a CBS de referência de 10,5% para 2027 (o TCU havia calculado 11,3%). As simulações não mudam: o sistema já usava 10,5%.
- Base normativa: a resolução passa a "conferido", com número, data e link da publicação; inclui o redutor de 39,7% da CBS nas compras públicas em 2027. Cronologia com a publicação de 11/12/2026.
- Situação das alíquotas (tela e PDF) cita a resolução; resposta da Kim "Qual será a alíquota?" atualizada.
- Novo aviso em destaque (amarelo) na faixa e no portal de Notícias.

## v3.98 — 2026-12-10 · Reforma Tributária: responsáveis da Kinsey
- Responsáveis pela reforma tributária passam a ser Newton K. A. Oliveira, Juçara Haveroth e Viviane Procópio: assinatura das cartas e relatórios, encaminhamento técnico, resposta da Kim ("Quem é o responsável técnico?"), equipe designada e assinaturas da proposta comercial.

## v3.97 — 2026-12-10 · Reforma Tributária: cursos da Kim e exemplos com a CBS de 10,5%
- Curso da Kim, treinamento (slides, narração e PowerPoint) e respostas da Kim atualizados: CBS de referência de 10,5% fixada pelo Senado para 2027 (TCU havia calculado 11,3%), IBS projetado de 17,7%, soma perto de 28,2% e trava de 26,5%.
- Exemplos refeitos com 28,2%: imposto por fora (R$ 1.000 + R$ 282 = R$ 1.282), cadeia de créditos (R$ 28,20 / R$ 84,60 / R$ 141,00), reduções (19,74% e 11,28%), split payment e agência de viagens do capital de giro.
- Voz da Kim regravada nas falas alteradas (mesma voz única).

## v3.96 — 2026-12-10 · Reforma Tributária: CBS de referência de 10,5% (Senado) (em teste)
- O Plenário do Senado aprovou em 09/12/2026 a CBS de referência de 10,5% para 2027 (o TCU havia calculado 11,3%). Todas as simulações no cenário oficial passam a usar 10,5% (em 2027 e 2028: CBS 10,4% mais 0,1% de IBS). IBS de referência continua em projeção (17,7%).
- Aviso em destaque na faixa e no portal de notícias; base normativa (Resolução do Senado, a conferir até a promulgação) e cronologia atualizadas; Kim e treinamento com o novo número.
- Empresas em cenário manual de alíquota mantêm os valores digitados.
- Notícias automáticas: a busca de notícias da reforma (Google Notícias, 3 vezes ao dia) passa a rodar também pelo GitHub Actions ("Notícias da reforma" e opção "noticias" no Publicar KinseyTec), gravando em cotacoes/rt_noticias, sem depender das funções do Firebase. Script ferramentas/liberar_funcoes.sh para o proprietário do projeto liberar as 3 permissões que impedem a publicação das funções.

## v3.95 — 2026-12-09 · Reforma Tributária: grupo econômico no cadastro (em teste)
- Cadastro → "3 · Grupos econômicos": cadastrar o grupo (nome, CNPJ raiz, observações) e marcar as empresas da base que fazem parte dele; as de mesmo CNPJ raiz ou com o nome do grupo vêm sugeridas.
- Importação dos documentos do grupo de uma vez (vários arquivos ou .zip): cada arquivo vai para a empresa do CNPJ encontrado nele (emitente ou destinatário do XML, registro 0000 do SPED, ECD e ECF, nome do arquivo, texto do PDF, Word e planilhas, CNPJ das filiais). Antes de gravar, tela de conferência para corrigir a empresa de cada arquivo; os não identificados aparecem primeiro.
- Visão do grupo: empresas, filiais, receita somada, carga atual e em 2033 ponderadas pela receita, documentos de cada empresa organizados por tipo e histórico das importações.
- Formulário da empresa com o campo "Grupo econômico"; ficha da empresa com o botão do grupo.
- Exemplo fictício "Grupo Ferrum (exemplo)", com duas empresas-modelo (EXEMPLO Ferrum Metais, com filial, e EXEMPLO Ferrum Não Ferrosos) e documentos de exemplo, para treinar a equipe sem confundir com clientes reais.
- Grupos reais ficam só com as empresas e os documentos reais. O grupo criado antes automaticamente com as empresas GDRW vira grupo real "Grupo GDRW / Infiniti", sem marca de exemplo; as empresas com Infiniti no nome aparecem como sugestão para incluir.

## v3.94 — 2026-12-08 · Reforma Tributária: editar cadastro e carga de grupos sem receita (em teste)
- Correção: empresa com filiais e sem receita informada aparecia com carga 0,0% → 0,0% e "efeito neutro". Sem receita, matriz e filiais agora pesam pela participação de cada unidade; com receita, pela receita (como antes).
- Ficha da empresa: botão "✎ Editar cadastro" abre o formulário do cadastro já preenchido (CNPJ, razão social, fantasia, UF, município, CNAEs, segmento, regime, receita, EBITDA, funcionários, Zona Franca, cliente e consultor). Salvar mantém documentos, filiais, perguntas, etapa e histórico.

## v3.93 — 2026-12-08 · Reforma Tributária: símbolo girando (em teste)
- Órbita: bandeiras cerca de 25% menores; parado, o globo volta devagar para o Brasil e balança suavemente em torno dele (±16°, um ciclo por minuto). Ao arrastar, dar zoom ou escolher uma empresa, o movimento para; recomeça 3,5 s depois (se nenhuma empresa estiver aberta).
- O próprio globo do símbolo da KinseyTec no topo gira como a Terra (eixo em pé, norte para cima, de oeste para leste, uma volta a cada 30 segundos); nada é desenhado por cima, e os anéis e os satélites ficam parados. Fica parado para quem configurou o aparelho com "reduzir movimento".

## v3.92 — 2026-12-08 · Reforma Tributária: menu na ordem do trabalho (em teste)
- Menu (barra inferior no celular, lateral no computador) reorganizado: Órbita · Cadastro (Cadastro, Empresas) · Documentos importados · Diagnósticos (Diagnóstico, Split, Preços, Transferência, Estudo, Segmentos) · Trabalhos gerais (Propostas, Valuation, Relatórios, Controles) · Comercial e notícias (Prospecção, Comercial, Notícias) · Base e aprendizado (Leis, Curso).
- Cada grupo com sua cor; nenhuma tela mudou de conteúdo.
- Base de empresas limpa uma única vez: ficam só as 10 empresas-modelo (EXEMPLO); as demais (inclusive as 93 de referência da prospecção) saem. Cadastros feitos depois da limpeza não são tocados. Saiu o botão "Incluir empresas de referência" (todas de uma vez).
- Empresas: as empresas de oportunidade (referências de mercado, por segmento) entram uma a uma, escolhidas na lista "Oportunidades" ao lado de "Nova empresa"; a lista mostra só as que ainda não estão na base.

## v3.91 — 2026-12-04 · Reforma Tributária: tamanhos de letra padronizados no celular (em teste)
- No celular, cinco níveis de letra em todo o sistema: apoio 12,5 (rótulos e notas), corpo 14 (textos, tabelas e botões), subtítulo 16, título 19 e destaque 20 (números e resumos importantes). No computador nada muda.
- Tabelas em cartão com textos longos alinhados à esquerda.
- Split, Diagnóstico e Relatórios: busca da empresa por nome ou CNPJ (com ou sem pontuação) enquanto se digita; um único resultado já abre a empresa; Enter abre o primeiro.
- Estudo: resumo com os gráficos gerais primeiro; análises por segmento e por empresa depois.
- Estudo: "Mapa da transição" em cores neutras (tom de cinza pela intensidade, sinal e traço discreto pelo sentido); no celular, cada segmento em uma faixa com os anos lado a lado.
- Curso da Kim: novo capítulo "Dezembro de 2026: o novo Regulamento da CBS" (Decreto 13.194/2026); 11 capítulos.
- Curso, Treinamento e Vídeo da Kim: sem a lista de capítulos com tempo; a pessoa volta e avança no próprio vídeo.
- Para comparar com o formato anterior: abrir o endereço com ?tipo=antigo (e ?tipo=novo para voltar).

## v3.90 — 2026-12-04 · Reforma Tributária: menu por importância, destaque do split e busca na Órbita
- Menu na ordem de importância: Órbita, Empresas, Diagnóstico, Split, Estudo, Valuation, Preços, Cadastro, Documentos, Leis, Prospecção, Comercial, Propostas, Notícias, Segmentos, Transferência, Controles, Curso e, por último, Relatórios.
- Split: os quatro números principais (capital de giro em 2027 e 2033, custo financeiro e valor separado no pagamento) em destaque no topo; depois a consulta da empresa e o restante.
- Órbita: botão amarelo-ouro "Abra o dossiê completo" em destaque no resumo da empresa.
- Órbita: a busca e a lista continuam visíveis com o resumo da empresa aberto (botão Fechar resumo); a busca filtra enquanto se digita.

## v3.89 — 2026-12-04 · Reforma Tributária: Órbita no celular sem sobreposição
- No celular, o zoom (+, −, BRASIL, MUNDO, tela cheia) vira uma barra horizontal acima do botão "Empresas" e some quando a lista está aberta; filtros numa linha só, com rolagem lateral; a Kim fica menor e acima da lista para não cobrir o resumo da empresa.

## v3.88 — 2026-12-04 · Reforma Tributária: as 9 mudanças principais do Decreto 13.194/2026 na prática
- Quadro do decreto reorganizado nas 9 mudanças principais (numeradas, com "na prática") e nas complementares (ZFM e ALC, regimes específicos, IBS).
- Estoque de 1º/01/2027: alerta "tarefa mais urgente de dezembro" com contagem regressiva na ficha, em Legislação e na Prospecção (empresas no lucro presumido com estoque); roteiro do inventário e planilha de memória de cálculo item a item em Excel com fórmulas (crédito de 9,25% sobre bens nacionais, PIS/Cofins-Importação nos importados, 12 parcelas).
- Pagamento antecipado: calculadora do prazo da nota (5 dias do recebimento, limitado ao 3º dia do mês seguinte).
- Simples Nacional: aviso da trava do ressarcimento na decisão de opção pelo regime regular.
- Kim responde sobre o decreto, o estoque de 2027 e o prazo da nota no antecipado.

## v3.87 — 2026-12-04 · Reforma Tributária: Decreto 13.194/2026 aplicado às empresas; notícias 3 vezes ao dia
- Legislação e alíquotas: quadro com as 12 mudanças do decreto (o que muda, o que fazer e prazo): pagamento antecipado, substituição de documento fiscal, crédito presumido do estoque de 01/01/2027, ordem de quitação, quitação parcial no split payment, brindes e doações, programas de fidelidade, serviços financeiros, Simples Nacional e regime regular, ZFM e ALC (a partir de 2027), regimes específicos e IBS (Resolução CGIBS 23/2026).
- Ficha da empresa, nova aba "Decreto 13.194": o que se aplica, o que verificar e o que não se aplica, pelo regime, segmento, balanço e quatro perguntas; crédito presumido estimado do estoque (estoque × parcela elegível × 9,25%, em 12 parcelas) para empresas no lucro presumido; botão para incluir as ações no plano de ação com prazos.
- Pontos de atenção, diagnóstico e dossiê em PDF passam a trazer os itens aplicáveis do decreto.
- Notícias: atualização automática 3 vezes ao dia (7h10, 13h10 e 19h10).

## v3.86 — 2026-12-04 · Reforma Tributária: Decreto 13.194/2026 na base normativa
- Decreto 13.194/2026 (altera o Regulamento da CBS, Decreto 12.955/2026) registrado na base normativa, nos marcos da transição e como aviso relevante (amarelo) nas Notícias; Regulamento do IBS com as Resoluções CGIBS 13/2026 e 23/2026.

## v3.85 — 2026-12-03 · Reforma Tributária: cenário de alíquota para os estudos
- Em Leis e alíquotas, escolha do cenário que vale para todas as simulações: Oficial (segue a alíquota oficial do sistema, hoje CBS de 11,3%, atualizada automaticamente), Projeção anterior (CBS 8,8% + IBS 17,7% = 26,5%) ou Manual (valores digitados).
- O quadro de alíquotas, os PDFs e a aba "Alíquotas" das planilhas mostram o cenário usado.

## v3.84 — 2026-12-03 · Reforma Tributária: Órbita em tela inteira
- O globo da Órbita deixa o quadro e ocupa toda a área de trabalho, como tela principal do sistema; filtros, lista de empresas (com "Esconder") e legenda flutuam por cima.
- Zoom em destaque: botões + e − com o nível de aproximação, BRASIL, MUNDO e tela cheia; também roda do mouse, pinça e duplo clique (aproxima no ponto clicado).

## v3.83 — 2026-12-03 · Reforma Tributária: notícias relevantes piscando em amarelo
- Notícias que mexem em alíquota ou têm impacto muito grande (resolução do Senado, TCU, trava, lei sancionada, adiamento, Imposto Seletivo) e os avisos de mudança de alíquota no sistema piscam em amarelo no menu Notícias (com o número de novas), na faixa de notícias (selo RELEVANTE) e no portal, até o consultor marcar "Ciente" (ou "Marcar todas como cientes").
- Aviso do sistema registrado: CBS de referência de 11,3%.

## v3.82 — 2026-12-03 · Reforma Tributária: CBS de referência de 11,3%
- CBS de referência passa de 8,8% (projeção) para 11,3% (cálculo do TCU para 2027, Acórdão 2933/2026); em 2027 e 2028 a CBS cobrada é 11,2% mais 0,1% de IBS. IBS de referência segue projetado em 17,7% até a fixação pelo Senado.
- Quadro de alíquotas pronto para registrar a resolução do Senado (número e data) quando publicada; Kim e treinamento atualizados.

## v3.81 — 2026-12-03 · Reforma Tributária: alíquotas de CBS e IBS em destaque
- Quadro "Alíquotas utilizadas no cálculo · débito e crédito" em destaque: CBS e IBS de referência, total, alíquota com o tratamento (reduções de 30%, 40%, 60%), regra do crédito nas compras e situação oficial (CBS de 2027 calculada pelo TCU em 11,3%, resolução do Senado até 15/12/2026; aviso quando o estudo usa outra alíquota).
- Tabela ano a ano de 2026 a 2033: CBS e IBS no débito e no crédito, total, ICMS/ISS mantido e carga líquida sobre a receita (2026 em teste; 2027 e 2028 com CBS = referência − 0,1 p.p. e IBS de 0,1%).
- Nas telas (Estudo, Split payment, Simulador e fluxo de caixa), nos PDFs (diagnóstico preliminar, dossiê, split payment, resumo executivo), no diagnóstico em PDF e PowerPoint (slide próprio) e nas planilhas (aba "Alíquotas" com fórmulas na memória de cálculo, fluxo de caixa, valuation e split payment).

## v3.80 — 2026-12-02 · Reforma Tributária: ferramentas para atender o cliente
- Resumo executivo de uma página (PDF) para o CEO e o CFO: semáforo, carga, EBITDA, caixa e valor da empresa, sai e entra, as 3 ações principais e os próximos passos (Relatórios e ficha da empresa).
- Simulador ao vivo (nova aba da ficha): clientes do lucro real ou presumido, do Simples e pessoas físicas, repasse ao preço e crescimento; o resultado muda na hora e pode virar premissa do estudo. Três cenários (pessimista, base e otimista), também no dossiê.
- Comparação com o setor no diagnóstico: empresa × média do segmento (empresas da base sem nomes ou referência Kinsey).
- "Kim explica": tocar no nome de um indicador (carga, EBITDA, split, capital de giro, valor da empresa, repasse, créditos…) mostra o que ele significa.
- Plano de ação (nova aba): ações sugeridas pelo diagnóstico e pelo Plano B com prazo, responsável, situação e aprovação do cliente; lembretes por e-mail e WhatsApp; ações atrasadas e da semana de todas as empresas no Painel.
- Monitor mensal (nova aba): apuração da empresa × apuração assistida do governo × esperado pelo estudo, com importação em CSV e diferenças acima de 2% em destaque.
- Recuperação de créditos (nova aba): créditos que acabam com a reforma, prazos, honorários por êxito e proposta em PDF.
- Aditivos de reequilíbrio tributário dos contratos em Word, prontos para o jurídico.
- Portal do cliente: na aba "Plano de ação e portal" da ficha, o consultor convida o e-mail do cliente (perfil novo "empresa"). O cliente entra e vê só a própria empresa, sem o menu do sistema: andamento, o que falta enviar, envio dos documentos (analisados na hora), as perguntas, o plano de ação para aprovar e o resumo executivo e o dossiê em PDF. As regras do banco limitam esse perfil à empresa do convite e aos campos do portal.

## v3.79 — 2026-12-02 · Reforma Tributária: rolagem estável, documentos acumulados e split payment em um só fluxo
- Rolagem: ao responder perguntas, escrever explicações, anexar documentos ou alterar premissas, a tela fica no mesmo lugar e os quadros abertos continuam abertos (ficha e abas).
- Extratos bancários: reconhecidos sozinhos na importação (OFX, CSV, Excel e PDF, mesmo sem "extrato" no nome), vários bancos, contas e anos se somam, cada arquivo pode ser excluído (o total é recalculado) e as transações com partes relacionadas (empresa, filiais e grupo) ficam separadas.
- Balanços, balancetes e ECD por exercício (2023, 2024, 2025…): todos ficam guardados, o mais recente é a base e os anteriores formam o histórico; cada exercício pode ser excluído.
- Split payment em um só fluxo: o fluxo de caixa até 2033 é o mesmo do valuation (receita, impostos, EBITDA, IRPJ/CSLL, investimentos e capital de giro), com o efeito do split; o valuation passa a usar o capital de giro pelos prazos reais do balanço, o mesmo do split. Explicação "da nota fiscal ao caixa" em 5 passos; orientação e premissas em quadros recolhíveis.
- Aba Documentos: escolha da empresa e todos os documentos importados, com filtros por tipo (balanços e balancetes, ECD, ECF, notas e SPED, extratos, contrato social, contratos, fornecedores, produtos), "ver" o que o sistema leu e o que cada documento alimenta, incluir (análise automática em todas as abas) e excluir; a situação de todas as empresas fica num quadro recolhível.
- Valores em milhares de reais (R$ mil) em todas as telas e relatórios da Reforma; o valuation na tela em milhões (R$ mi), indicado. Ao gerar PDF, Excel ou PowerPoint, o sistema pergunta: milhares de reais (recomendado) ou reais. No Excel, as células guardam reais (fórmulas intactas) e a exibição em milhares começa em R$ 1 mil. Propostas, modelos, cursos e tutoriais não perguntam.
- Sai e entra, tributo a tributo (diagnóstico e dossiê): quanto sai de PIS/Cofins, IPI, ICMS e ISS e quanto entra de CBS, IBS e Imposto Seletivo em 2026, 2027, 2029, 2031 e 2033, em R$ mil e % da receita, com o efeito econômico (EBITDA), financeiro (capital de giro do split) e no valor da empresa.
- Excel do split payment: novas abas "Fluxo de caixa" (o fluxo único até 2033 com fórmulas) e "Extratos" (entradas por Pix, cartão, boleto, TED, dinheiro e outras, partes relacionadas, antecipação e não operacionais, mês a mês e totais, com fórmulas). PDF do split e dossiê de diagnóstico trazem o fluxo de caixa e o capital de giro analíticos até 2033 e a análise dos extratos.
- Empresas-modelo: as 10 empresas de exemplo (auditoria, contabilidade e BPO; indústria com filiais; distribuição; saúde; alimentos; software; cobrança; varejo com split payment; duas com operações na Zona Franca de Manaus) entram sozinhas também no sistema publicado quando a base não tem nenhuma. Quadro "Empresas-modelo" no Cadastro para incluir uma, abrir, excluir uma, excluir todas ou restaurar as 10; excluídas de propósito, não voltam sozinhas.
- Percentuais em destaque: no "Sai e entra" (diagnóstico) cada tributo e o total trazem a variação até 2033 em selo colorido (vermelho = aumento de carga, verde = redução; "entra" para os tributos novos), a carga até 2033 aparece no topo e os efeitos no EBITDA, no capital de giro e no valor da empresa também ganham o percentual. No dossiê em PDF, coluna "%" colorida.
- Menu: Split payment antes do Estudo geral e Valuation logo depois do Estudo geral; Relatórios continua por último.

## v3.78 — 2026-12-01 · Publicação: funções do servidor em Node.js 22
- As funções do servidor (leitura de arquivos, convites, consulta de CNPJ, prospecção, atualização de notícias) passam a usar Node.js 22: o Google desativou o Node.js 20 em 31/10/2026 e a publicação das funções estava sendo recusada.
- O log da publicação passa a indicar o motivo quando as funções não sobem (versão do Node.js ou plano Blaze).
- Publicação exclusiva da Reforma Tributária: o fluxo do GitHub, o script de publicação, o script de configuração e o manual deixam de oferecer outros sistemas (M&A ou "todos"); o teste monta só a Reforma.
- Manual e tutorial: passo único de ativar a Firebase Extensions API, exigida para publicar as funções.
- Login: botão "Entrar com Google" em destaque no topo, com o aviso para administradores e equipe Kinsey entrarem com a conta Google, sem senha; e-mail e senha continuam abaixo.
- Tela de login da Reforma Tributária: mostrava "KinseyTec – M&A" (texto herdado do sistema-base); agora mostra "KinseyTec – Reforma Tributária", também em inglês e no nome do cliente padrão.

## v3.77 — 2026-12-01 · Reforma Tributária: voz única da Kim em todo o sistema
- A Kim fala sempre com a mesma voz (gravada) no curso, no treinamento e no vídeo "como o sistema funciona", em qualquer navegador ou aparelho; a voz do navegador deixou de ser usada e a escolha de voz saiu da tela.
- As falas ficam na pasta voz/ do site (210 falas, cerca de 25 minutos), com a duração real de cada uma sincronizando legenda e slides. O vídeo gerado no sistema publicado já sai com a voz da Kim.
- Fala nova ou editada no sistema aparece na legenda até a voz ser gravada de novo: node ferramentas/falas_kim.js e python3 ferramentas/voz_kim.py (só grava o que mudou).

## v3.76 — 2026-12-01 · Reforma Tributária: curso e vídeo da Kim atualizados
- Vídeo da Kim refeito com o sistema atual, em 14 capítulos e cerca de 8 minutos: Órbita, cadastro com dados públicos e filiais, documentos que alimentam todas as análises, empresas e ficha, análises fiscais (conferência das notas, fornecedores, IRPJ/CSLL com a LC 239), preços, split payment, red flags e Plano B com o dossiê na tela, estudo geral e comercial, notícias e legislação, valuation e, por último, relatórios. Voz da Kim com trilha de orquestra suave.
- Curso: novos slides "Serviços profissionais: redução, créditos e Simples" e "O sistema KinseyTec, na ordem das abas".

## v3.75 — 2026-12-01 · Reforma Tributária: valuation no dossiê, relatório completo de valuation e dossiê em R$ mil
- Dossiê (Órbita, dossiê na tela e PDF): bloco "Valor da empresa, dívidas e impactos" com o valor pelo fluxo de caixa descontado (com e sem a reforma), por múltiplos de mercado, o impacto da reforma no valor (R$ e %), a dívida líquida total e a tributária, o valor para os sócios, o EBITDA, a margem e o lucro de 2033 e os tributos sobre consumo. Mesmo cálculo da aba Valuation.
- Dossiê em PDF em milhares de reais (R$ mil); quando uma linha usa outra unidade (R$ ou R$ mi), ela vem indicada.
- Relatórios › Valuation: "Valuation completo com os impactos da reforma (PDF)", também na aba Valuation. Traz dados da empresa, informações financeiras históricas e balanço de referência, indicadores históricos e projetados, comparativo com e sem a reforma (com gráfico), fluxo de caixa descontado, ponte de impactos no valor (tributos e EBITDA, capital de giro, perpetuidade), outros impactos, múltiplos, dívida com as tributárias em destaque, capital de giro com o split payment, premissas e metodologia. Valores em R$ mil.
- Menu: Relatórios passa a ser a última aba, depois de Valuation (grupo "Consulta e relatórios").
- Órbita: retirado um município da base de coordenadas cujo nome acionava o verificador de termos da publicação (sem efeito nas empresas).

## v3.74 — 2026-12-01 · Reforma Tributária: 10 empresas-modelo, com serviços de auditoria/BPO, software com compliance e cobrança
- Empresas-modelo reorganizadas em 10 (fictícias, só para o consultor entender o sistema e os cálculos): Auditoria, Contabilidade e BPO (o BPO em unidade própria, sem a redução de 30% das profissões regulamentadas); Software e Compliance (licença, SaaS, implantação e consultoria vendidos juntos ou separados); Recuperação de Créditos e Cobrança (recebe do devedor, retém a comissão e repassa ao fundo ou ao contratante); Clínica e Hospital Dia; Laticínios; Metalúrgica com filiais; Distribuidora de Alimentos; Eletrônicos da Amazônia (Zona Franca); Eletrodomésticos com operação mista na Zona Franca; Varejo do exemplo de split payment. Saem as distribuidoras de bebidas e de medicamentos.
- Plano B com frentes específicas: software e serviços (separar o preço da licença, da assinatura e dos serviços; ISS reduzido que acaba em 2032; exportação desonerada) e cobrança e intermediação (só a comissão é receita; separar o valor do cliente em conta de terceiros e na nota para o split payment não reter sobre o repasse).
- Quem já usa as empresas-modelo recebe as novas, a versão atualizada da empresa de auditoria e a retirada das antigas automaticamente (salvo se tiver excluído os exemplos). Exemplos práticos do curso atualizados.

## v3.73 — 2026-12-01 · Reforma Tributária: análise de preços completa e menu na ordem do fluxo
- Preços (aba da ficha e atalho "Preços" no menu, com busca por nome ou CNPJ): lista de produtos com estado de venda, canal (consumidor ou empresa) e categoria; sem ICMS na lista, o sistema usa a alíquota modal do estado de destino (consumidor final) ou a interestadual de 12% ou 7% (empresa de outro estado), como referência a conferir. Diretriz por produto (aumentar, manter ou reduzir, com o percentual, o efeito na margem, a carga de hoje e a nova e o custo do cliente contribuinte), diretrizes prioritárias pelo valor em jogo, resumos por categoria e por estado de venda, relatório em PDF e Excel com as diretrizes e os resumos; modelo de lista atualizado; empresas-modelo com listas de exemplo (varejo e indústria).
- Menu na ordem do fluxo de trabalho: Órbita; Cadastro, Documentos e Empresas; Diagnóstico, Preços, Split, Estudo, Segmentos, Preços de transferência, Controles e Leis; Prospecção, Comercial, Propostas e Curso; Notícias e Relatórios; Valuation por último.
- Documentos alimentam todas as análises: a lista de produtos e preços enviada pela aba Documentos entra direto na análise de preços (além de notas, SPED, balancetes, LALUR, extratos, listas de fornecedores e contratos); ao final, o sistema avisa quais análises foram atualizadas.

## v3.72 — 2026-12-01 · Reforma Tributária: valuation com o impacto da reforma e o fluxo de caixa na tela
- Valuation: quadro "Impacto da reforma tributária no valuation" (valor sem × com a reforma, em vermelho quando reduz e em verde quando aumenta); indicadores hoje × 2033 sem e com a reforma (EBITDA, margem EBITDA, lucro líquido estimado, margem líquida, custos, carga sobre consumo e valor da empresa).
- Fluxo de caixa projetado como demonstrativo (itens nas linhas, anos nas colunas, também no celular): receita, carga e tributos sobre consumo, EBITDA sem e com a reforma, depreciação, EBIT, IRPJ/CSLL, lucro líquido, investimentos, capital de giro com o split, fluxo livre, desconto e valor presente, com a ponte até o valor para os sócios. O mesmo demonstrativo, com fórmulas, no Excel.
- Consulta da empresa por nome ou CNPJ dentro da base do sistema.
- Dívida líquida com subtotais por grupo (financeira, caixa, tributária, crédito tributário e outras), as dívidas tributárias em destaque dentro do total e "das quais tributárias" no resumo.

## v3.71 — 2026-12-01 · Reforma Tributária: Valuation (consulta) com o método do M&A
- Novo item "Valuation" no fim do menu (consulta, para enriquecer o estudo da reforma): valor da empresa pelo fluxo de caixa descontado de 2026 a 2033 com a reforma, usando o WACC apurado pela mesma base do valuation de M&A (CAPM em dólar convertido para reais, beta do setor, risco-país, prêmio de tamanho e Selic projetada), perpetuidade pelo PIB do setor projetado no Focus e múltiplos de mercado (companhias abertas do setor na CVM/B3; sem base, referência Kinsey por setor).
- Premissas automáticas: crescimento = inflação + PIB do setor + metade do crescimento real histórico (balancetes, ECD ou ECF de 2 ou 3 exercícios); margem = média histórica do EBITDA; investimentos, depreciação e capital de giro pelo perfil e pelo balanço, com o split payment.
- Projeção ano a ano usada também para os tributos: receita, carga e tributos sobre consumo, EBITDA sem e com a reforma, IRPJ/CSLL, variação do capital de giro e fluxo de caixa livre.
- Dívida líquida com as dívidas tributárias em destaque (tributos em atraso, parcelamentos, contingências fiscais) e saldos credores a valor presente como crédito; valores do balanço com ajuste do consultor.
- Premissas do consultor (crescimento e margem) só com justificativa, registradas com nome e data; o valuation automático permanece; o do consultor é comparado com o automático e com os múltiplos, com alerta de premissas otimistas e de valor fora da faixa de mercado. Excel com o fluxo, a dívida e a comparação.

## v3.70 — 2026-12-01 · Reforma Tributária: matriz e filiais
- Nova aba "2. Filiais" na ficha: cadastro das filiais (CNPJ com consulta pública automática, estado, município, tipo de operação, produtos/segmento, participação na receita, carga de ICMS do estado e benefício de ICMS) e tabela por estabelecimento (receita, carga hoje → 2033, EBITDA 2033 e nível de impacto).
- Estudo único da empresa contratante: o motor de cálculo trata cada filial como uma unidade, com o seu estado, produto, ICMS e benefício, e consolida o resultado; diagnóstico, dossiê, Plano B, Órbita e relatórios passam a refletir matriz + filiais.
- Dossiê da filial (na tela): números da filial ano a ano e os pontos específicos (estado diferente da matriz, benefício de ICMS que acaba até 2032, Zona Franca, produtos diferentes, carga que sobe ou cai). Seção "Matriz e filiais" no dossiê em PDF, no dossiê na tela e no diagnóstico (PowerPoint e PDF).
- Órbita: ao tocar numa empresa com filiais, as demais empresas somem e aparecem as filiais, ligadas à matriz por linhas pontilhadas animadas, com os estados de cada unidade na cor do seu nível; tocar numa filial mostra o resumo e o botão "Dossiê da filial".
- Empresas-modelo com filiais organizadas: Metalúrgica Forte (matriz em Campinas/SP, fábrica em Betim/MG e centro de distribuição em Jaboatão/PE com benefício de ICMS), Laticínios Vale Verde (fábrica em Rio Verde/GO com benefício) e Eletrônicos da Amazônia (assistência técnica em São Paulo).

## v3.69 — 2026-12-01 · Reforma Tributária: dossiê na tela, dados públicos do CNPJ, objeto × operações e grupo no exterior
- "Dossiê na tela" (Órbita, ficha da empresa): leitura completa e sempre atualizada com o que já foi preenchido — nível de impacto e motivos, números principais, dados públicos do CNPJ, objeto do CNPJ × operações, todas as preocupações com as recomendações, Plano B, controles e empresas do grupo no exterior; botões para o dossiê em PDF e a ficha.
- Dados públicos automáticos: ao digitar o CNPJ no cadastro, a consulta à Receita Federal é feita sozinha; empresas já cadastradas sem consulta são consultadas ao abrir o dossiê na tela ou a Órbita (em segundo plano); município, nome fantasia, CNAEs e situação passam a valer para a Órbita, o diagnóstico e o dossiê.
- Objeto do CNPJ × operações: comparação dos CNAEs (principal e secundários) e da situação cadastral com o que a empresa vende e compra (mercadorias, serviços, frete e produtos regulados como medicamentos, bebidas alcoólicas, combustíveis, fumo e armas); divergências viram red flag ou atenção (inclusive na cor da Órbita), com a orientação de atualizar o objeto social e o CNPJ e o motivo de isso importar na reforma. Nova seção no dossiê em PDF.
- Órbita: ao tocar numa empresa com empresas do grupo no exterior, uma linha animada liga a empresa ao país (ex.: EUA, França); cadastro das empresas do exterior no dossiê na tela. Empresas-modelo com exemplos nos EUA, na França e na Coreia do Sul.

## v3.68 — 2026-12-01 · Reforma Tributária: estados por impacto na Órbita e preocupações completas nos relatórios
- Órbita: os estados onde há empresas analisadas ficam na cor do maior impacto entre elas (vermelho, amarelo, verde ou cinza); os demais estados ficam como estão.
- Órbita: rótulos só com o nome principal da empresa (nome fantasia ou razão social sem o tipo societário), com fundo para leitura, sem sobreposição (rótulos que se encostariam ficam ocultos; o da empresa escolhida sempre aparece) e virando para o lado esquerdo da bandeira na borda da tela.
- Dossiê completo: "Nível de impacto" com os motivos resumidos no sumário executivo; nova seção "Preocupações e recomendações" com todas as preocupações e a recomendação de cada uma, seguida do Plano B (frente, o que fazer, base legal e cuidado) e dos controles recomendados.
- Diagnóstico da empresa (PowerPoint e PDF): slides de nível de impacto com os motivos, todas as preocupações e recomendações, Plano B e controles, com continuação automática quando a lista é longa.
- Diagnóstico preliminar (PDF): nível de impacto e Plano B com os controles.

## v3.67 — 2026-12-01 · Reforma Tributária: Órbita como tela inicial, exemplo de split payment e empresas-modelo no fim
- Órbita é o primeiro item do menu (marca KinseyTec) e a tela que abre o sistema.
- Empresas-modelo (teste) sempre no fim das listas: Empresas, Documentos e Órbita; as empresas reais aparecem primeiro.
- Nova empresa-modelo "EXEMPLO Split payment · Varejo Ponto Certo Ltda." (varejo em Ribeirão Preto, 88% das vendas por cartão e Pix, antecipação de recebíveis, retenção cheia com devolução dos créditos em 60 dias), só para o consultor entender a simulação do split: capital de giro de R$ 0,8 mi em 2027 e R$ 2,4 mi em 2033, alertas e seção no dossiê. Quem já usa as empresas-modelo recebe o exemplo novo sozinho (salvo se tiver excluído os exemplos).

## v3.66 — 2026-12-01 · Reforma Tributária: Órbita com bandeiras por impacto
- Novo item "Órbita" no menu (grupo Análises): globo com o Brasil em destaque e uma bandeirinha tremulando no município de cada empresa, na cor do nível de impacto (vermelha = red flag, amarela = atenção, verde = economia, cinza = neutro). Arrastar gira, roda do mouse ou pinça aproxima; filtros por cor com a contagem, busca e lista de empresas; tocar na bandeira ou no nome mostra carga hoje → 2033, EBITDA, valor da empresa, motivo e as primeiras medidas do Plano B, com os botões "Abrir diagnóstico" e "Dossiê (PDF)". Posição pelo município (coordenadas públicas do IBGE); sem município, perto da capital do estado.
- Atalhos "Análises da empresa" no Diagnóstico com o mesmo nome, ordem e cor das abas da ficha.

## v3.65 — 2026-12-01 · Reforma Tributária: red flag, filtro de impacto e Plano B
- Lista de empresas com ordenação por maior aumento de carga, maior redução de carga, maior perda ou ganho no EBITDA e maior impacto no valor da empresa, e filtro por nível de impacto (red flag, atenção, oportunidade, neutro); selo RED FLAG ou OPORTUNIDADE ao lado do nome.
- Red flag automática para impacto muito alto: perda de 10% ou mais do EBITDA, carga sobre o consumo subindo 3 p.p. ou mais da receita, queda de 10% ou mais no valor da empresa ou benefício de ICMS relevante que acaba até 2032; notas de 2026 com erro ou risco geram "atenção".
- Plano B na ficha (aba Diagnóstico) e no alerta do diagnóstico e do dossiê: medidas lícitas escolhidas pelos motivos de cada empresa (preço e repasse, contratos, crédito amplo, fornecedores do Simples, enquadramento dos produtos, profissões intelectuais, regimes específicos, Simples × regime regular, benefícios de ICMS e fundo de compensação, saldos credores, IRPJ/CSLL, exportação, caixa e split), cada uma com base legal e cuidado, e os controles recomendados; para quem ganha com a reforma, "como preservar o ganho". Só alternativas com previsão legal e substância econômica (art. 116, parágrafo único, do CTN).

## v3.64 — 2026-12-01 · Reforma Tributária: menu e abas mais curtos e com destaque por cor
- Menu com nomes curtos (Split, Estudo, Prospec., Leis, Transfer., Diagnóst.), nome completo na dica e no leitor de tela, cor por grupo (Análises em azul, Normas e notícias em âmbar, Modelos e cursos em lilás, Entregas em verde) e o item aberto destacado com fundo e contorno na cor do grupo.
- Barra de notícias mais lenta, com velocidade de leitura constante (cerca de 28 px por segundo) em qualquer tela; continua pausando ao passar o mouse ou tocar.
- Celular: os cartões das tabelas (ex.: lista de empresas) ficam sempre dentro da largura da tela, inclusive com o texto ampliado ("Aa"); textos longos quebram linha em vez de empurrar o cartão para fora.
- Menu na ordem de trabalho: Cadastro e documentos (Cadastro, Empresas e o novo Documentos), Análises (Diagnóstico, Split, Estudo, Segmentos, Preços de transferência, Controles, Leis), Comercial e cursos (Prospecção, Comercial, Propostas, Curso) e, por último, Notícias e Relatórios. Cores por grupo: azul, verde-água, lilás e âmbar.
- Nova tela "Documentos" no menu: percentual de documentação de cada empresa, essenciais pendentes (as com menos documentos primeiro) e botão "Incluir documentos", que abre a ficha direto na aba Documentos.
- Abas da ficha da empresa com nomes curtos (ex.: Preços, Conferência NF, Fornecedores, Regimes, Financeiro, Documentos).

## v3.63 — 2026-12-01 · Reforma Tributária: preço por produto, conferência das notas e regimes específicos
- Nova aba "3. Preços e repasse": para cada produto da lista do cliente (Excel/CSV: código, descrição, NCM, preço, custo, quantidade, ICMS) ou para cada linha de produto das notas, o preço sem CBS/IBS que mantém a margem de hoje em reais, o preço final ao consumidor em 2027, 2029 e 2033 (com a redução do NCM e o ICMS/ISS residual da transição), o custo para o cliente contribuinte e a margem se o preço de hoje for mantido; premissas editáveis (margem bruta, ganho de crédito no custo) e Excel com fórmulas.
- Nova aba "5. Conferência das notas": a leitura dos XML passa a guardar o grupo IBSCBS de cada item vendido (CST, cClassTrib, base, alíquotas e valores) e o sistema aponta, por produto, nota sem o grupo, cClassTrib incompatível com o CST, redução sem amparo (risco), redução não aplicada (oportunidade), alíquotas de teste erradas, cálculo divergente e base a conferir, com o que fazer; alerta no diagnóstico e no dossiê; Excel. Empresas-modelo com notas simuladas para demonstração.
- Nova aba "8. Regimes específicos": cálculo próprio de bens imóveis, combustíveis, serviços financeiros, planos de saúde, bares/restaurantes/hotelaria/turismo, cooperativas e compras de produtor rural, com sugestão automática pelo segmento, base legal, hoje × 2027 × 2033 e Excel com fórmulas.
- As três análises entram na memória de cálculo, na aba Relatórios, nos atalhos do diagnóstico e nas respostas da Kim.

## v3.62 — 2026-11-30 · Reforma Tributária: orquestra suave, voz da Kim e card do treinamento no Curso
- Trilha padrão de todos os vídeos da Kim (como o sistema funciona, treinamento com a tela real, treinamento em slides e o "Assistir" no sistema): orquestra suave — cordas, harpa, flauta e trompa macias, 76 bpm, sem percussão —, abaixando quando a Kim fala. A orquestra animada fica como opção.
- Voz padrão da Kim nos vídeos (pt-BR, Francisca), com as falas numeradas geradas e montadas automaticamente.
- O card "Novo no time? Comece pelo treinamento da reforma" passa do Cadastro para o topo da aba Curso e vídeo (última do grupo Modelos e cursos).
- Tutorial e pacote de publicação só da Reforma Tributária (o M&A tem publicação própria).

## v3.61 — 2026-11-30 · Reforma Tributária: LC 239/2026, fornecedores automatizados e gravação segura no Firebase
- LC 239/2026 (publicada em 24/11/2026): acréscimo na presunção do lucro presumido sobre a receita acima de R$ 5 milhões passa de 10% para 20% — IRPJ desde 1º/1/2027 e CSLL desde 1º/3/2027 (em 2027 a CSLL usa a média do ano) —, com regra parametrizável por sócio (acréscimo inicial e novo, anos, mês de início na CSLL, limite e norma); Excel da empresa com os dois percentuais por ano; modelos zerados com a observação da nova regra. Alertas automáticos no diagnóstico e no dossiê: lucro presumido acima de R$ 5 milhões (reavaliar o regime antes de 2027, com o número da comparação), limitação de compensações federais (saldos a compensar) e corte de incentivos federais de 20% (isenção e alíquota zero pagam 20%; crédito presumido vale 80%). Base normativa com a LC 239/2026, a LC 224/2025 atualizada e a Resolução CGSN 196/2026 (a conferir no texto oficial); cronologia com 24/11/2026 e 1º/3/2027; slide no treinamento e resposta da Kim.
- Lucro presumido vedado acima de R$ 78 milhões de receita (Lei 9.718/1998, art. 13): a comparação passa a indicar o lucro real nesses casos.
- Fornecedores automatizados (aba Fornecedores e Simples e aba Documentos): importação da lista de fornecedores ou das transações do cliente (Excel/CSV: CNPJ, fornecedor, valor, data, contrato) — a melhor fonte, usada antes das notas e do SPED — e do balancete analítico (contas do grupo Fornecedores). Com o CNPJ, consulta automática na Receita Federal (Simples, MEI e situação) de todos os fornecedores; sem o CNPJ, busca pelo nome na base interna, nas notas e nas bases contratadas; o que não for identificado vai para a base para identificação, com busca no Google e CNPJ informado pelo consultor, que alimenta a base para as próximas importações. Modelo de lista em Excel; anualização pelas datas ou pelo período informado.
- Firebase: gravações parciais (ex.: uma premissa, o regime de um fornecedor, um ajuste da diligência) passam a mesclar os campos, como no modo local, em vez de substituir o bloco inteiro e apagar o restante.

## v3.60 — 2026-11-30 · Reforma Tributária: fornecedores do Simples e crédito, IRPJ/CSLL (presumido × real) e memórias para o consultor
- Nova aba "5. Fornecedores e Simples" na ficha: tipos de crédito (hoje × CBS e IBS) e a análise de cada fornecedor das notas e do SPED — regime (normal, Simples Nacional, Simples com CBS/IBS por fora, MEI, pessoa física), identificado pelo CRT/CSOSN da nota e ajustável; tipo de contrato; compras no ano; crédito de hoje, de 2027 e de 2033; crédito perdido e o que se recupera se o fornecedor optar pelo regime regular. Alerta no diagnóstico e no dossiê com base na LC 214/2025 (crédito limitado ao valor pago no Simples). Excel com fórmulas (premissas, fornecedores, tipos de crédito), também incluído na memória de cálculo da empresa. Kim responde sobre crédito de fornecedor do Simples.
- Nova aba "10. IRPJ e CSLL": lucro presumido × lucro real nos últimos exercícios (LALUR/LACS da ECF, partes A e B, ou balancete) e na transição até 2033; pendências de documentos; Excel com fórmulas.
- Acréscimo na presunção do lucro presumido parametrizável (percentual, modo, limite de receita, ano de início, atividades e norma), alterado só por sócio e aplicado a todas as empresas.
- Relatórios: modelos zerados com fórmulas para o consultor (lucro presumido por atividade e lucro real com LALUR/LACS e parte B) e importação da memória preenchida de volta para a empresa.
- Distribuição segregada por CNAE (medicamentos, bebidas, alimentos, combustíveis e insumos agro) com duas novas distribuidoras-modelo; investimento padrão por perfil no valuation.
- Referências às abas da ficha passam a usar o nome da aba, não o número.

## v3.59 — 2026-11-30 · Reforma Tributária: impacto no valuation e preços de transferência
- Impacto no valuation (aba 8 da ficha, diagnóstico e relatórios): valor da empresa sem e com a reforma por dois métodos — fluxo de caixa descontado (2026–2033 e perpetuidade com fluxo normalizado, sem repetir o salto do capital de giro na transição) e múltiplo de EBITDA (padrão 6×, editável) —, com variação em R$ e em %, EBITDA de hoje × com o efeito pleno de 2033 e o texto "a empresa que vale R$ X passa a valer R$ Y". Slide "Impacto no valuation" no diagnóstico em PowerPoint e PDF; Excel com o bloco de múltiplos e fórmulas.
- Nova aba "Preços de transferência" (grupo Normas e notícias), explicativa e sem cálculo: como a reforma do consumo conversa com a Lei 14.596/2023 (arm's length) e com o Pilar 2 (Lei 15.079/2024) — importação de bens e serviços do grupo, royalties e rateios, exportação, margens e comparabilidade, contratos intragrupo, split payment entre empresas do grupo —, o que revisar, perguntas para a empresa e fontes oficiais; resumo no dossiê e no diagnóstico de empresas com operações de grupo ou comércio exterior.

## v3.58 — 2026-11-30 · Reforma Tributária: curso mais completo (diagramas e exemplos práticos) e base dos relatórios em inglês
- Curso em PowerPoint e PDF com diagramas: para onde vai cada tributo (CBS para a União; IBS para o estado e o município de destino; IS), calendário 2026–2033 (o que sai e o que entra a cada ano), cadeia do crédito amplo (fornecedor, indústria, varejo), imposto por fora × ICMS por dentro, fluxo do split payment, reduções (regime geral, 30%, 60%, zero), quem ganha e quem perde nas empresas-modelo e fontes oficiais com os links.
- Novo módulo "6. Exemplos práticos" com as 7 empresas-modelo (indústria, atacado, alimentos, serviços profissionais, saúde, Zona Franca e operação mista): perfil, o que muda, gráfico da carga de 2026 a 2033 e destaques calculados na hora pelo sistema. Os exemplos ficam só no PowerPoint e no PDF; o vídeo segue com até 15 minutos.
- Relatórios em inglês: camada de tradução no PDF, no PowerPoint e no Excel ativada pelo botão EN (o dicionário dos relatórios entra na próxima versão).
- PowerPoint passa a aceitar círculos e setas.

## v3.57 — 2026-11-30 · Reforma Tributária: ficha abre no diagnóstico da empresa, impactos financeiros e menu reorganizado
- Ao abrir uma empresa, a ficha começa em "1. Diagnóstico da empresa" (resumido ou completo): destaques, texto-resumo, atalhos para cada análise, impactos econômicos e financeiros, pontos de atenção e passo a passo, com PowerPoint, PDF, dossiê, memória de cálculo e fluxo de caixa. Abas da ficha na ordem: diagnóstico, Hoje × 2027–2033, dados fiscais, créditos, erros, contratos, split payment, impactos financeiros, premissas, documentos, relatórios e prospecção.
- Nova aba "8. Impactos financeiros": com o balanço, os balancetes, a ECD e a ECF, o sistema projeta de 2025 a 2033 (moeda constante) a receita pelo crescimento histórico (CAGR dos exercícios importados, sem a inflação), o EBITDA sem e com a reforma, IR/CSLL, investimentos, capital de giro com o split, o fluxo de caixa livre e o caixa acumulado, e o valuation (fluxo descontado com perpetuidade); alerta de caixa negativo; premissas editáveis; Excel com fórmulas (Premissas, Fluxo de caixa, Valuation). Cada ECD/ECF/balanço importado entra no histórico de exercícios.
- Documentos: botão "Incluir" em cada documento pendente (o arquivo é analisado na hora; se não for reconhecido, fica na categoria escolhida) e "Excluir" em cada documento recebido (os dados que vieram só dele saem da análise).
- Menu na ordem de trabalho, com grupos: Análises (cadastro, empresas, diagnóstico, split payment, estudo geral, segmentos, prospecção, comercial), Normas e notícias (legislação, controles, notícias), Modelos e cursos (propostas, curso) e Entregas (nova aba Relatórios, com todos os relatórios da empresa escolhida e os gerais).

## v3.56 — 2026-11-30 · Reforma Tributária: abas Diagnóstico e Split payment, leitura no celular
- Nova aba "Diagnóstico": escolhe a empresa e mostra o diagnóstico geral de 2026 a 2033 — carga hoje → 2033, efeito no EBITDA, valor da empresa, capital de giro do split, gráfico da transição, impactos ano a ano (carga, tributo, EBITDA, acumulado, capital de giro e custo financeiro), impactos econômicos (margem, preço para manter a margem, benefícios de ICMS) e financeiros (split, NCG, saldos credores, créditos e erros), pontos de atenção e passo a passo; gera o diagnóstico em PowerPoint e PDF (16:9), o dossiê completo e a memória de cálculo.
- Nova aba "Split payment": a base do split em um só lugar (como funciona, dúvidas, exemplo, legislação, notícias, documentos com pedido por e-mail/WhatsApp) e a simulação completa da empresa escolhida, com extratos e relatórios em PDF, Excel e PowerPoint.
- Celular: tabelas largas viram cartões (cada linha um cartão com o nome de cada coluna), com opção "Ver como tabela"; o iPhone não amplia mais o texto sozinho; cabeçalho sem sobreposição; botão "Aa" no topo com tamanho de leitura compacto, normal ou grande (no celular começa compacto). Vale para todos os sistemas.

## v3.55 — 2026-11-30 · Reforma Tributária: treinamento completo editável (PowerPoint, PDF e vídeo da Kim até 15 min)
- Na aba "Curso e vídeo": treinamento completo da reforma em 5 módulos e 26 slides (por que a reforma e os novos tributos; a transição de 2026 a 2033; como o imposto é calculado; como é pago, com split payment, apuração assistida e cashback; impactos e preparação), cada slide com tópicos, base legal e a fala da Kim.
- Conteúdo editável pela equipe quando a legislação muda: editar, incluir, reordenar e remover slides, registrar revisão (data, quem e o que mudou) e voltar ao padrão; a data de revisão sai no PowerPoint, no PDF e no vídeo.
- PowerPoint e PDF 16:9 na identidade Kinsey BR (capa, divisórias por módulo, base legal no rodapé de cada slide); roteiro com as 100 falas numeradas, legenda .srt e trilha.
- Vídeo explicativo de 13min50 (estimado): slide à esquerda, Kim em quadro quadrado à direita, legenda e trilha orquestral baixa; assistir no próprio sistema (voz do navegador) e MP4 pela ferramenta ferramentas/video_treinamento.js, com a voz por fala; campo para o link do vídeo publicado (YouTube), embutido no sistema.
- Kim em quadro quadrado (pronto para a imagem de meio corpo) em todos os vídeos; trilha orquestral animada (cordas, pizzicato, metais, tímpanos e pratos) no lugar da trilha de ópera.

## v3.54 — 2026-11-30 · Reforma Tributária: treinamento da Kim com a tela real do sistema
- Novo treinamento em vídeo (1920×1080): o próprio sistema sendo usado com as empresas-modelo, com indicador (cursor, clique e destaque com balão) apontando cada passo, a Kim à direita explicando, legenda embaixo e em faixa .srt, trilha que abaixa nas falas e voz da Kim por fala.
- Roteiro de telas por capítulo: cadastro e abas, nova empresa (CNPJ, CNAE, ZFM, cliente, consultor), documentos e perguntas, dados fiscais e créditos, erros e contratos, premissas, Hoje × 2027–2033, split payment, relatórios, estudo geral, prospecção, segmentos, comercial, legislação, controles, notícias, pergunta à Kim e propostas.
- Ferramenta ferramentas/treinamento_kim.js: o capítulo dura o maior entre a fala e o roteiro; fala, legenda e trilha seguem o início real de cada capítulo.
- Último capítulo da Kim cita a aba Propostas.

## v3.53 — 2026-11-30 · Reforma Tributária: gerador de propostas no modelo Kinsey BR e dúvidas do split payment
- Nova aba "Propostas" (a última): escolhe a empresa do cadastro (nome, CNPJ, segmento, receita, Zona Franca e contato preenchidos), perguntas (porte, segmentos, unidades, Zona Franca, valor-hora, meses de monitoramento) e serviços com preços separados: diagnóstico e impactos até 2033 (contratação inicial), split payment e capital de giro, monitoramento mensal e imersão executiva.
- Preço pelo porte: horas por serviço × valor-hora, +12% por segmento adicional, +8% por unidade adicional, +20% (ZFM) ou +30% (ZFM e restante do país), arredondado a R$ 500; horas e valores editáveis na proposta; tabela de horas, valor-hora, acréscimos, prefixo e próximo número na configuração (só sócio altera).
- Proposta em PDF (16:9) e PowerPoint no layout do modelo Kinsey BR: capa e divisórias com as imagens da marca, carta, contexto com os números da pré-modelagem, escopo, documentos, base normativa, entregáveis, metodologia, cronograma, honorários, despesas acessórias, termo de aceite com resumo das condições, termos e condições gerais (43 cláusulas), equipe e apresentação institucional.
- Numeração controlada (ex.: CP SC 1186-2026) e registro das propostas emitidas (data, empresa, serviços, total, consultor, situação), com reabertura para nova emissão (revisão).
- Na ficha, "Proposta de trabalho" abre o gerador com a empresa escolhida. PowerPoint passa a aceitar imagens; PDF aceita página em paisagem.
- Split payment: dúvidas frequentes (como o banco identifica pela nota ligada ao pagamento, grupo, mútuo e aporte, intermediação e valores de terceiros, retenção a mais, conciliação e compensação, cancelamentos, varejo) e exemplo de empresa fictícia de intermediação (agência de viagens) com o mês de recebimentos e a apuração; também no relatório de split e nas respostas da Kim.
- Testado: proposta de exemplo em PDF e PowerPoint (aberta no LibreOffice), registro e numeração, celular (390 px).

## v3.52 — 2026-11-30 · Reforma Tributária: vídeo único da Kim (MP4) e tutorial da voz original
- Quadro do vídeo com a Kim à direita e o conteúdo à esquerda.
- Vídeo num arquivo único (MP4 1280×720, H.264 + AAC): slides, legenda na tela e em faixa .srt selecionável, trilha em estilo ópera que abaixa nas falas e a voz da Kim. Montagem pela ferramenta ferramentas/video_kim.js (Chromium + ffmpeg) ou no sistema publicado.
- Voz por fala (001, 002…): a linha do tempo, a legenda e o volume da trilha seguem a duração real de cada fala; também aceita uma narração única.
- Tutorial da voz original (.txt) na seção do vídeo: tom, uma gravação por fala, formato, envio, montagem e YouTube, com as 37 falas numeradas.
- Testado: vídeo sem voz e com voz de teste (37 arquivos), legenda e trilha conferidas.

## v3.51 — 2026-11-30 · Reforma Tributária: split payment com balanço, capital de giro, extratos bancários e relatório próprio
- Aba 7 começa com a orientação rápida: não é um imposto a mais, como funciona, o que aparece no extrato (exemplo de R$ 1.265), apuração, quem está sujeito e o que muda; legislação do split com links e notícias de split do portal (atualização diária).
- Balanço e capital de giro: a ECD ou o balanço importado passa a guardar clientes, estoques, fornecedores, tributos a recolher, caixa, dívida e PL; prazos médios (PMR, PME, PMP) viram premissa padrão; balanço de capital de giro projetado de 2025 a 2033 sem e com o split (NCG, investimento no ano, financiamento, custo financeiro, dívida líquida, liquidez corrente) e efeito no valor da empresa (valor presente pela taxa real do valuation, somado ao efeito da reforma no EBITDA).
- Extratos bancários (OFX ou CSV), na aba 7 ou junto com os demais documentos na aba 1: entradas por meio de pagamento (Pix, cartão, boleto, TED, dinheiro), exclusão de resgates, empréstimos e transferências entre contas, antecipações de recebíveis, cobertura da receita e imposto que seria separado mês a mês (2027 e 2033). A participação dos meios alcançados e a antecipação viram premissas do split. Só o resumo mensal é gravado.
- Documentos do split payment (extratos, ECD/balanço, credenciadoras, contas a receber e a pagar, guias pagas, contratos com bancos, fluxo de caixa) com situação recebido/pendente, na aba 1 e na aba 7, e pedido ao cliente por e-mail, cópia para WhatsApp ou abertura direta no WhatsApp (só o que falta).
- Relatório específico de split payment em PDF, Excel com fórmulas (Premissas, Fluxos, Balanço projetado, Extratos, Fontes) e PowerPoint, na aba 9 · Relatórios. Dossiê: explicação "não é um imposto a mais" e lista de documentos.
- Proposta de trabalho com o módulo de split payment; Kim responde "é um imposto a mais?", "quem é obrigado?" e "quais documentos?"; capítulo do curso e vídeo da Kim explicam que é uma forma de pagamento, não um tributo novo.
- Empresas-modelo com balanço-base (prazos) e três com extratos de 12 meses.
- Testado: 7 exemplos, importação de OFX e CSV (aba 1 e aba 7), PDF, Excel (fórmulas conferidas no LibreOffice, sem erros) e PowerPoint, dossiê.

## v3.50 — 2026-11-30 · Reforma Tributária: split payment como simulação (regras em regulamentação)
- Aba da ficha renomeada para "7. Split payment (simulação)", com aviso: previsto na LC 214/2025 (arts. 31 a 35); meios de pagamento, créditos, prazos de repasse e cronograma ainda em regulamentação; valores são simulação com premissas editáveis.
- Dossiê do cliente: por padrão traz só o texto informativo do split payment, sem valores. A simulação com valores entra apenas se o consultor escolher "incluir esta simulação" na aba 7 (vale para o resumo, o passo a passo e a tabela de impactos).
- Capital de giro do split no dossiê agora usa o mesmo cálculo da aba 7 (antes o resumo usava uma estimativa simplificada de 40 dias).
- Marco de 2027, Estudo geral (tela e PDF por segmento), resposta da Kim e vídeo da Kim ajustados para "previsto, em regulamentação".
- Testado: aba no computador e no celular, dossiê com e sem a simulação.

## v3.49 — 2026-11-30 · Reforma Tributária: vídeo da Kim (como o sistema funciona) e tabelas deslizantes no celular
- No fim da aba "Curso e vídeo": vídeo da Kim explicando o sistema na ordem do passo a passo (10 capítulos, 5min05), com a foto da Kim em destaque, anel e ondas animados enquanto ela fala, legenda e barra de progresso.
- Voz suave: escolhe a melhor voz feminina pt-BR do navegador (mais lenta e um pouco mais aguda), com seletor de voz e botão "Ouvir a voz".
- Trilha em estilo ópera composta no navegador (cordas, coro em "ah", soprano com vibrato e reverberação), que cresce a cada capítulo e abaixa quando a Kim fala, voltando nas pausas; controle de volume.
- Vídeo (só no sistema publicado): grava slides, legendas e trilha com o volume abaixando nas falas, e mistura a narração gravada (arquivo de áudio) e, se quiser, uma música própria licenciada. Também: legenda .srt, roteiro .txt e trilha completa em .wav com as pausas nos tempos da legenda.
- Tabelas largas no celular (Empresas, Estudo geral e demais): deslizam para o lado com a primeira coluna fixa e aviso "Deslize a tabela para o lado"; vale para todos os sistemas.
- Testado: computador e celular (390 px), 7 empresas-modelo, trilha renderizada e conferida (nível e redução nas falas).

## v3.48 — 2026-11-30 · Reforma Tributária: Zona Franca de Manaus no cadastro com estudo segregado e split payment
- Cadastro: "Produção na Zona Franca de Manaus?" (não; toda a produção na ZFM; parte na ZFM e parte no restante do país; Área de Livre Comércio), com a receita produzida na ZFM, a natureza dos produtos (consumo final 55%, intermediário 75%, capital 90,25%, informática 100%), o IPI na Tipi de 31/12/2023 e o segmento da unidade fora da ZFM. UF AM sugere ZFM.
- Cálculo da ZFM também sem documentos fiscais: hoje, IPI isento, PIS/Cofins reduzidos e crédito estímulo de ICMS; no modelo novo, crédito presumido de IBS sobre o saldo devedor (art. 450), de CBS de 6% ou 2% (arts. 450 e 454) e de IBS nas compras nacionais (art. 447). ALC: só a CBS de 6% (art. 467).
- Empresa com parte na ZFM e parte no restante do país: estudo segregado em duas unidades, cada uma com as suas regras, e somado no fim (ficha, dossiê e estudo geral).
- Alertas próprios da ZFM: habilitação Suframa e projeto aprovado (art. 442), produtos excluídos (art. 441), natureza do bem, IPI de 6,5% ou mais, uso do crédito presumido (art. 452) e redução de 2029 a 2032 (art. 474), internamento e estorno, segregação da operação mista.
- Sétima empresa-modelo: Eletrodomésticos Norte-Sul (65% em Manaus, 35% em São Paulo).
- Nova aba da ficha "7. Split payment": como o novo imposto será pago (emissão, pagamento, separação, recolhimento, repasse e apuração), imposto destacado, créditos e líquido de 2026 a 2033, capital de giro a mais ou liberado (prazo de recebimento × prazo de recolhimento de hoje), custo financeiro, imposto separado por mês, efeito na antecipação de recebíveis, cenários de retenção líquida e cheia, premissas editáveis (prazo de recebimento do balancete quando houver), alertas, controles e notícias de split payment. Seção no dossiê.

## v3.47 — 2026-11-30 · Reforma Tributária: faixa de notícias e portal de notícias
- Faixa de notícias logo abaixo do cabeçalho, passando o título e a fonte das notícias da reforma; mudanças de lei, decreto, instrução normativa, resolução ou alíquota vêm com o selo ATENÇÃO. Pausa ao passar o mouse; clicar abre a notícia no portal. Sem movimento para quem configurou o aparelho para reduzir animações. No M&A, só aparece na tela da reforma.
- Aba "Notícias" no fim do menu: portal por categoria (legislação e normas, alíquotas, Imposto Seletivo, Zona Franca, Simples, split payment e sistemas, contencioso, impactos e setores), busca, alertas normativos em destaque com atalho para registrar na Legislação, cada notícia com fonte, data, resumo da fonte quando houver, "por que importa" e o link para a reportagem completa; e a base normativa oficial com o link de cada norma.
- Função rtNoticias: mais buscas (instrução normativa, lei complementar, resolução do Comitê Gestor, decreto, nota técnica, STF, impactos por setor), até 120 notícias por dia e o resumo da fonte quando o RSS traz. Sem o servidor, a faixa mostra os marcos da transição e as normas a conferir.

## v3.46 — 2026-11-30 · Reforma Tributária: consulta de carga por segmento (hoje × 2033)
- Estudo geral abre com a consulta rápida por segmento: carga sobre consumo hoje (2026) e em 2033, variação e tendência dos 21 segmentos, do maior aumento à maior redução, com a média real das empresas da base ao lado. "Ver ano a ano" mostra 2026 a 2033; o regime de referência troca entre lucro real e presumido.
- Detalhar um segmento: curva ano a ano, o que separar de caixa a cada R$ 10 mi de receita (aumento de tributo por ano e capital de giro do split payment), caminhos para economizar e o que aumenta a carga; "Resumo do segmento para o cliente (PDF)", de uma página, sem dados de outras empresas.
- Serviços financeiros e planos de saúde: regime específico calibrado para manter a carga (referência = carga mantida, sem documentos). Farmacêutico com ICMS médio de 12% na referência.

## v3.45 — 2026-11-30 · Reforma Tributária: abas em ordem de trabalho e Estudo geral das empresas
- Menu em ordem de trabalho: 1. Cadastro, 2. Empresas, 3. Estudo geral, 4. Prospecção, 5. Segmentos, 6. Comercial, 7. Legislação, 8. Controles, Curso. O sistema abre no Cadastro.
- Cadastro com o passo a passo: equipe (sócios e consultores), empresas cadastradas com o percentual de documentos, as perguntas respondidas, o consultor e o próximo passo de cada uma ("Continuar" abre a ficha), e o registro de exclusões no fim.
- Ficha da empresa em ordem numerada: 1. Documentos e perguntas, 2. Dados fiscais, 3. Créditos, 4. Erros e oportunidades, 5. Contratos, 6. Premissas, 7. Hoje × 2027–2033, 8. Relatórios (dossiê, memória de cálculo, diagnóstico e proposta, com a descrição de cada um), 9. Prospecção e roteiro.
- Estudo geral (só visualização, atualiza conforme o sistema é alimentado): indicadores da base, carga média ponderada de 2026 a 2033 (base, empresas com aumento e com redução), tributos da base por ano (migração para CBS e IBS), quem economiza e quem paga mais, variação média por segmento, mapa segmento × ano e tabela completa; filtros por segmento, tendência, empresas-modelo e documentos fiscais; dicas ao passar o mouse. Cores validadas (contraste e daltonismo).
- Relatórios do cliente (dossiê e diagnóstico preliminar): comparação da empresa com a média do segmento e do sistema, ano a ano, sem citar outras empresas (média só com 3 ou mais empresas).

## v3.44 — 2026-11-30 · Reforma Tributária: cadastro completo, perguntas com explicação e anexo, equipe, empresas-modelo e memória de cálculo em Excel
- Cadastro da empresa em três blocos: empresa (CNPJ com busca na Receita Federal, razão social, fantasia, UF, município, CNAE principal e secundários, segmento, regime, receita, EBITDA, funcionários), cliente (nome, cargo, e-mail, WhatsApp) e consultor responsável. Ao cadastrar, a ficha abre em Documentos e perguntas.
- Segmento pelo CNAE principal e pelos secundários, com a troca do segmento usado no cálculo e o nome livre para "Outros setores". Novo segmento: serviços profissionais (contabilidade, auditoria, advocacia, consultoria, engenharia), com a redução de 30% das profissões regulamentadas.
- Perguntas sobre a reforma: 9 de perfil (exportação, importação, ZFM, grupo, folha, consumidor final, Simples, substituição tributária, contratos longos), que viram parâmetros do cálculo, e as 12 de preparação; cada uma com sim/parcial/não, explicação e documento anexado (lido e analisado na hora).
- Balanço ou balancete em Excel ou PDF entra no cálculo (receita, EBITDA, lucro), além de ECD e ECF.
- Seis empresas-modelo com cálculo completo (serviços profissionais e distribuidora com benefício de ICMS com aumento de carga; saúde, laticínio, metalúrgica e eletroeletrônicos da ZFM com redução), que podem ser excluídas e incluídas de novo.
- Equipe: sócios e consultores. Só sócio exclui empresa cadastrada; a exclusão fica registrada (nome, e-mail, data e motivo) e pode ser desfeita por sócio. Envio do acesso ao consultor por e-mail, Gmail ou WhatsApp, com link direto para a ficha (convite com link de senha quando quem envia é administrador).
- Memória de cálculo em Excel com fórmulas e vínculos entre as abas: premissas, vendas por NCM, compras e créditos, apuração atual, apuração nova, transição 2026–2033, erros e oportunidades e fontes, com a origem de cada número (XML e CFOP, SPED E110/E111/C170/C190, EFD Contribuições M200/M600, ECD, ECF).

## v3.43 — 2026-11-30 · KinseyTec – Reforma Tributária como sistema próprio
- Novo sistema "KinseyTec – Reforma Tributária" (produtos/reforma/segmentos/tributario), separado do M&A: projeto Firebase próprio (kinseytec-reforma), com banco, usuários e arquivos próprios. Endereço depois de publicado: https://kinseytec-reforma.web.app.
- Abre direto no Painel da reforma; o menu tem só Painel, Empresas, Segmentos, Legislação, Comercial, Controles e Curso; as telas do M&A ficam fora. Kim no canto inferior direito. Começa sem dados de exemplo.
- Construtor: um segmento pode herdar outro ("base": "ma/capital" no seg.json): os módulos da reforma são os mesmos nos dois sistemas, sem código duplicado. A marca dos PDFs sai como Kinsey BR.
- Guia de publicação próprio (fb/COMO_PUBLICAR.md do segmento): criar o projeto, publicar pelo Cloud Shell e primeiro acesso.
- M&A: texto da Painel vazia fala em 20 segmentos.

## v3.42 — 2026-11-30 · Reforma tributária: diagnóstico com documentos da empresa, Kim, 20 segmentos e curso
- Cadastro inicial automatizado: nova empresa pelo CNPJ com consulta à Receita Federal (razão social, CNAE, UF, porte, Simples, capital) e ficha aberta em "Documentos e perguntas", com a lista de documentos-base (essencial, importante, complementar), o percentual do dossiê de documentos e o que pedir ao cliente.
- Importação em lote (vários arquivos, .zip ou arrastar): o sistema reconhece e organiza cada documento por relevância: XML de NF-e/NFC-e, CT-e e NFS-e; SPED EFD ICMS/IPI e EFD Contribuições; ECD e ECF (receita, EBITDA, lucro e regime pela ECF); planilhas de compras e vendas (Excel/CSV); contrato social, cartão CNPJ, certidões, termos de acordo de ICMS, saldos credores, Suframa e contratos comerciais. Guarda o resultado de cada documento, não o arquivo.
- Apuração comparada com dados reais: carga atual pelo SPED (E110, M200/M600) ou pelos documentos; cada venda recalculada pelo tratamento do NCM (zero, 60%, cheia, regimes específicos; editável) e cada compra pelo tipo (insumo, importação, ativo, uso e consumo, energia, comunicação, frete, serviços); créditos de hoje × novo modelo; Simples com crédito limitado; ZFM (arts. 445, 447 e 450); curva 2026–2033 por tributo; split payment (capital de giro). XML e SPED das mesmas notas não são contados em dobro.
- Erros, riscos e oportunidades com valor estimado: ICMS na base do PIS/Cofins (Tema 69), insumos sem crédito de PIS/Cofins, crédito de ICMS em uso e consumo, ICMS destacado errado, NCM ausente, alíquota interestadual incoerente, NF-e de 2026 sem IBS/CBS de teste, benefício na apuração (E111), ativo sem CIAP, saldos credores, fornecedores do Simples, transferências e vendas para a ZFM. Conferência do regime e da situação dos maiores fornecedores na Receita Federal.
- Análise de contratos (PDF, Word, texto): vigência após 2027, falta de reequilíbrio tributário, preço com tributos inclusos, tributos extintos citados, índice de reajuste, retenções; modelo de cláusula de reequilíbrio.
- Dossiê completo (PDF): sumário executivo, base analisada, como apura hoje, como ficará de 2026 a 2033, vendas por tratamento e UF, compras e créditos, ZFM, erros e oportunidades, contratos, impactos econômicos e financeiros, passo a passo até 2033, controles, base normativa e limitações. Também em Relatórios do target.
- Kim, assistente no canto inferior direito (todas as telas): responde pela base de conhecimento da reforma (perguntas frequentes, legislação, 20 segmentos, ZFM) e sobre a empresa aberta; o que a base não cobre é registrado para a equipe técnica. Aba de notícias da reforma alimentada pela nova função agendada rtNoticias (todo dia às 7h10), com alertas de lei, decreto, resolução ou alíquota para registrar na legislação.
- 20 segmentos para a prospecção (novos: mineração, serviços financeiros, educação, telecomunicações, farmacêutico e cosméticos, química e plásticos, têxtil e calçados, automotivo, papel e celulose, bares/restaurantes/hotelaria/turismo) e "Outros setores" para qualquer CNAE; reconhecimento pela faixa de CNAE mais específica. Público-alvo a partir de R$ 20 mi de receita (filtro e prioridade).
- Curso "Reforma tributária em 6 minutos" (10 capítulos, slides, narração pela voz do navegador e legendas) e vídeo para o YouTube (WebM 1280×720, legenda .srt, roteiro, título, descrição com capítulos e tags). A geração do vídeo só é liberada no sistema publicado.
- Empresas da prospecção na nova coleção "rtemp" do Firebase (regras por cliente); as da versão 3.41 migram sozinhas.

## v3.41 — 2026-11-30 · Reforma tributária: legislação, 10 segmentos, empresas, simulação e comercial
- Nova aba "Reforma tributária" no menu (depois do ESG), com 6 partes: Painel, Empresas e prospecção, 10 segmentos, Legislação e alíquotas, Roteiro comercial e Controles.
- Painel: contagem até a virada de 2027, próximos passos priorizados (quem abordar primeiro, etapa, próxima ação e produto Kinsey indicado), cronologia 2026–2033 e normas a reconferir.
- Legislação e alíquotas: base normativa em camadas (EC 132/2023, LC 214/2025, LC 227/2026, Decreto 12.955/2026, Resolução CGIBS 6/2026, NT 2025.002, pendências do Senado e do Imposto Seletivo, reforma da renda), com situação e data da última conferência; "Conferi hoje", registro de norma nova ou alteração e alerta para norma sem conferência há mais de 30 dias. Alíquotas de referência editáveis (com histórico) valem para todas as simulações. Quadro da Zona Franca de Manaus e Áreas de Livre Comércio (arts. 443 a 474) e fontes oficiais.
- 10 segmentos (agro, alimentos e bebidas, indústria, atacado, varejo, energia/combustíveis/mineração, saúde, construção e imobiliário, serviços e tecnologia, transporte e logística): tendência, o que reduz e o que aumenta a carga, tratamento, controles, perguntas, gancho, produto indicado e empresas de referência.
- Empresas e prospecção: targets da base e empresas de prospecção (cadastro novo ou as 54 empresas de referência dos 10 segmentos), com pontuação pelos sinais de prospect qualificado do treinamento comercial, prioridade (alta, média, triagem), funil (seleção, abordagem, descoberta, encaminhamento, proposta, fechado, retomar), decisor, frente de dor, registro das perguntas do cliente e roteiro do perfil. Filtros por segmento, tendência (aumento, redução, misto) e prioridade. Empresa de referência sem dados próprios mostra a tendência do segmento, não um número.
- Simulação 2026–2033 (pré-modelagem): carga atual (PIS/Cofins pelo regime, ICMS, ISS e IPI com crédito restrito) × CBS/IBS por fora sobre o valor adicionado, ano a ano pela cronologia oficial; efeito no EBITDA com repasse ao preço (B2B e consumidor), efeito no enterprise value pelo WACC do valuation, deságio de saldos credores de ICMS e PIS/Cofins, Simples (permanecer × regime regular), Imposto Seletivo e ZFM. Questionário de preparação (12 perguntas) e pontos de atenção com recomendações.
- Dossiê do target (aba Risco): cartão "Impacto da reforma no target" com a simulação, premissas, questionário e recomendações para o contrato. Valuation (síntese): efeito da reforma no valor, fora do FCD, como cenário ou ajuste de preço. Relatório de Due Diligence: seção "Reforma tributária" no completo e resumo no resumido.
- PDFs: diagnóstico preliminar da reforma (empresa ou target) e proposta de trabalho no formato das propostas Kinsey BR (carta, contexto, escopo em 3 fases, controles, base normativa, cronograma e honorários; sem valor informado sai "a definir" para a mesa técnica). Ambos também em Relatórios do target.
- Configuração "reforma_tributaria" por cliente no Firebase; o backup do cliente passa a ler as configurações em lotes de 10 (antes só as 10 primeiras).

## v3.40 — 2026-11-29 · ESG com foco no target em consulta
- Aba ESG focada no target em consulta: cada tabela mostra só ele (destacado e sempre em 1º); "Ver os demais targets" expande e "Mostrar só ..." volta.
- Lista de investidores que exigem ESG mostra só os ligados ao target em consulta pela tese ESG; "Ver os demais investidores" expande.
- O filtro de situação (red flag, atenção, verde, sem nota) abre as listas com os targets daquela situação.
- Tabelas sem linhas espremidas: colunas de texto com largura mínima.

## v3.39 — 2026-11-29 · ESG mais sintético: materialidade no topo, filtro por situação e matriz mais clara
- Aba ESG começa pela materialidade do target em análise (o último aberto no dossiê; sem dossiê aberto, o de maior risco), com a matriz, o risco ESG e os temas por risco; dá para trocar de target e abrir o dossiê. A materialidade da carteira fica logo abaixo, recolhida.
- Filtro por situação ESG em todas as tabelas de targets: red flag (alerta alto ou nota abaixo de 50), atenção (50 a 74), verde (75 ou mais) e sem nota, com a quantidade de cada um.
- Listas sintéticas: cada tabela mostra 5 linhas e o botão "Ver todos" expande.
- Matriz de materialidade com fundo em faixas de risco (verde, amarelo, vermelho), fundo mais claro, bolinhas e nomes sem sobrepor e o quadro "Como ler a materialidade".
- Publicação automática: o script de configuração usa o nome do repositório como o GitHub informa (Kinseytec/Kinseytec).

## v3.38 — 2026-11-29 · ESG: dupla materialidade, clima (IFRS S2) e prontidão regulatória
- Dupla materialidade com as duas lentes: impacto (GRI 3) e financeira (IFRS S1), horizonte típico do efeito (curto, médio, longo prazo) e validação do analista por tema (material ou não, com justificativa obrigatória, autor e data). Clima sempre avaliado: se não for material, o sistema pede a justificativa (IFRS S2).
- Riscos e oportunidades climáticos (IFRS S2): físicos (agudos e crônicos) e de transição (política e legal, mercado, reputação, mercado de capitais), pelo endereço, setor, red flags e práticas; oportunidades de eficiência e mercado.
- Prontidão regulatória do target para a CVM 193 (CBPS 01/02 = IFRS S1/S2), o Formulário de Referência (item ASG) e o Anexo ASG da B3, com o que falta. Compradores listados na base: aviso de que o target entra no relatório e no inventário de emissões deles depois da compra.
- Normas de referência (GRI e IFRS) e ODS por tema; regra contra greenwashing nos textos. Tudo no dossiê, na aba ESG, no relatório ESG do target, no da carteira e na Due Diligence. Marco regulatório de referência em fb/ESG_MARCO_REGULATORIO.md (pontos "[conferir]" a validar no texto vigente).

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
