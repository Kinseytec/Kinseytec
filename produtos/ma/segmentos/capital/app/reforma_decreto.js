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
  /* todas as mudanças: id, tema, o que muda, o que fazer, prazo, quem é afetado (função) */
  const MUD = [
    {id:"antecip", tema:"Pagamento antecipado", muda:"O débito de CBS de um pagamento antecipado deve constar de documento fiscal emitido em até 5 dias do recebimento, limitado ao 3º dia do período de apuração seguinte; a emissão antes do recebimento é admitida.",
      faz:"Ajustar o faturamento de sinais, adiantamentos, assinaturas e pré-vendas no ERP; rotina de emissão em até 5 dias.", prazo:"2026-12-31", lvl:"alto",
      aplica:c => c.q.antecipa === "sim" ? "sim" : c.q.antecipa === "nao" ? "nao" : c.adiant > 0 ? "sim" : "verificar", porque:c => c.adiant > 0 && c.q.antecipa !== "sim" ? "há adiantamentos de clientes no balanço" : ""},
    {id:"subst", tema:"Substituição de documento fiscal", muda:"Cria a substituição do documento fiscal para corrigir erros (ato conjunto RFB e CGIBS). Se o adquirente for o mesmo, o crédito já apropriado é mantido e vinculado ao novo documento.",
      faz:"Definir o procedimento de correção (substituir em vez de cancelar e reemitir) e treinar o faturamento.", prazo:"2027-01-31", lvl:"medio", aplica:c => c.regular ? "sim" : "nao"},
    {id:"estoque", tema:"Crédito presumido sobre o estoque de 01/01/2027", muda:"Quem estava no regime cumulativo de PIS/Cofins em 31/12/2026 pode tomar crédito presumido de CBS sobre o estoque de bens materiais (9,25% do custo de aquisição de bens nacionais; PIS/Cofins-Importação pagos nos importados), em 12 parcelas, só contra a CBS. O decreto exige memória de cálculo por item e documentos de suporte, guardados a contar do primeiro uso do crédito.",
      faz:"Inventário em 31/12/2026 com custo, NCM, nota de compra e CST de PIS/Cofins de cada item; separar itens não elegíveis; apropriar até 30/06/2027.", prazo:"2026-12-31", lvl:"alto",
      aplica:c => c.presumido && c.bens ? "sim" : c.presumido ? "verificar" : "nao", porque:c => c.cred > 0 ? `crédito estimado de ${miP(c.cred)} (${miP(c.cred / 12)} por mês em 12 parcelas)` : ""},
    {id:"quitacao", tema:"Ordem de quitação dos débitos", muda:"A quitação dos débitos passa a seguir o momento em que o sistema de apuração recebe o documento fiscal, com prioridade para os vencimentos mais antigos dentro do período.",
      faz:"Conciliar mensalmente débitos, pagamentos e documentos; controlar a data de transmissão das notas.", prazo:"2027-01-31", lvl:"medio", aplica:c => c.regular ? "sim" : "nao"},
    {id:"splitparc", tema:"Split payment e quitação parcial", muda:"Na quitação parcial de débito vencido, o crédito do adquirente corresponde ao valor integral recolhido (sem proporcionalidade entre principal e acréscimos).",
      faz:"Conciliar os créditos das compras com o que foi efetivamente recolhido (split payment ou recolhimento pelo adquirente).", prazo:"2027-01-31", lvl:"medio", aplica:c => c.regular ? "sim" : "nao"},
    {id:"brindes", tema:"Brindes e doações", muda:"Novo conceito de brinde. Na doação sem contraprestação com CBS destacada, o crédito apropriado na aquisição do bem doado é anulado; a CBS destacada na doação não gera crédito ao donatário.",
      faz:"Classificar brindes e doações no ERP; estornar o crédito da aquisição dos bens doados.", prazo:"2027-01-31", lvl:"medio",
      aplica:c => c.q.brindes === "sim" ? "sim" : c.q.brindes === "nao" ? "nao" : c.bens ? "verificar" : "nao"},
    {id:"fidel", tema:"Programas de fidelidade", muda:"A CBS incide sobre a emissão onerosa de pontos; o adquirente dos pontos não tem crédito de CBS.",
      faz:"Revisar contratos e preço dos pontos (parceiros e clientes), sem contar com crédito na compra de pontos.", prazo:"2027-01-31", lvl:"alto",
      aplica:c => c.q.fidel === "sim" ? "sim" : c.q.fidel === "nao" ? "nao" : /varejo|turismo|aviac|hotel|combust/i.test(c.seg) ? "verificar" : "nao"},
    {id:"fin", tema:"Serviços financeiros e seguros", muda:"CBS sobre os rendimentos de recursos em contas de pagamento (deduzidos os rendimentos pagos aos titulares), regras para a proteção patrimonial mutualista e crédito pelos valores efetivamente pagos (regime de caixa, curva DI).",
      faz:"Revisar a base de cálculo do regime específico e o crédito de quem contrata esses serviços.", prazo:"2027-01-31", lvl:"alto", aplica:c => c.fin ? "sim" : "nao"},
    {id:"simples", tema:"Simples Nacional e regime regular", muda:"Quem recebeu ressarcimento de créditos de CBS ou IBS no ano corrente ou no anterior não pode sair do regime regular.",
      faz:"Decidir a opção pelo regime regular considerando a trava: pedir ressarcimento prende a empresa ao regime regular.", prazo:"2026-12-31", lvl:"alto", aplica:c => c.simples ? "sim" : "nao"},
    {id:"zfm", tema:"Zona Franca de Manaus e Áreas de Livre Comércio", muda:"Alterações nos arts. 528 a 536 (ZFM e ALC), com efeitos a partir de 01/01/2027.",
      faz:"Revisar habilitação, créditos presumidos e documentos das operações com a ZFM e as ALC.", prazo:"2026-12-31", lvl:"alto", aplica:c => c.zfm ? "sim" : "nao"},
    {id:"especificos", tema:"Regimes específicos (revogações)", muda:"Dispositivos revogados, quase todos de regimes específicos.",
      faz:"Conferir no texto oficial se a regra do regime específico usado pela empresa mudou.", prazo:"2027-01-31", lvl:"medio", aplica:c => c.especifico ? "sim" : "nao"},
    {id:"ibs", tema:"IBS (Resolução CGIBS 23/2026)", muda:"O Regulamento do IBS foi ajustado na mesma data pela Resolução CGIBS 23/2026.",
      faz:"Conferir as mudanças equivalentes no IBS (documentos, antecipações, créditos).", prazo:"2027-01-31", lvl:"medio", aplica:c => c.regular ? "sim" : "nao"}];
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
    <div class="tbl"><table><thead><tr><th>Tema</th><th>O que muda</th><th>O que fazer</th><th>Prazo</th></tr></thead><tbody>${MUD.map(m => `<tr><td style="font-size:12.5px;white-space:nowrap"><b>${esc(m.tema)}</b></td><td style="font-size:12px;min-width:280px">${esc(m.muda)}</td><td style="font-size:12px;min-width:220px">${esc(m.faz)}</td><td style="font-size:12px;white-space:nowrap">${fmtD(m.prazo)}</td></tr>`).join("")}</tbody></table></div></div>`; }

  /* ---------- ficha: o que se aplica à empresa ---------- */
  function vFicha(x, ed){ const {c, L} = itens(x), n = k => L.filter(m => m.ap === k).length;
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div><div class="eyebrow">Nova norma · ${esc(NORMA)}</div><h3 style="margin:2px 0 0">O que muda para ${esc(x.e.nome || "a empresa")}</h3>
        <p class="sub" style="margin:2px 0 0;font-size:12px">Pelo regime (${esc(c.R.p.reg)}), segmento, balanço e respostas abaixo. Vigente desde 02/12/2026; ZFM e ALC a partir de 01/01/2027.</p></div>
      <div class="dd-kpis">${[["Aplicam-se", n("sim"), "#E5484D"], ["A verificar", n("verificar"), "#F5B14C"], ["Não se aplicam", n("nao"), "#5A6578"]].map(([l, v, cor]) => `<div class="dd-k"><span>${l}</span><b style="color:${cor}">${v}</b></div>`).join("")}${c.presumido ? `<div class="dd-k"><span>Crédito presumido do estoque</span>${c.cred > 0 ? `<b style="color:var(--ok,#2fbf71)">${miP(c.cred)}</b><small>${miP(c.cred / 12)} por mês · ${esc(c.estFonte)}</small>` : `<b style="color:#F5B14C;font-size:15px">informe o estoque</b><small>sem balanço importado</small>`}</div>` : ""}</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:8px">${PERG.map(([k, t]) => `<label style="display:flex;flex-direction:column;gap:3px;font-size:12.5px"><span>${esc(t)}</span><select data-dec="${k}" ${ed}>${[["", "não respondida"], ["sim", "Sim"], ["nao", "Não"]].map(([v, l]) => `<option value="${v}" ${(c.q[k] || "") === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>`).join("")}
        ${c.presumido ? `<label style="display:flex;flex-direction:column;gap:3px;font-size:12.5px"><span>Estoque em 31/12/2026 (R$ milhões; em branco = balanço)</span><input type="number" step="any" data-dec="estoque" value="${esc(c.q.estoque ?? "")}" placeholder="${c.bal?.estoques ? fmt(c.bal.estoques / 1e6, 2) : "informe"}" ${ed}></label>
        <label style="display:flex;flex-direction:column;gap:3px;font-size:12.5px"><span>Parcela elegível do estoque (%): bens nacionais de PJ com PIS/Cofins na compra</span><input type="number" step="any" data-dec="elig" value="${esc(c.q.elig ?? "")}" placeholder="80" ${ed}></label>` : ""}</div>
      <div class="tbl"><table><thead><tr><th>Situação</th><th>Tema</th><th>O que muda</th><th>O que fazer</th><th>Prazo</th></tr></thead><tbody>${[...L].sort((a, b) => ["sim", "verificar", "nao"].indexOf(a.ap) - ["sim", "verificar", "nao"].indexOf(b.ap)).map(m => `<tr style="${m.ap === "nao" ? "opacity:.6" : ""}"><td><span style="background:${ROT[m.ap][1]};color:${m.ap === "verificar" ? "#1b1300" : "#fff"};font-weight:800;font-size:11px;padding:3px 8px;border-radius:99px;white-space:nowrap">${ROT[m.ap][0]}</span></td><td style="font-size:12.5px"><b>${esc(m.tema)}</b>${m.pq ? `<div class="sub" style="margin:2px 0 0;font-size:11.5px">${esc(m.pq)}</div>` : ""}</td><td style="font-size:12px;min-width:260px">${esc(m.muda)}</td><td style="font-size:12px;min-width:200px">${esc(m.faz)}</td><td style="font-size:12px;white-space:nowrap">${fmtD(m.prazo)}</td></tr>`).join("")}</tbody></table></div>
      ${c.presumido ? `<div class="banner" style="font-size:12.5px"><b>Estoque de abertura:</b> crédito presumido de CBS de 9,25% sobre o custo de aquisição dos bens nacionais em estoque em 01/01/2027 (importados: PIS/Cofins-Importação pagos). Estimativa: ${miP(c.estoque)} de estoque × ${pcs(c.elig, 0)} elegível × 9,25% = <b>${miP(c.cred)}</b>, usado em 12 parcelas só contra a CBS, apropriado até 30/06/2027. Fora: itens com alíquota zero, isenção ou suspensão na compra, bens usados, imobilizado e uso e consumo. Exige inventário de 31/12/2026 com memória de cálculo por item.</div>` : ""}
      <div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn sm primary" id="dec-plano" ${ed}>Incluir no plano de ação</button><a class="btn sm" href="${FONTE}" target="_blank" rel="noopener">Texto do decreto</a></div></div>`; }
  function bindFicha(h, x, salvar){ $$("[data-dec]", h).forEach(i => i.onchange = () => salvar({dec:{...(dado(x.e, "dec") || {}), [i.dataset.dec]:i.value}}));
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
    tab(P, ["Situação", "Tema", "O que fazer", "Prazo"], A.map(m => [ROT[m.ap][0], m.tema + (m.pq ? ` (${m.pq})` : ""), m.faz, fmtD(m.prazo)]), [.13, .3, .45, .12]);
    if (c.presumido) par(`Crédito presumido sobre o estoque de 01/01/2027: ${miP(c.estoque)} × ${pcs(c.elig, 0)} elegível × 9,25% = ${miP(c.cred)}, em 12 parcelas de ${miP(c.cred / 12)}, só contra a CBS, apropriado até 30/06/2027. Exige inventário de 31/12/2026 com memória de cálculo por item.`, {size:9}); }

  /* bandeiras: os itens que se aplicam entram nos pontos de atenção */
  { const _b = R_.bandeiras; R_.bandeiras = function(e, R){ const F = _b.apply(this, arguments); return [...F, ...flags({e, R})]; }; }
  /* aba na ficha */
  window.KT_RTFICHA_EXTRA = {...(window.KT_RTFICHA_EXTRA || {}), dec13194:{n:"Decreto 13.194", view:vFicha, bind:bindFicha}};
  /* Leis e alíquotas: quadro geral no topo */
  if (typeof EXT_VIEWS !== "undefined" && EXT_VIEWS.reforma){ const _v = EXT_VIEWS.reforma; EXT_VIEWS.reforma = function(){ _v.apply(this, arguments); if (S.rtTab !== "leis") return; const h = $("#rtab"), tb = h && $(".dd-tabs", h), c = tb && tb.nextElementSibling; if (c && !$("#dec-geral", c)) c.insertAdjacentHTML("afterbegin", `<div id="dec-geral" style="margin-bottom:14px">${vGeral()}</div>`); }; }
  window.KT_RTDEC = {MUD, PERG, NORMA, itens, ctx, tarefas, flags, secaoPdf, vGeral, vFicha};
})();
