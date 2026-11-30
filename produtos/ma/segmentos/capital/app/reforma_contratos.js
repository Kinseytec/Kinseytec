/* ================= REFORMA TRIBUTÁRIA · ANÁLISE DE CONTRATOS =================
   Lê contratos de fornecimento, prestação de serviços, locação e distribuição (PDF, Word ou texto) e aponta o que a
   reforma muda: vigência depois de 2027 (CBS cheia) e de 2029 (transição do ICMS e do ISS), ausência de cláusula de
   reequilíbrio por mudança tributária, preço com tributos inclusos ("por dentro"), tributos extintos citados
   nominalmente (PIS, Cofins, ICMS, ISS, IPI), índice de reajuste sem relação com a carga, retenções, exclusividade e
   multa por rescisão. Guarda só o resultado (datas, pontos e trechos curtos), nunca o texto inteiro do contrato.
   Pré-análise automática: a revisão e a redação final são do jurídico. */
if (window.KT_RT) (() => {
  const nrm = t => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ");
  const MES = {janeiro:1, fevereiro:2, marco:3, abril:4, maio:5, junho:6, julho:7, agosto:8, setembro:9, outubro:10, novembro:11, dezembro:12};
  async function texto(f){ const buf = await f.arrayBuffer();
    if (/\.pdf$/i.test(f.name)) return (await IMP.lerPDF(buf)).map(r => Array.isArray(r) ? r.join(" ") : r).join("\n");
    if (/\.docx$/i.test(f.name)){ const d = await IMP.lerDOCX(buf); return [...(d.linhas || []), ...(d.tabela || [])].map(r => Array.isArray(r) ? r.join(" ") : r).join("\n"); }
    try{ return new TextDecoder("utf-8", {fatal:true}).decode(buf); }catch(e){ return new TextDecoder("windows-1252").decode(buf); } }
  const trecho = (t, i, n = 160) => t.slice(Math.max(0, i - 40), i + n).replace(/\s+/g, " ").trim();
  function datas(t){ const L = []; let m; const re = /(\d{1,2})[\/.](\d{1,2})[\/.](\d{4})/g; while ((m = re.exec(t))) L.push(new Date(+m[3], +m[2] - 1, +m[1]));
    const re2 = /(\d{1,2}) de (janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro) de (\d{4})/g; while ((m = re2.exec(t))) L.push(new Date(+m[3], MES[m[2]] - 1, +m[1]));
    return L.filter(d => d.getFullYear() > 1990 && d.getFullYear() < 2080); }
  function analisar(nome, bruto){ const t = nrm(bruto), F = [], add = (nivel, ponto, rec, i) => F.push({nivel, ponto, rec, tr:i != null && i >= 0 ? trecho(t, i) : ""});
    const D = datas(t), assin = D.length ? new Date(Math.min(...D)) : null; let fim = D.length ? new Date(Math.max(...D)) : null;
    const pz = t.match(/(prazo|vigencia|vigorara)[^.]{0,80}?(\d{1,3})\s*(\(\w+\)\s*)?(meses|anos)/);
    if (pz && assin){ const q = +pz[2], f2 = new Date(assin); f2.setMonth(f2.getMonth() + (pz[4] === "anos" ? q * 12 : q)); if (!fim || f2 > fim) fim = f2; }
    const indet = /prazo indeterminado|renovad[ao] automaticamente|renovacao automatica|prorroga(do|da|cao) automatica/.test(t);
    const longo = indet || (fim && fim.getFullYear() >= 2027);
    const iReeq = t.search(/reequilibrio|equilibrio economico|alteracao (da|na) (legislacao|carga) tributaria|criacao,? (alteracao|majoracao|extincao)[^.]{0,40}tribut|(majoracao|reducao) de (tributos|impostos)|fato do principe|novos tributos|reforma tributaria|revisao (do|dos) preco[^.]{0,60}tribut/);
    const iIncl = t.search(/(impostos|tributos|encargos)[^.]{0,30}(inclusos|incluidos|ja incluidos|embutidos)|preco[^.]{0,60}(inclui|incluira|contempla)[^.]{0,40}(impostos|tributos)|todos os (impostos|tributos)/);
    const iLiq = t.search(/liquido de (tributos|impostos)|gross[- ]?up|acrescid[oa]s? (dos|de) (tributos|impostos)|(tributos|impostos) (serao|sera) acrescid/);
    const extintos = ["pis", "cofins", "icms", "iss", "ipi"].filter(x => new RegExp(`\\b${x}\\b`).test(t)), iExt = extintos.length ? t.search(new RegExp(`\\b(${extintos.join("|")})\\b`)) : -1;
    const idx = (t.match(/\b(ipca|igp-?m|inpc|igp-?di|incc)\b/) || [])[1], iRet = t.search(/retenc(ao|oes)|reter[aã]?\b|retido/), iExc = t.search(/exclusividade|exclusivo/), iMul = t.search(/multa[^.]{0,60}rescis/);
    const tipo = /locacao|locador|locatario/.test(t) ? "Locação" : /prestacao de servicos|prestador|tomador/.test(t) ? "Prestação de serviços" : /fornecimento|fornecedor|compra e venda|comprador|vendedor/.test(t) ? "Fornecimento / compra e venda" : /distribui|representa/.test(t) ? "Distribuição / representação" : "Outro";
    if (longo && iReeq < 0) add("alto", `Vigência ${indet ? "indeterminada ou renovável" : "até " + fim.toLocaleDateString("pt-BR")} sem cláusula de reequilíbrio por mudança tributária`, "Incluir cláusula de reequilíbrio tributário (modelo abaixo) antes de 2027; sem ela, a variação de carga fica com uma das partes");
    else if (iReeq >= 0) add("ok", "Tem cláusula de revisão ou reequilíbrio por mudança tributária", "Conferir se alcança a substituição de tributos (CBS, IBS e Imposto Seletivo) e não só a majoração", iReeq);
    if (iIncl >= 0) add(longo ? "alto" : "medio", "Preço com tributos inclusos (por dentro)", "No novo modelo o tributo é destacado por fora: definir preço líquido de tributos + CBS/IBS destacados, ou regra de conversão do preço em 2027 e em cada ano da transição", iIncl);
    if (iLiq >= 0) add("ok", "Preço líquido de tributos ou com tributos acrescidos (gross-up)", "Atualizar a lista de tributos para CBS, IBS e Imposto Seletivo", iLiq);
    if (extintos.length) add(longo ? "medio" : "baixo", `Cita tributos que serão extintos: ${extintos.map(x => x.toUpperCase()).join(", ")}`, "Atualizar a redação para CBS, IBS e Imposto Seletivo (e para a transição de 2029 a 2032 no ICMS e no ISS)", iExt);
    if (longo && idx) add("medio", `Reajuste por ${idx.toUpperCase()}, sem relação com a carga tributária`, "O índice não capta a mudança de tributo: combinar reajuste inflacionário com a cláusula de reequilíbrio tributário");
    if (iRet >= 0) add("medio", "Prevê retenção de tributos na fonte", "Revisar as retenções diante do split payment (recolhimento na liquidação financeira)", iRet);
    if (iExc >= 0 && longo) add("baixo", "Exclusividade em contrato longo", "Com crédito condicionado ao pagamento, avaliar a regularidade fiscal da contraparte exclusiva", iExc);
    if (iMul >= 0 && longo && iReeq < 0) add("baixo", "Multa por rescisão sem cláusula tributária", "Sem reequilíbrio, a saída do contrato tem custo: negociar o aditivo antes de 2027", iMul);
    if (!fim && !indet) add("medio", "Vigência não identificada", "Conferir a vigência manualmente");
    const nota = F.filter(f => f.nivel === "alto").length ? "alto" : F.filter(f => f.nivel === "medio").length ? "medio" : "baixo";
    return {nome, tipo, fim:fim ? fim.toISOString().slice(0, 10) : "", indet, longo, idx:idx || "", nota, F:F.slice(0, 10), em:new Date().toISOString().slice(0, 10)}; }
  async function importar(files){ const R = []; for (const f of files){ try{ const t = await texto(f); if (String(t).trim().length < 200){ R.push({nome:f.name, erro:"sem texto legível (documento digitalizado? peça a versão em texto ou Word)"}); continue; } R.push(analisar(f.name, t)); }catch(e){ R.push({nome:f.name, erro:e.message || "erro de leitura"}); } } return R; }
  const CLAUSULA = "Cláusula de reequilíbrio tributário. Os preços deste contrato foram fixados considerando a legislação tributária vigente na data da assinatura. Na hipótese de criação, extinção, substituição ou alteração de tributos, de suas alíquotas, bases de cálculo, regimes ou do direito a crédito, inclusive em razão da Emenda Constitucional 132/2023 e da Lei Complementar 214/2025 e de sua regulamentação (CBS, IBS e Imposto Seletivo, e a redução gradual do ICMS e do ISS entre 2029 e 2033), que comprovadamente altere o custo ou a carga das partes, os preços serão revistos para restabelecer o equilíbrio econômico-financeiro original, a partir da vigência da alteração, mediante demonstração por memória de cálculo. A partir da vigência da CBS e do IBS, os preços serão expressos líquidos desses tributos, que serão destacados no documento fiscal e acrescidos ao preço.";
  const NC = {alto:"var(--bad)", medio:"var(--warn)", baixo:"var(--glow)", ok:"var(--ok)"};
  function html(L, ed){ return `<div style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center"><p class="sub" style="margin:0;font-size:12px">Contratos de fornecimento, prestação de serviços, locação e distribuição em PDF (com texto), Word ou TXT. O sistema guarda só o resultado.</p>
      <label class="btn sm primary" style="cursor:pointer">Analisar contratos<input type="file" id="rtc-file" multiple accept=".pdf,.docx,.txt" hidden ${ed}></label></div><div id="rtc-prog" class="sub" style="margin:0"></div>
    ${L.length ? `<div class="tbl"><table><thead><tr><th>Contrato</th><th>Tipo</th><th>Vigência</th><th>Risco</th><th>Pontos e recomendações</th><th></th></tr></thead><tbody>${L.map((c, i) => c.erro ? `<tr><td>${esc(c.nome)}</td><td colspan="4" class="sub">${esc(c.erro)}</td><td><button type="button" class="btn sm" data-rtc-del="${i}" ${ed}>Remover</button></td></tr>` : `<tr><td style="min-width:140px"><b>${esc(c.nome)}</b><div class="sub" style="margin:0;font-size:11px">analisado em ${c.em.split("-").reverse().join("/")}</div></td><td style="font-size:12px">${esc(c.tipo)}</td><td style="font-size:12px;white-space:nowrap">${c.indet ? "indeterminada" : c.fim ? c.fim.split("-").reverse().join("/") : "—"}${c.idx ? `<div class="sub" style="margin:0;font-size:11px">${c.idx.toUpperCase()}</div>` : ""}</td>
      <td><b style="color:${NC[c.nota]}">${c.nota === "medio" ? "médio" : c.nota}</b></td><td style="font-size:12px;min-width:280px">${c.F.map(f => `<div style="margin-bottom:5px"><b style="color:${NC[f.nivel]}">${esc(f.ponto)}</b><br>${esc(f.rec)}${f.tr ? `<div class="sub" style="margin:1px 0 0;font-size:11px">“…${esc(f.tr)}…”</div>` : ""}</div>`).join("")}</td><td><button type="button" class="btn sm" data-rtc-del="${i}" ${ed}>Remover</button></td></tr>`).join("")}</tbody></table></div>` : `<div class="empty">Nenhum contrato analisado.</div>`}
    <details><summary style="cursor:pointer;font-weight:700;font-size:13px">Modelo de cláusula de reequilíbrio tributário</summary><p style="font-size:12.5px;margin:8px 0 0">${esc(CLAUSULA)}</p><p class="sub" style="margin:4px 0 0;font-size:11.5px">Sugestão de redação para o jurídico adaptar ao contrato.</p></details></div>`; }
  function bind(host, L, salvar){ const inp = $("#rtc-file", host), pg = $("#rtc-prog", host);
    if (inp) inp.onchange = async () => { const fs = [...inp.files]; if (!fs.length) return; pg.textContent = `Lendo ${fs.length} contrato(s)…`; const R = await importar(fs); await salvar([...L, ...R].slice(-80)); toast(`${R.filter(r => !r.erro).length} contrato(s) analisado(s)`); };
    $$("[data-rtc-del]", host).forEach(b => b.onclick = () => { const M = L.slice(); M.splice(+b.dataset.rtcDel, 1); salvar(M); }); }
  function resumo(L){ const ok = (L || []).filter(c => !c.erro); return {n:ok.length, alto:ok.filter(c => c.nota === "alto").length, longo:ok.filter(c => c.longo).length, semReeq:ok.filter(c => c.longo && c.F.some(f => /sem cláusula de reequilíbrio/.test(f.ponto))).length}; }
  window.KT_RTCT = {analisar, importar, html, bind, resumo, CLAUSULA};
})();
