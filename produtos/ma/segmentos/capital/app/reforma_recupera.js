/* ================= REFORMA TRIBUTÁRIA · RECUPERAÇÃO DE CRÉDITOS =================
   Aba "Recuperação" da ficha da empresa. Com os documentos importados, o sistema procura sozinho os créditos da empresa
   e diz o que dá para fazer com cada um, inclusive se pode abater a CBS a partir de 2027:
   1. Saldos no balancete e na ECD: contas de impostos a recuperar ou a compensar do ativo circulante e não circulante
      (PIS, Cofins, ICMS, IPI, IRPJ, CSLL, IRRF, retenções, INSS, ISS), com a evolução entre exercícios.
   2. Declarações: recibos e extratos de PER/DCOMP (PDF ou texto do e-CAC) e planilhas de controle de saldos, com o tipo
      de crédito, o valor pedido e a situação de cada pedido; saldos das EFD (1100/1500, E110, E520) e códigos de crédito
      já usados (M100/M500: alíquota básica, estoque de abertura, presumido da agroindústria…).
   3. Estoques por tipo (inventário em planilha, bloco H da EFD ou contas do balancete): revenda, matéria-prima, embalagem,
      em elaboração, acabados, uso e consumo; base do crédito presumido de CBS sobre o estoque de 1º/01/2027 (art. 381).
   4. Créditos presumidos: estoque de 2027 (9,25%), agroindústria (Lei 10.925, art. 8º: 60%, 50% ou 35% de 9,25%),
      estoque de abertura de quem passou ao lucro real (3,65%) e créditos presumidos de CBS/IBS a partir de 2027
      (compras de produtor rural e outros, LC 214/2025).
   5. Documentos obrigatórios para calcular e comprovar os créditos, com a situação de cada um.
   Os itens entram nos pontos de atenção, no plano de ação, no dossiê em PDF e na proposta por êxito.
   Regras de uso na CBS: saldos de PIS/Cofins (art. 378 da LC 214/2025 e IN RFB 2.355/2026); demais créditos federais
   não abatem a CBS (Parecer Cosit 23/2026); ICMS segue até 2032 e o saldo vira crédito contra o IBS (240 parcelas).
   Estimativas para triagem: conferir sempre a norma e os documentos antes do pedido. */
if (window.KT_RT && window.RT_BASE) (() => {
  const R_ = KT_RT, miP = v => R_.miP(v), pcs = R_.pcs, fmtD = d => d ? String(d).split("-").reverse().join("/") : "—";
  const ehSup = e => !!(e && e.nivel), dado = (e, k) => ehSup(e) ? e.rt?.[k] : e[k];
  const nrm = t => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const num = v => { let s = String(v ?? "").replace(/[R$\s]/g, ""); if (!s) return 0; const neg = /^\(.*\)$|^-/.test(s); s = s.replace(/[()-]/g, "");
    const lc = s.lastIndexOf(","), ld = s.lastIndexOf("."); if (lc > -1 && ld > -1) s = lc > ld ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, ""); else if (lc > -1) s = s.replace(/\./g, "").replace(",", "."); else if ((s.match(/\./g) || []).length > 1) s = s.replace(/\./g, "");
    const n = parseFloat(s); return isFinite(n) ? (neg ? -n : n) : 0; };
  const rc = e => dado(e, "rec") || {};

  /* ---------- tipos de crédito e o que fazer com cada um ---------- */
  const CBS = {sim:["Sim", "#2fbf71"], so:["Só CBS", "#2fbf71"], verificar:["Verificar", "#F5B14C"], nao:["Não", "#E5484D"], ibs:["IBS após 2032", "#7AA7FF"]};
  const TIPO = {
    pc:{n:"PIS e Cofins não cumulativos", cbs:"sim", uso:"Compensar com a CBS por pedido de utilização (PUC), por trimestre e por tributo, ou pedir ressarcimento; o saldo de 31/12/2026 precisa estar escriturado e com origem demonstrada", prazo:"5 anos; inventariar e escriturar até a EFD de dez/2026", base:"LC 214/2025, art. 378; IN RFB 2.355/2026"},
    pis:{n:"PIS a recuperar", cbs:"sim", alias:"pc"}, cofins:{n:"Cofins a recuperar", cbs:"sim", alias:"pc"},
    icms:{n:"ICMS (saldo credor)", cbs:"ibs", uso:"Usar contra o ICMS até 2032, transferir ou pedir ressarcimento pela regra do estado; o saldo de 31/12/2032, homologado, compensa o IBS em 240 parcelas corrigidas pelo IPCA", prazo:"até 2032 (pedido de homologação depois)", base:"EC 132/2023 (ADCT, art. 134); LC 214/2025 e LC 227/2026"},
    icmsst:{n:"ICMS-ST a ressarcir", cbs:"nao", uso:"Ressarcimento ou complemento pela legislação do estado (Tema 201 do STF: base presumida maior que a real)", prazo:"5 anos; a ST acaba com o ICMS em 2033", base:"Legislação estadual; STF Tema 201"},
    ciap:{n:"ICMS do ativo (CIAP)", cbs:"ibs", uso:"Apropriar 1/48 por mês até a extinção do ICMS; parcelas restantes entram no saldo homologado", prazo:"até 2032", base:"LC 87/1996, art. 20, § 5º; ADCT, art. 134"},
    ipi:{n:"IPI (saldo credor)", cbs:"nao", uso:"Ressarcimento ou compensação com tributos federais por PER/DCOMP; não abate a CBS", prazo:"5 anos", base:"Lei 9.779/1999, art. 11; Lei 9.430/1996, art. 74; Parecer Cosit 23/2026"},
    irpj:{n:"IRPJ (saldo negativo ou estimativas)", cbs:"nao", uso:"Restituição ou compensação com tributos federais por PER/DCOMP", prazo:"5 anos do fim do exercício", base:"Lei 9.430/1996, arts. 6º e 74; Parecer Cosit 23/2026"},
    csll:{n:"CSLL (saldo negativo ou estimativas)", cbs:"nao", uso:"Restituição ou compensação com tributos federais por PER/DCOMP", prazo:"5 anos do fim do exercício", base:"Lei 9.430/1996, art. 74; Parecer Cosit 23/2026"},
    irrf:{n:"IRRF e retenções (CSRF)", cbs:"nao", uso:"Deduzir no IRPJ/CSLL ou compor saldo negativo e compensar por PER/DCOMP", prazo:"5 anos", base:"Lei 9.430/1996, art. 74; Lei 10.833/2003, art. 36"},
    inss:{n:"INSS e contribuições previdenciárias", cbs:"nao", uso:"Compensação na DCTFWeb ou restituição por PER/DCOMP Web (retenção de 11%, pagamento a maior)", prazo:"5 anos", base:"Lei 8.212/1991, art. 89; IN RFB 2.055/2021"},
    iss:{n:"ISS a recuperar", cbs:"nao", uso:"Restituição ou compensação pelo município; o ISS acaba em 2033", prazo:"5 anos", base:"CTN, arts. 165 e 168; legislação municipal"},
    cbsibs:{n:"CBS e IBS a recuperar", cbs:"sim", uso:"Saldo do regime novo: compensar na apuração assistida ou pedir ressarcimento", prazo:"conforme LC 214/2025, art. 39", base:"LC 214/2025, arts. 39 e 47"},
    das:{n:"Simples Nacional (DAS pago a maior)", cbs:"nao", uso:"Retificar o PGDAS-D dos meses do período segregando a receita de produtos monofásicos ou com ICMS-ST e pedir a restituição no Portal do Simples (ou compensar nos DAS seguintes)", prazo:"5 anos de cada DAS", base:"LC 123/2006, art. 18, § 4º-A; Resolução CGSN 140/2018, art. 25"},
    outros:{n:"Outros tributos a recuperar", cbs:"verificar", uso:"Pedir a composição da conta e identificar o tributo", prazo:"5 anos", base:"—"}};
  const TRIB = tp => ({pc:"PIS e Cofins", pis:"PIS e Cofins", cofins:"PIS e Cofins", icms:"ICMS", icmsst:"ICMS", ciap:"ICMS", ipi:"IPI", irpj:"IRPJ", csll:"CSLL", irrf:"IRRF e retenções", inss:"INSS", iss:"ISS", cbsibs:"CBS e IBS (crédito presumido)", das:"Simples Nacional (DAS)"}[tp] || "Outros");
  const tipoConta = d => { const t = nrm(d);
    if (/\bcbs\b|\bibs\b/.test(t)) return "cbsibs";
    if (/ciap|icms.{0,20}(ativo|imobiliz)/.test(t)) return "ciap";
    if (/icms.{0,6}(st|subst)|substituicao tribut/.test(t)) return "icmsst";
    if (/icms/.test(t)) return "icms";
    if (/\bipi\b/.test(t)) return "ipi";
    if (/csrf|4[.,]65|pis.{0,4}cofins.{0,4}csll.{0,10}ret|retid|\birrf\b|fonte|aplicac.*financ/.test(t)) return "irrf";
    if (/pis.{0,6}cofins|cofins.{0,6}pis/.test(t)) return "pc";
    if (/cofins/.test(t)) return "cofins";
    if (/\bpis\b|pasep/.test(t)) return "pis";
    if (/csll|contribuicao social/.test(t)) return "csll";
    if (/irpj|imposto de renda|\bir\b|saldo negativo/.test(t)) return "irpj";
    if (/inss|previdenc|\bcpp\b|\bcprb\b/.test(t)) return "inss";
    if (/\biss\b|issqn/.test(t)) return "iss";
    return "outros"; };
  /* tipos de estoque (nomes das contas, TIPO_ITEM do registro 0200 da EFD ou coluna do inventário) */
  const EST = {rev:["Mercadorias para revenda", 1], mp:["Matéria-prima e insumos", 1], emb:["Embalagens", 1], elab:["Produtos em elaboração", 1], acab:["Produtos acabados", 1], cons:["Uso e consumo / almoxarifado", 0], transito:["Em trânsito e importação em andamento", 1], outros:["Outros estoques", 0]};
  const tipoEst = d => { const t = nrm(d);
    if (/transito|importac.{0,10}andamento|adiantamento/.test(t)) return "transito";
    if (/almoxarifado|uso e consumo|material de consumo|manutenc|reposic|expediente|limpeza/.test(t)) return "cons";
    if (/embalage/.test(t)) return "emb";
    if (/elabora|em processo|semiacabad|semi-acabad/.test(t)) return "elab";
    if (/acabad|produtos? (prontos|fabricados)|subproduto/.test(t)) return "acab";
    if (/materia.?prima|insumo|intermediar|material (direto|de produc)/.test(t)) return "mp";
    if (/mercadoria|revenda/.test(t)) return "rev";
    return "outros"; };
  const H_TIPO = {"00":"rev", "01":"mp", "02":"emb", "03":"elab", "04":"acab", "05":"acab", "06":"mp", "07":"cons", "10":"mp"};

  /* contas do balancete (ECD ou planilha): impostos a recuperar e estoques. Guarda só as contas analíticas relevantes */
  function contas(L){ const imp = [], est = []; (L || []).forEach(c => { const [cod, d, v0, g0] = c, g = g0 || (window.KT_DD ? KT_DD.classifica(cod, d) : ""), v = Math.round(+v0 || 0);
      const dg = String(cod || "").replace(/\D/g, ""), lp = (dg[0] === "1" && dg[1] === "2") || /longo prazo|nao circulante/.test(nrm(d));
      if (dg[0] === "1" && g !== "estoques" && (g === "impRec" || /a recuperar|a compensar|saldo negativo|a restituir|\birrf\b|\bcsrf\b|retid|retenc/.test(nrm(d))) && v > 0) imp.push({cod, d:String(d).slice(0, 70), v, t:tipoConta(d), lp});
      else if (g === "estoques" && v > 0) est.push({cod, d:String(d).slice(0, 70), v, t:tipoEst(d)}); });
    return {imp:imp.slice(0, 80), est:est.slice(0, 60)}; }

  /* ---------- PER/DCOMP (recibo, extrato do e-CAC, despacho) ---------- */
  const RX_N = /\d{5}\.\d{5}\.\d{6}\.\d\.\d\.\d{2}-\d{4}/g;
  const tipoCred = t => /saldo negativo.{0,10}irpj|irpj/.test(t) ? "irpj" : /saldo negativo.{0,10}csll|csll/.test(t) ? "csll" : /pis.{0,12}(nao.cumulativ|exporta|mercado interno)|cofins.{0,12}(nao.cumulativ|exporta|mercado interno)|pis\/pasep|cofins/.test(t) ? "pc" : /\bipi\b/.test(t) ? "ipi" : /previdenci|inss|contribuic.{0,5}social.{0,20}(folha|patronal)/.test(t) ? "inss" : /reintegra/.test(t) ? "outros" : /irrf|retenc|retido/.test(t) ? "irrf" : "outros";
  function lerPerdcomp(nome, txt){ const t0 = String(txt || ""), t = nrm(t0); if (!/per\/?dcomp|pedido de (restituicao|ressarcimento)|declaracao de compensacao|tipo de credito/.test(t)) return [];
    const idx = []; let m; RX_N.lastIndex = 0; while ((m = RX_N.exec(t0))){ if (!idx.some(i => i.n === m[0])) idx.push({n:m[0], i:m.index}); }
    const blocos = idx.length ? idx.map((b, k) => ({n:b.n, s:t.slice(b.i, k + 1 < idx.length ? idx[k + 1].i : b.i + 6000)})) : [{n:"", s:t}];
    const val = (s, re) => { const x = s.match(re); return x ? num(x[x.length - 1]) : 0; };
    return blocos.map(b => { const s = b.s;
      const doc = /declaracao de compensacao|\bdcomp\b/.test(s) ? "Compensação" : /ressarcimento/.test(s) ? "Ressarcimento" : /restituicao/.test(s) ? "Restituição" : /cancelamento/.test(s) ? "Cancelamento" : "Pedido";
      const tc = (s.match(/tipo de credito[:\s]*([^\n]{3,90})/) || [])[1] || s.slice(0, 600);
      const vCred = val(s, /(credito original na data d[ae] (transmissao|entrega)|valor (original )?do credito|valor do credito original|total do credito)[^\d]{0,40}([\d.]+,\d{2})/), vPed = val(s, /(valor do pedido|valor pedido|valor (a|do) (restituir|ressarcir))[^\d]{0,40}([\d.]+,\d{2})/), vDeb = val(s, /(total dos debitos( compensados)?( neste documento)?|valor total dos debitos|debitos compensados)[^\d]{0,40}([\d.]+,\d{2})/);
      const per = (s.match(/periodo de apuracao[^\d]{0,30}(\d{1,2}[º°o]?\s*trimestre\s*(de|\/)\s*\d{4}|\d{2}\/\d{2}\/\d{4}|\d{2}\/\d{4}|\d{4})/) || s.match(/exercicio[^\d]{0,20}(\d{4})/) || [])[1] || "";
      const dt = (s.match(/data (de|da) (transmissao|entrega)[^\d]{0,20}(\d{2}\/\d{2}\/\d{4})/) || [])[3] || "";
      const sit = /nao homologad/.test(s) ? "não homologada" : /homologad/.test(s) ? "homologada" : /indeferid/.test(s) ? "indeferido" : /deferid/.test(s) ? "deferido" : /cancelad/.test(s) ? "cancelado" : /em analise|em processamento|aguardando|em discussao|manifestacao de inconformidade/.test(s) ? "em análise" : "transmitido";
      return {num:b.n, doc, tipo:tipoCred(nrm(tc)), tc:String(tc).replace(/\s+/g, " ").trim().slice(0, 80), vCred, vPed:vPed || (doc !== "Compensação" ? vCred : 0), vDeb, per:String(per).slice(0, 20), dt, sit, arq:String(nome).slice(0, 60)}; }).filter(p => p.num || p.vCred || p.vPed || p.vDeb); }
  function juntarPerd(old, novos){ const M = new Map(); [...(old || []), ...(novos || [])].forEach(p => { const k = p.num || `${p.arq}|${p.tipo}|${p.vCred}|${p.per}`; M.set(k, {...(M.get(k) || {}), ...p}); }); return [...M.values()].slice(-150); }

  /* ---------- planilhas: inventário de estoques e controle de PER/DCOMP ---------- */
  function planilha(nome, rows){ const R = (rows || []).map(r => (r || []).map(c => String(c ?? "").trim())), n0 = nrm(nome);
    const hi = R.slice(0, 15).findIndex(r => r.filter(Boolean).length >= 3); if (hi < 0) return null; const H = R[hi].map(nrm), col = re => H.findIndex(h => re.test(h));
    const cPer = col(/per.?dcomp|numero do (pedido|per)|n.? do per/), cCred = col(/tipo de credito|credito/);
    if (cPer > -1 && cCred > -1){ const cV = col(/valor.*(credito|original)|credito original|valor do pedido|valor/), cS = col(/situac|status/), cD = col(/data|transmiss/), cP = col(/periodo|competencia|exercicio/), cDb = col(/debito|compensad/);
      const L = R.slice(hi + 1).filter(r => r[cPer] || r[cCred]).map(r => { const s = nrm(r[cS] || ""); return {num:r[cPer] || "", doc:/comp/.test(nrm(r[cPer] + " " + (r[col(/tipo de documento|documento/)] || ""))) ? "Compensação" : "Pedido", tipo:tipoCred(nrm(r[cCred])), tc:String(r[cCred]).slice(0, 80), vCred:num(r[cV]), vPed:num(r[cV]), vDeb:cDb > -1 ? num(r[cDb]) : 0, per:r[cP] || "", dt:r[cD] || "",
        sit:/nao homolog/.test(s) ? "não homologada" : /homolog/.test(s) ? "homologada" : /indefer/.test(s) ? "indeferido" : /defer/.test(s) ? "deferido" : /cancel/.test(s) ? "cancelado" : /analise|aguard|process/.test(s) ? "em análise" : "transmitido", arq:String(nome).slice(0, 60)}; });
      return L.length ? {perd:L} : null; }
    const cDesc = col(/descri|produto|item|mercadoria/), cVal = (() => { const a = col(/valor total|custo total|total|saldo/); return a > -1 ? a : col(/valor|custo/); })(), cTp = col(/^tipo|tipo de (item|estoque)|classifica|grupo|categoria/);
    if (!(/estoque|invent/.test(n0) || H.some(h => /estoque|invent/.test(h))) || cDesc < 0 || cVal < 0) return null;
    const cNcm = col(/ncm/), cMono = col(/monofas|subst|\bst\b|regime|tributac|credito|aliquota zero|isento/), cImp = col(/origem|importad/);
    const inv = {n:0, tot:0, por:{}, mono:0, zero:0, imp:0, fonte:String(nome).slice(0, 60), em:new Date().toISOString().slice(0, 10)};
    R.slice(hi + 1).forEach(r => { const v = num(r[cVal]); if (!(v > 0) || !r[cDesc] || /^total/i.test(r[cDesc])) return; const tp = cTp > -1 ? (H_TIPO[String(r[cTp]).padStart(2, "0")] || tipoEst(r[cTp])) : tipoEst(r[cDesc]);
      inv.n++; inv.tot += v; inv.por[tp] = (inv.por[tp] || 0) + v; const fl = nrm(cMono > -1 ? r[cMono] : "");
      if (/monofas|subst|\bst\b|cumulativ/.test(fl)) inv.mono += v; else if (/zero|isent|suspen|nao incid/.test(fl)) inv.zero += v;
      if (cImp > -1 && /import|estrangeir|\b[1-8]\b/.test(nrm(r[cImp]))) inv.imp += v; void cNcm; });
    return inv.n ? {inv} : null; }

  /* ---------- análise ---------- */
  function analisar(x){ const e = x.e, R = x.R || R_.simular(e), p = R.p || {}, reg = p.reg || R_.regimeDe(e), real = /real/i.test(reg), simples = /simples/i.test(reg), C = rc(e);
    const E = ehSup(e) ? {...e, fiscal:e.rt?.fiscal} : e, F = E.fiscal || null, ap = F?.apur || {}, meses = Math.max(1, Object.keys(F?.meses || {}).length), fa = 12 / meses;
    let X = null; try{ X = F ? KT_RTF.apuracao(E, dado(e, "p") || {}) : null; }catch(er){}
    const ct = dado(e, "contabil"), Pr = (ct?.periodos?.length ? ct.periodos : ct ? [ct] : []).filter(c => c.rec), ult = Pr[Pr.length - 1], ant = Pr[Pr.length - 2];
    const PD = dado(e, "perdcomp") || [], INV = dado(e, "recInv") || null, H = ap.estH || null, docs = dado(e, "docs") || [];
    const L = [], add = o => L.push({prop:true, conf:"estimado", ...o, ...(TIPO[o.tp] ? {cbs:o.cbs || TIPO[o.tp].cbs, uso:o.uso || TIPO[o.tp].uso, prazo:o.prazo || TIPO[o.tp].prazo, base:o.base || TIPO[o.tp].base} : {})});
    /* 1. saldos no balancete (por tipo), cruzados com SPED e premissas */
    const porT = {}, porTa = {}; (ult?.rec?.imp || []).forEach(c => { const k = TIPO[c.t]?.alias || c.t; (porT[k] = porT[k] || {v:0, lp:0, cods:[]}); porT[k].v += c.v; if (c.lp) porT[k].lp += c.v; porT[k].cods.push(c.cod); });
    (ant?.rec?.imp || []).forEach(c => { const k = TIPO[c.t]?.alias || c.t; porTa[k] = (porTa[k] || 0) + c.v; });
    const sped = {pc:(ap.pisSaldo || 0) + (ap.cofSaldo || 0), icms:ap.icmsSaldo || 0, ipi:ap.ipiSaldo || 0}, prem = {pc:+p.saldoPc || 0, icms:+p.saldoIcms || 0};
    const tipos = [...new Set([...Object.keys(porT), ...Object.keys(sped).filter(k => sped[k] > 0), ...Object.keys(prem).filter(k => prem[k] > 0)])];
    tipos.forEach(k => { const b = porT[k]?.v || 0, s = sped[k] || 0, q = prem[k] || 0, v = Math.max(b, s, q); if (!(v > 0)) return;
      const fontes = [b > 0 && `balancete ${ult?.ano || ""} (${miP(b)}${porT[k].lp ? `, ${miP(porT[k].lp)} no não circulante` : ""}; conta ${porT[k].cods.slice(0, 3).join(", ")})`, s > 0 && `EFD (${miP(s)})`, q > 0 && `premissa (${miP(q)})`].filter(Boolean).join(" · ");
      const va = porTa[k], ev = b > 0 && va > 0 ? (b - va) / va : null, pcPres = k === "pc" && !real && !simples;
      add({id:"sld_" + k, grupo:"Saldo já registrado", tp:k, t:`${pcPres ? "PIS e Cofins a recuperar" : TIPO[k]?.n || k}: saldo de ${miP(v)}`, v, fonte:fontes, conf:b > 0 || s > 0 ? "apurado" : "informado", ...(pcPres ? {cbs:"verificar", uso:"No lucro presumido não há crédito não cumulativo: o saldo deve ser retenção ou pagamento a maior. Pedir a composição; restituição ou compensação com tributos federais por PER/DCOMP"} : {}), nota:ev != null ? `${ev >= 0 ? "cresceu" : "caiu"} ${pcs(Math.abs(ev), 0)} sobre ${ant.ano}${ev > .2 ? ": crédito acumulando, sem uso" : ""}` : (porT[k]?.lp > 0 ? "parte no não circulante: sem expectativa de uso no curto prazo" : "")}); });
    /* 2. PER/DCOMP */
    const pdAt = PD.filter(d => !/cancel/.test(d.sit)), emAn = pdAt.filter(d => /analise|transmitido/.test(nrm(d.sit)) && d.doc !== "Compensação"), naoH = pdAt.filter(d => /nao homolog|indefer/.test(nrm(d.sit)));
    const porTp = G => Object.entries(G.reduce((a, d) => ((a[d.tipo] = a[d.tipo] || []).push(d), a), {}));
    porTp(emAn).forEach(([tp, G]) => add({id:"pd_analise_" + tp, grupo:"Pedidos já feitos (PER/DCOMP)", tp, pd:G, t:`${TIPO[tp]?.n || tp}: ${G.length} pedido(s) de restituição ou ressarcimento aguardando análise`, v:G.reduce((a, d) => a + (d.vPed || d.vCred || 0), 0), fonte:"PER/DCOMP importados", conf:"apurado", cbs:tp === "pc" ? "verificar" : "nao", uso:"Acompanhar no e-CAC; após 360 dias sem decisão cabe medida para exigir a análise (Lei 11.457/2007, art. 24); créditos de PIS/Cofins podem migrar para a CBS (art. 378)", prazo:"acompanhar até o pagamento", base:"Lei 9.430/1996, art. 74; Lei 11.457/2007, art. 24", nota:"valor a receber; conferir se já saiu do saldo do balancete para não contar duas vezes"}));
    porTp(naoH).forEach(([tp, G]) => add({id:"pd_naoh_" + tp, grupo:"Pedidos já feitos (PER/DCOMP)", tp, pd:G, t:`${TIPO[tp]?.n || tp}: ${G.length} compensação(ões) ou pedido(s) não homologado(s) ou indeferido(s)`, v:G.reduce((a, d) => a + (d.vDeb || d.vPed || d.vCred || 0), 0), fonte:"PER/DCOMP importados", conf:"apurado", prop:false, cbs:"nao", uso:"Risco: débito compensado volta a ser cobrado com juros. Avaliar manifestação de inconformidade (30 dias da ciência) e refazer a base do crédito", prazo:"30 dias da ciência do despacho", base:"Lei 9.430/1996, art. 74, §§ 7º a 9º"}));
    const semPed = Object.keys(porT).filter(k => ["pc", "ipi", "irpj", "csll", "irrf", "inss"].includes(k) && porT[k].v > 0 && !pdAt.some(d => d.tipo === k));
    /* 3. créditos não aproveitados (documentos fiscais) */
    (X?.ops || []).filter(o => o.nivel === "oportunidade" && o.v > 0 && ["tema69", "semCredPc", "ciap"].includes(o.id)).forEach(o => add({id:"op_" + o.id, grupo:"Crédito não aproveitado", tp:o.id === "ciap" ? "ciap" : "pc", t:o.t, v:o.v, fonte:"XML e EFD importados (estimativa de 5 anos)", conf:"estimado",
      ...(o.id === "tema69" ? {cbs:"nao", uso:"Pagamento a maior (indébito): retificar e pedir restituição ou compensar com tributos federais por PER/DCOMP, com a decisão do Tema 69 (a partir de 15/03/2017 para quem não tinha ação)", base:"STF Tema 69 (RE 574.706); Lei 9.430/1996, art. 74"} : o.id === "semCredPc" ? {cbs:"sim", uso:"Apropriar extemporaneamente na EFD Contribuições (retificação) até dez/2026 para entrar no saldo de PIS/Cofins que compensa a CBS", base:"STJ REsp 1.221.170 (insumo); LC 214/2025, art. 378"} : {})}));
    /* 3b. produtos por NCM: monofásicos, alíquota zero e ICMS-ST */
    let N = null; try{ N = F && window.KT_RTNCM ? KT_RTNCM.analisar(F, {simples, real, fa, rbt12:p.rb || (F.vend?.rb || 0) * fa}) : null; }catch(er){ console.error(er); }
    (N?.I || []).forEach(o => add({conf:"estimado", ...o, ncmComp:o.comp}));
    /* 4. estoques e crédito presumido de CBS sobre o estoque de 1º/01/2027 */
    const estB = {}; (ult?.rec?.est || []).forEach(c => { estB[c.t] = (estB[c.t] || 0) + c.v; });
    const estH = H ? Object.entries(H.por || {}).reduce((a, [k, v]) => { const t = H_TIPO[k] || "outros"; a[t] = (a[t] || 0) + v; return a; }, {}) : null;
    const est = INV?.por || estH || estB, fonteEst = INV ? `inventário (${INV.fonte})` : estH ? `bloco H da EFD (${fmtD(H.dt)})` : Object.keys(estB).length ? `balancete ${ult?.ano || ""}` : "";
    const totEst = Object.values(est).reduce((a, v) => a + v, 0), eleg = Object.entries(est).filter(([k]) => EST[k]?.[1]).reduce((a, [, v]) => a + v, 0);
    const pZero = Math.min(1, Math.max(0, num(C.pctZero ?? (INV && INV.tot ? INV.zero / INV.tot * 100 : 0)) / 100)), pMono = Math.min(1, Math.max(0, num(C.pctMono ?? (INV && INV.tot ? INV.mono / INV.tot * 100 : N?.pctMono ? N.pctMono * 100 : 0)) / 100));
    let baseEst = 0, hip = ""; if (!simples && totEst > 0){ if (!real){ baseEst = INV && C.pctZero == null ? Math.max(0, eleg - (INV.zero || 0)) : eleg * (1 - pZero); hip = "regime cumulativo (lucro presumido) em 31/12/2026: o estoque não gerou crédito de PIS/Cofins"; } else if (pMono > 0){ baseEst = eleg * pMono; hip = "bens monofásicos ou com substituição tributária de PIS/Cofins em estoque"; } }
    if (C.cumMix && real && totEst > 0){ const pm = Math.min(1, num(C.pctCum) / 100); if (pm > 0){ baseEst += eleg * pm * (1 - pMono); hip = [hip, "atividades no regime cumulativo e no não cumulativo (parcela sem crédito)"].filter(Boolean).join("; "); } }
    if (baseEst > 0) add({id:"pres_est", grupo:"Crédito presumido", tp:"cbsibs", t:`Crédito presumido de CBS sobre o estoque de 1º/01/2027: 9,25% de ${miP(baseEst)}`, v:baseEst * .0925, fonte:fonteEst, conf:INV ? "apurado" : "estimado", cbs:"so", uso:`Inventariar em 31/12/2026 item a item (custo de aquisição, NCM e origem), excluir alíquota zero, isenção, suspensão, uso e consumo, ativo e bens usados; apropriar até 30/06/2027 e usar em 12 parcelas mensais só contra a CBS (sem ressarcimento). Hipótese: ${hip}. Importados: o PIS/Cofins-Importação pago`, prazo:"apropriar até 30/06/2027", base:"LC 214/2025, art. 381; Decreto 12.955/2026, arts. 605 a 611"});
    /* agroindústria (Lei 10.925, art. 8º) */
    const pf = (ap.compraPF || 0) * fa, agP = num(C.agroPct ?? (pf > 0 && /agro|alim/.test(String(p.seg?.id || p.seg || "")) ? 35 : 0)) / 100, jaAgro = (ap.credCod || {})["06"] > 0;
    if (pf > 0 && agP > 0 && real && !jaAgro) add({id:"pres_agro", grupo:"Crédito presumido", tp:"pc", t:`Crédito presumido da agroindústria: ${pcs(agP, 0)} de 9,25% sobre compras de pessoa física (${miP(pf)} por ano, 5 anos)`, v:pf * .0925 * agP * 5, fonte:"XML de compras com produtor pessoa física", cbs:"verificar", uso:"Revisar os produtos (capítulos da NCM do art. 8º) e o percentual (60% origem animal, 50% soja e derivados, 35% demais); retificar a EFD Contribuições (código 106) até dez/2026. O saldo compensa só PIS/Cofins, salvo as exceções de ressarcimento: confirmar se entra no saldo do art. 378", prazo:"5 anos; escriturar até dez/2026", base:"Lei 10.925/2004, arts. 8º e 9º-A"});
    if (jaAgro) add({id:"pres_agro_ja", grupo:"Crédito presumido", tp:"pc", t:`Já usa crédito presumido da agroindústria: ${miP((ap.credCod || {})["06"] * fa)} por ano (EFD, código 106)`, v:0, prop:false, conf:"apurado", cbs:"verificar", uso:"Conferir percentuais por produto e se há saldo acumulado a levar para a CBS", prazo:"até dez/2026", base:"Lei 10.925/2004, art. 8º"});
    /* estoque de abertura (passou do lucro presumido para o real) */
    if (C.abertura && real && num(C.estAbertura) > 0 && !((ap.credCod || {})["04"] > 0)) add({id:"pres_abert", grupo:"Crédito presumido", tp:"pc", t:`Estoque de abertura na entrada no lucro real (${C.anoAbertura || "ano a informar"}): 3,65% de ${miP(num(C.estAbertura))}`, v:num(C.estAbertura) * .0365, fonte:"premissa da aba", conf:"informado", cbs:"sim", uso:"Crédito de 3% (Cofins) e 0,65% (PIS) sobre o estoque na data da mudança, em 12 parcelas; se não foi aproveitado e está nos 5 anos, escriturar extemporaneamente até dez/2026", prazo:"5 anos da mudança de regime", base:"Lei 10.833/2003, art. 12; Lei 10.637/2002, art. 11"});
    /* créditos presumidos de CBS/IBS a partir de 2027 (compras de produtor rural não contribuinte e outros) */
    if (pf > 0 && !simples) add({id:"pres_cbs27", grupo:"Crédito presumido", tp:"cbsibs", t:`Compras de pessoa física: ${miP(pf)} por ano podem gerar crédito presumido de CBS/IBS a partir de 2027`, v:num(C.pctPres27) > 0 ? pf * num(C.pctPres27) / 100 : 0, prop:false, fonte:"XML de compras", conf:num(C.pctPres27) > 0 ? "estimado" : "indicativo", cbs:"sim", uso:"Produtor rural e integrado não contribuintes, transportador autônomo, resíduos sólidos e bens móveis usados geram crédito presumido no regime regular. Percentuais fixados pelo Ministério da Fazenda: informar abaixo para estimar", prazo:"a partir de 2027 (CBS)", base:"LC 214/2025, arts. 168 a 171"});
    /* 5. transição do ICMS (sem valor novo: aviso) */
    if (ap.ciap > 0) add({id:"ciap_tr", grupo:"Transição 2027–2033", tp:"ciap", t:`CIAP em uso: ${miP(ap.ciap * fa)} por ano de ICMS do ativo`, v:0, prop:false, conf:"apurado"});
    /* tributo e origem/composição de cada crédito */
    const COD = {"01":"alíquota básica", "02":"alíquotas diferenciadas", "03":"alíquota por unidade", "04":"estoque de abertura", "05":"embalagens para revenda", "06":"presumido da agroindústria", "07":"outros presumidos", "08":"importação", "09":"atividade imobiliária", "99":"outros"};
    const ORI = {"1":"receita tributada no mercado interno", "2":"receita não tributada no mercado interno", "3":"exportação"};
    const codTxt = c => { const d = String(c || "").padStart(3, "0"); return `${d} · ${COD[d.slice(1)] || "outros"} · ${ORI[d[0]] || ""}`; };
    const chkC = id => (F?.chk || {})[id] || {n:0, v:0, ex:[]};
    const contasDe = k => (ult?.rec?.imp || []).filter(c => (TIPO[c.t]?.alias || c.t) === k);
    L.forEach(o => { const k = TIPO[o.tp]?.alias || o.tp, C2 = o.ncmComp ? [...o.ncmComp] : []; o.trib = TRIB(o.tp); const lin = (origem, doc, ref, v, obs) => C2.push({origem, doc, ref:ref || "", v:v ?? null, obs:obs || ""});
      if (/^sld_/.test(o.id)){ contasDe(k).forEach(c => lin(`Balancete ${ult?.ano || ""}`, `conta ${c.cod} · ${c.d}`, c.lp ? "não circulante" : "circulante", c.v));
        (ant?.rec?.imp || []).filter(c => (TIPO[c.t]?.alias || c.t) === k).forEach(c => lin(`Balancete ${ant.ano} (comparação)`, `conta ${c.cod} · ${c.d}`, c.lp ? "não circulante" : "circulante", c.v, "exercício anterior, não somado"));
        if (k === "pc"){ (ap.sldPc || []).forEach(r => lin(`EFD Contribuições (${r.t === "PIS" ? "1100" : "1500"})`, `${r.t} · crédito ${codTxt(r.cod)}`, `apurado em ${String(r.per || "").replace(/^(\d{2})(\d{4})$/, "$1/$2")}`, r.v, "saldo disponível no fim do período"));
          if (!(ap.sldPc || []).length && sped.pc > 0){ lin("EFD Contribuições (1100)", "PIS", "saldo final", ap.pisSaldo || 0); lin("EFD Contribuições (1500)", "Cofins", "saldo final", ap.cofSaldo || 0); } }
        if (k === "icms"){ Object.entries(ap.icmsMes || {}).sort().slice(-12).forEach(([m, v]) => lin("EFD ICMS/IPI (E110)", "saldo credor a transportar", m.split("-").reverse().join("/"), v, "evolução mensal, não somado")); if (!ap.icmsMes && sped.icms > 0) lin("EFD ICMS/IPI (E110)", "saldo credor a transportar", "último período", sped.icms); }
        if (k === "ipi"){ Object.entries(ap.ipiMes || {}).sort().slice(-12).forEach(([m, v]) => lin("EFD ICMS/IPI (E520)", "saldo credor de IPI", m.split("-").reverse().join("/"), v, "evolução mensal, não somado")); if (!ap.ipiMes && sped.ipi > 0) lin("EFD ICMS/IPI (E520)", "saldo credor de IPI", "último período", sped.ipi); }
        if (prem[k] > 0) lin("Premissa informada", k === "pc" ? "saldo de PIS/Cofins (R$ mi)" : "saldo credor de ICMS (R$ mi)", "aba Premissas", prem[k]);
        lin("Valor adotado", "maior valor entre balancete, EFD e premissa (sem somar fontes)", "", o.v); }
      else if (o.pd) o.pd.forEach(d => lin(`PER/DCOMP · ${d.doc}`, `${d.num || "sem número"} · ${TIPO[d.tipo]?.n || d.tc}`, `${d.per ? "período " + d.per : ""}${d.dt ? " · transmitido em " + d.dt : ""} · ${d.sit}`, /naoh/.test(o.id) ? (d.vDeb || d.vPed || d.vCred) : (d.vPed || d.vCred), d.vDeb ? `débitos compensados ${miP(d.vDeb)}` : ""));
      else if (o.id === "op_tema69" || o.id === "op_semCredPc"){ const c = chkC(o.id.slice(3)); lin(o.id === "op_tema69" ? "XML de venda" : "EFD Contribuições (C170) e XML de compra", o.id === "op_tema69" ? "ICMS destacado incluído na base do PIS/Cofins" : "compras de insumo, energia ou frete com CST sem crédito (70 a 75)", `${c.n} item(ns) em ${meses} mês(es)`, c.v, "base no período importado");
        lin("Cálculo", `base × ${fa.toFixed(2).replace(".", ",")} (anualização) × 9,25% × 5 anos`, "", c.v * fa * .0925 * 5); (c.ex || []).forEach(t => lin("Exemplo", t, "", null)); }
      else if (o.id === "op_ciap"){ lin("XML de compra", "ICMS destacado em compras de ativo (CFOP 1551/2551)", `${meses} mês(es)`, ap.ativoIcmsXml || 0); lin("EFD ICMS/IPI (G110)", "sem controle de CIAP", "", null); lin("Cálculo", `ICMS × ${fa.toFixed(2).replace(".", ",")} (anualização)`, "", o.v); }
      else if (o.id === "pres_est"){ Object.entries(est).sort((a, b) => b[1] - a[1]).forEach(([t, v]) => lin(fonteEst || "Estoque", EST[t]?.[0] || t, EST[t]?.[1] ? "elegível" : "excluído", v)); if (INV?.zero) lin("Exclusão", "alíquota zero, isenção ou suspensão de PIS/Cofins", "inventário", -INV.zero); if (INV?.mono && real) lin("Monofásicos ou ST", "parcela sem crédito no lucro real", "inventário", INV.mono); else if (real && C.pctMono == null && N?.pctMono > 0) lin("Compras por NCM", `monofásicos = ${pcs(N.pctMono, 0)} das compras de mercadoria e insumo (${miP(N.compMono)} de ${miP(N.compT)})`, "percentual aplicado ao estoque elegível", null, "sugestão automática; informe o percentual do inventário para substituir");
        lin("Base do crédito", hip, "", baseEst); lin("Cálculo", "base × 9,25% (art. 381, § 3º, I)", "12 parcelas mensais de " + miP(baseEst * .0925 / 12), baseEst * .0925); }
      else if (o.id === "pres_agro"){ lin("XML de compra", "compras de pessoa física (produtor rural)", `${miP(ap.compraPF || 0)} em ${meses} mês(es)`, ap.compraPF || 0); lin("Cálculo", `compras anualizadas ${miP(pf)} × 9,25% × ${pcs(agP, 0)} × 5 anos`, `alíquota presumida ${(9.25 * agP).toFixed(4).replace(".", ",")}%`, o.v); }
      else if (o.id === "pres_agro_ja"){ Object.entries(ap.credCod || {}).forEach(([c, v]) => lin("EFD Contribuições (M100/M500)", `crédito ${codTxt("1" + c)}`, `${meses} mês(es)`, v)); }
      else if (o.id === "pres_abert"){ lin("Premissa informada", `estoque na entrada no lucro real (${C.anoAbertura || "ano a informar"})`, "", num(C.estAbertura)); lin("Cálculo", "estoque × 3,65% (Cofins 3% + PIS 0,65%)", "12 parcelas", o.v); }
      else if (o.id === "pres_cbs27"){ lin("XML de compra", "compras de pessoa física", "por ano", pf); lin("Cálculo", num(C.pctPres27) > 0 ? `× ${C.pctPres27}% (percentual informado)` : "percentual a definir pelo Ministério da Fazenda", "", o.v || null); }
      else if (o.id === "ciap_tr") lin("EFD ICMS/IPI (G110)", "parcelas de ICMS do ativo apropriadas", `${meses} mês(es)`, ap.ciap);
      o.comp = C2; });
    const tot = L.filter(o => o.prop).reduce((a, o) => a + (o.v || 0), 0), cbsV = L.filter(o => o.prop && ["sim", "so"].includes(o.cbs)).reduce((a, o) => a + (o.v || 0), 0);
    return {L, tot, cbsV, Pr, ult, PD, pdAt, emAn, naoH, semPed, N, pMono, INV, H, est, fonteEst, totEst, eleg, baseEst, pf, real, simples, reg, docs:docsSit(x, {F, ap, Pr, PD, INV, H, docs}), C}; }

  /* ---------- documentos obrigatórios para calcular os créditos ---------- */
  const DOCS = [
    ["efd_contrib", "EFD Contribuições dos últimos 60 meses", "essencial", "saldos de PIS/Cofins (1100/1500), códigos de crédito (M100/M500) e CST das compras: base do saldo que vai para a CBS"],
    ["efd_icms", "EFD ICMS/IPI dos últimos 60 meses, com o bloco H (inventário) e o E520", "essencial", "saldo credor de ICMS e de IPI, CIAP e estoque por tipo de item"],
    ["contabil", "ECD ou balancetes analíticos dos últimos 5 exercícios", "essencial", "contas de impostos a recuperar (circulante e não circulante) e estoques por tipo"],
    ["perdcomp", "Recibos, extratos e despachos de PER/DCOMP (e-CAC) dos últimos 5 anos", "essencial", "o que já foi pedido ou compensado, a situação e o saldo disponível"],
    ["inventario", "Inventário de estoques em 31/12/2026 por item (NCM, tipo, custo de aquisição, fornecedor e tributação de PIS/Cofins)", "essencial", "crédito presumido de CBS sobre o estoque (art. 381): base, exclusões e hipótese"],
    ["xml_compras", "XML das notas de compra (NF-e, CT-e e NFS-e) dos últimos 5 anos", "importante", "créditos não aproveitados, compras de pessoa física e de produtor rural"],
    ["ecf", "ECF com LALUR/LACS e fichas de saldo negativo", "importante", "saldo negativo de IRPJ e CSLL e retenções"],
    ["dctf", "DCTF, DCTFWeb e comprovantes de pagamento (DARF)", "importante", "pagamentos a maior e débitos que podem ser compensados"],
    ["icms_doc", "Livro de apuração do ICMS, controle de CIAP e pedidos de transferência ou ressarcimento", "importante", "saldo credor de ICMS homologável e ICMS-ST a ressarcir"],
    ["processos", "Ações judiciais e processos administrativos (Tema 69, insumos, contribuições previdenciárias)", "importante", "trânsito em julgado e habilitação do crédito antes da compensação"],
    ["retencoes", "Informes de retenções (IRRF, CSRF, INSS 11%) dos clientes", "complementar", "retenções não deduzidas"],
    ["insumos", "Descrição do processo produtivo ou laudo de insumos", "complementar", "conceito de insumo (essencialidade e relevância) para créditos de PIS/Cofins"]];
  const REL = {essencial:"var(--bad,#E5484D)", importante:"var(--warn,#F5B14C)", complementar:"var(--glow,#7AA7FF)"};
  function docsSit(x, o){ const st = rc(x.e).docs || {}, arqs = (o.F?.arquivos || []).map(a => a.tipo || ""), cats = new Set((o.docs || []).map(d => d.cat)), nomes = (o.docs || []).map(d => nrm(d.nome)).join(" | ");
    const auto = {efd_contrib:arqs.some(a => /Contrib/.test(a)) || cats.has("efd_contrib") ? `${arqs.filter(a => /Contrib/.test(a)).length || 1} arquivo(s)` : "",
      efd_icms:arqs.some(a => /ICMS\/IPI/.test(a)) || cats.has("efd_icms") ? `${arqs.filter(a => /ICMS\/IPI/.test(a)).length || 1} arquivo(s)${o.H ? " · com inventário" : ""}` : "",
      contabil:o.Pr.length ? `${o.Pr.length} exercício(s): ${o.Pr.map(c => c.ano).join(", ")}` : "", perdcomp:o.PD.length ? `${o.PD.length} pedido(s)` : cats.has("saldos") ? "recebido" : "",
      inventario:o.INV ? `${o.INV.n} itens` : o.H ? `bloco H (${fmtD(o.H.dt)})` : cats.has("inventario") ? "recebido" : "", xml_compras:(o.F?.docs || 0) > 0 ? `${o.F.docs} documento(s)` : "",
      ecf:cats.has("ecf") ? "recebida" : "", dctf:/dctf|darf/.test(nomes) ? "recebido" : "", icms_doc:o.ap.ciap > 0 || /ciap|apuracao.*icms|livro/.test(nomes) ? "recebido" : "", processos:/processo|acao|sentenca|acordao|mandado/.test(nomes) ? "recebido" : "", retencoes:/retenc|informe/.test(nomes) ? "recebido" : "", insumos:/laudo|processo produtivo|insumo/.test(nomes) ? "recebido" : ""};
    return DOCS.map(([id, n, rel, para]) => ({id, n, rel, para, auto:auto[id] || "", st:st[id] || (auto[id] ? "ok" : "pend")})); }

  /* ---------- tela ---------- */
  const inp = (a, v, ph, ed, tipo = "text", w = "") => `<input type="${tipo}" ${tipo === "number" ? 'step="any"' : ""} ${a} value="${esc(v ?? "")}" placeholder="${esc(ph || "")}" ${ed} style="${w}">`;
  const kp = (l, v, s, cor) => `<div class="dd-k"><span>${l}</span><b${cor ? ` style="color:${cor}"` : ""}>${v}</b>${s ? `<small>${s}</small>` : ""}</div>`;
  const tag = k => `<span style="font-size:11.5px;font-weight:800;color:${CBS[k]?.[1] || "#5A6578"}">${CBS[k]?.[0] || "—"}</span>`;
  /* visão sintética por tributo; cada tributo abre os créditos e cada crédito abre a origem e a composição */
  const ORD_T = ["PIS e Cofins", "Simples Nacional (DAS)", "ICMS", "IPI", "IRPJ", "CSLL", "IRRF e retenções", "INSS", "ISS", "CBS e IBS (crédito presumido)", "Outros"];
  const porTrib = A => ORD_T.map(t => { const I = A.L.filter(o => o.trib === t); if (!I.length) return null; const v = I.filter(o => o.prop).reduce((a, o) => a + (o.v || 0), 0), risco = I.filter(o => !o.prop).reduce((a, o) => a + (o.v || 0), 0);
    const cb = [...new Set(I.filter(o => o.v > 0 || o.prop).map(o => o.cbs))]; return {t, I, v, risco, cbs:cb.length === 1 ? cb[0] : cb.includes("sim") || cb.includes("so") ? "verificar" : cb[0]}; }).filter(Boolean);
  function vComp(o){ return o.comp?.length ? `<div class="tbl" style="margin-top:6px"><table><thead><tr><th>Origem</th><th>Documento ou registro</th><th>Referência</th><th class="dd-num">Valor</th><th>Observação</th></tr></thead><tbody>${o.comp.map(c => `<tr style="${/^(Valor adotado|Cálculo|Base do crédito)/.test(c.origem) ? "font-weight:700" : ""}"><td style="font-size:11.5px;white-space:nowrap">${esc(c.origem)}</td><td style="font-size:11.5px">${esc(c.doc)}</td><td style="font-size:11.5px">${esc(c.ref)}</td><td class="dd-num" style="font-size:11.5px">${c.v == null ? "—" : miP(c.v)}</td><td style="font-size:11px" class="sub">${esc(c.obs)}</td></tr>`).join("")}</tbody></table></div>` : `<p class="sub" style="margin:4px 0;font-size:11.5px">Sem detalhamento: ${esc(o.fonte || "")}</p>`; }
  function vSintese(A){ const T = porTrib(A);
    return `<div><b style="font-size:13.5px">Créditos por tributo</b> <span class="sub" style="font-size:11.5px">· clique no tributo para ver os créditos e em cada crédito para ver a origem e a composição</span>
      <div style="display:flex;flex-direction:column;gap:6px;margin-top:6px">${T.map(g => `<details class="card" style="padding:0" data-rec-trib="${esc(g.t)}"><summary style="cursor:pointer;display:grid;grid-template-columns:minmax(140px,1.4fr) minmax(90px,.8fr) minmax(110px,.9fr) minmax(0,2fr);gap:10px;align-items:center;padding:10px 12px">
          <b style="font-size:13.5px">${esc(g.t)}</b><b class="dd-num" style="font-size:14px">${g.v > 0 ? miP(g.v) : "—"}</b><span>${tag(g.cbs)} <span class="sub" style="font-size:10.5px">na CBS</span></span>
          <span class="sub" style="margin:0;font-size:11.5px">${g.I.map(o => `${esc(o.grupo)}${o.v > 0 ? " " + miP(o.v) : ""}${o.prop ? "" : /naoh/.test(o.id) ? " (risco)" : " (informativo)"}`).join(" · ")}</span></summary>
        <div style="padding:0 12px 12px;display:flex;flex-direction:column;gap:8px">${g.I.map(o => `<details style="border-top:1px solid var(--line);padding-top:8px"><summary style="cursor:pointer;display:flex;gap:10px;justify-content:space-between;flex-wrap:wrap;align-items:baseline"><span style="font-size:12.5px"><b>${esc(o.t)}</b> <span class="sub" style="font-size:11px">· ${esc(o.grupo)} · ${esc(o.conf || "")}${o.nota ? " · " + esc(o.nota) : ""}</span></span><span style="display:flex;gap:10px;align-items:baseline"><b class="dd-num">${o.v > 0 ? miP(o.v) : "—"}</b>${tag(o.cbs)}<span class="sub" style="font-size:11px">origem e composição ▾</span></span></summary>
            ${vComp(o)}<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;margin-top:6px;font-size:11.5px"><div><b>Como usar:</b> ${esc(o.uso || "")}</div><div><b>Prazo:</b> ${esc(o.prazo || "")}</div><div><b>Base legal:</b> ${esc(o.base || "")}</div></div></details>`).join("")}</div></details>`).join("")}
        <div style="display:grid;grid-template-columns:minmax(140px,1.4fr) minmax(90px,.8fr) minmax(110px,.9fr) minmax(0,2fr);gap:10px;padding:6px 12px;font-size:13.5px"><b>Total</b><b class="dd-num">${miP(A.tot)}</b><span class="sub" style="font-size:11.5px">${miP(A.cbsV)} abatem a CBS</span><span></span></div></div></div>`; }
  /* produtos por NCM que geram crédito ou restituição */
  const fNcm = k => String(k).replace(/^(\d{4})(\d{2})(\d{2})$/, "$1.$2.$3");
  function vNcm(A){ const N = A.N; if (!N) return "";
    const L = N.L, clsN = x => x.r ? x.r.n : "ICMS por substituição tributária";
    return `<details class="card" style="padding:12px" ${L.length ? "open" : ""}><summary style="cursor:pointer;font-weight:800;font-size:14px">Produtos por NCM que geram crédito ou restituição (${L.length})</summary>
      ${L.length ? `<div class="dd-kpis" style="margin-top:8px">${kp("Vendas de monofásicos", miP(N.tot.mono), "PIS/Cofins concentrados no fabricante")}${kp("Vendas com alíquota zero", miP(N.tot.zero), "PIS/Cofins")}${kp("Vendas com ICMS-ST", miP(N.tot.st), N.tot.stC ? `ST paga nas compras ${miP(N.tot.stC)}` : "ICMS já recolhido antes")}${kp("Estimativa de 5 anos", miP(L.reduce((a, x) => a + x.est, 0)), A.simples ? `DAS efetivo ${pcs(N.das?.ef || 0, 2)}` : "PIS/Cofins pagos a maior", "var(--ok,#2fbf71)")}</div>
        <div class="tbl" style="margin-top:6px"><table><thead><tr><th>NCM e produto</th><th>Classe e base legal</th><th class="dd-num">Vendas</th><th class="dd-num">PIS/Cofins nas vendas</th><th class="dd-num">Compras</th><th class="dd-num">ICMS-ST nas compras</th><th class="dd-num">Estimativa 5 anos</th><th>Hipótese</th></tr></thead><tbody>
        ${L.slice(0, 80).map(x => `<tr><td style="font-size:12px"><b>${fNcm(x.ncm)}</b><div class="sub" style="font-size:11px">${esc(x.d || "—")}</div></td><td style="font-size:11.5px">${esc(clsN(x))}${x.st && x.r ? " · ICMS-ST" : ""}<div class="sub" style="font-size:10.5px">${esc(x.r ? x.r.lei : "legislação estadual")}</div></td>
          <td class="dd-num">${x.vend ? miP(x.vend) : "—"}</td><td class="dd-num" style="${x.pcV > 0 && x.cls !== "st" ? "color:#E5484D;font-weight:700" : ""}">${x.pcV ? miP(x.pcV) : "—"}</td><td class="dd-num">${x.comp ? miP(x.comp) : "—"}</td><td class="dd-num">${x.stC ? miP(x.stC) : "—"}</td><td class="dd-num"><b>${x.est > 0 ? miP(x.est) : "—"}</b></td><td style="font-size:11.5px">${esc(x.hip || "")}</td></tr>`).join("")}</tbody></table></div>
        <p class="sub" style="margin:4px 0 0;font-size:11.5px">Classificação por prefixo de NCM para triagem (monofásicos: Leis 10.147/2000, 10.485/2002, 9.718/1998 e 13.097/2015; alíquota zero: Lei 10.925/2004). Conferir a especificação de cada produto, as exceções e a legislação do estado (ICMS-ST) antes do pedido. A partir de 2027 o PIS e a Cofins acabam: o monofásico vira CBS normal, e o estoque desses produtos em 31/12/2026 entra no crédito presumido de CBS (art. 381 da LC 214/2025).</p>`
        : `<p class="sub" style="margin:6px 0;font-size:12px">Nenhum produto monofásico, com alíquota zero ou com ICMS-ST identificado. Importe os XML de venda e de compra (ou a EFD ICMS/IPI com o registro 0200 e o C170): o sistema separa os produtos pelo NCM.</p>`}</details>`; }
  function vFicha(x, ed){ const e = x.e, A = analisar(x), C = A.C, hon = (+((dado(e, "p") || {}).recHon) || 20) / 100, pend = A.docs.filter(d => d.st === "pend"), pendE = pend.filter(d => d.rel === "essencial");
    return `<div class="card" style="display:flex;flex-direction:column;gap:12px">
      <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:flex-end"><div><div class="eyebrow">Créditos tributários · o que a empresa tem e o que fazer com cada um</div><h3 style="margin:2px 0 0">Recuperação de créditos de ${esc(e.nome || "")}</h3></div>
        <div style="display:flex;gap:6px;flex-wrap:wrap"><label class="btn sm" style="cursor:pointer">Importar documentos<input type="file" id="rec-imp" multiple accept=".txt,.xml,.zip,.pdf,.xlsx,.csv,.docx" hidden ${ed}></label><button type="button" class="btn sm" id="rec-xlsx">Excel</button><button type="button" class="btn sm primary" id="rec-prop">Proposta por êxito (PDF)</button></div></div>
      <span class="sub" id="rec-prog" style="margin:0;font-size:12px">Importe SPED, ECD ou balancete, recibos de PER/DCOMP e o inventário de estoques: a análise é refeita sozinha. Regime: <b>${esc(A.reg || "não informado")}</b>.</span>
      <div class="dd-kpis">${kp("Créditos identificados", A.tot > 0 ? miP(A.tot) : "R$ 0", `${A.L.filter(o => o.prop && o.v > 0).length} item(ns)`)}${kp("Podem abater a CBS", A.cbsV > 0 ? miP(A.cbsV) : "R$ 0", "saldo de PIS/Cofins e presumidos", "var(--ok,#2fbf71)")}${kp("Honorários por êxito", miP(A.tot * hon), `${pcs(hon, 0)} do recuperado`)}${kp("Documentos pendentes", `${pend.length} de ${A.docs.length}`, pendE.length ? `${pendE.length} essencial(is)` : "essenciais recebidos", pendE.length ? "var(--bad,#E5484D)" : "")}</div>
      ${A.L.length ? vSintese(A)
        : `<div class="empty">Nenhum crédito identificado ainda. Importe acima a EFD Contribuições, a EFD ICMS/IPI, a ECD ou o balancete e os recibos de PER/DCOMP.</div>`}
      ${A.semPed.length ? `<div class="card" style="padding:10px;border-left:3px solid #F5B14C;font-size:12.5px"><b>Saldo parado sem pedido:</b> ${A.semPed.map(k => TIPO[k].n).join(", ")} aparecem no balancete sem PER/DCOMP correspondente. Verificar se há pedido não importado ou se o crédito está sem uso.</div>` : ""}
      <details class="card" style="padding:12px" ${A.PD.length ? "open" : ""}><summary style="cursor:pointer;font-weight:800;font-size:14px">PER/DCOMP importados (${A.PD.length})</summary>
        ${A.PD.length ? `<div class="tbl"><table><thead><tr><th>Número</th><th>Documento</th><th>Crédito</th><th>Período</th><th>Transmissão</th><th class="dd-num">Crédito</th><th class="dd-num">Débitos compensados</th><th>Situação</th></tr></thead><tbody>${A.PD.map(d => `<tr><td style="font-size:11px">${esc(d.num || "—")}</td><td style="font-size:12px">${esc(d.doc)}</td><td style="font-size:11.5px">${esc(TIPO[d.tipo]?.n || d.tc)}</td><td style="font-size:11.5px">${esc(d.per || "")}</td><td style="font-size:11.5px">${esc(d.dt || "")}</td><td class="dd-num">${d.vCred || d.vPed ? miP(d.vCred || d.vPed) : "—"}</td><td class="dd-num">${d.vDeb ? miP(d.vDeb) : "—"}</td><td style="font-size:12px;font-weight:700;color:${/nao homolog|indefer/.test(nrm(d.sit)) ? "#E5484D" : /homolog|defer/.test(d.sit) ? "#2fbf71" : "#F5B14C"}">${esc(d.sit)}</td></tr>`).join("")}</tbody></table></div>`
          : `<p class="sub" style="margin:6px 0;font-size:12px">Importe os recibos ou o extrato de PER/DCOMP do e-CAC (PDF ou texto) ou uma planilha com número, tipo de crédito, valor e situação.</p>`}</details>
      ${vNcm(A)}
      <details class="card" style="padding:12px" open><summary style="cursor:pointer;font-weight:800;font-size:14px">Estoques por tipo ${A.fonteEst ? `· ${esc(A.fonteEst)}` : ""}</summary>
        ${A.totEst > 0 ? `<div class="tbl"><table><thead><tr><th>Tipo</th><th class="dd-num">Valor</th><th class="dd-num">%</th><th>Entra no crédito de 2027?</th></tr></thead><tbody>${Object.entries(A.est).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<tr><td style="font-size:12.5px">${esc(EST[k]?.[0] || k)}</td><td class="dd-num">${miP(v)}</td><td class="dd-num">${pcs(v / A.totEst, 0)}</td><td style="font-size:12px">${EST[k]?.[1] ? "sim, se a hipótese se aplica" : "não (uso e consumo ou sem identificação)"}</td></tr>`).join("")}</tbody></table></div>
          <p class="sub" style="margin:4px 0 0;font-size:11.5px">Estoque elegível: ${miP(A.eleg)}. Base do crédito presumido calculada: ${miP(A.baseEst)}${A.baseEst > 0 ? ` (crédito de ${miP(A.baseEst * .0925)})` : A.real ? ". No lucro real só entra o estoque sem crédito de PIS/Cofins (monofásicos, substituição tributária ou atividade no regime cumulativo): informe o percentual abaixo." : ""}</p>`
          : `<p class="sub" style="margin:6px 0;font-size:12px">Sem estoque identificado. Importe o inventário em planilha (item, tipo, NCM, custo, tributação), a EFD ICMS/IPI com o bloco H ou o balancete com as contas de estoque.</p>`}
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;margin-top:8px;font-size:12px">
          <label>Estoque monofásico ou com ST de PIS/Cofins (%)${inp('data-rec="pctMono"', C.pctMono ?? "", A.INV?.tot ? String(Math.round(A.INV.mono / A.INV.tot * 100)) : A.N?.pctMono ? String(Math.round(A.N.pctMono * 100)) : "0", ed, "number", "width:100%")}${!A.INV?.tot && A.N?.pctMono ? `<span class="sub" style="font-size:10.5px">sugestão pelas compras por NCM: ${pcs(A.N.pctMono, 0)}</span>` : ""}</label>
          <label>Estoque com alíquota zero, isenção ou suspensão (%)${inp('data-rec="pctZero"', C.pctZero ?? "", A.INV?.tot ? String(Math.round(A.INV.zero / A.INV.tot * 100)) : "0", ed, "number", "width:100%")}</label>
          <label><input type="checkbox" data-recb="cumMix" ${C.cumMix ? "checked" : ""} ${ed}> Atividades nos regimes cumulativo e não cumulativo · parcela cumulativa (%)${inp('data-rec="pctCum"', C.pctCum ?? "", "0", ed, "number", "width:100%")}</label></div></details>
      <details class="card" style="padding:12px"><summary style="cursor:pointer;font-weight:800;font-size:14px">Alíquotas presumidas e premissas</summary>
        <p class="sub" style="margin:6px 0;font-size:12px">Alíquota cheia do crédito de PIS/Cofins: 9,25% (1,65% + 7,6%). Presumidas: agroindústria 60% (5,55%), 50% (4,625%) ou 35% (3,2375%) de 9,25%; estoque de abertura 3,65% (3% + 0,65%); estoque de 2027 na CBS 9,25%. ${A.pf > 0 ? `Compras de pessoa física identificadas nos XML: ${miP(A.pf)} por ano.` : "Nenhuma compra de pessoa física identificada nos XML."}</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;font-size:12px">
          <label>Agroindústria: percentual do crédito presumido<select data-rec="agroPct" ${ed} style="width:100%">${[["", "automático"], ["0", "não se aplica"], ["60", "60% (origem animal)"], ["50", "50% (soja e derivados)"], ["35", "35% (demais)"]].map(([v, n]) => `<option value="${v}" ${String(C.agroPct ?? "") === v ? "selected" : ""}>${n}</option>`).join("")}</select></label>
          <label><input type="checkbox" data-recb="abertura" ${C.abertura ? "checked" : ""} ${ed}> Passou do lucro presumido para o real nos últimos 5 anos · ano${inp('data-rec="anoAbertura"', C.anoAbertura ?? "", "2023", ed, "number", "width:100%")}</label>
          <label>Estoque na data da mudança (R$)${inp('data-rec="estAbertura"', C.estAbertura ?? "", "0", ed, "number", "width:100%")}</label>
          <label>Crédito presumido de CBS/IBS de 2027 sobre compras de PF (%)${inp('data-rec="pctPres27"', C.pctPres27 ?? "", "a definir", ed, "number", "width:100%")}</label></div></details>
      <details class="card" style="padding:12px" ${pendE.length ? "open" : ""}><summary style="cursor:pointer;font-weight:800;font-size:14px">Documentos obrigatórios para calcular os créditos (${A.docs.length - pend.length} de ${A.docs.length})</summary>
        <div class="tbl"><table><thead><tr><th>Documento</th><th>Relevância</th><th>Para que serve</th><th>Recebido</th><th>Situação</th></tr></thead><tbody>${A.docs.map(d => `<tr><td style="font-size:12.5px"><b>${esc(d.n)}</b></td><td style="font-size:11.5px;font-weight:700;color:${REL[d.rel]}">${d.rel}</td><td style="font-size:11.5px">${esc(d.para)}</td><td style="font-size:11.5px">${esc(d.auto || "—")}</td>
          <td><select data-recdoc="${d.id}" ${ed} style="font-weight:700;color:${d.st === "ok" ? "#2fbf71" : d.st === "na" ? "#5A6578" : "#E5484D"}">${[["pend", "Pendente"], ["ok", "Recebido"], ["na", "Não se aplica"]].map(([v, n]) => `<option value="${v}" ${d.st === v ? "selected" : ""}>${n}</option>`).join("")}</select></td></tr>`).join("")}</tbody></table></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" class="btn sm primary" id="rec-plano" ${ed}>Incluir pendências no plano de ação</button></div></details>
      <p class="sub" style="margin:0;font-size:11.5px">Uso na CBS: só os saldos de PIS/Cofins (art. 378 da LC 214/2025, por PUC) e os créditos presumidos da CBS; IRPJ, CSLL, IPI, retenções e INSS não abatem a CBS (Parecer Cosit 23/2026); o ICMS segue até 2032 e o saldo homologado compensa o IBS em 240 parcelas. Valores estimados pelos documentos importados: conferir a norma e os documentos antes de cada pedido.</p></div>`; }

  function bindFicha(h, x, salvar){ const e = x.e, V = () => ({...rc(e)}), put = o => salvar({rec:{...V(), ...o}});
    $$("[data-rec]", h).forEach(i => i.onchange = () => put({[i.dataset.rec]:i.value}));
    $$("[data-recb]", h).forEach(i => i.onchange = () => put({[i.dataset.recb]:i.checked}));
    $$("[data-recdoc]", h).forEach(i => i.onchange = () => put({docs:{...(V().docs || {}), [i.dataset.recdoc]:i.value}}));
    const im = $("#rec-imp", h), pg = $("#rec-prog", h); if (im) im.onchange = async () => { const fs = [...im.files]; if (!fs.length || !window.KT_RTDOC) return;
      try{ const r = await KT_RTDOC.processar(fs, x, t => { if (pg) pg.textContent = t; }); await salvar(r.patch); toast(`${r.n} documento(s) analisado(s): recuperação atualizada`, 6000); }catch(er){ console.error(er); toast("Não foi possível ler: " + (er.message || "erro")); } };
    const xl = $("#rec-xlsx", h); if (xl) xl.onclick = () => xlsx(x).catch(er => { console.error(er); toast("Não foi possível gerar a planilha"); });
    const pb = $("#rec-prop", h); if (pb) pb.onclick = () => (window.KT_RTMAIS ? KT_RTMAIS.propostaRec(x) : Promise.reject(new Error("indisponível"))).catch(er => { console.error(er); toast("Não foi possível gerar"); });
    const pl = $("#rec-plano", h); if (pl) pl.onclick = () => { const atual = dado(e, "plano") || [], novos = tarefas(x).filter(t => !atual.some(a => a.txt === t.txt)); salvar({plano:[...atual, ...novos]}).then(() => toast(`${novos.length} ação(ões) incluída(s) no plano`)); }; }

  /* Excel: créditos, PER/DCOMP, estoques e documentos */
  async function xlsx(x){ const A = analisar(x), nome = x.e.nome || "empresa", T = v => ({v, s:"t"}), Hd = v => ({v, s:"h"}), cbsN = k => CBS[k]?.[0] || "";
    const L1 = [[T("Recuperação de créditos tributários")], [`${nome} · regime ${A.reg || "—"} · valores em R$`], [], ["Tributo", "Grupo", "Crédito", "Valor (R$)", "Abate a CBS?", "Como usar", "Prazo", "Base legal", "Fonte", "Confiabilidade"].map(Hd),
      ...A.L.map(o => [o.trib, o.grupo, o.t, Math.round(o.v || 0), cbsN(o.cbs), o.uso || "", o.prazo || "", o.base || "", o.fonte || "", o.conf || ""]), [], ["", "", "Total (itens da proposta)", Math.round(A.tot)], ["", "", "Que podem abater a CBS", Math.round(A.cbsV)]];
    const L5 = [[T("Origem e composição de cada crédito")], [], ["Tributo", "Crédito", "Origem", "Documento ou registro", "Referência", "Valor (R$)", "Observação"].map(Hd), ...A.L.flatMap(o => (o.comp || []).map(c => [o.trib, o.t, c.origem, c.doc, c.ref, c.v == null ? "" : Math.round(c.v), c.obs]))];
    const L2 = [[T("PER/DCOMP importados")], [], ["Número", "Documento", "Tipo de crédito", "Período", "Transmissão", "Crédito (R$)", "Débitos compensados (R$)", "Situação", "Arquivo"].map(Hd), ...A.PD.map(d => [d.num, d.doc, TIPO[d.tipo]?.n || d.tc, d.per, d.dt, Math.round(d.vCred || d.vPed || 0), Math.round(d.vDeb || 0), d.sit, d.arq])];
    const L3 = [[T("Estoques por tipo")], [A.fonteEst || "sem estoque identificado"], [], ["Tipo", "Valor (R$)", "Entra no crédito de 2027"].map(Hd), ...Object.entries(A.est).map(([k, v]) => [EST[k]?.[0] || k, Math.round(v), EST[k]?.[1] ? "sim, se a hipótese se aplica" : "não"]), [], ["Base do crédito presumido (R$)", Math.round(A.baseEst)], ["Crédito presumido 9,25% (R$)", Math.round(A.baseEst * .0925)]];
    const L6 = [[T("Produtos por NCM que geram crédito ou restituição")], ["Classificação por NCM para triagem; conferir a lei de cada produto."], [], ["NCM", "Produto", "Classe", "Base legal", "Vendas (R$)", "PIS/Cofins nas vendas (R$)", "Compras (R$)", "ICMS-ST nas compras (R$)", "Estimativa 5 anos (R$)", "Hipótese"].map(Hd),
      ...(A.N?.L || []).map(x => [fNcm(x.ncm), x.d, x.r ? x.r.n : "ICMS por substituição tributária", x.r ? x.r.lei : "legislação estadual", Math.round(x.vend), Math.round(x.pcV), Math.round(x.comp), Math.round(x.stC), Math.round(x.est), x.hip])];
    const L4 = [[T("Documentos obrigatórios")], [], ["Documento", "Relevância", "Para que serve", "Recebido", "Situação"].map(Hd), ...A.docs.map(d => [d.n, d.rel, d.para, d.auto || "", {pend:"Pendente", ok:"Recebido", na:"Não se aplica"}[d.st]])];
    await rptSave(KT_XLSX.gerar([{nome:"Créditos", larguras:[20, 22, 48, 16, 14, 60, 26, 36, 40, 14], linhas:L1, congela:[4, 0]}, {nome:"Composição", larguras:[20, 44, 30, 50, 26, 16, 34], linhas:L5, congela:[3, 0]}, {nome:"PER-DCOMP", larguras:[30, 14, 34, 14, 14, 16, 18, 16, 30], linhas:L2, congela:[3, 0]}, {nome:"Produtos NCM", larguras:[12, 40, 40, 44, 16, 18, 16, 18, 18, 70], linhas:L6, congela:[4, 0]}, {nome:"Estoques", larguras:[40, 18, 30], linhas:L3}, {nome:"Documentos", larguras:[60, 14, 60, 24, 14], linhas:L4, congela:[3, 0]}]),
      `Kinsey_recuperacao_creditos_${String(nome).replace(/[^\w]+/g, "_")}.xlsx`, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"); }

  /* proposta por êxito (usada pela aba e pela proposta do módulo de melhorias) */
  const paraProposta = x => { const A = analisar(x); return A.L.filter(o => o.prop && o.v > 0).map(o => ({item:o.t, v:o.v, prazo:o.prazo || "", base:`${o.base || ""}${o.cbs ? ` · abate a CBS: ${CBS[o.cbs]?.[0] || ""}` : ""}`})); };
  /* plano de ação */
  function tarefas(x){ const A = analisar(x), hoje = new Date().toISOString().slice(0, 10), T = [], add = (txt, prazo) => T.push({id:`rc${Date.now().toString(36)}${T.length}`, txt:`Recuperação · ${txt}`, area:"Recuperação de créditos", prazo:prazo < hoje ? hoje : prazo, resp:"", status:"aberta", aprov:null});
    A.docs.filter(d => d.st === "pend" && d.rel !== "complementar").forEach(d => add(`obter ${d.n}`, "2026-12-31"));
    if (A.totEst > 0 || !A.simples) add("inventariar o estoque em 31/12/2026 item a item (custo, NCM, tipo, tributação de PIS/Cofins) e apurar o crédito presumido de CBS", "2027-01-31");
    if (A.L.some(o => o.id === "sld_pc" || o.id === "op_semCredPc")) add("escriturar e demonstrar a origem do saldo de PIS/Cofins na EFD de dez/2026 para usar contra a CBS (PUC)", "2027-02-28");
    if (A.naoH.length) add("avaliar manifestação de inconformidade das compensações não homologadas", hoje);
    if (A.semPed.length) add(`pedir a composição e definir o uso de ${A.semPed.map(k => TIPO[k].n).join(", ")}`, "2027-01-31");
    if (A.L.some(o => o.id === "pres_est")) add("apropriar o crédito presumido de CBS sobre o estoque (12 parcelas, só CBS)", "2027-06-30");
    if (A.L.some(o => /^ncm_sn_/.test(o.id))) add("retificar o PGDAS-D dos últimos 5 anos segregando a receita de monofásicos e de ICMS-ST e pedir a restituição", "2027-02-28");
    if (A.L.some(o => o.id === "ncm_mono" || o.id === "ncm_zero" || o.id === "ncm_mono_dv")) add("corrigir o CST de PIS/Cofins dos produtos monofásicos e com alíquota zero no ERP e retificar EFD Contribuições e DCTF para pedir a restituição", "2027-01-31");
    if (A.L.some(o => o.id === "ncm_st")) add("apurar o ressarcimento de ICMS-ST item a item pela legislação do estado (vendas a outro estado e Tema 201)", "2027-03-31");
    return T; }
  /* pontos de atenção */
  function flags(x){ try{ const A = analisar(x), out = [], pendE = A.docs.filter(d => d.st === "pend" && d.rel === "essencial");
      if (A.tot > 0) out.push({lvl:"medio", t:`Recuperação de créditos: ${miP(A.tot)} identificados, ${miP(A.cbsV)} podem abater a CBS`, rec:"Ver a aba Recuperação: o que usar na CBS, o que pedir por PER/DCOMP e o que levar ao IBS"});
      if (A.naoH.length) out.push({lvl:"alto", t:`${A.naoH.length} compensação(ões) não homologada(s) ou pedido(s) indeferido(s)`, rec:"Prazo de 30 dias da ciência para a manifestação de inconformidade"});
      if (A.L.some(o => o.id === "pres_est")) out.push({lvl:"alto", t:`Crédito presumido de CBS sobre o estoque de 2027: ${miP(A.baseEst * .0925)}`, rec:"Inventário de 31/12/2026 item a item e apropriação até 30/06/2027"});
      const nI = A.L.filter(o => o.grupo === "Produtos por NCM" && o.prop && o.v > 0); if (nI.length) out.push({lvl:"alto", t:`Produtos por NCM: ${miP(nI.reduce((a, o) => a + o.v, 0))} de PIS/Cofins ou DAS pagos a maior (monofásicos, alíquota zero ou ICMS-ST)`, rec:"Ver a aba Recuperação, quadro Produtos por NCM: corrigir o cadastro fiscal e pedir a restituição dos últimos 5 anos"});
      if (A.semPed.length) out.push({lvl:"medio", t:`Saldo de ${A.semPed.map(k => TIPO[k].n).join(", ")} no balancete sem PER/DCOMP`, rec:"Verificar o uso do crédito antes que prescreva"});
      if (pendE.length && (A.tot > 0 || A.Pr.length)) out.push({lvl:"info", t:`Recuperação: ${pendE.length} documento(s) essencial(is) pendente(s)`, rec:pendE.slice(0, 3).map(d => d.n).join("; ")});
      return out; }catch(er){ console.warn(er); return []; } }
  /* dossiê em PDF */
  function secaoPdf(P, x, sec, tab, par){ const A = analisar(x); if (!A.L.length && !A.PD.length) return; sec("Recuperação de créditos tributários");
    par(`Créditos identificados: ${miP(A.tot)}, dos quais ${miP(A.cbsV)} podem abater a CBS a partir de 2027 (saldos de PIS/Cofins pelo art. 378 da LC 214/2025 e créditos presumidos da CBS). Demais créditos federais seguem por PER/DCOMP (Parecer Cosit 23/2026); o ICMS segue até 2032 e o saldo homologado compensa o IBS.`, {size:9});
    const TT = porTrib(A); if (TT.length) tab(P, ["Tributo", "Valor", "Abate a CBS?", "Composição"], TT.map(g => [g.t, g.v > 0 ? miP(g.v) : "—", CBS[g.cbs]?.[0] || "", g.I.map(o => `${o.grupo}${o.v > 0 ? " " + miP(o.v) : ""}`).join("; ")]), [.2, .14, .14, .52]);
    if (A.L.length) tab(P, ["Crédito", "Valor", "Abate a CBS?", "Prazo"], A.L.map(o => [o.t, o.v > 0 ? miP(o.v) : "—", CBS[o.cbs]?.[0] || "", o.prazo || ""]), [.5, .15, .13, .22]);
    const CC = A.L.flatMap(o => (o.comp || []).filter(c => c.v != null).map(c => [o.trib, c.origem, c.doc, miP(c.v)])); if (CC.length) tab(P, ["Tributo", "Origem", "Documento ou registro", "Valor"], CC.slice(0, 60), [.16, .24, .44, .16]);
    if (A.PD.length) tab(P, ["PER/DCOMP", "Crédito", "Valor", "Situação"], A.PD.slice(0, 30).map(d => [d.num || d.doc, TIPO[d.tipo]?.n || d.tc, miP(d.vCred || d.vPed || 0), d.sit]), [.34, .3, .16, .2]);
    const pd = A.docs.filter(d => d.st === "pend"); if (pd.length) par(`Documentos pendentes: ${pd.map(d => d.n).join("; ")}.`, {size:8.5}); }

  /* ---------- item próprio no menu da reforma, logo depois do Diagnóstico: carteira de créditos e análise por empresa ---------- */
  const emps = () => window.KT_RTC ? KT_RTC.empresas() : [];
  const cnpjDe = y => String(y.e?.doc || y.e?.cnpj || y.e?.rf?.cnpj || "");
  function carteira(){ return emps().map(y => { try{ const A = analisar(y); return {y, A, pendE:A.docs.filter(d => d.st === "pend" && d.rel === "essencial").length}; }catch(er){ console.warn(er); return null; } }).filter(Boolean)
      .sort((a, b) => b.A.tot - a.A.tot); }
  function vMenu(){ const L = carteira(), x = L.find(c => c.y.id === S.rtRecId)?.y || L.find(c => c.A.tot > 0)?.y || L[0]?.y || null, ed = Store.me?.canEdit === false ? "disabled" : "";
    const tot = L.reduce((a, c) => a + c.A.tot, 0), cbs = L.reduce((a, c) => a + c.A.cbsV, 0), comC = L.filter(c => c.A.tot > 0).length, naoH = L.reduce((a, c) => a + c.A.naoH.length, 0);
    const kp2 = (l, v, sb, cor) => `<div class="dd-k"><span>${l}</span><b${cor ? ` style="color:${cor}"` : ""}>${v}</b>${sb ? `<small>${sb}</small>` : ""}</div>`;
    return `<div class="card" style="display:flex;flex-direction:column;gap:12px"><div><div class="eyebrow">Recuperação de créditos · todas as empresas</div><h3 style="margin:2px 0 0">Carteira de créditos a recuperar</h3>
        <p class="sub" style="margin:4px 0 0;font-size:12.5px">Com os documentos de cada empresa (SPED, ECD ou balancete, PER/DCOMP e inventário), o sistema identifica os créditos, se abatem a CBS a partir de 2027 e o que fazer com cada um.</p></div>
      <div class="dd-kpis">${kp2("Créditos identificados", tot > 0 ? miP(tot) : "R$ 0", `${comC} de ${L.length} empresa(s) com crédito`)}${kp2("Podem abater a CBS", cbs > 0 ? miP(cbs) : "R$ 0", "saldos de PIS/Cofins e presumidos", "var(--ok,#2fbf71)")}${kp2("Compensações não homologadas", String(naoH), naoH ? "prazo de 30 dias da ciência" : "nenhuma", naoH ? "var(--bad,#E5484D)" : "")}</div>
      ${L.length ? `<div class="tbl"><table><thead><tr><th>Empresa</th><th>Regime</th><th class="dd-num">Créditos</th><th class="dd-num">Abatem a CBS</th><th class="dd-num">PER/DCOMP</th><th>Documentos essenciais</th><th></th></tr></thead><tbody>${L.map(c => `<tr style="${x && c.y.id === x.id ? "background:color-mix(in srgb,#2fbf71 10%,transparent)" : ""}"><td style="font-size:12.5px"><b>${esc(c.y.e.nome || "")}</b>${cnpjDe(c.y) ? `<div class="sub" style="margin:0;font-size:11px">${esc(cnpjDe(c.y))}</div>` : ""}</td><td style="font-size:12px">${esc(c.A.reg || "—")}</td><td class="dd-num">${c.A.tot > 0 ? miP(c.A.tot) : "—"}</td><td class="dd-num">${c.A.cbsV > 0 ? miP(c.A.cbsV) : "—"}</td><td class="dd-num">${c.A.PD.length || "—"}${c.A.naoH.length ? ` <span style="color:#E5484D;font-weight:700">(${c.A.naoH.length} não homol.)</span>` : ""}</td><td style="font-size:12px;font-weight:700;color:${c.pendE ? "#E5484D" : "#2fbf71"}">${c.pendE ? `${c.pendE} pendente(s)` : "completos"}</td><td><button type="button" class="btn sm" data-recm="${esc(c.y.id)}">Abrir</button></td></tr>`).join("")}</tbody></table></div>` : `<div class="empty">Cadastre uma empresa para analisar os créditos.</div>`}</div>
      ${x ? `<div id="recm-emp" style="margin-top:14px">${vFicha(x, ed)}</div>` : ""}`; }
  function bindMenu(h){ const L = emps(), x = L.find(y => y.id === S.rtRecId) || (carteira().find(c => c.A.tot > 0) || {}).y || L[0];
    $$("[data-recm]", h).forEach(b => b.onclick = () => { S.rtRecId = b.dataset.recm; renderView(); setTimeout(() => { const t = document.querySelector("#recm-emp"); if (t) t.scrollIntoView({behavior:"smooth", block:"start"}); }, 80); });
    const d = $("#recm-emp", h); if (x && d) bindFicha(d, x, patch => (window.KT_RTC?.salvarEmp ? KT_RTC.salvarEmp(x, patch) : Promise.resolve()).then(() => renderView())); }
  if (typeof EXT_VIEWS !== "undefined" && EXT_VIEWS.reforma){ const _v = EXT_VIEWS.reforma; EXT_VIEWS.reforma = function(){ const tab = S.rtTab; _v.apply(this, arguments); const h = $("#rtab"); if (!h) return; const tb = $(".dd-tabs", h); if (!tb) return;
    if (!$("[data-rt-tab=recuperacao]", tb)){ const b = document.createElement("button"); b.type = "button"; b.className = "fbtn"; b.dataset.rtTab = "recuperacao"; b.textContent = "Recuperação"; b.setAttribute("aria-pressed", String(tab === "recuperacao")); b.onclick = () => { S.rtTab = "recuperacao"; renderView(); };
      const o = $("[data-rt-tab=diagnostico]", tb); o ? o.after(b) : tb.appendChild(b); }
    if (tab === "recuperacao"){ const c = tb.nextElementSibling; if (c){ c.innerHTML = vMenu(); bindMenu(c); } } }; }

  { const _b = R_.bandeiras; R_.bandeiras = function(e, R){ const F = _b.apply(this, arguments); return [...F, ...flags({e, R})]; }; }
  window.KT_RTFICHA_EXTRA = {...(window.KT_RTFICHA_EXTRA || {}), recup:{n:"Recuperação", view:vFicha, bind:bindFicha}};
  window.KT_RTREC = {vMenu, carteira, TIPO, EST, DOCS, contas, lerPerdcomp, juntarPerd, planilha, analisar, paraProposta, tarefas, flags, secaoPdf, vFicha, xlsx, tipoConta, tipoEst};
})();
