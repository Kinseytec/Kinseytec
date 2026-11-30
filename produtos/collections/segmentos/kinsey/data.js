/* ================= Kinsey Collections · CONTEÚDO DO SEGMENTO ================= */
/* N1 Credores e clientes (FIDCs, securitizadoras, empresas com carteira) · N2 Canais e parceiros (administradoras,
   associações, sindicatos, advogados parceiros) · N3 Devedores (pessoas jurídicas; pessoa física só grandes valores) */

/* Centro da rede: a Kinsey Collections (ponto de partida das rotas na órbita) */
const CLIENTE_PADRAO = {nome:"Kinsey Collections", local:"Sede · São Paulo/SP", lat:-23.5955, lng:-46.6846};

/* Órbita: visão inicial no Brasil */
window.ORB_HOME = [-50, -15, 1.6];
/* sem os exemplos de notas fiscais e pagamentos das cadeias */
window.OPS_SEM_DEMO = true;
/* órbita: a rede é N3 devedor → N1 credor → N2 canal / Kinsey Collections */
window.ORB_SEM_CLIENTE = true;


/* Indicadores de mercado (barra do topo, registro manual) */
const PRACAS_BR = [["SELIC","Selic (% a.a.)"],["IPCA","IPCA 12 meses (%)"],["CDI","CDI (% a.a.)"],["DOLAR","Dólar PTAX (R$)"],["EURO","Euro (R$)"],["IBOV","Ibovespa (pontos)"]];
const INTL = [["SP500","S&P 500","pontos"],["UST10","Treasury 10 anos","% a.a."],["FED","Fed funds","% a.a."]];
const PRECO = {bar:["SELIC","IPCA","DOLAR","IBOV"], barLabel:{SELIC:"Selic",IPCA:"IPCA 12m",DOLAR:"Dólar",IBOV:"Ibovespa"}, fonteEx:"Banco Central, B3 ou terminal de mercado",
  hist:[["SELIC","Selic"],["DOLAR","Dólar"],["IBOV","Ibovespa"]],
  links:[["Banco Central · Selic","https://www.bcb.gov.br/controleinflacao/historicotaxasjuros"],["Banco Central · câmbio PTAX","https://www.bcb.gov.br/estabilidadefinanceira/historicocotacoes"],["IBGE · IPCA","https://www.ibge.gov.br/explica/inflacao.php"],["B3 · Ibovespa","https://www.b3.com.br"]]};

/* Investigação (fontes públicas): id, rótulo, tipo, pontos, critério */
const INV = [
 ["divida","Dívida ativa (PGFN / estado / município)","sn",2,"Regularidade fiscal"],
 ["protestos","Protestos em cartório","sn",1,"Regularidade fiscal"],
 ["proc_trab","Passivo trabalhista relevante (processos, autos de infração)","sn",2,"Contingências"],
 ["proc_civ","Processos cíveis relevantes (consumidor, contratos, indenizações)","sn",2,"Contingências"],
 ["proc_trib","Autuações ou execuções fiscais relevantes (contingência tributária)","sn",3,"Contingências"],
 ["proc_crim","Processos criminais da empresa ou dos sócios","sn",4,"Integridade"],
 ["pep","Sócio, administrador ou cotista politicamente exposto (PEP)","sn",2,"Integridade"],
 ["prisao","Sócio preso, denunciado ou sob investigação","sn",4,"Integridade"],
 ["anticorr","Cadastros de empresas punidas (CEIS / CNEP) ou acordo de leniência","sn",5,"Integridade"],
 ["sancoes","Listas de sanções internacionais (ONU, OFAC, UE)","sn",6,"Integridade"],
 ["rj","Recuperação judicial, extrajudicial ou falência (empresa ou grupo)","sn",4,"Saúde financeira"],
 ["rotat","Sócios abrem e fecham empresas rapidamente (CNPJs baixados ou inaptos nos últimos 3 anos)","num",3,"Perfil societário"],
 ["midia","Mídia negativa (fraude, corrupção, litígio societário, desastre ambiental)","sn",3,"Integridade"],
 ["mte","Cadastro de Empregadores do MTE (lista suja)","sn",6,"Trabalhista"],
 ["lic","Atividade sem licença ambiental ou alvará exigidos","sn",3,"Ambiental e regulatório"],
 ["nfria","Notas fiscais frias, de terceiros ou empresa “noteira” (SEFAZ)","sn",4,"Regularidade fiscal"],
 ["especie","Movimentação em espécie incompatível com o porte (indício de lavagem de dinheiro)","sn",3,"Integridade"]
];
const UF_CENTER = {AC:[-9.0,-70.5],AL:[-9.6,-36.6],AP:[1.4,-51.8],AM:[-4.2,-62.5],BA:[-13.5,-40.5],CE:[-5.2,-39.5],DF:[-15.8,-47.9],ES:[-19.5,-40.6],GO:[-16.0,-49.6],MA:[-5.0,-45.3],MT:[-12.6,-55.9],MS:[-20.5,-54.8],MG:[-18.5,-44.6],PA:[-3.8,-52.5],PB:[-7.1,-36.8],PR:[-24.6,-51.6],PE:[-8.4,-37.9],PI:[-7.4,-42.7],RJ:[-22.2,-42.7],RN:[-5.8,-36.6],RS:[-29.7,-53.3],RO:[-10.9,-62.8],RR:[2.0,-61.4],SC:[-27.3,-50.4],SP:[-22.3,-48.6],SE:[-10.6,-37.4],TO:[-10.2,-48.3]};

/* Questionário por nível: [id, pergunta, resposta que indica risco, pontos] */
const Q = {
 N1:[
  {g:"Titularidade e lastro da carteira", items:[
   ["n1_01","A titularidade dos créditos está comprovada (cessão ao FIDC, termo de cessão ou contrato original)?","nao",4],
   ["n1_02","A carteira tem lastro documental (notas fiscais, duplicatas, contratos, comprovantes de entrega ou de consumo)?","nao",3],
   ["n1_03","Há créditos já cobrados por outra empresa ou escritório (mandato anterior ainda vigente)?","sim",2],
   ["n1_04","A planilha da carteira traz CNPJ/CPF, valor, vencimento e documento de origem de cada título?","nao",2]]},
  {g:"KYC e compliance do credor", items:[
   ["n1_05","Identificou o beneficiário final do credor (cotistas relevantes, gestora, administradora)?","nao",3],
   ["n1_06","O credor ou o grupo aparece em listas de sanções ou de empresas punidas (CEIS, CNEP, OFAC)?","sim",6],
   ["n1_07","Assinou o termo de confidencialidade e LGPD da Kinsey Collections?","nao",1],
   ["n1_08","Autoriza por escrito as condições de negociação (desconto máximo, parcelamento, prazo)?","nao",2]]},
  {g:"Contratação", items:[
   ["n1_09","A proposta de serviços Kinsey Collections foi aceita (honorários fixos, taxa de êxito e meta inicial)?","nao",1],
   ["n1_10","Para a fase judicial, outorgou procuração diretamente à advogada responsável (contrato de honorários próprio)?","nao",1]]}
 ],
 N2:[
  {g:"Parceria e originação", items:[
   ["n2_01","A relação com o canal está formalizada por escrito (indicação, convênio ou parceria institucional)?","nao",2],
   ["n2_02","A indicação respeita o Código de Ética da OAB (sem captação de clientela nem divisão de honorários advocatícios)?","nao",4],
   ["n2_03","Declarou conflitos de interesse com credores ou devedores?","nao",2]]},
  {g:"Compliance", items:[
   ["n2_04","Assinou o termo de confidencialidade e LGPD?","nao",1],
   ["n2_05","Tem registro exigido para a atividade (CVM, ANBIMA, OAB), quando aplicável?","nao",1]]}
 ],
 N3:[
  {g:"Existência e exigibilidade do crédito", items:[
   ["n3_01","O devedor reconhece a dívida (aceite, confissão, e-mails, pagamentos parciais)?","nao",2],
   ["n3_02","Há disputa sobre o crédito (devolução, glosa, defeito, serviço não prestado)?","sim",3],
   ["n3_03","Algum título está perto da prescrição (duplicata 3 anos; contratos e notas 5 anos)?","sim",4],
   ["n3_04","Os títulos foram protestados ou o devedor foi notificado formalmente?",""]]},
  {g:"Capacidade de pagamento", items:[
   ["n3_05","O devedor está em recuperação judicial, extrajudicial ou falência?","sim",4],
   ["n3_06","Há garantias (aval, fiança, alienação fiduciária, cessão de recebíveis)?","nao",2],
   ["n3_07","A pesquisa patrimonial encontrou bens ou recebíveis penhoráveis?","nao",3],
   ["n3_08","O devedor continua operando (faturamento, contratos públicos, hospitais em atividade)?","nao",2]]},
  {g:"Contato e negociação", items:[
   ["n3_09","O decisor (sócio, diretor financeiro) foi identificado e contatado?","nao",1],
   ["n3_10","O devedor apresentou proposta de pagamento?",""],
   ["n3_11","Há grupo econômico ou sucessão empresarial (outra empresa dos mesmos sócios no mesmo endereço)?",""]]}
 ]
};

/* Checklist documental */
const DOCS = {
 N1:["Proposta de serviços Kinsey Collections assinada","Termo de confidencialidade e LGPD","Planilha da carteira (CNPJ/CPF, valor, vencimento, documento)","Termo de cessão, regulamento do FIDC ou contrato de origem","Lastro: notas fiscais, duplicatas, contratos e comprovantes de entrega ou consumo","Autorização das condições de negociação (desconto, parcelamento)","Cartão CNPJ, contrato social e poderes dos signatários","Procuração à advogada responsável (fase judicial)"],
 N2:["Cartão CNPJ e estatuto ou contrato social","Termo de parceria ou convênio","Termo de confidencialidade e LGPD","Declaração de conflito de interesses"],
 N3:["Títulos e lastro do crédito (NF, duplicata, contrato)","Comprovante de entrega, canhoto ou relatório de consumo","E-mails e notificações enviadas, com comprovante de recebimento","Notificação extrajudicial (cartório ou AR)","Instrumento de protesto","Pesquisa patrimonial e certidões","Acordo ou confissão de dívida assinado","Comprovantes de pagamento","Petição inicial, habilitação de crédito ou decisões judiciais"]
};

/* Contatos e diligências */
const INSP = {
 N1:[["i_reuniao","Reunião de diagnóstico da carteira com o credor"],["i_amostra","Amostra de lastro conferida (títulos e comprovantes)"],["i_regras","Regras de negociação aprovadas pelo credor"]],
 N2:[["i_reu","Reunião de apresentação com o canal"],["i_lista","Lista de associados ou fundos recebida"]],
 N3:[["i_contato","Primeiro contato com o devedor realizado"],["i_decisor","Decisor identificado (nome, cargo, e-mail, telefone)"],["i_bens","Pesquisa patrimonial concluída"],["i_rj","Situação em recuperação judicial conferida (processo, classe, plano)"]]
};

const EV_TYPES = ["Planilha da carteira","Nota fiscal / duplicata","Contrato","Comprovante de entrega ou consumo","E-mail enviado ao devedor","Notificação extrajudicial","Comprovante de recebimento (AR)","Instrumento de protesto","Acordo / confissão de dívida","Comprovante de pagamento","Petição / decisão judicial","Habilitação de crédito (RJ)","Pesquisa patrimonial","Ata de reunião","Foto de visita","Outro"];
const PHOTO_TYPES = ["Foto de visita"];

const SUP_TYPES = {N1:["FIDC","Securitizadora","Gestora / administradora (cliente)","Distribuidora médico-hospitalar","Indústria","Prestador de serviços","Comércio atacadista","Outra empresa credora","Pessoa física (grande fortuna)"],N2:["Kinsey Collections","Administradora fiduciária","Gestora de FIDC","Associação setorial","Sindicato patronal","Advogado parceiro","Contador / consultor parceiro"],N3:["Devedor · pessoa jurídica","Devedor · em recuperação judicial","Devedor · grupo econômico","Devedor · pessoa física (grande valor)"]};
const UFS = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];
const PROD_REF = Object.fromEntries(UFS.map(u => [u, 0]));

/* Capitais e polos econômicos — coordenadas aproximadas */
const MUNI = [
 ["São Paulo","SP",-23.550,-46.633],["Campinas","SP",-22.906,-47.061],["Ribeirão Preto","SP",-21.177,-47.810],["Sorocaba","SP",-23.501,-47.458],["São José dos Campos","SP",-23.179,-45.887],["Jundiaí","SP",-23.186,-46.884],
 ["Rio de Janeiro","RJ",-22.907,-43.173],["Niterói","RJ",-22.883,-43.103],["Belo Horizonte","MG",-19.917,-43.934],["Uberlândia","MG",-18.918,-48.277],["Juiz de Fora","MG",-21.762,-43.350],
 ["Curitiba","PR",-25.429,-49.271],["Londrina","PR",-23.304,-51.169],["Maringá","PR",-23.420,-51.933],["Florianópolis","SC",-27.595,-48.548],["Joinville","SC",-26.304,-48.846],["Blumenau","SC",-26.919,-49.066],
 ["Porto Alegre","RS",-30.034,-51.217],["Caxias do Sul","RS",-29.168,-51.179],["Salvador","BA",-12.971,-38.501],["Recife","PE",-8.047,-34.877],["Fortaleza","CE",-3.731,-38.526],["Natal","RN",-5.795,-35.209],
 ["Manaus","AM",-3.119,-60.022],["Belém","PA",-1.456,-48.490],["Goiânia","GO",-16.686,-49.264],["Brasília","DF",-15.794,-47.882],["Cuiabá","MT",-15.601,-56.097],["Campo Grande","MS",-20.469,-54.620],["Vitória","ES",-20.315,-40.312]
];


/* Cláusulas verificadas nos contratos (proposta de serviços, acordos e confissões de dívida) */
const CLAUSES = [
 ["c_obj","Objeto: consultoria, diagnóstico, gestão de cobrança e negociação extrajudicial (sem atos privativos de advocacia)"],
 ["c_fixo","Honorários fixos (horas de diagnóstico, estruturação e gestão) e forma de pagamento"],
 ["c_exito","Taxa de êxito: percentual, base (valor efetivamente recuperado) e momento em que é devida"],
 ["c_meta","Meta inicial de recuperação negociada com o cliente"],
 ["c_desp","Despesas reembolsáveis (cartório, protesto, AR, certidões, diligências)"],
 ["c_jud","Fase judicial: contrato de honorários próprio entre cliente e advogada, com procuração direta"],
 ["c_conf","Confidencialidade, LGPD e cobrança ética (CDC, art. 42)"],
 ["c_res","Vigência, rescisão e êxito proporcional sobre acordos já negociados"]
];
const CLAUSE_INFO = {
 "c_obj":["Lei 8.906/1994, art. 1º (atividades privativas de advocacia)","A Kinsey Collections presta consultoria e gestão de cobrança; a advocacia é contratada à parte",true],
 "c_fixo":["Código Civil, arts. 594 e 597 (prestação de serviços)","Valor, parcelas e reajuste definidos",true],
 "c_exito":["Código Civil, art. 421 (liberdade contratual)","Percentual dentro da faixa da política; incide sobre o valor efetivamente recebido pelo cliente",true],
 "c_meta":["Política de Recuperação de Créditos, item 4.4","Meta inicial obrigatória; revisão só com concordância escrita do cliente e do sócio",true],
 "c_desp":["Lei 9.492/1997 (protesto); emolumentos estaduais","Despesas aprovadas previamente e reembolsadas com comprovante",false],
 "c_jud":["Lei 8.906/1994, arts. 22 a 23; Código de Ética da OAB, art. 50","Honorários advocatícios e sucumbência pertencem à advogada; sem repasse à Kinsey",true],
 "c_conf":["Lei 13.709/2018 (LGPD); Lei 8.078/1990, art. 42","Sem exposição, ameaça ou constrangimento do devedor",true],
 "c_res":["Código Civil, arts. 473 e 603","Aviso prévio e êxito proporcional ao trabalho realizado",false]
};

/* Termo de confidencialidade e LGPD (aceite no dossiê e no Portal). Modelo provisório até a validação da responsável técnica. */
var NDA_VERSION = "Termo Kinsey Collections · modelo provisório v0.1";
const NDA_TEXT = [
 ["1. Partes e objeto","Termo de confidencialidade entre a Kinsey Collections Consulting Ltda. (\"Kinsey Collections\") e a parte identificada no aceite, para troca de informações sobre carteiras de créditos, devedores e estratégias de recuperação."],
 ["2. Informações confidenciais","São confidenciais as informações sobre carteiras, devedores, valores, estratégias, acordos e remuneração, e a própria existência da relação."],
 ["3. Uso restrito","As informações só podem ser usadas para a análise e a recuperação dos créditos contratados."],
 ["4. Cobrança ética","A cobrança observa a lei: sem exposição indevida do devedor, ameaça, coação ou constrangimento (Lei 8.078/1990, art. 42)."],
 ["5. Dados pessoais (LGPD, Lei 13.709/2018)","Dados de sócios, administradores e contatos dos devedores são tratados só para a cobrança do crédito (exercício regular de direito e legítimo interesse), com segurança e acesso restrito."],
 ["6. Devolução e prazo","Ao fim da relação, a parte devolve ou destrói as informações. O sigilo vale por 3 anos após o término."],
 ["7. Foro","Foro da comarca de São Paulo/SP."]
];

/* Traduções (EN) do conteúdo do segmento */
const EN_SEG = {
"Titularidade e lastro da carteira":"Portfolio ownership and backing","KYC e compliance do credor":"Creditor KYC and compliance","Contratação":"Engagement",
"Parceria e originação":"Partnership and origination","Compliance":"Compliance","Existência e exigibilidade do crédito":"Claim existence and enforceability",
"Capacidade de pagamento":"Ability to pay","Contato e negociação":"Contact and negotiation",
"Contingências":"Contingencies","Saúde financeira":"Financial health","Ambiental e regulatório":"Environmental and regulatory","Trabalhista":"Labor"
};

/* Fontes complementares */
const FONTES_EXTRA = [
 ["CVM · dados abertos de fundos (cadastro de FIDCs)","https://dados.cvm.gov.br/dataset/fi-cad"],
 ["CVM · consulta de fundos","https://web.cvm.gov.br/app/fundosweb/#/consultaPublica"],
 ["Recuperações judiciais · consulta processual (TJSP)","https://esaj.tjsp.jus.br/cpopg/open.do"],
 ["Protesto · consulta nacional (CENPROT)","https://www.pesquisaprotesto.com.br/"],
 ["Portal da Transparência · CEIS e CNEP","https://portaldatransparencia.gov.br/sancoes"]
];

/* versão publicada: base única da Kinsey Collections */
window.KT_CLIENTE_PADRAO = {id:"kinsey-collections", nome:"Kinsey Collections", local:"São Paulo/SP"};

/* ================= POLÍTICA DE RECUPERAÇÃO DE CRÉDITOS (Anexo I) =================
   Parâmetros da política. O gestor da área pode ajustar em Remuneração · Parâmetros (gravado em config.col_politica);
   a revisão dos percentuais de rateio e do Fundo depende de deliberação conjunta do gestor e da responsável técnica (12.2). */
const COL_POLITICA = {
 versao:"Política de Recuperação de Créditos · Anexo I",
 /* 4.2 · faixas de referência da taxa de êxito por perfil da carteira [id, perfil, mín %, máx %] */
 faixas:[
  ["f1","Crédito recente, documentação completa, devedor solvente e carteira de grande volume",5,10],
  ["f2","Crédito vencido com documentação completa e negociação direta viável",10,15],
  ["f3","Crédito vencido de difícil negociação, com necessidade de reconstituição documental",15,22],
  ["f4","Crédito antigo, lastro incompleto, devedor resistente ou em dificuldade financeira",22,30]
 ],
 exitoMin:5, exitoMax:30,
 tributos:16,            /* 5.1.1 · alíquota estimada sobre o faturamento */
 kinsey:75, area:25,     /* 5.1 · divisão da base líquida */
 gestao:10, prof:5, fundo:10,   /* 5.2 · pontos percentuais da base líquida */
 pisoRT:30,              /* 5.4 · % mínimo do bolo da área para a responsável técnica */
 premioGatilho:20, premioMin:20, /* 6.1 e 6.2 */
 sdr:5,                  /* 8.1 · pré-vendas, custeado pela parcela da Kinsey */
 origJur:15,             /* 8.2 · originação direta por profissional do jurídico, sobre serviços */
 fundoCiclo:24, fundoDistMax:20, /* 5.5.2 e 5.5.3 */
 pesos:{rt:40, volume:40, desempenho:20},  /* 5.5.5 */
 diaUtilPgto:10, impugnacao:10, posDeslig:6, /* 9.2 e 9.4 */
 metas:{servicos:1000000, recuperado:5000000, ciclo:12, participacao:50}, /* 4.5 e meta individual */
 /* filtros da Kinsey Collections: só pessoa jurídica; pessoa física só grandes valores */
 filtro:{pjMin:500000, pfMin:1000000, pfAceita:true}
};

/* Equipe da área (2.1 a 2.3): gestor, responsável técnica e profissionais jurídicos */
const COL_EQUIPE = [
 {id:"newton", nome:"Newton Klayton dos Anjos Oliveira", papel:"gestor", cargo:"Gestor da área · sócio responsável", email:"newton.kao@kinsey.com.br"},
 {id:"camilla", nome:"Camilla Marques da Costa Pazzini", papel:"rt", cargo:"Advogada responsável técnica · OAB/SP 544.718"},
 {id:"jade", nome:"Jade Guedes", papel:"prof", cargo:"Analista jurídico tributário"}
];
const EQUIPE_KINSEY = COL_EQUIPE.map(p => [p.nome, p.cargo]);

/* Régua de cobrança: [id, etapa, dias após a entrada na régua, fase, descrição] */
const COL_REGUA = [
 ["analise","Análise do título",0,"diagnostico","Conferência de lastro, prescrição, valor e situação do devedor (RJ, protestos, patrimônio)"],
 ["email1","E-mail amigável",1,"extrajudicial","Primeiro contato: identificamos um valor em aberto e buscamos a melhor forma de regularizar"],
 ["email2","Segundo contato",7,"extrajudicial","Novo e-mail e telefone ao decisor, com proposta de reunião"],
 ["proposta","Proposta de acordo",15,"extrajudicial","Condições autorizadas pelo credor (desconto, parcelamento)"],
 ["notif","Notificação extrajudicial",30,"extrajudicial","Notificação formal com prazo para pagamento (cartório de títulos e documentos ou AR)"],
 ["protesto","Protesto do título",45,"extrajudicial","Protesto em cartório (Lei 9.492/1997) e, quando autorizado, negativação"],
 ["acordo","Acordo / confissão de dívida",null,"acordo","Termo assinado, com cronograma de parcelas"],
 ["judicial","Medida judicial",90,"judicial","Execução, monitória ou cobrança, pela advogada responsável com procuração do credor"],
 ["rj","Habilitação em recuperação judicial",null,"judicial","Habilitação ou divergência de crédito e acompanhamento do plano"],
 ["recuperado","Recuperado",null,"fim","Valor recebido pelo credor"],
 ["baixado","Baixado / sem êxito",null,"fim","Encerrado sem recuperação (motivo registrado)"]
];

/* Índices mensais (% no mês) do Banco Central (SGS), carga inicial de 30/11/2026: IPCA 433, INPC 188, IGP-M 189, IPCA-E 10764,
   IPCA-15 7478, Selic 4390, CDI 4391 e taxa legal 29543. A tela Cálculos atualiza pela API e grava em config.col_indices. */
const COL_INDICES_BASE = {em:"2026-11-30", series:{"IPCA":{"2014-01":0.55,"2014-02":0.69,"2014-03":0.92,"2014-04":0.67,"2014-05":0.46,"2014-06":0.4,"2014-07":0.01,"2014-08":0.25,"2014-09":0.57,"2014-10":0.42,"2014-11":0.51,"2014-12":0.78,"2015-01":1.24,"2015-02":1.22,"2015-03":1.32,"2015-04":0.71,"2015-05":0.74,"2015-06":0.79,"2015-07":0.62,"2015-08":0.22,"2015-09":0.54,"2015-10":0.82,"2015-11":1.01,"2015-12":0.96,"2016-01":1.27,"2016-02":0.9,"2016-03":0.43,"2016-04":0.61,"2016-05":0.78,"2016-06":0.35,"2016-07":0.52,"2016-08":0.44,"2016-09":0.08,"2016-10":0.26,"2016-11":0.18,"2016-12":0.3,"2017-01":0.38,"2017-02":0.33,"2017-03":0.25,"2017-04":0.14,"2017-05":0.31,"2017-06":-0.23,"2017-07":0.24,"2017-08":0.19,"2017-09":0.16,"2017-10":0.42,"2017-11":0.28,"2017-12":0.44,"2018-01":0.29,"2018-02":0.32,"2018-03":0.09,"2018-04":0.22,"2018-05":0.4,"2018-06":1.26,"2018-07":0.33,"2018-08":-0.09,"2018-09":0.48,"2018-10":0.45,"2018-11":-0.21,"2018-12":0.15,"2019-01":0.32,"2019-02":0.43,"2019-03":0.75,"2019-04":0.57,"2019-05":0.13,"2019-06":0.01,"2019-07":0.19,"2019-08":0.11,"2019-09":-0.04,"2019-10":0.1,"2019-11":0.51,"2019-12":1.15,"2020-01":0.21,"2020-02":0.25,"2020-03":0.07,"2020-04":-0.31,"2020-05":-0.38,"2020-06":0.26,"2020-07":0.36,"2020-08":0.24,"2020-09":0.64,"2020-10":0.86,"2020-11":0.89,"2020-12":1.35,"2021-01":0.25,"2021-02":0.86,"2021-03":0.93,"2021-04":0.31,"2021-05":0.83,"2021-06":0.53,"2021-07":0.96,"2021-08":0.87,"2021-09":1.16,"2021-10":1.25,"2021-11":0.95,"2021-12":0.73,"2022-01":0.54,"2022-02":1.01,"2022-03":1.62,"2022-04":1.06,"2022-05":0.47,"2022-06":0.67,"2022-07":-0.68,"2022-08":-0.36,"2022-09":-0.29,"2022-10":0.59,"2022-11":0.41,"2022-12":0.62,"2023-01":0.53,"2023-02":0.84,"2023-03":0.71,"2023-04":0.61,"2023-05":0.23,"2023-06":-0.08,"2023-07":0.12,"2023-08":0.23,"2023-09":0.26,"2023-10":0.24,"2023-11":0.28,"2023-12":0.56,"2024-01":0.42,"2024-02":0.83,"2024-03":0.16,"2024-04":0.38,"2024-05":0.46,"2024-06":0.21,"2024-07":0.38,"2024-08":-0.02,"2024-09":0.44,"2024-10":0.56,"2024-11":0.39,"2024-12":0.52,"2025-01":0.16,"2025-02":1.31,"2025-03":0.56,"2025-04":0.43,"2025-05":0.26,"2025-06":0.24,"2025-07":0.26,"2025-08":-0.11,"2025-09":0.48,"2025-10":0.09,"2025-11":0.18,"2025-12":0.33,"2026-01":0.33,"2026-02":0.7,"2026-03":0.88,"2026-04":0.67,"2026-05":0.58,"2026-06":0.16,"2026-07":0.07,"2026-08":-0.32,"2026-09":0.82,"2026-10":0.14},"INPC":{"2014-01":0.63,"2014-02":0.64,"2014-03":0.82,"2014-04":0.78,"2014-05":0.6,"2014-06":0.26,"2014-07":0.13,"2014-08":0.18,"2014-09":0.49,"2014-10":0.38,"2014-11":0.53,"2014-12":0.62,"2015-01":1.48,"2015-02":1.16,"2015-03":1.51,"2015-04":0.71,"2015-05":0.99,"2015-06":0.77,"2015-07":0.58,"2015-08":0.25,"2015-09":0.51,"2015-10":0.77,"2015-11":1.11,"2015-12":0.9,"2016-01":1.51,"2016-02":0.95,"2016-03":0.44,"2016-04":0.64,"2016-05":0.98,"2016-06":0.47,"2016-07":0.64,"2016-08":0.31,"2016-09":0.08,"2016-10":0.17,"2016-11":0.07,"2016-12":0.14,"2017-01":0.42,"2017-02":0.24,"2017-03":0.32,"2017-04":0.08,"2017-05":0.36,"2017-06":-0.3,"2017-07":0.17,"2017-08":-0.03,"2017-09":-0.02,"2017-10":0.37,"2017-11":0.18,"2017-12":0.26,"2018-01":0.23,"2018-02":0.18,"2018-03":0.07,"2018-04":0.21,"2018-05":0.43,"2018-06":1.43,"2018-07":0.25,"2018-08":0.0,"2018-09":0.3,"2018-10":0.4,"2018-11":-0.25,"2018-12":0.14,"2019-01":0.36,"2019-02":0.54,"2019-03":0.77,"2019-04":0.6,"2019-05":0.15,"2019-06":0.01,"2019-07":0.1,"2019-08":0.12,"2019-09":-0.05,"2019-10":0.04,"2019-11":0.54,"2019-12":1.22,"2020-01":0.19,"2020-02":0.17,"2020-03":0.18,"2020-04":-0.23,"2020-05":-0.25,"2020-06":0.3,"2020-07":0.44,"2020-08":0.36,"2020-09":0.87,"2020-10":0.89,"2020-11":0.95,"2020-12":1.46,"2021-01":0.27,"2021-02":0.82,"2021-03":0.86,"2021-04":0.38,"2021-05":0.96,"2021-06":0.6,"2021-07":1.02,"2021-08":0.88,"2021-09":1.2,"2021-10":1.16,"2021-11":0.84,"2021-12":0.73,"2022-01":0.67,"2022-02":1.0,"2022-03":1.71,"2022-04":1.04,"2022-05":0.45,"2022-06":0.62,"2022-07":-0.6,"2022-08":-0.31,"2022-09":-0.32,"2022-10":0.47,"2022-11":0.38,"2022-12":0.69,"2023-01":0.46,"2023-02":0.77,"2023-03":0.64,"2023-04":0.53,"2023-05":0.36,"2023-06":-0.1,"2023-07":-0.09,"2023-08":0.2,"2023-09":0.11,"2023-10":0.12,"2023-11":0.1,"2023-12":0.55,"2024-01":0.57,"2024-02":0.81,"2024-03":0.19,"2024-04":0.37,"2024-05":0.46,"2024-06":0.25,"2024-07":0.26,"2024-08":-0.14,"2024-09":0.48,"2024-10":0.61,"2024-11":0.33,"2024-12":0.48,"2025-01":0.0,"2025-02":1.48,"2025-03":0.51,"2025-04":0.48,"2025-05":0.35,"2025-06":0.23,"2025-07":0.21,"2025-08":-0.21,"2025-09":0.52,"2025-10":0.03,"2025-11":0.03,"2025-12":0.21,"2026-01":0.39,"2026-02":0.56,"2026-03":0.91,"2026-04":0.81,"2026-05":0.65,"2026-06":0.14,"2026-07":-0.01,"2026-08":-0.32,"2026-09":0.82,"2026-10":0.22},"IGPM":{"2014-01":0.48,"2014-02":0.38,"2014-03":1.67,"2014-04":0.78,"2014-05":-0.13,"2014-06":-0.74,"2014-07":-0.61,"2014-08":-0.27,"2014-09":0.2,"2014-10":0.28,"2014-11":0.98,"2014-12":0.62,"2015-01":0.76,"2015-02":0.27,"2015-03":0.98,"2015-04":1.17,"2015-05":0.41,"2015-06":0.67,"2015-07":0.69,"2015-08":0.28,"2015-09":0.95,"2015-10":1.89,"2015-11":1.52,"2015-12":0.49,"2016-01":1.14,"2016-02":1.29,"2016-03":0.51,"2016-04":0.33,"2016-05":0.82,"2016-06":1.69,"2016-07":0.18,"2016-08":0.15,"2016-09":0.2,"2016-10":0.16,"2016-11":-0.03,"2016-12":0.54,"2017-01":0.64,"2017-02":0.08,"2017-03":0.01,"2017-04":-1.1,"2017-05":-0.93,"2017-06":-0.67,"2017-07":-0.72,"2017-08":0.1,"2017-09":0.47,"2017-10":0.2,"2017-11":0.52,"2017-12":0.89,"2018-01":0.76,"2018-02":0.07,"2018-03":0.64,"2018-04":0.57,"2018-05":1.38,"2018-06":1.87,"2018-07":0.51,"2018-08":0.7,"2018-09":1.52,"2018-10":0.89,"2018-11":-0.49,"2018-12":-1.08,"2019-01":0.01,"2019-02":0.88,"2019-03":1.26,"2019-04":0.92,"2019-05":0.45,"2019-06":0.8,"2019-07":0.4,"2019-08":-0.67,"2019-09":-0.01,"2019-10":0.68,"2019-11":0.3,"2019-12":2.09,"2020-01":0.48,"2020-02":-0.04,"2020-03":1.24,"2020-04":0.8,"2020-05":0.28,"2020-06":1.56,"2020-07":2.23,"2020-08":2.74,"2020-09":4.34,"2020-10":3.23,"2020-11":3.28,"2020-12":0.96,"2021-01":2.58,"2021-02":2.53,"2021-03":2.94,"2021-04":1.51,"2021-05":4.1,"2021-06":0.6,"2021-07":0.78,"2021-08":0.66,"2021-09":-0.64,"2021-10":0.64,"2021-11":0.02,"2021-12":0.87,"2022-01":1.82,"2022-02":1.83,"2022-03":1.74,"2022-04":1.41,"2022-05":0.52,"2022-06":0.59,"2022-07":0.21,"2022-08":-0.7,"2022-09":-0.95,"2022-10":-0.97,"2022-11":-0.56,"2022-12":0.45,"2023-01":0.21,"2023-02":-0.06,"2023-03":0.05,"2023-04":-0.95,"2023-05":-1.84,"2023-06":-1.93,"2023-07":-0.72,"2023-08":-0.14,"2023-09":0.37,"2023-10":0.5,"2023-11":0.59,"2023-12":0.74,"2024-01":0.07,"2024-02":-0.52,"2024-03":-0.47,"2024-04":0.31,"2024-05":0.89,"2024-06":0.81,"2024-07":0.61,"2024-08":0.29,"2024-09":0.62,"2024-10":1.52,"2024-11":1.3,"2024-12":0.94,"2025-01":0.27,"2025-02":1.06,"2025-03":-0.34,"2025-04":0.24,"2025-05":-0.49,"2025-06":-1.67,"2025-07":-0.77,"2025-08":0.36,"2025-09":0.42,"2025-10":-0.36,"2025-11":0.27,"2025-12":-0.01,"2026-01":0.41,"2026-02":-0.73,"2026-03":0.52,"2026-04":2.73,"2026-05":0.84,"2026-06":-0.5,"2026-07":-1.16,"2026-08":-0.22,"2026-09":1.57,"2026-10":1.47,"2026-11":1.24},"IPCAE":{"2014-01":0.67,"2014-02":0.7,"2014-03":0.73,"2014-04":0.78,"2014-05":0.58,"2014-06":0.47,"2014-07":0.17,"2014-08":0.14,"2014-09":0.39,"2014-10":0.48,"2014-11":0.38,"2014-12":0.79,"2015-01":0.89,"2015-02":1.33,"2015-03":1.24,"2015-04":1.07,"2015-05":0.6,"2015-06":0.99,"2015-07":0.59,"2015-08":0.43,"2015-09":0.39,"2015-10":0.66,"2015-11":0.85,"2015-12":1.18,"2016-01":0.92,"2016-02":1.42,"2016-03":0.43,"2016-04":0.51,"2016-05":0.86,"2016-06":0.4,"2016-07":0.54,"2016-08":0.45,"2016-09":0.23,"2016-10":0.19,"2016-11":0.26,"2016-12":0.19,"2017-01":0.31,"2017-02":0.54,"2017-03":0.15,"2017-04":0.21,"2017-05":0.24,"2017-06":0.16,"2017-07":-0.18,"2017-08":0.35,"2017-09":0.11,"2017-10":0.34,"2017-11":0.32,"2017-12":0.35,"2018-01":0.39,"2018-02":0.38,"2018-03":0.1,"2018-04":0.21,"2018-05":0.14,"2018-06":1.11,"2018-07":0.64,"2018-08":0.13,"2018-09":0.09,"2018-10":0.58,"2018-11":0.19,"2018-12":-0.16,"2019-01":0.3,"2019-02":0.34,"2019-03":0.54,"2019-04":0.72,"2019-05":0.35,"2019-06":0.06,"2019-07":0.09,"2019-08":0.08,"2019-09":0.09,"2019-10":0.09,"2019-11":0.14,"2019-12":1.05,"2020-01":0.71,"2020-02":0.22,"2020-03":0.02,"2020-04":-0.01,"2020-05":-0.59,"2020-06":0.02,"2020-07":0.3,"2020-08":0.23,"2020-09":0.45,"2020-10":0.94,"2020-11":0.81,"2020-12":1.06,"2021-01":0.78,"2021-02":0.48,"2021-03":0.93,"2021-04":0.6,"2021-05":0.44,"2021-06":0.83,"2021-07":0.72,"2021-08":0.89,"2021-09":1.14,"2021-10":1.2,"2021-11":1.17,"2021-12":0.78,"2022-01":0.58,"2022-02":0.99,"2022-03":0.95,"2022-04":1.73,"2022-05":0.59,"2022-06":0.69,"2022-07":0.13,"2022-08":-0.73,"2022-09":-0.37,"2022-10":0.16,"2022-11":0.53,"2022-12":0.52,"2023-01":0.55,"2023-02":0.76,"2023-03":0.69,"2023-04":0.57,"2023-05":0.51,"2023-06":0.04,"2023-07":-0.07,"2023-08":0.28,"2023-09":0.35,"2023-10":0.21,"2023-11":0.33,"2023-12":0.4,"2024-01":0.31,"2024-02":0.78,"2024-03":0.36,"2024-04":0.21,"2024-05":0.44,"2024-06":0.39,"2024-07":0.3,"2024-08":0.19,"2024-09":0.13,"2024-10":0.54,"2024-11":0.62,"2024-12":0.34,"2025-01":0.11,"2025-02":1.23,"2025-03":0.64,"2025-04":0.43,"2025-05":0.36,"2025-06":0.26,"2025-07":0.33,"2025-08":-0.14,"2025-09":0.48,"2025-10":0.18,"2025-11":0.2,"2025-12":0.25,"2026-01":0.2,"2026-02":0.84,"2026-03":0.44,"2026-04":0.89,"2026-05":0.62,"2026-06":0.41,"2026-07":0.06,"2026-08":-0.4,"2026-09":0.7},"IPCA15":{"2014-01":0.67,"2014-02":0.7,"2014-03":0.73,"2014-04":0.78,"2014-05":0.58,"2014-06":0.47,"2014-07":0.17,"2014-08":0.14,"2014-09":0.39,"2014-10":0.48,"2014-11":0.38,"2014-12":0.79,"2015-01":0.89,"2015-02":1.33,"2015-03":1.24,"2015-04":1.07,"2015-05":0.6,"2015-06":0.99,"2015-07":0.59,"2015-08":0.43,"2015-09":0.39,"2015-10":0.66,"2015-11":0.85,"2015-12":1.18,"2016-01":0.92,"2016-02":1.42,"2016-03":0.43,"2016-04":0.51,"2016-05":0.86,"2016-06":0.4,"2016-07":0.54,"2016-08":0.45,"2016-09":0.23,"2016-10":0.19,"2016-11":0.26,"2016-12":0.19,"2017-01":0.31,"2017-02":0.54,"2017-03":0.15,"2017-04":0.21,"2017-05":0.24,"2017-06":0.16,"2017-07":-0.18,"2017-08":0.35,"2017-09":0.11,"2017-10":0.34,"2017-11":0.32,"2017-12":0.35,"2018-01":0.39,"2018-02":0.38,"2018-03":0.1,"2018-04":0.21,"2018-05":0.14,"2018-06":1.11,"2018-07":0.64,"2018-08":0.13,"2018-09":0.09,"2018-10":0.58,"2018-11":0.19,"2018-12":-0.16,"2019-01":0.3,"2019-02":0.34,"2019-03":0.54,"2019-04":0.72,"2019-05":0.35,"2019-06":0.06,"2019-07":0.09,"2019-08":0.08,"2019-09":0.09,"2019-10":0.09,"2019-11":0.14,"2019-12":1.05,"2020-01":0.71,"2020-02":0.22,"2020-03":0.02,"2020-04":-0.01,"2020-05":-0.59,"2020-06":0.02,"2020-07":0.3,"2020-08":0.23,"2020-09":0.45,"2020-10":0.94,"2020-11":0.81,"2020-12":1.06,"2021-01":0.78,"2021-02":0.48,"2021-03":0.93,"2021-04":0.6,"2021-05":0.44,"2021-06":0.83,"2021-07":0.72,"2021-08":0.89,"2021-09":1.14,"2021-10":1.2,"2021-11":1.17,"2021-12":0.78,"2022-01":0.58,"2022-02":0.99,"2022-03":0.95,"2022-04":1.73,"2022-05":0.59,"2022-06":0.69,"2022-07":0.13,"2022-08":-0.73,"2022-09":-0.37,"2022-10":0.16,"2022-11":0.53,"2022-12":0.52,"2023-01":0.55,"2023-02":0.76,"2023-03":0.69,"2023-04":0.57,"2023-05":0.51,"2023-06":0.04,"2023-07":-0.07,"2023-08":0.28,"2023-09":0.35,"2023-10":0.21,"2023-11":0.33,"2023-12":0.4,"2024-01":0.31,"2024-02":0.78,"2024-03":0.36,"2024-04":0.21,"2024-05":0.44,"2024-06":0.39,"2024-07":0.3,"2024-08":0.19,"2024-09":0.13,"2024-10":0.54,"2024-11":0.62,"2024-12":0.34,"2025-01":0.11,"2025-02":1.23,"2025-03":0.64,"2025-04":0.43,"2025-05":0.36,"2025-06":0.26,"2025-07":0.33,"2025-08":-0.14,"2025-09":0.48,"2025-10":0.18,"2025-11":0.2,"2025-12":0.25,"2026-01":0.2,"2026-02":0.84,"2026-03":0.44,"2026-04":0.89,"2026-05":0.62,"2026-06":0.41,"2026-07":0.06,"2026-08":-0.4,"2026-09":0.7,"2026-10":0.32,"2026-11":0.22},"SELIC":{"2014-01":0.85,"2014-02":0.79,"2014-03":0.77,"2014-04":0.82,"2014-05":0.87,"2014-06":0.82,"2014-07":0.95,"2014-08":0.87,"2014-09":0.91,"2014-10":0.95,"2014-11":0.84,"2014-12":0.96,"2015-01":0.94,"2015-02":0.82,"2015-03":1.04,"2015-04":0.95,"2015-05":0.99,"2015-06":1.07,"2015-07":1.18,"2015-08":1.11,"2015-09":1.11,"2015-10":1.11,"2015-11":1.06,"2015-12":1.16,"2016-01":1.06,"2016-02":1.0,"2016-03":1.16,"2016-04":1.06,"2016-05":1.11,"2016-06":1.16,"2016-07":1.11,"2016-08":1.22,"2016-09":1.11,"2016-10":1.05,"2016-11":1.04,"2016-12":1.12,"2017-01":1.09,"2017-02":0.87,"2017-03":1.05,"2017-04":0.79,"2017-05":0.93,"2017-06":0.81,"2017-07":0.8,"2017-08":0.8,"2017-09":0.64,"2017-10":0.64,"2017-11":0.57,"2017-12":0.54,"2018-01":0.58,"2018-02":0.47,"2018-03":0.53,"2018-04":0.52,"2018-05":0.52,"2018-06":0.52,"2018-07":0.54,"2018-08":0.57,"2018-09":0.47,"2018-10":0.54,"2018-11":0.49,"2018-12":0.49,"2019-01":0.54,"2019-02":0.49,"2019-03":0.47,"2019-04":0.52,"2019-05":0.54,"2019-06":0.47,"2019-07":0.57,"2019-08":0.5,"2019-09":0.46,"2019-10":0.48,"2019-11":0.38,"2019-12":0.37,"2020-01":0.38,"2020-02":0.29,"2020-03":0.34,"2020-04":0.28,"2020-05":0.24,"2020-06":0.21,"2020-07":0.19,"2020-08":0.16,"2020-09":0.16,"2020-10":0.16,"2020-11":0.15,"2020-12":0.16,"2021-01":0.15,"2021-02":0.13,"2021-03":0.2,"2021-04":0.21,"2021-05":0.27,"2021-06":0.31,"2021-07":0.36,"2021-08":0.43,"2021-09":0.44,"2021-10":0.49,"2021-11":0.59,"2021-12":0.77,"2022-01":0.73,"2022-02":0.76,"2022-03":0.93,"2022-04":0.83,"2022-05":1.03,"2022-06":1.02,"2022-07":1.03,"2022-08":1.17,"2022-09":1.07,"2022-10":1.02,"2022-11":1.02,"2022-12":1.12,"2023-01":1.12,"2023-02":0.92,"2023-03":1.17,"2023-04":0.92,"2023-05":1.12,"2023-06":1.07,"2023-07":1.07,"2023-08":1.14,"2023-09":0.97,"2023-10":1.0,"2023-11":0.92,"2023-12":0.89,"2024-01":0.97,"2024-02":0.8,"2024-03":0.83,"2024-04":0.89,"2024-05":0.83,"2024-06":0.79,"2024-07":0.91,"2024-08":0.87,"2024-09":0.84,"2024-10":0.93,"2024-11":0.79,"2024-12":0.93,"2025-01":1.01,"2025-02":0.99,"2025-03":0.96,"2025-04":1.06,"2025-05":1.14,"2025-06":1.1,"2025-07":1.28,"2025-08":1.16,"2025-09":1.22,"2025-10":1.28,"2025-11":1.05,"2025-12":1.22,"2026-01":1.16,"2026-02":1.0,"2026-03":1.21,"2026-04":1.09,"2026-05":1.07,"2026-06":1.12,"2026-07":1.22,"2026-08":1.09,"2026-09":1.08,"2026-10":1.07,"2026-11":0.92},"CDI":{"2014-01":0.84,"2014-02":0.78,"2014-03":0.76,"2014-04":0.82,"2014-05":0.86,"2014-06":0.82,"2014-07":0.94,"2014-08":0.86,"2014-09":0.9,"2014-10":0.94,"2014-11":0.84,"2014-12":0.96,"2015-01":0.93,"2015-02":0.82,"2015-03":1.04,"2015-04":0.95,"2015-05":0.98,"2015-06":1.07,"2015-07":1.18,"2015-08":1.11,"2015-09":1.11,"2015-10":1.11,"2015-11":1.06,"2015-12":1.16,"2016-01":1.05,"2016-02":1.0,"2016-03":1.16,"2016-04":1.05,"2016-05":1.11,"2016-06":1.16,"2016-07":1.11,"2016-08":1.21,"2016-09":1.11,"2016-10":1.05,"2016-11":1.04,"2016-12":1.12,"2017-01":1.08,"2017-02":0.86,"2017-03":1.05,"2017-04":0.79,"2017-05":0.93,"2017-06":0.81,"2017-07":0.8,"2017-08":0.8,"2017-09":0.64,"2017-10":0.64,"2017-11":0.57,"2017-12":0.54,"2018-01":0.58,"2018-02":0.46,"2018-03":0.53,"2018-04":0.52,"2018-05":0.52,"2018-06":0.52,"2018-07":0.54,"2018-08":0.57,"2018-09":0.47,"2018-10":0.54,"2018-11":0.49,"2018-12":0.49,"2019-01":0.54,"2019-02":0.49,"2019-03":0.47,"2019-04":0.52,"2019-05":0.54,"2019-06":0.47,"2019-07":0.57,"2019-08":0.5,"2019-09":0.46,"2019-10":0.48,"2019-11":0.38,"2019-12":0.37,"2020-01":0.38,"2020-02":0.29,"2020-03":0.34,"2020-04":0.28,"2020-05":0.24,"2020-06":0.21,"2020-07":0.19,"2020-08":0.16,"2020-09":0.16,"2020-10":0.16,"2020-11":0.15,"2020-12":0.16,"2021-01":0.15,"2021-02":0.13,"2021-03":0.2,"2021-04":0.21,"2021-05":0.27,"2021-06":0.31,"2021-07":0.36,"2021-08":0.43,"2021-09":0.44,"2021-10":0.49,"2021-11":0.59,"2021-12":0.77,"2022-01":0.73,"2022-02":0.76,"2022-03":0.93,"2022-04":0.83,"2022-05":1.03,"2022-06":1.02,"2022-07":1.03,"2022-08":1.17,"2022-09":1.07,"2022-10":1.02,"2022-11":1.02,"2022-12":1.12,"2023-01":1.12,"2023-02":0.92,"2023-03":1.17,"2023-04":0.92,"2023-05":1.12,"2023-06":1.07,"2023-07":1.07,"2023-08":1.14,"2023-09":0.97,"2023-10":1.0,"2023-11":0.92,"2023-12":0.89,"2024-01":0.97,"2024-02":0.8,"2024-03":0.83,"2024-04":0.89,"2024-05":0.83,"2024-06":0.79,"2024-07":0.91,"2024-08":0.87,"2024-09":0.84,"2024-10":0.93,"2024-11":0.79,"2024-12":0.93,"2025-01":1.01,"2025-02":0.99,"2025-03":0.96,"2025-04":1.06,"2025-05":1.14,"2025-06":1.1,"2025-07":1.28,"2025-08":1.16,"2025-09":1.22,"2025-10":1.28,"2025-11":1.05,"2025-12":1.22,"2026-01":1.16,"2026-02":1.0,"2026-03":1.21,"2026-04":1.09,"2026-05":1.07,"2026-06":1.12,"2026-07":1.22,"2026-08":1.09,"2026-09":1.08,"2026-10":1.07,"2026-11":0.87},"TAXALEGAL":{"2024-08":0.605306,"2024-09":0.676227,"2024-10":0.704241,"2024-11":0.385874,"2024-12":0.171924,"2025-01":0.589427,"2025-02":0.902209,"2025-03":0.0,"2025-04":0.321969,"2025-05":0.6232,"2025-06":0.775982,"2025-07":0.83488,"2025-08":0.942622,"2025-09":1.305984,"2025-10":0.736394,"2025-11":1.093764,"2025-12":0.851001,"2026-01":0.96751,"2026-02":0.962232,"2026-03":0.155714,"2026-04":0.768672,"2026-05":0.198293,"2026-06":0.450641,"2026-07":0.706607,"2026-08":1.154527,"2026-09":1.499119,"2026-10":0.37902,"2026-11":0.749583}}};

/* Inadimplência da carteira de crédito (% , Banco Central SGS 21082 total, 21083 PJ, 21084 PF, 21086 recursos livres PJ), carga de 30/11/2026.
   Na versão publicada a função colMercado atualiza todo dia em cotacoes/col_mercado. */
const COL_INAD_BASE = {em:"2026-11-30", inad:{"total":{"2023-12":3.29,"2024-01":3.38,"2024-02":3.38,"2024-03":3.33,"2024-04":3.37,"2024-05":3.43,"2024-06":3.29,"2024-07":3.3,"2024-08":3.33,"2024-09":3.34,"2024-10":3.3,"2024-11":3.27,"2024-12":3.08,"2025-01":3.34,"2025-02":3.41,"2025-03":3.44,"2025-04":3.67,"2025-05":3.72,"2025-06":3.75,"2025-07":3.96,"2025-08":4.14,"2025-09":4.09,"2025-10":4.18,"2025-11":4.24,"2025-12":4.2,"2026-01":4.44,"2026-02":4.64,"2026-03":4.52,"2026-04":4.64,"2026-05":4.75,"2026-06":4.59,"2026-07":4.88,"2026-08":5.05,"2026-09":4.99,"2026-10":5.1},"pj":{"2023-12":2.59,"2024-01":2.77,"2024-02":2.76,"2024-03":2.71,"2024-04":2.76,"2024-05":2.8,"2024-06":2.64,"2024-07":2.52,"2024-08":2.55,"2024-09":2.56,"2024-10":2.52,"2024-11":2.5,"2024-12":2.21,"2025-01":2.43,"2025-02":2.52,"2025-03":2.49,"2025-04":2.72,"2025-05":2.67,"2025-06":2.67,"2025-07":2.79,"2025-08":2.85,"2025-09":2.77,"2025-10":2.82,"2025-11":2.75,"2025-12":2.7,"2026-01":2.87,"2026-02":3.07,"2026-03":3.06,"2026-04":3.15,"2026-05":3.25,"2026-06":3.18,"2026-07":3.32,"2026-08":3.36,"2026-09":3.3,"2026-10":3.32},"pf":{"2023-12":3.75,"2024-01":3.76,"2024-02":3.76,"2024-03":3.71,"2024-04":3.75,"2024-05":3.82,"2024-06":3.71,"2024-07":3.78,"2024-08":3.82,"2024-09":3.83,"2024-10":3.79,"2024-11":3.75,"2024-12":3.63,"2025-01":3.89,"2025-02":3.96,"2025-03":4.03,"2025-04":4.25,"2025-05":4.36,"2025-06":4.41,"2025-07":4.66,"2025-08":4.92,"2025-09":4.89,"2025-10":4.99,"2025-11":5.12,"2025-12":5.12,"2026-01":5.38,"2026-02":5.56,"2026-03":5.39,"2026-04":5.51,"2026-05":5.63,"2026-06":5.43,"2026-07":5.8,"2026-08":6.04,"2026-09":5.99,"2026-10":6.13},"livresPJ":{"2023-12":3.31,"2024-01":3.57,"2024-02":3.56,"2024-03":3.45,"2024-04":3.54,"2024-05":3.54,"2024-06":3.36,"2024-07":3.2,"2024-08":3.22,"2024-09":3.19,"2024-10":3.14,"2024-11":3.09,"2024-12":2.77,"2025-01":3.12,"2025-02":3.26,"2025-03":3.2,"2025-04":3.48,"2025-05":3.48,"2025-06":3.51,"2025-07":3.71,"2025-08":3.78,"2025-09":3.65,"2025-10":3.72,"2025-11":3.57,"2025-12":3.49,"2026-01":3.76,"2026-02":4.01,"2026-03":3.92,"2026-04":4.01,"2026-05":4.11,"2026-06":3.99,"2026-07":4.21,"2026-08":4.34,"2026-09":4.2,"2026-10":4.25}}};

/* Termos e Condições Gerais da proposta: texto do modelo Kinsey BR revisado pelo jurídico, com a Kinsey Collections como
   contratada. O gestor pode editar e registrar nova versão em Comercial · Propostas · Termos e condições (config.col_proposta.tc). */
const COL_TC_VERSAO = "Termos e Condições Gerais · modelo Kinsey BR revisado pelo jurídico";
const COL_TC = [
 ["Nosso relacionamento com a Empresa", [
  "1. Realizaremos os Serviços utilizando as devidas habilidades e de forma criteriosa de acordo com as normas profissionais aplicáveis.",
  "2. Somos uma empresa da rede Kinsey BR, sendo cada uma delas uma pessoa jurídica separada e independente.",
  "3. A Kinsey Collections poderá terceirizar partes dos Serviços para outras empresas da rede Kinsey, que poderão tratar diretamente com a Empresa. Não obstante, teremos responsabilidade exclusiva perante a Empresa dos Serviços e pelas demais obrigações assumidas em razão do presente Contrato."]],
 ["Responsabilidades da Companhia", [
  "4. A Empresa deverá designar uma pessoa qualificada para supervisionar os Serviços, que será responsável por todas as decisões da administração relacionadas com os Serviços, pelo uso ou implantação do resultado final dos Serviços e por determinar se os Serviços são apropriados para os seus propósitos.",
  "5. A Empresa deverá fornecer (ou providenciar para que outros forneçam), prontamente, as informações, os recursos e a assistência (inclusive acesso a registros, sistemas, dependências e profissionais) que nos sejam necessárias, de forma cabível, para a prestação dos Serviços.",
  "6. No nosso melhor entendimento, todas as informações fornecidas pela Empresa ou em seu nome (\"Informações da Companhia\") serão precisas e completas em todos os aspectos materiais. Assumimos que as Informações da Companhia que nos sejam prestadas serão confiáveis e, salvo disposição em contrário expressamente acordada entre as partes, não teremos qualquer responsabilidade pela avaliação ou verificação dessas informações."]],
 ["Limitações", [
  "7. A Empresa não poderá responsabilizar a Kinsey Collections com base em contrato ou ato ilícito, por lei ou de qualquer outra forma, por danos totais acima do valor dos honorários efetivamente pagos pelos Serviços que causaram diretamente a perda relativamente a demandas decorrentes do presente Contrato ou de qualquer outra forma relacionadas aos Serviços. A responsabilidade da Kinsey Collections será individual e não solidária com relação aos outros eventuais responsáveis.",
  "8. Essas limitações não serão aplicáveis a perdas ou danos causados por nossa fraude ou conduta dolosa ou na medida proibida pela lei ou regulamentos profissionais aplicáveis."]],
 ["Direito de propriedade intelectual", [
  "9. Podemos usar dados, software, projetos, utilitários, ferramentas, modelos, sistemas e outras metodologias e know-how (\"Materiais\") que possuímos ou licenciamos na execução dos Serviços. Não obstante a entrega de quaisquer Relatórios, a Kinsey Collections se reserva todos os direitos sobre a propriedade intelectual relativamente aos Materiais (inclusive quaisquer melhorias ou conhecimentos desenvolvidos durante a prestação dos Serviços) e relativamente a quaisquer papéis de trabalho compilados com relação aos Serviços (mas não Informações da Companhia neles contidas).",
  "10. Por ocasião do pagamento dos Serviços, a Empresa poderá usar quaisquer Materiais incluídos nos Relatórios bem como os próprios Relatórios, conforme permitido pelo presente Contrato."]],
 ["Confidencialidade", [
  "11. Salvo disposição em contrário, nenhuma das partes poderá divulgar a terceiros o conteúdo do presente Contrato ou quaisquer informações recebidas da outra parte, ou em seu nome, que devam, de forma cabível, ser tratadas como confidenciais e/ou proprietárias. Contudo, ambas as partes poderão divulgar tais informações: a) que sejam ou venham a ser de domínio público, mas não devido a qualquer descumprimento do presente Contrato; b) que sejam obtidas posteriormente de terceiros que, no melhor entendimento da parte que recebe as informações, não estejam sujeitos à obrigação de mantê-las em sigilo perante a parte que forneceu as informações; c) que já sejam conhecidas pela parte que as recebe no momento da sua divulgação, ou sejam então geradas independentemente; d) que sejam divulgadas conforme necessário para fazer cumprir os direitos da parte que as recebe segundo o presente Contrato; ou e) cuja divulgação seja exigida por força de lei, processo legal ou regulamentação profissional aplicável.",
  "12. As partes poderão se comunicar ou transmitir informações por meios eletrônicos. O uso de meios eletrônicos não constituirá, em si, uma violação de quaisquer obrigações de confidencialidade estabelecidas no presente Contrato."]],
 ["Proteção de Dados", [
  "13. Exceto quando proibido pela lei aplicável, poderemos fornecer Informações da Companhia a outras empresas, terceiros e profissionais da rede Kinsey BR, que podem coletar, utilizar, transferir, armazenar ou, de outra forma, processar (coletivamente, \"Processar\") as informações, para cumprir os requisitos do presente contrato. Seremos responsáveis pela manutenção da confidencialidade das Informações da Companhia, independentemente do local em que ou da pessoa por quem essas informações forem Processadas em nosso nome.",
  "14. Embora haja possibilidade de violação, quebra de segurança, dano, atraso e extravios de mensagens do correio eletrônico, via Internet, a política da Kinsey Collections é de comunicar-se com os clientes por correio eletrônico, via Internet, somente se o cliente não discordar expressamente da utilização deste meio de comunicação. Assim, se a Empresa não se opuser explicitamente quanto à utilização de tal procedimento, reconhecerá e aceitará todos os riscos associados a este meio de comunicação (sem limitações)."]],
 ["Honorários e Despesas em Geral", [
  "15. A Empresa pagará nossos honorários profissionais, e reembolsará despesas cabíveis, referentes aos Serviços, conforme discriminado no presente contrato. Salvo disposição em contrário, nossos honorários não incluem impostos ou encargos semelhantes, nem despesas alfandegárias, em relação aos Serviços, que devem ser pagos pela Empresa (que não sejam impostos sobre nossos rendimentos em geral).",
  "16. Caso venham a ser instituídos impostos de forma superveniente, os serviços contratados serão reajustados para repassar, imediatamente, os novos tributos.",
  "17. As partes poderão acordar a prestação de serviços profissionais adicionais, caso aprovado pela Empresa, observando-se os critérios definidos acima.",
  "18. Nossos honorários serão faturados conforme as condições descritas na seção de honorários desta proposta. Na hipótese de atraso no pagamento das faturas, serão cobrados juros de mora de 1% ao mês e multa de 2% após data de vencimento.",
  "19. Os nossos honorários possuem validade por 12 meses e serão atualizados anualmente com base no índice IGPM-FGV ou IPCA-E, o que for maior.",
  "20. Caso sejamos solicitados por lei aplicável, processo legal ou por ação governamental a apresentar informações ou que nosso pessoal deponha como testemunhas com relação aos Serviços ou ao presente Contrato, contanto que não sejamos parte do processo ou objeto da investigação, a Empresa deverá reembolsar-nos as horas e as despesas (inclusive custos legais externos e internos que sejam cabíveis) por nós incorridas para atendimento das mencionadas solicitações."]],
 ["Força Maior", [
  "21. Nenhuma das partes incorrerá em responsabilidade se, por circunstâncias fora do controle da Companhia ou da Kinsey Collections, for impedida de cumprir as obrigações assumidas no presente Contrato (exceto obrigações de pagamento)."]],
 ["Tratamento de Dados Pessoais", [
  "22. Caso a Contratada, na qualidade de Operadora de Dados Pessoais, venha a tratar dados pessoais pelos quais a Contratante seja a Controladora dos Dados, a Contratada tratará os Dados Pessoais exclusivamente em nome e sob as instruções lícitas da Contratante nos termos do Contrato ou para cumprir com a legislação aplicável, de acordo com a Lei Geral de Proteção de Dados (LGPD).",
  "23. A Contratada garante que realizará o Tratamento dos Dados Pessoais nos limites e para as finalidades permitidas por este Contrato, limitadas às condições expressas na LGPD.",
  "24. A Contratante garante que somente inserirá dados pessoais ou disponibilizará os dados para o tratamento da Contratada de maneira estritamente lícita, legal e autorizada pelo proprietário e titular dos dados pessoais, com toda a autorização necessária. A Contratante deverá indenizar a Contratada contra reclamações de terceiros com base em alegações de que a Contratante não tinha o direito de processar dados usando os serviços da Contratada.",
  "25. A Contratante garante que forneceu todas as informações/avisos necessários aos Titulares a respeito das características relevantes do Tratamento e do seu compartilhamento com a Contratada.",
  "26. A Contratante declara e garante que os Dados Pessoais compartilhados, transferidos ou de qualquer forma disponibilizados para acesso e utilização por parte da Contratada, de acordo com este Contrato, foram coletados, transferidos e de qualquer forma tratados de acordo com as leis de privacidade e proteção de dados aplicáveis no Brasil.",
  "27. Se a Contratante, dentro do contexto de uma obrigação legal, for obrigada a ajustar, excluir ou entregar os dados armazenados no Sistema, a Contratada cooperará plenamente, sempre que possível. Os custos do trabalho envolvido serão faturados separadamente para pagamento pela Contratante.",
  "28. Cada uma das Partes concorda e garante que será individualmente responsável pelo cumprimento de suas obrigações decorrentes da LGPD e de eventuais regulamentações emitidas posteriormente pela Autoridade Nacional de Proteção de Dados Pessoais.",
  "29. Cada Parte será responsável perante a outra Parte (\"Parte Prejudicada\") por quaisquer danos causados em decorrência (i) da violação de suas obrigações no âmbito deste Contrato ou (ii) da violação de qualquer direito dos Titulares de Dados, devendo ressarcir a Parte Prejudicada por todo e qualquer gasto, custo, despesas, honorários de advogados e custas processuais efetivamente incorridos ou indenização/multa paga em decorrência de tal violação."]],
 ["Prazo de Vigência e Rescisão", [
  "30. O presente contrato possui vigência por prazo indeterminado ou aquela prevista na proposta comercial ou SOW e é aplicável a todos os serviços previstos no presente contrato.",
  "31. As partes podem rescindir este contrato a qualquer tempo, independente de justificativa ou apresentação de razões, com aviso prévio de 30 dias.",
  "32. A Empresa deverá pagar os Serviços em andamento, os Serviços concluídos e as despesas incorridas pela Kinsey Collections até a data da rescisão (inclusive) do presente Contrato.",
  "33. As respectivas obrigações de confidencialidade assumidas pela Kinsey Collections por força do presente Contrato continuarão em pleno vigor após sua rescisão por um período de 2 anos. As outras disposições do presente Contrato que conferem às partes direitos e obrigações após a sua rescisão continuarão em pleno vigor por prazo indeterminado após a rescisão do presente Contrato.",
  "34. A Empresa se compromete a não admitir qualquer funcionário ou associado da rede Kinsey BR durante e/ou após 6 meses da vigência do presente contrato. No caso de descumprimento desta cláusula, haverá aplicação de multa correspondente a 4 (quatro) vezes o valor da última mensalidade paga."]],
 ["Resolução de Controvérsias", [
  "35. O presente Contrato, bem como quaisquer obrigações não contratuais dele decorrentes ou atinentes aos Serviços, serão regidos e interpretados de acordo com a legislação brasileira vigente.",
  "36. As partes elegem o foro da Comarca da Capital de São Paulo para dirimir quaisquer controvérsias decorrentes do presente contrato.",
  "37. Qualquer questionamento, tanto administrativo quanto judicial, deverá ser formulado em face da Kinsey Collections, não sendo oponível a responsabilidade aos sócios, diretores, gerentes ou qualquer outro profissional da Kinsey Collections."]],
 ["Disposições Gerais", [
  "38. O presente Contrato representa o acordo integral entre a Empresa e a Kinsey Collections, e substitui todos os acordos, entendimentos e declarações anteriores relativos aos Serviços e os demais assuntos aqui previstos, inclusive quaisquer acordos de confidencialidade anteriormente celebrados.",
  "39. Qualquer modificação ao presente Contrato deverá ser acordada por escrito entre as partes.",
  "40. A Empresa declara que a pessoa signatária do presente Contrato e qualquer Declaração de Trabalho (SOW) a ele relacionada está expressamente autorizada a firmá-lo em nome da Companhia, para que produza efeito vinculante sobre este e sobre qualquer uma de suas entidades associadas ou qualquer parte para quem sejam prestados os Serviços de acordo com os termos aqui previstos.",
  "41. Nenhuma das partes poderá transferir quaisquer de seus direitos, obrigações ou demandas atinentes ao presente Contrato, salvo se acordo por escrito entre as partes.",
  "42. Caso alguma disposição do presente Contrato seja considerada ilegal, inválida ou, de qualquer forma, inexequível, integral ou parcialmente, as demais disposições permanecerão em pleno vigor.",
  "43. A Kinsey Collections poderá utilizar o nome, logotipo ou marcas registradas da empresa para identificá-la como cliente dos serviços específicos tratados neste instrumento."]]
];
/* Responsabilidades e limitações de escopo próprias da recuperação de créditos */
const COL_ESCOPO = {
 cliente:["As informações, os títulos e o lastro dos créditos são de responsabilidade do cliente, que declara ser titular ou estar autorizado a cobrá-los.", "Cabe ao cliente disponibilizar a planilha da carteira, os documentos de lastro e as condições de negociação autorizadas (descontos, parcelamentos, protestos).", "As decisões sobre acordos, protestos, negativações e medidas judiciais são do cliente, a partir das recomendações da Kinsey Collections.", "Pagamentos recebidos diretamente dos devedores devem ser informados em até 5 dias úteis."],
 fora:["Atos privativos de advocacia, contratados diretamente com advogado, com procuração própria.", "Compra, cessão ou garantia de recebimento dos créditos.", "Custas judiciais, emolumentos de cartório e despesas de terceiros, reembolsáveis à parte.", "Outras providências não descritas nesta proposta, que dependem de contratação específica."]
};
