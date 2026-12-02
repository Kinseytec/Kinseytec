/* ================= REFORMA TRIBUTÁRIA · CADASTRO INICIAL E DOCUMENTOS DA EMPRESA =================
   No cadastro da empresa, o sistema mostra a lista de documentos-base do diagnóstico (o "dossiê de documentos"), com a
   relevância de cada um (essencial, importante, complementar), recebe vários arquivos de uma vez, reconhece cada um e
   manda para a análise certa:
   - XML de NF-e, CT-e e NFS-e e SPED EFD ICMS/IPI e EFD Contribuições → apuração comparada (créditos, erros, curva 2026–2033);
   - ECD e ECF → receita, EBITDA e lucro do último exercício e o regime de tributação (ECF, registro 0010);
   - planilhas de compras ou de vendas (Excel/CSV do ERP, livro de entradas/saídas) → apuração comparada;
   - contrato social e cartão CNPJ → CNPJ, capital, sócios e atividade (com a consulta à Receita Federal);
   - contratos comerciais → análise de contratos (vigência, reequilíbrio tributário, preço com tributos inclusos);
   - termos de acordo e regimes especiais de ICMS → benefício fiscal; certidões → situação fiscal; demais → organizados.
   Os arquivos são lidos no navegador; ficam guardados o resultado e o resumo de cada documento, não o arquivo. */
if (window.KT_RT && window.KT_RTF) (() => {
  const B = RT_BASE, dg = v => String(v || "").replace(/\D/g, ""), nrm = t => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const REL = {essencial:3, importante:2, complementar:1}, RELC = {essencial:"var(--bad)", importante:"var(--warn)", complementar:"var(--glow)"};
  /* lista de documentos-base do diagnóstico */
  const LISTA = [
    ["xml_vendas", "XML das notas de venda (NF-e, NFC-e, NFS-e, CT-e emitidos)", "essencial", "12 meses", "débitos de hoje e do modelo novo por NCM, CFOP e UF de destino; erros de cálculo"],
    ["xml_compras", "XML das notas de compra (NF-e, CT-e, NFS-e tomadas)", "essencial", "12 meses", "créditos de hoje e do novo modelo por tipo de compra; fornecedores do Simples"],
    ["efd_icms", "SPED EFD ICMS/IPI", "essencial", "12 meses", "apuração do ICMS (E110), benefícios (E111), CIAP (G110), compras item a item"],
    ["efd_contrib", "SPED EFD Contribuições", "essencial", "12 meses (5 anos para recuperação)", "PIS/Cofins apurados, créditos, saldos de crédito e CST das compras"],
    ["ecf", "ECF (Escrituração Contábil Fiscal)", "essencial", "último exercício", "regime de tributação, receita, resultado"],
    ["cartao", "Cartão CNPJ / cadastro na Receita Federal", "essencial", "atual", "CNAE, porte, Simples, situação (consulta automática pelo CNPJ)"],
    ["ecd", "ECD (SPED Contábil)", "importante", "último exercício", "balanço e DRE: receita, EBITDA, margem e base do valuation"],
    ["rel_compras", "Relatório de compras ou livro de entradas (Excel/CSV)", "importante", "12 meses", "alternativa aos XML de compra; fornecedor, NCM, CFOP e tributos"],
    ["contrato_social", "Contrato social e última alteração", "importante", "vigente", "sócios, capital, objeto social e estrutura do grupo"],
    ["contratos", "Contratos de fornecimento, clientes, serviços e locação", "importante", "vigentes", "vigência após 2027, reequilíbrio tributário, preço com tributos inclusos"],
    ["beneficios", "Termos de acordo e regimes especiais de ICMS", "importante", "vigentes", "benefício que acaba entre 2029 e 2032 e efeito na margem"],
    ["saldos", "Controle de saldos credores e PER/DCOMP", "importante", "atual", "créditos a recuperar e a habilitar antes de 2027 e 2033"],
    ["demonstracoes", "Balanço e DRE (PDF ou Excel)", "complementar", "3 exercícios", "quando não há ECD; prazos de recebimento, estoque e pagamento para o capital de giro"],
    ["fornecedores", "Lista de fornecedores e transações (Excel/CSV: CNPJ, fornecedor, valor, data, tipo de contrato) ou balancete analítico", "importante", "12 meses", "quem é do Simples ou MEI (consulta automática na Receita), crédito perdido e contratos a renegociar"],
    ["extratos", "Extratos bancários (OFX ou CSV) de todas as contas", "complementar", "12 meses", "entradas por meio de pagamento (Pix, cartão, boleto, TED) e antecipações para a simulação do split payment"],
    ["certidoes", "Certidões negativas (federal, estadual, municipal)", "complementar", "atuais", "regularidade fiscal (crédito condicionado ao pagamento)"],
    ["cadastro_itens", "Cadastro de produtos com NCM, preço, custo, estado de venda, canal e categoria (exportação do ERP)", "complementar", "atual", "classificação tributária (cClassTrib) e reduções"],
    ["suframa", "Habilitação Suframa, projeto técnico-econômico e PPB (se na ZFM)", "complementar", "vigentes", "créditos presumidos e alíquota zero da ZFM"],
    ["grupo", "Organograma do grupo econômico", "complementar", "atual", "operações entre empresas do grupo e estrutura"]];
  const NOME = Object.fromEntries(LISTA.map(l => [l[0], l[1]]));
  /* ---------- reconhecimento ---------- */
  function porTexto(t){ const x = nrm(t).slice(0, 20000);
    if (/comprovante de inscricao e de situacao cadastral/.test(x)) return "cartao";
    if (/contrato social|alteracao contratual|consolidacao do contrato|estatuto social/.test(x)) return "contrato_social";
    if (/certidao (negativa|positiva)|certidao de debitos|regularidade fiscal/.test(x)) return "certidoes";
    if (/termo de acordo|regime especial|tratamento tributario diferenciado|ttd\b|credito presumido|concessao de beneficio/.test(x)) return "beneficios";
    if (/per\/?dcomp|pedido de restituicao|pedido de ressarcimento|saldo credor/.test(x)) return "saldos";
    if (/balanco patrimonial|demonstracao do resultado|demonstracoes contabeis/.test(x)) return "demonstracoes";
    if (/suframa|processo produtivo basico|projeto tecnico-economico/.test(x)) return "suframa";
    if (/contrato de|instrumento particular|contratante|contratada|locador|locatario/.test(x)) return "contratos";
    return "outro"; }
  async function texto(f, buf){ if (/\.pdf$/i.test(f.name)) return (await IMP.lerPDF(buf)).map(r => Array.isArray(r) ? r.join(" ") : r).join("\n");
    if (/\.docx$/i.test(f.name)){ const d = await IMP.lerDOCX(buf); return [...(d.linhas || []), ...(d.tabela || [])].map(r => Array.isArray(r) ? r.join(" ") : r).join("\n"); }
    try{ return new TextDecoder("utf-8", {fatal:true}).decode(buf); }catch(e){ return new TextDecoder("windows-1252").decode(buf); } }
  const csv = t => { const L = t.split(/\r?\n/).filter(l => l.trim()), sep = [";", "\t", ","].sort((a, b) => (L[0].split(b).length) - (L[0].split(a).length))[0]; return L.map(l => l.split(sep).map(c => c.replace(/^"|"$/g, "").trim())); };
  const FORMA = {1:"Lucro real", 2:"Lucro real", 3:"Lucro presumido", 4:"Lucro presumido", 5:"Lucro presumido", 6:"Lucro arbitrado", 7:"Lucro presumido", 8:"Imune", 9:"Isenta"};
  /* resumo contábil da ECD/ECF pelo leitor de SPED do M&A (balancete → receita, EBITDA, lucro) */
  /* balanços e balancetes por exercício: cada ano fica guardado (2023, 2024, 2025…); a base do cálculo é o exercício mais recente */
  const anoC = c => +String(c?.fim || "").slice(0, 4) || c?.ano || null;
  function anoDoc(nome, txt){ const a = (String(nome).match(/(?:^|\D)(20\d{2})(?:\D|$)/) || [])[1]; if (a) return +a;
    const L = String(txt || "").slice(0, 6000).match(/\b(20\d{2})\b/g); return L ? Math.max(...L.map(Number).filter(y => y <= new Date().getFullYear())) || null : null; }
  function juntarContabil(old, novos){ const base = old?.periodos?.length ? old.periodos : (old && old.recBruta > 0 ? [{...old, periodos:undefined, hist:undefined, ano:anoC(old), arquivo:old.arquivo || "(importação anterior)"}] : []);
    const P = {}; [...base, ...novos].forEach(c => { const a = c.ano || anoC(c); if (!a || !(c.recBruta > 0 || c.ativo > 0)) return; const ant = P[a]; if (!ant || String(c.fim || "") >= String(ant.fim || "")) P[a] = {...c, ano:a}; });
    const L = Object.values(P).sort((a, b) => a.ano - b.ano).slice(-6).map(c => { const {periodos, hist, ...r} = c; return r; }); if (!L.length) return null;
    const H = {}; (old?.hist || []).forEach(h => { if (h.ano && h.rb > 0) H[h.ano] = h; }); L.forEach(c => { if (c.recBruta > 0) H[c.ano] = {ano:c.ano, rb:c.recBruta, eb:c.ebitda}; });
    return {...L[L.length - 1], periodos:L, hist:Object.values(H).sort((a, b) => a.ano - b.ano)}; }
  function contabis(o, t, arquivo){ return (o.multi || []).map((m, i) => contabil({...o, multi:[m]}, t)).filter(Boolean).map(c => ({...c, ano:anoC(c), arquivo})); }
  function contabil(o, t){ try{ const m = (o.multi || []).slice(-1)[0]; if (!m) return null; const ini = m.periodo?.ini || o.ini, fim = m.periodo?.fim || o.fim;
      const meses = ini && fim ? Math.max(1, (new Date(fim) - new Date(ini)) / 2.6e9 | 0) : 12, K = KT_DD.calc({contas:m.contas, meses:Math.min(12, Math.round(meses)) || 12});
      const f0010 = (t.match(/^\|0010\|([^\r\n]*)/m) || [])[1]; const forma = f0010 ? FORMA[f0010.split("|")[3]] : "";
      return {fonte:o.formato || "SPED", ini, fim, recBruta:K.recBruta, recLiq:K.recLiq, ebitda:K.ebitda, ll:K.ll, lair:K.lair, ir:K.ir, regime:forma || "", ...(window.KT_RTGIRO ? {bal:KT_RTGIRO.itens(K)} : {})}; }catch(e){ console.warn(e); return null; } }
  /* aviso das análises atualizadas pelos documentos (todas são recalculadas a partir dos dados gravados) */
  const BASES = {fiscal:["Diagnóstico", "Hoje × 2033", "Preços", "Dados fiscais", "Conferência NF", "Créditos", "Fornecedores", "Erros", "Objeto do CNPJ", "Órbita", "Valuation"], contabil:["Impactos financeiros", "IRPJ e CSLL", "Valuation (histórico e dívidas)", "Split (capital de giro)"], lalur:["IRPJ e CSLL"], extratos:["Split payment"], fornImp:["Fornecedores e Simples"], contratos:["Contratos"], precos:["Preços"]};
  const avisar = patch => { const L = [...new Set(Object.keys(patch || {}).flatMap(k => BASES[k] || []))]; if (L.length) setTimeout(() => toast(`Documentos analisados automaticamente. Atualizado: ${L.join(", ")}.`, 9000), 2600); };
  async function processar(files, x, onProg){ const e = x.e, docs = [], fiscais = [], patch = {}, contratos = [], tg = x.k === "t";
    const emp = tg ? {...e, fiscal:e.rt?.fiscal} : e; let fiscal = null, planilhas = [], sinais = {}, P = {};
    const arqs = []; for (const f of files){ if (/\.zip$/i.test(f.name)){ const z = await IMP.unzip(await f.arrayBuffer());
        for (const k of Object.keys(z)){ if (/\/$/.test(k)) continue; if (/\.(xml|txt)$/i.test(k)){ fiscais.push(new File([await z[k].bytes()], k)); continue; } if (/\.(pdf|docx|xlsx|csv)$/i.test(k)) arqs.push(new File([await z[k].bytes()], k.split("/").pop())); }
        docs.push({nome:f.name, cat:"pacote", tipo:"Arquivo .zip (aberto)", rel:"complementar"}); continue; } arqs.push(f); }
    const extratos = [], contabeis = [];
    for (const f of arqs){ onProg && onProg(`Reconhecendo ${f.name}…`); const buf = await f.arrayBuffer(), n = f.name.toLowerCase();
      try{
        if (window.KT_RTGIRO && (/\.ofx$/.test(n) || (/\.(csv|txt)$/.test(n) && !/fornec|pagament|produto|pre[cç]o|balancete|venda|compra/i.test(n)))){ const t = await texto(f, buf); if (KT_RTGIRO.ehExtrato(f.name, t)){ const o = KT_RTGIRO.lerExtrato(f.name, t); if (o){ extratos.push(o); docs.push({nome:f.name, cat:"extratos", tipo:"Extrato bancário", rel:"importante", resumo:`${o.L.length} lançamentos${o.banco ? " · banco " + o.banco : ""}`}); continue; } } }
        if (window.KT_RTGIRO && /\.xlsx$/.test(n) && !/fornec|pagament|produto|pre[cç]o|balancete|venda|compra/i.test(n)){ const rows = await IMP.lerXLSX(buf.slice(0)); if (KT_RTGIRO.ehExtratoRows(f.name, rows)){ const o = KT_RTGIRO.lerExtrato(f.name, "", rows); if (o){ extratos.push(o); docs.push({nome:f.name, cat:"extratos", tipo:"Extrato bancário (Excel)", rel:"importante", resumo:`${o.L.length} lançamentos`}); continue; } } }
        if (window.KT_RTGIRO && /\.pdf$/.test(n)){ const t = await texto(f, buf.slice(0)); if (/extrato|saldo anterior|lan[cç]amentos/i.test(t.slice(0, 3000))){ const o = KT_RTGIRO.lerExtrato(f.name, t); if (o){ extratos.push(o); docs.push({nome:f.name, cat:"extratos", tipo:"Extrato bancário (PDF)", rel:"importante", resumo:`${o.L.length} lançamentos${o.banco ? " · banco " + o.banco : ""}`}); continue; } } }
        if (window.KT_RTPRECO && /\.(xlsx|csv)$/.test(n) && !/balancete|fornec|pagamento|extrato/i.test(n)){ const o = await KT_RTPRECO.reconhecer(f, buf); if (o && o.itens.length){ patch.precos = o; docs.push({nome:f.name, cat:"cadastro_itens", tipo:"Lista de produtos e preços", rel:"importante", resumo:`${o.itens.length} produto(s) · análise de preços por produto, categoria e local`}); continue; } }
        if (window.KT_RTFORN && /\.(xlsx|csv)$/.test(n)){ const o = await KT_RTFORN.reconhecer(f, buf); if (o){ patch.fornImp = {...(patch.fornImp || {}), [o.fonte]:o}; docs.push({nome:f.name, cat:"fornecedores", tipo:o.fonte === "balancete" ? "Balancete analítico (fornecedores)" : o.tipo === "transacoes" ? "Transações com fornecedores" : "Lista de fornecedores", rel:"importante", resumo:`${o.itens.length} fornecedor(es)${o.periodo ? " · " + o.periodo : ""}`}); if (o.fonte !== "balancete") continue; } }
        if (/\.xml$/.test(n)){ fiscais.push(f); continue; }
        if (/\.txt$/.test(n)){ const t = await texto(f, buf), h = t.slice(0, 300);
          if (/^﻿?\|0000\|LEC[DF]\|/m.test(h)){ const o = KT_SPED[/LECD/.test(h) ? "ecd" : "ecf"](t), cs = o ? contabis(o, t, f.name) : [], c = cs[cs.length - 1] || null, cat = /LECD/.test(h) ? "ecd" : "ecf"; contabeis.push(...cs);
            if (/LECF/.test(h) && window.KT_RTIRPJ){ const la = KT_RTIRPJ.lerLalur(t); if (la){ const an = la.ano || +String(c?.fim || "").slice(0, 4) || null; if (an){ patch.lalur = {...((tg ? e.rt?.lalur : e.lalur) || {}), ...(patch.lalur || {}), [an]:la}; docs.push({nome:f.name + " (LALUR/LACS)", cat:"ecf", tipo:"LALUR e LACS da ECF (partes A e B)", rel:"essencial", resumo:`${an}: adições ${KT_DD.mi(la.irpj.ad)} · exclusões ${KT_DD.mi(la.irpj.ex)} · prejuízo ${KT_DD.mi(la.prejIrpj)}`}); } } }
            if (c){ if (c.regime && !/arbitrado|imune|isenta/i.test(c.regime)) P.regime = c.regime; }
            docs.push({nome:f.name, cat, tipo:cat === "ecd" ? "ECD (SPED Contábil)" : "ECF", rel:REL_DE(cat), periodo:cs.length > 1 ? `${cs.length} exercícios (${cs.map(z => z.ano).join(", ")})` : c ? `${c.ini || ""} a ${c.fim || ""}` : "", resumo:c ? `receita bruta ${KT_DD.mi(c.recBruta)} · EBITDA ${KT_DD.mi(c.ebitda)} · lucro ${KT_DD.mi(c.ll)}${c.regime ? " · " + c.regime : ""}` : "lido sem balanço reconhecível"}); continue; }
          if (/^﻿?\|0000\|/.test(h)){ fiscais.push(f); continue; }
          if (/;|\t/.test(t.split(/\r?\n/)[0] || "") && /cfop|ncm|valor/i.test(t.split(/\r?\n/)[0])){ planilhas.push([f.name, csv(t)]); continue; }
          const cat = porTexto(t); if (cat === "contratos" && window.KT_RTCT){ contratos.push(KT_RTCT.analisar(f.name, t)); } docs.push(resumoTexto(f.name, cat, t, sinais, P)); continue; }
        if (/\.(xlsx|csv)$/.test(n)){ const rows = /\.xlsx$/.test(n) ? await IMP.lerXLSX(buf) : csv(await texto(f, buf)); planilhas.push([f.name, rows]); continue; }
        if (/\.(pdf|docx)$/.test(n)){ const t = await texto(f, buf); if (String(t).trim().length < 120){ docs.push({nome:f.name, cat:"outro", tipo:"Documento sem texto legível (digitalizado)", rel:"complementar", resumo:"peça a versão em texto ou Word"}); continue; }
          const cat = porTexto(t); if (cat === "contratos" && window.KT_RTCT) contratos.push(KT_RTCT.analisar(f.name, t));
          if (cat === "demonstracoes" && /\.pdf$/.test(n)){ const bl = balanco(t.split(/\n/).map(l => l.split(/\s{2,}|\t/)), f.name); if (bl && bl.recBruta > 0){ bl.ano = anoDoc(f.name, t); bl.arquivo = f.name; contabeis.push(bl); docs.push({nome:f.name, cat, tipo:"Balanço / DRE (PDF)", rel:"importante", periodo:bl.ano ? String(bl.ano) : "", resumo:`${bl.ano ? bl.ano + " · " : ""}receita ${KT_DD.mi(bl.recBruta)} · EBITDA ${KT_DD.mi(bl.ebitda)}`}); continue; } }
          docs.push(resumoTexto(f.name, cat, t, sinais, P)); continue; }
        docs.push({nome:f.name, cat:"outro", tipo:"Não reconhecido", rel:"complementar"}); }
      catch(err){ console.warn(f.name, err); docs.push({nome:f.name, cat:"outro", tipo:"Erro de leitura", rel:"complementar", resumo:err.message || ""}); } }
    /* fiscais em um lote (sem contar em dobro XML e SPED das mesmas notas) */
    if (fiscais.length){ onProg && onProg(`Lendo ${fiscais.length} arquivo(s) fiscal(is)…`); const r = await KT_RTF.importar(fiscais, emp, onProg); fiscal = r.A;
      const nx = fiscais.filter(f => /\.xml$/i.test(f.name)).length; if (nx) docs.push({nome:`${nx} XML`, cat:"xml", tipo:"XML de notas fiscais", rel:"essencial", resumo:`${r.ok} documento(s) lido(s)${r.ign ? `, ${r.ign} ignorado(s)` : ""}`});
      fiscais.filter(f => /\.txt$/i.test(f.name)).forEach(f => { const a = (r.A.arquivos || []).find(q => q.nome === f.name); docs.push({nome:f.name, cat:/Contrib/.test(a?.tipo || "") ? "efd_contrib" : "efd_icms", tipo:a?.tipo || "SPED", rel:"essencial", periodo:a?.periodo || ""}); }); }
    for (const [nome, rows] of planilhas){ const r = KT_RTF.planilha({...emp, fiscal:fiscal || emp.fiscal}, rows, nome), bl = r ? null : balanco(rows, nome);
      if (bl){ bl.ano = anoDoc(nome, rows.slice(0, 40).map(r => (r || []).join(" ")).join("\n")); bl.arquivo = nome; contabeis.push(bl); docs.push({nome, cat:"demonstracoes", tipo:"Balanço / balancete", rel:"importante", periodo:bl.ano ? String(bl.ano) : "", resumo:`${bl.ano ? bl.ano + " · " : ""}receita ${KT_DD.mi(bl.recBruta)} · EBITDA ${KT_DD.mi(bl.ebitda)} · ativo ${KT_DD.mi(bl.ativo)}`}); continue; }
      if (r){ fiscal = r.A; docs.push({nome, cat:/venda|saida|fatur/i.test(nome) ? "xml_vendas" : "rel_compras", tipo:"Planilha de " + (/venda|saida|fatur/i.test(nome) ? "vendas" : "compras"), rel:"importante", resumo:`${r.n} linhas`}); } else docs.push({nome, cat:"outro", tipo:"Planilha sem colunas de valor reconhecidas", rel:"complementar"}); }
    if (contabeis.length){ const c = juntarContabil(tg ? e.rt?.contabil : e.contabil, contabeis); if (c) patch.contabil = c; }
    if (fiscal) patch.fiscal = fiscal;
    if (extratos.length){ const r = KT_RTGIRO.resumir(extratos, tg ? e.rt?.extratos : e.extratos, KT_RTGIRO.ctxDe(e)); patch.extratos = {lista:r.lista, arquivos:r.arquivos, legado:r.legado || {}, em:r.em}; }
    if (contratos.length) patch.contratos = [...((tg ? e.rt?.contratos : e.contratos) || []), ...contratos].slice(-80);
    if (window.KT_RTGIRO) docs.forEach(d => { if (d.cat === "outro" || d.cat === "pacote"){ const k = KT_RTGIRO.catDoc(d.nome); if (k){ d.cat = k; d.tipo = (KT_RTGIRO.SP_DOCS.find(s => s[0] === k) || [])[1] || d.tipo; d.rel = "complementar"; d.resumo = "base do split payment"; } } });
    const em = new Date().toISOString().slice(0, 10); patch.docs = [...((tg ? e.rt?.docs : e.docs) || []), ...docs.map(d => ({...d, em}))].slice(-200);
    if (Object.keys(P).length) patch.p = P; if (Object.keys(sinais).length) patch.com = {sinais};
    return {patch, n:docs.length}; }
  /* bases acumuladas: balanços e balancetes por exercício e extratos bancários, com exclusão de cada um */
  function basesHtml(x, ed){ const e = x.e, tg = x.k === "t", c = tg ? e.rt?.contabil : e.contabil, X = tg ? e.rt?.extratos : e.extratos, Pr = c?.periodos?.length ? c.periodos : (c && c.recBruta > 0 ? [{...c, ano:anoC(c), arquivo:c.fonte}] : []);
    const mi = v => KT_DD.mi(v), dt = d => String(d || "").split("-").reverse().join("/");
    return `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:10px">
      <div class="card" style="padding:12px;display:flex;flex-direction:column;gap:6px"><b style="font-size:13.5px">Balanços e balancetes por exercício (${Pr.length})</b>
        ${Pr.length ? `<div class="tbl" data-modo="tabela"><table><thead><tr><th>Ano</th><th class="dd-num">Receita</th><th class="dd-num">EBITDA</th><th class="dd-num">Lucro</th><th>Arquivo</th><th></th></tr></thead><tbody>${Pr.map(p => `<tr><td><b>${p.ano || "—"}</b>${p === Pr[Pr.length - 1] ? ` <span class="sub" style="font-size:10.5px">base</span>` : ""}</td><td class="dd-num">${mi(p.recBruta)}</td><td class="dd-num">${mi(p.ebitda)}</td><td class="dd-num">${mi(p.ll)}</td><td style="font-size:11px">${esc(String(p.arquivo || p.fonte || "").slice(0, 40))}</td><td>${c?.periodos?.length ? `<button type="button" class="btn sm" data-rtd-per="${p.ano}" ${ed}>Excluir</button>` : ""}</td></tr>`).join("")}</tbody></table></div>
          <span class="sub" style="margin:0;font-size:11.5px">O exercício mais recente é a base do cálculo; os anteriores formam o histórico de crescimento e margem (valuation, fluxo de caixa e capital de giro até 2033). Para incluir mais, importe outros balanços, balancetes ou a ECD acima.</span>` : `<span class="sub" style="margin:0;font-size:12px">Nenhum balanço ainda. Importe acima balanços e balancetes de 2 ou 3 exercícios (Excel, PDF) ou a ECD: cada ano fica guardado separado.</span>`}</div>
      <div class="card" style="padding:12px;display:flex;flex-direction:column;gap:6px"><b style="font-size:13.5px">Extratos bancários (${(X?.arquivos || []).length})</b>
        ${(X?.arquivos || []).length ? `<div class="tbl" data-modo="tabela"><table><thead><tr><th>Arquivo</th><th>Período</th><th class="dd-num">Lançamentos</th><th></th></tr></thead><tbody>${X.arquivos.map(a => `<tr><td style="font-size:11.5px"><b>${esc(String(a.arquivo).slice(0, 38))}</b>${a.banco ? `<div class="sub" style="margin:0;font-size:10.5px">banco ${esc(a.banco)}${a.conta ? " · conta " + esc(a.conta) : ""}</div>` : ""}</td><td style="font-size:11.5px">${dt(a.ini)} a ${dt(a.fim)}</td><td class="dd-num">${a.n}${a.nPartes ? `<div class="sub" style="margin:0;font-size:10.5px">${a.nPartes} partes rel.</div>` : ""}</td><td><button type="button" class="btn sm" data-rtd-ext="${esc(a.arquivo)}" ${ed}>Excluir</button></td></tr>`).join("")}</tbody></table></div>
          <span class="sub" style="margin:0;font-size:11.5px">Vários extratos se somam (contas, bancos e anos diferentes) e vão direto para o split payment. Para incluir mais, importe acima (OFX, CSV, Excel ou PDF).</span>` : `<span class="sub" style="margin:0;font-size:12px">Nenhum extrato ainda. Importe acima os extratos de todas as contas (OFX, CSV, Excel ou PDF): eles vão direto para o split payment.</span>`}</div></div>`; }
  function bindBases(host, x, salvar){
    $$("[data-rtd-per]", host).forEach(b => b.onclick = () => { const an = +b.dataset.rtdPer, e = x.e, tg = x.k === "t", ct = tg ? e.rt?.contabil : e.contabil; if (!ct?.periodos || !confirm(`Excluir o exercício de ${an} da análise?`)) return;
      const fica = ct.periodos.filter(c => c.ano !== an); Promise.resolve(salvar({contabil:fica.length ? juntarContabil({hist:(ct.hist || []).filter(h => h.ano !== an)}, fica) : null})).then(() => toast(`Exercício de ${an} excluído`)); });
    $$("[data-rtd-ext]", host).forEach(b => b.onclick = () => { const nome = b.dataset.rtdExt, e = x.e, tg = x.k === "t"; if (!window.KT_RTGIRO || !confirm(`Excluir o extrato "${nome}"? O split payment é recalculado sem ele.`)) return;
      const docs = ((tg ? e.rt?.docs : e.docs) || []).filter(d => !(d.nome === nome && d.cat === "extratos"));
      Promise.resolve(salvar({extratos:KT_RTGIRO.remover(tg ? e.rt?.extratos : e.extratos, nome), docs})).then(() => toast(`Extrato excluído: ${nome}`)); });
  }
  /* balanço ou balancete em Excel/PDF (leitor de balancetes da Due Diligence) → receita, EBITDA e lucro */
  function balanco(rows, nome){ try{ const contas = KT_DD.lerTabela(rows); if (!contas || contas.length < 5) return null; const K = KT_DD.calc({contas, meses:12}); if (!(K.recBruta > 0) && !(K.AT > 0)) return null;
      return {fonte:`Balanço/balancete (${nome})`, recBruta:K.recBruta, recLiq:K.recLiq, ebitda:K.ebitda, ll:K.ll, lair:K.lair, ir:K.ir, ativo:K.AT, regime:"", ...(window.KT_RTGIRO ? {bal:KT_RTGIRO.itens(K)} : {})}; }catch(e){ return null; } }
  const REL_DE = cat => (LISTA.find(l => l[0] === cat) || [, , "complementar"])[2];
  function resumoTexto(nome, cat, t, sinais, P){ const x = nrm(t), d = {nome, cat, tipo:NOME[cat] || "Outro documento", rel:REL_DE(cat)};
    if (cat === "contrato_social"){ const cap = (t.match(/capital social[^\d]{0,40}R?\$?\s*([\d.,]+)/i) || [])[1], soc = (x.match(/socio/g) || []).length; d.resumo = `${cap ? "capital R$ " + cap + " · " : ""}${soc} menção(ões) a sócios`; if (/holding|participacoes/.test(x)) sinais.multi = true; }
    else if (cat === "cartao"){ const c = (t.match(/\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}/) || [])[0], cn = (t.match(/\d{2}\.\d{2}-\d-\d{2}/) || [])[0]; d.resumo = [c && "CNPJ " + c, cn && "CNAE " + cn].filter(Boolean).join(" · "); }
    else if (cat === "beneficios"){ sinais.benef = true; d.resumo = "benefício ou regime especial de ICMS: entra no diagnóstico (extinção entre 2029 e 2032)"; }
    else if (cat === "certidoes"){ d.resumo = /positiva com efeito/.test(x) ? "positiva com efeito de negativa" : /positiva/.test(x) ? "POSITIVA: há débitos" : "negativa"; }
    else if (cat === "saldos"){ sinais.saldo = true; d.resumo = "controle de saldo credor ou pedido de restituição"; }
    else if (cat === "suframa"){ sinais.zfm = true; P.zfm = "sim"; d.resumo = "documento da Zona Franca de Manaus"; }
    else if (cat === "contratos"){ d.resumo = "analisado na aba Contratos"; }
    return d; }
  /* ---------- situação da lista de documentos ---------- */
  function situacao(x){ const e = x.e, tg = x.k === "t", L = (tg ? e.rt?.docs : e.docs) || [], F = tg ? e.rt?.fiscal : e.fiscal, C = tg ? e.rt?.contratos : e.contratos, tem = new Set(L.map(d => d.cat));
    const comp = F?.comp || {}, vendXml = (F?.arquivos || []).some(a => a.tipo === "XML") && (F?.vend?.rb > 0), compXml = Object.values(comp).some(c => c.n);
    const ok = {xml_vendas:vendXml || tem.has("xml_vendas"), xml_compras:compXml && (F?.arquivos || []).some(a => a.tipo === "XML"), efd_icms:(F?.arquivos || []).some(a => /ICMS\/IPI/.test(a.tipo || "")), efd_contrib:(F?.arquivos || []).some(a => /Contribui/.test(a.tipo || "")),
      ecf:tem.has("ecf"), ecd:tem.has("ecd"), cartao:!!(e.rf || e.receita) || tem.has("cartao"), rel_compras:tem.has("rel_compras") || compXml, contrato_social:tem.has("contrato_social"), contratos:(C || []).length > 0, beneficios:tem.has("beneficios"), saldos:tem.has("saldos") || !!(F?.apur?.icmsSaldo || F?.apur?.pisSaldo),
      demonstracoes:tem.has("demonstracoes") || tem.has("ecd"), certidoes:tem.has("certidoes"), cadastro_itens:tem.has("cadastro_itens") || Object.keys(F?.ncm || {}).length > 5, suframa:tem.has("suframa"), grupo:tem.has("grupo")};
    const zfm = String(e.uf || "").toUpperCase() === "AM", L2 = LISTA.filter(l => l[0] !== "suframa" || zfm), tot = L2.reduce((a, l) => a + REL[l[2]], 0), got = L2.reduce((a, l) => a + (ok[l[0]] ? REL[l[2]] : 0), 0);
    return {ok, pct:Math.round(got / tot * 100), falta:L2.filter(l => !ok[l[0]]), L2}; }
  /* ---------- tela ---------- */
  function html(x, ed){ const e = x.e, tg = x.k === "t", st = situacao(x), L = ((tg ? e.rt?.docs : e.docs) || []).slice().sort((a, b) => (REL[b.rel] || 0) - (REL[a.rel] || 0)), A = (tg ? e.rt?.q : e.q) || {};
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:flex-end"><div><h3 style="margin:0">Documentos da empresa</h3><p class="sub" style="margin:2px 0 0;font-size:12px">Envie tudo de uma vez (vários arquivos ou .zip): o sistema reconhece cada documento, organiza pela relevância e leva para a análise certa.</p></div>
        <div style="text-align:right"><div class="eyebrow">Dossiê de documentos</div><b style="font-size:22px;color:${st.pct >= 80 ? "var(--ok)" : st.pct >= 50 ? "var(--warn)" : "var(--bad)"}">${st.pct}%</b></div></div>
      <label class="rt-drop" style="display:block;border:2px dashed var(--line-2);border-radius:12px;padding:18px;text-align:center;cursor:pointer"><b>Importar documentos</b><br><span class="sub" style="font-size:12px">XML, ZIP, SPED (EFD ICMS/IPI, EFD Contribuições, ECD, ECF), PDF, Word, Excel ou CSV</span><input type="file" id="rtd-file" multiple accept=".xml,.zip,.txt,.pdf,.docx,.xlsx,.csv" hidden ${ed}></label><div id="rtd-prog" class="sub" style="margin:0;font-size:12px"></div>
      <div class="tbl"><table><thead><tr><th>Documento-base</th><th>Relevância</th><th>Período</th><th>Para quê</th><th>Situação</th></tr></thead><tbody>${st.L2.map(l => `<tr><td style="font-size:12.5px"><b>${esc(l[1])}</b></td><td><span class="rt-chip" style="color:${RELC[l[2]]}">${l[2]}</span></td><td style="font-size:12px">${esc(l[3])}</td><td style="font-size:12px;min-width:200px">${esc(l[4])}</td><td style="font-size:12px;font-weight:700;color:${st.ok[l[0]] ? "var(--ok)" : "var(--muted)"}">${st.ok[l[0]] ? "✓ recebido" : `pendente <button type="button" class="btn sm" data-rtd-inc="${esc(l[0])}" ${ed} style="margin-left:6px">Incluir</button>`}</td></tr>`).join("")}</tbody></table></div><input type="file" id="rtd-file-cat" multiple hidden>
      ${st.falta.length ? `<p class="sub" style="margin:0;font-size:12px"><b>Pedir ao cliente:</b> ${st.falta.map(l => esc(l[1])).join("; ")}.</p>` : `<p style="margin:0;font-size:12.5px;color:var(--ok)">Documentação completa para o diagnóstico.</p>`}
      ${L.length ? `<b style="font-size:13px">Documentos recebidos (${L.length}), por relevância</b><div class="tbl"><table><thead><tr><th>Arquivo</th><th>Reconhecido como</th><th>Relevância</th><th>Resumo</th><th></th></tr></thead><tbody>${L.slice(0, 60).map(d => `<tr><td style="font-size:12px">${esc(d.nome)}<div class="sub" style="margin:0;font-size:10.5px">${esc(d.em || "")}${d.periodo ? " · " + esc(d.periodo) : ""}</div></td><td style="font-size:12px">${esc(d.tipo)}</td><td><span class="rt-chip" style="color:${RELC[d.rel] || "var(--muted)"}">${d.rel || "—"}</span></td><td style="font-size:12px;min-width:200px">${esc(d.resumo || "")}</td><td><button type="button" class="btn sm" data-rtd-del="${esc(d.nome)}" ${ed} aria-label="Excluir documento">Excluir</button></td></tr>`).join("")}</tbody></table></div>` : ""}
      ${basesHtml(x, ed)}</div>
    ${segCard(x, ed)}${zfmCard(x, ed)}
    <div class="card" style="display:flex;flex-direction:column;gap:6px"><h3 style="margin:0">Perguntas sobre a reforma tributária</h3><p class="sub" style="margin:0;font-size:12px">Sim ou não, com explicação quando precisar, e o documento que comprova (opcional). As respostas alimentam o segmento, os parâmetros do cálculo, os pontos de atenção e o dossiê.</p>
      ${[["Perfil da empresa", PERFIL], ["Preparação para a reforma", KT_RT.Q.map(([id, txt, , area]) => [id, txt, area])]].map(([tit, L]) => `<div class="eyebrow" style="margin-top:6px">${tit}</div>` + L.map(([id, txt, area]) => { const a = A[id] || {}, v = a.v || (typeof a === "string" ? a : "");
        return `<div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 8px;align-items:center;font-size:12.5px;border-top:1px solid var(--line);padding-top:6px"><span>${esc(txt)}${area ? ` <span class="sub" style="font-size:11px">· ${area}</span>` : ""}</span>
          <select data-rtq="${id}" ${ed}><option value="">—</option>${[["sim", "Sim"], ["parcial", "Parcial"], ["nao", "Não"], ["na", "Não se aplica"]].map(([k, l]) => `<option value="${k}" ${v === k ? "selected" : ""}>${l}</option>`).join("")}</select>
          <input data-rtqn="${id}" value="${esc(a.n || "")}" placeholder="Explicação (opcional)" ${ed} style="grid-column:1/2;font-size:12px">
          <label class="btn sm" style="cursor:pointer;white-space:nowrap">${a.doc ? "✓ " + esc(String(a.doc).slice(0, 18)) : "Anexar documento"}<input type="file" data-rtqa="${id}" hidden ${ed}></label></div>`; }).join("")).join("")}</div>`; }
  /* perguntas de perfil: viram parâmetros e sinais do cálculo */
  const PERFIL = [["p_exp", "A empresa exporta?", "Créditos"], ["p_imp", "Importa insumos ou mercadorias?", "Caixa"], ["p_zfm", "Opera na Zona Franca de Manaus ou em Área de Livre Comércio?", "ZFM"], ["p_grupo", "Faz parte de grupo com mais de um CNPJ?", "Estrutura societária"],
    ["p_folha", "A folha de pagamento passa de 40% dos custos?", "Custo e preço"], ["p_pf", "A maior parte das vendas é para consumidor final ou pessoa física?", "Custo e preço"], ["p_simples", "A empresa é optante do Simples Nacional?", "Regime"], ["p_st", "Opera com substituição tributária de ICMS?", "Custo e preço"], ["p_longo", "Tem contratos de venda ou de prestação com prazo além de 2027?", "Contratos"]];
  function efeitoPerfil(id, v){ const sim = v === "sim", o = {};
    if (id === "p_exp" && sim) o.com = {sinais:{saldo:true}}; if (id === "p_imp" && sim) o.com = {sinais:{import:true}}; if (id === "p_zfm") { o.p = {zfm:sim ? "sim" : "nao", zfmModo:sim ? (v === "parcial" ? "misto" : "total") : "nao"}; if (sim || v === "parcial") o.com = {sinais:{zfm:true}}; }
    if (id === "p_grupo" && sim) o.com = {sinais:{multi:true}}; if (id === "p_pf") o.p = {b2b:sim ? 20 : ""}; if (id === "p_simples" && sim) o.p = {regime:"Simples Nacional"}; if (id === "p_longo" && sim) o.com = {sinais:{contrato:true}};
    return o; }
  /* Zona Franca de Manaus: modo, participação, natureza do bem e IPI */
  function zfmCard(x, ed){ const P = (x.k === "t" ? x.e.rt?.p : x.e.p) || {}, R = x.R || KT_RT.simular(x.e), m = R.p.zfmModo || "nao", o = (k, l, v) => `<option value="${k}" ${String(v) === String(k) ? "selected" : ""}>${l}</option>`;
    return `<div class="card" style="display:flex;flex-direction:column;gap:8px"><h3 style="margin:0">Zona Franca de Manaus</h3>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px">
        <label style="font-size:12px">Produção na ZFM<select data-rtz="zfmModo" ${ed}>${o("nao", "Não", m)}${o("total", "Sim, toda a produção na ZFM", m)}${o("misto", "Parte na ZFM e parte no restante do país", m)}${o("alc", "Área de Livre Comércio", m)}</select></label>
        ${m !== "nao" ? `${m === "misto" ? `<label style="font-size:12px">Receita produzida na ZFM (%)<input type="number" min="1" max="99" data-rtz="zfmShare" value="${esc(P.zfmShare ?? 50)}" ${ed}></label><label style="font-size:12px">Segmento da unidade fora da ZFM<select data-rtz="segFora" ${ed}>${o("", "o mesmo da empresa", P.segFora || "")}${B.SEG.map(s => o(s.id, esc(s.n), P.segFora || "")).join("")}</select></label>` : ""}
          ${m !== "alc" ? `<label style="font-size:12px">Natureza dos produtos (crédito de IBS)<select data-rtz="zfmPct" ${ed}>${o("55", "Consumo final (55%)", P.zfmPct ?? 55)}${o("75", "Intermediário (75%)", P.zfmPct)}${o("90.25", "Capital (90,25%)", P.zfmPct)}${o("100", "Informática e outros (100%)", P.zfmPct)}</select></label>
          <label style="font-size:12px">IPI na Tipi de 31/12/2023<select data-rtz="zfmIpiAlto" ${ed}>${o("nao", "Abaixo de 6,5% (CBS 6%)", P.zfmIpiAlto || "nao")}${o("sim", "6,5% ou mais (CBS 2%)", P.zfmIpiAlto)}</select></label>
          <label style="font-size:12px">Crédito estímulo de ICMS hoje (% do ICMS)<input type="number" data-rtz="zfmEstim" value="${esc(P.zfmEstim ?? 75)}" ${ed}></label>` : ""}` : ""}</div>
      ${R.unidades ? `<div class="tbl"><table><thead><tr><th>Unidade</th><th class="dd-num">Receita</th><th class="dd-num">Carga hoje</th><th class="dd-num">2027</th><th class="dd-num">2033</th><th class="dd-num">Variação</th></tr></thead><tbody>${R.unidades.map(u => `<tr><td><b>${esc(u.nomeUn)}</b> <span class="sub" style="font-size:11px">${esc(u.p.seg.n.split(" (")[0])}</span></td><td class="dd-num">${KT_DD.mi(u.p.rb)} <span class="sub">(${Math.round(u.shareUn * 100)}%)</span></td><td class="dd-num">${KT_RT.pcs(u.atual)}</td><td class="dd-num">${KT_RT.pcs(u.anos[1].c)}</td><td class="dd-num">${KT_RT.pcs(u.fim.c)}</td><td class="dd-num" style="color:${u.dc2033 > 0 ? "var(--bad)" : "var(--ok)"}">${KT_RT.pp(u.dc2033)}</td></tr>`).join("")}<tr><td><b>Empresa (soma)</b></td><td class="dd-num"><b>${KT_DD.mi(R.p.rb)}</b></td><td class="dd-num"><b>${KT_RT.pcs(R.atual)}</b></td><td class="dd-num">${KT_RT.pcs(R.anos[1].c)}</td><td class="dd-num"><b>${KT_RT.pcs(R.fim.c)}</b></td><td class="dd-num"><b>${KT_RT.pp(R.dc2033)}</b></td></tr></tbody></table></div>` : ""}
      ${m !== "nao" ? `<p class="sub" style="margin:0;font-size:11.5px">${m === "alc" ? "Área de Livre Comércio: só crédito presumido de CBS de 6% na venda para fora (art. 467)." : "Regras aplicadas: hoje, IPI isento, PIS/Cofins reduzidos e crédito estímulo de ICMS; no modelo novo, crédito presumido de IBS sobre o saldo devedor (art. 450), de CBS de 6% ou 2% (arts. 450 e 454) e de IBS nas compras nacionais (art. 447)."} Com documentos fiscais, vale a apuração dos documentos.</p>` : `<p class="sub" style="margin:0;font-size:12px">Empresa fora da ZFM. Se vende para a ZFM ou para ALC, a remessa a habilitado tem alíquota zero (art. 445).</p>`}</div>`; }
  /* segmento pelo CNAE principal e pelos secundários */
  function segCard(x, ed){ const e = x.e, P = (x.k === "t" ? e.rt?.p : e.p) || {}, L = B.segsDe(x.k === "t" ? {...e, rf:e.receita} : e), at = (B.SEG.find(s => s.id === P.seg) || B.segDe(e));
    return `<div class="card" style="display:flex;flex-direction:column;gap:8px"><h3 style="margin:0">Segmento da empresa</h3>
      <p class="sub" style="margin:0;font-size:12px">Identificado pelo CNAE (Receita Federal). Os secundários também aparecem; escolha o que melhor representa a receita. Fora dos 20 segmentos, use "Outros setores" e dê o nome.</p>
      ${L.length ? `<div class="tbl"><table><thead><tr><th>CNAE</th><th>Atividade</th><th>Tipo</th><th>Segmento</th><th></th></tr></thead><tbody>${L.map(c => `<tr><td class="mono" style="font-size:12px">${esc(c.cnae)}</td><td style="font-size:12px">${esc(c.desc || "")}</td><td style="font-size:12px">${c.tipo}</td><td style="font-size:12px"><b>${esc(c.seg.n)}</b></td><td>${c.seg.id === at.id ? `<span style="color:var(--ok);font-size:12px;font-weight:700">✓ em uso</span>` : `<button type="button" class="btn sm" data-rtseg="${c.seg.id}" ${ed}>Usar</button>`}</td></tr>`).join("")}</tbody></table></div>` : `<p class="sub" style="margin:0;font-size:12px">Sem CNAE: informe no cadastro ou busque o CNPJ na Receita.</p>`}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px"><label style="font-size:12px">Segmento usado no cálculo<select data-rtsegsel ${ed}>${B.SEG.map(s => `<option value="${s.id}" ${s.id === at.id ? "selected" : ""}>${esc(s.n)}</option>`).join("")}</select></label>
        <label style="font-size:12px">Nome do segmento (outros setores)<input data-rtsegn value="${esc(P.segNome || "")}" placeholder="ex.: Agência de publicidade" ${ed}></label></div></div>${window.KT_RTGIRO ? KT_RTGIRO.vDocs(x, ed, "Documentos para o split payment") : ""}`; }
  function bind(host, x, salvar){ if (window.KT_RTGIRO) KT_RTGIRO.bindDocs(host, x); const fi = $("#rtd-file", host), pg = $("#rtd-prog", host), drop = $(".rt-drop", host);
    const go = async fs => { if (!fs.length) return; try{ const r = await processar(fs, x, t => { if (pg) pg.textContent = t; }); await salvar(r.patch); avisar(r.patch); if (r.patch.fornImp && window.KT_RTFORN) setTimeout(() => KT_RTFORN.identificar(x, salvar, {silencioso:true}), 400); toast(`${r.n} documento(s) reconhecido(s) e organizado(s)`); }catch(e){ console.error(e); toast(e.message || "Não foi possível ler os documentos", 6000); if (pg) pg.textContent = ""; } };
    if (fi) fi.onchange = () => go([...fi.files]);
    /* incluir um documento pendente: o arquivo é analisado na hora; se não for reconhecido, fica na categoria escolhida */
    const fc = $("#rtd-file-cat", host); let cat = null;
    $$("[data-rtd-inc]", host).forEach(b => b.onclick = () => { cat = b.dataset.rtdInc; if (fc){ fc.value = ""; fc.click(); } });
    if (fc) fc.onchange = async () => { const fs = [...fc.files]; if (!fs.length) return; try{ const r = await processar(fs, x, t => { if (pg) pg.textContent = t; }); const nomes = new Set(fs.map(f => f.name)); if (cat === "fornecedores" && !r.patch.fornImp && window.KT_RTFORN) for (const f of fs){ try{ const L = await KT_RTFORN.linhas(f), o = KT_RTFORN.lerLista(L, f.name) || KT_RTFORN.lerBalancete(L, f.name); if (o) r.patch.fornImp = {...(r.patch.fornImp || {}), [o.fonte]:o}; }catch(er){} }
        (r.patch.docs || []).forEach(dd => { if (nomes.has(dd.nome) && (dd.cat === "outro" || !dd.cat)){ dd.cat = cat; dd.tipo = NOME[cat] || dd.tipo; dd.rel = REL_DE(cat); } });
        await salvar(r.patch); avisar(r.patch); if (r.patch.fornImp && window.KT_RTFORN) setTimeout(() => KT_RTFORN.identificar(x, salvar, {silencioso:true}), 400); const nv = (r.patch.docs || []).filter(dd => nomes.has(dd.nome)); toast(nv.length ? nv.map(dd => `${dd.nome}: ${dd.tipo}${dd.resumo ? " · " + dd.resumo : ""}`).join(" | ") : "Documento incluído", 7000); }catch(er){ console.error(er); toast(er.message || "Não foi possível ler o documento", 6000); } if (pg) pg.textContent = ""; };
    /* excluir um documento incluído por engano (e os dados que vieram só dele) */
    $$("[data-rtd-del]", host).forEach(b => b.onclick = () => { const nome = b.dataset.rtdDel, e = x.e, tg = x.k === "t", L = ((tg ? e.rt?.docs : e.docs) || []), dd = L.find(z => z.nome === nome); if (!dd) return;
      if (!confirm(`Excluir o documento "${nome}"? Os dados que vieram só dele saem da análise.`)) return;
      const resto = L.filter(z => z !== dd), tem = c => resto.some(z => z.cat === c || (Array.isArray(c) && c.includes(z.cat))), patch = {docs:resto};
      const FISC = ["xml_vendas", "xml_compras", "efd_icms", "efd_contrib", "rel_compras"];
      if (FISC.includes(dd.cat) && !resto.some(z => FISC.includes(z.cat))) patch.fiscal = null;
      if (["ecd", "ecf", "demonstracoes"].includes(dd.cat)){ const ct = tg ? e.rt?.contabil : e.contabil, fica = (ct?.periodos || []).filter(c => c.arquivo !== nome);
        patch.contabil = ct?.periodos?.length ? (fica.length ? juntarContabil({hist:(ct.hist || []).filter(h => fica.some(c => c.ano === h.ano) || !ct.periodos.some(c => c.ano === h.ano))}, fica) : null) : (resto.some(z => ["ecd", "ecf", "demonstracoes"].includes(z.cat)) ? ct : null); }
      if (dd.cat === "extratos" && window.KT_RTGIRO) patch.extratos = KT_RTGIRO.remover(tg ? e.rt?.extratos : e.extratos, nome);
      if (dd.cat === "fornecedores"){ const I = (tg ? e.rt?.fornImp : e.fornImp) || {}; const fi = {}; Object.entries(I).forEach(([k, o]) => { if (o && o.arquivo === nome) fi[k] = null; }); if (Object.keys(fi).length) patch.fornImp = fi; }
      if (dd.cat === "contratos") patch.contratos = ((tg ? e.rt?.contratos : e.contratos) || []).filter(c => c.nome !== nome);
      Promise.resolve(salvar(patch)).then(() => toast(`Documento excluído: ${nome}`)); });
    bindBases(host, x, salvar);
    if (drop){ drop.ondragover = ev => { ev.preventDefault(); drop.style.borderColor = "var(--glow)"; }; drop.ondragleave = () => { drop.style.borderColor = ""; }; drop.ondrop = ev => { ev.preventDefault(); drop.style.borderColor = ""; go([...ev.dataTransfer.files]); }; }
    const quem = () => ({em:new Date().toISOString(), por:Store.me?.email || ""});
    $$("[data-rtq]", host).forEach(s => s.onchange = () => salvar({q:{[s.dataset.rtq]:{v:s.value, ...quem()}}, ...efeitoPerfil(s.dataset.rtq, s.value)}));
    $$("[data-rtqn]", host).forEach(i => i.onchange = () => salvar({q:{[i.dataset.rtqn]:{n:i.value.trim(), ...quem()}}}));
    $$("[data-rtqa]", host).forEach(i => i.onchange = async () => { const f = i.files[0]; if (!f) return; try{ const r = await processar([f], x, t => { if (pg) pg.textContent = t; }); const q = {[i.dataset.rtqa]:{doc:f.name, ...quem()}}; await salvar({...r.patch, q:{...(r.patch.q || {}), ...q}}); toast("Documento anexado e analisado"); }catch(e){ console.error(e); toast(e.message || "Não foi possível ler o documento", 6000); } });
    $$("[data-rtseg]", host).forEach(b => b.onclick = () => salvar({p:{seg:b.dataset.rtseg}}));
    $$("[data-rtz]", host).forEach(i => i.onchange = () => salvar({p:{[i.dataset.rtz]:i.value, ...(i.dataset.rtz === "zfmModo" ? {zfm:i.value === "nao" ? "nao" : "sim"} : {})}, ...(i.dataset.rtz === "zfmModo" && i.value !== "nao" ? {com:{sinais:{zfm:true}}} : {})}));
    const ss = $("[data-rtsegsel]", host); if (ss) ss.onchange = () => salvar({p:{seg:ss.value}});
    const sn = $("[data-rtsegn]", host); if (sn) sn.onchange = () => salvar({p:{segNome:sn.value.trim()}});
    $$("[data-rti]", host).forEach(i => i.onchange = () => { const k = i.dataset.rti, v = i.value.trim(), extra = {};
      if (k === "exportPct" && +v > 10) extra.com = {sinais:{saldo:true}}; if (k === "importa" && /^s/i.test(v)) extra.com = {sinais:{import:true}}; if (k === "ncnpj" && +v > 1) extra.com = {sinais:{multi:true}};
      salvar({ini:{[k]:v}, ...extra}); }); }
  window.KT_RTDOC = {LISTA, juntarContabil, basesHtml, bindBases, processar, situacao, html, bind};
})();
