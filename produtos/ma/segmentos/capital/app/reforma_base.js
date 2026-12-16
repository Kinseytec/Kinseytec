/* ================= REFORMA TRIBUTÁRIA · BASE DE CONHECIMENTO =================
   Base normativa em camadas (constitucional, complementar, regulamentar, operacional e técnica), alíquotas e cronologia
   2026–2033, os 20 principais segmentos da economia brasileira (e "Outros setores") com os impactos de aumento e de redução de carga,
   o regime da Zona Franca de Manaus, os controles que a empresa precisa ter, os roteiros comerciais por perfil
   (treinamento comercial Kinsey BR, base normativa consolidada até set/2026) e empresas de referência por segmento.
   Tudo o que tem número é projeção até a fixação definitiva (resolução do Senado e regulamentos em revisão):
   nenhum valor desta base é estimativa do caso concreto de um cliente.
   Status das normas: "conferido" = consta da base normativa Kinsey (set/2026); "a conferir" = incluído pelo sistema,
   reconfirmar no texto vigente antes de usar. A aba Reforma tributária permite registrar normas novas e alterar
   alíquotas sem mexer no código (configuração "reforma_tributaria" de cada cliente). */
window.RT_BASE = (() => {
  /* ---------- base normativa em camadas ---------- */
  const NORMAS = [
    {id:"ec132", url:"https://www.planalto.gov.br/ccivil_03/constituicao/emendas/emc/emc132.htm", camada:"Constitucional", norma:"Emenda Constitucional 132/2023", data:"2023-12-20", status:"conferido", conferido:"2026-09-30", vig:"vigente",
      txt:"Cria CBS, IBS e Imposto Seletivo; fixa o calendário de transição 2026–2033; arts. 92-A e 92-B do ADCT asseguram a Zona Franca de Manaus até 31/12/2073 e obrigam as leis do IBS e da CBS a manter o diferencial competitivo da região."},
    {id:"lc214", url:"https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp214.htm", camada:"Complementar", norma:"Lei Complementar 214/2025", data:"2025-01-16", status:"conferido", conferido:"2026-09-30", vig:"vigente",
      txt:"Institui o IBS, a CBS e o Imposto Seletivo: não cumulatividade plena, tributação no destino, split payment, regimes diferenciados (reduções de 30%, 60% e alíquota zero), regimes específicos, Simples Nacional, transição de saldos credores. Arts. 439 a 457: Zona Franca de Manaus; arts. 458 a 470: Áreas de Livre Comércio."},
    {id:"lc227", url:"https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp227.htm", camada:"Complementar", norma:"Lei Complementar 227/2026", data:"", status:"conferido", conferido:"2026-09-30", vig:"vigente",
      txt:"Altera a LC 214/2025. Comitê Gestor do IBS (CGIBS), processo administrativo do IBS e ajustes de regras de apuração e de regimes."},
    {id:"dec12955", url:"https://www.planalto.gov.br/ccivil_03/", camada:"Regulamentar", norma:"Decreto 12.955/2026 · Regulamento da CBS", data:"2026-04-30", status:"conferido", conferido:"2026-12-04", vig:"vigente · alterado pelo Decreto 13.194/2026",
      txt:"Regulamenta a CBS (Zona Franca de Manaus nos arts. 528 a 550). Publicado em 30/04/2026; alterado pelo Decreto 13.194/2026 (02/12/2026)."},
    {id:"dec13194", url:"https://www.legisweb.com.br/legislacao/?id=505464", camada:"Regulamentar", norma:"Decreto 13.194/2026 · altera o Regulamento da CBS", data:"2026-12-02", status:"a conferir", vig:"publicado em 02/12/2026 (DOU extra) · vigente na publicação; ZFM e ALC (arts. 528 a 536) a partir de 01/01/2027",
      txt:"Segunda versão do Regulamento da CBS: cerca de 68 artigos com nova redação, 13 artigos novos, novas seções e dispositivos revogados (quase todos de regimes específicos). Pagamento antecipado com documento fiscal em até 5 dias (limite: 3º dia do período seguinte); substituição de documento fiscal para corrigir erros, mantendo o crédito do mesmo adquirente; crédito presumido do estoque de 1º/1/2027 com memória de cálculo por item; ordem de quitação dos débitos pela recepção do documento; crédito integral do adquirente na quitação parcial de débito vencido (split payment); brindes e doações (doação com CBS destacada anula o crédito da aquisição); CBS sobre a emissão onerosa de pontos de fidelidade, sem crédito ao adquirente; serviços financeiros (rendimentos de contas de pagamento, crédito por valores pagos); Simples Nacional: quem recebeu ressarcimento no ano corrente ou anterior não sai do regime regular. Conferir no texto oficial do DOU."},
    {id:"rcgibs6", url:"https://www.gov.br/fazenda/", camada:"Regulamentar", norma:"Resolução CGIBS 6/2026 · Regulamento do IBS", data:"2026-04-30", status:"conferido", conferido:"2026-12-04", vig:"vigente · alterada pelas Resoluções CGIBS 13/2026 e 23/2026",
      txt:"Regulamenta o IBS (Zona Franca de Manaus nos arts. 432 a 438). Publicada em 30/04/2026, com revisão em curso."},
    {id:"nt2025002", url:"https://www.nfe.fazenda.gov.br/", camada:"Operacional e técnica", norma:"Nota Técnica 2025.002 (NF-e e NFC-e)", data:"", status:"conferido", conferido:"2026-09-30", vig:"vigente",
      txt:"Campos de CBS, IBS e IS nos documentos fiscais eletrônicos, matriz CST e cClassTrib, campos das áreas incentivadas. Alíquotas de teste obrigatórias no documento fiscal desde 1º/08/2026."},
    {id:"suframa", url:"https://www.gov.br/suframa/", camada:"Operacional e técnica", norma:"Atos conjuntos Suframa, Receita Federal e CGIBS", data:"", status:"conferido", conferido:"2026-09-30", vig:"vigente",
      txt:"Desembaraço eletrônico, internamento e vistoria de mercadorias na Zona Franca de Manaus e nas Áreas de Livre Comércio."},
    {id:"apur", url:"https://www.gov.br/receitafederal/", camada:"Operacional e técnica", norma:"Apuração Assistida, Calculadora de Tributos e ambiente beta", data:"", status:"conferido", conferido:"2026-09-30", vig:"em operação (teste)",
      txt:"Ambiente oficial de apuração da CBS e do IBS em 2026, sem débitos e créditos com efeito jurídico real; mostra ao optante do Simples, em caráter informativo, o resultado como se estivesse no regime regular; pedido de ressarcimento de saldo credor."},
    {id:"senado", url:"https://www2.camara.leg.br/legin/fed/ressen/2026/resolucao-61-10-dezembro-2026-800467-publicacaooriginal-182479-pl.html", camada:"Complementar", norma:"Resolução do Senado Federal nº 61/2026 · CBS de referência de 10,5% para 2027", data:"2026-12-10", status:"conferido", vig:"publicada no DOU de 11/12/2026 · vale para o exercício de 2027",
      txt:"Fixa a alíquota de referência da CBS para 2027 em 10,5% (o TCU havia calculado 11,3%). Em 2027 e 2028 a CBS cobrada é 10,4% mais 0,1% de IBS. Fixa também o redutor de 39,7% da CBS nas compras da administração pública direta, autarquias e fundações públicas em 2027. O IBS de referência continua em projeção até a fixação para 2029."},
    {id:"lis", url:"https://www.camara.leg.br/", camada:"Complementar", norma:"Lei ordinária do Imposto Seletivo · alíquotas", data:"", status:"pendente", vig:"a publicar",
      txt:"Alíquotas do Imposto Seletivo por produto (fumo, bebidas alcoólicas e açucaradas, veículos, embarcações e aeronaves, bens minerais extraídos, apostas). Monitorar."},
    {id:"l15270", url:"https://www.planalto.gov.br/ccivil_03/", camada:"Renda", norma:"Lei 15.270/2025 · reforma da tributação da renda", data:"", status:"a conferir", vig:"vigente desde 2026",
      txt:"Isenção do IR para rendas até R$ 5 mil mensais e tributação mínima das altas rendas, com retenção sobre lucros e dividendos acima de R$ 50 mil por mês. Afeta a decisão de onde alocar resultado e a distribuição aos sócios."},
    {id:"lc224", url:"https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp224.htm", camada:"Complementar", norma:"Lei Complementar 224/2025 · redução de benefícios federais", data:"", status:"conferido", conferido:"2026-11-30", vig:"vigente desde 2026 · alterada pela LC 239/2026",
      txt:"Redução linear de 10% dos incentivos e benefícios tributários federais em 2026 e acréscimo de 10% nos percentuais de presunção do lucro presumido sobre a parcela da receita bruta acima de R$ 5 milhões por ano (R$ 1,25 milhão por trimestre). A partir de 2027, valem os percentuais da LC 239/2026."},
    {id:"lc239", url:"https://www.planalto.gov.br/ccivil_03/leis/lcp/", camada:"Complementar", norma:"Lei Complementar 239/2026 · ajuste fiscal (PLP 299/2026)", data:"2026-11-24", status:"conferido", conferido:"2026-11-30", vig:"publicada em 24/11/2026 · efeitos a partir de 2027",
      txt:"Altera a LC 200/2023 e a LC 224/2025. Eleva de 10% para 20% o corte linear de incentivos e benefícios federais a partir de 1º/1/2027 (isenção e alíquota zero passam a pagar 20% da alíquota padrão; crédito presumido aproveitado em 80%). Eleva de 10% para 20% o acréscimo na presunção do lucro presumido sobre a receita acima de R$ 5 milhões por ano: IRPJ desde 1º/1/2027 e CSLL desde 1º/3/2027 (noventena). Autoriza o Executivo a limitar a compensação de tributos federais e põe teto no Reidi. Empresas no lucro presumido com receita acima de R$ 5 milhões devem reavaliar o regime antes de 2027."},
    {id:"cgsn196", url:"https://www.gov.br/receitafederal/pt-br/assuntos/simples-nacional", camada:"Regulamentar", norma:"Resolução CGSN 196/2026 · Simples Nacional na reforma", data:"2026-11-16", status:"a conferir", vig:"divulgada em 24/11/2026",
      txt:"Adapta o Simples Nacional à reforma do consumo (IBS e CBS no DAS, opção pelo regime regular, documentos fiscais). Integra a série de resoluções do CGSN de 2026 (186, 190, 191 e 194: opção pelo regime regular do IBS e da CBS, opção pelo Simples em setembro a partir de 2027, NFS-e no padrão nacional). Conferir o texto oficial no Portal do Simples Nacional."}];

  /* ---------- alíquotas: CBS de referência 10,5% para 2027 (aprovada pelo Senado em 09/12/2026; o TCU havia calculado 11,3% no Acórdão 2933/2026); IBS de referência projetado até a fixação pelo Senado ---------- */
  const ALIQ = {cbsRef:10.5, ibsRef:17.7, trava:26.5, cbsTeste:0.9, ibsTeste:0.1, ibs2728:0.1, pisCofinsReal:9.25, pisCofinsPres:3.65};
  /* cronologia: pc = PIS/Cofins, ipi = IPI (fora da ZFM), ii = ICMS e ISS (fração mantida), cbs/ibs = fração do novo tributo */
  const TRANS = {2026:{pc:1, ipi:1, ii:1, cbs:0, ibs:0}, 2027:{pc:0, ipi:0, ii:1, cbs:1, ibs:0}, 2028:{pc:0, ipi:0, ii:1, cbs:1, ibs:0},
    2029:{pc:0, ipi:0, ii:.9, cbs:1, ibs:.1}, 2030:{pc:0, ipi:0, ii:.8, cbs:1, ibs:.2}, 2031:{pc:0, ipi:0, ii:.7, cbs:1, ibs:.3}, 2032:{pc:0, ipi:0, ii:.6, cbs:1, ibs:.4}, 2033:{pc:0, ipi:0, ii:0, cbs:1, ibs:1}};
  const ANOS = Object.keys(TRANS).map(Number);
  /* avisos do sistema: mudanças de alíquota ou de regra aplicadas nos cálculos (aparecem em destaque nas Notícias) */
  const AVISOS = [
    {id:"res-sf-61", data:"2026-12-16", titulo:"Oficial: Resolução do Senado nº 61/2026 publicada · CBS de referência de 10,5% para 2027", fonte:"Resolução do Senado Federal nº 61, de 10/12/2026 · DOU de 11/12/2026", url:"https://www2.camara.leg.br/legin/fed/ressen/2026/resolucao-61-10-dezembro-2026-800467-publicacaooriginal-182479-pl.html", relevante:true,
      resumo:"A resolução aprovada em 09/12/2026 foi promulgada e publicada no Diário Oficial da União de 11/12/2026, em vigor na publicação. Confirma a CBS de referência de 10,5% para 2027, a mesma já usada no sistema (o TCU havia calculado 11,3%): em 2027 e 2028 a CBS cobrada é 10,4% mais 0,1% de IBS. Fixa ainda o redutor de 39,7% da CBS nas compras da administração pública direta, autarquias e fundações públicas. As simulações não mudam; a base normativa passa a citar o número da resolução."},
    {id:"cbs-10-5", data:"2026-12-10", titulo:"Alíquota nova: Senado fixa a CBS de referência em 10,5% para 2027 (era 11,3% no cálculo do TCU)", fonte:"Senado Notícias · 09/12/2026", url:"https://www12.senado.leg.br/noticias/materias/2026/12/09/senado-fixa-em-10-5-a-aliquota-de-referencia-da-cbs-novo-tributo-para-2027", relevante:true,
      resumo:"O Plenário do Senado aprovou em 09/12/2026 o projeto de resolução que fixa a CBS de referência de 2027 em 10,5%, 0,8 ponto abaixo dos 11,3% calculados pelo TCU (premissa de hiato de conformidade só de 2024). Não vai à Câmara nem à sanção: segue para promulgação. Em 2027 e 2028 a CBS cobrada é 10,4% (referência menos 0,1 ponto) mais 0,1% de IBS. Todas as simulações do sistema passam a usar 10,5%; o IBS de referência continua em projeção. Conferir o número da resolução quando publicada."},
    {id:"dec-13194", data:"2026-12-04", titulo:"Base normativa atualizada: Decreto 13.194/2026 altera o Regulamento da CBS (vale para 2027)", fonte:"Kinsey BR · base normativa", url:"https://www.legisweb.com.br/legislacao/?id=505464", relevante:true,
      resumo:"Cerca de 68 artigos com nova redação e 13 novos. Na prática: nota fiscal em até 5 dias nos pagamentos antecipados; substituição de documento para corrigir erros; memória de cálculo por item do estoque de 1º/1/2027 para o crédito presumido; brindes, doações e pontos de fidelidade; serviços financeiros; Simples com ressarcimento não sai do regime regular; ZFM e ALC a partir de 2027. Conferir o texto oficial e marcar como conferido em Leis."},
    {id:"cbs-11-3", data:"2026-12-03", titulo:"Substituído em 10/12/2026: CBS de referência de 11,3% (cálculo do TCU para 2027)", fonte:"Kinsey BR · alíquotas do sistema", url:"https://www12.senado.leg.br/noticias/materias/2026/11/03/senado-deve-receber-calculo-da-cbs-na-proxima-terca-para-definir-aliquota",
      resumo:"Todas as simulações passam a usar CBS de 11,3% (em 2027 e 2028, 11,2% mais 0,1% de IBS). Resolução do Senado prevista até 15/12/2026; se o valor mudar, o sistema é atualizado e um novo aviso aparece aqui."}];
  const MARCOS = [
    ["2026-01-01", "Ano de teste", "CBS a 0,9% e IBS a 0,1%, compensáveis com PIS e Cofins. Apuração Assistida em operação, sem sanções. É o ano em que o erro ainda é barato."],
    ["2026-04-30", "Regulamentos publicados", "Decreto 12.955/2026 (CBS) e Resolução CGIBS 6/2026 (IBS), com revisão em curso."],
    ["2026-11-24", "LC 239/2026 publicada", "Corte de incentivos federais e acréscimo na presunção do lucro presumido sobem de 10% para 20% a partir de 2027; Executivo pode limitar compensações de tributos federais. Resolução CGSN 196/2026 adapta o Simples Nacional."],
    ["2026-12-02", "Regulamento da CBS revisado", "Decreto 13.194/2026 altera o Decreto 12.955/2026 (antecipações, substituição de documentos, estoque de abertura, brindes e doações, fidelidade, serviços financeiros, Simples, ZFM a partir de 2027); IBS ajustado pela Resolução CGIBS 23/2026."],
    ["2026-12-09", "CBS de 10,5% aprovada pelo Senado", "Plenário fixa a CBS de referência de 2027 em 10,5% (TCU havia calculado 11,3%); em 2027 e 2028 a CBS cobrada é 10,4% mais 0,1% de IBS."],
    ["2026-12-11", "Resolução do Senado nº 61/2026 publicada", "DOU de 11/12/2026: CBS de referência de 10,5% para 2027 e redutor de 39,7% nas compras públicas. Em vigor na publicação."],
    ["2026-08-01", "Alíquotas de teste na nota", "Destaque obrigatório das alíquotas de teste na NF-e e na NFC-e."],
    ["2027-01-01", "A virada", "CBS cheia; PIS e Cofins extintos; IPI a zero, salvo concorrentes da ZFM; Imposto Seletivo em vigor; split payment previsto (regras em regulamentação)."],
    ["2027-03-01", "CSLL do lucro presumido", "Acréscimo de 20% na presunção da CSLL sobre a receita acima de R$ 5 milhões passa a valer (LC 239/2026, noventena)."],
    ["2028-01-01", "Consolidação", "Modelo da CBS consolidado; ajuste de sistemas e controles antes da transição estadual."],
    ["2029-01-01", "Transição estadual", "ICMS e ISS a 90% das alíquotas atuais; IBS sobe na mesma proporção; benefícios estaduais começam a se extinguir."],
    ["2030-01-01", "ICMS e ISS a 80%", "Segunda etapa da transição estadual."],
    ["2031-01-01", "ICMS e ISS a 70%", "Terceira etapa da transição estadual."],
    ["2032-01-01", "ICMS e ISS a 60%", "Última etapa; benefícios de ICMS chegam ao fim."],
    ["2033-01-01", "Sistema pleno", "ICMS, ISS, PIS, Cofins e IPI deixam de existir na forma atual. A ZFM segue como regime regional, com contrapartida do Amazonas."]];

  /* ---------- tratamentos ---------- */
  const TRAT = {
    geral:{n:"Regime geral", red:0},
    r30:{n:"Redução de 30% (profissões intelectuais regulamentadas)", red:30},
    r40:{n:"Regime específico · redução de 40% (bares, restaurantes, hotelaria, turismo)", red:40},
    r50:{n:"Regime específico · imóveis (redutor na venda e na locação)", red:50},
    r60:{n:"Redução de 60% (saúde, educação, alimentos, insumos agropecuários, cultura)", red:60},
    zero:{n:"Alíquota zero (cesta básica nacional, medicamentos e itens listados)", red:100},
    fin:{n:"Regime específico · serviços financeiros e planos de saúde (base e alíquota próprias)", red:0},
    comb:{n:"Regime específico · combustíveis (monofásico, alíquota por unidade)", red:0}};

  /* ---------- 20 principais segmentos (os 10 primeiros com prioridade de prospecção) ----------
     d = parâmetros sugeridos para a simulação: c = insumos creditáveis no novo modelo (% da receita bruta), icms/ipi = alíquota média
     nas vendas, já com reduções de base usuais (%), iss = ISS sobre a receita (%), b2b = clientes contribuintes do regime regular (%), tipo = "icms" (bens) ou "iss" (serviços).
     Valores médios de referência do segmento: substituir pelos dados da empresa no diagnóstico. */
  const SEG = [
    {id:"agro", n:"Agronegócio", cn:[[1,3]], perfil:"Exportador", tend:"misto", prio:"alta", trat:"r60",
      d:{c:45, icms:7, iss:0, ipi:0, b2b:85, tipo:"icms"},
      reduz:["Redução de 60% para insumos agropecuários e produtos in natura; alíquota zero para itens da cesta básica nacional", "Crédito amplo sobre máquinas, energia, frete e armazenagem", "Exportação desonerada com manutenção dos créditos e ressarcimento pela Apuração Assistida", "Crédito presumido para o adquirente de produtor rural não contribuinte"],
      aumenta:["Fim do diferimento e das isenções estaduais de ICMS ao longo de 2029–2032", "Produtor rural acima do limite de receita passa a ser contribuinte, com obrigações acessórias novas", "Saldo credor acumulado exige inventário e habilitação para virar caixa"],
      controles:["Inventário de saldo credor de ICMS, PIS e Cofins por origem e período", "Opção de produtor rural contribuinte × não contribuinte, por CPF e por fazenda", "Classificação dos produtos (in natura, cesta básica, insumo) e cClassTrib nas notas", "Controle de exportação e comprovação para manter créditos"],
      perg:["Qual o saldo credor acumulado hoje e de que período ele vem?", "Quanto do faturamento é exportação?", "Os produtores que fornecem para vocês são pessoas físicas, cooperativas ou empresas?"],
      gancho:"Se vocês me passarem a posição de saldo credor e a origem, conseguimos mostrar o desenho de conversão em caixa no novo modelo.",
      produto:"diag_cred", emp:[["SLC Agrícola","RS"],["Amaggi","MT"],["BrasilAgro","SP"],["3tentos","RS"],["Jalles Machado","GO"]]},
    {id:"alim", n:"Alimentos e bebidas", cn:[[10,11]], perfil:"Indústria", tend:"misto", prio:"alta", trat:"geral",
      d:{c:58, icms:12, iss:0, ipi:2, b2b:80, tipo:"icms"},
      reduz:["Cesta básica nacional com alíquota zero e alimentos do Anexo VII com redução de 60% (a simulação parte do regime geral: ajuste o tratamento pelo mix de produtos)", "Crédito amplo sobre embalagens, energia, frete, manutenção e ativo imobilizado", "Fim do resíduo de cumulatividade em cadeia longa"],
      aumenta:["Imposto Seletivo sobre bebidas alcoólicas e açucaradas", "Benefícios estaduais de ICMS (crédito presumido, redução de base) extintos entre 2029 e 2032", "Fim da substituição tributária redesenha preço por estado", "Produtos fora das listas de redução passam à alíquota cheia"],
      controles:["Matriz produto × NCM × tratamento (zero, 60%, cheia, Seletivo) revisada a cada lista nova", "Ficha técnica de custo por linha com crédito recalculado", "Mapa de benefícios estaduais com prazo e valor anual", "Política de preço por estado e por canal"],
      perg:["Vocês têm regime especial ou incentivo de ICMS junto ao Estado? Com que prazo?", "Qual a participação de insumo tributado no custo?", "A ficha técnica de custo por produto está atualizada?"],
      gancho:"Se vocês me derem a ficha de custo de duas ou três linhas principais, a equipe técnica mostra o efeito real por produto, com memória de cálculo.",
      produto:"diag", emp:[["JBS","SP"],["BRF","SP"],["Ambev","SP"],["M. Dias Branco","CE"],["Camil Alimentos","SP"],["Marfrig","SP"]]},
    {id:"ind", n:"Indústria de transformação", cn:[[12,33]], perfil:"Indústria", tend:"reducao", prio:"alta", trat:"geral",
      d:{c:50, icms:14, iss:0, ipi:3, b2b:90, tipo:"icms"},
      reduz:["Crédito amplo sobre insumos, energia, frete, manutenção, utilidades e ativo imobilizado: tende a reduzir a carga efetiva", "IPI a zero a partir de 2027 (exceto concorrentes da produção da ZFM)", "Fim do resíduo de cumulatividade e simplificação da apuração", "Transferências no grupo geram crédito ao adquirente"],
      aumenta:["Benefícios estaduais de ICMS extintos entre 2029 e 2032", "Imposto Seletivo sobre veículos, fumo e bens minerais", "IPI mantido para quem concorre com produto incentivado da ZFM", "Risco de repassar ao cliente ganho que não precisava repassar"],
      controles:["Custo industrial por produto com crédito do novo modelo", "Mapa de benefícios de ICMS e saldo credor", "Importação de insumo: crédito e efeito no capital de giro", "Cadastro de fornecedores com situação de regularidade (crédito condicionado ao pagamento)"],
      perg:["Qual a participação de insumo tributado no custo de vocês?", "Quem recalcula o preço de venda quando o custo muda?", "Existe saldo credor acumulado? De que origem?"],
      gancho:"A conversa deixa de ser sobre legislação e passa a ser sobre a margem de vocês, produto a produto.",
      produto:"diag", emp:[["WEG","SC"],["Gerdau","RS"],["Embraer","SP"],["Usiminas","MG"],["Romi","SP"]]},
    {id:"atac", n:"Atacado e distribuição", cn:[[45,46]], perfil:"Atacado e distribuição", tend:"aumento", prio:"alta", trat:"geral",
      d:{c:78, icms:12, iss:0, ipi:0, b2b:85, tipo:"icms"},
      reduz:["Crédito amplo sobre frete, armazenagem e estrutura logística", "Fim da substituição tributária e do diferencial de alíquota simplifica o preço", "Transparência do tributo na nota abre renegociação com fornecedores"],
      aumenta:["Tributação no destino encerra a vantagem fiscal do estado de origem", "Benefícios estaduais de distribuição extintos entre 2029 e 2032", "Centro de distribuição posicionado por razão fiscal perde sentido", "Compras de optantes do Simples geram crédito limitado"],
      controles:["Simulação de rotas comerciais reais no modelo atual e no novo", "Participação de fornecedores do Simples nas compras", "Comparação frete próprio × contratado no novo modelo", "Tabela de preço por UF revisada para o destino"],
      perg:["A política de preço de vocês varia por estado? Quem define essa tabela?", "Existe centro de distribuição posicionado por razão fiscal?", "Quanto do resultado depende de benefício estadual hoje?"],
      gancho:"O que costuma abrir o jogo é simular duas ou três rotas comerciais reais, do jeito que vocês vendem hoje, no modelo atual e no novo.",
      produto:"diag_preco", emp:[["Martins Atacado","MG"],["Grupo Mateus","MA"],["Assaí Atacadista","SP"],["Profarma","RJ"],["Atacadão (Carrefour Brasil)","SP"]]},
    /* distribuição segregada pela classe do CNAE (4 dígitos): o efeito muda muito conforme o produto */
    {id:"atacfarma", n:"Distribuição de medicamentos e produtos de saúde", cn:[[46,46]], cn4:[[4644,4645]], perfil:"Atacado e distribuição", tend:"misto", prio:"alta", trat:"r60",
      d:{c:84, icms:12, iss:0, ipi:0, b2b:95, tipo:"icms"},
      reduz:["Medicamentos e dispositivos de saúde com redução de 60% e parte dos medicamentos com alíquota zero (lista da LC 214/2025)", "Crédito amplo sobre frete, armazenagem e estrutura logística", "Fim da substituição tributária do ICMS simplifica o preço"],
      aumenta:["Hoje PIS/Cofins de boa parte dos medicamentos é monofásico (concentrado na indústria): no modelo novo cada elo recolhe sobre o que agrega", "Benefícios estaduais de distribuição extintos entre 2029 e 2032", "Classificação item a item (zero, 60% ou geral) decide a margem"],
      controles:["Cadastro de produtos com a classificação da reforma (zero, redução de 60%, geral)", "Comparação do PIS/Cofins monofásico de hoje com a CBS de cada elo", "Preço máximo ao consumidor (CMED) × tributo por fora"],
      perg:["Qual parte das vendas é de medicamentos da lista de alíquota zero?", "A empresa tem benefício de ICMS hoje?", "Como a tabela CMED será ajustada ao tributo por fora?"],
      gancho:"Na distribuição de medicamentos, a classificação de cada item define tudo: vale simular o mix real de produtos.", produto:"diag_preco", emp:[]},
    {id:"atacbeb", n:"Distribuição de bebidas", cn:[[46,46]], cn4:[[4635,4635]], perfil:"Atacado e distribuição", tend:"aumento", prio:"alta", trat:"geral",
      d:{c:80, icms:18, iss:0, ipi:0, b2b:80, tipo:"icms"},
      reduz:["Crédito amplo sobre frete, armazenagem e frota", "Fim da substituição tributária do ICMS"],
      aumenta:["Imposto Seletivo sobre bebidas alcoólicas e açucaradas, cobrado na indústria ou na importação, entra no custo de compra sem crédito", "Hoje o PIS/Cofins de bebidas frias é concentrado na indústria: no modelo novo o distribuidor recolhe CBS sobre o que agrega", "Tributação no destino encerra vantagens de origem"],
      controles:["Custo de compra com o Imposto Seletivo destacado", "Preço por UF de destino", "Mix entre bebidas com e sem Imposto Seletivo"],
      perg:["Qual parte das vendas é de bebidas alcoólicas ou açucaradas?", "Os preços de compra já trazem simulação do Imposto Seletivo?", "Há benefício de ICMS na operação?"],
      gancho:"Na distribuição de bebidas, o Imposto Seletivo pesa no custo de compra: vale simular o preço de venda por linha de produto.", produto:"diag_preco", emp:[]},
    {id:"atacalim", n:"Distribuição de alimentos", cn:[[46,46]], cn4:[[4631,4634],[4636,4639]], perfil:"Atacado e distribuição", tend:"aumento", prio:"alta", trat:"geral",
      d:{c:80, icms:12, iss:0, ipi:0, b2b:85, tipo:"icms"},
      reduz:["Cesta básica nacional com alíquota zero e alimentos com redução de 60% (o efeito depende do mix)", "Crédito amplo sobre frete, armazenagem e estrutura logística"],
      aumenta:["Benefícios de ICMS da distribuição (atacadistas) extintos entre 2029 e 2032", "Tributação no destino encerra a vantagem do estado de origem", "Compras de optantes do Simples geram crédito limitado"],
      controles:["Mix de produtos por tratamento (zero, 60%, geral)", "Benefício de ICMS atual e data de fim", "Rotas comerciais reais no modelo atual e no novo"],
      perg:["Quanto do resultado depende de benefício estadual hoje?", "Qual parte do mix é cesta básica?", "Existe centro de distribuição posicionado por razão fiscal?"],
      gancho:"Na distribuição de alimentos, o fim do benefício de ICMS e o mix da cesta básica decidem o resultado.", produto:"diag_preco", emp:[]},
    {id:"ataccomb", n:"Distribuição de combustíveis", cn:[[46,46]], cn4:[[4681,4682]], perfil:"Atacado e distribuição", tend:"misto", prio:"media", trat:"comb",
      d:{c:90, icms:17, iss:0, ipi:0, b2b:70, tipo:"icms"},
      reduz:["Regime específico monofásico, com alíquota por unidade (litro)", "Fim de parte do contencioso de créditos"],
      aumenta:["Margem depende da alíquota por unidade fixada para cada combustível", "Controles de volume e de origem mais rígidos"],
      controles:["Volumes por produto e alíquota por unidade", "Créditos de transição de PIS/Cofins e ICMS"], perg:["Quais combustíveis representam a maior parte do volume?"], gancho:"Em combustíveis, a alíquota é por litro: o efeito sai do volume, não do preço.", produto:"diag", emp:[]},
    {id:"atacagro", n:"Distribuição de insumos agropecuários", cn:[[46,46]], cn4:[[4683,4683],[4623,4623]], perfil:"Atacado e distribuição", tend:"misto", prio:"media", trat:"r60",
      d:{c:85, icms:4, iss:0, ipi:0, b2b:90, tipo:"icms"},
      reduz:["Insumos agropecuários com redução de 60%", "Crédito amplo sobre frete e armazenagem"],
      aumenta:["Hoje muitos insumos têm alíquota zero ou isenção: comparar item a item", "Produtor rural pode optar por não ser contribuinte, limitando o crédito do comprador"],
      controles:["Cadastro de insumos com o tratamento da reforma", "Clientes produtores rurais contribuintes × não contribuintes"], perg:["Qual parte das vendas é para produtor rural pessoa física?"], gancho:"Na revenda de insumos, a situação do produtor rural cliente muda o preço.", produto:"diag", emp:[]},
    {id:"var", n:"Varejo", cn:[[47,47]], perfil:"Atacado e distribuição", tend:"misto", prio:"media", trat:"geral",
      d:{c:70, icms:15, iss:0, ipi:0, b2b:5, tipo:"icms"},
      reduz:["Crédito amplo sobre aluguel, energia, marketing e tecnologia", "Fim da substituição tributária e do diferencial de alíquota", "Simplificação da apuração em redes com várias UFs"],
      aumenta:["Cliente consumidor final não toma crédito: repasse de preço mais difícil", "Split payment no cartão e no Pix muda o recebimento e a antecipação de recebíveis", "Fim de benefícios estaduais em redes que os usam", "Imposto Seletivo em bebidas e produtos específicos do mix"],
      controles:["Ciclo de caixa com split payment por meio de pagamento", "Cadastro de produtos com tratamento (zero, 60%, cheia, Seletivo)", "Preço de prateleira com tributo por fora e transparência ao consumidor", "Crédito sobre despesas de loja (aluguel, energia, marketing)"],
      perg:["Qual a parcela das vendas no cartão e no Pix, e vocês antecipam recebíveis?", "Os produtos estão classificados para o novo modelo?", "Quem define o preço de prateleira por estado?"],
      gancho:"O split payment mexe no caixa antes de mexer no imposto: vale simular o recebimento de um mês real no novo modelo.",
      produto:"imersao", emp:[["Magazine Luiza","SP"],["Lojas Renner","RS"],["RD Saúde (Raia Drogasil)","SP"],["Grupo Boticário","PR"],["Casas Bahia","SP"]]},
    {id:"ener", n:"Energia e combustíveis", cn:[[19,19],[35,35]], perfil:"Indústria", tend:"misto", prio:"alta", trat:"comb",
      d:{c:50, icms:20, iss:0, ipi:0, b2b:70, tipo:"icms"},
      reduz:["Crédito amplo para quem compra energia e combustível como insumo (efeito em toda a economia)", "Exportação de minério e petróleo desonerada com manutenção de créditos", "Crédito sobre ativo imobilizado em projetos intensivos em capital"],
      aumenta:["Imposto Seletivo sobre extração de bens minerais (até 0,25%)", "Combustíveis em regime específico monofásico, com alíquota por unidade", "Saldo credor de exportadores exige caminho próprio de ressarcimento", "Fim de benefícios estaduais em geração e distribuição"],
      controles:["Apuração do Imposto Seletivo na extração", "Regime monofásico de combustíveis: alíquotas por unidade e créditos do adquirente", "Inventário de saldo credor de exportação", "Contratos de longo prazo (PPA de energia, fornecimento) com cláusula tributária"],
      perg:["Os contratos de fornecimento de longo prazo têm cláusula de revisão por mudança tributária?", "Qual o saldo credor acumulado e de que origem?", "Há produto sujeito ao Imposto Seletivo?"],
      gancho:"Contrato de longo prazo sem cláusula tributária é onde a reforma decide quem perde: vale mapear os cinco maiores contratos.",
      produto:"diag", emp:[["Petrobras","RJ"],["Vibra Energia","RJ"],["Raízen","SP"],["CPFL Energia","SP"],["Cemig","MG"]]},
    {id:"saude", n:"Saúde", cn:[[86,88]], perfil:"Serviços intensivos em folha", tend:"misto", prio:"media", trat:"r60",
      d:{c:30, icms:0, iss:3, ipi:0, b2b:40, tipo:"iss"},
      reduz:["Redução de 60% para serviços de saúde, dispositivos médicos e medicamentos; alíquota zero para medicamentos e itens listados", "Crédito sobre equipamentos, insumos e energia", "Hospitais: crédito sobre o ativo imobilizado"],
      aumenta:["Custo concentrado em folha gera pouco crédito: carga pode subir mesmo com a redução", "Planos de saúde em regime específico, com base e alíquota próprias", "Itens fora das listas de redução passam à alíquota cheia", "ISS fixo de sociedades uniprofissionais deixa de existir"],
      controles:["Classificação de procedimentos, medicamentos e dispositivos nas listas de redução", "Participação da folha no custo e crédito possível", "Contratos com operadoras e convênios com cláusula tributária", "Notas fiscais de serviço com código e cClassTrib coerentes"],
      perg:["Qual a participação da folha no custo total?", "Seus clientes são operadoras, empresas ou pacientes pessoas físicas?", "Os contratos com convênios permitem repasse de variação tributária?"],
      gancho:"Em saúde a redução de 60% não garante ganho: o que decide é a folha. Vale uma conversa técnica de uma hora com os números.",
      produto:"diag_menor", emp:[["Rede D'Or","SP"],["Hapvida","CE"],["Dasa","SP"],["Fleury","SP"],["Mater Dei","MG"]]},
    {id:"constr", n:"Construção e imobiliário", cn:[[41,43],[68,68]], perfil:"Grupo com múltiplos CNPJ", tend:"misto", prio:"media", trat:"r50",
      d:{c:40, icms:0, iss:3, ipi:0, b2b:30, tipo:"iss"},
      reduz:["Redutores de alíquota em operações com imóveis (venda e locação) e redutor social na venda de imóvel residencial", "Crédito sobre materiais, máquinas e serviços de terceiros", "Fim do ISS cumulativo sobre empreitada"],
      aumenta:["Fim do regime especial de tributação (RET) e do lucro presumido como lógica de SPE", "Mão de obra própria não gera crédito", "Contratos de venda na planta longos, firmados sob a carga atual", "Locação e venda por pessoa física acima dos limites passam a ser tributadas"],
      controles:["Controle por empreendimento (SPE) e por unidade vendida antes e depois de 2027", "Redutores e redutor social aplicados por operação", "Contratos de venda e de empreitada com cláusula tributária", "Crédito sobre materiais e serviços por obra"],
      perg:["Quantas SPEs o grupo tem e em que regime?", "Os contratos de venda na planta preveem revisão por mudança tributária?", "Quanto da obra é mão de obra própria?"],
      gancho:"A estrutura de SPEs foi montada para um regime que está sendo extinto: vale levar o organograma para a equipe técnica.",
      produto:"imersao", emp:[["MRV","MG"],["Cyrela","SP"],["Direcional","MG"],["Cury","SP"],["Eztec","SP"]]},
    {id:"serv", n:"Serviços e tecnologia", cn:[[58,60],[62,63],[72,75],[77,78],[80,82]], perfil:"Serviços intensivos em folha", tend:"aumento", prio:"media", trat:"geral",
      d:{c:18, icms:0, iss:3.5, ipi:0, b2b:80, tipo:"iss"},
      reduz:["Redução de 30% para profissões intelectuais regulamentadas e de 60% para educação", "Cliente do regime regular passa a se creditar do tributo destacado", "Crédito sobre software, nuvem, aluguel e energia"],
      aumenta:["Custo concentrado em folha gera pouco crédito: carga nominal tende a subir", "ISS municipal baixo (2% a 3%) substituído por alíquota cheia de IBS", "Sociedades uniprofissionais perdem o ISS fixo", "Clientes pessoas físicas e do Simples não tomam crédito integral"],
      controles:["Participação da folha no custo e enquadramento em redução", "Estrutura societária e forma de contratação (CLT, PJ, cooperativa)", "Contratos com cláusula de repasse tributário", "Código de serviço, alíquota e descrição das NFS-e coerentes"],
      perg:["Qual a participação da folha no custo total de vocês?", "Seus clientes são empresas do regime regular ou consumidor final?", "A atividade se enquadra em alguma redução prevista para profissões regulamentadas?"],
      gancho:"O valor aqui não está em pagar menos, está em não ser pego de surpresa e em organizar o que ainda dá para organizar.",
      produto:"diag_menor", emp:[["TOTVS","SP"],["Stefanini","SP"],["GPS Participações","SP"],["Locaweb","SP"],["CI&T","SP"]]},
    {id:"prof", n:"Serviços profissionais (contabilidade, auditoria, advocacia, consultoria, engenharia)", cn:[[69,71]], perfil:"Serviços intensivos em folha", tend:"aumento", prio:"alta", trat:"r30",
      d:{c:15, icms:0, iss:3, ipi:0, b2b:90, tipo:"iss"},
      reduz:["Redução de 30% para profissões intelectuais regulamentadas (contabilistas, auditores, advogados, economistas, administradores, engenheiros, arquitetos), com registro no conselho profissional", "Cliente pessoa jurídica do regime regular passa a se creditar do tributo destacado na nota", "Crédito sobre software, nuvem, aluguel, energia e serviços de terceiros"],
      aumenta:["Custo concentrado em folha e honorários de sócios: quase nada gera crédito", "ISS de 2% a 5% (e o ISS fixo das sociedades uniprofissionais) dá lugar ao IBS, mesmo com a redução de 30%", "Clientes do Simples e pessoas físicas não tomam crédito integral: repasse mais difícil", "Lucro presumido deixa de ter PIS/Cofins cumulativo de 3,65%"],
      controles:["Enquadramento na redução de 30% (atividade e registro profissional de quem presta)", "Peso da folha e da remuneração dos sócios no custo", "Contratos de honorários com cláusula de reajuste tributário", "NFS-e com código de serviço, cClassTrib e descrição coerentes", "Comparação lucro presumido × real e Simples × regime regular com números"],
      perg:["Quanto da receita vem de clientes do regime regular (que tomam crédito)?", "A sociedade é uniprofissional com ISS fixo hoje?", "Os contratos de honorários permitem repasse de variação tributária?"],
      gancho:"Para quem presta serviço profissional, a reforma decide o preço do honorário: vale simular a carteira de clientes no modelo novo.",
      produto:"diag_menor", emp:[]}, /* sem empresas de referência: as grandes do setor concorrem com a Kinsey */
    {id:"log", n:"Transporte e logística", cn:[[49,53]], perfil:"Grupo com múltiplos CNPJ", tend:"misto", prio:"media", trat:"geral",
      d:{c:45, icms:12, iss:0, ipi:0, b2b:85, tipo:"icms"},
      reduz:["Crédito amplo sobre combustível, pneus, manutenção e frota", "Embarcador do regime regular toma crédito do frete", "Redução de 60% no transporte coletivo de passageiros (rodoviário e metroviário)"],
      aumenta:["Motoristas e equipe própria não geram crédito", "Transportadora própria do grupo passa a ser comparada com frete contratado", "Fim de benefícios estaduais de ICMS sobre o frete", "Contratos de frete de longo prazo sem cláusula tributária"],
      controles:["Crédito sobre combustível no regime monofásico", "Comparação frota própria × terceirizada no novo modelo", "CT-e com os campos de CBS e IBS", "Contratos de frete com revisão tributária"],
      perg:["Frete próprio ou contratado? Já compararam os dois no novo modelo?", "Os contratos de frete têm cláusula de revisão tributária?", "Quanto do custo é combustível e quanto é pessoal?"],
      gancho:"A pergunta que quase ninguém fez: a transportadora do grupo continua fazendo sentido quando o frete contratado gera crédito igual?",
      produto:"imersao", emp:[["Rumo","PR"],["JSL","SP"],["Simpar","SP"],["Localiza","MG"],["Azul Linhas Aéreas","SP"]]},
    /* ---------- segmentos 11 a 20 (acompanhamento e prospecção) ---------- */
    {id:"miner", n:"Mineração", cn:[[5,9]], perfil:"Exportador", tend:"misto", prio:"alta", trat:"geral",
      d:{c:45, icms:7, iss:0, ipi:0, b2b:95, tipo:"icms"},
      reduz:["Exportação desonerada com manutenção dos créditos", "Crédito amplo sobre diesel, energia, explosivos, manutenção e equipamentos", "Ressarcimento de saldo credor pela Apuração Assistida"],
      aumenta:["Imposto Seletivo sobre a extração de bens minerais (até 0,25% do valor de mercado), inclusive na exportação", "Saldo credor de ICMS de exportador sem caminho rápido de caixa", "Fim de benefícios estaduais de ICMS"],
      controles:["Apuração do Imposto Seletivo na extração", "Inventário de saldo credor de exportação", "Contratos de longo prazo com cláusula tributária"],
      perg:["Qual o saldo credor acumulado e de que origem?", "Quanto da produção é exportada?", "Já mediram o Imposto Seletivo sobre a extração?"],
      gancho:"Mineração tem dois números para medir agora: o Imposto Seletivo na extração e o tempo de conversão do crédito em caixa.",
      produto:"diag_cred", emp:[["Vale","RJ"],["CSN Mineração","MG"],["CBMM","MG"]]},
    {id:"fin", n:"Serviços financeiros e seguros", cn:[[64,66]], perfil:"Serviços intensivos em folha", tend:"misto", prio:"media", trat:"fin",
      d:{c:20, icms:0, iss:3, ipi:0, b2b:50, tipo:"iss"},
      reduz:["Regime específico com base e alíquotas próprias, calibrado para manter a carga atual", "Crédito ao tomador pessoa jurídica do regime regular sobre parte das operações"],
      aumenta:["Fim do PIS/Cofins cumulativo próprio e do ISS sobre tarifas, com regras novas de base", "Folha e tecnologia concentram o custo", "Split payment muda a liquidação de pagamentos e a operação de adquirência"],
      controles:["Segregação das receitas por tipo de operação financeira no regime específico", "Sistemas de pagamento preparados para o split payment", "Tarifas e comissões com cClassTrib correta"],
      perg:["Quais receitas são tarifas, spread e comissões?", "A operação de pagamentos já testou o split payment?", "Os clientes PJ tomarão crédito das tarifas?"],
      gancho:"No financeiro a reforma é menos sobre alíquota e mais sobre sistemas e liquidação: vale começar pelo split payment.",
      produto:"imersao", emp:[["Itaú Unibanco","SP"],["Bradesco","SP"],["BTG Pactual","RJ"],["Porto Seguro","SP"],["B3","SP"]]},
    {id:"edu", n:"Educação", cn:[[85,85]], perfil:"Serviços intensivos em folha", tend:"misto", prio:"media", trat:"r60",
      d:{c:20, icms:0, iss:3, ipi:0, b2b:5, tipo:"iss"},
      reduz:["Redução de 60% para serviços de educação", "Crédito sobre aluguel, tecnologia, energia e material didático"],
      aumenta:["Folha de professores não gera crédito", "Aluno pessoa física não toma crédito: repasse limitado", "Programas de incentivo atuais (ISS reduzido, Prouni) com regras novas"],
      controles:["Enquadramento dos cursos na redução de 60%", "Peso da folha no custo", "Contratos de prestação com cláusula de reajuste tributário"],
      perg:["Qual a participação da folha no custo?", "Os cursos estão todos enquadrados na redução?", "A mensalidade dos contratos vigentes permite repasse?"],
      gancho:"Na educação a redução de 60% ajuda, mas a folha decide: vale medir curso a curso.",
      produto:"diag_menor", emp:[["Cogna","MG"],["YDUQS","RJ"],["Ânima Educação","SP"],["Cruzeiro do Sul Educacional","SP"],["Vitru","SC"]]},
    {id:"tel", n:"Telecomunicações", cn:[[61,61]], perfil:"Grupo com múltiplos CNPJ", tend:"reducao", prio:"media", trat:"geral",
      d:{c:45, icms:20, iss:0, ipi:0, b2b:40, tipo:"icms"},
      reduz:["ICMS alto sobre comunicação substituído pelo IBS com crédito amplo", "Crédito sobre rede, energia, equipamentos e serviços de terceiros", "Cliente PJ do regime regular toma crédito"],
      aumenta:["Consumidor pessoa física sem crédito", "Fim de benefícios estaduais sobre serviços de comunicação", "Contratos corporativos longos sem cláusula tributária"],
      controles:["Tributação no destino por assinante", "Crédito sobre infraestrutura de rede", "Faturamento com os campos de CBS/IBS"],
      perg:["Quanto da receita é corporativa e quanto é varejo?", "Os contratos corporativos têm cláusula tributária?", "O faturamento já destaca CBS e IBS?"],
      gancho:"Telecom costuma ganhar na carga, mas perde margem se repassar tudo: vale simular por plano.",
      produto:"diag", emp:[["Telefônica Brasil (Vivo)","SP"],["TIM Brasil","RJ"],["Claro Brasil","RJ"],["Algar Telecom","MG"]]},
    {id:"farma", n:"Farmacêutico e cosméticos", cn:[[21,21]], perfil:"Indústria", tend:"misto", prio:"alta", trat:"r60",
      d:{c:50, icms:12, iss:0, ipi:2, b2b:85, tipo:"icms"},
      reduz:["Medicamentos com redução de 60% e alíquota zero para os listados", "Crédito amplo sobre insumos, embalagem e marketing", "Fim do regime monofásico e da lista positiva/negativa de PIS/Cofins"],
      aumenta:["Cosméticos e perfumaria na alíquota cheia", "Fim de benefícios estaduais (crédito presumido) da indústria farmacêutica", "Preço de medicamentos regulado (CMED): repasse depende de regra própria"],
      controles:["Matriz produto × lista (zero, 60%, cheia)", "Preço máximo ao consumidor com tributo por fora", "Mapa de benefícios estaduais"],
      perg:["Quanto do portfólio é medicamento listado e quanto é cosmético?", "Há benefício estadual de ICMS?", "Como o preço CMED será convertido?"],
      gancho:"No farmacêutico o portfólio se divide em três alíquotas: o número aparece quando se classifica produto a produto.",
      produto:"diag", emp:[["Hypera Pharma","SP"],["Eurofarma","SP"],["EMS","SP"],["Aché","SP"],["Natura","SP"]]},
    {id:"quim", n:"Química, petroquímica e plásticos", cn:[[20,20],[22,22]], perfil:"Indústria", tend:"reducao", prio:"alta", trat:"geral",
      d:{c:60, icms:14, iss:0, ipi:5, b2b:95, tipo:"icms"},
      reduz:["Crédito amplo sobre insumos, energia e utilidades em cadeia longa", "IPI a zero a partir de 2027", "Fim do resíduo de cumulatividade"],
      aumenta:["Fim do Reiq e de benefícios estaduais", "Saldo credor acumulado de ICMS", "Imposto Seletivo em itens específicos"],
      controles:["Custo industrial por produto com o crédito novo", "Inventário de saldo credor", "Mapa de benefícios com prazo"],
      perg:["Existe saldo credor de ICMS acumulado?", "Há regime especial estadual?", "Quem recalcula o preço por produto?"],
      gancho:"Cadeia longa é onde o crédito amplo mais aparece: vale medir duas linhas de produto com a ficha de custo.",
      produto:"diag", emp:[["Braskem","BA"],["Unipar","SP"],["Tigre","SC"]]},
    {id:"text", n:"Têxtil, vestuário e calçados", cn:[[13,15]], perfil:"Indústria", tend:"misto", prio:"media", trat:"geral",
      d:{c:50, icms:12, iss:0, ipi:2, b2b:70, tipo:"icms"},
      reduz:["Crédito amplo sobre insumos, energia e serviços de facção", "IPI a zero a partir de 2027"],
      aumenta:["Mão de obra intensiva sem crédito", "Fornecedores e facções do Simples com crédito limitado", "Fim de benefícios estaduais (polos têxteis)"],
      controles:["Peso das facções do Simples nas compras", "Custo por coleção com o crédito novo", "Mapa de benefícios estaduais"],
      perg:["Quanto da produção é feita por facções do Simples?", "Há incentivo estadual?", "A venda é para varejo grande ou para lojistas pequenos?"],
      gancho:"No têxtil a pergunta é a cadeia: quanto vem de facções do Simples e quanto disso vira crédito.",
      produto:"diag", emp:[["Grendene","CE"],["Alpargatas","SP"],["Vulcabras","SP"],["Coteminas","MG"]]},
    {id:"auto", n:"Automotivo e autopeças", cn:[[29,30]], perfil:"Indústria", tend:"misto", prio:"alta", trat:"geral",
      d:{c:60, icms:14, iss:0, ipi:8, b2b:85, tipo:"icms"},
      reduz:["IPI a zero para a maior parte das autopeças a partir de 2027", "Crédito amplo em cadeia longa de fornecedores", "Fim da substituição tributária de autopeças"],
      aumenta:["Imposto Seletivo sobre veículos (com alíquotas por eficiência e emissões)", "Fim de regimes automotivos estaduais", "Contratos de fornecimento longos com montadoras"],
      controles:["Classificação de veículos e peças para o Imposto Seletivo", "Contratos com montadoras com cláusula tributária", "Custo por peça com o crédito novo"],
      perg:["A empresa vende para montadoras com contratos longos?", "Algum produto entra no Imposto Seletivo?", "Há regime automotivo estadual?"],
      gancho:"Na cadeia automotiva o contrato com a montadora decide quem absorve a mudança: vale começar por ele.",
      produto:"diag", emp:[["Marcopolo","RS"],["Randoncorp","RS"],["Tupy","SC"],["Iochpe-Maxion","SP"],["Mahle Metal Leve","SP"]]},
    {id:"papel", n:"Papel, celulose e madeira", cn:[[16,17]], perfil:"Exportador", tend:"reducao", prio:"media", trat:"geral",
      d:{c:55, icms:12, iss:0, ipi:3, b2b:95, tipo:"icms"},
      reduz:["Exportação desonerada com créditos mantidos", "Crédito amplo sobre energia, químicos e florestas", "IPI a zero"],
      aumenta:["Saldo credor de exportação sem caixa rápido", "Fim de benefícios estaduais", "Produtores rurais de madeira não contribuintes"],
      controles:["Inventário de saldo credor", "Crédito presumido na compra de produtor rural", "Ressarcimento pela Apuração Assistida"],
      perg:["Qual o saldo credor e há quanto tempo?", "Quanto da madeira vem de produtor rural pessoa física?", "Quanto da receita é exportação?"],
      gancho:"Exportador de base florestal costuma ter crédito parado: é o número que paga o projeto.",
      produto:"diag_cred", emp:[["Suzano","BA"],["Klabin","SP"],["Irani Papel e Embalagem","SC"],["Dexco","SP"]]},
    {id:"hosp", n:"Bares, restaurantes, hotelaria e turismo", cn:[[55,56],[79,79]], perfil:"Serviços intensivos em folha", tend:"misto", prio:"media", trat:"r40",
      d:{c:40, icms:4, iss:3, ipi:0, b2b:15, tipo:"iss"},
      reduz:["Regime específico com redução de 40% para bares, restaurantes, hotelaria, parques e agências de turismo", "Crédito sobre alimentos, energia, aluguel e tecnologia"],
      aumenta:["Folha intensiva sem crédito", "Cliente consumidor final sem crédito", "Fim de regimes estaduais de ICMS sobre refeições"],
      controles:["Enquadramento no regime específico", "Split payment no cartão e no Pix", "Cardápio e tarifas com tributo por fora"],
      perg:["Quanto do custo é folha?", "Quanto das vendas é cartão e Pix?", "Há regime estadual de ICMS sobre refeições?"],
      gancho:"Para restaurante e hotel o regime específico ajuda, mas o split payment mexe no caixa já em 2027.",
      produto:"diag_menor", emp:[["CVC Corp","SP"],["Zamp","SP"],["Grupo Madero","PR"],["Atlantica Hospitality","SP"]]},
    /* fora dos 20: reconhecido para acompanhamento, com parâmetros neutros */
    {id:"outros", n:"Outros setores", cn:[], perfil:"Indústria", tend:"misto", prio:"media", trat:"geral",
      d:{c:40, icms:8, iss:2, ipi:0, b2b:60, tipo:"icms"},
      reduz:["Crédito amplo sobre tudo o que é adquirido para a atividade", "IPI a zero a partir de 2027"],
      aumenta:["Peso da folha sem crédito", "Fim de benefícios estaduais", "Contratos longos sem cláusula tributária"],
      controles:["Classificação dos produtos e serviços no novo modelo", "Custo e preço recalculados", "Contratos revisados"],
      perg:["Vocês já chegaram a algum número sobre o efeito da reforma?", "Há benefício fiscal?", "Os contratos têm cláusula tributária?"],
      gancho:"A pergunta não é se muda. É quanto muda, no seu produto, no seu estado, no seu contrato.",
      produto:"diag", emp:[]}];

  /* ---------- Zona Franca de Manaus (LC 214/2025, arts. 439 a 470) ---------- */
  const ZFM = [
    ["Importação de bem material pela indústria incentivada", "Suspensão do IBS e da CBS, convertida em isenção quando o bem é consumido ou incorporado ao processo produtivo", "art. 443"],
    ["Importação para revenda presencial na área", "Crédito presumido de IBS de 50% da alíquota aplicável na importação (alcança o optante do Simples habilitado)", "art. 444"],
    ["Remessa nacional de bem industrializado para a ZFM", "Alíquota zero de IBS e CBS, com controle de ingresso e comprovação de internamento", "art. 445"],
    ["Bem que entrou com alíquota zero e vai para comércio e serviços", "Recomposição do IBS a 70% da alíquota padrão, sobre o valor da operação de entrada", "art. 446"],
    ["Aquisição nacional com alíquota zero por habilitado", "Crédito presumido de IBS de 7,5% (remetente no Sul e Sudeste) ou 13,5% (Norte, Nordeste e Centro-Oeste)", "art. 447"],
    ["Operação interna com bem intermediário e serviço entre habilitados", "Alíquota zero de IBS e CBS (serviço prestado fisicamente na área)", "art. 448"],
    ["Bem intermediário produzido na ZFM e incorporado a bem final", "Crédito presumido de IBS de 7,5% sobre o valor da operação", "art. 449"],
    ["Saída de bem produzido na ZFM para o restante do país", "Crédito presumido de IBS de 55%, 75%, 90,25% ou 100% do saldo devedor, por natureza do bem; CBS de 6% (IPI < 6,5% na Tipi de 31/12/2023) ou 2%", "art. 450"],
    ["Uso do crédito presumido", "Só compensa o próprio IBS ou a própria CBS; vedados ressarcimento em dinheiro e compensação com outros tributos; prazo de 5 anos", "art. 452"],
    ["IPI do produto industrializado na área", "Alíquota zero nas hipóteses legais, mantida a incidência sobre o produto concorrente fabricado fora", "art. 454"],
    ["Transição dos percentuais", "Redução escalonada de parte dos percentuais entre 2029 e 2032; contrapartida do Estado do Amazonas a partir de 2033", "arts. 457 e 474"],
    ["Áreas de Livre Comércio", "Na venda para o restante do país, apenas crédito presumido de CBS de 6%, sem o crédito de IBS escalonado", "art. 467"]];

  /* ---------- controles transversais (toda empresa) ---------- */
  const CONTROLES = [
    ["Sistemas", "ERP com campos de CBS, IBS e IS, matriz CST e cClassTrib, integração com a Calculadora de Tributos e a Apuração Assistida, testados em 2026"],
    ["Caixa", "Ciclo de recebimento remodelado para o split payment (meio de pagamento, prazo, antecipação de recebíveis)"],
    ["Crédito", "Crédito condicionado ao pagamento na etapa anterior: cadastro e monitoramento da regularidade dos fornecedores"],
    ["Custo e preço", "Custo por produto com o crédito do novo modelo e preço recalculado com tributo por fora, para 2027 e para cada ano até 2033"],
    ["Contratos", "Cláusula de reequilíbrio tributário nos contratos de fornecimento e de prestação de longo prazo"],
    ["Benefícios", "Mapa dos benefícios de ICMS com prazo, valor anual e avaliação do mecanismo de compensação"],
    ["Saldos credores", "Inventário de saldos de ICMS, PIS e Cofins por origem, com plano de habilitação e ressarcimento"],
    ["Estrutura societária", "Revisão das empresas do grupo montadas por razão fiscal e das operações entre elas"],
    ["Governança", "Responsável pela reforma na diretoria, cronograma até 2033 e conferência da regulamentação antes de cada decisão"]];

  /* ---------- comercial (treinamento Kinsey BR) ---------- */
  const PERFIS = {
    "Indústria":{exp:"alta", prio:"alta", txt:"Cadeia longa de insumos, crédito amplo, benefícios estaduais, saldos credores e custo industrial a recalcular. Maior potencial de ganho e maior risco de erro.", nunca:"Nunca afirme que a indústria vai pagar menos: depende da composição de custo, e é isso que o diagnóstico apura."},
    "Atacado e distribuição":{exp:"alta", prio:"alta", txt:"Fim da substituição tributária e do diferencial de alíquota, tributação no destino e política de preço por estado construída sobre vantagem fiscal de origem.", nunca:"Não trate benefício estadual como algo que acaba amanhã: a extinção é escalonada entre 2029 e 2032 e a compensação é avaliada caso a caso."},
    "Exportador":{exp:"média a alta", prio:"alta", txt:"Manutenção de créditos e pedido de ressarcimento na Apuração Assistida mudam a conversão de crédito em caixa. Saldo acumulado costuma ser expressivo.", nunca:"Nunca prometa prazo, valor ou viabilidade de recuperação de crédito específico."},
    "Serviços intensivos em folha":{exp:"média a alta (em geral desfavorável)", prio:"media", txt:"Pouco insumo tributado para creditar e carga nominal maior. Conversa de reorganização, não de ganho.", nunca:"Prometer economia onde ela não existe destrói a conta na primeira reunião técnica."},
    "Grupo com múltiplos CNPJ":{exp:"alta", prio:"alta", txt:"Operações entre empresas do grupo passam a ser tributadas, com crédito ao adquirente. Estruturas montadas por razão fiscal podem perder o sentido.", nunca:"Reorganização societária é conversa de sócio: se o interlocutor não tem acesso a quem decide, o objetivo passa a ser conseguir esse acesso."},
    "Simples Nacional":{exp:"indireta, mas real", prio:"triagem", txt:"O optante em regra não se apropria de crédito e o adquirente do regime regular tem crédito limitado: risco de sair da cadeia do cliente maior.", nunca:"Nunca recomende sair ou permanecer no Simples em reunião comercial: a comparação exige número e a mudança tem requisito e prazo legal."}};
  const PRODUTOS = {
    treino:{n:"Treinamento in company", txt:"Jornada de 8 horas para a equipe técnica do cliente. Quando a empresa reconhece o tema, mas não tem linguagem comum interna. Porta de entrada de menor atrito."},
    imersao:{n:"Imersão executiva de 2 dias", txt:"Planejamento com as lideranças: mapa de impactos, matriz de prioridades, roadmap até 2033 e planos de ação por área. Quando a diretoria quer decidir e não sabe por onde começar."},
    diag:{n:"Diagnóstico tributário individualizado", txt:"Produto âncora: apuração comparada entre o modelo atual e o novo, por produto, operação e período, de 2026 a 2033, com memória de cálculo auditável."},
    diag_cred:{n:"Diagnóstico com foco em créditos e conversão em caixa", txt:"Saldo credor, origem, habilitação e caminho de ressarcimento no novo modelo. Argumento financeiro imediato."},
    diag_preco:{n:"Diagnóstico com foco em política de preço e canais", txt:"Rotas comerciais reais simuladas no modelo atual e no novo; preço por UF no destino."},
    diag_menor:{n:"Diagnóstico de menor escopo (enquadramento e estrutura)", txt:"Enquadramento em reduções, estrutura societária, forma de contratação e composição do preço."},
    simples:{n:"Análise de enquadramento (Simples × regime regular)", txt:"Comparação com os dados da empresa antes de qualquer decisão; escopo reduzido."},
    linhas:{n:"Linhas especializadas", txt:"Reformulação do custo industrial, apoio contábil, compliance tributário, BI fiscal e proteção patrimonial de sócios. Depois do diagnóstico, sobre frente já identificada."}};
  const ESCADA = ["treino", "imersao", "diag", "linhas"];
  const FALAS = [
    ["Minha equipe não entende nada disso ainda.", "treino", "Falta de linguagem comum interna trava qualquer projeto seguinte."],
    ["Sei que muda, mas não sei por onde começar.", "imersao", "A empresa precisa de mapa e prioridade antes de precisar de número."],
    ["Quanto isso vai custar para mim, em reais?", "diag", "Pergunta de decisor. É a fala que mais rápido vira proposta."],
    ["Meu preço não fecha mais depois da mudança.", "linhas", "Dor de margem por linha de produto, depois do diagnóstico."],
    ["Tenho crédito acumulado parado há anos.", "diag_cred", "Argumento financeiro imediato, com retorno mensurável."],
    ["Meu contador disse que resolve.", "imersao", "Não confronte o contador. Mostre que o tema excede a apuração e alcança a diretoria."],
    ["Vou esperar a poeira baixar.", "treino", "Produto de menor atrito para manter a conta aberta e voltar depois."],
    ["Meu ERP já está sendo atualizado.", "imersao", "Sistema resolve leiaute, não resolve preço, contrato nem estrutura societária."]];
  const OBJECOES = [
    ["Meu contador já cuida disso", "Reconheça o papel do contador e desloque o eixo: o escritório cuida da apuração; a reforma altera preço, contrato, sistema e estrutura societária. Pergunte: quem está recalculando o preço de venda para 2027?"],
    ["Vou esperar, ainda vai mudar muita coisa", "Concorde com o fato e discorde da conclusão: a regulamentação segue em produção, mas o calendário de 2027 está na Constituição."],
    ["Está caro", "Não defenda o preço, dimensione o outro lado: um erro de um ponto percentual na recomposição de preço costuma superar o investimento no primeiro trimestre."],
    ["Já contratei um sistema que resolve", "O sistema resolve leiaute e obrigação acessória; não decide preço, não reescreve contrato, não reorganiza o grupo e não recupera crédito. Quem vai alimentar o sistema com essas decisões?"],
    ["Somos pequenos, isso é para indústria grande", "Qualifique de verdade. Se for Simples sem intenção de rever, registre e siga. Se for fornecedor de empresa maior, o crédito limitado pode tirá-lo da cadeia: conversa urgente."],
    ["Manda o material por e-mail que eu vejo", "Ofereça troca: 30 minutos com três perguntas objetivas e, ao final, você diz se faz sentido seguir."]];
  const NUNCA = ["Qual alíquota se aplica ao produto do cliente", "Se determinado insumo gera ou não crédito no caso concreto", "Se o benefício fiscal específico será preservado", "Quanto a empresa vai economizar ou pagar a mais", "Se vale a pena mudar de regime, abrir ou fechar CNPJ", "Prazo, forma ou viabilidade de recuperação de crédito específico"];
  const DESCOBERTA = [
    ["Abertura", "Vocês já chegaram a algum número sobre o efeito da reforma no resultado, ou ainda está no campo do acompanhamento?", "estágio de maturidade e se existe dono do tema"],
    ["Benefício fiscal", "A empresa tem algum regime especial ou incentivo de ICMS junto ao Estado?", "exposição à extinção escalonada entre 2029 e 2032"],
    ["Crédito acumulado", "Vocês acumulam saldo credor? De que origem e de quanto tempo?", "ativo a preservar e argumento financeiro imediato"],
    ["Preço", "Quem define o preço de venda por estado hoje, e esse preço considera o benefício fiscal de origem?", "risco de margem com a tributação no destino"],
    ["Contrato", "Os contratos de fornecimento têm cláusula de revisão por mudança tributária?", "exposição contratual não precificada"],
    ["Sistema", "O ERP já está integrado à Calculadora de Tributos e à Apuração Assistida?", "urgência operacional no ano de teste"],
    ["Fechamento", "Se em 2027 a carga mudar e o preço não acompanhar, quem na empresa responde por isso?", "quem é o verdadeiro decisor"]];
  const FUNIL = [["selecao", "Seleção"], ["abordagem", "Abordagem"], ["descoberta", "Descoberta"], ["encaminhamento", "Encaminhamento"], ["proposta", "Proposta"], ["fechado", "Fechado"], ["retomar", "Retomar depois"]];
  /* sinais de prospect qualificado (pontos) */
  const SINAIS = [
    ["multi", "Indústria, atacado ou grupo com mais de um CNPJ operando junto", 3],
    ["benef", "Regime especial ou incentivo de ICMS concedido pelo Estado", 3],
    ["saldo", "Saldo credor relevante, em especial de origem exportadora", 3],
    ["import", "Importa insumo com frequência", 1],
    ["contrato", "Contrato de fornecimento de longo prazo sem cláusula de revisão", 2],
    ["porte", "Faturamento em porte em que o tema já pesa na diretoria", 2],
    ["erp", "ERP sem plano de adequação definido", 2],
    ["tentou", "Já tentou entender a reforma internamente e não chegou a número", 2],
    ["zfm", "Opera na Zona Franca de Manaus ou em Área de Livre Comércio", 2],
    ["fornGrande", "Fornecedor do Simples de cliente grande do regime regular", 2],
    ["-peq", "Serviços de pequeno porte, sem estrutura de decisão", -2],
    ["-simples", "Simples sem intenção de rever o enquadramento", -2],
    ["-fiscal", "Interlocutor só do departamento fiscal, sem acesso à diretoria", -1],
    ["-concor", "Já contratou consultoria com escopo equivalente em curso", -3],
    ["-venda", "Em processo de venda ou reestruturação suspensa", -1],
    ["-dados", "Sem dados disponíveis para modelagem quantitativa", -1]];
  const MENSAGENS = ["A reforma não é um problema do seu contador. É uma decisão da sua diretoria.", "O calendário está na Constituição. O que ainda está em aberto é o que a sua empresa vai fazer com ele.", "2026 é o ano em que o erro é barato. Em 2027 ele passa a custar o valor cheio.", "Toda vantagem de preço construída sobre benefício estadual tem prazo de validade, e ele já começou a correr.", "A pergunta não é se muda. É quanto muda, no seu produto, no seu estado, no seu contrato.", "Consultoria que entrega texto explicativo você já recebeu. A gente entrega apuração comparada com memória de cálculo."];
  const FONTES = [["Planalto · legislação", "https://www.planalto.gov.br/"], ["Receita Federal · reforma tributária do consumo", "https://www.gov.br/receitafederal/"], ["Ministério da Fazenda · reforma tributária", "https://www.gov.br/fazenda/"], ["Portal da NF-e · notas técnicas", "https://www.nfe.fazenda.gov.br/"], ["Suframa", "https://www.gov.br/suframa/"], ["Diário Oficial da União", "https://www.in.gov.br/"]];
  const RESP = {nome:"Newton K. A. Oliveira, Juçara Haveroth e Viviane Procópio", cargo:"responsáveis pela reforma tributária na Kinsey"};

  /* segmento pela divisão do CNAE (2 dígitos) ou pelo segmento do cadastro */
  const SEG_CAD = {Agro:"agro", Alimentos:"alim", Industrial:"ind", Varejo:"var", Energia:"ener", Saúde:"saude", Construção:"constr", Tecnologia:"serv", Serviços:"serv", Educação:"edu", Logística:"log"};
  function segDe(s){ const cn = +(String(s?.receita?.cnae || s?.cnae || "").replace(/\D/g, "").padStart(7, "0").slice(0, 2)) || 0;
    /* faixa mais específica do CNAE (ex.: 29 automotivo antes de 12–33 indústria); fora dos 20, "Outros setores" */
    const c4 = +(String(s?.receita?.cnae || s?.cnae || "").replace(/\D/g, "").padStart(7, "0").slice(0, 4)) || 0;
    if (c4){ let m = null, w = 9999; SEG.forEach(x => (x.cn4 || []).forEach(([a, b]) => { if (c4 >= a && c4 <= b && b - a < w){ w = b - a; m = x; } })); if (m) return m; }
    if (cn){ let m = null, w = 99; SEG.forEach(x => !x.cn4 && x.cn.forEach(([a, b]) => { if (cn >= a && cn <= b && b - a < w){ w = b - a; m = x; } })); return m || SEG.find(x => x.id === "outros"); }
    const k = SEG_CAD[s?.perfil?.segmento || s?.segmento]; return SEG.find(x => x.id === k) || SEG.find(x => x.id === "outros"); }
  /* segmentos pelo CNAE principal e pelos secundários (Receita Federal ou cadastro) */
  function segsDe(e){ const rf = e?.rf || e?.receita || {}, prin = rf.cnae || e?.cnae || "", sec = [...(rf.cnaesSec || []), ...(e?.cnaesSec || [])];
    const L = [], add = (c, desc, tipo) => { const d = String(c || "").replace(/\D/g, ""); if (!d) return; const g = segDe({cnae:d}); if (!L.some(x => x.cnae === d)) L.push({cnae:d, desc:desc || "", tipo, seg:g}); };
    add(prin, rf.cnaeDesc || "", "principal"); sec.forEach(x => { const m = String(x).match(/^\s*([\d.\-\/]+)\s*(.*)$/); if (m) add(m[1], m[2], "secundário"); });
    return L; }
  return {AVISOS, NORMAS, ALIQ, TRANS, ANOS, MARCOS, TRAT, SEG, ZFM, CONTROLES, PERFIS, PRODUTOS, ESCADA, FALAS, OBJECOES, NUNCA, DESCOBERTA, FUNIL, SINAIS, MENSAGENS, FONTES, RESP, segDe, segsDe};
})();
