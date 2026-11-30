/* ================= KINSEY COLLECTIONS · SIMULADOR DE ACORDO E LINK DE NEGOCIAÇÃO =================
   Simulador (no título): compara à vista com desconto × parcelado, a valor presente (taxa de desconto mensal, padrão a
   Selic do mês), com o risco de quebra por parcela; mostra o que o credor recebe e a comissão da Kinsey em cada opção,
   dentro do desconto e das parcelas autorizados. Uma opção vira cobranças (Pix/boleto) com um toque.
   Link de negociação (versão publicada): página segura para o devedor ver o débito atualizado, escolher entre as opções
   autorizadas e receber o Pix na hora; a escolha gera o acordo e as cobranças sozinha (função colNegocia). */
if (window.KT_COL && window.KT_CALC) (() => {
  const C = KT_COL, {brl, brlC, pc, dBR, hoje, valor} = C;
  const selicMes = () => { try{ const s = (window.COL_INDICES_AUTO || COL_INDICES_BASE.series).SELIC || {}; const k = Object.keys(s).sort(); return k.length ? +s[k[k.length - 1]] : 1.1; }catch(e){ return 1.1; } };
  /* opção: {desconto %, entrada R$, parcelas n, juros % a.m. nas parcelas} */
  function opcao(total, o, taxaVP, quebraParc, exito){
    const vista = !o.parcelas || o.parcelas <= 1 && !o.entrada, base = total * (1 - (o.desconto || 0) / 100);
    if (vista) return {...o, nominal:base, vp:base, esperado:base, fluxo:[[0, base]], exito:base * exito / 100};
    const ent = Math.min(o.entrada || 0, base), n = Math.max(1, o.parcelas), saldo = base - ent, j = (o.juros || 0) / 100;
    const pmt = j ? saldo * j / (1 - Math.pow(1 + j, -n)) : saldo / n, fluxo = [[0, ent], ...Array.from({length:n}, (_, i) => [i + 1, pmt])];
    const d = taxaVP / 100, q = quebraParc / 100;
    const vp = fluxo.reduce((a, [m, v]) => a + v / Math.pow(1 + d, m), 0), esperado = fluxo.reduce((a, [m, v]) => a + v * Math.pow(1 - q, m) / Math.pow(1 + d, m), 0);
    return {...o, nominal:fluxo.reduce((a, [, v]) => a + v, 0), pmt, vp, esperado, fluxo, exito:esperado * exito / 100};
  }
  function simular(t){
    const op = C.byId(t.opId) || {}, r = KT_CALC.doTitulo(t), total = r.ok ? r.total : C.saldo(t), dmax = +op.regras?.descontoMax || 0, pmax = +op.regras?.parcelasMax || 1, tx = +op.taxa || 0;
    const st = {vp:selicMes(), quebra:4, juros:1, total};
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">${esc(op.nome || "")} · ${esc(t.devedorNome || "")}</div><h2>Simulador de acordo</h2></div></div>
      <div class="sheet-b" style="display:flex;flex-direction:column;gap:12px">
        <div class="kc-kpis"><div class="kc-kpi"><span>Débito atualizado</span><b class="g">${brl(total)}</b><small>${r.ok ? esc(r.indiceNome) : ""}</small></div><div class="kc-kpi"><span>Autorizado pelo credor</span><b>${pc(dmax, 0)} · ${pmax}x</b><small>desconto máx. · parcelas</small></div><div class="kc-kpi"><span>Taxa de êxito</span><b>${pc(tx, 1)}</b></div></div>
        <div class="form"><div class="fld"><label for="ksm-vp">Taxa de desconto a valor presente (% ao mês)</label><input id="ksm-vp" inputmode="decimal" value="${fmt(st.vp, 2)}"></div><div class="fld"><label for="ksm-q">Risco de quebra por parcela (%)</label><input id="ksm-q" inputmode="decimal" value="${fmt(st.quebra, 1)}"></div>
          <div class="fld"><label for="ksm-j">Juros nas parcelas (% ao mês)</label><input id="ksm-j" inputmode="decimal" value="${fmt(st.juros, 2)}"></div><div class="fld"><label for="ksm-e">Entrada nas opções parceladas (% do acordo)</label><input id="ksm-e" inputmode="decimal" value="20"></div></div>
        <div id="ksm-r"></div><p class="sub" style="font-size:12px;margin:0">Valor esperado = valor presente de cada parcela × chance de a parcela ser paga. A melhor opção para o credor é a de maior valor esperado; o sistema respeita os limites autorizados.</p></div>`);
    const calcula = () => { const vp = valor($("#ksm-vp").value) ?? 1, q = valor($("#ksm-q").value) ?? 0, j = valor($("#ksm-j").value) ?? 0, ep = (valor($("#ksm-e").value) ?? 0) / 100;
      const descs = [...new Set([0, Math.round(dmax / 2), dmax])], parc = [...new Set([1, Math.min(3, pmax), Math.min(6, pmax), pmax])].filter(n => n >= 1);
      const L = []; descs.forEach(d => parc.forEach(n => { const base = total * (1 - d / 100); L.push(opcao(total, {desconto:n === 1 ? d : Math.round(d / 2), parcelas:n, entrada:n > 1 ? base * ep : 0, juros:n > 1 ? j : 0}, vp, q, tx)); }));
      const U = []; L.forEach(o => { if (!U.some(x => x.desconto === o.desconto && x.parcelas === o.parcelas)) U.push(o); }); U.sort((a, b) => b.esperado - a.esperado); const best = U[0];
      $("#ksm-r").innerHTML = `<div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Opção</th><th class="n">Desconto</th><th class="n">Entrada</th><th class="n">Parcelas</th><th class="n">Total nominal</th><th class="n">Valor presente</th><th class="n">Valor esperado</th><th class="n">Êxito Kinsey</th><th></th></tr></thead><tbody>
        ${U.map((o, i) => `<tr><td>${o === best ? `<span class="kc-tag verde">melhor</span>` : ""} ${o.parcelas > 1 ? `${o.parcelas}x` : "À vista"}</td><td class="n">${pc(o.desconto, 0)}</td><td class="n">${brl(o.entrada || 0, 0)}</td><td class="n">${o.parcelas > 1 ? `${o.parcelas} × ${brl(o.pmt, 0)}` : "—"}</td><td class="n">${brl(o.nominal, 0)}</td><td class="n">${brl(o.vp, 0)}</td><td class="n"><b>${brl(o.esperado, 0)}</b></td><td class="n">${brl(o.exito, 0)}</td>
          <td><button type="button" class="btn ${o === best ? "gold" : "ghost"}" data-op="${i}">Usar</button></td></tr>`).join("")}</tbody></table></div>
        <div class="kc-row"><button type="button" class="btn" id="ksm-l">${Store.db ? "Criar link de negociação para o devedor" : "Proposta de negociação (texto)"}</button><span class="sub" style="font-size:12px">O devedor vê as 3 melhores opções e escolhe.</span></div>`;
      $$("[data-op]").forEach(b => b.onclick = () => { const o = U[+b.dataset.op]; close(); if (window.KT_PAG) KT_PAG.gerar(t, {valor:o.parcelas > 1 ? o.nominal : o.nominal, entrada:o.entrada || 0, parcelas:o.parcelas > 1 ? o.parcelas : 1}); });
      $("#ksm-l").onclick = () => link(t, U.slice(0, 3), total); };
    $$("#ksm-vp, #ksm-q, #ksm-j, #ksm-e").forEach(i => i.oninput = calcula); calcula();
  }
  /* link de negociação: registro com as opções; a página do devedor é servida pela função colNegocia */
  async function link(t, opcoes, total){
    const op = C.byId(t.opId) || {}, conta = (S.config?.col_banco?.contas || []).find(c => /fidc|fundo/i.test(supById(op.credorId)?.tipo || "") ? c.titular === "credor" : true);
    const token = Array.from(crypto.getRandomValues(new Uint8Array(18)), b => b.toString(16).padStart(2, "0")).join(""), id = "neg-" + token.slice(0, 12);
    const doc = {tipo:"neg", token, titId:t.id, opId:t.opId, devedorNome:t.devedorNome, credorNome:supById(op.credorId)?.nome || "", documento:t.documento || "", total, validade:C.addDias(hoje(), 10), contaId:conta?.id || "", status:"aberta",
      opcoes:opcoes.map(o => ({desconto:o.desconto, entrada:Math.round((o.entrada || 0) * 100) / 100, parcelas:o.parcelas, pmt:Math.round((o.pmt || o.nominal) * 100) / 100, nominal:Math.round(o.nominal * 100) / 100}))};
    await C.grava(id, doc);
    const url = Store.db ? `https://southamerica-east1-${(window.KT_FB?.projectId || (firebase?.app?.().options?.projectId) || "kinsey-collections")}.cloudfunctions.net/colNegocia?t=${token}` : "";
    const txt = `Prezados, ${t.devedorNome},\n\nPreparamos condições para a regularização dos valores em aberto com ${doc.credorNome} (${brl(total)} atualizados):\n\n${doc.opcoes.map((o, i) => `${i + 1}) ${o.parcelas > 1 ? `entrada de ${brl(o.entrada)} + ${o.parcelas} parcelas de ${brl(o.pmt)}` : `à vista: ${brl(o.nominal)}`}${o.desconto ? ` (desconto de ${o.desconto}%)` : ""}`).join("\n")}\n\n${url ? `Escolha a sua opção e receba o Pix na hora: ${url}\n\n` : "Responda com a opção escolhida e enviamos o Pix.\n\n"}Condições válidas até ${dBR(doc.validade)}.\n\nAtenciosamente,\nKinsey Collections`;
    sheet(`<div class="sheet-h"><div><div class="eyebrow">${esc(t.devedorNome || "")}</div><h2>Link de negociação</h2></div></div><div class="sheet-b" style="display:flex;flex-direction:column;gap:10px">${url ? `<div class="fld"><label>Link do devedor</label><input readonly class="mono" value="${esc(url)}"></div>` : `<div class="banner">Na versão publicada, o sistema gera o link: o devedor escolhe a opção e recebe o Pix na hora, e o acordo e as cobranças são criados sozinhos.</div>`}
      <div class="kc-pre">${esc(txt)}</div><div class="kc-row"><button type="button" class="btn gold" id="kng-c">Copiar mensagem</button>${t.email ? `<a class="btn" href="mailto:${encodeURIComponent(t.email)}?subject=${encodeURIComponent("Condições para regularização")}&body=${encodeURIComponent(txt)}">Enviar por e-mail</a>` : ""}</div></div>`);
    $("#kng-c").onclick = () => C.copia(txt);
    await C.altera(t.id, {etapa:"proposta", historico:[...(t.historico || []), {etapa:"proposta", em:nowISO(), por:Store.me?.email || "", obs:`Link de negociação com ${doc.opcoes.length} opções (válido até ${dBR(doc.validade)})`}]});
  }
  /* escolhas feitas pelo devedor no link: viram acordo e cobranças sem intervenção */
  async function processaEscolhas(){
    if (!C.ed()) return;
    for (const n of C.lista("neg").filter(x => x.status === "escolhida" && !x.processadaEm)){
      const t = C.byId(n.titId), o = n.opcoes?.[n.escolha]; if (!t || !o || !window.KT_PAG) continue;
      await KT_PAG.gerarAuto(t, {valor:o.nominal, entrada:o.entrada, parcelas:o.parcelas, contaId:n.contaId, origem:"link de negociação"});
      await C.altera(n.id, {processadaEm:nowISO()}); toast(`Acordo escolhido pelo devedor: ${t.devedorNome}`);
    }
  }
  setTimeout(processaEscolhas, 5000); setInterval(processaEscolhas, 300000);
  window.KT_SIM = {simular, opcao, link};
})();
