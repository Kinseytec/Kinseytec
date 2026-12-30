/* ================= KINSEY CAPITAL · RESUMO DO SPA, DO MOU E DO CONTRATO DE FECHAMENTO =================
   Aba "SPA, MOU e fechamento" da Pós-aquisição. Para cada documento importado (Word ou PDF) o sistema lê e resume:
   valor negociado, valor pago, parcelas, atualização, earn-out, não concorrência, multas, compra de ativos, imóveis,
   honorários de consultores, contas a pagar da negociação, conta vinculada (escrow), contingências, dívida líquida e
   capital de giro de referência, datas (assinatura, fechamento, data-base) e obrigações do balanço de abertura.
   Cada campo guarda o trecho lido e pode ser corrigido pelo consultor. O resumo:
   - é confrontado com o balancete da data-base (dívida líquida, capital de giro, provisões, imobilizado, patrimônio) e com o valuation;
   - alimenta o preço do PPA (à vista, parcelas e earn-out) e entra no laudo de PPA e na base dos cálculos;
   - leva a lista de ativos adquiridos para a Avaliação de ativos, comparada com o controle individual de bens.
   Valores do contrato sempre em reais; na tela, resumo em R$ milhões. */
if (window.KT_DD) (() => {
  const D = KT_DD, {mi} = D, nrm = t => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const R2 = v => v == null || v === "" || !isFinite(v) ? "" : (+v).toLocaleString("pt-BR", {minimumFractionDigits:2, maximumFractionDigits:2});
  const pv = t => { t = String(t ?? "").replace(/[R$\s]/g, ""); if (!t) return null; const lc = t.lastIndexOf(","), x = parseFloat(lc > -1 ? t.replace(/\./g, "").replace(",", ".") : (t.match(/\./g) || []).length > 1 || /\.\d{3}$/.test(t) ? t.replace(/\./g, "") : t); return isFinite(x) ? x : null; };
  const dBR = iso => { const m = String(iso || "").match(/(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[3]}/${m[2]}/${m[1]}` : ""; };
  const dISO = t => { const m = String(t || "").match(/(\d{2})\/(\d{2})\/(\d{4})/); return m ? `${m[3]}-${m[2]}-${m[1]}` : (String(t || "").match(/\d{4}-\d{2}-\d{2}/) || [""])[0]; };
  const TIPOS = [["mou", "MOU, LOI ou term sheet"], ["spa", "SPA (compra e venda)"], ["fech", "Contrato ou termo de fechamento"]];

  /* campos do resumo: [chave, rótulo, tipo (m = R$, n = número, t = texto, d = data, s = sim/não), ajuda] */
  const CAMPOS = [
    ["negociado", "Valor negociado (preço total)", "m"], ["pct", "Participação adquirida (%)", "n"], ["pago", "Valor pago no fechamento (à vista)", "m"],
    ["parcelas", "Valor em parcelas (a prazo)", "m"], ["nParcelas", "Número de parcelas", "n"], ["periodo", "Periodicidade das parcelas", "t"], ["atualizacao", "Atualização das parcelas (índice e juros)", "t"],
    ["earnout", "Earn-out (valor máximo)", "m"], ["eoCond", "Earn-out: métrica, metas e prazo", "t"],
    ["ncAnos", "Não concorrência (anos)", "n"], ["ncTxt", "Não concorrência: alcance", "t"],
    ["multas", "Multas (valor)", "m"], ["multasTxt", "Multas: quando se aplicam", "t"],
    ["ativosCompra", "Compra de ativos (valor)", "m"], ["imoveis", "Foram adquiridos imóveis?", "s"], ["imoveisTxt", "Imóveis: quais", "t"],
    ["fees", "Honorários de consultores e assessores da transação", "m"], ["feesTxt", "Honorários: a quem e quem paga", "t"],
    ["contasPagar", "Contas a pagar pela dívida da negociação", "m"], ["escrow", "Conta vinculada (escrow) ou retenção", "m"], ["escrowTxt", "Escrow: prazo e liberação", "t"],
    ["contingencias", "Contingências apuradas no SPA ou MOU", "m"], ["contTxt", "Contingências: quais e quem responde", "t"],
    ["dlRef", "Dívida líquida de referência do contrato", "m"], ["ncgRef", "Capital de giro de referência do contrato", "m"],
    ["dataAss", "Data de assinatura", "d"], ["dataFech", "Data de fechamento", "d"], ["dataBase", "Data-base dos números (balanço de abertura)", "d"],
    ["balAbertura", "Balanço de abertura e ajuste de preço: obrigações", "t"], ["obs", "Observações do consultor", "t"]];
  const ROT = Object.fromEntries(CAMPOS.map(c => [c[0], c[1]])), TP = Object.fromEntries(CAMPOS.map(c => [c[0], c[2]]));
  const dados = s => { const o = s?.spa || {}; return {c:o.c || {}, tx:o.tx || {}, or:o.or || {}, ativos:o.ativos || [], docs:o.docs || []}; };

  /* ---------------- leitura do texto ---------------- */
  const RS = /R\$\s*([\d.]+(?:,\d{1,2})?)\s*(milh[oõ]es|milh[aã]o|mil\b|mi\b|MM\b)?/i;
  const dinheiro = z => { const m = String(z || "").match(RS); if (!m) return null; let v = pv(m[1]); if (v == null) return null; const u = nrm(m[2] || ""); if (/milh|^mi$|^mm$/.test(u)) v *= 1e6; else if (u === "mil") v *= 1e3; return v; };
  function ler(texto){
    const t = String(texto || "").replace(/[ \t]+/g, " "), plano = t.replace(/\s+/g, " "), fr = plano.split(/(?<=[.;])\s+(?=[A-ZÀ-Ú0-9(])/), o = {c:{}, tx:{}, ativos:[]};
    const acha = re => fr.find(f => re.test(f)) || "", corta = z => z.trim().slice(0, 320);
    const poe = (k, v, z) => { if (v == null || v === "" || o.c[k] != null) return; o.c[k] = v; if (z) o.tx[k] = corta(z); };
    const comValor = (k, re) => { const L = fr.filter(f => re.test(f)), z = L.find(f => RS.test(f)); if (z) poe(k, dinheiro(z), z); return z || L[0] || ""; };
    /* preço, à vista, parcelas e earn-out: mesmo leitor do PPA, quando disponível */
    let E = null; try{ E = window.KT_EO?.lerSPA ? KT_EO.lerSPA(plano) : null; }catch(e){}
    if (E){ if (E.preco) poe("negociado", E.preco, acha(/pre[cç]o (total|de aquisi|das (quotas|a[cç][oõ]es))|pre[cç]o[^.]{0,40}R\$/i)); if (E.avista != null && E.avista !== E.preco) poe("pago", E.avista, acha(/[àa] vista|no fechamento|na data de fechamento/i));
      if (E.nParc){ poe("nParcelas", E.nParc); poe("periodo", E.periodo || "anuais"); } if (E.eo) poe("earnout", E.eo); }
    if (o.c.negociado == null) comValor("negociado", /pre[cç]o|valor (total |global )?(da opera[cç][aã]o|da transa[cç][aã]o|de aquisi[cç][aã]o|do neg[oó]cio)/i);
    if (o.c.pago == null) comValor("pago", /[àa] vista|no ato|na data d[eo] fechamento|na assinatura|sinal/i);
    { const z = acha(/(\d{1,3})\s*(?:\([^)]{0,25}\)\s*)?parcelas/i); if (z){ const m = z.match(/(\d{1,3})\s*(?:\([^)]{0,25}\)\s*)?parcelas\s*(mensais|anuais|semestrais|trimestrais)?/i); poe("nParcelas", +m[1], z); if (m[2]) poe("periodo", m[2].toLowerCase());
        const v = z.match(/parcelas[^.;]{0,60}?R\$\s*([\d.]+(?:,\d{1,2})?)\s*(milh\w*|mil\b|mi\b)?\s*(cada)?/i); if (v){ let x = dinheiro("R$ " + v[1] + " " + (v[2] || "")); if (v[3] && x) x *= +m[1]; poe("parcelas", x, z); } } }
    if (o.c.parcelas == null && o.c.negociado && o.c.pago != null && (o.c.nParcelas || 0) > 0){ const r = o.c.negociado - o.c.pago - (o.c.earnout || 0); if (r > 0) poe("parcelas", r, "calculado: valor negociado menos o valor à vista e o earn-out"); }
    { const z = acha(/corrigid|atualiza[cç][aã]o monet[aá]ria|atualizad[oa]s? (pel|monetariamente)|acrescid[oa]s? de (juros|corre)|\bIPCA\b|\bCDI\b|\bSELIC\b|IGP-?M/i); if (z){ const ix = [...new Set((z.match(/IPCA|CDI|SELIC|IGP-?M|INPC|TR\b/gi) || []).map(x => x.toUpperCase()))], j = z.match(/(\d{1,2}(?:,\d+)?)\s*%\s*(?:\([^)]*\)\s*)?(?:ao|a\.)\s*(ano|m[eê]s|a\.|m\.)/i);
        poe("atualizacao", [ix.join(" + "), j ? `juros de ${j[1]}% ao ${/m/.test(j[2]) ? "mês" : "ano"}` : ""].filter(Boolean).join(", ") || "há cláusula de atualização (ver trecho)", z); } }
    { const z = acha(/earn.?out|parcela vari[aá]vel|pre[cç]o contingente|pre[cç]o adicional/i); if (z){ if (o.c.earnout == null) poe("earnout", dinheiro(z), z); const y = z.match(/(\d{1,2})\s*(?:\([^)]{0,20}\)\s*)?(exerc[ií]cios|anos)/i);
        poe("eoCond", [/ebitda/i.test(z) ? "métrica EBITDA" : /receita|faturamento/i.test(z) ? "métrica receita" : /lucro/i.test(z) ? "métrica lucro" : "", y ? `${y[1]} ${y[2]}` : ""].filter(Boolean).join(", ") || "ver trecho", z); } }
    { const z = acha(/n[aã]o.?(concorr[eê]ncia|competi[cç][aã]o)|non.?compete/i); if (z){ const y = z.match(/(\d{1,2})\s*(?:\([^)]{0,20}\)\s*)?anos/i); if (y) poe("ncAnos", +y[1], z); poe("ncTxt", /territ[oó]rio nacional|todo o brasil|no brasil/i.test(z) ? "território nacional" : "ver trecho", z); } }
    { const z = fr.filter(f => /\bmulta\b/i.test(f)), w = z.find(f => RS.test(f)) || z.find(f => /\d{1,3}(?:,\d+)?\s*%/.test(f)) || z[0]; if (w){ const v = dinheiro(w), p = w.match(/(\d{1,3}(?:,\d+)?)\s*%/); if (v != null) poe("multas", v, w); poe("multasTxt", p && v == null ? `multa de ${p[1]}%` + (/n[aã]o.?concorr/i.test(w) ? " na não concorrência" : /atraso|inadimpl/i.test(w) ? " por atraso" : "") : /n[aã]o.?concorr/i.test(w) ? "por descumprir a não concorrência" : /atraso|inadimpl/i.test(w) ? "por atraso no pagamento" : "ver trecho", w); } }
    comValor("ativosCompra", /(aquisi[cç][aã]o|compra|venda|transfer[eê]ncia|cess[aã]o) d[eo]s? (ativos|bens|m[aá]quinas|ve[ií]culos|equipamentos|estoques)/i);
    { const z = acha(/im[oó]ve(l|is)\b|matr[ií]cula n|terreno|galp[aã]o|registro de im[oó]veis/i); if (z){ const neg = /n[aã]o (inclu|abrang|compreend|faz(em)? parte)[^.]{0,60}im[oó]ve|exclu[ií]d[oa]s?[^.]{0,40}im[oó]ve/i.test(z); poe("imoveis", neg ? "nao" : "sim", z); const mt = z.match(/matr[ií]culas?\s*(?:n[ºo.]*\s*)?([\d.\s,e]+)/i); poe("imoveisTxt", neg ? "imóveis fora da operação" : mt ? `matrícula(s) ${mt[1].trim().slice(0, 60)}` : "ver trecho", z); } }
    { const z = comValor("fees", /(honor[aá]rios|comiss[aã]o|comiss[oõ]es|success fee|\bfee\b|remunera[cç][aã]o)[^.]{0,60}(assessor|consultor|intermedi|advogad|advisor|corretag)|(assessor|consultor|intermedi|advisor)[^.]{0,60}(honor[aá]rios|comiss|fee\b|remunera)/i); if (z) poe("feesTxt", /cada parte/i.test(z) ? "cada parte paga os seus assessores" : /vendedor/i.test(z) && !/comprador/i.test(z) ? "a cargo dos vendedores" : /comprador/i.test(z) && !/vendedor/i.test(z) ? "a cargo da compradora" : "ver trecho", z); }
    comValor("contasPagar", /saldo (devedor|remanescente|a pagar|do pre[cç]o)|contas? a pagar|valor remanescente|d[ií]vida (da|com a) (aquisi[cç][aã]o|negocia[cç][aã]o)/i);
    { const z = acha(/conta vinculada|escrow|reten[cç][aã]o|valor retido|parcela retida/i); if (z){ let v = dinheiro(z); const p = z.match(/(\d{1,2}(?:,\d+)?)\s*%/); if (v == null && p && o.c.negociado) v = o.c.negociado * parseFloat(p[1].replace(",", ".")) / 100; poe("escrow", v, z); const y = z.match(/(\d{1,3})\s*(?:\([^)]{0,20}\)\s*)?(anos|meses)/i); poe("escrowTxt", y ? `liberação em ${y[1]} ${y[2]}` : "ver trecho", z); } }
    { const reC = /conting[eê]ncia|passivos? (oculto|n[aã]o (contabilizad|revelad))|indeniza[cç][aã]o|perdas indeniz[aá]veis/i, semEsc = fr.filter(f => reC.test(f) && !/conta vinculada|escrow|reten[cç][aã]o|retid/i.test(f)), zc = semEsc.find(f => RS.test(f)); if (zc) poe("contingencias", dinheiro(zc), zc);
      const z = zc || semEsc[0] || comValor("contingencias", reC); if (z) poe("contTxt", /vendedor(es|a)? (responde|indeniza|ser[aã]o respons)/i.test(z) ? "vendedores respondem" : /trabalhist|tribut|fiscal|c[ií]vel|ambient/i.test(z) ? (z.match(/trabalhist\w*|tribut[aá]ri\w*|fiscal|fiscais|c[ií]ve(l|is)|ambienta(l|is)/gi) || []).slice(0, 4).join(", ").toLowerCase() : "ver trecho", z); }
    { const perto = (k, re) => { const z = fr.find(f => re.test(f)); if (!z) return; const m = z.match(re); poe(k, dinheiro(m[0]), z); };
      perto("dlRef", /(?:d[ií]vida l[ií]quida|endividamento l[ií]quido)[^.;R]{0,80}R\$\s*[\d.]+(?:,\d{1,2})?\s*(?:milh[oõ]es|milh[aã]o|mil\b|mi\b)?/i); perto("ncgRef", /capital de giro[^.;R]{0,80}R\$\s*[\d.]+(?:,\d{1,2})?\s*(?:milh[oõ]es|milh[aã]o|mil\b|mi\b)?/i); }
    { const reD = /\d{2}\/\d{2}\/\d{4}|\d{1,2} de [a-zç]+ de \d{4}/i, d = (re, k) => { const z = fr.find(f => re.test(f) && reD.test(f)); if (!z) return; const m = z.match(/(\d{2}\/\d{2}\/\d{4})/) || z.match(/(\d{1,2}) de (janeiro|fevereiro|mar[cç]o|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro) de (\d{4})/i); if (!m) return;
        const MES = {janeiro:1, fevereiro:2, marco:3, abril:4, maio:5, junho:6, julho:7, agosto:8, setembro:9, outubro:10, novembro:11, dezembro:12}; poe(k, m[3] ? `${m[3]}-${String(MES[nrm(m[2])]).padStart(2, "0")}-${String(m[1]).padStart(2, "0")}` : dISO(m[1]), z); };
      d(/data.?base/i, "dataBase"); d(/data d[eo] fechamento|fechamento (ocorrer|se dar)/i, "dataFech"); d(/assinad[oa] em|celebrad[oa] em|firmad[oa] em|data de assinatura/i, "dataAss"); }
    { const z = acha(/balan[cç]o de (abertura|fechamento)|balan[cç]o especial|balan[cç]o de refer[eê]ncia|ajuste d[eo] pre[cç]o/i); if (z){ const y = z.match(/(\d{1,3})\s*(?:\([^)]{0,20}\)\s*)?dias/i); poe("balAbertura", [/ajuste d[eo] pre[cç]o/i.test(z) ? "há ajuste de preço" : "", y ? `prazo de ${y[1]} dias` : "", /auditad/i.test(z) ? "balanço auditado" : ""].filter(Boolean).join(", ") || "ver trecho", z); } }
    { const z = acha(/(\d{1,3}(?:,\d+)?)\s*%\s*(?:\([^)]*\)\s*)?d[aeo]s? (quotas|a[cç][oõ]es|capital social|participa[cç][aã]o)/i); if (z){ const m = z.match(/(\d{1,3}(?:,\d+)?)\s*%/); poe("pct", parseFloat(m[1].replace(",", ".")), z); } }
    /* ativos adquiridos: linhas com placa, chassi ou ano e valor */
    String(texto || "").split(/\n+/).map(l => l.replace(/\s+/g, " ").trim()).filter(l => l.length > 12 && l.length < 400).forEach(l => {
      const placa = (l.match(/\b([A-Z]{3}-?\d[A-Z0-9]\d{2})\b/) || [])[1], veic = /ve[ií]culo|caminh[aã]o|carreta|autom[oó]vel|utilit[aá]rio|empilhadeira|trator|[oô]nibus|motocicleta|placa|chassi|renavam/i.test(l), maq = /m[aá]quina|equipamento|linha de produ[cç][aã]o|silo|caldeira|compressor|gerador/i.test(l);
      if (!(placa || ((veic || maq) && RS.test(l)))) return; const ano = (l.match(/\b((?:19|20)\d{2})(?:\/(?:19|20)?\d{2})?\b/) || [])[1], q = (l.match(/(\d{1,4})\s*(?:\([^)]{0,20}\)\s*)?(unidades?|ve[ií]culos|m[aá]quinas|equipamentos)/i) || [])[1];
      o.ativos.push({desc:l.replace(RS, "").replace(/\s+/g, " ").trim().slice(0, 140), tipo:veic || placa ? "Veículos" : "Máquinas e equipamentos", qtd:q ? +q : 1, valor:dinheiro(l), ano:ano ? +ano : null, placa:placa || ""}); });
    o.ativos = o.ativos.slice(0, 200);
    return o;
  }
  async function textoDe(f){
    if (window.KT_OPDOC?.lerArquivo){ try{ const P = await KT_OPDOC.lerArquivo(f); if (P && P.length) return P.join("\n"); }catch(e){} }
    try{ if (typeof DOCAN !== "undefined" && DOCAN.texto){ const t = await DOCAN.texto(f, f.name); if (t) return t; } }catch(e){}
    try{ if (window.KT_AUTO?.texto) return await KT_AUTO.texto(f); }catch(e){} return "";
  }
  /* o documento mais forte prevalece: fechamento > SPA > MOU; o que o consultor digitou nunca é trocado */
  const FORCA = {mou:1, spa:2, fech:3};
  /* ---------------- contratos que já estão na base (dossiê e Jurídico): leitura automática ---------------- */
  const RE_FECH = /(contrato|termo|ata|instrumento|memorando)[^,;]{0,40}fechamento|closing/i, RE_MOU = /\bmou\b|memorando de entendimento|\bloi\b|carta de inten|term.?sheet|oferta (n[aã]o.)?vinculante|\bnbo\b/i,
    RE_SPA = /\bspa\b|compra e venda|share purchase|cess[aã]o (onerosa )?de (quotas|a[cç][oõ]es)|aquisi[cç][aã]o de (quotas|a[cç][oõ]es|participa)/i, RE_NAO = /balan|balancete|\bdre\b|raz[aã]o|laudo|mandato|contrato social|nota fiscal/i;
  const tipoDe = t => RE_NAO.test(t) ? null : RE_FECH.test(t) ? "fech" : RE_MOU.test(t) ? "mou" : RE_SPA.test(t) ? "spa" : null;
  const LEG = /\.(pdf|docx|txt)$/i;
  function naBase(s){
    s = supById(s.id) || s; const X = dados(s), L = [], F = (S._spaFalha ||= {});
    (S.contracts || []).filter(c => c.supplierId === s.id && !/mandato/i.test(c.tipo || "") && ((c.paragrafos || []).length || c.texto)).forEach(c => { const tp = tipoDe(`${c.tipo || ""} ${c.numero || ""} ${c.arquivo || ""}`) || (c.opdoc ? (/mou|loi|memorando/i.test(c.tipo || "") ? "mou" : "spa") : null);
      L.push({k:"ct:" + c.id, nome:c.arquivo || `${c.tipo || "Contrato"} ${c.numero || ""}`.trim(), tipo:tp, fonte:"Jurídico", c}); });
    (S.evidences || []).filter(e => e.supplierId === s.id && (e.url || e.assetId) && LEG.test(e.nome || "") && !RE_NAO.test(`${e.tipo || ""} ${e.nome || ""}`)).forEach(e => L.push({k:"ev:" + e.id, nome:e.nome, tipo:tipoDe(`${e.tipo || ""} ${e.nome || ""}`), fonte:"dossiê", e}));
    L.forEach(x => { x.lido = X.docs.some(d => d.ref === x.k || (d.nome && d.nome === x.nome)); x.falha = F[x.k] || ""; });
    return L;
  }
  async function lerDaBase(s, x, tipo){
    const F = (S._spaFalha ||= {});
    try{ let t = "";
      if (x.c) t = (x.c.paragrafos || []).join("\n") || String(x.c.texto || "");
      else { const blob = await ktBaixar(x.e); t = await textoDe(new File([blob], x.e.nome || "contrato.pdf", {type:blob.type || x.e.mime || ""})); }
      if (!t || t.trim().length < 80){ F[x.k] = "sem texto legível (imagem digitalizada ou arquivo protegido)"; return null; }
      const o = ler(t); if (!Object.keys(o.c).length && !o.ativos.length){ F[x.k] = "lido, mas nenhum item de contrato foi reconhecido"; return null; }
      return await aplicar(s, o, tipo || x.tipo || "spa", x.nome, x.k);
    }catch(e){ F[x.k] = String(e?.message || e).slice(0, 160); return null; }
  }
  async function autoLer(s){
    if (!s || !D.ed()) return 0; const R = (S._spaRodando ||= {}); if (R[s.id]) return 0; R[s.id] = true; let n = 0;
    try{ const ord = {mou:0, spa:1, fech:2}, L = naBase(s).filter(x => x.tipo && !x.lido && !x.falha).sort((a, b) => ord[a.tipo] - ord[b.tipo]);
      for (const x of L){ const r = await lerDaBase(supById(s.id) || s, x); if (r) n++; }
      if (L.length){ if (n) toast(`${n} contrato(s) da base lido(s) automaticamente. Confira os campos e os trechos.`); if (S.view === "spa") renderView(); }
    } finally { R[s.id] = false; } return n;
  }
  function naBaseHtml(s){
    let L = []; try{ L = naBase(s); }catch(e){ return ""; } const ed = D.ed(), C = L.filter(x => x.tipo || x.lido), O = L.filter(x => !x.tipo && !x.lido), rot = t => (TIPOS.find(q => q[0] === t) || [, "Contrato"])[1];
    const lendo = S._spaRodando?.[s.id];
    return `<div id="sp-nb" style="display:flex;flex-direction:column;gap:6px;border-top:1px solid var(--line-2);padding-top:8px"><b style="font-size:13px">Contratos que já estão na base</b>
      ${C.length ? C.map(x => `<div style="font-size:12.5px;border-left:3px solid ${x.lido ? "var(--ok)" : x.falha ? "var(--bad)" : "#E8B923"};padding-left:8px"><b style="word-break:break-word">${esc(x.nome)}</b> <span class="sub" style="font-size:11px">${esc(rot(x.tipo))} · ${x.fonte}</span><div class="sub" style="margin:0;font-size:11.5px">${x.lido ? `<span style="color:var(--ok)">lido e levado ao resumo</span>` : x.falha ? `<span style="color:var(--bad)">não foi lido: ${esc(x.falha)}</span>${ed ? ` <button type="button" class="btn sm ghost" style="font-size:10.5px;padding:2px 7px" data-spnb="${esc(x.k)}">Tentar de novo</button>` : ""}` : lendo ? "lendo agora…" : "na fila de leitura"}</div></div>`).join("")
        : `<p class="sub" style="margin:0;font-size:12px">Nenhum documento da base foi reconhecido pelo nome como SPA, MOU ou contrato de fechamento.</p>`}
      ${O.length && ed ? `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end"><div class="fld" style="flex:1;min-width:200px"><label for="sp-nbs">O contrato está na base com outro nome? Escolha o documento (${O.length})</label><select id="sp-nbs"><option value="">Escolher…</option>${O.map(x => `<option value="${esc(x.k)}">${esc(String(x.nome).slice(0, 80))} · ${x.fonte}</option>`).join("")}</select></div><button type="button" class="btn sm" id="sp-nbl">Ler como o tipo escolhido abaixo</button></div>` : ""}</div>`;
  }
  function bindNaBase(host, s){
    const roda = async (k, tipo) => { const x = naBase(s).find(q => q.k === k); if (!x) return; delete (S._spaFalha ||= {})[k]; toast("Lendo o documento da base…"); const r = await lerDaBase(supById(s.id) || s, x, tipo); toast(r ? `${r.length} item(ns) lidos. Confira os campos e os trechos.` : `Não foi lido: ${S._spaFalha[k] || "erro"}`); renderView(); };
    host.querySelectorAll("[data-spnb]").forEach(b => b.onclick = () => roda(b.dataset.spnb));
    const bl = host.querySelector("#sp-nbl"); if (bl) bl.onclick = () => { const k = host.querySelector("#sp-nbs").value; if (!k){ toast("Escolha o documento"); return; } roda(k, host.querySelector("#sp-tipo")?.value || "spa"); };
  }

  async function aplicar(s, o, tipo, nome, ref){
    s = supById(s.id) || s; const X = dados(s), c = {...X.c}, tx = {...X.tx}, or = {...X.or}, rot = (TIPOS.find(t => t[0] === tipo) || [, "Documento"])[1], novos = [];
    Object.entries(o.c).forEach(([k, v]) => { const atual = or[k]; if (atual?.manual) return; if (c[k] != null && c[k] !== "" && (FORCA[atual?.tipo] || 0) > FORCA[tipo]) return; c[k] = v; if (o.tx[k]) tx[k] = o.tx[k]; or[k] = {tipo, doc:nome}; novos.push(k); });
    const ativos = o.ativos.length ? [...X.ativos.filter(a => a.manual), ...o.ativos.map(a => ({...a, doc:nome}))] : X.ativos;
    await D.up(s, {spa:{c, tx, or, ativos, docs:[...X.docs, {nome, tipo, rot, em:nowISO(), por:Store.me?.email || "", lidos:novos.length, ativos:o.ativos.length, ...(ref ? {ref} : {})}]}});
    return novos;
  }


  /* ---------------- adendos da diligência jurídica para o PPA ---------------- */
  const chave = t => { let h = 0; for (const ch of String(t)) h = (h * 31 + ch.charCodeAt(0)) | 0; return "a" + (h >>> 0).toString(36); };
  function adendos(s){
    s = supById(s.id) || s; const L = [], M = dados(s), ad = s.spa?.ad || {};
    let cg = null; try{ cg = window.KT_JDD ? KT_JDD.contingencias(s) : null; }catch(e){}
    if (cg && cg.provavel > 0) L.push({k:"cg-prov", origem:"Processos e contingências", sev:"alto", t:"Contingências com prognóstico provável", txt:`provisionado no jurídico: ${mi(cg.provisao || 0)}. Entram como passivo contingente no PPA e pedem indenização ou retenção no contrato.`, valor:cg.provavel, padrao:true});
    if (cg && cg.possivel > 0) L.push({k:"cg-poss", origem:"Processos e contingências", sev:"medio", t:"Contingências com prognóstico possível", txt:"Pelo CPC 15, o passivo contingente é reconhecido a valor justo mesmo sem ser provável: marque para considerar no PPA.", valor:cg.possivel, padrao:false});
    let P = []; try{ P = window.KT_JPAR ? KT_JPAR.pontos(s) : []; }catch(e){}
    P.filter(p => ["alto", "medio"].includes(p.sev) && !/^Conting[eê]ncias (prov[aá]veis|poss[ií]veis)$/i.test(p.t)).slice(0, 30).forEach(p => L.push({k:chave(p.origem + "|" + p.t), origem:p.origem, sev:p.sev, t:p.t, txt:p.txt, valor:null, padrao:false}));
    let R = []; try{ R = window.KT_JDD ? KT_JDD.recomendacoes(s) || [] : []; }catch(e){}
    R.slice(0, 12).forEach(r => L.push({k:chave("rec|" + r), origem:"Recomendação para o contrato", sev:"info", t:String(r).slice(0, 110) + (String(r).length > 110 ? "…" : ""), txt:String(r), valor:null, padrao:false}));
    L.forEach(x => { x.on = ad[x.k]?.on != null ? !!ad[x.k].on : x.padrao; if (ad[x.k]?.valor != null && ad[x.k].valor !== "") x.valor = +ad[x.k].valor; x.obs = ad[x.k]?.obs || ""; });
    const total = L.filter(x => x.on && x.valor > 0).reduce((t, x) => t + x.valor, 0);
    return {L, total, considerados:L.filter(x => x.on), contrato:+M.c.contingencias > 0 ? +M.c.contingencias : 0};
  }
  function adendosHtml(s){
    let A = null; try{ A = adendos(s); }catch(e){ console.warn("adendos jurídicos", e); } const ed = D.ed();
    const cor = {alto:"var(--bad)", medio:"var(--warn)", info:"var(--muted,#9fb3d1)"}, usado = A && (A.total > 0 ? A.total : A.contrato);
    return `<div class="card" id="sp-ad" style="display:flex;flex-direction:column;gap:8px"><div><h3 style="margin:0">Adendos da diligência jurídica para o PPA</h3><p class="sub" style="margin:2px 0 0;font-size:12px">Contingências, pontos de risco e recomendações que vêm do Jurídico. Marque o que deve ser considerado no PPA: os valores marcados viram passivo contingente na alocação do preço e entram no laudo.</p></div>
      ${!A || !A.L.length ? `<p class="sub" style="margin:0;font-size:12.5px">Nenhum ponto da diligência jurídica até agora. Eles aparecem aqui quando o questionário jurídico, os processos e os contratos forem preenchidos no Jurídico.</p>` : `
      <div class="dd-kpis"><div class="dd-k"><span>Passivo contingente levado ao PPA</span><b style="color:${usado ? "var(--bad)" : "#fff"}">${usado ? mi(usado) : "—"}</b><small>${A.total > 0 ? "soma dos adendos marcados" : A.contrato ? "contingências do contrato (nenhum adendo com valor marcado)" : "nada marcado"}</small></div><div class="dd-k"><span>Contingências do contrato</span><b>${A.contrato ? mi(A.contrato) : "—"}</b><small>resumo do SPA, MOU e fechamento</small></div><div class="dd-k"><span>Adendos considerados</span><b>${A.considerados.length} de ${A.L.length}</b></div></div>
      ${(() => { const li = x => `<label style="display:flex;gap:8px;align-items:flex-start;font-size:12.5px;border-left:3px solid ${cor[x.sev] || cor.info};padding-left:8px"><input type="checkbox" data-spad="${x.k}" ${x.on ? "checked" : ""} ${ed ? "" : "disabled"} style="margin-top:3px"><span style="min-width:0"><b>${esc(x.t)}</b>${x.valor > 0 ? ` · <b style="color:${x.sev === "alto" ? "var(--bad)" : "#E8B923"}">${mi(x.valor)}</b>` : ""} <span class="sub" style="font-size:11px">${esc(x.origem)}</span><div class="sub" style="margin:0;font-size:11.5px">${esc(S.spaExp ? String(x.txt) : String(x.txt).slice(0, 140) + (String(x.txt).length > 140 ? "…" : ""))}</div></span></label>`, cv = A.L.filter(x => x.valor > 0), sv = A.L.filter(x => !(x.valor > 0));
        return `<div style="display:flex;flex-direction:column;gap:6px">${cv.map(li).join("")}</div>${sv.length ? `<details${S.spaExp || sv.some(x => x.on) ? " open" : ""}><summary style="cursor:pointer;font-size:12.5px;color:var(--glow)">Outros pontos de risco e recomendações do Jurídico (${sv.length}) ▾</summary><div style="display:flex;flex-direction:column;gap:6px;margin-top:6px">${sv.map(li).join("")}</div></details>` : ""}`; })()}`}</div>`;
  }
  function bindAdendos(host, s){ host.querySelectorAll("[data-spad]").forEach(c => c.onchange = async () => { await D.up(supById(s.id) || s, {spa:{ad:{[c.dataset.spad]:{on:c.checked, em:nowISO(), por:Store.me?.email || ""}}}}); toast(c.checked ? "Adendo considerado no PPA" : "Adendo fora do PPA"); renderView(); }); }

  /* ---------------- preço e contingências do PPA a partir do resumo e dos adendos ---------------- */
  function padroes(s){ const c = dados(s).c, n = k => +c[k] > 0 ? +c[k] : 0; let ct = 0; try{ const A = adendos(s); ct = A.total > 0 ? A.total : A.contrato; }catch(e){}
    const base = ct > 0 ? {contingencias:ct / 1e6} : {}; if (!n("negociado") && !n("pago")) return base;
    /* escrow: soma ao valor da operação quando falta para fechar o valor negociado (ou quando não há valor negociado); se o pago já o contém, fica só informado */
    const eo = n("earnout"), dif = n("parcelas"), esc0 = n("escrow"), soma = esc0 > 0 && n("pago") > 0 && (!n("negociado") || n("negociado") - n("pago") - dif - eo >= esc0 * .99), av = n("pago") || Math.max(0, n("negociado") - dif - eo), per = /mens/.test(c.periodo || "") ? 1 / 12 : /semes/.test(c.periodo || "") ? .5 : /trim/.test(c.periodo || "") ? .25 : 1;
    return {...base, preco:av / 1e6, _fp:"resumo do SPA, MOU e fechamento", ...(dif > 0 ? {diferido:dif / 1e6, prazoDif:+(per * ((+c.nParcelas || 1) + 1) / 2).toFixed(2)} : {}), ...(eo > 0 ? {earnout:eo / 1e6} : {}), ...(+c.pct > 0 ? {pct:+c.pct} : {}), ...(c.dataFech ? {data:c.dataFech} : {}), ...(esc0 > 0 ? (soma ? {escrow:esc0 / 1e6} : {_escrowInc:esc0 / 1e6}) : {}), ...(c.dataAss || c.dataFech ? {_dataSpa:c.dataAss || c.dataFech} : {})}; }
  /* cláusulas do earn-out do resumo, para a simulação de Monte Carlo */
  function eoCfg(s){ const c = dados(s).c, tot = +c.earnout > 0 ? +c.earnout / 1e6 : 0, t = String(c.eoCond || ""), m = t.match(/(\d{1,2})\s*(?:exerc|anos?|per[ií]odos)/i); return tot ? {total:tot, anos:m ? +m[1] : 3, metrica:/receita|faturamento/i.test(t) ? "receita" : "EBITDA"} : null; }

  /* ---------------- confronto com o balancete e o valuation ---------------- */
  function confronto(s){
    s = supById(s.id) || s; const c = dados(s).c, n = k => c[k] != null && c[k] !== "" && isFinite(+c[k]) ? +c[k] : null, L = [], P = D.temBal(s) ? D.periodos(s) : [];
    const alvo = String(c.dataBase || c.dataFech || "").slice(0, 7), per = (alvo && P.includes(alvo) ? alvo : "") || (alvo ? P.find(p => p <= alvo && D.perValido(s, p)) : "") || (D.temBal(s) ? D.perUltimo(s) : "");
    const BRp = p => String(p || "").split("-").reverse().join("/"), lin = (item, spa, base, nota, o = {}) => { const dif = spa != null && base != null ? spa - base : null; L.push({item, spa, base, dif, nota, sev:o.sev || (dif != null && Math.abs(dif) > Math.max(Math.abs(base), 1) * (o.tol ?? .05) ? "warn" : "ok"), txt:o.txt}); };
    const partes = [n("pago"), n("parcelas"), n("earnout")].filter(x => x != null);
    if (n("negociado") != null && partes.length >= 2){ const soma = (n("pago") || 0) + (n("parcelas") || 0) + (n("earnout") || 0); lin("Valor negociado × soma das formas de pagamento", n("negociado"), soma, "à vista + parcelas + earn-out", {tol:.005}); }
    if (!per){ return {per:"", L, semBal:true}; }
    const b = s.dd.bal[per], K = D.calc(b); let I = null; try{ I = D.indic(K, D.soma(D.ajustes(s, per).filter(D.okFin))); }catch(e){} const G = K.G || {}, exata = alvo && per === alvo;
    const ref = `balancete de ${BRp(per)}${alvo && !exata ? ` (não há balancete de ${BRp(alvo)}, a data-base do contrato)` : ""}`;
    if (n("dlRef") != null){ const dl = I ? I.dl : K.dl; lin("Dívida líquida de referência × balancete", n("dlRef"), dl, `${ref}; dívida maior que a de referência reduz o preço, real por real`, {txt:dl - n("dlRef") > 1 ? `ajuste de preço estimado: redução de ${mi(dl - n("dlRef"))}` : n("dlRef") - dl > 1 ? `ajuste de preço estimado: acréscimo de ${mi(n("dlRef") - dl)}` : ""}); }
    if (n("ncgRef") != null){ const g = I ? I.ncg : K.ncg; lin("Capital de giro de referência × balancete", n("ncgRef"), g, `${ref}; capital de giro menor que o de referência reduz o preço`, {txt:n("ncgRef") - g > 1 ? `ajuste de preço estimado: redução de ${mi(n("ncgRef") - g)}` : g - n("ncgRef") > 1 ? `ajuste de preço estimado: acréscimo de ${mi(g - n("ncgRef"))}` : ""}); }
    if (n("contingencias") != null) lin("Contingências do contrato × provisões no balancete", n("contingencias"), Math.abs(G.provisoes || 0), `${ref}; contingência do contrato sem provisão no balancete vira ajuste no PPA`, {tol:.2});
    if (n("escrow") != null && n("contingencias") != null) lin("Escrow × contingências do contrato", n("escrow"), n("contingencias"), "a retenção cobre as contingências apuradas?", {sev:n("escrow") + 1 < n("contingencias") ? "warn" : "ok"});
    if (n("ativosCompra") != null) lin("Compra de ativos × imobilizado líquido do balancete", n("ativosCompra"), Math.max(0, (G.imobilizado || 0) + (G.deprec || 0)), ref, {tol:.2});
    { const pct = (n("pct") || 100) / 100, eq = n("negociado") != null ? n("negociado") / pct : null; if (eq != null){ lin("Valor de 100% do capital pelo contrato × patrimônio líquido contábil", eq, K.PL, `${ref}; a diferença é o que o PPA aloca em mais-valias, intangíveis e ágio`, {sev:"info"});
        try{ const R = KT_VAL.resumo(s); if (R && !R.X?.vazio){ const lo = R.rec[0] - R.X.dl, hi = R.rec[1] - R.X.dl; L.push({item:"Valor de 100% do capital pelo contrato × equity do valuation", spa:eq, base:(lo + hi) / 2, dif:eq - (lo + hi) / 2, nota:`faixa moderada do valuation: ${mi(lo)} a ${mi(hi)}`, sev:eq < lo * .9 || eq > hi * 1.1 ? "warn" : "ok", txt:eq > hi * 1.1 ? "contrato acima da faixa do valuation" : eq < lo * .9 ? "contrato abaixo da faixa do valuation" : "dentro da faixa do valuation"}); } }catch(e){} } }
    if (n("contasPagar") != null && (n("parcelas") != null || n("earnout") != null)) lin("Contas a pagar da negociação × parcelas e earn-out", n("contasPagar"), (n("parcelas") || 0) + (n("earnout") || 0), "o saldo a pagar deve bater com as parcelas a vencer", {tol:.05});
    return {per, L, exata};
  }

  /* ---------------- ativos adquiridos × controle individual de bens ---------------- */
  function ativosCmp(s){
    const A = dados(s).ativos, B = (S.ativos || []).filter(a => a.alvoId === s.id && a.origem !== "sobra"), tk = t => new Set(nrm(t).replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(w => w.length > 2 && !/^(com|para|dos|das|marca|modelo|ano|placa|cor)$/.test(w)));
    return A.map(a => { let m = null; const pl = nrm(a.placa || "").replace(/-/g, "");
      if (pl) m = B.find(b => nrm([b.serie, b.descricao, b.codigo, b.placa].join(" ")).replace(/-/g, "").includes(pl));
      if (!m){ const ta = tk(a.desc); let best = 0; B.forEach(b => { const tb = tk(b.descricao); if (!tb.size || !ta.size) return; let i = 0; ta.forEach(w => { if (tb.has(w)) i++; }); const sc = i / Math.min(ta.size, tb.size); if (sc > best && sc >= .6 && i >= 2){ best = sc; m = b; } }); }
      const cib = m ? (+m.original || +m.custo || 0) : null, liq = m ? (+m.vlContabil || 0) : null;
      return {a, m, cib, liq, dif:m && a.valor != null ? a.valor - cib : null}; });
  }

  /* ---------------- tela ---------------- */
  const valTxt = (k, v) => v == null || v === "" ? "—" : TP[k] === "m" ? mi(+v) : TP[k] === "d" ? dBR(v) : TP[k] === "s" ? (v === "sim" ? "Sim" : v === "nao" ? "Não" : "Não informado") : TP[k] === "n" ? fmt(+v, k === "pct" ? 1 : 0) : String(v);
  function linhasResumo(s, unid){ const X = dados(s), f = unid || (v => `R$ ${R2(v)}`);
    return CAMPOS.filter(([k]) => X.c[k] != null && X.c[k] !== "").map(([k, l, tp]) => [l, tp === "m" ? f(+X.c[k]) : valTxt(k, X.c[k])]); }
  function html(s){
    if (!s) return `<div class="card"><p class="sub" style="margin:0">Escolha o target para ver o resumo do SPA, do MOU e do contrato de fechamento.</p></div>`;
    s = supById(s.id) || s; const X = dados(s), c = X.c, ed = D.ed(), dis = ed ? "" : "disabled", tem = Object.keys(c).some(k => c[k] != null && c[k] !== "");
    const k = (l, v, sub, cor) => `<div class="dd-k"><span>${l}</span><b${cor ? ` style="color:${cor}"` : ""}>${v}</b>${sub ? `<small>${sub}</small>` : ""}</div>`, n = q => +c[q] > 0 ? +c[q] : 0;
    const aPagar = n("parcelas") + n("earnout"), exp = !!S.spaExp, OURO = "#E8B923", VERDE = "var(--ok)", VERM = "var(--bad)", BRANCO = "#fff";
    const kv = (l, q, sub, cor) => n(q) ? k(l, mi(n(q)), sub, cor) : "";
    const campo = ([q, l, tp]) => { const v = c[q], o = X.or[q], org = o ? (o.manual ? "digitado pelo consultor" : `${(TIPOS.find(t => t[0] === o.tipo) || [, ""])[1]} · ${esc(o.doc || "")}`) : "";
      const inp = tp === "s" ? `<select id="sp-${q}" ${dis}>${[["", "Não informado"], ["sim", "Sim"], ["nao", "Não"]].map(([a, b]) => `<option value="${a}"${(v || "") === a ? " selected" : ""}>${b}</option>`).join("")}</select>`
        : `<input id="sp-${q}" ${dis} ${tp === "m" || tp === "n" ? 'inputmode="decimal"' : ""} value="${esc(tp === "m" ? R2(v) : tp === "d" ? dBR(v) : tp === "n" && v != null && v !== "" ? String(v).replace(".", ",") : (v ?? ""))}" placeholder="${tp === "m" ? "R$ (em reais)" : tp === "d" ? "dd/mm/aaaa" : ""}">`;
      const conv = tp === "m" && v != null && v !== "" && isFinite(+v) ? `<div class="sub" style="margin:2px 0 0;font-size:11px">= <b style="color:#E8B923">${mi(+v)}</b> · R$ ${fmt(+v / 1e3, 0)} mil</div>` : "";
      return `<div class="fld${tp === "t" ? " full" : ""}"><label for="sp-${q}">${l}${tp === "m" ? " · em reais" : ""}</label>${inp}${conv}${org || X.tx[q] ? `<details style="font-size:11px;margin-top:2px"><summary style="cursor:pointer;color:var(--glow)">${org || "origem"}${tp === "m" && v != null && v !== "" ? ` · ${mi(+v)}` : ""}</summary><div class="sub" style="margin:2px 0 0;font-size:11px">${esc(X.tx[q] || "sem trecho guardado")}</div></details>` : ""}</div>`; };
    const C = tem ? confronto(s) : null, cor = {ok:"var(--ok)", warn:"var(--bad)", info:"var(--muted,#9fb3d1)"}, AC = X.ativos.length ? ativosCmp(s) : [];
    const BRp = p => String(p || "").split("-").reverse().join("/");
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="head" style="margin:0"><div><div class="eyebrow">${esc(s.mandato?.codinome || "")}</div><h3 style="margin:0">${esc(s.nome)} · SPA, MOU e fechamento</h3><p class="sub" style="margin:2px 0 0;font-size:12.5px">O MOU, o SPA e o contrato de fechamento que já estão na base (dossiê ou Jurídico) são lidos sozinhos; outros podem ser importados aqui (Word ou PDF). O sistema resume as condições, confronta com o balancete da data-base e leva os números ao PPA. Quando o mesmo item aparece em mais de um documento, vale o de fechamento, depois o SPA, depois o MOU. O que você digitar não é trocado.</p></div></div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"><button type="button" class="btn sm${exp ? " ghost" : " primary"}" data-spx="0">Resumo</button><button type="button" class="btn sm${exp ? " primary" : " ghost"}" data-spx="1">Expandir tudo</button><span class="sub" style="font-size:11.5px">${exp ? "Todos os campos, pontos da diligência e bens abertos." : "Só os números principais; cada bloco abre no próprio título."}</span></div>
        ${ed ? `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end"><div class="fld" style="min-width:210px"><label for="sp-tipo">Tipo do documento</label><select id="sp-tipo">${TIPOS.map(([a, b]) => `<option value="${a}"${a === "spa" ? " selected" : ""}>${b}</option>`).join("")}</select></div><label class="btn sm primary">Importar documento<input type="file" id="sp-arq" accept=".pdf,.docx,.doc,.txt" hidden></label></div>` : ""}
        ${X.docs.length ? `<div class="tbl"><table style="font-size:12px"><thead><tr><th>Documento lido</th><th>Tipo</th><th class="dd-num">Itens lidos</th><th>Quando</th></tr></thead><tbody>${X.docs.map(d => `<tr><td style="word-break:break-word">${esc(d.nome)}</td><td>${esc(d.rot || "")}</td><td class="dd-num">${d.lidos || 0}${d.ativos ? ` + ${d.ativos} ativo(s)` : ""}</td><td>${dBR(d.em)}</td></tr>`).join("")}</tbody></table></div>` : `<p class="sub" style="margin:0;font-size:12.5px">Nenhum contrato lido ainda. Os contratos que já estão na base são lidos sozinhos; também dá para importar aqui ou preencher o resumo à mão.</p>`}
        ${naBaseHtml(s)}
        ${tem ? `<div class="dd-kpis">${k("Valor negociado", valTxt("negociado", c.negociado), c.pct ? `${fmt(+c.pct, 1)}% do capital` : "", OURO)}${k("Valor pago", valTxt("pago", c.pago), c.dataFech ? `fechamento em ${dBR(c.dataFech)}` : "no fechamento", VERDE)}${k("A pagar", aPagar ? mi(aPagar) : "—", `parcelas ${valTxt("parcelas", c.parcelas)} · earn-out ${valTxt("earnout", c.earnout)}`, aPagar ? VERM : BRANCO)}${kv("Earn-out", "earnout", esc(String(c.eoCond || "").slice(0, 60)), OURO)}${k("Escrow", valTxt("escrow", c.escrow), n("contingencias") && n("escrow") < n("contingencias") ? "abaixo das contingências" : "retido em garantia", n("contingencias") && n("escrow") < n("contingencias") ? VERM : BRANCO)}${kv("Contingências do contrato", "contingencias", esc(String(c.contTxt || "").slice(0, 60)), VERM)}${kv("Multas", "multas", esc(String(c.multasTxt || "").slice(0, 60)), VERM)}${kv("Contas a pagar da negociação", "contasPagar", "", VERM)}${kv("Compra de ativos", "ativosCompra", X.ativos.length ? `${X.ativos.length} bem(ns) listados` : "", BRANCO)}${kv("Imóveis", "imoveis", "", BRANCO)}${kv("Fees de consultores", "fees", esc(String(c.feesTxt || "").slice(0, 60)), BRANCO)}${c.ncAnos ? k("Non-compete", `${fmt(+c.ncAnos, 0)} ano(s)`, esc(String(c.ncTxt || "").slice(0, 60)), BRANCO) : ""}</div>
        <p class="sub" style="margin:0;font-size:11px">Cores: <b style="color:${OURO}">amarelo-ouro</b> preço e valores a apurar · <b style="color:${VERDE}">verde</b> pago ou conferido · <b style="color:${VERM}">vermelho</b> obrigação, risco ou diferença relevante · <b style="color:${BRANCO}">branco</b> informativo.</p>` : ""}</div>
      ${C && C.L.length ? `<div class="card" style="display:flex;flex-direction:column;gap:8px"><h3 style="margin:0">Confronto do contrato com o balancete e o valuation</h3><p class="sub" style="margin:0;font-size:12px">${C.semBal ? "Sem balancete importado: só a conferência interna do contrato." : `Balancete usado: <b>${BRp(C.per)}</b>${C.exata ? ", a data-base do contrato" : ""}.`}</p>
        <div class="tbl" style="overflow:auto"><table style="font-size:12px"><thead><tr><th>Item</th><th class="dd-num">Contrato</th><th class="dd-num">Balancete ou base</th><th class="dd-num">Diferença</th></tr></thead><tbody>${C.L.map(l => `<tr><td style="min-width:170px;border-left:3px solid ${cor[l.sev] || cor.ok};padding-left:8px"><b>${esc(l.item)}</b><div class="sub" style="margin:0;font-size:10.5px">${esc(l.nota || "")}</div>${l.txt ? `<div style="font-size:11px;color:${cor[l.sev] || "inherit"}">${esc(l.txt)}</div>` : ""}</td><td class="dd-num" style="color:${OURO};font-weight:700">${l.spa == null ? "—" : mi(l.spa)}</td><td class="dd-num" style="color:${BRANCO}">${l.base == null ? "—" : mi(l.base)}</td><td class="dd-num" style="font-weight:700;color:${l.sev === "warn" ? VERM : l.sev === "ok" ? VERDE : BRANCO}">${l.dif == null ? "—" : mi(l.dif)}</td></tr>`).join("")}</tbody></table></div></div>` : ""}
      ${adendosHtml(s)}
      <form class="card" id="sp-f" style="display:flex;flex-direction:column;gap:10px" novalidate><details${exp ? " open" : ""}><summary style="cursor:pointer"><h3 style="margin:0;display:inline">Resumo geral do contrato</h3> <span class="sub" style="font-size:11.5px">· ${CAMPOS.filter(([q]) => c[q] != null && c[q] !== "").length} de ${CAMPOS.length} campos preenchidos · ver e editar ▾</span></summary><div style="display:flex;flex-direction:column;gap:10px;margin-top:8px"><p class="sub" style="margin:0;font-size:12px">O SPA, o MOU e o contrato de fechamento estão sempre em <b>reais</b>: digite e confira em reais. O sistema converte sozinho para <b>R$ milhões</b> (tela, PPA, valuation) e para <b>R$ mil</b> (planilhas e relatórios nessa unidade); a conversão aparece embaixo de cada valor, junto com o documento de origem e o trecho lido.</p>
        <div class="form">${CAMPOS.map(campo).join("")}</div>${ed ? `<button type="submit" class="btn sm primary" style="align-self:flex-start">Salvar o resumo</button>` : ""}</div></details></form>
      <div class="card" style="display:flex;flex-direction:column;gap:8px"><div class="head" style="margin:0"><div><h3 style="margin:0">Ativos adquiridos (${X.ativos.length})</h3><p class="sub" style="margin:2px 0 0;font-size:12px">Veículos, máquinas e outros bens listados no contrato, com quantidade, valor e ano. O sistema procura cada um no controle individual de bens (pela placa ou pela descrição) e mostra a diferença. A mesma comparação aparece na Avaliação de ativos.</p></div></div>
        ${X.ativos.length ? `<p class="sub" style="margin:0;font-size:12.5px">Total no contrato: <b style="color:${OURO}">${mi(X.ativos.reduce((t, a) => t + (+a.valor || 0), 0))}</b> · <b style="color:${VERDE}">${AC.filter(x => x.m).length} localizado(s)</b> · <b style="color:${AC.some(x => !x.m) ? VERM : BRANCO}">${AC.filter(x => !x.m).length} não encontrado(s)</b> no controle de bens.</p>` : ""}
        <details${exp ? " open" : ""}><summary style="cursor:pointer;font-size:12.5px;color:var(--glow)">Lista dos bens e inclusão manual ▾</summary><div style="display:flex;flex-direction:column;gap:8px;margin-top:8px">
        ${X.ativos.length ? `<div class="tbl" style="overflow:auto;max-height:420px"><table style="font-size:12px"><thead><tr><th>Bem no contrato</th><th class="dd-num">Qtd.</th><th class="dd-num">Ano</th><th class="dd-num">Valor no contrato</th><th>No controle individual de bens</th><th class="dd-num">Diferença</th><th></th></tr></thead><tbody>${AC.map((x, i) => `<tr><td style="min-width:170px">${esc(x.a.desc)}<div class="sub" style="margin:0;font-size:10.5px">${esc(x.a.tipo || "")}${x.a.placa ? ` · placa ${esc(x.a.placa)}` : ""}${x.a.manual ? " · digitado" : ""}</div></td><td class="dd-num">${x.a.qtd || 1}</td><td class="dd-num">${x.a.ano || "—"}</td><td class="dd-num" style="color:${OURO};font-weight:700">${x.a.valor != null ? mi(x.a.valor) : "—"}</td><td style="min-width:150px">${x.m ? `${esc(String(x.m.descricao || "").slice(0, 60))}<div class="sub" style="margin:0;font-size:10.5px">${esc(String(x.m.codigo || ""))} · original ${mi(x.cib)} · contábil ${mi(x.liq)}</div>` : `<span style="color:${VERM}">não encontrado</span>`}</td><td class="dd-num" style="color:${x.dif == null ? BRANCO : Math.abs(x.dif) > Math.abs(+x.a.valor || 0) * .1 ? VERM : VERDE}">${x.dif == null ? "—" : mi(x.dif)}</td><td>${ed ? `<button type="button" class="btn sm ghost" style="font-size:10.5px;padding:2px 7px" data-sprm="${i}">Tirar</button>` : ""}</td></tr>`).join("")}</tbody></table></div>
          <p class="sub" style="margin:0;font-size:11.5px">${AC.filter(x => x.m).length} de ${AC.length} bem(ns) localizados no controle individual de bens · total no contrato ${mi(X.ativos.reduce((t, a) => t + (+a.valor || 0), 0))}.</p>` : ""}
        ${ed ? `<form id="sp-af" style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end" novalidate><div class="fld" style="flex:2;min-width:180px"><label for="sp-ad">Descrição do bem</label><input id="sp-ad" placeholder="ex.: Caminhão Volvo FH 540, placa ABC1D23"></div><div class="fld" style="min-width:130px"><label for="sp-at">Tipo</label><select id="sp-at"><option>Veículos</option><option>Máquinas e equipamentos</option><option>Imóveis</option><option>Móveis e utensílios</option><option>Outros</option></select></div><div class="fld" style="width:70px"><label for="sp-aq">Qtd.</label><input id="sp-aq" inputmode="numeric" value="1"></div><div class="fld" style="width:80px"><label for="sp-aa">Ano</label><input id="sp-aa" inputmode="numeric"></div><div class="fld" style="min-width:130px"><label for="sp-av">Valor (R$)</label><input id="sp-av" inputmode="decimal"></div><button class="btn sm">Incluir bem</button></form>` : ""}</div></details></div>`;
  }
  function bind(host, s){
    s = supById(s.id) || s; const X = dados(s); bindAdendos(host, s); bindNaBase(host, s);
    host.querySelectorAll("[data-spx]").forEach(b => b.onclick = () => { S.spaExp = b.dataset.spx === "1"; renderView(); });
    const arq = host.querySelector("#sp-arq"); if (arq) arq.onchange = async () => { const f = arq.files[0]; if (!f) return; const tipo = host.querySelector("#sp-tipo").value; toast("Lendo o documento…");
      try{ const t = await textoDe(f); if (!t || t.trim().length < 80){ toast("Não consegui ler o texto deste arquivo (imagem sem texto ou arquivo protegido). Preencha o resumo à mão."); return; }
        const o = ler(t), nv = await aplicar(s, o, tipo, f.name); toast(nv.length || o.ativos.length ? `${nv.length} item(ns) do resumo e ${o.ativos.length} ativo(s) lidos. Confira os campos e os trechos.` : "Documento lido, mas nenhum item do resumo foi reconhecido. Preencha à mão."); renderView(); }
      catch(e){ console.error(e); toast("Não foi possível ler o documento."); } };
    const f = host.querySelector("#sp-f"); if (f) f.onsubmit = async e => { e.preventDefault(); const c = {...X.c}, or = {...X.or};
      CAMPOS.forEach(([k, , tp]) => { const el = host.querySelector("#sp-" + k); if (!el) return; const raw = el.value.trim(), v = raw === "" ? null : tp === "m" || tp === "n" ? pv(raw) : tp === "d" ? (dISO(raw) || null) : raw, antes = X.c[k] ?? null;
        const igual = tp === "m" || tp === "n" ? (v == null && antes == null) || (v != null && antes != null && Math.abs(v - +antes) < .005) : (v ?? "") === (antes ?? ""); if (igual) return; c[k] = v; or[k] = {manual:true, em:nowISO(), por:Store.me?.email || ""}; });
      await D.up(s, {spa:{c, or}}); toast("Resumo salvo. O PPA passa a usar estes números."); renderView(); };
    const af = host.querySelector("#sp-af"); if (af) af.onsubmit = async e => { e.preventDefault(); const d = host.querySelector("#sp-ad").value.trim(); if (d.length < 3){ toast("Descreva o bem"); return; }
      const pl = (d.toUpperCase().match(/\b([A-Z]{3}-?\d[A-Z0-9]\d{2})\b/) || [])[1] || "";
      await D.up(s, {spa:{ativos:[...X.ativos, {desc:d, tipo:host.querySelector("#sp-at").value, qtd:+host.querySelector("#sp-aq").value || 1, ano:+host.querySelector("#sp-aa").value || null, valor:pv(host.querySelector("#sp-av").value), placa:pl, manual:true}]}}); toast("Bem incluído"); renderView(); };
    host.querySelectorAll("[data-sprm]").forEach(b => b.onclick = async () => { await D.up(s, {spa:{ativos:X.ativos.filter((_, i) => i !== +b.dataset.sprm)}}); renderView(); });
  }

  /* ---------------- laudo de PPA e base dos cálculos ---------------- */
  function pdf(P, Rl, s, x){ const L = linhasResumo(s, x); let temAd = false; try{ temAd = adendos(s).considerados.length > 0; }catch(e){} if (!L.length && !temAd) return false; if (!L.length) L.push(["Contrato", "resumo ainda não preenchido"]); const X = dados(s), C = confronto(s);
    Rl.tab(P, ["Resumo do SPA, do MOU e do contrato de fechamento", "Valor ou informação"], L, [.6, .4]);
    if (X.docs.length) Rl.par(P, `Documentos lidos: ${X.docs.map(d => `${d.rot || ""} (${d.nome})`).join("; ")}. Valores conforme o contrato; a consideração transferida do PPA parte do valor pago, das parcelas a valor presente e do earn-out a valor justo.`, {size:9});
    if (C.L.length) Rl.tab(P, ["Confronto com o balancete" + (C.per ? ` de ${C.per.split("-").reverse().join("/")}` : ""), "Contrato", "Balancete ou base", "Diferença"], C.L.map(l => [l.item + (l.txt ? ` (${l.txt})` : ""), l.spa == null ? "—" : x(l.spa), l.base == null ? "—" : x(l.base), l.dif == null ? "—" : x(l.dif)]), [.46, .18, .18, .18]);
    { let A = null; try{ A = adendos(s); }catch(e){} if (A && A.considerados.length) Rl.tab(P, ["Adendos da diligência jurídica considerados no PPA", "Valor"], [...A.considerados.map(q => [`${q.t} (${q.origem})`, q.valor > 0 ? x(q.valor) : "sem valor"]), ["Passivo contingente levado ao PPA", x(A.total > 0 ? A.total : A.contrato)]], [.72, .28]); }
    if (X.ativos.length){ const AC = ativosCmp(s); Rl.tab(P, ["Ativos adquiridos no contrato", "Qtd.", "Ano", "Valor no contrato", "Controle individual de bens"], AC.slice(0, 60).map(q => [q.a.desc.slice(0, 70), String(q.a.qtd || 1), String(q.a.ano || "—"), q.a.valor != null ? x(q.a.valor) : "—", q.m ? x(q.cib) : "não encontrado"]), [.4, .08, .1, .2, .22]); }
    return true; }
  function abas(s){ const X = dados(s); let nAd = 0; try{ nAd = adendos(s).considerados.length; }catch(e){} if (!Object.keys(X.c).length && !X.ativos.length && !nAd) return []; const H = v => ({v, s:"h"}), C = confronto(s), AC = ativosCmp(s);
    return [{nome:"SPA e MOU", larguras:[58, 26, 22, 22], linhas:[[{v:"Resumo do SPA, do MOU e do contrato de fechamento", s:"t"}], [H("Item"), H("Valor ou informação")], ...CAMPOS.filter(([k]) => X.c[k] != null && X.c[k] !== "").map(([k, l, tp]) => [l, tp === "m" ? +X.c[k] : valTxt(k, X.c[k])]),
      [], [H("Confronto com o balancete" + (C.per ? ` de ${C.per.split("-").reverse().join("/")}` : "")), H("Contrato"), H("Balancete ou base"), H("Diferença")], ...C.L.map(l => [l.item + (l.txt ? ` (${l.txt})` : ""), l.spa, l.base, l.dif]),
      ...(() => { let A = null; try{ A = adendos(s); }catch(e){} return A && A.considerados.length ? [[], [H("Adendos da diligência jurídica considerados no PPA"), H("Valor")], ...A.considerados.map(q => [`${q.t} (${q.origem})`, q.valor > 0 ? q.valor : "sem valor"])] : []; })(),
      ...(AC.length ? [[], [H("Ativos adquiridos"), H("Valor no contrato"), H("Original no controle de bens"), H("Diferença")], ...AC.map(q => [`${q.a.desc} · ${q.a.tipo || ""} · qtd ${q.a.qtd || 1}${q.a.ano ? " · ano " + q.a.ano : ""}`, q.a.valor, q.cib, q.dif])] : [])]}]; }

  /* ---------------- Avaliação de ativos: bens do contrato × controle individual de bens ---------------- */
  function cardAtivos(s){ const X = dados(s); if (!X.ativos.length) return ""; const AC = ativosCmp(s), fora = AC.filter(x => !x.m);
    return `<details class="card" id="sp-atv" style="margin:12px 0"${fora.length ? " open" : ""}><summary style="cursor:pointer"><b>Ativos adquiridos no SPA × controle individual de bens</b> <span class="sub" style="font-size:12px">${AC.length - fora.length} de ${AC.length} localizados${fora.length ? ` · <b style="color:var(--warn)">${fora.length} não encontrado(s)</b>` : ""} ▾</span></summary>
      <div class="tbl" style="overflow:auto;max-height:380px;margin-top:8px"><table style="font-size:12px"><thead><tr><th>Bem no contrato</th><th class="dd-num">Valor no contrato</th><th>No controle individual de bens</th><th class="dd-num">Diferença</th></tr></thead><tbody>${AC.map(x => `<tr><td style="min-width:160px">${esc(x.a.desc)}<div class="sub" style="margin:0;font-size:10.5px">${esc(x.a.tipo || "")} · qtd ${x.a.qtd || 1}${x.a.ano ? " · ano " + x.a.ano : ""}</div></td><td class="dd-num">${x.a.valor != null ? mi(x.a.valor) : "—"}</td><td>${x.m ? `${esc(String(x.m.descricao || "").slice(0, 60))}<div class="sub" style="margin:0;font-size:10.5px">${esc(String(x.m.codigo || ""))} · original ${mi(x.cib)}</div>` : `<span style="color:var(--warn)">não encontrado</span>`}</td><td class="dd-num">${x.dif == null ? "—" : mi(x.dif)}</td></tr>`).join("")}</tbody></table></div></details>`; }
  if (typeof EXT_VIEWS === "object" && EXT_VIEWS.ativos){ const _a = EXT_VIEWS.ativos; EXT_VIEWS.ativos = function(){ const r = _a.apply(this, arguments);
      try{ const host = $("#ativos"), s = D.alvoSel(); if (host && s && !host.querySelector("#sp-atv")){ const h = cardAtivos(supById(s.id) || s); if (h){ const w = document.createElement("div"); w.innerHTML = h; const ref = host.querySelector("#at-painel"); ref ? ref.after(w.firstElementChild) : host.appendChild(w.firstElementChild); } } }catch(e){ console.warn("ativos do SPA", e); } return r; }; }

  /* ---------------- tela própria no menu: SPA ---------------- */
  (() => { const nav = $("nav.tabs"), a = nav && ($("[data-go=juridico]", nav) || $("[data-go=pos]", nav)); if (!a || $("[data-go=spa]", nav)) return;
    a.insertAdjacentHTML("afterend", `<button type="button" data-go="spa" title="SPA, MOU e fechamento"><svg viewBox="0 0 24 24"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M9.5 13h7M9.5 16.5h5"/></svg>SPA</button>`);
    const v = $("#v-pos") || $("#v-juridico"); if (v) v.insertAdjacentHTML("beforebegin", `<section class="view" id="v-spa" data-view="spa" hidden><div class="pad" id="spa"></div></section>`);
    const b = $("[data-go=spa]", nav); if (b && !b.onclick) b.onclick = () => go("spa"); })();
  EXT_VIEWS.spa = function(){
    const host = $("#spa"); if (!host) return;
    const s = D.alvoSel(), sd = D.lado(s, D.pick, ["com contrato lido", "sem contrato"]);
    const h = D.cab("SPA", "SPA, MOU e fechamento", "Resumo geral do MOU, do SPA e do contrato de fechamento, com os adendos da diligência jurídica. É a base do PPA e dos relatórios do PPA.");
    const corpo = !s ? `<div class="empty">Escolha a empresa.</div>` : html(s) + `<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm primary" id="sp-ppa">Abrir o PPA com estes números</button></div>`;
    host.innerHTML = h + `<div class="dd-split" style="margin-top:14px">${sd.html}<div style="display:flex;flex-direction:column;gap:14px;min-width:0">${corpo}</div></div>`;
    sd.bind(host); D.bindComum(host, s); if (s) bind(host, s);
    if (s) setTimeout(() => autoLer(s).catch(e => console.warn("SPA da base", e)), 50);
    const bp = host.querySelector("#sp-ppa"); if (bp) bp.onclick = () => { S.posTab = "ppa"; go("pos"); };
  };
  window.KT_SPA = {eoCfg, naBase, autoLer, adendos, adendosHtml, CAMPOS, ler, aplicar, dados, padroes, confronto, ativosCmp, html, bind, pdf, abas, linhasResumo, cardAtivos};
})();
