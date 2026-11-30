/* ================= KINSEY COLLECTIONS · RELATÓRIOS E EVOLUÇÃO =================
   Última etapa do menu. Gráficos da evolução da empresa (12 meses): novos clientes e propostas fechadas, carteira
   contratada × recebida, recebimentos mensais × meta, êxito, taxa de recuperação e taxa de perdas (churn), evolução por
   cliente e por consultor, processos judiciais em andamento, demandas da régua e o fluxo e a viabilidade projetados.
   Emissão do Relatório de evolução para o sócio em PDF ou PowerPoint, com a cartilha do sistema (passo a passo),
   os números do período, as conclusões e os próximos passos.
   Paleta dos gráficos validada (cores distintas inclusive para daltonismo): tela navy #C98E00 · #4C95E8 · #26B09A ·
   #B86BD6; relatório claro #B88200 · #0473C3 · #14917C · #9B4FC0. */
if (window.KT_COL) (() => {
  const C = KT_COL, {brl, brlC, pc, dBR, hoje} = C;
  const COR = ["#C98E00", "#4C95E8", "#26B09A", "#B86BD6"], CORP = [[184, 130, 0], [4, 115, 195], [20, 145, 124], [155, 79, 192]];
  const mesK = (n, base = hoje()) => { const d = new Date(base.slice(0, 7) + "-15T12:00"); d.setMonth(d.getMonth() + n); return d.toISOString().slice(0, 7); };
  const mesNome = k => new Date(k + "-15T12:00").toLocaleDateString("pt-BR", {month:"short"}).replace(".", "") + "/" + k.slice(2, 4);
  const sum = (L, f) => L.reduce((a, x) => a + (+f(x) || 0), 0);

  /* ---------------- dados ---------------- */
  function dados(n = 12){
    const K = Array.from({length:n}, (_, i) => mesK(i - n + 1)), P = C.P(), O = C.ops(), T = C.titulos(), R = C.recs(), PR = C.lista("prop"), PROC = C.lista("proc");
    const m = d => String(d || "").slice(0, 7), serie = (L, fd, fv) => K.map(k => sum(L.filter(x => m(fd(x)) === k), fv));
    const opIni = o => (o.criadoEm || "").slice(0, 10), carteiraOp = o => sum(T.filter(t => t.opId === o.id), t => t.valor);
    const contratadaMes = K.map(k => sum(O.filter(o => m(opIni(o)) === k), carteiraOp)), antes = sum(O.filter(o => m(opIni(o)) < K[0]), carteiraOp);
    const recebidaMes = serie(R, r => r.data, r => r.valor), recAntes = sum(R.filter(r => m(r.data) < K[0]), r => r.valor);
    const acum = (a, b0) => { let s = b0; return a.map(v => s += v); };
    const contratadaAc = acum(contratadaMes, antes), recebidaAc = acum(recebidaMes, recAntes);
    const exitoMes = serie(R.filter(r => r.recebidoEm), r => r.recebidoEm, r => r.taxaValor);
    const baixados = T.filter(t => t.etapa === "baixado"), dataBaixa = t => ((t.historico || []).slice().reverse().find(h => h.etapa === "baixado") || {}).em || t.alteradoEm || "";
    const perdasMes = serie(baixados, dataBaixa, t => C.saldo(t)), perdas = sum(baixados, t => C.saldo(t));
    const credores = S.suppliers.filter(s => s.nivel === "N1"), novosMes = serie(credores, s => s.criadoEm, () => 1);
    const enviadas = PR.filter(p => !["rascunho", "aprovacao"].includes(p.status)), aceitas = PR.filter(p => p.status === "aceita"), recusadas = PR.filter(p => p.status === "recusada");
    const aceitasMes = serie(aceitas, p => p.aceitaEm || p.data, () => 1), recusadasMes = serie(recusadas, p => p.data, () => 1), fixoMes = serie(aceitas, p => p.aceitaEm || p.data, p => p.fixoTotal);
    const carteira = sum(T, t => t.valor), recebido = sum(R, r => r.valor), exito = sum(R, r => r.taxaValor), aberto = sum(T.filter(t => !["recuperado", "baixado"].includes(t.etapa)), t => C.saldo(t));
    const ativos = credores.filter(c => O.some(o => o.credorId === c.id && o.status !== "encerrada")), perdidos = credores.filter(c => O.some(o => o.credorId === c.id) && O.filter(o => o.credorId === c.id).every(o => o.status === "encerrada"));
    const metaMes = P.metas.recuperado / P.metas.ciclo, metaServMes = P.metas.servicos / P.metas.ciclo;
    /* por cliente e por consultor */
    const clientes = credores.map(c => { const Oc = O.filter(o => o.credorId === c.id), cart = sum(Oc, carteiraOp), rec = sum(R.filter(r => Oc.some(o => o.id === r.opId)), r => r.valor);
      return {nome:c.nome, carteiras:Oc.length, carteira:cart, recebido:rec, taxa:cart ? rec / cart * 100 : 0, exito:sum(R.filter(r => Oc.some(o => o.id === r.opId)), r => r.taxaValor)}; }).filter(c => c.carteiras).sort((a, b) => b.recebido - a.recebido);
    const consultores = C.equipe().map(p => { const Op = O.filter(o => o.responsavel === p.id || (!o.responsavel && (o.profs || []).some(x => x.id === p.id && p.papel === "prof")));
      const Rp = R.filter(r => (r.profs || []).some(x => x.id === p.id) || Op.some(o => o.id === r.opId)), Pp = PR.filter(x => x.responsavel === p.id);
      return {id:p.id, nome:p.nome.split(" ").slice(0, 2).join(" "), cargo:p.cargo, carteiras:Op.length, carteira:sum(Op, carteiraOp), recebido:sum(Rp, r => r.valor), propostas:Pp.length, fechadas:Pp.filter(x => x.status === "aceita").length}; })
      .filter(c => c.carteiras || c.recebido || c.propostas).sort((a, b) => b.recebido - a.recebido);
    /* processos, demandas e pendências */
    const procs = PROC.filter(x => x.a).map(x => ({...x.a, nome:x.nome, op:C.byId(x.opId)?.nome || ""})), porFase = {}; procs.forEach(p => porFase[p.fase] = (porFase[p.fase] || 0) + 1);
    const judT = T.filter(t => ["judicial", "rj"].includes(t.etapa)), etapas = COL_REGUA.map(([k, nn]) => [nn, T.filter(t => (t.etapa || "analise") === k).length, sum(T.filter(t => (t.etapa || "analise") === k), t => C.saldo(t))]).filter(x => x[1]);
    const pend = {aprovacao:C.lista("msg").filter(x => x.status === "aprovacao").length + C.lista("qenv").filter(x => x.status === "aprovacao").length, quest:C.lista("qenv").filter(x => x.status === "enviado").length,
      cobAbertas:C.lista("cob").filter(x => x.status === "aberta").length, cobVencidas:C.lista("cob").filter(x => x.status === "aberta" && x.vencimento < hoje()).length, repassar:C.lista("cob").filter(x => x.repasseStatus === "a_repassar").length,
      atrasadas:T.map(t => C.proxima(t)).filter(x => x && x.atraso > 0).length};
    let fl = null, vb = null; try{ if (window.KT_FLUXO){ fl = KT_FLUXO.fluxo(12, 100); vb = KT_FLUXO.viabilidade({investimento:150000, taxaAno:15, horizonte:36, novasMes:.5, carteiraMedia:3000000, taxaRec:25, prazoRec:10, exitoMedio:18, fixoMedio:20000, reajusteCustos:5, ...(S.config?.col_fluxo?.viab || {})}, KT_FLUXO.fluxo(36, 100)); } }catch(e){ console.warn(e); }
    const resolvido = recebido + perdas;
    return {K, P, contratadaMes, contratadaAc, recebidaMes, recebidaAc, exitoMes, perdasMes, novosMes, aceitasMes, recusadasMes, fixoMes, metaMes, metaServMes,
      carteira, recebido, exito, aberto, perdas, taxaRec:carteira ? recebido / carteira * 100 : 0, churn:resolvido ? perdas / resolvido * 100 : 0, churnClientes:credores.length ? perdidos.length / credores.length * 100 : 0,
      clientesTot:credores.length, ativos:ativos.length, novos12:sum(novosMes, x => x), enviadas:enviadas.length, aceitas:aceitas.length, recusadas:recusadas.length, conversao:(aceitas.length + recusadas.length) ? aceitas.length / (aceitas.length + recusadas.length) * 100 : 0,
      fixoFechado:sum(aceitas, p => p.fixoTotal), clientes, consultores, procs, porFase, judT, judSaldo:sum(judT, t => C.saldo(t)), etapas, pend, fl, vb, rec12:sum(recebidaMes, x => x), exito12:sum(exitoMes, x => x)};
  }

  /* ---------------- gráficos na tela (SVG) ---------------- */
  const W = 640, H = 220, PL = 58, PB = 30, PT = 12, PR_ = 10;
  const fmtV = (v, tipo) => tipo === "n" ? fmt(v, 0) : tipo === "p" ? fmt(v, 0) + "%" : brlC(v).replace("R$ ", "");
  const eixo = (max, tipo) => { const t = [0, max / 2, max]; return t.map(v => ({v, y:PT + (1 - v / (max || 1)) * (H - PT - PB)})); };
  const legenda = L => L.length < 2 ? "" : `<div class="kc-row" style="font-size:12px;color:var(--muted);gap:14px">${L.map(([n, c, tipo]) => `<span><i style="display:inline-block;width:${tipo === "linha" ? "14px;height:3px" : "10px;height:10px"};background:${c};border-radius:2px;vertical-align:middle"></i> ${esc(n)}</span>`).join("")}</div>`;
  function barras(K, series, o = {}){
    const max = Math.max(1, ...series.flatMap(s => s.v), o.ref || 0) * 1.08, gw = (W - PL - PR_) / K.length, bw = Math.min(26, (gw - 6) / series.length - 2), y = v => PT + (1 - v / max) * (H - PT - PB);
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" role="img" aria-label="${esc(o.titulo || "")}">${eixo(max).map(t => `<line x1="${PL}" x2="${W - PR_}" y1="${t.y}" y2="${t.y}" stroke="rgba(150,190,240,.16)"/><text x="${PL - 6}" y="${t.y + 4}" text-anchor="end" font-size="10" fill="#93A3BC">${fmtV(t.v, o.tipo)}</text>`).join("")}
      ${K.map((k, i) => { const x0 = PL + i * gw + (gw - series.length * (bw + 2)) / 2; return series.map((s, j) => { const v = s.v[i] || 0, yy = y(v), h = H - PB - yy; return v ? `<path d="M${x0 + j * (bw + 2)},${H - PB} v${-Math.max(0, h - 3)} q0,-3 3,-3 h${bw - 6} q3,0 3,3 v${Math.max(0, h - 3)} z" fill="${s.c}"><title>${esc(s.n)} · ${mesNome(k)}: ${o.tipo === "n" ? fmt(v, 0) : brl(v, 0)}</title></path>` : ""; }).join("") + (i % (K.length > 8 ? 2 : 1) === 0 ? `<text x="${PL + i * gw + gw / 2}" y="${H - 10}" text-anchor="middle" font-size="10" fill="#93A3BC">${mesNome(k)}</text>` : ""); }).join("")}
      ${o.ref ? `<line x1="${PL}" x2="${W - PR_}" y1="${y(o.ref)}" y2="${y(o.ref)}" stroke="#E8EEF7" stroke-dasharray="5 4" stroke-width="1.5"/><text x="${W - PR_}" y="${y(o.ref) - 4}" text-anchor="end" font-size="10" fill="#E8EEF7">${esc(o.refNome || "meta")} ${fmtV(o.ref, o.tipo)}</text>` : ""}</svg>${legenda(series.map(s => [s.n, s.c]))}`;
  }
  function linhas(K, series, o = {}){
    const max = Math.max(1, ...series.flatMap(s => s.v)) * 1.08, x = i => PL + i * (W - PL - PR_) / Math.max(1, K.length - 1), y = v => PT + (1 - v / max) * (H - PT - PB);
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" role="img" aria-label="${esc(o.titulo || "")}">${eixo(max).map(t => `<line x1="${PL}" x2="${W - PR_}" y1="${t.y}" y2="${t.y}" stroke="rgba(150,190,240,.16)"/><text x="${PL - 6}" y="${t.y + 4}" text-anchor="end" font-size="10" fill="#93A3BC">${fmtV(t.v, o.tipo)}</text>`).join("")}
      ${K.map((k, i) => i % 2 === 0 ? `<text x="${x(i)}" y="${H - 10}" text-anchor="middle" font-size="10" fill="#93A3BC">${mesNome(k)}</text>` : "").join("")}
      ${series.map(s => `<polyline fill="none" stroke="${s.c}" stroke-width="2.5" stroke-linejoin="round" points="${s.v.map((v, i) => `${x(i)},${y(v)}`).join(" ")}"/>${s.v.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="${i === s.v.length - 1 ? 5 : 3.5}" fill="${s.c}" stroke="#0A2D60" stroke-width="2"><title>${esc(s.n)} · ${mesNome(K[i])}: ${brl(v, 0)}</title></circle>`).join("")}<text x="${x(s.v.length - 1) - 6}" y="${y(s.v[s.v.length - 1]) - 9}" text-anchor="end" font-size="11" font-weight="700" fill="#E8EEF7">${esc(brlC(s.v[s.v.length - 1]))}</text>`).join("")}</svg>${legenda(series.map(s => [s.n, s.c, "linha"]))}`;
  }
  function hbar(L, o = {}){
    const max = Math.max(1, ...L.map(x => x.v)), rh = 30;
    return `<div style="display:flex;flex-direction:column;gap:6px">${L.map(x => `<div title="${esc(x.n)}: ${esc(o.fmt ? o.fmt(x.v) : brl(x.v, 0))}"><div class="kc-row" style="font-size:12.5px"><span>${esc(x.n)}</span><span class="kc-sp"></span><b>${esc(o.fmt ? o.fmt(x.v) : brlC(x.v))}</b>${x.extra ? `<span class="sub" style="font-size:11.5px">${esc(x.extra)}</span>` : ""}</div><div style="height:10px;border-radius:4px;background:rgba(150,190,240,.14);overflow:hidden"><i style="display:block;height:100%;width:${x.v / max * 100}%;background:${x.c || COR[0]};border-radius:0 4px 4px 0"></i></div></div>`).join("")}</div>`;
  }
  const card = (t, sub, corpo) => `<div class="card" style="display:flex;flex-direction:column;gap:10px;min-width:0"><div><div class="eyebrow">${esc(t)}</div>${sub ? `<p class="sub" style="margin:2px 0 0;font-size:12.5px">${sub}</p>` : ""}</div>${corpo}</div>`;
  const tabela = (cab, linhas_) => `<details><summary class="sub" style="cursor:pointer;font-size:12px">Ver tabela</summary><div class="kc-wrap"><table class="kc-tbl"><thead><tr>${cab.map((c, i) => `<th class="${i ? "n" : ""}">${esc(c)}</th>`).join("")}</tr></thead><tbody>${linhas_.map(l => `<tr>${l.map((c, i) => `<td class="${i ? "n" : ""}">${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></details>`;

  function telaEvolucao(host){
    const D = dados(), K = D.K;
    host.innerHTML = `<div class="kc-kpis">
        <div class="kc-kpi"><span>Clientes ativos</span><b>${D.ativos}</b><small>${D.novos12} novo(s) em 12 meses</small></div><div class="kc-kpi"><span>Carteira contratada</span><b>${brlC(D.carteira)}</b><small>em aberto ${brlC(D.aberto)}</small></div>
        <div class="kc-kpi"><span>Recebido para os credores</span><b class="g">${brlC(D.recebido)}</b><small>${brlC(D.rec12)} em 12 meses</small></div><div class="kc-kpi"><span>Taxa de recuperação</span><b class="g">${pc(D.taxaRec)}</b><small>recebido ÷ contratado</small></div>
        <div class="kc-kpi"><span>Taxa de perdas (churn)</span><b>${pc(D.churn)}</b><small>${brlC(D.perdas)} baixado sem êxito</small></div><div class="kc-kpi"><span>Êxito da Kinsey</span><b>${brlC(D.exito)}</b><small>${brlC(D.exito12)} em 12 meses</small></div>
        <div class="kc-kpi"><span>Propostas fechadas</span><b>${D.aceitas}</b><small>conversão ${pc(D.conversao, 0)} · ${brlC(D.fixoFechado)} em fixos</small></div><div class="kc-kpi"><span>Processos em andamento</span><b>${D.procs.length}</b><small>${brlC(D.judSaldo)} na via judicial</small></div></div>
      <div class="kc-grid2">
        ${card("Carteira contratada × recebida (acumulado)", "Quanto entrou de carteira e quanto já voltou ao caixa dos credores.", linhas(K, [{n:"Contratada", c:COR[1], v:D.contratadaAc}, {n:"Recebida", c:COR[0], v:D.recebidaAc}]) + tabela(["Mês", "Contratada", "Recebida", "Taxa"], K.map((k, i) => [mesNome(k), brl(D.contratadaAc[i], 0), brl(D.recebidaAc[i], 0), pc(D.contratadaAc[i] ? D.recebidaAc[i] / D.contratadaAc[i] * 100 : 0)])))}
        ${card("Recebimentos por mês × meta", `Meta da política: ${brlC(D.metaMes)} por mês (${brlC(D.P.metas.recuperado)} no ciclo).`, barras(K, [{n:"Recebido", c:COR[0], v:D.recebidaMes}], {ref:D.metaMes, refNome:"meta", titulo:"Recebimentos por mês"}) + tabela(["Mês", "Recebido", "Êxito"], K.map((k, i) => [mesNome(k), brl(D.recebidaMes[i], 0), brl(D.exitoMes[i], 0)])))}
        ${card("Novos clientes e propostas", `Conversão das propostas decididas: ${pc(D.conversao, 0)} (${D.aceitas} fechadas, ${D.recusadas} recusadas).`, barras(K, [{n:"Propostas fechadas", c:COR[0], v:D.aceitasMes}, {n:"Recusadas", c:COR[1], v:D.recusadasMes}, {n:"Novos clientes", c:COR[2], v:D.novosMes}], {tipo:"n", titulo:"Novos clientes e propostas"}))}
        ${card("Perdas (churn) por mês", `Títulos baixados sem êxito. Taxa de perdas: ${pc(D.churn)} do que já foi resolvido; perda de clientes: ${pc(D.churnClientes, 0)}.`, barras(K, [{n:"Baixado sem êxito", c:COR[3], v:D.perdasMes}], {titulo:"Perdas por mês"}))}</div>`;
  }
  function telaClientes(host){
    const D = dados();
    host.innerHTML = `<div class="kc-grid2">
      ${card("Evolução por cliente", "Recebido para cada cliente e taxa de recuperação da carteira.", hbar(D.clientes.map((c, i) => ({n:c.nome.replace(/^EXEMPLO /, ""), v:c.recebido, c:COR[0], extra:`${pc(c.taxa, 0)} de ${brlC(c.carteira)}`}))) + tabela(["Cliente", "Carteiras", "Contratada", "Recebido", "Taxa", "Êxito"], D.clientes.map(c => [c.nome, c.carteiras, brl(c.carteira, 0), brl(c.recebido, 0), pc(c.taxa), brl(c.exito, 0)])))}
      ${card("Evolução por consultor", "Recebido nas carteiras de cada consultor, carteiras e propostas fechadas.", hbar(D.consultores.map(c => ({n:c.nome, v:c.recebido, c:COR[1], extra:`${c.carteiras} carteira(s) · ${c.fechadas}/${c.propostas} propostas`}))) + tabela(["Consultor", "Carteiras", "Carteira", "Recebido", "Propostas", "Fechadas"], D.consultores.map(c => [c.nome, c.carteiras, brl(c.carteira, 0), brl(c.recebido, 0), c.propostas, c.fechadas])))}
      ${card("Fixos das propostas fechadas por mês", `Meta de venda de serviços: ${brlC(D.metaServMes)} por mês.`, barras(D.K, [{n:"Fixos fechados", c:COR[2], v:D.fixoMes}], {ref:D.metaServMes, refNome:"meta", titulo:"Fixos fechados"}))}</div>`;
  }
  function telaProcessos(host){
    const D = dados();
    host.innerHTML = `<div class="kc-grid2">
      ${card("Processos judiciais em andamento", `${D.procs.length} processo(s) · ${brlC(D.judSaldo)} em títulos na via judicial ou em recuperação judicial.`, hbar(Object.entries(D.porFase).map(([f, q]) => ({n:f, v:q, c:COR[1]})), {fmt:v => v + " processo(s)"}) +
        `<div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Processo</th><th>Classe</th><th>Fase</th><th class="n">Valor</th></tr></thead><tbody>${D.procs.map(p => `<tr><td class="mono" style="font-size:11.5px">${esc(p.cnj || p.nome)}</td><td>${esc(p.classe || "")}</td><td>${esc(p.fase || "")}</td><td class="n">${brlC(+p.vCausa || 0)}</td></tr>`).join("")}</tbody></table></div>`)}
      ${card("Demandas da régua", "Títulos e saldo em aberto em cada etapa da cobrança.", hbar(D.etapas.map(([n, q, s]) => ({n:`${n} (${q})`, v:s, c:COR[0]}))))}
      ${card("Pendências", "", `<div class="kc-kpis"><div class="kc-kpi"><span>Aguardando aprovação</span><b>${D.pend.aprovacao}</b></div><div class="kc-kpi"><span>Questionamentos sem resposta</span><b>${D.pend.quest}</b></div><div class="kc-kpi"><span>Ações da régua atrasadas</span><b>${D.pend.atrasadas}</b></div><div class="kc-kpi"><span>Cobranças vencidas</span><b>${D.pend.cobVencidas}</b><small>de ${D.pend.cobAbertas} em aberto</small></div><div class="kc-kpi"><span>Repasses pendentes</span><b>${D.pend.repassar}</b></div></div>`)}</div>`;
  }
  function telaEmitir(host){
    const D = dados();
    host.innerHTML = card("Relatório de evolução para o sócio", "Apresentação em paisagem com a marca Kinsey Collections: cartilha do sistema (passo a passo), comercial, carteira contratada × recebida, recebimentos × meta, clientes, consultores, processos judiciais, demandas, perdas (churn), fluxo de caixa projetado, viabilidade econômica, conclusões e próximos passos.",
      `<div class="form"><div class="fld"><label for="krl-p">Período</label><select id="krl-p"><option value="12">Últimos 12 meses</option><option value="6">Últimos 6 meses</option><option value="3">Último trimestre</option></select></div><div class="fld"><label for="krl-d">Para</label><input id="krl-d" value="${esc(C.GESTOR().nome || "Sócio responsável")}"></div></div>
      <div class="kc-row"><button type="button" class="btn gold" id="krl-pdf">Emitir PDF</button><button type="button" class="btn" id="krl-ppt">Emitir PowerPoint</button></div>
      <p class="sub" style="font-size:12.5px;margin:0">Hoje: ${D.ativos} clientes ativos, ${brlC(D.carteira)} de carteira, ${brlC(D.recebido)} recebidos (${pc(D.taxaRec)}), ${D.procs.length} processos em andamento.</p>`);
    const emite = async tipo => { const n = +$("#krl-p").value, D2 = dados(n), para = $("#krl-d").value.trim(), nome = `Relatorio_evolucao_${hoje()}`;
      try{ if (tipo === "pdf") await C.baixaPdf(deck(KTPdf({W:960, H:540, M:36}), D2, para), nome); else await rptSave(deck(KC_PPTX({W:960, H:540, M:36}), D2, para), `KinseyCollections_${nome}.pptx`, "application/vnd.openxmlformats-officedocument.presentationml.presentation"); }
      catch(e){ console.warn(e); toast("Não foi possível gerar o relatório"); } };
    $("#krl-pdf").onclick = () => emite("pdf"); $("#krl-ppt").onclick = () => emite("pptx");
  }

  /* ---------------- relatório (PDF e PowerPoint, mesmo desenho) ---------------- */
  function deck(P, D, para){
    const W = 960, H = 540, M = 48, NAVY = [1, 31, 75], GOLD = [242, 183, 5], NEV = [234, 242, 250], BR = [255, 255, 255], TX = [27, 36, 51], MU = [90, 101, 120], GRID = [213, 220, 230];
    const I = {neg:C.pdfImg("logoNeg"), simb:C.pdfImg("simbNeg"), capa:C.pdfImg("capa")}, K = D.K;
    const wrapT = (s, x, y, w, sz = 10, b = false, c = TX) => { const L = P.wrap(s, sz, b, w); L.forEach((l, i) => P.text(x, y + i * sz * 1.38, l, sz, b, c)); return y + L.length * sz * 1.38; };
    const cab = (t, sub) => { P.page(); P.rect(0, 0, W, 58, NAVY); P.text(M, 37, t, 17, true, BR); if (I.simb) P.image(W - M - 34, 12, 34, 34, I.simb); P.rect(M, 58, 70, 3, GOLD); if (sub) wrapT(sub, M, 82, W - 2 * M, 10, false, MU); return sub ? 104 : 86; };
    const kpi = (x, y, w, t, v, s, dest) => { P.rect(x, y, w, 70, NEV); P.rect(x, y, w, 3, dest ? GOLD : [4, 115, 195]); P.text(x + 10, y + 20, t.toUpperCase(), 7.5, true, MU); P.text(x + 10, y + 44, v, 16, true, dest ? [150, 105, 0] : NAVY); if (s) P.text(x + 10, y + 60, s, 7.5, false, MU); };
    const fv = (v, tipo) => tipo === "n" ? fmt(v, 0) : brlC(v).replace("R$ ", "");
    function grafBarras(x, y, w, h, series, o = {}){
      const max = Math.max(1, ...series.flatMap(s => s.v), o.ref || 0) * 1.1, gw = w / K.length, bw = Math.min(22, (gw - 4) / series.length - 2), yy = v => y + h - v / max * h;
      [0, .5, 1].forEach(f => { P.line(x, yy(max * f), x + w, yy(max * f), GRID, .5); P.text(x - 6 - 40, yy(max * f) + 3, fv(max * f, o.tipo).padStart(8), 7.5, false, MU); });
      K.forEach((k, i) => { series.forEach((s, j) => { const v = s.v[i] || 0; if (v) P.rect(x + i * gw + (gw - series.length * (bw + 2)) / 2 + j * (bw + 2), yy(v), bw, y + h - yy(v), s.c); }); if (i % (K.length > 8 ? 2 : 1) === 0) P.text(x + i * gw + gw / 2 - 12, y + h + 13, mesNome(k), 7.5, false, MU); });
      if (o.ref){ for (let xx = x; xx < x + w; xx += 10) P.line(xx, yy(o.ref), Math.min(xx + 5, x + w), yy(o.ref), NAVY, 1); P.text(x + w - 80, yy(o.ref) - 4, `${o.refNome || "meta"} ${fv(o.ref, o.tipo)}`, 8, true, NAVY); }
      if (series.length > 1) series.forEach((s, j) => { P.rect(x + j * 150, y + h + 22, 9, 9, s.c); P.text(x + j * 150 + 13, y + h + 30, s.n, 8.5, false, TX); });
    }
    function grafLinhas(x, y, w, h, series){
      const max = Math.max(1, ...series.flatMap(s => s.v)) * 1.1, px = i => x + i * w / Math.max(1, K.length - 1), yy = v => y + h - v / max * h;
      [0, .5, 1].forEach(f => { P.line(x, yy(max * f), x + w, yy(max * f), GRID, .5); P.text(x - 46, yy(max * f) + 3, fv(max * f).padStart(8), 7.5, false, MU); });
      K.forEach((k, i) => { if (i % 2 === 0) P.text(px(i) - 12, y + h + 13, mesNome(k), 7.5, false, MU); });
      series.forEach((s, j) => { s.v.forEach((v, i) => { if (i) P.line(px(i - 1), yy(s.v[i - 1]), px(i), yy(v), s.c, 2.2); }); const n = s.v.length - 1; P.pie(px(n), yy(s.v[n]), 4, 0, 6.2832, s.c); P.text(px(n) - 60, yy(s.v[n]) - 8, brlC(s.v[n]), 9, true, NAVY);
        P.rect(x + j * 150, y + h + 22, 9, 9, s.c); P.text(x + j * 150 + 13, y + h + 30, s.n, 8.5, false, TX); });
    }
    function hbarras(x, y, w, L, o = {}){ const max = Math.max(1, ...L.map(z => z.v)); L.slice(0, 8).forEach((z, i) => { const yy = y + i * 34; P.text(x, yy + 10, z.n.slice(0, 48), 9, true, TX); P.text(x + w - 130, yy + 10, o.fmt ? o.fmt(z.v) : brlC(z.v), 9, true, NAVY); if (z.extra) P.text(x + w - 130, yy + 21, z.extra, 7.5, false, MU);
      P.rect(x, yy + 15, w - 140, 8, NEV); P.rect(x, yy + 15, Math.max(2, (w - 140) * z.v / max), 8, z.c || CORP[0]); }); }
    const periodo = `${mesNome(K[0])} a ${mesNome(K[K.length - 1])}`;
    /* 1 · capa */
    P.page(); P.rect(0, 0, W, H, NAVY); if (I.capa) P.image(W * .58, -40, W * .42 + 6, (W * .42 + 6) * I.capa.h / I.capa.w, I.capa); P.rect(W * .58, 0, 5, H, GOLD);
    if (I.neg) P.image(M, 40, 42 * I.neg.w / I.neg.h, 42, I.neg); P.text(M, 150, "RELATÓRIO DE EVOLUÇÃO", 10, true, GOLD);
    P.text(M, 190, "Acompanhamento da", 26, true, BR); P.text(M, 222, "Kinsey Collections", 26, true, BR);
    wrapT(`Período: ${periodo}. Clientes, carteira contratada e recebida, recebimentos e metas, consultores, processos judiciais, demandas, perdas, fluxo de caixa e viabilidade.`, M, 262, W * .48, 11, false, [201, 214, 234]);
    P.text(M, H - 70, `Para: ${para || "Sócio responsável"}`, 11, true, BR); P.text(M, H - 52, `Emitido em ${dBR(hoje())}`, 10, false, [201, 214, 234]);
    /* 2 · sumário executivo */
    let y = cab("Sumário executivo", `Situação em ${dBR(hoje())}, com os números do sistema.`); const w4 = (W - 2 * M - 36) / 4;
    [["Clientes ativos", String(D.ativos), `${D.novos12} novo(s) no período`], ["Carteira contratada", brlC(D.carteira), `em aberto ${brlC(D.aberto)}`], ["Recebido p/ credores", brlC(D.recebido), `${brlC(D.rec12)} no período`, 1], ["Taxa de recuperação", pc(D.taxaRec), "recebido ÷ contratado", 1],
     ["Taxa de perdas (churn)", pc(D.churn), `${brlC(D.perdas)} sem êxito`], ["Êxito da Kinsey", brlC(D.exito), `${brlC(D.exito12)} no período`, 1], ["Propostas fechadas", String(D.aceitas), `conversão ${pc(D.conversao, 0)}`], ["Processos judiciais", String(D.procs.length), `${brlC(D.judSaldo)} em juízo`]]
      .forEach(([t, v, s, d], i) => kpi(M + (i % 4) * (w4 + 12), y + Math.floor(i / 4) * 82, w4, t, v, s, d));
    y += 180; P.rect(M, y, W - 2 * M, 150, NEV); P.text(M + 14, y + 22, "Leitura do período", 11, true, NAVY);
    const lt = [`A carteira sob gestão soma ${brlC(D.carteira)}, de ${D.ativos} cliente(s) ativo(s); ${brlC(D.recebido)} já voltaram ao caixa dos credores (${pc(D.taxaRec)}).`,
      `No período, os recebimentos somaram ${brlC(D.rec12)}, contra a meta de ${brlC(D.metaMes * K.length)} (${pc(D.metaMes ? D.rec12 / (D.metaMes * K.length) * 100 : 0, 0)} da meta).`,
      `Comercial: ${D.aceitas} proposta(s) fechada(s) e ${D.recusadas} recusada(s) (conversão de ${pc(D.conversao, 0)}), com ${brlC(D.fixoFechado)} em honorários fixos.`,
      `Perdas: ${brlC(D.perdas)} baixados sem êxito (${pc(D.churn)} do resolvido). Em juízo: ${D.procs.length} processo(s), ${brlC(D.judSaldo)}.`];
    let yl = y + 42; lt.forEach(t => { P.rect(M + 14, yl - 7, 5, 5, GOLD); yl = wrapT(t, M + 26, yl, W - 2 * M - 40, 9.8) + 6; });
    /* 3 · cartilha do sistema */
    y = cab("Como o sistema funciona · passo a passo", "Cartilha geral: cada etapa tem a sua tela, e a Kim (assistente no canto inferior direito) explica e leva até ela.");
    const passos = [["1", "Comercial", "Prospecção (listas e indicações da CVM), pré-cadastro e proposta em PDF ou PowerPoint, aprovada pelo sócio."], ["2", "Cadastro", "Credor (cliente), devedores e equipe; convites de acesso por e-mail e WhatsApp."], ["3", "Documentos", "Contratos, notas, duplicatas, relatórios de consumo, notificações e comprovantes."], ["4", "Recuperação", "Carteira e títulos, análise de contratos e processos, cálculos, questionamentos e comunicações com aprovação."],
      ["5", "Financeiro", "Cobranças por Pix ou boleto (BTG e C6), baixa pelo extrato, repasse ao credor, rateio, fluxo e viabilidade."], ["6", "Relatórios", "Evolução de clientes, carteira, recebimentos, metas, consultores, processos e perdas; este relatório."]];
    const w3 = (W - 2 * M - 24) / 3; passos.forEach(([n, t, d], i) => { const x = M + (i % 3) * (w3 + 12), yy = y + Math.floor(i / 3) * 150; P.rect(x, yy, w3, 136, NEV); P.pie(x + 24, yy + 26, 14, 0, 6.2832, i % 2 ? [4, 115, 195] : [184, 130, 0]); P.text(x + 20.5, yy + 30.5, n, 11, true, BR); P.text(x + 46, yy + 31, t, 13, true, NAVY); wrapT(d, x + 14, yy + 62, w3 - 28, 9.5); });
    /* 4 · comercial */
    y = cab("Comercial · novos clientes e propostas", `Conversão das propostas decididas: ${pc(D.conversao, 0)} · ${D.aceitas} fechada(s) · ${D.recusadas} recusada(s) · ${D.enviadas - D.aceitas - D.recusadas} em negociação · ${brlC(D.fixoFechado)} em fixos.`);
    grafBarras(M + 50, y + 20, W - 2 * M - 60, 300, [{n:"Propostas fechadas", c:CORP[0], v:D.aceitasMes}, {n:"Recusadas", c:CORP[1], v:D.recusadasMes}, {n:"Novos clientes", c:CORP[2], v:D.novosMes}], {tipo:"n"});
    /* 5 · carteira contratada × recebida */
    y = cab("Carteira contratada × recebida", `Acumulado do período. Taxa de recuperação: ${pc(D.taxaRec)} (recebido ÷ contratado).`);
    grafLinhas(M + 50, y + 20, W - 2 * M - 60, 300, [{n:"Contratada", c:CORP[1], v:D.contratadaAc}, {n:"Recebida", c:CORP[0], v:D.recebidaAc}]);
    /* 6 · recebimentos × meta */
    y = cab("Recebimentos por mês × meta", `Meta da política: ${brlC(D.metaMes)} por mês. Êxito da Kinsey no período: ${brlC(D.exito12)}.`);
    grafBarras(M + 50, y + 20, W - 2 * M - 60, 300, [{n:"Recebido", c:CORP[0], v:D.recebidaMes}], {ref:D.metaMes, refNome:"meta"});
    /* 7 · clientes */
    y = cab("Evolução por cliente", "Recebido para cada cliente e taxa de recuperação da carteira.");
    hbarras(M, y + 10, W - 2 * M, D.clientes.map(c => ({n:c.nome, v:c.recebido, c:CORP[0], extra:`${pc(c.taxa, 0)} de ${brlC(c.carteira)}`})));
    /* 8 · consultores */
    y = cab("Evolução por consultor", "Recebido nas carteiras de cada consultor, carteiras e propostas fechadas.");
    hbarras(M, y + 10, W - 2 * M, D.consultores.map(c => ({n:`${c.nome} · ${c.cargo || ""}`, v:c.recebido, c:CORP[1], extra:`${c.carteiras} carteira(s) · ${c.fechadas}/${c.propostas} propostas`})));
    /* 9 · processos */
    y = cab("Processos judiciais em andamento", `${D.procs.length} processo(s) · ${brlC(D.judSaldo)} em títulos na via judicial ou em recuperação judicial.`);
    const cols = [[M, "Processo", 190], [M + 200, "Classe", 230], [M + 440, "Fase", 200], [M + 650, "Carteira", 150], [W - M - 80, "Valor", 80]];
    P.rect(M, y, W - 2 * M, 22, NAVY); cols.forEach(([x, t]) => P.text(x + 6, y + 15, t, 8.5, true, BR)); y += 22;
    D.procs.slice(0, 13).forEach((p, i) => { if (i % 2) P.rect(M, y, W - 2 * M, 22, NEV); [p.cnj || p.nome, p.classe || "", p.fase || "", (p.op || "").replace(/^EXEMPLO /, ""), brlC(+p.vCausa || 0)].forEach((t, j) => P.text(cols[j][0] + 6, y + 15, String(t).slice(0, j === 0 ? 30 : 34), 8.3, j === 2, TX)); y += 22; });
    /* 10 · demandas e perdas */
    y = cab("Demandas da régua e perdas (churn)", `Pendências: ${D.pend.aprovacao} aguardando aprovação · ${D.pend.quest} questionamento(s) sem resposta · ${D.pend.atrasadas} ação(ões) atrasada(s) · ${D.pend.cobVencidas} cobrança(s) vencida(s) · ${D.pend.repassar} repasse(s) pendente(s).`);
    hbarras(M, y + 10, (W - 2 * M) / 2 - 10, D.etapas.map(([n, q, s]) => ({n:`${n} (${q})`, v:s, c:CORP[0]})));
    const xr = M + (W - 2 * M) / 2 + 10; P.rect(xr, y + 6, (W - 2 * M) / 2 - 10, 250, NEV); P.text(xr + 14, y + 28, "Perdas e churn", 11, true, NAVY);
    let yr = y + 50; [`Taxa de perdas: ${pc(D.churn)} do que já foi resolvido (${brlC(D.perdas)} baixados sem êxito, contra ${brlC(D.recebido)} recebidos).`, `Perda de clientes: ${pc(D.churnClientes, 0)} dos clientes encerraram todas as carteiras.`, "Principais causas de baixa registradas: devedor sem bens, crédito prescrito e lastro insuficiente.", "Ação: priorizar protesto e notificação dos títulos perto da prescrição e a pesquisa patrimonial antes da via judicial."]
      .forEach(t => { P.rect(xr + 14, yr - 7, 5, 5, GOLD); yr = wrapT(t, xr + 26, yr, (W - 2 * M) / 2 - 50, 9.5) + 8; });
    /* 11 · fluxo e viabilidade */
    y = cab("Fluxo de caixa projetado e viabilidade econômica", "Estimativa de recebimento das recuperações em andamento (12 meses) e viabilidade com novas carteiras (36 meses). Projeção de planejamento, sem garantia de resultado.");
    if (D.fl){ const F = D.fl.M; const sv = {n:"Receita esperada", c:CORP[0], v:F.map(x => x.bruto)}, KK = F.map(x => x.k); const Ks = K; K.splice(0, K.length, ...KK); grafBarras(M + 50, y + 20, (W - 2 * M) * .58, 240, [sv]); K.splice(0, K.length, ...Ks); }
    if (D.vb){ const xv = M + (W - 2 * M) * .66; [["VPL", brlC(D.vb.vpl)], ["TIR", D.vb.tir == null ? "—" : D.vb.tir > 1000 ? "> 1.000%" : pc(D.vb.tir)], ["Payback", D.vb.payback ? D.vb.payback + " meses" : "acima do horizonte"], ["Ponto de equilíbrio", brlC(D.vb.equilibrio) + "/mês"], ["Margem", D.vb.margem == null ? "—" : pc(D.vb.margem)]]
      .forEach(([t, v], i) => kpi(xv, y + 10 + i * 78, (W - 2 * M) * .34, t, v, "", i < 2)); }
    /* 12 · conclusões */
    y = cab("Conclusões e próximos passos");
    const conc = [D.taxaRec >= 20 ? `Recuperação de ${pc(D.taxaRec)} da carteira contratada: manter a régua e acelerar os acordos parcelados.` : `Recuperação de ${pc(D.taxaRec)}: reforçar o contato com os decisores e as propostas de acordo nas carteiras mais novas.`,
      D.rec12 >= D.metaMes * K.length ? "Meta de recebimentos atingida no período." : `Recebimentos em ${pc(D.metaMes ? D.rec12 / (D.metaMes * K.length) * 100 : 0, 0)} da meta: priorizar os maiores saldos e as carteiras com garantia.`,
      `Comercial: conversão de ${pc(D.conversao, 0)}. Usar as indicações da CVM (FIDCs com mais créditos vencidos) e as associações setoriais para novas propostas.`,
      `Processos: ${D.procs.length} em andamento; acompanhar prazos de habilitação nas recuperações judiciais e pedidos de bloqueio nas execuções.`,
      `Perdas de ${pc(D.churn)}: revisar a régua dos títulos antigos e a documentação de lastro antes de aceitar novas carteiras.`];
    conc.forEach(t => { P.rect(M, y - 7, 6, 6, GOLD); y = wrapT(t, M + 16, y, W - 2 * M - 16, 11) + 14; });
    return P.out(`Relatório de evolução · Kinsey Collections · ${dBR(hoje())}`, `Kinsey Collections · Relatório de evolução · ${periodo} · confidencial`, true);
  }

  C.aba("relatorios", "evolucao", "Evolução", telaEvolucao, 10);
  C.aba("relatorios", "clientes", "Clientes e consultores", telaClientes, 20);
  C.aba("relatorios", "processos", "Processos e demandas", telaProcessos, 30);
  C.aba("relatorios", "emitir", "Emitir relatório", telaEmitir, 40);
  window.KT_REL = {dados, deck};
})();
