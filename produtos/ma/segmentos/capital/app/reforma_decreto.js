/* ================= REFORMA TRIBUTÁRIA · DECRETO 13.194/2026 (2ª VERSÃO DO REGULAMENTO DA CBS) =================
   Altera o Decreto 12.955/2026 (publicado em 02/12/2026, DOU extra; vigente na publicação; Zona Franca de Manaus e
   Áreas de Livre Comércio, arts. 528 a 536, a partir de 01/01/2027). Cerca de 68 artigos com nova redação, 13 novos,
   novas seções e dispositivos revogados (quase todos de regimes específicos). IBS ajustado pela Resolução CGIBS 23/2026.
   No sistema:
   1. Leis e alíquotas: quadro com todas as mudanças, o que fazer e quem é afetado.
   2. Ficha da empresa, aba "Decreto 13.194": o que se aplica à empresa (pelo regime, segmento, balanço e respostas),
      com o crédito presumido estimado sobre o estoque de 01/01/2027 (9,25% do custo de aquisição de bens nacionais).
   3. Pontos de atenção, plano de ação sugerido (com prazos) e dossiê em PDF passam a trazer os itens aplicáveis.
   Conferir sempre o texto oficial do DOU: a redação dos artigos prevalece sobre os resumos. */
if (window.KT_RT && window.RT_BASE) (() => {
  const R_ = KT_RT, miP = v => R_.miP(v), pcs = R_.pcs, fmtD = d => d ? String(d).split("-").reverse().join("/") : "—";
  const ehSup = e => !!(e && e.nivel), dado = (e, k) => ehSup(e) ? e.rt?.[k] : e[k], parP = e => (ehSup(e) ? e.rt?.p : e.p) || {};
  const FONTE = "https://www.legisweb.com.br/legislacao/?id=505464";
  const NORMA = "Decreto 13.194/2026 (altera o Decreto 12.955/2026, Regulamento da CBS)";
  /* perguntas que decidem se o item se aplica */
  const PERG = [["antecipa", "Recebe pagamentos antecipados (sinal, adiantamento, assinatura, pré-venda)?"], ["fidel", "Tem programa de fidelidade com venda ou emissão onerosa de pontos?"], ["brindes", "Distribui brindes ou faz doações de bens?"], ["inventario", "Vai fazer inventário em 31/12/2026 com custo e nota de compra de cada item?"]];
  /* as 9 mudanças principais (n) e as complementares: id, tema, o que muda, na prática, o que fazer, prazo, quem é afetado */
  const MUD = [
    {id:"antecip", n:1, tema:"Pagamento antecipado", muda:"A nota fiscal com a CBS tem de sair em até 5 dias do recebimento, no máximo até o 3º dia do mês seguinte de apuração (a emissão antes do recebimento é admitida).",
      faz:"Ajustar o faturamento de sinal, adiantamento e assinatura (e pré-venda) no ERP: rotina de emissão em até 5 dias do recebimento.", prazo:"2026-12-31", lvl:"alto",
      aplica:c => c.q.antecipa === "sim" ? "sim" : c.q.antecipa === "nao" ? "nao" : c.adiant > 0 ? "sim" : "verificar", porque:c => c.adiant > 0 && c.q.antecipa !== "sim" ? "há adiantamentos de clientes no balanço" : ""},
    {id:"subst", n:2, tema:"Correção de erros: substituição do documento", muda:"Passa a existir a substituição do documento fiscal. Se o comprador for o mesmo, o crédito dele continua valendo e passa para a nota nova.",
      faz:"Trocar a rotina de cancelar e reemitir pela substituição do documento; treinar o faturamento e avisar os clientes que o crédito é mantido.", prazo:"2027-01-31", lvl:"medio", aplica:c => c.regular ? "sim" : "nao"},
    {id:"estoque", n:3, tema:"Estoque em 1º/01/2027: crédito presumido", urgente:true, muda:"Para usar o crédito presumido sobre o estoque (9,25% do custo de aquisição dos bens nacionais; PIS/Cofins-Importação pagos nos importados; 12 parcelas, só contra a CBS), a empresa precisa de memória de cálculo item a item e dos documentos de suporte.",
      faz:"Tarefa mais urgente de dezembro para quem ainda não fez o levantamento: inventário em 31/12/2026 com custo, NCM, nota de compra e CST de PIS/Cofins de cada item (planilha de memória na ficha); separar itens não elegíveis; apropriar até 30/06/2027.", prazo:"2026-12-31", lvl:"alto",
      aplica:c => c.presumido && c.bens ? "sim" : c.presumido ? "verificar" : "nao", porque:c => c.cred > 0 ? `crédito estimado de ${miP(c.cred)} (${miP(c.cred / 12)} por mês em 12 parcelas)` : ""},
    {id:"quitacao", n:4, tema:"Ordem de quitação dos débitos", muda:"Segue o momento em que o sistema oficial recebe o documento, com os vencimentos mais antigos primeiro.",
      faz:"Controlar a data de transmissão das notas e conciliar todo mês débitos, pagamentos e documentos, começando pelos vencimentos mais antigos.", prazo:"2027-01-31", lvl:"medio", aplica:c => c.regular ? "sim" : "nao"},
    {id:"splitparc", n:5, tema:"Split payment com débito vencido", muda:"Se o débito for quitado em parte, o comprador fica com crédito do valor integral recolhido.",
      faz:"Conciliar os créditos das compras com o valor efetivamente recolhido (split payment ou recolhimento pelo comprador).", prazo:"2027-01-31", lvl:"medio", aplica:c => c.regular ? "sim" : "nao"},
    {id:"brindes", n:6, tema:"Brindes e doações", muda:"A definição de brinde mudou. Na doação com CBS destacada, a empresa perde o crédito que tinha tomado na compra do bem doado.",
      faz:"Reclassificar brindes e doações no ERP pela nova definição; estornar o crédito da compra dos bens doados.", prazo:"2027-01-31", lvl:"medio",
      aplica:c => c.q.brindes === "sim" ? "sim" : c.q.brindes === "nao" ? "nao" : c.bens ? "verificar" : "nao"},
    {id:"fidel", n:7, tema:"Programas de fidelidade", muda:"A venda de pontos passa a pagar CBS, e quem compra os pontos não tem crédito.",
      faz:"Rever o preço dos pontos e os contratos com parceiros (CBS na venda); quem compra pontos deve orçar sem crédito.", prazo:"2027-01-31", lvl:"alto",
      aplica:c => c.q.fidel === "sim" ? "sim" : c.q.fidel === "nao" ? "nao" : /varejo|turismo|aviac|hotel|combust/i.test(c.seg) ? "verificar" : "nao"},
    {id:"fin", n:8, tema:"Serviços financeiros", muda:"Novas regras para rendimentos de contas de pagamento e proteção patrimonial mutualista. O crédito passa a considerar os valores efetivamente pagos.",
      faz:"Revisar a base de cálculo do regime específico; para quem contrata, apurar o crédito pelos valores efetivamente pagos.", prazo:"2027-01-31", lvl:"alto", aplica:c => c.fin ? "sim" : "nao"},
    {id:"simples", n:9, tema:"Simples Nacional", muda:"A empresa que recebeu ressarcimento de crédito de CBS ou IBS no ano corrente ou no anterior não pode sair do regime regular. Isso pesa na decisão de opção do cliente do Simples.",
      faz:"Na decisão de opção pelo regime regular, considerar a trava: pedir ressarcimento prende a empresa ao regime regular no ano e no seguinte.", prazo:"2026-12-31", lvl:"alto", aplica:c => c.simples ? "sim" : "nao"},
    {id:"zfm", tema:"Zona Franca de Manaus e Áreas de Livre Comércio", muda:"Alterações nos arts. 528 a 536 (ZFM e ALC), com efeitos a partir de 01/01/2027.",
      faz:"Revisar habilitação, créditos presumidos e documentos das operações com a ZFM e as ALC.", prazo:"2026-12-31", lvl:"alto", aplica:c => c.zfm ? "sim" : "nao"},
    {id:"especificos", tema:"Regimes específicos (revogações)", muda:"Dispositivos revogados, quase todos de regimes específicos.",
      faz:"Conferir no texto oficial se a regra do regime específico usado pela empresa mudou.", prazo:"2027-01-31", lvl:"medio", aplica:c => c.especifico ? "sim" : "nao"},
    {id:"ibs", tema:"IBS (Resolução CGIBS 23/2026)", muda:"O Regulamento do IBS foi ajustado na mesma data pela Resolução CGIBS 23/2026.",
      faz:"Conferir as mudanças equivalentes no IBS (documentos, antecipações, créditos).", prazo:"2027-01-31", lvl:"medio", aplica:c => c.regular ? "sim" : "nao"}];
  const PRINC = MUD.filter(m => m.n), COMPL = MUD.filter(m => !m.n);
  /* dias até uma data (contagem regressiva do inventário) */
  const diasAte = d => Math.ceil((new Date(d + "T23:59:59") - new Date()) / 864e5);
  /* prazo da nota no pagamento antecipado: 5 dias do recebimento, limitado ao 3º dia do mês seguinte */
  function prazoNF(d){ const r = new Date(d + "T12:00:00"); if (isNaN(r)) return null; const a = new Date(r); a.setDate(a.getDate() + 5); const b = new Date(r.getFullYear(), r.getMonth() + 1, 3, 12);
    const f = a < b ? a : b; return {data:f.toISOString().slice(0, 10), regra:a < b ? "5 dias do recebimento" : "3º dia do mês seguinte (limite)"}; }
  /* contexto da empresa */
  function ctx(x){ const e = x.e, R = x.R || R_.simular(e), p = R.p || {}, q = dado(e, "dec") || {};
    let bal = null; try{ bal = window.KT_RTGIRO ? KT_RTGIRO.balDe(e) : null; }catch(er){}
    const presumido = p.reg === "Lucro presumido", simples = p.reg === "Simples Nacional", bens = p.tipo === "icms" || (bal?.estoques || 0) > 0;
    const estoque = q.estoque != null && q.estoque !== "" ? +q.estoque * 1e6 : (bal?.estoques || 0), elig = q.elig != null && q.elig !== "" ? +q.elig / 100 : .8;
    const cred = presumido && estoque > 0 ? estoque * elig * .0925 : 0;
    return {e, R, q, bal, presumido, simples, bens, estoque, elig, cred, estFonte:q.estoque != null && q.estoque !== "" ? "informado" : bal?.estoques ? `balanço (${bal.fonte})` : "sem balanço",
      regular:true, fin:p.trat === "fin", zfm:!!p.zfm, especifico:["fin", "comb"].includes(p.trat) || /imob|constru|saude|plano|hotel|turismo|cooperat|restaur|bares|loteria|aviac|transporte coletivo/i.test(`${p.seg?.id || ""} ${p.seg?.n || ""}`.normalize("NFD").replace(/[\u0300-\u036f]/g, "")), seg:`${p.seg?.id || ""} ${p.seg?.n || ""}`,
      adiant:bal?.adiantCli || 0}; }
  function itens(x){ const c = ctx(x); return {c, L:MUD.map(m => ({...m, ap:m.aplica(c), pq:m.porque ? m.porque(c) : ""}))}; }
  const ROT = {sim:["Aplica-se", "#E5484D"], verificar:["Verificar", "#F5B14C"], nao:["Não se aplica", "#5A6578"]};

  /* ---------- Leis: quadro geral ---------- */
  function vGeral(){ return `<div class="card" style="display:flex;flex-direction:column;gap:8px;border-color:#fbb315"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:flex-end"><div><div class="eyebrow" style="color:#fbb315">Nova norma · 02/12/2026</div><h3 style="margin:2px 0 0">${esc(NORMA)}</h3>
      <p class="sub" style="margin:2px 0 0;font-size:12px">Cerca de 68 artigos com nova redação, 13 novos, novas seções e dispositivos revogados. Vigente na publicação; ZFM e ALC (arts. 528 a 536) a partir de 01/01/2027. O que se aplica a cada empresa fica na ficha, aba "Decreto 13.194". Conferir o texto oficial do DOU.</p></div><a class="btn sm" href="${FONTE}" target="_blank" rel="noopener">Texto do decreto</a></div>
    ${tabGeral(PRINC, "As 9 mudanças principais")}${tabGeral(COMPL, "Complementares")}</div>`; }
  function tabGeral(L, tit){ const dz = diasAte("2026-12-31");
    return `<div style="font-size:12px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;margin-top:4px">${esc(tit)}</div><div class="tbl"><table><thead><tr><th>Tema</th><th>O que muda</th><th>Na prática</th><th>Prazo</th></tr></thead><tbody>${L.map(m => `<tr${m.urgente && dz >= 0 ? ' style="background:rgba(229,72,77,.12)"' : ""}><td style="font-size:12.5px;min-width:170px"><b>${m.n ? `${m.n}. ` : ""}${esc(m.tema)}</b>${m.urgente && dz >= 0 ? `<div><span style="background:#E5484D;color:#fff;font-weight:800;font-size:10.5px;padding:2px 7px;border-radius:99px">URGENTE · faltam ${dz} dia(s)</span></div>` : ""}</td><td style="font-size:12px;min-width:260px">${esc(m.muda)}</td><td style="font-size:12px;min-width:220px">${esc(m.faz)}</td><td style="font-size:12px;white-space:nowrap">${fmtD(m.prazo)}</td></tr>`).join("")}</tbody></table></div>`; }

  /* ---------- ficha: o que se aplica à empresa ---------- */
  function vFicha(x, ed){ const {c, L} = itens(x), n = k => L.filter(m => m.ap === k).length;
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div><div class="eyebrow">Nova norma · ${esc(NORMA)}</div><h3 style="margin:2px 0 0">O que muda para ${esc(x.e.nome || "a empresa")}</h3>
        <p class="sub" style="margin:2px 0 0;font-size:12px">Pelo regime (${esc(c.R.p.reg)}), segmento, balanço e respostas abaixo. Vigente desde 02/12/2026; ZFM e ALC a partir de 01/01/2027.</p></div>
      <div class="dd-kpis">${[["Aplicam-se", n("sim"), "#E5484D"], ["A verificar", n("verificar"), "#F5B14C"], ["Não se aplicam", n("nao"), "#5A6578"]].map(([l, v, cor]) => `<div class="dd-k"><span>${l}</span><b style="color:${cor}">${v}</b></div>`).join("")}${c.presumido ? `<div class="dd-k"><span>Crédito presumido do estoque</span>${c.cred > 0 ? `<b style="color:var(--ok,#2fbf71)">${miP(c.cred)}</b><small>${miP(c.cred / 12)} por mês · ${esc(c.estFonte)}</small>` : `<b style="color:#F5B14C;font-size:15px">informe o estoque</b><small>sem balanço importado</small>`}</div>` : ""}</div>
      ${ferramentas(c, L, ed)}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:8px">${PERG.map(([k, t]) => `<label style="display:flex;flex-direction:column;gap:3px;font-size:12.5px"><span>${esc(t)}</span><select data-dec="${k}" ${ed}>${[["", "não respondida"], ["sim", "Sim"], ["nao", "Não"]].map(([v, l]) => `<option value="${v}" ${(c.q[k] || "") === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>`).join("")}
        ${c.presumido ? `<label style="display:flex;flex-direction:column;gap:3px;font-size:12.5px"><span>Estoque em 31/12/2026 (R$ milhões; em branco = balanço)</span><input type="number" step="any" data-dec="estoque" value="${esc(c.q.estoque ?? "")}" placeholder="${c.bal?.estoques ? fmt(c.bal.estoques / 1e6, 2) : "informe"}" ${ed}></label>
        <label style="display:flex;flex-direction:column;gap:3px;font-size:12.5px"><span>Parcela elegível do estoque (%): bens nacionais de PJ com PIS/Cofins na compra</span><input type="number" step="any" data-dec="elig" value="${esc(c.q.elig ?? "")}" placeholder="80" ${ed}></label>` : ""}</div>
      <div class="tbl"><table><thead><tr><th>Situação</th><th>Tema</th><th>O que muda</th><th>O que fazer</th><th>Prazo</th></tr></thead><tbody>${[...L].sort((a, b) => ["sim", "verificar", "nao"].indexOf(a.ap) - ["sim", "verificar", "nao"].indexOf(b.ap)).map(m => `<tr style="${m.ap === "nao" ? "opacity:.6" : ""}"><td><span style="background:${ROT[m.ap][1]};color:${m.ap === "verificar" ? "#1b1300" : "#fff"};font-weight:800;font-size:11px;padding:3px 8px;border-radius:99px;white-space:nowrap">${ROT[m.ap][0]}</span></td><td style="font-size:12.5px"><b>${m.n ? `${m.n}. ` : ""}${esc(m.tema)}</b>${m.pq ? `<div class="sub" style="margin:2px 0 0;font-size:11.5px">${esc(m.pq)}</div>` : ""}</td><td style="font-size:12px;min-width:260px">${esc(m.muda)}</td><td style="font-size:12px;min-width:200px">${esc(m.faz)}</td><td style="font-size:12px;white-space:nowrap">${fmtD(m.prazo)}</td></tr>`).join("")}</tbody></table></div>
      ${c.presumido ? `<div class="banner" style="font-size:12.5px"><b>Estoque de abertura:</b> crédito presumido de CBS de 9,25% sobre o custo de aquisição dos bens nacionais em estoque em 01/01/2027 (importados: PIS/Cofins-Importação pagos). Estimativa: ${miP(c.estoque)} de estoque × ${pcs(c.elig, 0)} elegível × 9,25% = <b>${miP(c.cred)}</b>, usado em 12 parcelas só contra a CBS, apropriado até 30/06/2027. Fora: itens com alíquota zero, isenção ou suspensão na compra, bens usados, imobilizado e uso e consumo. Exige inventário de 31/12/2026 com memória de cálculo por item.</div>` : ""}
      <div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn sm primary" id="dec-plano" ${ed}>Incluir no plano de ação</button><a class="btn sm" href="${FONTE}" target="_blank" rel="noopener">Texto do decreto</a></div></div>`; }
  /* ferramentas práticas: contagem regressiva do inventário, planilha de memória, calculadora do antecipado, trava do Simples */
  function ferramentas(c, L, ed){ const ap = id => L.find(m => m.id === id)?.ap, dz = diasAte("2026-12-31"), out = [];
    if (ap("estoque") !== "nao" && dz >= 0) out.push(`<div style="border:2px solid #E5484D;border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:6px;background:rgba(229,72,77,.08)"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center"><b style="font-size:14px">Tarefa mais urgente de dezembro: inventário do estoque de 31/12/2026</b><span style="background:#E5484D;color:#fff;font-weight:800;font-size:12px;padding:3px 10px;border-radius:99px">faltam ${dz} dia(s)</span></div>
      <span style="font-size:12.5px">Sem memória de cálculo item a item e documentos de suporte, o crédito presumido do estoque${c.cred > 0 ? ` (estimado em ${miP(c.cred)})` : ""} não pode ser usado. ${c.q.inventario === "sim" ? "Inventário confirmado: preencher a planilha de memória com os dados do levantamento." : "Ainda sem confirmação do inventário: agendar a contagem e a valorização ao custo de aquisição."}</span>
      <ol style="margin:0;padding-left:18px;font-size:12.5px"><li>Contagem física em 31/12/2026 (ou 1º/01/2027 antes de qualquer movimento).</li><li>Para cada item: custo de aquisição, NCM, nota fiscal de compra, fornecedor e CST de PIS/Cofins na entrada.</li><li>Marcar como não elegíveis: compras com alíquota zero, isenção ou suspensão, bens usados, imobilizado e uso e consumo.</li><li>Importados: PIS/Cofins-Importação efetivamente pagos.</li><li>Guardar notas e memória a contar do primeiro uso do crédito; apropriar até 30/06/2027, em 12 parcelas, só contra a CBS.</li></ol>
      <div><button type="button" class="btn sm primary" id="dec-inv">Planilha de memória do estoque (Excel)</button></div></div>`);
    if (ap("antecip") !== "nao") out.push(`<div class="card" style="display:flex;flex-direction:column;gap:6px;padding:12px"><b style="font-size:13.5px">1. Pagamento antecipado · prazo da nota fiscal</b><span class="sub" style="margin:0;font-size:12px">Informe a data do recebimento do sinal, adiantamento ou assinatura: a nota com a CBS sai em até 5 dias, no máximo até o 3º dia do mês seguinte.</span>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><input type="date" id="dec-rec" value="${new Date().toISOString().slice(0, 10)}" style="max-width:180px"><span id="dec-prz" style="font-size:13px"></span></div></div>`);
    if (ap("simples") === "sim") out.push(`<div style="border:2px solid #F5B14C;border-radius:12px;padding:12px;font-size:12.5px;background:rgba(245,177,76,.08)"><b style="font-size:13.5px">9. Simples Nacional · trava do ressarcimento</b><br>Se a empresa optar pelo regime regular de CBS e IBS e receber ressarcimento de créditos no ano corrente ou no anterior, não pode voltar a recolher pelo Simples. Antes de optar: comparar o ganho de crédito dos clientes com o custo de ficar no regime regular por pelo menos dois anos; usar os créditos por compensação em vez de pedir ressarcimento mantém a saída possível.</div>`);
    return out.join(""); }
  /* planilha de memória do estoque (Excel com fórmulas) */
  async function xlsxEstoque(x){ const c = ctx(x), T = v => ({v, s:"t"}), Hd = v => ({v, s:"h"}), Ip = v => ({v, s:"ip"}), Fn = f => ({f, s:"n"}), Fg = f => ({f, s:"g"}), N = 500, ab = "'Memória do estoque'", nome = x.e.mandato?.codinome || x.e.nome || "Empresa";
    const rs = [[T("Crédito presumido de CBS sobre o estoque de 1º/01/2027")], [`${nome} · Decreto 13.194/2026 e LC 214/2025 · entradas em azul, demais células são fórmulas`], [],
      ["Alíquota do crédito presumido (bens nacionais)", Ip(.0925), "9,25% do custo de aquisição"],
      ["Estoque total ao custo", Fn(`SUM(${ab}!F5:F${N + 4})`), "soma da memória"],
      ["Custo elegível de bens nacionais", Fn(`SUMIFS(${ab}!F5:F${N + 4},${ab}!L5:L${N + 4},"Sim",${ab}!K5:K${N + 4},"<>Importado")`), "itens marcados Sim"],
      ["Crédito sobre bens nacionais", Fn("B6*B4"), ""],
      ["Crédito sobre importados (PIS/Cofins-Importação pagos)", Fn(`SUMIFS(${ab}!N5:N${N + 4},${ab}!L5:L${N + 4},"Sim",${ab}!K5:K${N + 4},"Importado")`), ""],
      ["Crédito presumido total", Fg("B7+B8"), "só contra a CBS"],
      ["Parcela mensal (12 parcelas)", Fn("B9/12"), "apropriar até 30/06/2027"],
      ["Estimativa do sistema antes do inventário", {v:Math.round(c.cred * 100) / 100, s:"n"}, c.cred > 0 ? `${pcs(c.elig, 0)} elegível sobre ${c.estFonte}` : "sem estoque informado"], [],
      [Hd("Parcela"), Hd("Valor"), Hd("Observação")], ...Array.from({length:12}, (_, i) => [`Parcela ${i + 1}`, Fn("$B$10"), i ? "" : "a partir do mês da apropriação"]), [],
      ["Fora do crédito: compras com alíquota zero, isenção ou suspensão de PIS/Cofins, bens usados, imobilizado e uso e consumo. Guardar notas e memória a contar do primeiro uso do crédito. Conferir o texto oficial do DOU."]];
    const hd = ["Código", "Descrição", "NCM", "Quantidade", "Custo unitário (R$)", "Custo total (R$)", "Nota fiscal de compra (nº ou chave)", "Data da compra", "CNPJ do fornecedor", "CST PIS/Cofins na compra", "Origem (Nacional ou Importado)", "Elegível (Sim ou Não)", "Motivo, se não elegível", "PIS/Cofins-Importação pago (R$)", "Crédito presumido (R$)"];
    const me = [[T("Memória de cálculo do estoque em 31/12/2026 · item a item")], ["Uma linha por item. Preencha as colunas em branco; Custo total e Crédito são fórmulas."], [], hd.map(Hd),
      ...Array.from({length:N}, (_, i) => { const r = i + 5; return ["", "", "", "", "", Fn(`IF(D${r}*E${r}=0,"",D${r}*E${r})`), "", "", "", "", "Nacional", "", "", "", Fn(`IF(L${r}="Sim",IF(K${r}="Importado",N${r},N(F${r})*Resumo!$B$4),"")`)]; })];
    const ck = [[T("Roteiro do inventário de 31/12/2026")], [], [Hd("Passo"), Hd("O que fazer"), Hd("Feito?")],
      ...[["1", "Contagem física em 31/12/2026 (ou 1º/01/2027 antes de qualquer movimento)"], ["2", "Valorizar cada item ao custo de aquisição (sem ICMS recuperável e sem IPI recuperável)"], ["3", "Vincular cada item à nota fiscal de compra, ao fornecedor e ao CST de PIS/Cofins na entrada"], ["4", "Marcar os itens não elegíveis e o motivo"], ["5", "Importados: levantar o PIS/Cofins-Importação efetivamente pago"], ["6", "Conferir o total com o saldo contábil de estoques em 31/12/2026"], ["7", "Apropriar o crédito até 30/06/2027, em 12 parcelas, só contra a CBS"], ["8", "Arquivar memória e documentos a contar do primeiro uso do crédito"]].map(([a, b]) => [a, b, ""])];
    await rptSave(KT_XLSX.gerar([{nome:"Resumo", larguras:[52, 18, 46], linhas:rs}, {nome:"Memória do estoque", larguras:[12, 34, 11, 11, 15, 15, 30, 13, 19, 14, 16, 12, 28, 16, 16], linhas:me, congela:[4, 2]}, {nome:"Roteiro", larguras:[8, 90, 10], linhas:ck}]), `Kinsey_memoria_estoque_2027_${String(nome).replace(/[^\w]+/g, "_")}.xlsx`, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"); }
  function bindFicha(h, x, salvar){
    const inv = $("#dec-inv", h); if (inv) inv.onclick = () => xlsxEstoque(x).catch(er => { console.error(er); toast("Não foi possível gerar a planilha"); });
    const rc = $("#dec-rec", h), pz = $("#dec-prz", h); if (rc && pz){ const at = () => { const r = prazoNF(rc.value); pz.innerHTML = r ? `Emitir a nota até <b>${fmtD(r.data)}</b> (${esc(r.regra)})` : ""; }; rc.oninput = at; at(); } $$("[data-dec]", h).forEach(i => i.onchange = () => salvar({dec:{...(dado(x.e, "dec") || {}), [i.dataset.dec]:i.value}}));
    const b = $("#dec-plano", h); if (b) b.onclick = () => { const atual = dado(x.e, "plano") || [], novos = tarefas(x).filter(t => !atual.some(a => a.txt === t.txt)); salvar({plano:[...atual, ...novos]}).then(() => toast(`${novos.length} ação(ões) do decreto incluída(s) no plano`)); }; }
  /* tarefas para o plano de ação (itens que se aplicam) */
  function tarefas(x){ const {L} = itens(x); return L.filter(m => m.ap === "sim").map((m, i) => ({id:`d${Date.now().toString(36)}${i}`, txt:`Decreto 13.194 · ${m.tema}: ${m.faz}`, area:"Decreto 13.194", prazo:m.prazo, resp:"", status:"aberta", aprov:null})); }
  /* pontos de atenção (diagnóstico, dossiê, Órbita) */
  const GERAIS = ["subst", "quitacao", "splitparc", "ibs"];
  function flags(x){ try{ const L = itens(x).L.filter(m => m.ap === "sim"), G = L.filter(m => GERAIS.includes(m.id)), E = L.filter(m => !GERAIS.includes(m.id));
    return [...E.map(m => ({lvl:m.lvl, t:`Decreto 13.194/2026 · ${m.tema}${m.pq ? ` (${m.pq})` : ""}`, rec:m.faz})), ...(G.length ? [{lvl:"medio", t:"Decreto 13.194/2026 · rotinas de documento fiscal e quitação mudaram (substituição de documento, ordem de quitação, quitação parcial no split payment; IBS pela Resolução CGIBS 23/2026)", rec:"Ajustar faturamento e conciliação mensal; detalhes na ficha, aba Decreto 13.194."}] : [])]; }catch(er){ return []; } }
  /* dossiê em PDF */
  function secaoPdf(P, x, sec, tab, par){ const {c, L} = itens(x), A = L.filter(m => m.ap !== "nao"); sec("Decreto 13.194/2026: o que muda para a empresa");
    par(`${NORMA}, publicado em 02/12/2026: cerca de 68 artigos com nova redação, 13 novos, novas seções e dispositivos revogados. Vigente na publicação; ZFM e ALC (arts. 528 a 536) a partir de 01/01/2027. Itens aplicáveis a esta empresa pelo regime (${c.R.p.reg}), segmento, balanço e respostas.`, {size:9});
    tab(P, ["Situação", "Tema", "O que fazer", "Prazo"], A.map(m => [ROT[m.ap][0], (m.n ? `${m.n}. ` : "") + m.tema + (m.pq ? ` (${m.pq})` : ""), m.faz, fmtD(m.prazo)]), [.13, .3, .45, .12]);
    if (c.presumido) par(`Crédito presumido sobre o estoque de 01/01/2027: ${miP(c.estoque)} × ${pcs(c.elig, 0)} elegível × 9,25% = ${miP(c.cred)}, em 12 parcelas de ${miP(c.cred / 12)}, só contra a CBS, apropriado até 30/06/2027. Exige inventário de 31/12/2026 com memória de cálculo por item.`, {size:9}); }

  /* bandeiras: os itens que se aplicam entram nos pontos de atenção */
  { const _b = R_.bandeiras; R_.bandeiras = function(e, R){ const F = _b.apply(this, arguments); return [...F, ...flags({e, R})]; }; }
  /* aba na ficha */
  window.KT_RTFICHA_EXTRA = {...(window.KT_RTFICHA_EXTRA || {}), dec13194:{n:"Decreto 13.194", view:vFicha, bind:bindFicha}};
  /* Leis e alíquotas: quadro geral no topo */
  if (typeof EXT_VIEWS !== "undefined" && EXT_VIEWS.reforma){ const _v = EXT_VIEWS.reforma; EXT_VIEWS.reforma = function(){ _v.apply(this, arguments); if (S.rtTab !== "leis") return; const h = $("#rtab"), tb = h && $(".dd-tabs", h), c = tb && tb.nextElementSibling; if (c && !$("#dec-geral", c)) c.insertAdjacentHTML("afterbegin", `<div id="dec-geral" style="margin-bottom:14px">${vGeral()}</div>`); }; }
  /* Prospecção: empresas com o inventário de 31/12/2026 pendente */
  if (typeof EXT_VIEWS !== "undefined" && EXT_VIEWS.reforma){ const _p = EXT_VIEWS.reforma; EXT_VIEWS.reforma = function(){ _p.apply(this, arguments); if (S.rtTab !== "painel") return; const dz = diasAte("2026-12-31"); if (dz < 0) return; const h = $("#rtab"), c = h && $(".dd-tabs", h)?.nextElementSibling; if (!c || $("#dec-inv-al", c)) return;
    let L = []; try{ L = KT_RTC.empresas().map(x => ({x, I:itens(x)})).filter(o => o.I.L.find(m => m.id === "estoque").ap !== "nao"); }catch(er){ return; } if (!L.length) return;
    c.insertAdjacentHTML("afterbegin", `<div id="dec-inv-al" class="card" style="border:2px solid #E5484D;display:flex;flex-direction:column;gap:6px;margin-bottom:14px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center"><b>Decreto 13.194 · inventário do estoque de 31/12/2026 (crédito presumido)</b><span style="background:#E5484D;color:#fff;font-weight:800;font-size:12px;padding:3px 10px;border-radius:99px">faltam ${dz} dia(s)</span></div><span class="sub" style="margin:0;font-size:12px">Empresas no lucro presumido com estoque: sem memória de cálculo item a item, perdem o crédito.</span><div style="display:flex;gap:6px;flex-wrap:wrap">${L.map(o => `<button type="button" class="btn sm" data-dec-ab="${esc(o.x.id)}">${esc(o.x.e.nome || o.x.id)}${o.I.c.cred > 0 ? ` · ${miP(o.I.c.cred)}` : ""}</button>`).join("")}</div></div>`);
    $$("[data-dec-ab]", c).forEach(b => b.onclick = () => { S.rtFT = "dec13194"; KT_RTC.abrir(b.dataset.decAb); }); }; }
  window.KT_RTDEC = {MUD, PRINC, COMPL, prazoNF, diasAte, xlsxEstoque, PERG, NORMA, itens, ctx, tarefas, flags, secaoPdf, vGeral, vFicha};
})();
