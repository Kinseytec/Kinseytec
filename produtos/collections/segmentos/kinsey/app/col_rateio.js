/* ================= KINSEY COLLECTIONS · REMUNERAÇÃO (POLÍTICA, ITENS 5 A 10) =================
   Para cada recuperação com êxito recebido pela Kinsey:
   - base líquida = êxito bruto − tributos estimados (16%, item 5.1.1);
   - 75% Kinsey BR e 25% área jurídica (5.1); na área, 10 p.p. gestão e responsabilidade técnica, 5 p.p. profissional
     que atuou diretamente (dividido na proporção registrada ou em partes iguais, 5.6) e 10 p.p. Fundo de
     Desenvolvimento da Área (5.2); sem profissional subordinado, os 5 p.p. vão à responsável técnica (5.3); piso da
     responsável técnica de 30% do bolo (5.4);
   - comissão de pré-vendas (SDR) de 5% da base líquida, paga pela parcela da Kinsey, quando a origem é comercial (8.1);
   - prêmio por superação da meta (6): recuperação acima de 120% da meta → acréscimo igual ao percentual de superação
     (mínimo 20%) sobre a parcela do profissional, pago pelo Fundo e limitado ao saldo;
   - originação direta de serviços por profissional do jurídico: 15% da receita de serviços líquida (8.2 a 8.5).
   Exigibilidade (9.1): valor recuperado, êxito integralmente recebido, sem litígio e atuação registrada. Pagamento até o
   10º dia útil do mês seguinte ao recebimento, com 10 dias para impugnação (9.2). */
if (window.KT_COL) (() => {
  const C = KT_COL, {brl, brlC, pc, dBR, hoje, valor} = C;
  const r2 = C.r2;
  function rateio(rec){
    const P = C.P(), bruto = +rec.taxaValor || 0, trib = bruto * P.tributos / 100, liq = bruto - trib, kinsey = liq * P.kinsey / 100, area = liq * P.area / 100;
    const profs = (rec.profs || []).filter(p => C.pessoa(p.id)?.papel === "prof"), rtP = C.RT(), rtId = C.equipe().find(p => p.papel === "rt")?.id || "rt";
    let rt = liq * P.gestao / 100, prof = liq * P.prof / 100, fundo = liq * P.fundo / 100; const pessoas = {};
    if (!profs.length){ rt += prof; prof = 0; }
    else { const tot = profs.reduce((a, p) => a + (+p.part || 0), 0); profs.forEach(p => { pessoas[p.id] = (pessoas[p.id] || 0) + prof * (tot ? (+p.part || 0) / tot : 1 / profs.length); }); }
    const piso = area * P.pisoRT / 100; if (rt < piso){ const falta = piso - rt; fundo -= falta; rt = piso; }
    pessoas[rtId] = (pessoas[rtId] || 0) + rt;
    const sdr = rec.origem === "comercial" ? liq * P.sdr / 100 : 0;
    const exig = {recuperado:+rec.valor > 0, recebido:!!rec.recebidoEm, semLitigio:!rec.litigio, registrado:(rec.profs || []).length > 0 || !!rec.opId};
    const devido = Object.values(exig).every(Boolean), pgto = rec.recebidoEm ? C.diaUtilMesSeguinte(rec.recebidoEm, P.diaUtilPgto) : "";
    return {bruto, trib, liq, kinsey, area, rt, prof, fundo, sdr, kinseyLiq:kinsey - sdr, pessoas, exig, devido, pgto, impugnaAte:pgto ? C.addDias(pgto, P.impugnacao) : ""};
  }
  /* prêmio por superação, por carteira (item 6) */
  function premios(op){
    const P = C.P(), R = C.recs(op.id), rec = R.reduce((a, x) => a + (+x.valor || 0), 0); if (!op.meta || rec <= op.meta * (1 + P.premioGatilho / 100)) return {sup:op.meta ? (rec / op.meta - 1) * 100 : 0, itens:[]};
    const sup = (rec / op.meta - 1) * 100, pct = Math.max(P.premioMin, sup), itens = [];
    const base = {}; R.forEach(x => { const r = rateio(x); if (!r.devido) return; Object.entries(r.pessoas).forEach(([id, v]) => { if (C.pessoa(id)?.papel === "prof") base[id] = (base[id] || 0) + v; }); });
    Object.entries(base).forEach(([id, v]) => itens.push({id, base:v, pct, premio:v * pct / 100}));
    return {sup, pct, itens};
  }
  function apuracao(ini, fim){
    const R = C.recs().filter(r => r.recebidoEm && r.recebidoEm >= ini && r.recebidoEm <= fim).map(r => ({r, x:rateio(r), op:C.byId(r.opId)}));
    const pessoas = {}; R.forEach(({x}) => { if (x.devido) Object.entries(x.pessoas).forEach(([id, v]) => pessoas[id] = (pessoas[id] || 0) + v); });
    const servs = C.lista("serv").filter(s => s.data >= ini && s.data <= fim).map(s => { const liq = (+s.valor || 0) * (1 - C.P().tributos / 100), orig = s.origem === "juridico" ? liq * C.P().origJur / 100 : 0; (s.profs || []).forEach(id => { pessoas[id] = (pessoas[id] || 0) + orig / (s.profs.length || 1); }); return {s, liq, orig}; });
    const tot = k => R.filter(y => y.x.devido).reduce((a, y) => a + y.x[k], 0);
    return {R, servs, pessoas, tot:{bruto:tot("bruto"), trib:tot("trib"), liq:tot("liq"), kinsey:tot("kinseyLiq"), sdr:tot("sdr"), area:tot("area"), fundo:tot("fundo")}};
  }
  function fundo(){
    const ent = C.recs().map(r => ({r, x:rateio(r)})).filter(y => y.x.devido).map(y => ({data:y.r.recebidoEm, valor:y.x.fundo, desc:`10 p.p. · ${C.byId(y.r.opId)?.nome || ""}`}));
    const pr = C.ops().flatMap(op => premios(op).itens.map(i => ({data:hoje(), valor:-i.premio, desc:`Prêmio por superação · ${C.pessoa(i.id)?.nome || i.id} · ${op.nome}`, prev:true})));
    const man = C.lista("fundo").map(f => ({data:f.data, valor:-(+f.valor || 0), desc:f.desc, id:f.id}));
    const L = [...ent, ...man, ...pr].sort((a, b) => String(a.data).localeCompare(b.data)); let s = 0; L.forEach(x => { s += x.valor; x.saldo = s; });
    return {L, saldo:s, entradas:ent.reduce((a, x) => a + x.valor, 0)};
  }

  /* ---------------- telas ---------------- */
  const mesIni = () => hoje().slice(0, 8) + "01";
  function telaApuracao(host){
    const ini = S.kcRi || C.addDias(mesIni(), -365), fim = S.kcRf || hoje(), A = apuracao(ini, fim);
    host.innerHTML = `<div class="card" style="display:flex;flex-direction:column;gap:12px"><div class="head" style="margin:0"><div><div class="eyebrow">Remuneração · política de recuperação de créditos</div><h3>Apuração do rateio da taxa de êxito</h3><p class="sub" style="margin:2px 0 0">Base líquida de tributos (${fmt(C.P().tributos, 0)}%), 75% Kinsey e 25% área jurídica (10 p.p. responsável técnica, 5 p.p. profissional, 10 p.p. Fundo). O registro no sistema é a única fonte de apuração (11.4).</p></div></div>
      <div class="kc-row"><label class="sub" for="kra-i">Recebidos de</label><input type="date" id="kra-i" value="${ini}"><label class="sub" for="kra-f">até</label><input type="date" id="kra-f" value="${fim}"><span class="kc-sp"></span><button type="button" class="btn" id="kra-x">Relatório de apuração (Excel)</button></div>
      <div class="kc-kpis"><div class="kc-kpi"><span>Êxito bruto devido</span><b>${brlC(A.tot.bruto)}</b><small>tributos ${brlC(A.tot.trib)}</small></div><div class="kc-kpi"><span>Base líquida</span><b>${brlC(A.tot.liq)}</b></div><div class="kc-kpi"><span>Kinsey BR (75%)</span><b>${brlC(A.tot.kinsey + A.tot.sdr)}</b><small>SDR ${brlC(A.tot.sdr)}</small></div><div class="kc-kpi"><span>Área jurídica (25%)</span><b class="g">${brlC(A.tot.area)}</b><small>Fundo ${brlC(A.tot.fundo)}</small></div></div>
      <div class="eyebrow">Por profissional</div><div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Profissional</th><th>Papel</th><th class="n">Valor apurado</th></tr></thead><tbody>${Object.entries(A.pessoas).map(([id, v]) => `<tr><td>${esc(C.pessoa(id)?.nome || id)}</td><td>${esc(C.pessoa(id)?.cargo || "")}</td><td class="n">${brl(v)}</td></tr>`).join("") || `<tr><td colspan="3" class="sub">Nenhum valor devido no período.</td></tr>`}</tbody></table></div>
      <div class="eyebrow">Recuperações do período</div><div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Recebido</th><th>Carteira</th><th class="n">Êxito bruto</th><th class="n">Líquido</th><th class="n">Kinsey</th><th class="n">Resp. técnica</th><th class="n">Profissional</th><th class="n">Fundo</th><th>Exigibilidade</th><th>Pagamento</th></tr></thead><tbody>
        ${A.R.map(({r, x, op}) => `<tr><td>${dBR(r.recebidoEm)}</td><td>${esc(op?.nome || "")}</td><td class="n">${brl(x.bruto)}</td><td class="n">${brl(x.liq)}</td><td class="n">${brl(x.kinsey)}</td><td class="n">${brl(x.rt)}</td><td class="n">${brl(x.prof)}</td><td class="n">${brl(x.fundo)}</td><td>${x.devido ? `<span class="kc-tag verde">devido</span>` : `<span class="kc-tag verm">${!x.exig.semLitigio ? "pendência" : "incompleto"}</span>`}</td><td>${x.devido ? `${dBR(x.pgto)} <span class="sub" style="font-size:11px">impugnação até ${dBR(x.impugnaAte)}</span>` : "—"}</td></tr>`).join("") || `<tr><td colspan="10" class="sub">Nenhum êxito recebido no período. Registre a recuperação e a data em que a Kinsey recebeu o êxito.</td></tr>`}</tbody></table></div>
      <details><summary style="cursor:pointer;font-weight:600">Serviços originados (item 8.2: 15% para o profissional do jurídico)</summary><div style="display:flex;flex-direction:column;gap:8px;margin-top:8px">
        ${A.servs.map(({s, liq, orig}) => `<div class="kc-row" style="font-size:13px">${dBR(s.data)} · ${esc(C.byId(s.opId)?.nome || s.desc || "")} · ${brl(+s.valor)} · líquido ${brl(liq)} · originação ${brl(orig)}</div>`).join("") || `<p class="sub">Nenhum serviço registrado no período.</p>`}
        ${C.ed() ? `<div class="form"><div class="fld"><label for="ksv-d">Recebido em</label><input type="date" id="ksv-d" value="${hoje()}"></div><div class="fld"><label for="ksv-v">Honorários fixos recebidos (R$)</label><input id="ksv-v" inputmode="decimal"></div><div class="fld"><label for="ksv-o">Carteira</label><select id="ksv-o"><option value="">—</option>${C.ops().map(o => `<option value="${o.id}">${esc(o.nome)}</option>`).join("")}</select></div>
          <div class="fld"><label for="ksv-or">Origem</label><select id="ksv-or"><option value="comercial">Equipe comercial</option><option value="juridico">Profissional do jurídico (8.2)</option><option value="kinsey">Sócios</option></select></div><div class="fld full"><label>Profissionais que originaram</label>${C.equipe().filter(p => p.papel !== "gestor").map(p => `<label class="check"><input type="checkbox" data-sp="${p.id}"> ${esc(p.nome)}</label>`).join(" ")}</div>
          <div class="fld full"><button type="button" class="btn" id="ksv-go">Registrar serviço recebido</button></div></div>` : ""}</div></details></div>`;
    $("#kra-i").onchange = e => { S.kcRi = e.target.value; telaApuracao(host); }; $("#kra-f").onchange = e => { S.kcRf = e.target.value; telaApuracao(host); };
    if ($("#ksv-go")) $("#ksv-go").onclick = async () => { const v = valor($("#ksv-v").value); if (!v){ toast("Informe o valor"); return; } await C.grava(C.novoId("serv"), {tipo:"serv", data:$("#ksv-d").value, valor:v, opId:$("#ksv-o").value, origem:$("#ksv-or").value, profs:$$("[data-sp]").filter(x => x.checked).map(x => x.dataset.sp)}); toast("Serviço registrado"); };
    $("#kra-x").onclick = () => {
      const h = ["Recebido", "Carteira", "Recuperado", "Êxito bruto", "Tributos", "Base líquida", "Kinsey BR", "SDR", "Responsável técnica", "Profissional", "Fundo", "Devido", "Pagamento"].map(v => ({v, s:"h"}));
      const rows = A.R.map(({r, x, op}) => [r.recebidoEm, op?.nome || "", {v:r2(+r.valor), s:"m"}, {v:r2(x.bruto), s:"m"}, {v:r2(x.trib), s:"m"}, {v:r2(x.liq), s:"m"}, {v:r2(x.kinseyLiq), s:"m"}, {v:r2(x.sdr), s:"m"}, {v:r2(x.rt), s:"m"}, {v:r2(x.prof), s:"m"}, {v:r2(x.fundo), s:"m"}, x.devido ? "sim" : "não", x.pgto]);
      const ind = Object.entries(A.pessoas).map(([id, v]) => [C.pessoa(id)?.nome || id, C.pessoa(id)?.cargo || "", {v:r2(v), s:"mg"}]);
      C.baixaXlsx([{nome:"Apuração", larguras:[12, 32, 16, 14, 14, 14, 14, 12, 16, 14, 14, 8, 12], linhas:[[{v:"Kinsey Collections · Relatório de apuração", s:"t"}], [`Recebimentos de ${dBR(ini)} a ${dBR(fim)} · política de recuperação de créditos, itens 5 a 9`], [], h, ...rows]},
        {nome:"Por profissional", larguras:[38, 40, 18], linhas:[[{v:"Memória individual", s:"t"}], [`Impugnação fundamentada em até ${C.P().impugnacao} dias do recebimento deste relatório (item 9.2)`], [], [{v:"Profissional", s:"h"}, {v:"Função", s:"h"}, {v:"Valor (R$)", s:"h"}], ...ind]}], `apuracao_${ini}_${fim}`); };
  }
  function telaFundo(host){
    const F = fundo(), P = C.P(), E = C.equipe(), tot = C.recs().filter(r => r.recebidoEm).reduce((a, r) => a + (+r.valor || 0), 0);
    host.innerHTML = `<div class="card" style="display:flex;flex-direction:column;gap:12px"><div class="head" style="margin:0"><div><div class="eyebrow">Remuneração · item 5.5</div><h3>Fundo de Desenvolvimento da Área</h3><p class="sub" style="margin:2px 0 0">Reinvestível: equipamentos, licenças, cursos, contratações, prêmios por superação e reforço da responsável técnica. A cada ${P.fundoCiclo} meses, até ${P.fundoDistMax}% do saldo pode ser distribuído, por deliberação expressa (5.5.3).</p></div></div>
      <div class="kc-kpis"><div class="kc-kpi"><span>Entradas (10 p.p.)</span><b>${brlC(F.entradas)}</b></div><div class="kc-kpi"><span>Saldo</span><b class="g">${brlC(F.saldo)}</b><small>inclui prêmios previstos</small></div><div class="kc-kpi"><span>Distribuição máxima (${P.fundoDistMax}%)</span><b>${brlC(Math.max(0, F.saldo) * P.fundoDistMax / 100)}</b><small>facultativa, sem direito adquirido</small></div></div>
      ${C.ed() && C.souGestor() ? `<div class="kc-row"><input type="date" id="kfu-d" value="${hoje()}"><input id="kfu-v" inputmode="decimal" placeholder="Valor (R$)" style="width:140px"><input id="kfu-t" placeholder="Aplicação (ex.: licenças, curso)" style="flex:1;min-width:200px"><button type="button" class="btn" id="kfu-go">Registrar saída</button></div>` : ""}
      <div class="kc-wrap" style="max-height:340px;overflow:auto"><table class="kc-tbl"><thead><tr><th>Data</th><th>Movimento</th><th class="n">Valor</th><th class="n">Saldo</th></tr></thead><tbody>${F.L.slice().reverse().map(x => `<tr><td>${dBR(x.data)}</td><td>${esc(x.desc)}${x.prev ? ` <span class="kc-tag">previsto</span>` : ""}</td><td class="n">${brl(x.valor)}</td><td class="n">${brl(x.saldo)}</td></tr>`).join("") || `<tr><td colspan="4" class="sub">Sem movimentos.</td></tr>`}</tbody></table></div>
      <div class="eyebrow">Simulação da distribuição pelos pesos (5.5.5: responsabilidade técnica ${P.pesos.rt}%, volume com atuação direta ${P.pesos.volume}%, desempenho ${P.pesos.desempenho}%)</div>
      <div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Profissional</th><th class="n">Resp. técnica</th><th class="n">Volume direto</th><th class="n">Desempenho (avaliação do gestor, 0 a 10)</th><th class="n">Valor simulado</th></tr></thead><tbody id="kfu-sim"></tbody></table></div></div>`;
    const vol = id => C.recs().filter(r => r.recebidoEm && (r.profs || []).some(p => p.id === id)).reduce((a, r) => a + (+r.valor || 0), 0);
    const sim = () => { const dist = Math.max(0, F.saldo) * P.fundoDistMax / 100, L = E.filter(p => p.papel !== "gestor"), notas = S.kcNotas || {};
      const sc = L.map(p => { const rt = p.papel === "rt" ? 1 : 0, v = tot ? vol(p.id) / tot : 0, d = (notas[p.id] ?? 5) / 10; return {p, rt, v, d}; });
      const sum = k => sc.reduce((a, x) => a + x[k], 0) || 1, peso = x => P.pesos.rt / 100 * x.rt / sum("rt") + P.pesos.volume / 100 * x.v / sum("v") + P.pesos.desempenho / 100 * x.d / sum("d");
      $("#kfu-sim").innerHTML = sc.map(x => `<tr><td>${esc(x.p.nome)}</td><td class="n">${x.rt ? "sim" : "—"}</td><td class="n">${pc(x.v * 100, 0)}</td><td class="n"><input data-nt="${x.p.id}" inputmode="decimal" style="width:60px" value="${notas[x.p.id] ?? 5}"></td><td class="n">${brl(dist * peso(x))}</td></tr>`).join("");
      $$("[data-nt]").forEach(i => i.onchange = () => { S.kcNotas = {...(S.kcNotas || {}), [i.dataset.nt]:valor(i.value) ?? 5}; sim(); }); };
    sim();
    if ($("#kfu-go")) $("#kfu-go").onclick = async () => { const v = valor($("#kfu-v").value); if (!v || !$("#kfu-t").value.trim()){ toast("Informe valor e aplicação"); return; } await C.grava(C.novoId("fundo"), {tipo:"fundo", data:$("#kfu-d").value, valor:v, desc:$("#kfu-t").value.trim()}); toast("Saída registrada"); };
  }
  function telaMetas(host){
    const P = C.P(), tx = S.kcTxRef || 20, base = P.metas.recuperado * tx / 100, liq = base * (1 - P.tributos / 100), part = (S.kcPart ?? P.metas.participacao) / 100;
    const area = liq * P.area / 100, prof = liq * P.prof / 100 * part, rt = liq * (P.gestao / 100) + liq * P.prof / 100 * (1 - part), fundo = liq * P.fundo / 100;
    host.innerHTML = `<div class="card" style="display:flex;flex-direction:column;gap:12px"><div class="head" style="margin:0"><div><div class="eyebrow">Remuneração · itens 4.5 e 7.2</div><h3>Projeção da meta anual</h3><p class="sub" style="margin:2px 0 0">Projeção de planejamento: não é promessa, garantia nem piso de remuneração (7.5).</p></div></div>
      <div class="kc-row"><label class="sub" for="kme-t">Taxa de êxito média (%)</label><input id="kme-t" inputmode="decimal" value="${fmt(tx, 1)}" style="width:80px"><label class="sub" for="kme-p">Participação direta do profissional (%)</label><input id="kme-p" inputmode="decimal" value="${fmt(part * 100, 0)}" style="width:80px"></div>
      <div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Linha</th><th>Cálculo</th><th class="n">Valor anual</th><th class="n">% da base líquida</th></tr></thead><tbody>
        <tr><td>Créditos recuperados</td><td>Meta do ciclo</td><td class="n">${brl(P.metas.recuperado, 0)}</td><td class="n">—</td></tr><tr><td>Êxito bruto</td><td>${fmt(tx, 1)}% sobre o recuperado</td><td class="n">${brl(base, 0)}</td><td class="n">—</td></tr><tr><td>Tributos</td><td>${fmt(P.tributos, 0)}%</td><td class="n">${brl(base - liq, 0)}</td><td class="n">—</td></tr>
        <tr><td><b>Base líquida</b></td><td></td><td class="n"><b>${brl(liq, 0)}</b></td><td class="n">100%</td></tr><tr><td>Kinsey BR</td><td>${P.kinsey}%</td><td class="n">${brl(liq * P.kinsey / 100, 0)}</td><td class="n">${P.kinsey}%</td></tr>
        <tr><td>Responsável técnica</td><td>${P.gestao} p.p. + ${P.prof} p.p. sem analista</td><td class="n">${brl(rt, 0)}</td><td class="n">${pc(rt / liq * 100)}</td></tr><tr><td>Profissional jurídico</td><td>${P.prof} p.p. em ${fmt(part * 100, 0)}% do volume</td><td class="n">${brl(prof, 0)}</td><td class="n">${pc(prof / liq * 100)}</td></tr>
        <tr><td>Fundo de Desenvolvimento</td><td>${P.fundo} p.p.</td><td class="n">${brl(fundo, 0)}</td><td class="n">${pc(fundo / liq * 100)}</td></tr><tr><td><b>Área jurídica</b></td><td>${P.area}%</td><td class="n"><b class="kc-gold">${brl(area, 0)}</b></td><td class="n">${P.area}%</td></tr></tbody></table></div>
      <p class="sub">Venda de serviços: meta de ${brl(P.metas.servicos, 0)} no ciclo. Fundo em ${P.fundoCiclo} meses: ${brl(fundo * P.fundoCiclo / 12, 0)}, com distribuição de até ${brl(fundo * P.fundoCiclo / 12 * P.fundoDistMax / 100, 0)}.</p></div>`;
    $("#kme-t").onchange = e => { S.kcTxRef = valor(e.target.value) || 20; telaMetas(host); }; $("#kme-p").onchange = e => { S.kcPart = valor(e.target.value) ?? 50; telaMetas(host); };
  }
  function telaParam(host){
    const P = C.P(), E = C.equipe(), ok = C.ed() && C.souGestor(), dis = ok ? "" : "disabled", ct = S.config?.col_contato || {email:"contato@kinsey.com.br", fone:"", site:"www.kinsey.com.br"};
    const F = (k, l, v) => `<div class="fld"><label for="kpa-${k}">${l}</label><input id="kpa-${k}" inputmode="decimal" value="${esc(fmt(+v, 2))}" ${dis}></div>`;
    host.innerHTML = `<form class="card" id="kpa" novalidate style="display:flex;flex-direction:column;gap:12px"><div class="head" style="margin:0"><div><div class="eyebrow">Remuneração · parâmetros</div><h3>Parâmetros da política</h3><p class="sub" style="margin:2px 0 0">${esc(P.versao)}. A revisão dos percentuais de rateio e das regras do Fundo depende de deliberação conjunta do gestor e da responsável técnica (12.2); vale para operações iniciadas após a comunicação.</p></div>${ok ? "" : `<span class="kc-tag">só o gestor altera</span>`}</div>
      <div class="form">${F("tr", "Tributos sobre o faturamento (%)", P.tributos)}${F("ki", "Kinsey BR (%)", P.kinsey)}${F("ar", "Área jurídica (%)", P.area)}${F("ge", "Gestão e responsabilidade técnica (p.p.)", P.gestao)}${F("pr", "Profissional direto (p.p.)", P.prof)}${F("fu", "Fundo (p.p.)", P.fundo)}${F("pi", "Piso da responsável técnica (% do bolo)", P.pisoRT)}${F("sd", "SDR (% da base líquida)", P.sdr)}${F("oj", "Originação pelo jurídico (% dos serviços)", P.origJur)}
        ${F("pj", "Filtro: valor mínimo pessoa jurídica (R$)", P.filtro.pjMin)}${F("pf", "Filtro: valor mínimo pessoa física (R$)", P.filtro.pfMin)}${F("mr", "Meta anual de recuperação (R$)", P.metas.recuperado)}${F("ms", "Meta anual de serviços (R$)", P.metas.servicos)}
        <div class="fld"><label for="kpa-em">E-mail de contato nas comunicações</label><input id="kpa-em" value="${esc(ct.email)}" ${dis}></div><div class="fld"><label for="kpa-fo">Telefone</label><input id="kpa-fo" value="${esc(ct.fone)}" ${dis}></div></div>
      <div class="eyebrow">Equipe da área</div>${E.map((p, i) => `<div class="kc-row"><input data-en="${i}" value="${esc(p.nome)}" style="flex:2;min-width:180px" ${dis}><input data-ec="${i}" value="${esc(p.cargo)}" style="flex:2;min-width:180px" ${dis}><input data-ee="${i}" value="${esc(p.email || "")}" placeholder="e-mail" style="flex:1.4;min-width:160px" ${dis}><span class="kc-tag azul">${p.papel === "rt" ? "responsável técnica" : p.papel === "gestor" ? "gestor" : "profissional"}</span></div>`).join("")}
      ${ok ? `<div class="kc-row"><button type="button" class="btn ghost" id="kpa-add">Incluir profissional</button><span class="kc-sp"></span><button type="submit" class="btn primary">Gravar parâmetros</button></div>` : ""}</form>`;
    if (!ok) return;
    $("#kpa-add").onclick = async () => { const L = [...E, {id:"p" + uid().slice(-5), nome:"Novo profissional", papel:"prof", cargo:"Profissional jurídico"}]; await save(Store.set("config", "col_equipe", {lista:L})); };
    $("#kpa").onsubmit = async e => { e.preventDefault(); const v = k => valor($("#kpa-" + k).value);
      if (Math.abs(v("ki") + v("ar") - 100) > .01 || Math.abs(v("ge") + v("pr") + v("fu") - v("ar")) > .01){ toast("Confira: Kinsey + área = 100% e gestão + profissional + fundo = área."); return; }
      await save(Store.set("config", "col_politica", {tributos:v("tr"), kinsey:v("ki"), area:v("ar"), gestao:v("ge"), prof:v("pr"), fundo:v("fu"), pisoRT:v("pi"), sdr:v("sd"), origJur:v("oj"), filtro:{pjMin:v("pj"), pfMin:v("pf"), pfAceita:true}, metas:{...P.metas, recuperado:v("mr"), servicos:v("ms")}, em:nowISO(), por:Store.me?.email || ""}));
      await save(Store.set("config", "col_equipe", {lista:E.map((p, i) => ({...p, nome:$(`[data-en="${i}"]`).value.trim(), cargo:$(`[data-ec="${i}"]`).value.trim(), email:$(`[data-ee="${i}"]`).value.trim()}))}));
      await save(Store.set("config", "col_contato", {email:$("#kpa-em").value.trim(), fone:$("#kpa-fo").value.trim(), site:"www.kinsey.com.br"})); toast("Parâmetros gravados"); };
  }
  C.aba("remuneracao", "apuracao", "Apuração", telaApuracao, 10);
  C.aba("remuneracao", "fundo", "Fundo da área", telaFundo, 20);
  C.aba("remuneracao", "metas", "Metas", telaMetas, 30);
  C.aba("remuneracao", "parametros", "Parâmetros", telaParam, 40);
  window.KT_RAT = {rateio, premios, apuracao, fundo};
})();
