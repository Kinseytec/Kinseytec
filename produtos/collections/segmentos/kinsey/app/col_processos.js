/* ================= KINSEY COLLECTIONS · LEITURA DE PROCESSOS =================
   Importa a consulta processual ou a íntegra (PDF com texto, Word ou texto colado do e-SAJ, PJe, eproc) e monta a
   leitura resumida: número CNJ e tribunal, classe, partes, valor da causa, vara, últimas movimentações e a fase
   (citação, penhora, bloqueios, sentença, trânsito em julgado, acordo, suspensão; na recuperação judicial: edital,
   administrador judicial, assembleia, plano, quadro geral de credores).
   Gera para a advogada responsável o que falta e os próximos passos, alertas de prazo (habilitação em 15 dias do
   edital, impugnação em 10 dias da segunda lista, prescrição intercorrente) e os e-mails de encaminhamento. */
if (window.KT_COL) (() => {
  const C = KT_COL, {brl, dBR, hoje, nrm, valor, data} = C;
  const TJ = {"8.26":"TJSP", "8.19":"TJRJ", "8.13":"TJMG", "8.16":"TJPR", "8.24":"TJSC", "8.21":"TJRS", "8.05":"TJBA", "8.09":"TJGO", "8.07":"TJDFT", "8.04":"TJAM", "8.06":"TJCE", "8.17":"TJPE", "8.08":"TJES", "8.11":"TJMT", "8.12":"TJMS", "8.14":"TJPA"};
  const EVENTOS = [["citacao_neg", "Citação negativa", /cita[cç][aã]o (negativa|frustrada)|n[aã]o (foi )?localizad/], ["citacao", "Citação", /citad[oa]|cita[cç][aã]o (positiva|efetivada|realizada)|mandado de cita[cç][aã]o cumprido/], ["penhora", "Penhora", /penhora/], ["bloqueio", "Bloqueio de valores (Sisbajud)", /sisbajud|bacenjud|bloqueio de valores/], ["renajud", "Restrição de veículos (Renajud)", /renajud/],
    ["embargos", "Embargos ou impugnação", /embargos|impugna[cç][aã]o/], ["sentenca", "Sentença", /senten[cç]a/], ["transito", "Trânsito em julgado", /tr[aâ]nsito em julgado|transitou/], ["acordo", "Acordo", /acordo|homologa[cç][aã]o do acordo|transa[cç][aã]o/], ["suspenso", "Suspensão (art. 921)", /suspens[aã]o|art\.? ?921|sobrestad/], ["arquivado", "Arquivamento", /arquiv/],
    ["rj_deferida", "Processamento da RJ deferido", /deferid[oa] o processamento|processamento da recupera/], ["edital", "Edital de credores", /edital|art\.? ?52|art\.? ?7/], ["aj", "Administrador judicial", /administrador(a)? judicial/], ["agc", "Assembleia de credores", /assembl[eé]ia/], ["plano", "Plano de recuperação", /plano de recupera/], ["homolog_plano", "Plano homologado", /homolog\w* (o )?plano|concess[aã]o da recupera/], ["qgc", "Quadro geral de credores", /quadro geral/], ["falencia", "Falência", /fal[eê]ncia|convola/]];
  function analisa(texto){
    const raw = String(texto), t = nrm(raw), lin = raw.split(/\n/).map(l => l.trim()).filter(Boolean);
    const cnj = (raw.match(/\d{7}-\d{2}\.\d{4}\.\d\.\d{2}\.\d{4}/) || [])[0] || "", trib = cnj ? (TJ[cnj.slice(16, 20)] || (cnj[16] === "5" ? "Justiça do Trabalho" : cnj[16] === "4" ? "Justiça Federal" : "Tribunal " + cnj.slice(16, 20))) : "";
    const campo = re => { for (const l of lin){ const m = l.match(re); if (m) return m[m.length - 1].trim(); } return ""; };
    const classe = campo(/^classe\s*:?\s*(.+)$/i) || ((t.match(/(execu[cç][aã]o de t[ií]tulo extrajudicial|cumprimento de senten[cç]a|a[cç][aã]o monit[oó]ria|monit[oó]ria|procedimento comum|recupera[cç][aã]o judicial|fal[eê]ncia|habilita[cç][aã]o de cr[eé]dito|embargos [aà] execu[cç][aã]o)/) || [])[1] || "");
    const papeis = [["Exequente", /^(exequente|exeqte)\s*:?\s*(.+)$/i], ["Executado", /^(executad[oa]|exectd[oa])\s*:?\s*(.+)$/i], ["Autor", /^(autor[a]?|requerente|reqte)\s*:?\s*(.+)$/i], ["Réu", /^(r[eé]u|r[eé]|requerid[oa]|reqd[oa])\s*:?\s*(.+)$/i], ["Recuperanda", /^(recuperand[oa]s?)\s*:?\s*(.+)$/i], ["Administrador judicial", /^(administrador(a)? judicial)\s*:?\s*(.+)$/i], ["Advogado", /^(advogad[oa]|adv)\s*:?\s*(.+)$/i]];
    const partes = []; lin.forEach(l => papeis.forEach(([p, re]) => { const m = l.match(re); if (m) partes.push([p, m[m.length - 1].replace(/\s+/g, " ").slice(0, 120)]); }));
    const vCausa = valor(campo(/valor da (a[cç][aã]o|causa)\s*:?\s*(R\$\s?[\d.,]+)/i));
    const vara = campo(/^(vara|[oó]rg[aã]o julgador|ju[ií]zo)\s*:?\s*(.+)$/i), juiz = campo(/^(juiz|ju[ií]za|magistrad[oa])\s*:?\s*(.+)$/i), foro = campo(/^(foro|comarca)\s*:?\s*(.+)$/i), dist = data(campo(/distribui[cç][aã]o\s*:?\s*(\d{1,2}\/\d{1,2}\/\d{4})/i));
    const movs = []; lin.forEach((l, i) => { const m = l.match(/^(\d{1,2}\/\d{1,2}\/\d{4})\s*[-–:]?\s*(.*)$/); if (m){ let tx = m[2]; if (tx.length < 12 && lin[i + 1] && !/^\d{1,2}\/\d{1,2}\/\d{4}/.test(lin[i + 1])) tx += " " + lin[i + 1]; movs.push({d:data(m[1]), t:tx.slice(0, 220)}); } });
    movs.sort((a, b) => b.d.localeCompare(a.d));
    const ev = EVENTOS.filter(([, , re]) => movs.some(m => re.test(nrm(m.t))) || re.test(t)).map(([k, n, re]) => ({k, n, d:(movs.find(m => re.test(nrm(m.t))) || {}).d || ""}));
    const tem = k => ev.some(e => e.k === k), ehRJ = /recupera[cç][aã]o judicial|fal[eê]ncia/.test(nrm(classe)) || tem("rj_deferida");
    const ultima = movs[0]?.d || "", parado = ultima ? C.dias(ultima, hoje()) : null;
    const fase = ehRJ ? (tem("falencia") ? "Falência" : tem("qgc") ? "Quadro geral de credores" : tem("homolog_plano") ? "Plano homologado · cumprimento" : tem("agc") ? "Assembleia de credores" : tem("plano") ? "Plano apresentado" : tem("edital") ? "Fase de habilitações" : "Processamento deferido")
      : tem("arquivado") ? "Arquivado" : tem("acordo") ? "Acordo" : tem("suspenso") ? "Suspenso (sem bens)" : tem("transito") ? "Trânsito em julgado · cumprimento" : tem("sentenca") ? "Sentenciado" : tem("penhora") || tem("bloqueio") ? "Constrição de bens" : tem("embargos") ? "Embargos / impugnação" : tem("citacao") ? "Citado" : tem("citacao_neg") ? "Citação frustrada" : "Inicial / citação pendente";
    const falta = [], passos = [], alertas = [];
    if (!cnj) falta.push("Número do processo no padrão CNJ");
    if (!partes.length) falta.push("Partes do processo (credor e devedor)");
    if (!vCausa) falta.push("Valor da causa ou do crédito habilitado");
    falta.push("Procuração do credor diretamente à advogada e contrato de honorários próprio", "Memória de cálculo atualizada até a data do protocolo");
    if (ehRJ){
      falta.push("Classe do crédito (trabalhista, garantia real, quirografário, ME/EPP) e valor constante da relação de credores", "Cópia do plano de recuperação e da decisão de homologação, se houver");
      passos.push(tem("edital") && !tem("qgc") ? "Conferir o crédito na relação do administrador judicial; divergência ou habilitação em 15 dias do edital (Lei 11.101/2005, art. 7º, § 1º); impugnação em 10 dias da segunda lista (art. 8º)" : "Acompanhar o pagamento conforme o plano e registrar cada recebimento na carteira",
        "Avaliar voto na assembleia e as condições do plano (deságio, carência, prazo)", "Verificar garantias e coobrigados fora da recuperação (aval, fiança) para cobrança em paralelo");
      if (tem("edital") && !tem("qgc")) alertas.push("Fase de habilitações: confira imediatamente os prazos contados da publicação do edital.");
    } else {
      if (tem("citacao_neg")) passos.push("Pesquisar novo endereço (Infojud, Receita, Junta) e pedir nova citação ou citação por edital");
      if (!tem("citacao") && !tem("citacao_neg")) passos.push("Acompanhar a citação e, se frustrada, pedir pesquisa de endereços");
      if (tem("citacao") && !tem("penhora") && !tem("bloqueio") && !tem("acordo")) passos.push("Pedir bloqueio de valores (Sisbajud), Renajud e penhora de recebíveis e faturamento", "Propor acordo extrajudicial em paralelo, com a Kinsey Collections");
      if (tem("embargos")) passos.push("Preparar a resposta aos embargos ou à impugnação e conferir o cálculo questionado");
      if (tem("sentenca") && !tem("transito")) passos.push("Acompanhar recursos e o trânsito em julgado");
      if (tem("transito")) passos.push("Iniciar o cumprimento de sentença com o cálculo atualizado (CPC, art. 523: multa e honorários de 10%)");
      if (tem("suspenso")) alertas.push("Processo suspenso por falta de bens: corre a prescrição intercorrente após 1 ano de suspensão (CPC, art. 921, §§ 1º e 4º). Diligenciar bens.");
      if (parado != null && parado > 180) alertas.push(`Sem movimentação há ${parado} dias: pedir impulso ou diligência.`);
    }
    return {cnj, trib, classe, partes, vCausa, vara, juiz, foro, dist, movs:movs.slice(0, 15), ev, fase, ehRJ, ultima, parado, falta, passos, alertas};
  }
  function resumoTxt(a, x = {}){
    return [`LEITURA RESUMIDA DO PROCESSO ${a.cnj || ""}`.trim(), `${a.trib ? a.trib + " · " : ""}${a.classe || "classe não identificada"}${a.vara ? " · " + a.vara : ""}${a.foro ? " · " + a.foro : ""}`,
      `Partes: ${a.partes.map(([p, n]) => `${p}: ${n}`).join("; ") || "não identificadas"}`, `Valor da causa: ${a.vCausa ? brl(a.vCausa) : "—"}${a.dist ? " · distribuído em " + dBR(a.dist) : ""}`,
      `Fase atual: ${a.fase}${a.ultima ? ` · última movimentação em ${dBR(a.ultima)}` : ""}`, `Eventos: ${a.ev.map(e => e.n + (e.d ? ` (${dBR(e.d)})` : "")).join("; ") || "—"}`, "",
      "Últimas movimentações:", ...a.movs.slice(0, 6).map(m => `• ${dBR(m.d)} · ${m.t}`), "", "Próximos passos sugeridos:", ...a.passos.map(p => "• " + p), "", "Informações e documentos necessários à advogada:", ...a.falta.map(p => "• " + p),
      ...(a.alertas.length ? ["", "Alertas:", ...a.alertas.map(p => "• " + p)] : []), "", "Leitura automática de apoio; a estratégia processual é da advogada responsável técnica."].join("\n");
  }
  function emailAdv(a, x){
    const rt = C.RT(), an = C.equipe().find(p => p.papel === "prof") || {}, op = C.byId(x.opId);
    return {assunto:`Processo ${a.cnj || ""} · ${a.fase}${op ? " · " + op.nome : ""}`, corpo:`Dra. ${rt.nome},\n\nSegue a leitura resumida do processo ${a.cnj || ""}${op ? `, da carteira ${op.nome}` : ""}, para sua avaliação:\n\n${resumoTxt(a, x)}\n\nPodemos providenciar com o credor os documentos listados acima. Aguardamos sua orientação sobre a próxima medida.\n\nAtenciosamente,\n\n${an.nome || "Equipe de Recuperação de Créditos"}\nKinsey Collections · Recuperação de Créditos / Direitos Creditórios`};
  }
  function emailCredor(a, x){
    const op = C.byId(x.opId), cr = supById(op?.credorId) || {};
    return {assunto:`Andamento do processo ${a.cnj || ""}`, corpo:`Prezados, ${cr.nome || ""},\n\nInformamos o andamento do processo ${a.cnj || ""} (${a.classe || ""}):\n\nFase atual: ${a.fase}${a.ultima ? `, com última movimentação em ${dBR(a.ultima)}` : ""}.\n${a.passos.length ? `Próximas medidas em avaliação pela advogada responsável: ${a.passos.slice(0, 2).join("; ")}.\n` : ""}${a.ehRJ ? "Os recebimentos do plano serão acompanhados e informados a cada pagamento.\n" : ""}\nPara dar sequência, precisamos de: ${a.falta.slice(0, 4).join("; ")}.\n\nAtenciosamente,\n\nKinsey Collections · Recuperação de Créditos / Direitos Creditórios`};
  }

  function render(host){
    const L = C.lista("proc").sort((a, b) => String(b.criadoEm).localeCompare(a.criadoEm));
    host.innerHTML = `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="head" style="margin:0"><div><div class="eyebrow">Recuperação · processos</div><h3>Leitura de processos</h3><p class="sub" style="margin:2px 0 0">Importe a consulta processual (e-SAJ, PJe, eproc) ou a íntegra em PDF. O sistema resume o processo, indica a fase, o que falta e os próximos passos, e prepara os e-mails à advogada e ao credor.</p></div></div>
      <div class="form"><div class="fld"><label for="kpr-f">Arquivo (PDF com texto, Word, TXT)</label><input type="file" id="kpr-f" accept=".pdf,.docx,.txt"></div>
        <div class="fld"><label for="kpr-o">Carteira</label><select id="kpr-o"><option value="">—</option>${C.ops().map(o => `<option value="${o.id}">${esc(o.nome)}</option>`).join("")}</select></div>
        <div class="fld full"><label for="kpr-t">Ou cole o texto da consulta processual</label><textarea id="kpr-t" rows="5" placeholder="Processo 1001234-56.2025.8.26.0100 · Classe: Execução de Título Extrajudicial · Exequente: … · 12/05/2025 - Citação positiva…"></textarea></div>
        <div class="fld full kc-row"><button type="button" class="btn primary" id="kpr-go">Ler processo</button><span class="kc-sp"></span><input id="kpr-cnj" placeholder="Nº CNJ: 0000000-00.0000.8.26.0000" style="min-width:240px"><button type="button" class="btn" id="kpr-dj">Consultar no DataJud (CNJ)</button></div>
        <div class="fld full"><label for="kpr-lote">Importar vários processos (um número CNJ por linha, ou planilha com a coluna "processo")</label><textarea id="kpr-lote" rows="3" placeholder="1001234-56.2025.8.26.0100"></textarea><div class="kc-row" style="margin-top:6px"><input type="file" id="kpr-lf" accept=".xlsx,.csv,.txt"><button type="button" class="btn" id="kpr-lg">Importar processos</button></div></div></div></div><div id="kpr-r"></div>
      <div class="card" style="display:flex;flex-direction:column;gap:8px"><div class="eyebrow">Processos acompanhados</div>${L.length ? `<div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Processo</th><th>Classe</th><th>Fase</th><th>Última mov.</th><th>Carteira</th></tr></thead><tbody>${L.map(x => `<tr data-k="${x.id}"><td class="mono">${esc(x.a.cnj || x.nome)}</td><td>${esc(x.a.classe || "")}</td><td><span class="kc-tag azul">${esc(x.a.fase)}</span>${x.a.alertas.length ? ` <span class="kc-tag verm">${x.a.alertas.length} alerta(s)</span>` : ""}</td><td>${dBR(x.a.ultima)}</td><td>${esc(C.byId(x.opId)?.nome || "—")}</td></tr>`).join("")}</tbody></table></div>` : `<p class="sub">Nenhum processo importado.</p>`}</div>`;
    $("#kpr-go").onclick = async () => { const f = $("#kpr-f").files[0]; let tx = $("#kpr-t").value;
      try{ if (f) tx = await C.lerTexto(f); }catch(e){ toast("Não foi possível ler o arquivo"); return; }
      if (!tx || tx.trim().length < 40){ toast("Sem texto para ler. Cole a consulta processual."); return; }
      const a = analisa(tx), id = C.novoId("proc"), x = {id, tipo:"proc", nome:f ? f.name : "Texto colado", opId:$("#kpr-o").value, a}; await C.grava(id, x); mostra(x); };
    $$("[data-k]", host).forEach(r => r.onclick = () => mostra(C.byId(r.dataset.k)));
    $("#kpr-lf").onchange = async e => { const f = e.target.files[0]; if (!f) return; const t = await C.lerTexto(f); $("#kpr-lote").value = [...new Set(t.match(/\d{7}-?\d{2}\.?\d{4}\.?\d\.?\d{2}\.?\d{4}/g) || [])].join("\n"); toast("Números lidos do arquivo"); };
    $("#kpr-lg").onclick = async e => { const L = [...new Set(($("#kpr-lote").value.match(/\d{7}-?\d{2}\.?\d{4}\.?\d\.?\d{2}\.?\d{4}/g) || []))]; if (!L.length){ toast("Nenhum número CNJ"); return; }
      const b = e.target; b.disabled = true; let ok = 0, nf = 0, er = 0;
      for (const cnj of L){ b.textContent = `Importando ${ok + nf + er + 1}/${L.length}…`;
        try{ const d = await window.KT_DATAJUD(cnj); if (!d.achou){ nf++; await C.grava(C.novoId("proc"), {tipo:"proc", nome:cnj, opId:$("#kpr-o").value, a:analisa("Processo " + cnj), pendente:true}); continue; }
          const tx = [`Processo ${cnj}`, `Classe: ${d.classe || ""}`, `Vara: ${d.orgao || ""}`, ...(d.movimentos || []).map(m => `${new Date(m.d).toLocaleDateString("pt-BR")} - ${m.t}`)].join("\n");
          await C.grava(C.novoId("proc"), {tipo:"proc", nome:"DataJud · " + cnj, opId:$("#kpr-o").value, a:analisa(tx), datajud:{tribunal:d.tribunal, atualizado:d.atualizado}}); ok++; }
        catch(x){ er++; await C.grava(C.novoId("proc"), {tipo:"proc", nome:cnj, opId:$("#kpr-o").value, a:analisa("Processo " + cnj), pendente:true}); } }
      b.disabled = false; b.textContent = "Importar processos"; toast(`${ok} lido(s) no DataJud · ${nf + er} registrado(s) para leitura manual`); };
    $("#kpr-dj").onclick = async e => { const b = e.target, cnj = $("#kpr-cnj").value.trim(); if (!cnj){ toast("Informe o número CNJ"); return; } b.disabled = true; b.textContent = "Consultando…";
      try{ const d = await window.KT_DATAJUD(cnj); if (!d.achou){ toast(`Processo não encontrado no DataJud (${d.tribunal})`); }
        else { const tx = [`Processo ${cnj}`, `Classe: ${d.classe || ""}`, `Vara: ${d.orgao || ""}`, `Distribuição: ${d.ajuizamento ? new Date(d.ajuizamento).toLocaleDateString("pt-BR") : ""}`, `Assuntos: ${(d.assuntos || []).join(", ")}`, ...(d.movimentos || []).map(m => `${new Date(m.d).toLocaleDateString("pt-BR")} - ${m.t}`)].join("\n");
          const a = analisa(tx), id = C.novoId("proc"), x = {id, tipo:"proc", nome:"DataJud · " + cnj, opId:$("#kpr-o").value, a, datajud:{tribunal:d.tribunal, atualizado:d.atualizado}}; await C.grava(id, x); mostra(x); } }
      catch(x){ toast(x.message || "Consulta indisponível"); }
      b.disabled = false; b.textContent = "Consultar no DataJud (CNJ)"; };
  }
  function mostra(x){
    const a = x.a, txt = resumoTxt(a, x);
    const out = `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="kc-kpis"><div class="kc-kpi"><span>Processo</span><b style="font-size:15px">${esc(a.cnj || "—")}</b><small>${esc(a.trib)}</small></div><div class="kc-kpi"><span>Fase</span><b style="font-size:16px">${esc(a.fase)}</b></div><div class="kc-kpi"><span>Valor da causa</span><b>${a.vCausa ? brl(a.vCausa) : "—"}</b></div><div class="kc-kpi"><span>Última movimentação</span><b class="g">${dBR(a.ultima)}</b><small>${a.parado != null ? a.parado + " dias" : ""}</small></div></div>
      ${a.alertas.map(t => `<div class="banner" style="border-color:var(--warn)">${esc(t)}</div>`).join("")}<div class="kc-pre">${esc(txt)}</div>
      <div class="kc-row"><button type="button" class="btn" id="kpx-cp">Copiar leitura</button><button type="button" class="btn gold" id="kpx-a">E-mail à advogada</button><button type="button" class="btn" id="kpx-c">E-mail ao credor</button><button type="button" class="btn" id="kpx-w">Word</button></div><div id="kpx-e"></div></div>`;
    const host = $("#kpr-r"); if (host) host.innerHTML = out; else sheet(`<div class="sheet-h"><div><div class="eyebrow">Processo</div><h2>${esc(a.cnj || x.nome)}</h2></div></div><div class="sheet-b">${out}</div>`);
    const em = g => { $("#kpx-e").innerHTML = `<div class="fld"><label>Assunto</label><input id="kpx-s" value="${esc(g.assunto)}"></div><textarea id="kpx-b" rows="14" style="width:100%;margin-top:8px;font-family:Arial,sans-serif">${esc(g.corpo)}</textarea><div class="kc-row" style="margin-top:8px"><button type="button" class="btn" id="kpx-ec">Copiar</button><button type="button" class="btn primary" id="kpx-eo">Abrir no e-mail</button></div>`;
      $("#kpx-ec").onclick = () => C.copia($("#kpx-s").value + "\n\n" + $("#kpx-b").value);
      $("#kpx-eo").onclick = () => { const b = $("#kpx-b").value; const l = document.createElement("a"); l.href = `mailto:?subject=${encodeURIComponent($("#kpx-s").value)}&body=${encodeURIComponent(b.slice(0, 1800))}`; l.click(); }; };
    $("#kpx-cp").onclick = () => C.copia(txt); $("#kpx-a").onclick = () => em(emailAdv(a, x)); $("#kpx-c").onclick = () => em(emailCredor(a, x));
    $("#kpx-w").onclick = () => C.baixaDocx(txt.split("\n").map((l, i) => ({t:l || " ", b:i === 0 || /:$/.test(l)})), {header:"Kinsey Collections · leitura de processo", titulo:"Leitura de processo"}, "processo_" + (a.cnj || x.nome));
  }
  C.aba("carteiras", "processos", "Processos", render, 35);
  window.KT_PROC = {analisa, resumoTxt};
})();
