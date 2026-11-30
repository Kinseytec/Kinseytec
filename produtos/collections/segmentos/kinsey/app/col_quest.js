/* ================= KINSEY COLLECTIONS · QUESTIONAMENTOS =================
   Base de questionamentos por destinatário (credor, devedor, advogada, cedente ou FIDC), editável pelo gestor, e envio
   controlado: o analista monta o questionamento com as perguntas escolhidas e o prazo; questionamentos ao devedor e à
   advogada passam pela aprovação da responsável técnica; depois de aprovado, abre no e-mail e fica registrado; as
   respostas são lançadas por pergunta e alimentam a análise da carteira. Prazos vencidos aparecem em destaque. */
if (window.KT_COL) (() => {
  const C = KT_COL, {dBR, hoje} = C;
  const DEST = [["credor", "Credor / cliente"], ["devedor", "Devedor"], ["advogada", "Advogada responsável"], ["cedente", "Cedente, gestora ou FIDC"]];
  const APROVA = ["devedor", "advogada"];   /* nível de controle: estes passam pela responsável técnica */
  const BASE = {
    credor:[["Diagnóstico da carteira", ["Qual a relação completa dos títulos em aberto (devedor, CNPJ, documento, emissão, vencimento e valor)?", "Os títulos têm lastro (notas fiscais, duplicatas, contratos, comprovantes de entrega ou relatórios de consumo)? Onde estão?", "Algum título já foi cobrado por outra empresa ou escritório? Há mandato vigente?", "Houve pagamentos parciais, devoluções, glosas ou acordos não registrados?", "Quais garantias existem (aval, fiança, cessão fiduciária, alienação fiduciária)?"]],
      ["Condições de negociação", ["Qual o desconto máximo autorizado à vista e no parcelamento?", "Qual o número máximo de parcelas e a entrada mínima?", "Autoriza protesto dos títulos e negativação?", "Autoriza a via judicial a partir de qual valor ou prazo?"]],
      ["Relacionamento com os devedores", ["Algum devedor é estratégico e exige tratamento especial (cliente ativo, contrato em vigor)?", "Quem é o contato do financeiro de cada devedor, se conhecido?"]]],
    devedor:[["Reconhecimento do débito", ["Os valores em aberto relacionados estão de acordo com os seus registros?", "Algum título foi pago? Pedimos o comprovante para baixa imediata.", "Há divergência sobre algum título (entrega, consumo, devolução, qualidade)? Qual e com que documento?"]],
      ["Proposta de pagamento", ["Qual a proposta de pagamento da empresa (valor, entrada e número de parcelas)?", "Quem é o responsável pela decisão e qual o melhor contato?", "Há previsão de recebimentos que permitam o pagamento (contratos, faturas a receber)?"]]],
    advogada:[["Informações para a medida judicial", ["Qual a via recomendada (execução, monitória, cobrança ou habilitação) e por quê?", "Quais documentos faltam para o ajuizamento?", "Há risco de prescrição a tratar com urgência?", "Recomenda tutela de urgência, arresto ou pesquisa de bens prévia?", "Qual a estimativa de custas e o prazo esperado?"]]],
    cedente:[["Cessão e lastro", ["Os créditos foram cedidos ao fundo? Qual a data e o instrumento de cessão?", "Os devedores foram notificados da cessão (Código Civil, art. 290)?", "Onde está a guarda do lastro (custodiante) e como obter cópia?", "A cobrança pela Kinsey está prevista na política de cobrança da classe e contratada pelo gestor?", "Os recebimentos devem ir para qual conta do fundo?"]]]
  };
  const base = () => S.config?.col_quest?.base || BASE;
  const ST = [["rascunho", "Rascunho"], ["aprovacao", "Aguardando aprovação"], ["aprovado", "Aprovado"], ["enviado", "Enviado"], ["respondido", "Respondido"], ["cancelado", "Cancelado"]];
  const souRT = () => { const e = (Store.me?.email || "").toLowerCase(); return !Store.db || C.souGestor() || C.equipe().some(p => p.papel === "rt" && p.email && p.email.toLowerCase() === e); };
  const prazoUteis = (n, d = hoje()) => { let k = 0, x = d; while (k < n){ x = C.addDias(x, 1); if (C.util(x)) k++; } return x; };
  C.souRT = souRT;

  function render(host){
    const L = C.lista("qenv").sort((a, b) => String(b.criadoEm).localeCompare(a.criadoEm)), f = S.kcQf || "abertos";
    const V = L.filter(q => f === "todos" || (f === "abertos" ? !["respondido", "cancelado"].includes(q.status) : q.status === f));
    const pend = L.filter(q => q.status === "aprovacao").length, venc = L.filter(q => q.status === "enviado" && q.prazo && q.prazo < hoje()).length;
    host.innerHTML = `<div class="card" style="display:flex;flex-direction:column;gap:12px"><div class="head" style="margin:0"><div><div class="eyebrow">Recuperação · questionamentos</div><h3>Envio de questionamentos</h3><p class="sub" style="margin:2px 0 0">Monte o questionamento a partir da base, com prazo de resposta. Questionamentos ao devedor e à advogada passam pela aprovação da responsável técnica antes do envio.</p></div>
        <div class="kc-row"><button type="button" class="btn" id="kq-b">Base de questionamentos</button>${C.ed() ? `<button type="button" class="btn gold" id="kq-n">Novo questionamento</button>` : ""}</div></div>
      <div class="kc-kpis"><div class="kc-kpi"><span>Em aberto</span><b>${L.filter(q => !["respondido", "cancelado"].includes(q.status)).length}</b></div><div class="kc-kpi"><span>Aguardando aprovação</span><b class="g">${pend}</b></div><div class="kc-kpi"><span>Prazo vencido</span><b>${venc}</b></div><div class="kc-kpi"><span>Respondidos</span><b>${L.filter(q => q.status === "respondido").length}</b></div></div>
      <div class="kc-row"><select id="kq-f">${[["abertos", "Em aberto"], ...ST, ["todos", "Todos"]].map(([k, l]) => `<option value="${k}" ${f === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
      ${V.length ? `<div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Data</th><th>Destinatário</th><th>Assunto</th><th class="n">Perguntas</th><th>Prazo</th><th>Situação</th></tr></thead><tbody>${V.map(q => `<tr data-k="${q.id}"><td>${dBR(q.criadoEm)}</td><td>${esc((DEST.find(d => d[0] === q.dest) || [, ""])[1])}<br><span class="sub" style="font-size:12px">${esc(q.nome || "")}</span></td><td>${esc(q.assunto || "")}</td><td class="n">${(q.perguntas || []).length}</td><td>${q.prazo ? (q.status === "enviado" && q.prazo < hoje() ? `<span class="kc-tag verm">${dBR(q.prazo)}</span>` : dBR(q.prazo)) : "—"}</td><td><span class="kc-tag ${q.status === "aprovacao" ? "" : q.status === "respondido" ? "verde" : "azul"}">${esc((ST.find(s => s[0] === q.status) || ST[0])[1])}</span></td></tr>`).join("")}</tbody></table></div>` : `<p class="sub">Nenhum questionamento nesta seleção.</p>`}</div>`;
    $("#kq-f").onchange = e => { S.kcQf = e.target.value; render(host); };
    $("#kq-b").onclick = editarBase; if ($("#kq-n")) $("#kq-n").onclick = () => montar({});
    $$("[data-k]", host).forEach(r => r.onclick = () => montar(C.byId(r.dataset.k)));
  }
  function alvos(dest){
    if (dest === "credor" || dest === "cedente") return C.credores().map(s => [s.id, s.nome, s.email || ""]);
    if (dest === "devedor") return C.devedores().map(s => [s.id, s.nome, (C.titulos().find(t => t.devedorId === s.id && t.email) || {}).email || ""]);
    return [[C.equipe().find(p => p.papel === "rt")?.id || "rt", C.RT().nome, C.RT().email || ""]];
  }
  function montar(q){
    const novo = !q.id; q = {dest:"credor", prazoDias:5, perguntas:[], status:"rascunho", ...q};
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">Questionamento · ${esc((ST.find(s => s[0] === q.status) || ST[0])[1])}</div><h2>${novo ? "Novo questionamento" : esc(q.assunto || "Questionamento")}</h2></div></div>
      <div class="sheet-b" style="display:flex;flex-direction:column;gap:10px"><div class="form">
        <div class="fld"><label for="kqm-d">Destinatário</label><select id="kqm-d" ${novo ? "" : "disabled"}>${DEST.map(([k, l]) => `<option value="${k}" ${q.dest === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
        <div class="fld"><label for="kqm-a">Empresa ou pessoa</label><select id="kqm-a"></select></div>
        <div class="fld"><label for="kqm-e">E-mail</label><input id="kqm-e" value="${esc(q.email || "")}"></div><div class="fld"><label for="kqm-p">Prazo de resposta (dias úteis)</label><input id="kqm-p" inputmode="numeric" value="${q.prazoDias}"></div>
        <div class="fld full"><label for="kqm-s">Assunto</label><input id="kqm-s" value="${esc(q.assunto || "")}"></div></div>
        <div id="kqm-q" style="display:flex;flex-direction:column;gap:6px"></div>
        <div class="fld"><label for="kqm-x">Pergunta adicional (opcional)</label><input id="kqm-x" placeholder="Escreva e toque em Incluir"></div><div><button type="button" class="btn ghost" id="kqm-xa">Incluir pergunta</button></div>
        <div id="kqm-r"></div>
        <div class="kc-row" id="kqm-acts"></div></div>`);
    const extra = [...(q.perguntas || []).filter(p => !Object.values(base()).flat().some(([, L]) => L.includes(p)))];
    const lista = () => { const d = $("#kqm-d").value, A = alvos(d); $("#kqm-a").innerHTML = A.map(([id, n, e]) => `<option value="${id}" data-e="${esc(e)}" ${q.alvoId === id ? "selected" : ""}>${esc(n)}</option>`).join("");
      if (!$("#kqm-e").value) $("#kqm-e").value = $("#kqm-a").selectedOptions[0]?.dataset.e || "";
      $("#kqm-q").innerHTML = (base()[d] || []).map(([g, L]) => `<div class="eyebrow" style="margin-top:6px">${esc(g)}</div>${L.map(p => `<label class="check"><input type="checkbox" data-qp value="${esc(p)}" ${(q.perguntas || []).includes(p) ? "checked" : ""}> ${esc(p)}</label>`).join("")}`).join("") + extra.map(p => `<label class="check"><input type="checkbox" data-qp value="${esc(p)}" checked> ${esc(p)}</label>`).join("");
      if (!$("#kqm-s").value) $("#kqm-s").value = {credor:"Informações sobre a carteira de recebíveis", devedor:"Valores em aberto · confirmação e proposta", advogada:"Informações para a medida judicial", cedente:"Cessão, lastro e cobrança dos créditos"}[d]; };
    $("#kqm-d").onchange = () => { q.dest = $("#kqm-d").value; $("#kqm-e").value = ""; $("#kqm-s").value = ""; lista(); acoes(); }; $("#kqm-a").onchange = () => { $("#kqm-e").value = $("#kqm-a").selectedOptions[0]?.dataset.e || ""; };
    $("#kqm-xa").onclick = () => { const t = $("#kqm-x").value.trim(); if (!t) return; extra.push(t); q.perguntas = [...ler().perguntas, t]; $("#kqm-x").value = ""; lista(); };
    const ler = () => ({...q, dest:$("#kqm-d").value, alvoId:$("#kqm-a").value, nome:$("#kqm-a").selectedOptions[0]?.textContent || "", email:$("#kqm-e").value.trim(), prazoDias:parseInt($("#kqm-p").value) || 5, assunto:$("#kqm-s").value.trim(), perguntas:$$("[data-qp]").filter(x => x.checked).map(x => x.value)});
    const texto = x => { const rt = C.RT(), an = C.equipe().find(p => p.papel === "prof") || {}, pz = x.prazo || prazoUteis(x.prazoDias);
      return `Prezados${x.nome ? ", " + x.nome : ""},\n\n${x.dest === "devedor" ? "Para seguirmos com a regularização dos valores em aberto, pedimos a gentileza de responder às perguntas abaixo" : x.dest === "advogada" ? "Para a avaliação da medida judicial, pedimos sua orientação sobre os pontos abaixo" : "Para o diagnóstico e a cobrança da carteira, pedimos as informações abaixo"} até ${dBR(pz)}:\n\n${x.perguntas.map((p, i) => `${i + 1}. ${p}`).join("\n")}\n\nFicamos à disposição para qualquer esclarecimento.\n\nAtenciosamente,\n\n${an.nome || "Equipe de Recuperação de Créditos"}\nKinsey Collections · Recuperação de Créditos / Direitos Creditórios\nResponsável técnica: ${rt.nome}`; };
    const grava = async (patch = {}) => { const x = {...ler(), ...patch, tipo:"qenv"}; if (!x.perguntas.length){ toast("Escolha ao menos uma pergunta"); return null; } const id = q.id || C.novoId("qenv"); delete x.id;
      if (q.id) await C.altera(id, x); else await C.grava(id, x); q = {...x, id}; return q; };
    const acoes = () => { const st = q.status, ap = APROVA.includes(q.dest), A = [];
      if (["rascunho", "aprovado"].includes(st) || (st === "rascunho" && !ap)) A.push(`<button type="button" class="btn" id="kqa-w">Word</button>`);
      if (st === "rascunho") A.push(ap ? `<button type="button" class="btn gold" id="kqa-ap">Enviar para aprovação</button>` : `<button type="button" class="btn gold" id="kqa-en">Abrir no e-mail e registrar envio</button>`);
      if (st === "aprovacao" && souRT()) A.push(`<button type="button" class="btn ghost" id="kqa-dv">Devolver ao analista</button><button type="button" class="btn gold" id="kqa-ok">Aprovar</button>`);
      if (st === "aprovacao" && !souRT()) A.push(`<span class="sub">Aguardando a responsável técnica.</span>`);
      if (st === "aprovado") A.push(`<button type="button" class="btn gold" id="kqa-en">Abrir no e-mail e registrar envio</button>`);
      if (st === "enviado") A.push(`<button type="button" class="btn gold" id="kqa-rs">Registrar respostas</button>`);
      if (!["respondido", "cancelado"].includes(st) && q.id) A.push(`<span class="kc-sp"></span><button type="button" class="btn ghost" id="kqa-cx">Cancelar</button>`);
      $("#kqm-acts").innerHTML = (st === "rascunho" ? `<button type="button" class="btn" id="kqa-sv">Gravar rascunho</button>` : "") + A.join("");
      const on = (id, f) => { const b = $("#" + id); if (b) b.onclick = f; };
      on("kqa-sv", async () => { if (await grava()) toast("Rascunho gravado"); });
      on("kqa-w", async () => { const x = q.id ? q : ler(); C.baixaDocx(texto(x).split("\n").map(l => ({t:l || " "})), {header:`Kinsey Collections · questionamento · ${x.nome || ""}`, titulo:x.assunto}, "questionamento_" + (x.nome || "")); });
      on("kqa-ap", async () => { if (await grava({status:"aprovacao", hist:[...(q.hist || []), {em:nowISO(), por:Store.me?.email || "", acao:"enviado para aprovação"}]})){ toast("Enviado para aprovação"); close(); } });
      on("kqa-ok", async () => { await C.altera(q.id, {status:"aprovado", aprovadoEm:nowISO(), aprovadoPor:Store.me?.email || "", hist:[...(q.hist || []), {em:nowISO(), por:Store.me?.email || "", acao:"aprovado"}]}); toast("Aprovado"); close(); });
      on("kqa-dv", async () => { await C.altera(q.id, {status:"rascunho", hist:[...(q.hist || []), {em:nowISO(), por:Store.me?.email || "", acao:"devolvido"}]}); toast("Devolvido ao analista"); close(); });
      on("kqa-en", async () => { const x = await grava({status:"enviado", prazo:prazoUteis(ler().prazoDias), enviadoEm:nowISO(), hist:[...(q.hist || []), {em:nowISO(), por:Store.me?.email || "", acao:"enviado"}]}); if (!x) return;
        const a = document.createElement("a"); a.href = `mailto:${encodeURIComponent(x.email)}?subject=${encodeURIComponent(x.assunto)}&body=${encodeURIComponent(texto(x).slice(0, 1800))}`; a.click(); toast("Envio registrado"); close(); });
      on("kqa-rs", () => { $("#kqm-r").innerHTML = `<div class="eyebrow">Respostas</div>${q.perguntas.map((p, i) => `<div class="fld"><label for="kqr-${i}">${i + 1}. ${esc(p)}</label><textarea id="kqr-${i}" rows="2">${esc(q.respostas?.[i] || "")}</textarea></div>`).join("")}<button type="button" class="btn gold" id="kqr-s">Gravar respostas</button>`;
        $("#kqr-s").onclick = async () => { await C.altera(q.id, {status:"respondido", respondidoEm:nowISO(), respostas:q.perguntas.map((_, i) => $("#kqr-" + i).value.trim()), hist:[...(q.hist || []), {em:nowISO(), por:Store.me?.email || "", acao:"respostas registradas"}]}); toast("Respostas gravadas"); close(); }; });
      on("kqa-cx", async () => { await C.altera(q.id, {status:"cancelado"}); toast("Cancelado"); close(); }); };
    lista(); acoes();
    if (!novo && q.status !== "rascunho") $$("#kqm-q input, #kqm-e, #kqm-s, #kqm-p, #kqm-a").forEach(i => i.disabled = true);
    if (q.respostas?.length) $("#kqm-r").innerHTML = `<div class="eyebrow">Respostas (${dBR(q.respondidoEm)})</div>${q.perguntas.map((p, i) => `<p style="font-size:13px"><b>${i + 1}. ${esc(p)}</b><br>${esc(q.respostas[i] || "—")}</p>`).join("")}`;
  }
  function editarBase(){
    const B = base(), ok = C.ed() && C.souGestor(), txt = DEST.map(([k, l]) => `# ${k}\n` + (B[k] || []).map(([g, L]) => `## ${g}\n${L.join("\n")}`).join("\n")).join("\n\n");
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">Questionamentos</div><h2>Base de questionamentos</h2></div></div><div class="sheet-b" style="display:flex;flex-direction:column;gap:10px">
      <p class="sub">Destinatário em "# credor", "# devedor", "# advogada" ou "# cedente"; grupo em "## "; uma pergunta por linha.</p><textarea id="kqb-t" rows="24" style="width:100%;font-size:13px" ${ok ? "" : "readonly"}>${esc(txt)}</textarea>
      ${ok ? `<div class="kc-row"><button type="button" class="btn ghost" id="kqb-r">Voltar à base padrão</button><span class="kc-sp"></span><button type="button" class="btn gold" id="kqb-s">Gravar base</button></div>` : `<p class="sub">Só o gestor altera a base.</p>`}</div>`);
    if (!ok) return;
    $("#kqb-s").onclick = async () => { const out = {}; let d = null, g = null; $("#kqb-t").value.split(/\n/).forEach(l => { l = l.trim(); if (!l) return; if (/^# /.test(l)){ d = l.slice(2).trim(); out[d] = []; g = null; } else if (/^## /.test(l)){ g = [l.slice(3).trim(), []]; if (d) out[d].push(g); } else if (d){ if (!g){ g = ["Perguntas", []]; out[d].push(g); } g[1].push(l); } });
      await save(Store.set("config", "col_quest", {base:out, em:nowISO(), por:Store.me?.email || ""})); close(); toast("Base gravada"); };
    $("#kqb-r").onclick = async () => { await save(Store.set("config", "col_quest", {base:null, em:nowISO()})); close(); toast("Base padrão restaurada"); };
  }
  C.aba("carteiras", "questionamentos", "Questionamentos", render, 55);
  window.KT_QUEST = {montar, BASE};
})();
