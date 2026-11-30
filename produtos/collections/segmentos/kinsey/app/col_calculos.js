/* ================= KINSEY COLLECTIONS · CÁLCULOS DE ATUALIZAÇÃO DO DÉBITO =================
   Atualização de cada título até a data-base: correção monetária (IPCA, INPC, IGP-M, IPCA-E, Selic, CDI, taxa fixa
   ou nenhuma), juros contratuais (simples ou compostos, % ao mês, pro rata die) ou juros legais (até 29/08/2024: 1% ao
   mês; a partir de 30/08/2024, Lei 14.905/2024: taxa legal publicada pelo Banco Central, Selic menos IPCA, nunca
   negativa). Tabela Prática do TJSP: INPC até 08/2024 e IPCA-15 a partir de 09/2024, multa contratual, honorários e pagamentos parciais imputados primeiro nos juros, depois na multa e no
   principal (Código Civil, art. 354).
   Índices mensais: API pública do Banco Central (SGS), gravados na base para toda a equipe (config.col_indices);
   o mês ainda não publicado repete o último índice conhecido e é marcado como projetado.
   Saídas: memória de cálculo na tela, texto para e-mails e notificações e planilha Excel (memória do sistema e modelo
   editável com fórmulas). */
if (window.KT_COL) (() => {
  const C = KT_COL, {brl, pc, dBR, hoje, valor, data, nrm} = C;
  const SERIES = {IPCA:[433, "IPCA (IBGE)"], INPC:[188, "INPC (IBGE)"], IGPM:[189, "IGP-M (FGV)"], IPCAE:[10764, "IPCA-E (IBGE)"], IPCA15:[7478, "IPCA-15 (IBGE)"], SELIC:[4390, "Selic acumulada no mês"], CDI:[4391, "CDI acumulado no mês"], TAXALEGAL:[29543, "Taxa legal (Lei 14.905/2024)"]};
  const INDICES = [["IPCA", "IPCA"], ["INPC", "INPC"], ["IGPM", "IGP-M"], ["IPCAE", "IPCA-E"], ["IPCA15", "IPCA-15"], ["SELIC", "Selic"], ["CDI", "CDI"], ["legal", "Tabela Prática TJSP (INPC até 08/2024; IPCA-15 depois)"], ["fixa", "Taxa fixa mensal"], ["nenhum", "Sem correção"]];
  const LEI14905 = "2024-08-30";
  const mesesEntre = (a, b) => { const out = []; let y = +a.slice(0, 4), m = +a.slice(5, 7); const yb = +b.slice(0, 4), mb = +b.slice(5, 7); while (y < yb || (y === yb && m <= mb)){ out.push(`${y}-${String(m).padStart(2, "0")}`); m++; if (m > 12){ m = 1; y++; } } return out; };
  const diasMes = k => new Date(+k.slice(0, 4), +k.slice(5, 7), 0).getDate();
  const fimMes = k => `${k}-${String(diasMes(k)).padStart(2, "0")}`;

  /* ---------------- índices ---------------- */
  const IDX = () => { const b = typeof COL_INDICES_BASE !== "undefined" ? COL_INDICES_BASE.series : {}, au = window.COL_INDICES_AUTO || {}, c = S.config?.col_indices?.series || {}, o = {}; new Set([...Object.keys(b), ...Object.keys(au), ...Object.keys(c)]).forEach(k => o[k] = {...(b[k] || {}), ...(au[k] || {}), ...(c[k] || {})}); return o; };
  function idxMes(serie, k){
    const s = IDX()[serie] || {}; if (s[k] != null) return {v:+s[k], proj:false};
    const ks = Object.keys(s).filter(x => x <= k).sort(); if (!ks.length) return {v:null, proj:true};
    return {v:+s[ks[ks.length - 1]], proj:true};
  }
  async function atualizarIndices(btn){
    const ini = "01/01/2014", fim = new Date().toLocaleDateString("pt-BR"), novo = {...IDX()}, falhas = [];
    if (btn){ btn.disabled = true; btn.textContent = "Consultando o Banco Central…"; }
    for (const [k, [cod]] of Object.entries(SERIES)){
      try{ const r = await fetch(`https://api.bcb.gov.br/dados/serie/bcdata.sgs.${cod}/dados?formato=json&dataInicial=${ini}&dataFinal=${fim}`); if (!r.ok) throw new Error(r.status);
        const j = await r.json(), m = {}; j.forEach(x => { const [d, mm, y] = String(x.data).split("/"); const v = parseFloat(String(x.valor).replace(",", ".")); if (isFinite(v)) m[`${y}-${mm}`] = v; }); novo[k] = m; }
      catch(e){ falhas.push(k); }
    }
    await save(Store.set("config", "col_indices", {series:novo, atualizadoEm:nowISO(), fonte:"Banco Central do Brasil · SGS", falhas}));
    if (btn){ btn.disabled = false; btn.textContent = "Atualizar índices do Banco Central"; }
    toast(falhas.length ? `Índices atualizados, exceto: ${falhas.join(", ")}. Cole a série manualmente.` : "Índices atualizados pelo Banco Central");
  }

  /* ---------------- motor ---------------- */
  /* p: {principal, venc, base, indice, taxaFixa, juros:{modo:"contratual"|"legal"|"nenhum", taxa, cap:"simples"|"composta", inicio}, multa, honor, pagamentos:[{data, valor}]} */
  function calc(p){
    const principal = +p.principal || 0, venc = p.venc, base = p.base || hoje();
    if (!principal || !venc || base < venc) return {ok:false, erro:!principal ? "Informe o valor principal." : !venc ? "Informe o vencimento." : "A data-base é anterior ao vencimento.", principal, venc, base};
    const J = {modo:"contratual", taxa:1, cap:"simples", ...(p.juros || {})}, ini = J.inicio && J.inicio > venc ? J.inicio : venc;
    const pags = (p.pagamentos || []).filter(x => x.data && +x.valor > 0 && x.data >= venc && x.data <= base).sort((a, b) => a.data.localeCompare(b.data));
    let P = principal, M = principal * (+p.multa || 0) / 100, Jr = 0, d = venc, fatorAc = 1, proj = false;
    const linhas = [], pagos = [], avisos = [];
    const corrMes = k => {
      const ind = p.indice === "legal" ? (k < "2024-09" ? "INPC" : "IPCA15") : p.indice;
      if (ind === "nenhum") return 0; if (ind === "fixa") return +p.taxaFixa || 0;
      const x = idxMes(ind, k); if (x.v == null){ avisos.push(`Sem a série ${ind}: correção zerada. Atualize os índices.`); return 0; } if (x.proj) proj = true; return x.v;
    };
    const jurosMes = k => {
      if (J.modo === "nenhum") return 0;
      if (J.modo === "legal"){ if (k < "2024-09") return 1; const tl = idxMes("TAXALEGAL", k); if (tl.v != null){ if (tl.proj) proj = true; return Math.max(0, tl.v); } const s = idxMes("SELIC", k), i = idxMes("IPCA", k); if (s.v == null || i.v == null){ avisos.push("Sem Selic/IPCA para os juros legais: usado 1% ao mês."); return 1; } if (s.proj || i.proj) proj = true; return Math.max(0, s.v - i.v); }
      return +J.taxa || 0;
    };
    /* avança de d até e, mês a mês, pro rata die */
    const avanca = e => {
      for (const k of mesesEntre(d, e)){
        const prox = (() => { let y = +k.slice(0, 4), m = +k.slice(5, 7) + 1; if (m > 12){ m = 1; y++; } return `${y}-${String(m).padStart(2, "0")}-01`; })();
        const a = k === d.slice(0, 7) ? d : `${k}-01`, b = k === e.slice(0, 7) ? e : prox, n = C.dias(a, b);
        if (n <= 0) continue;
        const dm = diasMes(k), ic = corrMes(k), f = Math.pow(1 + ic / 100, n / dm);
        P *= f; M *= f; Jr *= f; fatorAc *= f;
        const nj = Math.max(0, C.dias(a > ini ? a : ini, b)), jm = nj > 0 ? jurosMes(k) : 0;
        let jNovo = 0; if (jm && nj > 0){ if (J.modo === "contratual" && J.cap === "composta"){ jNovo = (P + Jr) * (Math.pow(1 + jm / 100, nj / 30) - 1); } else jNovo = P * jm / 100 * nj / 30; }
        Jr += jNovo;
        linhas.push({k, dias:n, indice:ic, fator:fatorAc, principal:P, jurosTaxa:jm, juros:jNovo, jurosAc:Jr, multa:M, saldo:P + Jr + M});
      }
      d = e;
    };
    for (const x of pags){
      avanca(x.data); let v = +x.valor; const aJ = Math.min(v, Jr); Jr -= aJ; v -= aJ; const aM = Math.min(v, M); M -= aM; v -= aM; const aP = Math.min(v, P); P -= aP; v -= aP;
      pagos.push({data:x.data, valor:+x.valor, juros:aJ, multa:aM, principal:aP, sobra:v});
      if (linhas.length) Object.assign(linhas[linhas.length - 1], {principal:P, jurosAc:Jr, multa:M, saldo:P + Jr + M, pagamento:+x.valor});
    }
    avanca(base);
    const correcao = P - principal + pagos.reduce((a, x) => a + x.principal, 0), sub = P + Jr + M, hon = sub * (+p.honor || 0) / 100, total = sub + hon;
    if (J.modo === "contratual" && +J.taxa > 1 && !p.pj) avisos.push("Juros acima de 1% ao mês: confira o limite legal aplicável às partes (Lei de Usura; Lei 14.905/2024).");
    if (+p.multa > 10) avisos.push("Multa acima de 10%: confira a cláusula penal (Código Civil, arts. 412 e 413).");
    const meses = C.dias(venc, base) / 30;
    return {ok:true, p, principal, venc, base, meses, linhas, pagos, correcao, fator:fatorAc, principalCorr:P, juros:Jr, multa:M, sub, honor:hon, total, proj, avisos:[...new Set(avisos)],
      indiceNome:(INDICES.find(i => i[0] === p.indice) || [, "—"])[1], jurosNome:J.modo === "legal" ? "Juros legais (1% a.m. até 08/2024; taxa legal Selic − IPCA depois)" : J.modo === "nenhum" ? "Sem juros" : `Juros contratuais de ${fmt(+J.taxa, 2)}% a.m. (${J.cap === "composta" ? "compostos" : "simples"})`};
  }
  /* parâmetros de um título: os gravados no título, senão os padrões da carteira */
  function paramsTitulo(t, base){
    const op = C.byId(t.opId) || {}, d = {indice:"IPCA", juros:{modo:"contratual", taxa:1, cap:"simples"}, multa:2, honor:0, ...(op.calcPadrao || {}), ...(t.calc || {})};
    return {...d, principal:+t.valor || 0, venc:t.vencimento, base:base || hoje(), pagamentos:t.pagamentos || [], pj:C.ehPJ(t.doc || C.byId(t.devedorId)?.doc)};
  }
  const doTitulo = (t, base) => calc(paramsTitulo(t, base));
  const texto = r => !r.ok ? r.erro : [`Valor original: ${brl(r.principal)} (vencimento ${dBR(r.venc)})`, `Correção monetária (${r.indiceNome}): ${brl(r.correcao)}`, `${r.jurosNome}: ${brl(r.juros)}`, r.multa ? `Multa contratual (${fmt(+r.p.multa, 2)}%): ${brl(r.multa)}` : "", r.pagos.length ? `Pagamentos abatidos: ${brl(r.pagos.reduce((a, x) => a + x.valor, 0))}` : "", r.honor ? `Honorários (${fmt(+r.p.honor, 2)}%): ${brl(r.honor)}` : "", `Valor atualizado em ${dBR(r.base)}: ${brl(r.total)}`].filter(Boolean).join("\n");

  /* ---------------- Excel ---------------- */
  const serial = d => Math.round((new Date(d + "T00:00Z") - Date.UTC(1899, 11, 30)) / 864e5);
  function abasCalculo(r, titulo){
    const cab = [{v:"Kinsey Collections · Recuperação de Créditos", s:"t"}], L1 = [cab, [titulo || "Atualização de débito"], [`Data-base: ${dBR(r.base)} · ${r.indiceNome} · ${r.jurosNome}`], []];
    const resumo = {nome:"Resumo", larguras:[46, 20], linhas:[...L1, [{v:"Item", s:"h"}, {v:"Valor (R$)", s:"h"}],
      ["Valor original", {v:r2(r.principal), s:"m"}], ["Vencimento", {v:serial(r.venc), s:"dt"}], ["Correção monetária", {v:r2(r.correcao), s:"m"}], ["Juros", {v:r2(r.juros), s:"m"}], ["Multa", {v:r2(r.multa), s:"m"}],
      ["Pagamentos abatidos", {v:-r2(r.pagos.reduce((a, x) => a + x.valor, 0)), s:"m"}], ["Subtotal", {v:r2(r.sub), s:"mg"}], [`Honorários (${fmt(+r.p.honor || 0, 2)}%)`, {v:r2(r.honor), s:"m"}], [{v:"Total atualizado", s:"b"}, {v:r2(r.total), s:"mg"}], [],
      [r.proj ? "Há meses com índice projetado (repetição do último índice publicado)." : "Índices oficiais publicados até a data-base."], ...r.avisos.map(a => [a])]};
    const memo = {nome:"Memória do sistema", larguras:[12, 8, 12, 14, 18, 12, 16, 18, 16, 18], linhas:[...L1,
      ["Mês", "Dias", "Índice %", "Fator acum.", "Principal corrigido", "Juros % mês", "Juros do mês", "Juros acumulados", "Multa corrigida", "Saldo"].map(v => ({v, s:"h"})),
      ...r.linhas.map(x => [x.k, x.dias, {v:x.indice / 100, s:"fp"}, {v:x.fator, s:"x"}, {v:r2(x.principal), s:"m"}, {v:x.jurosTaxa / 100, s:"fp"}, {v:r2(x.juros), s:"m"}, {v:r2(x.jurosAc), s:"m"}, {v:r2(x.multa), s:"m"}, {v:r2(x.saldo), s:"m"}])]};
    /* modelo editável: entradas em amarelo; mês cheio (sem pro rata) para facilitar a conferência */
    const n0 = 10, linhas = [cab, ["Modelo de apuração editável · altere as células amarelas"], ["Mês cheio, juros simples sobre o principal corrigido"], [],
      ["Valor original", {v:r2(r.principal), s:"im"}], ["Multa (%)", {v:(+r.p.multa || 0) / 100, s:"ip"}], ["Juros (% ao mês)", {v:(r.p.juros?.modo === "contratual" ? +r.p.juros.taxa || 0 : 1) / 100, s:"ip"}], ["Honorários (%)", {v:(+r.p.honor || 0) / 100, s:"ip"}], [],
      ["Mês", "Índice % (editável)", "Fator acumulado", "Principal corrigido", "Juros do mês", "Juros acumulados"].map(v => ({v, s:"h"}))];
    r.linhas.forEach((x, i) => { const row = n0 + 1 + i, prev = row - 1;
      linhas.push([x.k, {v:x.indice / 100, s:"ip"}, {f:i ? `C${prev}*(1+B${row})` : `1+B${row}`, s:"x"}, {f:`$B$5*C${row}`, s:"m"}, {f:`D${row}*$B$7`, s:"m"}, {f:i ? `F${prev}+E${row}` : `E${row}`, s:"m"}]); });
    const last = n0 + r.linhas.length;
    linhas.push([], ["Principal corrigido", {f:`D${last}`, s:"mg"}], ["Juros", {f:`F${last}`, s:"mg"}], ["Multa", {f:`D${last}*$B$6`, s:"mg"}], ["Subtotal", {f:`D${last}+F${last}+D${last}*$B$6`, s:"mg"}], ["Honorários", {f:`(D${last}+F${last}+D${last}*$B$6)*$B$8`, s:"mg"}], ["Total", {f:`(D${last}+F${last}+D${last}*$B$6)*(1+$B$8)`, s:"mg"}]);
    const modelo = {nome:"Modelo editável", larguras:[26, 18, 16, 20, 16, 18], linhas};
    return [resumo, memo, modelo];
  }
  const r2 = C.r2;
  function xlsxTitulos(L, nome){
    const head = ["Devedor", "CNPJ/CPF", "Documento", "Vencimento", "Valor original", "Correção", "Juros", "Multa", "Honorários", "Total atualizado", "Etapa"].map(v => ({v, s:"h"}));
    const rows = L.map(({t, r}) => [t.devedorNome || "", t.doc || "", t.documento || "", t.vencimento ? {v:serial(t.vencimento), s:"dt"} : "", {v:r2(t.valor), s:"m"}, {v:r2(r.correcao || 0), s:"m"}, {v:r2(r.juros || 0), s:"m"}, {v:r2(r.multa || 0), s:"m"}, {v:r2(r.honor || 0), s:"m"}, {v:r2(r.total || 0), s:"mg"}, C.etapa(t.etapa)[1]]);
    const n = rows.length + 5;
    rows.push(["Total", "", "", "", {f:`SUM(E6:E${n})`, s:"mg"}, {f:`SUM(F6:F${n})`, s:"mg"}, {f:`SUM(G6:G${n})`, s:"mg"}, {f:`SUM(H6:H${n})`, s:"mg"}, {f:`SUM(I6:I${n})`, s:"mg"}, {f:`SUM(J6:J${n})`, s:"mg"}, ""]);
    return C.baixaXlsx([{nome:"Títulos atualizados", larguras:[36, 20, 16, 12, 16, 14, 14, 14, 14, 18, 22], linhas:[[{v:"Kinsey Collections · Recuperação de Créditos", s:"t"}], [nome], [`Data-base: ${dBR(hoje())}`], [], head, ...rows]}], "atualizacao_" + nome);
  }

  /* ---------------- tela: Recuperação · Cálculos ---------------- */
  const pagTxt = L => (L || []).map(x => `${dBR(x.data)}; ${fmt(+x.valor, 2)}`).join("\n");
  const pagLer = t => String(t || "").split(/\n/).map(l => l.split(/[;\t]/)).filter(a => a.length >= 2).map(([d, v]) => ({data:data(d.trim()), valor:valor(v)})).filter(x => x.data && x.valor);
  S.kcCalc = S.kcCalc || {principal:"", venc:"", base:hoje(), indice:"IPCA", taxaFixa:"", juros:{modo:"contratual", taxa:1, cap:"simples"}, multa:2, honor:10, pagamentos:[], titId:""};
  function render(host){
    const F = S.kcCalc, tits = C.titulos().sort((a, b) => (a.devedorNome || "").localeCompare(b.devedorNome || "", "pt")), I = S.config?.col_indices;
    const ultimo = k => { const s = IDX()[k] || {}; const ks = Object.keys(s).sort(); return ks.length ? ks[ks.length - 1] : null; };
    host.innerHTML = `<div class="card" style="display:flex;flex-direction:column;gap:12px">
      <div class="head" style="margin:0"><div><div class="eyebrow">Recuperação · cálculos</div><h3>Atualização do débito</h3><p class="sub" style="margin:2px 0 0">Correção monetária, juros, multa e honorários, com pagamentos parciais. Use os parâmetros do contrato ou os legais.</p></div></div>
      <form id="kcc" class="form" novalidate>
        <div class="fld full"><label for="kcc-t">Título da carteira (opcional: preenche e grava o cálculo no título)</label><select id="kcc-t"><option value="">— cálculo avulso —</option>${tits.map(t => `<option value="${t.id}" ${F.titId === t.id ? "selected" : ""}>${esc(t.devedorNome || "")} · ${esc(t.documento || "")} · ${brl(+t.valor)} · venc. ${dBR(t.vencimento)}</option>`).join("")}</select></div>
        <div class="fld"><label for="kcc-p">Valor principal (R$)</label><input id="kcc-p" inputmode="decimal" value="${esc(F.principal === "" ? "" : fmt(+F.principal, 2))}"></div>
        <div class="fld"><label for="kcc-v">Vencimento</label><input id="kcc-v" type="date" value="${esc(F.venc)}"></div>
        <div class="fld"><label for="kcc-b">Data-base</label><input id="kcc-b" type="date" value="${esc(F.base)}"></div>
        <div class="fld"><label for="kcc-i">Correção monetária</label><select id="kcc-i">${INDICES.map(([k, l]) => `<option value="${k}" ${F.indice === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
        <div class="fld" ${F.indice === "fixa" ? "" : "hidden"} id="kcc-fx-w"><label for="kcc-fx">Taxa fixa de correção (% ao mês)</label><input id="kcc-fx" inputmode="decimal" value="${esc(F.taxaFixa)}"></div>
        <div class="fld"><label for="kcc-jm">Juros</label><select id="kcc-jm"><option value="contratual" ${F.juros.modo === "contratual" ? "selected" : ""}>Contratuais</option><option value="legal" ${F.juros.modo === "legal" ? "selected" : ""}>Legais (Lei 14.905/2024)</option><option value="nenhum" ${F.juros.modo === "nenhum" ? "selected" : ""}>Sem juros</option></select></div>
        <div class="fld"><label for="kcc-jt">Juros contratuais (% ao mês)</label><input id="kcc-jt" inputmode="decimal" value="${esc(fmt(+F.juros.taxa, 2))}" ${F.juros.modo !== "contratual" ? "disabled" : ""}></div>
        <div class="fld"><label for="kcc-jc">Capitalização</label><select id="kcc-jc" ${F.juros.modo !== "contratual" ? "disabled" : ""}><option value="simples" ${F.juros.cap !== "composta" ? "selected" : ""}>Simples</option><option value="composta" ${F.juros.cap === "composta" ? "selected" : ""}>Composta (mensal)</option></select></div>
        <div class="fld"><label for="kcc-ji">Juros a partir de (opcional: citação, notificação)</label><input id="kcc-ji" type="date" value="${esc(F.juros.inicio || "")}"></div>
        <div class="fld"><label for="kcc-m">Multa (%)</label><input id="kcc-m" inputmode="decimal" value="${esc(fmt(+F.multa, 2))}"></div>
        <div class="fld"><label for="kcc-h">Honorários sobre o débito (%)</label><input id="kcc-h" inputmode="decimal" value="${esc(fmt(+F.honor, 2))}"></div>
        <div class="fld full"><label for="kcc-pg">Pagamentos parciais (uma linha por pagamento: data; valor)</label><textarea id="kcc-pg" rows="2" placeholder="15/03/2025; 10.000,00">${esc(pagTxt(F.pagamentos))}</textarea></div>
        <div class="fld full kc-row"><button type="submit" class="btn primary">Calcular</button>${F.titId ? `<button type="button" class="btn" id="kcc-sv">Gravar parâmetros no título</button>` : ""}<span class="kc-sp"></span><span class="sub" style="font-size:12px">Índices: ${I?.atualizadoEm ? `atualizados em ${dt(I.atualizadoEm)}` : "carga inicial de 30/11/2026"} · IPCA até ${ultimo("IPCA") || "—"}</span><button type="button" class="btn ghost" id="kcc-idx">Atualizar índices do Banco Central</button></div>
      </form></div><div id="kcc-res"></div>
      <div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="head" style="margin:0"><div><div class="eyebrow">Carteira inteira</div><h3>Atualizar todos os títulos de uma carteira</h3></div></div>
        <div class="kc-row"><select id="kcc-op" style="flex:1;min-width:220px"><option value="">Escolha a carteira</option>${C.ops().map(o => `<option value="${o.id}">${esc(o.nome)}</option>`).join("")}</select><button type="button" class="btn" id="kcc-opx">Planilha Excel da carteira</button></div></div>
      <details class="card"><summary style="cursor:pointer;font-weight:600">Colar uma série de índices manualmente</summary><p class="sub" style="margin:8px 0">Use quando o Banco Central não responder. Uma linha por mês: mês/ano; variação %. Ex.: 01/2025; 0,16</p>
        <div class="kc-row"><select id="kcc-ms">${Object.entries(SERIES).map(([k, [, n]]) => `<option value="${k}">${n}</option>`).join("")}</select></div><textarea id="kcc-mt" rows="4" style="width:100%;margin-top:8px"></textarea><button type="button" class="btn" id="kcc-mg" style="margin-top:8px">Gravar série</button></details>`;
    const lerForm = () => ({...F, titId:$("#kcc-t").value, principal:valor($("#kcc-p").value) ?? "", venc:$("#kcc-v").value, base:$("#kcc-b").value || hoje(), indice:$("#kcc-i").value, taxaFixa:$("#kcc-fx").value,
      juros:{modo:$("#kcc-jm").value, taxa:valor($("#kcc-jt").value) ?? 0, cap:$("#kcc-jc").value, inicio:$("#kcc-ji").value}, multa:valor($("#kcc-m").value) ?? 0, honor:valor($("#kcc-h").value) ?? 0, pagamentos:pagLer($("#kcc-pg").value)});
    $("#kcc-t").onchange = e => { const t = C.byId(e.target.value); if (!t){ S.kcCalc.titId = ""; render(host); return; } const p = paramsTitulo(t); S.kcCalc = {...S.kcCalc, ...p, titId:t.id, base:hoje()}; render(host); mostra(); };
    $("#kcc-i").onchange = () => { $("#kcc-fx-w").hidden = $("#kcc-i").value !== "fixa"; };
    $("#kcc-jm").onchange = () => { const c = $("#kcc-jm").value !== "contratual"; $("#kcc-jt").disabled = c; $("#kcc-jc").disabled = c; };
    $("#kcc").onsubmit = e => { e.preventDefault(); S.kcCalc = lerForm(); mostra(); };
    if ($("#kcc-sv")) $("#kcc-sv").onclick = () => { const f = lerForm(); S.kcCalc = f; C.altera(f.titId, {calc:{indice:f.indice, taxaFixa:f.taxaFixa, juros:f.juros, multa:f.multa, honor:f.honor}, pagamentos:f.pagamentos}).then(() => toast("Parâmetros gravados no título")); };
    $("#kcc-idx").onclick = e => atualizarIndices(e.target);
    $("#kcc-opx").onclick = () => { const op = C.byId($("#kcc-op").value); if (!op){ toast("Escolha a carteira"); return; } const L = C.titulos(op.id).map(t => ({t, r:doTitulo(t)})); if (!L.length){ toast("Carteira sem títulos"); return; } xlsxTitulos(L, op.nome); };
    $("#kcc-mg").onclick = async () => { const k = $("#kcc-ms").value, m = {}; $("#kcc-mt").value.split(/\n/).forEach(l => { const x = l.match(/(\d{1,2})\/(\d{4})\s*[;\t]\s*(-?[\d.,]+)/); if (x) m[`${x[2]}-${x[1].padStart(2, "0")}`] = parseFloat(x[3].replace(",", ".")); });
      if (!Object.keys(m).length){ toast("Nenhuma linha reconhecida"); return; } const all = {...IDX(), [k]:{...(IDX()[k] || {}), ...m}}; await save(Store.set("config", "col_indices", {...(S.config.col_indices || {}), series:all, atualizadoEm:nowISO()})); toast(`${Object.keys(m).length} mês(es) gravados`); };
    if (F.principal && F.venc) mostra();
  }
  function mostra(){
    const host = $("#kcc-res"); if (!host) return; const r = calc(S.kcCalc);
    if (!r.ok){ host.innerHTML = `<div class="banner">${esc(r.erro)}</div>`; return; }
    const t = C.byId(S.kcCalc.titId);
    host.innerHTML = `<div class="card" style="display:flex;flex-direction:column;gap:12px">
      <div class="kc-kpis"><div class="kc-kpi"><span>Valor original</span><b>${brl(r.principal)}</b><small>venc. ${dBR(r.venc)}</small></div><div class="kc-kpi"><span>Correção</span><b>${brl(r.correcao)}</b><small>${esc(r.indiceNome)} · fator ${fmt(r.fator, 6)}</small></div>
      <div class="kc-kpi"><span>Juros</span><b>${brl(r.juros)}</b><small>${fmt(r.meses, 1)} meses</small></div><div class="kc-kpi"><span>Multa + honorários</span><b>${brl(r.multa + r.honor)}</b></div><div class="kc-kpi"><span>Total em ${dBR(r.base)}</span><b class="g">${brl(r.total)}</b></div></div>
      ${r.proj ? `<div class="banner">Há meses sem índice publicado: o sistema repetiu o último índice conhecido (projeção). Atualize os índices antes de enviar o valor.</div>` : ""}${r.avisos.map(a => `<div class="banner">${esc(a)}</div>`).join("")}
      <div class="kc-pre" id="kcc-txt">${esc(texto(r))}</div>
      <div class="kc-row"><button type="button" class="btn" id="kcc-cp">Copiar texto</button><button type="button" class="btn primary" id="kcc-x">Planilha Excel (memória + modelo editável)</button>${t ? `<button type="button" class="btn gold" id="kcc-em">Gerar e-mail de cobrança com estes valores</button>` : ""}</div>
      <details><summary style="cursor:pointer;font-weight:600">Memória mês a mês (${r.linhas.length} meses)</summary><div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Mês</th><th class="n">Dias</th><th class="n">Índice</th><th class="n">Principal corrigido</th><th class="n">Juros % mês</th><th class="n">Juros acum.</th><th class="n">Saldo</th></tr></thead>
        <tbody>${r.linhas.map(x => `<tr><td>${x.k}${x.pagamento ? ` <span class="kc-tag verde">pagamento ${brl(x.pagamento)}</span>` : ""}</td><td class="n">${x.dias}</td><td class="n">${fmt(x.indice, 2)}%</td><td class="n">${brl(x.principal)}</td><td class="n">${fmt(x.jurosTaxa, 2)}%</td><td class="n">${brl(x.jurosAc)}</td><td class="n">${brl(x.saldo)}</td></tr>`).join("")}</tbody></table></div></details></div>`;
    $("#kcc-cp").onclick = () => C.copia(texto(r));
    $("#kcc-x").onclick = () => C.baixaXlsx(abasCalculo(r, t ? `${t.devedorNome} · ${t.documento || ""}` : "Cálculo avulso"), t ? "calculo_" + t.devedorNome : "calculo");
    if ($("#kcc-em")) $("#kcc-em").onclick = () => { if (window.KT_MSG) KT_MSG.abrirTitulo(t, "email1"); };
  }
  C.aba("carteiras", "calculos", "Cálculos", render, 45);
  window.KT_CALC = {calc, doTitulo, paramsTitulo, texto, abasCalculo, xlsxTitulos, INDICES, SERIES, atualizarIndices, idxMes};
})();
