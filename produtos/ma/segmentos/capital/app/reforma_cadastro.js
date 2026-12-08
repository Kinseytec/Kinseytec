/* ================= REFORMA TRIBUTÁRIA · EXEMPLOS, EQUIPE, EXCLUSÃO E MEMÓRIA DE CÁLCULO EM EXCEL =================
   1. Sete empresas-modelo (dados fictícios, marcadas EXEMPLO) com cálculo completo de ponta a ponta, para o consultor
      entender o sistema: serviços profissionais (contabilidade e auditoria), saúde, alimentos, indústria, distribuição
      com benefício de ICMS e eletroeletrônicos na Zona Franca de Manaus. Mostram aumento e redução de carga e podem
      ser excluídas (e incluídas de novo) a qualquer momento.
   2. Equipe: sócios (só sócio exclui empresa; a exclusão fica registrada com nome, data e motivo e pode ser desfeita
      por sócio) e consultores, com o envio do acesso ao sistema por e-mail ou WhatsApp (convite com link de senha
      quando quem envia é administrador).
   3. Memória de cálculo em Excel: premissas, vendas por NCM, compras e créditos, apuração atual, apuração nova,
      transição 2026–2033, erros e oportunidades e fontes, com fórmulas vivas, vínculos entre as abas e a origem de cada
      número (XML/NF-e e CFOP, SPED EFD ICMS/IPI E110/E111/C170/C190, EFD Contribuições M200/M600, ECD, ECF). */
if (window.RT_BASE && window.KT_RT && window.KT_RTF) (() => {
  const B = RT_BASE, F_ = KT_RTF, R_ = KT_RT, CF = "reforma_tributaria";
  const doc = () => (S.config && S.config[CF]) || {};
  const salvarCfg = patch => { const o = {...doc(), ...patch}; delete o.id; S.config[CF] = o; return save(Store.set("config", CF, o)); };
  const hoje = () => new Date().toISOString().slice(0, 10), eu = () => (window.KT_FB?.me?.email || Store.me?.email || "").toLowerCase();
  const local = () => !(window.KT_FB && KT_FB.me && KT_FB.me.email);
  /* ---------- sócios ---------- */
  function socios(){ return doc().socios || []; }
  function ehSocio(){ if (local()) return true; const m = eu(); return KT_FB.me.role === "admin" || socios().some(s => String(s.email || "").toLowerCase() === m); }
  function nomeSocio(){ const m = eu(), s = socios().find(x => String(x.email || "").toLowerCase() === m); return s?.nome || window.KT_FB?.me?.nome || m || "modo local"; }

  /* ---------- empresas-modelo ---------- */
  const CONTRATO_EX = "CONTRATO DE PRESTAÇÃO DE SERVIÇOS. Celebrado em 15/02/2025, com vigência de 48 (quarenta e oito) meses. O preço inclui todos os impostos e contribuições incidentes, inclusive ISS, PIS e COFINS. Reajuste anual pelo IPCA. Multa por rescisão antecipada de 20%. ".repeat(3);
  const AR = (n, t) => [{nome:`EXEMPLO_${n}_xml_2026.zip`, tipo:"XML", em:"2026-11-30"}, {nome:`EXEMPLO_${n}_efd_icms_2026.txt`, tipo:"EFD ICMS/IPI", periodo:"2026-01"}, {nome:`EXEMPLO_${n}_efd_contrib_2026.txt`, tipo:"EFD Contribuições", periodo:"2026-01"}].filter(a => t || a.tipo !== "EFD ICMS/IPI");
  const DOCS = n => ["xml_vendas", "xml_compras", "efd_icms", "efd_contrib", "ecf", "ecd", "contrato_social", "contratos"].map(c => ({nome:`EXEMPLO_${n}_${c}`, cat:c, tipo:"Documento de exemplo", rel:["xml_vendas", "xml_compras", "efd_icms", "efd_contrib", "ecf"].includes(c) ? "essencial" : "importante", resumo:"fictício", em:"2026-11-30"}));
  /* balanço-base fictício pelos prazos de cada exemplo (PMR, PME, PMP) e extratos de 12 meses com o mix de meios de pagamento */
  function BAL(o){ const g = o.giro || [45, 30, 35, .6], rb = o.rb, cpv = rb * g[3], cli = rb * g[0] / 365, est = cpv * g[1] / 365, forn = cpv * g[2] / 365, trib = rb * .025, caixa = rb * .06, outAC = rb * .02, outPC = rb * .04;
    const AC = cli + est + outAC + caixa, PC = forn + trib + outPC + rb * .05, AT = AC + rb * .35;
    return {clientes:cli, estoques:est, outrosAC:outAC, caixa, fornecedores:forn, tribCP:trib, outrosPC:outPC, divBruta:rb * .12, AC, PC, AT, PL:AT - PC - rb * .07, recBruta:rb, cpv, pmr:g[0], pme:g[1], pmp:g[2], ncg:cli + est + outAC - forn - trib - outPC}; }
  function EXT(o){ const [mix, ant] = o.ext, lista = []; for (let i = 0; i < 12; i++){ const m = `2025-${String(i + 1).padStart(2, "0")}`, saz = 1 + .08 * Math.sin(i / 12 * 2 * Math.PI), ent = (o.extBase || o.rb) / 12 * .96 * saz;
      lista.push({m, ent, sai:ent * .93, naoOper:ent * .05, antecipacao:ent * ant, pix:ent * (mix.pix || 0), cartao:ent * (mix.cartao || 0), boleto:ent * (mix.boleto || 0), ted:ent * (mix.ted || 0), dinheiro:ent * (mix.dinheiro || 0), outros:ent * (mix.outros || 0)}); }
    return {lista, arquivos:[{arquivo:"EXEMPLO_extrato_2025.ofx", banco:"001", conta:"••••0001", n:1450, ini:"2025-01-02", fim:"2025-12-30"}], em:"2026-11-30"}; }
  function exemplos(){ const M = (spec, n, icms) => { const A = F_.montar(spec); A.arquivos = AR(n, icms); A.docs = 1200; return A; };
    const base = (id, o) => ({exemplo:true, ...(o.exVer ? {exVer:o.exVer} : {}), ref:false, uf:o.uf, doc:o.doc, cnae:o.cnae, regime:o.regime, receita:String(o.rb / 1e6), ebitda:String(o.eb / 1e6),
      rf:{cnae:o.cnae.replace(/\D/g, ""), cnaeDesc:o.cnaeDesc, cnaesSec:o.sec || [], porte:"DEMAIS", situacao:"ATIVA", em:"2026-11-30", fonte:"exemplo"},
      contabil:{fonte:"ECD (exemplo)", ini:"2025-01-01", fim:"2025-12-31", recBruta:o.rb, recLiq:o.rb * .88, ebitda:o.eb, ll:o.eb * .55, regime:o.regime, bal:BAL(o), hist:[{ano:2023, rb:o.rb / Math.pow(1 + (o.cresc ?? .08), 2), eb:o.eb * .9}, {ano:2024, rb:o.rb / (1 + (o.cresc ?? .08)), eb:o.eb * .95}, {ano:2025, rb:o.rb, eb:o.eb}]}, ...(o.ext ? {extratos:EXT(o)} : {}), docs:DOCS(id), com:{etapa:o.etapa || "descoberta", decisor:o.decisor || "", frente:o.frente || "", criado:"2026-11-30", sinais:o.sinais || {}}});
    const L = [
      ["ex-rt-prof", {cresc:0.06, giro:[50, 0, 20, .3], exVer:2, nome:"EXEMPLO Auditoria, Contabilidade e BPO Ltda.", uf:"SP", doc:"00.000.101/0001-00", cnae:"69.20-6-01", cnaeDesc:"Atividades de contabilidade", sec:["6920602 Atividades de consultoria e de auditoria contábil e tributária", "8211300 Serviços combinados de escritório e apoio administrativo (BPO)", "7020400 Atividades de consultoria em gestão empresarial"], regime:"Lucro presumido", rb:24e6, eb:5.5e6, decisor:"Sócia-diretora", frente:"Custo e preço",
        p:{seg:"prof", trat:"r30", b2b:85}, f:M({regime:"Lucro presumido", vendas:[{ncm:"servico", d:"Auditoria, contabilidade e BPO financeiro e de folha (NFS-e)", v:24e6, iss:.03}],
          compras:[{tipo:"servico", v:1.6e6, forn:"Software e nuvem"}, {tipo:"servico", v:.6e6, simples:true, forn:"Prestadores do Simples"}, {tipo:"energia", ncm:"27160000", v:.18e6, icms:.18}, {tipo:"uso", v:.25e6, icms:.18}]}, "contabilidade", false),
        q:{erp:{v:"parcial", n:"Sistema de emissão de NFS-e ainda sem os campos de IBS/CBS"}, contrCli:{v:"nao", n:"Contratos de honorários com preço fechado e reajuste por IPCA"}, simul:{v:"nao"}, dono:{v:"sim", n:"Sócia de Tax"}}, contrato:true}],
      ["ex-rt-saude", {cresc:0.09, giro:[55, 8, 30, .45], ext:[{pix:.18, cartao:.22, boleto:.15, ted:.42, outros:.03}, 0], nome:"EXEMPLO Clínica e Hospital Dia S.A.", uf:"MG", doc:"00.000.102/0001-00", cnae:"86.10-1-01", cnaeDesc:"Atividades de atendimento hospitalar", sec:["8640202 Laboratórios clínicos"], regime:"Lucro presumido", rb:62e6, eb:9e6, decisor:"CFO",
        p:{seg:"saude", trat:"r60", b2b:70}, f:M({regime:"Lucro presumido", vendas:[{ncm:"servico", d:"Serviços hospitalares e de diagnóstico (NFS-e)", v:62e6, iss:.02}],
          compras:[{tipo:"insumo", ncm:"30049099", v:10e6, icms:.12}, {tipo:"insumo", ncm:"90189099", v:3e6, icms:.12}, {tipo:"servico", v:7e6}, {tipo:"energia", ncm:"27160000", v:1.4e6, icms:.18}, {tipo:"ativo", ncm:"90221990", v:4e6, icms:.12}, {tipo:"uso", v:.9e6, icms:.18}],
          chk:{}}, "saude", false),
        q:{erp:{v:"nao"}, contrCli:{v:"nao", n:"Contratos com operadoras sem cláusula tributária"}, judicial:{v:"sim", n:"Ação de exclusão do ISS da base do PIS/Cofins"}}, contrato:true}],
      ["ex-rt-alim", {cresc:0.05, giro:[28, 22, 30, .7], nome:"EXEMPLO Laticínios Vale Verde Ltda.", uf:"MG", doc:"00.000.103/0001-00", cnae:"10.51-1-00", cnaeDesc:"Preparação do leite", sec:["1052000 Fabricação de laticínios"], regime:"Lucro real", rb:180e6, eb:21e6, decisor:"Diretor financeiro", frente:"Benefícios e créditos", sinais:{saldo:true},
        p:{seg:"alim", b2b:85, saldoIcms:3, ncmTrat:{"04069020":"r60", "04031000":"r60"}}, f:M({vendas:[{ncm:"04012010", d:"Leite UHT", v:70e6, icms:.07, uf:"MG"}, {ncm:"04069020", d:"Queijo muçarela", v:60e6, icms:.12, uf:"SP"}, {ncm:"04031000", d:"Iogurte", v:50e6, icms:.12, uf:"RJ"}],
          compras:[{tipo:"insumo", ncm:"04011010", v:95e6, icms:0, pc:0, forn:"Produtores rurais (leite cru)"}, {tipo:"insumo", ncm:"48191000", v:16e6, icms:.12, forn:"Embalagens"}, {tipo:"energia", ncm:"27160000", v:6e6, icms:.18}, {tipo:"frete", v:5e6, icms:.12}, {tipo:"ativo", ncm:"84342000", v:7e6, icms:.12}],
          apur:{temE110:1, icmsDeb:14.3e6, icmsCred:10.8e6, icmsRec:3.5e6, icmsSaldo:3e6, temM:1, pisRec:1.1e6, cofRec:5.1e6}, chk:{tema69:[2400, 13e6, ["04012010 · Leite UHT"]], ciap:[12, 8.4e5, []]}}, "laticinios", true),
        q:{erp:{v:"parcial"}, saldo:{v:"sim", n:"Saldo credor de ICMS de R$ 3 mi acumulado desde 2023"}, simul:{v:"nao"}}}],
      ["ex-rt-ind", {cresc:0.07, giro:[62, 48, 40, .66], ext:[{boleto:.68, ted:.22, pix:.08, outros:.02}, .12], nome:"EXEMPLO Metalúrgica Forte S.A.", uf:"SP", doc:"00.000.104/0001-00", cnae:"25.39-0-01", cnaeDesc:"Usinagem, tornearia e solda", sec:["2840200 Fabricação de máquinas-ferramenta"], regime:"Lucro real", rb:95e6, eb:13e6, decisor:"Controller", frente:"Custo e preço",
        p:{seg:"ind", b2b:95}, f:M({vendas:[{ncm:"84834010", d:"Engrenagens e redutores", v:60e6, icms:.12, ipi:.05, uf:"SP"}, {ncm:"84831090", d:"Eixos usinados", v:35e6, icms:.12, ipi:.05, uf:"PR"}],
          compras:[{tipo:"insumo", ncm:"72083990", v:42e6, icms:.15, forn:"Usina de aço"}, {tipo:"insumo", ncm:"73181500", v:6e6, icms:.18, simples:true, forn:"Fornecedores do Simples"}, {tipo:"energia", ncm:"27160000", v:5e6, icms:.18}, {tipo:"ativo", ncm:"84581199", v:6e6, icms:.12}, {tipo:"uso", v:1.5e6, icms:.18}, {tipo:"servico", v:3e6}],
          apur:{temE110:1, icmsDeb:11.4e6, icmsCred:8.6e6, icmsRec:2.8e6, temM:1, pisRec:1.2e6, cofRec:5.6e6, ativoIcmsXml:7.2e5}, chk:{usoIcms:[60, 2.7e5, ["Material de limpeza · CFOP 1556 · ICMS destacado"]], icmsCalc:[14, 3.1e4, []]}}, "metalurgica", true),
        q:{erp:{v:"parcial"}, contrCli:{v:"nao"}, simplesForn:{v:"sim", n:"Fornecedores de parafusos e fixadores no Simples"}}}],
      ["ex-rt-atac", {cresc:0.11, giro:[24, 35, 42, .82], ext:[{boleto:.48, pix:.3, cartao:.1, ted:.1, dinheiro:.02}, .08], nome:"EXEMPLO Distribuidora de Alimentos Centro-Oeste Ltda.", uf:"GO", doc:"00.000.105/0001-00", cnae:"46.39-7-01", cnaeDesc:"Comércio atacadista de produtos alimentícios em geral", sec:["4930202 Transporte rodoviário de carga"], regime:"Lucro real", rb:300e6, eb:15e6, decisor:"Sócio-diretor", frente:"Benefícios e créditos", sinais:{benef:true, multi:true},
        p:{seg:"atacalim", b2b:90, benef:60, ncmTrat:{"19053100":"geral", "21069090":"geral"}}, f:M({vendas:[{ncm:"19053100", d:"Biscoitos e massas (revenda)", v:120e6, icms:.03, uf:"DF"}, {ncm:"21069090", d:"Preparações alimentícias (revenda)", v:110e6, icms:.03, uf:"MG"}, {ncm:"22021000", d:"Bebidas açucaradas (revenda)", v:70e6, icms:.04, uf:"GO"}],
          compras:[{tipo:"insumo", v:200e6, icms:.12, forn:"Indústrias de alimentos"}, {tipo:"insumo", v:40e6, icms:.12, simples:true, forn:"Pequenos fabricantes (Simples)"}, {tipo:"frete", v:8e6, icms:.12}, {tipo:"energia", ncm:"27160000", v:1.2e6, icms:.17}],
          apur:{temE110:1, icmsDeb:9.4e6, icmsCred:28.8e6, icmsRec:1.1e6, benef:21e6, temM:1, pisRec:2.9e6, cofRec:13.1e6}, chk:{benef:[12, 21e6, ["GO020001 Crédito outorgado (TARE)"]]}}, "distribuidora", true),
        q:{benef:{v:"sim", n:"Termo de acordo de crédito outorgado com o Estado de Goiás até 2032"}, grupo:{v:"sim", n:"Centro de distribuição em GO montado pelo incentivo"}, contrCli:{v:"nao"}}}],
      ["ex-rt-zfm", {cresc:0.08, giro:[70, 55, 60, .68], nome:"EXEMPLO Eletrônicos da Amazônia S.A.", uf:"AM", doc:"00.000.106/0001-00", cnae:"26.32-9-00", cnaeDesc:"Fabricação de aparelhos telefônicos e de outros equipamentos de comunicação", sec:[], regime:"Lucro real", rb:400e6, eb:48e6, decisor:"Diretor industrial", frente:"Benefícios e créditos", sinais:{zfm:true, import:true},
        p:{seg:"ind", b2b:95, zfm:"sim", zfmModo:"total", zfmPct:75}, f:M({vendas:[{ncm:"85171300", d:"Smartphones (venda para fora da ZFM)", v:400e6, icms:.12, uf:"SP", zfmFora:true, pIPI:0}],
          compras:[{tipo:"importacao", ncm:"85177900", v:180e6, icms:0, pc:0, uf:"EX", forn:"Componentes importados"}, {tipo:"insumo", ncm:"39269090", v:50e6, icms:.07, uf:"SP", forn:"Fornecedores do Sudeste"}, {tipo:"insumo", ncm:"48191000", v:10e6, icms:.12, uf:"PE", forn:"Embalagens do Nordeste"}, {tipo:"energia", ncm:"27160000", v:9e6, icms:.25}],
          apur:{temE110:1, icmsDeb:48e6, icmsCred:6e6, icmsRec:4.2e6, benef:37.8e6, temM:1, pisRec:0, cofRec:0}}, "zfm", true),
        q:{benef:{v:"sim", n:"Crédito estímulo de ICMS do Amazonas e isenção de IPI (PPB aprovado)"}, erp:{v:"parcial", n:"Campos Suframa e cClassTrib em teste"}}}],
      /* split payment: varejo que recebe quase tudo por cartão e Pix e antecipa recebíveis (só para o consultor entender a simulação) */
      ["ex-rt-split", {cresc:0.07, giro:[32, 75, 50, .58], ext:[{cartao:.58, pix:.3, boleto:.04, ted:.03, dinheiro:.05}, .4], nome:"EXEMPLO Split payment · Varejo Ponto Certo Ltda.", uf:"SP", doc:"00.000.110/0001-00", cnae:"47.81-4-00", cnaeDesc:"Comércio varejista de artigos do vestuário e acessórios", sec:["4782201 Comércio varejista de calçados"], regime:"Lucro real", rb:120e6, eb:9.6e6, decisor:"Diretor financeiro", frente:"Caixa e capital de giro",
        p:{seg:"var", b2b:5, spDossie:"sim", spCenario:"cheia", spDev:"60"}, f:M({vendas:[{ncm:"61091000", d:"Camisetas de algodão (varejo)", v:70e6, icms:.18, uf:"SP"}, {ncm:"64039990", d:"Calçados (varejo)", v:50e6, icms:.18, uf:"SP"}],
          compras:[{tipo:"insumo", v:62e6, icms:.12, forn:"Confecções e fábricas de calçados"}, {tipo:"insumo", v:8e6, icms:.04, simples:true, forn:"Confecções do Simples"}, {tipo:"servico", v:3.5e6, forn:"Adquirência e meios de pagamento"}, {tipo:"energia", ncm:"27160000", v:1.4e6, icms:.18}],
          apur:{temE110:1, icmsDeb:21.6e6, icmsCred:8.4e6, icmsRec:13.2e6, temM:1, pisRec:1.3e6, cofRec:6e6}}, "varejo", true),
        q:{erp:{v:"parcial", n:"PDV e TEF sem integração com a nota para o split"}, contrCli:{v:"nao"}}}],
      /* operação mista: produção em Manaus (ZFM) e fábrica em São Paulo, estudo segregado por unidade (sem documentos fiscais, pelos parâmetros) */
      ["ex-rt-zfmmix", {cresc:0.06, giro:[58, 50, 45, .7], nome:"EXEMPLO Eletrodomésticos Norte-Sul S.A.", uf:"AM", doc:"00.000.107/0001-00", cnae:"27.59-7-01", cnaeDesc:"Fabricação de fogões, refrigeradores e máquinas de lavar e secar para uso doméstico", sec:["2829199 Fabricação de outras máquinas de uso geral", "4649401 Comércio atacadista de eletrodomésticos"], regime:"Lucro real", rb:250e6, eb:30e6, decisor:"Diretor de controladoria", frente:"Estrutura societária", sinais:{zfm:true, multi:true},
        p:{seg:"ind", b2b:90, zfm:"sim", zfmModo:"misto", zfmShare:65, zfmPct:55, zfmIpiAlto:"nao", zfmEstim:75, segFora:"ind"},
        q:{p_zfm:{v:"parcial", n:"Linha de refrigeração em Manaus (PPB aprovado) e fábrica de acessórios em Jundiaí (SP)"}, p_grupo:{v:"sim", n:"Dois CNPJs: indústria em Manaus e indústria em SP"}, benef:{v:"sim", n:"Crédito estímulo de ICMS do Amazonas na unidade de Manaus"}, grupo:{v:"sim"}}}],
      /* software customizado vendido junto ou separado de serviços de compliance (licença, SaaS, implantação e consultoria) */
      ["ex-rt-soft", {exVer:2, cresc:0.14, giro:[48, 0, 25, .35], ext:[{boleto:.55, pix:.25, ted:.15, cartao:.05}, .05], nome:"EXEMPLO Software e Compliance Ltda.", uf:"SP", doc:"00.000.111/0001-00", cnae:"62.02-3-00", cnaeDesc:"Desenvolvimento e licenciamento de programas de computador customizáveis", sec:["6201501 Desenvolvimento de programas de computador sob encomenda", "6311900 Tratamento de dados, provedores de serviços de aplicação e hospedagem (SaaS)", "7020400 Atividades de consultoria em gestão empresarial (compliance)"], regime:"Lucro real", rb:60e6, eb:15e6, decisor:"CFO", frente:"Custo e preço",
        p:{seg:"serv", b2b:95}, f:M({regime:"Lucro real", vendas:[{ncm:"servico", d:"Licenças, assinaturas (SaaS) e serviços de compliance (NFS-e)", v:60e6, iss:.02}],
          compras:[{tipo:"servico", v:7e6, forn:"Nuvem e infraestrutura"}, {tipo:"servico", v:2.5e6, simples:true, forn:"Desenvolvedores e consultores do Simples"}, {tipo:"ativo", v:1.2e6, icms:.18, forn:"Equipamentos"}, {tipo:"energia", ncm:"27160000", v:.3e6, icms:.18}]}, "software", false),
        q:{erp:{v:"parcial", n:"Faturamento único de licença + compliance; NFS-e sem IBS/CBS"}, contrCli:{v:"nao", n:"Contratos de 36 meses com preço único para software e serviços"}, grupo:{v:"nao"}}}],
      /* recuperação de créditos: cobra do devedor, retém a comissão e repassa o restante ao fundo ou ao contratante */
      ["ex-rt-cobr", {exVer:2, cresc:0.1, giro:[20, 0, 15, .4], ext:[{pix:.55, boleto:.35, ted:.1}, 0], extBase:150e6, nome:"EXEMPLO Recuperação de Créditos e Cobrança Ltda.", uf:"SP", doc:"00.000.112/0001-00", cnae:"82.91-1-00", cnaeDesc:"Atividades de cobranças e informações cadastrais", sec:["7490104 Atividades de intermediação e agenciamento de serviços e negócios", "6619399 Outras atividades auxiliares dos serviços financeiros"], regime:"Lucro presumido", rb:18e6, eb:4.5e6, decisor:"Sócio-diretor", frente:"Caixa e capital de giro",
        p:{seg:"serv", b2b:100, spCenario:"cheia"}, f:M({regime:"Lucro presumido", vendas:[{ncm:"servico", d:"Comissões de cobrança e intermediação (NFS-e)", v:18e6, iss:.05}],
          compras:[{tipo:"servico", v:2.2e6, forn:"Telefonia, mensageria e dados"}, {tipo:"servico", v:1.1e6, simples:true, forn:"Escritórios parceiros do Simples"}, {tipo:"energia", ncm:"27160000", v:.15e6, icms:.18}]}, "cobranca", false),
        q:{erp:{v:"nao", n:"Recebe dos devedores na conta da empresa e repassa ao fundo e aos credores"}, contrCli:{v:"parcial", n:"Contratos com fundos (FIDC) e credores definem a comissão, mas não tratam de CBS/IBS nem do split"}, grupo:{v:"nao"}}}]];
    return L.map(([id, o]) => ({id, ...base(id, o), nome:o.nome, p:o.p, ...(o.f ? {fiscal:o.f} : {}), q:o.q, ...(o.contrato && window.KT_RTCT ? {contratos:[KT_RTCT.analisar(`EXEMPLO_${id}_contrato.txt`, CONTRATO_EX)]} : {})})); }
  async function incluirExemplos(){ const L = exemplos(); for (const o of L){ const {id, ...r} = o; await Store.set("rtemp", id, r); } await salvarCfg({exemplosRemovidos:false}); toast(`${L.length} empresas-modelo incluídas`); }
  /* empresas-modelo novas entram sozinhas para quem já usa as anteriores (a menos que as tenha excluído) */
  const RETIRADOS = ["ex-rt-bebdist", "ex-rt-farmadist"];
  setTimeout(() => { try{ const tem = (S.rtemp || []).filter(x => x.exemplo); if (!tem.length || doc().exemplosRemovidos || Store.me?.canWrite === false) return; const E = exemplos();
    E.filter(o => { const t = tem.find(z => z.id === o.id); return !t || (o.exVer && t.exVer !== o.exVer); }).forEach(o => { const {id, ...r} = o; Store.set("rtemp", id, r); });
    tem.filter(t => RETIRADOS.includes(t.id)).forEach(t => Store.del("rtemp", t.id)); }catch(e){} }, 4200);
  /* no modo local, os exemplos entram sozinhos na primeira abertura (dá para excluir) */
  /* a base começa com as 10 empresas-modelo (modo local e sistema publicado), a menos que tenham sido excluídas de propósito */
  const autoEx = (n = 0) => setTimeout(() => { try{ if (!Array.isArray(S.rtemp) || (!local() && !Store.me)){ if (n < 12) autoEx(n + 1); return; }
    if ((S.rtemp || []).some(x => x.exemplo) || doc().exemplosRemovidos || Store.me?.canWrite === false) return;
    incluirExemplos().then(() => { if (S.view === "reforma") renderView(); }); }catch(e){} }, n ? 2500 : 3500);
  autoEx();
  /* limpeza única da base (dez/2026): ficam só as empresas-modelo e a Kinsey Allen; o resto sai uma vez só */
  const MANTER = x => x.exemplo || /kinsey\s*allen/i.test(`${x.nome || ""} ${x.razao || ""} ${x.fantasia || ""}`);
  const limpar = (n = 0) => setTimeout(async () => { try{ if (!Array.isArray(S.rtemp) || !S.config || !Object.keys(S.config).length || (!local() && !Store.me)){ if (n < 12) limpar(n + 1); return; }
    if (hoje() > "2026-12-31" || doc().limpeza2612 || Store.me?.canWrite === false) return; const L = S.rtemp.filter(x => !MANTER(x));
    for (const x of L) await save(Store.del("rtemp", x.id)); await salvarCfg({limpeza2612:true});
    if (L.length){ toast(`${L.length} empresa(s) retirada(s): ficaram os exemplos e a Kinsey Allen`); if (S.view === "reforma") renderView(); } }catch(e){ console.error(e); } }, n ? 2500 : 5200);
  limpar();
  /* quadro das empresas-modelo: incluir ou restaurar as 10, abrir, excluir uma ou todas */
  function vExemplos(aberto){ const E = exemplos(), tem = (S.rtemp || []).filter(x => x.exemplo), ed = Store.me?.canWrite === false ? "disabled" : "";
    return `<details class="card" ${aberto ? "open" : ""} style="display:flex;flex-direction:column;gap:8px"><summary style="cursor:pointer;font-weight:700;font-size:14px">Empresas-modelo para orientação dos consultores (${tem.filter(t => E.some(o => o.id === t.id)).length} de ${E.length} na base)</summary>
      <p class="sub" style="margin:8px 0 6px;font-size:12.5px">Exemplos fictícios de segmentos com maior impacto da reforma (auditoria e contabilidade, indústria com filiais, distribuição, saúde, alimentos, software, cobrança, varejo com split payment e operações na Zona Franca de Manaus). Servem para treinar a equipe e mostrar o sistema; não entram nos números da carteira e podem ser excluídos a qualquer momento.</p>
      <div class="tbl" data-modo="tabela"><table><thead><tr><th>Empresa-modelo</th><th>Segmento</th><th>Na base</th><th></th></tr></thead><tbody>${E.map(o => { const t = tem.find(z => z.id === o.id), seg = (() => { try{ return KT_RT.simular(t || o).p.seg?.n || ""; }catch(er){ return ""; } })();
        return `<tr><td style="font-size:12.5px"><b>${esc(String(o.nome).replace(/^EXEMPLO /, ""))}</b></td><td style="font-size:12px">${esc(seg)}${/zfm/.test(o.id) ? ` <span class="rt-chip" style="color:var(--glow,#38B6FF)">Zona Franca de Manaus</span>` : ""}</td><td>${t ? `<span style="color:var(--ok,#2fbf71)">sim</span>` : `<span class="sub">não</span>`}</td><td style="white-space:nowrap">${t ? `<button type="button" class="btn sm" data-rtex-ab="${o.id}">Abrir</button> <button type="button" class="btn sm" data-rtex-del="${o.id}" ${ed}>Excluir</button>` : `<button type="button" class="btn sm" data-rtex-add="${o.id}" ${ed}>Incluir</button>`}</td></tr>`; }).join("")}</tbody></table></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><button type="button" class="btn sm primary" data-rtex-todos ${ed}>${tem.length ? "Restaurar os 10 exemplos (versão original)" : "Incluir os 10 exemplos"}</button>${tem.length ? `<button type="button" class="btn sm" data-rtex-limpar ${ed}>Excluir todos os exemplos</button>` : ""}</div></details>`; }
  function bindExemplos(h){ const ok = () => { if (S.view === "reforma") renderView(); };
    $$("[data-rtex-ab]", h).forEach(b => b.onclick = () => window.KT_RTC && KT_RTC.abrir(b.dataset.rtexAb));
    $$("[data-rtex-add]", h).forEach(b => b.onclick = async () => { const o = exemplos().find(z => z.id === b.dataset.rtexAdd); if (!o) return; const {id, ...r} = o; await save(Store.set("rtemp", id, r)); await salvarCfg({exemplosRemovidos:false}); toast("Empresa-modelo incluída"); ok(); });
    $$("[data-rtex-del]", h).forEach(b => b.onclick = async () => { const x = window.KT_RTC ? KT_RTC.empresas().find(y => y.id === b.dataset.rtexDel) : null; if (x && await excluir(x)) ok(); });
    $$("[data-rtex-todos]", h).forEach(b => b.onclick = async () => { if ((S.rtemp || []).some(x => x.exemplo) && !confirm("Restaurar as 10 empresas-modelo na versão original? Alterações feitas nelas serão substituídas.")) return; b.disabled = true; await incluirExemplos(); ok(); });
    $$("[data-rtex-limpar]", h).forEach(b => b.onclick = async () => { const L = (S.rtemp || []).filter(x => x.exemplo); if (!L.length || !confirm(`Excluir as ${L.length} empresas-modelo da base? Dá para incluir de novo neste quadro.`)) return;
      for (const x of L) await save(Store.del("rtemp", x.id)); await salvarCfg({exemplosRemovidos:true}); toast("Empresas-modelo excluídas"); ok(); }); }

  /* ---------- exclusão (só sócio, com registro) ---------- */
  function excluir(x){ if (x.e.exemplo){ if (!confirm(`Excluir a empresa-modelo ${x.nome}? Dá para incluir os exemplos de novo em Empresas.`)) return Promise.resolve(false);
      return save(Store.del("rtemp", x.id)).then(() => { if (!(S.rtemp || []).some(y => y.exemplo && y.id !== x.id)) salvarCfg({exemplosRemovidos:true}); return true; }); }
    if (!ehSocio()){ toast("Só sócio exclui empresa cadastrada. Peça a um sócio (cadastro em Reforma › Equipe).", 6000); return Promise.resolve(false); }
    const motivo = prompt(`Excluir ${x.nome}?\nA exclusão fica registrada com o seu nome (${nomeSocio()}) e pode ser desfeita por um sócio.\n\nMotivo:`); if (motivo == null) return Promise.resolve(false);
    return save(Store.update("rtemp", x.id, {excluida:{por:eu() || "modo local", nome:nomeSocio(), em:new Date().toISOString(), motivo:motivo.trim()}})).then(() => { toast("Empresa excluída (registrada)"); return true; }); }
  function restaurar(id){ if (!ehSocio()) return toast("Só sócio restaura empresa excluída");
    const e = (S.rtemp || []).find(y => y.id === id), log = [...(e?.exclusoes || []), e?.excluida].filter(Boolean);
    return save(Store.update("rtemp", id, {excluida:null, exclusoes:log, restaurada:{por:eu() || "modo local", nome:nomeSocio(), em:new Date().toISOString()}})).then(() => toast("Empresa restaurada")); }

  /* ---------- acesso do consultor (e-mail ou WhatsApp) ---------- */
  const telFmt = t => { const d = String(t || "").replace(/\D/g, ""); return d.length >= 10 && d.length <= 11 ? "55" + d : d.length >= 12 ? d : ""; };
  async function enviarAcesso(c, x, onInfo){ if (!c?.email && !c?.tel) return toast("Informe o e-mail ou o WhatsApp do consultor");
    const app = location.origin + location.pathname, link = app + (x ? "#rt=" + x.id : ""), nm = String(c.nome || "").split(" ")[0]; let senha = "", aviso = "";
    if (!local() && c.email && KT_FB.me.role === "admin"){ try{ const db = KT_AUTH.db, em = c.email.toLowerCase(), cli = (KT_FB.clientes || []).find(k => k.id === KT_FB.cid);
        await db.collection("invites").doc(em).set({role:"colaborador", nome:c.nome || "", empresa:cli?.nome || "", clienteId:KT_FB.cid || "", clienteNome:cli?.nome || "", ...(c.tel ? {tel:c.tel} : {}), em:new Date().toISOString(), por:eu(), origem:"reforma tributária"}, {merge:true});
        const r = await firebase.app().functions("southamerica-east1").httpsCallable("convidar", {timeout:60000})({email:em, nome:c.nome || "", url:app}); senha = r.data?.link || ""; }
      catch(e){ aviso = "Convite criado sem link de senha: o consultor usa \"Primeiro acesso\" na tela de entrada."; } }
    else if (!local()) aviso = "Só o administrador cria o acesso de usuários novos: se o consultor ainda não tem acesso, peça ao administrador.";
    const msg = `Olá${nm ? ", " + nm : ""}! Você foi indicado(a) como consultor(a) da Kinsey${x ? ` responsável pelo diagnóstico da reforma tributária de ${x.e.nome || x.nome}` : ""} no KinseyTec – Reforma Tributária.\n\n` + (senha ? `1) Crie sua senha (link válido por 1 hora):\n${senha}\n\n2) Depois acesse:\n${link}` : `Acesse:\n${link}${c.email ? `\nEntre com o e-mail ${c.email}${local() ? "" : " (no primeiro acesso, toque em \"Primeiro acesso\")"}.` : ""}`);
    onInfo && onInfo(aviso); return {msg, assunto:"Acesso ao KinseyTec – Reforma Tributária", tel:telFmt(c.tel), email:c.email || ""}; }
  function caixaEnvio(r){ return `<div class="card" style="display:flex;flex-direction:column;gap:8px;border-color:var(--glow)"><b style="font-size:13px">Mensagem pronta para ${esc(r.email || r.tel)}</b><pre style="white-space:pre-wrap;font-size:12px;margin:0">${esc(r.msg)}</pre>
      <div style="display:flex;gap:6px;flex-wrap:wrap">${r.email ? `<a class="btn sm primary" href="mailto:${encodeURIComponent(r.email)}?subject=${encodeURIComponent(r.assunto)}&body=${encodeURIComponent(r.msg)}">Enviar por e-mail</a><a class="btn sm" target="_blank" rel="noopener" href="https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(r.email)}&su=${encodeURIComponent(r.assunto)}&body=${encodeURIComponent(r.msg)}">Abrir no Gmail</a>` : ""}${r.tel ? `<a class="btn sm primary" target="_blank" rel="noopener" href="https://wa.me/${r.tel}?text=${encodeURIComponent(r.msg)}">Enviar por WhatsApp</a>` : ""}<button type="button" class="btn sm" data-rt-copia>Copiar</button></div></div>`; }
  /* link direto para a ficha (#rt=<id>) */
  window.addEventListener("load", () => setTimeout(() => { const m = location.hash.match(/rt=([\w-]+)/); if (m && window.KT_RTC){ S.rtTab = "empresas"; go(window.KT_SO_REFORMA ? "rt-empresas" : "reforma"); setTimeout(() => KT_RTC.abrir(m[1]), 400); } }, 2500));

  /* ---------- aba Equipe ---------- */
  function vEquipe(o = {}){ const Sc = socios(), Co = doc().consultores || [], ex = (S.rtemp || []).filter(e => e.excluida), pode = ehSocio(), adm = local() || window.KT_FB?.me?.role === "admin";
    return `<div class="rt-g"><div class="card" style="display:flex;flex-direction:column;gap:8px"><h3 style="margin:0">Sócios</h3><p class="sub" style="margin:0;font-size:12px">Só sócio exclui empresa cadastrada e restaura excluídas. ${local() ? "No modo local, quem usa o sistema age como sócio." : `Você: ${esc(eu())} · ${pode ? "sócio" : "não é sócio"}.`}</p>
        <div class="tbl"><table><tbody>${Sc.map((s, i) => `<tr><td><b>${esc(s.nome)}</b><div class="sub" style="margin:0;font-size:11px">${esc(s.email)}</div></td><td>${adm ? `<button type="button" class="btn sm" data-rt-sdel="${i}">Remover</button>` : ""}</td></tr>`).join("") || `<tr><td class="sub">Nenhum sócio cadastrado${local() ? "" : " (o administrador age como sócio)"}.</td></tr>`}</tbody></table></div>
        ${adm ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:6px"><input id="rt-sn" placeholder="Nome do sócio"><input id="rt-se" placeholder="E-mail"><button type="button" class="btn sm primary" id="rt-sadd">Incluir</button></div>` : `<p class="sub" style="margin:0;font-size:12px">Só o administrador cadastra sócios.</p>`}</div>
      <div class="card" style="display:flex;flex-direction:column;gap:8px"><h3 style="margin:0">Consultores</h3><p class="sub" style="margin:0;font-size:12px">Cadastre o consultor e envie o acesso ao sistema por e-mail ou WhatsApp. Na ficha da empresa, escolha o consultor responsável.</p>
        <div class="tbl"><table><tbody>${Co.map((c, i) => `<tr><td><b>${esc(c.nome)}</b><div class="sub" style="margin:0;font-size:11px">${esc(c.email || "")} ${esc(c.tel || "")}</div></td><td style="white-space:nowrap"><button type="button" class="btn sm" data-rt-cenv="${i}">Enviar acesso</button> <button type="button" class="btn sm" data-rt-cdel="${i}">Remover</button></td></tr>`).join("") || `<tr><td class="sub">Nenhum consultor cadastrado.</td></tr>`}</tbody></table></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:6px"><input id="rt-cn" placeholder="Nome"><input id="rt-ce" placeholder="E-mail"><input id="rt-ct" placeholder="WhatsApp (DDD)"><button type="button" class="btn sm primary" id="rt-cadd">Incluir</button></div><div id="rt-cbox"></div></div></div>
    ${o.semExcluidas ? "" : vExcluidas()}`; }
  function vExcluidas(){ const ex = (S.rtemp || []).filter(e => e.excluida), pode = ehSocio();
    return `<div class="card" style="display:flex;flex-direction:column;gap:8px;margin-top:14px"><h3 style="margin:0">Empresas excluídas (${ex.length})</h3><p class="sub" style="margin:0;font-size:12px">Registro de quem excluiu, quando e por quê. Só sócio restaura.</p>
      ${ex.length ? `<div class="tbl"><table><thead><tr><th>Empresa</th><th>Excluída por</th><th>Quando</th><th>Motivo</th><th></th></tr></thead><tbody>${ex.map(e => `<tr><td><b>${esc(e.nome)}</b></td><td>${esc(e.excluida.nome || "")}<div class="sub" style="margin:0;font-size:11px">${esc(e.excluida.por || "")}</div></td><td style="font-size:12px">${new Date(e.excluida.em).toLocaleString("pt-BR")}</td><td style="font-size:12px">${esc(e.excluida.motivo || "—")}</td><td>${pode ? `<button type="button" class="btn sm" data-rt-rest="${e.id}">Restaurar</button>` : ""}</td></tr>`).join("")}</tbody></table></div>` : `<div class="empty">Nenhuma empresa excluída.</div>`}</div>`; }
  function bindEquipe(h){ const v = id => ($("#" + id, h)?.value || "").trim();
    const sa = $("#rt-sadd", h); if (sa) sa.onclick = () => { if (!v("rt-sn") || !/@/.test(v("rt-se"))) return toast("Informe nome e e-mail do sócio"); salvarCfg({socios:[...socios(), {nome:v("rt-sn"), email:v("rt-se").toLowerCase(), em:hoje(), por:eu()}]}).then(renderView); };
    $$("[data-rt-sdel]", h).forEach(b => b.onclick = () => { const L = socios().slice(); L.splice(+b.dataset.rtSdel, 1); salvarCfg({socios:L}).then(renderView); });
    $("#rt-cadd", h).onclick = () => { if (!v("rt-cn") || (!/@/.test(v("rt-ce")) && !v("rt-ct"))) return toast("Informe o nome e o e-mail ou WhatsApp"); salvarCfg({consultores:[...(doc().consultores || []), {nome:v("rt-cn"), email:v("rt-ce").toLowerCase(), tel:v("rt-ct"), em:hoje()}]}).then(renderView); };
    $$("[data-rt-cdel]", h).forEach(b => b.onclick = () => { const L = (doc().consultores || []).slice(); L.splice(+b.dataset.rtCdel, 1); salvarCfg({consultores:L}).then(renderView); });
    $$("[data-rt-cenv]", h).forEach(b => b.onclick = async () => { const c = (doc().consultores || [])[+b.dataset.rtCenv], box = $("#rt-cbox", h); const r = await enviarAcesso(c, null, a => { if (a) toast(a, 6000); }); if (r){ box.innerHTML = caixaEnvio(r); $("[data-rt-copia]", box).onclick = () => navigator.clipboard?.writeText(r.msg).then(() => toast("Mensagem copiada")); } });
    $$("[data-rt-rest]", h).forEach(b => b.onclick = () => restaurar(b.dataset.rtRest)); }

  /* ---------- memória de cálculo em Excel ---------- */
  async function xlsx(x){ if (!window.KT_XLSX) return toast("Gerador de planilhas indisponível");
    const e = x.e, tg = x.k === "t", E = tg ? {...e, fiscal:e.rt?.fiscal} : e, P = (tg ? e.rt?.p : e.p) || {}, X = F_.apuracao(E, P), R = R_.simular(e), A = R_.aliq(), Fi = E.fiscal, nome = e.nome || x.nome;
    if (!X) return toast("Importe os documentos fiscais (XML, SPED) para gerar a memória de cálculo", 6000);
    const T = v => ({v, s:"t"}), Hd = v => ({v, s:"h"}), In = v => ({v:Math.round((+v || 0) * 100) / 100, s:"i"}), Ip = v => ({v:+(+v || 0).toFixed(6), s:"ip"}), Fn = f => ({f, s:"n"}), Fp = f => ({f, s:"fp"}), Fb = f => ({f, s:"g"});
    const reg = X.reg, ap = Fi.apur || {}, temE110 = !!ap.temE110, temM = !!ap.temM;
    /* Premissas */
    const pr = [[T(`Memória de cálculo da reforma tributária · ${nome}`)], [`Kinsey BR · gerado em ${new Date().toLocaleDateString("pt-BR")} · células em azul são entradas (com a origem ao lado); as demais são fórmulas. Valores em R$ do período analisado; a anualização usa o fator da linha 9.`], [],
      [Hd("Premissa"), Hd("Valor"), Hd("Origem")],
      ["CBS · alíquota de referência", Ip(A.cbsRef / 100), "Projeção (resolução do Senado pendente) · aba Legislação do sistema"],
      ["IBS · alíquota de referência", Ip(A.ibsRef / 100), "Projeção (resolução do Senado pendente)"],
      ["PIS/Cofins não cumulativo (lucro real)", Ip(A.pisCofinsReal / 100), "Lei 10.637/2002 e Lei 10.833/2003"],
      ["PIS/Cofins cumulativo (lucro presumido)", Ip(A.pisCofinsPres / 100), "Lei 9.718/1998"],
      ["Fator de anualização (12 ÷ meses analisados)", Fn(`12/${X.meses}`), `${X.meses} meses nos documentos importados`],
      ["Regime de tributação", reg, e.contabil?.regime ? "ECF registro 0010 (forma de tributação)" : "Cadastro da empresa"],
      ["Crédito nas compras de optantes do Simples (% do valor)", Ip(X.simplesCred), "Premissa do consultor (crédito = valor pago no Simples)"],
      ["Repasse ao preço (média B2B e consumidor)", Ip(R.rep), "Premissa do consultor (aba Premissas e preparação)"],
      [], [Hd("Tratamento no modelo novo"), Hd("Código"), Hd("Redução da alíquota")]];
    const tr0 = pr.length + 1; Object.entries(B.TRAT).forEach(([k, t]) => pr.push([t.n, k, Ip(t.red / 100)])); const tr1 = pr.length;
    pr.push([], [Hd("Transição (fração de cada tributo)"), Hd("Ano"), Hd("PIS/Cofins"), Hd("IPI"), Hd("ICMS/ISS"), Hd("CBS"), Hd("IBS"), Hd("Origem")]); const ty0 = pr.length + 1;
    B.ANOS.forEach(y => { const t = B.TRANS[y]; pr.push(["", y, Ip(t.pc), Ip(t.ipi), Ip(t.ii), Ip(t.cbs), Ip(t.ibs), "EC 132/2023 (arts. 125 a 133 do ADCT) e LC 214/2025"]); });
    const PR = r => `Premissas!$B$${r}`, CBS = PR(5), IBS = PR(6), PCR = PR(7), PCP = PR(8), FA = PR(9), REG = PR(10), SCR = PR(11), REP = PR(12), TRR = `Premissas!$B$${tr0}:$C$${tr1}`;
    /* Vendas por NCM */
    const ve = [[T("Vendas por NCM · débito no modelo atual e no novo")], ["Base: valor das vendas sem ICMS, PIS/Cofins e ISS de hoje (preço neutro); CBS+IBS por fora sobre essa base, com a redução do tratamento do NCM."], [],
      [Hd("NCM"), Hd("Produto"), Hd("Origem"), Hd("Vendas"), Hd("ICMS"), Hd("IPI"), Hd("PIS/Cofins"), Hd("ISS e outros"), Hd("Base sem tributos"), Hd("Tratamento"), Hd("Redução"), Hd("Alíquota CBS+IBS"), Hd("Débito novo"), Hd("Carga hoje %")]];
    const v0 = ve.length + 1, fonteV = Fi.apur?.spedVend ? "SPED EFD ICMS/IPI · C190 (por CFOP)" : "XML NF-e/NFS-e · itens (det)";
    Object.entries(Fi.ncm || {}).sort((a, b) => b[1].v - a[1].v).forEach(([k, n]) => { const r = ve.length + 1, t = /^\d/.test(k) ? F_.tratNcm(k, P.ncmTrat).trat : (P.trat || (B.SEG.find(s => s.id === P.seg) || B.segDe(E)).trat || "geral");
      ve.push([k, n.d || "", /^CFOP/.test(k) ? "SPED EFD ICMS/IPI · C190" : k === "servico" ? "NFS-e (padrão nacional/ABRASF) · vServ, vISSQN" : k === "frete" ? "CT-e · vTPrest" : fonteV, In(n.v), In(n.icms), In(n.ipi), In(n.pc), In(Math.max(0, n.v - n.icms - n.pc - n.base)),
        Fn(`D${r}-E${r}-G${r}-H${r}`), t, Fp(`VLOOKUP(J${r},${TRR},2,FALSE)`), Fp(`(${CBS}+${IBS})*(1-K${r})`), Fn(`I${r}*L${r}`), Fp(`IF(D${r}=0,0,(E${r}+F${r}+G${r}+H${r})/D${r})`)]); });
    const v1 = ve.length, vt = v1 + 1; ve.push(["Total", "", "", Fb(`SUM(D${v0}:D${v1})`), Fb(`SUM(E${v0}:E${v1})`), Fb(`SUM(F${v0}:F${v1})`), Fb(`SUM(G${v0}:G${v1})`), Fb(`SUM(H${v0}:H${v1})`), Fb(`SUM(I${v0}:I${v1})`), "", "", "", Fb(`SUM(M${v0}:M${v1})`), Fp(`IF(D${vt}=0,0,(E${vt}+F${vt}+G${vt}+H${vt})/D${vt})`)]);
    ve.push(["Exportação (sem débito; créditos mantidos)", "", "XML · CFOP 7xxx", In(X.exp)]);
    /* Compras e créditos */
    const FI = {insumo:1, importacao:1, frete:1, ativo:.25, uso:0, comunicacao:0, energia:/ind|alim|ener|quim|farma|text|auto|papel|miner/.test(R.p.seg.id) ? 1 : 0, servico:0}, FP = {insumo:1, importacao:1, frete:1, energia:1, servico:1, ativo:.1, uso:0, comunicacao:0};
    const CF0 = {insumo:"CFOP 1101–1129, 1401, 1403, 1651–1653 (e 2xxx)", importacao:"CFOP 3101–3129", ativo:"CFOP 1551–1555, 1406", uso:"CFOP 1556, 1557, 1407", energia:"CFOP 1251–1257", comunicacao:"CFOP 1301–1306", frete:"CFOP 1351–1360, 1932 · CT-e", servico:"NFS-e tomadas"};
    const co = [[T("Compras e créditos · hoje × modelo novo")], ["Crédito hoje: ICMS destacado × fator da regra atual; PIS/Cofins × alíquota sobre a base, só no lucro real. Crédito novo: base × alíquota média do NCM das compras, e só o valor pago no Simples nas compras de optantes."], [],
      [Hd("Tipo de compra"), Hd("Origem (CFOP e documento)"), Hd("Compras"), Hd("Base sem tributos"), Hd("ICMS destacado"), Hd("De optantes do Simples"), Hd("Fator ICMS hoje"), Hd("Fator PIS/Cofins hoje"), Hd("Crédito ICMS hoje"), Hd("Crédito PIS/Cofins hoje"), Hd("Alíquota média nova"), Hd("Crédito novo"), Hd("Diferença")]];
    const c0 = co.length + 1;
    F_.COMPRA.filter(k => Fi.comp?.[k]?.v).forEach(k => { const c = Fi.comp[k], r = co.length + 1, nc = c.ncm || {}, tot = Object.values(nc).reduce((a, b) => a + b, 0), mix = tot ? Object.entries(nc).reduce((a, [t, b]) => a + b * (1 - (B.TRAT[t]?.red || 0) / 100), 0) / tot : 1;
      co.push([F_.TIPOS[k], `${CF0[k]} · ${Fi.arquivos.some(a => /ICMS\/IPI/.test(a.tipo || "")) ? "SPED C170 / " : ""}XML`, In(c.v), In(c.base), In(c.icms), In(c.simplesV), {v:FI[k], s:"i"}, {v:FP[k], s:"i"}, Fn(`E${r}*G${r}`), Fn(`IF(${REG}="Lucro real",D${r}*${PCR}*H${r},0)`),
        Fp(`(${CBS}+${IBS})*${mix.toFixed(6)}`), Fn(`IF(C${r}=0,0,(D${r}-F${r}*D${r}/C${r})*K${r}+F${r}*${SCR})`), Fn(`L${r}-I${r}-J${r}`)]); });
    const c1 = co.length, ct = c1 + 1; co.push(["Total", "", Fb(`SUM(C${c0}:C${c1})`), Fb(`SUM(D${c0}:D${c1})`), Fb(`SUM(E${c0}:E${c1})`), Fb(`SUM(F${c0}:F${c1})`), "", "", Fb(`SUM(I${c0}:I${c1})`), Fb(`SUM(J${c0}:J${c1})`), "", Fb(`SUM(L${c0}:L${c1})`), Fb(`SUM(M${c0}:M${c1})`)]);
    /* Apuração atual */
    const aa = [[T("Apuração atual (período analisado)")], [], [Hd("Tributo"), Hd("Valor"), Hd("Origem e cálculo")],
      ["ICMS a recolher", temE110 ? In(ap.icmsRec) : Fn(`MAX(0,Vendas!E${vt}-Compras!I${ct})`), temE110 ? "SPED EFD ICMS/IPI · E110 VL_ICMS_RECOLHER (soma dos meses)" : "Débitos das vendas (Vendas!E) − créditos (Compras!I)"],
      ["PIS/Cofins a recolher", temM ? In((ap.pisRec || 0) + (ap.cofRec || 0)) : Fn(`IF(${REG}="Lucro presumido",Vendas!D${vt}*${PCP},IF(${REG}="Lucro real",MAX(0,Vendas!G${vt}-Compras!J${ct}),0))`), temM ? "SPED EFD Contribuições · M200 e M600 (contribuição a recolher)" : "Presumido: receita × 3,65%; real: débitos − créditos"],
      ["IPI a recolher", Fn(`MAX(0,Vendas!F${vt}-${Math.round(["insumo", "importacao"].reduce((a, k) => a + (Fi.comp?.[k]?.ipi || 0), 0))})`), "Vendas!F − IPI das compras de insumo (XML/SPED C170)"],
      ["ISS", In(X.atual.iss), "NFS-e emitidas · vISSQN"],
      ["Total", Fb("SUM(B4:B7)"), ""], ["Receita bruta do período", Fn(`Vendas!D${vt}`), "Vendas!D (total)"], ["Carga atual sobre a receita", Fp("IF(B9=0,0,B8/B9)"), ""], ["Total anualizado", Fn(`B8*${FA}`), "× fator de anualização"],
      [], ["Benefício de ICMS na apuração (E111)", In(ap.benef || 0), "SPED EFD ICMS/IPI · E111 (códigos de outros créditos e deduções)"], ["Saldo credor de ICMS a transportar", In(ap.icmsSaldo || 0), "SPED EFD ICMS/IPI · E110 VL_SLD_CREDOR_TRANSPORTAR"], ["Saldo de créditos de PIS/Cofins", In((ap.pisSaldo || 0) + (ap.cofSaldo || 0)), "EFD Contribuições · 1100 e 1500 (SLD_CRED_FIM)"],
      ...(e.contabil ? [[], ["Receita bruta (contábil)", In(e.contabil.recBruta), `${e.contabil.fonte} · DRE/L300`], ["EBITDA (contábil)", In(e.contabil.ebitda), `${e.contabil.fonte}`]] : [])];
    /* Apuração nova */
    const an = [[T("Apuração no modelo novo (sistema pleno, 2033)")], [], [Hd("Item"), Hd("Valor"), Hd("Origem e cálculo")],
      ["Débitos de CBS+IBS", Fn(`Vendas!M${vt}`), "Vendas!M (base × alíquota por NCM)"], ["(−) Créditos das compras", Fn(`Compras!L${ct}`), "Compras!L"],
      ["(−) Crédito presumido de IBS · ZFM (art. 450)", In(X.novo.zfmCredIbs), X.zfm ? `${P.zfmPct ?? 55}% do saldo devedor de IBS nas vendas para fora da área` : "não se aplica"],
      ["(−) Crédito presumido de CBS · ZFM (art. 450)", In(X.novo.zfmCredCbs), X.zfm ? "6% (IPI < 6,5% na Tipi de 31/12/2023) ou 2% do valor" : "não se aplica"],
      ["(−) Crédito presumido nas compras · ZFM (art. 447)", In(X.novo.zfmCompra), X.zfm ? "7,5% (Sul e Sudeste) ou 13,5% (demais regiões)" : "não se aplica"],
      ["(+) Imposto Seletivo", In(X.novo.is), "Alíquota a definir em lei ordinária"],
      ["CBS+IBS líquido", Fn("B4-B5-B6-B7-B8+B9"), ""], ["Parte CBS", Fn(`B10*${CBS}/(${CBS}+${IBS})`), "proporção das alíquotas de referência"], ["Parte IBS", Fn("B10-B11"), ""],
      ["Carga nova sobre a receita", Fp(`IF(Vendas!D${vt}=0,0,B10/Vendas!D${vt})`), ""], ["Total anualizado", Fn(`B10*${FA}`), ""]];
    /* Transição */
    const ti = [[T("Transição 2026–2033 · carga anual e efeito no EBITDA")], ["Cada ano soma os tributos atuais pela fração que ainda existe e a CBS/IBS pela fração já vigente (aba Premissas)."], [],
      [Hd("Ano"), Hd("PIS/Cofins"), Hd("IPI"), Hd("ICMS+ISS"), Hd("CBS"), Hd("IBS"), Hd("Seletivo"), Hd("Total no ano"), Hd("Carga %"), Hd("Variação vs 2026"), Hd("Efeito no EBITDA")]];
    const t0 = ti.length + 1; B.ANOS.forEach((y, i) => { const r = ti.length + 1, q = ty0 + i;
      ti.push([y, Fn(`'Apuração atual'!B5*Premissas!C${q}*${FA}`), Fn(`'Apuração atual'!B6*Premissas!D${q}*${FA}`), Fn(`('Apuração atual'!B4+'Apuração atual'!B7)*Premissas!E${q}*${FA}`), Fn(`MAX(0,'Apuração nova'!B11)*Premissas!F${q}*${FA}`), Fn(`MAX(0,'Apuração nova'!B12)*Premissas!G${q}*${FA}`), Fn(`IF(A${r}>=2027,'Apuração nova'!B9*${FA},0)`),
        Fn(`SUM(B${r}:G${r})`), Fp(`IF(Vendas!D${vt}=0,0,H${r}/(Vendas!D${vt}*${FA}))`), Fp(`I${r}-I$${t0}`), Fn(`-(H${r}-H$${t0})*(1-${REP})`)]); });
    /* Erros e fontes */
    const er = [[T("Erros, riscos e oportunidades no cálculo atual")], [], [Hd("Tipo"), Hd("Ponto"), Hd("Valor estimado"), Hd("Exemplos"), Hd("Recomendação")], ...X.ops.map(o => [o.nivel, o.t, In(o.v || 0), (o.ex || []).join(" · "), o.rec])];
    const L = (tg ? e.rt?.docs : e.docs) || [];
    const fo = [[T("Fontes dos dados")], [], [Hd("Arquivo"), Hd("Tipo"), Hd("Período")], ...Fi.arquivos.map(a => [a.nome, a.tipo || "", a.periodo || a.em || ""]), [], [Hd("Documento do cadastro"), Hd("Reconhecido como"), Hd("Resumo")], ...L.map(d => [d.nome, d.tipo, d.resumo || ""]),
      [], ["Base normativa: EC 132/2023, LC 214/2025 (alterada pela LC 227/2026), Decreto 12.955/2026 e Resolução CGIBS 6/2026. Alíquotas de referência projetadas até a resolução do Senado. Tratamento de cada NCM sugerido pelo sistema e conferido pelo consultor nos anexos da LC 214/2025."]];
    const abas = [{nome:"Premissas", larguras:[46, 14, 14, 12, 12, 12, 12, 60], linhas:pr}, {nome:"Vendas", larguras:[12, 30, 30, 14, 12, 12, 12, 12, 14, 10, 9, 10, 14, 10], linhas:ve, congela:[4, 2]},
      {nome:"Compras", larguras:[30, 40, 14, 14, 13, 13, 9, 9, 13, 13, 10, 13, 13], linhas:co, congela:[4, 1]}, {nome:"Apuração atual", larguras:[44, 16, 70], linhas:aa}, {nome:"Apuração nova", larguras:[44, 16, 70], linhas:an},
      {nome:"Transição", larguras:[8, 14, 12, 14, 14, 14, 12, 15, 10, 12, 15], linhas:ti}, {nome:"Erros e oportunidades", larguras:[14, 60, 14, 50, 60], linhas:er}, ...(window.KT_RTFORN ? KT_RTFORN.abas(x) : []), ...(window.KT_RTCONF ? KT_RTCONF.abas(x) : []), ...(window.KT_RTPRECO ? KT_RTPRECO.abas(x) : []), ...(window.KT_RTREG ? KT_RTREG.abas(x) : []), {nome:"Fontes", larguras:[50, 30, 50], linhas:fo}];
    if (window.KT_RTALQ) KT_RTALQ.comAba(abas, R);
    await rptSave(KT_XLSX.gerar(abas), `Kinsey_memoria_calculo_reforma_${String(nome).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/^EXEMPLO /, "").replace(/[^\w]+/g, "_").slice(0, 40)}.xlsx`, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"); }

  window.KT_RTCAD = {vExemplos, bindExemplos, vExcluidas, exemplos, incluirExemplos, ehSocio, nomeSocio, excluir, restaurar, enviarAcesso, caixaEnvio, vEquipe, bindEquipe, xlsx, local};
})();
