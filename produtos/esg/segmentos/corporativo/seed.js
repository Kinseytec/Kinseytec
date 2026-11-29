/* Registros de demonstração — KinseyTec – ESG. Todos marcados EXEMPLO (dados fictícios). */
window.SEED = (() => {
  const t = "2026-11-20T12:00:00.000Z";
  const A = (ids, v) => Object.fromEntries(ids.map(i => [i, {v}]));
  const NDA = (nome, cargo, doc, em) => ({aceito:true, nome, cargo, doc, em, versao:"minuta v0.1 — para avaliação jurídica"});
  const INVN = (o) => ({situacao:"Ativa", divida:{v:"nao"}, protestos:{v:"nao"}, proc_trab:{v:"nao"}, proc_crim:{v:"nao"}, pep:{v:"nao"}, prisao:{v:"nao"}, midia:{v:"nao"}, ceis:{v:"nao"}, mte:{v:"nao"}, ibama:{v:"nao"}, licenca:{v:"nao"}, contam:{v:"nao"}, desmat:{v:"nao"}, ti_uc:{v:"nao"}, rotat:{v:"0"}, ...o});
  const N1OK = ["n1_01","n1_02","n1_05","n1_06","n1_07","n1_09","n1_10","n1_11","n1_12","n1_13","n1_16","n1_17","n1_18","n1_20"], N1NAO = ["n1_03","n1_04","n1_08","n1_14","n1_15","n1_19"];
  return [
  /* ---------- N1 · fornecedores diretos ---------- */
  ["suppliers","ex-n1-emb",{nivel:"N1",tipo:"Indústria / fabricante",parentId:"",nome:"EXEMPLO Embalagens Paulista S.A.",doc:"00.000.201/0001-00",abertura:"2004-03-15",volume:"5200",uf:"SP",municipio:"Campinas",lat:-22.905,lng:-47.061,endEstoque:"Distrito industrial — fábrica e centro de distribuição",contratacao:"CLT",
    answers:{...A(N1OK,"sim"),...A(N1NAO,"nao")},docs:{d0:"ok",d1:"ok",d2:"ok",d3:"ok",d4:"ok",d5:"ok",d6:"ok"},insp:{i_ops:{v:"ok"},i_amb:{v:"ok",n:"Estação de tratamento de efluentes em operação"},i_lote:{v:"ok"}},
    invest:INVN({}),nda:NDA("Responsável Exemplo","Gerente de sustentabilidade","000.000.000-00","2026-11-12T14:10:00.000Z"),criadoEm:t}],
  ["suppliers","ex-n1-quim",{nivel:"N1",tipo:"Indústria / fabricante",parentId:"",nome:"EXEMPLO Química Recôncavo Ltda.",doc:"00.000.202/0001-00",abertura:"2011-08-01",volume:"1800",uf:"BA",municipio:"Camaçari",lat:-12.697,lng:-38.324,endEstoque:"Polo petroquímico — unidade 2",contratacao:"CLT e terceirizada",
    answers:{...A(["n1_01","n1_02","n1_10","n1_13","n1_16","n1_18","n1_20"],"sim"),...A(["n1_03","n1_04","n1_14","n1_15"],"nao"),n1_05:{v:"nao",n:"Licença de operação vencida em 2025, renovação protocolada"},n1_06:{v:"nao"},n1_07:{v:"nao",n:"Sem CDF de parte dos resíduos perigosos"},n1_08:{v:"sim",n:"Auto de infração estadual por efluente fora do padrão (2024)"},n1_17:{v:"nao"},n1_19:{v:"nao"}},
    docs:{d0:"ok",d1:"ok",d2:"pend",d3:"pend"},insp:{i_amb:{v:"nao",n:"Tambores sem bacia de contenção"}},
    invest:INVN({licenca:{v:"sim",n:"LO vencida"},contam:{v:"sim",n:"Área em investigação no órgão estadual"},proc_trab:{v:"sim",n:"Ações por acidente de trabalho"}}),nda:NDA("Responsável Exemplo","Diretor industrial","000.000.000-00","2026-11-13T10:00:00.000Z"),criadoEm:t}],
  ["suppliers","ex-n1-log",{nivel:"N1",tipo:"Transportadora / operador logístico",parentId:"",nome:"EXEMPLO Transportes Rota Sul Ltda.",doc:"00.000.203/0001-00",abertura:"2024-06-10",volume:"0",uf:"PR",municipio:"Curitiba",lat:-25.428,lng:-49.273,contratacao:"Terceirizada",
    answers:{...A(["n1_01","n1_13"],"sim"),n1_14:{v:"sim",n:"Pagamentos a motoristas agregados em espécie"},n1_16:{v:"nao",n:"Motoristas sem registro"},n1_18:{v:"nao"}},
    invest:INVN({divida:{v:"sim",n:"Dívida ativa federal"},rotat:{v:"2",n:"Sócio com 2 transportadoras baixadas"}}),criadoEm:t}],
  /* ---------- N2 · subfornecedores ---------- */
  ["suppliers","ex-n2-papel",{nivel:"N2",tipo:"Subfornecedor",parentId:"ex-n1-emb",nome:"EXEMPLO Papel e Celulose Vale Verde Ltda.",doc:"00.000.301/0001-00",abertura:"1998-02-20",volume:"3100",uf:"MS",municipio:"Três Lagoas",lat:-20.751,lng:-51.678,contratacao:"CLT",
    answers:{...A(["n2_01","n2_02","n2_03","n2_04","n2_05","n2_06","n2_08","n2_09","n2_11"],"sim"),...A(["n2_07","n2_10"],"nao")},invest:INVN({}),nda:NDA("Responsável Exemplo","Coordenador de suprimentos","000.000.000-00","2026-11-14T09:00:00.000Z"),criadoEm:t}],
  ["suppliers","ex-n2-resina",{nivel:"N2",tipo:"Intermediário / revenda",parentId:"ex-n1-emb",nome:"EXEMPLO Resinas Grande ABC Ltda.",doc:"00.000.302/0001-00",abertura:"2016-09-05",volume:"900",uf:"SP",municipio:"São Bernardo do Campo",lat:-23.694,lng:-46.565,contratacao:"CLT",
    answers:{...A(["n2_01","n2_02","n2_08","n2_11"],"sim"),n2_05:{v:"nao",n:"Não informou as petroquímicas de origem"},n2_07:{v:"nao"}},invest:INVN({}),nda:NDA("Responsável Exemplo","Sócio-administrador","000.000.000-00","2026-11-15T09:00:00.000Z"),criadoEm:t}],
  ["suppliers","ex-n2-carvao",{nivel:"N2",tipo:"Beneficiador",parentId:"ex-n1-quim",nome:"EXEMPLO Carvão Vegetal Sertão Ltda.",doc:"00.000.303/0001-00",abertura:"2023-01-12",volume:"600",uf:"MA",municipio:"Balsas",lat:-7.533,lng:-46.035,contratacao:"Diaristas",
    answers:{n2_01:{v:"sim"},n2_05:{v:"nao"},n2_07:{v:"sim",n:"Paga carvoeiros em espécie"},n2_08:{v:"nao",n:"Trabalhadores sem registro"},n2_09:{v:"nao"},n2_10:{v:"sim",n:"Autuação do MTE em 2025"}},
    invest:INVN({ibama:{v:"sim",n:"Embargo por supressão de vegetação sem autorização"},midia:{v:"sim",n:"Reportagem sobre carvoarias irregulares na região"}}),criadoEm:t}],
  /* ---------- N3 · origens ---------- */
  ["suppliers","ex-n3-euc",{nivel:"N3",tipo:"Produtor rural",parentId:"ex-n2-papel",nome:"EXEMPLO Fazenda Eucalipto Bela Vista",doc:"00.000.401/0001-00",car:"MS-5008305-EXEMPLO",areaHa:"4200",uf:"MS",municipio:"Três Lagoas",lat:-20.90,lng:-51.80,contratacao:"CLT",
    answers:{...A(["n3_01","n3_02","n3_07","n3_09","n3_10","n3_11"],"sim"),...A(["n3_03","n3_04","n3_05","n3_06","n3_08"],"nao")},invest:INVN({}),nda:NDA("Responsável Exemplo","Gerente florestal","000.000.000-00","2026-11-16T09:00:00.000Z"),criadoEm:t}],
  ["suppliers","ex-n3-carv",{nivel:"N3",tipo:"Produtor rural",parentId:"ex-n2-carvao",nome:"EXEMPLO Sítio Chapada Alta (produtor de lenha)",doc:"000.000.402-00",uf:"MA",municipio:"Balsas",lat:-7.70,lng:-46.20,contratacao:"Informal",
    answers:{n3_02:{v:"nao",n:"Sem CAR"},n3_04:{v:"sim",n:"Supressão de cerrado em 2023"},n3_06:{v:"sim",n:"Adolescentes no forno de carvão"},n3_07:{v:"nao"}},
    invest:INVN({desmat:{v:"sim",n:"Alerta MapBiomas: 85 ha em 2023"},ibama:{v:"sim"}}),criadoEm:t}],
  ["suppliers","ex-n3-mina",{nivel:"N3",tipo:"Extração / mineração",parentId:"ex-n2-resina",nome:"EXEMPLO Mineração Serra do Ferro Ltda.",doc:"00.000.403/0001-00",car:"LO-EXEMPLO-2025",uf:"MG",municipio:"Itabira",lat:-19.619,lng:-43.227,contratacao:"CLT",
    answers:{...A(["n3_01","n3_02","n3_07","n3_09","n3_10","n3_11"],"sim"),...A(["n3_03","n3_04","n3_06","n3_08"],"nao"),n3_05:{v:"sim",n:"Reclamação de comunidade do entorno sobre poeira e água"}},invest:INVN({}),criadoEm:t}],
  ["contracts","ex-ct1",{supplierId:"ex-n1-emb",tipo:"Fornecimento contínuo",numero:"EX-2026/021",contraparte:"EXEMPLO Embalagens Paulista S.A.",inicio:"2026-01-01",fim:"2027-12-31",volume:"5200",preco:"",obs:"",file:null,criadoEm:"2026-11-10T11:20:00.000Z"}],
  ["pareceres","ex-ct1",{status:"aprovado",clausulas:{c_origem:true,c_desmat:true,c_trab:true,c_terr:true,c_amb:true,c_clima:true,c_aud:true,c_lgpd:true,c_anti:true},parecer:"Exemplo de parecer: cláusulas completas.",em:"2026-11-11T08:40:00.000Z",por:""}],
  ["config","esg_empresa",{respostas:{...A(["e1","e2","e4","s1","s3","s6","g1","g2","g3","g4"],"sim"),...A(["e3","e5","s4","g5"],"parcial"),...A(["e6"],"nao"),...A(["e7","s2","s5","g6"],"nao")},
    ind:{ano:"2025",esc1:"12400",esc2:"3800",esc3:"",energiaRenov:"41",agua:"185000",residuos:"2300",reciclados:"68",empregados:"1250",mulheresLid:"27",acidentes:"2,1",treinamento:"18"},setor:"ind",em:t,por:""}]
  ];
})();
