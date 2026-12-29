/* ================= KINSEY CAPITAL · AVALIAÇÃO DE ATIVOS · LAUDO, CIB, CONTABILIDADE E WORKBOOKS =================
   Aba "Laudo e workbooks" da Avaliação de ativos:
   1) data-base do controle individual de bens (CIB) e do laudo de avaliação, ambas obrigatórias;
   2) importação do laudo de ativos (Excel, CSV ou PDF com tabela): cada bem do laudo é ligado ao bem do CIB pelo código
      (ou pela descrição) e o sistema aproveita as informações dos dois (valor de mercado, valor de reposição, vida útil
      total e remanescente, taxa de depreciação, estado e valor residual);
   3) red flags: laudo × CIB (vida útil, taxa de depreciação, vida remanescente, bens sem par, data-base diferente),
      laudo × contabilidade (mais ou menos-valia relevante) e CIB × balancete (custo e depreciação acumulada);
   4) PPA: o valor justo de cada bem usa, nesta ordem, o valor do consultor (workbook), as cotações de mercado e o laudo;
      pesquisa de mercado por bem e valor realizável (valor residual de venda líquido das despesas de venda);
   5) workbook de avaliação de ativos com fórmulas, em R$ mil, para o consultor; os workbooks analisados (o próprio,
      revisado, ou de outros avaliadores) são importados de volta e aproveitados bem a bem. */
if (window.KT_DD && window.KT_ATV) (() => {
  const D = KT_DD, A = KT_ATV, {mi, pc} = D;
  const n = v => v == null || v === "" ? null : typeof v === "number" ? (isFinite(v) ? v : null) : (x => isFinite(x) ? x : null)(parseFloat(String(v).replace(/[R$\s%]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".")));
  const nrm = t => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim();
  const chave = c => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^0+(?=\d)/, "");
  const dBR = iso => { const m = String(iso || "").match(/(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[3]}/${m[2]}/${m[1]}` : "—"; };
  const dias = (a, b) => a && b ? Math.abs((new Date(a + "T12:00:00") - new Date(b + "T12:00:00")) / 864e5) : null;
  const mil = v => v == null || !isFinite(v) ? "" : Math.round(v / 100) / 10;
  const bens = s => A.bens(s), cfg = s => A.cfg(s);

  /* ---------- leitura do laudo ou de um workbook analisado ---------- */
  const COL = {cod:/^(c[oó]d(igo)?|plaqueta|patrim\w*|tag|chapa|n[ºo°]? ?(do )?(bem|patrim)|item|id)\b/, desc:/descri|^bem$|^ativo$|denomina/,
    vjC:/valor justo (adotado|final)? ?\(?consultor|valor justo adotado/, vidaC:/vida (util )?remanescente \(?consultor/, obs:/observa/,
    vj:/valor justo|valor de mercado|valor (de )?avalia|valor (atual|venal) de mercado|^vm\b|valor adotado|valor apurado/, vrn:/reposi[cç][aã]o|valor (do bem )?novo|^vrn\b/,
    vidaT:/vida [uú]til( total| estimada)?\b(?!.*remanesc)|^vut\b/, vidaR:/remanescente|vida restante|^vur\b/, taxa:/taxa|% ?a\.?a/, estado:/estado|conserva|condi[cç]/,
    resid:/residual|valor de venda|realiz/, cont:/cont[aá]bil|l[ií]quido/};
  function lerTabelaLaudo(rows){
    rows = (rows || []).map(r => [...(r || [])].map(c => c == null ? "" : c)).filter(r => r.some(c => String(c).trim()));
    const sc = r => r.reduce((t, c) => t + (Object.values(COL).some(re => re.test(nrm(c))) ? 1 : 0), 0);
    let hi = 0, best = -1; rows.slice(0, 30).forEach((r, i) => { const p = sc(r); if (p > best){ best = p; hi = i; } });
    if (best < 2) throw new Error("não encontrei o cabeçalho (código, descrição e valor ou vida útil)");
    const H = rows[hi].map(nrm), usados = new Set(), ix = re => { const j = H.findIndex((h, k) => re.test(h) && !usados.has(k)); if (j >= 0) usados.add(j); return j; };
    const c = {}; ["vjC", "vidaC", "obs", "cod", "desc", "vidaR", "vrn", "resid", "vj", "vidaT", "taxa", "estado", "cont"].forEach(k => c[k] = ix(COL[k]));
    if (c.cod < 0 && c.desc < 0) throw new Error("a planilha precisa ter o código (plaqueta) ou a descrição do bem");
    /* unidade: R$ mil no título ou no cabeçalho (como no workbook do sistema) */
    const topo = nrm(rows.slice(0, hi + 1).map(r => r.join(" ")).join(" ")), esc = /r\$ ?mil\b|milhares|\(mil\)/.test(topo) ? 1e3 : /r\$ ?mi\b|milh(oes|ao)/.test(topo) ? 1e6 : 1;
    const v = (r, k) => c[k] >= 0 ? r[c[k]] : "", m = (r, k) => { const x = n(v(r, k)); return x == null ? null : x * esc; };
    return rows.slice(hi + 1).map(r => { const taxa = n(v(r, "taxa"));
      return {cod:String(v(r, "cod") || "").trim(), desc:String(v(r, "desc") || "").trim(), vj:m(r, "vj"), vjC:m(r, "vjC"), vrn:m(r, "vrn"), resid:m(r, "resid"), cont:m(r, "cont"),
        vidaT:n(v(r, "vidaT")), vidaR:n(v(r, "vidaR")), vidaC:n(v(r, "vidaC")), taxa:taxa == null ? null : taxa > 1 ? taxa / 100 : taxa, estado:String(v(r, "estado") || "").trim(), obs:String(v(r, "obs") || "").trim()}; })
      .filter(x => (x.cod || x.desc) && !/^total/i.test(x.desc) && [x.vj, x.vjC, x.vrn, x.vidaT, x.vidaR, x.taxa, x.vidaC, x.resid].some(y => y != null));
  }
  async function lerArquivo(f){
    const buf = await f.arrayBuffer(), nm = f.name.toLowerCase();
    if (/\.xlsx$|\.xlsm$/.test(nm)){ const P = await KT_FIN_PLANILHAS(buf); let melhor = null;
      for (const [aba, rows] of Object.entries(P)){ try{ const L = lerTabelaLaudo(rows); if (!melhor || L.length > melhor.L.length) melhor = {L, aba}; }catch(e){} }
      if (!melhor) throw new Error("nenhuma aba com bens e valores reconhecida"); return melhor; }
    if (/\.pdf$/.test(nm)){ const L = await IMP.lerPDF(buf); return {L:lerTabelaLaudo((L || []).map(l => Array.isArray(l) ? l : String(l).split(/\s{2,}|\t/))), aba:"PDF"}; }
    let t = new TextDecoder("utf-8").decode(buf); if (t.includes("\uFFFD")) t = new TextDecoder("latin1").decode(buf);
    return {L:lerTabelaLaudo(D.csv(t)), aba:"texto"}; }
  const KT_FIN_PLANILHAS = buf => window.KT_DDWB?.planilhas ? KT_DDWB.planilhas(buf) : IMP.lerXLSX(buf).then(rows => ({Planilha:rows}));

  /* liga cada linha ao bem do CIB e grava (laudo ou workbook) */
  async function aplicar(s, L, tipo, info){
    const B = bens(s), porCod = new Map(), porDesc = new Map(); B.forEach(a => { if (a.codigo) porCod.set(chave(a.codigo), a); porDesc.set(nrm(a.descricao), a); });
    const up = [], semPar = []; let lig = 0;
    L.forEach((x, i) => { const a = (x.cod && porCod.get(chave(x.cod))) || (x.desc && porDesc.get(nrm(x.desc)));
      const dado = tipo === "laudo" ? {vj:x.vj, vrn:x.vrn, vidaTotal:x.vidaT, vidaRem:x.vidaR, taxa:x.taxa, estado:x.estado, residual:x.resid, contabil:x.cont, dataBase:info.dataBase, arquivo:info.arquivo}
        : {vj:x.vjC ?? x.vj, vidaRem:x.vidaC ?? x.vidaR, residual:x.resid, obs:x.obs, arquivo:info.arquivo, em:nowISO()};
      if (a){ lig++; const {id, ...o} = a; up.push([id, {...o, [tipo === "laudo" ? "laudo" : "wb"]:dado}]); }
      else if (tipo === "laudo"){ semPar.push(x); up.push([`atl${Date.now().toString(36)}${i.toString(36)}`, {alvoId:s.id, origem:"laudo", codigo:x.cod || `LAUDO-${i + 1}`, descricao:x.desc || "Bem do laudo sem cadastro no CIB", grupo:"", custo:0, deprAcum:0, vlContabil:0, laudo:dado}]); } });
    await A.gravarMuitos(up);
    const reg = {arquivo:info.arquivo, aba:info.aba || "", dataBase:info.dataBase || "", em:nowISO(), por:Store.me?.email || "", linhas:L.length, ligados:lig, semPar:semPar.length, origem:info.origem || ""};
    await D.up(s, {ativos:{[tipo === "laudo" ? "laudos" : "workbooks"]:{["x" + Date.now().toString(36)]:reg}, ...(tipo === "laudo" && info.dataBase ? {dataBaseLaudo:info.dataBase} : {})}});
    return reg;
  }

  /* ---------- comparação e red flags ---------- */
  function comparar(s){
    const C = cfg(s), L = bens(s), R = [], add = (nivel, a, tema, txt) => R.push({nivel, cod:a ? a.codigo : "", desc:a ? a.descricao : "", tema, txt});
    const comLaudo = L.filter(a => a.laudo), cib = L.filter(a => a.origem !== "laudo" && a.origem !== "sobra");
    const dbCib = C.dataBaseCib || C.dataBase || "", dbL = C.dataBaseLaudo || "", dbDD = s.perfil?.dataBase || "";
    if (!dbCib) add("alto", null, "data-base", "Informe a data-base do controle individual de bens (CIB).");
    if (comLaudo.length && !dbL) add("alto", null, "data-base", "Informe a data-base do laudo de avaliação.");
    const PD = A.posicaoDB(s), BC = A.balConfronto(s), mA = p => p ? p.slice(5, 7) + "/" + p.slice(0, 4) : "";
    if (dbCib && dbL && dias(dbCib, dbL) > 15) add("medio", null, "data-base", `Laudo (${dBR(dbL)}) e CIB (${dBR(dbCib)}) com datas-base diferentes. A depreciação parte do ${PD.fonte === "laudo" ? "laudo" : "CIB"}, o de data-base mais recente, e é levada à data-base dos trabalhos (${dBR(PD.db)}).`);
    if (dbDD && dbCib && dias(dbDD, dbCib) > 15) add("medio", null, "data-base", `CIB (${dBR(dbCib)}) em data diferente da data-base dos trabalhos (${dBR(dbDD)}): a depreciação acumulada foi ${PD.anos > 0 ? "avançada" : "recuada"} ${Math.round(Math.abs(PD.anos) * 12)} meses pela depreciação anual contábil, de ${mi(PD.dep0)} para ${mi(PD.depDB)}.`);
    if (!dbDD) add("medio", null, "data-base", "Data-base dos trabalhos não informada no perfil do target: por enquanto vale a data-base do CIB.");
    comLaudo.forEach(a => { const l = a.laudo, vC = n(a.vidaUtil), vL = n(l.vidaTotal), tC = vC ? 1 / vC : null, tL = l.taxa ?? (vL ? 1 / vL : null), cont = n(a.vlContabil);
      if (a.origem === "laudo") add("alto", a, "sem par", "Bem do laudo sem cadastro no CIB: confirme a existência e o registro contábil.");
      if (vC && vL && Math.abs(vC - vL) >= Math.max(2, vC * .2)) add("medio", a, "vida útil", `Vida útil: CIB ${fmt(vC, 0)} anos × laudo ${fmt(vL, 0)} anos.`);
      if (tC && tL && Math.abs(tC - tL) > .02) add("medio", a, "taxa de depreciação", `Taxa de depreciação: CIB ${pc(tC)} × laudo ${pc(tL)} ao ano.`);
      if (a.vidaRemCont != null && l.vidaRem != null && Math.abs(n(a.vidaRemCont) - l.vidaRem) > 2) add("medio", a, "vida remanescente", `Vida remanescente: contábil ${fmt(n(a.vidaRemCont), 1)} anos × laudo ${fmt(l.vidaRem, 1)} anos.`);
      if (l.vj > 0 && cont > 0 && Math.abs(l.vj - cont) / cont > .3) add(Math.abs(l.vj - cont) / cont > 1 ? "alto" : "medio", a, l.vj > cont ? "mais-valia" : "menos-valia", `Laudo ${mi(l.vj)} × contábil ${mi(cont)} (${l.vj > cont ? "+" : "−"}${pc(Math.abs(l.vj - cont) / cont, 0)}).`);
      if (l.vj > 0 && l.vrn > 0 && l.vj > l.vrn * 1.02) add("medio", a, "laudo", `Valor de mercado (${mi(l.vj)}) acima do valor de reposição de um bem novo (${mi(l.vrn)}).`);
      if (l.contabil > 0 && cont > 0 && Math.abs(l.contabil - cont) / cont > .05) add("medio", a, "contábil", `Valor contábil no laudo ${mi(l.contabil)} × CIB ${mi(cont)}.`); });
    const semLaudo = cib.filter(a => !a.laudo), vSem = semLaudo.reduce((t, a) => t + Math.max(0, n(a.vlContabil) || 0), 0), vTot = cib.reduce((t, a) => t + Math.max(0, n(a.vlContabil) || 0), 0);
    if (comLaudo.length && semLaudo.length) add(vSem / (vTot || 1) > .2 ? "alto" : "medio", null, "sem par", `${semLaudo.length} bem(ns) do CIB sem avaliação no laudo (${pc(vSem / (vTot || 1), 0)} do valor contábil).`);
    /* CIB × contabilidade (balancete da data-base) */
    const bal = BC.usado ? {imob:BC.usado.imob, dep:BC.usado.dep, per:BC.usado.per, arq:BC.usado.arq} : null, custo = PD.custo, dep = PD.depDB;
    if (!bal && custo) add("alto", null, "contabilidade", BC.nPer ? `Nenhum dos ${BC.nPer} balancete(s) importado(s) tem contas de imobilizado lidas${BC.ultimo ? ` (o último é ${mA(BC.ultimo.per)}${BC.ultimo.arq ? ", " + BC.ultimo.arq : ""})` : ""}: o confronto do CIB com a contabilidade não foi feito. Confira a leitura do balancete na Base das análises.` : "Nenhum balancete importado: o confronto do CIB com a contabilidade não foi feito.");
    if (bal && custo){ const d1 = custo - bal.imob, d2 = dep - bal.dep, ref = `balancete de ${mA(bal.per)}`;
      if (Math.abs(d1) > Math.max(1e4, bal.imob * .02)) add("alto", null, "contabilidade", `Custo dos bens no CIB ${mi(custo)} × imobilizado no ${ref} ${mi(bal.imob)} (diferença ${mi(d1)}).`);
      if (Math.abs(d2) > Math.max(1e4, bal.dep * .02)) add("medio", null, "contabilidade", `Depreciação acumulada do CIB na data-base dos trabalhos ${mi(dep)}${Math.abs(PD.depDB - PD.dep0) > 1 ? ` (no CIB de ${dBR(dbCib)}: ${mi(PD.dep0)})` : ""} × ${ref} ${mi(bal.dep)} (diferença ${mi(d2)}).`);
      if (BC.depois) add("medio", null, "data-base", `O ${ref} é posterior à data-base dos trabalhos (${dBR(PD.db)}): não há balancete com imobilizado até ela.`); }
    return {R, comLaudo:comLaudo.length, cib:cib.length, semLaudo:semLaudo.length, bal, custo, dep, dbCib, dbL, BC, PD};
  }

  /* ---------- pesquisa de mercado (apoio às cotações) ---------- */
  const busca = d => { const q = encodeURIComponent(String(d || "").replace(/\s+/g, " ").slice(0, 80));
    return `<a href="https://lista.mercadolivre.com.br/${q}" target="_blank" rel="noopener">Mercado Livre</a> · <a href="https://www.olx.com.br/brasil?q=${q}" target="_blank" rel="noopener">OLX</a> · <a href="https://www.google.com/search?tbm=shop&q=${q}" target="_blank" rel="noopener">Google Shopping</a>`; };

  /* ---------- workbook de avaliação de ativos (com fórmulas, R$ mil) ---------- */
  async function workbook(s){
    const C = cfg(s), L = bens(s).slice().sort((x, y) => (n(y.vlContabil) || 0) - (n(x.vlContabil) || 0)), X = comparar(s), nome = s.mandato?.codinome || s.nome;
    const T = v => ({v, s:"t"}), H = v => ({v, s:"h"}), I = v => ({v:v == null ? "" : v, s:"i"}), IP = v => ({v:v ?? 0, s:"ip"}), F = (f, st) => ({f, s:st || "n"}), FP = f => ({f, s:"fp"});
    const desp = (C.despVenda ?? 5) / 100;
    const prem = {nome:"Premissas", larguras:[52, 18, 50], linhas:[[T(`Premissas da avaliação de ativos · ${nome}`)], ["Valores em R$ mil (milhares de reais). Células em azul são entradas do consultor; as demais são fórmulas."], [],
      [H("Premissa"), H("Valor"), H("Fonte")], ["Data-base do CIB", C.dataBaseCib || C.dataBase || "informar", "cadastro da avaliação"], ["Data-base do laudo", C.dataBaseLaudo || "informar", "laudo importado"],
      ["Despesas de venda (% do valor justo)", IP(desp), "valor realizável líquido"], ["Diferença de vida útil que gera alerta (anos)", I(2), "padrão Kinsey"], ["Mais ou menos-valia relevante (% do contábil)", IP(.3), "padrão Kinsey"]]};
    const r0 = 5, linhas = L.map((a, i) => { const r = r0 + i, e = A.avaliar(s, a), l = a.laudo || {}, w = a.wb || {};
      return [a.codigo || "", a.descricao || "", a.grupo || "", mil(n(a.custo)), mil(n(a.deprAcum)), F(`D${r}-E${r}`), n(a.vidaUtil) ?? "", F(`IFERROR(1/G${r},0)`, "fp"),
        l.vidaTotal ?? "", l.taxa != null ? {v:l.taxa, s:"p"} : F(`IFERROR(1/I${r},0)`, "fp"), l.vidaRem ?? "", mil(l.vj), mil(e.cot?.length ? e.vj : null), I(w.vj != null ? mil(w.vj) : null),
        F(`IF(N${r}>0,N${r},IF(M${r}>0,M${r},L${r}))`), F(`O${r}-F${r}`), F(`O${r}*(1-Premissas!$B$7)`),
        F(`IF(AND(G${r}>0,I${r}>0,ABS(G${r}-I${r})>=Premissas!$B$8),"vida útil; ","")&IF(AND(F${r}>0,L${r}>0),IF(ABS(L${r}-F${r})/F${r}>Premissas!$B$9,"mais/menos-valia; ",""),"")&IF(AND(L${r}="",F${r}>0),"sem laudo","")`),
        I(w.obs || "")]; });
    const fim = r0 + Math.max(0, linhas.length - 1);
    const bensA = {nome:"Bens", larguras:[14, 44, 22, 13, 13, 13, 10, 10, 10, 10, 10, 14, 14, 15, 15, 14, 15, 30, 40], congela:[4, 2], linhas:[[T(`Bens · CIB × laudo × valor justo · ${nome}`)],
      ["Valores em R$ mil. Coluna N: valor justo adotado pelo consultor (entrada). Valor justo final: consultor, senão cotações de mercado, senão laudo."], [],
      [H("Código"), H("Descrição"), H("Grupo"), H("Custo (R$ mil)"), H("Depr. acumulada (R$ mil)"), H("Contábil (R$ mil)"), H("Vida útil CIB"), H("Taxa CIB"), H("Vida útil laudo"), H("Taxa laudo"), H("Vida rem. laudo"),
        H("Valor laudo (R$ mil)"), H("Cotações de mercado (R$ mil)"), H("Valor justo adotado (consultor) (R$ mil)"), H("Valor justo final (R$ mil)"), H("Mais ou menos-valia (R$ mil)"), H("Valor realizável líquido (R$ mil)"), H("Alertas"), H("Observação do consultor")], ...linhas]};
    const resumo = {nome:"Resumo", larguras:[52, 18, 18, 18], linhas:[[T(`Resumo da avaliação de ativos · ${nome}`)], ["Valores em R$ mil. Totais com fórmulas sobre a aba Bens."], [],
      [H("Item"), H("Valor (R$ mil)")], ["Custo de aquisição (CIB)", F(`SUM(Bens!D${r0}:D${fim})`)], ["Depreciação acumulada (CIB)", F(`SUM(Bens!E${r0}:E${fim})`)], ["Valor contábil (CIB)", F(`SUM(Bens!F${r0}:F${fim})`)],
      ["Valor do laudo", F(`SUM(Bens!L${r0}:L${fim})`)], ["Valor justo final", F(`SUM(Bens!O${r0}:O${fim})`)], ["Mais ou menos-valia (leva ao PPA)", F(`SUM(Bens!P${r0}:P${fim})`)], ["Valor realizável líquido", F(`SUM(Bens!Q${r0}:Q${fim})`)],
      [], [H("Conciliação com a contabilidade"), H("CIB"), H("Balancete"), H("Diferença")],
      ["Imobilizado (custo)", F("B5"), I(X.bal ? mil(X.bal.imob) : null), F("B14-C14")], ["Depreciação acumulada", F("B6"), I(X.bal ? mil(X.bal.dep) : null), F("B15-C15")],
      [], ["Bens com alerta", F(`COUNTIF(Bens!R${r0}:R${fim},"?*")`)], ["Bens com valor justo do consultor", F(`COUNTIF(Bens!N${r0}:N${fim},">0")`)]]};
    const div = {nome:"Red flags", larguras:[10, 16, 40, 20, 80], linhas:[[T(`Red flags · laudo × CIB × contabilidade · ${nome}`)], [`${X.R.length} ponto(s) para o consultor`], [], [H("Nível"), H("Código"), H("Descrição"), H("Tema"), H("Detalhe")],
      ...X.R.map(x => [{v:x.nivel === "alto" ? "Alto" : "Médio", s:x.nivel === "alto" ? "rt" : "yt"}, x.cod, x.desc, x.tema, x.txt])]};
    const arq = (window.KT_REL?.arq ? KT_REL.arq(s, "workbook_avaliacao_ativos", "xlsx") : `Kinsey_workbook_avaliacao_ativos_${nome}.xlsx`);
    const blob = await KT_XLSX.gerar([resumo, bensA, prem, div]);
    if (typeof rptSave === "function") await rptSave(blob, arq, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    return blob;
  }

  /* ---------- tela ---------- */
  function html(s){
    const C = cfg(s), X = comparar(s), ed = D.ed() ? "" : "disabled", Lg = Object.values(C.laudos || {}).sort((a, b) => String(b.em).localeCompare(a.em)), Wg = Object.values(C.workbooks || {}).sort((a, b) => String(b.em).localeCompare(a.em));
    const am = bens(s).filter(a => a.amostra).sort((a, b) => (n(b.vlContabil) || 0) - (n(a.vlContabil) || 0)).slice(0, 25), desp = C.despVenda ?? 5;
    const k = (l, v, sm) => `<div class="dd-k"><span>${l}</span><b>${v}</b>${sm ? `<small>${sm}</small>` : ""}</div>`;
    const altos = X.R.filter(x => x.nivel === "alto").length;
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div><div class="eyebrow">Laudo, CIB e contabilidade</div><h3 style="margin:2px 0 0">Laudo de ativos e workbooks</h3>
        <p class="sub" style="margin:4px 0 0">Importe o laudo de avaliação e o CIB (aba Base de bens) com as datas-base. O sistema liga os bens, compara vida útil, taxa de depreciação e valores com a contabilidade, aponta as red flags e usa no valor justo do PPA: valor do consultor, senão cotações de mercado, senão laudo.</p></div>
      <div class="form"><div class="fld"><label for="al-dbc">Data-base do CIB</label><input id="al-dbc" type="date" value="${esc(C.dataBaseCib || C.dataBase || "")}" ${ed}></div>
        <div class="fld"><label for="al-dbl">Data-base do laudo</label><input id="al-dbl" type="date" value="${esc(C.dataBaseLaudo || "")}" ${ed}></div>
        <div class="fld"><label for="al-dv">Despesas de venda (% do valor justo)</label><input id="al-dv" inputmode="decimal" value="${desp}" ${ed}></div></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">${ed ? "" : `<label class="btn sm primary">Importar laudo de ativos (Excel, CSV ou PDF)<input type="file" id="al-laudo" accept=".xlsx,.xlsm,.csv,.txt,.pdf" hidden></label>
        <label class="btn sm">Importar workbook analisado<input type="file" id="al-wb" accept=".xlsx,.xlsm,.csv" hidden></label>`}<button type="button" class="btn sm" id="al-xl">Workbook de avaliação de ativos (Excel com fórmulas)</button></div>
      <p class="err" id="al-err" hidden></p>
      <div class="dd-kpis">${k("Bens no CIB", X.cib.toLocaleString("pt-BR"), X.dbCib ? "data-base " + dBR(X.dbCib) : "sem data-base")}${k("Bens com laudo", X.comLaudo.toLocaleString("pt-BR"), X.dbL ? "data-base " + dBR(X.dbL) : "sem laudo")}
        ${k("Red flags", `<span style="color:${altos ? "var(--bad)" : X.R.length ? "var(--warn)" : "var(--ok)"}">${X.R.length}</span>`, `${altos} alta(s)`)}${k("CIB × balancete (custo)", X.bal ? mi(X.custo - X.bal.imob) : "—", X.bal ? "diferença" : "sem balancete")}</div>
      ${Lg.length || Wg.length ? `<div class="tbl"><table><thead><tr><th>Arquivo</th><th>Tipo</th><th>Data-base</th><th class="dd-num">Linhas</th><th class="dd-num">Ligados ao CIB</th><th>Importado em</th></tr></thead><tbody>
        ${[...Lg.map(x => ({...x, t:"Laudo"})), ...Wg.map(x => ({...x, t:"Workbook"}))].map(x => `<tr><td style="font-size:12.5px;overflow-wrap:anywhere">${esc(x.arquivo)}</td><td>${x.t}</td><td>${dBR(x.dataBase)}</td><td class="dd-num">${x.linhas}</td><td class="dd-num">${x.ligados}${x.semPar ? ` · ${x.semPar} sem par` : ""}</td><td>${dBR(x.em)}</td></tr>`).join("")}</tbody></table></div>` : ""}</div>
    <div class="card" style="display:flex;flex-direction:column;gap:8px"><h3>Red flags · laudo × CIB × contabilidade</h3>
      ${X.R.length ? `<div class="tbl"><table><thead><tr><th>Nível</th><th>Bem</th><th>Tema</th><th>Detalhe</th></tr></thead><tbody>${X.R.slice(0, 60).map(x => `<tr><td><span class="pill ${x.nivel === "alto" ? "r-alto" : "r-medio"}">${x.nivel === "alto" ? "Alto" : "Médio"}</span></td><td style="font-size:12.5px">${esc([x.cod, x.desc].filter(Boolean).join(" · ") || "geral")}</td><td style="font-size:12.5px">${esc(x.tema)}</td><td style="font-size:12.5px;min-width:200px">${esc(x.txt)}</td></tr>`).join("")}</tbody></table></div>${X.R.length > 60 ? `<p class="sub" style="margin:0;font-size:12px">Mostrando 60 de ${X.R.length}; o workbook traz todos.</p>` : ""}` : `<p class="sub" style="margin:0">Nenhuma divergência encontrada${X.comLaudo ? "" : " (importe o laudo para comparar)"}.</p>`}</div>
    <div class="card" style="display:flex;flex-direction:column;gap:8px"><h3>Pesquisa de mercado · bens da amostra</h3>
      <p class="sub" style="margin:0;font-size:12.5px">Para cada bem da amostra (aba Valor justo · PPA), pesquise o preço de um bem novo equivalente e de usados semelhantes e registre ao menos 3 cotações na ficha do bem. Valor realizável = valor justo × (1 − ${desp}% de despesas de venda).</p>
      ${am.length ? `<div class="tbl"><table><thead><tr><th>Bem</th><th class="dd-num">Contábil</th><th class="dd-num">Laudo</th><th class="dd-num">Valor justo</th><th class="dd-num">Realizável</th><th>Pesquisar</th></tr></thead><tbody>${am.map(a => { const e = A.avaliar(s, a);
        return `<tr><td style="font-size:12.5px;min-width:160px">${esc(a.codigo || "")} · ${esc(a.descricao || "")}</td><td class="dd-num">${mi(n(a.vlContabil))}</td><td class="dd-num">${a.laudo?.vj ? mi(a.laudo.vj) : "—"}</td><td class="dd-num">${e.vj != null ? mi(e.vj) : "—"}</td><td class="dd-num">${e.vj != null ? mi(e.vj * (1 - desp / 100)) : "—"}</td><td style="font-size:12px;min-width:200px">${busca(a.descricao)}</td></tr>`; }).join("")}</tbody></table></div>` : `<p class="sub" style="margin:0">Selecione a amostra na aba Valor justo · PPA.</p>`}</div>`;
  }
  function bind(host, s){
    const err = m => { const e = $("#al-err", host); e.textContent = m; e.hidden = false; };
    const dbc = $("#al-dbc", host); if (dbc) dbc.onchange = () => D.up(s, {ativos:{dataBaseCib:dbc.value, ...(cfg(s).dataBase ? {} : {dataBase:dbc.value})}});
    const dbl = $("#al-dbl", host); if (dbl) dbl.onchange = () => D.up(s, {ativos:{dataBaseLaudo:dbl.value}});
    const dv = $("#al-dv", host); if (dv) dv.onchange = () => D.up(s, {ativos:{despVenda:n(dv.value) ?? 5}});
    const imp = (id, tipo) => { const i = $(id, host); if (!i) return; i.onchange = async () => { const f = i.files[0]; i.value = ""; if (!f) return;
      const db = tipo === "laudo" ? ($("#al-dbl", host).value || "") : "";
      if (tipo === "laudo" && !db){ err("Informe a data-base do laudo antes de importar."); return; }
      if (!(cfg(s).dataBaseCib || cfg(s).dataBase)){ err("Informe a data-base do CIB (e importe o CIB na aba Base de bens) antes de importar."); return; }
      try{ toast("Lendo " + f.name + "…"); const {L, aba} = await lerArquivo(f); if (!L.length) throw new Error("nenhum bem com valor ou vida útil");
        const r = await aplicar(supById(s.id) || s, L, tipo, {arquivo:f.name, aba, dataBase:db});
        toast(`${tipo === "laudo" ? "Laudo" : "Workbook"} importado: ${r.linhas} bens, ${r.ligados} ligados ao CIB${r.semPar ? `, ${r.semPar} sem par` : ""}`); }
      catch(e){ console.error(e); err(`${tipo === "laudo" ? "Laudo" : "Workbook"}: ${e.message || "não foi possível ler"}`); } }; };
    imp("#al-laudo", "laudo"); imp("#al-wb", "wb");
    const xl = $("#al-xl", host); if (xl) xl.onclick = () => { toast("Gerando o workbook…"); workbook(supById(s.id) || s).catch(e => { console.error(e); toast("Não foi possível gerar o workbook."); }); };
  }
  (window.KT_ATV_ABAS ||= []).splice(0, 0, ["laudo", "Laudo e workbooks", {html, bind}]);
  window.KT_ATVL = {lerTabelaLaudo, lerArquivo, aplicar, comparar, workbook};
})();
