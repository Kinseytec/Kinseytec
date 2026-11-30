/* Registros de demonstração — Kinsey Collections. Todos marcados EXEMPLO (dados fictícios). */
window.SEED = (() => {
  const t = "2026-11-10T12:00:00.000Z", dia = "2026-11-10";
  const sup = (id, o) => ["suppliers", id, {parentId:"", criadoEm:t, pais:"Brasil", insp:{}, balanco:{}, invest:{}, ...o}];
  const cob = (id, o) => ["cobranca", id, {criadoEm:t, criadoPor:"exemplo", ...o}];
  const tit = (id, op, dev, nome, doc, documento, venc, valor, etapa, extra = {}) => cob(id, {tipo:"tit", opId:op, devedorId:dev, devedorNome:nome, doc, documento, emissao:"", vencimento:venc, valor, etapa, reguaInicio:"2026-10-20", email:"financeiro@exemplo.com.br", historico:[{etapa:"analise", em:"2026-10-20T12:00:00.000Z", por:"exemplo", obs:"Importado da planilha da carteira"}, ...(etapa !== "analise" ? [{etapa, em:"2026-11-05T12:00:00.000Z", por:"exemplo", obs:"Exemplo"}] : [])], ...extra});
  return [
  /* N1 · credores */
  sup("ex-cr-fidc", {nivel:"N1", tipo:"FIDC", nome:"EXEMPLO FIDC Saúde Multissetorial", doc:"00.000.101/0001-00", uf:"SP", municipio:"São Paulo", lat:-23.585, lng:-46.68, contatoNome:"Gestora Exemplo · diretor de crédito", email:"credito@exemplo.com.br", col:{carteira:18500000}}),
  sup("ex-cr-dist", {nivel:"N1", tipo:"Distribuidora médico-hospitalar", nome:"EXEMPLO Distribuidora de OPME Ltda.", doc:"00.000.102/0001-00", uf:"PR", municipio:"Curitiba", lat:-25.43, lng:-49.27, contatoNome:"Diretora financeira", col:{carteira:6200000}}),
  /* N2 · canais */
  sup("ex-n2-kc", {nivel:"N2", tipo:"Kinsey Collections", nome:"Kinsey Collections", doc:"", uf:"SP", municipio:"São Paulo", lat:-23.5955, lng:-46.6846}),
  sup("ex-n2-assoc", {nivel:"N2", tipo:"Associação setorial", nome:"EXEMPLO Associação de Distribuidores de Produtos para Saúde", doc:"00.000.201/0001-00", uf:"SP", municipio:"São Paulo", lat:-23.56, lng:-46.66}),
  /* N3 · devedores */
  sup("ex-dv-h1", {nivel:"N3", tipo:"Devedor · pessoa jurídica", nome:"EXEMPLO Hospital Santa Clara S.A.", doc:"00.000.301/0001-00", uf:"SP", municipio:"Campinas", lat:-22.906, lng:-47.061, parentId:"ex-cr-fidc"}),
  sup("ex-dv-h2", {nivel:"N3", tipo:"Devedor · em recuperação judicial", nome:"EXEMPLO Rede Hospitalar Vale Ltda.", doc:"00.000.302/0001-00", uf:"MG", municipio:"Belo Horizonte", lat:-19.917, lng:-43.934, parentId:"ex-cr-fidc", invest:{rj:{v:"sim", n:"Recuperação judicial deferida em 03/2026"}}}),
  sup("ex-dv-h3", {nivel:"N3", tipo:"Devedor · pessoa jurídica", nome:"EXEMPLO Clínica Ortopédica Litoral Ltda.", doc:"00.000.303/0001-00", uf:"SC", municipio:"Joinville", lat:-26.304, lng:-48.846, parentId:"ex-cr-dist"}),
  sup("ex-dv-i1", {nivel:"N3", tipo:"Devedor · pessoa jurídica", nome:"EXEMPLO Indústria de Embalagens Norte Ltda.", doc:"00.000.304/0001-00", uf:"AM", municipio:"Manaus", lat:-3.119, lng:-60.022, parentId:"ex-cr-fidc"}),
  sup("ex-dv-pq", {nivel:"N3", tipo:"Devedor · pessoa jurídica", nome:"EXEMPLO Laboratório Pequeno Ltda.", doc:"00.000.305/0001-00", uf:"SP", municipio:"Sorocaba", lat:-23.501, lng:-47.458, parentId:"ex-cr-dist"}),
  /* carteiras */
  cob("ex-op-fidc", {tipo:"op", nome:"EXEMPLO FIDC Saúde · hospitais 2024-2025", credorId:"ex-cr-fidc", status:"ativa", perfil:"f3", taxa:18, meta:2500000, justificativa:"Créditos vencidos há 8 a 20 meses, com parte do lastro a reconstituir (relatórios de consumo) e um devedor em recuperação judicial.", fixo:48000, origem:"comercial",
    profs:[{id:"camilla", part:0}, {id:"jade", part:100}], regras:{descontoMax:25, parcelasMax:12}, calcPadrao:{indice:"IPCA", juros:{modo:"contratual", taxa:1, cap:"simples"}, multa:2, honor:0}, escada:[[100, 0], [120, 2], [null, 5]]}),
  cob("ex-op-dist", {tipo:"op", nome:"EXEMPLO Distribuidora OPME · consignação", credorId:"ex-cr-dist", status:"ativa", perfil:"f2", taxa:12, meta:900000, justificativa:"Vencidos com nota fiscal e relatório de consumo, negociação direta viável.", fixo:18000, origem:"juridico",
    profs:[{id:"camilla", part:0}], regras:{descontoMax:15, parcelasMax:6}, calcPadrao:{indice:"legal", juros:{modo:"legal"}, multa:2, honor:0}}),
  tit("ex-t1", "ex-op-fidc", "ex-dv-h1", "EXEMPLO Hospital Santa Clara S.A.", "00.000.301/0001-00", "Duplicata 4581", "2025-03-10", 1850000, "proposta"),
  tit("ex-t2", "ex-op-fidc", "ex-dv-h1", "EXEMPLO Hospital Santa Clara S.A.", "00.000.301/0001-00", "Duplicata 4590", "2025-04-10", 920000, "email2"),
  tit("ex-t3", "ex-op-fidc", "ex-dv-h2", "EXEMPLO Rede Hospitalar Vale Ltda.", "00.000.302/0001-00", "NF-e 12.044", "2024-11-30", 3400000, "rj"),
  tit("ex-t4", "ex-op-fidc", "ex-dv-i1", "EXEMPLO Indústria de Embalagens Norte Ltda.", "00.000.304/0001-00", "Contrato 2023/118", "2025-07-15", 1280000, "notif"),
  tit("ex-t5", "ex-op-dist", "ex-dv-h3", "EXEMPLO Clínica Ortopédica Litoral Ltda.", "00.000.303/0001-00", "NF-e 8.211 (consumo de OPME)", "2025-09-05", 760000, "email1"),
  tit("ex-t6", "ex-op-dist", "ex-dv-pq", "EXEMPLO Laboratório Pequeno Ltda.", "00.000.305/0001-00", "NF-e 8.230", "2025-10-01", 180000, "analise", {foraFiltro:true}),
  tit("ex-t7", "ex-op-dist", "ex-dv-h3", "EXEMPLO Clínica Ortopédica Litoral Ltda.", "00.000.303/0001-00", "NF-e 8.198 (consumo de OPME)", "2025-06-20", 410000, "acordo", {pagamentos:[{data:"2026-10-15", valor:205000}]}),
  /* recuperações */
  cob("ex-r1", {tipo:"rec", opId:"ex-op-fidc", titId:"ex-t2", devedorNome:"EXEMPLO Hospital Santa Clara S.A.", data:"2026-09-20", valor:600000, taxa:18, taxaValor:108000, recebidoEm:"2026-10-05", forma:"acordo", litigio:false, profs:[{id:"camilla", part:0}, {id:"jade", part:100}], origem:"comercial"}),
  cob("ex-r2", {tipo:"rec", opId:"ex-op-dist", titId:"ex-t7", devedorNome:"EXEMPLO Clínica Ortopédica Litoral Ltda.", data:"2026-10-15", valor:205000, taxa:12, taxaValor:24600, recebidoEm:"2026-10-28", forma:"acordo", litigio:false, profs:[{id:"camilla", part:0}], origem:"juridico"}),
  cob("ex-r3", {tipo:"rec", opId:"ex-op-fidc", titId:"ex-t1", devedorNome:"EXEMPLO Hospital Santa Clara S.A.", data:"2026-11-08", valor:350000, taxa:18, taxaValor:63000, recebidoEm:"", forma:"acordo", litigio:false, profs:[{id:"camilla", part:0}, {id:"jade", part:100}], origem:"comercial"}),
  cob("ex-pp1", {tipo:"prop", numero:"CP KC 1001-2026", data:dia, cidade:"São Paulo", credorId:"ex-cr-fidc", cliente:"EXEMPLO FIDC Saúde Multissetorial", clienteDoc:"00.000.101/0001-00", contato:"Diretor de crédito", carteira:18500000, devedores:14, idade:420, perfil:"f3", taxa:18, meta:2500000, justificativa:"Créditos vencidos de difícil negociação, com reconstituição documental.", valorHora:450, horasDiag:40, horasMes:20, meses:6, judMensal:1500, rjFixo:3500, escada:[[100, 0], [120, 2], [null, 5]], cauda:6, validade:15, tributos:16, judicial:true, rj:true, status:"aceita", aceitaEm:t, fixoTotal:72000}),
  /* contas recebedoras e cobranças do acordo de exemplo */
  ["config", "col_banco", {prazoRepasse:2, contas:[{id:"ct-ex-btg", banco:"BTG", titular:"kinsey", favorecido:"Kinsey Collections", chavePix:"00000000000100", agencia:"0050", conta:"000000-0", cidade:"Sao Paulo", nomeConta:"EXEMPLO BTG cobrança"},
    {id:"ct-ex-c6", banco:"C6", titular:"credor", favorecido:"EXEMPLO Distribuidora de OPME", chavePix:"financeiro@exemplo.com.br", agencia:"0001", conta:"000000-1", cidade:"Curitiba", nomeConta:"EXEMPLO C6 do credor"}]}],
  cob("ex-cb1", {tipo:"cob", acordoId:"ex-acd1", opId:"ex-op-dist", titId:"ex-t5", devedorId:"ex-dv-h3", devedorNome:"EXEMPLO Clínica Ortopédica Litoral Ltda.", rotulo:"Parcela 1/3", ordem:0, valor:220000, vencimento:"2026-12-10", contaId:"ct-ex-btg", meio:"pix", txid:"KCEXCB1", status:"aberta", pix:""}),
  cob("ex-cb2", {tipo:"cob", acordoId:"ex-acd1", opId:"ex-op-dist", titId:"ex-t5", devedorId:"ex-dv-h3", devedorNome:"EXEMPLO Clínica Ortopédica Litoral Ltda.", rotulo:"Parcela 2/3", ordem:1, valor:220000, vencimento:"2027-01-10", contaId:"ct-ex-btg", meio:"ambos", txid:"KCEXCB2", status:"aberta", pix:"", boleto:{status:"a_registrar"}}),
  /* prospecção */
  ["prospects", "ex-pr1", {nome:"EXEMPLO Gestora de Recebíveis Horizonte", doc:"00.000.401/0001-00", tipo:"Gestora de FIDC", segmento:"Direitos creditórios", recebiveis:"42000000", devedores:"300", contato:"Head de crédito", status:"reuniao", origem:"CVM · dados abertos", criadoEm:t}],
  ["prospects", "ex-pr2", {nome:"EXEMPLO Implantes Brasil Distribuidora", doc:"00.000.402/0001-00", tipo:"Distribuidora médico-hospitalar", segmento:"OPME em consignação", recebiveis:"7800000", devedores:"45", contato:"CFO", status:"novo", origem:"lista associação", criadoEm:t}],
  ["prospects", "ex-pr3", {nome:"EXEMPLO Comércio Varejista Pequeno", doc:"00.000.403/0001-00", tipo:"Outra empresa", segmento:"Varejo", recebiveis:"120000", status:"fora", origem:"lista", criadoEm:t}]
  ];
})();

/* Histórico de demonstração (12 meses) para os relatórios: 5 empresas clientes fictícias (as 2 acima e mais 3),
   carteiras contratadas ao longo do ano, recuperações mês a mês, perdas (títulos baixados), propostas fechadas e
   recusadas e processos judiciais em andamento. Tudo marcado EXEMPLO. */
window.SEED = window.SEED.concat((() => {
  const out = [], sup = (id, o) => out.push(["suppliers", id, {parentId:"", pais:"Brasil", insp:{}, balanco:{}, invest:{}, ...o}]);
  const cob = (id, o) => out.push(["cobranca", id, {criadoPor:"exemplo", ...o}]);
  let sd = 7; const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
  const mes = (k, d = 15) => { const x = new Date(2026, 10, d); x.setMonth(x.getMonth() - k); return x.toISOString().slice(0, 10); };
  const iso = d => d + "T12:00:00.000Z";
  /* três novos clientes (credores) */
  [["ex-cr-metal", "EXEMPLO Indústria Metalúrgica Paraná S.A.", "Indústria", "00.000.103/0001-00", "PR", "Curitiba", -25.43, -49.27, 9],
   ["ex-cr-secur", "EXEMPLO Securitizadora Atlântico S.A.", "Securitizadora", "00.000.104/0001-00", "RJ", "Rio de Janeiro", -22.9, -43.17, 6],
   ["ex-cr-atac", "EXEMPLO Atacadista Centro-Oeste Ltda.", "Comércio atacadista", "00.000.105/0001-00", "GO", "Goiânia", -16.68, -49.26, 3]]
    .forEach(([id, nome, tipo, doc, uf, mun, lat, lng, k]) => sup(id, {nivel:"N1", tipo, nome, doc, uf, municipio:mun, lat, lng, criadoEm:iso(mes(k, 5))}));
  /* carteiras de cada cliente: [opId, credor, nome, perfil, taxa, meta, mês de início, nº de títulos, valor médio, consultor] */
  const OPS = [["ex-op-h1", "ex-cr-fidc", "EXEMPLO FIDC Saúde · lote 2024", "f3", 18, 1800000, 11, 6, 520000, "jade"],
    ["ex-op-h2", "ex-cr-dist", "EXEMPLO OPME · consignação 2025", "f2", 12, 700000, 10, 5, 380000, "camilla"],
    ["ex-op-m1", "ex-cr-metal", "EXEMPLO Metalúrgica · clientes industriais", "f2", 14, 1500000, 9, 7, 640000, "jade"],
    ["ex-op-s1", "ex-cr-secur", "EXEMPLO Securitizadora · NPL corporativo", "f4", 25, 2400000, 6, 8, 900000, "camilla"],
    ["ex-op-a1", "ex-cr-atac", "EXEMPLO Atacadista · varejo regional", "f2", 13, 900000, 3, 6, 560000, "jade"]];
  let nd = 0;
  OPS.forEach(([op, cr, nome, perfil, taxa, meta, k0, n, vm, cons]) => {
    cob(op, {tipo:"op", nome, credorId:cr, status:"ativa", perfil, taxa, meta, justificativa:"Carteira de demonstração.", fixo:Math.round(meta * .02 / 1000) * 1000, origem:k0 % 2 ? "comercial" : "juridico", responsavel:cons,
      profs:[{id:"camilla", part:0}, ...(cons === "jade" ? [{id:"jade", part:100}] : [])], regras:{descontoMax:20, parcelasMax:10}, calcPadrao:{indice:"IPCA", juros:{modo:"contratual", taxa:1, cap:"simples"}, multa:2, honor:0}, criadoEm:iso(mes(k0, 8))});
    for (let i = 0; i < n; i++){
      const dv = "ex-dvh-" + (++nd), dnome = `EXEMPLO Devedor ${String(nd).padStart(2, "0")} Ltda.`, ufs = ["SP", "MG", "PR", "RJ", "GO", "BA", "SC"], uf = ufs[nd % ufs.length];
      sup(dv, {nivel:"N3", tipo:"Devedor · pessoa jurídica", nome:dnome, doc:`00.000.${500 + nd}/0001-00`, uf, municipio:"", lat:-15 - rnd() * 12, lng:-40 - rnd() * 12, parentId:cr, criadoEm:iso(mes(k0, 9))});
      const valor = Math.round(vm * (.6 + rnd() * .9) / 1000) * 1000, venc = mes(k0 + 6 + Math.floor(rnd() * 10), 10), t = `ex-th-${nd}`;
      const r = rnd(), etapa = r < .22 ? "recuperado" : r < .32 ? "baixado" : r < .42 ? "acordo" : r < .52 ? "judicial" : r < .58 ? "rj" : ["email1", "email2", "proposta", "notif", "protesto"][Math.floor(rnd() * 5)];
      const pags = [];
      if (etapa === "recuperado" || etapa === "acordo"){ const parc = etapa === "recuperado" ? 1 + Math.floor(rnd() * 3) : 1 + Math.floor(rnd() * 2), tot = etapa === "recuperado" ? valor * (.8 + rnd() * .2) : valor * (.2 + rnd() * .3);
        for (let p = 0; p < parc; p++){ const kk = Math.max(0, k0 - 2 - Math.floor(rnd() * Math.max(1, k0 - 2))); pags.push({data:mes(kk, 12 + p), valor:Math.round(tot / parc)}); } }
      cob(t, {tipo:"tit", opId:op, devedorId:dv, devedorNome:dnome, doc:`00.000.${500 + nd}/0001-00`, documento:`NF-e ${10000 + nd * 37}`, vencimento:venc, valor, etapa, reguaInicio:mes(k0, 10), pagamentos:pags, criadoEm:iso(mes(k0, 9)),
        historico:[{etapa:"analise", em:iso(mes(k0, 9)), por:"exemplo"}, {etapa, em:iso(mes(Math.max(0, k0 - 2), 20)), por:"exemplo", obs:etapa === "baixado" ? "Sem êxito: devedor sem bens e crédito prescrito" : ""}]});
      pags.forEach((pg, j) => cob(`ex-rh-${nd}-${j}`, {tipo:"rec", opId:op, titId:t, devedorNome:dnome, data:pg.data, valor:pg.valor, taxa, taxaValor:Math.round(pg.valor * taxa / 100), recebidoEm:pg.data, forma:etapa === "acordo" ? "acordo" : "avista", litigio:false,
        profs:[{id:"camilla", part:0}, ...(cons === "jade" ? [{id:"jade", part:100}] : [])], origem:k0 % 2 ? "comercial" : "juridico", criadoEm:iso(pg.data)}));
      if (etapa === "judicial" || etapa === "rj") cob(`ex-ph-${nd}`, {tipo:"proc", nome:`EXEMPLO processo ${nd}`, opId:op, criadoEm:iso(mes(Math.max(0, k0 - 3), 3)),
        a:{cnj:`10${String(nd).padStart(5, "0")}-${String(10 + nd).slice(-2)}.2026.8.26.0100`, trib:"TJSP", classe:etapa === "rj" ? "Recuperação Judicial" : "Execução de Título Extrajudicial", partes:[["Exequente", nome.split(" · ")[0]], ["Executado", dnome]], vCausa:valor,
          fase:etapa === "rj" ? "Fase de habilitações" : ["Citado", "Constrição de bens", "Embargos / impugnação"][nd % 3], ehRJ:etapa === "rj", ultima:mes(Math.floor(rnd() * 3), 18), parado:Math.floor(rnd() * 80), movs:[], ev:[], falta:[], passos:[], alertas:[]}});
    }
  });
  /* propostas do ano: fechadas, recusadas e em negociação */
  [["CP KC 1002-2026", "ex-cr-dist", "EXEMPLO Distribuidora de OPME Ltda.", 10, "aceita", 18000, "camilla"], ["CP KC 1003-2026", "ex-cr-metal", "EXEMPLO Indústria Metalúrgica Paraná S.A.", 9, "aceita", 30000, "jade"],
   ["CP KC 1004-2026", "", "EXEMPLO Têxtil Sul Ltda.", 8, "recusada", 22000, "jade"], ["CP KC 1005-2026", "ex-cr-secur", "EXEMPLO Securitizadora Atlântico S.A.", 6, "aceita", 48000, "camilla"],
   ["CP KC 1006-2026", "", "EXEMPLO Hospital Regional Norte", 5, "recusada", 15000, "jade"], ["CP KC 1007-2026", "", "EXEMPLO Construtora Planalto", 4, "recusada", 26000, "camilla"],
   ["CP KC 1008-2026", "ex-cr-atac", "EXEMPLO Atacadista Centro-Oeste Ltda.", 3, "aceita", 18000, "jade"], ["CP KC 1009-2026", "", "EXEMPLO Gestora de Recebíveis Horizonte", 1, "enviada", 60000, "camilla"],
   ["CP KC 1010-2026", "", "EXEMPLO Implantes Brasil Distribuidora", 0, "aprovacao", 24000, "jade"]].forEach(([num, cr, cli, k, st, fixo, resp], i) =>
    cob("ex-pph-" + i, {tipo:"prop", numero:num, data:mes(k, 6), cidade:"São Paulo", credorId:cr, cliente:cli, carteira:fixo * 60, perfil:"f2", taxa:14, meta:fixo * 25, valorHora:450, horasDiag:Math.round(fixo / 1800), horasMes:16, meses:6, judMensal:1500, rjFixo:3500,
      escada:[[100, 0], [120, 2], [null, 5]], cauda:6, validade:15, tributos:16, judicial:true, rj:false, status:st, fixoTotal:fixo, responsavel:resp, criadoEm:iso(mes(k, 6)), ...(st === "aceita" ? {aceitaEm:iso(mes(k, 20))} : {})}));
  return out;
})());
