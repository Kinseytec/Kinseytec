/* ================= KINSEY COLLECTIONS · FLUXO DE CAIXA E VIABILIDADE =================
   Fluxo de caixa projetado (24 meses) a partir das recuperações em andamento: para cada título em aberto, a chance de
   recuperação pela etapa da régua (ajustada pela idade do crédito), o valor esperado (descontos dos acordos e deságio
   da recuperação judicial) e a janela de recebimento; daí o êxito da Kinsey pela taxa da carteira, os honorários fixos
   das propostas aceitas, os tributos (16%), o rateio da área jurídica (25%), a comissão de pré-vendas e os custos fixos.
   Três cenários (pessimista, base e otimista).
   Viabilidade econômica: carteira atual + novas carteiras por mês, com VPL, TIR, payback, ponto de equilíbrio e margem.
   Premissas editáveis (config.col_fluxo); valores de partida são referências de mercado, a calibrar com o histórico. */
if (window.KT_COL) (() => {
  const C = KT_COL, {brl, brlC, pc, dBR, hoje, valor} = C, r2 = C.r2;
  const PAD = {
    prob:{analise:25, email1:30, email2:32, proposta:45, notif:38, protesto:42, acordo:85, judicial:30, rj:25},
    janela:{analise:[3, 9], email1:[2, 8], email2:[2, 7], proposta:[1, 4], notif:[2, 6], protesto:[2, 6], acordo:[1, 6], judicial:[12, 36], rj:[12, 72]},
    desagioRJ:50, fatorJudicial:90, idade1:85, idade3:60, cenarios:{pess:70, base:100, otim:125},
    custos:[["Equipe jurídica e analistas", 18000], ["Comercial e pré-vendas (fixo)", 6000], ["Sistemas, dados e certidões", 2500], ["Estrutura e administrativo", 4000]],
    viab:{investimento:150000, taxaAno:15, horizonte:36, novasMes:.5, carteiraMedia:3000000, taxaRec:25, prazoRec:10, exitoMedio:18, fixoMedio:20000, reajusteCustos:5}
  };
  const P = () => { const c = S.config?.col_fluxo || {}; return {...PAD, ...c, prob:{...PAD.prob, ...(c.prob || {})}, janela:{...PAD.janela, ...(c.janela || {})}, cenarios:{...PAD.cenarios, ...(c.cenarios || {})}, viab:{...PAD.viab, ...(c.viab || {})}, custos:c.custos || PAD.custos}; };
  const mesK = (n, base = hoje()) => { const d = new Date(base.slice(0, 7) + "-15T12:00"); d.setMonth(d.getMonth() + n); return d.toISOString().slice(0, 7); };
  const mesNome = k => new Date(k + "-15T12:00").toLocaleDateString("pt-BR", {month:"short", year:"2-digit"}).replace(". de ", "/").replace(".", "");

  /* ---------------- pipeline: valor esperado e janela de cada título ---------------- */
  function pipeline(){
    const F = P(), L = [];
    C.titulos().forEach(t => { const e = t.etapa || "analise"; if (["recuperado", "baixado"].includes(e)) return; const s = C.saldo(t); if (s <= 0) return;
      const op = C.byId(t.opId) || {}; if (op.status === "encerrada") return;
      const idade = Math.max(0, C.dias(t.vencimento || hoje(), hoje())) / 365, fi = idade > 3 ? F.idade3 / 100 : idade > 1 ? F.idade1 / 100 : 1;
      const nt = window.KT_AUTO ? KT_AUTO.nota(t).v : 50, pz = window.KT_AUTO ? KT_AUTO.prescricao(t) : null, prob = Math.min(1, (F.prob[e] ?? 30) / 100 * fi * (.6 + nt / 125) * (pz?.nivel === "prescrito" ? .2 : 1)), desc = (+op.regras?.descontoMax || 0) * .6 / 100;
      const recup = e === "rj" ? s * (1 - F.desagioRJ / 100) : e === "judicial" ? s * F.fatorJudicial / 100 : s * (1 - desc);
      const [a, b] = F.janela[e] || [2, 8], esp = recup * prob, taxa = +op.taxa || 0;
      L.push({t, op, e, saldo:s, prob, recup, esp, a, b, taxa, exito:esp * taxa / 100}); });
    return L;
  }
  /* ---------------- fluxo mensal ---------------- */
  function fluxo(meses = 24, cen = 100){
    const F = P(), Pol = C.P(), k = cen / 100, M = Array.from({length:meses}, (_, i) => ({k:mesK(i + 1), rec:0, exito:0, fixos:0, aReceber:0}));
    const PL = pipeline();
    PL.forEach(x => { const n = x.b - x.a + 1; for (let m = x.a; m <= x.b; m++){ if (m < 1 || m > meses) continue; M[m - 1].rec += x.esp * k / n; M[m - 1].exito += x.exito * k / n; M[m - 1].sdr = (M[m - 1].sdr || 0) + (x.op.origem === "comercial" ? x.exito * k / n * (1 - Pol.tributos / 100) * Pol.sdr / 100 : 0); } });
    /* êxitos já registrados e ainda não recebidos pela Kinsey: entram no mês seguinte */
    C.recs().filter(r => !r.recebidoEm && !r.litigio).forEach(r => { M[0].aReceber += +r.taxaValor || 0; });
    /* honorários fixos de gestão das propostas aceitas, mês a mês até o fim do prazo */
    C.lista("prop").filter(p => p.status === "aceita").forEach(p => { const ini = (p.aceitaEm || p.data || hoje()).slice(0, 7), mensal = (+p.valorHora || 0) * (+p.horasMes || 0);
      for (let i = 0; i < (+p.meses || 0); i++){ const kk = mesK(i, ini + "-15"), j = M.findIndex(x => x.k === kk); if (j >= 0) M[j].fixos += mensal; } });
    const custoFixo = F.custos.reduce((a, [, v]) => a + (+v || 0), 0); let ac = 0;
    M.forEach(x => { x.bruto = x.exito + x.aReceber + x.fixos; x.trib = x.bruto * Pol.tributos / 100; const liqEx = (x.exito + x.aReceber) * (1 - Pol.tributos / 100);
      x.area = liqEx * Pol.area / 100; x.sdr = x.sdr || 0; x.custos = custoFixo; x.res = x.bruto - x.trib - x.area - x.sdr - x.custos; ac += x.res; x.ac = ac; });
    return {M, PL, custoFixo};
  }

  /* ---------------- gráfico (SVG) ---------------- */
  function grafico(M, ch = "res"){
    const W = 760, H = 230, pl = 56, pb = 34, pt = 14, n = M.length, bw = (W - pl - 10) / n;
    const vals = M.flatMap(x => [x.bruto, -(x.trib + x.area + x.sdr + x.custos), x.ac]), mx = Math.max(1, ...vals.map(Math.abs)), max = Math.max(...vals, 1), min = Math.min(...vals, 0);
    const y = v => pt + (max - v) / (max - min || 1) * (H - pt - pb), y0 = y(0);
    const ticks = [max, (max + min) / 2, min, 0].filter((v, i, a) => a.indexOf(v) === i);
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" role="img" aria-label="Fluxo de caixa projetado">
      ${ticks.map(v => `<line x1="${pl}" x2="${W - 6}" y1="${y(v)}" y2="${y(v)}" stroke="rgba(150,190,240,.18)"/><text x="${pl - 6}" y="${y(v) + 4}" text-anchor="end" font-size="10" fill="#93A3BC">${esc(brlC(v).replace("R$ ", ""))}</text>`).join("")}
      ${M.map((x, i) => { const cx = pl + i * bw; const ent = x.bruto, sai = x.trib + x.area + x.sdr + x.custos;
        return `<rect x="${cx + bw * .14}" y="${y(ent)}" width="${bw * .34}" height="${Math.max(0, y0 - y(ent))}" fill="#F2B705"><title>${mesNome(x.k)} · entradas ${brl(ent, 0)}</title></rect><rect x="${cx + bw * .52}" y="${y0}" width="${bw * .34}" height="${Math.max(0, y(-sai) - y0)}" fill="#0473C3"><title>${mesNome(x.k)} · saídas ${brl(sai, 0)}</title></rect>
          ${i % Math.ceil(n / 12) === 0 ? `<text x="${cx + bw / 2}" y="${H - 12}" text-anchor="middle" font-size="10" fill="#93A3BC">${esc(mesNome(x.k))}</text>` : ""}`; }).join("")}
      <polyline fill="none" stroke="#6FA8DC" stroke-width="2.5" points="${M.map((x, i) => `${pl + i * bw + bw / 2},${y(x.ac)}`).join(" ")}"/>
      <circle cx="${pl + (n - 1) * bw + bw / 2}" cy="${y(M[n - 1].ac)}" r="4" fill="#6FA8DC"/></svg>
      <div class="kc-row" style="font-size:12px;color:var(--muted)"><span><i style="display:inline-block;width:10px;height:10px;background:#F2B705;border-radius:2px"></i> Entradas</span><span><i style="display:inline-block;width:10px;height:10px;background:#0473C3;border-radius:2px"></i> Saídas</span><span><i style="display:inline-block;width:14px;height:3px;background:#6FA8DC;vertical-align:middle"></i> Caixa acumulado</span></div>`;
  }

  /* ---------------- tela: fluxo de caixa ---------------- */
  function telaFluxo(host){
    const F = P(), cen = S.kcCen || "base", R = fluxo(24, F.cenarios[cen]), M = R.M, tot = k => M.reduce((a, x) => a + x[k], 0), m12 = M.slice(0, 12), t12 = k => m12.reduce((a, x) => a + x[k], 0);
    const porOp = new Map(); R.PL.forEach(x => { const o = porOp.get(x.op.id) || {op:x.op, n:0, saldo:0, esp:0, exito:0, prazo:0}; o.n++; o.saldo += x.saldo; o.esp += x.esp; o.exito += x.exito; o.prazo += (x.a + x.b) / 2 * x.esp; porOp.set(x.op.id, o); });
    const porEt = COL_REGUA.map(([k, n]) => { const L = R.PL.filter(x => x.e === k); return [n, L.length, L.reduce((a, x) => a + x.saldo, 0), L.reduce((a, x) => a + x.esp, 0), (F.prob[k] ?? 0)]; }).filter(x => x[1]);
    host.innerHTML = `<div class="card" style="display:flex;flex-direction:column;gap:12px"><div class="head" style="margin:0"><div><div class="eyebrow">Financeiro · fluxo de caixa projetado</div><h3>Recuperações em andamento e caixa dos próximos 24 meses</h3><p class="sub" style="margin:2px 0 0">Cada título em aberto entra com a chance de recuperação da sua etapa na régua, ajustada pela idade do crédito, e com a janela de recebimento esperada. É estimativa: atualize as premissas com o histórico das carteiras.</p></div></div>
      <div class="kc-row"><span class="sub">Cenário</span>${[["pess", "Pessimista"], ["base", "Base"], ["otim", "Otimista"]].map(([k, l]) => `<button type="button" class="btn ${cen === k ? "gold" : "ghost"}" data-cen="${k}">${l} (${F.cenarios[k]}%)</button>`).join("")}<span class="kc-sp"></span><button type="button" class="btn" id="kfx-x">Excel do fluxo</button></div>
      <div class="kc-kpis"><div class="kc-kpi"><span>Títulos em andamento</span><b>${R.PL.length}</b><small>saldo ${brlC(R.PL.reduce((a, x) => a + x.saldo, 0))}</small></div><div class="kc-kpi"><span>Recuperação esperada (24m)</span><b class="g">${brlC(tot("rec"))}</b><small>${brlC(t12("rec"))} em 12 meses</small></div>
        <div class="kc-kpi"><span>Receita Kinsey (24m)</span><b>${brlC(tot("bruto"))}</b><small>êxito ${brlC(tot("exito") + tot("aReceber"))} · fixos ${brlC(tot("fixos"))}</small></div><div class="kc-kpi"><span>Resultado acumulado</span><b class="${M[23].ac >= 0 ? "g" : ""}">${brlC(M[23].ac)}</b><small>custos fixos ${brlC(R.custoFixo)}/mês</small></div></div>
      <div class="card" style="padding:12px">${grafico(M)}</div>
      <details open><summary style="cursor:pointer;font-weight:600">Fluxo mês a mês</summary><div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Mês</th><th class="n">Recuperação dos credores</th><th class="n">Êxito bruto</th><th class="n">Fixos</th><th class="n">Tributos</th><th class="n">Área jurídica</th><th class="n">SDR</th><th class="n">Custos fixos</th><th class="n">Resultado</th><th class="n">Acumulado</th></tr></thead>
        <tbody>${M.map(x => `<tr><td>${esc(mesNome(x.k))}</td><td class="n">${brl(x.rec, 0)}</td><td class="n">${brl(x.exito + x.aReceber, 0)}</td><td class="n">${brl(x.fixos, 0)}</td><td class="n">−${brl(x.trib, 0)}</td><td class="n">−${brl(x.area, 0)}</td><td class="n">−${brl(x.sdr, 0)}</td><td class="n">−${brl(x.custos, 0)}</td><td class="n"><b class="${x.res >= 0 ? "kc-gold" : ""}">${brl(x.res, 0)}</b></td><td class="n">${brl(x.ac, 0)}</td></tr>`).join("")}</tbody></table></div></details>
      <div class="kc-grid2"><div><div class="eyebrow" style="margin-bottom:6px">Por carteira</div><div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Carteira</th><th class="n">Saldo</th><th class="n">Esperado</th><th class="n">Êxito</th><th class="n">Prazo médio</th></tr></thead><tbody>${[...porOp.values()].sort((a, b) => b.esp - a.esp).map(o => `<tr><td>${esc(o.op.nome || "")}</td><td class="n">${brlC(o.saldo)}</td><td class="n">${brlC(o.esp)}</td><td class="n">${brlC(o.exito)}</td><td class="n">${o.esp ? fmt(o.prazo / o.esp, 0) + " m" : "—"}</td></tr>`).join("") || `<tr><td colspan="5" class="sub">Sem títulos em andamento.</td></tr>`}</tbody></table></div></div>
        <div><div class="eyebrow" style="margin-bottom:6px">Por etapa da régua</div><div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Etapa</th><th class="n">Títulos</th><th class="n">Saldo</th><th class="n">Chance</th><th class="n">Esperado</th></tr></thead><tbody>${porEt.map(([n, q, s, e, p]) => `<tr><td>${esc(n)}</td><td class="n">${q}</td><td class="n">${brlC(s)}</td><td class="n">${p}%</td><td class="n">${brlC(e)}</td></tr>`).join("")}</tbody></table></div></div></div></div>
      ${premissas()}`;
    $$("[data-cen]", host).forEach(b => b.onclick = () => { S.kcCen = b.dataset.cen; telaFluxo(host); });
    $("#kfx-x").onclick = () => C.baixaXlsx([{nome:"Fluxo de caixa", larguras:[10, 18, 16, 14, 14, 16, 12, 14, 16, 16], linhas:[[{v:"Kinsey Collections · fluxo de caixa projetado", s:"t"}], [`Cenário ${cen} (${F.cenarios[cen]}%) · data-base ${dBR(hoje())}`], [], ["Mês", "Recuperação dos credores", "Êxito bruto", "Fixos", "Tributos", "Área jurídica", "SDR", "Custos fixos", "Resultado", "Acumulado"].map(v => ({v, s:"h"})),
      ...M.map((x, i) => [x.k, {v:r2(x.rec), s:"m"}, {v:r2(x.exito + x.aReceber), s:"m"}, {v:r2(x.fixos), s:"m"}, {v:-r2(x.trib), s:"m"}, {v:-r2(x.area), s:"m"}, {v:-r2(x.sdr), s:"m"}, {v:-r2(x.custos), s:"m"}, {f:`C${i + 5}+D${i + 5}+E${i + 5}+F${i + 5}+G${i + 5}+H${i + 5}`, s:"mg"}, {f:i ? `J${i + 4}+I${i + 5}` : `I${i + 5}`, s:"m"}])]},
      {nome:"Pipeline", larguras:[34, 30, 18, 14, 10, 16, 16, 10], linhas:[[{v:"Títulos em andamento", s:"t"}], [], ["Carteira", "Devedor", "Etapa", "Saldo", "Chance", "Esperado", "Êxito esperado", "Janela (meses)"].map(v => ({v, s:"h"})), ...R.PL.map(x => [x.op.nome || "", x.t.devedorNome || "", C.etapa(x.e)[1], {v:r2(x.saldo), s:"m"}, {v:x.prob, s:"p"}, {v:r2(x.esp), s:"m"}, {v:r2(x.exito), s:"m"}, `${x.a} a ${x.b}`])]}], "fluxo_de_caixa");
    ligaPremissas(host, () => telaFluxo(host));
  }
  function premissas(){
    const F = P(), ok = C.ed() && C.souGestor(), d = ok ? "" : "disabled";
    return `<details class="card"><summary style="cursor:pointer;font-weight:600">Premissas do fluxo${ok ? "" : " (só o gestor altera)"}</summary><form id="kfp" novalidate style="display:flex;flex-direction:column;gap:10px;margin-top:10px">
      <div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Etapa</th><th class="n">Chance de recuperação (%)</th><th class="n">Recebe a partir do mês</th><th class="n">até o mês</th></tr></thead><tbody>${Object.keys(PAD.prob).map(k => `<tr><td>${esc(C.etapa(k)[1])}</td><td class="n"><input data-pr="${k}" value="${F.prob[k]}" inputmode="decimal" style="width:70px" ${d}></td><td class="n"><input data-ja="${k}" value="${F.janela[k][0]}" inputmode="numeric" style="width:60px" ${d}></td><td class="n"><input data-jb="${k}" value="${F.janela[k][1]}" inputmode="numeric" style="width:60px" ${d}></td></tr>`).join("")}</tbody></table></div>
      <div class="form"><div class="fld"><label for="kfp-rj">Deságio médio da recuperação judicial (%)</label><input id="kfp-rj" value="${F.desagioRJ}" ${d}></div><div class="fld"><label for="kfp-ju">Recebido na via judicial (% do saldo)</label><input id="kfp-ju" value="${F.fatorJudicial}" ${d}></div>
        <div class="fld"><label for="kfp-i1">Fator para créditos de 1 a 3 anos (%)</label><input id="kfp-i1" value="${F.idade1}" ${d}></div><div class="fld"><label for="kfp-i3">Fator para créditos acima de 3 anos (%)</label><input id="kfp-i3" value="${F.idade3}" ${d}></div>
        <div class="fld"><label for="kfp-cp">Cenário pessimista (%)</label><input id="kfp-cp" value="${F.cenarios.pess}" ${d}></div><div class="fld"><label for="kfp-co">Cenário otimista (%)</label><input id="kfp-co" value="${F.cenarios.otim}" ${d}></div>
        <div class="fld full"><label for="kfp-cu">Custos fixos mensais (um por linha: descrição ; valor)</label><textarea id="kfp-cu" rows="4" ${d}>${esc(F.custos.map(([a, b]) => `${a} ; ${fmt(+b, 2)}`).join("\n"))}</textarea></div></div>
      ${ok ? `<div class="kc-row"><span class="kc-sp"></span><button type="submit" class="btn gold">Gravar premissas</button></div>` : ""}</form></details>`;
  }
  function ligaPremissas(host, depois){
    const f = $("#kfp", host); if (!f) return;
    f.onsubmit = async e => { e.preventDefault(); const v = id => valor($("#" + id).value);
      const prob = {}, janela = {}; Object.keys(PAD.prob).forEach(k => { prob[k] = valor($(`[data-pr="${k}"]`).value) ?? PAD.prob[k]; janela[k] = [parseInt($(`[data-ja="${k}"]`).value) || 1, parseInt($(`[data-jb="${k}"]`).value) || 1]; });
      const custos = $("#kfp-cu").value.split(/\n/).map(l => l.split(";")).filter(a => a.length === 2).map(([a, b]) => [a.trim(), valor(b) || 0]);
      await save(Store.set("config", "col_fluxo", {...(S.config.col_fluxo || {}), prob, janela, desagioRJ:v("kfp-rj"), fatorJudicial:v("kfp-ju"), idade1:v("kfp-i1"), idade3:v("kfp-i3"), cenarios:{pess:v("kfp-cp"), base:100, otim:v("kfp-co")}, custos, em:nowISO()})); toast("Premissas gravadas"); depois && setTimeout(depois, 300); };
  }

  /* ---------------- viabilidade econômica ---------------- */
  function viabilidade(V, base){
    const Pol = C.P(), n = V.horizonte, ent = Array(n).fill(0), sai = Array(n).fill(0), recCred = Array(n).fill(0);
    base.M.slice(0, n).forEach((x, i) => { ent[i] += x.bruto; sai[i] += x.trib + x.area + x.sdr; recCred[i] += x.rec; });
    for (let m = 0; m < n; m++){ const q = Math.floor((m + 1) * V.novasMes) - Math.floor(m * V.novasMes); for (let c = 0; c < q; c++){
      const rec = V.carteiraMedia * V.taxaRec / 100, ex = rec * V.exitoMedio / 100, ini = m + 2, fim = m + 1 + Math.max(1, Math.round(V.prazoRec * 2));
      ent[m] += V.fixoMedio; sai[m] += V.fixoMedio * Pol.tributos / 100;
      for (let k = ini; k <= fim && k < n; k++){ const e1 = ex / (fim - ini + 1), r1 = rec / (fim - ini + 1); ent[k] += e1; recCred[k] += r1; sai[k] += e1 * Pol.tributos / 100 + e1 * (1 - Pol.tributos / 100) * Pol.area / 100; } } }
    const cf = base.custoFixo, fl = ent.map((e, i) => e - sai[i] - cf * Math.pow(1 + V.reajusteCustos / 100, Math.floor(i / 12)));
    const tm = Math.pow(1 + V.taxaAno / 100, 1 / 12) - 1, vpl = -V.investimento + fl.reduce((a, x, i) => a + x / Math.pow(1 + tm, i + 1), 0);
    const npv = r => -V.investimento + fl.reduce((a, x, i) => a + x / Math.pow(1 + r, i + 1), 0);
    let tir = null; { let lo = -.99, hi = 5; if (npv(lo) * npv(hi) < 0){ for (let k = 0; k < 200; k++){ const mid = (lo + hi) / 2; if (npv(lo) * npv(mid) <= 0) hi = mid; else lo = mid; } tir = (Math.pow(1 + (lo + hi) / 2, 12) - 1) * 100; } }
    let ac = -V.investimento, payback = null; const acs = fl.map((x, i) => { ac += x; if (payback == null && ac >= 0) payback = i + 1; return ac; });
    const liqPorReal = V.exitoMedio / 100 * (1 - Pol.tributos / 100) * (1 - Pol.area / 100), equilibrio = liqPorReal ? cf / liqPorReal : null;
    const receita = ent.reduce((a, x) => a + x, 0), lucro = fl.reduce((a, x) => a + x, 0);
    return {ent, sai, fl, acs, vpl, tir, payback, equilibrio, receita, lucro, margem:receita ? lucro / receita * 100 : null, recCred, rec12:recCred.slice(0, 12).reduce((a, x) => a + x, 0)};
  }
  function telaViab(host){
    const F = P(), V = {...F.viab, ...(S.kcViab || {})}, base = fluxo(Math.max(24, V.horizonte), 100), R = viabilidade(V, base), Pol = C.P();
    const campo = (k, l, suf = "") => `<div class="fld"><label for="kv-${k}">${l}</label><input id="kv-${k}" data-kv="${k}" inputmode="decimal" value="${fmt(+V[k], Number.isInteger(+V[k]) ? 0 : 1)}${suf}"></div>`;
    const M = R.fl.map((x, i) => ({k:mesK(i + 1), bruto:R.ent[i], trib:0, area:0, sdr:0, custos:R.ent[i] - x, ac:R.acs[i]}));
    host.innerHTML = `<div class="card" style="display:flex;flex-direction:column;gap:12px"><div class="head" style="margin:0"><div><div class="eyebrow">Financeiro · viabilidade econômica</div><h3>Viabilidade da Kinsey Collections</h3><p class="sub" style="margin:2px 0 0">Carteiras atuais (fluxo base) somadas às novas carteiras previstas. Mude as premissas e o resultado recalcula.</p></div></div>
      <div class="form">${campo("investimento", "Investimento inicial (R$)")}${campo("taxaAno", "Taxa de desconto (% ao ano)")}${campo("horizonte", "Horizonte (meses)")}${campo("novasMes", "Novas carteiras por mês")}${campo("carteiraMedia", "Carteira média (R$)")}${campo("taxaRec", "Recuperação esperada (% da carteira)")}${campo("prazoRec", "Prazo médio de recuperação (meses)")}${campo("exitoMedio", "Taxa de êxito média (%)")}${campo("fixoMedio", "Honorários fixos por carteira (R$)")}${campo("reajusteCustos", "Reajuste anual dos custos (%)")}</div>
      <div class="kc-kpis"><div class="kc-kpi"><span>VPL</span><b class="${R.vpl >= 0 ? "g" : ""}">${brlC(R.vpl)}</b><small>a ${fmt(V.taxaAno, 1)}% ao ano</small></div><div class="kc-kpi"><span>TIR</span><b>${R.tir == null ? "—" : R.tir > 1000 ? "> 1.000%" : pc(R.tir)}</b><small>ao ano</small></div><div class="kc-kpi"><span>Payback</span><b>${R.payback ? R.payback + " meses" : "acima do horizonte"}</b></div>
        <div class="kc-kpi"><span>Ponto de equilíbrio</span><b>${brlC(R.equilibrio)}</b><small>recuperado por mês para cobrir ${brlC(base.custoFixo)} de custos</small></div><div class="kc-kpi"><span>Margem no horizonte</span><b>${R.margem == null ? "—" : pc(R.margem)}</b><small>receita ${brlC(R.receita)}</small></div><div class="kc-kpi"><span>Recuperado em 12 meses</span><b class="g">${brlC(R.rec12)}</b><small>meta da política: ${brlC(Pol.metas.recuperado)}</small></div></div>
      <div class="card" style="padding:12px">${grafico(M)}</div>
      <p class="sub" style="font-size:12.5px">Saídas incluem tributos (${Pol.tributos}%), a parcela da área jurídica (${Pol.area}% do êxito líquido) e os custos fixos das premissas do fluxo. Projeção de planejamento, sem garantia de resultado (política 7.5).</p>
      <div class="kc-row"><button type="button" class="btn" id="kv-x">Excel da viabilidade</button>${C.ed() && C.souGestor() ? `<button type="button" class="btn ghost" id="kv-sv">Gravar como premissas padrão</button>` : ""}</div></div>`;
    $$("[data-kv]", host).forEach(i => i.onchange = () => { S.kcViab = {...(S.kcViab || {}), [i.dataset.kv]:valor(i.value) ?? 0}; telaViab(host); });
    if ($("#kv-sv")) $("#kv-sv").onclick = () => save(Store.set("config", "col_fluxo", {...(S.config.col_fluxo || {}), viab:V})).then(() => toast("Premissas gravadas"));
    $("#kv-x").onclick = () => C.baixaXlsx([{nome:"Premissas", larguras:[40, 18], linhas:[[{v:"Kinsey Collections · viabilidade econômica", s:"t"}], [], ...Object.entries({"Investimento inicial":V.investimento, "Taxa de desconto (% a.a.)":V.taxaAno, "Horizonte (meses)":V.horizonte, "Novas carteiras por mês":V.novasMes, "Carteira média":V.carteiraMedia, "Recuperação esperada (%)":V.taxaRec, "Prazo médio (meses)":V.prazoRec, "Taxa de êxito média (%)":V.exitoMedio, "Fixos por carteira":V.fixoMedio, "Custos fixos mensais":base.custoFixo}).map(([a, b]) => [a, {v:b, s:"im"}]),
        [], ["VPL", {v:r2(R.vpl), s:"mg"}], ["TIR (% a.a.)", R.tir == null ? "—" : {v:R.tir / 100, s:"p"}], ["Payback (meses)", R.payback || "—"], ["Ponto de equilíbrio (recuperado/mês)", {v:r2(R.equilibrio || 0), s:"m"}]]},
      {nome:"Fluxo", larguras:[10, 16, 16, 16, 16], linhas:[["Mês", "Entradas", "Saídas", "Fluxo", "Acumulado"].map(v => ({v, s:"h"})), ...R.fl.map((x, i) => [mesK(i + 1), {v:r2(R.ent[i]), s:"m"}, {v:-r2(R.ent[i] - x), s:"m"}, {f:`B${i + 2}+C${i + 2}`, s:"m"}, {v:r2(R.acs[i]), s:"m"}])]}], "viabilidade");
  }
  C.aba("remuneracao", "fluxo", "Fluxo de caixa", telaFluxo, 4);
  C.aba("remuneracao", "viabilidade", "Viabilidade", telaViab, 6);
  window.KT_FLUXO = {pipeline, fluxo, viabilidade};
})();
