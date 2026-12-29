/* ================= KINSEY CAPITAL · AVALIAÇÃO DE ATIVOS =================
   Pasta "Avaliação de ativos" (depois do Valuation), com três frentes sobre o controle individual de bens (CIB) do cliente:
   1) Valor justo para o PPA (CPC 15 / CPC 46): amostra que cobre 80% do valor (representatividade, não quantidade),
      inspeção com nota de 1 a 5 (ótimo, bom, regular, ruim, péssimo), vida útil remanescente, ao menos 3 cotações de
      mercado com a fonte (Brasil e exterior; moeda estrangeira convertida pela PTAX da data-base), custo de reposição
      depreciado (Ross-Heidecke, NBR 14653-5) ou fator Kinsey por estado, e a mais ou menos-valia de cada bem, levada ao PPA;
   2) Inventário físico: leitura do código de barras ou QR Code (ou digitação), foto do bem e da plaqueta, nota 1 a 5,
      vida remanescente e situação; conciliação com o CIB e com a contabilidade (localizados, não localizados, sobras);
   3) Nova vida útil e depreciação (CPC 27): valor depreciável = valor contábil − valor residual de venda líquido das
      despesas de venda, dividido pela vida remanescente.
   Saídas: planilha Excel (base do PPA e do laudo) e laudo em Word com os responsáveis técnicos. */
if (window.KT_DD) (() => {
  const D = KT_DD, {mi, pc} = D, n = v => typeof v === "number" ? (isFinite(v) ? v : null) : num(v);
  const NOTAS = [[1, "Ótimo"], [2, "Bom"], [3, "Regular"], [4, "Ruim"], [5, "Péssimo"]];
  /* Heidecke (estado de conservação) por nota e fator Kinsey simplificado (prática dos laudos anteriores) */
  const HEID = {1:.0032, 2:.0252, 3:.181, 4:.526, 5:.752}, FK = {1:.9, 2:.8, 3:.6, 4:.3, 5:.1};
  const SIT = ["Em uso", "Ocioso (sem uso)", "Danificado", "Não localizado", "Descartar"];
  /* referência por grupo: vida útil total (anos) e valor residual de venda (% do custo de reposição) */
  const GRUPOS = [[/ve[ií]cul|caminh|[oô]nibus|carro|moto|carreta|reboque/, "Veículos", 10, 30], [/inform[aá]t|computador|notebook|servidor|impressora|monitor/, "Equipamentos de informática", 5, 0],
    [/(^|[^i])m[oó]ve(l|is)|utens/, "Móveis e utensílios", 10, 0], [/m[aá]quin|equipament|prensa|torno/, "Máquinas e equipamentos", 15, 10], [/ferrament/, "Ferramentas", 5, 0],
    [/instala/, "Instalações", 10, 0], [/edific|benfeit|pr[eé]dio|constru|\bim[oó]ve(l|is)\b/, "Edificações e benfeitorias", 25, 5], [/terreno/, "Terrenos", 0, 100]];
  const grupoRef = g => { const t = String(g || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); const r = GRUPOS.find(([re]) => re.test(t)); return r ? {nome:r[1], vida:r[2], vr:r[3]} : {nome:g || "Outros", vida:10, vr:0}; };
  const dBR = iso => { const m = String(iso || "").match(/(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[3]}/${m[2]}/${m[1]}` : "—"; };
  const brl = v => KT_UN.moeda(+v || 0); /* R$ mil nas telas */
  const eu = () => Store.me?.email || Store.me?.nome || "";

  /* ---------------- dados ---------------- */
  const bens = s => (S.ativos || []).filter(a => a.alvoId === s.id);
  const cfg = s => ({dataBase:"", base:"liquido", cobertura:80, minGrupo:3, metodo:"ross", residual:10, obsoleto:30, intern:0, ptax:{}, vr:{}, ...(s.ativos || {})});
  async function gravarMuitos(L){
    if (Store.db){ const cid = window.KT_FB?.cid || ""; for (let i = 0; i < L.length; i += 400){ const b = Store.db.batch(); L.slice(i, i + 400).forEach(([id, o]) => b.set(Store.db.collection("ativos").doc(id), {...o, clienteId:cid})); await b.commit(); } return; }
    L.forEach(([id, o]) => { Store.local.ativos[id] = JSON.parse(JSON.stringify(o)); }); Store.saveLocal(); Store.emit("ativos");
  }
  async function apagarMuitos(ids){ /* em lotes de 400 (uma atualização da tela por lote, não uma por bem) */
    if (Store.db){ for (let i = 0; i < ids.length; i += 400){ const b = Store.db.batch(); ids.slice(i, i + 400).forEach(id => b.delete(Store.db.collection("ativos").doc(id))); await b.commit(); } return; }
    ids.forEach(id => { delete Store.local.ativos[id]; }); Store.saveLocal(); Store.emit("ativos"); }
  const upd = (a, patch) => save(Store.update("ativos", a.id, patch));

  /* ---------------- importação do CIB ---------------- */
  const nrm = t => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim();
  const numBR = x => { if (x == null || x === "") return null; if (typeof x === "number") return x; const t = String(x).replace(/[R$\s]/g, ""); if (!t) return null;
    const y = /,\d{1,4}$/.test(t) ? parseFloat(t.replace(/\./g, "").replace(",", ".")) : parseFloat(t.replace(/,/g, "")); return isFinite(y) ? y : null; };
  const dataISO = x => { if (x == null || x === "") return ""; const v = +x; if (v > 20000 && v < 80000) return new Date(Math.round((v - 25569) * 864e5)).toISOString().slice(0, 10);
    let m = String(x).match(/(\d{4})-(\d{2})-(\d{2})/); if (m) return m[0]; m = String(x).match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/); if (m) return `${m[3].length === 2 ? "20" + m[3] : m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`; return ""; };
  /* posição do imobilizado escrita no documento: "posição em 31/07/2026", "data-base 31.07.2026", "31 de julho de 2026", "jul/2026" */
  const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  function posicaoEm(t){ t = nrm(String(t || "").replace(/_/g, " ")); const fimMes = (y, m) => `${y}-${String(m).padStart(2, "0")}-${String(new Date(Date.UTC(y, m, 0)).getUTCDate()).padStart(2, "0")}`, ok = y => y >= 2000 && y <= 2100;
    const perto = t.match(/(?:posicao|data[- ]?base|saldos? em|em|ate|referencia|competencia)[^0-9]{0,25}(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})/) || t.match(/(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})/);
    if (perto && ok(+perto[3]) && +perto[2] >= 1 && +perto[2] <= 12 && +perto[1] >= 1 && +perto[1] <= 31) return `${perto[3]}-${String(perto[2]).padStart(2, "0")}-${String(perto[1]).padStart(2, "0")}`;
    const ext = t.match(/(\d{1,2}) de (janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro) de (\d{4})/);
    if (ext && ok(+ext[3])) return `${ext[3]}-${String(MESES.indexOf(ext[2].slice(0, 3)) + 1).padStart(2, "0")}-${String(ext[1]).padStart(2, "0")}`;
    const mm = t.match(/\b(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[a-z]*[ \/._\-]{1,3}(?:de )?(\d{4})\b/); if (mm && ok(+mm[2])) return fimMes(+mm[2], MESES.indexOf(mm[1]) + 1);
    const nm = t.match(/\b(\d{2})[\/._\-](\d{4})\b/); if (nm && ok(+nm[2]) && +nm[1] >= 1 && +nm[1] <= 12) return fimMes(+nm[2], +nm[1]);
    return ""; }
  function lerCIB(rows){
    rows = (rows || []).map(r => [...(r || [])].map(c => c == null ? "" : c)).filter(r => r.some(c => String(c).trim()));
    const COL = {cod:/^(c[oó]d(igo)?|plaqueta|patrim|n[ºo°]? ?(do )?(bem|patrim)|tag|chapa|id)\b|codigo patrimonial/, desc:/descri|^bem$|^item$|^ativo$|denomina/, grupo:/grupo|classe|categoria|conta|natureza|tipo/,
      local:/local|setor|centro de custo|depto|departamento|unidade/, marca:/marca|modelo|fabricante/, serie:/s[eé]rie|chassi|placa|renavam/, data:/aquisi|data|entrada|compra|incorpora/,
      custo:/custo|valor (de )?(aquisi|original|hist|bruto)|valor bruto|valor de compra|valor original/, depr:/deprec\w* acum|acumulad|deprecia[cç][aã]o$/, liq:/residual|l[ií]quido|cont[aá]bil|saldo|valor atual/,
      vida:/vida [uú]til|^vu\b|vida \(anos\)/, taxa:/taxa|% ?a\.?a|percentual/};
    const score = r => r.reduce((t, c) => t + (Object.values(COL).some(re => re.test(nrm(c))) ? 1 : 0), 0);
    let hi = 0, best = -1; rows.slice(0, 25).forEach((r, i) => { const p = score(r); if (p > best){ best = p; hi = i; } }); if (best < 2) throw new Error("não encontrei o cabeçalho (código, descrição, custo)");
    const H = rows[hi].map(nrm), corpo = rows.slice(hi + 1), ix = (re, ex = []) => H.findIndex((h, j) => re.test(h) && !ex.includes(j));
    /* variedade de cada coluna: a descrição e a plaqueta do bem mudam de linha para linha; o nome e o código da conta contábil se repetem */
    const vals = j => corpo.map(r => String(r[j] ?? "").trim()).filter(Boolean), VAR = {}, vr = j => { if (j < 0) return 0; if (VAR[j] == null){ const v = vals(j); VAR[j] = v.length ? new Set(v).size / v.length : 0; } return VAR[j]; };
    const todas = (re, ex = []) => H.map((h, j) => re.test(h) && !ex.includes(j) ? j : -1).filter(j => j >= 0), maisVar = L => L.slice().sort((x, y) => vr(y) - vr(x))[0] ?? -1, grande = corpo.length >= 12;
    const texto = j => { const v = vals(j); return v.length >= corpo.length * .5 && v.filter(x => /[a-zA-Z\u00C0-\u00FA]{3}/.test(x)).length >= v.length * .7; };
    const c = {}, numer = j => { const v = vals(j); return v.length >= corpo.length * .3 && v.filter(x => numBR(x) != null && !/[a-zA-Z]{2}/.test(x)).length >= v.length * .8; }, CC = /c(entro)?\.? ?(de )?custo|^c custo|cor+ ?dep|corr/;
    const pri = (L, ex = []) => { for (const re of L){ const j = H.findIndex((h, k) => re.test(h) && !CC.test(h) && !ex.includes(k) && numer(k)); if (j >= 0) return j; } return -1; };
    c.depr = pri([/deprec\w*\.? ?acum/, /acumulad/, /deprecia[cç][aã]o$/]); if (c.depr < 0) c.depr = ix(COL.depr);
    c.liq = pri([/l[ií]quido/, /cont[aá]bil/, /valor residual|residual/, /^saldo|saldo (atual|final)/], [c.depr]);
    c.custo = pri([/valor atualizado|custo atualizado|custo corrigido/, /valor original|valor (de )?aquisi|custo (de )?aquisi/, /valor (hist|bruto)|valor de compra/, /custo/], [c.depr, c.liq]);
    c.orig = pri([/valor original|valor (de )?aquisi|custo (de )?aquisi/], [c.depr, c.liq, c.custo]); c.baixa = H.findIndex(h => /baixa/.test(h)); c.qtd = H.findIndex(h => /^(quantidade|qtde?\.?|qtd)$/.test(h));
    /* "valor residual" tanto pode ser o líquido contábil quanto o valor de sucata: só vale como líquido se bater com custo menos depreciação */
    if (c.liq >= 0 && /residual/.test(H[c.liq]) && c.custo >= 0 && c.depr >= 0){ const sm = j => corpo.reduce((t, r) => t + (numBR(r[j]) || 0), 0), esp = sm(c.custo) - Math.abs(sm(c.depr)); if (Math.abs(sm(c.liq) - esp) > Math.abs(esp) * .03) c.liq = -1; }
    const SINT = /conta sint|descr?\w*\.? ?(da )?conta|nome da conta/, DESC2 = /descr|^bem$|^item$|^ativo$|denomina|hist[oó]rico|especifica|complemento|nome d[oe] (bem|item|ativo|produto)|^nome$|produto/, PLAQ = /plaqueta|patrim|chapa|\btag\b|n[ºo°]? ?(do )?(bem|item)|identifica|imobilizado n|registro/;
    const cods = todas(COL.cod).concat(todas(PLAQ)).filter((j, i, L) => L.indexOf(j) === i); c.cod = maisVar(cods);
    const sintC = H.findIndex(h => SINT.test(h)), descs = todas(DESC2, [c.cod, sintC]); c.desc = grande ? maisVar(descs) : (descs[0] ?? -1);
    /* coluna que se declara a descrição do item ou do bem ganha de colunas compostas (conta + descrição + código) */
    { const it = H.findIndex((h, j) => j !== c.cod && /^descri\S* (detalhada )?(d[oe] )?(item|bem)\b|^descr\.? ?sint/.test(h) && !/,| e cod/.test(h)); if (it >= 0 && texto(it) && (!grande || vr(it) > .2)) c.desc = it; }
    /* descrição que se repete em quase todas as linhas é o nome da conta: procura a coluna de texto mais variada da planilha */
    let contaN = -1, contaC = -1; const avisos = [];
    if (grande && c.desc >= 0 && vr(c.desc) < .2){ const alt = H.map((_, j) => j).filter(j => j !== c.desc && j !== c.cod && texto(j) && vr(j) > Math.max(.3, vr(c.desc) * 2)).sort((x, y) => vr(y) - vr(x))[0];
      if (alt != null){ contaN = c.desc; c.desc = alt; } else avisos.push("A coluna de descrição traz o mesmo texto em quase todas as linhas (parece o nome da conta contábil). Inclua na planilha a coluna com a descrição de cada bem."); }
    if (contaN < 0){ const rep = descs.filter(j => j !== c.desc && texto(j) && vr(j) < .2)[0]; if (rep != null) contaN = rep; }
    if (grande && c.cod >= 0 && vr(c.cod) < .5){ contaC = c.cod; const alt = H.map((_, j) => j).filter(j => j !== c.desc && j !== contaC && j !== c.custo && j !== c.liq && j !== c.depr && vr(j) > .9 && vals(j).length >= corpo.length * .8 && vals(j).every(x => x.length <= 20 && /\d/.test(x) && !/[.,]\d{2}$/.test(x) && !/^\d{1,2}\/\d{1,2}\/\d{2,4}$/.test(x)))[0];
      c.cod = alt ?? -1; if (alt == null) avisos.push("A planilha não traz o número da plaqueta (patrimônio) de cada bem: o sistema numerou os bens dentro de cada conta."); }
    else { const rep = cods.filter(j => j !== c.cod && vr(j) < .5)[0]; if (rep != null) contaC = rep; }
    if (contaN < 0 && sintC >= 0 && sintC !== c.desc) contaN = sintC;
    c.grupo = ix(COL.grupo, [c.desc, c.cod, contaC]); if (contaN >= 0 && (c.grupo < 0 || !texto(c.grupo))) c.grupo = contaN; c.sint = contaN >= 0 ? contaN : c.grupo;
    if (grande && c.custo >= 0 && c.liq >= 0 && vr(c.liq) < .2 && vr(c.custo) > .4){ c.liq = -1; avisos.push("A coluna de valor líquido repete o mesmo valor em quase todas as linhas (parece o saldo da conta): o sistema usou o custo menos a depreciação de cada bem."); }
    else if (grande && Math.max(vr(c.custo), vr(c.liq)) < .2) avisos.push("Os valores se repetem em quase todas as linhas (parece o saldo da conta contábil, não o valor de cada bem). Confira a coluna de valor da planilha.");
    c.local = ix(COL.local, [c.grupo]); c.marca = ix(COL.marca); c.serie = ix(COL.serie); c.data = ix(/aquisi|incorpora|entrada|compra/, [c.custo, c.orig]); if (c.data < 0) c.data = ix(COL.data, [c.baixa]); c.vida = ix(COL.vida); c.taxa = ix(COL.taxa, [c.vida]);
    if (c.desc < 0 || (c.custo < 0 && c.liq < 0)) throw new Error("a planilha precisa ter a descrição e o custo ou o valor contábil");
    const v = (r, k) => c[k] >= 0 ? r[c[k]] : "", hoje = new Date();
    const usados = {}, L = rows.slice(hi + 1).filter(r => String(v(r, "desc")).trim() && !/^(sub)?total\b|^soma\b/i.test(String(v(r, "desc")).trim())).map((r, i) => {
      const baixa = dataISO(v(r, "baixa")), qtd = c.qtd >= 0 ? numBR(v(r, "qtd")) : null, orig = numBR(v(r, "orig"));
      const custo0 = numBR(v(r, "custo")), custo = (!custo0 && orig && (baixa || qtd === 0)) ? orig : custo0, depr = numBR(v(r, "depr")), liq0 = numBR(v(r, "liq")), data = dataISO(v(r, "data"));
      const liq = liq0 != null ? liq0 : custo != null ? custo - Math.abs(depr || 0) : null, taxa = numBR(v(r, "taxa")), vida = numBR(v(r, "vida")) || (taxa > 0 ? 100 / (taxa > 1 ? taxa : taxa * 100) : null);
      const idade = data ? (hoje - new Date(data + "T12:00:00")) / 3.156e10 : null;
      const conta = contaC >= 0 ? String(r[contaC] ?? "").trim() : ""; let codigo = String(v(r, "cod") || "").trim();
      if (!codigo){ const k = usados[conta] = (usados[conta] || 0) + 1; codigo = conta ? `${conta}-${String(k).padStart(4, "0")}` : `L${i + 1}`; }
      return {codigo, conta, baixa:baixa || (qtd === 0 ? "sem data" : ""), qtd, descricao:String(v(r, "desc")).trim(), sint:String(v(r, "sint") || "").trim(), grupo:String(v(r, "grupo") || "").trim(), local:String(v(r, "local") || "").trim(), marca:String(v(r, "marca") || "").trim(), serie:String(v(r, "serie") || "").trim(),
        aquisicao:data, original:(orig > 0 ? orig : null) ?? custo ?? liq ?? 0, custo:custo ?? liq ?? 0, deprAcum:depr != null ? Math.abs(depr) : (custo != null && liq != null ? custo - liq : 0), vlContabil:liq ?? 0, vidaUtil:vida || null, vidaRemCont:vida && idade != null ? Math.max(0, +(vida - idade).toFixed(1)) : null};
    });
    /* código repetido no arquivo: cada bem fica com o seu (o código original mais a ordem), para não misturar os registros */
    const vistos = {}; L.forEach(o => { vistos[o.codigo] = (vistos[o.codigo] || 0) + 1; }); const rep = {};
    L.forEach(o => { if (vistos[o.codigo] > 1){ const k = rep[o.codigo] = (rep[o.codigo] || 0) + 1; if (!o.conta) o.conta = o.codigo; o.codigo = `${o.codigo}-${String(k).padStart(4, "0")}`; } });
    L.avisos = avisos; L.dataBase = posicaoEm(rows.slice(0, hi + 1).map(r => r.join(" ")).join(" ")); return L;
  }

  /* ---------------- valor justo ---------------- */
  function ptaxDe(s, moeda){ const C = cfg(s); return moeda === "BRL" ? 1 : n(C.ptax?.[moeda]) || null; }
  function cotBRL(s, q){ const fx = ptaxDe(s, q.moeda || "BRL"); if (!fx) return null; const C = cfg(s); return n(q.valor) * fx * (q.pais === "Exterior" && q.tipo !== "usado" ? 1 + n(C.intern || 0) / 100 : 1); }
  function avaliar(s, a){
    const C = cfg(s), G = refBem(a), av = [], cot = (a.cot || []).map(q => ({...q, brl:cotBRL(s, q)}));
    const novos = cot.filter(q => q.brl > 0 && q.tipo !== "usado"), usados = cot.filter(q => q.brl > 0 && q.tipo === "usado");
    let vrn = n(a.vrnManual) > 0 ? n(a.vrnManual) : novos.length ? novos.reduce((t, q) => t + q.brl, 0) / novos.length : null, autoTxt = "";
    const vT = n(a.vidaTotal) || n(a.laudo?.vidaTotal) || n(a.vidaUtil) || G.vida, vRinf = a.vidaRem != null && a.vidaRem !== "" ? n(a.vidaRem) : (n(a.wb?.vidaRem) ?? n(a.laudo?.vidaRem) ?? null), vRsis = vRinf == null ? vidaRemSis(s, a) : null, vR = vRinf ?? vRsis, nota = +a.nota || null;
    const wbv = n(a.wb?.vj), lv = n(a.laudo?.vj); /* valor do consultor (workbook analisado) e do laudo de avaliação */
    if (a.amostra){ if (cot.length < 3) av.push(`${3 - cot.length} cotação(ões) a obter (mínimo 3)`); if (cot.some(q => q.moeda !== "BRL" && !ptaxDe(s, q.moeda))) av.push("informar a PTAX da moeda estrangeira");
      if (!nota) av.push("nota de 1 a 5 da inspeção"); if (vRinf == null) av.push(vRsis != null ? `vida útil remanescente da inspeção (em uso a apurada pelo sistema: ${String(vRsis).replace(".", ",")} anos)` : "vida útil remanescente"); }
    if (a.situacao === "Não localizado" || a.situacao === "Descartar") return {vrn, vj:0, k:1, metodo:"baixa (não localizado ou descarte)", mv:-n(a.vlContabil), av, cot, vT, vR};
    const fp = n(a.fipe?.valor);
    if (fp > 0) return {vrn, vj:fp, k:null, metodo:`valor de mercado pela tabela FIPE${a.fipe.modelo ? " · " + a.fipe.modelo : ""}${a.fipe.codigo ? " · código " + a.fipe.codigo : ""}${a.fipe.ref ? " · referência " + a.fipe.ref : ""}`, mv:fp - n(a.vlContabil), av:av.filter(x => !/cota/.test(x)), cot, vT, vR, deprNova:vR > 0 ? fp / vR : null};
    if (a.amostra && ehVeic(a)){ const i = av.findIndex(x => /cota/.test(x)); if (i >= 0) av.splice(i, 1, "valor da tabela FIPE do veículo (modelo e ano)"); }
    if (wbv > 0) return {vrn, vj:wbv, k:null, metodo:`valor justo do consultor (workbook ${a.wb.arquivo || ""})`.trim(), mv:wbv - n(a.vlContabil), av:av.filter(x => !/cota/.test(x)), cot, vT, vR, deprNova:vR > 0 ? wbv / vR : null};
    if (!vrn && !usados.length){ if (lv > 0) return {vrn:n(a.laudo.vrn), vj:lv, k:null, metodo:`laudo de avaliação${a.laudo.dataBase ? " (data-base " + dBR(a.laudo.dataBase) + ")" : ""}`, mv:lv - n(a.vlContabil), av:av.filter(x => !/cota/.test(x)), cot, vT, vR, deprNova:vR > 0 ? lv / vR : null};
      if (n(a.vrnAuto) > 0){ vrn = n(a.vrnAuto); autoTxt = ` · estudo automático preliminar: reposição pelo custo de aquisição corrigido pelo IPCA até ${a.vrnAutoInfo?.ate ? a.vrnAutoInfo.ate.split("-").reverse().join("/") : "a data-base"} (fator ${String(a.vrnAutoInfo?.fator || "").replace(".", ",")}), a confirmar com as cotações`; }
      else return {vrn:null, vj:null, mv:null, av, cot, vT, vR}; }
    let vj, k = null, metodo;
    if (usados.length && !vrn){ vj = usados.reduce((t, q) => t + q.brl, 0) / usados.length; metodo = "comparativo direto (bens usados semelhantes)"; }
    else if (C.metodo === "kinsey"){ const f = vR != null && vT && vT - vR < 1 ? 1 : FK[nota || 2]; vj = vrn * f; k = 1 - f; metodo = `fator Kinsey por estado (${Math.round(f * 100)}%)`; }
    else { const x = vT > 0 && vR != null ? Math.min(1, Math.max(0, (vT - vR) / vT)) : .5, ross = .5 * (x + x * x), c = HEID[nota || 2], R = (a.residualPct != null && a.residualPct !== "" ? n(a.residualPct) : C.residual) / 100;
      k = ross + (1 - ross) * c; vj = vrn * (R + (1 - R) * (1 - k)); metodo = `Ross-Heidecke (idade ${(x * 100).toFixed(0)}% da vida, estado ${NOTAS[(nota || 2) - 1][1].toLowerCase()})`; }
    if (a.situacao === "Ocioso (sem uso)") { vj *= 1 - C.obsoleto / 100; metodo += ` · obsolescência por ociosidade ${C.obsoleto}%`; }
    if (a.situacao === "Danificado" && nota !== 5) av.push("bem danificado: confirme a nota 5 (péssimo)");
    if (vRinf == null && vRsis != null && !usados.length) metodo += " · vida remanescente apurada pelo sistema";
    if (autoTxt) return {vrn, vj, k, metodo:metodo + autoTxt, auto:true, mv:vj - n(a.vlContabil), av:[...av, "preliminar: lance as cotações de mercado para confirmar"], cot, vT, vR, deprNova:vR > 0 ? vj / vR : null};
    return {vrn, vj, k, metodo, auto:false, mv:vj - n(a.vlContabil), av, cot, vT, vR, deprNova:vR > 0 ? vj / vR : null};
  }
  const vOrig = a => n(a.original) || n(a.custo) || 0, porOrig = s => cfg(s).baseAm !== "liquido";
  const baseValor = (s, a) => porOrig(s) ? vOrig(a) : n(a.vlContabil);
  /* base da amostra: CIB ou laudo patrimonial, o de data-base mais próxima da data-base do balancete */
  function fonteAmostra(s){
    const C = cfg(s), L = bens(s), temL = L.some(a => n(a.laudo?.vj) > 0), temC = L.some(a => a.origem !== "laudo" && a.origem !== "sobra");
    const per = (() => { try{ return D.periodos(s).slice().sort().pop() || ""; }catch(e){ return ""; } })(), fim = per ? Date.UTC(+per.slice(0, 4), +per.slice(5, 7), 0) : null;
    const dC = Date.parse(C.dataBaseCib || C.dataBase || ""), dL = Date.parse(C.dataBaseLaudo || ""), dist = d => fim && d ? Math.abs(d - fim) / 86400000 : null, xC = dist(dC), xL = dist(dL);
    let f = "cib", porque = "só o CIB foi importado";
    if (C.amostraBase === "cib" || C.amostraBase === "laudo"){ f = C.amostraBase === "laudo" && temL ? "laudo" : "cib"; porque = "escolha manual"; }
    else if (temL && !temC){ f = "laudo"; porque = "só o laudo foi importado"; }
    else if (temL && temC){ if (xC != null && xL != null){ f = xL < xC ? "laudo" : "cib"; porque = `data-base mais próxima do balancete de ${per.slice(5, 7)}/${per.slice(0, 4)} (CIB a ${Math.round(xC)} dias, laudo a ${Math.round(xL)} dias)`; }
      else porque = fim ? "informe as duas datas-base para o sistema escolher a mais próxima do balancete" : "sem balancete importado: usa o CIB"; }
    return {f, porque, per, xC, xL, temL, temC};
  }
  const valAm = (s, a, f) => Math.max(0, (f || fonteAmostra(s).f) === "laudo" ? (n(a.laudo?.vj) || 0) : baseValor(s, a));
  /* escopo do PPA: terrenos, edificações e benfeitorias ficam fora da amostra por padrão (o usuário ajusta grupo a grupo) */
  const milR = v => { const x = (n(v) || 0) / 1000; return (Math.abs(x) < 10 ? Math.round(x * 10) / 10 : Math.round(x)).toLocaleString("pt-BR"); };
  const ehTexto = x => /[a-zA-Z\u00C0-\u00FA]{3}/.test(String(x || ""));
  const descSint = a => [a.sint, a.grupo].map(x => String(x || "").trim()).find(ehTexto) || grupoBem(a);
  const dataRef = s => { const C = cfg(s); return C.inspDe || C.dataBaseCib || C.dataBase || new Date().toISOString().slice(0, 10); };
  function vidaRemSis(s, a){ const vt = n(a.vidaTotal) || n(a.vidaUtil) || grupoRef(a.grupo || a.descricao).vida, d = Date.parse(a.aquisicao || ""), r = Date.parse(dataRef(s)); if (!vt || !d || !r) return null; return Math.max(0, Math.round((vt - (r - d) / 3.15576e10) * 10) / 10); }
  const vrCons = a => { const v = a.inv?.vidaRem ?? (a.vidaRem != null && a.vidaRem !== "" ? a.vidaRem : null); return v == null || v === "" ? null : n(v); };
  const vrConsHtml = a => { const v = vrCons(a); return v == null ? "" : `<b style="color:#E8B923">${v.toLocaleString("pt-BR")} anos</b>`; };
  const rs = v => "R$ " + (n(v) || 0).toLocaleString("pt-BR", {minimumFractionDigits:2, maximumFractionDigits:2});
  /* miniatura padronizada (4:3, recorte central) para o relatório fotográfico */
  function miniatura(url, w = 240, h = 180){ return new Promise(res => { if (!url) return res(null); const im = new Image(); if (!/^(data|blob):/.test(url)) im.crossOrigin = "anonymous"; const fim = setTimeout(() => res(null), 15000);
    im.onload = () => { try{ const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); const k = Math.max(w / im.naturalWidth, h / im.naturalHeight), dw = im.naturalWidth * k, dh = im.naturalHeight * k; g.drawImage(im, (w - dw) / 2, (h - dh) / 2, dw, dh);
      clearTimeout(fim); res({data:atob(c.toDataURL("image/jpeg", .72).split(",")[1]), w, h}); }catch(e){ clearTimeout(fim); res(null); } }; im.onerror = () => { clearTimeout(fim); res(null); }; im.src = url; }); }
  async function fotoPdf(s){
    s = supById(s.id) || s; const C = cfg(s), R = window.KT_REL, P = KTPdf(), nome = s.mandato?.codinome || s.nome || "", L = bens(s).filter(a => a.inv?.em).sort((a, b) => tipoBem(a).localeCompare(tipoBem(b)) || String(a.codigo).localeCompare(String(b.codigo)));
    if (!L.length) throw new Error("nenhum bem inventariado ainda");
    toast(`Montando o relatório fotográfico de ${L.length} bens…`);
    const FT = {}; for (let i = 0; i < L.length; i += 6) await Promise.all(L.slice(i, i + 6).flatMap(a => [["foto", a.inv.foto?.url], ["fotoPlaq", a.inv.fotoPlaq?.url]].map(async ([k, u]) => { const m = a.inv[k]?.mini; FT[a.id + k] = m ? {data:atob(String(m).split(",")[1]), w:240, h:180} : await miniatura(u); })));
    const comF = L.filter(a => a.inv.foto?.url || a.inv.fotoPlaq?.url).length, AM = amostraInv(s);
    R.capa(P, "Inventário físico · relatório fotográfico", nome, [["Bens inventariados", String(L.length)], ["Com fotos", String(comF)], ["Amostra", `${AM.loc.length} de ${AM.am.length} bens inspecionados`], ...(perInsp(s) ? [["Inventário físico", perInsp(s)]] : []), ["Data-base do CIB", dBR(C.dataBaseCib || C.dataBase)], ["Emitido em", new Date().toLocaleDateString("pt-BR")]]);
    P.semTermos = true; R.sec(P, 1, "Resumo por tipo de produto");
    const G = {}; L.forEach(a => { const o = G[tipoBem(a)] ||= {n:0, res:0, dep:0, f:0}; o.n++; o.res += n(a.vlContabil) || 0; const d = novaDepr(s, a); if (d?.anual) o.dep += d.anual; if (a.origem !== "sobra"){ try{ const r = avaliar(s, a); if (r.vj != null){ o.mv = (o.mv || 0) + r.mv; o.nmv = (o.nmv || 0) + 1; if (r.auto) o.prel = (o.prel || 0) + 1; } }catch(e){} } if (a.inv.foto?.url) o.f++; });
    P.table([{t:"Tipo de produto", w:.3}, {t:"Bens", w:.07}, {t:"Com foto", w:.1}, {t:"Residual contábil", w:.17}, {t:"Nova deprec. anual", w:.17}, {t:"Mais ou menos-valia", w:.19}], Object.entries(G).map(([g, o]) => [g, String(o.n), String(o.f), rs(o.res).slice(3), o.dep ? rs(o.dep).slice(3) : "—", o.nmv ? rs(o.mv).slice(3) + (o.prel ? ` (${o.prel} prelim.)` : "") : "—"]));
    P.para("Em cada bem: descrição completa do controle individual de bens, valores contábeis, vida útil remanescente apurada pelo sistema e a nova vida útil apurada pelo consultor, nova depreciação anual, valor justo e mais ou menos-valia, cotações de mercado com os links das pesquisas, foto do bem e foto da plaqueta. Os textos em azul são links. Clique em \"Abrir foto\" para ver a imagem guardada na base, em tamanho original.", {size:8.5});
    R.sec(P, 2, `Bens inventariados (${L.length})`);
    const FW = 92, FH = 69, GAP = 6, TW = P.CW - 2 * FW - 2 * GAP - 4, AZ = [4, 115, 195], CZ = [90, 101, 120], OURO = [176, 132, 0];
    L.forEach((a, i) => { const I = a.inv, d = novaDepr(s, a), vs = a.origem === "sobra" ? null : vidaRemSis(s, a), vc = vrCons(a), lido = I.codLido ? `${I.codLido} (${String(I.codLido).toLowerCase() === String(a.codigo).toLowerCase() ? "confere com o código do bem" : "diferente do código do bem"})` : "não lido na foto";
      const linhas = [[`Código (plaqueta): ${a.codigo}${a.origem === "sobra" ? " · sobra, fora do CIB" : ""}`, 0], [`Código de barras lido automaticamente: ${lido}`, 0], [`Tipo: ${tipoBem(a)}${I.local || a.local ? " · Local: " + (I.local || a.local) : ""}${a.marca ? " · " + a.marca : ""}${a.serie ? " · série " + a.serie : ""}`, 0],
        ...(a.origem === "sobra" ? [] : [[`Aquisição: ${aqTxt(a)} · Valor original: ${rs(vOrig(a))} · Depreciação acumulada: ${rs(Math.abs(n(a.deprAcum) || 0))} · Residual: ${rs(a.vlContabil)}`, 0]]),
        [`Vida útil remanescente apurada pelo sistema: ${vs == null ? "—" : String(vs).replace(".", ",") + " anos"} · Estado: ${I.nota ? I.nota + " · " + NOTAS[I.nota - 1][1] : "—"} · Situação: ${I.situacao || "—"}`, 0],
        [`Nova vida útil remanescente (consultor): ${vc == null ? "não informada" : String(vc).replace(".", ",") + " anos"}${d?.anual != null ? ` · Nova depreciação anual: ${rs(d.anual)} (valor depreciável de ${rs(d.depreciavel)} ÷ ${String(d.vR).replace(".", ",")} anos; residual de venda ${rs(d.vrLiq)})` : ""}`, 1],
        ...(a.origem === "sobra" ? [] : (() => { let r = null; try{ r = avaliar(s, a); }catch(e){} const out = [], cot = a.cot || [];
          if (r && r.vj != null) out.push([`Valor justo: ${rs(r.vj)} · ${r.mv >= 0 ? "Mais-valia" : "Menos-valia"}: ${rs(r.mv)} (valor justo menos o residual de ${rs(a.vlContabil)})${r.auto ? " · PRELIMINAR, sem cotação de mercado" : ""}`, 1], [`Método: ${String(r.metodo || "").slice(0, 260)}`, 0]);
          else out.push([`Valor justo e mais ou menos-valia: a apurar (lance as cotações de mercado${ehVeic(a) ? " ou o valor da tabela FIPE" : ""} em Avaliar)`, 1]);
          if (a.fipe?.valor > 0) out.push([`Tabela FIPE: ${[a.fipe.modelo, a.fipe.ano, a.fipe.codigo && "código " + a.fipe.codigo, a.fipe.ref && "referência " + a.fipe.ref].filter(Boolean).join(" · ")} · ${rs(a.fipe.valor)}`, 0]);
          cot.forEach((q, j) => { out.push([`Cotação ${j + 1}: ${q.fonte || "fonte não informada"}${q.pais ? " · " + q.pais : ""}${q.tipo ? " · " + q.tipo : ""} · ${q.moeda && q.moeda !== "BRL" ? q.moeda + " " : "R$ "}${(n(q.valor) || 0).toLocaleString("pt-BR", {minimumFractionDigits:2, maximumFractionDigits:2})}${q.data ? " · " + dBR(q.data) : ""}`, 0]); if (/^https?:\/\//i.test(q.url || "")) out.push([`Abrir a cotação ${j + 1}: ${String(q.url).slice(0, 90)}`, 3, q.url]); });
          if (!cot.length) out.push(["Cotações de mercado: nenhuma lançada", 2]);
          linksMercado(a).forEach(([l, u]) => out.push([`Pesquisar este bem: ${l}`, 3, u])); return out; })()),
        [`Registrado em ${dBR(I.em)}${I.por ? " por " + I.por : ""}${I.editadoEm ? " · editado em " + dBR(I.editadoEm) : ""}${I.obs ? " · Obs.: " + I.obs : ""}`, 2]];
      const tit = P.wrap(`${i + 1}. ${a.descricao || ""}`, 9.5, true, TW), W2 = linhas.map(([t, k, u]) => [k === 3 ? [t] : P.wrap(t, 7.8, k === 1, TW), k, u]), hT = tit.length * 12.5 + W2.reduce((t, [w]) => t + w.length * 10.4, 0) + 14, h = Math.max(hT, FH + 26);
      P.ensure(h + 8); const y0 = P.y, x0 = P.M; let yy = y0 + 10;
      tit.forEach(l => { P.text(x0, yy, l, 9.5, true, [1, 31, 75]); yy += 12.5; });
      W2.forEach(([w, k, u]) => w.forEach(l => { P.text(x0, yy, l, 7.8, k === 1 || k === 3, k === 1 ? OURO : k === 2 ? CZ : k === 3 ? AZ : [27, 36, 51]); if (k === 3 && u) P.link(x0, yy - 8, TW, 10.4, u); yy += 10.4; }));
      [["foto", "Foto do bem", I.foto?.url], ["fotoPlaq", "Foto da plaqueta", I.fotoPlaq?.url]].forEach(([k, rot, u], j) => { const x = x0 + TW + 4 + GAP + j * (FW + GAP), im = FT[a.id + k];
        P.rect(x - 1, y0 + 1, FW + 2, FH + 2, [213, 220, 230]); if (im) P.image(x, y0 + 2, FW, FH, im); else { P.rect(x, y0 + 2, FW, FH, [238, 245, 252]); P.text(x + 8, y0 + 2 + FH / 2 + 3, u ? "foto não carregada" : "sem foto", 7.5, false, CZ); }
        P.text(x, y0 + FH + 13, rot, 7, false, CZ); if (u){ P.text(x, y0 + FH + 22, "Abrir foto", 7.5, true, AZ); P.link(x, y0 + 2, FW, FH + 22, u); } });
      P.y = y0 + h + 2; P.line(P.M, P.y, P.M + P.CW, P.y); P.y += 6; });
    P.semTermos = false; P.para("As fotos abrem direto da base de dados do sistema. Quem tiver este arquivo consegue abrir as fotos pelo link: trate o relatório como confidencial.", {size:8});
    await rptSave(P.out("Relatório fotográfico do inventário", "Kinsey Capital · Inventário físico · relatório fotográfico · confidencial"), `Kinsey_relatorio_fotografico_${String(nome).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w]+/g, "_").slice(0, 30)}.pdf`, "application/pdf");
  }
  const vrTxt = (s, a) => { const v = vidaRemSis(s, a); return v == null ? "—" : v.toLocaleString("pt-BR"); };
  const aqTxt = a => { const m = String(a.aquisicao || "").match(/(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[3]}/${m[2]}/${m[1]}` : "—"; };
  const perInsp = s => { const C = cfg(s); return C.inspDe ? `${dBR(C.inspDe)}${C.inspAte && C.inspAte !== C.inspDe ? " a " + dBR(C.inspAte) : ""}` : ""; };
  const FORA_PADRAO = ["Edificações e benfeitorias", "Terrenos", "Instalações"];
  const refBem = a => { for (const x of [a.sint, a.grupo, a.descricao]){ if (!ehTexto(x)) continue; const r = grupoRef(x); if (GRUPOS.some(g => g[1] === r.nome)) return r; } const t = [a.sint, a.grupo].map(x => String(x || "").trim()).find(ehTexto); return {nome:t || "Outros", vida:10, vr:0}; };
  const grupoBem = a => refBem(a).nome;
  /* tipo de produto como está na planilha (descr. sint.); sem ela, o grupo reconhecido */
  const tipoBem = a => { const t = [a.sint, a.grupo].map(x => String(x || "").trim()).find(ehTexto); return t || grupoBem(a); };
  const foraEsc = s => Array.isArray(cfg(s).foraEscopo) ? cfg(s).foraEscopo : FORA_PADRAO;
  const dentroEsc = s => Array.isArray(cfg(s).noEscopo) ? cfg(s).noEscopo : [];
  const noEscopo = (s, a, F) => { const t = tipoBem(a); if (dentroEsc(s).includes(t)) return true; F = F || foraEsc(s); return !(F.includes(t) || F.includes(grupoBem(a))); };
  /* bens que formam a base da amostra: pelo CIB, só o que veio do CIB (bem do laudo sem par no CIB não conta duas vezes) */
  const ehVeic = a => grupoBem(a) === "Veículos";
  const todosDe = s => Array.isArray(cfg(s).todosTipo) ? cfg(s).todosTipo : null;
  /* amostra adicional: os próximos N bens de maior valor do escopo que ainda não estão na amostra (pode passar da cobertura) */
  async function amostraExtra(s, q){ const f = cfg(s).amostraFonte || fonteAmostra(s).f, F = foraEsc(s), L = baseAm(s, f).filter(a => !a.amostra && noEscopo(s, a, F) && valAm(s, a, f) > 0).sort((a, b) => valAm(s, b, f) - valAm(s, a, f)).slice(0, q);
    if (L.length) await gravarMuitos(L.map(a => { const {id, ...o} = a; return [id, {...o, amostra:true, amMotivo:"extra"}]; })); return L.length; }
  async function tirarExtras(s){ const L = bens(s).filter(a => a.amostra && a.amMotivo === "extra" && !a.inv?.em); if (L.length) await gravarMuitos(L.map(a => { const {id, ...o} = a; return [id, {...o, amostra:false, amMotivo:""}]; })); return L.length; }
  const tipoInteiro = (s, a) => { const T = todosDe(s); return T ? T.includes(tipoBem(a)) : ehVeic(a); };
  const baseAm = (s, f) => bens(s).filter(a => a.origem !== "sobra" && !a.baixa && (f === "laudo" ? n(a.laudo?.vj) > 0 : a.origem !== "laudo"));
  function cobertura(s){ const f = cfg(s).amostraFonte || fonteAmostra(s).f, F = foraEsc(s), L = baseAm(s, f).filter(a => noEscopo(s, a, F)), tot = L.reduce((t, a) => t + valAm(s, a, f), 0), am = L.filter(a => a.amostra).reduce((t, a) => t + valAm(s, a, f), 0); return {tot, am, pct:tot ? am / tot : 0, f}; }
  /* amostra: primeiro os bens de maior valor de cada grupo relevante (1% ou mais do total), depois os de maior valor de toda a base, até a cobertura */
  async function selecionar80(s){
    const C = cfg(s), f = fonteAmostra(s).f, F = foraEsc(s), val = a => valAm(s, a, f);
    const L = baseAm(s, f).filter(a => noEscopo(s, a, F) && val(a) > 0).sort((a, b) => val(b) - val(a)), tot = L.reduce((t, a) => t + val(a), 0), alvo = tot * C.cobertura / 100; let acc = 0; const sel = new Set();
    const G = {}; L.forEach(a => (G[tipoBem(a)] = G[tipoBem(a)] || []).push(a)); const min = Math.max(0, Math.round(+C.minGrupo || 0));
    const porGrupo = new Set(); Object.values(G).forEach(g => { if (g.reduce((t, a) => t + val(a), 0) < tot * .01) return; g.slice(0, min).forEach(a => { sel.add(a.id); porGrupo.add(a.id); acc += val(a); }); });
    let corte = null; for (const a of L){ if (acc >= alvo - 1e-6) break; if (sel.has(a.id)) continue; sel.add(a.id); acc += val(a); corte = val(a); }
    for (const a of L){ if (porGrupo.has(a.id) && corte != null && val(a) >= corte) porGrupo.delete(a.id); } /* fica marcado "mínimo do grupo" só quem não entraria pelo valor */
    /* tipos marcados para entrar inteiros (veículos por padrão): todos os bens ativos, mesmo com valor líquido zero, para avaliar pelo valor de mercado */
    const inteiros = new Set(); baseAm(s, f).forEach(a => { if (!sel.has(a.id) && tipoInteiro(s, a)){ sel.add(a.id); inteiros.add(a.id); } });
    const extras = new Set(); L.forEach(a => { if (a.amostra && a.amMotivo === "extra" && !sel.has(a.id)){ sel.add(a.id); extras.add(a.id); } });
    await gravarMuitos(bens(s).filter(a => !!a.amostra !== sel.has(a.id) || (sel.has(a.id) && (a.amMotivo || "valor") !== (extras.has(a.id) ? "extra" : inteiros.has(a.id) ? "tipo" : porGrupo.has(a.id) ? "grupo" : "valor"))).map(a => { const {id, ...o} = a; return [id, {...o, amostra:sel.has(id), amMotivo:sel.has(id) ? (extras.has(id) ? "extra" : inteiros.has(id) ? "tipo" : porGrupo.has(id) ? "grupo" : "valor") : ""}]; }));
    await D.up(s, {ativos:{amostraFonte:f, amostraEm:nowISO(), amostraCorte:corte}});
    return sel.size;
  }
  /* resumo dos ativos e da amostra por grupo, com os percentuais */
  function resumoAmostra(s){
    const f = cfg(s).amostraFonte || fonteAmostra(s).f, F = foraEsc(s), val = a => valAm(s, a, f), L = baseAm(s, f), G = {};
    L.forEach(a => { const g = tipoBem(a), o = G[g] ||= {g, n:0, n0:0, v:0, res:0, nA:0, vA:0, fora:!noEscopo(s, a, F), todos:tipoInteiro(s, a)}; o.n++; if (!(val(a) > 0)) o.n0++; o.v += val(a); o.res += n(a.vlContabil) || 0; if (a.amostra && (!o.fora || o.todos)){ o.nA++; if (!o.fora) o.vA += val(a); } });
    const R = Object.values(G).sort((x, y) => y.v - x.v), tot = R.reduce((t, o) => t + o.v, 0), esc0 = R.filter(o => !o.fora).reduce((t, o) => t + o.v, 0), am = R.reduce((t, o) => t + o.vA, 0);
    R.forEach(o => { o.pct = tot ? o.v / tot : 0; o.pctEsc = !o.fora && esc0 ? o.v / esc0 : null; o.cob = !o.fora && o.v ? o.vA / o.v : null; o.pctAm = am ? o.vA / am : 0; });
    const itens = L.filter(a => a.amostra && (noEscopo(s, a, F) || tipoInteiro(s, a))).sort((a, b) => val(b) - val(a)); let ac = 0;
    const I = itens.map(a => { const v = val(a); ac += v; return {a, v, g:tipoBem(a), pct:esc0 ? v / esc0 : 0, acum:esc0 ? ac / esc0 : 0}; });
    /* formação da cobertura: quanto veio pelos maiores valores e quanto pelo mínimo de cada grupo; e por faixa (10, 25, 50, 100 maiores…) */
    const pT = itens.filter(a => a.amMotivo === "tipo"), pV = itens.filter(a => a.amMotivo !== "grupo" && a.amMotivo !== "tipo" && a.amMotivo !== "extra"), pG = itens.filter(a => a.amMotivo === "grupo"), sv = X => X.reduce((t, a) => t + (noEscopo(s, a, F) ? val(a) : 0), 0);
    const faixas = [10, 25, 50, 100, 200, 400].filter(k => k < I.length).map(k => ({k, pct:I[k - 1].acum})); if (I.length) faixas.push({k:I.length, pct:I[I.length - 1].acum});
    const FORM = {nV:pV.length, vV:sv(pV), nG:pG.length, vG:sv(pG), nT:pT.length, vT:sv(pT), tiposT:[...new Set(pT.map(tipoBem))], menor:pV.length ? Math.min(...pV.map(val)) : null, maior:I.length ? I[0].v : null, faixas};
    /* de onde vêm os bens gravados: por arquivo e origem, com os de valor zero e os códigos repetidos */
    const todos = bens(s), ORI = {}; todos.forEach(a => { const k = a.origem === "sobra" ? "Sobras registradas no inventário físico (fora do CIB)" : a.origem === "laudo" ? "Bens do laudo sem par no CIB" : `CIB · ${a.arquivo || "arquivo não identificado"}`, o = ORI[k] ||= {k, n:0, n0:0, nb:0, ord:a.origem === "sobra" ? 2 : a.origem === "laudo" ? 1 : 0}; o.n++; if (a.baixa) o.nb++; else if (!(n(a.vlContabil) > 0) && a.origem !== "laudo" && a.origem !== "sobra") o.n0++; });
    const chave = a => [nrm(a.descricao), a.aquisicao || "", Math.round(n(a.custo) || 0)].join("|"), vis = {}; let rep = 0; todos.filter(a => a.origem !== "laudo" && a.origem !== "sobra").forEach(a => { const k = chave(a); if (vis[k]) rep++; vis[k] = 1; });
    return {R, I, f, FORM, ORI:Object.values(ORI).sort((x, y) => x.ord - y.ord || y.n - x.n), rep, nTodos:todos.length, comLaudo:todos.filter(a => n(a.laudo?.vj) > 0).length,
      T:{n:L.length, n0:R.reduce((t, o) => t + o.n0, 0), v:tot, esc:esc0, fora:tot - esc0, nA:itens.length, vA:am, cob:esc0 ? am / esc0 : 0, cobTot:tot ? am / tot : 0, nX:itens.filter(a => a.amMotivo === "extra").length, vX:itens.filter(a => a.amMotivo === "extra").reduce((t, a) => t + val(a), 0)}};
  }
  function htmlResumoAm(s, pode){
    const X = resumoAmostra(s); if (!X.R.length) return ""; const m = v => Math.round(v / 1000).toLocaleString("pt-BR"), p = (v, d) => v == null ? "—" : pc(v, d ?? 1);
    return `<div style="border:1px solid var(--line-2);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:6px" id="at-resam"><b style="font-size:14px">Resumo dos ativos e da amostra, por tipo de produto</b>
      <p class="sub" style="margin:0;font-size:12px">Valores em R$ mil, pela base da amostra: ${X.f === "laudo" ? "valor do laudo patrimonial" : porOrig(s) ? "<b>valor original do bem</b> no CIB (não o residual, porque há muitos bens com residual zero)" : "valor contábil líquido (residual) no CIB"}. Os tipos são as contas da planilha (máquinas e equipamentos industriais, instalações, móveis…). Desmarque o que está fora do escopo do PPA (terrenos, edificações e benfeitorias já vêm fora): ele sai da amostra e do cálculo da cobertura.</p>
      <div class="tbl" style="overflow:auto"><table style="font-size:12px"><thead><tr><th>No escopo</th><th>Tipo de produto</th><th class="dd-num">Bens</th><th class="dd-num">${X.f !== "laudo" && porOrig(s) ? "Valor original" : "Valor"}</th><th class="dd-num">Residual</th><th class="dd-num">% do total</th><th class="dd-num">Bens na amostra</th><th class="dd-num">Valor da amostra</th><th class="dd-num">% do grupo</th><th class="dd-num">% da amostra</th><th>Todos na amostra</th></tr></thead><tbody>
      ${X.R.map(o => `<tr${o.fora ? ' style="opacity:.6"' : ""}><td><input type="checkbox" data-esc="${esc(o.g)}" ${o.fora ? "" : "checked"} ${pode ? "" : "disabled"} aria-label="Grupo ${esc(o.g)} no escopo"></td><td>${esc(o.g)}${o.fora ? ' <span class="sub" style="font-size:10.5px">sem inventário físico</span>' : ""}</td><td class="dd-num">${o.n.toLocaleString("pt-BR")}${o.n0 ? `<div class="sub" style="margin:0;font-size:10px">${o.n0.toLocaleString("pt-BR")} sem valor</div>` : ""}</td><td class="dd-num">${m(o.v)}</td><td class="dd-num">${m(o.res)}</td><td class="dd-num">${p(o.pct)}</td><td class="dd-num">${o.fora && !o.todos ? "—" : o.nA.toLocaleString("pt-BR")}</td><td class="dd-num">${o.fora ? "—" : m(o.vA)}</td><td class="dd-num">${p(o.cob)}</td><td class="dd-num">${o.fora ? "—" : p(o.pctAm)}</td><td><input type="checkbox" data-todos="${esc(o.g)}" ${o.todos ? "checked" : ""} ${pode ? "" : "disabled"} aria-label="Todos os bens de ${esc(o.g)} na amostra"></td></tr>`).join("")}
      <tr style="font-weight:700"><td></td><td>Total no escopo</td><td class="dd-num"></td><td class="dd-num">${m(X.T.esc)}</td><td class="dd-num">${m(X.R.filter(o => !o.fora).reduce((t, o) => t + o.res, 0))}</td><td class="dd-num">${p(X.T.v ? X.T.esc / X.T.v : 0)}</td><td class="dd-num">${X.T.nA.toLocaleString("pt-BR")}</td><td class="dd-num">${m(X.T.vA)}</td><td class="dd-num">${p(X.T.cob)}</td><td class="dd-num">100%</td><td></td></tr>
      ${X.T.fora > 0 ? `<tr><td></td><td>Fora do escopo</td><td class="dd-num"></td><td class="dd-num">${m(X.T.fora)}</td><td class="dd-num">${p(X.T.v ? X.T.fora / X.T.v : 0)}</td><td colspan="5"></td></tr>` : ""}
      <tr style="font-weight:700"><td></td><td>Total da base</td><td class="dd-num">${X.T.n.toLocaleString("pt-BR")}</td><td class="dd-num">${m(X.T.v)}</td><td class="dd-num">100%</td><td colspan="5"></td></tr></tbody></table></div>
      <p class="sub" style="margin:0;font-size:11.5px">"Todos na amostra": o tipo entra inteiro, inclusive os bens com valor líquido zero, para avaliar pelo valor de mercado. Veículos já vêm marcados (avaliação pela tabela FIPE).</p>
      ${X.I.length ? `<div style="border-top:1px solid var(--line-2);padding-top:8px" id="at-form"><b style="font-size:13px">Como os ${p(X.T.cob)} da amostra foram formados</b>
        <p class="sub" style="margin:2px 0 4px;font-size:12px">A amostra cobre <b>${p(X.T.cob)}</b> dos bens com inventário físico (${m(X.T.vA)} de ${m(X.T.esc)}) e <b>${p(X.T.cobTot)}</b> de todo o ativo (${m(X.T.v)}). Os tipos sem inventário físico (${esc(X.R.filter(o => o.fora).map(o => o.g).join(", ") || "nenhum")}) somam ${m(X.T.fora)}, ${p(X.T.v ? X.T.fora / X.T.v : 0)} do ativo${X.T.v && X.T.fora / X.T.v > .2 ? `: por isso o inventário físico sozinho chega a no máximo ${p(X.T.esc / X.T.v)} de todo o ativo` : ""}. Somando esses tipos, conferidos por documentos e laudo, a cobertura vai a ${p(X.T.v ? (X.T.vA + X.T.fora) / X.T.v : 0)} do ativo.</p>
        <div class="tbl" style="overflow:auto;margin-top:4px"><table style="font-size:12px"><thead><tr><th>Etapa</th><th class="dd-num">Bens</th><th class="dd-num">Valor (R$ mil)</th><th class="dd-num">% do escopo</th></tr></thead><tbody>
        <tr><td>1. Maiores valores de toda a base${X.FORM.menor != null ? `<div class="sub" style="margin:0;font-size:10.5px">do maior (${m(X.FORM.maior)}) até o de ${m(X.FORM.menor)}, em ordem decrescente</div>` : ""}</td><td class="dd-num">${X.FORM.nV.toLocaleString("pt-BR")}</td><td class="dd-num">${m(X.FORM.vV)}</td><td class="dd-num">${p(X.T.esc ? X.FORM.vV / X.T.esc : 0)}</td></tr>
        <tr><td>2. Mínimo de ${cfg(s).minGrupo} bens por tipo de produto<div class="sub" style="margin:0;font-size:10.5px">os de maior valor dos tipos com 1% ou mais do total, que não entrariam só pelo valor</div></td><td class="dd-num">${X.FORM.nG.toLocaleString("pt-BR")}</td><td class="dd-num">${m(X.FORM.vG)}</td><td class="dd-num">${p(X.T.esc ? X.FORM.vG / X.T.esc : 0)}</td></tr>
        ${X.FORM.nT ? `<tr><td>3. Tipos que entram inteiros: ${esc(X.FORM.tiposT.join(", "))}<div class="sub" style="margin:0;font-size:10.5px">todos os bens ativos, mesmo com valor líquido zero, para avaliar pelo valor de mercado</div></td><td class="dd-num">${X.FORM.nT.toLocaleString("pt-BR")}</td><td class="dd-num">${m(X.FORM.vT)}</td><td class="dd-num">${p(X.T.esc ? X.FORM.vT / X.T.esc : 0)}</td></tr>` : ""}
        ${X.T.nX ? `<tr><td>4. Amostras adicionais por valor<div class="sub" style="margin:0;font-size:10.5px">os bens seguintes de maior valor, incluídos além da cobertura pedida</div></td><td class="dd-num">${X.T.nX.toLocaleString("pt-BR")}</td><td class="dd-num">${m(X.T.vX)}</td><td class="dd-num">${p(X.T.esc ? X.T.vX / X.T.esc : 0)}</td></tr>` : ""}
        <tr style="font-weight:700"><td>Amostra</td><td class="dd-num">${X.T.nA.toLocaleString("pt-BR")}</td><td class="dd-num">${m(X.T.vA)}</td><td class="dd-num">${p(X.T.cob)}</td></tr>
        <tr><td>Bens no escopo fora da amostra</td><td class="dd-num">${(X.R.filter(o => !o.fora).reduce((t, o) => t + o.n, 0) - X.T.nA).toLocaleString("pt-BR")}</td><td class="dd-num">${m(X.T.esc - X.T.vA)}</td><td class="dd-num">${p(X.T.esc ? 1 - X.T.cob : 0)}</td></tr></tbody></table></div>
        <p class="sub" style="margin:4px 0 0;font-size:11.5px">Concentração: ${X.FORM.faixas.map(x => `os ${x.k.toLocaleString("pt-BR")} maiores = ${p(x.pct)}`).join(" · ")}.</p></div>` : ""}
      <div style="border-top:1px solid var(--line-2);padding-top:8px" id="at-orig"><b style="font-size:13px">De onde vêm os ${X.nTodos.toLocaleString("pt-BR")} bens gravados</b>
        ${X.ORI.map(o => `<div style="display:flex;justify-content:space-between;gap:10px;font-size:12.5px;padding:2px 0"><span>${esc(o.k)}${o.nb || o.n0 ? ` <span class="sub" style="font-size:10.5px">${[o.nb ? `${o.nb.toLocaleString("pt-BR")} baixados ou com quantidade zero (fora da amostra)` : "", o.n0 ? `${o.n0.toLocaleString("pt-BR")} totalmente depreciados (valor líquido zero)` : ""].filter(Boolean).join(" · ")}</span>` : ""}</span><span class="mono">${o.n.toLocaleString("pt-BR")}</span></div>`).join("")}
        <p class="sub" style="margin:4px 0 0;font-size:11.5px">${X.comLaudo ? `${X.comLaudo.toLocaleString("pt-BR")} bens têm laudo. ` : ""}A base da amostra (${X.f === "laudo" ? "laudo" : "CIB"}) tem ${X.T.n.toLocaleString("pt-BR")} bens ativos${X.T.n0 ? `, dos quais ${X.T.n0.toLocaleString("pt-BR")} com valor líquido zero` : ""}.${X.rep ? ` <b style="color:var(--warn)">${X.rep.toLocaleString("pt-BR")} linhas repetem a mesma descrição, data de aquisição e custo de outra linha: normalmente são bens iguais comprados juntos; confira se a mesma planilha não entrou duas vezes.</b>` : ""}${X.ORI.filter(o => o.ord === 0).length > 1 ? ` <b style="color:var(--warn)">Há bens de mais de um arquivo de CIB: se for a mesma base enviada duas vezes, use "Apagar a base deste target" e importe só o arquivo correto.</b>` : ""}</p></div>
      <p class="sub" style="margin:0;font-size:11.5px">A amostra traz os bens de maior valor de toda a base até ${cfg(s).cobertura}% e garante ao menos ${cfg(s).minGrupo} bens de cada tipo de produto com 1% ou mais do total.</p></div>`;
  }
  /* seleção automática depois de importar o CIB ou o laudo: só quando a amostra ainda não cobre o mínimo (não desfaz marcações manuais) */
  async function autoAmostra(sid){ const s = supById(sid); if (!s || !D.ed()) return 0; const C = cfg(s); if (bens(s).some(a => a.amostra) && C.amostraFonte === fonteAmostra(s).f && cobertura(s).pct >= C.cobertura / 100 - 1e-9) return 0; return selecionar80(s); }
  /* comparativo bem a bem da amostra: CIB (contábil) × laudo (técnico) */
  function compararBens(s, todos){
    const C = cfg(s), dbc = C.dataBaseCib || C.dataBase || "";
    return bens(s).filter(a => todos ? a.origem !== "sobra" : a.amostra).map(a => { const l = a.laudo || null, vu = n(a.vidaUtil), tx = n(a.taxa), d0 = Date.parse(a.aquisicao || ""), d1 = Date.parse(dbc), anos = d0 && d1 ? (d1 - d0) / 31557600000 : 0;
      const dC = vu > 0 ? n(a.custo) / vu : tx > 0 ? n(a.custo) * (tx > 1 ? tx / 100 : tx) : anos > .5 && n(a.deprAcum) > 0 ? n(a.deprAcum) / anos : null;
      const vr = l ? n(l.vidaRem) : null, res = l ? n(l.residual) : null, dL = l && vr > 0 ? Math.max(0, (n(l.vj) || n(a.vlContabil)) - (res || 0)) / vr : null;
      const remC = a.vidaRemCont != null ? n(a.vidaRemCont) : (dC > 0 ? n(a.vlContabil) / dC : null);
      return {a, l, cont:n(a.vlContabil) || 0, vj:l ? n(l.vj) : null, mv:l && n(l.vj) > 0 ? n(l.vj) - (n(a.vlContabil) || 0) : null, remC, vr, vT:l ? n(l.vidaTotal) : null, res, dC, dL, estado:l?.estado || "", semCib:a.origem === "laudo"}; })
      .sort((x, y) => Math.max(y.cont, y.vj || 0) - Math.max(x.cont, x.vj || 0));
  }
  function resumo(s){
    const L = bens(s), A = L.filter(a => a.amostra).map(a => ({a, r:avaliar(s, a)})), por = {};
    A.forEach(({a, r}) => { const g = refBem(a).nome, o = por[g] ||= {g, n:0, cont:0, vj:0, mais:0, menos:0, pend:0}; o.n++; o.cont += n(a.vlContabil);
      if (r.vj != null){ o.vj += r.vj; if (r.mv >= 0) o.mais += r.mv; else o.menos += r.mv; } else o.pend++; });
    const G = Object.values(por).sort((x, y) => y.cont - x.cont), T = G.reduce((t, o) => ({n:t.n + o.n, cont:t.cont + o.cont, vj:t.vj + o.vj, mais:t.mais + o.mais, menos:t.menos + o.menos, pend:t.pend + o.pend}), {n:0, cont:0, vj:0, mais:0, menos:0, pend:0});
    const vidaPond = (() => { const w = A.filter(x => x.r.mv && x.r.vR > 0); const sw = w.reduce((t, x) => t + Math.abs(x.r.mv), 0); return sw ? w.reduce((t, x) => t + Math.abs(x.r.mv) * x.r.vR, 0) / sw : null; })();
    return {A, G, T, mv:T.mais + T.menos, vidaPond, cob:cobertura(s), avisos:A.filter(x => x.r.av.length).length};
  }

  /* ---------------- inventário e nova depreciação ---------------- */
  function inventario(s){
    const L = bens(s), cib = L.filter(a => a.origem !== "sobra"), loc = cib.filter(a => a.inv?.em), sob = L.filter(a => a.origem === "sobra"), nl = cib.filter(a => !a.inv?.em);
    const v = x => x.reduce((t, a) => t + n(a.vlContabil), 0);
    return {cib, loc, sob, nl, pct:cib.length ? loc.length / cib.length : 0, pctV:v(cib) ? v(loc) / v(cib) : 0, vCib:v(cib), vLoc:v(loc), vNl:v(nl)};
  }
  function novaDepr(s, a){
    const C = cfg(s), G = refBem(a), vr0 = C.vr?.[G.nome] || {}, pct = a.vrPct != null && a.vrPct !== "" ? n(a.vrPct) : vr0.pct ?? G.vr, desp = vr0.desp ?? 5;
    const vR = n(a.inv?.vidaRem ?? a.vidaRem ?? a.laudo?.vidaRem), vrLiq = n(a.custo) * pct / 100 * (1 - desp / 100), depreciavel = Math.max(0, n(a.vlContabil) - vrLiq);
    return {vR, vrLiq, depreciavel, anual:vR > 0 ? depreciavel / vR : null, taxa:vR > 0 && n(a.custo) ? depreciavel / vR / n(a.custo) : null, pct, desp};
  }

  /* ---------------- PTAX (Banco Central) ---------------- */
  async function buscarPtax(moeda, iso){
    const d = new Date(iso + "T12:00:00");
    for (let k = 0; k < 7; k++){ const x = new Date(d); x.setDate(d.getDate() - k); const f = `${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}-${x.getFullYear()}`;
      const url = `https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoMoedaDia(moeda=@moeda,dataCotacao=@dataCotacao)?@moeda='${moeda}'&@dataCotacao='${f}'&$format=json`;
      const j = await (await fetch(url)).json(), v = (j.value || []).filter(r => /fechamento/i.test(r.tipoBoletim || "")).pop() || (j.value || []).pop();
      if (v?.cotacaoVenda) return {valor:v.cotacaoVenda, data:x.toISOString().slice(0, 10)}; }
    throw new Error("sem cotação");
  }

  /* ---------------- Excel ---------------- */
  async function excel(s){
    const C = cfg(s), R = resumo(s), I = inventario(s), H = v => ({v, s:"h"}), T = v => ({v, s:"t"}), P = v => ({v, s:"p"}), B = v => ({v, s:"b"}), nome = s.mandato?.codinome || s.nome;
    const cab = (t, sub) => [[T(`${t} · ${nome}`)], [sub || `Valores em R$ · data-base ${dBR(C.dataBase) || "a definir"} · emitido em ${new Date().toLocaleDateString("pt-BR")}`], []];
    const abas = [
      {nome:"Resumo", larguras:[34, 10, 18, 18, 18, 18, 18, 14], linhas:[...cab("Avaliação de ativos a valor justo · mais e menos-valia por grupo", `Cobertura da amostra: ${pc(R.cob.pct, 1)} do ${porOrig(s) ? "valor original" : "valor contábil"} · método ${C.metodo === "kinsey" ? "fator Kinsey por estado" : "Ross-Heidecke"} · data-base ${dBR(C.dataBase)}`),
        [H("Grupo"), H("Bens"), H("Contábil"), H("Valor justo"), H("Mais-valia"), H("Menos-valia"), H("Líquido"), H("Sem valor ainda")], ...R.G.map(o => [o.g, o.n, o.cont, o.vj, o.mais, o.menos, o.mais + o.menos, o.pend || ""]),
        [B("Total"), B(R.T.n), B(R.T.cont), B(R.T.vj), B(R.T.mais), B(R.T.menos), B(R.mv), B(R.T.pend || "")], [], ["Vida remanescente ponderada (para a realização fiscal)", R.vidaPond ? +R.vidaPond.toFixed(1) : "—"], ["Bens da amostra com pendências", R.avisos]]},
      {nome:"Amostra valor justo", larguras:[12, 40, 22, 14, 14, 10, 12, 10, 10, 16, 8, 16, 16, 42, 40], linhas:[...cab("Bens avaliados (amostra de " + pc(R.cob.pct, 0) + " do valor)"),
        [H("Código"), H("Descrição"), H("Grupo"), H("Custo"), H("Contábil"), H("Nota"), H("Situação"), H("Vida total"), H("Vida rem."), H("Reposição novo"), H("Cotações"), H("Valor justo"), H("Mais/menos-valia"), H("Método"), H("Pendências")],
        ...R.A.map(({a, r}) => [a.codigo, a.descricao, refBem(a).nome, n(a.custo), n(a.vlContabil), a.nota ? `${a.nota} · ${NOTAS[a.nota - 1][1]}` : "", a.situacao || "Em uso", r.vT || "", r.vR ?? "", r.vrn ?? "", (a.cot || []).length, r.vj ?? "", r.mv ?? "", r.metodo || "", r.av.join("; ")])]},
      {nome:"Cotações", larguras:[12, 34, 30, 40, 10, 8, 14, 14, 10, 12], linhas:[...cab("Cotações de mercado (fontes)", `PTAX na data-base: ${Object.entries(C.ptax || {}).filter(([k]) => /^[A-Z]{3}$/.test(k)).map(([k, v]) => `${k} ${String(v).replace(".", ",")}`).join(" · ") || "não informada"}${C.ptax?.fonte ? " · " + C.ptax.fonte : ""}`),
        [H("Código"), H("Bem"), H("Fonte"), H("Endereço (URL)"), H("País"), H("Moeda"), H("Valor"), H("Valor em R$"), H("Tipo"), H("Data")],
        ...R.A.flatMap(({a, r}) => r.cot.map(q => [a.codigo, a.descricao, q.fonte || "", q.url || "", q.pais || "Brasil", q.moeda || "BRL", n(q.valor), q.brl ?? "", q.tipo || "novo", dBR(q.data)]))]},
      {nome:"Inventário", larguras:[14, 40, 26, 20, 12, 14, 14, 14, 12, 8, 12, 12, 14, 18, 16, 16, 30, 22, 12], linhas:[...cab("Inventário físico e conciliação com o CIB", `Localizados ${I.loc.length} de ${I.cib.length} (${pc(I.pct, 0)} dos bens; ${pc(I.pctV, 0)} do valor) · não localizados ${I.nl.length} · sobras ${I.sob.length}`),
        [H("Código"), H("Descrição do bem"), H("Tipo de produto"), H("Local"), H("Aquisição"), H("Compra"), H("Depreciação acumulada"), H("Residual contábil"), H("Situação inv."), H("Nota"), H("Vida rem. sistema"), H("Nova vida útil (consultor)"), H("Nova depreciação anual"), H("Código de barras lido"), H("Foto do bem"), H("Foto da plaqueta"), H("Observação"), H("Inventariado por"), H("Data")],
        ...I.cib.map(a => { const d = novaDepr(s, a), lk = (u, t) => u && /^https?:/i.test(u) ? {f:`HYPERLINK("${String(u).replace(/"/g, "%22")}","${t}")`, v:t} : (u ? "foto no aparelho" : ""); return [a.codigo, a.descricao, tipoBem(a), a.inv?.local || a.local, aqTxt(a), n(a.custo), Math.abs(n(a.deprAcum) || 0), n(a.vlContabil), a.inv?.em ? "Localizado" : "Não localizado", a.inv?.nota || "", vidaRemSis(s, a) ?? "", vrCons(a) ?? "", d?.anual != null ? Math.round(d.anual * 100) / 100 : "", a.inv?.codLido || "", lk(a.inv?.foto?.url, "Abrir foto do bem"), lk(a.inv?.fotoPlaq?.url, "Abrir foto da plaqueta"), a.inv?.obs || "", a.inv?.por || "", a.inv?.em ? dBR(a.inv.em) : ""]; }),
        ...I.sob.map(a => [a.codigo, a.descricao, refBem(a).nome, a.inv?.local || "", 0, "Sobra (fora do CIB)", a.inv?.nota || "", a.inv?.vidaRem ?? "", a.inv?.obs || "", a.inv?.por || "", a.inv?.em ? dBR(a.inv.em) : ""])]},
      {nome:"Nova depreciação", larguras:[12, 40, 22, 14, 14, 10, 10, 14, 14, 10, 14, 10], linhas:[...cab("Revisão da vida útil e do valor residual (CPC 27)", "Valor depreciável = valor contábil − valor residual de venda líquido das despesas de venda; depreciação anual = depreciável ÷ vida remanescente"),
        [H("Código"), H("Descrição"), H("Grupo"), H("Custo"), H("Contábil"), H("VR (% custo)"), H("Desp. venda"), H("VR líquido"), H("Depreciável"), H("Vida rem."), H("Depreciação anual"), H("Taxa a.a.")],
        ...bens(s).filter(a => a.origem !== "sobra" && n(a.inv?.vidaRem ?? a.vidaRem) > 0).map(a => { const d = novaDepr(s, a); return [a.codigo, a.descricao, refBem(a).nome, n(a.custo), n(a.vlContabil), P(d.pct / 100), P(d.desp / 100), d.vrLiq, d.depreciavel, d.vR, d.anual ?? "", d.taxa != null ? P(d.taxa) : ""]; })]},
      {nome:"Premissas", larguras:[48, 18, 60], linhas:[...cab("Premissas e métodos"), [H("Item"), H("Valor"), H("Observação")],
        ["Data-base", dBR(C.dataBase), "data de aquisição no PPA"], ["Base da representatividade", porOrig(s) ? "valor original do bem" : "valor contábil líquido", ""], ["Cobertura mínima da amostra", P(C.cobertura / 100), "exigência usual de revisão (Big Four): 80% do valor"],
        ["Método", C.metodo === "kinsey" ? "fator Kinsey por estado" : "custo de reposição depreciado · Ross-Heidecke", "NBR 14653-5 (máquinas, equipamentos, instalações e bens industriais)"], ["Valor residual (Ross-Heidecke)", P(C.residual / 100), "% do custo de reposição"],
        ["Obsolescência por ociosidade", P(C.obsoleto / 100), "bens sem uso não geram caixa"], ["Custo de internação de bens importados", P(n(C.intern) / 100), "frete, seguro e tributos sobre cotações do exterior"], [],
        [B("Estado (nota)"), B("Heidecke"), B("Fator Kinsey")], ...NOTAS.map(([k, l]) => [`${k} · ${l}`, P(HEID[k]), P(FK[k])]), [],
        [B("Grupo"), B("Vida útil de referência"), B("Valor residual de venda (% do custo)")], ...GRUPOS.map(g => [g[1], g[2], P(g[3] / 100)])]}];
    await rptSave(KT_XLSX.gerar(abas), `Avaliacao_ativos_${(nome || "").replace(/[^\wÀ-ú]+/g, "_").slice(0, 30)}.xlsx`, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  }

  /* ---------------- laudo (Word) ---------------- */
  const assinaturas = () => S.config.assinaturas_ativos?.lista?.length ? S.config.assinaturas_ativos.lista : (typeof MA_ASSINATURAS_ATIVOS !== "undefined" ? MA_ASSINATURAS_ATIVOS : []);
  async function laudo(s){
    const C = cfg(s), R = resumo(s), I = inventario(s), X = KT_DOCX, P = [], t = (x, o = {}) => P.push({t:x, ...o}), h = x => P.push({t:x, b:true, keep:true, before:200});
    const emp = s.receita?.razao || s.nome, mk = window.KT_MARCA ? KT_MARCA.kinsey() : true, marca = mk ? "Kinsey BR" : (window.KT_MARCA ? KT_MARCA.curto() : "Assessoria");
    t("LAUDO DE AVALIAÇÃO DE ATIVOS IMOBILIZADOS", {b:true, jc:"center", sz:26, after:120}); t(emp, {b:true, jc:"center"}); t(`Data-base: ${dBR(C.dataBase)} · Emitido em ${new Date().toLocaleDateString("pt-BR")}`, {jc:"center", after:s.ativos?.finalidade ? 60 : 300});
    if (s.ativos?.finalidade) t(`Finalidade: ${s.ativos.finalidade}${s.ativos.local ? ` · Local dos bens: ${s.ativos.local}` : ""}`, {jc:"center", after:300});
    h("1. Sumário executivo");
    t(`${marca} avaliou os bens do ativo imobilizado de ${emp} na data-base de ${dBR(C.dataBase)}, ${R.A.length ? `com amostra de ${R.A.length} bens que representam ${pc(R.cob.pct, 1)} do ${porOrig(s) ? "valor original" : "valor contábil"}` : "conforme o escopo contratado"}${I.loc.length ? ` e inventário físico de ${I.loc.length} bens` : ""}.`);
    if (R.A.length) t(`Valor contábil dos bens avaliados: ${brl(R.T.cont)}. Valor justo apurado: ${brl(R.T.vj)}. Mais-valia: ${brl(R.T.mais)}. Menos-valia: ${brl(R.T.menos)}. Resultado líquido: ${brl(R.mv)}.`, {b:true});
    h("2. Finalidade e normas");
    t("Determinar o valor justo dos bens para a alocação do preço de compra em combinação de negócios (CPC 15 e CPC 46), apurar a mais ou menos-valia em relação ao valor contábil (CPC 27) e, quando contratado, conciliar o inventário físico com o controle individual de bens e revisar a vida útil e o valor residual. Normas de referência: ABNT NBR 14653-1 (procedimentos gerais) e NBR 14653-5 (máquinas, equipamentos, instalações e bens industriais).");
    h("3. Escopo e amostra");
    t(`Base: controle individual de bens fornecido pela empresa (${bens(s).filter(a => a.origem !== "sobra").length} itens). A amostra foi definida por representatividade de valor, cobrindo ${pc(R.cob.pct, 1)} do total (mínimo de ${C.cobertura}%), e não por quantidade de itens; os demais bens permanecem pelo valor contábil.`);
    h("4. Metodologia");
    t(`Custo de reposição: média de ao menos três cotações de mercado de bens novos equivalentes, com as fontes identificadas; bens relevantes incluem ao menos uma cotação do exterior, convertida pela PTAX de venda do Banco Central na data-base${Object.keys(C.ptax || {}).filter(k => /^[A-Z]{3}$/.test(k)).length ? ` (${Object.entries(C.ptax).filter(([k]) => /^[A-Z]{3}$/.test(k)).map(([k, v]) => `${k} ${String(v).replace(".", ",")}`).join("; ")})` : ""}${n(C.intern) ? `, acrescida de ${C.intern}% de custos de internação` : ""}.`);
    t(C.metodo === "kinsey" ? "Depreciação: fator por estado de conservação observado na inspeção (ótimo 90%, bom 80%, regular 60%, ruim 30%, péssimo 10%; bens com menos de um ano, 100%)." : `Depreciação: método de Ross-Heidecke, que combina a idade aparente (vida útil total menos a vida remanescente atribuída na inspeção) com o estado de conservação (nota de 1 a 5), preservando valor residual de ${C.residual}% do custo de reposição.`);
    t(`Bens ociosos recebem obsolescência adicional de ${C.obsoleto}% por não gerarem caixa; bens não localizados ou para descarte têm valor justo nulo (menos-valia igual ao valor contábil).`);
    if (R.G.length){ h("5. Resultado por grupo"); R.G.forEach(o => t(`${o.g}: ${o.n} bens · contábil ${brl(o.cont)} · valor justo ${brl(o.vj)} · mais-valia ${brl(o.mais)} · menos-valia ${brl(o.menos)}${o.pend ? ` · ${o.pend} pendente(s)` : ""}`, {ind:240})); }
    if (I.loc.length || I.sob.length){ h("6. Inventário físico e conciliação");
      t(`Localizados ${I.loc.length} de ${I.cib.length} bens do controle (${pc(I.pct, 1)}; ${pc(I.pctV, 1)} do valor contábil). Não localizados: ${I.nl.length} (${brl(I.vNl)}). Sobras físicas fora do controle: ${I.sob.length}. Cada bem inventariado tem foto do item e da plaqueta, nota de conservação e vida remanescente.`); }
    h(`${I.loc.length || I.sob.length ? 7 : 6}. Vida útil e valor residual (CPC 27)`);
    t("A depreciação revisada considera o valor residual de venda esperado ao fim do período de uso, líquido das despesas de venda: valor depreciável = valor contábil − valor residual líquido, dividido pela vida remanescente. Bens que a empresa pretende vender antes do fim da vida física (ex.: frota renovada por exigência regulatória) têm valor residual relevante, apurado por pesquisa de mercado.");
    h("Ressalvas"); t("As informações do controle individual de bens e da contabilidade foram fornecidas pela empresa e não foram auditadas. Não foram verificados ônus, gravames ou a regularidade documental dos bens. Os valores refletem as condições de mercado na data-base.");
    h("Responsáveis"); assinaturas().forEach(a => { P.push({t:"______________________________________________", jc:"left", before:360, after:0}); t(a.nome, {b:true, jc:"left", after:0}); t([a.papel, a.registro].filter(Boolean).join(" · "), {jc:"left"}); });
    if (!assinaturas().length) t("[Responsável técnico (engenheiro, CREA) e responsáveis pela empresa avaliadora]", {jc:"left"});
    const bytes = X.build(P, {header:`Laudo de avaliação de ativos · ${s.mandato?.codinome || emp} · data-base ${dBR(C.dataBase)}`, headerColor:"5A6578", titulo:"Laudo de avaliação de ativos"});
    await rptSave(bytes, `Laudo_avaliacao_ativos_${(s.mandato?.codinome || s.nome || "").replace(/[^\wÀ-ú]+/g, "_").slice(0, 30)}.docx`, "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
  }

  /* ---------------- telas ---------------- */
  const k = (l, v, sm) => `<div class="dd-k"><span>${l}</span><b>${v}</b>${sm ? `<small>${sm}</small>` : ""}</div>`;
  const ABAS = [["base", "Base de bens (CIB)"], ["vj", "Valor justo · PPA"], ["inv", "Inventário físico"], ["depr", "Nova depreciação"]];
  const OURO = "#E8B923", ico = (d, cor, t = 18) => `<svg viewBox="0 0 24 24" width="${t}" height="${t}" fill="none" stroke="${cor || "currentColor"}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none;vertical-align:-3px">${d}</svg>`;
  const ICO = {cam:`<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>`, base:`<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M10 4v16"/>`, vj:`<path d="M4 18l5-6 4 3 7-9"/><path d="M15 6h5v5"/>`, depr:`<path d="M4 6l5 6 4-3 7 9"/><path d="M15 18h5v-5"/>`, conf:`<path d="M12 4v16M5 8h14M7 8l-3 6h6zM17 8l-3 6h6z"/>`, am:`<circle cx="12" cy="12" r="8"/><path d="M12 12V4M12 12l6 5"/>`, laudo:`<path d="M7 3h8l4 4v14H7z"/><path d="M10 12h6M10 16h6"/>`, imo:`<path d="M4 20V10l8-6 8 6v10z"/><path d="M10 20v-6h4v6"/>`};
  const ICOABA = {base:"base", vj:"vj", inv:"cam", depr:"depr", laudo:"laudo", imo:"imo"};
  /* painel de destaques: o resumo do trabalho de ativos, em todas as abas */
  function painel(s){
    const L = bens(s); if (!L.length) return "";
    let PD, BC, RA, AM, RS, X = null; try{ PD = posicaoDB(s); BC = balConfronto(s); RA = resumoAmostra(s); AM = amostraInv(s); RS = resumo(s); X = window.KT_ATVL ? KT_ATVL.comparar(s) : null; }catch(e){ return ""; }
    const C = cfg(s), dbCib = C.dataBaseCib || C.dataBase || "", altos = X ? X.R.filter(x => x.nivel === "alto").length : 0, prel = RS.A.filter(x => x.r.auto).length, insp = AM.loc.length, tot = AM.am.length, pI = tot ? insp / tot : 0;
    const card = (aba, icone, cor, tit, val, sm, extra = "") => `<button type="button" data-at="${aba}" class="at-dq" style="all:unset;box-sizing:border-box;cursor:pointer;flex:1 1 150px;min-width:0;border:1.5px solid ${cor === OURO ? OURO : "var(--line-2)"};border-radius:14px;padding:10px 12px;display:flex;flex-direction:column;gap:3px;background:${cor === OURO ? "rgba(232,185,35,.08)" : "rgba(255,255,255,.03)"}">
        <span style="font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:${cor === OURO ? OURO : "var(--muted,#9fb3d1)"};display:flex;gap:6px;align-items:center">${ico(ICO[icone], cor === OURO ? OURO : "var(--glow)", 16)}${tit}</span>
        <b style="font-size:17px;line-height:1.2;color:${cor || "inherit"}">${val}</b><span class="sub" style="margin:0;font-size:11.5px">${sm}</span>${extra}</button>`;
    return `<div class="card" id="at-painel" style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap"><div><div class="eyebrow">Resumo dos ativos</div><b style="font-size:15px">${esc(s.mandato?.codinome || s.nome || "")}</b><div class="sub" style="margin:0;font-size:11.5px">Data-base dos trabalhos ${PD.db ? dBR(PD.db) : "não informada"} · CIB em ${dbCib ? dBR(dbCib) : "data não informada"}</div></div>
        <button type="button" data-at="inv" class="btn" style="background:${OURO};border-color:${OURO};color:#1a1400;font-weight:700;display:inline-flex;gap:8px;align-items:center">${ico(ICO.cam, "#1a1400", 20)}Inventário físico</button></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${card("base", "base", "", "Cadastro", `${PD.n.toLocaleString("pt-BR")} bens`, `original ${mi(PD.custo)} · depreciação ${mi(PD.dep0)} · residual ${mi(PD.liq0)}`)}
        ${card("base", "conf", altos ? "var(--bad)" : "", "Confronto", BC.usado ? mi(PD.liqDB - (BC.usado.imob - BC.usado.dep)) : "sem balancete", BC.usado ? `CIB menos o balancete de ${BC.usado.per.slice(5, 7)}/${BC.usado.per.slice(0, 4)} · ${X ? X.R.length : 0} distorção(ões)${altos ? `, ${altos} alta(s)` : ""}` : BC.semImob ? "nenhum balancete com imobilizado lido" : "importe o balancete")}
        ${card("base", "am", "", "Amostragem", `${RA.T.nA.toLocaleString("pt-BR")} bens · ${pc(RA.T.cob, 1)}`, `do valor com inventário físico · ${pc(RA.T.cobTot, 1)} de todo o ativo`)}
        ${card("inv", "cam", OURO, "Inventário físico", `${insp} de ${tot} inspecionados`, tot - insp > 0 ? `${tot - insp} a inspecionar` : tot ? "amostra concluída" : "selecione a amostra", `<span style="height:6px;border-radius:3px;background:var(--line-2);margin-top:3px;display:block"><span style="display:block;height:6px;border-radius:3px;background:${OURO};width:${Math.round(pI * 100)}%"></span></span>`)}
        ${card("vj", "vj", OURO, "Mais-valia", mi(RS.T.mais), `${RS.T.n - RS.T.pend} bens avaliados${prel ? ` · ${prel} preliminar(es), sem cotação` : ""}`)}
        ${card("vj", "depr", OURO, "Menos-valia", mi(RS.T.menos), `líquido ${mi(RS.mv)}${RS.T.pend ? ` · ${RS.T.pend} sem valor justo` : ""}`)}
      </div></div>`;
  }
  window.KT_ATV_ABAS = window.KT_ATV_ABAS || [];
  /* depreciação anual: contábil (custo ÷ vida útil do CIB) × pela vida econômica do laudo ((contábil − residual) ÷ vida remanescente do laudo) */
  /* confronto: sempre o último balancete (até a data-base dos trabalhos) × o último controle individual de bens, levado à data-base dos trabalhos */
  const dataTrab = s => s.perfil?.dataBase || cfg(s).dataBaseCib || cfg(s).dataBase || "";
  const ANO = 31557600000, anosEntre = (de, ate) => { const a = Date.parse(de || ""), b = Date.parse(ate || ""); return a && b ? (b - a) / ANO : 0; };
  const anualCont = (a, dbc) => { const vu = n(a.vidaUtil); if (vu > 0) return n(a.custo) / vu; const tx = n(a.taxa); if (tx > 0) return n(a.custo) * (tx > 1 ? tx / 100 : tx); const anos = anosEntre(a.aquisicao, dbc); return anos > .5 && n(a.deprAcum) > 0 ? n(a.deprAcum) / anos : 0; };
  function balConfronto(s){
    const db = dataTrab(s).slice(0, 7), hoje = new Date().toISOString().slice(0, 7); let P = []; try{ P = D.periodos(s).slice().sort().filter(p => p <= hoje); }catch(e){}
    const le = p => { try{ const b = s.dd.bal[p], K = D.calc(b); return {per:p, arq:(b.arquivos || []).join(", ") || b.arquivo || "", meses:+b.meses || 12, imob:K.G.imobilizado || 0, dep:Math.abs(K.G.deprec || 0)}; }catch(e){ return null; } };
    const T = P.map(le).filter(Boolean), com = T.filter(x => x.imob > 0), ate = com.filter(x => !db || x.per <= db);
    const u = ate[ate.length - 1] || com[0] || null;
    return {db:dataTrab(s), ultimo:T[T.length - 1] || null, usado:u, semImob:!u && T.length > 0, depois:!!(u && db && u.per > db), nPer:T.length};
  }
  /* depreciação na data-base dos trabalhos: parte do documento de data-base mais recente (CIB ou laudo) e segue pela depreciação anual contábil até a data-base */
  function posicaoDB(s){
    const C = cfg(s), dbCib = C.dataBaseCib || C.dataBase || "", dbL = C.dataBaseLaudo || "", db = dataTrab(s), L = bens(s).filter(a => a.origem !== "sobra" && a.origem !== "laudo" && !a.baixa);
    const temL = L.some(a => a.laudo), fonte = temL && dbL && (!dbCib || dbL > dbCib) ? "laudo" : "cib", anos = anosEntre(dbCib, db), anosL = anosEntre(dbL, db);
    let custo = 0, dep0 = 0, depDB = 0, anual = 0; const por = {};
    L.forEach(a => { const c = n(a.custo) || 0, d0 = n(a.deprAcum) || 0, dc = anualCont(a, dbCib), dD = Math.min(Math.max(c, d0), Math.max(0, d0 + dc * anos)); custo += c; dep0 += d0; depDB += dD; anual += dc; por[a.id] = {dc, depDB:dD, liqDB:c - dD}; });
    return {db, dbCib, dbL, fonte, dbFonte:fonte === "laudo" ? dbL : dbCib, anos, anosL, n:L.length, custo, dep0, depDB, liq0:custo - dep0, liqDB:custo - depDB, anual, por};
  }
  function deprLaudo(s){
    const L = bens(s).filter(a => a.origem !== "sobra" && a.origem !== "laudo"); let cont = 0, nova = 0, nL = 0, contL = 0;
    const dbc = cfg(s).dataBaseCib || cfg(s).dataBase || "";
    const anual = a => { const vu = n(a.vidaUtil); if (vu > 0) return n(a.custo) / vu; const tx = n(a.taxa); if (tx > 0) return n(a.custo) * (tx > 1 ? tx / 100 : tx);
      const d0 = Date.parse(a.aquisicao || ""), d1 = Date.parse(dbc), anos = d0 && d1 ? (d1 - d0) / 31557600000 : 0; return anos > .5 && n(a.deprAcum) > 0 ? n(a.deprAcum) / anos : 0; };
    const PD = posicaoDB(s);
    L.forEach(a => { const dc = anual(a); cont += dc; const l = a.laudo, vr = l ? Math.max(0, n(l.vidaRem) - (PD.dbL ? PD.anosL : 0)) : 0, liq = PD.por[a.id] ? PD.por[a.id].liqDB : n(a.vlContabil);
      if (l && n(l.vidaRem) > 0){ nL++; contL += dc; if (vr > 0) nova += Math.max(0, liq - (n(l.residual) || 0)) / vr; } });
    return {n:L.length, nL, cont, contL, nova, dif:nova - contL, PD};
  }
  /* amostra do auditor: 80% do valor (do sistema para o físico) + itens escolhidos no local (do físico para o sistema) */
  function amostraInv(s){
    const L = bens(s), am = L.filter(a => a.amostra), loc = am.filter(a => a.inv?.em), fA = cfg(s).amostraFonte || fonteAmostra(s).f, v = x => x.reduce((t, a) => t + valAm(s, a, fA), 0);
    const chao = L.filter(a => a.inv?.em && (a.origem === "sobra" || !a.amostra));
    return {am, loc, pend:am.filter(a => !a.inv?.em), vAm:v(am), vLoc:v(loc), chao, sobras:chao.filter(a => a.origem === "sobra").length, minChao:Math.min(25, Math.max(Math.min(10, L.length), Math.ceil(am.length * .1)))};
  }
  /* ---------------- importação do CIB (arquivo escolhido na tela ou documento que veio da Base inicial) ---------------- */
  async function importarCIB(s, fl, origem, refazer){
    const nome = fl.name || "", buf = await fl.arrayBuffer(), u8 = new Uint8Array(buf.slice(0, 8)), zip = u8[0] === 0x50 && u8[1] === 0x4B, ole = u8[0] === 0xD0 && u8[1] === 0xCF;
    if (ole || (/\.xls$/i.test(nome) && !zip)) throw new Error("arquivo no formato antigo do Excel (.xls). Abra a planilha e salve como .xlsx (Arquivo › Salvar como › Pasta de Trabalho do Excel) ou como CSV, e importe de novo");
    if (/\.pdf$/i.test(nome) || (u8[0] === 0x25 && u8[1] === 0x50)) throw new Error("o CIB precisa estar em planilha (Excel .xlsx ou CSV), não em PDF");
    const txt = () => { const b = new Uint8Array(buf); let x = new TextDecoder("utf-8").decode(b); if (x.includes("\uFFFD")) x = new TextDecoder("windows-1252").decode(b); return x; };
    let L = [], aba = "";
    if (zip && !/\.ods$/i.test(nome) && window.KT_DDWB?.planilhas){ /* planilha com várias abas (mapa do imobilizado): usa a aba com mais bens */
      try{ const P = await KT_DDWB.planilhas(buf); for (const [a, rows] of Object.entries(P)){ try{ const x = lerCIB(rows); if (x.length > L.length){ L = x; aba = a; } }catch(e){} } }catch(e){} }
    if (!L.length){ const rows = zip ? (/\.ods$/i.test(nome) && IMP.lerODS ? await IMP.lerODS(buf) : await IMP.lerXLSX(buf)) : D.csv ? D.csv(txt()) : txt().split(/\r?\n/).map(l => l.split(/[;\t]/)); L = lerCIB(rows); }
    if (!L.length) throw new Error("a planilha foi lida, mas nenhuma linha de bem foi encontrada abaixo do cabeçalho");
    if (refazer){ /* refaz a base: só apaga a leitura antiga depois de confirmar que a planilha nova tem a descrição de cada bem */
      if (new Set(L.map(o => String(o.descricao || "").trim().toLowerCase())).size <= L.length * .1) throw new Error("esta planilha também não traz a descrição de cada bem (todas as linhas têm o mesmo texto)");
      await apagarMuitos(bens(s).map(a => a.id)); await new Promise(r => setTimeout(r, 300)); }
    { const cnt = {}; bens(s).forEach(a => { cnt[String(a.codigo)] = (cnt[String(a.codigo)] || 0) + 1; });
      const velhos = bens(s).filter(a => a.origem === "cib" && cnt[String(a.codigo)] > 1 && !a.inv?.em && !(a.cot || []).length && !a.laudo).map(a => a.id);
      if (velhos.length){ await apagarMuitos(velhos); await new Promise(r => setTimeout(r, 50)); } }
    { /* a mesma base enviada de novo em outro formato (quantidade e valor parecidos): sai a leitura anterior que ainda não tem inventário, cotação nem laudo */
      const novos = new Set(L.map(o => String(o.codigo))), ant = bens(s).filter(a => a.origem === "cib"), soma = X => X.reduce((t, a) => t + (n(a.vlContabil) || 0), 0), vA = soma(ant), vN = soma(L);
      const fora = ant.filter(a => !novos.has(String(a.codigo)) && !a.inv?.em && !(a.cot || []).length && !a.laudo);
      if (fora.length && fora.length >= ant.length * .8 && Math.abs(L.length - ant.length) <= ant.length * .2 && Math.abs(vN - vA) <= Math.abs(vA) * .2){ await apagarMuitos(fora.map(a => a.id)); await new Promise(r => setTimeout(r, 50)); L.avisos = [...(L.avisos || []), `A leitura anterior desta base (${fora.length} registros) foi substituída pela deste arquivo.`]; } }
    const ja = new Map(bens(s).map(a => [String(a.codigo), a])), base = Date.now().toString(36);
    await gravarMuitos(L.map((o, i) => { const j = ja.get(String(o.codigo)); return [j ? j.id : `at${base}${i.toString(36)}`, {...(j || {}), ...o, alvoId:s.id, origem:"cib", arquivo:nome, importadoEm:nowISO()}]; }).map(([id, o]) => { delete o.id; return [id, o]; }));
    { const pos = L.dataBase || posicaoEm(nome.replace(/\.[a-z0-9]+$/i, "")), C0 = cfg(supById(s.id) || s), atual = C0.dataBaseCib || C0.dataBase || ""; L.avisos = L.avisos || [];
      if (pos && !atual){ await D.up(s, {ativos:{dataBase:pos, dataBaseCib:pos}}); L.posicao = pos; }
      else if (L.dataBase && atual && pos !== atual){ await D.up(s, {ativos:{dataBase:pos, dataBaseCib:pos}}); L.posicao = pos; L.avisos.push(`Data-base do CIB ajustada para ${dBR(pos)}, a posição escrita no arquivo (antes estava ${dBR(atual)}). Se não for essa, corrija no passo 1.`); }
      else if (pos && atual && pos !== atual) L.avisos.push(`O arquivo indica posição de ${dBR(pos)}, mas a data-base informada no passo 1 é ${dBR(atual)}. Confira a data-base do CIB.`);
      else if (!pos && !atual) L.avisos.push("Informe a data-base do CIB no passo 1 (a posição do imobilizado), para o sistema comparar com o balancete da mesma data."); }
    await D.up(s, {ativos:{cibInfo:{arquivo:nome, aba, em:nowISO(), por:Store.me?.email || "", linhas:L.length, origem:origem || "", avisos:(L.avisos || []).slice(0, 5)}}});
    return {n:L.length, qa:await selecionar80(supById(s.id) || s), avisos:L.avisos || []};
  }
  /* ---------------- documentos que já estão na Base inicial (dossiê): CIB, mapa do imobilizado e laudo ---------------- */
  const nrmD = x => String(x || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const RX_CIB = /\bcib\b|controle individual|controle (de |do )?(patrimon|imobiliz|ativo)|bens patrimoniais|mapa (de |do )?(ativo )?imobilizado|imobilizado|ativo fixo|inventario (de bens|patrimonial|fisico|do imobilizado)|relacao (de|dos) bens/;
  function tipoDocAtivo(nome, tipoDoc, tipo){
    const x = nrmD(`${nome} ${tipoDoc || ""} ${tipo || ""}`), plan = /\.(xlsx|xlsm|ods|csv|txt)$/i.test(nome || ""), pdf = /\.pdf$/i.test(nome || "");
    if (/laudo/.test(x) && (plan || pdf) && !/matricula|iptu/.test(x)) return "laudo";
    if (RX_CIB.test(x) && plan) return "cib";
    return "";
  }
  const chaveDoc = nome => "n" + nrmD(nome).replace(/[^a-z0-9]+/g, "_").slice(0, 80);
  function docsBase(s){
    const reg = cfg(s).docsBase || {}, T = S.atDocTipo || {};
    return (S.evidences || []).filter(e => e.supplierId === s.id && (e.url || e.assetId) && e.nome).map(e => { const auto = tipoDocAtivo(e.nome, e.tipoDoc, e.tipo), tipo = T[e.id] != null ? T[e.id] : auto, r = reg[chaveDoc(e.nome)] || null; return {e, auto, tipo, r}; })
      .filter(x => x.auto || x.r).sort((a, b) => (a.tipo === "cib" ? 0 : 1) - (b.tipo === "cib" ? 0 : 1) || String(b.e.criadoEm || "").localeCompare(String(a.e.criadoEm || "")));
  }
  async function trazerArquivo(s, f, tipo){
    s = supById(s.id) || s; let n = 0, txt = "";
    if (tipo === "cib"){ const r = await importarCIB(s, f, "base"); n = r.n; txt = `${n} bens do controle individual de bens`; }
    else if (tipo === "laudo"){ if (!window.KT_ATVL) throw new Error("importação de laudo indisponível"); const {L, aba} = await KT_ATVL.lerArquivo(f); if (!L.length) throw new Error("nenhum bem com valor ou vida útil encontrado (laudo sem tabela de bens)");
      const r = await KT_ATVL.aplicar(s, L, "laudo", {arquivo:f.name, aba, dataBase:cfg(s).dataBaseLaudo || "", origem:"base"}); n = r.linhas; txt = `${n} bens do laudo (${r.ligados} ligados ao CIB)`; await autoAmostra(s.id); }
    else return null;
    await D.up(supById(s.id) || s, {ativos:{docsBase:{[chaveDoc(f.name)]:{tipo, em:nowISO(), n, arquivo:f.name, erro:null}}}});
    return txt;
  }
  /* traz os documentos pendentes do dossiê: primeiro o CIB (ou mapa do imobilizado), depois o laudo */
  async function trazerBase(s){
    const L = docsBase(s).filter(x => x.tipo && !(x.r && !x.r.erro)), ok = [], falhas = [];
    for (const x of L){ try{ const blob = await ktBaixar(x.e), f = new File([blob], x.e.nome, {type:x.e.mime || blob.type}); const m = await trazerArquivo(s, f, x.tipo); if (m) ok.push(m); }
      catch(e){ console.warn("trazerBase", x.e.nome, e); falhas.push(`${x.e.nome}: ${e.message || "não foi possível ler"}.`); await D.up(supById(s.id) || s, {ativos:{docsBase:{[chaveDoc(x.e.nome)]:{tipo:x.tipo, em:nowISO(), n:0, arquivo:x.e.nome, erro:String(e.message || "não foi possível ler").slice(0, 200)}}}}).catch(() => {}); } }
    return {ok, falhas, msg:ok.length ? `Da Base inicial: ${ok.join(" · ")}` : falhas.length ? "Nenhum documento pôde ser lido: veja o aviso na tela" : "Nada novo para trazer"};
  }
  /* chamado pela importação de documentos da Base inicial: o CIB, o mapa do imobilizado e o laudo em planilha já entram em Avaliação de ativos */
  async function daBase(s, f, tipoDoc){
    if (!D.ed() || !f) return null; const tipo = tipoDocAtivo(f.name, tipoDoc, ""); if (!tipo || (tipo === "laudo" && /\.pdf$/i.test(f.name))) return null;
    try{ const m = await trazerArquivo(s, f, tipo); return m ? `Avaliação de ativos: ${m}` : null; }catch(e){ return null; }
  }
  function htmlDocsBase(s){
    const L = docsBase(s); if (!L.length) return ""; const pend = L.filter(x => x.tipo && !(x.r && !x.r.erro)), pode = D.ed(), rot = {cib:"CIB ou mapa do imobilizado", laudo:"Laudo patrimonial"};
    return `<div style="border:1px solid ${pend.length ? "var(--glow)" : "var(--line-2)"};border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:8px"><b style="font-size:14px">Documentos que já estão na Base inicial</b>
      <p class="sub" style="margin:0;font-size:12px">O sistema procurou no dossiê deste target o controle individual de bens, o mapa do imobilizado e o laudo. Não é preciso enviar de novo: traga direto para cá.</p>
      ${L.slice(0, 12).map(x => `<div style="border-top:1px solid var(--line-2);padding-top:6px;font-size:12.5px"><div style="overflow-wrap:anywhere"><b>${esc(x.e.nome)}</b></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:3px">${pode && !(x.r && !x.r.erro) ? `<select data-dbt="${x.e.id}" aria-label="Tipo do documento" style="height:30px;font-size:12px;padding:0 6px"><option value="cib" ${x.tipo === "cib" ? "selected" : ""}>${rot.cib}</option><option value="laudo" ${x.tipo === "laudo" ? "selected" : ""}>${rot.laudo}</option><option value="" ${!x.tipo ? "selected" : ""}>Não usar</option></select>` : `<span class="pill" style="font-size:10.5px">${rot[x.r?.tipo || x.tipo] || "Não usar"}</span>`}
        ${x.r && !x.r.erro ? `<span style="color:var(--ok)">trazido da Base inicial em ${dBR(x.r.em)} · ${x.r.n} bens</span>` : x.r?.erro ? `<span style="color:var(--warn)">não lido: ${esc(x.r.erro)}</span>` : `<span class="sub" style="font-size:12px">ainda não trazido · no dossiê desde ${dBR(x.e.criadoEm)}</span>`}</div></div>`).join("")}
      ${pode && pend.length ? `<div><button type="button" class="btn sm primary" id="at-trazer">Trazer da Base inicial (${pend.length})</button></div>` : pode ? "" : `<div class="sub" style="font-size:12px">Perfil de leitura: peça a um editor para trazer os documentos.</div>`}</div>`;
  }
  /* ---------------- estudo automático da amostra: custo de aquisição corrigido pelo IPCA (Banco Central, série 433) ---------------- */
  async function buscarIpca(){
    const hoje = new Date(), j = await (await fetch(`https://api.bcb.gov.br/dados/serie/bcdata.sgs.433/dados?formato=json&dataInicial=01/01/1995&dataFinal=${String(hoje.getDate()).padStart(2, "0")}/${String(hoje.getMonth() + 1).padStart(2, "0")}/${hoje.getFullYear()}`)).json(), M = {};
    (j || []).forEach(r => { const m = String(r.data).match(/(\d{2})\/(\d{2})\/(\d{4})/); if (m) M[`${m[3]}-${m[2]}`] = +r.valor; }); if (Object.keys(M).length < 12) throw new Error("série do IPCA indisponível"); return M;
  }
  const fatorIpca = (M, de, ate) => { let f = 1; const meses = Object.keys(M).sort(), ult = meses[meses.length - 1], fim = ate > ult ? ult : ate; meses.forEach(k2 => { if (k2 > de && k2 <= fim) f *= 1 + M[k2] / 100; }); return {f:Math.round(f * 10000) / 10000, fim}; };
  /* base lida por versão anterior: quase todos os bens com a mesma descrição (o nome da conta no lugar da descrição do bem) */
  const baseAntiga = s => { const L = bens(s).filter(a => a.origem !== "sobra" && !a.manual); if (L.length < 30) return false; return new Set(L.map(a => String(a.descricao || "").trim().toLowerCase())).size <= L.length * .1; };
  const estudoSilencioso = s => estudoAuto(supById(s.id) || s).then(() => renderView()).catch(e => console.warn("estudo automático", e));
  async function estudoAuto(s, M){
    s = supById(s.id) || s; const C = cfg(s), db = String(C.dataBase || (fonteAmostra(s).f === "laudo" ? C.dataBaseLaudo : "") || C.dataBaseCib || new Date().toISOString().slice(0, 10)).slice(0, 7);
    M = M || await buscarIpca(); const up = []; let sem = 0;
    bens(s).filter(a => a.amostra && a.origem !== "sobra").forEach(a => { const aq = String(a.aquisicao || "").slice(0, 7), c = n(a.custo);
      if (!/^\d{4}-\d{2}$/.test(aq) || !(c > 0)){ sem++; return; } const {f, fim} = fatorIpca(M, aq, db), {id, ...o} = a; up.push([id, {...o, vrnAuto:Math.round(c * f * 100) / 100, vrnAutoInfo:{fator:f, de:aq, ate:fim, em:nowISO()}}]); });
    if (up.length) await gravarMuitos(up);
    await D.up(s, {ativos:{estudoAuto:{em:nowISO(), por:Store.me?.email || "", bens:up.length, sem, ate:db, fonte:"IPCA · Banco Central do Brasil (SGS 433)"}}});
    return {n:up.length, sem, ate:db};
  }
  /* links de pesquisa de mercado já preenchidos com a descrição do bem */
  const buscaQ = a => [a.descricao, a.marca, a.modelo].filter(Boolean).join(" ").replace(/\bEXEMPLO\b/g, "").replace(/\s+/g, " ").trim();
  /* FIPE: busca o preço médio pelo código FIPE e pelo ano-modelo, na fonte pública já usada no cadastro (BrasilAPI) */
  const anoDe = a => { const m = /\b(19[89]\d|20[0-3]\d)\b/.exec(String(a.descricao || "") + " " + String(a.sint || "")); return a.fipe?.ano || (m ? +m[1] : null) || (a.aquisicao ? +String(a.aquisicao).slice(0, 4) : null); };
  async function fipePreco(codigo, ano){
    const c = String(codigo || "").replace(/[^\d]/g, ""); if (c.length !== 7) throw new Error("Informe o código FIPE com 7 dígitos (ex.: 001004-9).");
    let r; try{ r = await fetch(`https://brasilapi.com.br/api/fipe/preco/v1/${c.slice(0, 6)}-${c.slice(6)}`, {signal:AbortSignal.timeout(20000)}); }catch(e){ throw new Error("Não foi possível consultar a tabela FIPE agora. Lance o valor consultado no site da FIPE."); }
    if (r.status === 404 || r.status === 400) throw new Error("Código FIPE não encontrado. Confira o código no site da FIPE.");
    if (!r.ok) throw new Error("A consulta à tabela FIPE está fora do ar no momento. Lance o valor consultado no site da FIPE.");
    const L = (await r.json() || []).map(x => ({ano:+x.anoModelo, valor:parseFloat(String(x.valor || "").replace(/[^\d,]/g, "").replace(",", ".")) || 0, modelo:`${x.marca || ""} ${x.modelo || ""}`.trim(), comb:x.combustivel || "", ref:String(x.mesReferencia || "").trim()})).filter(x => x.valor > 0 && x.ano < 3000);
    if (!L.length) throw new Error("A tabela FIPE não trouxe preço para este código.");
    const alvo = +ano || null, o = alvo ? L.slice().sort((x, y) => Math.abs(x.ano - alvo) - Math.abs(y.ano - alvo))[0] : L.slice().sort((x, y) => y.ano - x.ano)[0];
    return {...o, exato:!alvo || o.ano === alvo, anos:[...new Set(L.map(x => x.ano))].sort()}; }
  const linksMercado = a => { const q = encodeURIComponent(buscaQ(a)); return [["Mercado Livre", `https://lista.mercadolivre.com.br/${q}`], ["OLX", `https://www.olx.com.br/brasil?q=${q}`], ["Google Shopping", `https://www.google.com/search?tbm=shop&q=${q}`], ["Google (usado)", `https://www.google.com/search?q=${q}+usado+pre%C3%A7o`]]; };
  /* ---------------- folha de contagem da amostra (PDF para imprimir e levar ao inventário) ---------------- */
  async function folhaPdf(s){
    s = supById(s.id) || s; const C = cfg(s), R = window.KT_REL, P = KTPdf(), f = cobertura(s).f, A = bens(s).filter(a => a.amostra).sort((a, b) => String(a.local || "").localeCompare(String(b.local || "")) || valAm(s, b, f) - valAm(s, a, f)), AM = amostraInv(s), nome = s.mandato?.codinome || s.nome || "";
    R.capa(P, "Inventário físico · folha de contagem", nome, [["Bens da amostra", String(A.length)], ["Cobertura", pc(cobertura(s).pct, 1) + " do valor no escopo"], ["Base da amostra", f === "laudo" ? "Laudo patrimonial" : "Controle individual de bens"], ["Data-base", dBR(f === "laudo" ? C.dataBaseLaudo : (C.dataBaseCib || C.dataBase))], ...(perInsp(s) ? [["Inventário físico", perInsp(s)]] : []), ["Emitido em", new Date().toLocaleDateString("pt-BR")]]);
    P.semTermos = true; R.sec(P, 1, "Como fazer a conferência (cara-crachá)");
    ["1. Localize o bem e confira a plaqueta com o código desta folha.", "2. No celular, abra Avaliação de ativos, aba Inventário físico, botão Registrar bem: leia o código de barras ou o QR Code, fotografe o bem e a plaqueta.", "3. Dê o estado de conservação: 1 Ótimo · 2 Bom · 3 Regular · 4 Ruim · 5 Péssimo.", "4. Informe a vida útil remanescente em anos (pergunte ao responsável pela manutenção) e a situação: em uso, ocioso ou danificado.", "5. Bem não encontrado: marque NÃO em Localizado e anote o motivo (vendido, sucateado, transferido).", `6. Do físico para o sistema: escolha no local pelo menos ${AM.minChao} bens ao acaso e registre no celular, para ver se estão no controle individual.`].forEach(x => P.para(x, {size:9}));
    const RA = resumoAmostra(s), mk = v => Math.round(v / 1000).toLocaleString("pt-BR"), pp = (v, d) => v == null ? "" : pc(v, d ?? 1), pctDe = Object.fromEntries(RA.I.map(x => [x.a.id, x.pct]));
    R.sec(P, 2, "Resumo dos ativos e da amostra, por tipo de produto (R$ mil)");
    P.table([{t:"Tipo de produto", w:.28}, {t:"Bens", w:.07}, {t:"Valor", w:.1}, {t:"% total", w:.09}, {t:"Na amostra", w:.11}, {t:"Valor amostra", w:.13}, {t:"% grupo", w:.1}, {t:"% amostra", w:.12}],
      [...RA.R.map(o => [o.g + (o.fora ? " (fora do escopo)" : ""), String(o.n), mk(o.v), pp(o.pct), o.fora ? "" : String(o.nA), o.fora ? "" : mk(o.vA), pp(o.cob), o.fora ? "" : pp(o.pctAm)]),
       ["Total no escopo", "", mk(RA.T.esc), pp(RA.T.v ? RA.T.esc / RA.T.v : 0), String(RA.T.nA), mk(RA.T.vA), pp(RA.T.cob), "100%"], ["Total da base", String(RA.T.n), mk(RA.T.v), "100%", "", "", "", ""]]);
    P.para(`Formação da amostra: ${RA.FORM.nV} bens pelos maiores valores de toda a base${RA.FORM.menor != null ? ` (do maior, ${mk(RA.FORM.maior)}, até o de ${mk(RA.FORM.menor)})` : ""}, somando ${pp(RA.T.esc ? RA.FORM.vV / RA.T.esc : 0)} do escopo; ${RA.FORM.nG} bens pelo mínimo de ${C.minGrupo} por tipo de produto com 1% ou mais do total (${pp(RA.T.esc ? RA.FORM.vG / RA.T.esc : 0)}). Concentração: ${RA.FORM.faixas.map(x => `${x.k} maiores = ${pp(x.pct)}`).join("; ")}.`, {size:8.5});
    R.sec(P, 3, `Bens da amostra, por local (${A.length})`);
    P.table([{t:"Nº", w:.04}, {t:"Código", w:.09}, {t:"Descrição do bem", w:.17}, {t:"Tipo (conta)", w:.14}, {t:"Aquis.", w:.07}, {t:"V. rem.", w:.06}, {t:"V. orig.", w:.06}, {t:"Deprec.", w:.07}, {t:"Líquido", w:.07}, {t:"%", w:.05}, {t:"Localiz.", w:.09}, {t:"Est.", w:.04}, {t:"Foto", w:.05}],
      A.map((a, i) => [String(i + 1), String(a.codigo || ""), `${a.descricao || ""}${a.marca ? " · " + a.marca : ""}${a.serie ? " · série " + a.serie : ""}`, `${descSint(a)}${a.local ? " · " + a.local : ""}`, aqTxt(a).replace(/^\d{2}\/(\d{2})\/\d{2}(\d{2})$/, "$1/$2"), vrTxt(s, a), milR(vOrig(a)), milR(Math.abs(n(a.deprAcum) || 0)), milR(a.vlContabil), ((pctDe[a.id] || 0) * 100).toFixed(2).replace(".", ","), "S( ) N( )", "", "( )"]));
    P.para(`Custo, depreciação acumulada e valor líquido em R$ mil, pela posição do controle individual de bens. Aquis. = mês e ano da aquisição (mm/aa). A coluna % é a parte do bem no valor dos grupos no escopo. Est. = estado de conservação de 1 a 5. V. rem. = vida útil remanescente em anos apurada pelo sistema (vida útil menos o tempo desde a aquisição até ${C.inspDe ? "o início da inspeção, " + dBR(C.inspDe) : "a data-base"}); a vida remanescente observada no local é registrada no sistema.`, {size:8});
    R.sec(P, 4, "Do físico para o sistema (bens escolhidos no local)");
    P.table([{t:"Nº", w:.05}, {t:"Código da plaqueta", w:.18}, {t:"Descrição", w:.3}, {t:"Local", w:.17}, {t:"Estado", w:.08}, {t:"Está no CIB?", w:.11}, {t:"Fotos", w:.11}], Array.from({length:Math.max(10, AM.minChao)}, (_, i) => [String(i + 1), "", "", "", "", "S ( )  N ( )", "( )"]));
    P.para("Responsável pela contagem: ____________________________   Acompanhante da empresa: ____________________________   Data: ____/____/______", {size:9});
    P.semTermos = false; P.para("Folha de apoio: o registro oficial é o feito no sistema, com as fotos. Confidencial.", {size:8});
    await rptSave(P.out("Folha de contagem", "Kinsey Capital · Inventário físico · folha de contagem · confidencial"), `Kinsey_folha_contagem_${String(nome).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w]+/g, "_").slice(0, 30)}.pdf`, "application/pdf");
  }
  /* demonstrativo resumo por grupo (R$ mil): balancete × CIB × valor justo da amostra × mais ou menos-valia líquida de impostos */
  function demonstrativo(s){
    const C = cfg(s), db = String((fonteAmostra(s).f === "laudo" && C.dataBaseLaudo) || C.dataBaseCib || C.dataBase || ""), P = (() => { try{ return D.periodos(s).slice().sort(); }catch(e){ return []; } })();
    const per = balConfronto(s).usado?.per || null, G = {}, g = nome => G[nome] ||= {g:nome, bal:null, cib:0, nCib:0, am:0, nAm:0, vj:0, mv:0, pend:0, cot3:0};
    if (per){ try{ D.C(s.dd.bal[per]).forEach(c => { if (c[3] !== "imobilizado" && c[3] !== "deprec") return; const nm = grupoRef(c[1]).nome, o = g(GRUPOS.some(r => r[1] === nm) ? nm : c[3] === "deprec" ? "Depreciação acumulada sem grupo no balancete" : "Outros"); o.bal = (o.bal || 0) + (c[3] === "deprec" ? -Math.abs(n(c[2]) || 0) : (n(c[2]) || 0)); }); }catch(e){} }
    bens(s).filter(a => a.origem !== "sobra" && a.origem !== "laudo").forEach(a => { const nm = refBem(a).nome, o = g(GRUPOS.some(r => r[1] === nm) ? nm : "Outros"); o.cib += n(a.vlContabil) || 0; o.nCib++;
      if (!a.amostra) return; const r = avaliar(s, a); o.nAm++; if ((a.cot || []).length >= 3) o.cot3++; if (r.vj == null){ o.pend++; return; } if (r.auto) o.prel = (o.prel || 0) + 1; o.am += n(a.vlContabil) || 0; o.vj += r.vj; o.mv += r.mv; });
    const al = (C.irMv != null ? n(C.irMv) : 34) / 100, R = Object.values(G).filter(o => o.bal != null || o.nCib).sort((x, y) => (y.cib || y.bal || 0) - (x.cib || x.bal || 0));
    R.forEach(o => { o.ir = o.mv * al; o.liq = o.mv - o.ir; o.dif = o.bal != null ? o.cib - o.bal : null; });
    const T = R.reduce((t, o) => { ["cib", "nCib", "am", "nAm", "vj", "mv", "pend", "cot3", "ir", "liq"].forEach(k2 => t[k2] += o[k2]); t.prel += o.prel || 0; if (o.bal != null) t.bal = (t.bal || 0) + o.bal; return t; }, {g:"Total", bal:null, cib:0, nCib:0, am:0, nAm:0, vj:0, mv:0, pend:0, cot3:0, ir:0, liq:0, prel:0});
    T.dif = T.bal != null ? T.cib - T.bal : null; return {R, T, per, al};
  }
  function htmlDemo(s){
    const X = demonstrativo(s); if (!X.R.length) return ""; const m = v => v == null ? "—" : Math.round(v / 1000).toLocaleString("pt-BR"), cor = v => v > 0 ? "var(--ok)" : v < 0 ? "var(--bad)" : "inherit";
    const per = X.per ? String(X.per).replace(/^(\d{4})-(\d{2}).*/, "$2/$1") : "";
    const l = (rot, v, st, sub) => `<div style="display:flex;justify-content:space-between;gap:10px;font-size:12.5px;padding:2px 0;${st || ""}"><span>${rot}${sub ? ` <span class="sub" style="font-size:10.5px">${sub}</span>` : ""}</span><span class="mono">${v}</span></div>`;
    const bloco = (o, tot) => `<div style="border-top:1px solid var(--line-2);padding:8px 0 2px"><div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b style="font-size:13.5px">${esc(o.g)}</b><span class="sub" style="font-size:11px">${o.nCib} bem(ns) · ${o.nAm} na amostra</span></div>
      ${l("Contábil no balancete", m(o.bal))}${l("Contábil no CIB", m(o.cib))}${o.dif != null && Math.abs(o.dif) >= 500 ? l("Diferença CIB − balancete", m(o.dif), "color:var(--warn)") : ""}
      ${o.nAm ? l("Contábil da amostra avaliada", m(o.am), "", o.cib ? `${Math.round(o.am / o.cib * 100)}% do CIB` : "") + l("Valor justo da amostra", `<span style="color:#E8B923">${m(o.vj)}</span>`) + l(o.mv < 0 ? "Menos-valia" : "Mais-valia", m(o.mv), `color:${cor(o.mv)}`) + l(`Tributos diferidos (${Math.round(X.al * 100)}%)`, m(-o.ir)) + l(o.liq < 0 ? "Menos-valia líquida de impostos" : "Mais-valia líquida de impostos", m(o.liq), `font-weight:700;color:${cor(o.liq)}`) : ""}</div>`;
    return `<div style="border:1px solid var(--line-2);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:6px"><b style="font-size:14px">Demonstrativo resumo: balancete × CIB × valor justo × mais ou menos-valia</b>
      <p class="sub" style="margin:0;font-size:12px">Valores em R$ mil. Contábil do balancete${per ? ` de ${per}` : " (importe o balancete na Due Diligence)"}, líquido de depreciação. Valor justo e mais ou menos-valia dos bens da amostra já avaliados, sem extrapolar para o restante.</p>
      ${X.R.map(o => bloco(o)).join("")}${bloco(X.T, 1)}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px"><button type="button" class="btn sm" data-cfr="xlsx">Relatório de confrontos (Excel)</button><button type="button" class="btn sm" data-cfr="pdf">Relatório de confrontos (PDF)</button></div><p class="sub" style="margin:0;font-size:11.5px">Ao emitir, o sistema pergunta se os valores saem em R$ mil ou em reais.</p>
      ${X.T.nAm ? (() => { const E = cfg(s).estudoAuto, nA = bens(s).filter(a => a.amostra && n(a.vrnAuto) > 0).length; return `<div style="border-top:1px solid var(--line-2);padding-top:8px;display:flex;flex-direction:column;gap:6px"><b style="font-size:13px">Estudo automático de mercado da amostra</b>
        <p class="sub" style="margin:0;font-size:12px">Para os bens da amostra ainda sem cotação nem laudo, o sistema estima o valor de reposição pelo custo de aquisição corrigido pelo IPCA (Banco Central) até a data-base e aplica o estado de conservação e a vida útil remanescente do inventário. É um estudo preliminar: as 3 cotações de cada bem confirmam o valor.</p>
        ${D.ed() ? `<div><button type="button" class="btn sm" id="at-estudo">${E ? "Atualizar o estudo automático" : "Fazer o estudo automático"}</button></div>` : ""}
        ${E ? `<div style="font-size:12.5px;color:var(--ok)">Estudo de ${dBR(E.em)}: ${nA} bens com reposição estimada até ${String(E.ate || "").split("-").reverse().join("/")}${E.sem ? ` · ${E.sem} sem data de aquisição ou custo no CIB` : ""}.</div>` : ""}</div>`; })() : ""}
      ${X.T.nAm ? `<div style="font-size:12.5px;color:${X.T.cot3 < X.T.nAm || X.T.pend ? "var(--warn)" : "var(--ok)"}">Pesquisa de mercado: ${X.T.cot3} de ${X.T.nAm} bens da amostra com 3 cotações ou mais${X.T.pend ? ` · ${X.T.pend} ainda sem valor justo` : ""}${X.T.prel ? ` · ${X.T.prel} com valor preliminar pelo estudo automático, a confirmar por cotação` : ""}. As cotações são lançadas em "Avaliar", na aba Valor justo · PPA.</div>` : `<div style="font-size:12.5px;color:var(--warn)">Selecione a amostra e lance as cotações (mínimo 3 por bem) na aba Valor justo · PPA.</div>`}</div>`;
  }
  /* relatório de confrontos (Excel ou PDF): pergunta a unidade (R$ mil ou reais) a cada emissão */
  function dadosConf(s, un){
    const C = cfg(s), u = un === "reais" ? 1 : 1000, v = x => x == null ? null : un === "reais" ? Math.round(x * 100) / 100 : Math.round(x / 100) / 10, X = demonstrativo(s), CB = compararBens(s, true), FA = fonteAmostra(s), cob = cobertura(s);
    let R = []; try{ R = window.KT_ATVL ? KT_ATVL.comparar(s).R : []; }catch(e){}
    const per = X.per ? String(X.per).replace(/^(\d{4})-(\d{2}).*/, "$2/$1") : "sem balancete";
    return {C, u, v, X, CB, FA, cob, R, per, rot:un === "reais" ? "R$ (reais)" : "R$ mil", nome:s.mandato?.codinome || s.nome || "",
      sub:`Valores em ${un === "reais" ? "reais (R$)" : "R$ mil"} · balancete de ${per} · CIB em ${dBR(C.dataBaseCib || C.dataBase)} · laudo em ${dBR(C.dataBaseLaudo)} · emitido em ${new Date().toLocaleDateString("pt-BR")}`,
      amostra:`Amostra: ${CB.filter(x => x.a.amostra).length} de ${CB.length} bens, ${pc(cob.pct, 1)} do valor, pela base ${FA.f === "laudo" ? "laudo patrimonial" : "CIB"} (${FA.porque}).`};
  }
  const arqConf = (Q, ext) => `Kinsey_confronto_ativos_${String(Q.nome).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w]+/g, "_").slice(0, 30)}.${ext}`;
  async function confXlsx(s, un){
    const Q = dadosConf(s, un), {v, X, CB} = Q, H = x => ({v:x, s:"h"}), T = x => ({v:x, s:"t"}), B = x => ({v:x, s:"b"}), z = x => x == null ? "" : x;
    const cab = t2 => [[T(`${t2} · ${Q.nome}`)], [Q.sub], []], lin = (o, f) => [f(o.g), f(z(v(o.bal))), f(v(o.cib)), f(z(v(o.dif))), f(o.nCib), f(o.nAm), f(v(o.am)), f(v(o.vj)), f(v(o.mv)), f(v(-o.ir)), f(v(o.liq))];
    const abas = [
      {nome:"Resumo por grupo", larguras:[40, 16, 16, 16, 8, 10, 18, 16, 18, 16, 18], linhas:[...cab("Confronto balancete × CIB × valor justo × mais ou menos-valia"),
        [H("Grupo"), H("Balancete"), H("CIB"), H("CIB − balancete"), H("Bens"), H("Na amostra"), H("Contábil da amostra avaliada"), H("Valor justo"), H("Mais ou menos-valia"), H(`Tributos diferidos (${Math.round(X.al * 100)}%)`), H("Líquida de impostos")],
        ...X.R.map(o => lin(o, x => x)), lin(X.T, B), [], [Q.amostra], [`Pesquisa de mercado: ${X.T.cot3} de ${X.T.nAm} bens da amostra com 3 cotações ou mais${X.T.pend ? `; ${X.T.pend} ainda sem valor justo` : ""}${X.T.prel ? `; ${X.T.prel} com valor preliminar pelo estudo automático, a confirmar por cotação` : ""}.`], ["Valor justo e mais ou menos-valia apenas dos bens da amostra já avaliados, sem extrapolar para o restante."]]},
      {nome:"Confronto analítico", larguras:[14, 40, 22, 20, 12, 16, 16, 16, 10, 16, 16, 12, 12, 16, 16, 16, 14, 24], linhas:[...cab(`Confronto analítico CIB × laudo, bem a bem (${CB.length} bens)`),
        [H("Código"), H("Descrição"), H("Grupo"), H("Local"), H("Aquisição"), H("Custo"), H("Depreciação acumulada"), H("Contábil (CIB)"), H("Na amostra"), H("Valor do laudo"), H("Mais ou menos-valia"), H("Vida rem. contábil (anos)"), H("Vida rem. laudo (anos)"), H("Depreciação anual contábil"), H("Depreciação anual pelo laudo"), H("Valor residual (laudo)"), H("Estado (laudo)"), H("Observação")],
        ...CB.map(x => [x.a.codigo, x.a.descricao, grupoRef(x.a.grupo).nome, x.a.local || "", dBR(x.a.aquisicao) === "—" ? "" : dBR(x.a.aquisicao), v(n(x.a.custo) || 0), v(n(x.a.deprAcum) || 0), v(x.cont), x.a.amostra ? "Sim" : "", z(v(x.vj)), z(v(x.mv)), x.remC == null ? "" : +x.remC.toFixed(1), z(x.vr), z(v(x.dC)), z(v(x.dL)), z(v(x.res)), String(x.estado || ""), x.semCib ? "Sem cadastro no CIB" : x.l ? "" : "Sem laudo"]),
        (() => { const sm = f => CB.reduce((a, x) => a + (f(x) || 0), 0); return [B("Total"), B(""), B(""), B(""), B(""), B(v(sm(x => n(x.a.custo)))), B(v(sm(x => n(x.a.deprAcum)))), B(v(sm(x => x.cont))), B(CB.filter(x => x.a.amostra).length), B(v(sm(x => x.vj))), B(v(sm(x => x.mv))), B(""), B(""), B(v(sm(x => x.dC))), B(v(sm(x => x.dL))), B(v(sm(x => x.res))), B(""), B("")]; })()]},
      {nome:"Distorções", larguras:[10, 18, 16, 40, 90], linhas:[...cab("Distorções entre laudo, CIB e contabilidade"), [H("Nível"), H("Tema"), H("Código"), H("Bem"), H("Distorção")],
        ...Q.R.map(x => [x.nivel === "alto" ? "Alto" : "Médio", x.tema || "", x.cod || "", x.desc || "", x.txt || ""]), ...(Q.R.length ? [] : [["Nenhuma distorção apontada."]]), [], ["Os valores citados no texto das distorções estão em R$ milhões, como na tela."]]}];
    await rptSave(KT_XLSX.gerar(abas), arqConf(Q, "xlsx"), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  }
  async function confPdf(s, un){
    const Q = dadosConf(s, un), {v, X, CB} = Q, R = window.KT_REL, P = KTPdf(), f = x => x == null ? "—" : Number(x).toLocaleString("pt-BR", {maximumFractionDigits:un === "reais" ? 0 : 1}), m = x => f(v(x)), an = x => x == null ? "—" : (Math.round(x * 10) / 10).toLocaleString("pt-BR");
    R.capa(P, "Avaliação de ativos · relatório de confrontos", Q.nome, [["Unidade", Q.rot], ["Balancete", Q.per], ["Data-base do CIB", dBR(Q.C.dataBaseCib || Q.C.dataBase)], ["Data-base do laudo", dBR(Q.C.dataBaseLaudo)], ["Emitido em", new Date().toLocaleDateString("pt-BR")]]);
    P.semTermos = true; R.sec(P, 1, `Resumo por grupo, em ${un === "reais" ? "reais" : "R$ mil"}`);
    P.para(`${Q.amostra} Valor justo e mais ou menos-valia apenas dos bens da amostra já avaliados; tributos diferidos de ${Math.round(X.al * 100)}% (IRPJ e CSLL). Colunas: Diferença é o CIB menos o balancete; Amostra é o contábil dos bens da amostra já avaliados; Mais-valia negativa é menos-valia; Líquida é a mais-valia depois dos tributos diferidos.`, {size:8.5});
    P.table([{t:"Grupo", w:.2}, {t:"Balancete", w:.11}, {t:"CIB", w:.11}, {t:"Diferença", w:.11}, {t:"Amostra", w:.11}, {t:"Valor justo", w:.12}, {t:"Mais-valia", w:.12}, {t:"Líquida", w:.12}], [...X.R, X.T].map(o => [o.g, m(o.bal), m(o.cib), m(o.dif), m(o.am), m(o.vj), m(o.mv), m(o.liq)]));
    P.para(`Pesquisa de mercado: ${X.T.cot3} de ${X.T.nAm} bens da amostra com 3 cotações ou mais${X.T.pend ? `; ${X.T.pend} ainda sem valor justo` : ""}${X.T.prel ? `; ${X.T.prel} com valor preliminar pelo estudo automático, a confirmar por cotação` : ""}.`, {size:8.5});
    R.sec(P, 2, `Confronto analítico CIB × laudo, bem a bem, em ${un === "reais" ? "reais" : "R$ mil"}`);
    P.para(`Todos os ${CB.length} bens do controle individual e do laudo, do maior para o menor valor; "(A)" marca os bens da amostra.${CB.length > 1500 ? " Este PDF traz os 1.500 maiores; a relação completa está no Excel." : ""}`, {size:8.5});
    if (CB.length) P.table([{t:"Bem", w:.26}, {t:"Contábil", w:.1}, {t:"Laudo", w:.1}, {t:"Mais-valia", w:.11}, {t:"Vida CIB", w:.09}, {t:"Vida laudo", w:.09}, {t:"Depr. CIB", w:.09}, {t:"Depr. laudo", w:.08}, {t:"Residual", w:.08}], CB.slice(0, 1500).map(x => [`${x.a.amostra ? "(A) " : ""}${x.a.codigo} · ${x.a.descricao}${x.semCib ? " (sem cadastro no CIB)" : x.l ? "" : " (sem laudo)"}`, m(x.cont), m(x.vj), m(x.mv), an(x.remC), an(x.vr), m(x.dC), m(x.dL), m(x.res)]));
    else P.para("Controle individual de bens ainda não importado.", {size:9});
    if (CB.length) P.para("Vida é a vida útil remanescente em anos; Depr. é a depreciação por ano; Residual é o valor residual de venda do laudo.", {size:8});
    R.sec(P, 3, "Distorções entre laudo, CIB e contabilidade");
    if (Q.R.length){ P.table([{t:"Nível", w:.08}, {t:"Bem ou tema", w:.3}, {t:"Distorção", w:.62}], Q.R.slice(0, 300).map(x => [x.nivel === "alto" ? "Alto" : "Médio", [x.cod, x.desc].filter(Boolean).join(" · ") || x.tema || "", x.txt || ""])); P.para("Os valores citados no texto das distorções estão em R$ milhões, como na tela.", {size:8}); }
    else P.para("Nenhuma distorção apontada.", {size:9});
    P.semTermos = false; P.para("Confronto automático das bases importadas: não substitui a inspeção física nem o laudo de avaliação. Confidencial.", {size:8});
    await rptSave(P.out("Relatório de confrontos", "Kinsey Capital · Avaliação de ativos · confronto · confidencial"), arqConf(Q, "pdf"), "application/pdf");
  }
  function emitirConf(s, tipo){
    const close = sheet(`<h3 style="margin:0 0 6px">Relatório de confrontos (${tipo === "pdf" ? "PDF" : "Excel"})</h3><p class="sub" style="margin:0 0 10px">Em qual unidade você quer os valores do relatório?</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" data-cfu="mil">Em R$ mil</button><button type="button" class="btn" data-cfu="reais">Em reais (R$)</button></div>`);
    $$("[data-cfu]").forEach(b => b.onclick = async () => { const un = b.dataset.cfu; $$("[data-cfu]").forEach(x => x.disabled = true); b.textContent = "Gerando…";
      try{ await (tipo === "pdf" ? confPdf : confXlsx)(supById(s.id) || s, un); toast(`Relatório emitido em ${un === "reais" ? "reais" : "R$ mil"}`); }catch(e){ console.error(e); toast("Não foi possível gerar o relatório."); } close(); });
  }
  function vBase(s){
    const L = bens(s), C = cfg(s), I = inventario(s), ed = D.ed() ? "" : "disabled", pode = D.ed();
    const BC = balConfronto(s), PD = posicaoDB(s), bal = BC.usado ? {imob:BC.usado.imob, dep:-BC.usado.dep} : null, mA = p => p ? p.slice(5, 7) + "/" + p.slice(0, 4) : "—";
    const cibL = L.filter(a => a.origem !== "sobra" && a.origem !== "laudo"), cont = cibL.reduce((t, a) => t + n(a.vlContabil), 0), custo = cibL.reduce((t, a) => t + n(a.custo), 0);
    const dbCib = C.dataBaseCib || C.dataBase || "", dbL = C.dataBaseLaudo || "", comLaudo = L.filter(a => a.laudo), ci = C.cibInfo || (cibL.length ? {arquivo:cibL.find(a => a.arquivo)?.arquivo || "", em:cibL.find(a => a.importadoEm)?.importadoEm || "", linhas:cibL.length} : null);
    const lau = Object.values(C.laudos || {}).sort((a, b) => String(b.em).localeCompare(a.em))[0] || null;
    let X = null; try{ X = window.KT_ATVL ? KT_ATVL.comparar(s) : null; }catch(e){}
    const DP = deprLaudo(s), cob = cobertura(s), AM = amostraInv(s), FA = fonteAmostra(s), CB = compararBens(s), altos = X ? X.R.filter(x => x.nivel === "alto").length : 0;
    const SEC = {1:["Informações cadastrais", "base"], 2:["Laudo", "laudo"], 3:["Confrontos", "conf"], 4:["Depreciação", "depr"], 5:["Amostragem", "am"]}, PS = S.atPassos = S.atPassos || {};
    const passo = (nr, tit, ok, corpo) => { const ab = PS[nr] != null ? PS[nr] : (!ok || nr === 5), sc = SEC[nr] || ["", "base"];
      return `<details data-passo="${nr}"${ab ? " open" : ""} style="border:1px solid ${ok ? "var(--line-2)" : "var(--warn)"};border-radius:12px;padding:10px 12px"><summary style="cursor:pointer;list-style:none;display:flex;gap:10px;align-items:center">
        <span style="width:34px;height:34px;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;border:1px solid ${ok ? "var(--ok)" : "var(--warn)"};flex:none">${ico(ICO[sc[1]], ok ? "var(--ok)" : "var(--warn)", 18)}</span>
        <span style="flex:1;min-width:0"><span style="display:block;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted,#9fb3d1)">${nr} · ${sc[0]}${ok ? " · concluído" : " · pendente"}</span><b style="font-size:14px">${tit}</b></span>
        <span class="at-seta" style="font-size:12px;color:var(--glow);white-space:nowrap">${ab ? "recolher ▴" : "ver detalhes ▾"}</span></summary><div style="display:flex;flex-direction:column;gap:8px;margin-top:10px">${corpo}</div></details>`; };
    const st = (txt, ok) => `<div style="font-size:12.5px;color:${ok ? "var(--ok)" : "var(--muted,#9fb3d1)"}">${txt}</div>`;
    const no = pode ? "" : ` style="opacity:.5" aria-disabled="true" data-atno`;
    const ACC = ".xlsx,.xlsm,.xls,.ods,.csv,.txt,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv,text/plain";
    const erro = S.atErr && S.atErrSup === s.id ? S.atErr : "";
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="head" style="margin:0"><div><h3 style="margin:0">Bases do trabalho: CIB, laudo e amostra</h3><p class="sub" style="margin:2px 0 0">Siga os passos: importe o controle individual de bens e o laudo com as datas-base, veja o confronto das duas bases, a depreciação pela vida útil econômica do laudo e selecione a amostra de ${C.cobertura}% do valor para o inventário e as inspeções físicas.</p></div></div>
      ${pode ? "" : `<div class="banner" style="font-size:12.5px;border-color:var(--warn)">Seu usuário está com perfil de leitura (colaborador): as importações são feitas por editor ou administrador. Peça a um sócio para alterar o seu perfil em Usuários.</div>`}
      <div class="banner" id="at-err" ${erro ? "" : "hidden"} style="font-size:12.5px;border-color:#FF5C5C">${esc(erro)}</div>
      ${htmlDocsBase(s)}
      ${passo(1, "Controle individual de bens (CIB)", !!(cibL.length && dbCib), `<p class="sub" style="margin:0;font-size:12px">Planilha do cliente com código ou plaqueta, descrição, grupo, local, data de aquisição, custo, depreciação acumulada, valor contábil e vida útil.</p>
        <div class="form"><div class="fld"><label for="at-db">Data-base do CIB</label><input id="at-db" type="date" value="${esc(dbCib)}" ${ed}></div></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><label class="btn sm primary"${no}>Importar CIB (Excel ou CSV)<input type="file" id="at-cib" accept="${ACC}" hidden ${ed}></label>${cibL.length && pode ? `<button type="button" class="btn sm ghost" id="at-limpa">Apagar a base deste target</button>` : ""}</div>
        ${cibL.length ? st(`Importado: <b>${cibL.length.toLocaleString("pt-BR")} bens</b>${ci?.arquivo ? ` · ${esc(ci.arquivo)}` : ""}${ci?.em ? ` · em ${dBR(ci.em)}` : ""}${ci?.origem === "base" ? ` · <b>importação vinda da Base inicial (cadastro inicial)</b>` : ""}${dbCib ? "" : ` · <b style="color:var(--warn)">informe a data-base</b>`}. A lista está no fim desta tela.`, true) : st("Ainda não importado. Depois de escolher o arquivo, o resultado aparece aqui.")}`)}
      ${passo(2, "Laudo de avaliação dos ativos", !!(comLaudo.length && dbL), `<p class="sub" style="margin:0;font-size:12px">Laudo com valor de mercado ou de reposição, vida útil econômica total e remanescente, estado e valor residual. Cada bem é ligado ao CIB pelo código ou pela descrição.</p>
        <div class="form"><div class="fld"><label for="at-dbl">Data-base do laudo</label><input id="at-dbl" type="date" value="${esc(dbL)}" ${ed}></div></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><label class="btn sm primary"${no}>Importar laudo (Excel, CSV ou PDF)<input type="file" id="at-laudo" accept=".xlsx,.xlsm,.csv,.txt,.pdf" hidden ${ed}></label></div>
        ${comLaudo.length ? st(`Importado: <b>${comLaudo.length.toLocaleString("pt-BR")} bens com laudo</b>${lau ? ` · ${esc(lau.arquivo)} · ${lau.ligados} ligados ao CIB${lau.semPar ? `, ${lau.semPar} sem par` : ""} · em ${dBR(lau.em)}${lau.origem === "base" ? ` · <b>importação vinda da Base inicial (cadastro inicial)</b>` : ""}` : ""}.${dbL ? "" : ` <b style="color:var(--warn)">Informe a data-base do laudo.</b>`}`, true) : st(window.KT_ATVL ? "Ainda não importado. Informe a data-base do laudo e escolha o arquivo." : "Importação de laudo indisponível nesta versão.")}`)}
      ${passo(3, "Confronto das duas bases e da contabilidade", !!(X && comLaudo.length && !altos), !cibL.length ? st("Importe o CIB para começar.") : `<div class="dd-kpis">${k("Bens no CIB", cibL.length.toLocaleString("pt-BR"), dbCib ? "data-base " + dBR(dbCib) : "sem data-base")}${k("Bens com laudo", comLaudo.length.toLocaleString("pt-BR"), dbL ? "data-base " + dBR(dbL) : comLaudo.length ? "informe a data-base" : "sem laudo")}${k("Distorções", `<span style="color:${altos ? "var(--bad)" : X && X.R.length ? "var(--warn)" : "var(--ok)"}">${X ? X.R.length : "—"}</span>`, `${altos} alta(s)`)}${bal ? k("CIB × balancete", mi(PD.liqDB - (bal.imob + bal.dep)), `imobilizado líquido: CIB na data-base menos o balancete de ${mA(BC.usado.per)}`) : k("CIB × balancete", "—", BC.semImob ? "nenhum balancete com imobilizado lido" : "importe o balancete na Due Diligence")}</div>
        <div id="at-usado" style="border:1px solid var(--line-2);border-radius:10px;padding:8px 10px;font-size:12px;display:flex;flex-direction:column;gap:3px"><b style="font-size:13px">O que foi usado nesta análise</b>
          <div>Data-base dos trabalhos: <b>${PD.db ? dBR(PD.db) : "não informada"}</b>${s.perfil?.dataBase ? "" : ` <span style="color:var(--warn)">(informe no perfil do target; por enquanto vale a data-base do CIB)</span>`}</div>
          <div>Contabilidade: ${BC.usado ? `<b>balancete de ${mA(BC.usado.per)}</b>${BC.usado.arq ? ` (${esc(BC.usado.arq)})` : ""} · imobilizado ${mi(BC.usado.imob)} · depreciação acumulada ${mi(BC.usado.dep)} · líquido ${mi(BC.usado.imob - BC.usado.dep)}${BC.depois ? ` <span style="color:var(--warn)">· posterior à data-base: não há balancete com imobilizado até ela</span>` : ""}${BC.ultimo && BC.ultimo.per !== BC.usado.per ? ` <span class="sub" style="font-size:11px">· o último balancete importado é ${mA(BC.ultimo.per)}${BC.ultimo.imob > 0 ? ", depois da data-base" : ", sem contas de imobilizado lidas"}</span>` : ""}` : `<b style="color:var(--bad)">${BC.nPer ? `nenhum dos ${BC.nPer} balancete(s) importado(s) tem contas de imobilizado lidas` : "nenhum balancete importado"}</b>: o confronto com a contabilidade não foi feito`}</div>
          <div>Controle individual de bens: <b>${ci?.arquivo ? esc(ci.arquivo) : "CIB importado"}</b> · posição em ${dbCib ? dBR(dbCib) : "data não informada"} · ${PD.n.toLocaleString("pt-BR")} bens ativos · custo ${mi(PD.custo)} · depreciação acumulada ${mi(PD.dep0)} · líquido ${mi(PD.liq0)}</div>
          ${comLaudo.length ? `<div>Laudo: ${lau?.arquivo ? esc(lau.arquivo) : "laudo importado"} · data-base ${dbL ? dBR(dbL) : "não informada"} · ${comLaudo.length} bens</div>` : ""}
          <div>Depreciação na data-base dos trabalhos: parte do <b>${PD.fonte === "laudo" ? "laudo" : "controle individual de bens"}</b> (data-base mais recente, ${dBR(PD.dbFonte)})${Math.abs(PD.anos) > .04 ? ` e ${PD.anos > 0 ? "avança" : "recua"} ${fmt(Math.abs(PD.anos) * 12, 0)} meses pela depreciação anual contábil (${mi(PD.anual)} ao ano): depreciação acumulada de ${mi(PD.depDB)} e líquido de ${mi(PD.liqDB)} na data-base` : `: a posição do CIB já está na data-base (depreciação acumulada ${mi(PD.depDB)}, líquido ${mi(PD.liqDB)})`}.</div></div>
        ${X && X.R.length ? `<details id="at-dist"${S.atDist ? " open" : ""}><summary style="cursor:pointer;font-size:12.5px;color:var(--glow)">Ver as distorções (${X.R.length}) ▾</summary><div style="display:flex;flex-direction:column;gap:5px;margin-top:6px">${X.R.slice(0, 12).map(x => `<div style="font-size:12px"><span class="pill ${x.nivel === "alto" ? "r-alto" : "r-medio"}" style="font-size:10px">${x.nivel === "alto" ? "Alto" : "Médio"}</span> <b>${esc([x.cod, x.desc].filter(Boolean).join(" · ") || x.tema)}</b>: ${esc(x.txt)}</div>`).join("")}${X.R.length > 12 ? `<div class="sub" style="margin:0;font-size:11.5px">e mais ${X.R.length - 12}; a lista completa está na aba Laudo e workbooks.</div>` : ""}</div></details>` : st(comLaudo.length ? "Nenhuma distorção entre o laudo, o CIB e o balancete." : "Importe o laudo para confrontar vida útil, taxa de depreciação e valores.", !!comLaudo.length)}
        ${CB.some(x => x.l) ? `<details${S.atCmp ? " open" : ""} id="at-cmp"><summary style="cursor:pointer;font-size:12.5px;color:var(--glow)">Comparar CIB × laudo, bem a bem da amostra (${CB.length}) ▾</summary><p class="sub" style="margin:6px 0 0;font-size:11.5px">Valores em R$ mil; vida em anos. O laudo é a referência técnica para vida útil remanescente, valor residual e depreciação.</p>${CB.slice(0, 150).map(x => { const m = v => v == null ? "—" : (Math.round(v / 100) / 10).toLocaleString("pt-BR", {maximumFractionDigits:1}), an = v => v == null ? "—" : (Math.round(v * 10) / 10).toLocaleString("pt-BR"), dv = x.remC != null && x.vr != null && Math.abs(x.remC - x.vr) >= 2;
          return `<div style="border-top:1px solid var(--line-2);padding:7px 0 3px"><div style="font-size:12.5px"><b>${esc(x.a.descricao)}</b> <span class="sub mono" style="font-size:10.5px">${esc(x.a.codigo)}</span>${x.semCib ? ` <span class="pill r-alto" style="font-size:10px">sem cadastro no CIB</span>` : x.l ? "" : ` <span class="pill r-medio" style="font-size:10px">sem laudo</span>`}</div>
            <table style="font-size:12px;width:100%"><thead><tr><th></th><th class="dd-num">CIB</th><th class="dd-num">Laudo</th></tr></thead><tbody>
            <tr><td>Valor (contábil × laudo)</td><td class="dd-num">${m(x.cont)}</td><td class="dd-num" style="color:#E8B923">${m(x.vj)}</td></tr>
            <tr><td>Vida útil remanescente</td><td class="dd-num">${an(x.remC)}</td><td class="dd-num" style="color:${dv ? "var(--warn)" : "inherit"}">${an(x.vr)}</td></tr>
            <tr><td>Depreciação por ano</td><td class="dd-num">${m(x.dC)}</td><td class="dd-num">${m(x.dL)}</td></tr>
            <tr><td>Valor residual de venda</td><td class="dd-num">—</td><td class="dd-num">${m(x.res)}</td></tr>
            ${x.mv != null ? `<tr><td>${x.mv < 0 ? "Menos-valia" : "Mais-valia"}</td><td></td><td class="dd-num" style="color:${x.mv < 0 ? "var(--bad)" : "var(--ok)"}">${m(x.mv)}</td></tr>` : ""}</tbody></table>${x.estado ? `<div class="sub" style="margin:0;font-size:11px">Estado no laudo: ${esc(String(x.estado))}</div>` : ""}</div>`; }).join("")}</details>` : ""}`)}
      ${passo(4, "Depreciação pela vida útil econômica do laudo", DP.nL > 0, DP.nL ? `<div class="dd-kpis">${k("Depreciação anual contábil", mi(DP.contL), `${DP.nL} bem(ns) com laudo · pela vida útil ou taxa do CIB`)}${k("Depreciação anual pelo laudo", mi(DP.nova), `(contábil na data-base − residual) ÷ vida remanescente em ${DP.PD.db ? dBR(DP.PD.db) : "data-base"}`)}${k("Diferença por ano", `<span style="color:${DP.dif > 0 ? "var(--bad)" : "var(--ok)"}">${DP.dif > 0 ? "+" : ""}${mi(DP.dif)}</span>`, DP.dif > 0 ? "despesa maior que a contábil" : "despesa menor que a contábil")}</div>
        <p class="sub" style="margin:0;font-size:12px">O cálculo bem a bem, com o valor residual por grupo, está na aba Nova depreciação.</p>` : st("Importe o laudo com a vida útil remanescente para apurar a nova depreciação."))}
      ${passo(5, `Amostra do auditor: ${C.cobertura}% do valor`, cob.pct >= C.cobertura / 100 - 1e-9, !L.length ? st("Importe o CIB ou o laudo: o sistema seleciona a amostra sozinho.") : `<p class="sub" style="margin:0;font-size:12px">O sistema seleciona sozinho, depois de cada importação, os bens de maior valor dos grupos que estão no escopo, até cobrir ${C.cobertura}% do ${FA.f === "laudo" ? "valor do laudo patrimonial" : porOrig(s) ? "custo no CIB" : "valor contábil no CIB"}, para inspeção e valor justo. Do físico para o sistema: no local, escolha pelo menos ${AM.minChao} bens ao acaso e registre no Inventário físico para ver se estão no CIB.</p>
        <div class="form"><div class="fld"><label for="at-ide">Inventário físico: início</label><input id="at-ide" type="date" value="${esc(C.inspDe || "")}" ${ed}></div><div class="fld"><label for="at-iat">Inventário físico: fim</label><input id="at-iat" type="date" value="${esc(C.inspAte || "")}" ${ed}></div></div>
        ${st(`Vida útil remanescente apurada pelo sistema: vida útil do bem menos o tempo desde a aquisição até ${C.inspDe ? "o início da inspeção física (" + dBR(C.inspDe) + ")" : "a data-base do CIB (informe as datas da inspeção para apurar nessa data)"}. Sem vida útil na planilha, usa a vida padrão do grupo.`, true)}
        <div class="form"><div class="fld"><label for="at-amb">Base da amostra</label><select id="at-amb" ${ed}><option value="" ${!C.amostraBase ? "selected" : ""}>Automática: data-base mais próxima do balancete</option><option value="cib" ${C.amostraBase === "cib" ? "selected" : ""}>Controle individual de bens (CIB)</option><option value="laudo" ${C.amostraBase === "laudo" ? "selected" : ""} ${FA.temL ? "" : "disabled"}>Laudo patrimonial</option></select></div></div>
        ${st(`Base usada: <b>${FA.f === "laudo" ? "laudo patrimonial" : "CIB"}</b> · ${esc(FA.porque)}.${C.amostraFonte && C.amostraFonte !== FA.f ? ` <b style="color:var(--warn)">A amostra atual foi feita pelo ${C.amostraFonte === "laudo" ? "laudo" : "CIB"}: selecione de novo.</b>` : ""}`, true)}
        <div class="dd-kpis">${k("Amostra selecionada", `${AM.am.length} de ${L.filter(a => a.origem !== "sobra").length} bens`, `${pc(cob.pct, 1)} do valor no escopo · ${mi(cob.am)} de ${mi(cob.tot)}`)}${k("Inspecionados da amostra", `${AM.loc.length} de ${AM.am.length}`, AM.vAm ? `${pc(AM.vLoc / AM.vAm, 0)} do valor da amostra` : "")}${k("Do físico para o sistema", `${AM.chao.length} de ${AM.minChao}`, `${AM.sobras} fora do CIB (sobras)`)}</div>
        ${pode ? `<div style="border:1px solid var(--line-2);border-radius:10px;padding:8px 10px;display:flex;flex-direction:column;gap:6px" id="at-maisam"><b style="font-size:13px">Cobertura e amostras adicionais</b>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><label for="at-cobam" style="font-size:12.5px">Cobertura pedida</label><select id="at-cobam" style="width:auto">${[80, 85, 90, 95, 100].concat([80, 85, 90, 95, 100].includes(+C.cobertura) ? [] : [+C.cobertura]).sort((x, y) => x - y).map(v => `<option value="${v}" ${+C.cobertura === v ? "selected" : ""}>${v}% do valor</option>`).join("")}</select>
            <span class="sub" style="font-size:12px">Incluir os próximos de maior valor:</span>${[5, 10, 20, 50].map(q => `<button type="button" class="btn sm" data-mais="${q}">+${q} bens</button>`).join("")}${bens(s).some(a => a.amostra && a.amMotivo === "extra") ? `<button type="button" class="btn sm ghost" id="at-tiraex">Tirar as adicionais</button>` : ""}</div>
          <p class="sub" style="margin:0;font-size:11.5px">As amostras adicionais entram pela ordem de valor, mesmo que a cobertura passe da pedida, e continuam na amostra quando a seleção é refeita.</p></div>` : ""}
        <div style="display:flex;gap:8px;flex-wrap:wrap">${pode ? `<button type="button" class="btn sm${cob.pct >= C.cobertura / 100 - 1e-9 ? "" : " primary"}" id="at-sel80">Selecionar de novo ${C.cobertura}% do valor</button>` : ""}${AM.am.length ? `<button type="button" class="btn sm primary" id="at-folha">Imprimir folha de contagem (PDF)</button><button type="button" class="btn sm" id="at-lista">Baixar lista de contagem (CSV)</button><button type="button" class="btn sm" data-at="inv" style="background:${OURO};border-color:${OURO};color:#1a1400;font-weight:700;display:inline-flex;gap:6px;align-items:center">${ico(ICO.cam, "#1a1400", 16)}Ir para o inventário físico</button>` : ""}</div>
        ${AM.am.length ? `<details><summary style="cursor:pointer;font-size:12.5px;color:var(--glow)">Ver os bens da amostra (${AM.am.length}), com código, descrição do bem, tipo de produto, aquisição, vida remanescente, custo, depreciação e líquido (R$ mil) ▾</summary><div class="tbl" style="max-height:320px;overflow:auto;margin-top:6px"><table style="font-size:12px"><thead><tr><th>Nº</th><th>Código</th><th>Descrição do bem</th><th>Tipo de produto (conta) e local</th><th>Aquisição</th><th class="dd-num">Vida rem. do sistema</th><th class="dd-num">Vida rem. do consultor</th><th class="dd-num">Valor original</th><th class="dd-num">Depreciação</th><th class="dd-num">Líquido</th><th class="dd-num">% do escopo</th><th class="dd-num">% acumulado</th><th>Inspeção</th></tr></thead><tbody>${resumoAmostra(s).I.slice(0, 400).map((x, i) => `<tr><td>${i + 1}</td><td class="mono">${esc(x.a.codigo)}</td><td>${esc(x.a.descricao)}${x.a.marca || x.a.serie ? `<div class="sub" style="margin:0;font-size:10.5px">${esc([x.a.marca, x.a.serie ? "série " + x.a.serie : ""].filter(Boolean).join(" · "))}</div>` : ""}</td><td>${esc(descSint(x.a))}${x.a.local ? `<div class="sub" style="margin:0;font-size:10.5px">${esc(x.a.local)}</div>` : ""}</td><td>${aqTxt(x.a)}</td><td class="dd-num">${vrTxt(s, x.a)}</td><td class="dd-num">${vrConsHtml(x.a) || "—"}</td><td class="dd-num">${milR(vOrig(x.a))}</td><td class="dd-num">${milR(-Math.abs(n(x.a.deprAcum) || 0))}</td><td class="dd-num">${milR(x.a.vlContabil)}</td><td class="dd-num">${pc(x.pct, 2)}</td><td class="dd-num">${pc(x.acum, 1)}</td><td>${x.a.inv?.em ? `<span style="color:var(--ok)">feita ${dBR(x.a.inv.em)}</span>` : "pendente"}</td></tr>`).join("")}</tbody></table></div></details>` : ""}
        ${(C.cibInfo?.avisos || []).map(t => `<div class="banner" style="font-size:12.5px">${esc(t)}</div>`).join("")}
        ${htmlResumoAm(s, pode)}`)}
      ${htmlDemo(s)}
      ${cibL.length ? `<details${S.atLista ? " open" : ""} id="at-det"><summary style="cursor:pointer;font-size:12.5px;color:var(--glow)">Ver a base de bens importada (${cibL.length.toLocaleString("pt-BR")}) ▾</summary>
        <div class="dd-kpis" style="margin-top:6px">${k("Bens no CIB", I.cib.length.toLocaleString("pt-BR"), I.sob.length ? `+ ${I.sob.length} sobra(s) do inventário` : "")}${k("Custo de aquisição", mi(custo))}${k("Valor contábil", mi(cont))}</div>
        <div class="tbl" style="max-height:340px;overflow:auto"><table><thead><tr><th>Código</th><th>Descrição</th><th>Grupo</th><th class="dd-num">Valor original</th><th class="dd-num">Contábil</th><th class="dd-num">Vida útil</th><th class="dd-num">Rem. contábil</th></tr></thead><tbody>${L.slice().sort((a, b) => n(b.vlContabil) - n(a.vlContabil)).slice(0, 300).map(a => `<tr><td class="mono">${esc(a.codigo)}</td><td>${esc(a.descricao)}</td><td>${esc(refBem(a).nome)}</td><td class="dd-num">${brl(a.custo)}</td><td class="dd-num">${brl(a.vlContabil)}</td><td class="dd-num">${a.vidaUtil ?? "—"}</td><td class="dd-num">${a.vidaRemCont ?? "—"}</td></tr>`).join("")}</tbody></table></div>
        ${L.length > 300 ? `<p class="sub" style="margin:0;font-size:12px">Mostrando os 300 maiores de ${L.length}; a planilha traz todos.</p>` : ""}</details>` : ""}</div>`;
  }
  function vVJ(s){
    const C = cfg(s), R = resumo(s), ed = D.ed() ? "" : "disabled", L = bens(s).filter(a => a.origem !== "sobra");
    if (!L.length) return `<div class="empty">Importe primeiro o controle individual de bens na aba "Base de bens".</div>`;
    const moedas = ["USD", "EUR"];
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="head" style="margin:0"><div><div class="eyebrow">CPC 15 · CPC 46 · NBR 14653-5</div><h3 style="margin:0">Valor justo dos bens · mais e menos-valia para o PPA</h3>
        <p class="sub" style="margin:2px 0 0">Amostra por representatividade de valor (mínimo ${C.cobertura}%), inspeção com nota de 1 a 5, vida remanescente e ao menos 3 cotações por bem (uma do exterior nos bens relevantes, convertida pela PTAX da data-base).</p></div></div>
      <div class="dd-kpis">${k("Cobertura da amostra", pc(R.cob.pct, 1), `${R.A.length} bem(ns) · ${mi(R.cob.am)} de ${mi(R.cob.tot)}`)}${k("Valor contábil (amostra)", mi(R.T.cont))}${k("Valor justo", mi(R.T.vj), R.T.pend ? `${R.T.pend} sem valor ainda` : "")}${k("Mais ou menos-valia", mi(R.mv), `mais ${mi(R.T.mais)} · menos ${mi(R.T.menos)}`)}</div>
      ${R.cob.pct < C.cobertura / 100 ? `<div class="banner" style="font-size:13px">A amostra cobre ${pc(R.cob.pct, 1)}; o mínimo é ${C.cobertura}% do valor. Use "Selecionar ${C.cobertura}% do valor" ou marque mais bens.</div>` : ""}
      <form id="at-cf" class="form" novalidate><div class="fld"><label for="at-base">Representatividade sobre</label><select id="at-base" ${ed}><option value="liquido" ${!porOrig(s) ? "selected" : ""}>Valor contábil líquido (residual)</option><option value="custo" ${porOrig(s) ? "selected" : ""}>Valor original do bem</option></select></div>
        <div class="fld"><label for="at-cob">Cobertura mínima (%)</label><input id="at-cob" inputmode="decimal" value="${C.cobertura}" ${ed}></div>
        <div class="fld"><label for="at-met">Método</label><select id="at-met" ${ed}><option value="ross" ${C.metodo !== "kinsey" ? "selected" : ""}>Ross-Heidecke (idade + estado)</option><option value="kinsey" ${C.metodo === "kinsey" ? "selected" : ""}>Fator Kinsey por estado</option></select></div>
        <div class="fld"><label for="at-res">Valor residual Ross-Heidecke (%)</label><input id="at-res" inputmode="decimal" value="${C.residual}" ${ed}></div><div class="fld"><label for="at-obs">Obsolescência de bem ocioso (%)</label><input id="at-obs" inputmode="decimal" value="${C.obsoleto}" ${ed}></div>
        <div class="fld"><label for="at-int">Internação de importados (%)</label><input id="at-int" inputmode="decimal" value="${C.intern || 0}" ${ed}></div>
        ${moedas.map(m => `<div class="fld"><label for="at-px-${m}">PTAX ${m} na data-base</label><input id="at-px-${m}" inputmode="decimal" value="${C.ptax?.[m] ? String(C.ptax[m]).replace(".", ",") : ""}" placeholder="R$ por ${m}" ${ed}></div>`).join("")}
        <div class="fld full" style="display:flex;gap:8px;flex-wrap:wrap;align-items:end">${D.ed() ? `<button type="submit" class="btn sm">Salvar premissas</button><button type="button" class="btn sm" id="at-ptax" ${C.dataBase ? "" : "disabled"}>Buscar PTAX no Banco Central</button><button type="button" class="btn sm primary" id="at-80">Selecionar ${C.cobertura}% do valor</button>` : ""}${C.ptax?.fonte ? `<span class="sub" style="font-size:12px">${esc(C.ptax.fonte)}</span>` : ""}</div></form>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm primary" id="at-ppa" ${R.A.length && D.ed() ? "" : "disabled"}>Levar a mais ou menos-valia ao PPA</button><button type="button" class="btn sm" id="at-xl">Planilha (Excel)</button><button type="button" class="btn sm" id="at-ld">Laudo (Word)</button></div>
      ${s.pos?.ppa?.imobFonte ? `<p class="sub" style="margin:0;font-size:12.5px">No PPA: ${esc(s.pos.ppa.imobFonte)}.</p>` : ""}
      ${htmlDemo(s)}</div>
      <div class="card" style="display:flex;flex-direction:column;gap:8px"><h3 style="margin:0">Bens · ${porOrig(s) ? "valor original" : "valor contábil"} em ordem decrescente</h3>
        <div class="tbl" style="max-height:520px;overflow:auto"><table><thead><tr><th></th><th>Bem</th><th class="dd-num">Líquido contábil</th><th>Nota</th><th class="dd-num">Vida rem.</th><th class="dd-num">Cotações</th><th class="dd-num">Valor justo</th><th class="dd-num">Mais/menos</th><th></th></tr></thead><tbody>
        ${L.slice().sort((a, b) => baseValor(s, b) - baseValor(s, a)).slice(0, 400).map(a => { const r = avaliar(s, a); return `<tr ${a.amostra ? "" : 'style="opacity:.6"'}><td><input type="checkbox" data-am="${a.id}" ${a.amostra ? "checked" : ""} ${ed} aria-label="Na amostra"></td>
          <td style="min-width:260px"><b>${esc(a.descricao)}</b><div class="sub" style="margin:0;font-size:11.5px"><span class="mono">${esc(a.codigo)}</span> · ${esc(tipoBem(a))}${a.marca ? " · " + esc(a.marca) : ""}${a.serie ? " · série " + esc(a.serie) : ""}${a.local ? " · " + esc(a.local) : ""}</div>
            <div class="sub" style="margin:0;font-size:11.5px">aquisição ${aqTxt(a)} · valor original ${brl(vOrig(a))} · depreciação ${brl(Math.abs(n(a.deprAcum) || 0))} · residual ${brl(a.vlContabil)} · vida remanescente apurada ${vrTxt(s, a)} anos</div>
            ${r.av.length ? `<div class="sub" style="margin:0;font-size:11.5px;color:var(--warn,#F2C14E)">${esc(r.av.join("; "))}</div>` : ""}</td>
          <td class="dd-num">${brl(a.vlContabil)}</td><td>${a.nota ? `${a.nota} · ${NOTAS[a.nota - 1][1]}` : "—"}${a.situacao && a.situacao !== "Em uso" ? `<div class="sub" style="margin:0;font-size:11px">${esc(a.situacao)}</div>` : ""}</td><td class="dd-num">${vrCons(a) != null ? vrConsHtml(a) : r.vR != null ? `${String(r.vR).replace(".", ",")}<div class="sub" style="margin:0;font-size:10.5px">do sistema</div>` : "—"}</td><td class="dd-num">${(a.cot || []).length}</td>
          <td class="dd-num">${r.vj != null ? brl(r.vj) + (r.auto ? `<div class="sub" style="margin:0;font-size:10.5px;color:var(--warn,#F2C14E)">preliminar, sem cotação</div>` : "") : "—"}</td><td class="dd-num" style="color:${r.mv > 0 ? "var(--ok)" : r.mv < 0 ? "var(--bad)" : "inherit"}">${r.mv != null ? brl(r.mv) + (r.auto ? `<div class="sub" style="margin:0;font-size:10.5px;color:var(--warn,#F2C14E)">preliminar</div>` : "") : "—"}</td><td><button type="button" class="btn sm" data-av="${a.id}">Avaliar</button></td></tr>`; }).join("")}</tbody></table></div></div>`;
  }
  function vInv(s){
    const I = inventario(s), ed = D.ed() ? "" : "disabled", rec = bens(s).filter(a => a.inv?.em).filter(a => !S.atFTipo || tipoBem(a) === S.atFTipo).sort((a, b) => String(b.inv.em).localeCompare(a.inv.em)).slice(0, S.atFTipo ? 200 : 30);
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="head" style="margin:0"><div><div class="eyebrow">Campo · celular ou tablet</div><h3 style="margin:0">Inventário físico</h3>
        <p class="sub" style="margin:2px 0 0">Leia o código de barras ou o QR Code da plaqueta (ou digite o código), fotografe o bem e a plaqueta, dê a nota de 1 a 5 e a vida remanescente. Cada registro sobe na hora e concilia com o CIB.</p></div></div>
      <div><button type="button" class="btn primary" id="iv-novo" ${ed} style="min-height:48px;font-size:15px">Registrar bem</button></div>
      ${(() => { const AM = amostraInv(s); if (!AM.am.length) return `<div class="banner" style="font-size:12.5px">A amostra de ${cfg(s).cobertura}% ainda não foi selecionada: importe o CIB ou o laudo na aba Base de bens.</div>`;
        const semF = AM.loc.filter(a => !a.inv?.foto || !a.inv?.fotoPlaq).length, cobI = cobertura(s), f = cobI.f;
        return `<div class="dd-kpis">${k("Amostra inspecionada", `${AM.loc.length} de ${AM.am.length}`, AM.vAm ? `${pc(AM.vLoc / AM.vAm, 0)} do valor da amostra` : "")}${k("Do físico para o sistema", `${AM.chao.length} de ${AM.minChao}`, `${AM.sobras} fora do CIB (sobras)`)}${k("Sem as duas fotos", `<span style="color:${semF ? "var(--warn)" : "var(--ok)"}">${semF}</span>`, "bem e plaqueta")}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm" id="at-folha">Imprimir folha de contagem (PDF)</button></div>
        <div class="form" id="at-insp"><div class="fld"><label for="at-ide">Inventário físico: início</label><input id="at-ide" type="date" value="${esc(cfg(s).inspDe || "")}" ${D.ed() ? "" : "disabled"}></div><div class="fld"><label for="at-iat">Inventário físico: fim</label><input id="at-iat" type="date" value="${esc(cfg(s).inspAte || "")}" ${D.ed() ? "" : "disabled"}></div></div>
        <p class="sub" style="margin:0;font-size:12px">${perInsp(s) ? `Inventário físico de <b>${perInsp(s)}</b>. A vida útil remanescente de cada bem é apurada em ${dBR(cfg(s).inspDe)}.` : "Informe as datas do inventário físico: a vida útil remanescente de cada bem é apurada na data de início, e o período sai na folha de contagem."}</p>
        ${AM.am.length ? (() => { const T = {}; AM.am.forEach(a => { const t = tipoBem(a), o = T[t] = T[t] || {q:0, p:0}; o.q++; if (!a.inv?.em) o.p++; }); if (S.atFTipo && !T[S.atFTipo]) S.atFTipo = "";
          const bt = (v, rot, sm) => `<button type="button" class="btn sm${(S.atFTipo || "") === v ? " primary" : ""}" data-ftipo="${esc(v)}" style="text-align:left">${esc(rot)}<span style="opacity:.8;font-weight:400"> · ${sm}</span></button>`;
          return `<div id="at-ftipos" style="display:flex;flex-direction:column;gap:6px"><b style="font-size:13px">Filtrar por tipo de ativo</b><div style="display:flex;gap:6px;flex-wrap:wrap">${bt("", "Todos os tipos", `${AM.pend.length} a inspecionar de ${AM.am.length}`)}${Object.entries(T).sort((x, y) => y[1].q - x[1].q).map(([t, o]) => bt(t, t, o.p ? `${o.p} a inspecionar de ${o.q}` : `${o.q} de ${o.q} inspecionados`)).join("")}</div>
            <p class="sub" style="margin:0;font-size:11.5px">O filtro vale para os bens a inspecionar e para os já registrados abaixo.</p></div>`; })() : ""}
        ${AM.pend.length ? `<details open><summary style="cursor:pointer;font-size:12.5px;color:var(--glow)">Bens da amostra ainda não inspecionados (${S.atFTipo ? AM.pend.filter(a => tipoBem(a) === S.atFTipo).length + " de " : ""}${AM.pend.length}) ▾</summary><div style="display:flex;flex-direction:column;margin-top:4px">${AM.pend.filter(a => !S.atFTipo || tipoBem(a) === S.atFTipo).sort((a, b) => String(a.local || "").localeCompare(String(b.local || "")) || valAm(s, b, f) - valAm(s, a, f)).slice(0, 200).map(a => `<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;border-top:1px solid var(--line-2);padding:6px 0"><div style="min-width:0;font-size:12.5px"><b>${esc(a.descricao)}</b><div class="sub" style="margin:0;font-size:11px"><span class="mono">${esc(a.codigo)}</span> · ${esc(descSint(a))}${a.local ? " · " + esc(a.local) : ""}${a.marca ? " · " + esc(a.marca) : ""}</div><div class="sub" style="margin:0;font-size:11px">aquisição ${aqTxt(a)} · vida remanescente apurada pelo sistema ${vrTxt(s, a)} anos${vrCons(a) != null ? ` · apurada pelo consultor ${vrConsHtml(a)}` : ""}</div><div class="sub" style="margin:0;font-size:11px">custo ${brl(a.custo)} · depreciação ${brl(Math.abs(n(a.deprAcum) || 0))} · líquido ${brl(a.vlContabil)}${cobI.tot ? ` · ${pc(valAm(s, a, f) / cobI.tot, 2)} do escopo` : ""}</div></div>${D.ed() ? `<button type="button" class="btn sm" data-ivr="${esc(a.codigo)}" style="min-height:40px">Registrar</button>` : ""}</div>`).join("")}</div></details>` : `<div style="font-size:12.5px;color:var(--ok)">Todos os bens da amostra foram inspecionados.</div>`}`; })()}
      <div class="dd-kpis">${k("Localizados", `${I.loc.length} de ${I.cib.length}`, `${pc(I.pct, 0)} dos bens · ${pc(I.pctV, 0)} do valor`)}${k("Não localizados", String(I.nl.length), mi(I.vNl))}${k("Sobras (fora do CIB)", String(I.sob.length))}</div>
      ${rec.length ? `<div class="tbl"><table><thead><tr><th>Registrado</th><th>Bem</th><th>Nota</th><th class="dd-num">Vida rem. do sistema</th><th class="dd-num">Vida rem. do consultor</th><th>Fotos</th>${D.ed() ? "<th>Corrigir</th>" : ""}</tr></thead><tbody>${rec.map(a => `<tr><td>${dBR(a.inv.em)}<div class="sub" style="margin:0;font-size:11px">${esc(a.inv.por || "")}${a.inv.editadoEm ? ` · editado em ${dBR(a.inv.editadoEm)} por ${esc(a.inv.editadoPor || "")}` : ""}${a.inv.gps ? ` · <a href="https://www.google.com/maps?q=${a.inv.gps.lat},${a.inv.gps.lng}" target="_blank" rel="noopener">local</a>` : ""}</div></td><td><b>${esc(a.descricao)}</b><div class="sub" style="margin:0;font-size:11.5px"><span class="mono">${esc(a.codigo)}</span>${a.origem === "sobra" ? " · sobra" : " · " + esc(tipoBem(a))}${a.inv.local || a.local ? " · " + esc(a.inv.local || a.local) : ""}</div>${a.origem === "sobra" ? "" : `<div class="sub" style="margin:0;font-size:11.5px">aquisição ${aqTxt(a)} · valor original ${brl(vOrig(a))} · depreciação ${brl(Math.abs(n(a.deprAcum) || 0))} · residual ${brl(a.vlContabil)}</div>`}</td><td>${a.inv.nota ? `${a.inv.nota} · ${NOTAS[a.inv.nota - 1][1]}` : "—"}</td><td class="dd-num">${a.origem === "sobra" ? "—" : vrTxt(s, a)}</td><td class="dd-num">${vrConsHtml(a) || "—"}</td><td>${[a.inv.foto, a.inv.fotoPlaq].filter(Boolean).map(f => f.url ? `<a href="${esc(f.url)}" target="_blank" rel="noopener"><img src="${esc(f.mini || f.url)}" alt="" style="width:44px;height:44px;object-fit:cover;border-radius:6px;margin-right:4px"></a>` : f.mini ? `<img src="${esc(f.mini)}" alt="" title="Original não enviado" style="width:44px;height:44px;object-fit:cover;border-radius:6px;margin-right:4px;outline:2px solid var(--bad)">` : "").join("")}</td>${D.ed() ? `<td style="white-space:nowrap"><button type="button" class="btn sm" data-ived="${esc(a.id)}" style="min-height:40px">Editar</button> <button type="button" class="btn sm ghost" data-ivex="${esc(a.id)}" style="min-height:40px;color:var(--bad)">Excluir</button></td>` : ""}</tr>`).join("")}</tbody></table></div>` : ""}
      ${I.nl.length && I.loc.length ? `<details><summary class="sub">Não localizados (maiores valores)</summary><div class="tbl"><table><tbody>${I.nl.sort((a, b) => n(b.vlContabil) - n(a.vlContabil)).slice(0, 50).map(a => `<tr><td class="mono">${esc(a.codigo)}</td><td>${esc(a.descricao)}</td><td>${esc(a.local || "")}</td><td class="dd-num">${brl(a.vlContabil)}</td></tr>`).join("")}</tbody></table></div></details>` : ""}
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm primary" id="at-fotopdf" ${rec.length ? "" : "disabled"}>Relatório fotográfico (PDF)</button><button type="button" class="btn sm" id="at-xl2">Planilha com links das fotos (Excel)</button><button type="button" class="btn sm" id="at-ld2">Laudo (Word)</button></div>
      <p class="sub" style="margin:0;font-size:11.5px">O relatório fotográfico traz, de cada bem inventariado, a descrição completa, a nova vida útil, a nova depreciação, o código de barras lido e as fotos do bem e da plaqueta em tamanho padrão. No PDF e na planilha, o link abre a foto guardada na base.</p></div>`;
  }
  function vDepr(s){
    const C = cfg(s), L = bens(s).filter(a => a.origem !== "sobra"), ed = D.ed() ? "" : "disabled", gs = [...new Set(L.map(a => refBem(a).nome))];
    const com = L.filter(a => n(a.inv?.vidaRem ?? a.vidaRem) > 0), tot = com.reduce((t, a) => { const d = novaDepr(s, a); return {dep:t.dep + d.depreciavel, an:t.an + (d.anual || 0)}; }, {dep:0, an:0});
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="head" style="margin:0"><div><div class="eyebrow">CPC 27 · vida útil e valor residual</div><h3 style="margin:0">Nova depreciação</h3>
        <p class="sub" style="margin:2px 0 0">Valor depreciável = valor contábil − valor residual de venda (líquido das despesas de venda), dividido pela vida remanescente atribuída na inspeção. Ex.: ônibus de R$ 1 milhão vendido em 5 anos por R$ 400 mil deprecia R$ 600 mil em 5 anos (20% a.a.).</p></div></div>
      <form id="at-vr" style="display:flex;flex-direction:column;gap:8px" novalidate><div class="tbl"><table><thead><tr><th>Grupo</th><th>Valor residual de venda (% do custo)</th><th>Despesas de venda (%)</th></tr></thead><tbody>${gs.map(g => { const G = GRUPOS.find(x => x[1] === g), v = C.vr?.[g] || {};
        return `<tr><td>${esc(g)}</td><td><input data-vrp="${esc(g)}" inputmode="decimal" value="${v.pct ?? (G ? G[3] : 0)}" style="width:90px" ${ed}></td><td><input data-vrd="${esc(g)}" inputmode="decimal" value="${v.desp ?? 5}" style="width:90px" ${ed}></td></tr>`; }).join("")}</tbody></table></div>
        ${D.ed() ? `<button type="submit" class="btn sm" style="align-self:flex-start">Salvar valores residuais</button>` : ""}</form>
      <div class="dd-kpis">${k("Bens com vida remanescente", String(com.length), `de ${L.length}`)}${k("Valor depreciável", mi(tot.dep))}${k("Nova depreciação anual", mi(tot.an))}</div>
      <p class="sub" style="margin:0;font-size:12.5px">A vida remanescente vem do inventário ou da inspeção do valor justo. O detalhe por bem está na planilha (aba "Nova depreciação").</p><div><button type="button" class="btn sm" id="at-xl3">Planilha (Excel)</button></div></div>`;
  }

  /* avaliação de um bem: inspeção e cotações */
  function folha(s, a){
    const r = avaliar(s, a), ed = D.ed() ? "" : "disabled", G = refBem(a);
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">${esc(a.codigo)} · ${esc(G.nome)}</div><h2>${esc(a.descricao)}</h2></div><button type="button" class="x" data-x aria-label="Fechar">×</button></div>
      <form class="sheet-b" id="af" style="display:flex;flex-direction:column;gap:12px" novalidate>
        <div class="dd-kpis">${k("Residual contábil", brl(a.vlContabil), `valor original ${brl(vOrig(a))} · depreciação ${brl(Math.abs(n(a.deprAcum) || 0))}`)}${k("Aquisição", aqTxt(a), `${esc(tipoBem(a))} · vida remanescente apurada ${vrTxt(s, a)} anos`)}${k("Vida contábil", a.vidaUtil ? `${a.vidaUtil} anos` : "—", a.vidaRemCont != null ? `remanescente ${a.vidaRemCont} anos` : "")}${k("Valor justo", r.vj != null ? brl(r.vj) : "—", r.metodo || "")}${k("Mais/menos-valia", r.mv != null ? brl(r.mv) : "—")}</div>
        <div><div class="sub" style="margin:0 0 6px">Estado de conservação (inspeção)</div><div style="display:flex;gap:6px;flex-wrap:wrap">${NOTAS.map(([v, l]) => `<button type="button" class="fbtn" data-nota="${v}" aria-pressed="${+a.nota === v}" ${ed}>${v} · ${l}</button>`).join("")}</div></div>
        <div class="form"><div class="fld"><label for="af-sit">Situação</label><select id="af-sit" ${ed}>${SIT.map(x => `<option ${x === (a.situacao || "Em uso") ? "selected" : ""}>${x}</option>`).join("")}</select></div>
          <div class="fld"><label for="af-vt">Vida útil total (anos)</label><input id="af-vt" inputmode="decimal" value="${a.vidaTotal ?? ""}" placeholder="${a.vidaUtil || G.vida}" ${ed}></div><div class="fld"><label for="af-vr">Vida remanescente (anos)</label><input id="af-vr" inputmode="decimal" value="${a.vidaRem ?? ""}" placeholder="${a.vidaRemCont ?? ""}" ${ed}></div>
          <div class="fld"><label for="af-vrn">Reposição novo (R$, opcional)</label><input id="af-vrn" inputmode="decimal" value="${a.vrnManual ?? ""}" placeholder="média das cotações" ${ed}></div><div class="fld full"><label for="af-ob">Observação da inspeção</label><input id="af-ob" value="${esc(a.obs || "")}" ${ed}></div>
          ${ehVeic(a) || a.fipe ? `<div class="fld full"><b style="font-size:13px">Veículo: valor de mercado pela tabela FIPE</b><div class="sub" style="margin:0;font-size:11.5px">Consulte a tabela FIPE pelo modelo e ano do veículo e lance o valor aqui. Com o valor FIPE, ele passa a ser o valor justo do bem, sem precisar das 3 cotações.</div></div>
          <div class="fld"><label for="af-fm">Marca e modelo</label><input id="af-fm" value="${esc(a.fipe?.modelo || "")}" placeholder="Ex.: caminhão 3/4" ${ed}></div><div class="fld"><label for="af-fa">Ano-modelo (fabricação)</label><input id="af-fa" inputmode="numeric" value="${anoDe(a) || ""}" ${ed}><span class="sub" style="font-size:11px">${a.fipe?.ano ? "" : "Sugerido pela descrição ou pelo ano de aquisição; confira no documento do veículo."}</span></div><div class="fld"><label for="af-fp">Placa</label><input id="af-fp" value="${esc(a.fipe?.placa || "")}" ${ed}></div>
          <div class="fld"><label for="af-fc">Código FIPE</label><input id="af-fc" value="${esc(a.fipe?.codigo || "")}" placeholder="000000-0" ${ed}></div><div class="fld"><label for="af-fr">Mês de referência</label><input id="af-fr" value="${esc(a.fipe?.ref || "")}" placeholder="mm/aaaa" ${ed}></div>
          <div class="fld"><label for="af-fv">Valor de tabela FIPE (R$)</label><input id="af-fv" inputmode="decimal" value="${a.fipe?.valor ?? ""}" ${ed}></div>
          <div class="fld full" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button type="button" class="btn sm primary" id="af-fb" ${ed}>Buscar o valor na tabela FIPE</button><a class="btn sm ghost" href="https://veiculos.fipe.org.br/" target="_blank" rel="noopener">Abrir o site da FIPE</a><span class="sub" id="af-fs" style="font-size:11.5px">Com o código FIPE e o ano-modelo, o sistema busca o preço médio. A mais ou menos-valia do veículo é o valor FIPE menos o valor residual contábil (${brl(a.vlContabil)}).</span></div>` : ""}</div>
        <div><b style="font-size:13.5px">Cotações de mercado</b> <span class="sub" style="font-size:12px">· mínimo 3, com a fonte; ao menos uma do exterior para bens relevantes</span>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px"><span class="sub" style="font-size:12px">Pesquisar este bem:</span>${linksMercado(a).map(([l, u]) => `<a class="btn sm ghost" href="${esc(u)}" target="_blank" rel="noopener">${l}</a>`).join("")}</div>
          ${r.auto ? `<p class="sub" style="margin:6px 0 0;font-size:12px;color:var(--warn)">Valor justo preliminar pelo estudo automático (custo corrigido pelo IPCA e depreciado pela vida útil remanescente): ${brl(r.vj)}. Lance as cotações de mercado deste bem para confirmar a mais ou menos-valia.</p>` : ""}
          <div class="tbl" style="margin-top:6px"><table><thead><tr><th>Fonte</th><th>País</th><th class="dd-num">Valor</th><th class="dd-num">Em R$</th><th>Tipo</th><th></th></tr></thead><tbody>${r.cot.map((q, i) => `<tr><td>${q.url ? `<a href="${esc(q.url)}" target="_blank" rel="noopener">${esc(q.fonte || q.url)}</a>` : esc(q.fonte || "")}<div class="sub" style="margin:0;font-size:11px">${dBR(q.data)}${q.obs ? " · " + esc(q.obs) : ""}</div></td><td>${esc(q.pais || "Brasil")}</td><td class="dd-num">${esc(q.moeda || "BRL")} ${(+q.valor || 0).toLocaleString("pt-BR", {minimumFractionDigits:2})}</td><td class="dd-num">${q.brl != null ? brl(q.brl) : "sem PTAX"}</td><td>${esc(q.tipo || "novo")}</td><td>${D.ed() ? `<button type="button" class="btn sm ghost" data-cdel="${i}">Excluir</button>` : ""}</td></tr>`).join("") || `<tr><td colspan="6" class="sub">Nenhuma cotação.</td></tr>`}</tbody></table></div></div>
        ${D.ed() ? `<div class="form"><div class="fld"><label for="cq-f">Fonte (empresa ou site)</label><input id="cq-f" placeholder="ex.: fabricante, revenda, marketplace"></div><div class="fld"><label for="cq-u">Endereço (URL)</label><input id="cq-u" inputmode="url" placeholder="https://"></div>
          <div class="fld"><label for="cq-p">País</label><select id="cq-p"><option>Brasil</option><option>Exterior</option></select></div><div class="fld"><label for="cq-m">Moeda</label><select id="cq-m"><option>BRL</option><option>USD</option><option>EUR</option></select></div>
          <div class="fld"><label for="cq-v">Valor</label><input id="cq-v" inputmode="decimal"></div><div class="fld"><label for="cq-t">Tipo</label><select id="cq-t"><option value="novo">Bem novo equivalente</option><option value="usado">Bem usado semelhante</option></select></div>
          <div class="fld"><label for="cq-d">Data da cotação</label><input id="cq-d" type="date" value="${new Date().toISOString().slice(0, 10)}"></div><div class="fld full"><button type="button" class="btn sm" id="cq-add">Incluir cotação</button></div></div>` : ""}
        <p class="err" id="af-err" hidden></p>${D.ed() ? `<div style="display:flex;justify-content:flex-end;gap:8px"><button type="button" class="btn ghost" data-x>Fechar</button><button type="submit" class="btn primary">Salvar inspeção</button></div>` : ""}</form>`);
    let nota = +a.nota || null; $$("[data-nota]").forEach(b => b.onclick = () => { nota = +b.dataset.nota; $$("[data-nota]").forEach(x => x.setAttribute("aria-pressed", String(+x.dataset.nota === nota))); });
    const re = () => { close(); folha(s, (S.ativos || []).find(x => x.id === a.id) || a); };
    const fb = $("#af-fb"); if (fb) fb.onclick = async () => { const st = $("#af-fs"); fb.disabled = true; st.style.color = ""; st.textContent = "Consultando a tabela FIPE…";
      try{ const o = await fipePreco($("#af-fc").value, $("#af-fa").value); $("#af-fv").value = String(o.valor).replace(".", ","); $("#af-fr").value = o.ref; if (!$("#af-fm").value.trim()) $("#af-fm").value = o.modelo; if (!$("#af-fa").value.trim()) $("#af-fa").value = o.ano;
        st.textContent = `${o.modelo} ${o.ano}${o.comb ? " · " + o.comb : ""}: ${brl(o.valor)} (${o.ref}). ${o.exato ? "" : `A tabela não tem o ano informado; usado o mais próximo (${o.ano}). Anos disponíveis: ${o.anos.join(", ")}. `}Mais ou menos-valia: ${brl(o.valor - (n(a.vlContabil) || 0))}. Clique em Salvar para gravar.`; }
      catch(e){ st.style.color = "var(--warn,#F2C14E)"; st.textContent = e.message; } fb.disabled = false; };
    const add = $("#cq-add"); if (add) add.onclick = async () => { const v = n($("#cq-v").value); if (!(v > 0)){ const e = $("#af-err"); e.textContent = "Informe o valor da cotação."; e.hidden = false; return; }
      const q = {fonte:$("#cq-f").value.trim(), url:$("#cq-u").value.trim(), pais:$("#cq-p").value, moeda:$("#cq-m").value, valor:v, tipo:$("#cq-t").value, data:$("#cq-d").value, por:eu()};
      await upd(a, {cot:[...(a.cot || []), q], amostra:true}); a.cot = [...(a.cot || []), q]; re(); };
    $$("[data-cdel]").forEach(b => b.onclick = async () => { const L = (a.cot || []).filter((_, i) => i !== +b.dataset.cdel); await upd(a, {cot:L}); a.cot = L; re(); });
    $("#af").onsubmit = async e => { e.preventDefault(); if (!D.ed()) return; const v = id => $("#" + id).value.trim(), nn = id => v(id) === "" ? null : n(v(id));
      await upd(a, {nota, situacao:v("af-sit"), vidaTotal:nn("af-vt"), vidaRem:nn("af-vr"), vrnManual:nn("af-vrn"), obs:v("af-ob"), amostra:true, inspecao:{em:nowISO(), por:eu()}, ...($("#af-fv") ? {fipe:(nn("af-fv") > 0 || v("af-fm") || v("af-fc")) ? {valor:nn("af-fv"), modelo:v("af-fm"), ano:+v("af-fa") || null, placa:v("af-fp"), codigo:v("af-fc"), ref:v("af-fr"), em:nowISO(), por:eu()} : null} : {})}); close(); toast("Inspeção salva"); };
  }

  /* registro no inventário (campo) */
  function leitor(onCode){
    if (!("BarcodeDetector" in window) || !navigator.mediaDevices?.getUserMedia){ toast("Este aparelho não lê códigos pelo navegador: digite o código e fotografe a plaqueta."); return; }
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">Câmera</div><h2>Aponte para o código</h2></div><button type="button" class="x" data-x aria-label="Fechar">×</button></div><div class="sheet-b"><video id="lv" playsinline muted style="width:100%;border-radius:10px;background:#000"></video><p class="sub">Código de barras ou QR Code da plaqueta.</p></div>`, () => { vivo = false; st?.getTracks().forEach(t => t.stop()); });
    let vivo = true, st = null; const det = new BarcodeDetector();
    navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}}).then(async m => { st = m; const v = $("#lv"); v.srcObject = m; await v.play();
      const loop = async () => { if (!vivo) return; try{ const c = await det.detect(v); if (c[0]?.rawValue){ vivo = false; close(); onCode(c[0].rawValue); return; } }catch(e){} requestAnimationFrame(loop); }; loop(); })
      .catch(() => { close(); toast("Câmera não autorizada: digite o código."); });
  }
  /* excluir um registro de inventário feito por engano: pede o motivo; o registro apagado fica no histórico */
  function excluirInv(s, id){
    const a = bens(s).find(x => x.id === id); if (!a || !a.inv || !D.ed()) return;
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">Inventário físico</div><h2>Excluir registro</h2></div><button type="button" class="x" data-x aria-label="Fechar">×</button></div>
      <form class="sheet-b" id="ivx" style="display:flex;flex-direction:column;gap:12px" novalidate>
        <div style="font-size:13.5px"><b>${esc(a.descricao)}</b><div class="sub" style="margin:0;font-size:12px"><span class="mono">${esc(a.codigo)}</span> · registrado em ${dBR(a.inv.em)} por ${esc(a.inv.por || "")}</div></div>
        <p class="sub" style="margin:0;font-size:12.5px">${a.origem === "sobra" ? "Esta sobra (bem fora do CIB) será apagada da base." : "O bem volta para a lista de não inspecionados. Os dados do CIB não mudam."} O registro excluído fica guardado no histórico, com o seu nome e o motivo.</p>
        <div class="form"><div class="fld full"><label for="ivx-m">Motivo da exclusão</label><input id="ivx-m" placeholder="Ex.: registrado no bem errado, teste" autocomplete="off"></div></div>
        <p class="err" id="ivx-err" hidden></p><div style="display:flex;justify-content:flex-end;gap:8px"><button type="button" class="btn ghost" data-x>Cancelar</button><button type="submit" class="btn primary">Excluir registro</button></div></form>`);
    $("#ivx").onsubmit = async e => { e.preventDefault(); const m = $("#ivx-m").value.trim(), er = $("#ivx-err"); if (m.length < 3){ er.textContent = "Informe o motivo da exclusão."; er.hidden = false; return; }
      const reg = {...a.inv, excluidoEm:nowISO(), excluidoPor:eu(), motivo:m};
      if (a.origem === "sobra"){ await D.up(s, {ativos:{invExcluidos:[...(cfg(s).invExcluidos || []), {codigo:a.codigo, descricao:a.descricao, ...reg}].slice(-200)}}); await apagarMuitos([a.id]); }
      else await upd(a, {inv:null, invHist:[...(a.invHist || []), reg].slice(-20), ...(a.nota === a.inv.nota ? {nota:null} : {}), ...(a.vidaRem === a.inv.vidaRem ? {vidaRem:null} : {}), ...(a.situacao === a.inv.situacao ? {situacao:null} : {})});
      close(); toast("Registro excluído"); renderView(); };
  }
  const RASC = "kt_inv_rascunho";
  const rascLer = () => { try{ const d = JSON.parse(localStorage.getItem(RASC) || "null"); return d && Date.now() - d.t < 30 * 60000 ? d : null; }catch(e){ return null; } };
  const rascLimpa = () => { try{ localStorage.removeItem(RASC); }catch(e){} };
  /* prepara a foto com uma única leitura da imagem: reduz, faz a miniatura e lê o código de barras, e libera a memória em seguida */
  async function prepFoto(f, max, lerCod){
    let bmp = null, c = null; try{
      bmp = await createImageBitmap(f); const k = Math.min(1, max / Math.max(bmp.width, bmp.height)); c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      try{ bmp.close(); }catch(e){} bmp = null;
      const blob = await new Promise(r => c.toBlob(b => r(b), "image/jpeg", .8)); if (!blob) throw new Error("sem imagem");
      let mini = ""; try{ const m = document.createElement("canvas"); m.width = 240; m.height = 180; const g = m.getContext("2d"), kk = Math.max(240 / c.width, 180 / c.height), dw = c.width * kk, dh = c.height * kk; g.fillStyle = "#fff"; g.fillRect(0, 0, 240, 180); g.drawImage(c, (240 - dw) / 2, (180 - dh) / 2, dw, dh); mini = m.toDataURL("image/jpeg", .72); m.width = m.height = 0; }catch(e){}
      let cod = ""; if (lerCod && "BarcodeDetector" in window){ try{ const r = await new BarcodeDetector().detect(c); cod = r[0]?.rawValue ? String(r[0].rawValue) : ""; }catch(e){} }
      c.width = c.height = 0; return {blob, mini, cod};
    }catch(e){ try{ bmp && bmp.close(); }catch(x){} if (c) c.width = c.height = 0; return {blob:f, mini:"", cod:""}; } }
  function registrar(s, cod0, id0, R0){
    const ed = D.ed(); if (!ed) return; let fotos = R0?.fotos ? {...R0.fotos} : {}, gps = null; const pend = new Set();
    /* local do registro (evidência): só com a autorização do aparelho; sem ela, o registro segue normalmente */
    try{ navigator.geolocation?.getCurrentPosition(g => { gps = {lat:+g.coords.latitude.toFixed(6), lng:+g.coords.longitude.toFixed(6), prec:Math.round(g.coords.accuracy || 0)}; const e = $("#iv-gps"); if (e) e.textContent = `Local registrado (precisão de ${gps.prec} m).`; }, () => {}, {enableHighAccuracy:true, timeout:8000, maximumAge:60000}); }catch(e){}
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">Inventário físico</div><h2>${id0 ? "Editar registro" : "Registrar bem"}</h2></div><button type="button" class="x" data-x aria-label="Fechar">×</button></div>
      <form class="sheet-b" id="iv" style="display:flex;flex-direction:column;gap:12px" novalidate>
        <div class="form"><div class="fld full"><label for="iv-c">Código da plaqueta (barras ou QR)</label><div style="display:flex;gap:8px"><input id="iv-c" value="${esc(cod0 || "")}" autocomplete="off" style="flex:1"><button type="button" class="btn" id="iv-ler">Ler código</button></div></div></div>
        <div id="iv-bem" class="sub" style="margin:0"></div>
        <div class="form"><div class="fld"><label>Foto do bem</label><div style="display:flex;gap:6px;flex-wrap:wrap"><label class="btn sm primary">Tirar foto<input type="file" id="iv-f1" accept="image/*" capture="environment" hidden></label><label class="btn sm">Enviar foto já tirada<input type="file" id="iv-f1b" accept="image/*" hidden></label></div><span id="iv-f1s" class="sub" style="font-size:12px"></span><span id="iv-f1p"></span></div>
          <div class="fld"><label>Foto da plaqueta</label><div style="display:flex;gap:6px;flex-wrap:wrap"><label class="btn sm primary">Tirar foto<input type="file" id="iv-f2" accept="image/*" capture="environment" hidden></label><label class="btn sm">Enviar foto já tirada<input type="file" id="iv-f2b" accept="image/*" hidden></label></div><span id="iv-f2s" class="sub" style="font-size:12px"></span><span id="iv-f2p"></span></div></div>
        <div><div class="sub" style="margin:0 0 6px">Estado de conservação</div><div style="display:flex;gap:6px;flex-wrap:wrap">${NOTAS.map(([v, l]) => `<button type="button" class="fbtn" data-in="${v}" aria-pressed="false" style="min-height:44px">${v} · ${l}</button>`).join("")}</div></div>
        <div class="form"><div class="fld"><label for="iv-vr" id="iv-vrl">Nova vida útil remanescente, apurada pelo consultor (anos)</label><input id="iv-vr" inputmode="decimal" style="color:#E8B923;font-weight:700"><span class="sub" style="font-size:11px">Apurada pelo consultor com os responsáveis pelo controle e pela manutenção dos ativos da empresa.</span></div><div class="fld"><label for="iv-s">Situação</label><select id="iv-s">${SIT.filter(x => x !== "Não localizado").map(x => `<option>${x}</option>`).join("")}</select></div>
          <div class="fld"><label for="iv-l">Local</label><input id="iv-l"></div><div class="fld"><label for="iv-d">Descrição (se não estiver no CIB)</label><input id="iv-d"></div><div class="fld full"><label for="iv-o">Observação</label><input id="iv-o"></div></div>
        <div class="sub" id="iv-gps" style="margin:0;font-size:11.5px">O local e a hora do registro ficam gravados como evidência, se o aparelho autorizar a localização.</div>
        <p class="err" id="iv-err" hidden></p><div style="display:flex;justify-content:flex-end;gap:8px"><button type="button" class="btn ghost" data-x>Fechar</button><button type="submit" class="btn primary">Salvar e próximo</button></div></form>`);
    let nota = null; $$("[data-in]").forEach(b => b.onclick = () => { nota = +b.dataset.in; $$("[data-in]").forEach(x => x.setAttribute("aria-pressed", String(+x.dataset.in === nota))); });
    const ant = id0 ? bens(s).find(x => x.id === id0) : null;
    const acha = () => { const c = $("#iv-c").value.trim().toLowerCase(), a = c ? ((ant && String(ant.codigo).toLowerCase() === c ? ant : null) || bens(s).find(x => String(x.codigo).toLowerCase() === c)) : null;
      const vr = a ? vidaRemSis(s, a) : null, zero = a && vr != null && vr <= 0, li = (r, v) => v ? `<div style="display:flex;justify-content:space-between;gap:10px;padding:2px 0;border-top:1px solid var(--line-2)"><span>${r}</span><span style="text-align:right;color:var(--ink,inherit)">${v}</span></div>` : "";
      $("#iv-bem").innerHTML = !c ? "" : a ? `<div style="border:1px solid var(--line-2);border-radius:10px;padding:8px 10px;font-size:12.5px"><b style="font-size:14px;color:var(--ink,inherit)">${esc(a.descricao)}</b>${a.inv?.em ? ` <b style="color:var(--warn)">· já inventariado em ${dBR(a.inv.em)}</b>` : ""}
        ${li("Código (plaqueta)", `<span class="mono">${esc(a.codigo)}</span>`)}${li("Tipo de produto (conta)", esc(descSint(a)) + (a.conta ? ` · <span class="mono">${esc(a.conta)}</span>` : ""))}${li("Quantidade", a.qtd != null ? String(a.qtd) : "")}${a.baixa ? li("Baixa no CIB", `<b style="color:var(--bad)">${a.baixa === "sem data" ? "quantidade zero" : aqTxt({aquisicao:a.baixa})}</b>`) : ""}${li("Marca, modelo e série", esc([a.marca, a.serie].filter(Boolean).join(" · ")))}${li("Local no CIB", esc(a.local || ""))}${li("Data de aquisição", a.aquisicao ? aqTxt(a) : "não informada no CIB")}
        ${li("Valor original", "R$ " + vOrig(a).toLocaleString("pt-BR", {minimumFractionDigits:2, maximumFractionDigits:2}))}${li("Depreciação acumulada", "R$ " + Math.abs(n(a.deprAcum) || 0).toLocaleString("pt-BR", {minimumFractionDigits:2, maximumFractionDigits:2}))}${li("Valor contábil líquido", "R$ " + (n(a.vlContabil) || 0).toLocaleString("pt-BR", {minimumFractionDigits:2, maximumFractionDigits:2}))}
        ${li("Vida útil (anos)", String(n(a.vidaTotal) || n(a.vidaUtil) || refBem(a).vida) + (n(a.vidaTotal) || n(a.vidaUtil) ? "" : " (padrão do grupo)"))}${li("Vida útil remanescente apurada pelo sistema", vr == null ? "sem data de aquisição para apurar" : `<b style="color:${zero ? "var(--bad)" : "inherit"}">${vr.toLocaleString("pt-BR")} anos</b>`)}
        ${zero ? `<div style="color:var(--bad);font-weight:700;padding-top:4px">Vida remanescente apurada igual a zero: informe obrigatoriamente a vida útil remanescente observada no local.</div>` : ""}</div>` : `<span style="color:var(--warn,#F2C14E)">Código fora do CIB: será registrado como sobra.</span>`;
      const lv = $("#iv-vrl"); if (lv) lv.textContent = zero ? "Nova vida útil remanescente, apurada pelo consultor (anos) · obrigatória" : "Nova vida útil remanescente, apurada pelo consultor (anos)"; $("#iv-vr").placeholder = a && vr != null && !zero ? `apurada: ${vr.toLocaleString("pt-BR")}` : ""; $("#iv-vr").dataset.obr = zero ? "1" : "";
      if (a && !$("#iv-l").value) $("#iv-l").value = a.local || ""; return a; };
    { const sc = $("#scrim"); if (sc) sc.addEventListener("click", e => { if (e.target.id === "scrim") e.stopImmediatePropagation(); }, true); $$("#layer [data-x]").forEach(b => b.addEventListener("click", rascLimpa, true)); }
    const rasc = () => { try{ if (!$("#iv")) return; localStorage.setItem(RASC, JSON.stringify({t:Date.now(), sid:s.id, id0:id0 || "", cod:$("#iv-c").value.trim(), nota, vr:$("#iv-vr").value, sit:$("#iv-s").value, local:$("#iv-l").value, obs:$("#iv-o").value, desc:$("#iv-d")?.value || "", fotos})); }catch(e){} };
    $("#iv-c").oninput = () => { acha(); rasc(); }; acha();
    if (ant?.inv){ const I = ant.inv; $("#iv-c").readOnly = true; const bl = $("#iv-ler"); if (bl) bl.hidden = true; nota = I.nota || null; $$("[data-in]").forEach(x => x.setAttribute("aria-pressed", String(+x.dataset.in === nota)));
      $("#iv-vr").value = I.vidaRem ?? ""; if (I.situacao) $("#iv-s").value = I.situacao; $("#iv-l").value = I.local || ""; $("#iv-o").value = I.obs || ""; if (ant.origem === "sobra") $("#iv-d").value = ant.descricao || "";
      if (I.foto) $("#iv-f1s").textContent = "Foto já anexada (tire outra para trocar)"; if (I.fotoPlaq) $("#iv-f2s").textContent = "Foto já anexada (tire outra para trocar)";
      const sb = $("#iv button[type=submit]"); if (sb) sb.textContent = "Salvar correção"; }
    if (R0){ nota = R0.nota || nota; $$("[data-in]").forEach(x => x.setAttribute("aria-pressed", String(+x.dataset.in === nota))); if (R0.vr) $("#iv-vr").value = R0.vr; if (R0.sit) $("#iv-s").value = R0.sit; if (R0.local) $("#iv-l").value = R0.local; if (R0.obs) $("#iv-o").value = R0.obs; if (R0.desc && $("#iv-d")) $("#iv-d").value = R0.desc;
      [["foto", "#iv-f1"], ["fotoPlaq", "#iv-f2"]].forEach(([k, q]) => { const f = fotos[k]; if (!f) return; $(q + "s").textContent = f.url ? "Foto já enviada e guardada" : "Miniatura guardada; envie a foto de novo"; if (f.mini) $(q + "p").innerHTML = `<img src="${f.mini}" alt="" style="width:120px;height:90px;object-fit:cover;border-radius:8px;border:1px solid var(--line-2);margin-top:4px">`; }); }
    $("#iv").addEventListener("input", rasc); $("#iv").addEventListener("change", rasc); $$("[data-in]").forEach(x => x.addEventListener("click", () => setTimeout(rasc, 0))); $$("#iv label.btn").forEach(l => l.addEventListener("click", rasc));
    $("#iv-ler").onclick = () => leitor(c => { close(); registrar(s, c); });
    const foto = (inp, k, lab) => { $(inp).onchange = () => { const f = $(inp).files[0]; if (!f) return; const job = (async () => { $(lab).textContent = "Preparando a foto…"; rasc();
        const P = await prepFoto(f, Store.db ? 1280 : 800, k === "fotoPlaq"), b = P.blob, mini = P.mini; try{ $(inp).value = ""; }catch(e){}
        const pv = $(lab.replace(/s$/, "p")); if (pv && mini) pv.innerHTML = `<img src="${mini}" alt="" style="width:120px;height:90px;object-fit:cover;border-radius:8px;border:1px solid var(--line-2);margin-top:4px">`;
        if (mini){ fotos[k] = {url:null, mini, pendente:true}; rasc(); } if ($(lab)) $(lab).textContent = "Enviando a foto… pode continuar preenchendo.";
        let up = null, erro = ""; for (let t = 0; t < 3 && !up; t++){ try{ up = await Store.upload(b, {sup:s.id, tipo:"inventário físico do imobilizado", nome:`${k === "foto" ? "bem" : "plaqueta"}_${String($("#iv-c")?.value || "sem_codigo").replace(/[^\w.-]+/g, "_").slice(0, 40)}.jpg`}); }catch(e){ erro = /unauthorized|permission/i.test(e.code || e.message || "") ? "sem permissão para gravar arquivos nesta base" : /quota|billing/i.test(e.code || e.message || "") ? "o armazenamento do projeto está sem espaço ou sem faturamento ativo" : "falha de rede"; await new Promise(r => setTimeout(r, 1200)); } }
        if (!up){ if ($(lab)) $(lab).innerHTML = `<b style="color:var(--bad)">A foto não subiu para o sistema (${erro}).</b> ${mini ? "Ficou guardada só a miniatura; envie de novo." : "Tente de novo."}`; return; }
        fotos[k] = {url:up.url, assetId:up.assetId || null}; if (mini) fotos[k].mini = mini; if (P.cod) fotos.codLido = P.cod; rasc(); if (!$(lab)) return; $(lab).textContent = Store.db ? "Foto enviada e guardada no sistema" : "Foto anexada";
        if (P.cod){ if (!$("#iv-c").value.trim()){ $("#iv-c").value = P.cod; acha(); rasc(); $(lab).textContent += " · código lido da foto"; } else if ($("#iv-c").value.trim().toLowerCase() !== P.cod.toLowerCase()) $(lab).innerHTML = `Foto enviada · <b style="color:var(--warn)">o código da foto (${esc(P.cod)}) é diferente do digitado</b>`; else $(lab).textContent += " · código confere com a foto"; }
      })().catch(e => { console.error(e); if ($(lab)) $(lab).textContent = "Falha no envio; tente de novo."; }); pend.add(job); job.finally(() => pend.delete(job)); }; };
    foto("#iv-f1", "foto", "#iv-f1s"); foto("#iv-f2", "fotoPlaq", "#iv-f2s"); foto("#iv-f1b", "foto", "#iv-f1s"); foto("#iv-f2b", "fotoPlaq", "#iv-f2s");
    $("#iv").onsubmit = async e => { e.preventDefault(); const c = $("#iv-c").value.trim(), er = $("#iv-err"); if (!c){ er.textContent = "Informe ou leia o código."; er.hidden = false; return; }
      if (!nota){ er.textContent = "Dê a nota de 1 a 5."; er.hidden = false; return; }
      const a0 = acha(); if ($("#iv-vr").dataset.obr === "1" && !(n($("#iv-vr").value) > 0)){ er.textContent = "A vida útil remanescente apurada pelo sistema é zero: informe a vida remanescente observada no local (em anos, maior que zero)."; er.hidden = false; $("#iv-vr").focus(); return; }
      if (pend.size){ const sb = $("#iv button[type=submit]"), tx = sb?.textContent; if (sb){ sb.disabled = true; sb.textContent = "Aguardando o envio das fotos…"; } await Promise.all([...pend]); if (sb){ sb.disabled = false; sb.textContent = tx; } }
      const a = a0, inv = {em:nowISO(), por:eu(), nota, vidaRemSis:a0 ? vidaRemSis(s, a0) : null, vidaRem:$("#iv-vr").value.trim() === "" ? null : n($("#iv-vr").value), situacao:$("#iv-s").value, local:$("#iv-l").value.trim(), obs:$("#iv-o").value.trim(), ...fotos, ...(gps ? {gps} : {})};
      if (ant?.inv){ const I = ant.inv, novo = {...I, ...inv, em:I.em, por:I.por, foto:fotos.foto || I.foto, fotoPlaq:fotos.fotoPlaq || I.fotoPlaq, gps:I.gps || inv.gps, editadoEm:nowISO(), editadoPor:eu()}; Object.keys(novo).forEach(k => novo[k] === undefined && delete novo[k]);
        await upd(ant, {inv:novo, invHist:[...(ant.invHist || []), {...I, substituidoEm:nowISO(), substituidoPor:eu()}].slice(-20), nota, situacao:inv.situacao, vidaRem:inv.vidaRem, ...(ant.origem === "sobra" && $("#iv-d").value.trim() ? {descricao:$("#iv-d").value.trim()} : {})});
        rascLimpa(); close(); toast("Registro corrigido"); renderView(); return; }
      if (a) await upd(a, {inv, nota:a.nota || nota, situacao:a.situacao || inv.situacao, vidaRem:a.vidaRem ?? inv.vidaRem});
      else await save(Store.set("ativos", "at" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), {alvoId:s.id, origem:"sobra", codigo:c, descricao:$("#iv-d").value.trim() || "Bem sem cadastro no CIB", grupo:"", local:inv.local, custo:0, vlContabil:0, inv, criadoEm:nowISO()}));
      rascLimpa(); close(); toast(a ? "Bem inventariado" : "Sobra registrada"); registrar(s, ""); };
  }
  /* retoma o registro que estava aberto quando o navegador recarregou a página (comum no celular ao voltar da câmera) */
  function retomarRasc(){ const d = rascLer(); if (!d || !d.sid || !(d.cod || d.fotos?.foto || d.fotos?.fotoPlaq)) return; let n0 = 0;
    const tm = setInterval(() => { if (++n0 > 40) return clearInterval(tm); try{ const sup = typeof supById === "function" && supById(d.sid); if (!sup || !(S.ativos || []).some(a => a.alvoId === d.sid) || !D.ed()) return; clearInterval(tm); if ($("#layer")?.innerHTML) return;
        S.ddSel = d.sid; S.atTab = "inv"; const go = document.querySelector('[data-go="ativos"]'); if (go) go.click();
        setTimeout(() => { try{ registrar(supById(d.sid), d.cod || "", d.id0 || "", d); toast("Registro do inventário retomado: os dados e as fotos já enviadas foram mantidos"); }catch(e){ console.error(e); } }, 900); }catch(e){} }, 1000); }
  if (typeof window !== "undefined") setTimeout(retomarRasc, 1500);
  { const __fim = 0;
  }

  /* ---------------- pasta ---------------- */
  (() => { const nav = $("nav.tabs"), v = nav && $("[data-go=valuation]", nav); if (!v) return;
    v.insertAdjacentHTML("afterend", `<button type="button" data-go="ativos"><svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="1.5"/><path d="M8 7V4h8v3M7 12h4M7 16h7"/></svg>Avaliação de ativos</button>`);
    $("#v-valuation").insertAdjacentHTML("afterend", `<section class="view" id="v-ativos" data-view="ativos" hidden><div class="pad" id="ativos"></div></section>`); })();
  EXT_VIEWS.ativos = function(){
    const host = $("#ativos"); if (!host) return; S.atTab = S.atTab || "base";
    const s = D.alvoSel(), sd = D.lado(s, D.pick, ["com bens importados", "pendências"]), abas = [...ABAS, ...(window.KT_ATV_ABAS || [])];
    const h = D.cab("Avaliação de ativos", "Avaliação de ativos", "Valor justo dos bens para o PPA (mais e menos-valia), inventário físico com código de barras e fotos, revisão da vida útil e do valor residual, e imóveis.");
    const tabs = `<div class="dd-tabs">${abas.map(([k2, l]) => `<button type="button" class="fbtn" data-at="${k2}" aria-pressed="${S.atTab === k2}" style="display:inline-flex;gap:6px;align-items:center${k2 === "inv" ? `;border-color:${OURO};color:${S.atTab === k2 ? "#1a1400" : OURO}${S.atTab === k2 ? `;background:${OURO}` : ""}` : ""}">${ICOABA[k2] ? ico(ICO[ICOABA[k2]], k2 === "inv" ? (S.atTab === k2 ? "#1a1400" : OURO) : "currentColor", 16) : ""}${l}</button>`).join("")}</div>`;
    const ext = (window.KT_ATV_ABAS || []).find(x => x[0] === S.atTab);
    const antiga = s && D.ed() && baseAntiga(s) ? `<div class="card" style="border:2px solid var(--bad);display:flex;flex-direction:column;gap:8px"><b style="color:var(--bad)">A base de bens deste target está sem a descrição detalhada de cada ativo</b><p class="sub" style="margin:0;font-size:12.5px">Ela foi lida por uma versão anterior: os ${bens(s).length.toLocaleString("pt-BR")} bens estão só com o nome da conta, e a amostra, o inventário e a mais ou menos-valia ficam errados. Envie de novo a planilha do controle individual de bens (posição analítica do ativo): o sistema apaga a base antiga, lê a descrição detalhada, os valores e as datas, refaz a amostra e calcula o valor justo preliminar.</p><div><label class="btn sm primary">Reenviar a planilha e refazer a base<input type="file" id="at-reler" accept=".xlsx,.xlsm,.ods,.csv,.txt" hidden></label></div></div>` : "";
    const corpo = !s ? `<div class="empty">Cadastre o target (ou o cliente do trabalho avulso) na Base inicial.</div>` : ext ? ext[2].html(s) : S.atTab === "vj" ? vVJ(s) : S.atTab === "inv" ? vInv(s) : S.atTab === "depr" ? vDepr(s) : vBase(s);
    host.innerHTML = h + tabs + `<div class="dd-split" style="margin-top:14px">${sd.html}<div style="display:flex;flex-direction:column;gap:14px;min-width:0">${s ? painel(s) : ""}${antiga}${corpo}</div></div>`;
    $$("[data-cfr]", host).forEach(b => b.onclick = () => s && emitirConf(s, b.dataset.cfr));
    sd.bind(host); $$("[data-at]", host).forEach(b => b.onclick = () => { S.atTab = b.dataset.at; renderView(); }); if (!s) return;
    if (ext){ ext[2].bind?.(host, s); return; }
    const err = m => { const e = $("#at-err", host); if (e){ e.textContent = m; e.hidden = false; } else toast(m); };
    $$("[data-atno]", host).forEach(no => no.onclick = e => { e.preventDefault(); toast("Perfil de leitura: peça a um sócio para liberar a edição em Usuários"); });
    const cmp = $("#at-cmp", host); if (cmp) cmp.ontoggle = () => { S.atCmp = cmp.open; };
    const amb = $("#at-amb", host); if (amb) amb.onchange = async () => { await D.up(s, {ativos:{amostraBase:amb.value}}); const q = await selecionar80(supById(s.id) || s); toast(`Amostra refeita: ${q} bens`); renderView(); };
    const dt = $("#at-det", host); if (dt) dt.ontoggle = () => { S.atLista = dt.open; };
    const dbl = $("#at-dbl", host); if (dbl) dbl.onchange = () => { clearTimeout(window.__ktDtL); window.__ktDtL = setTimeout(() => { if (dbl.isConnected && dbl.value !== (cfg(supById(s.id) || s).dataBaseLaudo || "")) D.up(s, {ativos:{dataBaseLaudo:dbl.value}}); }, 1500); }; /* espera a pessoa terminar de digitar dia, mês e ano */
    $$("[data-esc]", host).forEach(c => c.onchange = async () => { const s1 = supById(s.id) || s, C1 = cfg(s1), t = c.dataset.esc, fora = new Set(Array.isArray(C1.foraEscopo) ? C1.foraEscopo : FORA_PADRAO), den = new Set(Array.isArray(C1.noEscopo) ? C1.noEscopo : []);
      if (c.checked){ fora.delete(t); den.add(t); } else { fora.add(t); den.delete(t); }
      await D.up(s1, {ativos:{foraEscopo:[...fora], noEscopo:[...den]}}); const q = await selecionar80(supById(s.id) || s); toast(`Escopo atualizado · amostra refeita: ${q} bens (${pc(cobertura(supById(s.id) || s).pct, 1)} do valor no escopo)`); renderView(); });
    $$("[data-todos]", host).forEach(c => c.onchange = async () => { const s1 = supById(s.id) || s, R0 = resumoAmostra(s1).R, T = new Set(todosDe(s1) || R0.filter(o => o.todos).map(o => o.g)); if (c.checked) T.add(c.dataset.todos); else T.delete(c.dataset.todos);
      await D.up(s1, {ativos:{todosTipo:[...T]}}); const q = await selecionar80(supById(s.id) || s); toast(`Amostra refeita: ${q} bens`); renderView(); });
    const cba = $("#at-cobam", host); if (cba) cba.onchange = async () => { await D.up(supById(s.id) || s, {ativos:{cobertura:+cba.value || 80}}); const q = await selecionar80(supById(s.id) || s); toast(`Amostra refeita com ${cba.value}%: ${q} bens`); renderView(); };
    $$("[data-mais]", host).forEach(b => b.onclick = async () => { b.disabled = true; const q = await amostraExtra(supById(s.id) || s, +b.dataset.mais); toast(q ? `${q} bens adicionados à amostra (${pc(cobertura(supById(s.id) || s).pct, 1)} do valor)` : "Todos os bens com inventário físico já estão na amostra"); renderView(); });
    const tex = $("#at-tiraex", host); if (tex) tex.onclick = async () => { const q = await tirarExtras(supById(s.id) || s); toast(`${q} amostras adicionais retiradas (as já inventariadas ficam)`); renderView(); };
    const sb80 = $("#at-sel80", host); if (sb80) sb80.onclick = async () => { sb80.disabled = true; const q = await selecionar80(supById(s.id) || s); toast(`Amostra selecionada: ${q} bens (${pc(cobertura(supById(s.id) || s).pct, 1)} do valor)`); renderView(); };
    const ls = $("#at-lista", host); if (ls) ls.onclick = () => { const A = bens(s).filter(a => a.amostra).sort((a, b) => baseValor(s, b) - baseValor(s, a)), q = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
      const csv = "﻿" + [["Ordem", "Código ou plaqueta", "Descrição do bem", "Tipo de produto (conta)", "Grupo", "Quantidade", "Data de aquisição", "Vida útil remanescente apurada pelo sistema (anos)", "Vida útil remanescente apurada pelo consultor (anos)", "Local", "Marca e modelo", "Série", "Custo (R$)", "Depreciação acumulada (R$)", "Valor contábil líquido (R$)", "Localizado (S/N)", "Estado (1 a 5)", "Vida remanescente (anos)", "Observações"], ...A.map((a, i) => [i + 1, a.codigo, a.descricao, descSint(a), grupoBem(a), a.qtd ?? "", aqTxt(a), vrTxt(s, a), vrCons(a) ?? "", a.local, a.marca, a.serie, String(n(a.custo) || 0).replace(".", ","), String(Math.abs(n(a.deprAcum) || 0)).replace(".", ","), String(n(a.vlContabil) || 0).replace(".", ","), "", "", "", ""])].map(r => r.map(q).join(";")).join("\r\n");
      const nome = `Kinsey_lista_contagem_${String(s.mandato?.codinome || s.nome || "ativos").replace(/[^\w]+/g, "_")}.csv`;
      if (typeof rptSave === "function") rptSave(new TextEncoder().encode(csv), nome, "text/csv"); else { const u = URL.createObjectURL(new Blob([csv], {type:"text/csv"})), l = document.createElement("a"); l.href = u; l.download = nome; l.click(); } };
    const lau = $("#at-laudo", host); if (lau) lau.onchange = async () => { const f = lau.files[0]; if (!f) return; S.atErr = "";
      try{ if (!window.KT_ATVL) throw new Error("importação de laudo indisponível");
        const db = ($("#at-dbl", host).value || cfg(s).dataBaseLaudo || ""); if (!db) throw new Error("informe a data-base do laudo antes de importar");
        if (!(cfg(s).dataBaseCib || cfg(s).dataBase)) throw new Error("informe a data-base do CIB e importe o CIB antes do laudo");
        toast("Lendo " + f.name + "…"); const {L, aba} = await KT_ATVL.lerArquivo(f); if (!L.length) throw new Error("nenhum bem com valor ou vida útil encontrado no arquivo");
        const r = await KT_ATVL.aplicar(supById(s.id) || s, L, "laudo", {arquivo:f.name, aba, dataBase:db});
        const qa = await autoAmostra(s.id); toast(`Laudo importado: ${r.linhas} bens, ${r.ligados} ligados ao CIB${r.semPar ? `, ${r.semPar} sem par` : ""}${qa ? ` · amostra: ${qa} bens` : ""}`); renderView(); }
      catch(e){ console.error(e); S.atErr = `Laudo (${f.name}): ${e.message || "não foi possível ler"}.`; S.atErrSup = s.id; err(S.atErr); }
      finally{ try{ lau.value = ""; }catch(e){} } };
    ["#at-ide", "#at-iat"].forEach(q => { const e = $(q, host); if (e) e.onchange = () => { clearTimeout(window.__ktInsp); window.__ktInsp = setTimeout(() => { const a = document.querySelector("#at-ide"), b = document.querySelector("#at-iat"); if (!a || !b) return; const C1 = cfg(supById(s.id) || s);
      if (a.value !== (C1.inspDe || "") || b.value !== (C1.inspAte || "")) D.up(s, {ativos:{inspDe:a.value, inspAte:b.value}}); }, 2500); }; }); /* grava as duas datas juntas, depois que a pessoa termina de digitar */
    const L0 = r => r.avisos?.length ? ` · ${r.avisos.length} aviso(s) de leitura no passo 5` : "";
    const cib = $("#at-cib", host); if (cib) cib.onchange = async () => { const fl = cib.files[0]; if (!fl) return; const nome = fl.name || "", eb = $("#at-err", host); if (eb) eb.hidden = true; S.atErr = "";
      try{ toast("Lendo " + nome + "…"); const r = await importarCIB(s, fl, ""); toast(`${r.n} bens importados do CIB${L0(r)}${r.qa ? ` · amostra de ${cfg(s).cobertura}% selecionada: ${r.qa} bens` : ""}`); estudoSilencioso(s); }
      catch(e){ console.error(e); const m = /permission|insufficient/i.test(e.message || e.code || "") ? "sem permissão para gravar os bens nesta base. Saia e entre de novo; se continuar, peça a um sócio para conferir o seu usuário" : (e.message || "não foi possível ler"); S.atErr = `CIB (${nome}): ${m}.`; S.atErrSup = s.id; err(S.atErr); }
      finally{ try{ cib.value = ""; }catch(e){} } }; /* permite escolher o mesmo arquivo de novo */
    const rl = $("#at-reler", host); if (rl) rl.onchange = async () => { const fl = rl.files[0]; if (!fl) return; const L = bens(s), nInv = L.filter(a => a.inv?.em).length;
      if (!confirm(`Apagar os ${L.length} bens gravados${nInv ? ` (inclusive ${nInv} registro(s) de inventário feitos sobre a base antiga)` : ""} e refazer a base com "${fl.name}"?`)){ rl.value = ""; return; }
      try{ toast("Lendo " + fl.name + "…"); const r = await importarCIB(supById(s.id) || s, fl, "", true); toast(`Base refeita: ${r.n} bens com a descrição detalhada${r.qa ? ` · amostra: ${r.qa} bens` : ""}`); estudoSilencioso(s); }
      catch(e){ console.error(e); S.atErr = `CIB (${fl.name}): ${e.message || "não foi possível ler"}. A base antiga foi mantida.`; S.atErrSup = s.id; err(S.atErr); } };
    const tb = $("#at-trazer", host); if (tb) tb.onclick = async () => { tb.disabled = true; tb.textContent = "Trazendo…"; S.atErr = "";
      try{ const r = await trazerBase(s); toast(r.msg); if (r.falhas.length){ S.atErr = r.falhas.join(" "); S.atErrSup = s.id; } }catch(e){ console.error(e); S.atErr = "Base inicial: " + (e.message || "não foi possível trazer os documentos") + "."; S.atErrSup = s.id; } renderView(); };
    $$("[data-dbt]", host).forEach(x => x.onchange = () => { (S.atDocTipo ||= {})[x.dataset.dbt] = x.value; renderView(); });
    const lp = $("#at-limpa", host); if (lp) lp.onclick = async () => { if (!confirm(`Apagar os ${bens(s).length} bens deste target?`)) return; await apagarMuitos(bens(s).map(a => a.id)); toast("Base apagada"); };
    const db = $("#at-db", host); if (db) db.onchange = () => { clearTimeout(window.__ktDtC); window.__ktDtC = setTimeout(() => { const C1 = cfg(supById(s.id) || s); if (db.isConnected && db.value !== (C1.dataBaseCib || C1.dataBase || "")) D.up(s, {ativos:{dataBase:db.value, dataBaseCib:db.value}}); }, 1500); };
    const cf = $("#at-cf", host); if (cf) cf.onsubmit = async e => { e.preventDefault(); const v = id => $("#" + id, host).value.trim();
      await D.up(s, {ativos:{baseAm:v("at-base") === "liquido" ? "liquido" : "original", cobertura:n(v("at-cob")) || 80, metodo:v("at-met"), residual:n(v("at-res")) ?? 10, obsoleto:n(v("at-obs")) ?? 30, intern:n(v("at-int")) || 0, ptax:{...(cfg(s).ptax || {}), USD:n(v("at-px-USD")) || null, EUR:n(v("at-px-EUR")) || null}}}); toast("Premissas salvas"); };
    const px = $("#at-ptax", host); if (px) px.onclick = async () => { px.disabled = true; const C = cfg(s), o = {...(C.ptax || {})}, ok = [];
      for (const m of ["USD", "EUR"]){ try{ const r = await buscarPtax(m, C.dataBase); o[m] = r.valor; ok.push(`${m} ${String(r.valor).replace(".", ",")} (${dBR(r.data)})`); }catch(e){} }
      if (ok.length){ o.fonte = `PTAX venda Banco Central: ${ok.join(" · ")}`; await D.up(s, {ativos:{ptax:o}}); toast("PTAX atualizada"); } else { px.disabled = false; toast("Não consegui consultar o Banco Central: informe a PTAX à mão."); } };
    const s80 = $("#at-80", host); if (s80) s80.onclick = async () => { const nn = await selecionar80(s); toast(`${nn} bens selecionados (${pc(cobertura(s).pct, 1)} do valor)`); };
    $$("[data-am]", host).forEach(c => c.onchange = () => upd((S.ativos || []).find(a => a.id === c.dataset.am), {amostra:c.checked}));
    $$("[data-av]", host).forEach(b => b.onclick = () => folha(s, (S.ativos || []).find(a => a.id === b.dataset.av)));
    const pp = $("#at-ppa", host); if (pp) pp.onclick = async () => { const R = resumo(s); if (R.T.pend && !confirm(`${R.T.pend} bem(ns) da amostra ainda sem valor justo. Levar mesmo assim?`)) return;
      await D.up(s, {pos:{ppa:{imob:+(R.mv / 1e6).toFixed(4), vidaImob:R.vidaPond ? +R.vidaPond.toFixed(1) : null, imobFonte:`Avaliação de ativos: ${R.A.length} bens, ${pc(R.cob.pct, 0)} do valor, mais ou menos-valia de ${mi(R.mv)} em ${new Date().toLocaleDateString("pt-BR")}`}}});
      toast(`Mais ou menos-valia de ${mi(R.mv)} levada ao PPA`); };
    [["#at-xl", excel], ["#at-xl2", excel], ["#at-xl3", excel], ["#at-ld", laudo], ["#at-ld2", laudo], ["#at-fotopdf", fotoPdf]].forEach(([id, f]) => { const b = $(id, host); if (b) b.onclick = () => f(s).catch(e => { console.error(e); toast("Não foi possível gerar o arquivo."); }); });
    const iv = $("#iv-novo", host); if (iv) iv.onclick = () => registrar(s, "");
    $$("details[data-passo]", host).forEach(d => d.querySelector("summary").addEventListener("click", () => setTimeout(() => { (S.atPassos = S.atPassos || {})[d.dataset.passo] = d.open; const t = d.querySelector(".at-seta"); if (t) t.textContent = d.open ? "recolher ▴" : "ver detalhes ▾"; }, 0)));
    { const dd = $("#at-dist", host); if (dd) dd.addEventListener("toggle", () => { S.atDist = dd.open; }); }
    $$("[data-ftipo]", host).forEach(b => b.onclick = () => { S.atFTipo = b.dataset.ftipo; renderView(); });
    $$("[data-ivr]", host).forEach(b => b.onclick = () => registrar(s, b.dataset.ivr));
    $$("[data-ived]", host).forEach(b => b.onclick = () => { const a = bens(s).find(x => x.id === b.dataset.ived); if (a) registrar(s, a.codigo, a.id); });
    $$("[data-ivex]", host).forEach(b => b.onclick = () => excluirInv(s, b.dataset.ivex));
    const fp = $("#at-folha", host); if (fp) fp.onclick = async () => { fp.disabled = true; try{ await folhaPdf(s); }catch(e){ console.error(e); toast("Não foi possível gerar a folha de contagem."); } fp.disabled = false; };
    const es = $("#at-estudo", host); if (es) es.onclick = async () => { es.disabled = true; es.textContent = "Consultando o IPCA no Banco Central…";
      try{ const r = await estudoAuto(s); toast(r.n ? `Estudo automático: ${r.n} bens com reposição estimada${r.sem ? ` · ${r.sem} sem data de aquisição ou custo` : ""}` : "Nenhum bem da amostra tem data de aquisição e custo no CIB"); }catch(e){ console.error(e); toast("Não consegui consultar o IPCA no Banco Central: tente de novo mais tarde."); } renderView(); };
    const vr = $("#at-vr", host); if (vr) vr.onsubmit = async e => { e.preventDefault(); const o = {}; $$("[data-vrp]", host).forEach(i => { const g = i.dataset.vrp; o[g] = {pct:n(i.value) || 0, desp:n($(`[data-vrd="${CSS.escape(g)}"]`, host).value) || 0}; }); await D.up(s, {ativos:{vr:o}}); toast("Valores residuais salvos"); };
  };
  /* campos de data: enquanto o ano está sendo digitado (0002, 0020, 0202) nada é gravado nem a tela é refeita; só a data completa vale */
  if (!window.__ktDataOk){ window.__ktDataOk = true; document.addEventListener("change", e => { const t = e.target; if (!t || t.type !== "date" || !t.value) return; const y = +String(t.value).slice(0, 4); if (y < 1900 || y > 2100) e.stopImmediatePropagation(); }, true); }
  window.KT_ATV = {balConfronto, posicaoDB, dataTrab, fotoPdf, amostraExtra, vOrig, fipePreco, tipoBem, vidaRemSis, resumoAmostra, selecionar80, grupoBem, estudoAuto, fatorIpca, folhaPdf, importarCIB, docsBase, trazerBase, daBase, tipoDocAtivo, dadosConf, confXlsx, confPdf, fonteAmostra, compararBens, autoAmostra, demonstrativo, deprLaudo, amostraInv, lerCIB, avaliar, resumo, inventario, novaDepr, selecionar80, cobertura, excel, laudo, gravarMuitos, bens, cfg, grupoRef, NOTAS};
})();
