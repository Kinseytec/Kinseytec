/* ================= KINSEYTEC · NÚCLEO FINANCEIRO (LEITURA DE BALANCETES E INDICADORES) =================
   Extraído do módulo de Due Diligence do KinseyTec M&A, sem dependência de telas, do Store ou do modelo de targets.
   Entrada: arquivo (CSV, TXT, XLSX, ODS, PDF com tabela) ou linhas já lidas. Saída: balancete normalizado
   {dataBase, meses, contas:[[codigo, descricao, saldo (devedor +, credor -), grupo]]} e os números calculados.
   Depende só do leitor de arquivos da plataforma (IMP: unzip, lerXLSX, lerODS, lerPDF) para arquivos binários.
   Uso:
     const rows = KT_FIN.csv(texto);                  // ou await IMP.lerXLSX(buf)
     const contas = KT_FIN.lerTabela(rows);           // classifica cada conta num grupo de GRUPOS
     const K = KT_FIN.calc({contas, meses:12});       // receita, EBITDA, dívida líquida, capital de giro, PL...
     const I = KT_FIN.indic(K);                       // margens, liquidez, endividamento, ROE, ROA
     const abas = await KT_FIN.planilhas(buf);        // todas as abas de um .xlsx: {nome: linhas}
   Unidade: os saldos ficam em R$ (reais). Telas e relatórios mostram em R$ mi; exceções dizem a unidade. */
(() => {
  const div = (a, b) => b ? a / b : null;
  const norm = t => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const GRUPOS = {
    caixa:["Caixa e aplicações","A","AC"], clientes:["Clientes","A","AC"], pdd:["(−) Perdas esperadas com clientes","A","AC"], estoques:["Estoques","A","AC"], impRec:["Impostos a recuperar","A","AC"], outrosAC:["Outros ativos circulantes","A","AC"],
    rlp:["Realizável a longo prazo","A","ANC"], deposJud:["Depósitos judiciais","A","ANC"], mutuoAtivo:["Mútuos e partes relacionadas (ativo)","A","ANC"], investimentos:["Investimentos","A","ANC"], imobilizado:["Imobilizado","A","ANC"], deprec:["(−) Depreciação e amortização acumuladas","A","ANC"], intangivel:["Intangível","A","ANC"],
    fornecedores:["Fornecedores","P","PC"], empCP:["Empréstimos e financiamentos (CP)","P","PC"], trab:["Obrigações trabalhistas","P","PC"], tribCP:["Obrigações tributárias","P","PC"], adiantCli:["Adiantamentos de clientes","P","PC"], outrosPC:["Outros passivos circulantes","P","PC"],
    empLP:["Empréstimos e financiamentos (LP)","P","PNC"], parcTrib:["Parcelamentos tributários","P","PNC"], provisoes:["Provisões para contingências","P","PNC"], mutuoPassivo:["Mútuos e partes relacionadas (passivo)","P","PNC"], outrosPNC:["Outros passivos não circulantes","P","PNC"],
    pl:["Patrimônio líquido","P","PL"],
    recBruta:["Receita bruta","R","DRE"], deducoes:["(−) Deduções da receita","D","DRE"], cpv:["Custo dos produtos e serviços","D","DRE"], pessoal:["Despesas com pessoal","D","DRE"], prolabore:["Pró-labore","D","DRE"], adm:["Despesas administrativas e gerais","D","DRE"],
    aluguel:["Aluguéis e arrendamentos","D","DRE"], vendas:["Despesas comerciais","D","DRE"], outrasOp:["Outras receitas e despesas operacionais","D","DRE"], naoRec:["Itens não recorrentes","D","DRE"], naoOp:["Resultado não operacional","D","DRE"], da:["Depreciação e amortização","D","DRE"],
    recFin:["Receitas financeiras","R","DRE"], despFin:["Despesas financeiras","D","DRE"], ir:["IRPJ e CSLL","D","DRE"]
  };
  const sec = c => String(c || "").replace(/\D/g, "")[0] || "";
  const sub = c => { const p = String(c || "").split(/[.\-\s\/]/).filter(Boolean); if (p.length > 1) return p[0][0] + "." + p[1][0]; const d = String(c || "").replace(/\D/g, ""); return d.length > 1 ? d[0] + "." + d[1] : d; };
  function classifica(cod, desc){
    const t = norm(desc), s = sec(cod), sb = sub(cod), h = re => re.test(t);
    let S1 = s;
    if (!S1) S1 = h(/receita|custo|despesa|deducao|juros|irpj|csll|resultado/) ? "3" : h(/fornecedor|emprestim|a pagar|a recolher|capital social|reserva|lucros acum|parcelament|provis.*conting/) ? "2" : "1";
    if (S1 === "1"){
      if (h(/acumulad/) && h(/deprecia|amortiza|exaust/)) return "deprec";
      if (h(/(provis|perda|ajuste).*(devedor|duvidos|credit|liquidacao|esperad)|pcld|pecld|\bpdd\b/)) return "pdd";
      if (h(/caixa|banco|aplicac|equivalente|numerario|conta movimento|disponiv|disponibilidade/)) return "caixa";
      if (h(/client|duplicatas a receber|contas a receber|titulos a receber/)) return "clientes";
      if (h(/estoque|mercadoria|materia.prima|produtos? acabad|em elaboracao|embalage|almoxarifado/)) return "estoques";
      if (h(/a recuperar|a compensar|credito.*(icms|pis|cofins|ipi|irpj|csll)/)) return "impRec";
      if (h(/mutuo|socio|partes relacionadas|coligad|controlad/)) return "mutuoAtivo";
      if (h(/deposito.*judic|judicia/)) return "deposJud";
      if (h(/intangiv|software|marca|patente|agio|licenc|direito de uso/)) return "intangivel";
      if (h(/imobiliz|maquina|equipament|edifica|imove|veiculo|movei|terreno|instalac|benfeitor|computador|construc/)) return "imobilizado";
      if (h(/investiment|participac/) && sb !== "1.1") return "investimentos";
      return sb === "1.1" ? "outrosAC" : "rlp";
    }
    if (S1 === "2"){
      if (h(/capital social|capital subscrito|capital integraliz|reserva|lucros? acumulad|prejuizos? acumulad|patrimonio|ajuste de avaliacao|tesouraria|lucros a destinar|resultado do exercicio/)) return "pl";
      if (h(/parcelament|refis|\bpert\b|transacao tribut/)) return "parcTrib";
      if (h(/emprestim|financiament|debentur|capital (de )?giro|leasing|cedula|\bccb\b|bndes|finame|nota promissoria/)) return sb === "2.2" || h(/longo prazo|\blp\b/) ? "empLP" : "empCP";
      if (h(/fornecedor/)) return "fornecedores";
      if (h(/conting|processo|provis.*(trabalh|civel|fiscal|tribut)/)) return "provisoes";
      if (h(/mutuo|socio|partes relacionadas|coligad|controlad/)) return "mutuoPassivo";
      if (h(/salari|ferias|13|decimo|inss|fgts|rescis|pro.labore|encargos sociais|folha|ordenado|trabalhist/)) return "trab";
      if (h(/icms|\bpis\b|cofins|\biss\b|\bipi\b|irpj|csll|imposto|tribut|simples nacional|irrf|\bdas\b/)) return "tribCP";
      if (h(/adiantamento.*client|client.*adiantament/)) return "adiantCli";
      return sb === "2.1" ? "outrosPC" : sb === "2.2" ? "outrosPNC" : "pl";
    }
    if (h(/deduc|devoluc|abatiment|cancelament|(impostos?|tributos?) (sobre|incidentes)|\b(icms|pis|cofins|iss|ipi|simples nacional)\b.*(venda|fatur|servic|receita)|^\(-\)\s*(icms|pis|cofins|iss|ipi|simples)\b/)) return "deducoes";
    if (h(/(receita|rendimento|ganho)s?.*(financeir|aplicac)|juros (ativos|recebidos)|juros.{0,12}ativ|variacao cambial ativa|descontos obtidos/)) return "recFin";
    if (h(/irpj|csll|imposto de renda|contribuicao social sobre o lucro|^ir\b|\bir ?\/ ?cs(ll)?\b|\bir e cs(ll)?\b|provisao para (o )?(ir|imposto de renda)|impostos? sobre o lucro|tributos sobre o lucro/)) return "ir";
    if (h(/nao operaciona|outros resultados nao operac/)) return "naoOp";
    if (h(/venda de (imobiliz|ativo)|alienacao|ganho de capital|indeniza|baixa de imobiliz|nao recorrent|eventua|extraordinar/)) return "naoRec";
    if (h(/outras (receitas|despesas)/)) return "outrasOp";
    if (h(/receita|faturamento|vendas? de (produto|mercador|servic)|prestacao de servic/) && !h(/despesa|custo/)) return "recBruta";
    if (h(/custo|\bcpv\b|\bcmv\b|\bcsp\b/)) return "cpv";
    if (h(/deprecia|amortiza|exaust/)) return "da";
    if (h(/financeir|juros|\biof\b|tarifa banc|variacao cambial passiva|descontos concedidos/)) return "despFin";
    if (h(/pro\W{0,3}labore|retirada.*socio|honorarios? da diretoria|remuneracao.*(socio|administrador)/)) return "prolabore";
    if (h(/aluguel|alugueis|locacao|arrendamento/)) return "aluguel";
    if (h(/salari|pessoal|encargo|ferias|13|inss|fgts|beneficio|vale.(transporte|refeicao|alimentacao)|\bplr\b|ordenado|folha/)) return "pessoal";
    if (h(/venda|comerci|frete|comiss|marketing|publicidade|propaganda/)) return "vendas";
    return "adm";
  }
  /* valor do grupo no sentido natural (ativo e despesa: devedor; passivo, PL e receita: credor) */
  const C = b => (b.contas || []).map(c => c[3] && GRUPOS[c[3]] ? c : [c[0], c[1], c[2], classifica(c[0], c[1])]);
  const natural = (g, saldo) => ["P","R"].includes(GRUPOS[g]?.[1]) ? -saldo : saldo;

  /* ---------------- LEITURA DO BALANCETE ---------------- */
  function numero(v){
    let s = String(v ?? "").trim(); if (!s) return null;
    let dc = ""; const m = s.match(/\s*([DC])\s*$/i); if (m){ dc = m[1].toUpperCase(); s = s.slice(0, m.index).trim(); }
    let neg = /^\(.*\)$/.test(s) || /^-/.test(s) || /-$/.test(s); s = s.replace(/[()R$\s-]/g, "");
    if (!s || !/\d/.test(s)) return null;
    const lc = s.lastIndexOf(","), ld = s.lastIndexOf(".");
    if (lc > -1 && ld > -1) s = lc > ld ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
    else if (lc > -1) s = s.replace(/\./g, "").replace(",", ".");
    else if ((s.match(/\./g) || []).length > 1) s = s.replace(/\./g, "");
    const n = parseFloat(s); if (!isFinite(n)) return null;
    return {v: neg ? -n : n, dc};
  }
  function lerTabela(rows){
    rows = rows.map(r => (r || []).map(c => String(c ?? "").trim())).filter(r => r.some(Boolean));
    const isCod = c => /^\d[\d.\-\/]*$/.test(c) && c.replace(/\D/g, "").length >= 1;
    let hi = rows.slice(0, 20).findIndex(r => r.some(c => /^(conta|codigo|cod\.?|classifica|reduzid)/i.test(norm(c))) && r.some(c => /descri|nome|titulo|historico/i.test(norm(c))));
    let ci = {cod:-1, desc:-1, saldo:-1, dc:-1, deb:-1, cred:-1, ini:-1};
    if (hi > -1){
      const H = rows[hi].map(norm);
      H.forEach((h, i) => {
        if (ci.cod < 0 && /^(conta|codigo|cod\.?|classifica)/.test(h) && !/descri/.test(h)) ci.cod = i;
        if (ci.desc < 0 && /descri|nome|titulo|historico/.test(h)) ci.desc = i;
        if (/saldo (final|atual)/.test(h)) ci.saldo = i;
        if (/saldo (anterior|inicial)/.test(h)) ci.ini = i;
        if (/^debito|debitos/.test(h)) ci.deb = i;
        if (/^credito|creditos/.test(h)) ci.cred = i;
        if (/^d\/?c$|^natureza$|^dc$/.test(h)) ci.dc = i; });
      if (ci.saldo < 0){ const ss = H.map((h, i) => /saldo/.test(h) && i !== ci.ini ? i : -1).filter(i => i > -1); if (ss.length) ci.saldo = ss[ss.length - 1]; }
      if (ci.cod < 0) ci.cod = rows[hi + 1]?.findIndex(isCod) ?? 0;
    } else {
      const amostra = rows.slice(0, 30).filter(r => r.some(isCod));
      ci.cod = amostra.length ? amostra[0].findIndex(isCod) : 0; ci.desc = ci.cod + 1;
      const nums = amostra[0] ? amostra[0].map((c, i) => numero(c) && i > ci.desc ? i : -1).filter(i => i > -1) : []; ci.saldo = nums[nums.length - 1] ?? -1;
    }
    const corpo = rows.slice(hi + 1), out = [];
    corpo.forEach(r => {
      const cod = r[ci.cod] || "", desc = r[ci.desc] || ""; if (!desc && !cod) return; if (!isCod(cod)) return;
      let n = ci.saldo > -1 ? numero(r[ci.saldo]) : null;
      if (n && !n.dc && ci.dc > -1 && /^[DC]$/i.test(r[ci.dc] || "")) n.dc = r[ci.dc].toUpperCase();
      if (n && !n.dc && ci.saldo > -1 && /^[DC]$/i.test(r[ci.saldo + 1] || "")) n.dc = r[ci.saldo + 1].toUpperCase();
      if (!n && ci.deb > -1 && ci.cred > -1){ const a = numero(r[ci.ini])?.v || 0, d = numero(r[ci.deb])?.v || 0, c = numero(r[ci.cred])?.v || 0; n = {v: a + d - c, dc: "S"}; }
      if (!n) return; out.push({cod, desc, n});
    });
    if (!out.length) throw new Error("Não encontrei contas com código e saldo. Confira se a planilha tem as colunas conta, descrição e saldo final.");
    /* só contas analíticas (sem as sintéticas, que somam as de baixo) */
    const cods = out.map(o => o.cod);
    const folhas = out.filter(o => !cods.some(c => c !== o.cod && c.length > o.cod.length && c.startsWith(o.cod) && (/[.\-]/.test(o.cod) ? /[.\-]/.test(c[o.cod.length]) : true)));
    const temSinal = folhas.some(o => o.n.v < 0) || folhas.some(o => o.n.dc);
    return folhas.map(o => {
      const g = classifica(o.cod, o.desc); let v = o.n.v;
      if (o.n.dc === "C") v = -Math.abs(v); else if (o.n.dc === "D") v = Math.abs(v);
      else if (!temSinal){ const contra = ["deprec","pdd"].includes(g) || /^\(-\)/.test(o.desc); const credor = ["P","R"].includes(GRUPOS[g][1]);
        v = Math.abs(v) * ((credor ? -1 : 1) * (contra ? -1 : 1)); if (["naoRec","naoOp","outrasOp"].includes(g) && /receita|ganho/.test(norm(o.desc))) v = -Math.abs(o.n.v); }
      return [o.cod, o.desc, Math.round(v * 100) / 100, g];
    });
  }
  async function lerArquivo(f){
    const n = f.name.toLowerCase(), buf = await f.arrayBuffer();
    if (/\.xlsx$|\.xlsm$/.test(n)) return lerTabela(await IMP.lerXLSX(buf));
    if (/\.ods$/.test(n)) return lerTabela(await IMP.lerODS(buf));
    if (/\.xls$/.test(n)) throw new Error("Arquivo .xls antigo: salve como .xlsx ou CSV e importe de novo.");
    if (/\.pdf$/.test(n)){ const L = await IMP.lerPDF(buf); const r = lerTabela((L || []).map(l => Array.isArray(l) ? l : String(l).split(/\s{2,}|\t/))); if (!r || !r.length) throw new Error("PDF sem tabela de contas legível: envie o balancete em Excel ou CSV."); return r; }
    let t = new TextDecoder("utf-8").decode(buf); if (t.includes("\uFFFD")) t = new TextDecoder("latin1").decode(buf);
    return lerTabela(csv(t));
  }
  function csv(t){
    const ls = t.split(/\r?\n/).filter(l => l.trim()); if (!ls.length) return [];
    const sep = ["\t", ";", "|", ","].map(c => [c, ls.slice(0, 10).reduce((a, l) => a + l.split(c).length - 1, 0)]).sort((a, b) => b[1] - a[1])[0][0];
    return ls.map(l => { const out = []; let cur = "", q = false; for (const ch of l){ if (ch === '"') q = !q; else if (ch === sep && !q){ out.push(cur); cur = ""; } else cur += ch; } out.push(cur); return out; });
  }

  /* ---------------- CÁLCULOS ---------------- */
  function calc(b){
    const G = Object.fromEntries(Object.keys(GRUPOS).map(k => [k, 0])); let soma = 0;
    const pos = {AC:0, ANC:0, PC:0, PNC:0, ok:true, n:0};
    C(b).forEach(([cod, , v, g]) => { if (!GRUPOS[g]) return; G[g] += natural(g, v); soma += v;
      const tp = GRUPOS[g][1], lado = GRUPOS[g][2]; if (lado === "DRE" || lado === "PL") return; const sb = sub(cod); pos.n++;
      if (tp === "A" && (sb === "1.1" || sb === "1.2")) pos[sb === "1.1" ? "AC" : "ANC"] += natural(g, v);
      else if (tp === "P" && (sb === "2.1" || sb === "2.2")) pos[sb === "2.1" ? "PC" : "PNC"] += natural(g, v);
      else pos.ok = false; });
    const f = 12 / (+b.meses || 12), K = {G, f, soma};
    K.recBruta = G.recBruta * f; K.deducoes = G.deducoes * f; K.recLiq = K.recBruta - K.deducoes; K.cpv = G.cpv * f; K.lucroBruto = K.recLiq - K.cpv;
    K.despOp = (G.pessoal + G.prolabore + G.adm + G.aluguel + G.vendas + G.outrasOp + G.naoRec) * f; K.naoOp = -G.naoOp * f; /* resultado não operacional: abaixo do EBIT */
    K.ebitda = K.lucroBruto - K.despOp; K.da = G.da * f; K.ebit = K.ebitda - K.da; K.resFin = (G.recFin - G.despFin) * f; K.despFin = G.despFin * f;
    K.lair = K.ebit + K.resFin + K.naoOp; K.ir = G.ir * f; K.ll = K.lair - K.ir;
    const s = ks => ks.reduce((a, k) => a + G[k], 0);
    K.caixa = G.caixa; K.AC = s(["caixa","clientes","pdd","estoques","impRec","outrosAC"]); K.ANC = s(["rlp","deposJud","mutuoAtivo","investimentos","imobilizado","deprec","intangivel"]); K.AT = K.AC + K.ANC;
    K.PC = s(["fornecedores","empCP","trab","tribCP","adiantCli","outrosPC"]); K.PNC = s(["empLP","parcTrib","provisoes","mutuoPassivo","outrosPNC"]);
    /* quando todas as contas patrimoniais têm o código do plano (1.1/1.2/2.1/2.2), vale a posição do balanço (ex.: parcelamento ou mútuo no circulante) */
    if (pos.ok && pos.n){ K.AC = pos.AC; K.ANC = pos.ANC; K.AT = K.AC + K.ANC; K.PC = pos.PC; K.PNC = pos.PNC; K.porPosicao = true; }
    K.llPeriodo = (G.recBruta - G.deducoes - G.cpv - G.pessoal - G.prolabore - G.adm - G.aluguel - G.vendas - G.outrasOp - G.naoRec - G.naoOp - G.da + G.recFin - G.despFin - G.ir);
    K.PL = G.pl + K.llPeriodo;
    K.fecha = Math.abs(soma) <= Math.max(1, Math.abs(K.AT) * .001);
    K.divBruta = G.empCP + G.empLP; K.dl = K.divBruta - K.caixa;
    K.ncg = (G.clientes + G.pdd + G.estoques + G.impRec + G.outrosAC) - (G.fornecedores + G.trab + G.tribCP + G.adiantCli + G.outrosPC);
    K.pmr = div(G.clientes, K.recBruta) * 365; K.pme = div(G.estoques, K.cpv) * 365; K.pmp = div(G.fornecedores, K.cpv) * 365;
    K.ciclo = (K.pmr || 0) + (K.pme || 0) - (K.pmp || 0);
    return K;
  }
  function indic(K, A){ /* A = soma dos efeitos aprovados (anuais) */
    A = A || {ebitda:0, divida:0, ncg:0, pl:0, lucro:0};
    const e = K.ebitda + A.ebitda, dl = K.dl + A.divida, pl = K.PL + A.pl, ll = K.ll + A.lucro, ncg = K.ncg + A.ncg;
    return {ebitda:e, dl, pl, ll, ncg, mBruta:div(K.lucroBruto, K.recLiq), mEbitda:div(e, K.recLiq), mLiq:div(ll, K.recLiq), dlEbitda:div(dl, e), cobJuros:div(e, K.despFin),
      lc:div(K.AC, K.PC), ls:div(K.AC - K.G.estoques, K.PC), li:div(K.caixa, K.PC), lg:div(K.AC + K.G.rlp + K.G.deposJud + K.G.mutuoAtivo, K.PC + K.PNC),
      endiv:div(K.PC + K.PNC + A.divida, K.AT), compos:div(K.PC, K.PC + K.PNC), roe:div(ll, pl), roa:div(ll, K.AT), ncgRec:div(ncg, K.recLiq)};
  }

  /* ---------------- PROCEDIMENTOS AUTOMÁTICOS ---------------- */

  async function planilhas(buf){
    const z = await IMP.unzip(buf), X = async n => z[n] ? new DOMParser().parseFromString(await z[n].get(), "application/xml") : null, by = (d, t) => [...d.getElementsByTagName(t)];
    const ss = [], sx = await X("xl/sharedStrings.xml"); if (sx) by(sx, "si").forEach(si => ss.push(by(si, "t").map(t => t.textContent).join("")));
    const wb = await X("xl/workbook.xml"), rel = await X("xl/_rels/workbook.xml.rels"), R = {}, out = {}; if (!wb || !rel) throw new Error("Arquivo Excel inválido.");
    by(rel, "Relationship").forEach(r => R[r.getAttribute("Id")] = r.getAttribute("Target"));
    const col = r => { let c = 0; for (const ch of r.match(/^[A-Z]+/)[0]) c = c * 26 + ch.charCodeAt(0) - 64; return c - 1; };
    for (const sh of by(wb, "sheet")){ const t = R[sh.getAttribute("r:id")]; if (!t) continue; const d = await X("xl/" + t.replace(/^\/?xl\//, "")); if (!d) continue; const rows = [];
      by(d, "row").forEach(row => { const a = []; by(row, "c").forEach(c => { const ty = c.getAttribute("t"), v = by(c, "v")[0]?.textContent ?? ""; a[col(c.getAttribute("r"))] = ty === "s" ? ss[+v] ?? "" : ty === "inlineStr" ? by(c, "t").map(x => x.textContent).join("") : v; });
        rows[+row.getAttribute("r") - 1] = Array.from(a, x => (x ?? "").toString().trim()); });
      out[sh.getAttribute("name")] = Array.from(rows, r => r || []); }
    return out;
  }

  window.KT_FIN = {GRUPOS, classifica, numero, lerTabela, lerArquivo, csv, calc, indic, planilhas, norm, div};
  /* compatibilidade com os leitores de planilha completa (bev.js) e SPED (sped.js), escritos para o M&A */
  if (!window.KT_DD) window.KT_DD = window.KT_FIN;
  if (!window.KT_DDWB) window.KT_DDWB = {planilhas};
})();
