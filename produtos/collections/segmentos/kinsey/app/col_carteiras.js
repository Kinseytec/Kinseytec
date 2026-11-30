/* ================= KINSEY COLLECTIONS · PAINEL E CARTEIRAS =================
   Carteira (operação): credor (N1), perfil e faixa da taxa de êxito com justificativa (política 4.2 e 4.3), meta
   inicial obrigatória (4.4), honorários fixos, profissionais que atuam (rateio 5.2 a 5.6), origem do negócio (8.1 e
   8.2), parâmetros de cálculo e limites de negociação autorizados pelo credor.
   Títulos: importados por planilha (devedor, CNPJ/CPF, documento, vencimento, valor), conferidos pelos filtros da
   Kinsey Collections (pessoa jurídica a partir de R$ 500 mil por devedor; pessoa física só a partir de R$ 1 milhão),
   cada um na régua de cobrança com histórico e próxima ação.
   Recebimentos: valor recuperado para o credor e taxa de êxito recebida pela Kinsey, base da Remuneração. */
if (window.KT_COL) (() => {
  const C = KT_COL, {brl, brlC, pc, dBR, hoje, valor, data, nrm, dig} = C;
  const ST_OP = [["proposta", "Proposta"], ["ativa", "Em cobrança"], ["suspensa", "Suspensa"], ["encerrada", "Encerrada"]];
  const ORIGEM = [["comercial", "Equipe comercial (SDR)"], ["juridico", "Profissional do jurídico"], ["kinsey", "Sócios / Kinsey"], ["canal", "Canal ou parceiro (N2)"]];
  const opt = (arr, cur) => arr.map(([k, l]) => `<option value="${esc(k)}" ${cur === k ? "selected" : ""}>${esc(l)}</option>`).join("");
  const nomeSup = id => (supById(id)?.nome) || "—";
  /* soma por devedor: o filtro de valor mínimo vale para a exposição total do devedor na carteira */
  function porDevedor(opId){ const m = new Map(); C.titulos(opId).forEach(t => { const k = t.devedorId || dig(t.doc) || nrm(t.devedorNome); const x = m.get(k) || {k, nome:t.devedorNome, doc:t.doc, devedorId:t.devedorId, n:0, valor:0, saldo:0, ids:[]}; x.n++; x.valor += +t.valor || 0; x.saldo += C.saldo(t); x.ids.push(t.id); m.set(k, x); }); return [...m.values()].sort((a, b) => b.saldo - a.saldo); }
  const recuperado = opId => C.recs(opId).reduce((a, r) => a + (+r.valor || 0), 0);
  const taxaEfetiva = (op, antes, v) => window.KT_PROP?.taxaEscada ? KT_PROP.taxaEscada(op, antes, v) : (+op.taxa || 0);
  function resumoOp(op){
    const T = C.titulos(op.id), total = T.reduce((a, t) => a + (+t.valor || 0), 0), aberto = T.reduce((a, t) => a + C.saldo(t), 0), rec = recuperado(op.id);
    const D = porDevedor(op.id), fora = D.filter(x => !C.elegivel(x.doc, x.saldo).ok);
    const idade = T.length ? T.reduce((a, t) => a + Math.max(0, C.dias(t.vencimento || hoje(), hoje())) * (+t.valor || 0), 0) / (total || 1) : 0;
    return {T, total, aberto, rec, D, fora, idade, pctMeta:op.meta ? rec / op.meta * 100 : null};
  }

  /* ---------------- PAINEL ---------------- */
  function painel(host){
    const O = C.ops(), A = O.filter(o => o.status !== "encerrada"), T = C.titulos(), R = C.recs(), P = C.P();
    const carteira = T.reduce((a, t) => a + (+t.valor || 0), 0), aberto = T.reduce((a, t) => a + C.saldo(t), 0), rec = R.reduce((a, r) => a + (+r.valor || 0), 0), exito = R.reduce((a, r) => a + (+r.taxaValor || 0), 0);
    const ini = new Date(); ini.setMonth(ini.getMonth() - P.metas.ciclo); const ciclo = ini.toISOString().slice(0, 10);
    const recCiclo = R.filter(r => (r.data || "") >= ciclo).reduce((a, r) => a + (+r.valor || 0), 0);
    const serv = C.lista("prop").filter(p => p.status === "aceita" && (p.aceitaEm || p.criadoEm || "").slice(0, 10) >= ciclo).reduce((a, p) => a + (+p.fixoTotal || 0), 0);
    const acoes = T.map(t => ({t, n:C.proxima(t)})).filter(x => x.n && x.n.atraso >= -3).sort((a, b) => b.n.atraso - a.n.atraso).slice(0, 12);
    const porEtapa = COL_REGUA.map(([k, n]) => [n, T.filter(t => (t.etapa || "analise") === k).reduce((a, t) => a + C.saldo(t), 0), T.filter(t => (t.etapa || "analise") === k).length]).filter(x => x[2]);
    const maxE = Math.max(1, ...porEtapa.map(x => x[1]));
    host.innerHTML = `<div class="kc-kpis">
        <div class="kc-kpi"><span>Carteiras ativas</span><b>${A.length}</b><small>${O.length} no total · ${T.length} títulos</small></div>
        <div class="kc-kpi"><span>Carteira sob gestão</span><b>${brlC(carteira)}</b><small>em aberto ${brlC(aberto)}</small></div>
        <div class="kc-kpi"><span>Recuperado</span><b class="g">${brlC(rec)}</b><small>${carteira ? pc(rec / carteira * 100) : "—"} da carteira</small></div>
        <div class="kc-kpi"><span>Taxa de êxito (bruta)</span><b>${brlC(exito)}</b><small>${rec ? pc(exito / rec * 100) : "—"} média</small></div></div>
      <div class="kc-grid2">
        <div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="eyebrow">Metas do ciclo (${P.metas.ciclo} meses · política 4.5)</div>
          <div><div class="kc-row"><span>Créditos recuperados</span><span class="kc-sp"></span><b>${brlC(recCiclo)}</b><span class="sub">/ ${brlC(P.metas.recuperado)}</span></div><div class="kc-bar"><i style="width:${Math.min(100, recCiclo / P.metas.recuperado * 100)}%"></i></div></div>
          <div><div class="kc-row"><span>Venda de serviços</span><span class="kc-sp"></span><b>${brlC(serv)}</b><span class="sub">/ ${brlC(P.metas.servicos)}</span></div><div class="kc-bar"><i style="width:${Math.min(100, serv / P.metas.servicos * 100)}%"></i></div></div>
          <p class="sub" style="font-size:12px;margin:0">Metas coletivas da área, de planejamento: o não atingimento não gera sanção (4.5.1).</p></div>
        <div class="card" style="display:flex;flex-direction:column;gap:8px"><div class="eyebrow">Saldo em aberto por etapa da régua</div>
          ${porEtapa.length ? porEtapa.map(([n, v, q]) => `<div><div class="kc-row" style="font-size:13px"><span>${esc(n)} <span class="sub">(${q})</span></span><span class="kc-sp"></span><b>${brlC(v)}</b></div><div class="kc-bar"><i style="width:${v / maxE * 100}%"></i></div></div>`).join("") : `<p class="sub">Nenhum título ainda. Crie uma carteira e importe os títulos.</p>`}</div></div>
      <div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="head" style="margin:0"><div><div class="eyebrow">Régua de cobrança</div><h3>Próximas ações</h3></div></div>
        ${acoes.length ? `<div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Devedor</th><th>Carteira</th><th>Próxima ação</th><th>Quando</th><th class="n">Saldo</th></tr></thead><tbody>
          ${acoes.map(({t, n}) => `<tr data-k="${t.id}"><td>${esc(t.devedorNome || "")}</td><td>${esc(C.byId(t.opId)?.nome || "")}</td><td>${esc(n.nome)}</td><td>${n.atraso > 0 ? `<span class="kc-tag verm">${n.atraso} dia(s) de atraso</span>` : n.atraso === 0 ? `<span class="kc-tag">hoje</span>` : dBR(n.quando)}</td><td class="n">${brl(C.saldo(t))}</td></tr>`).join("")}</tbody></table></div>` : `<p class="sub">Nenhuma ação pendente.</p>`}</div>`;
    $$("[data-k]", host).forEach(r => r.onclick = () => fichaTitulo(C.byId(r.dataset.k)));
  }

  /* ---------------- CARTEIRAS ---------------- */
  function carteiras(host){
    const O = C.ops(), f = S.kcOpF || "ativas", L = O.filter(o => f === "todas" || (f === "ativas" ? o.status !== "encerrada" : o.status === f));
    host.innerHTML = `<div class="card" style="display:flex;flex-direction:column;gap:12px"><div class="head" style="margin:0"><div><div class="eyebrow">Recuperação</div><h3>Carteiras</h3><p class="sub" style="margin:2px 0 0">Cada carteira tem credor, faixa da taxa de êxito, meta inicial e profissionais. Os títulos entram por planilha.</p></div>
        ${C.ed() ? `<button type="button" class="btn primary" id="kco-n">Nova carteira</button>` : ""}</div>
      <div class="kc-row"><select id="kco-f">${opt([["ativas", "Ativas e propostas"], ["proposta", "Propostas"], ["ativa", "Em cobrança"], ["encerrada", "Encerradas"], ["todas", "Todas"]], f)}</select></div>
      ${L.length ? `<div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Carteira</th><th>Credor</th><th>Situação</th><th class="n">Títulos</th><th class="n">Carteira</th><th class="n">Recuperado</th><th class="n">Meta</th><th class="n">Êxito</th></tr></thead><tbody>
        ${L.map(o => { const r = resumoOp(o); return `<tr data-k="${o.id}"><td><b>${esc(o.nome)}</b>${r.fora.length ? ` <span class="kc-tag verm" title="Devedores abaixo do valor mínimo">${r.fora.length} fora do filtro</span>` : ""}</td><td>${esc(nomeSup(o.credorId))}</td><td>${esc((ST_OP.find(s => s[0] === o.status) || ST_OP[0])[1])}</td><td class="n">${r.T.length}</td><td class="n">${brlC(r.total)}</td><td class="n">${brlC(r.rec)}</td><td class="n">${o.meta ? brlC(+o.meta) + ` <span class="sub">(${pc(r.pctMeta, 0)})</span>` : `<span class="kc-tag verm">sem meta</span>`}</td><td class="n">${pc(+o.taxa)}</td></tr>`; }).join("")}</tbody></table></div>` : `<p class="sub">Nenhuma carteira nesta seleção.</p>`}</div>`;
    $("#kco-f").onchange = e => { S.kcOpF = e.target.value; carteiras(host); };
    if ($("#kco-n")) $("#kco-n").onclick = () => formOp();
    $$("[data-k]", host).forEach(r => r.onclick = () => fichaOp(C.byId(r.dataset.k)));
  }

  /* formulário da carteira (nova ou edição) */
  function formOp(op = {}, pre = {}){
    const o = {status:"proposta", perfil:"f2", taxa:"", origem:"comercial", profs:[{id:"camilla", part:0}, {id:"jade", part:100}], calcPadrao:{indice:"IPCA", juros:{modo:"contratual", taxa:1, cap:"simples"}, multa:2, honor:0}, regras:{descontoMax:30, parcelasMax:12}, ...pre, ...op};
    const F = C.faixa(o.perfil) || C.P().faixas[1], eq = C.equipe().filter(p => p.papel !== "gestor");
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">Carteira · política de recuperação de créditos</div><h2>${op.id ? esc(op.nome) : "Nova carteira"}</h2></div></div>
      <form class="sheet-b" id="kfo" novalidate style="display:flex;flex-direction:column;gap:12px"><div class="form">
        <div class="fld full"><label for="kfo-n">Nome da carteira</label><input id="kfo-n" value="${esc(o.nome || "")}" placeholder="Ex.: FIDC Saúde · hospitais 2024-2025"></div>
        <div class="fld"><label for="kfo-c">Credor (N1)</label><select id="kfo-c"><option value="">Escolha</option>${C.credores().map(s => `<option value="${s.id}" ${o.credorId === s.id ? "selected" : ""}>${esc(s.nome)}</option>`).join("")}</select></div>
        <div class="fld"><label for="kfo-s">Situação</label><select id="kfo-s">${opt(ST_OP, o.status)}</select></div>
        <div class="fld full"><label for="kfo-p">Perfil da carteira (faixa de referência, item 4.2)</label><select id="kfo-p">${C.P().faixas.map(([k, n, a, b]) => `<option value="${k}" ${o.perfil === k ? "selected" : ""}>${fmt(a, 0)}% a ${fmt(b, 0)}% · ${esc(n)}</option>`).join("")}</select></div>
        <div class="fld"><label for="kfo-t">Taxa de êxito contratada (% bruta)</label><input id="kfo-t" inputmode="decimal" value="${esc(o.taxa === "" ? fmt((F[2] + F[3]) / 2, 1) : fmt(+o.taxa, 2))}"></div>
        <div class="fld"><label for="kfo-m">Meta inicial de recuperação (R$) · obrigatória</label><input id="kfo-m" inputmode="decimal" value="${esc(o.meta ? fmt(+o.meta, 2) : "")}"></div>
        <div class="fld full"><label for="kfo-j">Justificativa da faixa (registrada na proposta e no sistema, item 4.3)</label><textarea id="kfo-j" rows="2">${esc(o.justificativa || "")}</textarea></div>
        <div class="fld full" id="kfo-ap" hidden><div class="banner">Taxa fora da faixa de referência: depende de aprovação escrita do sócio responsável (item 4.3).</div><label class="check"><input type="checkbox" id="kfo-apc" ${o.aprovFora?.em ? "checked" : ""}> Aprovação escrita do sócio registrada</label></div>
        ${op.meta ? `<div class="fld full"><label class="check"><input type="checkbox" id="kfo-mr"> Revisão da meta com concordância escrita do cliente e do sócio responsável (item 6.4)</label></div>` : ""}<div class="fld"><label for="kfo-f">Honorários fixos (R$)</label><input id="kfo-f" inputmode="decimal" value="${esc(o.fixo ? fmt(+o.fixo, 2) : "")}"></div>
        <div class="fld"><label for="kfo-o">Origem do negócio</label><select id="kfo-o">${opt(ORIGEM, o.origem)}</select></div>
        <div class="fld full"><label>Profissionais jurídicos que atuam diretamente (divisão dos 5 p.p., item 5.6)</label><div style="display:flex;flex-direction:column;gap:6px">${eq.map(p => { const x = (o.profs || []).find(q => q.id === p.id); return `<div class="kc-row"><label class="check" style="flex:1"><input type="checkbox" data-pf="${p.id}" ${x ? "checked" : ""}> ${esc(p.nome)} <span class="sub">· ${esc(p.cargo)}</span></label>${p.papel === "rt" ? `<span class="sub" style="font-size:12px">responsável técnica</span>` : `<input data-pp="${p.id}" inputmode="decimal" style="width:80px" value="${x ? fmt(+x.part || 0, 0) : ""}" placeholder="%">`}</div>`; }).join("")}</div>
          <p class="sub" style="font-size:12px;margin:4px 0 0">Sem profissional subordinado marcado, os 5 p.p. somam-se à responsável técnica (item 5.3).</p></div>
        <div class="fld"><label for="kfo-dm">Desconto máximo autorizado pelo credor (%)</label><input id="kfo-dm" inputmode="decimal" value="${esc(fmt(+o.regras.descontoMax || 0, 0))}"></div>
        <div class="fld"><label for="kfo-pm">Parcelas máximas autorizadas</label><input id="kfo-pm" inputmode="numeric" value="${esc(o.regras.parcelasMax || "")}"></div>
        <div class="fld"><label for="kfo-ci">Correção padrão dos títulos</label><select id="kfo-ci">${opt(KT_CALC.INDICES, o.calcPadrao.indice)}</select></div>
        <div class="fld"><label for="kfo-cj">Juros padrão (% ao mês; 0 = legais)</label><input id="kfo-cj" inputmode="decimal" value="${esc(o.calcPadrao.juros?.modo === "legal" ? "0" : fmt(+o.calcPadrao.juros?.taxa || 0, 2))}"></div>
        <div class="fld"><label for="kfo-cm">Multa padrão (%)</label><input id="kfo-cm" inputmode="decimal" value="${esc(fmt(+o.calcPadrao.multa || 0, 2))}"></div>
        <div class="fld"><label for="kfo-ch">Honorários no débito (%)</label><input id="kfo-ch" inputmode="decimal" value="${esc(fmt(+o.calcPadrao.honor || 0, 2))}"></div>
      </div><p class="err" id="kfo-e" hidden></p>
      <div class="kc-row"><span class="kc-sp"></span><button type="button" class="btn ghost" data-x>Cancelar</button><button type="submit" class="btn primary">Gravar carteira</button></div></form>`);
    const chk = () => { const p = $("#kfo-p").value, t = valor($("#kfo-t").value); $("#kfo-ap").hidden = t == null || C.dentroFaixa(t, p); };
    $("#kfo-p").onchange = () => { const f = C.faixa($("#kfo-p").value); if (f) $("#kfo-t").value = fmt((f[2] + f[3]) / 2, 1); chk(); }; $("#kfo-t").oninput = chk; chk();
    $("#kfo").onsubmit = async e => { e.preventDefault(); const err = t => { $("#kfo-e").textContent = t; $("#kfo-e").hidden = false; };
      const nome = $("#kfo-n").value.trim(), credorId = $("#kfo-c").value, taxa = valor($("#kfo-t").value), meta = valor($("#kfo-m").value), perfil = $("#kfo-p").value, just = $("#kfo-j").value.trim();
      if (!nome || !credorId) return err("Informe o nome e o credor.");
      if (taxa == null || taxa <= 0) return err("Informe a taxa de êxito.");
      if (!meta) return err("A meta inicial de recuperação é obrigatória (política, item 4.4).");
      if (!just) return err("Registre a justificativa da faixa adotada (item 4.3).");
      const fora = !C.dentroFaixa(taxa, perfil); if (fora && !$("#kfo-apc").checked) return err("Taxa fora da faixa: registre a aprovação escrita do sócio responsável.");
      if (op.meta && +op.meta !== meta && !$("#kfo-mr")?.checked) return err("A meta inicial só pode ser revista com concordância escrita do cliente e do sócio responsável (item 6.4): marque a confirmação.");
      const profs = $$("[data-pf]").filter(x => x.checked).map(x => ({id:x.dataset.pf, part:valor($(`[data-pp="${x.dataset.pf}"]`)?.value) || 0}));
      const jt = valor($("#kfo-cj").value) || 0;
      const body = {tipo:"op", nome, credorId, status:$("#kfo-s").value, perfil, taxa, meta, justificativa:just, aprovFora:fora ? {em:op.aprovFora?.em || nowISO(), por:Store.me?.email || ""} : null, fixo:valor($("#kfo-f").value) || 0, origem:$("#kfo-o").value, profs,
        regras:{descontoMax:valor($("#kfo-dm").value) || 0, parcelasMax:parseInt($("#kfo-pm").value) || 0}, calcPadrao:{indice:$("#kfo-ci").value, juros:jt ? {modo:"contratual", taxa:jt, cap:"simples"} : {modo:"legal"}, multa:valor($("#kfo-cm").value) || 0, honor:valor($("#kfo-ch").value) || 0},
        ...(op.meta && +op.meta !== meta ? {metaHist:[...(op.metaHist || []), {de:+op.meta, para:meta, em:nowISO(), por:Store.me?.email || ""}]} : {}), ...(pre.propostaId ? {propostaId:pre.propostaId, escada:pre.escada} : {})};
      if (op.id) await C.altera(op.id, body); else { const id = C.novoId("op"); await C.grava(id, body); op = {id, ...body}; }
      close(); toast("Carteira gravada"); fichaOp(C.byId(op.id) || {id:op.id, ...body}); };
  }

  /* ficha da carteira */
  function fichaOp(op){
    if (!op) return; const r = resumoOp(op), sub = S.kcOpSub || "titulos";
    sheet(`<div class="sheet-h"><div><div class="eyebrow">${esc(nomeSup(op.credorId))} · ${esc((ST_OP.find(s => s[0] === op.status) || ST_OP[0])[1])}</div><h2>${esc(op.nome)}</h2></div></div>
      <div class="sheet-b" style="display:flex;flex-direction:column;gap:12px">
        <div class="kc-kpis"><div class="kc-kpi"><span>Carteira</span><b>${brlC(r.total)}</b><small>${r.T.length} títulos · ${r.D.length} devedores</small></div><div class="kc-kpi"><span>Em aberto</span><b>${brlC(r.aberto)}</b><small>idade média ${fmt(r.idade, 0)} dias</small></div>
          <div class="kc-kpi"><span>Recuperado</span><b class="g">${brlC(r.rec)}</b><small>${op.meta ? `${pc(r.pctMeta, 0)} da meta de ${brlC(+op.meta)}` : "sem meta"}</small></div><div class="kc-kpi"><span>Taxa de êxito</span><b>${pc(+op.taxa)}</b><small>${esc((C.faixa(op.perfil) || [, ""])[1]).slice(0, 48)}…</small></div></div>
        ${r.fora.length ? `<div class="banner"><b>${r.fora.length} devedor(es) fora do filtro da Kinsey Collections</b> (pessoa jurídica abaixo de ${brlC(C.P().filtro.pjMin)} ou pessoa física abaixo de ${brlC(C.P().filtro.pfMin)}): ${esc(r.fora.slice(0, 5).map(x => x.nome).join(", "))}${r.fora.length > 5 ? "…" : ""}. Avalie cobrar em lote ou devolver ao credor.</div>` : ""}
        <div class="kc-tabs">${[["titulos", "Títulos"], ["devedores", "Devedores"], ["recebimentos", "Recebimentos"], ["dados", "Dados e política"]].map(([k, l]) => `<button type="button" data-os="${k}" aria-pressed="${sub === k}">${l}</button>`).join("")}</div>
        <div id="kfo-body"></div></div>`);
    $$("[data-os]").forEach(b => b.onclick = () => { S.kcOpSub = b.dataset.os; fichaOp(C.byId(op.id)); });
    const body = $("#kfo-body");
    if (sub === "titulos"){
      body.innerHTML = `<div class="kc-row">${C.ed() ? `<button type="button" class="btn primary" id="kft-imp">Importar títulos (Excel, CSV)</button><button type="button" class="btn" id="kft-n">Incluir título</button>` : ""}<span class="kc-sp"></span><button type="button" class="btn ghost" id="kft-x">Excel atualizado</button></div>
        ${r.T.length ? `<div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Devedor</th><th>Documento</th><th>Vencimento</th><th class="n">Valor</th><th class="n">Saldo</th><th>Etapa</th><th>Próxima ação</th></tr></thead><tbody>
          ${r.T.sort((a, b) => C.saldo(b) - C.saldo(a)).map(t => { const n = C.proxima(t); return `<tr data-t="${t.id}"><td>${esc(t.devedorNome || "")}<br><span class="sub mono" style="font-size:11.5px">${esc(t.doc || "")}</span></td><td>${esc(t.documento || "")}</td><td>${dBR(t.vencimento)}</td><td class="n">${brl(+t.valor)}</td><td class="n">${brl(C.saldo(t))}</td><td><span class="kc-tag azul">${esc(C.etapa(t.etapa)[1])}</span></td><td>${n ? (n.atraso > 0 ? `<span class="kc-tag verm">${esc(n.nome)} · ${n.atraso}d</span>` : `${esc(n.nome)} · ${dBR(n.quando)}`) : "—"}</td></tr>`; }).join("")}</tbody></table></div>` : `<p class="sub">Nenhum título. Importe a planilha da carteira: devedor, CNPJ/CPF, documento, vencimento e valor.</p>`}`;
      if ($("#kft-imp")) $("#kft-imp").onclick = () => importar(op);
      if ($("#kft-n")) $("#kft-n").onclick = () => formTitulo(op);
      $("#kft-x").onclick = () => r.T.length ? KT_CALC.xlsxTitulos(r.T.map(t => ({t, r:KT_CALC.doTitulo(t)})), op.nome) : toast("Sem títulos");
      $$("[data-t]", body).forEach(x => x.onclick = () => fichaTitulo(C.byId(x.dataset.t)));
    }
    if (sub === "devedores"){
      body.innerHTML = `<div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Devedor</th><th>CNPJ/CPF</th><th class="n">Títulos</th><th class="n">Saldo</th><th>Filtro Kinsey Collections</th></tr></thead><tbody>
        ${r.D.map(x => { const e = C.elegivel(x.doc, x.saldo); return `<tr ${x.devedorId ? `data-d="${x.devedorId}"` : ""}><td>${esc(x.nome || "")}</td><td class="mono">${esc(x.doc || "")}</td><td class="n">${x.n}</td><td class="n">${brl(x.saldo)}</td><td><span class="kc-tag ${e.ok ? "verde" : "verm"}">${esc(e.txt)}</span></td></tr>`; }).join("")}</tbody></table></div>
        <p class="sub" style="font-size:12px">Toque no devedor para abrir o dossiê: consulta do CNPJ, investigação (protestos, recuperação judicial, processos), questionário de recuperabilidade e documentos.</p>`;
      $$("[data-d]", body).forEach(x => x.onclick = () => { if (typeof openSupplier === "function") openSupplier(x.dataset.d); });
    }
    if (sub === "recebimentos"){
      const R = C.recs(op.id).sort((a, b) => String(b.data).localeCompare(a.data));
      body.innerHTML = `<div class="kc-row">${C.ed() ? `<button type="button" class="btn primary" id="kfr-n">Registrar recuperação</button>` : ""}<span class="kc-sp"></span><span class="sub">Recuperado ${brl(r.rec)} · êxito bruto ${brl(R.reduce((a, x) => a + (+x.taxaValor || 0), 0))}</span></div>
        ${R.length ? `<div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Data</th><th>Devedor</th><th class="n">Recuperado</th><th class="n">Taxa</th><th class="n">Êxito bruto</th><th>Recebido pela Kinsey</th></tr></thead><tbody>
          ${R.map(x => `<tr data-r="${x.id}"><td>${dBR(x.data)}</td><td>${esc(C.byId(x.titId)?.devedorNome || x.devedorNome || "—")}</td><td class="n">${brl(+x.valor)}</td><td class="n">${pc(+x.taxa, 2)}</td><td class="n">${brl(+x.taxaValor)}</td><td>${x.recebidoEm ? `<span class="kc-tag verde">${dBR(x.recebidoEm)}</span>` : `<span class="kc-tag">a receber</span>`}${x.litigio ? ` <span class="kc-tag verm">pendência</span>` : ""}</td></tr>`).join("")}</tbody></table></div>` : `<p class="sub">Nenhuma recuperação registrada.</p>`}`;
      if ($("#kfr-n")) $("#kfr-n").onclick = () => formRec(op);
      $$("[data-r]", body).forEach(x => x.onclick = () => formRec(op, C.byId(x.dataset.r)));
    }
    if (sub === "dados"){
      const F = C.faixa(op.perfil);
      body.innerHTML = `<dl class="kv"><dt>Credor</dt><dd>${esc(nomeSup(op.credorId))}</dd><dt>Perfil (4.2)</dt><dd>${F ? `${fmt(F[2], 0)}% a ${fmt(F[3], 0)}% · ${esc(F[1])}` : "—"}</dd><dt>Taxa contratada</dt><dd>${pc(+op.taxa, 2)} ${C.dentroFaixa(+op.taxa, op.perfil) ? `<span class="kc-tag verde">dentro da faixa</span>` : `<span class="kc-tag verm">fora da faixa · aprovação ${op.aprovFora?.em ? dBR(op.aprovFora.em) : "pendente"}</span>`}</dd>
        <dt>Justificativa</dt><dd>${esc(op.justificativa || "—")}</dd><dt>Meta inicial</dt><dd>${brl(+op.meta)}${(op.metaHist || []).length ? ` <span class="sub">(revista ${op.metaHist.length}×)</span>` : ""}</dd><dt>Honorários fixos</dt><dd>${brl(+op.fixo || 0)}</dd>
        <dt>Origem</dt><dd>${esc((ORIGEM.find(x => x[0] === op.origem) || [, "—"])[1])}</dd><dt>Profissionais</dt><dd>${(op.profs || []).map(p => esc((C.pessoa(p.id)?.nome || p.id) + (p.part ? ` (${fmt(p.part, 0)}%)` : ""))).join(", ") || "—"}</dd>
        <dt>Negociação autorizada</dt><dd>desconto até ${pc(+op.regras?.descontoMax || 0, 0)} · até ${op.regras?.parcelasMax || "—"} parcelas</dd><dt>Escada de êxito</dt><dd>${op.escada && window.KT_PROP ? esc(KT_PROP.escadaTxt(op.escada, +op.taxa, +op.meta)) : "taxa única"}</dd></dl>
        <div class="kc-row">${C.ed() ? `<button type="button" class="btn primary" id="kfd-e">Editar carteira</button>` : ""}${window.KT_PROP ? `<button type="button" class="btn gold" id="kfd-p">Gerar proposta desta carteira</button>` : ""}${C.ed() ? `<span class="kc-sp"></span><button type="button" class="btn ghost" id="kfd-x">Excluir carteira</button>` : ""}</div>`;
      if ($("#kfd-e")) $("#kfd-e").onclick = () => formOp(op);
      if ($("#kfd-p")) $("#kfd-p").onclick = () => KT_PROP.nova({credorId:op.credorId, opId:op.id});
      if ($("#kfd-x")) $("#kfd-x").onclick = () => confirmBox(`Excluir a carteira "${op.nome}" e seus ${r.T.length} títulos?`, "Excluir", async () => { for (const t of r.T) await C.apaga(t.id); await C.apaga(op.id); $("#layer").innerHTML = ""; toast("Carteira excluída"); });
    }
  }

  /* importação de títulos */
  const MAPA = {nome:/devedor|sacado|raz[aã]o|cliente|nome|empresa|hospital/, doc:/cnpj|cpf|documento do devedor|^doc/, documento:/t[ií]tulo|duplicata|nota|\bnf\b|n[uú]mero|contrato|fatura/, emissao:/emiss/, vencimento:/venc/, valor:/valor|saldo|montante|d[eé]bito|em aberto/, uf:/^uf$|estado/, municipio:/munic|cidade/, email:/e-?mail/, fone:/telefone|celular|fone|whats/, garantia:/garantia|aval|fian/, obs:/obs|hist[oó]rico|coment/};
  function importar(op){
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">${esc(op.nome)}</div><h2>Importar títulos</h2></div></div>
      <div class="sheet-b" style="display:flex;flex-direction:column;gap:12px"><p class="sub">Excel (.xlsx), LibreOffice (.ods) ou CSV. Colunas reconhecidas pelo nome: <b>devedor</b>, <b>CNPJ/CPF</b>, <b>documento</b> (NF, duplicata, contrato), <b>emissão</b>, <b>vencimento</b>, <b>valor</b>, UF, município, e-mail, telefone, garantia e observação.</p>
        <input type="file" id="kti-f" accept=".xlsx,.xlsm,.ods,.csv,.txt"><div id="kti-p"></div></div>`);
    $("#kti-f").onchange = async e => { const f = e.target.files[0]; if (!f) return; let L;
      try{ L = C.colunas(await C.lerTabela(f), MAPA).map(x => ({...x, valor:valor(x.valor), vencimento:data(x.vencimento), emissao:data(x.emissao), nome:String(x.nome || "").trim(), doc:String(x.doc || "").trim()})).filter(x => x.nome && x.valor); }
      catch(x){ $("#kti-p").innerHTML = `<p class="err">Não foi possível ler o arquivo. Salve como .xlsx ou .csv.</p>`; return; }
      if (!L.length){ $("#kti-p").innerHTML = `<p class="err">Nenhuma linha com devedor e valor.</p>`; return; }
      const exp = new Map(); L.forEach(x => { const k = dig(x.doc) || nrm(x.nome); exp.set(k, (exp.get(k) || 0) + x.valor); });
      const elig = x => C.elegivel(x.doc, exp.get(dig(x.doc) || nrm(x.nome)));
      const ok = L.filter(x => elig(x).ok), fora = L.filter(x => !elig(x).ok), tot = v => v.reduce((a, x) => a + x.valor, 0);
      $("#kti-p").innerHTML = `<div class="kc-kpis"><div class="kc-kpi"><span>Linhas lidas</span><b>${L.length}</b><small>${brl(tot(L))}</small></div><div class="kc-kpi"><span>Dentro do filtro</span><b class="g">${ok.length}</b><small>${brl(tot(ok))}</small></div><div class="kc-kpi"><span>Fora do filtro</span><b>${fora.length}</b><small>${brl(tot(fora))}</small></div></div>
        <div class="kc-wrap" style="max-height:260px;overflow:auto"><table class="kc-tbl"><thead><tr><th>Devedor</th><th>CNPJ/CPF</th><th>Vencimento</th><th class="n">Valor</th><th>Filtro</th></tr></thead><tbody>${L.slice(0, 200).map(x => { const e = elig(x); return `<tr><td>${esc(x.nome)}</td><td class="mono">${esc(x.doc)}</td><td>${dBR(x.vencimento)}</td><td class="n">${brl(x.valor)}</td><td><span class="kc-tag ${e.ok ? "verde" : "verm"}">${esc(e.txt)}</span></td></tr>`; }).join("")}</tbody></table></div>
        <label class="check"><input type="checkbox" id="kti-all"> Importar também os títulos fora do filtro (ficam marcados para avaliação)</label>
        <div class="kc-row"><span class="kc-sp"></span><button type="button" class="btn primary" id="kti-go">Importar</button></div>`;
      $("#kti-go").onclick = async () => { const go = $("#kti-go"), sel = $("#kti-all").checked ? L : ok; go.disabled = true; let n = 0;
        for (const x of sel){ const devId = await C.devedor(x.doc, x.nome, {uf:(x.uf || "").toUpperCase().slice(0, 2) || undefined, municipio:x.municipio, credorId:op.credorId});
          await C.grava(C.novoId("tit"), {tipo:"tit", opId:op.id, devedorId:devId, devedorNome:x.nome, doc:x.doc, documento:String(x.documento || ""), emissao:x.emissao, vencimento:x.vencimento, valor:x.valor, email:x.email || "", fone:x.fone || "", garantia:x.garantia || "", obs:x.obs || "", etapa:"analise", reguaInicio:hoje(), foraFiltro:!elig(x).ok, historico:[{etapa:"analise", em:nowISO(), por:Store.me?.email || "", obs:"Importado da planilha " + f.name}]});
          n++; go.textContent = `Importando ${n}/${sel.length}…`; }
        close(); toast(`${n} título(s) importado(s)`); S.kcOpSub = "titulos"; fichaOp(C.byId(op.id)); };
    };
  }
  function formTitulo(op, t = {}){
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">${esc(op.nome)}</div><h2>${t.id ? "Editar título" : "Incluir título"}</h2></div></div>
      <form class="sheet-b" id="ktt" novalidate><div class="form">
        <div class="fld"><label for="ktt-n">Devedor</label><input id="ktt-n" value="${esc(t.devedorNome || "")}"></div><div class="fld"><label for="ktt-d">CNPJ/CPF</label><input id="ktt-d" value="${esc(t.doc || "")}"></div>
        <div class="fld"><label for="ktt-doc">Documento (NF, duplicata, contrato)</label><input id="ktt-doc" value="${esc(t.documento || "")}"></div><div class="fld"><label for="ktt-v">Valor (R$)</label><input id="ktt-v" inputmode="decimal" value="${t.valor ? esc(fmt(+t.valor, 2)) : ""}"></div>
        <div class="fld"><label for="ktt-e">Emissão</label><input id="ktt-e" type="date" value="${esc(t.emissao || "")}"></div><div class="fld"><label for="ktt-vc">Vencimento</label><input id="ktt-vc" type="date" value="${esc(t.vencimento || "")}"></div>
        <div class="fld"><label for="ktt-em">E-mail do devedor</label><input id="ktt-em" value="${esc(t.email || "")}"></div><div class="fld"><label for="ktt-f">Telefone</label><input id="ktt-f" value="${esc(t.fone || "")}"></div>
        <div class="fld full"><label for="ktt-g">Garantias</label><input id="ktt-g" value="${esc(t.garantia || "")}"></div></div><p class="err" id="ktt-er" hidden></p>
        <div class="kc-row" style="margin-top:10px"><span class="kc-sp"></span><button type="button" class="btn ghost" data-x>Cancelar</button><button type="submit" class="btn primary">Gravar</button></div></form>`);
    $("#ktt").onsubmit = async e => { e.preventDefault(); const nome = $("#ktt-n").value.trim(), v = valor($("#ktt-v").value), venc = $("#ktt-vc").value;
      if (!nome || !v || !venc){ $("#ktt-er").textContent = "Informe devedor, valor e vencimento."; $("#ktt-er").hidden = false; return; }
      const doc = $("#ktt-d").value.trim(), devId = await C.devedor(doc, nome, {credorId:op.credorId});
      const body = {devedorId:devId, devedorNome:nome, doc, documento:$("#ktt-doc").value.trim(), valor:v, emissao:$("#ktt-e").value, vencimento:venc, email:$("#ktt-em").value.trim(), fone:$("#ktt-f").value.trim(), garantia:$("#ktt-g").value.trim()};
      if (t.id) await C.altera(t.id, body); else await C.grava(C.novoId("tit"), {tipo:"tit", opId:op.id, etapa:"analise", reguaInicio:hoje(), historico:[{etapa:"analise", em:nowISO(), por:Store.me?.email || ""}], ...body});
      close(); toast("Título gravado"); fichaOp(C.byId(op.id)); };
  }

  /* ficha do título: régua, histórico, cálculo e ações */
  function fichaTitulo(t){
    if (!t) return; const op = C.byId(t.opId) || {}, r = KT_CALC.doTitulo(t), n = C.proxima(t), e = C.elegivel(t.doc, C.saldo(t));
    sheet(`<div class="sheet-h"><div><div class="eyebrow">${esc(op.nome || "")} · ${esc(t.documento || "")}</div><h2>${esc(t.devedorNome || "")}</h2></div></div>
      <div class="sheet-b" style="display:flex;flex-direction:column;gap:12px">
        <div class="kc-kpis"><div class="kc-kpi"><span>Valor original</span><b>${brl(+t.valor)}</b><small>venc. ${dBR(t.vencimento)} · ${Math.max(0, C.dias(t.vencimento || hoje(), hoje()))} dias</small></div><div class="kc-kpi"><span>Atualizado hoje</span><b class="g">${r.ok ? brl(r.total) : "—"}</b><small>${r.ok ? esc(r.indiceNome) : esc(r.erro)}</small></div><div class="kc-kpi"><span>Pago</span><b>${brl(C.pago(t))}</b></div></div>
        <div class="kc-row">${window.KT_AUTO ? (() => { const nt = KT_AUTO.nota(t), pz = KT_AUTO.prescricao(t); return `<span class="kc-tag ${nt.faixa === "A" ? "verde" : nt.faixa === "D" ? "verm" : ""}" title="${esc(nt.motivos.map(m => (m[0] > 0 ? "+" : "") + m[0] + " " + m[1]).join(" · "))}">Nota ${nt.faixa} · ${nt.v}</span>${pz ? `<span class="kc-tag ${["critico", "prescrito"].includes(pz.nivel) ? "verm" : ""}">Prescrição ${pz.dias < 0 ? "vencida?" : "em " + pz.dias + " dias"} (${dBR(pz.fim)})</span>` : ""}`; })() : ""}<span class="kc-tag ${e.ok ? "verde" : "verm"}">${esc(e.txt)}</span><span class="kc-tag azul">${esc(C.etapa(t.etapa)[1])}</span>${n ? `<span class="kc-tag ${n.atraso > 0 ? "verm" : ""}">Próxima: ${esc(n.nome)} · ${dBR(n.quando)}</span>` : ""}</div>
        <div class="card" style="display:flex;flex-direction:column;gap:8px"><div class="eyebrow">Régua de cobrança</div>
          <div class="kc-row"><select id="ktf-e" style="flex:1;min-width:200px">${COL_REGUA.map(([k, l, d, f]) => `<option value="${k}" ${(t.etapa || "analise") === k ? "selected" : ""}>${esc(l)}${d != null ? ` (D+${d})` : ""}</option>`).join("")}</select><input id="ktf-o" placeholder="Observação" style="flex:2;min-width:200px"><button type="button" class="btn primary" id="ktf-s" ${C.ed() ? "" : "disabled"}>Mudar etapa</button></div>
          <p class="sub" style="font-size:12.5px;margin:0">${esc(C.etapa(t.etapa)[4])}</p>
          <div style="display:flex;flex-direction:column;gap:4px;max-height:160px;overflow:auto">${(t.historico || []).slice().reverse().map(h => `<div style="font-size:12.5px"><b>${dt(h.em)}</b> · ${esc(C.etapa(h.etapa)[1])}${h.obs ? ` · ${esc(h.obs)}` : ""} <span class="sub">${esc(h.por || "")}</span></div>`).join("")}</div></div>
        <div class="kc-row"><button type="button" class="btn gold" id="ktf-m">Gerar e-mail ou notificação</button><button type="button" class="btn" id="ktf-c">Abrir no cálculo</button><button type="button" class="btn gold" id="ktf-sm">Simular acordo</button><button type="button" class="btn" id="ktf-cb">Gerar cobranças (Pix ou boleto)</button><button type="button" class="btn" id="ktf-p">Registrar pagamento</button><button type="button" class="btn" id="ktf-ed">Editar</button>${t.devedorId ? `<button type="button" class="btn ghost" id="ktf-d">Dossiê do devedor</button>` : ""}</div></div>`);
    $("#ktf-s").onclick = async () => { const et = $("#ktf-e").value; await C.altera(t.id, {etapa:et, historico:[...(t.historico || []), {etapa:et, em:nowISO(), por:Store.me?.email || "", obs:$("#ktf-o").value.trim()}], ...(et === "analise" ? {reguaInicio:hoje()} : {})}); toast("Etapa registrada"); fichaTitulo(C.byId(t.id)); };
    $("#ktf-m").onclick = () => window.KT_MSG ? KT_MSG.abrirTitulo(C.byId(t.id)) : toast("Comunicações indisponíveis");
    $("#ktf-c").onclick = () => { $("#layer").innerHTML = ""; S.kcCalc = {...KT_CALC.paramsTitulo(t), titId:t.id}; C.abrir("carteiras", "calculos"); };
    $("#ktf-p").onclick = () => formRec(op, null, t);
    $("#ktf-sm").onclick = () => window.KT_SIM ? KT_SIM.simular(C.byId(t.id) || t) : toast("Simulador indisponível");
    $("#ktf-cb").onclick = () => window.KT_PAG ? KT_PAG.gerar(C.byId(t.id) || t) : toast("Cobranças indisponíveis");
    $("#ktf-ed").onclick = () => formTitulo(op, t);
    if ($("#ktf-d")) $("#ktf-d").onclick = () => { $("#layer").innerHTML = ""; if (typeof openSupplier === "function") openSupplier(t.devedorId); };
  }

  /* recuperação (valor recebido pelo credor) e êxito da Kinsey */
  function formRec(op, rec = {}, tit = null){
    rec = rec || {}; const T = C.titulos(op.id), antes = recuperado(op.id) - (+rec.valor || 0);
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">${esc(op.nome)}</div><h2>${rec.id ? "Recuperação registrada" : "Registrar recuperação"}</h2></div></div>
      <form class="sheet-b" id="ktr" novalidate style="display:flex;flex-direction:column;gap:10px"><div class="form">
        <div class="fld full"><label for="ktr-t">Título</label><select id="ktr-t"><option value="">— vários títulos / acordo global —</option>${T.map(t => `<option value="${t.id}" ${(rec.titId || tit?.id) === t.id ? "selected" : ""}>${esc(t.devedorNome)} · ${esc(t.documento || "")} · saldo ${brl(C.saldo(t))}</option>`).join("")}</select></div>
        <div class="fld"><label for="ktr-d">Data do pagamento ao credor</label><input id="ktr-d" type="date" value="${esc(rec.data || hoje())}"></div>
        <div class="fld"><label for="ktr-v">Valor recuperado (R$)</label><input id="ktr-v" inputmode="decimal" value="${rec.valor ? esc(fmt(+rec.valor, 2)) : ""}"></div>
        <div class="fld"><label for="ktr-x">Taxa de êxito aplicada (%)</label><input id="ktr-x" inputmode="decimal" value="${esc(fmt(rec.taxa != null ? +rec.taxa : +op.taxa, 2))}"></div>
        <div class="fld"><label for="ktr-tv">Êxito bruto (R$)</label><input id="ktr-tv" inputmode="decimal" value="${rec.taxaValor ? esc(fmt(+rec.taxaValor, 2)) : ""}"></div>
        <div class="fld"><label for="ktr-rk">Êxito recebido pela Kinsey em</label><input id="ktr-rk" type="date" value="${esc(rec.recebidoEm || "")}"></div>
        <div class="fld"><label for="ktr-f">Forma</label><select id="ktr-f">${opt([["avista", "Pagamento à vista"], ["acordo", "Parcela de acordo"], ["judicial", "Levantamento judicial"], ["rj", "Pagamento do plano de RJ"], ["dacao", "Dação / bens"]], rec.forma || "avista")}</select></div>
        <div class="fld full"><label class="check"><input type="checkbox" id="ktr-l" ${rec.litigio ? "checked" : ""}> Há litígio, glosa, devolução, distrato ou pedido de restituição pendente (item 9.1, iii)</label></div>
        <div class="fld full"><label for="ktr-o">Observação</label><input id="ktr-o" value="${esc(rec.obs || "")}"></div></div>
        <p class="sub" id="ktr-h" style="font-size:12.5px"></p><p class="err" id="ktr-e" hidden></p>
        <div class="kc-row">${rec.id && C.ed() ? `<button type="button" class="btn ghost" id="ktr-x2">Excluir</button>` : ""}<span class="kc-sp"></span><button type="button" class="btn ghost" data-x>Cancelar</button><button type="submit" class="btn primary">Gravar</button></div></form>`);
    const calcula = () => { const v = valor($("#ktr-v").value) || 0, tx = taxaEfetiva(op, antes, v); if (!rec.id && document.activeElement !== $("#ktr-x")) $("#ktr-x").value = fmt(tx, 2);
      const t = valor($("#ktr-x").value) || 0; $("#ktr-tv").value = fmt(v * t / 100, 2);
      $("#ktr-h").textContent = op.meta ? `Acumulado após esta recuperação: ${brl(antes + v)} (${pc((antes + v) / op.meta * 100, 0)} da meta inicial).${op.escada ? " Taxa pela escada de êxito da proposta." : ""}` : ""; };
    $("#ktr-v").oninput = calcula; $("#ktr-x").oninput = calcula; calcula();
    $("#ktr").onsubmit = async e => { e.preventDefault(); const v = valor($("#ktr-v").value); if (!v){ $("#ktr-e").textContent = "Informe o valor recuperado."; $("#ktr-e").hidden = false; return; }
      const titId = $("#ktr-t").value, t = C.byId(titId);
      const body = {tipo:"rec", opId:op.id, titId, devedorNome:t?.devedorNome || "", data:$("#ktr-d").value, valor:v, taxa:valor($("#ktr-x").value) || 0, taxaValor:valor($("#ktr-tv").value) || 0, recebidoEm:$("#ktr-rk").value, forma:$("#ktr-f").value, litigio:$("#ktr-l").checked, obs:$("#ktr-o").value.trim(), profs:rec.profs || op.profs || [], origem:op.origem};
      if (rec.id) await C.altera(rec.id, body);
      else { await C.grava(C.novoId("rec"), body); if (t){ const pg = [...(t.pagamentos || []), {data:body.data, valor:v}], quit = pg.reduce((a, x) => a + x.valor, 0) >= (+t.valor || 0) * .999;
        await C.altera(t.id, {pagamentos:pg, ...(quit ? {etapa:"recuperado", historico:[...(t.historico || []), {etapa:"recuperado", em:nowISO(), por:Store.me?.email || "", obs:`Pago ${brl(v)}`}]} : {})}); } }
      close(); toast("Recuperação registrada"); S.kcOpSub = "recebimentos"; fichaOp(C.byId(op.id)); };
    if ($("#ktr-x2")) $("#ktr-x2").onclick = () => confirmBox("Excluir este registro de recuperação?", "Excluir", async () => { await C.apaga(rec.id); close(); toast("Excluído"); });
  }

  C.aba("carteiras", "painel", "Painel", painel, 10);
  C.aba("carteiras", "carteiras", "Carteiras", carteiras, 20);
  window.KT_CART = {fichaOp, fichaTitulo, formOp, formRec, resumoOp, porDevedor};
})();
