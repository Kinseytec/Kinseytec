/* ================= REFORMA TRIBUTÁRIA · CAPITAL DE GIRO, EXTRATOS BANCÁRIOS E RELATÓRIO DE SPLIT PAYMENT =================
   Complementa a aba "7. Split payment (simulação)" da ficha:
   - Balanço e capital de giro: lê o balanço da ECD ou do balanço/balancete importado (clientes, estoques, fornecedores,
     tributos a recolher, caixa, dívida, PL) e calcula prazos médios (PMR, PME, PMP), necessidade de capital de giro (NCG)
     e o balanço de capital de giro projetado de 2025 a 2033 sem e com o split payment, com financiamento necessário,
     custo financeiro, dívida líquida, liquidez corrente e efeito no valor da empresa (valor presente pela taxa real do
     valuation). Os prazos do balanço passam a ser a premissa padrão do split (o consultor pode informar outro valor).
   - Extratos bancários (OFX ou CSV): classifica as entradas por meio de pagamento (Pix, cartão, boleto, TED/transferência,
     dinheiro), separa entradas não operacionais (resgates, empréstimos, transferências entre contas) e antecipações de
     recebíveis, testa a cobertura frente à receita e simula, mês a mês, o imposto que seria separado no pagamento.
     A participação dos meios alcançados e a antecipação viram premissas padrão do split.
   - Relatório específico de split payment em PDF, Excel (com fórmulas e a origem de cada número) e PowerPoint, na aba
     "Relatórios" da ficha.
   Split payment previsto na LC 214/2025 (arts. 31 a 35), com regras operacionais em regulamentação: tudo é simulação. */
if (window.KT_RTSP && window.RT_BASE && window.KT_RT) (() => {
  const B = RT_BASE, R_ = KT_RT, SP = KT_RTSP, mi = v => KT_DD.mi(v), miP = R_.miP, pcs = R_.pcs, fmD = v => Math.round(v).toLocaleString("pt-BR");
  const ehSup = e => !!(e && e.nivel), parP = e => (ehSup(e) ? e.rt?.p : e.p) || {}, ctDe = e => ehSup(e) ? e.rt?.contabil : e.contabil, exDe = e => ehSup(e) ? e.rt?.extratos : e.extratos;
  const nrm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();
  const div = (a, b) => b ? a / b : 0;
  const ANO_BASE = 2025;

  /* ---------- balanço ---------- */
  /* itens de capital de giro a partir do cálculo do balancete (KT_DD.calc) */
  function itens(K){ const G = K.G || {};
    return {clientes:(G.clientes || 0) + (G.pdd || 0), estoques:G.estoques || 0, outrosAC:(G.impRec || 0) + (G.outrosAC || 0), caixa:G.caixa || 0,
      fornecedores:G.fornecedores || 0, tribCP:G.tribCP || 0, outrosPC:(G.trab || 0) + (G.adiantCli || 0) + (G.outrosPC || 0), divBruta:K.divBruta || 0, parcTrib:G.parcTrib || 0, provisoes:G.provisoes || 0,
      AC:K.AC || 0, PC:K.PC || 0, AT:K.AT || 0, PL:K.PL || 0, recBruta:K.recBruta || 0, cpv:K.cpv || 0, pmr:K.pmr || 0, pme:K.pme || 0, pmp:K.pmp || 0, ncg:K.ncg || 0}; }
  function balDe(e){
    try{ if (ehSup(e) && KT_DD.temBal(e)){ const per = KT_DD.periodos(e).slice(-1)[0]; return {...itens(KT_DD.calc(e.dd.bal[per])), fonte:`balancete ${per.split("-").reverse().join("/")}`}; } }catch(x){}
    const ct = ctDe(e); if (ct?.bal && (ct.bal.AT > 0 || ct.bal.clientes > 0)) return {...ct.bal, fonte:`${ct.fonte}${ct.fim ? " " + String(ct.fim).slice(0, 4) : ""}`};
    return null; }
  /* projeção do capital de giro de 2025 (base) a 2033, sem e com o split payment, em moeda constante */
  function projetar(e, R){ R = R || R_.simular(e); const Sp = SP.calcular(e, R), P = Sp.P, b = balDe(e), rb = R.p.rb || b?.recBruta || 0, x = R.x || {wr:.09, w:.14, fonte:"padrão"};
    const cpvR = b && b.recBruta ? div(b.cpv, b.recBruta) : .6, cpv = rb * cpvR;
    const pmr = P.pmr, pme = b ? b.pme || 0 : 0, pmp = b ? b.pmp || 0 : 0;
    const trib = b && b.recBruta ? div(b.tribCP, b.recBruta) * rb : rb * .02, outAC = b && b.recBruta ? div(b.outrosAC, b.recBruta) * rb : 0, outPC = b && b.recBruta ? div(b.outrosPC, b.recBruta) * rb : 0;
    const caixa0 = b ? b.caixa : rb * .05, div0 = b ? b.divBruta : 0, AC0 = b && b.AC ? b.AC * div(rb, b.recBruta || rb) : null, PC0 = b && b.PC ? b.PC * div(rb, b.recBruta || rb) : null;
    const cli = rb * pmr / 365, est = cpv * pme / 365, forn = cpv * pmp / 365, ncg0 = cli + est + outAC - forn - trib - outPC;
    const anos = [ANO_BASE, ...B.ANOS].map((y, k) => { const a = Sp.anos.find(z => z.y === y), giro = a ? a.giro : 0, float = a ? a.float : 0, custo = a ? a.custo : 0;
      const tribCom = trib - Math.min(trib, Math.max(0, float));
      const ncgCom = ncg0 + giro, finan = Math.max(0, giro), dl = div0 - caixa0 + giro;
      const lcSem = AC0 != null && PC0 ? AC0 / PC0 : null, lcCom = AC0 != null && PC0 ? (AC0 - Math.max(0, giro)) / Math.max(1, PC0 - (trib - tribCom)) : null;
      return {y, base:k === 0, rb, cli, est, forn, trib, tribCom, outAC, outPC, ncgSem:ncg0, giro, ncgCom, finan, custo, dl0:div0 - caixa0, dl, lcSem, lcCom, ncgRec:div(ncgCom, rb), cicloSem:pmr + pme - pmp}; });
    anos.forEach((a, i) => { a.dNcg = i ? a.ncgCom - anos[i - 1].ncgCom : 0; });
    /* efeito no valor: investimento adicional em capital de giro a cada ano, descontado pela taxa real (moeda constante) */
    const vpGiro = anos.filter(a => !a.base).reduce((s, a) => s - a.dNcg / Math.pow(1 + x.wr, a.y - ANO_BASE), 0);
    const a33 = anos[anos.length - 1];
    return {e, R, Sp, P, b, rb, cpvR, pmr, pme, pmp, anos, a27:anos.find(a => a.y === 2027), a33, vpGiro, dEVtot:R.dEV + vpGiro, x, fonteBal:b ? b.fonte : "parâmetros do perfil (sem balanço importado)"}; }

  /* ---------- extratos bancários ---------- */
  const MEIOS = [["pix", "Pix"], ["cartao", "Cartão (adquirentes)"], ["boleto", "Boleto / cobrança"], ["ted", "TED, DOC e transferências"], ["dinheiro", "Dinheiro e cheque"], ["outros", "Outras entradas"]];
  const ALCANCADOS = ["pix", "cartao", "boleto", "ted"];
  /* partes relacionadas: raiz do CNPJ da empresa e das filiais, nome da empresa e do grupo (Brasil e exterior) */
  const GEN = /^(LTDA|EIRELI|EPP|ME|SA|S\/A|CIA|COMPANHIA|COMERCIO|COMERCIAL|INDUSTRIA|INDUSTRIAL|SERVICOS|DISTRIBUIDORA|EMPRESA|GRUPO|DO|DA|DE|DOS|DAS|E|EXEMPLO|BRASIL|HOLDING|PARTICIPACOES|ADMINISTRACAO|TECNOLOGIA|SOLUCOES|INC|LLC|LTD|GMBH|SAS)$/;
  function ctxDe(e){ if (!e) return null; const dig = t => String(t || "").replace(/\D/g, ""), raizes = new Set(), nomes = [];
    const nome = t => { const w = nrm(t).replace(/[^A-Z0-9 ]/g, " ").split(/\s+/).filter(x => x.length >= 3 && !GEN.test(x)); if (w.length) nomes.push(w.slice(0, 2)); };
    const add = (doc, n) => { const d = dig(doc); if (d.length >= 8) raizes.add(d.slice(0, 8)); if (n) nome(n); };
    add(e.doc, e.fantasia || e.nome); try{ (window.KT_RTFIL ? KT_RTFIL.lista(e) : []).forEach(f => add(f.cnpj, null)); }catch(er){}
    try{ (window.KT_RTLEITOR ? KT_RTLEITOR.grupoExt(e) : []).forEach(g => add(g.doc, g.nome)); }catch(er){}
    (e.socios || e.receita?.socios || []).forEach(sc => nome(typeof sc === "string" ? sc : sc.nome));
    return {raizes:[...raizes], nomes}; }
  const ehParte = (h, ctx) => { if (!ctx) return false; const t = nrm(h), d = String(h || "").replace(/\D/g, ""); if (ctx.raizes.some(r => d.includes(r))) return true;
    return ctx.nomes.some(w => w.every(x => new RegExp(`\\b${x}\\b`).test(t))); };
  function classifica(h, ctx){ const t = nrm(h);
    if (ehParte(h, ctx)) return "partes";
    if (/ANTECIP|DESC(ONTO)? *(DE)? *(DUPLIC|TIT|RECEB)|CESSAO|FIDC|FACTORING|ADIANT.*RECEB/.test(t)) return "antecipacao";
    if (/RESGAT|APLIC|INVEST|EMPREST|FINANC|CAPITAL DE GIRO|CDB|ESTORNO|DEVOL|RENDIMENT|JUROS|APORTE|MESMA TITULARIDADE|ENTRE CONTAS|TRANSF(ERENCIA)? PROPRIA|MUTUO|SAQUE/.test(t)) return "naoOper";
    if (/CIELO|REDECARD|\bREDE\b|STONE|GETNET|PAGSEGURO|PAGBANK|SAFRAPAY|SUMUP|MERCADO ?PAGO|ADQUIR|CARTAO|CREDITO VISA|MASTERCARD|\bELO\b|AMEX|HIPERCARD|VENDAS? (DEBITO|CREDITO)/.test(t)) return "cartao";
    if (/\bPIX\b/.test(t)) return "pix";
    if (/BOLETO|COBRANC|LIQ(UIDACAO)?\.? *(DE)? *TIT|TITULO|CNAB|LIQUIDACAO/.test(t)) return "boleto";
    if (/\bTED\b|\bDOC\b|\bTEV\b|TRANSF|CREDITO EM CONTA|CRED\.? *C\/C/.test(t)) return "ted";
    if (/DEPOSITO|DINHEIRO|CHEQUE|ESPECIE/.test(t)) return "dinheiro";
    return "outros"; }
  const numBR = s => { s = String(s ?? "").replace(/R\$|\s/g, ""); if (!s) return NaN; const neg = /^\(.*\)$/.test(s) || /-$/.test(s) || /D$/i.test(s); s = s.replace(/[()CD]/gi, "").replace(/-$/, "");
    if (/,\d{1,2}$/.test(s)) s = s.replace(/\./g, "").replace(",", "."); else s = s.replace(/,/g, ""); const v = parseFloat(s); return isFinite(v) ? (neg && v > 0 ? -v : v) : NaN; };
  const dataBR = s => { s = String(s || "").trim(); let m = s.match(/^(\d{4})-?(\d{2})-?(\d{2})/); if (m) return `${m[1]}-${m[2]}-${m[3]}`; m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/); if (m) return `${m[3].length === 2 ? "20" + m[3] : m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`; return ""; };
  function lerOFX(t){ const L = []; const tag = (b, k) => (b.match(new RegExp(`<${k}>([^<\\r\\n]*)`, "i")) || [])[1]?.trim() || "";
    (t.match(/<STMTTRN>[\s\S]*?(<\/STMTTRN>|(?=<STMTTRN>)|$)/gi) || []).forEach(b => { const v = parseFloat(tag(b, "TRNAMT").replace(",", ".")), d = dataBR(tag(b, "DTPOSTED")); if (isFinite(v) && d) L.push({d, v, h:[tag(b, "TRNTYPE"), tag(b, "NAME"), tag(b, "MEMO")].filter(Boolean).join(" ")}); });
    return {banco:tag(t, "BANKID") || tag(t, "ORG"), conta:tag(t, "ACCTID"), L}; }
  function lerCSV(rows){ if (!rows || rows.length < 2) return null; const hi = rows.slice(0, 15).findIndex(r => r.some(c => /^data/i.test(nrm(c).trim())) && r.some(c => /VALOR|CREDITO|ENTRADA/.test(nrm(c))));
    if (hi < 0) return null; const H = rows[hi].map(c => nrm(c).trim()), col = re => H.findIndex(c => re.test(c));
    const cD = col(/^DATA/), cH = col(/HIST|DESCR|LANCAMENTO|MEMO|DETALHE/), cV = col(/^VALOR/), cC = col(/CREDITO|ENTRADA/), cDb = col(/DEBITO|SAIDA/), cT = col(/^(D\/C|TIPO|NATUREZA)$/);
    if (cD < 0 || (cV < 0 && cC < 0)) return null; const L = [];
    rows.slice(hi + 1).forEach(r => { const d = dataBR(r[cD]); if (!d) return; let v = cV >= 0 ? numBR(r[cV]) : (numBR(r[cC]) || 0) - Math.abs(numBR(r[cDb]) || 0); if (cT >= 0 && /^D/i.test(String(r[cT]).trim()) && v > 0) v = -v; if (!isFinite(v) || !v) return;
      L.push({d, v, h:cH >= 0 ? String(r[cH] || "") : r.join(" ")}); });
    return L.length ? {banco:"", conta:"", L} : null; }
  /* extrato: OFX, ou planilha/CSV com data + histórico + valor (crédito/débito), ou PDF com linhas "data · histórico · valor" */
  const cabExtrato = rows => (rows || []).slice(0, 15).some(r => { const H = (r || []).map(c => nrm(c)); return H.some(c => /^DATA/.test(c.trim())) && H.some(c => /VALOR|CREDITO|ENTRADA|DEBITO/.test(c)) && H.some(c => /HIST|DESCR|LANCAMENTO|MEMO|DETALHE|COMPLEMENTO/.test(c)) && !H.some(c => /^(CFOP|NCM)$/.test(c.trim())); });
  const ehExtrato = (nome, t) => /\.ofx$/i.test(nome) || /<OFX>|OFXHEADER/i.test(String(t).slice(0, 2000)) || (/extrato|bank|banco|conta corrente/i.test(nome) && /data/i.test(String(t).slice(0, 2000))) || cabExtrato(csv(String(t).slice(0, 4000)));
  const ehExtratoRows = (nome, rows) => cabExtrato(rows) && (/extrato|banco|conta|bank/i.test(nome) || (rows || []).length > 5);
  /* PDF do banco: linhas com data no início e valor no fim (C/D ou sinal); o ano vem da linha ou do período do extrato */
  function lerPDFExtrato(t){ const L = [], ano0 = (String(t).match(/(?:per[ií]odo|de)\s*\d{2}\/\d{2}\/(\d{4})/i) || String(t).match(/\b(20\d{2})\b/) || [])[1];
    String(t).split(/\r?\n/).forEach(l => { const m = l.trim().match(/^(\d{2}\/\d{2}(?:\/\d{2,4})?)\s+(.+?)\s+(-?\(?[\d.]+,\d{2}\)?\s*[CD-]?)(?:\s+-?[\d.]+,\d{2}\s*[CD-]?)?$/i); if (!m) return;
      const dt = m[1].length === 5 ? (ano0 ? `${m[1]}/${ano0}` : "") : m[1], d = dataBR(dt), v = numBR(m[3].replace(/\s+/g, "")); if (!d || !isFinite(v) || !v || /SALDO/i.test(m[2])) return; L.push({d, v, h:m[2]}); });
    return L.length >= 5 ? {banco:(String(t).match(/\b(ITA[UÚ]|BRADESCO|SANTANDER|BANCO DO BRASIL|CAIXA|SICOOB|SICREDI|INTER|NUBANK|BTG|SAFRA|C6)\b/i) || [])[1] || "", conta:"", L} : null; }
  function lerExtrato(nome, t, rows){ let o = null; if (/<OFX>|OFXHEADER|<STMTTRN>/i.test(t || "")) o = lerOFX(t); else if (/\.pdf$/i.test(nome)) o = lerPDFExtrato(t); else o = lerCSV(rows || csv(t)); if (!o || !o.L.length) return null; return {arquivo:nome, banco:o.banco, conta:o.conta, L:o.L}; }
  const csv = t => { const L = String(t).split(/\r?\n/).filter(l => l.trim()); if (!L.length) return []; const sep = [";", "\t", ","].sort((a, b) => L[0].split(b).length - L[0].split(a).length)[0]; return L.map(l => l.split(sep).map(c => c.replace(/^"|"$/g, "").trim())); };
  /* resumo por mês e por meio de pagamento (o que fica gravado na empresa: sem os lançamentos individuais) */
  const mesesDe = X => X?.lista ? Object.fromEntries(X.lista.map(o => [o.m, o])) : (X?.meses || {});
  /* cada arquivo guarda o próprio resumo mensal (mm): vários extratos (contas, bancos e anos) se somam, e excluir um arquivo recalcula o total */
  const mesVazio = () => ({ent:0, sai:0, naoOper:0, antecipacao:0, partes:0, partesSai:0, ...Object.fromEntries(MEIOS.map(([k]) => [k, 0]))});
  function somar(arqs, legado){ const M = {}; const add = (m, o) => { const z = M[m] || (M[m] = mesVazio()); Object.keys(o || {}).forEach(k => { if (k !== "m" && typeof o[k] === "number") z[k] = (z[k] || 0) + o[k]; }); };
    Object.entries(legado || {}).forEach(([m, o]) => add(m, o)); arqs.forEach(a => Object.entries(a.mm || {}).forEach(([m, o]) => add(m, o)));
    return Object.keys(M).sort().map(m => ({...M[m], m})); }
  function resumir(lidos, ant, ctx){ const arqs = [...(ant?.arquivos || [])], legado = ant?.legado || (arqs.some(a => !a.mm) ? mesesDe(ant) : {}); let novos = 0;
    lidos.forEach(x => { const ja = arqs.findIndex(a => a.arquivo === x.arquivo); if (ja >= 0 && arqs[ja].n === x.L.length) return; if (ja >= 0 && arqs[ja].mm) arqs.splice(ja, 1); novos++; const mm = {}; let nP = 0;
      x.L.forEach(l => { const m = l.d.slice(0, 7), o = mm[m] || (mm[m] = mesVazio()), c = classifica(l.h, ctx); if (l.v < 0){ o.sai += -l.v; if (c === "partes"){ o.partesSai += -l.v; nP++; } return; } o[c] = (o[c] || 0) + l.v; if (c === "partes") nP++; if (!["naoOper", "antecipacao", "partes"].includes(c)) o.ent += l.v; });
      arqs.push({arquivo:x.arquivo, banco:x.banco || "", conta:x.conta ? "••••" + String(x.conta).slice(-4) : "", n:x.L.length, nPartes:nP, ini:x.L.reduce((a, l) => a < l.d ? a : l.d, "9999"), fim:x.L.reduce((a, l) => a > l.d ? a : l.d, ""), mm}); });
    const A = arqs.slice(-60); return {lista:somar(A, legado), arquivos:A, legado, em:new Date().toISOString().slice(0, 10), novos}; }
  /* exclui um extrato e recalcula; extratos antigos (sem resumo próprio) ficam no total até serem reimportados */
  function remover(ant, nome){ const arqs = (ant?.arquivos || []).filter(a => a.arquivo !== nome), legado = ant?.legado || {}; if (!arqs.length && !Object.keys(legado).length) return {lista:[], arquivos:[], legado:{}, em:""};
    return {lista:somar(arqs, legado), arquivos:arqs, legado, em:ant?.em || ""}; }
  function analisar(e, R){ const X0 = exDe(e), X = X0 && {...X0, meses:mesesDe(X0)}; if (!X || !Object.keys(X.meses).length) return null; R = R || R_.simular(e);
    const ms = Object.keys(X.meses).sort(), soma = k => ms.reduce((a, m) => a + (X.meses[m][k] || 0), 0), ent = soma("ent"), meios = Object.fromEntries(MEIOS.map(([k]) => [k, soma(k)]));
    const alc = ALCANCADOS.reduce((a, k) => a + meios[k], 0), part = div(alc, ent), ant = soma("antecipacao"), nao = soma("naoOper"), partes = soma("partes"), partesSai = soma("partesSai"), sai = soma("sai"), mensal = div(ent, ms.length), rbM = (R.p.rb || 0) / 12, cob = div(mensal, rbM);
    const Sp = SP.calcular(e, R), f27 = Sp.anos.find(a => a.y === 2027), f33 = Sp.anos.find(a => a.y === 2033), tx = a => div(Sp.P.cen === "cheia" ? a.D : a.N, (R.p.rb || 1));
    const linhas = ms.map(m => { const o = X.meses[m], al = ALCANCADOS.reduce((a, k) => a + (o[k] || 0), 0); return {m, ent:o.ent, al, ant:o.antecipacao || 0, nao:o.naoOper || 0, partes:o.partes || 0, partesSai:o.partesSai || 0, sai:o.sai || 0, ...Object.fromEntries(MEIOS.map(([k]) => [k, o[k] || 0])), sep27:al * tx(f27), sep33:al * tx(f33)}; });
    const testes = [];
    testes.push(cob < .6 ? {lvl:"medio", t:`Entradas operacionais de ${mi(mensal)} por mês cobrem ${pcs(cob, 0)} da receita mensal (${mi(rbM)})`, rec:"Importar os extratos das demais contas e meios de recebimento (adquirentes, contas de cobrança)"}
      : cob > 1.4 ? {lvl:"medio", t:`Entradas operacionais (${mi(mensal)}/mês) superam a receita mensal (${mi(rbM)}) em ${pcs(cob - 1, 0)}`, rec:"Verificar transferências entre contas do grupo e recebimentos de terceiros classificados como venda"}
      : {lvl:"info", t:`Entradas operacionais cobrem ${pcs(cob, 0)} da receita mensal: base consistente para o teste`, rec:"Usar a participação dos meios de pagamento como premissa do split"});
    if (ms.length < 3) testes.push({lvl:"medio", t:`Só ${ms.length} mês(es) de extrato`, rec:"Importar ao menos 3 meses (ideal: 12) para capturar a sazonalidade"});
    if (ant > 0) testes.push({lvl:"medio", t:`Antecipação de recebíveis de ${mi(ant)} no período (${pcs(div(ant, ent + ant), 0)} das entradas)`, rec:"Com o imposto separado no pagamento, o valor antecipável cai; rever limites com bancos e adquirentes"});
    if (partes > 0 || partesSai > 0) testes.push({lvl:div(partes, ent + partes) > .1 ? "alto" : "medio", t:`Transações com partes relacionadas: ${mi(partes)} recebidos e ${mi(partesSai)} pagos no período (${pcs(div(partes, ent + partes), 0)} das entradas)`, rec:"Fora das entradas operacionais: documentar contratos, preços de mercado e notas entre as empresas do grupo; no split, o imposto é separado também nessas operações quando tributadas"});
    if (meios.dinheiro > 0) testes.push({lvl:"info", t:`Dinheiro e cheque: ${pcs(div(meios.dinheiro, ent), 0)} das entradas`, rec:"Meio não alcançado pelo split: o recolhimento segue pela apuração"});
    return {X, ms, ent, meios, alc, part, ant, antPct:div(ant, ent + ant), nao, partes, partesSai, sai, tx27:tx(f27), tx33:tx(f33), mensal, rbM, cob, linhas, testes, sep27M:div(linhas.reduce((a, l) => a + l.sep27, 0), ms.length), sep33M:div(linhas.reduce((a, l) => a + l.sep33, 0), ms.length)}; }

  /* ---------- fluxo de caixa único até 2033: valuation (receita, EBITDA, IRPJ/CSLL, investimentos, capital de giro) + split payment ---------- */
  function fluxoDe(e, R){ R = R || R_.simular(e); if (!window.KT_RTVAL) return null; let V; try{ V = KT_RTVAL.calcular(e, R); }catch(er){ console.warn(er); return null; }
    const Sp = SP.calcular(e, R), taxa = Sp.P.taxa, ncgR = V.P.ncg ?? .12;
    const anos = V.A.L.map((l, k) => { const s = Sp.anos.find(a => a.y === l.y) || {D:0, C:0, N:0, retMes:0}, f = l.rec / (R.p.rb || 1), l0 = V.A0.L[k] || l, ncgSem = l.rec * ncgR;
      return {y:l.y, rec:l.rec, carga:l.carga, tribCons:l.tribCons, D:s.D * f, C:s.C * f, N:s.N * f, sep:(s.retMes || 0) * 12 * f, eb:l.eb, ebSem:l.ebSem, ir:l.ir, capex:l.capex, ncgSem, giro:l.giro, ncgCom:ncgSem + l.giro, dN:l.dN, fc:l.fc, fc0:l0.fc, custo:Math.max(0, l.giro) * taxa}; });
    return {V, Sp, anos, ncgR, ncgFonte:V.P.ncgFonte || "", taxa, a27:anos.find(a => a.y === 2027), a33:anos.find(a => a.y === 2033)}; }
  const LINF = [["Receita bruta", a => a.rec, 1], ["Tributos sobre consumo", a => a.tribCons], ["CBS e IBS destacados", a => a.D], ["(−) Créditos de CBS e IBS", a => -a.C], ["CBS e IBS líquidos", a => a.N],
    ["Imposto separado no pagamento (split) no ano", a => a.sep], ["EBITDA com a reforma", a => a.eb, 1], ["(−) IRPJ e CSLL", a => -a.ir], ["(−) Investimentos", a => -a.capex],
    ["Capital de giro sem o split", a => a.ncgSem], ["(+) Efeito do split no capital de giro", a => a.giro, 0, 1], ["Capital de giro com o split", a => a.ncgCom, 1], ["(−) Variação do capital de giro no ano", a => -a.dN],
    ["Fluxo de caixa livre com a reforma e o split", a => a.fc, 1], ["Fluxo de caixa livre sem a reforma", a => a.fc0], ["Custo financeiro do capital de giro do split", a => -a.custo, 0, 1]];
  function vFluxo(x){ const F = fluxoDe(x.e, x.R); if (!F) return ""; const cor = v => v > 0 ? "var(--bad)" : "var(--ok,#2fbf71)";
    return `<div>${window.KT_RTALQ && !x.semAliq ? KT_RTALQ.html(x.R || R_.simular(x.e), {semTabela:true}) : ""}<b style="font-size:14px;display:block;margin-top:10px">Fluxo de caixa único até 2033 (R$)</b><p class="sub" style="margin:2px 0 6px;font-size:11.5px">O mesmo fluxo do valuation: receita e EBITDA com a reforma, impostos ano a ano, IRPJ/CSLL, investimentos e o capital de giro (${pcs(F.ncgR, 1)} da receita, ${esc(F.ncgFonte)}) somado ao efeito do split payment.</p>
      <div class="tbl" data-modo="tabela"><table><thead><tr><th>R$ por ano</th>${F.anos.map(a => `<th class="dd-num">${a.y}</th>`).join("")}</tr></thead><tbody>${LINF.map(([r, f, b, c]) => `<tr${b ? ' style="background:rgba(56,182,255,.07)"' : ""}><td${b ? ' style="font-weight:700"' : ""}>${r}</td>${F.anos.map(a => { const v = f(a); return `<td class="dd-num"${c && v ? ` style="color:${cor(c && r.includes("Efeito") ? v : -v)}"` : ""}>${b ? "<b>" + mi(v) + "</b>" : mi(v)}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div></div>`; }
  function secaoFluxo(P, e, R, sec, par, tab){ const F = fluxoDe(e, R); if (!F) return false; sec("Fluxo de caixa e capital de giro até 2033"); if (window.KT_RTALQ) KT_RTALQ.pdf(P, R, {semTabela:!!P.rtAliq}); P.rtAliq = true;
    par(`Mesmo fluxo do valuation: receita e EBITDA com a reforma, impostos ano a ano, IRPJ/CSLL, investimentos e capital de giro (${pcs(F.ncgR, 1)} da receita, ${F.ncgFonte}) com o efeito do split payment. Valores em ${KT_RT.unTxt()}.`, {size:9});
    const AN = F.anos, v = x => KT_RT.miP(x).replace(/^R\$ /, "").replace(/ mil$/, "");
    tab(P, [KT_RT.unTxt(), ...AN.map(a => String(a.y))], LINF.map(([r, f]) => [r.replace("−", "-"), ...AN.map(a => v(f(a)))]), [.3, ...AN.map(() => .7 / AN.length)]);
    par(`Capital de giro a mais pelo split: ${KT_RT.miP(F.a27.giro)} em 2027 e ${KT_RT.miP(F.a33.giro)} em 2033, com custo financeiro de ${KT_RT.miP(F.a33.custo)} em 2033. Fluxo de caixa livre de 2033: ${KT_RT.miP(F.a33.fc)} com a reforma × ${KT_RT.miP(F.a33.fc0)} sem a reforma.`, {size:9});
    return true; }
  /* ---------- como funciona, legislação e documentos ---------- */
  const COMO = [
    ["Não é um imposto a mais", "O split payment é uma forma de pagar a CBS e o IBS que já existem na reforma. Nada é cobrado além do que a apuração já devia; muda quando e por onde o tributo é pago."],
    ["Como funciona", "A nota sai com a CBS e o IBS destacados. Quando o cliente paga por meio eletrônico (Pix, cartão, boleto, transferência), o banco ou a credenciadora separa a parte do tributo e envia direto ao governo. A empresa recebe o valor sem o tributo."],
    ["No extrato bancário", "Venda de R$ 1.000 + R$ 282 de CBS/IBS = nota de R$ 1.282. O cliente paga R$ 1.282; no extrato entra R$ 1.000 (ou um pouco mais, quando os créditos da empresa já são descontados na retenção líquida). Os R$ 282 não passam pela conta da empresa."],
    ["Apuração", "No fim do mês, a apuração assistida cruza débitos, créditos e o que já foi recolhido no split: sobra saldo a pagar pela guia ou crédito a compensar ou ressarcir. Quem pagou no split não paga de novo."],
    ["Quem está sujeito", "Todo contribuinte da CBS e do IBS que recebe por meio eletrônico de pagamento, nas vendas entre empresas e ao consumidor (com procedimento simplificado previsto para o varejo). A lei também prevê que o comprador recolha o tributo da compra. Optantes do Simples e cronograma de obrigatoriedade por meio de pagamento: em regulamentação."],
    ["O que muda para a empresa", "O caixa: hoje a empresa recebe o preço com o tributo e recolhe cerca de 40 dias depois; com o split, o tributo sai no recebimento. Quem recebe antes do recolhimento perde esse prazo e precisa de capital de giro; quem vende a prazo longo pode liberar caixa."]];
  const LEIS = [
    ["EC 132/2023", "cria a CBS e o IBS e autoriza a lei complementar a prever o recolhimento na liquidação financeira", "https://www.planalto.gov.br/ccivil_03/constituicao/emendas/emc/emc132.htm"],
    ["LC 214/2025, arts. 31 a 35", "split payment: segregação e recolhimento pelo prestador de serviço de pagamento, retenção líquida dos créditos e procedimento simplificado", "https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp214.htm"],
    ["LC 214/2025, apuração assistida", "débitos, créditos e valores já recolhidos no split; saldo a pagar ou a ressarcir", "https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp214.htm"],
    ["Regulamentos da CBS e do IBS", "regras operacionais por meio de pagamento, prazos de repasse e cronograma: em regulamentação (acompanhar nas Notícias)", ""]];
  /* dúvidas frequentes: como o banco sabe o que separar, operações sem tributo, intermediação e controle das retenções */
  const DUVIDAS = [
    ["Como o banco sabe se é venda, serviço ou outra coisa?", "O banco não classifica nada. O que define o split é o documento fiscal ligado ao pagamento: a NF-e ou NFS-e emitida pela empresa, com a classificação da operação (cClassTrib), e a chave dessa nota informada no boleto, no QR Code do Pix ou na maquininha. O banco ou a credenciadora consulta o sistema da Receita e do Comitê Gestor, que devolve quanto separar daquele documento. Quem diz o que é a operação é a nota, emitida pela empresa."],
    ["Transferência entre empresas do grupo, mútuo, aporte ou depósito do sócio", "Não têm documento fiscal de venda ou serviço, então não há o que separar: o valor entra cheio. É por isso que as transferências entre contas e as operações financeiras precisam estar identificadas (contrato de mútuo, ata de aporte, transferência entre contas da mesma titularidade). Atenção: se uma operação entre empresas do grupo for de fato venda ou serviço, ela tem nota e tem CBS/IBS como qualquer outra."],
    ["Intermediação (agência de viagens, representação, marketplace): o valor cheio não é meu", "O tributo da intermediadora é sobre a remuneração dela (a comissão), no documento que ela emite. O valor que pertence ao fornecedor (hotel, companhia aérea, vendedor) é dele, com o documento dele. Se a intermediadora emitir uma única nota pelo valor cheio, o split separa tributo sobre dinheiro que não é receita dela, e ela terá de corrigir e pedir de volta. O cuidado está em como a operação é documentada: nota da comissão separada dos valores de terceiros e repasse ao fornecedor com a nota dele. Agências de turismo e outras intermediações têm regras próprias na LC 214/2025, e a forma de identificar no pagamento os valores de terceiros ainda está em regulamentação."],
    ["E se o banco separar a mais?", "O que foi separado fica registrado no sistema do governo em nome da empresa, por documento. Na apuração assistida do mês, esse valor abate o que a empresa deve; se sobrar, vira saldo credor para compensar nos meses seguintes ou pedir ressarcimento. Por isso é essencial conferir as retenções todo mês, e não só no fechamento do ano."],
    ["Como a empresa controla as retenções e compensa na CBS e no IBS?", "Com uma conciliação mensal em quatro pontas: (1) notas emitidas, com o tributo destacado; (2) recebimentos no extrato, que entram pelo líquido; (3) relatório do banco ou da credenciadora com o valor separado por documento; (4) apuração assistida, que mostra débitos, créditos e o que já foi pago no split. A diferença entre o que foi separado e o que era devido mostra erro de nota, de pagamento ou de retenção. O saldo da apuração é que se paga pela guia ou se compensa."],
    ["Cancelamento, devolução e estorno", "Quando a venda é cancelada ou devolvida, a nota de cancelamento ou de devolução ajusta o débito; o tributo já separado volta como crédito na apuração. O estorno do pagamento ao cliente segue o meio de pagamento. A conciliação deve ligar cada estorno à nota correspondente."],
    ["E as vendas ao consumidor final?", "No varejo, a lei prevê um procedimento simplificado, com percentual definido para a separação, e acerto na apuração. Os detalhes dependem do regulamento."]];
  /* empresa fictícia: agência de viagens que intermedeia pacotes, com o mês de recebimentos e a apuração */
  const EXEMPLO = {nome:"EXEMPLO Viagens Horizonte Ltda.", aliq:.282, linhas:[
      ["Pacote de viagem (Pix)", 10282, 1282, "NFS-e da agência só da comissão (R$ 1.000 + R$ 282); R$ 9.000 são do hotel e da companhia aérea, repassados com a nota deles", 282, 10000],
      ["Consultoria de viagens corporativas (boleto)", 6410, 6410, "NFS-e da agência (R$ 5.000 + R$ 1.410): serviço próprio", 1410, 5000],
      ["Mútuo recebido da controladora (TED)", 50000, 0, "Sem nota fiscal: operação financeira com contrato de mútuo", 0, 50000],
      ["Aporte do sócio (depósito)", 20000, 0, "Sem nota fiscal: aumento de capital", 0, 20000],
      ["Repasse ao hotel (saída, Pix)", -9000, 0, "A agência paga a nota do hotel: o split separa o tributo do hotel, em nome do hotel; não é tributo da agência", 0, -9000]],
    apur:{deb:1692, cred:400, split:1692}};
  const brl = v => (+v || 0).toLocaleString("pt-BR", {style:"currency", currency:"BRL"});
  function vDuvidas(){ const X = EXEMPLO, f = brl, sal = X.apur.deb - X.apur.cred - X.apur.split;
    return `<details style="margin-top:4px"><summary style="cursor:pointer;font-weight:700;font-size:13px">Dúvidas frequentes: como o banco identifica, intermediação, grupo e controle das retenções</summary>
      <div style="display:flex;flex-direction:column;gap:8px;margin-top:8px">${DUVIDAS.map(([q, a]) => `<div style="border-left:3px solid var(--accent,#38B6FF);padding:2px 0 2px 10px"><b style="font-size:13px">${q}</b><p class="sub" style="margin:3px 0 0;font-size:12.5px">${a}</p></div>`).join("")}</div></details>
    <details style="margin-top:4px"><summary style="cursor:pointer;font-weight:700;font-size:13px">Exemplo: ${X.nome} (empresa fictícia de intermediação)</summary>
      <p class="sub" style="margin:8px 0;font-size:12.5px">Agência que vende pacotes (recebe o valor cheio e repassa ao hotel e à companhia aérea, ficando com a comissão) e presta consultoria de viagens. CBS + IBS ilustrativos de 28,2% (CBS de 10,5% fixada pelo Senado + IBS projetado de 17,7%). Um mês de recebimentos:</p>
      <div class="tbl"><table><thead><tr><th>Movimento no banco</th><th class="dd-num">Valor pago</th><th class="dd-num">Nota da agência</th><th class="dd-num">Separado no split</th><th class="dd-num">No extrato</th></tr></thead><tbody>
        ${X.linhas.map(([n, v, nf, pq, sp, ex]) => `<tr><td><b>${n}</b><div class="sub" style="font-size:11.5px;margin-top:2px;max-width:420px">${pq}</div></td><td class="dd-num">${f(v)}</td><td class="dd-num">${nf ? f(nf) : "—"}</td><td class="dd-num">${sp ? f(sp) : "—"}</td><td class="dd-num">${f(ex)}</td></tr>`).join("")}</tbody></table></div>
      <p class="sub" style="margin:8px 0 4px;font-size:12.5px"><b>Apuração assistida do mês:</b> débitos de CBS/IBS das notas da agência ${f(X.apur.deb)} (R$ 282 + R$ 1.410) − créditos das compras próprias (aluguel, sistemas, contabilidade) ${f(X.apur.cred)} − já pago no split ${f(X.apur.split)} = <b>${sal < 0 ? `saldo credor de ${f(-sal)}` : `${f(sal)} a pagar`}</b>, a compensar no mês seguinte ou pedir ressarcimento. Na retenção líquida, o banco já descontaria os créditos e separaria só ${f(X.apur.deb - X.apur.cred)}.</p>
      <p class="sub" style="margin:0;font-size:12.5px"><b>O erro que custa caro:</b> se a agência emitir uma nota única de ${f(10000)} + ${f(2820)} pelo pacote inteiro, o split separa ${f(2820)} — ${f(2538)} a mais sobre dinheiro do hotel e da companhia aérea, que só voltam depois, pela apuração. A solução é documentar a comissão separada dos valores de terceiros antes de 2027.</p></details>`; }

  const SP_DOCS = [
    ["extratos", "Extratos bancários de todas as contas (OFX ou CSV), últimos 12 meses", "entradas por meio de pagamento (Pix, cartão, boleto, TED), antecipações e teste do imposto separado", true],
    ["balanco", "ECD ou balanço e balancete do último exercício", "clientes, estoques, fornecedores e tributos a recolher: capital de giro e balanço projetado", true],
    ["adquirentes", "Relatórios das credenciadoras de cartão e contas de cobrança (Cielo, Rede, Stone, Getnet, bancos)", "vendas por meio de pagamento, prazos de repasse e taxas", false],
    ["receber", "Contas a receber por vencimento (aging) e condições de pagamento dos clientes", "prazo médio de recebimento real", false],
    ["pagar", "Contas a pagar a fornecedores por vencimento", "prazo médio de pagamento", false],
    ["guias", "Guias pagas de ICMS, PIS/Cofins e ISS dos últimos 12 meses", "prazo real entre a venda e o recolhimento de hoje", false],
    ["contratos_bancos", "Contratos com bancos e credenciadoras (antecipação de recebíveis, domicílio bancário, cessão)", "o que muda quando o tributo é separado no pagamento", false],
    ["fluxo_caixa", "Fluxo de caixa realizado e orçamento do próximo ano", "base para encaixar a necessidade de capital de giro", false]];
  const docsDe = e => (ehSup(e) ? e.rt?.docs : e.docs) || [];
  const RE_DOC = {adquirentes:/cielo|rede|stone|getnet|pagseguro|adquir|credenciad|cartao|cartoes|maquininha|cobranca/i, receber:/aging|receber|duplicata|vencid/i, pagar:/pagar|fornecedores_venc|contas_a_pagar/i, guias:/guia|darf|gnre|gare|\bdae\b|recolhimento|comprovante.*pagamento/i, contratos_bancos:/antecipa|domicilio|cessao|contrato.*(banco|credenciad|adquir)/i, fluxo_caixa:/fluxo.*caixa|orcamento|budget/i};
  function docsSplit(e){ const D = docsDe(e), tem = k => k === "extratos" ? !!(exDe(e)?.lista?.length || exDe(e)?.meses && Object.keys(exDe(e).meses).length || D.some(d => d.cat === "extratos")) : k === "balanco" ? !!balDe(e) || D.some(d => /ecd|demonstracoes/.test(d.cat)) : D.some(d => d.cat === k || RE_DOC[k]?.test(nrm(d.nome).toLowerCase()));
    return SP_DOCS.map(([k, n, u, ess]) => ({k, n, u, ess, ok:tem(k)})); }
  const catDoc = nome => Object.keys(RE_DOC).find(k => RE_DOC[k].test(nrm(nome).toLowerCase())) || null;
  function textoPedido(e, so){ const L = docsSplit(e).filter(d => !so || !d.ok), nome = e.nome || "sua empresa";
    return `Olá! Para a análise do split payment (novo modo de pagar a CBS e o IBS, LC 214/2025) da ${nome}, precisamos dos documentos abaixo:\n\n${L.map((d, i) => `${i + 1}. ${d.n}${d.ess ? " (essencial)" : ""}\n   Para: ${d.u}`).join("\n")}\n\nPode enviar em .zip, OFX, CSV, Excel ou PDF. Obrigado!\nKinsey BR`; }
  function noticias(){ const T = window.KT_RTN?.itens ? KT_RTN.itens() : [], L = T.filter(n => /split|liquidac|recolhimento na liquid/i.test(`${n.titulo} ${n.resumo || ""}`)).slice(0, 5), em = T.reduce((m, n) => String(n.data || "") > m ? String(n.data) : m, ""); return {L, em}; }
  function vComo(){ const N = noticias();
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div><div class="eyebrow">Orientação rápida</div><h3 style="margin:2px 0 0">Como funciona o split payment</h3></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:10px">${COMO.map(([t, d], i) => `<div style="border:1px solid var(--line);border-radius:10px;padding:10px 12px${i === 0 ? ";border-color:var(--ok)" : ""}"><b style="font-size:13px">${t}</b><p class="sub" style="margin:4px 0 0;font-size:12.5px">${d}</p></div>`).join("")}</div>
      ${vDuvidas()}
      <details><summary style="cursor:pointer;font-weight:700;font-size:13px">Legislação do split payment</summary><ul class="rt-l" style="font-size:12.5px">${LEIS.map(([n, d, u]) => `<li><b>${u ? `<a href="${u}" target="_blank" rel="noopener">${n}</a>` : n}</b>: ${d}</li>`).join("")}</ul></details>
      <details><summary style="cursor:pointer;font-weight:700;font-size:13px">Notícias e atualização${N.em ? ` · atualizado em ${esc(String(N.em).slice(0, 10).split("-").reverse().join("/"))}` : ""}</summary><p class="sub" style="margin:6px 0;font-size:12px">O portal de notícias é atualizado todos os dias às 07:10 (sistema publicado) e separa aqui as notícias de split payment e de regulamentação. Quando sair o regulamento, as premissas desta aba são revistas e o rótulo de simulação sai.</p>${N.L.length ? `<ul class="rt-l" style="font-size:12.5px">${N.L.map(n => `<li><a href="${/^https:\/\//.test(n.url || "") ? esc(n.url) : "#"}" target="_blank" rel="noopener">${esc(n.titulo)}</a> <span class="sub">· ${esc(n.fonte || "")}</span></li>`).join("")}</ul>` : `<p class="sub" style="margin:0;font-size:12px">Sem notícias de split payment no momento.</p>`}</details></div>`; }
  function vDocs(x, ed, titulo){ const e = x.e, L = docsSplit(e), ok = L.filter(d => d.ok).length, mail = e.cliente?.email || "", tel = String(e.cliente?.tel || "").replace(/\D/g, "");
    return `<div class="card" style="display:flex;flex-direction:column;gap:8px${titulo ? "" : ";margin-top:14px"}" data-rtgdocs><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:flex-end"><div><div class="eyebrow">${titulo ? "Base do split payment" : "Documentos para a análise do split"}</div><h3 style="margin:2px 0 0">${titulo || "Documentos do split payment"} <span class="sub" style="font-size:12px;font-weight:600">${ok} de ${L.length}</span></h3></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn sm" data-rtg-mail="${esc(mail)}">Enviar por e-mail</button><button type="button" class="btn sm" data-rtg-copiar>Copiar para WhatsApp</button><button type="button" class="btn sm" data-rtg-wa="${esc(tel)}">Abrir no WhatsApp</button></div></div>
      <ul class="rt-l" style="font-size:12.5px;list-style:none;padding-left:0">${L.map(d => `<li style="display:flex;gap:8px;align-items:flex-start"><span style="color:${d.ok ? "var(--ok)" : d.ess ? "var(--warn)" : "var(--muted)"};font-weight:700;min-width:16px">${d.ok ? "✓" : "○"}</span><span><b>${esc(d.n)}</b>${d.ess ? ' <span class="sub" style="font-size:11px">essencial</span>' : ""}<br><span class="sub">${esc(d.u)}</span></span></li>`).join("")}</ul>
      <p class="sub" style="margin:0;font-size:11.5px">Importe pela aba Documentos e perguntas da ficha (vários arquivos de uma vez, inclusive .zip): extratos OFX/CSV entram direto na análise; os demais são reconhecidos pelo nome do arquivo. O pedido enviado lista só o que falta.</p></div>`; }
  function bindDocs(h, x){ $$("[data-rtgdocs]", h).forEach(c => { const t = () => textoPedido(x.e, true);
    const m = $("[data-rtg-mail]", c); if (m) m.onclick = () => { location.href = `mailto:${encodeURIComponent(m.dataset.rtgMail || "")}?subject=${encodeURIComponent(`Documentos para a análise do split payment · ${x.e.nome || ""}`)}&body=${encodeURIComponent(t())}`; };
    const cp = $("[data-rtg-copiar]", c); if (cp) cp.onclick = async () => { try{ await navigator.clipboard.writeText(t()); toast("Lista copiada: cole no WhatsApp"); }catch(er){ prompt("Copie a lista:", t()); } };
    const w = $("[data-rtg-wa]", c); if (w) w.onclick = () => window.open(`https://wa.me/${w.dataset.rtgWa ? (w.dataset.rtgWa.length <= 11 ? "55" : "") + w.dataset.rtgWa : ""}?text=${encodeURIComponent(t())}`, "_blank", "noopener"); }); }

  /* ---------- tela (dentro da aba Split payment) ---------- */
  const tb = (h, L) => `<div class="tbl"><table><thead><tr>${h.map((x, i) => `<th${i ? ' class="dd-num"' : ""}>${x}</th>`).join("")}</tr></thead><tbody>${L.map(r => `<tr>${r.map((c, i) => `<td${i ? ' class="dd-num"' : ""}>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const kp = (l, v, s, c) => `<div class="dd-k"><span>${l}</span><b${c ? ` style="color:${c}"` : ""}>${v}</b>${s ? `<small>${s}</small>` : ""}</div>`;
  function graf(G){ const L = G.anos, W = 560, H = 190, mx = Math.max(...L.map(a => Math.abs(a.giro)), 1) * 1.2, bw = W / L.length, y0 = H / 2 - 6, y = v => y0 - v / mx * (H / 2 - 30);
    return `<p class="sub" style="margin:0;font-size:12px">Efeito do split payment no capital de giro, por ano: barra para cima = caixa a mais que a empresa precisa; para baixo = caixa liberado.</p>
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:640px" role="img" aria-label="Efeito do split payment no capital de giro por ano">${L.map((a, i) => { const t = y(a.giro), top = Math.min(t, y0), hh = Math.max(1, Math.abs(t - y0)), cx = i * bw + bw / 2, c = a.giro > 0 ? "#e76624" : "#00a888";
        return `<rect x="${cx - bw * .3}" y="${top}" width="${bw * .6}" height="${hh}" rx="2" fill="${c}"><title>${a.y}: ${mi(a.giro)}</title></rect>${Math.abs(a.giro) > 0 ? `<text x="${cx}" y="${a.giro > 0 ? top - 5 : top + hh + 13}" text-anchor="middle" font-size="10.5" fill="currentColor">${mi(a.giro)}</text>` : ""}<text x="${cx}" y="${H - 4}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".75">${a.y}</text>`; }).join("")}<line x1="0" x2="${W}" y1="${y0}" y2="${y0}" stroke="currentColor" stroke-opacity=".35"/></svg>`; }
  function view(x, ed){ const e = x.e, R = x.R || R_.simular(e), G = projetar(e, R), A = analisar(e, R), b = G.b, cor = v => v > 0 ? "var(--bad)" : "var(--ok)";
    const bal = `<details class="card" style="margin-top:14px"><summary style="cursor:pointer;font-weight:700;font-size:14px">Detalhe do capital de giro: prazos e balanço projetado (${esc(G.fonteBal)})</summary><div style="display:flex;flex-direction:column;gap:10px;margin-top:10px">
      ${b ? "" : `<div class="banner">Sem balanço importado: prazos pelo perfil do segmento. Importe a ECD ou o balanço (aba Documentos e perguntas) para usar os prazos reais da empresa.</div>`}
      <div class="dd-kpis">${kp("Prazos (dias)", `${fmD(G.pmr)} · ${fmD(G.pme)} · ${fmD(G.pmp)}`, "recebimento · estoque · fornecedores")}${kp("NCG hoje", mi(G.anos[0].ncgSem), `${pcs(div(G.anos[0].ncgSem, G.rb), 1)} da receita`)}${kp("NCG em 2033 com split", mi(G.a33.ncgCom), `${G.a33.giro >= 0 ? "+" : ""}${mi(G.a33.giro)} pelo split`, cor(G.a33.giro))}${kp("Efeito no valor da empresa", mi(G.vpGiro), `split, valor presente (${esc(G.x.fonte)})`, cor(-G.vpGiro))}</div>
      ${graf(G)}
      ${tb(["Balanço de capital de giro (R$)", ...G.anos.map(a => a.base ? `${a.y} (base)` : a.y)], [
        ["Receita bruta", ...G.anos.map(a => mi(a.rb))], [`Clientes (${fmD(G.pmr)} dias)`, ...G.anos.map(a => mi(a.cli))], [`Estoques (${fmD(G.pme)} dias)`, ...G.anos.map(a => mi(a.est))], ["Outros ativos operacionais", ...G.anos.map(a => mi(a.outAC))],
        [`(−) Fornecedores (${fmD(G.pmp)} dias)`, ...G.anos.map(a => mi(-a.forn))], ["(−) Tributos a recolher sem split", ...G.anos.map(a => mi(-a.trib))], ["(−) Tributos a recolher com split", ...G.anos.map(a => mi(-a.tribCom))], ["(−) Outros passivos operacionais", ...G.anos.map(a => mi(-a.outPC))],
        ["<b>NCG sem split</b>", ...G.anos.map(a => `<b>${mi(a.ncgSem)}</b>`)], ["Efeito do split payment", ...G.anos.map(a => `<span style="color:${cor(a.giro)}">${mi(a.giro)}</span>`)], ["<b>NCG com split</b>", ...G.anos.map(a => `<b>${mi(a.ncgCom)}</b>`)],
        ["Investimento em capital de giro no ano", ...G.anos.map(a => a.base ? "—" : mi(a.dNcg))], ["Financiamento necessário (acumulado)", ...G.anos.map(a => mi(a.finan))], ["Custo financeiro no ano", ...G.anos.map(a => mi(a.custo))],
        ["Dívida líquida com split", ...G.anos.map(a => mi(a.dl))], ...(G.anos[0].lcSem != null ? [["Liquidez corrente sem → com split", ...G.anos.map(a => `${a.lcSem.toFixed(2)} → ${a.lcCom.toFixed(2)}`)]] : [])])}
      <p class="sub" style="margin:0;font-size:12px">Moeda constante, receita do cenário da reforma. Efeito do split = prazo perdido entre receber e recolher (${fmD(G.P.recolh)} − ${fmD(G.pmr)} dias) sobre o tributo líquido nos meios alcançados (${pcs(G.P.elet, 0)}${G.P.eletFonte ? `, ${G.P.eletFonte}` : ""})${G.P.cen === "cheia" ? ", mais os créditos financiados até a devolução" : ""}. Valor da empresa: investimento adicional em capital de giro trazido a valor presente pela taxa real; somado ao efeito da reforma no EBITDA (${miP(R.dEV)}), o total é ${miP(G.dEVtot)}.</p></div></details>`;
    const ex = `<div class="card" style="display:flex;flex-direction:column;gap:10px;margin-top:14px"><div><div class="eyebrow">Teste com extratos bancários</div><h3 style="margin:2px 0 0">Entradas por meio de pagamento</h3></div>
      <p class="sub" style="margin:0;font-size:12.5px">Os extratos importados na aba Documentos entram aqui sozinhos (OFX, CSV, Excel ou PDF; vários bancos, contas e anos se somam). O sistema separa as entradas por meio de pagamento, tira resgates, empréstimos e transferências próprias, separa as partes relacionadas (empresa, filiais e grupo), identifica antecipações e simula o imposto que seria separado no pagamento. Só o resumo mensal de cada arquivo fica gravado.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><label class="btn sm ${ed ? "" : "primary"}" style="cursor:pointer">Incluir extratos (OFX, CSV, Excel, PDF)<input type="file" id="rtg-ext" accept=".ofx,.csv,.txt,.xlsx,.pdf" multiple hidden ${ed}></label>${A ? `<button type="button" class="btn sm" id="rtg-ext-limpar" ${ed}>Remover extratos</button>` : ""}<span id="rtg-ext-st" class="sub" style="margin:0;font-size:12px"></span></div>
      ${A ? `<div class="dd-kpis">${kp("Entradas operacionais", mi(A.mensal) + "/mês", `${A.ms.length} meses · ${pcs(A.cob, 0)} da receita`)}${kp("Por meio alcançado pelo split", pcs(A.part, 0), "Pix, cartão, boleto e TED")}${kp("Seria separado por mês", mi(A.sep33M), `2033 (2027: ${mi(A.sep27M)})`)}${kp("Antecipação de recebíveis", pcs(A.antPct, 0), mi(A.ant) + " no período")}</div>
        ${tb(["Entradas por natureza", "Total no período", "Participação", "Alcançado pelo split?"], [...MEIOS.filter(([k]) => A.meios[k]).map(([k, n]) => [n, mi(A.meios[k]), pcs(div(A.meios[k], A.ent), 1), ALCANCADOS.includes(k) ? "sim" : "não"]), ["<b>Entradas operacionais</b>", `<b>${mi(A.ent)}</b>`, "100%", ""], ["Partes relacionadas (fora das operacionais)", mi(A.partes), pcs(div(A.partes, A.ent + A.partes), 1), "conforme a operação"], ["Resgates, empréstimos e transferências próprias", mi(A.nao), "", "não"], ["Antecipação de recebíveis", mi(A.ant), "", "não"], ["Saídas (pagamentos)", mi(A.sai), "", ""], ["das quais a partes relacionadas", mi(A.partesSai), "", ""]])}
        <details><summary style="cursor:pointer;font-weight:700;font-size:13px">Mês a mês: entradas por meio, partes relacionadas e imposto que seria separado</summary>${tb(["Mês", "Pix", "Cartão", "Boleto", "TED", "Outras", "Operacionais", "Partes relac.", "Antecipação", "Separado 2027", "Separado 2033"], A.linhas.map(l => [l.m.split("-").reverse().join("/"), mi(l.pix), mi(l.cartao), mi(l.boleto), mi(l.ted), mi((l.dinheiro || 0) + (l.outros || 0)), mi(l.ent), mi(l.partes), mi(l.ant), mi(l.sep27), mi(l.sep33)]))}</details>
        ${R_.flagsHTML(A.testes.map(t => ({...t})))}
        ${window.KT_RTDOC ? KT_RTDOC.basesHtml(x, ed) : ""}` : `<div class="empty" style="font-size:12.5px">Nenhum extrato importado. Sem extrato, a participação dos meios alcançados é a premissa da aba (padrão 95%).</div>`}</div>`;
    return bal + ex + vDocs(x, ed); }
  function bind(h, x, salvar){ bindDocs(h, x); const inp = $("#rtg-ext", h), st = $("#rtg-ext-st", h);
    if (inp) inp.onchange = async () => { const fs = [...inp.files]; if (!fs.length) return; st.textContent = "Lendo extratos…"; const lidos = [];
      for (const f of fs){ try{ const n = f.name.toLowerCase(); let o = null;
          if (/\.xlsx$/.test(n)) o = lerExtrato(f.name, "", await IMP.lerXLSX(await f.arrayBuffer())); else if (/\.pdf$/.test(n)) o = lerExtrato(f.name, (await IMP.lerPDF(await f.arrayBuffer())).map(r => Array.isArray(r) ? r.join(" ") : r).join("\n")); else o = lerExtrato(f.name, await lerTexto(f));
          if (o) lidos.push(o); }catch(err){ console.warn(err); } }
      if (!lidos.length){ st.textContent = ""; return toast("Nenhum lançamento reconhecido (use OFX, CSV, Excel ou PDF com data, histórico e valor)", 6000); }
      const r = resumir(lidos, exDe(x.e), ctxDe(x.e)); st.textContent = `${lidos.reduce((a, l) => a + l.L.length, 0)} lançamentos lidos`; salvar({extratos:{lista:r.lista, arquivos:r.arquivos, legado:r.legado || {}, em:r.em}}); };
    const lp = $("#rtg-ext-limpar", h); if (lp) lp.onclick = () => { if (confirm("Remover os extratos importados desta empresa?")) salvar({extratos:{lista:[], arquivos:[], legado:{}, em:""}}); }; if (window.KT_RTDOC?.bindBases) KT_RTDOC.bindBases(h, x, salvar); }
  async function lerTexto(f){ const buf = await f.arrayBuffer(); try{ return new TextDecoder("utf-8", {fatal:true}).decode(buf); }catch(e){ return new TextDecoder("windows-1252").decode(buf); } }

  /* ---------- relatório de split payment: PDF ---------- */
  const arq = (nome, ext) => `Kinsey_split_payment_${String(nome).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/^EXEMPLO /, "").replace(/[^\w]+/g, "_").slice(0, 40)}.${ext}`;
  const nomeDe = x => x.e.mandato?.codinome || x.e.nome || x.nome;
  async function pdf(x){ const e = x.e, R = R_.simular(e), G = projetar(e, R), A = analisar(e, R), Sp = G.Sp, rr = window.KT_REL, P = KTPdf(), nome = nomeDe(x); let n = 0; const sec = t => rr.sec(P, ++n, t), par = (t, o) => rr.par(P, t, o || {size:9.5}), tab = rr.tab;
    P.semTermos = true;
    rr.capa(P, "Reforma tributária · split payment (simulação)", nome, [["Segmento", R.p.seg.n], ["Base do balanço", G.fonteBal], ["Extratos", A ? `${A.ms.length} meses` : "não importados"], ["Emitido em", new Date().toLocaleDateString("pt-BR")]]);
    sec("Sumário");
    rr.kpisPdf(P, [["Capital de giro 2027", miP(G.a27.giro), G.a27.giro >= 0 ? "a mais" : "liberado"], ["Capital de giro 2033", miP(G.a33.giro), G.a33.giro >= 0 ? "a mais" : "liberado"], ["Custo financeiro 2033", miP(G.a33.custo), "por ano"], ["Valor da empresa", miP(G.vpGiro), "efeito do split"]]);
    if (window.KT_RTALQ) KT_RTALQ.pdf(P, R);
    par(`${nome}: com o split payment, o tributo das vendas é separado no momento do pagamento. Recebendo em ${fmD(G.pmr)} dias e recolhendo hoje em ~${fmD(G.P.recolh)} dias, a empresa ${G.a33.giro >= 0 ? "perde" : "deixa de financiar"} esse prazo sobre o imposto: a necessidade de capital de giro passa de ${miP(G.anos[0].ncgSem)} para ${miP(G.a33.ncgCom)} em 2033 (${G.a33.giro >= 0 ? "+" : ""}${miP(G.a33.giro)}), com custo financeiro de ${miP(G.a33.custo)} por ano e efeito de ${miP(G.vpGiro)} no valor da empresa.`);
    par(SP.STATUS, {size:8.5});
    sec("Como funciona o split payment"); COMO.forEach(([t, d]) => par(`${t}: ${d}`, {size:9}));
    P.h2("Legislação"); LEIS.forEach(([n, d]) => par(`• ${n}: ${d}`, {size:9}));
    sec("Dúvidas frequentes"); DUVIDAS.forEach(([q, a]) => { P.h2(q); par(a, {size:9}); });
    P.h2(`Exemplo: ${EXEMPLO.nome} (empresa fictícia de intermediação)`); tab(P, ["Entrada no banco", "Valor pago", "Separado no split", "No extrato", "Por quê"], EXEMPLO.linhas.map(([n, v, nf, pq, sp, ex]) => [n, brl(v), sp ? brl(sp) : "-", brl(ex), pq]), [.22, .12, .12, .12, .42]);
    par(`Apuração do mês: débitos ${brl(EXEMPLO.apur.deb)} - créditos ${brl(EXEMPLO.apur.cred)} - pago no split ${brl(EXEMPLO.apur.split)} = saldo credor de ${brl(EXEMPLO.apur.cred)}, a compensar ou ressarcir. Nota única pelo valor cheio do pacote faria o split separar R$ 2.820 em vez de R$ 282.`, {size:9});
    secaoFluxo(P, e, R, sec, par, tab);
    sec("Balanço de capital de giro projetado (2025 a 2033)");
    rr.barrasPdf(P, "Efeito do split payment no capital de giro por ano (R$ mi; positivo = caixa a mais)", G.anos.filter(a => !a.base).map(a => String(a.y)), [{n:"Efeito do split", v:G.anos.filter(a => !a.base).map(a => a.giro / 1e6), c:[231,102,36]}], v => v.toFixed(2), 110);
    const anosT = G.anos.filter(a => [2025, 2026, 2027, 2029, 2031, 2033].includes(a.y));
    tab(P, ["R$", ...anosT.map(a => String(a.y))], [["Receita bruta", ...anosT.map(a => miP(a.rb))], ["Clientes", ...anosT.map(a => miP(a.cli))], ["Estoques", ...anosT.map(a => miP(a.est))], ["(-) Fornecedores", ...anosT.map(a => miP(-a.forn))], ["(-) Tributos (com split)", ...anosT.map(a => miP(-a.tribCom))], ["NCG sem split", ...anosT.map(a => miP(a.ncgSem))], ["Efeito do split", ...anosT.map(a => miP(a.giro))], ["NCG com split", ...anosT.map(a => miP(a.ncgCom))], ["Financiamento", ...anosT.map(a => miP(a.finan))], ["Custo financeiro", ...anosT.map(a => miP(a.custo))], ["Dívida líquida", ...anosT.map(a => miP(a.dl))]], [.22, .13, .13, .13, .13, .13, .13]);
    par(`Prazos: recebimento ${fmD(G.pmr)} dias (${G.P.pmrFonte}), estoques ${fmD(G.pme)} dias, fornecedores ${fmD(G.pmp)} dias; fonte do balanço: ${G.fonteBal}. Moeda constante. Valor da empresa: investimento adicional em capital de giro a valor presente pela taxa real (${G.x.fonte}); com o efeito da reforma no EBITDA (${miP(R.dEV)}), o total é ${miP(G.dEVtot)}.`, {size:8.5});
    sec("Imposto separado no pagamento, ano a ano");
    tab(P, ["Ano", "Destacado", "Créditos", "Líquido", "Por mês", "Capital de giro", "Custo"], Sp.anos.map(a => [String(a.y), miP(a.D), miP(a.C), miP(a.N), miP(a.retMes), miP(a.giro), miP(a.custo)]), [.1, .15, .14, .14, .14, .17, .16]);
    if (A){ sec("Teste com os extratos bancários");
      rr.kpisPdf(P, [["Entradas por mês", miP(A.mensal), `${A.ms.length} meses`], ["Meios alcançados", pcs(A.part, 0), "Pix, cartão, boleto, TED"], ["Separado por mês 2033", miP(A.sep33M), `2027: ${miP(A.sep27M)}`], ["Antecipação", pcs(A.antPct, 0), "das entradas"]]);
      tab(P, ["Entradas por natureza", "Total no período", "Participação", "No split?"], [...MEIOS.filter(([k]) => A.meios[k]).map(([k, n]) => [n, miP(A.meios[k]), pcs(div(A.meios[k], A.ent), 1), ALCANCADOS.includes(k) ? "sim" : "não"]), ["Entradas operacionais", miP(A.ent), "100%", ""], ["Partes relacionadas", miP(A.partes), pcs(div(A.partes, A.ent + A.partes), 1), "conforme a operação"], ["Resgates, empréstimos e transferências próprias", miP(A.nao), "", "não"], ["Antecipação de recebíveis", miP(A.ant), "", "não"], ["Pagamentos a partes relacionadas", miP(A.partesSai), "", ""]], [.46, .2, .17, .17]);
      tab(P, ["Mês", "Entradas", "Alcançado", "Antecipação", "Sep. 2027", "Sep. 2033"], A.linhas.map(l => [l.m.split("-").reverse().join("/"), miP(l.ent), miP(l.al), miP(l.ant), miP(l.sep27), miP(l.sep33)]), [.14, .18, .18, .16, .17, .17]);
      A.testes.forEach(t => par(`• ${t.t} — ${t.rec}`, {size:9})); }
    sec("Impactos e recomendações");
    const L = SP.alertasDe ? SP.alertasDe(Sp) : [];
    [...L, {t:"Negociar prazos com fornecedores e clientes considerando o imposto fora do preço", rec:"Compensa parte do prazo perdido"}, {t:"Rever limites de antecipação de recebíveis e linhas de capital de giro antes de 2027", rec:"O valor antecipável cai com o imposto separado"}, {t:"Vincular a nota fiscal ao pagamento (boleto, Pix, maquininha) e testar em 2026", rec:"É o que permite separar o imposto"}].forEach(f => par(`• ${f.t} — ${f.rec}`, {size:9}));
    sec("Passo a passo do pagamento"); (SP.PASSOS || []).forEach(([t, d], i) => par(`${i + 1}. ${t}: ${d}`, {size:9}));
    sec("Documentos usados e pendentes"); tab(P, ["Documento", "Para que serve", "Situação"], docsSplit(e).map(d => [d.n, d.u, d.ok ? "recebido" : d.ess ? "pendente (essencial)" : "pendente"]), [.42, .4, .18]);
    par("Simulação para orientar decisões de caixa. O efeito final depende da regulamentação, dos contratos com bancos, adquirentes e meios de pagamento e dos prazos reais da empresa.", {size:8, color:[90,101,120]});
    await rptSave(P.out(`Split payment · ${nome}`, `Kinsey BR · Split payment (simulação) · ${nome} · confidencial`), arq(nome, "pdf"), "application/pdf"); }

  /* ---------- Excel com fórmulas ---------- */
  async function xlsx(x){ if (!window.KT_XLSX) return toast("Gerador de planilhas indisponível");
    const e = x.e, R = R_.simular(e), G = projetar(e, R), A = analisar(e, R), Sp = G.Sp, nome = nomeDe(x), P = G.P;
    const T = v => ({v, s:"t"}), Hd = v => ({v, s:"h"}), In = v => ({v:Math.round((+v || 0) * 100) / 100, s:"i"}), Ip = v => ({v:+(+v || 0).toFixed(6), s:"ip"}), Fn = f => ({f, s:"n"}), Fp = f => ({f, s:"fp"});
    const PR = "Premissas", col = i => String.fromCharCode(66 + i); /* B, C, D… */
    const pr = [[T(`Split payment (simulação) · ${nome}`)], [`Kinsey BR · ${new Date().toLocaleDateString("pt-BR")} · células em azul são entradas (com a origem); as demais são fórmulas. ${SP.STATUS}`], [],
      [Hd("Premissa"), Hd("Valor"), Hd("Origem")],
      ["Receita bruta anual", In(G.rb), R.p.b?.fonte || "cenário da reforma"],                       /* 5 */
      ["CPV / receita", Ip(G.cpvR), G.b ? G.fonteBal : "perfil"],                                      /* 6 */
      ["Prazo médio de recebimento (dias)", In(G.pmr), P.pmrFonte],                                     /* 7 */
      ["Prazo médio de estocagem (dias)", In(G.pme), G.b ? G.fonteBal : "sem balanço"],                 /* 8 */
      ["Prazo médio de pagamento (dias)", In(G.pmp), G.b ? G.fonteBal : "sem balanço"],                 /* 9 */
      ["Prazo de recolhimento hoje (dias)", In(P.recolh), "aba Split payment (padrão 40)"],                         /* 10 */
      ["Vendas por meio alcançado pelo split", Ip(P.elet), P.eletFonte || "aba Split payment"],                     /* 11 */
      ["Tributos a recolher / receita", Ip(div(G.anos[0].trib, G.rb)), G.b ? G.fonteBal : "padrão 2%"], /* 12 */
      ["Outros ativos operacionais / receita", Ip(div(G.anos[0].outAC, G.rb)), G.b ? G.fonteBal : "—"], /* 13 */
      ["Outros passivos operacionais / receita", Ip(div(G.anos[0].outPC, G.rb)), G.b ? G.fonteBal : "—"], /* 14 */
      ["Custo do capital (a.a.)", Ip(P.taxa), "Selic + 3 p.p. ou informado"],                          /* 15 */
      ["Taxa real de desconto (valuation)", Ip(G.x.wr), G.x.fonte],                                     /* 16 */
      ["Dívida líquida na base", In(G.anos[0].dl0), G.b ? G.fonteBal : "—"],                            /* 17 */
      ["Cenário de retenção", P.cen === "cheia" ? "cheia" : "líquida", "aba Split payment"],                         /* 18 */
      ["Dias até a devolução dos créditos (cenário cheio)", In(P.dev), "aba Split payment"]];                       /* 19 */
    const r = k => `'${PR}'!$B$${k}`;
    /* Fluxos: tributo destacado, créditos e líquido por ano (do cálculo da reforma) */
    const fl = [[T("Imposto separado no pagamento, ano a ano (R$ por ano)")], [], [Hd("Ano"), Hd("CBS/IBS destacado"), Hd("Créditos"), Hd("Líquido"), Hd(`Alcançado pelo split (0 em 2026${P.ini === "2028" ? " e 2027" : P.ini === "parcial" ? "; adesão parcial em 2027" : ""})`), Hd("Efeito do split no capital de giro"), Hd("Custo financeiro")]];
    Sp.anos.forEach((a, i) => { const k = 4 + i; fl.push([a.y, In(a.D), In(a.C), Fn(`B${k}-C${k}`), Fn(`${SP.fator ? SP.fator(a.y, P) : a.y < 2027 ? 0 : 1}*${r(11)}`), Fn(`D${k}*E${k}*(${r(10)}-${r(7)})/365+IF(${r(18)}="cheia",C${k}*E${k}*${r(19)}/365,0)`), Fn(`F${k}*${r(15)}`)]); });
    fl.push([], ["Origem: débito e créditos de CBS/IBS do cenário da reforma (documentos fiscais quando importados; senão parâmetros do segmento), com as frações da transição (EC 132/2023 e LC 214/2025)."]);
    /* Balanço de capital de giro */
    const AN = G.anos, bal = [[T("Balanço de capital de giro projetado (R$, moeda constante)")], [], [Hd("Linha"), ...AN.map(a => Hd(a.base ? `${a.y} (base)` : String(a.y)))]];
    const linha = (rot, fn) => bal.push([rot, ...AN.map((a, i) => fn(col(i), a, i))]);
    linha("Receita bruta", () => Fn(r(5)));                                                                                   /* 4 */
    linha("Clientes", c => Fn(`${c}4*${r(7)}/365`));                                                                            /* 5 */
    linha("Estoques", c => Fn(`${c}4*${r(6)}*${r(8)}/365`));                                                                    /* 6 */
    linha("Outros ativos operacionais", c => Fn(`${c}4*${r(13)}`));                                                             /* 7 */
    linha("(-) Fornecedores", c => Fn(`${c}4*${r(6)}*${r(9)}/365`));                                                            /* 8 */
    linha("(-) Tributos a recolher", c => Fn(`${c}4*${r(12)}`));                                                                /* 9 */
    linha("(-) Outros passivos operacionais", c => Fn(`${c}4*${r(14)}`));                                                       /* 10 */
    linha("NCG sem split", c => Fn(`${c}5+${c}6+${c}7-${c}8-${c}9-${c}10`));                                                    /* 11 */
    linha("Efeito do split payment", (c, a) => { const i = Sp.anos.findIndex(z => z.y === a.y); return i < 0 ? In(0) : Fn(`'Fluxos'!F${4 + i}`); }); /* 12 */
    linha("NCG com split", c => Fn(`${c}11+${c}12`));                                                                           /* 13 */
    linha("Investimento em capital de giro no ano", (c, a, i) => i ? Fn(`${c}13-${col(i - 1)}13`) : In(0));                    /* 14 */
    linha("Financiamento necessário (acumulado)", c => Fn(`MAX(0,${c}12)`));                                                     /* 15 */
    linha("Custo financeiro no ano", (c, a) => { const i = Sp.anos.findIndex(z => z.y === a.y); return i < 0 ? In(0) : Fn(`'Fluxos'!G${4 + i}`); }); /* 16 */
    linha("Dívida líquida com split", c => Fn(`${r(17)}+${c}12`));                                                              /* 17 */
    linha("NCG com split / receita", c => Fp(`${c}13/${c}4`));                                                                  /* 18 */
    linha("Fator de desconto (taxa real)", (c, a) => Fn(`1/(1+${r(16)})^(${a.y}-${ANO_BASE})`));                                /* 19 */
    linha("Investimento a valor presente", c => Fn(`-${c}14*${c}19`));                                                          /* 20 */
    const ult = col(AN.length - 1);
    bal.push([], ["Efeito do split no valor da empresa (soma a valor presente)", Fn(`SUM(B20:${ult}20)`)], ["Efeito da reforma no EBITDA, a valor presente (do diagnóstico)", In(R.dEV)], ["Efeito total no valor da empresa", Fn(`B22+B23`)],
      [], [`Fonte do balanço: ${G.fonteBal}. Clientes, estoques e fornecedores pelos prazos médios; tributos e outros itens pela proporção da receita no balanço-base.`]);
    const abas = [{nome:PR, larguras:[46, 18, 60], linhas:pr}, {nome:"Fluxos", larguras:[10, 18, 18, 18, 22, 24, 18], linhas:fl}, {nome:"Balanço projetado", larguras:[44, ...AN.map(() => 15)], linhas:bal}];
    /* fluxo de caixa único até 2033 (o mesmo do valuation), com fórmulas */
    const FX = fluxoDe(e, R); if (FX){ const N = FX.anos.length, c = k => String.fromCharCode(66 + k), lin = (rot, fn) => fc.push([rot, ...FX.anos.map((a, k) => fn(c(k), a, k))]);
      const fc = [[T(`Fluxo de caixa único até 2033 · ${nome}`)], ["Mesmo fluxo do valuation: entradas em azul (cálculo do sistema) e fórmulas nas demais linhas."], [window.KT_RTALQ ? {v:KT_RTALQ.linhaTexto(R), s:"h"} : ""], [Hd("R$ por ano"), ...FX.anos.map(a => Hd(String(a.y)))]];
      lin("Receita bruta", (q, a) => In(a.rec)); lin("Tributos sobre consumo", (q, a) => In(a.tribCons)); lin("CBS e IBS destacados", (q, a) => In(a.D)); lin("(-) Créditos de CBS e IBS", (q, a) => In(a.C));          /* 4 a 7 */
      lin("CBS e IBS líquidos", q => Fn(`${q}6-${q}7`)); lin("Imposto separado no pagamento (split)", (q, a) => In(a.sep)); lin("EBITDA com a reforma", (q, a) => In(a.eb)); lin("(-) IRPJ e CSLL", (q, a) => In(a.ir)); /* 8 a 11 */
      lin("(-) Investimentos", (q, a) => In(a.capex)); lin("Capital de giro / receita", () => Ip(FX.ncgR)); lin("Capital de giro sem o split", q => Fn(`${q}4*${q}13`)); lin("Efeito do split no capital de giro", (q, a) => In(a.giro)); /* 12 a 15 */
      lin("Capital de giro com o split", q => Fn(`${q}14+${q}15`)); lin("Variação do capital de giro", (q, a, k) => Fn(k ? `${q}16-${c(k - 1)}16` : `${q}16-${q}14`)); lin("Fluxo de caixa livre", q => Fn(`${q}10-${q}11-${q}12-${q}17`)); /* 16 a 18 */
      lin("Custo do capital (a.a.)", () => Ip(FX.taxa)); lin("Custo financeiro do split", q => Fn(`MAX(0,${q}15)*${q}19`)); /* 19 e 20 */
      fc.push([], [`Fonte: valuation (receita, EBITDA, IRPJ/CSLL, investimentos), cálculo da reforma (tributos) e split payment (efeito no capital de giro). Capital de giro: ${FX.ncgFonte}.`]);
      abas.splice(1, 0, {nome:"Fluxo de caixa", larguras:[44, ...FX.anos.map(() => 15)], linhas:fc}); }
    if (A){ const nM = A.ms.length, ult = 3 + nM, ex = [[T("Extratos bancários: entradas por natureza, partes relacionadas e imposto que seria separado")], [], [Hd("Mês"), Hd("Pix"), Hd("Cartão"), Hd("Boleto"), Hd("TED"), Hd("Dinheiro e cheque"), Hd("Outras"), Hd("Entradas operacionais"), Hd("Partes relacionadas"), Hd("Antecipação"), Hd("Não operacionais"), Hd("Alcançado pelo split"), Hd("Separado 2027"), Hd("Separado 2033")]];
      const f27 = Sp.anos.find(a => a.y === 2027), f33 = Sp.anos.find(a => a.y === 2033), tx = a => div(P.cen === "cheia" ? a.D : a.N, R.p.rb || 1), pT = ult + 3;
      A.ms.forEach((m, i) => { const o = A.X.meses[m], k = 4 + i; ex.push([m.split("-").reverse().join("/"), In(o.pix || 0), In(o.cartao || 0), In(o.boleto || 0), In(o.ted || 0), In(o.dinheiro || 0), In(o.outros || 0), Fn(`SUM(B${k}:G${k})`), In(o.partes || 0), In(o.antecipacao || 0), In(o.naoOper || 0), Fn(`SUM(B${k}:E${k})`), Fn(`L${k}*$B$${pT}`), Fn(`L${k}*$B$${pT + 1}`)]); });
      ex.push(["Total", ..."BCDEFGHIJKLMN".split("").map(q => Fn(`SUM(${q}4:${q}${ult})`))]);
      ex.push([], ["Imposto separado / receita (2027)", Ip(tx(f27)), "CBS/IBS do split ÷ receita bruta (aba Fluxos)"], ["Imposto separado / receita (2033)", Ip(tx(f33)), "idem"], ["Participação dos meios alcançados", Fp(`L${ult + 1}/H${ult + 1}`)], ["Partes relacionadas / entradas", Fp(`I${ult + 1}/(H${ult + 1}+I${ult + 1})`)], ["Cobertura da receita mensal", Fp(`AVERAGE(H4:H${ult})/(${r(5)}/12)`)],
        [], [`Arquivos: ${A.X.arquivos.map(a => `${a.arquivo} (${a.n} lançamentos${a.nPartes ? `, ${a.nPartes} com partes relacionadas` : ""})`).join("; ")}. Partes relacionadas (empresa, filiais e grupo), resgates, empréstimos e transferências próprias ficam fora das entradas operacionais.`]);
      abas.push({nome:"Extratos", larguras:[12, 14, 14, 14, 14, 14, 14, 18, 16, 14, 16, 18, 16, 16], linhas:ex}); }
    abas.push({nome:"Fontes", larguras:[40, 90], linhas:[[T("Fontes e regras")], [], [Hd("Item"), Hd("Fonte")], ["Split payment", "LC 214/2025, arts. 31 a 35 (recolhimento na liquidação financeira); regras operacionais em regulamentação"], ["Transição", "EC 132/2023 e LC 214/2025: CBS cheia em 2027; IBS de 2029 a 2033"], ["Balanço", G.fonteBal], ["Taxas", `${G.x.fonte}; custo do capital ${pcs(P.taxa, 1)} a.a.`], ["Extratos", A ? `${A.ms.length} meses importados` : "não importados"]]});
    if (window.KT_RTALQ) KT_RTALQ.comAba(abas, R);
    await rptSave(KT_XLSX.gerar(abas), arq(nome, "xlsx"), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"); }

  /* ---------- PowerPoint ---------- */
  async function pptx(x){ if (typeof ktPptx !== "function") return toast("Gerador de apresentações indisponível");
    const e = x.e, R = R_.simular(e), G = projetar(e, R), A = analisar(e, R), nome = nomeDe(x), slides = [];
    const frame = t => [{x:0, y:0, w:13.333, h:.12, f:"0473C3"}, {x:.6, y:.35, w:12, h:.7, p:[{t, s:26, b:true, c:"011F4B"}]}, {x:.6, y:7.0, w:12, h:.35, p:[{t:`Kinsey BR · Split payment (simulação) · ${nome} · Confidencial`, s:9, c:"5A6578"}]}];
    const linhas = (sh, L, y = 1.4, sz = 15) => sh.push({x:.6, y, w:12.1, h:5.4, p:L.slice(0, 12).map(t => ({t, s:sz, c:"1B2433", sb:220}))});
    const kps = (sh, L) => L.forEach(([l, v, c], i) => sh.push({x:.6 + i * 3.08, y:1.4, w:2.9, h:1.3, f:"EEF3F9", p:[{t:l, s:11, c:"5A6578"}, {t:v, s:20, b:true, c:c || "011F4B", sb:200}]}));
    const barras = (sh, y0, h0) => { const L = G.anos, mx = Math.max(...L.map(a => Math.max(a.ncgSem, a.ncgCom)), 1), bw = 12 / L.length;
      L.forEach((a, i) => { const hs = Math.max(.02, a.ncgSem / mx * h0), hc = Math.max(.02, a.ncgCom / mx * h0); sh.push({x:.6 + i * bw + bw * .12, y:y0 + h0 - hs, w:bw * .34, h:hs, f:"338CED"}, {x:.6 + i * bw + bw * .5, y:y0 + h0 - hc, w:bw * .34, h:hc, f:"E76624"}, {x:.6 + i * bw, y:y0 + h0 + .05, w:bw, h:.3, al:"ctr", p:[{t:String(a.y), s:10, c:"5A6578"}]}); });
      sh.push({x:.6, y:y0 - .45, w:8, h:.35, p:[{t:"Necessidade de capital de giro: azul sem split, laranja com split", s:11, c:"5A6578"}]}); };
    slides.push({bg:"011F4B", sh:[{x:.8, y:1.2, w:11, h:.5, p:[{t:"REFORMA TRIBUTÁRIA · SPLIT PAYMENT (SIMULAÇÃO)", s:16, b:true, c:"7FB8E6"}]}, {x:.8, y:1.9, w:11.5, h:1.4, p:[{t:nome, s:40, b:true, c:"FFFFFF"}]}, {x:.8, y:3.6, w:11, h:.9, p:[{t:`Capital de giro, balanço projetado e caixa de 2026 a 2033 · ${new Date().toLocaleDateString("pt-BR")}`, s:16, c:"C9D6E8"}]}]});
    let sh = frame("Split payment: o que é (e o que não é)"); linhas(sh, COMO.map(([t, d]) => `${t}: ${d}`), 1.4, 12.5); slides.push({sh});
    sh = frame("Resumo"); kps(sh, [["Capital de giro 2027", miP(G.a27.giro), G.a27.giro > 0 ? "C62828" : "2E7D32"], ["Capital de giro 2033", miP(G.a33.giro), G.a33.giro > 0 ? "C62828" : "2E7D32"], ["Custo financeiro 2033", miP(G.a33.custo)], ["Valor da empresa", miP(G.vpGiro)]]);
    linhas(sh, [`Recebe em ${fmD(G.pmr)} dias e recolhe hoje em ~${fmD(G.P.recolh)}: ${G.a33.giro >= 0 ? "perde" : "deixa de financiar"} esse prazo sobre o imposto.`, `NCG de ${miP(G.anos[0].ncgSem)} hoje para ${miP(G.a33.ncgCom)} em 2033 com o split.`, `Efeito total no valor da empresa (reforma + split): ${miP(G.dEVtot)}.`, `Base: ${G.fonteBal}${A ? ` · extratos de ${A.ms.length} meses` : ""}.`, "Previsto na LC 214/2025 (arts. 31 a 35); regras operacionais em regulamentação."], 3.0, 15); slides.push({sh});
    sh = frame("Capital de giro de 2025 a 2033"); barras(sh, 1.7, 3.6); linhas(sh, [G.anos.filter(a => [2025, 2027, 2029, 2031, 2033].includes(a.y)).map(a => `${a.y}: ${miP(a.ncgCom)}`).join("   ·   ")], 5.9, 13); slides.push({sh});
    sh = frame("Balanço de capital de giro projetado"); linhas(sh, G.anos.filter(a => !a.base).map(a => `${a.y}: clientes ${miP(a.cli)} · estoques ${miP(a.est)} · fornecedores ${miP(a.forn)} · split ${miP(a.giro)} · NCG ${miP(a.ncgCom)} · custo ${miP(a.custo)}`), 1.4, 13); slides.push({sh});
    if (A){ sh = frame("Teste com os extratos bancários"); kps(sh, [["Entradas por mês", miP(A.mensal)], ["Meios alcançados", pcs(A.part, 0)], ["Separado por mês 2033", miP(A.sep33M)], ["Antecipação", pcs(A.antPct, 0)]]);
      linhas(sh, [...MEIOS.filter(([k]) => A.meios[k]).map(([k, n]) => `${n}: ${pcs(div(A.meios[k], A.ent), 1)} das entradas (${miP(A.meios[k])})`), ...A.testes.map(t => `${t.t}.`)], 3.0, 13); slides.push({sh}); }
    sh = frame("O que fazer antes de 2027"); linhas(sh, ["Prever a linha de capital de giro e o custo no orçamento de 2027 a 2033.", "Negociar prazos com fornecedores e clientes com o imposto fora do preço.", "Rever antecipação de recebíveis: o valor antecipável cai.", "Vincular a nota fiscal ao boleto, ao Pix e à maquininha (ERP e adquirentes).", "Conciliar diariamente valor recebido, imposto separado e crédito.", "Acompanhar a regulamentação: meios alcançados, créditos e prazos de repasse."]); slides.push({sh});
    await rptSave(ktPptx(slides, `Split payment · ${nome}`), arq(nome, "pptx"), "application/vnd.openxmlformats-officedocument.presentationml.presentation"); }

  window.KT_RTGIRO = {fluxoDe, vFluxo, LINF, secaoFluxo, ctxDe, ehExtratoRows, lerPDFExtrato, remover, somar, DUVIDAS, EXEMPLO, vDuvidas, COMO, LEIS, SP_DOCS, docsSplit, textoPedido, catDoc, vComo, vDocs, bindDocs, mesesDe, itens, balDe, projetar, classifica, lerOFX, lerCSV, lerExtrato, ehExtrato, resumir, analisar, view, bind, pdf, xlsx, pptx, MEIOS};
})();
