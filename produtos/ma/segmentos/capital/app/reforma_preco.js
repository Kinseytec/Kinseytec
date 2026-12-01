/* ================= REFORMA TRIBUTÁRIA · PREÇO POR PRODUTO E REPASSE =================
   Aba "Preços e repasse" da ficha e Excel com fórmulas. Para cada produto (lista do cliente) ou linha de produto
   (NCM das notas de venda), compara o preço de hoje com o preço que mantém a margem em 2027 e em 2033:
   - hoje: ICMS, ISS e PIS/Cofins "por dentro" do preço; margem de contribuição = preço − tributos − custo;
   - modelo novo: CBS e IBS "por fora" (com a redução do NCM), ICMS e ISS residuais na transição (90% a 60% entre
     2029 e 2032, zero em 2033), PIS/Cofins extintos em 2027 e custo menor pelo crédito amplo das compras;
   - preço sem CBS/IBS que mantém a margem em R$, preço final ao consumidor, custo líquido para o cliente contribuinte
     (que toma o crédito) e a margem se o preço final de hoje for mantido. */
if (window.KT_RT && window.RT_BASE) (() => {
  const B = RT_BASE, R_ = KT_RT, mi = v => KT_DD.mi(v), miP = R_.miP, pcs = R_.pcs;
  const ehSup = e => !!(e && e.nivel), parP = e => (ehSup(e) ? e.rt?.p : e.p) || {}, getF = e => (ehSup(e) ? e.rt?.fiscal : e.fiscal), ctDe = e => ehSup(e) ? e.rt?.contabil : e.contabil, impDe = e => (ehSup(e) ? e.rt?.precos : e.precos) || null;
  const num = v => { if (typeof v === "number") return v; let t = String(v ?? "").trim().replace(/[^\d,.-]/g, ""); if (/,\d{1,4}$/.test(t)) t = t.replace(/\./g, "").replace(",", "."); else t = t.replace(/,/g, ""); const n = parseFloat(t); return isNaN(n) ? NaN : n; };
  const ANOS = [2027, 2029, 2033];
  function premissas(e){ const P = parP(e), A = R_.aliq(), reg = R_.regimeDe(e), ct = ctDe(e), rl = ct?.recLiq || 0, cpv = ct?.bal?.cpv || ct?.cpv || 0;
    const mbC = rl && cpv ? Math.max(.05, Math.min(.9, 1 - cpv / rl)) : null;
    return {reg, A, pc:reg === "Lucro real" ? .0925 : reg === "Simples Nacional" ? 0 : .0365, mb:P.precoMb != null && P.precoMb !== "" ? +P.precoMb / 100 : mbC ?? .3, mbFonte:P.precoMb != null && P.precoMb !== "" ? "informada" : mbC != null ? "balanço" : "padrão",
      delta:P.precoDelta != null && P.precoDelta !== "" ? +P.precoDelta / 100 : reg === "Lucro real" ? .02 : reg === "Simples Nacional" ? 0 : .06, cliCred:.0925}; }
  /* alíquotas do ano: CBS e IBS (com a redução), fração de ICMS/ISS mantida */
  function ano(y, red, A){ const t = B.TRANS[y] || B.TRANS[2033]; return {a:((A.cbsRef * t.cbs) + (A.ibsRef * t.ibs)) / 100 * (1 - red), ii:t.ii}; }
  /* produtos: lista do cliente; sem lista, linhas de produto pelo NCM das notas (preço-índice 100) */
  function produtos(e){ const I = impDe(e), F = getF(e), ov = parP(e).ncmTrat || {}, Pm = premissas(e);
    const trat = ncm => window.KT_RTF ? KT_RTF.tratNcm(ncm, ov).trat : "geral";
    if (I?.itens?.length) return {fonte:"lista", arquivo:I.arquivo, em:I.em, L:completarCustos(e, I.itens.map(p => ({...p, trat:p.trat || (/^\d{8}$/.test(p.ncm || "") ? trat(p.ncm) : parP(e).trat || "geral")})))};
    if (!F?.ncm) return null; const L = Object.entries(F.ncm).filter(([k, x]) => x.v > 0).slice(0, 200).map(([k, x]) => { const i = x.v ? x.icms / x.v : 0, iss = k === "servico" ? (F.vend?.iss || 0) / Math.max(1, x.v) : 0;
      return {cod:k, d:x.d || k, ncm:/^\d{8}$/.test(k) ? k : "", preco:100, custo:100 * (1 - i - iss - Pm.pc) * (1 - Pm.mb), qtd:x.v / 100, icms:i, iss, trat:/^\d{8}$/.test(k) ? trat(k) : parP(e).trat || "geral"}; });
    return L.length ? {fonte:"notas", L} : null; }
  function calcular(e){ const S0 = produtos(e); if (!S0) return null; const Pm = premissas(e), A = Pm.A;
    const L = S0.L.map(p => { const red = (B.TRAT[p.trat]?.red || 0) / 100, P = +p.preco || 0, C = +p.custo || 0, i = +p.icms || 0, s = +p.iss || 0, t0 = i + s + Pm.pc, M0 = P * (1 - t0) - C;
      const anos = {}; ANOS.forEach(y => { const {a, ii} = ano(y, red, A), ty = (i + s) * ii, Cy = C * (1 - Pm.delta), Pn = (Cy + M0) / Math.max(.01, 1 - ty), Pf = Pn * (1 + a), b2b0 = P * (1 - i - Pm.cliCred), b2bN = Pn * (1 - i * ii);
        const Mmant = P / (1 + a) * (1 - ty) - Cy; anos[y] = {a, ii, ty, Pn, Pf, var:P ? Pf / P - 1 : 0, b2b:b2b0 ? b2bN / b2b0 - 1 : 0, Mmant, dM:M0 ? Mmant / M0 - 1 : 0}; });
      return {...p, red, P, C, t0, M0, m0:P ? M0 / P : 0, anos}; });
    const tot = L.reduce((s, p) => s + p.P * (p.qtd || 0), 0), M0t = L.reduce((s, p) => s + p.M0 * (p.qtd || 0), 0);
    const ag = y => ({receitaMant:tot, margemMant:L.reduce((s, p) => s + p.anos[y].Mmant * (p.qtd || 0), 0), varMedia:tot ? L.reduce((s, p) => s + p.anos[y].var * p.P * (p.qtd || 0), 0) / tot : 0});
    return {...S0, L, Pm, tot, M0t, ag:Object.fromEntries(ANOS.map(y => [y, ag(y)]))}; }
  /* importação da lista de produtos (Excel/CSV: código, descrição, NCM, preço, custo, quantidade, ICMS %) */
  const COL = {cod:/c[oó]d|sku|refer/i, d:/descri|produto|item|nome/i, ncm:/ncm/i, preco:/pre[cç]o|valor unit|pv\b/i, custo:/custo|cmv|cpv/i, qtd:/qtd|quant|volume|unidades/i, icms:/icms/i, iss:/\biss\b/i};
  async function importar(f, salvar){ const rows = window.KT_RTFORN?.linhas ? await KT_RTFORN.linhas(f) : null; if (!rows) throw new Error("Leitor de planilhas indisponível");
    let h = -1, m = {}; for (let i = 0; i < Math.min(rows.length, 20); i++){ const mm = {}; rows[i].forEach((c, j) => { const t = String(c || "").trim(); if (!t || t.length > 50) return; for (const k of Object.keys(COL)) if (mm[k] == null && COL[k].test(t)){ mm[k] = j; break; } }); if (mm.preco != null && (mm.d != null || mm.cod != null)){ h = i; m = mm; break; } }
    if (h < 0) throw new Error("Não encontrei as colunas: use Código ou Descrição, Preço e, se possível, NCM, Custo, Quantidade e ICMS (%)");
    const pct = v => { const n = num(v); return isFinite(n) ? (n > 1 ? n / 100 : n) : 0; };
    const itens = rows.slice(h + 1).map(r => ({cod:String(m.cod != null ? r[m.cod] : "").trim().slice(0, 30), d:String(m.d != null ? r[m.d] : "").trim().slice(0, 70), ncm:String(m.ncm != null ? r[m.ncm] : "").replace(/\D/g, "").slice(0, 8), preco:num(r[m.preco]), custo:m.custo != null ? num(r[m.custo]) : NaN, qtd:m.qtd != null ? num(r[m.qtd]) : 1, icms:m.icms != null ? pct(r[m.icms]) : 0, iss:m.iss != null ? pct(r[m.iss]) : 0}))
      .filter(p => (p.d || p.cod) && isFinite(p.preco) && p.preco > 0).slice(0, 2000);
    if (!itens.length) throw new Error("Nenhum produto com preço encontrado");
    const semCusto = itens.filter(p => !isFinite(p.custo)).length; itens.forEach(p => { if (!isFinite(p.custo)) p.custo = null; if (!isFinite(p.qtd)) p.qtd = 1; });
    await salvar({precos:{arquivo:f.name, em:new Date().toISOString().slice(0, 10), itens}}); return {n:itens.length, semCusto}; }
  function completarCustos(e, L){ const Pm = premissas(e); L.forEach(p => { if (p.custo == null) p.custo = p.preco * (1 - (p.icms || 0) - (p.iss || 0) - Pm.pc) * (1 - Pm.mb); }); return L; }
  const kp = (l, v, s, c) => `<div class="dd-k"><span>${l}</span><b${c ? ` style="color:${c}"` : ""}>${v}</b>${s ? `<small>${s}</small>` : ""}</div>`;
  const pr = v => (v * 100 >= 0 ? "+" : "") + (v * 100).toFixed(1).replace(".", ",") + "%";
  const brl = v => "R$ " + (+v).toLocaleString("pt-BR", {minimumFractionDigits:2, maximumFractionDigits:2});
  function view(x, ed){ const e = x.e, I = impDe(e); if (I?.itens) completarCustos(e, I.itens); const C = calcular(e), P = parP(e), y = +P.precoAno || 2033;
    const topo = `<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:flex-end"><div><div class="eyebrow">Preço por produto e repasse · imposto por fora a partir de 2027</div><h3 style="margin:2px 0 0">Preços e repasse</h3></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap"><label class="btn sm primary" style="cursor:pointer">Importar lista de produtos (Excel/CSV)<input type="file" id="rtpr-imp" accept=".xlsx,.csv,.txt" hidden ${ed}></label><button type="button" class="btn sm" id="rtpr-mod">Modelo de lista</button>${C ? `<button type="button" class="btn sm" id="rtpr-xlsx">Tabela de preços (Excel)</button>` : ""}${I ? `<button type="button" class="btn sm" id="rtpr-del" ${ed}>Excluir lista</button>` : ""}</div></div>`;
    if (!C) return `<div class="card" style="display:flex;flex-direction:column;gap:10px">${topo}<div class="empty" style="font-size:13px">Importe a lista de produtos do cliente (código, descrição, NCM, preço, custo, quantidade e ICMS) ou os XML de venda: o sistema calcula, produto a produto, o preço que mantém a margem com o imposto por fora.</div></div>`;
    const Pm = C.Pm, ag = C.ag[y], nota = C.fonte === "notas";
    const campos = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px">
      <label style="display:flex;flex-direction:column;gap:3px;font-size:12px"><span class="sub" style="margin:0">Ano da comparação</span><select data-rtpr="precoAno" ${ed}>${ANOS.map(a => `<option value="${a}" ${a === y ? "selected" : ""}>${a}${a === 2027 ? " (CBS cheia)" : a === 2029 ? " (transição estadual)" : " (sistema pleno)"}</option>`).join("")}</select></label>
      <label style="display:flex;flex-direction:column;gap:3px;font-size:12px"><span class="sub" style="margin:0">Margem bruta sobre a receita líquida (%) · ${Pm.mbFonte}</span><input data-rtpr="precoMb" inputmode="decimal" value="${(Pm.mb * 100).toFixed(1)}" ${ed}></label>
      <label style="display:flex;flex-direction:column;gap:3px;font-size:12px"><span class="sub" style="margin:0">Custo que deixa de carregar tributo (%)</span><input data-rtpr="precoDelta" inputmode="decimal" value="${(Pm.delta * 100).toFixed(1)}" ${ed}></label>
      <div style="font-size:12px"><span class="sub" style="margin:0">PIS/Cofins hoje (${esc(Pm.reg || "regime")})</span><div><b>${pcs(Pm.pc)}</b> do preço</div></div></div>`;
    return `<div class="card" style="display:flex;flex-direction:column;gap:12px">${topo}
      <div class="banner" style="font-size:12.5px"><b>Fonte:</b> ${nota ? "linhas de produto pelo NCM das notas de venda (preço-índice 100 e custo pela margem bruta). Para preço por item, importe a lista de produtos do cliente." : `lista de produtos do cliente (${esc(C.arquivo || "")} · ${C.L.length} produto(s) · ${esc(C.em || "")}).`}</div>
      ${campos}
      <div class="dd-kpis">${kp(`Variação média do preço final (${y})`, pr(ag.varMedia), "para manter a margem em R$", ag.varMedia > .02 ? "var(--bad)" : ag.varMedia < -.02 ? "var(--ok,#2fbf71)" : "")}${kp("Margem de hoje", miP(C.M0t), nota ? "linhas de produto, por ano" : "lista do cliente × quantidades")}${kp(`Margem em ${y} sem mexer no preço`, miP(ag.margemMant), `${pr(C.M0t ? ag.margemMant / C.M0t - 1 : 0)} × hoje`, ag.margemMant < C.M0t ? "var(--bad)" : "var(--ok,#2fbf71)")}${kp("Produtos", String(C.L.length), `${C.L.filter(p => p.red > 0).length} com redução de alíquota`)}</div>
      <div class="tbl"><table><thead><tr><th>Produto</th><th class="dd-num">Preço hoje</th><th class="dd-num">Margem hoje</th><th class="dd-num">Preço sem CBS/IBS</th><th class="dd-num">CBS + IBS</th><th class="dd-num">Preço final ${y}</th><th class="dd-num">Variação consumidor</th><th class="dd-num">Custo cliente contribuinte</th><th class="dd-num">Margem se mantiver o preço</th></tr></thead><tbody>
        ${C.L.slice(0, 100).map(p => { const z = p.anos[y]; return `<tr><td><b style="font-size:12.5px">${esc(p.d || p.cod)}</b><div class="sub" style="font-size:11px">${p.cod && p.cod !== p.d ? esc(p.cod) + " · " : ""}${p.ncm ? "NCM " + esc(p.ncm) + " · " : ""}${esc(B.TRAT[p.trat]?.n || p.trat)}</div></td>
          <td class="dd-num">${brl(p.P)}</td><td class="dd-num">${pcs(p.m0)}</td><td class="dd-num">${brl(z.Pn)}</td><td class="dd-num">${pcs(z.a)}</td><td class="dd-num"><b>${brl(z.Pf)}</b></td>
          <td class="dd-num" style="color:${z.var > .02 ? "var(--bad)" : z.var < -.02 ? "var(--ok,#2fbf71)" : ""}">${pr(z.var)}</td><td class="dd-num">${pr(z.b2b)}</td><td class="dd-num" style="color:${z.dM < 0 ? "var(--bad)" : ""}">${pr(z.dM)}</td></tr>`; }).join("")}</tbody></table></div>
      ${C.L.length > 100 ? `<p class="sub" style="margin:0;font-size:11.5px">Mostrando 100 de ${C.L.length} produtos; o Excel traz todos.</p>` : ""}
      <p class="sub" style="margin:0;font-size:11.5px">Preço sem CBS/IBS = (custo com o crédito amplo + margem de hoje em R$) ÷ (1 − ICMS/ISS residual do ano). Preço final = preço sem CBS/IBS × (1 + CBS + IBS do ano, com a redução do NCM). Custo do cliente contribuinte: hoje, o preço menos ICMS e PIS/Cofins creditados (lucro real); no modelo novo, o preço sem CBS/IBS menos o ICMS residual. IPI fora do cálculo (zerado em 2027, salvo concorrentes da Zona Franca). Alíquotas de referência projetadas até a resolução do Senado.</p></div>`; }
  function bind(h, x, salvar){ $$("[data-rtpr]", h).forEach(i => i.onchange = () => salvar({p:{[i.dataset.rtpr]:i.value}}));
    const im = $("#rtpr-imp", h); if (im) im.onchange = async () => { const f = im.files[0]; if (!f) return; try{ const r = await importar(f, salvar); toast(`${r.n} produto(s) importado(s)${r.semCusto ? ` · ${r.semCusto} sem custo (estimado pela margem bruta)` : ""}`, 6000); }catch(er){ toast(er.message || "Não foi possível importar", 7000); } };
    const md = $("#rtpr-mod", h); if (md) md.onclick = () => modelo().catch(er => console.error(er));
    const dl = $("#rtpr-del", h); if (dl) dl.onclick = () => { if (confirm("Excluir a lista de produtos? A análise volta a usar as notas.")) salvar({precos:null}); };
    const xb = $("#rtpr-xlsx", h); if (xb) xb.onclick = () => xlsx(x).catch(er => { console.error(er); toast("Não foi possível gerar"); }); }
  function modelo(){ const Hd = v => ({v, s:"h"});
    return rptSave(KT_XLSX.gerar([{nome:"Produtos", larguras:[14, 40, 12, 14, 14, 14, 10, 10], linhas:[[{v:"Lista de produtos para a análise de preço · uma linha por produto", s:"t"}], [], [Hd("Código"), Hd("Descrição"), Hd("NCM"), Hd("Preço de venda"), Hd("Custo unitário"), Hd("Quantidade por ano"), Hd("ICMS (%)"), Hd("ISS (%)")], ["P001", "Produto exemplo", "00000000", 100, 55, 1000, 18, 0]]}]), "Kinsey_modelo_lista_produtos.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"); }
  /* Excel com fórmulas: premissas por ano e uma linha por produto */
  function abas(x){ const e = x.e, I = impDe(e); if (I?.itens) completarCustos(e, I.itens); const C = calcular(e); if (!C) return [];
    const T = v => ({v, s:"t"}), Hd = v => ({v, s:"h"}), In = v => ({v:Math.round((+v || 0) * 10000) / 10000, s:"i"}), Ip = v => ({v:+(+v || 0).toFixed(6), s:"ip"}), Fn = f => ({f, s:"n"}), Fp = f => ({f, s:"fp"}), Pm = C.Pm, A = Pm.A, PR = "Preço (premissas)", r = c => `'${PR}'!${c}`;
    const pr0 = [[T("Preço e repasse · premissas")], ["Células em azul são entradas; as demais são fórmulas."], [], [Hd("Premissa"), Hd("Valor"), Hd("Origem")],
      ["PIS/Cofins hoje (% do preço)", Ip(Pm.pc), Pm.reg || ""], ["Custo que deixa de carregar tributo (crédito amplo)", Ip(Pm.delta), "premissa"], ["Crédito do cliente contribuinte hoje (PIS/Cofins)", Ip(Pm.cliCred), "cliente no lucro real"], ["Margem bruta (custo estimado quando falta)", Ip(Pm.mb), Pm.mbFonte], [],
      [Hd("Ano"), Hd("CBS (% de referência × fração)"), Hd("IBS (% de referência × fração)"), Hd("ICMS/ISS mantido (fração)")],
      ...ANOS.map(y => { const t = B.TRANS[y]; return [y, Ip(A.cbsRef * t.cbs / 100), Ip(A.ibsRef * t.ibs / 100), Ip(t.ii)]; })];
    /* linhas 11, 12 e 13 da aba de premissas: 2027, 2029 e 2033 */
    const lin = {2027:11, 2029:12, 2033:13};
    const cab = [Hd("Código"), Hd("Descrição"), Hd("NCM"), Hd("Tratamento"), Hd("Redução"), Hd("Quantidade"), Hd("Preço hoje"), Hd("Custo hoje"), Hd("ICMS %"), Hd("ISS %"), Hd("Margem hoje (R$)")];
    ANOS.forEach(y => cab.push(Hd(`${y} · preço sem CBS/IBS`), Hd(`${y} · preço final`), Hd(`${y} · variação`), Hd(`${y} · margem mantendo o preço`)));
    const L = [[T(`Preço por produto · ${e.nome || x.nome}`)], [C.fonte === "notas" ? "Linhas de produto pelo NCM das notas (preço-índice 100)." : `Lista do cliente: ${C.arquivo || ""}`], cab];
    C.L.forEach((p, i) => { const k = 4 + i, row = [p.cod || "", p.d || "", p.ncm || "", B.TRAT[p.trat]?.n || p.trat, Ip(p.red), In(p.qtd || 0), In(p.P), In(p.C), Ip(p.icms || 0), Ip(p.iss || 0), Fn(`G${k}*(1-I${k}-J${k}-${r("$B$5")})-H${k}`)];
      ANOS.forEach((y, j) => { const c0 = 11 + j * 4, col = n => String.fromCharCode(65 + n), ln = lin[y], ty = `((I${k}+J${k})*${r("$D$" + ln)})`, a = `((${r("$B$" + ln)}+${r("$C$" + ln)})*(1-E${k}))`;
        row.push(Fn(`(H${k}*(1-${r("$B$6")})+K${k})/(1-${ty})`), Fn(`${col(c0)}${k}*(1+${a})`), Fp(`${col(c0 + 1)}${k}/G${k}-1`), Fn(`G${k}/(1+${a})*(1-${ty})-H${k}*(1-${r("$B$6")})`)); });
      L.push(row); });
    const n = 3 + C.L.length; L.push([], ["Total (× quantidade)", "", "", "", "", "", Fn(`SUMPRODUCT(F4:F${n},G4:G${n})`), "", "", "", Fn(`SUMPRODUCT(F4:F${n},K4:K${n})`), ...ANOS.flatMap((y, j) => { const c = String.fromCharCode(65 + 11 + j * 4 + 3); return ["", "", "", Fn(`SUMPRODUCT(F4:F${n},${c}4:${c}${n})`)]; })]);
    return [{nome:PR, larguras:[52, 22, 22, 22], linhas:pr0}, {nome:"Preço por produto", larguras:[12, 36, 11, 30, 9, 11, 12, 12, 8, 8, 13, ...ANOS.flatMap(() => [14, 13, 10, 15])], linhas:L, congela:[3, 2]}]; }
  async function xlsx(x){ const L = abas(x); if (!L.length) return toast("Importe a lista de produtos ou os XML de venda");
    await rptSave(KT_XLSX.gerar(L), `Kinsey_precos_repasse_${String(x.e.nome || x.nome).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/^EXEMPLO /, "").replace(/[^\w]+/g, "_").slice(0, 40)}.xlsx`, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"); }
  window.KT_RTPRECO = {calcular, view, bind, abas, xlsx, importar, premissas};
})();
