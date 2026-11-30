/* ================= KINSEY COLLECTIONS · COBRANÇAS, PIX, BOLETOS E REPASSES =================
   Do acordo ao dinheiro na conta:
   - contas recebedoras (BTG Pactual e C6 Bank): da Kinsey Collections (conta de cobrança/escrow, com repasse) ou do
     próprio credor (pagamento direto e fatura do êxito). FIDC recebe sempre na conta do fundo (Ofício-Circular
     CVM/SSE 8/2025: recursos não passam por conta de livre movimentação do agente de cobrança);
   - cobranças por parcela do acordo: Pix copia e cola gerado pelo sistema (padrão BR Code do Banco Central, com
     identificador por parcela) e boleto registrado pelo banco (API do BTG/C6 na versão publicada, ou linha digitável
     informada pelo internet banking);
   - baixa: manual, pelo extrato (OFX ou CSV do BTG/C6) ou pelo aviso do banco; a baixa registra a recuperação, o
     pagamento no título e a taxa de êxito;
   - repasse: valor pago − êxito da Kinsey (taxa da carteira) − despesas reembolsáveis = repasse ao credor, com prazo,
     comprovante e demonstrativo; no pagamento direto ao credor, o sistema gera a fatura do êxito. */
if (window.KT_COL) (() => {
  const C = KT_COL, {brl, brlC, pc, dBR, hoje, valor, data, nrm, dig} = C;
  const BANCOS = [["BTG", "BTG Pactual"], ["C6", "C6 Bank"]];
  const contas = () => S.config?.col_banco?.contas || [];
  const cfgB = () => ({prazoRepasse:2, ...(S.config?.col_banco || {})});
  const ehFidc = op => /fidc|fundo/i.test((supById(op?.credorId)?.tipo || "") + " " + (supById(op?.credorId)?.nome || ""));
  const prazoUteis = (n, d = hoje()) => { let k = 0, x = d; while (k < n){ x = C.addDias(x, 1); if (C.util(x)) k++; } return x; };

  /* ---------------- Pix copia e cola (BR Code estático) ---------------- */
  const tlv = (id, v) => id + String(v.length).padStart(2, "0") + v;
  const crc16 = s => { let c = 0xFFFF; for (let i = 0; i < s.length; i++){ c ^= s.charCodeAt(i) << 8; for (let k = 0; k < 8; k++) c = c & 0x8000 ? (c << 1) ^ 0x1021 : c << 1; c &= 0xFFFF; } return c.toString(16).toUpperCase().padStart(4, "0"); };
  const limpa = (t, n) => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9 .\-]/g, "").toUpperCase().slice(0, n);
  function pix({chave, nome, cidade, valor:v, txid, msg}){
    const conta = tlv("00", "br.gov.bcb.pix") + tlv("01", String(chave).trim()) + (msg ? tlv("02", limpa(msg, 40)) : "");
    const p = tlv("00", "01") + tlv("26", conta) + tlv("52", "0000") + tlv("53", "986") + (v ? tlv("54", (+v).toFixed(2)) : "") + tlv("58", "BR") + tlv("59", limpa(nome, 25) || "KINSEY COLLECTIONS") + tlv("60", limpa(cidade, 15) || "SAO PAULO") + tlv("62", tlv("05", (String(txid || "***").replace(/[^A-Za-z0-9]/g, "").slice(0, 25) || "***"))) + "6304";
    return p + crc16(p);
  }

  /* ---------------- cálculo do repasse ---------------- */
  function repasse(cb){
    const op = C.byId(cb.opId) || {}, pago = +cb.valorPago || 0, taxa = +cb.taxa || +op.taxa || 0, exito = pago * taxa / 100, desp = +cb.despesas || 0;
    return {pago, taxa, exito, desp, repasse:Math.max(0, pago - exito - desp), naKinsey:contaDe(cb)?.titular === "kinsey"};
  }
  const contaDe = cb => contas().find(c => c.id === cb.contaId);
  async function baixa(cb, {valorPago, pagoEm, origem}){
    const op = C.byId(cb.opId) || {}, t = C.byId(cb.titId), conta = contaDe(cb), kin = conta?.titular === "kinsey";
    const taxa = window.KT_PROP?.taxaEscada ? KT_PROP.taxaEscada(op, C.recs(op.id).reduce((a, r) => a + (+r.valor || 0), 0), valorPago) : (+op.taxa || 0), exito = valorPago * taxa / 100;
    const recId = C.novoId("rec");
    await C.grava(recId, {tipo:"rec", opId:op.id, titId:cb.titId, devedorNome:cb.devedorNome, data:pagoEm, valor:valorPago, taxa, taxaValor:exito, recebidoEm:kin ? pagoEm : "", forma:"acordo", litigio:false, profs:op.profs || [], origem:op.origem, cobrancaId:cb.id, obs:`Baixa ${origem} · ${cb.meio === "pix" ? "Pix" : "boleto"} ${conta ? conta.banco : ""}`});
    await C.altera(cb.id, {status:"paga", valorPago, pagoEm, origemBaixa:origem, taxa, recId, repasseStatus:kin ? "a_repassar" : "faturar", repasseAte:kin ? prazoUteis(cfgB().prazoRepasse, pagoEm) : ""});
    if (t){ const pg = [...(t.pagamentos || []), {data:pagoEm, valor:valorPago}], quit = pg.reduce((a, x) => a + x.valor, 0) >= (+t.valor || 0) * .999;
      await C.altera(t.id, {pagamentos:pg, ...(quit ? {etapa:"recuperado", historico:[...(t.historico || []), {etapa:"recuperado", em:nowISO(), por:Store.me?.email || "", obs:`Quitado · ${brl(valorPago)}`}]} : {})}); }
  }

  /* ---------------- gerar cobranças de um acordo ---------------- */
  async function criaCobrancas(t, {tot, ent = 0, n = 1, d0, ct, meio = "pix", origem = "manual"}){
    const op = C.byId(t.opId) || {}, parc = []; if (ent) parc.push([C.r2(ent), d0, "Entrada"]); const vp = (tot - ent) / n;
    for (let i = 0; i < n; i++){ const d = new Date(d0 + "T12:00"); d.setMonth(d.getMonth() + i + (ent ? 1 : 0)); parc.push([C.r2(vp), d.toISOString().slice(0, 10), n > 1 || ent ? `Parcela ${i + 1}/${n}` : "Pagamento à vista"]); }
    const ac = C.novoId("acd");
    for (const [i, [v, venc, rot]] of parc.entries()){ const id = C.novoId("cob"), txid = ("KC" + id.replace(/[^A-Za-z0-9]/g, "")).slice(0, 25);
      await C.grava(id, {tipo:"cob", acordoId:ac, opId:op.id, titId:t.id, devedorId:t.devedorId, devedorNome:t.devedorNome, doc:t.doc, rotulo:rot, ordem:i, valor:v, vencimento:venc, contaId:ct?.id || "", meio, txid, status:"aberta", origem,
        pix:meio !== "boleto" && ct?.chavePix ? pix({chave:ct.chavePix, nome:ct.favorecido || (ct.titular === "kinsey" ? "Kinsey Collections" : supById(op.credorId)?.nome), cidade:ct.cidade || "Sao Paulo", valor:v, txid, msg:`${rot} ${t.documento || ""}`}) : "", boleto:meio !== "pix" ? {status:"a_registrar"} : null}); }
    await C.altera(t.id, {etapa:"acordo", historico:[...(t.historico || []), {etapa:"acordo", em:nowISO(), por:Store.me?.email || origem, obs:`Acordo de ${brl(tot)} em ${parc.length} cobrança(s)${ct ? " · " + ct.banco : ""} · ${origem}`}]});
    return parc.length;
  }
  async function gerarAuto(t, o){ const op = C.byId(t.opId) || {}, fidc = ehFidc(op), ct = contas().find(c => c.id === o.contaId) || contas().find(c => !fidc || c.titular === "credor");
    return criaCobrancas(t, {tot:o.valor, ent:o.entrada || 0, n:Math.max(1, o.parcelas || 1), d0:C.addDias(hoje(), 3), ct, meio:"pix", origem:o.origem || "automático"}); }
  function gerar(t, pre = {}){
    const op = C.byId(t.opId) || {}, fidc = ehFidc(op), CT = contas().filter(c => !fidc || c.titular === "credor"), r = KT_CALC.doTitulo(t), base = r.ok ? r.total : C.saldo(t);
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">${esc(op.nome || "")} · ${esc(t.devedorNome || "")}</div><h2>Cobranças do acordo</h2></div></div>
      <form class="sheet-b" id="kpg" novalidate style="display:flex;flex-direction:column;gap:10px">
        ${fidc ? `<div class="banner">Credor FIDC: o pagamento vai para a conta do fundo (Ofício-Circular CVM/SSE 8/2025). A Kinsey fatura o êxito depois.</div>` : ""}
        ${CT.length ? "" : `<div class="banner">Cadastre as contas recebedoras (BTG ou C6) em Financeiro · Cobranças e repasses · Contas.</div>`}
        <div class="form"><div class="fld"><label for="kpg-v">Valor total do acordo (R$)</label><input id="kpg-v" inputmode="decimal" value="${fmt(pre.valor ?? base * (1 - (+op.regras?.descontoMax || 0) / 200), 2)}"></div>
          <div class="fld"><label for="kpg-e">Entrada (R$, opcional)</label><input id="kpg-e" inputmode="decimal" value="${pre.entrada ? fmt(pre.entrada, 2) : ""}"></div>
          <div class="fld"><label for="kpg-n">Parcelas (sem a entrada)</label><input id="kpg-n" inputmode="numeric" value="${pre.entrada ? pre.parcelas || 1 : Math.max(1, pre.parcelas || 1)}"></div><div class="fld"><label for="kpg-d">Primeiro vencimento</label><input id="kpg-d" type="date" value="${C.addDias(hoje(), 5)}"></div>
          <div class="fld"><label for="kpg-c">Conta recebedora</label><select id="kpg-c">${CT.map(c => `<option value="${c.id}">${esc(c.banco)} · ${c.titular === "kinsey" ? "Kinsey Collections (repasse)" : "credor"} · ${esc(c.nomeConta || c.chavePix || "")}</option>`).join("")}</select></div>
          <div class="fld"><label for="kpg-m">Meio</label><select id="kpg-m"><option value="pix">Pix (copia e cola)</option><option value="boleto">Boleto registrado</option><option value="ambos">Pix e boleto</option></select></div></div>
        <p class="sub" style="font-size:12.5px">Valor atualizado do título: ${brl(base)}. Desconto e parcelas autorizados pelo credor: até ${pc(+op.regras?.descontoMax || 0, 0)} e ${op.regras?.parcelasMax || "—"} parcelas.</p><p class="err" id="kpg-er" hidden></p>
        <div class="kc-row"><span class="kc-sp"></span><button type="button" class="btn ghost" data-x>Cancelar</button><button type="submit" class="btn gold">Gerar cobranças</button></div></form>`);
    $("#kpg").onsubmit = async e => { e.preventDefault(); const tot = valor($("#kpg-v").value), ent = valor($("#kpg-e").value) || 0, n = parseInt($("#kpg-n").value) || 1, d0 = $("#kpg-d").value, ct = contas().find(c => c.id === $("#kpg-c").value), meio = $("#kpg-m").value;
      const err = s => { $("#kpg-er").textContent = s; $("#kpg-er").hidden = false; };
      if (!tot || !d0) return err("Informe valor e vencimento."); if (!ct) return err("Escolha a conta recebedora."); if (+op.regras?.parcelasMax && n > +op.regras.parcelasMax) return err(`O credor autorizou até ${op.regras.parcelasMax} parcelas.`);
      const qt = await criaCobrancas(t, {tot, ent, n, d0, ct, meio, origem:"acordo manual"});
      close(); toast(`${qt} cobrança(s) geradas`); C.abrir("remuneracao", "cobrancas"); };
  }

  /* ---------------- tela ---------------- */
  function tela(host){
    const L = C.lista("cob").sort((a, b) => String(a.vencimento).localeCompare(b.vencimento)), sub = S.kcPgSub || "cobrancas";
    const ab = L.filter(c => c.status === "aberta"), venc = ab.filter(c => c.vencimento < hoje()), pagas = L.filter(c => c.status === "paga"), arep = pagas.filter(c => c.repasseStatus === "a_repassar"), fat = pagas.filter(c => c.repasseStatus === "faturar");
    host.innerHTML = `<div class="card" style="display:flex;flex-direction:column;gap:12px"><div class="head" style="margin:0"><div><div class="eyebrow">Financeiro · cobranças e repasses</div><h3>Do acordo ao dinheiro na conta</h3><p class="sub" style="margin:2px 0 0">Pix e boletos por parcela, baixa pelo extrato do BTG ou do C6, êxito da Kinsey retido e repasse ao credor com demonstrativo. Para gerar as cobranças, abra o título e toque em "Gerar cobranças".</p></div></div>
      <div class="kc-kpis"><div class="kc-kpi"><span>Em aberto</span><b>${brlC(ab.reduce((a, c) => a + c.valor, 0))}</b><small>${ab.length} cobrança(s) · ${venc.length} vencida(s)</small></div><div class="kc-kpi"><span>Recebido</span><b class="g">${brlC(pagas.reduce((a, c) => a + (+c.valorPago || 0), 0))}</b><small>${pagas.length} pagamento(s)</small></div>
        <div class="kc-kpi"><span>A repassar ao credor</span><b>${brlC(arep.reduce((a, c) => a + repasse(c).repasse, 0))}</b><small>${arep.length} pagamento(s) na conta Kinsey</small></div><div class="kc-kpi"><span>Êxito a faturar</span><b>${brlC(fat.reduce((a, c) => a + repasse(c).exito, 0))}</b><small>pagos direto ao credor</small></div></div>
      <div class="kc-tabs">${[["cobrancas", "Cobranças"], ["repasses", "Repasses"], ["conciliacao", "Conciliação (extrato)"], ["contas", "Contas e bancos"]].map(([k, l]) => `<button type="button" data-ps="${k}" aria-pressed="${sub === k}">${l}</button>`).join("")}</div><div id="kpg-b"></div></div>`;
    $$("[data-ps]", host).forEach(b => b.onclick = () => { S.kcPgSub = b.dataset.ps; tela(host); });
    const B = $("#kpg-b");
    if (sub === "cobrancas"){
      const f = S.kcPgF || "aberta", V = L.filter(c => f === "todas" || c.status === f);
      B.innerHTML = `<div class="kc-row"><select id="kpg-f">${[["aberta", "Em aberto"], ["paga", "Pagas"], ["cancelada", "Canceladas"], ["todas", "Todas"]].map(([k, l]) => `<option value="${k}" ${f === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
        ${V.length ? `<div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Vencimento</th><th>Devedor</th><th>Parcela</th><th class="n">Valor</th><th>Conta</th><th>Meio</th><th>Situação</th></tr></thead><tbody>${V.map(c => { const ct = contaDe(c); return `<tr data-k="${c.id}"><td>${c.status === "aberta" && c.vencimento < hoje() ? `<span class="kc-tag verm">${dBR(c.vencimento)}</span>` : dBR(c.vencimento)}</td><td>${esc(c.devedorNome || "")}</td><td>${esc(c.rotulo || "")}</td><td class="n">${brl(c.valor)}</td><td>${esc(ct ? `${ct.banco} · ${ct.titular === "kinsey" ? "Kinsey" : "credor"}` : "—")}</td><td>${c.meio === "ambos" ? "Pix e boleto" : c.meio === "pix" ? "Pix" : "Boleto"}</td><td><span class="kc-tag ${c.status === "paga" ? "verde" : c.status === "cancelada" ? "verm" : "azul"}">${c.status === "paga" ? `paga ${dBR(c.pagoEm)}` : c.status}</span></td></tr>`; }).join("")}</tbody></table></div>` : `<p class="sub">Nenhuma cobrança nesta seleção.</p>`}`;
      $("#kpg-f").onchange = e => { S.kcPgF = e.target.value; tela(host); };
      $$("[data-k]", B).forEach(r => r.onclick = () => ficha(C.byId(r.dataset.k)));
    }
    if (sub === "repasses"){
      const R = pagas.filter(c => c.repasseStatus).sort((a, b) => String(b.pagoEm).localeCompare(a.pagoEm));
      B.innerHTML = `<div class="kc-row"><span class="sub">Pagamentos na conta Kinsey: repasse em até ${cfgB().prazoRepasse} dia(s) úteis. Pagamentos direto ao credor: fatura do êxito.</span><span class="kc-sp"></span><button type="button" class="btn" id="kpr-x">Demonstrativo (Excel)</button></div>
        ${R.length ? `<div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Pago em</th><th>Credor</th><th>Devedor</th><th class="n">Pago</th><th class="n">Êxito</th><th class="n">Despesas</th><th class="n">Repasse</th><th>Situação</th><th></th></tr></thead><tbody>${R.map(c => { const x = repasse(c), op = C.byId(c.opId); return `<tr><td>${dBR(c.pagoEm)}</td><td>${esc(supById(op?.credorId)?.nome || "")}</td><td>${esc(c.devedorNome || "")}</td><td class="n">${brl(x.pago)}</td><td class="n">${brl(x.exito)} <span class="sub">(${pc(x.taxa, 1)})</span></td><td class="n">${brl(x.desp)}</td><td class="n"><b>${x.naKinsey ? brl(x.repasse) : "—"}</b></td>
          <td>${c.repasseStatus === "repassado" ? `<span class="kc-tag verde">repassado ${dBR(c.repassadoEm)}</span>` : c.repasseStatus === "faturado" ? `<span class="kc-tag verde">êxito faturado</span>` : c.repasseStatus === "faturar" ? `<span class="kc-tag">faturar êxito</span>` : `<span class="kc-tag ${c.repasseAte < hoje() ? "verm" : ""}">repassar até ${dBR(c.repasseAte)}</span>`}</td>
          <td>${C.ed() && ["a_repassar", "faturar"].includes(c.repasseStatus) ? `<button type="button" class="btn ghost" data-rp="${c.id}">${c.repasseStatus === "faturar" ? "Marcar faturado" : "Registrar repasse"}</button>` : ""}</td></tr>`; }).join("")}</tbody></table></div>` : `<p class="sub">Nenhum pagamento recebido ainda.</p>`}`;
      $$("[data-rp]", B).forEach(b => b.onclick = () => regRepasse(C.byId(b.dataset.rp)));
      $("#kpr-x").onclick = () => { const rows = R.map(c => { const x = repasse(c), op = C.byId(c.opId); return [c.pagoEm, supById(op?.credorId)?.nome || "", op?.nome || "", c.devedorNome || "", c.rotulo || "", {v:C.r2(x.pago), s:"m"}, {v:x.taxa / 100, s:"p"}, {v:C.r2(x.exito), s:"m"}, {v:C.r2(x.desp), s:"m"}, {v:x.naKinsey ? C.r2(x.repasse) : 0, s:"mg"}, c.repasseStatus === "repassado" ? "repassado " + (c.repassadoEm || "") : c.repasseStatus]; });
        C.baixaXlsx([{nome:"Demonstrativo de repasse", larguras:[12, 30, 30, 30, 14, 14, 10, 14, 12, 16, 22], linhas:[[{v:"Kinsey Collections · demonstrativo de recebimentos e repasses", s:"t"}], [`Emitido em ${dBR(hoje())} · êxito retido conforme a taxa contratada`], [], ["Pago em", "Credor", "Carteira", "Devedor", "Parcela", "Valor pago", "Taxa de êxito", "Êxito Kinsey", "Despesas", "Repasse ao credor", "Situação"].map(v => ({v, s:"h"})), ...rows]}], "demonstrativo_repasse"); };
    }
    if (sub === "conciliacao"){
      B.innerHTML = `<p class="sub">Exporte o extrato da conta no internet banking do BTG ou do C6 (OFX ou CSV) e importe aqui. O sistema procura cada cobrança em aberto pelo identificador da parcela (Pix), pelo valor e pela data, e mostra o que vai baixar.</p>
        <input type="file" id="kcz-f" accept=".ofx,.csv,.txt"><div id="kcz-r"></div>`;
      $("#kcz-f").onchange = async e => { const f = e.target.files[0]; if (!f) return; const tx = await C.lerTexto(f), mov = extrato(tx), M = concilia(mov);
        $("#kcz-r").innerHTML = `<p class="sub">${mov.length} crédito(s) no extrato · ${M.length} cobrança(s) encontradas.</p>${M.length ? `<div class="kc-wrap"><table class="kc-tbl"><thead><tr><th></th><th>Data</th><th>Histórico</th><th class="n">Valor</th><th>Cobrança</th><th>Critério</th></tr></thead><tbody>${M.map((m, i) => `<tr><td><input type="checkbox" data-cz="${i}" checked></td><td>${dBR(m.mv.data)}</td><td style="font-size:12px">${esc(m.mv.hist.slice(0, 60))}</td><td class="n">${brl(m.mv.valor)}</td><td>${esc(m.cb.devedorNome)} · ${esc(m.cb.rotulo)} · ${brl(m.cb.valor)}</td><td><span class="kc-tag ${m.crit === "identificador" ? "verde" : ""}">${m.crit}</span></td></tr>`).join("")}</tbody></table></div><button type="button" class="btn gold" id="kcz-go">Baixar selecionadas</button>` : ""}`;
        if ($("#kcz-go")) $("#kcz-go").onclick = async () => { let n = 0; for (const [i, m] of M.entries()){ if (!$(`[data-cz="${i}"]`).checked) continue; await baixa(m.cb, {valorPago:m.mv.valor, pagoEm:m.mv.data, origem:"extrato " + f.name}); n++; } toast(`${n} pagamento(s) baixado(s)`); tela(host); }; };
    }
    if (sub === "contas") contasTela(B, host);
  }
  /* extrato OFX/CSV → créditos {data, valor, hist} */
  function extrato(tx){
    const out = [];
    if (/<OFX>|<STMTTRN>/i.test(tx)){ tx.split(/<STMTTRN>/i).slice(1).forEach(b => { const g = k => ((b.match(new RegExp(`<${k}>([^<\\r\\n]+)`, "i")) || [])[1] || "").trim(); const v = parseFloat(g("TRNAMT").replace(",", ".")); if (v > 0) out.push({data:`${g("DTPOSTED").slice(0, 4)}-${g("DTPOSTED").slice(4, 6)}-${g("DTPOSTED").slice(6, 8)}`, valor:v, hist:[g("NAME"), g("MEMO"), g("FITID")].join(" ")}); }); return out; }
    C.csv(tx).forEach(r => { const d = r.map(data).find(Boolean), vs = r.map(c => /\d/.test(c) && /[,.]\d{2}$/.test(String(c).trim()) ? valor(c) : null).filter(v => v != null); const v = vs.find(x => x > 0); if (d && v) out.push({data:d, valor:v, hist:r.join(" ")}); });
    return out;
  }
  function concilia(mov){
    const ab = C.lista("cob").filter(c => c.status === "aberta"), usados = new Set(), out = [];
    mov.forEach(mv => { let cb = ab.find(c => !usados.has(c.id) && c.txid && mv.hist.replace(/[^A-Za-z0-9]/g, "").toUpperCase().includes(c.txid.toUpperCase())), crit = "identificador";
      if (!cb){ cb = ab.find(c => !usados.has(c.id) && Math.abs(c.valor - mv.valor) < .01 && Math.abs(C.dias(c.vencimento, mv.data)) <= 10); crit = "valor e data"; }
      if (cb){ usados.add(cb.id); out.push({mv, cb, crit}); } });
    return out;
  }
  function ficha(cb){
    const ct = contaDe(cb), op = C.byId(cb.opId), x = repasse(cb);
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">${esc(op?.nome || "")} · ${esc(cb.rotulo || "")}</div><h2>${esc(cb.devedorNome || "")} · ${brl(cb.valor)}</h2></div></div>
      <div class="sheet-b" style="display:flex;flex-direction:column;gap:10px">
        <dl class="kv"><dt>Vencimento</dt><dd>${dBR(cb.vencimento)}</dd><dt>Conta</dt><dd>${esc(ct ? `${ct.banco} · ${ct.titular === "kinsey" ? "Kinsey Collections (com repasse)" : "conta do credor"} · ag. ${ct.agencia || "—"} c/c ${ct.conta || "—"}` : "—")}</dd><dt>Identificador</dt><dd class="mono">${esc(cb.txid || "")}</dd><dt>Situação</dt><dd>${esc(cb.status)}${cb.pagoEm ? ` · ${dBR(cb.pagoEm)} · ${brl(+cb.valorPago)}` : ""}</dd></dl>
        ${cb.pix ? `<div class="fld"><label for="kcb-p">Pix copia e cola</label><textarea id="kcb-p" rows="3" readonly class="mono" style="font-size:12px">${esc(cb.pix)}</textarea></div>` : ""}
        ${cb.meio !== "pix" ? `<div class="fld"><label for="kcb-l">Boleto · linha digitável</label><input id="kcb-l" value="${esc(cb.boleto?.linha || "")}" placeholder="Registrada pela API do banco ou copiada do internet banking" ${C.ed() ? "" : "disabled"}></div>` : ""}
        <div class="kc-row">${cb.pix ? `<button type="button" class="btn" id="kcb-cp">Copiar Pix</button>` : ""}<button type="button" class="btn" id="kcb-em">Texto para o devedor</button>${cb.meio !== "pix" ? `<button type="button" class="btn" id="kcb-bl">${Store.db ? "Registrar boleto no banco" : "Gravar linha digitável"}</button>` : ""}<span class="kc-sp"></span>${cb.status === "aberta" && C.ed() ? `<button type="button" class="btn ghost" id="kcb-cx">Cancelar</button><button type="button" class="btn gold" id="kcb-pg">Registrar pagamento</button>` : ""}</div>
        ${cb.status === "paga" ? `<div class="banner">Êxito ${brl(x.exito)} (${pc(x.taxa, 1)}) · ${x.naKinsey ? `repasse ao credor ${brl(x.repasse)}` : "pago direto ao credor: faturar o êxito"}</div>` : ""}<div id="kcb-x"></div></div>`);
    if ($("#kcb-cp")) $("#kcb-cp").onclick = () => C.copia(cb.pix);
    $("#kcb-em").onclick = () => C.copia(`Prezados, ${cb.devedorNome},\n\nSegue a cobrança da ${cb.rotulo} do acordo, no valor de ${brl(cb.valor)}, com vencimento em ${dBR(cb.vencimento)}.\n\n${cb.pix ? `Pix copia e cola:\n${cb.pix}\n\n` : ""}${cb.boleto?.linha ? `Boleto (linha digitável): ${cb.boleto.linha}\n\n` : ""}Favorecido: ${ct?.favorecido || (ct?.titular === "kinsey" ? "Kinsey Collections" : supById(op?.credorId)?.nome || "")}.\nApós o pagamento, pedimos o envio do comprovante.\n\nAtenciosamente,\nKinsey Collections · Recuperação de Créditos / Direitos Creditórios`);
    if ($("#kcb-bl")) $("#kcb-bl").onclick = async () => { if (!Store.db){ await C.altera(cb.id, {boleto:{...(cb.boleto || {}), linha:$("#kcb-l").value.trim(), status:"manual"}}); toast("Linha digitável gravada"); return; }
      try{ const r = await firebase.app().functions("southamerica-east1").httpsCallable("colBoleto", {timeout:60000})({cobrancaId:cb.id}); await C.altera(cb.id, {boleto:{...r.data, status:"registrado"}}); toast("Boleto registrado no banco"); close(); }
      catch(e){ toast(e.message || "Integração com o banco ainda não configurada: informe a linha digitável"); await C.altera(cb.id, {boleto:{...(cb.boleto || {}), linha:$("#kcb-l").value.trim(), status:"manual"}}); } };
    if ($("#kcb-cx")) $("#kcb-cx").onclick = () => confirmBox("Cancelar esta cobrança?", "Cancelar cobrança", async () => { await C.altera(cb.id, {status:"cancelada"}); close(); });
    if ($("#kcb-pg")) $("#kcb-pg").onclick = () => { $("#kcb-x").innerHTML = `<div class="form"><div class="fld"><label for="kcb-v">Valor pago</label><input id="kcb-v" inputmode="decimal" value="${fmt(cb.valor, 2)}"></div><div class="fld"><label for="kcb-d">Data do crédito</label><input id="kcb-d" type="date" value="${hoje()}"></div></div><button type="button" class="btn gold" id="kcb-ok" style="margin-top:8px">Confirmar baixa</button>`;
      $("#kcb-ok").onclick = async () => { const v = valor($("#kcb-v").value); if (!v) return; await baixa(cb, {valorPago:v, pagoEm:$("#kcb-d").value, origem:"manual"}); toast("Pagamento baixado e recuperação registrada"); close(); }; };
  }
  function regRepasse(cb){
    const x = repasse(cb), fat = cb.repasseStatus === "faturar";
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">${esc(cb.devedorNome || "")} · ${esc(cb.rotulo || "")}</div><h2>${fat ? "Fatura do êxito" : "Repasse ao credor"}</h2></div></div>
      <form class="sheet-b" id="krp" novalidate style="display:flex;flex-direction:column;gap:10px"><dl class="kv"><dt>Valor pago</dt><dd>${brl(x.pago)}</dd><dt>Êxito Kinsey (${pc(x.taxa, 1)})</dt><dd>${brl(x.exito)}</dd>${fat ? "" : `<dt>Despesas reembolsáveis</dt><dd><input id="krp-d" inputmode="decimal" value="${fmt(x.desp, 2)}" style="width:140px"></dd><dt>Repasse</dt><dd><b id="krp-v">${brl(x.repasse)}</b></dd>`}</dl>
        <div class="form"><div class="fld"><label for="krp-dt">${fat ? "Fatura emitida em" : "Repassado em"}</label><input id="krp-dt" type="date" value="${hoje()}"></div><div class="fld"><label for="krp-c">${fat ? "Número da nota fiscal" : "Comprovante (identificação da transferência)"}</label><input id="krp-c"></div></div>
        <div class="kc-row"><span class="kc-sp"></span><button type="button" class="btn ghost" data-x>Cancelar</button><button type="submit" class="btn gold">Gravar</button></div></form>`);
    if ($("#krp-d")) $("#krp-d").oninput = () => { $("#krp-v").textContent = brl(Math.max(0, x.pago - x.exito - (valor($("#krp-d").value) || 0))); };
    $("#krp").onsubmit = async e => { e.preventDefault(); const dtv = $("#krp-dt").value, ref = $("#krp-c").value.trim();
      await C.altera(cb.id, fat ? {repasseStatus:"faturado", faturadoEm:dtv, nf:ref} : {repasseStatus:"repassado", repassadoEm:dtv, comprovante:ref, despesas:valor($("#krp-d").value) || 0});
      if (cb.recId) await C.altera(cb.recId, {recebidoEm:dtv}); close(); toast("Gravado"); };
  }
  function contasTela(B, host){
    const L = contas(), ok = C.ed() && C.souGestor();
    B.innerHTML = `<div class="banner">Conta da Kinsey: o devedor paga à Kinsey, que retém o êxito e repassa ao credor (exige mandato do credor com poderes para receber e dar quitação e o repasse no prazo; os valores do credor não são receita da Kinsey, alinhe a contabilização com o contador). Conta do credor: o devedor paga direto ao credor e a Kinsey fatura o êxito. FIDC: sempre na conta do fundo.</div>
      ${L.length ? `<div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Banco</th><th>Titular</th><th>Agência / conta</th><th>Chave Pix</th><th>Integração</th><th></th></tr></thead><tbody>${L.map((c, i) => `<tr><td>${esc(c.banco)}</td><td>${c.titular === "kinsey" ? "Kinsey Collections" : esc(c.favorecido || "Credor")}</td><td>${esc(c.agencia || "")} / ${esc(c.conta || "")}</td><td class="mono" style="font-size:12px">${esc(c.chavePix || "")}</td><td><span class="kc-tag ${c.api ? "verde" : ""}">${c.api ? "API configurada" : "manual (extrato)"}</span></td><td>${ok ? `<button type="button" class="btn ghost" data-cx="${i}">Excluir</button>` : ""}</td></tr>`).join("")}</tbody></table></div>` : `<p class="sub">Nenhuma conta cadastrada.</p>`}
      ${ok ? `<form id="kct" class="form" novalidate><div class="fld"><label for="kct-b">Banco</label><select id="kct-b">${BANCOS.map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select></div><div class="fld"><label for="kct-t">Titular</label><select id="kct-t"><option value="kinsey">Kinsey Collections (cobrança e repasse)</option><option value="credor">Credor (pagamento direto)</option></select></div>
        <div class="fld"><label for="kct-f">Favorecido (nome no Pix e no boleto)</label><input id="kct-f" value="Kinsey Collections"></div><div class="fld"><label for="kct-k">Chave Pix (CNPJ, e-mail ou aleatória)</label><input id="kct-k"></div>
        <div class="fld"><label for="kct-a">Agência</label><input id="kct-a"></div><div class="fld"><label for="kct-c">Conta</label><input id="kct-c"></div><div class="fld"><label for="kct-ci">Cidade (Pix)</label><input id="kct-ci" value="Sao Paulo"></div>
        <div class="fld"><label for="kct-n">Apelido da conta</label><input id="kct-n" placeholder="Ex.: BTG cobrança"></div><div class="fld full"><button type="submit" class="btn gold">Incluir conta</button></div></form>
        <div class="fld"><label for="kct-p">Prazo de repasse ao credor (dias úteis após o crédito)</label><input id="kct-p" inputmode="numeric" value="${cfgB().prazoRepasse}" style="max-width:120px"></div>` : `<p class="sub">Só o gestor cadastra contas.</p>`}
      <p class="sub" style="font-size:12.5px">Integração automática (boleto registrado e aviso de pagamento): cadastre no Firebase os segredos da API do banco (BTG_CLIENT_ID, BTG_CLIENT_SECRET e o certificado; C6_CLIENT_ID, C6_CLIENT_SECRET e o certificado), obtidos no portal de desenvolvedores do banco com o gerente da conta PJ. Sem a API, use o Pix copia e cola e a conciliação pelo extrato.</p>`;
    if (!ok) return;
    const grava = L2 => save(Store.set("config", "col_banco", {...(S.config.col_banco || {}), contas:L2, prazoRepasse:parseInt($("#kct-p")?.value) || cfgB().prazoRepasse}));
    $("#kct").onsubmit = async e => { e.preventDefault(); const c = {id:"ct-" + uid(), banco:$("#kct-b").value, titular:$("#kct-t").value, favorecido:$("#kct-f").value.trim(), chavePix:$("#kct-k").value.trim(), agencia:$("#kct-a").value.trim(), conta:$("#kct-c").value.trim(), cidade:$("#kct-ci").value.trim(), nomeConta:$("#kct-n").value.trim()};
      if (!c.chavePix && !c.conta){ toast("Informe a chave Pix ou a conta"); return; } await grava([...L, c]); toast("Conta incluída"); };
    $("#kct-p").onchange = () => grava(L);
    $$("[data-cx]", B).forEach(b => b.onclick = () => confirmBox("Excluir esta conta?", "Excluir", async () => { await grava(L.filter((_, i) => i !== +b.dataset.cx)); }));
  }
  C.aba("remuneracao", "cobrancas", "Cobranças e repasses", tela, 5);
  window.KT_PAG = {gerar, gerarAuto, criaCobrancas, pix, baixa, repasse, extrato, concilia};
})();
