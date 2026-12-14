/* ================= KINSEY CAPITAL · ABA "REFORMA TRIBUTÁRIA" (MENU) =================
   Os impactos da reforma tributária (EC 132/2023 e LC 214/2025) sobre os tributos e o fluxo de caixa da empresa
   cadastrada, com ênfase no segmento (CNAE) e no regime tributário (lucro real, presumido ou Simples Nacional):
   - tributos sobre a venda ano a ano de 2026 a 2033 (PIS/Cofins, IPI, ICMS e ISS saindo; CBS, IBS e Imposto Seletivo entrando);
   - IRPJ e CSLL pelo regime do cadastro;
   - fluxo de caixa com e sem a reforma até 2033, com a perpetuidade a partir de 2033 (é o mesmo FCD do valuation);
   - o que muda para o segmento e as premissas editáveis (as mesmas da aba Reforma tributária do valuation).
   Não é uma análise tributária: é o efeito econômico no valor, para negociar com números e premissas à vista. */
if (window.KT_VAL && window.KT_DD && window.KT_REFORMA) (() => {
  const D = KT_DD, {mi, pc, div} = D;
  const k = (l, v, sm) => `<div class="dd-k"><span>${l}</span><b>${v}</b>${sm ? `<small>${sm}</small>` : ""}</div>`;
  const sinal = v => v == null || !isFinite(v) ? "—" : (v >= 0 ? "+" : "−") + mi(Math.abs(v));
  const cor = v => v < 0 ? "var(--bad)" : v > 0 ? "var(--ok)" : "inherit";
  const REGIMES = ["Lucro real", "Lucro presumido", "Simples Nacional"];
  const TRAT_TXT = {geral:"alíquota geral (CBS + IBS cheios)", r30:"redução de 30% nas alíquotas", r60:"redução de 60% nas alíquotas", zero:"alíquota zero", esp:"regime específico (a lei define base e alíquotas próprias)"};

  function regimeCard(s){
    const p = s.perfil || {}, ed = D.ed() ? "" : "disabled", Pm = KT_REFORMA.premissas(s);
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div><div class="eyebrow">Cadastro tributário</div><h3 style="margin:2px 0 0">Regime e atividade</h3></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end">
        <div class="fld" style="min-width:200px;flex:1"><label for="rt-reg">Regime tributário atual</label><select id="rt-reg" ${ed}><option value="">Não informado</option>${REGIMES.map(r => `<option ${r === p.regime ? "selected" : ""}>${r}</option>`).join("")}</select></div>
        <div class="sub" style="flex:2;min-width:220px;margin:0;font-size:12.5px">CNAE <b>${esc(Pm.cnae.replace(/^(\d{4})(\d)(\d{2})$/, "$1-$2/$3"))}</b>${s.receita?.cnaeDesc ? ` · ${esc(s.receita.cnaeDesc)}` : ""} · setor ${esc(Pm.setor)}<br>Tratamento na reforma: <b>${esc(TRAT_TXT[Pm.trat] || Pm.trat)}</b>${Pm.sugMot ? ` (sugestão pelo CNAE: ${esc(Pm.sugMot)})` : ""}${Pm.isMot ? ` · Imposto Seletivo: ${esc(Pm.isMot)}` : ""}</div></div>
      ${!p.regime ? `<div class="banner">Informe o regime tributário: ele muda o cálculo do IRPJ e da CSLL no fluxo de caixa e o efeito da reforma (o Simples Nacional continua no regime único).</div>` : ""}</div>`;
  }
  function mudancas(s, M){
    const Pm = M.Pm, simples = M.simples;
    const L = [
      ["2026", "Ano de teste: CBS de 0,9% e IBS de 0,1% destacados na nota e compensados com PIS/Cofins; sem efeito no caixa."],
      ["2027", "CBS substitui PIS e Cofins; IPI zerado (exceto produtos com industrialização na Zona Franca de Manaus); começa o Imposto Seletivo."],
      ["2029 a 2032", "ICMS e ISS caem para 90%, 80%, 70% e 60% das alíquotas; o IBS ocupa a parte reduzida. Benefícios fiscais de ICMS acabam junto."],
      ["2033", "ICMS e ISS extintos; IBS e CBS plenos. É o regime da perpetuidade do valuation."]];
    const seg = [`Tratamento estimado para a atividade: ${TRAT_TXT[Pm.trat] || Pm.trat}${Pm.sugMot ? ` (${Pm.sugMot})` : ""}.`,
      `Crédito amplo: tudo o que a empresa compra com CBS e IBS gera crédito (estimado em ${fmt(Pm.cred, 0)}% dos custos e despesas, com aproveitamento de ${fmt(Pm.aprov, 0)}%).`,
      `Clientes empresas (${fmt(Pm.b2b, 0)}% da receita, estimado) tomam o crédito: aumento de carga tende a ser repassado; para o consumidor final, repasse de ${fmt(Pm.rep, 0)}%.`,
      ...(Pm.isMot ? [`Imposto Seletivo: ${Pm.isMot} (alíquota ${Pm.is ? fmt(Pm.is, 2) + "% da receita" : "a definir em lei; informe para simular"}).`] : []),
      simples ? "Simples Nacional: a empresa continua no DAS; clientes empresas só aproveitam o crédito do valor pago no Simples. Avalie recolher IBS e CBS por fora se a receita for majoritariamente com empresas." : "",
      "Split payment: a CBS e o IBS são retidos no recebimento e os créditos das compras ficam a compensar ou a ressarcir. O fluxo de caixa usa uma estimativa do capital de giro adicional; o cálculo efetivo, com os extratos bancários, é um trabalho à parte de reforma tributária."].filter(Boolean);
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><h3>O que muda para a empresa e o segmento</h3>
      <div class="tbl"><table><tbody>${L.map(([a, t]) => `<tr><td class="mono" style="white-space:nowrap"><b>${a}</b></td><td style="font-size:12.5px">${t}</td></tr>`).join("")}</tbody></table></div>
      <ul style="margin:0;padding-left:18px;font-size:12.5px;display:flex;flex-direction:column;gap:4px">${seg.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>`;
  }
  const BG = d => d > .001 ? "background:rgba(255,90,90,.16)" : d < -.001 ? "background:rgba(60,200,120,.14)" : "";
  function impostos(RF, X){
    const A = RF.anos;
    const linha = (rot, f, b) => `<tr><td>${b ? `<b>${rot}</b>` : rot}</td>${A.map(a => `<td class="dd-num">${b ? `<b>${f(a)}</b>` : f(a)}</td>`).join("")}</tr>`;
    /* tributo: valor do ano, com destaque quando sobe ou cai em % da receita frente ao ano anterior */
    const trib = (rot, k, b) => `<tr><td>${b ? `<b>${rot}</b>` : rot}</td>${A.map((a, i) => { const p = i ? A[i - 1] : null, d = p ? div(a.trib[k], a.rl) - div(p.trib[k], p.rl) : 0;
      return `<td class="dd-num" style="${BG(d)}" title="${d ? (d > 0 ? "sobe " : "cai ") + fmt(Math.abs(d) * 100, 1) + " p.p. da receita" : ""}">${b ? `<b>${mi(a.trib[k])}</b>` : mi(a.trib[k])}${d > .001 ? " ▲" : d < -.001 ? " ▼" : ""}</td>`; }).join("")}</tr>`;
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div><div class="eyebrow">Tributos sobre a venda, líquidos de créditos</div><h3 style="margin:2px 0 0">Impostos ano a ano na transição</h3></div>
      <div class="tbl"><table style="font-size:12.5px"><thead><tr><th>Tributo</th>${A.map(a => `<th class="dd-num">${a.y}</th>`).join("")}</tr></thead><tbody>
        ${linha("Receita líquida", a => mi(a.rl))}
        ${linha("<b style=\"color:#F2C14E\">Alíquota CBS · IBS usada</b>", a => a.al?.novo ? `<span style="color:#F2C14E">${p2(a.al.cbs)} · ${p2(a.al.ibs)}</span>` : "teste")}
        ${trib("PIS/Cofins e IPI", "pcIpi")}${trib("ICMS e ISS", "icmsIss")}
        ${trib("CBS (federal)", "cbs")}${trib("IBS (estados e municípios)", "ibs")}${trib("Imposto Seletivo", "is")}
        ${trib("Total sobre a venda", "total", true)}${linha("% da receita líquida", a => pc(div(a.trib.total, a.rl)))}
        ${linha("Variação × tributos atuais", a => `<span style="color:${cor(-(a.trib.total - a.trib.atual))}">${sinal(a.trib.total - a.trib.atual)}</span>`)}
        ${linha("Parte repassada ao preço", a => mi(a.trib.repasse))}
        ${linha(`IRPJ e CSLL (${X.reg === "presumido" ? "lucro presumido" : X.reg === "simples" ? "no DAS" : "lucro real"})`, a => mi(a.ir))}
        <tr><td style="font-size:11.5px" class="sub">Etapa</td>${A.map(a => `<td class="sub" style="font-size:10.5px;min-width:90px">${esc(a.etapa)}</td>`).join("")}</tr>
      </tbody></table></div><p class="sub" style="margin:0;font-size:12px">▲ em vermelho: o tributo sobe em % da receita frente ao ano anterior; ▼ em verde: cai. ${esc(X.regTxt)}. Valores anuais na projeção de receita do valuation (cenário moderado).</p></div>`;
  }
  /* alíquotas usadas no cálculo: destaque no topo do fluxo e linhas ano a ano */
  const p2 = v => `${fmt(v * 100, 2)}%`;
  function aliqBox(RF){
    const M = RF.M, Pm = M.Pm, R = KT_REFORMA.REF, red = M.red || 0, ref = (Pm.cbs + Pm.ibs) / 100;
    const dif = Math.abs(Pm.cbs - R.cbs.v) > 1e-9 || Math.abs(Pm.ibs - R.ibs.v) > 1e-9, a27 = KT_REFORMA.aliq(M, 2027);
    const trat = red ? ` · com a redução de ${fmt(red * 100, 0)}% do tratamento: CBS ${p2(M.cbs)} e IBS ${p2(M.ibs)} (${p2(M.cbs + M.ibs)})` : "";
    return `<div class="banner" style="margin:0;border-color:#F2C14E;background:rgba(242,193,78,.12)"><b>Alíquotas usadas no cálculo até 2033:</b> CBS <b>${p2(Pm.cbs / 100)}</b> · IBS <b>${p2(Pm.ibs / 100)}</b> · referência total <b>${p2(ref)}</b>${trat}.
      ${M.simples ? " Empresa no Simples Nacional: sem IBS e CBS por fora no cálculo." : ""} ${Pm.cen === "fazenda" ? "Cenário de estudo: CBS 8,8% (estimativa do Ministério da Fazenda, 2024)." : Pm.cen === "tcu11" ? "Cenário de estudo: CBS 11,3% (cálculo do TCU, não adotado pelo Senado)." : Pm.cen === "manual" ? "Alíquotas informadas manualmente pelo consultor para esta empresa." : "Padrão do sistema: CBS 10,5% (fixada pelo Senado para 2027, Resolução nº 61/2026) e IBS 17,7% (estimativa do Ministério da Fazenda)."}${Pm.cbsAntiga ? " A empresa tinha a CBS antiga salva (8,8% ou 11,3%): o cálculo passou para a alíquota fixada pelo Senado (10,5%)." : ""}
      ${a27.novo ? `<div style="margin:4px 0 0;font-size:12px">2027 e 2028: CBS <b>${p2(a27.cbs)}</b> e IBS <b>${p2(a27.ibs)}</b> (0,1 p.p. da CBS passa para o IBS, ajustado pela redução do setor); de 2029 a 2032 o IBS entra na proporção da saída do ICMS e do ISS; em 2033, CBS ${p2(M.cbs)} e IBS ${p2(M.ibs)}.</div>` : ""}
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;margin:8px 0 0">
        <div class="fld" style="min-width:230px;flex:1.5;margin:0"><label for="rt-cen">Alíquotas para o estudo</label><select id="rt-cen">${Object.entries(KT_REFORMA.CEN).map(([k, c]) => `<option value="${k}" ${Pm.cen === k ? "selected" : ""}>${esc(c.nome)}</option>`).join("")}</select></div>
        <div class="fld" style="min-width:90px;flex:.6;margin:0"><label for="rt-cbs">CBS (%)</label><input id="rt-cbs" type="number" step="0.01" value="${Pm.cbs}"></div>
        <div class="fld" style="min-width:90px;flex:.6;margin:0"><label for="rt-ibs">IBS (%)</label><input id="rt-ibs" type="number" step="0.01" value="${Pm.ibs}"></div>
        <button type="button" class="btn sm primary" id="rt-cen-ok">Aplicar no valuation</button></div>
      <div class="sub" style="margin:4px 0 0;font-size:11.5px">A CBS de 10,5% foi fixada pelo Senado para 2027 (Resolução nº 61/2026); o IBS ainda não tem referência fixada. Mudança de alíquota muda o valuation: acompanhe as notícias da reforma no topo desta aba e, para simular, altere as alíquotas em Premissas.</div></div>`;
  }
  function fluxo(RF){
    const A = RF.anos, linha = (rot, f, b) => `<tr><td>${b ? `<b>${rot}</b>` : rot}</td>${A.map(a => `<td class="dd-num">${b ? `<b>${f(a)}</b>` : f(a)}</td>`).join("")}</tr>`;
    const al = (rot, f) => `<tr style="background:rgba(242,193,78,.10)"><td><b>${rot}</b></td>${A.map(a => `<td class="dd-num" style="color:#F2C14E"><b>${a.al ? f(a.al) : "—"}</b></td>`).join("")}</tr>`;
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div><div class="eyebrow">Fluxo de caixa descontado até 2033 · perpetuidade a partir de 2033</div><h3 style="margin:2px 0 0">Fluxo de caixa com os impactos da reforma</h3></div>
      ${aliqBox(RF)}
      ${KT_UN.com("mil", () => `<div class="tbl"><table style="font-size:12.5px"><thead><tr><th>${KT_UN.rot()}</th>${A.map(a => `<th class="dd-num">${a.y}</th>`).join("")}</tr></thead><tbody>
        ${al("Alíquota CBS usada", x => x.novo ? p2(x.cbs) : "teste")}${al("Alíquota IBS usada", x => x.novo ? p2(x.ibs) : "teste")}${al("ICMS e ISS mantidos", x => Math.round(x.icms * 100) + "%")}
        ${linha("EBITDA sem a reforma", a => mi(a.ebSem))}
        ${linha("Impacto da reforma", a => a.d ? `<span style="color:${cor(a.d)}">${sinal(a.d)}</span>` : "—")}
        ${linha("EBITDA com a reforma", a => mi(a.ebCom), true)}
        ${linha("Capital de giro do split payment (estimativa)", a => a.sp ? `<span style="color:var(--bad)">${mi(a.sp)}</span>` : "—")}
        ${linha("(−) Variação do capital de giro do split (estimativa)", a => a.dsp ? `<span style="color:${cor(-a.dsp)}">${sinal(-a.dsp)}</span>` : "—")}
        ${linha("Fluxo de caixa livre sem a reforma", a => mi(a.fclSem))}
        ${linha("Fluxo de caixa livre com a reforma", a => mi(a.fclCom), true)}
      </tbody></table></div>`)}
      <div class="dd-kpis">${k("Enterprise value com a reforma", `${mi(RF.min)} a ${mi(RF.max)}`, "usado no valuation e no dossiê")}${k("Sem a reforma", `${mi(RF.semMin)} a ${mi(RF.semMax)}`, "mesmo FCD, tributos atuais")}${k("Impacto no valor", `<i style="font-style:normal;color:${cor(RF.imp)}">${sinal(RF.imp)}</i>`, `${pc(div(RF.imp, RF.semC))} do valor sem a reforma`)}${k("EBITDA em 2033", sinal(RF.pleno) + "/ano", "regime pleno, base da perpetuidade")}${k("Split payment · estimativa", mi(RF.spFim), `2033 · efeito no valor ${sinal(RF.impSplit)}`)}</div>
      <p class="sub" style="margin:0;font-size:12px">Split payment: o banco retém a CBS e o IBS no recebimento e os créditos das compras ficam a compensar ou a ressarcir. Estimativa pelo prazo de recebimento (${fmt(RF.M.pmr, 0)} dias), pelo vencimento atual (${fmt(RF.M.Pm.spVenc, 0)} dias), pelo prazo de ressarcimento (${fmt(RF.M.Pm.spRes, 0)} dias) e pelos recebimentos eletrônicos (${fmt(RF.M.Pm.spEl, 0)}%). </p><div class="banner" style="margin:0"><b>Base: estimativa.</b> O valuation usa esta estimativa do capital de giro do split payment. Se o cliente quiser o número efetivo, a Kinsey oferece o trabalho de cálculo efetivo do split payment: extratos bancários e meios de recebimento, prazos reais por cliente e fornecedor, sazonalidade mês a mês, créditos e ressarcimentos.</div></div>`;
  }
  /* red flags: aumento de imposto e capital de giro, com a oportunidade de trabalho de reforma tributária */
  function flagsCard(RF){
    const L = RF.flags || []; if (!L.length) return `<div class="card" style="display:flex;flex-direction:column;gap:6px"><div class="eyebrow">Red flags da reforma</div><p class="sub" style="margin:0">Sem aumento relevante de carga, de capital de giro ou de queda de valor estimados para a empresa.</p></div>`;
    const C = {alta:"var(--bad)", "média":"var(--warn)"};
    return `<div class="card" style="display:flex;flex-direction:column;gap:8px;border-color:var(--bad)"><div><div class="eyebrow" style="color:var(--bad)">Red flags da reforma tributária (${L.length})</div><h3 style="margin:2px 0 0">Onde a reforma pesa para a empresa</h3></div>
      ${L.map(f => `<div style="display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px;align-items:start;font-size:12.5px;border-top:1px solid var(--line);padding-top:6px"><span class="pill" style="border-color:${C[f.grav]};color:${C[f.grav]};font-size:11px">${f.grav}</span><span><b>${esc(f.t)}</b><div class="sub" style="margin:2px 0 0;font-size:12px">${esc(f.txt)}</div></span></div>`).join("")}
      <div class="banner" style="margin:0">Oportunidade: proposta de trabalho de reforma tributária para a empresa (revisão de preços e repasse, mapa de créditos, escolha de regime, simulação do split payment com os extratos e plano de transição 2026 a 2033).</div></div>`;
  }
  /* o que aumenta e o que diminui: hoje × 2033, na receita de 2033 */
  function sobeDesce(RF){
    const A = RF.anos, u = A[A.length - 1]; if (!u) return "";
    const h = RF.M.quebra(2026, u.rl), f = u.trib, sp = u.sp || 0;
    const L = [["PIS/Cofins e IPI", h.pcIpi, f.pcIpi], ["ICMS e ISS", h.icmsIss, f.icmsIss], ["CBS", 0, f.cbs], ["IBS", 0, f.ibs], ["Imposto Seletivo", 0, f.is], ["Total sobre a venda", h.total, f.total, 1], ["Capital de giro do split payment (estimativa)", 0, sp]];
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div><div class="eyebrow">Hoje × ${u.y} (regime pleno), na receita de ${u.y}</div><h3 style="margin:2px 0 0">O que aumenta e o que diminui</h3></div>
      <div class="tbl"><table style="font-size:12.5px"><thead><tr><th>Item</th><th class="dd-num">Hoje</th><th class="dd-num">${u.y}</th><th class="dd-num">Variação</th></tr></thead><tbody>
      ${L.map(([l, a, b, t]) => { const d = b - a; return `<tr><td>${t ? `<b>${l}</b>` : l}</td><td class="dd-num">${mi(a)}</td><td class="dd-num">${mi(b)}</td><td class="dd-num" style="${BG(div(d, u.rl))};color:${cor(-d)}"><b>${Math.abs(d) < 1 ? "—" : (d > 0 ? "▲ +" : "▼ −") + mi(Math.abs(d))}</b></td></tr>`; }).join("")}
      </tbody></table></div><p class="sub" style="margin:0;font-size:12px">▲ aumenta o desembolso da empresa; ▼ diminui. Tributos líquidos dos créditos, antes do repasse ao preço.</p></div>`;
  }
  /* últimas notícias da reforma tributária, com destaque para mudança de alíquotas (impacta o valuation) */
  const ALQ = /al[ií]quota|cbs|ibs|refer[eê]ncia|tcu|senado|11[,.]3/i;
  function noticiasCard(){
    const N = (S.mercado?.noticias_reforma || []).slice().sort((a, b) => String(b.data).localeCompare(String(a.data)));
    const al = N.filter(n => ALQ.test(n.titulo)).slice(0, 6), out = N.filter(n => !ALQ.test(n.titulo)).slice(0, 4);
    const li = (n, d) => `<li style="margin:0 0 4px"><a href="${esc(n.url)}" target="_blank" rel="noopener" style="${d ? "color:#FFD23F;font-weight:700" : ""}">${esc(n.titulo)}</a> <span class="sub" style="font-size:11px">${esc(n.fonte || "")} ${esc(n.data || "")}</span></li>`;
    const H = KT_REFORMA.REF_HIST || [];
    return `<div class="card" style="display:flex;flex-direction:column;gap:8px;border-color:#FFD23F;box-shadow:0 0 0 1px rgba(255,210,63,.35)">
      <div><div class="eyebrow" style="color:#FFD23F">Reforma tributária · últimas notícias</div><h3 style="margin:2px 0 0">Mudança de alíquota muda o valuation</h3></div>
      <div style="font-size:12.5px"><b>Marcos das alíquotas de referência</b><ul style="margin:4px 0 0;padding-left:18px">${H.map((h, i) => `<li style="margin:0 0 3px${i === H.length - 1 ? ";color:#FFD23F" : ""}"><b>${esc(h.data)}</b> · ${h.cbs != null ? `CBS ${fmt(h.cbs, 1)}%` : ""}${h.ibs != null ? ` · IBS ${fmt(h.ibs, 1)}%` : ""} · ${esc(h.txt)}</li>`).join("")}</ul></div>
      ${al.length ? `<div style="font-size:12.5px"><b style="color:#FFD23F">Alíquotas (CBS e IBS)</b><ul style="margin:4px 0 0;padding-left:18px">${al.map(n => li(n, 1)).join("")}</ul></div>` : ""}
      ${out.length ? `<div style="font-size:12.5px"><b>Outras notícias da reforma</b><ul style="margin:4px 0 0;padding-left:18px">${out.map(n => li(n)).join("")}</ul></div>` : ""}
      ${N.length ? `<p class="sub" style="margin:0;font-size:11.5px">Atualizadas todos os dias pela função de mercado${S.mercado?.em ? ` (última: ${esc(String(S.mercado.em).slice(0, 10))})` : ""}. Ao confirmar nova alíquota, a referência do sistema é atualizada numa nova versão.</p>` : `<p class="sub" style="margin:0;font-size:11.5px">As notícias chegam todos os dias pela função de mercado da versão publicada (busca por alíquota da CBS e do IBS, TCU, Senado e split payment).</p>`}</div>`;
  }
  function html(s){
    if (!s) return `<div class="empty">Escolha a empresa.</div>`;
    let R = null; try{ R = KT_VAL.resumo(s); }catch(e){ console.warn("reforma", e); }
    const topo = noticiasCard() + regimeCard(s);
    if (!R || !R.X || R.X.vazio || !R.RF?.ok) return topo + `<div class="card"><h3>Fluxo de caixa com a reforma</h3><p class="sub" style="margin:0">Importe o balancete ou as demonstrações da empresa (Base inicial › Importação de documentos) para calcular os tributos ano a ano e o fluxo de caixa com os impactos da reforma até 2033.</p></div>`;
    const RF = R.RF, M = RF.M, X = R.X;
    const res = `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div><div class="eyebrow">Impactos econômicos · EC 132/2023 e LC 214/2025</div><h3 style="margin:2px 0 0">${esc(s.nome)} · reforma tributária no valor</h3></div>
      <div class="dd-kpis">${k("Carga sobre a receita", `${pc(M.cargaAtual)} → ${pc(M.cargaPlena)}`, "hoje → 2033 (líquida de créditos)")}${k("Impacto no valor", `<i style="font-style:normal;color:${cor(RF.imp)}">${sinal(RF.imp)}</i>`, "FCD com × sem a reforma")}${k("Enterprise value com a reforma", `${mi(RF.min)} a ${mi(RF.max)}`, `WACC ${pc(X.W.wacc)} ±1 p.p.`)}${k("Data-base", esc(X.perBase.split("-").reverse().join("/")), X.bp.meses < 12 ? `${X.bp.meses} meses anualizado` : "exercício")}</div>
      ${M.B.aviso ? `<div class="banner">${esc(M.B.aviso)}</div>` : ""}
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm" id="rt-val">Abrir no Valuation</button></div></div>`;
    const prem = (KT_REFORMA.aba(s, R).split('<div class="card" style="display:flex;flex-direction:column;gap:10px"><h3>Premissas</h3>')[1] || "");
    return topo + flagsCard(RF) + res + sobeDesce(RF) + impostos(RF, X) + fluxo(RF) + mudancas(s, M) + (prem ? `<div class="card" style="display:flex;flex-direction:column;gap:10px"><h3>Premissas</h3>${prem}` : "");
  }
  function bind(host, s){
    const r = $("#rt-reg", host); if (r) r.onchange = () => D.up(s, {perfil:{...(s.perfil || {}), regime:r.value}}).then(() => { toast("Regime tributário salvo: valuation, impairment e PPA recalculados"); renderView(); });
    const ce = $("#rt-cen", host), cb = $("#rt-cbs", host), ib = $("#rt-ibs", host), okc = $("#rt-cen-ok", host);
    if (ce && cb && ib && okc){ const C = KT_REFORMA.CEN;
      ce.onchange = () => { const c = C[ce.value]; if (c?.cbs != null){ cb.value = c.cbs; ib.value = c.ibs; } };
      [cb, ib].forEach(x => x.oninput = () => { const c = C[ce.value]; if (c?.cbs != null && (+cb.value !== c.cbs || +ib.value !== c.ibs)) ce.value = "manual"; });
      okc.onclick = () => KT_REFORMA.trocaCen(s, ce.value, cb.value, ib.value).then(ok => { if (ok){ toast(`Alíquotas aplicadas: CBS ${cb.value}% e IBS ${ib.value}% · valuation, impairment e PPA recalculados`); renderView(); } }); }
    const v = $("#rt-val", host); if (v) v.onclick = () => { S.ddSel = s.id; S.valTab = "reforma"; go("valuation"); };
    try{ KT_REFORMA.bind(host, s); }catch(e){}
  }
  (() => { const nav = $("nav.tabs"); if (!nav || $("[data-go=reforma]", nav)) return;
    nav.insertAdjacentHTML("beforeend", `<button type="button" data-go="reforma"><svg viewBox="0 0 24 24"><path d="M4 20h16"/><path d="M6 16V9"/><path d="M10 16V5"/><path d="M14 16v-6"/><path d="M18 16V7"/><path d="M3 9l6-5 5 4 7-5"/></svg>Ref. tributária</button>`);
    const vs = $$("section.view"), ult = vs[vs.length - 1]; if (ult) ult.insertAdjacentHTML("afterend", `<section class="view" id="v-reforma" data-view="reforma" hidden><div class="pad" id="reforma"></div></section>`);
    const b = $("[data-go=reforma]", nav); if (b && !b.onclick) b.onclick = () => go("reforma");
    const v = $("[data-go=valuation]", nav); if (b && v) v.after(b); })();
  EXT_VIEWS.reforma = function(){
    const host = $("#reforma"); if (!host) return;
    const s = D.alvoSel(), sd = D.lado(s, D.pick, ["com balancete", "sem balancete"]);
    const h = D.cab("Reforma tributária", "Reforma tributária", "Impactos da reforma tributária nos impostos e no fluxo de caixa da empresa, ano a ano até 2033 (perpetuidade a partir de 2033), pelo regime tributário e pelo segmento do cadastro. É o mesmo FCD usado no valuation, no dossiê, no impairment e no PPA.");
    host.innerHTML = h + `<div class="dd-split" style="margin-top:14px">${sd.html}<div style="display:flex;flex-direction:column;gap:14px;min-width:0">${html(s)}</div></div>`;
    sd.bind(host); D.bindComum(host, s); if (s) bind(host, s);
  };
  window.KT_REFV = {html};
})();
