/* ================= KINSEY COLLECTIONS · PRECIFICAÇÃO, CENÁRIOS E ACEITE ON-LINE =================
   Calculadora de precificação: a partir da planilha da carteira do prospect (ou de uma carteira já importada) calcula
   saldo, devedores, idade média ponderada, concentração, títulos perto da prescrição, valor esperado de recuperação,
   o perfil e a taxa da política, a meta inicial sugerida, as horas e os honorários fixos e a margem da Kinsey depois do
   rateio. Gera a proposta já preenchida.
   Cenários na proposta: A (só êxito, taxa maior), B (fixo + êxito com escada) e C (fixo maior + êxito reduzido), com o
   valor líquido estimado para o cliente em cada um (página própria no PDF e no PowerPoint).
   Aceite on-line (versão publicada): link para o cliente ler o resumo e aceitar com nome, CPF e cargo; o aceite fica
   registrado (data, hora e endereço de rede) e a carteira é criada sozinha (função colAceite + automações). */
if (window.KT_COL) (() => {
  const C = KT_COL, {brl, brlC, pc, dBR, hoje, valor, data, nrm, dig} = C;
  const MAPA = {nome:/devedor|sacado|raz[aã]o|cliente|nome|empresa|hospital/, doc:/cnpj|cpf/, documento:/t[ií]tulo|duplicata|nota|\bnf\b|n[uú]mero|contrato|fatura/, vencimento:/venc/, valor:/valor|saldo|montante|d[eé]bito|em aberto/};
  /* chance de recuperação de referência pela idade (antes da régua): base das estimativas */
  const chance = dias => dias < 90 ? .55 : dias < 365 ? .38 : dias < 1095 ? .22 : .1;
  function analisa(L){
    const tot = L.reduce((a, x) => a + x.valor, 0), dev = new Map(); L.forEach(x => { const k = dig(x.doc) || nrm(x.nome); dev.set(k, (dev.get(k) || 0) + x.valor); });
    const idade = L.reduce((a, x) => a + Math.max(0, C.dias(x.vencimento || hoje(), hoje())) * x.valor, 0) / (tot || 1);
    const top5 = [...dev.values()].sort((a, b) => b - a).slice(0, 5).reduce((a, v) => a + v, 0), velhos = L.filter(x => C.dias(x.vencimento || hoje(), hoje()) > 1095).reduce((a, x) => a + x.valor, 0);
    const presc = L.filter(x => { const d = C.dias(x.vencimento || hoje(), hoje()); return d > 365 * 3 - 180 && d < 365 * 5; }).reduce((a, x) => a + x.valor, 0);
    const fora = [...dev.entries()].filter(([k, v]) => !C.elegivel(k.length === 14 || k.length === 11 ? k : "00000000000000", v).ok).reduce((a, [, v]) => a + v, 0);
    const esperado = L.reduce((a, x) => a + x.valor * chance(C.dias(x.vencimento || hoje(), hoje())), 0);
    const perfil = C.perfilSugerido({idadeDias:idade, docCompleta:velhos / (tot || 1) < .3, volume:tot}), F = C.faixa(perfil), taxa = F ? Math.round((F[2] + F[3]) / 2 * 2) / 2 : 18;
    const horas = Math.min(120, Math.round(20 + dev.size * .6)), vh = 450, fixoDiag = horas * vh, gestaoMes = Math.min(40, Math.round(8 + dev.size * .25)) * vh;
    const meta = Math.round(esperado * .9 / 1000) * 1000, exito = meta * taxa / 100, P = C.P(), liq = exito * (1 - P.tributos / 100), kinsey = liq * P.kinsey / 100, area = liq * P.area / 100;
    return {tot, n:L.length, devedores:dev.size, idade:Math.round(idade), top5:tot ? top5 / tot * 100 : 0, velhos:tot ? velhos / tot * 100 : 0, presc, fora, esperado, taxaRecEst:tot ? esperado / tot * 100 : 0, perfil, faixa:F, taxa, horas, vh, fixoDiag, gestaoMes, meta, exito, kinsey, area, margem:kinsey + fixoDiag + gestaoMes * 6};
  }
  function tela(host){
    const O = C.ops();
    host.innerHTML = `<div class="card" style="display:flex;flex-direction:column;gap:12px"><div class="head" style="margin:0"><div><div class="eyebrow">Comercial · precificação</div><h3>Calculadora de precificação da carteira</h3><p class="sub" style="margin:2px 0 0">Importe a planilha do prospect (devedor, CNPJ, documento, vencimento e valor) ou escolha uma carteira. O sistema calcula o valor esperado, a faixa da política, a meta, os fixos e a margem, e gera a proposta já preenchida.</p></div></div>
      <div class="form"><div class="fld"><label for="kpz-f">Planilha da carteira</label><input type="file" id="kpz-f" accept=".xlsx,.ods,.csv,.txt"></div><div class="fld"><label for="kpz-o">Ou carteira já importada</label><select id="kpz-o"><option value="">—</option>${O.map(o => `<option value="${o.id}">${esc(o.nome)}</option>`).join("")}</select></div>
        <div class="fld"><label for="kpz-c">Cliente (prospect ou credor)</label><input id="kpz-c" placeholder="Razão social"></div></div><div id="kpz-r"></div></div>`;
    const mostra = (L, cli, extra = {}) => { if (!L.length){ $("#kpz-r").innerHTML = `<p class="err">Nenhum título com valor.</p>`; return; } const A = analisa(L);
      $("#kpz-r").innerHTML = `<div class="kc-kpis"><div class="kc-kpi"><span>Carteira</span><b>${brlC(A.tot)}</b><small>${A.n} títulos · ${A.devedores} devedores</small></div><div class="kc-kpi"><span>Idade média</span><b>${A.idade} dias</b><small>${pc(A.velhos, 0)} acima de 3 anos</small></div>
          <div class="kc-kpi"><span>Valor esperado</span><b class="g">${brlC(A.esperado)}</b><small>${pc(A.taxaRecEst, 0)} de recuperação estimada</small></div><div class="kc-kpi"><span>Concentração</span><b>${pc(A.top5, 0)}</b><small>nos 5 maiores devedores</small></div></div>
        ${A.presc ? `<div class="banner">${brlC(A.presc)} em títulos perto da prescrição: priorize o protesto logo no início do trabalho.</div>` : ""}${A.fora ? `<div class="banner">${brlC(A.fora)} abaixo do filtro da Kinsey Collections (devedores pequenos): proponha cobrar em lote ou excluir.</div>` : ""}
        <div class="kc-wrap"><table class="kc-tbl"><tbody><tr><td>Perfil e faixa da política (4.2)</td><td class="n">${A.faixa ? `${fmt(A.faixa[2], 0)}% a ${fmt(A.faixa[3], 0)}%` : "—"} · sugerido <b>${pc(A.taxa, 1)}</b></td></tr><tr><td>Meta inicial sugerida (90% do esperado)</td><td class="n"><b>${brl(A.meta, 0)}</b></td></tr>
          <tr><td>Diagnóstico: ${A.horas} h × ${brl(A.vh, 0)}</td><td class="n">${brl(A.fixoDiag, 0)}</td></tr><tr><td>Gestão mensal sugerida</td><td class="n">${brl(A.gestaoMes, 0)}</td></tr><tr><td>Êxito na meta</td><td class="n">${brl(A.exito, 0)}</td></tr>
          <tr><td>Parcela da Kinsey (75% do êxito líquido) + fixos de 6 meses</td><td class="n"><b class="kc-gold">${brl(A.margem, 0)}</b></td></tr><tr><td>Parcela da área jurídica (25%)</td><td class="n">${brl(A.area, 0)}</td></tr></tbody></table></div>
        <div class="kc-row"><button type="button" class="btn gold" id="kpz-p">Gerar proposta com estes números</button></div>`;
      $("#kpz-p").onclick = () => { const pr = (S.prospects || []).find(p => nrm(p.nome) === nrm(cli)), cr = S.suppliers.find(s => s.nivel === "N1" && nrm(s.nome) === nrm(cli));
        KT_PROP.editar(KT_PROP.pre({credorId:extra.credorId || cr?.id || "", prospectId:pr?.id || "", opId:extra.opId || "", cliente:cli || "Cliente", carteira:A.tot, devedores:A.devedores, idade:A.idade, perfil:A.perfil, taxa:A.taxa, meta:A.meta,
          justificativa:`${A.faixa ? A.faixa[1] : ""} · idade média de ${A.idade} dias, ${pc(A.velhos, 0)} acima de 3 anos, concentração de ${pc(A.top5, 0)} nos 5 maiores.`, horasDiag:A.horas, horasMes:Math.round(A.gestaoMes / A.vh), cenarios:true, analise:{tot:A.tot, esperado:A.esperado, taxaRecEst:A.taxaRecEst, idade:A.idade}})); }; };
    $("#kpz-f").onchange = async e => { const f = e.target.files[0]; if (!f) return; try{ const L = C.colunas(await C.lerTabela(f), MAPA).map(x => ({nome:String(x.nome || "").trim(), doc:String(x.doc || ""), vencimento:data(x.vencimento), valor:valor(x.valor)})).filter(x => x.valor); mostra(L, $("#kpz-c").value.trim()); }catch(x){ $("#kpz-r").innerHTML = `<p class="err">Não foi possível ler a planilha.</p>`; } };
    $("#kpz-o").onchange = e => { const op = C.byId(e.target.value); if (!op) return; const cr = supById(op.credorId); $("#kpz-c").value = cr?.nome || ""; mostra(C.titulos(op.id).map(t => ({nome:t.devedorNome, doc:t.doc, vencimento:t.vencimento, valor:C.saldo(t)})), cr?.nome || "", {credorId:op.credorId, opId:op.id}); };
  }
  /* cenários A/B/C da proposta */
  function cenarios(p){
    const P = C.P(), meta = +p.meta || 0, base = +p.taxa || 0, vh = +p.valorHora || 0, fixoB = vh * (+p.horasDiag || 0) + vh * (+p.horasMes || 0) * (+p.meses || 0);
    const mk = (nome, fixo, taxa, txt) => { const ex = meta * taxa / 100; return {nome, fixo, taxa, txt, exito:ex, custo:fixo + ex, liquido:meta - fixo - ex}; };
    return [mk("A · Só êxito", 0, Math.min(P.exitoMax, base + 5), "Sem honorários fixos; taxa de êxito maior. Risco todo da Kinsey."),
      mk("B · Fixo + êxito (recomendado)", fixoB, base, "Diagnóstico e gestão mensal + taxa da faixa, com escada sobre a meta."),
      mk("C · Fixo maior + êxito reduzido", fixoB * 1.8, Math.max(P.exitoMin, base - 5), "Mais fixo, menos êxito: para quem prefere previsibilidade de custo.")];
  }
  /* aceite on-line: registro com token; a página do cliente é servida pela função colAceite */
  async function linkAceite(p){
    if (!p.id){ toast("Grave a proposta antes"); return; }
    const token = p.aceiteToken || Array.from(crypto.getRandomValues(new Uint8Array(18)), b => b.toString(16).padStart(2, "0")).join(""), V = KT_PROP.valores(p);
    await C.altera(p.id, {aceiteToken:token, aceiteResumo:{numero:p.numero, cliente:p.cliente, carteira:+p.carteira || 0, taxa:+p.taxa, meta:+p.meta, fixoDiag:V.fixoDiag, gestao:V.gestao, meses:+p.meses, escada:KT_PROP.escadaTxt(p.escada, +p.taxa, +p.meta), validade:C.addDias(p.data || hoje(), +p.validade || 15)}});
    const url = Store.db ? `https://southamerica-east1-${(firebase?.app?.().options?.projectId) || "kinsey-collections"}.cloudfunctions.net/colAceite?t=${token}` : "";
    const txt = `Prezados,\n\nSegue a proposta ${p.numero} da Kinsey Collections para a recuperação da carteira de ${p.cliente}.\n${url ? `\nPara ler o resumo e dar o aceite on-line: ${url}\n` : ""}\nO PDF completo segue em anexo. Ficamos à disposição.\n\nAtenciosamente,\nKinsey Collections`;
    sheet(`<div class="sheet-h"><div><div class="eyebrow">${esc(p.numero)}</div><h2>Aceite on-line</h2></div></div><div class="sheet-b" style="display:flex;flex-direction:column;gap:10px">${url ? `<div class="fld"><label>Link do cliente</label><input readonly class="mono" value="${esc(url)}"></div><p class="sub">O cliente lê o resumo e aceita com nome, CPF e cargo. O sistema registra o aceite (data, hora e endereço de rede), muda a proposta para Aceita e cria a carteira sozinho.</p>` : `<div class="banner">Na versão publicada, o sistema gera o link de aceite on-line. O aceite fica registrado e a carteira é criada sozinha.</div>`}
      <div class="kc-pre">${esc(txt)}</div><button type="button" class="btn gold" id="kac-c" style="align-self:flex-start">Copiar mensagem</button></div>`);
    $("#kac-c").onclick = () => C.copia(txt);
    if (p.status === "aprovada") await C.altera(p.id, {status:"enviada"});
  }
  C.aba("prospeccao", "precificacao", "Precificação", tela, 18);
  window.KT_PRECO = {analisa, cenarios, linkAceite};
})();
