/* ================= KinseyTec – ESG · CONTEÚDO DA DILIGÊNCIA (multissetor) =================
   Empresa avaliada (cliente contratante) no centro; fornecedores diretos (N1), subfornecedores e terceirizados (N2)
   e as origens das matérias-primas (N3). Serve a indústria, varejo, alimentos, agro, energia, construção e serviços. */
const CLIENTE_PADRAO = {nome:"Empresa avaliada", local:"São Paulo/SP", lat:-23.55, lng:-46.63};

/* Cotações: referências de mercado (câmbio e carbono). A barra mostra só o que estiver registrado. */
const PRACAS_BR = [["USD","Dólar comercial (R$)"],["EUR","Euro (R$)"]];
const INTL = [["EUA","EU ETS · crédito de carbono","€/tCO2e"],["VCM","Mercado voluntário de carbono","US$/tCO2e"]];
const PRECO = {bar:["USD","EUR"], barLabel:{USD:"Dólar",EUR:"Euro"}, fonteEx:"Banco Central (PTAX)",
  hist:[["USD","Dólar"],["EUR","Euro"],["EUA","EU ETS"]],
  links:[["Banco Central · PTAX","https://www.bcb.gov.br/estabilidadefinanceira/historicocotacoes"],["Sistema Brasileiro de Comércio de Emissões (Lei 15.042/2024)","https://www.gov.br/mma"],["EU ETS (ICE Endex)","https://www.ice.com/products/197/EUA-Futures"]]};

/* Investigação (fontes públicas): id, rótulo, tipo, pontos, critério */
const INV = [
 ["divida","Dívida ativa (PGFN / estado / município)","sn",2,"Regularidade fiscal"],
 ["protestos","Protestos em cartório","sn",1,"Regularidade fiscal"],
 ["proc_trab","Processos trabalhistas relevantes (acidentes, assédio, terceirização irregular)","sn",2,"Condições de trabalho"],
 ["proc_crim","Processos criminais da empresa ou dos sócios","sn",3,"Integridade"],
 ["pep","Sócio ou administrador politicamente exposto (PEP / envolvimento político)","sn",2,"Integridade"],
 ["prisao","Sócio preso, denunciado ou sob investigação","sn",4,"Integridade"],
 ["rotat","Sócios abrem e fecham empresas rapidamente (CNPJs baixados ou inaptos nos últimos 3 anos)","num",3,"Perfil societário"],
 ["midia","Mídia negativa (trabalho escravo, desmatamento, poluição, corrupção, fraude)","sn",2,"Integridade"],
 ["ceis","Empresa no CEIS ou no CNEP (inidôneas, suspensas ou punidas pela Lei Anticorrupção)","sn",5,"Listas restritivas"],
 ["mte","Cadastro de Empregadores do MTE (lista suja)","sn",6,"Condições de trabalho"],
 ["ibama","Embargo ou autuação ambiental (IBAMA / órgão estadual)","sn",4,"Origem e território"],
 ["licenca","Atividade sem licença ambiental válida (ou licença vencida)","sn",3,"Licença ambiental"],
 ["contam","Área contaminada ou passivo ambiental registrado (CETESB, INEA, FEAM ou órgão estadual)","sn",3,"Poluição e resíduos"],
 ["desmat","Desmatamento após 31/12/2020 na área de origem (PRODES / MapBiomas Alerta) — critério EUDR","sn",6,"Desmatamento e EUDR"],
 ["ti_uc","Sobreposição com Terra Indígena, quilombola ou Unidade de Conservação","sn",6,"Direitos territoriais"]
];
const UF_CENTER = {AC:[-9.0,-70.5],AL:[-9.6,-36.6],AP:[1.4,-51.8],AM:[-4.2,-62.5],BA:[-13.5,-40.5],CE:[-5.2,-39.5],DF:[-15.8,-47.9],ES:[-19.5,-40.6],GO:[-16.0,-49.6],MA:[-5.0,-45.3],MT:[-12.6,-55.9],MS:[-20.5,-54.8],MG:[-18.5,-44.6],PA:[-3.8,-52.5],PB:[-7.1,-36.8],PR:[-24.6,-51.6],PE:[-8.4,-37.9],PI:[-7.4,-42.7],RJ:[-22.2,-42.7],RN:[-5.8,-36.6],RS:[-29.7,-53.3],RO:[-10.9,-62.8],RR:[2.0,-61.4],SC:[-27.3,-50.4],SP:[-22.3,-48.6],SE:[-10.6,-37.4],TO:[-10.2,-48.3]};

/* Questionamentos por nível. risk = resposta que gera indicador de risco; 4º item = pontos (opcional). */
const Q = {
 N1:[
  {g:"Identificação e societário", items:[
   ["n1_01","A empresa está ativa na Receita Federal e tem inscrições estaduais e municipais regulares?","nao"],
   ["n1_02","Possui certidões negativas válidas (federal, estadual, municipal, FGTS e trabalhista)?","nao"],
   ["n1_03","Algum sócio ou administrador participa, ou participou nos últimos 5 anos, de empresa hoje baixada ou inapta?","sim"],
   ["n1_04","Houve troca de CNPJ, cisão ou sucessão de empresas do grupo nos últimos 3 anos?","sim"]]},
  {g:"Meio ambiente e clima", items:[
   ["n1_05","Possui licença ambiental de operação válida (ou dispensa formal) para todas as unidades?","nao",3],
   ["n1_06","Faz inventário de emissões de gases de efeito estufa (GHG Protocol, escopos 1 e 2)?","nao"],
   ["n1_07","Resíduos e efluentes têm destinação comprovada (MTR, CDF, contratos e laudos)?","nao",2],
   ["n1_08","Sofreu autuação ou embargo ambiental nos últimos 5 anos?","sim",3],
   ["n1_09","As matérias-primas de origem florestal ou agropecuária são rastreadas e livres de desmatamento?","nao",3]]},
  {g:"Subfornecedores e origem", items:[
   ["n1_10","Entregou a lista de subfornecedores e origens dos últimos 12 meses (nome, CNPJ/CPF, município, volume)?","nao"],
   ["n1_11","Tem contratos com cláusulas de trabalho decente, meio ambiente e anticorrupção com os subfornecedores?","nao"],
   ["n1_12","Faz homologação socioambiental dos subfornecedores (KYC, lista suja, embargos, CEIS/CNEP)?","nao"],
   ["n1_13","Paga fornecedores somente por meio bancário, em nome do emitente da nota fiscal?","nao"],
   ["n1_14","Realiza pagamentos em espécie ou a terceiros?","sim"]]},
  {g:"Trabalho, integridade e LGPD", items:[
   ["n1_15","A empresa ou seus sócios constam, ou já constaram, no Cadastro de Empregadores do MTE (trabalho análogo ao de escravo)?","sim",5],
   ["n1_16","Todos os trabalhadores estão registrados (CLT/eSocial) ou formalmente contratados, inclusive terceirizados?","nao"],
   ["n1_17","Tem programa de saúde e segurança do trabalho (PGR/PCMSO) com indicadores de acidentes?","nao"],
   ["n1_18","Possui código de conduta, programa de integridade e canal de denúncia em funcionamento?","nao"],
   ["n1_19","Já recebeu denúncia ou autuação por trabalho infantil, análogo ao escravo, corrupção ou dano ambiental?","sim"],
   ["n1_20","Assinou o NDA e o termo LGPD autorizando o repasse das informações à empresa contratante?","nao"]]}],
 N2:[
  {g:"Operação", items:[
   ["n2_01","Emite nota fiscal para todos os fornecimentos e serviços prestados?","nao"],
   ["n2_02","A capacidade produtiva ou de prestação é compatível com o volume fornecido?","nao"],
   ["n2_03","Possui licença ambiental e alvarás válidos para a atividade?","nao",3],
   ["n2_04","Resíduos perigosos e efluentes têm destinação comprovada?","nao",2]]},
  {g:"Origem e pagamentos", items:[
   ["n2_05","Entregou a lista das origens das matérias-primas (N3) com CPF/CNPJ, município e volume?","nao"],
   ["n2_06","Mantém cadastro dos fornecedores e segregação dos lotes por origem?","nao"],
   ["n2_07","Paga fornecedores em espécie ou em nome de terceiros?","sim"]]},
  {g:"Trabalho e conformidade", items:[
   ["n2_08","Todos os trabalhadores estão formalmente contratados (CLT, temporário ou terceiro regular)?","nao"],
   ["n2_09","Os trabalhadores usam EPIs e há registro de acidentes e treinamentos (NRs)?","nao"],
   ["n2_10","Sofreu fiscalização trabalhista ou ambiental com autuação nos últimos 5 anos?","sim"],
   ["n2_11","Assinou o NDA e o termo LGPD?","nao"]]}],
 N3:[
  {g:"Origem e território", items:[
   ["n3_01","Possui inscrição estadual (produtor rural ou industrial) ativa e emite nota fiscal?","nao"],
   ["n3_02","A unidade de origem tem CAR ativo (área rural) ou licença ambiental (indústria ou extração)?","nao",3],
   ["n3_03","Existe embargo ambiental (IBAMA ou órgão estadual) sobre a área?","sim",4],
   ["n3_04","Houve abertura de área (desmatamento) após 31/12/2020, mesmo com autorização?","sim",5],
   ["n3_05","Existe conflito com comunidades indígenas, quilombolas ou tradicionais na área ou no entorno?","sim",4]]},
  {g:"Trabalho e condições", items:[
   ["n3_06","Há menores de 18 anos trabalhando em atividade perigosa ou insalubre?","sim",5],
   ["n3_07","Os trabalhadores têm alojamento, água potável, sanitários e EPIs adequados?","nao"],
   ["n3_08","Existe retenção de documentos, dívida com o empregador ou restrição de saída?","sim",6],
   ["n3_09","Os trabalhadores são registrados ou contratados de forma regular?","nao"]]},
  {g:"Venda", items:[
   ["n3_10","Recebe o pagamento por transferência bancária em seu nome?","nao"],
   ["n3_11","Assinou o termo de consentimento LGPD?","nao"]]}]
};

/* Checklist documental */
const DOCS = {
 N1:["Contrato social e alterações","Cartão CNPJ e inscrições","Certidões negativas (RFB/PGFN, SEFAZ, município, FGTS, CNDT)","Licenças ambientais e alvarás","Inventário de emissões (GHG Protocol)","Relatório de sustentabilidade (GRI / IFRS S1 e S2)","Código de conduta e programa de integridade","Política de direitos humanos e de compras responsáveis","Lista de subfornecedores e origens","Contratos com a empresa contratante","Comprovantes de destinação de resíduos (MTR / CDF)","Certificações (ISO 14001, ISO 45001, FSC, RTRS, Bonsucro), se houver"],
 N2:["Cartão CNPJ e inscrição estadual","Certidões negativas","Licença ambiental e alvarás","Notas fiscais de fornecimento (amostra)","Lista das origens das matérias-primas","Contratos com as origens","Comprovantes de pagamento","Registro de empregados (eSocial)","PGR e PCMSO (saúde e segurança)"],
 N3:["Documento do fornecedor de origem (CPF ou CNPJ)","Inscrição estadual","Nota fiscal","Recibo do CAR ou licença ambiental","Comprovante de área / matrícula / posse ou de lavra","Comprovantes de venda e recebimento","Termo de consentimento LGPD"]
};

/* Inspeção física */
const INSP = {
 N1:[["i_ops","Operação e capacidade compatíveis com o volume fornecido"],["i_amb","Controles ambientais (efluentes, emissões, resíduos e armazenamento de produtos perigosos)"],["i_lote","Rastreio de lote: fornecimento à empresa → subfornecedor → origem"],["i_mon","Homologação socioambiental de subfornecedores testada com amostra"],["i_trab","Condições de trabalho, EPIs e segurança nas unidades"]],
 N2:[["i_ctrl","Controles de recebimento e segregação por origem"],["i_cap","Operação compatível com a capacidade instalada"],["i_amb","Licença, resíduos e efluentes conferidos no local"],["i_lote","Lotes rastreáveis até a origem"],["i_trab","Condições de trabalho dos empregados e terceirizados"]],
 N3:[["i_prop","Existência da unidade de origem confirmada no local"],["i_area","Área compatível com o CAR, a licença e as imagens de satélite"],["i_veg","Sem sinais de abertura recente de vegetação nativa"],["i_trab","Alojamentos, EPIs e condições de trabalho adequadas"],["i_men","Ausência de menores em atividade proibida"]]
};

const EV_TYPES = ["Foto da operação / unidade","Foto do estoque / armazém","Foto dos controles ambientais","Foto da origem (fazenda, mina ou fábrica)","Nota fiscal","Pedido de compra","Contrato","Licença ambiental","Inventário de emissões","Relatório de sustentabilidade","Comprovante de destinação de resíduos (MTR / CDF)","Recibo do CAR","Mapa / polígono da área","Comprovante de pagamento","Registro de empregados","Certificação","Análise de satélite (PRODES/DETER)","Outro"];
const PHOTO_TYPES = ["Foto da operação / unidade","Foto do estoque / armazém","Foto dos controles ambientais","Foto da origem (fazenda, mina ou fábrica)"];

const SUP_TYPES = {N1:["Fornecedor direto","Indústria / fabricante","Distribuidor / atacadista","Prestador de serviço","Transportadora / operador logístico"],N2:["Subfornecedor","Terceirizado","Intermediário / revenda","Cooperativa","Beneficiador"],N3:["Produtor rural","Extração / mineração","Fabricante de insumo","Cooperativa de origem","Catador / reciclagem"]};
const UFS = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];
/* Capacidade de referência por área (kg/ha). Multissetor: sem referência única; a empresa calibra se usar. */
const PROD_REF = {};

/* Municípios de referência (capitais, polos industriais e regiões agropecuárias) — coordenadas da sede */
const MUNI = [
 ["São Paulo","SP",-23.550,-46.633],["Campinas","SP",-22.905,-47.061],["Guarulhos","SP",-23.454,-46.533],["São Bernardo do Campo","SP",-23.694,-46.565],["Sorocaba","SP",-23.502,-47.458],["Ribeirão Preto","SP",-21.177,-47.810],["Cubatão","SP",-23.895,-46.425],["Santos","SP",-23.961,-46.333],
 ["Rio de Janeiro","RJ",-22.907,-43.173],["Duque de Caxias","RJ",-22.786,-43.312],["Volta Redonda","RJ",-22.523,-44.104],["Macaé","RJ",-22.371,-41.787],
 ["Belo Horizonte","MG",-19.917,-43.934],["Contagem","MG",-19.932,-44.054],["Betim","MG",-19.968,-44.198],["Ipatinga","MG",-19.468,-42.537],["Itabira","MG",-19.619,-43.227],["Uberlândia","MG",-18.912,-48.275],
 ["Curitiba","PR",-25.428,-49.273],["Ponta Grossa","PR",-25.095,-50.162],["Cascavel","PR",-24.957,-53.455],["Paranaguá","PR",-25.520,-48.509],
 ["Porto Alegre","RS",-30.034,-51.217],["Caxias do Sul","RS",-29.168,-51.179],["Passo Fundo","RS",-28.262,-52.407],
 ["Florianópolis","SC",-27.595,-48.548],["Joinville","SC",-26.304,-48.846],["Blumenau","SC",-26.919,-49.066],["Chapecó","SC",-27.100,-52.615],
 ["Vitória","ES",-20.315,-40.312],["Serra","ES",-20.128,-40.307],["Salvador","BA",-12.977,-38.501],["Camaçari","BA",-12.697,-38.324],["Luís Eduardo Magalhães","BA",-12.096,-45.786],
 ["Recife","PE",-8.047,-34.877],["Ipojuca","PE",-8.398,-35.063],["Fortaleza","CE",-3.717,-38.543],["São Luís","MA",-2.530,-44.300],["Balsas","MA",-7.533,-46.035],
 ["Manaus","AM",-3.119,-60.022],["Belém","PA",-1.455,-48.490],["Marabá","PA",-5.368,-49.117],["Parauapebas","PA",-6.068,-49.902],["Paragominas","PA",-2.997,-47.353],
 ["Goiânia","GO",-16.686,-49.264],["Rio Verde","GO",-17.798,-50.928],["Brasília","DF",-15.794,-47.882],["Cuiabá","MT",-15.601,-56.097],["Sorriso","MT",-12.545,-55.711],["Rondonópolis","MT",-16.470,-54.636],
 ["Campo Grande","MS",-20.469,-54.620],["Dourados","MS",-22.221,-54.806],["Três Lagoas","MS",-20.751,-51.678],["Palmas","TO",-10.184,-48.333],["Porto Velho","RO",-8.761,-63.904],["Teresina","PI",-5.089,-42.802]
];

const CLAUSES = [
 ["c_origem","Origem e rastreabilidade das matérias-primas até a unidade de origem"],
 ["c_desmat","Desmatamento e conversão zero após 31/12/2020 nas origens florestais e agropecuárias"],
 ["c_trab","Proibição de trabalho análogo ao escravo e de trabalho infantil; saúde e segurança (CLT, NRs, ECA)"],
 ["c_terr","Respeito a Terras Indígenas, quilombolas, Unidades de Conservação e consulta prévia"],
 ["c_amb","Conformidade ambiental: licenças válidas, resíduos e efluentes com destinação comprovada"],
 ["c_clima","Informação de emissões de gases de efeito estufa e metas de redução (escopo 3 da empresa)"],
 ["c_aud","Direito de auditoria e inspeção pela empresa contratante ou terceiro independente"],
 ["c_lgpd","Confidencialidade e tratamento de dados pessoais conforme a LGPD"],
 ["c_anti","Anticorrupção (Lei 12.846/2013), veracidade das informações e rescisão por não conformidade grave"]
];

const NDA_VERSION = "minuta v0.1 — para avaliação jurídica";
const NDA_TEXT = [
 ["1. Partes e objeto","Este termo é celebrado entre a Kinsey Allen Brasil Auditoria e Consultoria Ltda. (\"Kinsey BR\") e o fornecedor identificado abaixo, no âmbito da avaliação ESG da cadeia de suprimentos contratada pela empresa contratante da Kinsey BR."],
 ["2. Confidencialidade","A Kinsey BR manterá sigilo sobre as informações comerciais, fiscais, ambientais e operacionais recebidas e as usará somente para a avaliação. O fornecedor autoriza o repasse dos resultados e das evidências à empresa contratante, que se obriga ao mesmo sigilo."],
 ["3. Dados pessoais tratados (LGPD, Lei 13.709/2018)","Nome, CPF, cargo, contato e assinatura de responsáveis; endereços, coordenadas e polígonos das unidades e áreas de origem; fotografias com data e geolocalização; dados de contratação de empregados, sem dados sensíveis."],
 ["4. Finalidade e base legal","Avaliar o desempenho ambiental, social e de governança da cadeia de suprimentos, a origem lícita das matérias-primas e a realidade das transações, inclusive para relatórios de sustentabilidade (IFRS S1 e S2, GRI) e exigências de clientes e investidores. Bases legais: cumprimento de obrigação legal ou regulatória (art. 7º, II), exercício regular de direitos em contrato (art. 7º, VI) e legítimo interesse (art. 7º, IX)."],
 ["5. Compartilhamento","A empresa contratante (destinatária dos resultados), advogados e auditores da Kinsey BR e provedores de hospedagem do aplicativo, sob contrato de confidencialidade. Consultas a bases públicas (Receita Federal, SEFAZ, SICAR, IBAMA, órgãos ambientais estaduais, MTE, CEIS/CNEP, PRODES/MapBiomas, tribunais)."],
 ["6. Retenção e segurança","Os dados ficam guardados pelo prazo da avaliação e pelo período exigido pelas normas de auditoria e asseguração (mínimo de 5 anos), com acesso restrito e registro de quem consultou."],
 ["7. Direitos do titular","Confirmação, acesso, correção, anonimização, portabilidade, informação sobre compartilhamento e revogação do consentimento (art. 18), pelo canal do Encarregado (DPO) da Kinsey BR."],
 ["8. Declaração de veracidade","O fornecedor declara que as informações, documentos, polígonos e fotos enviados são verdadeiros e correspondem à realidade da operação, ciente de que divergências serão registradas como achado de risco."]
];

/* Traduções (EN) do conteúdo do segmento */
const EN_SEG = {
"Identificação e societário":"Identification and corporate","Meio ambiente e clima":"Environment and climate","Subfornecedores e origem":"Sub-suppliers and origin","Trabalho, integridade e LGPD":"Labor, integrity and LGPD","Operação":"Operations","Origem e pagamentos":"Origin and payments","Trabalho e conformidade":"Labor and compliance","Origem e território":"Origin and land","Trabalho e condições":"Labor and conditions","Venda":"Sale",
"Licença ambiental":"Environmental license","Poluição e resíduos":"Pollution and waste","Listas restritivas":"Restricted lists","Desmatamento e EUDR":"Deforestation and EUDR","Direitos territoriais":"Land rights",
"Fornecedor direto":"Direct supplier","Indústria / fabricante":"Industry / manufacturer","Distribuidor / atacadista":"Distributor / wholesaler","Prestador de serviço":"Service provider","Transportadora / operador logístico":"Carrier / logistics operator","Subfornecedor":"Sub-supplier","Terceirizado":"Contractor","Intermediário / revenda":"Intermediary / reseller","Beneficiador":"Processor","Produtor rural":"Farmer","Extração / mineração":"Extraction / mining","Fabricante de insumo":"Input manufacturer","Cooperativa de origem":"Origin cooperative","Catador / reciclagem":"Waste picker / recycling",
"Foto da operação / unidade":"Photo of operation / site","Foto do estoque / armazém":"Photo of stock / warehouse","Foto dos controles ambientais":"Photo of environmental controls","Foto da origem (fazenda, mina ou fábrica)":"Photo of origin (farm, mine or plant)","Inventário de emissões":"Emissions inventory","Relatório de sustentabilidade":"Sustainability report","Comprovante de destinação de resíduos (MTR / CDF)":"Waste disposal record (MTR / CDF)","Certificação":"Certification","Análise de satélite (PRODES/DETER)":"Satellite analysis (PRODES/DETER)",
"Dólar comercial (R$)":"US dollar (R$)","Euro (R$)":"Euro (R$)","EU ETS · crédito de carbono":"EU ETS · carbon allowance","Mercado voluntário de carbono":"Voluntary carbon market",
"Origem e rastreabilidade das matérias-primas até a unidade de origem":"Origin and traceability of raw materials to the origin site","Desmatamento e conversão zero após 31/12/2020 nas origens florestais e agropecuárias":"Zero deforestation and conversion after 31/12/2020 at forest and farm origins","Proibição de trabalho análogo ao escravo e de trabalho infantil; saúde e segurança (CLT, NRs, ECA)":"Ban on slave-like and child labor; health and safety (CLT, NRs, ECA)","Respeito a Terras Indígenas, quilombolas, Unidades de Conservação e consulta prévia":"Respect for indigenous and quilombola lands, protected areas and prior consultation","Conformidade ambiental: licenças válidas, resíduos e efluentes com destinação comprovada":"Environmental compliance: valid licenses, documented waste and effluent disposal","Informação de emissões de gases de efeito estufa e metas de redução (escopo 3 da empresa)":"Greenhouse gas emissions disclosure and reduction targets (company scope 3)","Anticorrupção (Lei 12.846/2013), veracidade das informações e rescisão por não conformidade grave":"Anti-corruption (Law 12,846/2013), truthful information and termination for serious non-compliance"
};

/* Fontes públicas específicas */
const FONTES_EXTRA = [["CEIS e CNEP · Portal da Transparência", "https://portaldatransparencia.gov.br/sancoes"], ["INPE TerraBrasilis · PRODES/DETER (desmatamento)", "https://terrabrasilis.dpi.inpe.br"], ["MapBiomas Alerta", "https://alerta.mapbiomas.org"], ["Programa Brasileiro GHG Protocol · Registro Público de Emissões", "https://registropublicodeemissoes.fgv.br"], ["CVM · Resolução 193/2023 (IFRS S1 e S2)", "https://conteudo.cvm.gov.br/legislacao/resolucoes/resol193.html"], ["Sistema Ipê · denúncia de trabalho escravo (MTE)", "https://ipe.sit.trabalho.gov.br"]];
/* Alertas regulatórios (notícias públicas) — [data, título, resumo, fonte] */
const SETOR_NEWS = [
 ["10/2023","CVM adota as normas IFRS S1 e S2 (ISSB)","Resolução CVM 193/2023: relatório de sustentabilidade voluntário desde 2024 e obrigatório para companhias abertas a partir dos exercícios iniciados em 2026, com asseguração.","https://conteudo.cvm.gov.br/legislacao/resolucoes/resol193.html"],
 ["12/2024","Lei 15.042/2024 cria o mercado regulado de carbono (SBCE)","Empresas acima de 10 mil tCO2e por ano terão de monitorar e relatar emissões; acima de 25 mil tCO2e, também compensar com cotas.","https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2024/lei/l15042.htm"],
 ["2023","Regulamento europeu de produtos livres de desmatamento (EUDR)","Gado, soja, café, dendê, borracha, madeira e outras commodities agrícolas vendidos à UE precisam de geolocalização da origem e de prova de ausência de desmatamento após 31/12/2020.","https://eur-lex.europa.eu/eli/reg/2023/1115/oj"],
 ["2024","Diretiva europeia de diligência em sustentabilidade (CSDDD)","Grandes empresas com operações na UE devem identificar e tratar impactos em direitos humanos e meio ambiente na cadeia de atividades, inclusive fornecedores no Brasil.","https://eur-lex.europa.eu/eli/dir/2024/1760/oj"]
];
/* [id, níveis, padrão de risco, procedimento, evidências exigidas, índice em SETOR_NEWS] */
const AUDIT_TESTS = [
 ["t_issb", ["N1"], "Dados de emissões e de fornecedores para o relatório IFRS S2 (escopo 3)", "Amostrar fornecedores relevantes e conferir inventário de emissões, metodologia e fonte dos dados usados no escopo 3.", ["Inventário de emissões", "Relatório de sustentabilidade"], 0],
 ["t_sbce", ["N1", "N2"], "Fornecedores sujeitos ao mercado regulado de carbono sem inventário", "Identificar fornecedores intensivos em emissões e verificar inventário e plano de monitoramento.", ["Inventário de emissões", "Licença ambiental"], 1],
 ["t_eudr", ["N3"], "Origem com desmatamento após o marco de corte", "Comparar o polígono da origem com PRODES/DETER e MapBiomas Alerta e arquivar o relatório.", ["Mapa / polígono da área", "Análise de satélite (PRODES/DETER)"], 2],
 ["t_csddd", ["N1", "N2", "N3"], "Impactos em direitos humanos na cadeia de atividades", "Entrevistar trabalhadores por amostragem e conferir registro, jornada, alojamento e EPIs.", ["Registro de empregados", "Foto da operação / unidade"], 3]
];
/* Cláusula → [base legal de referência, o que verificar, essencial] */
const CLAUSE_INFO = {
 "c_origem": ["Regulamento (UE) 2023/1115 (EUDR); Diretiva (UE) 2024/1760 (CSDDD)", "Lista de origens e vínculo lote → origem", true],
 "c_desmat": ["Lei 12.651/2012; Decreto 6.514/2008; Regulamento (UE) 2023/1115", "Marco de 31/12/2020 e polígonos das origens", true],
 "c_trab": ["CP art. 149; CF art. 7º, XXXIII; ECA; Normas Regulamentadoras (NR-1, NR-31)", "Consulta ao Cadastro de Empregadores (MTE) e registro dos trabalhadores", true],
 "c_terr": ["CF art. 231; ADCT art. 68; Lei 9.985/2000 (SNUC); Convenção 169 da OIT", "Sobreposição com TI, territórios quilombolas e UCs (FUNAI, INCRA, ICMBio)", true],
 "c_amb": ["Lei 6.938/1981; Lei 9.605/1998; Lei 12.305/2010 (PNRS); Resolução CONAMA 237/1997", "Licenças válidas, MTR e CDF dos resíduos", true],
 "c_clima": ["Lei 15.042/2024 (SBCE); Resolução CVM 193/2023 (IFRS S2)", "Inventário de emissões e metas do fornecedor", false],
 "c_aud": ["CC arts. 421 e 422; Decreto 11.129/2022 (programa de integridade)", "Acesso a documentos, locais e trabalhadores", false],
 "c_lgpd": ["Lei 13.709/2018 (LGPD)", "Base legal, finalidade, compartilhamento e prazo de guarda dos dados", false],
 "c_anti": ["Lei 12.846/2013; Decreto 11.129/2022", "Declaração de veracidade e rescisão imediata por não conformidade grave", true]};

/* operações comerciais: produto negociado (multissetor: qualquer NCM) */
const OPS_PROD = {prod: "insumos e serviços", ncm: [], kw: null, demo: ["Insumo industrial", "39011092", "KG", 25]};

/* cotações automáticas: só câmbio */
const COT_AUTO = {un: "", kg: 1, ref: null, bar: [["dolar", "Dólar", ""]], br: {}, intl: {}, nota: "Câmbio: Banco Central (PTAX)."};
