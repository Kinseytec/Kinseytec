/* ================= KINSEY COLLECTIONS · COMUNICAÇÕES DE COBRANÇA =================
   E-mails e documentos gerados com os valores atualizados do cálculo (KT_CALC), no tom da marca: firme e respeitoso,
   técnico e parceiro ("identificamos um valor em aberto e queremos encontrar com você a melhor forma de regularizá-lo").
   Modelos: primeiro contato, segundo contato, proposta de acordo (dentro dos limites autorizados pelo credor),
   notificação extrajudicial (Word), termo de acordo e confissão de dívida (Word), relatório ao credor e encaminhamento
   à advogada responsável. Assinatura da Kinsey Collections com a advogada responsável técnica.
   Antes de enviar, o sistema confere expressões vedadas na cobrança (Lei 8.078/1990, arts. 42 e 71;
   política 11.1) e registra o envio no histórico do título, avançando a régua. */
if (window.KT_COL && window.KT_CALC) (() => {
  const C = KT_COL, {brl, dBR, hoje, nrm} = C;
  const contato = () => S.config?.col_contato || {email:"contato@kinsey.com.br", fone:"", site:"www.kinsey.com.br"};
  const VEDADAS = [/\bnome sujo\b/, /\bpris[aã]o\b|\bser[aá] pres[oa]\b|\bcadeia\b/, /\bpolicia\b|\bdelegacia\b/, /\bexpor\b|\bexposi[cç][aã]o p[uú]blica\b|\bdivulgar (a|sua) d[ií]vida\b/, /\bvergonha\b|\bcaloteir/, /\bameac/, /\bprocesso criminal\b|\bcrime\b|\bestelionat/, /\bvamos (at[eé]|na) (sua|tua) (casa|empresa)\b/, /\bfamil(ia|iares)\b/, /\bvizinh/, /\bmedidas cab[ií]veis\b/];
  const confere = t => VEDADAS.filter(re => re.test(nrm(t))).map(re => (nrm(t).match(re) || [""])[0]);
  /* nível de controle: notificação, termo de acordo e encaminhamento judicial passam pela responsável técnica */
  const APROVA = ["notif", "acordo", "advogada"];
  const souRT = () => { const e = (Store.me?.email || "").toLowerCase(); return !Store.db || C.souGestor() || C.equipe().some(p => p.papel === "rt" && p.email && p.email.toLowerCase() === e); };
  C.souRT = C.souRT || souRT;
  async function registraEnvio(m){
    const a = document.createElement("a"); a.href = `mailto:${encodeURIComponent(m.para || "")}?subject=${encodeURIComponent(m.assunto || "")}&body=${encodeURIComponent((m.corpo || "").length > 1800 ? m.corpo.slice(0, 1800) + "\n[texto completo no anexo]" : m.corpo || "")}`; a.click();
    const t = C.byId(m.titId), et = MODELOS[m.modelo]?.etapa;
    if (t && et) await C.altera(t.id, {etapa:et, historico:[...(t.historico || []), {etapa:et, em:nowISO(), por:Store.me?.email || "", obs:`${MODELOS[m.modelo].nome} enviada${m.para ? " para " + m.para : ""} · ${brl(+m.valorBase || 0)}`}]});
  }
  const prazoUteis = (n, d = hoje()) => { let k = 0, x = d; while (k < n){ x = C.addDias(x, 1); if (C.util(x)) k++; } return x; };

  /* contexto de um título: credor, devedor, valores atualizados e assinatura */
  function ctx(t, base){
    const op = C.byId(t.opId) || {}, cr = supById(op.credorId) || {}, dv = supById(t.devedorId) || {}, r = KT_CALC.doTitulo(t, base), rt = C.RT(), an = C.equipe().find(p => p.papel === "prof") || {};
    const doTit = C.titulos(t.opId).filter(x => x.devedorId === t.devedorId && C.saldo(x) > 0), tot = doTit.map(x => KT_CALC.doTitulo(x, base)).filter(x => x.ok);
    const desc = +op.regras?.descontoMax || 0, parc = +op.regras?.parcelasMax || 1;
    return {op, cr, dv, r, t, rt, an, doTit, totalGeral:tot.reduce((a, x) => a + x.total, 0), originalGeral:doTit.reduce((a, x) => a + C.saldo(x), 0), desc, parc,
      credor:cr.nome || "[credor]", credorDoc:cr.doc || "", devedor:t.devedorNome || dv.nome || "[devedor]", devedorDoc:t.doc || dv.doc || "", prazo:prazoUteis(5),
      assin:`Atenciosamente,\n\n${an.nome || "Equipe de Recuperação de Créditos"}${an.cargo ? "\n" + an.cargo : ""}\nKinsey Collections · Recuperação de Créditos / Direitos Creditórios\nResponsável técnica: ${rt.nome}${rt.cargo ? " · " + rt.cargo.replace(/^Advogada responsável técnica · /, "") : ""}\n${[contato().email, contato().fone].filter(Boolean).join(" · ")}`};
  }
  const linhaTit = (x, base) => { const r = KT_CALC.doTitulo(x, base); return `• ${x.documento || "título"} · vencimento ${dBR(x.vencimento)} · valor original ${brl(C.saldo(x))} · atualizado ${r.ok ? brl(r.total) : "—"}`; };
  const MODELOS = {
    email1:{nome:"Primeiro contato (e-mail amigável)", etapa:"email1", f:c => ({assunto:`${c.credor} · valor em aberto · ${c.devedor}`, corpo:
`Prezados, ${c.devedor},

Somos a Kinsey Collections e atuamos, em nome de ${c.credor}${c.credorDoc ? ` (CNPJ ${c.credorDoc})` : ""}, na gestão dos recebíveis relacionados à sua empresa.

Identificamos um valor em aberto e queremos encontrar com você a melhor forma de regularizá-lo:

${c.doTit.map(x => linhaTit(x)).join("\n")}

Valor atualizado até ${dBR(c.r.base)}: ${brl(c.totalGeral)} (valor original ${brl(c.originalGeral)}).

Se o pagamento já foi feito, pedimos a gentileza de nos enviar o comprovante, para baixa imediata. Caso contrário, estamos à disposição para conversar sobre prazos e condições.

Podemos agendar uma conversa até ${dBR(c.prazo)}?

${c.assin}`})},
    email2:{nome:"Segundo contato", etapa:"email2", f:c => ({assunto:`Retomando · ${c.devedor} · ${c.credor}`, corpo:
`Prezados, ${c.devedor},

Retomamos nosso contato sobre os valores devidos a ${c.credor}, que somam ${brl(c.totalGeral)} atualizados até ${dBR(c.r.base)}.

Queremos construir com vocês uma solução viável. Se houver qualquer divergência sobre os títulos (entrega, consumo, devolução ou pagamento já efetuado), basta nos indicar com o documento correspondente, que conferimos com o credor.

Sugerimos uma reunião rápida com o responsável financeiro até ${dBR(c.prazo)}. Qual o melhor horário?

${c.assin}`})},
    proposta:{nome:"Proposta de acordo", etapa:"proposta", f:c => { const d = c.desc, v = c.totalGeral * (1 - d / 100), p = Math.max(1, c.parc); return {assunto:`Proposta de regularização · ${c.devedor}`, corpo:
`Prezados, ${c.devedor},

Conforme conversamos, apresentamos as condições autorizadas por ${c.credor} para a regularização dos valores em aberto:

Valor atualizado até ${dBR(c.r.base)}: ${brl(c.totalGeral)}
${d ? `Condição à vista: ${brl(v)} (desconto de ${fmt(d, 0)}% sobre o valor atualizado), com pagamento até ${dBR(c.prazo)}.\n` : ""}${p > 1 ? `Condição parcelada: entrada e mais ${p - 1} parcelas mensais, sobre o valor atualizado de ${brl(c.totalGeral)}, com correção pelo mesmo índice do contrato.\n` : ""}
A proposta vale até ${dBR(c.prazo)}. Aceita a condição, enviamos o termo de acordo para assinatura eletrônica.

${c.assin}`}; }},
    notif:{nome:"Notificação extrajudicial", etapa:"notif", docx:true, f:c => ({assunto:`Notificação extrajudicial · ${c.devedor}`, corpo:
`NOTIFICAÇÃO EXTRAJUDICIAL

${C.dBR(hoje())}

NOTIFICADA: ${c.devedor}${c.devedorDoc ? `, inscrita no CNPJ/CPF sob o nº ${c.devedorDoc}` : ""}${c.dv.municipio ? `, ${c.dv.municipio}/${c.dv.uf || ""}` : ""}.

NOTIFICANTE: ${c.credor}${c.credorDoc ? `, inscrita no CNPJ sob o nº ${c.credorDoc}` : ""}, por sua gestora de cobrança KINSEY COLLECTIONS CONSULTING LTDA.

Prezados Senhores,

1. A Notificada é devedora da Notificante pelos títulos abaixo, vencidos e não pagos:

${c.doTit.map(x => linhaTit(x)).join("\n")}

2. O débito atualizado até ${dBR(c.r.base)} soma ${brl(c.totalGeral)}, conforme a memória de cálculo anexa (${c.r.ok ? c.r.indiceNome + "; " + c.r.jurosNome : "parâmetros do contrato"}${c.r.ok && c.r.p.multa ? `; multa de ${fmt(+c.r.p.multa, 2)}%` : ""}).

3. Fica a Notificada constituída em mora e convidada a regularizar o débito ou a apresentar proposta de pagamento no prazo de 5 (cinco) dias úteis, até ${dBR(c.prazo)}, pelos contatos abaixo.

4. Não havendo manifestação no prazo, a Notificante poderá adotar as medidas legais para a cobrança do crédito, inclusive o protesto dos títulos e a via judicial, por advogado constituído, com os acréscimos legais e contratuais.

5. Se o pagamento já tiver sido realizado, pedimos o envio do comprovante, para baixa imediata.

${c.assin}`})},
    acordo:{nome:"Termo de acordo e confissão de dívida", etapa:"acordo", docx:true, f:c => { const d = c.desc, v = c.totalGeral * (1 - d / 100), p = Math.max(1, c.parc); return {assunto:`Termo de acordo · ${c.devedor}`, corpo:
`TERMO DE ACORDO E CONFISSÃO DE DÍVIDA

CREDORA: ${c.credor}${c.credorDoc ? `, CNPJ ${c.credorDoc}` : ""}.
DEVEDORA: ${c.devedor}${c.devedorDoc ? `, CNPJ/CPF ${c.devedorDoc}` : ""}, neste ato por seu representante legal [nome, cargo e CPF].
INTERVENIENTE: KINSEY COLLECTIONS CONSULTING LTDA., gestora de cobrança da Credora.

CLÁUSULA 1ª – A DEVEDORA reconhece e confessa dever à CREDORA a quantia de ${brl(c.totalGeral)}, atualizada até ${dBR(c.r.base)}, relativa aos títulos:
${c.doTit.map(x => linhaTit(x)).join("\n")}

CLÁUSULA 2ª – As partes ajustam o pagamento de [${brl(v)}] em [${p}] parcela(s) mensal(is) de [R$ ____], vencendo a primeira em [__/__/____], por [boleto / transferência à conta da CREDORA].

CLÁUSULA 3ª – O atraso de qualquer parcela por mais de [10] dias acarreta o vencimento antecipado do saldo, com multa de [2%], juros de [1% ao mês] e correção monetária pelo [índice], restabelecido o valor integral confessado, abatidos os pagamentos.

CLÁUSULA 4ª – Quitado o acordo, a CREDORA dará plena quitação dos títulos e providenciará o cancelamento de protestos e restrições em até 5 (cinco) dias úteis.

CLÁUSULA 5ª – Este termo constitui título executivo extrajudicial (Código de Processo Civil, art. 784, III), assinado pelas partes e por duas testemunhas ou por assinatura eletrônica (art. 784, § 4º).

CLÁUSULA 6ª – Fica eleito o foro da comarca de [__________].

[Local e data]

______________________________          ______________________________
CREDORA                                  DEVEDORA

Testemunhas: 1. __________________   2. __________________`}; }},
    credor:{nome:"Relatório ao credor", f:c => { const T = C.titulos(c.op.id), rec = C.recs(c.op.id).reduce((a, x) => a + (+x.valor || 0), 0); return {assunto:`Kinsey Collections · andamento da carteira ${c.op.nome || ""}`, corpo:
`Prezados, ${c.credor},

Segue o andamento da carteira "${c.op.nome || ""}" em ${dBR(hoje())}:

• Títulos em gestão: ${T.length} (${brl(T.reduce((a, x) => a + (+x.valor || 0), 0))})
• Recuperado até agora: ${brl(rec)}${c.op.meta ? ` (${fmt(rec / c.op.meta * 100, 0)}% da meta inicial de ${brl(+c.op.meta)})` : ""}
• Por etapa: ${COL_REGUA.map(([k, n]) => [n, T.filter(x => (x.etapa || "analise") === k).length]).filter(x => x[1]).map(([n, q]) => `${n} (${q})`).join("; ")}

Devedor em destaque: ${c.devedor} · ${brl(c.totalGeral)} atualizados · etapa ${C.etapa(c.t.etapa)[1]}.

Ficamos à disposição para alinhar as condições de negociação.

${c.assin}`}; }},
    advogada:{nome:"Encaminhamento à advogada (fase judicial)", f:c => { const ctr = C.lista("ctr").find(x => x.titId === c.t.id || x.opId === c.op.id); return {assunto:`Encaminhamento judicial · ${c.devedor} · ${c.credor}`, corpo:
`Dra. ${c.rt.nome},

Encaminhamos para avaliação da medida judicial o caso abaixo, esgotada a fase extrajudicial:

Credor: ${c.credor}${c.credorDoc ? ` (CNPJ ${c.credorDoc})` : ""}
Devedor: ${c.devedor}${c.devedorDoc ? ` (${c.devedorDoc})` : ""}
Títulos:
${c.doTit.map(x => linhaTit(x)).join("\n")}
Débito atualizado em ${dBR(c.r.base)}: ${brl(c.totalGeral)}
Histórico da régua: ${(c.t.historico || []).map(h => `${dBR(h.em)} ${C.etapa(h.etapa)[1]}`).join("; ") || "—"}
${ctr ? `Análise do contrato: ${ctr.resumo?.via || ""} · ${ctr.resumo?.titulo || ""}` : "Contrato ainda não analisado no sistema."}

Documentos no dossiê: lastro, notificações e comprovantes de recebimento.
Necessário para a medida: procuração do credor diretamente à advogada, contrato de honorários próprio, título original ou cópia autenticada e memória de cálculo atualizada (anexa).

${c.assin}`}; }}
  };

  function gerar(t, tipo, base){ const c = ctx(t, base), m = MODELOS[tipo]; return {...m.f(c), c, m}; }
  function docx(g){
    const P = g.corpo.split(/\n/).map(l => ({t:l || " ", b:/^(NOTIFICAÇÃO|TERMO|CLÁUSULA|NOTIFICADA|NOTIFICANTE|CREDORA|DEVEDORA|INTERVENIENTE)/.test(l)}));
    const memo = g.c.r.ok ? ["", "MEMÓRIA DE CÁLCULO", ...KT_CALC.texto(g.c.r).split("\n")].map(l => ({t:l || " ", b:l === "MEMÓRIA DE CÁLCULO"})) : [];
    C.baixaDocx([...P, ...(g.m.etapa === "notif" ? memo : [])], {header:`Kinsey Collections · ${g.m.nome} · ${g.c.devedor}`, titulo:g.m.nome}, `${g.m.nome}_${g.c.devedor}`);
  }
  function abrirTitulo(t, tipo = "email1"){
    if (!t) return; let g = gerar(t, tipo);
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">${esc(g.c.credor)} · ${esc(g.c.devedor)}</div><h2>Comunicação de cobrança</h2></div></div>
      <div class="sheet-b" style="display:flex;flex-direction:column;gap:10px">
        <div class="kc-row"><select id="kcm-t" style="flex:1;min-width:220px">${Object.entries(MODELOS).map(([k, m]) => `<option value="${k}" ${k === tipo ? "selected" : ""}>${esc(m.nome)}</option>`).join("")}</select><label class="sub" for="kcm-b">Data-base</label><input id="kcm-b" type="date" value="${hoje()}"></div>
        <div class="fld"><label for="kcm-to">Para</label><input id="kcm-to" value="${esc(t.email || g.c.dv.email || "")}" placeholder="e-mail do devedor, do credor ou da advogada"></div>
        <div class="fld"><label for="kcm-s">Assunto</label><input id="kcm-s" value="${esc(g.assunto)}"></div>
        <div class="fld"><label for="kcm-c">Texto (editável)</label><textarea id="kcm-c" rows="16" style="font-family:Arial,sans-serif;font-size:13.5px;line-height:1.5">${esc(g.corpo)}</textarea></div>
        <div id="kcm-al"></div>
        <div class="kc-row"><button type="button" class="btn" id="kcm-cp">Copiar</button><button type="button" class="btn" id="kcm-w">Word (.docx)</button><button type="button" class="btn" id="kcm-x">Memória de cálculo (Excel)</button><span class="kc-sp"></span><button type="button" class="btn gold" id="kcm-go">Abrir no e-mail e registrar envio</button></div>
        <p class="sub" style="font-size:12px">O texto segue a política: cobrança firme e respeitosa, sem exposição, ameaça ou constrangimento (CDC, art. 42). A advogada responsável técnica valida a notificação e o termo de acordo antes do primeiro uso.</p></div>`);
    const alerta = () => { const v = confere($("#kcm-c").value + " " + $("#kcm-s").value); $("#kcm-al").innerHTML = v.length ? `<div class="banner" style="border-color:var(--bad)"><b>Revise antes de enviar:</b> expressões que podem configurar constrangimento ou ameaça na cobrança: ${esc(v.join(", "))}.</div>` : ""; return !v.length; };
    const refaz = () => { tipo = $("#kcm-t").value; g = gerar(C.byId(t.id) || t, tipo, $("#kcm-b").value || hoje()); $("#kcm-s").value = g.assunto; $("#kcm-c").value = g.corpo;
      if (tipo === "credor") $("#kcm-to").value = g.c.cr.email || ""; else if (tipo === "advogada") $("#kcm-to").value = g.c.rt.email || ""; alerta(); };
    $("#kcm-t").onchange = refaz; $("#kcm-b").onchange = refaz; $("#kcm-c").oninput = alerta; alerta();
    $("#kcm-cp").onclick = () => C.copia(`${$("#kcm-s").value}\n\n${$("#kcm-c").value}`);
    $("#kcm-w").onclick = () => docx({...g, corpo:$("#kcm-c").value});
    $("#kcm-x").onclick = () => g.c.r.ok ? C.baixaXlsx(KT_CALC.abasCalculo(g.c.r, `${g.c.devedor} · ${t.documento || ""}`), "calculo_" + g.c.devedor) : toast(g.c.r.erro);
    const precisa = () => APROVA.includes(tipo) && !souRT();
    const pinta = () => { $("#kcm-go").textContent = precisa() ? "Enviar para aprovação da responsável técnica" : "Abrir no e-mail e registrar envio"; };
    $("#kcm-t").addEventListener("change", pinta); pinta();
    const envia = async () => {
      const m = {tipo:"msg", titId:t.id, opId:t.opId, modelo:tipo, para:$("#kcm-to").value.trim(), assunto:$("#kcm-s").value, corpo:$("#kcm-c").value, valorBase:g.c.totalGeral, dataBase:g.c.r.base, autor:Store.me?.email || ""};
      if (precisa()){ await C.grava(C.novoId("msg"), {...m, status:"aprovacao"}); toast("Enviado para aprovação"); close(); return; }
      await registraEnvio(m); await C.grava(C.novoId("msg"), {...m, status:"enviado", enviadoEm:nowISO(), ...(APROVA.includes(tipo) ? {aprovadoPor:Store.me?.email || "", aprovadoEm:nowISO()} : {})});
      toast("Envio registrado no histórico"); close(); };
    $("#kcm-go").onclick = () => alerta() ? envia() : confirmBox("Há expressões a revisar no texto. Enviar mesmo assim?", "Enviar", envia);
  }

  /* aba: modelos e histórico de envios */
  function render(host){
    const TODAS = C.lista("msg").sort((a, b) => String(b.criadoEm).localeCompare(a.criadoEm)), M = TODAS.filter(m => !m.status || m.status === "enviado").slice(0, 60), T = C.titulos().filter(t => C.saldo(t) > 0);
    const CTRL = TODAS.filter(m => ["aprovacao", "aprovada", "devolvida"].includes(m.status)), rt = souRT();
    host.innerHTML = `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="head" style="margin:0"><div><div class="eyebrow">Recuperação · comunicações</div><h3>E-mails, notificações e acordos</h3><p class="sub" style="margin:2px 0 0">Escolha o título: o texto sai com os valores atualizados, a memória de cálculo e a assinatura da Kinsey Collections com a advogada responsável.</p></div></div>
        <div class="kc-row"><select id="kcm-sel" style="flex:1;min-width:240px"><option value="">Escolha o título</option>${T.map(t => `<option value="${t.id}">${esc(t.devedorNome || "")} · ${esc(t.documento || "")} · ${brl(C.saldo(t))}</option>`).join("")}</select>
          <select id="kcm-mod">${Object.entries(MODELOS).map(([k, m]) => `<option value="${k}">${esc(m.nome)}</option>`).join("")}</select><button type="button" class="btn gold" id="kcm-ab">Gerar</button></div></div>
      <div class="card" style="display:flex;flex-direction:column;gap:8px"><div class="eyebrow">Controle de envios · notificações, acordos e encaminhamentos judiciais</div>
        ${CTRL.length ? `<div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Data</th><th>Modelo</th><th>Devedor</th><th>Preparado por</th><th>Situação</th><th></th></tr></thead><tbody>${CTRL.map(m => `<tr><td>${dt(m.criadoEm)}</td><td>${esc(MODELOS[m.modelo]?.nome || m.modelo)}</td><td>${esc(C.byId(m.titId)?.devedorNome || "")}</td><td>${esc(m.autor || "")}</td>
          <td><span class="kc-tag ${m.status === "aprovada" ? "verde" : m.status === "devolvida" ? "verm" : ""}">${m.status === "aprovacao" ? "Aguardando aprovação" : m.status === "aprovada" ? "Aprovada" : "Devolvida"}</span></td>
          <td style="white-space:nowrap"><button type="button" class="btn ghost" data-ver="${m.id}">Ver</button>${m.status === "aprovacao" && rt ? `<button type="button" class="btn ghost" data-dev="${m.id}">Devolver</button><button type="button" class="btn gold" data-apr="${m.id}">Aprovar</button>` : ""}${m.status === "aprovada" ? `<button type="button" class="btn gold" data-env="${m.id}">Abrir no e-mail e registrar envio</button>` : ""}</td></tr>`).join("")}</tbody></table></div>` : `<p class="sub">Nada aguardando aprovação. E-mails de contato saem direto; notificação extrajudicial, termo de acordo e encaminhamento judicial passam pela responsável técnica.</p>`}</div>
      <div class="card" style="display:flex;flex-direction:column;gap:8px"><div class="eyebrow">Últimos envios registrados</div>
        ${M.length ? `<div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Data</th><th>Modelo</th><th>Devedor</th><th>Para</th><th class="n">Valor</th></tr></thead><tbody>${M.map(m => `<tr data-k="${m.id}"><td>${dt(m.criadoEm)}</td><td>${esc(MODELOS[m.modelo]?.nome || m.modelo)}</td><td>${esc(C.byId(m.titId)?.devedorNome || "")}</td><td>${esc(m.para || "")}</td><td class="n">${brl(+m.valorBase)}</td></tr>`).join("")}</tbody></table></div>` : `<p class="sub">Nenhum envio registrado.</p>`}</div>`;
    const ver = m => sheet(`<div class="sheet-h"><div><div class="eyebrow">${dt(m.criadoEm)} · ${esc(m.para || "")}</div><h2>${esc(m.assunto || "")}</h2></div></div><div class="sheet-b"><div class="kc-pre">${esc(m.corpo || "")}</div>${m.obsRT ? `<div class="banner">Devolvida: ${esc(m.obsRT)}</div>` : ""}</div>`);
    $$("[data-ver]", host).forEach(b => b.onclick = () => ver(C.byId(b.dataset.ver)));
    $$("[data-apr]", host).forEach(b => b.onclick = async () => { await C.altera(b.dataset.apr, {status:"aprovada", aprovadoPor:Store.me?.email || "", aprovadoEm:nowISO()}); toast("Aprovada"); });
    $$("[data-dev]", host).forEach(b => b.onclick = () => confirmBox("Devolver ao analista para ajuste do texto?", "Devolver", async () => { await C.altera(b.dataset.dev, {status:"devolvida", devolvidoPor:Store.me?.email || "", devolvidoEm:nowISO()}); toast("Devolvida"); }));
    $$("[data-env]", host).forEach(b => b.onclick = async () => { const m = C.byId(b.dataset.env); await registraEnvio(m); await C.altera(m.id, {status:"enviado", enviadoEm:nowISO()}); toast("Envio registrado no histórico"); });
    $("#kcm-ab").onclick = () => { const t = C.byId($("#kcm-sel").value); if (!t){ toast("Escolha o título"); return; } abrirTitulo(t, $("#kcm-mod").value); };
    $$("[data-k]", host).forEach(r => r.onclick = () => { const m = C.byId(r.dataset.k); sheet(`<div class="sheet-h"><div><div class="eyebrow">${dt(m.criadoEm)} · ${esc(m.para || "")}</div><h2>${esc(m.assunto || "")}</h2></div></div><div class="sheet-b"><div class="kc-pre">${esc(m.corpo || "")}</div></div>`); });
  }
  C.aba("carteiras", "comunicacoes", "Comunicações", render, 60);
  window.KT_MSG = {abrirTitulo, gerar, MODELOS, confere, ctx};
})();
