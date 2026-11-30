/* ================= MONITORAMENTO CONTÍNUO, PLANO DE AÇÃO E CAMPANHA DE FORNECEDORES =================
   Três abas na flag Painel, para o trabalho virar acompanhamento mensal (assinatura), não só o relatório anual:
   1. Monitoramento: junta o que mudou — situação do CNPJ da empresa na Receita e listas oficiais (MTE, CEIS, CNEP, IBAMA),
      fornecedores em alto risco, alertas das áreas de carbono (INPE), ações do plano atrasadas e notícias que pedem
      atenção — e marca o que é NOVO desde a última verificação. Resumo por e-mail ou WhatsApp para o administrador e os
      consultores. No sistema publicado, a função agendada monitorarESG verifica as listas oficiais todo dia e grava aqui.
   2. Plano de ação: uma ação para cada red flag (gerada sozinha) e ações próprias, com responsável, prazo, situação e
      evidência; progresso, atrasos e exportação (.csv).
   3. Campanha de fornecedores: andamento dos questionários do Portal do Fornecedor (sem convite, convidados, respondidos),
      lembretes por WhatsApp ou e-mail para quem foi convidado há mais de N dias, e o envio pelo fluxo do Portal (PAINEL). */
const ESGC_MONIT = (() => {
  if (!ESGC) return null;
  const dE = () => ESGC.cfg(), dl = v => String(v || "").replace(/\D/g, ""), hoje = () => new Date().toISOString().slice(0, 10);
  const dt = s => s ? new Date(String(s).length === 10 ? s + "T12:00" : s).toLocaleDateString("pt-BR") : "—";
  const fone = v => { let d = dl(v); if (d.length >= 10 && d.length <= 11) d = "55" + d; return d; };

  /* ---------- plano de ação ---------- */
  const chave = f => (f.origem || "") + "|" + String(f.txt || "").slice(0, 80);
  function plano(){ const a = ESGC.avaliar(), P = dE().plano || [], porK = new Map(P.map(x => [x.k, x])), L = [];
    a.flags.forEach(f => { const k = chave(f), x = porK.get(k); L.push({k, auto: true, flag: f, acao: x?.acao || f.acao, resp: x?.resp || "", prazo: x?.prazo || "", st: x?.st || "afazer", ev: x?.ev || "", nivel: f.lvl, pilar: ESGC.PIL[f.tema] || (ESGCAT.tema(f.tema) || {}).p || ""}); porK.delete(k); });
    P.filter(x => !x.auto || porK.has(x.k)).forEach(x => { if (x.auto) L.push({...x, resolvida: true, st: x.st === "concluida" ? "concluida" : x.st}); else L.push(x); });
    return L.map(x => ({...x, atrasada: x.st !== "concluida" && x.prazo && x.prazo < hoje()})); }
  async function salvaPlano(k, patch){ const P = [...(dE().plano || [])], i = P.findIndex(x => x.k === k); const base = plano().find(x => x.k === k) || {};
    const novo = {k, auto: !!base.auto, acao: base.acao, resp: base.resp, prazo: base.prazo, st: base.st, ev: base.ev, nivel: base.nivel, pilar: base.pilar, ...(i >= 0 ? P[i] : {}), ...patch, em: nowISO()};
    if (i >= 0) P[i] = novo; else P.push(novo); await ESGC.grava("esg_empresa", {plano: P}); }

  /* ---------- monitoramento ---------- */
  function itens(){ const a = ESGC.avaliar(), I = [], add = (k, nivel, area, txt, ir) => I.push({k, nivel, area, txt, ir});
    const M = dE().monit || {};
    (M.empresa || []).forEach(x => add("emp|" + x.txt, x.nivel || "alto", "Empresa", x.txt, "base"));
    ((M.servidor || {}).itens || []).forEach(x => add("srv|" + x.txt, x.nivel || "alto", x.area || "Listas oficiais", x.txt + " (verificação automática)", "monitor"));
    (S.suppliers || []).forEach(s => { const r = riskOf(s); if (r.level === "alto") add("forn|" + s.id, "alto", "Cadeia", `${s.nome} (${s.nivel}) em alto risco: ${(r.reasons || []).slice(0, 2).map(x => x.txt).join("; ")}`, "cadeia"); });
    const AR = ESGC.doc("esg_carbono").areas || {}, PJ = ESGC.doc("esg_carbono").proj || [];
    Object.entries(AR).forEach(([i, A]) => { if (A && A.mon && A.mon.novos) add("area|" + i + "|" + A.mon.ult, "alto", "Carbono", `${A.mon.novos} alerta(s) DETER na área "${(PJ[i] || {}).nome || i}" (último ${A.mon.ult})`, "carb_area"); });
    plano().filter(x => x.atrasada).forEach(x => add("plano|" + x.k, x.nivel === "alto" ? "alto" : "medio", "Plano de ação", `Ação atrasada (prazo ${dt(x.prazo)}): ${x.acao}`, "plano"));
    try{ if (window.ESGC_DOCS) ESGC_DOCS.lista().forEach(x => { const an = ESGC_DOCS.item(x.id).analise; (an && an.alertas || []).forEach(t => add("doc|" + x.id + "|" + t.slice(0, 40), "medio", "Documentos", `${x.nome.split(" (")[0]}: ${t}`, "ia_docs")); }); }catch(e){}
    try{ if (window.ESGC_NOT) ESGC_NOT.lista().filter(n => n.at).slice(0, 6).forEach(n => add("not|" + n.url, "medio", "Notícias", n.tit, "noticias")); }catch(e){}
    a.flags.filter(f => f.lvl === "alto" && f.origem !== "carbono").forEach(f => add("flag|" + chave(f), "alto", "Red flag", f.txt, "painel"));
    return I; }
  async function verificarEmpresa(){ const e = dE(), cnpj = dl((e.cad || {}).cnpj || CLI().doc), out = [];
    if (cnpj.length !== 14 || typeof ORG === "undefined") return {out, erro: cnpj.length !== 14 ? "CNPJ da empresa não informado" : ""};
    try{ const r = await ORG.receita(cnpj); if (r.situacao && !/ATIVA/.test(r.situacao)) out.push({nivel: "alto", txt: `CNPJ da empresa com situação ${r.situacao} na Receita Federal`}); else out.push({nivel: "ok", txt: `CNPJ ativo na Receita Federal (${r.razao || ""})`}); }
    catch(e){ out.push({nivel: "info", txt: "Receita Federal: consulta indisponível agora"}); }
    try{ const ach = await ORG.verificar({id: "_empresa", doc: cnpj, nome: (e.cad || {}).nome || CLI().nome, nivel: "N0"}); (ach || []).forEach(x => out.push({nivel: "alto", txt: `Empresa encontrada em ${x.rotulo}${x.info ? ` (${x.info})` : ""}`})); }
    catch(e){}
    return {out}; }
  async function verificar(){ const ant = new Set(((dE().monit || {}).vistos) || []), V = await verificarEmpresa();
    await ESGC.grava("esg_empresa", {monit: {...(dE().monit || {}), empresa: V.out.filter(x => x.nivel === "alto"), empresaOk: V.out.filter(x => x.nivel !== "alto").map(x => x.txt), em: nowISO(), erro: V.erro || ""}});
    const I = itens(), novos = I.filter(x => !ant.has(x.k));
    await ESGC.grava("esg_empresa", {monit: {...(dE().monit || {}), vistos: I.map(x => x.k), novos: novos.map(x => x.k), hist: [...(((dE().monit || {}).hist) || []).slice(-29), {em: nowISO(), total: I.length, novos: novos.length, altos: I.filter(x => x.nivel === "alto").length}]}});
    return {I, novos}; }
  function resumo(){ const I = itens(), M = dE().monit || {}, N = new Set(M.novos || []), cli = CLI();
    return `Monitoramento ESG · ${cli.nome} · ${new Date().toLocaleDateString("pt-BR")}\n\n${I.length ? I.slice(0, 15).map(x => `${N.has(x.k) ? "[NOVO] " : ""}${x.area}: ${x.txt}`).join("\n") : "Nenhum ponto de atenção."}\n\nKinseyTec – ESG e Sustentabilidade (Kinsey BR)`; }

  /* ---------- telas ---------- */
  const NIV = {alto: ["Alto", "var(--bad)"], medio: ["Médio", "var(--warn)"], ok: ["Ok", "var(--ok)"], info: ["Info", "var(--muted)"]};
  function telaMonitor(h){ const I = itens(), M = dE().monit || {}, N = new Set(M.novos || []), e = dE(), cad = e.cad || {}, cons = e.consultores || [];
    const dest = [[cad.admin, cad.adminEmail, cad.adminTel], ...cons.map(c => [c.nome, c.email, c.whats])].filter(x => x[1] || x[2]);
    h.innerHTML = `<div class="cb-topo"><div><b style="color:${I.some(x => x.nivel === "alto") ? "var(--bad)" : "var(--ok)"}">${I.filter(x => x.nivel === "alto").length}</b><span>pontos altos</span></div><div><b>${(M.novos || []).length}</b><span>novos desde a última verificação</span></div>
        <div><b>${M.em ? dt(M.em) : "—"}</b><span>última verificação</span></div><div><b>${(M.servidor || {}).em ? dt(M.servidor.em) : "—"}</b><span>verificação automática (servidor)</span></div></div>
      ${ESGC.card("Monitoramento contínuo", `<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm primary" id="mo-ver">Verificar agora</button>${dest.length ? `<button type="button" class="btn sm" id="mo-mail">✉ Resumo por e-mail</button>${dest.some(x => x[2]) ? `<button type="button" class="btn sm ct-wa" id="mo-wa">Resumo por WhatsApp</button>` : ""}` : ""}</div>
        <p class="sub" style="margin:0">Verifica a situação do CNPJ da empresa na Receita e nas listas oficiais (MTE, CEIS, CNEP, IBAMA), a cadeia, as áreas de carbono, o plano de ação e as notícias. ${Store.db ? "Todo dia, o servidor também verifica as listas oficiais para a empresa e todos os fornecedores." : "No teste local, a Receita e as listas oficiais dependem de conexão e das listas importadas."}${dest.length ? "" : " Cadastre o administrador ou os consultores na Base inicial para receber o resumo."}</p>
        ${(M.empresaOk || []).length ? `<p style="margin:0;color:var(--ok);font-size:13px">✓ ${M.empresaOk.map(esc).join(" · ")}</p>` : ""}${M.erro ? `<p class="sub" style="margin:0;color:var(--warn)">${esc(M.erro)}</p>` : ""}`)}
      ${ESGC.card(`Pontos de atenção · ${I.length}`, I.length ? `<div class="mo-l">${I.map(x => `<div class="mo-i"><span class="pill" style="color:${NIV[x.nivel][1]};border-color:${NIV[x.nivel][1]}">${NIV[x.nivel][0]}</span>${N.has(x.k) ? `<b class="nt-at">NOVO</b>` : ""}<span class="mo-a">${esc(x.area)}</span><span class="mo-t">${esc(x.txt)}</span>${x.ir ? `<button type="button" class="btn sm ghost" data-moir="${x.ir}">Ver ›</button>` : ""}</div>`).join("")}</div>` : `<p class="sub" style="margin:0">Nenhum ponto de atenção.</p>`)}
      ${(M.hist || []).length > 1 ? ESGC.card("Histórico das verificações", `<div class="mo-h">${M.hist.slice(-12).map(x => `<div title="${dt(x.em)}: ${x.total} pontos, ${x.novos} novos"><i style="height:${Math.min(100, 8 + x.altos * 9)}%;background:${x.altos ? "var(--bad)" : "var(--ok)"}"></i><small>${new Date(x.em).toLocaleDateString("pt-BR", {day: "2-digit", month: "2-digit"})}</small></div>`).join("")}</div>`) : ""}`;
    const q = (id, f) => { const x = $(id, h); if (x) x.onclick = f; };
    q("#mo-ver", async () => { const b = $("#mo-ver", h); b.disabled = true; b.textContent = "Verificando…"; const r = await verificar(); toast(`${r.I.length} ponto(s) de atenção, ${r.novos.length} novo(s)`); telaMonitor(h); });
    q("#mo-mail", () => { const em = dest.map(x => x[1]).filter(Boolean); window.open(`mailto:${encodeURIComponent(em.join(","))}?subject=${encodeURIComponent("Monitoramento ESG · " + CLI().nome)}&body=${encodeURIComponent(resumo())}`, "_blank"); });
    q("#mo-wa", () => { const t = dest.find(x => x[2]); window.open(`https://wa.me/${fone(t[2])}?text=${encodeURIComponent(resumo())}`, "_blank", "noopener"); });
    $$("[data-moir]", h).forEach(b => b.onclick = () => { const k = b.dataset.moir; if (k === "cadeia"){ go("cadeia"); return; } ESGC.ir(k); }); }

  const STP = [["afazer", "A fazer"], ["andamento", "Em andamento"], ["concluida", "Concluída"]];
  function telaPlano(h){ const L = plano(), ro = ESGC.ro(), e = dE(), pessoas = [...new Set([(e.cad || {}).admin, ...((e.cad || {}).equipe || []).map(x => x.nome), ...(e.consultores || []).map(x => x.nome)].filter(Boolean))];
    const ok = L.filter(x => x.st === "concluida").length, atr = L.filter(x => x.atrasada).length, pct = L.length ? Math.round(ok / L.length * 100) : 0;
    h.innerHTML = `<div class="cb-topo"><div><b>${L.length}</b><span>ações</span></div><div><b style="color:var(--ok)">${pct}%</b><span>concluídas (${ok})</span></div><div><b style="color:${atr ? "var(--bad)" : "var(--ok)"}">${atr}</b><span>atrasadas</span></div><div><b>${L.filter(x => !x.resp).length}</b><span>sem responsável</span></div></div>
      ${ESGC.card("Plano de ação", `<div class="prog" style="height:8px"><i style="width:${pct}%"></i></div>${L.length ? `<div class="tbl"><table><thead><tr><th>Nível</th><th>Ação</th><th>Responsável</th><th>Prazo</th><th>Situação</th><th>Evidência</th></tr></thead><tbody>${L.map(x => `<tr class="${x.atrasada ? "pl-atr" : ""}">
          <td><span class="pill r-${x.nivel === "alto" ? "alto" : x.nivel === "medio" ? "medio" : "baixo"}">${x.nivel === "alto" ? "Alta" : x.nivel === "medio" ? "Média" : "Própria"}</span>${x.resolvida ? `<div class="sub" style="margin:0;font-size:10.5px;color:var(--ok)">red flag resolvida</div>` : ""}</td>
          <td style="min-width:240px">${x.flag ? `<small class="sub" style="display:block;margin:0">${esc(x.flag.txt)}</small>` : ""}<input data-pl="${esc(x.k)}" data-k="acao" value="${esc(x.acao || "")}" ${ro ? "disabled" : ""} style="width:100%"></td>
          <td>${pessoas.length ? ESGC.sel(`data-pl="${esc(x.k)}" data-k="resp"`, x.resp || "", [["", "—"], ...pessoas.map(p => [p, p])]) : `<input data-pl="${esc(x.k)}" data-k="resp" value="${esc(x.resp || "")}" ${ro ? "disabled" : ""} style="width:120px">`}</td>
          <td><input type="date" data-pl="${esc(x.k)}" data-k="prazo" value="${esc(x.prazo || "")}" ${ro ? "disabled" : ""}>${x.atrasada ? `<div style="color:var(--bad);font-size:11px;font-weight:700">atrasada</div>` : ""}</td>
          <td>${ESGC.sel(`data-pl="${esc(x.k)}" data-k="st"`, x.st || "afazer", STP)}</td><td><input data-pl="${esc(x.k)}" data-k="ev" value="${esc(x.ev || "")}" placeholder="link ou documento" ${ro ? "disabled" : ""} style="width:150px"></td></tr>`).join("")}</tbody></table></div>` : `<p class="sub" style="margin:0">Sem red flags nem ações próprias.</p>`}
        ${ro ? "" : `<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm" id="pl-add">+ Ação própria</button><button type="button" class="btn sm ghost" id="pl-csv">Exportar (.csv)</button></div>`}`, "Cada red flag gera uma ação. Quando o problema deixa de existir, a ação fica marcada como \"red flag resolvida\". Ações atrasadas entram no monitoramento.")}`;
    $$("[data-pl]", h).forEach(el => el.onchange = async () => { await salvaPlano(el.dataset.pl, {[el.dataset.k]: el.value}); telaPlano(h); });
    const q = (id, f) => { const x = $(id, h); if (x) x.onclick = f; };
    q("#pl-add", async () => { const P = [...(dE().plano || [])]; P.push({k: "prop|" + Date.now(), auto: false, acao: "Nova ação", st: "afazer", nivel: "", em: nowISO()}); await ESGC.grava("esg_empresa", {plano: P}); telaPlano(h); });
    q("#pl-csv", () => { const qq = v => `"${String(v ?? "").replace(/"/g, '""')}"`, sl = Object.fromEntries(STP);
      rptSave(new TextEncoder().encode("﻿" + [["Nível", "Red flag", "Ação", "Responsável", "Prazo", "Situação", "Evidência"].map(qq).join(";"), ...L.map(x => [x.nivel, x.flag ? x.flag.txt : "", x.acao, x.resp, x.prazo, sl[x.st] || x.st, x.ev].map(qq).join(";"))].join("\n")), `KinseyTec_ESG_plano_de_acao_${hoje()}.csv`, "text/csv").catch(() => {}); }); }

  function telaCampanha(h){ const L = (S.suppliers || []).slice(), sit = s => typeof PAINEL !== "undefined" && PAINEL.situacao ? PAINEL.situacao(s) : [s.convite ? "convidado" : "sem", ""], dias = s => s.convite ? Math.floor((Date.now() - new Date(s.convite.em)) / 864e5) : null;
    const C = (dE().campanha || {}), lim = +C.dias || 7, porSt = k => L.filter(s => sit(s)[0] === k), lemb = s => (C.lembretes || {})[s.id];
    const pend = porSt("convidado").filter(s => (dias(s) ?? 0) >= lim && (!lemb(s) || (Date.now() - new Date(lemb(s))) / 864e5 >= lim));
    const emailDe = s => s.email || ((String(s.contato || "").match(/[^\s;,]+@[^\s;,]+/) || [])[0]) || "", tel = s => fone(s.telefone || (/@/.test(s.contato || "") ? "" : s.contato));
    const msg = s => `Olá, ${s.responsavel || s.nome}! Lembrete: ${CLI().nome} conduz com a Kinsey BR a avaliação ESG da cadeia de fornecimento e ainda aguarda o seu questionário${typeof PORTAL_URL !== "undefined" && /^https?:/.test(location.protocol) ? ` (${PORTAL_URL})` : ""}. Obrigado!`;
    const resp = porSt("respondido").length + porSt("enviado").length, pct = L.length ? Math.round(resp / L.length * 100) : 0;
    h.innerHTML = `<div class="cb-topo"><div><b>${L.length}</b><span>fornecedores</span></div><div><b style="color:var(--ok)">${resp}</b><span>responderam (${pct}%)</span></div><div><b>${porSt("convidado").length}</b><span>convidados, aguardando</span></div><div><b style="color:${porSt("sem").length ? "var(--warn)" : "var(--ok)"}">${porSt("sem").length}</b><span>sem convite</span></div></div>
      ${ESGC.card("Campanha de questionários", `<div class="prog" style="height:8px"><i style="width:${pct}%"></i></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${typeof PAINEL !== "undefined" && PAINEL.envio ? `<button type="button" class="btn sm primary" id="cp-env">Enviar questionários (Portal do Fornecedor)</button>` : ""}<label class="sub" style="margin:0">Lembrar após <input id="cp-dias" type="number" min="1" value="${lim}" style="width:56px"> dias sem resposta</label></div>
        <p class="sub" style="margin:0">O convite e o questionário usam o Portal do Fornecedor (NDA/LGPD, perguntas e documentos); as respostas viram a nota ESG de cada fornecedor.</p>`)}
      ${ESGC.card(`Lembretes pendentes · ${pend.length}`, pend.length ? `<div class="mo-l">${pend.map(s => `<div class="mo-i"><span class="lvtag">${s.nivel}</span><span class="mo-t"><b>${esc(s.nome)}</b> · convidado há ${dias(s)} dia(s)${lemb(s) ? ` · último lembrete ${dt(lemb(s))}` : ""}</span>
          ${emailDe(s) ? `<button type="button" class="btn sm" data-cpm="${s.id}">✉ E-mail</button>` : ""}${tel(s) ? `<button type="button" class="btn sm ct-wa" data-cpw="${s.id}">WhatsApp</button>` : ""}</div>`).join("")}</div>
        ${pend.some(emailDe) ? `<div><button type="button" class="btn sm ghost" id="cp-todos">✉ Lembrar todos por e-mail (cópia oculta)</button></div>` : ""}` : `<p class="sub" style="margin:0">Ninguém com convite há mais de ${lim} dia(s) sem resposta.</p>`)}`;
    const marca = async ids => { const Lm = {...(C.lembretes || {})}; ids.forEach(id => Lm[id] = nowISO()); await ESGC.grava("esg_empresa", {campanha: {...(dE().campanha || {}), lembretes: Lm}}); telaCampanha(h); };
    $$("[data-cpm]", h).forEach(b => b.onclick = () => { const s = supById(b.dataset.cpm); window.open(`mailto:${encodeURIComponent(emailDe(s))}?subject=${encodeURIComponent("Lembrete: questionário ESG · " + CLI().nome)}&body=${encodeURIComponent(msg(s))}`, "_blank"); marca([s.id]); });
    $$("[data-cpw]", h).forEach(b => b.onclick = () => { const s = supById(b.dataset.cpw); window.open(`https://wa.me/${tel(s)}?text=${encodeURIComponent(msg(s))}`, "_blank", "noopener"); marca([s.id]); });
    const q = (id, f) => { const x = $(id, h); if (x) x.onclick = f; };
    q("#cp-todos", () => { const P = pend.filter(emailDe); window.open(`mailto:?bcc=${encodeURIComponent(P.map(emailDe).join(","))}&subject=${encodeURIComponent("Lembrete: questionário ESG · " + CLI().nome)}&body=${encodeURIComponent(msg({nome: "fornecedor(a)"}))}`, "_blank"); marca(P.map(s => s.id)); });
    q("#cp-env", () => PAINEL.envio());
    const di = $("#cp-dias", h); if (di) di.onchange = async () => { await ESGC.grava("esg_empresa", {campanha: {...(dE().campanha || {}), dias: Math.max(1, +di.value || 7)}}); telaCampanha(h); }; }

  ESGC.aba({id: "monitor", nome: "Monitoramento", ordem: 1.2, render: telaMonitor});
  ESGC.aba({id: "plano", nome: "Plano de ação", ordem: 1.3, render: telaPlano});
  ESGC.aba({id: "campanha", nome: "Campanha de fornecedores", ordem: 1.4, render: telaCampanha});
  { const P = ESGC.FLAGS.find(f => f[0] === "painel"); if (P) ["monitor", "plano", "campanha"].forEach((id, i) => { if (!P[3].includes(id)) P[3].splice(1 + i, 0, id); }); }
  const st = document.createElement("style");
  st.textContent = `.mo-l{display:flex;flex-direction:column}.mo-i{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:8px 0;border-top:1px solid var(--line);font-size:13px}.mo-a{font-size:10.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#D4A72C}.mo-t{flex:1;min-width:200px}
    .mo-h{display:flex;gap:6px;align-items:flex-end;height:90px}.mo-h div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:3px}.mo-h i{width:100%;border-radius:4px 4px 0 0;display:block}.mo-h small{font-size:9.5px;color:var(--muted)}
    .pl-atr td{background:rgba(229,72,77,.07)}`;
  document.head.appendChild(st);
  return {itens, verificar, plano, resumo};
})();
window.ESGC_MONIT = ESGC_MONIT;
