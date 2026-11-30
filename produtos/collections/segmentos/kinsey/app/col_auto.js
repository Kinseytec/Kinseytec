/* ================= KINSEY COLLECTIONS · AUTOMAÇÕES E PRIORIDADES =================
   Roda sozinho a cada abertura do sistema e a cada 10 minutos, sem precisar de ninguém:
   - nota de recuperabilidade de cada título (0 a 100, faixas A a D) a partir de idade, lastro, garantias, situação do
     devedor (recuperação judicial, protestos, CNPJ), contato com o decisor, respostas, pagamentos e etapa da régua;
     a nota ajusta a chance de recuperação no fluxo de caixa e ordena o trabalho do dia;
   - prescrição de cada título (duplicata e cheque/nota promissória 3 anos; contrato e nota fiscal 5 anos; uma
     interrupção por protesto, confissão/acordo ou citação, Código Civil, art. 202), com alertas a 180, 90 e 30 dias;
   - parcelas de acordo: aviso 3 dias antes, atraso e quebra do acordo (atraso acima do prazo configurado): cancela as
     parcelas abertas, registra o vencimento antecipado e devolve o título à régua (notificação);
   - propostas aceitas sem carteira: cria o credor (se for prospect) e a carteira com taxa, meta, escada e fixos;
   - fila do dia da régua: os contatos que vencem hoje, para aprovar e enviar em lote.
   Na versão publicada, a rotina diária do servidor (colRotina, 6h20) faz as automações mesmo com o sistema fechado; o
   navegador só as executa se a rotina não tiver rodado nas últimas 26 horas. Tela: Recuperação · Hoje. */
if (window.KT_COL) (() => {
  const C = KT_COL, {brl, brlC, pc, dBR, hoje} = C;
  const CFG = () => ({diasQuebra:10, avisoParcela:3, ...(S.config?.col_auto || {})});

  /* ---------------- prescrição ---------------- */
  function prescricao(t){
    if (!t.vencimento || ["recuperado", "baixado"].includes(t.etapa)) return null;
    const doc = C.nrm(t.documento || ""), anos = /duplic|cheque|promiss/.test(doc) ? 3 : 5;
    const H = t.historico || [], intr = H.find(h => ["protesto", "acordo", "judicial", "rj"].includes(h.etapa));
    const base = intr ? String(intr.em).slice(0, 10) : t.vencimento, fim = C.addDias(base, Math.round(anos * 365.25)), dias = C.dias(hoje(), fim);
    return {anos, base, fim, dias, interrompida:!!intr, motivo:intr ? C.etapa(intr.etapa)[1] : "", nivel:dias < 0 ? "prescrito" : dias <= 30 ? "critico" : dias <= 90 ? "alto" : dias <= 180 ? "atencao" : "ok"};
  }
  /* ---------------- nota de recuperabilidade ---------------- */
  function nota(t){
    const dv = supById(t.devedorId) || {}, inv = dv.invest || {}, motivos = [];
    const add = (v, m) => { s += v; if (m) motivos.push([v, m]); };
    let s = 50; const idade = Math.max(0, C.dias(t.vencimento || hoje(), hoje())) / 365;
    if (idade < .25) add(20, "crédito recente (até 90 dias)"); else if (idade < 1) add(10, "vencido há menos de 1 ano"); else if (idade > 3) add(-20, "vencido há mais de 3 anos"); else add(-5, "vencido entre 1 e 3 anos");
    const ctr = C.lista("ctr").find(x => x.opId === t.opId && x.a); if (ctr && /Execução/.test(ctr.a.via || "")) add(10, "título com força executiva");
    if (t.garantia || (ctr?.a?.gar || []).length) add(10, "há garantia");
    if (inv.rj?.v === "sim" || /recupera/i.test(dv.tipo || "")) add(-25, "devedor em recuperação judicial");
    if (inv.protestos?.v === "sim") add(-5, "devedor com protestos");
    if (inv.divida?.v === "sim") add(-5, "devedor com dívida ativa");
    if (inv.situacao && inv.situacao !== "Ativa") add(-20, `CNPJ ${String(inv.situacao).toLowerCase()}`);
    if (dv.insp?.i_decisor?.v === "sim" || (t.historico || []).some(h => /decisor|reuni/i.test(h.obs || ""))) add(5, "decisor identificado");
    if (C.lista("qenv").some(q => q.alvoId === t.devedorId && q.status === "respondido")) add(5, "respondeu questionamento");
    if (C.pago(t) > 0) add(15, "já fez pagamentos");
    const et = t.etapa || "analise"; if (et === "acordo") add(25, "acordo em andamento"); else if (et === "proposta") add(8, "negociação aberta"); else if (et === "judicial") add(-10, "via judicial"); else if (et === "protesto") add(3, "protestado");
    if (C.lista("cob").some(c => c.titId === t.id && c.quebra)) add(-15, "acordo anterior quebrado");
    const p = prescricao(t); if (p?.nivel === "prescrito") add(-40, "possivelmente prescrito");
    s = Math.max(0, Math.min(100, Math.round(s)));
    return {v:s, faixa:s >= 70 ? "A" : s >= 50 ? "B" : s >= 30 ? "C" : "D", motivos:motivos.sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]))};
  }
  /* prioridade: saldo × nota, com urgência da prescrição e da parcela */
  function prioridade(t){ const n = nota(t), p = prescricao(t), urg = !p ? 1 : p.nivel === "critico" ? 3 : p.nivel === "alto" ? 2 : p.nivel === "atencao" ? 1.3 : 1; return C.saldo(t) * (n.v / 100) * urg; }

  /* ---------------- rotinas automáticas ---------------- */
  let rodando = false;
  /* na versão publicada a rotina diária do servidor (colRotina) faz o trabalho; o navegador só cobre a falta dela */
  const rotinaServidor = () => { const r = S.config?.col_rotina; return r?.em && (Date.now() - new Date(r.em)) < 26 * 36e5 ? r : null; };
  async function rodar(force){
    if (rodando || !C.ed() || (!force && Store.db && rotinaServidor())) return; rodando = true; const log = [];
    try{
      /* 1. quebra de acordo */
      const cfg = CFG(), cobs = C.lista("cob");
      for (const cb of cobs.filter(c => c.status === "aberta" && !c.quebra && c.vencimento && C.dias(c.vencimento, hoje()) > cfg.diasQuebra)){
        const irmas = cobs.filter(c => c.acordoId === cb.acordoId && c.status === "aberta"), t = C.byId(cb.titId);
        for (const c of irmas) await C.altera(c.id, {status:"cancelada", quebra:true, quebraEm:hoje()});
        if (t && !["recuperado", "baixado"].includes(t.etapa)){
          const r = window.KT_CALC ? KT_CALC.doTitulo(t) : null;
          await C.altera(t.id, {etapa:"notif", reguaInicio:C.addDias(hoje(), -30), historico:[...(t.historico || []), {etapa:"notif", em:nowISO(), por:"automação", obs:`Acordo quebrado: parcela de ${dBR(cb.vencimento)} em atraso há mais de ${cfg.diasQuebra} dias. Vencimento antecipado do saldo${r?.ok ? ` (${brl(r.total)} atualizado)` : ""}; parcelas restantes canceladas.`}]});
        }
        log.push(`Acordo quebrado: ${cb.devedorNome}`);
      }
      /* 2. propostas aceitas sem carteira */
      for (const p of C.lista("prop").filter(x => x.status === "aceita" && !x.opId && !x.autoOp)){
        let cr = p.credorId;
        if (!cr){ cr = "cr-" + uid(); const pr = (S.prospects || []).find(x => x.id === p.prospectId) || {}, c = UF_CENTER[pr.uf] || [-23.55, -46.63];
          await Store.set("suppliers", cr, {nivel:"N1", tipo:/FIDC/i.test(pr.tipo || p.cliente) ? "FIDC" : /Securit/i.test(pr.tipo || "") ? "Securitizadora" : "Outra empresa credora", nome:p.cliente, doc:p.clienteDoc || pr.doc || "", uf:pr.uf || "SP", municipio:pr.municipio || "", lat:c[0], lng:c[1], pais:"Brasil", parentId:"", email:pr.email || "", contatoNome:p.contato || "", criadoEm:nowISO(), insp:{}, balanco:{}, invest:{}});
          if (p.prospectId) await save(Store.update("prospects", p.prospectId, {status:"cliente", credorId:cr})); }
        const op = "op-" + uid();
        await C.grava(op, {tipo:"op", nome:`${p.cliente} · carteira`, credorId:cr, status:"ativa", perfil:p.perfil, taxa:+p.taxa, meta:+p.meta, justificativa:p.justificativa || "Conforme proposta aceita", fixo:+p.fixoTotal || 0, origem:"comercial", responsavel:p.responsavel || "",
          profs:[{id:"camilla", part:0}, {id:"jade", part:100}], regras:{descontoMax:20, parcelasMax:10}, calcPadrao:{indice:"IPCA", juros:{modo:"contratual", taxa:1, cap:"simples"}, multa:2, honor:0}, escada:p.escada, propostaId:p.id});
        await C.altera(p.id, {opId:op, credorId:cr, autoOp:nowISO()}); log.push(`Carteira criada: ${p.cliente}`);
      }
    }catch(e){ console.warn("automação", e); }
    rodando = false; if (log.length){ toast(log.length === 1 ? log[0] : `${log.length} automações executadas`); S.kcAutoLog = [...log.map(l => [nowISO(), l]), ...(S.kcAutoLog || [])].slice(0, 30); }
  }
  setTimeout(rodar, 4000); setInterval(rodar, 600000);

  /* ---------------- fila do dia da régua ---------------- */
  const AUTO_MOD = {email1:"email1", email2:"email2", proposta:"proposta", notif:"notif"};
  function fila(){
    return C.titulos().map(t => ({t, n:C.proxima(t)})).filter(x => x.n && x.n.atraso >= 0 && AUTO_MOD[x.n.id] && C.saldo(x.t) > 0 && !C.lista("msg").some(m => m.titId === x.t.id && m.modelo === AUTO_MOD[x.n.id] && ["aprovacao", "aprovada"].includes(m.status)))
      .sort((a, b) => prioridade(b.t) - prioridade(a.t));
  }

  /* ---------------- tela: Hoje ---------------- */
  function tela(host){
    const T = C.titulos().filter(t => !["recuperado", "baixado"].includes(t.etapa) && C.saldo(t) > 0), P = T.map(t => ({t, p:prescricao(t), n:nota(t), pr:prioridade(t)}));
    const presc = P.filter(x => x.p && ["prescrito", "critico", "alto", "atencao"].includes(x.p.nivel)).sort((a, b) => a.p.dias - b.p.dias);
    const cobs = C.lista("cob").filter(c => c.status === "aberta"), venc = cobs.filter(c => c.vencimento < hoje()), breve = cobs.filter(c => c.vencimento >= hoje() && C.dias(hoje(), c.vencimento) <= CFG().avisoParcela);
    const F = fila(), top = P.sort((a, b) => b.pr - a.pr).slice(0, 10), fx = {A:0, B:0, C:0, D:0}; P.forEach(x => fx[x.n.faixa] += C.saldo(x.t));
    host.innerHTML = `<div class="kc-kpis"><div class="kc-kpi"><span>Contatos da régua hoje</span><b class="g">${F.length}</b><small>para aprovar e enviar</small></div><div class="kc-kpi"><span>Parcelas vencendo</span><b>${breve.length}</b><small>em até ${CFG().avisoParcela} dias</small></div>
        <div class="kc-kpi"><span>Parcelas em atraso</span><b>${venc.length}</b><small>quebra após ${CFG().diasQuebra} dias</small></div><div class="kc-kpi"><span>Prescrição em 180 dias</span><b>${presc.length}</b><small>${presc.filter(x => ["critico", "prescrito"].includes(x.p.nivel)).length} crítico(s)</small></div></div>
      <div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="head" style="margin:0"><div><div class="eyebrow">Régua automática</div><h3>Contatos de hoje</h3><p class="sub" style="margin:2px 0 0">O sistema já preparou cada mensagem com o valor atualizado. Marque e aprove em lote: e-mails de contato saem para envio; notificações vão para a responsável técnica.</p></div></div>
        ${F.length ? `<div class="kc-wrap"><table class="kc-tbl"><thead><tr><th><input type="checkbox" id="kh-all" checked aria-label="Todos"></th><th>Devedor</th><th>Ação</th><th>Nota</th><th class="n">Saldo</th><th>E-mail</th></tr></thead><tbody>${F.map((x, i) => { const n = nota(x.t); return `<tr><td><input type="checkbox" data-fi="${i}" checked></td><td>${esc(x.t.devedorNome || "")}<br><span class="sub" style="font-size:11.5px">${esc(C.byId(x.t.opId)?.nome || "")}</span></td><td>${esc(x.n.nome)}${x.n.atraso ? ` <span class="kc-tag verm">${x.n.atraso}d</span>` : ""}</td><td><span class="kc-tag ${n.faixa === "A" ? "verde" : n.faixa === "D" ? "verm" : ""}">${n.faixa} · ${n.v}</span></td><td class="n">${brl(C.saldo(x.t), 0)}</td><td style="font-size:12px">${esc(x.t.email || "—")}</td></tr>`; }).join("")}</tbody></table></div>
          <div class="kc-row"><button type="button" class="btn gold" id="kh-go">Preparar e aprovar selecionados</button><span class="sub" id="kh-r"></span></div><div id="kh-env"></div>` : `<p class="sub">Nenhum contato da régua vence hoje.</p>`}</div>
      <div class="kc-grid2">
        <div class="card" style="display:flex;flex-direction:column;gap:8px"><div class="eyebrow">Prioridades (saldo × nota × urgência)</div>${top.map(x => `<div class="kc-row" style="font-size:13px;border-top:1px solid var(--line);padding-top:6px" data-kt="${x.t.id}"><span class="kc-tag ${x.n.faixa === "A" ? "verde" : x.n.faixa === "D" ? "verm" : ""}">${x.n.faixa} · ${x.n.v}</span><span style="flex:1;min-width:0;cursor:pointer">${esc(x.t.devedorNome || "")}</span><b>${brlC(C.saldo(x.t))}</b></div>`).join("") || `<p class="sub">Sem títulos em aberto.</p>`}
          <p class="sub" style="font-size:12px;margin:0">Saldo por faixa: A ${brlC(fx.A)} · B ${brlC(fx.B)} · C ${brlC(fx.C)} · D ${brlC(fx.D)}</p></div>
        <div class="card" style="display:flex;flex-direction:column;gap:8px"><div class="eyebrow">Prescrição (Código Civil, art. 206 e 202)</div>${presc.slice(0, 10).map(x => `<div class="kc-row" style="font-size:13px;border-top:1px solid var(--line);padding-top:6px" data-kt="${x.t.id}"><span class="kc-tag ${["critico", "prescrito"].includes(x.p.nivel) ? "verm" : ""}">${x.p.dias < 0 ? "prescrito?" : x.p.dias + " dias"}</span><span style="flex:1;min-width:0;cursor:pointer">${esc(x.t.devedorNome || "")} · ${esc(x.t.documento || "")}</span><b>${brlC(C.saldo(x.t))}</b></div>`).join("") || `<p class="sub">Nenhum título prescreve nos próximos 180 dias.</p>`}
          <p class="sub" style="font-size:12px;margin:0">Protesto, confissão de dívida (acordo) ou citação interrompem a prescrição uma vez. Priorize o protesto dos títulos críticos.</p></div>
        <div class="card" style="display:flex;flex-direction:column;gap:8px"><div class="eyebrow">Parcelas de acordo</div>${[...venc.map(c => [c, "verm", `vencida há ${C.dias(c.vencimento, hoje())}d`]), ...breve.map(c => [c, "", `vence ${dBR(c.vencimento)}`])].map(([c, k, txt]) => `<div class="kc-row" style="font-size:13px;border-top:1px solid var(--line);padding-top:6px"><span class="kc-tag ${k}">${txt}</span><span style="flex:1;min-width:0">${esc(c.devedorNome || "")} · ${esc(c.rotulo || "")}</span><b>${brl(c.valor, 0)}</b><button type="button" class="btn ghost" data-lb="${c.id}">Lembrete</button></div>`).join("") || `<p class="sub">Nenhuma parcela vencendo ou em atraso.</p>`}
          <p class="sub" style="font-size:12px;margin:0">Atraso acima de ${CFG().diasQuebra} dias quebra o acordo automaticamente: o saldo vence antecipado e o título volta para a notificação.</p></div>
        <div class="card" style="display:flex;flex-direction:column;gap:6px"><div class="eyebrow">Automações recentes</div>${(() => { const r = S.config?.col_rotina; return r?.em ? `<div class="banner" style="font-size:12.5px"><b>Rotina diária do servidor:</b> ${dt(r.em)} · ${r.quebras?.length || 0} acordo(s) quebrado(s) · ${r.carteiras?.length || 0} carteira(s) criada(s) · ${r.fila || 0} contato(s) da régua · ${r.prescricao?.length || 0} título(s) com prescrição em 180 dias · ${r.parcelas?.length || 0} parcela(s) vencendo ou em atraso.</div>` : `<p class="sub" style="font-size:12px;margin:0">${Store.db ? "A rotina diária do servidor roda às 6h20; ainda não há execução registrada." : "Na versão publicada, uma rotina do servidor faz estas automações todo dia às 6h20, mesmo com o sistema fechado."}</p>`; })()}${(S.kcAutoLog || []).slice(0, 8).map(([em, l]) => `<div style="font-size:12.5px">${dt(em)} · ${esc(l)}</div>`).join("") || `<p class="sub">Nada executado nesta sessão. O sistema verifica a cada 10 minutos.</p>`}<div class="kc-row"><button type="button" class="btn ghost" id="kh-run">Verificar agora</button>${Store.db && C.souGestor() ? `<button type="button" class="btn ghost" id="kh-srv">Rodar a rotina do servidor agora</button>` : ""}</div></div></div>`;
    $$("[data-kt]", host).forEach(r => r.onclick = () => window.KT_CART && KT_CART.fichaTitulo(C.byId(r.dataset.kt)));
    $("#kh-run").onclick = async () => { await rodar(true); tela(host); };
    if ($("#kh-srv")) $("#kh-srv").onclick = async e => { const b = e.target; b.disabled = true; b.textContent = "Rodando…";
      try{ const r = await firebase.app().functions("southamerica-east1").httpsCallable("colRotinaAgora", {timeout:540000})({}); const x = (r.data || [])[0] || {}; toast(`Rotina concluída: ${x.quebras || 0} quebra(s), ${x.carteiras || 0} carteira(s), ${x.fila || 0} contato(s)`); }
      catch(x){ toast("Não foi possível rodar: " + (x.message || x)); } b.disabled = false; b.textContent = "Rodar a rotina do servidor agora"; };
    $$("[data-lb]", host).forEach(b => b.onclick = () => { const c = C.byId(b.dataset.lb); C.copia(`Prezados, ${c.devedorNome},\n\nLembramos que a ${c.rotulo} do acordo, de ${brl(c.valor)}, ${c.vencimento < hoje() ? `venceu em ${dBR(c.vencimento)}. Pedimos a regularização para manter as condições do acordo` : `vence em ${dBR(c.vencimento)}`}.${c.pix ? `\n\nPix copia e cola:\n${c.pix}` : ""}\n\nAtenciosamente,\nKinsey Collections`); toast("Lembrete copiado"); });
    if ($("#kh-all")) $("#kh-all").onchange = e => $$("[data-fi]").forEach(x => x.checked = e.target.checked);
    if ($("#kh-go")) $("#kh-go").onclick = async () => { const sel = $$("[data-fi]").filter(x => x.checked).map(x => F[+x.dataset.fi]); if (!sel.length) return; let ok = 0, apr = 0; const prontos = [];
      for (const x of sel){ const mod = AUTO_MOD[x.n.id], g = KT_MSG.gerar(x.t, mod), base = {tipo:"msg", titId:x.t.id, opId:x.t.opId, modelo:mod, para:x.t.email || "", assunto:g.assunto, corpo:g.corpo, valorBase:g.c.totalGeral, dataBase:g.c.r.base, autor:Store.me?.email || "", lote:hoje()};
        if (mod === "notif" && !C.souRT()){ await C.grava(C.novoId("msg"), {...base, status:"aprovacao"}); apr++; } else { const id = C.novoId("msg"); await C.grava(id, {...base, status:"aprovada", aprovadoPor:Store.me?.email || "", aprovadoEm:nowISO()}); prontos.push({...base, id}); ok++; } }
      sheet(`<div class="sheet-h"><div><div class="eyebrow">Régua automática · ${dBR(hoje())}</div><h2>${ok} envio(s) pronto(s)</h2></div></div><div class="sheet-b" id="kh-env" style="display:flex;flex-direction:column;gap:10px"></div>`);
      $("#kh-env").innerHTML = `<p class="sub">${ok} pronto(s) para envio · ${apr} para aprovação da responsável técnica (em Comunicações).</p>` + (prontos.length ? `<div class="kc-wrap"><table class="kc-tbl"><tbody>${prontos.map(m => `<tr><td>${esc(C.byId(m.titId)?.devedorNome || "")}</td><td>${esc(m.assunto)}</td><td><button type="button" class="btn gold" data-env="${m.id}">Abrir e registrar</button></td></tr>`).join("")}</tbody></table></div><p class="sub" style="font-size:12px">Cada envio abre no seu e-mail já preenchido e fica registrado no histórico do título. Para disparo totalmente automático, ligue um servidor de e-mail ao sistema.</p>` : "");
      $$("[data-env]").forEach(b => b.onclick = async () => { const m = C.byId(b.dataset.env); const a = document.createElement("a"); a.href = `mailto:${encodeURIComponent(m.para)}?subject=${encodeURIComponent(m.assunto)}&body=${encodeURIComponent(m.corpo.slice(0, 1800))}`; a.click();
        const t = C.byId(m.titId), et = KT_MSG.MODELOS[m.modelo]?.etapa; await C.altera(m.id, {status:"enviado", enviadoEm:nowISO()}); if (t && et) await C.altera(t.id, {etapa:et, historico:[...(t.historico || []), {etapa:et, em:nowISO(), por:Store.me?.email || "", obs:`${KT_MSG.MODELOS[m.modelo].nome} (régua automática) · ${brl(+m.valorBase)}`}]}); b.textContent = "Enviado"; b.disabled = true; }); };
  }
  C.aba("carteiras", "hoje", "Hoje", tela, 5);
  window.KT_AUTO = {nota, prescricao, prioridade, rodar, fila};
})();
