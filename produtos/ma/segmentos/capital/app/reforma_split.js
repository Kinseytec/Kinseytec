/* ================= REFORMA TRIBUTÁRIA · SPLIT PAYMENT (RECOLHIMENTO NA LIQUIDAÇÃO FINANCEIRA) =================
   Como o novo imposto é pago e o efeito no caixa e no resultado, ano a ano de 2026 a 2033, com os dados do cadastro e
   dos documentos da empresa:
   - débito bruto de CBS/IBS das vendas, créditos e tributo líquido em cada ano da transição (a CBS entra cheia em 2027;
     o IBS cresce de 2029 a 2033), pelos parâmetros ou pela apuração dos documentos fiscais;
   - capital de giro: hoje a empresa recebe o preço com o imposto e recolhe ~40 dias depois; no split payment o imposto
     é separado quando o cliente paga. Quem recebe antes do recolhimento perde esse prazo; quem vende a prazo longo
     (recebe depois do recolhimento) deixa de financiar o imposto e libera caixa;
   - dois cenários de retenção: líquida (o sistema desconta os créditos já disponíveis) e cheia (retém o débito destacado
     na nota e devolve os créditos depois) — a regulamentação ainda define o funcionamento de cada meio de pagamento;
   - custo financeiro anual do capital de giro, retenção mensal e o que muda na antecipação de recebíveis;
   - passo a passo do funcionamento, cronologia, alertas, controles e as notícias de split payment do portal.
   Base: EC 132/2023 e LC 214/2025 (recolhimento na liquidação financeira); pontos de regulamentação marcados
   "a confirmar". Pré-modelagem: o efeito final depende dos contratos com bancos, adquirentes e meios de pagamento. */
if (window.KT_RT && window.RT_BASE) (() => {
  const B = RT_BASE, R_ = KT_RT, mi = v => KT_DD.mi(v), pcs = R_.pcs, fmD = v => (Math.round(v)).toLocaleString("pt-BR");
  const parP = e => (e.nivel ? e.rt?.p : e.p) || {};
  function selic(){ const v = String(S.config?.precos?.br?.SELIC?.valor || "").replace(",", "."); return isFinite(+v) && +v > 0 ? +v : 13.75; }
  const ctDe = e => e.nivel ? e.rt?.contabil : e.contabil;
  function pmrPadrao(e, R){ try{ if (e.nivel && KT_DD.temBal(e)){ const per = KT_DD.periodos(e).slice(-1)[0], K = KT_DD.calc(e.dd.bal[per]); if (K.pmr > 0) return Math.round(K.pmr); } }catch(x){} const b = ctDe(e)?.bal; if (b && b.pmr > 0) return Math.round(b.pmr); return R.p.b2b >= .5 ? 35 : 5; }
  /* extratos bancários importados: participação dos meios alcançados e antecipação de recebíveis */
  function extr(e){ try{ const X = e.nivel ? e.rt?.extratos : e.extratos; if (!X || !window.KT_RTGIRO) return null; const ms = Object.values(KT_RTGIRO.mesesDe(X)); if (!ms.length) return null;
    const ent = ms.reduce((a, o) => a + (o.ent || 0), 0), al = ms.reduce((a, o) => a + ["pix", "cartao", "boleto", "ted"].reduce((s, k) => s + (o[k] || 0), 0), 0), an = ms.reduce((a, o) => a + (o.antecipacao || 0), 0);
    return ent > 0 ? {elet:Math.round(al / ent * 1000) / 10, ant:Math.round(an / (ent + an) * 1000) / 10, meses:ms.length} : null; }catch(x){ return null; } }
  function prem(e, R){ const P = parP(e), n = (k, d) => P[k] === "" || P[k] == null || !isFinite(+P[k]) ? d : +P[k];
    const X = extr(e);
    return {eletFonte:P.spElet != null && P.spElet !== "" ? "informado" : X ? `extratos de ${X.meses} meses` : "padrão", pmr:n("spPmr", pmrPadrao(e, R)), recolh:n("spRecolh", 40), elet:n("spElet", X ? X.elet : 95) / 100, ant:n("spAnt", X ? X.ant : 0) / 100, taxaAnt:n("spTaxaAnt", 1.5) / 100, ini:["2027", "2028", "parcial"].includes(P.spInicio) ? P.spInicio : "2027", ades27:Math.min(100, Math.max(0, n("spAdes27", 50))) / 100, cen:P.spCenario || "liquida", dev:n("spDev", 60), taxa:n("spTaxa", selic() + 3) / 100,
      pmrFonte:P.spPmr != null && P.spPmr !== "" ? "informado" : (e.nivel && KT_DD.temBal(e)) ? "balancete" : ctDe(e)?.bal?.pmr > 0 ? `balanço (${ctDe(e).fonte})` : "padrão do perfil"}; }
  /* débito bruto, créditos e líquido de CBS/IBS por ano (R$ por ano) */
  function fluxos(e, R){ const uns = R.unidades || [R];
    return B.ANOS.map(y => { const T = B.TRANS[y]; let D = 0, N = 0;
      uns.forEach(u => { const rb = u.p.rb || 0, X = u.FX && window.KT_RTF ? KT_RTF.apuracao(e.nivel ? {...e, fiscal:e.rt?.fiscal} : e, parP(e)) : null;
        let dC, dI, nC, nI;
        if (X && X.rb){ const fa = X.fa, debT = X.novo.deb * fa, credT = (X.novo.cred + X.novo.zfmCredIbs + X.novo.zfmCredCbs + X.novo.zfmCompra) * fa, sC = u.A.cbsRef / (u.A.cbsRef + u.A.ibsRef);
          dC = debT * sC; dI = debT * (1 - sC); nC = Math.max(0, X.novo.cbs) * fa; nI = Math.max(0, X.novo.ibs) * fa; }
        else { const vb = rb / (1 + u.r); dC = u.rc * vb * (u.un === "zfm" || u.un === "alc" ? 1 : 1); dI = u.ri * vb; nC = u.cbsP * rb; nI = u.ibsP * rb; }
        D += dC * T.cbs + dI * T.ibs; N += nC * T.cbs + nI * T.ibs; });
      return {y, T, D, N, C:Math.max(0, D - N)}; }); }
  function calcular(e, R, ini){ R = R || R_.simular(e); const P = prem(e, R), F = fluxos(e, R); if (ini) P.ini = ini;
    const anos = F.map(f => { const base = fator(f.y, P), e2 = P.elet * base;
      const float = f.N * e2 * (P.recolh - P.pmr) / 365, cheio = P.cen === "cheia" ? f.C * e2 * P.dev / 365 : 0, giro = float + cheio;
      return {...f, giro, float, cheio, custo:Math.max(0, giro) * P.taxa - Math.max(0, -giro) * P.taxa, retMes:(P.cen === "cheia" ? f.D : f.N) * e2 / 12, antMenos:f.D * e2 * P.ant / 12, custoAntMenos:f.D * e2 * P.ant * P.taxaAnt}; });
    return {P, anos, a27:anos.find(a => a.y === 2027), a28:anos.find(a => a.y === 2028), a33:anos.find(a => a.y === 2033), R}; }
  /* início do split: 2027 (adesão já em 2027, planejamento conservador), 2028 (obrigatório só em 2028) ou adesão parcial em 2027 */
  const INICIO = {"2027":"Adesão em 2027 (planejamento conservador)", "2028":"Obrigatório só em 2028 (2027 sem split)", parcial:"Adesão parcial em 2027"};
  function fator(y, P){ if (y < 2027) return 0; if (y > 2027) return 1; return P.ini === "2028" ? 0 : P.ini === "parcial" ? P.ades27 : 1; }
  /* comparação dos dois cenários de início (capital de giro e custo de 2027 e 2028) */
  function comparar(e, R){ R = R || R_.simular(e); const a = calcular(e, R, "2027"), b = calcular(e, R, "2028");
    return {c27:a, c28:b, dif27:a.a27.giro - b.a27.giro, difCusto27:a.a27.custo - b.a27.custo}; }
  function vComparar(e, R){ const C = comparar(e, R), P = C.c27.P, ln = (n, S) => `<tr><td>${esc(n)}</td><td class="dd-num">${mi(S.a27.giro)}</td><td class="dd-num">${mi(S.a27.custo)}</td><td class="dd-num">${mi(S.a28.giro)}</td><td class="dd-num">${mi(S.a33.giro)}</td></tr>`;
    return `<div class="card" style="display:flex;flex-direction:column;gap:6px;padding:12px"><b style="font-size:13.5px">Quando começa o split: 2027 opcional × 2028 obrigatório</b>
      <span class="sub" style="margin:0;font-size:12px">A Receita indicou o split opcional entre empresas em 2027 e anunciou a obrigatoriedade para 2028, sem ato conjunto que fixe as datas. Adesão em 2027 depende também dos clientes e dos meios de pagamento.</span>
      <div class="tbl"><table><thead><tr><th>Cenário</th><th class="dd-num">Capital de giro 2027</th><th class="dd-num">Custo 2027</th><th class="dd-num">Capital de giro 2028</th><th class="dd-num">Capital de giro 2033</th></tr></thead><tbody>${ln(INICIO["2027"], C.c27)}${ln(INICIO["2028"], C.c28)}</tbody></table></div>
      <span class="sub" style="margin:0;font-size:12px">${C.dif27 > 0 ? `Começar só em 2028 adia ${mi(C.dif27)} de necessidade de caixa e economiza ${mi(C.difCusto27)} de custo financeiro em 2027. Use 2027 para testar com poucos clientes e negociar prazos.` : C.dif27 < 0 ? `A empresa recebe depois do recolhimento: aderir em 2027 libera ${mi(-C.dif27)} de caixa já em 2027.` : "Sem efeito de caixa relevante em 2027."} Cenário usado nos números: <b>${esc(INICIO[P.ini])}</b>${P.ini === "parcial" ? ` (${fmD(P.ades27 * 100)}%)` : ""}.</span></div>`; }
  /* alertas e controles */
  function alertas(S2){ const {P, a27, a33} = S2, L = [], add = (lvl, t, rec) => L.push({lvl, t, rec});
    if (P.pmr < P.recolh) add(a33.giro > 0 ? "alto" : "medio", `A empresa recebe em ${fmD(P.pmr)} dias e recolhe hoje em ~${fmD(P.recolh)}: no split payment perde ${fmD(P.recolh - P.pmr)} dias de prazo sobre o imposto`, `Prever ${mi(a27.giro)} de capital de giro em 2027 e ${mi(a33.giro)} em 2033; negociar prazos com fornecedores e revisar o fluxo de caixa`);
    else add("info", `A empresa recebe em ${fmD(P.pmr)} dias, depois do recolhimento de hoje (~${fmD(P.recolh)} dias): deixa de financiar o imposto e libera caixa`, `Caixa liberado de ${mi(-a33.giro)} em 2033; confirmar que o pagamento do cliente sai por meio alcançado pelo split`);
    if (P.cen === "cheia") add("alto", "Cenário de retenção cheia: o imposto destacado na nota é retido inteiro e os créditos voltam depois", `Créditos financiados por ${fmD(P.dev)} dias: ${mi(a33.cheio)} de capital de giro em 2033; acompanhar a regulamentação (a confirmar)`);
    if (P.ant > 0) add("medio", `A empresa antecipa ${fmD(P.ant * 100)}% dos recebíveis: com o imposto separado no pagamento, o valor antecipável cai`, `Cerca de ${mi(a33.antMenos)} por mês a menos para antecipar em 2033; rever limites com bancos e adquirentes`);
    add("medio", "Vínculo entre a nota fiscal e o pagamento (chave da NF-e no boleto, no Pix e na maquininha) é o que permite separar o imposto", "Ajustar ERP, emissão de boletos, Pix e contratos com adquirentes; testar em 2026");
    return L; }
  const CONTROLES = ["Fluxo de caixa de 2027 a 2033 com o imposto separado no recebimento", "ERP emitindo NF-e com CBS/IBS destacados e vinculando a nota ao boleto, ao Pix e à maquininha", "Conciliação diária: valor recebido, imposto retido e créditos compensados", "Contratos com bancos, adquirentes e meios de pagamento revisados para o split", "Prazos de recebimento e de pagamento a fornecedores reequilibrados", "Acompanhamento da Apuração Assistida: débitos, créditos, valores já recolhidos no split e saldo a pagar ou a ressarcir"];
  const PASSOS = [["Emissão", "A nota fiscal sai com a CBS e o IBS destacados por fora do preço (cClassTrib e campos da NT 2025.002)."], ["Pagamento", "O cliente paga por boleto, Pix, cartão ou transferência, com a nota vinculada ao pagamento."],
    ["Separação", "Quem processa o pagamento (banco, instituição de pagamento ou adquirente do cartão) identifica a nota e separa o valor do imposto."], ["Recolhimento", "A parte da CBS vai para a União e a do IBS para o Comitê Gestor, que distribui a estados e municípios (destino)."],
    ["Repasse", "O restante chega à empresa: o preço sem o imposto, nos prazos do contrato com o meio de pagamento."], ["Apuração", "Na Apuração Assistida, o sistema oficial cruza débitos, créditos e o que já foi recolhido no split: sobra saldo a pagar ou crédito a ressarcir."]];
  /* ---------- tela ---------- */
  /* os 4 números principais do split (capital de giro 2027 e 2033, custo financeiro, valor separado no pagamento) */
  function kpis(x){ const e = x.e, R = x.R || R_.simular(e), P = calcular(e, R).P, F = window.KT_RTGIRO ? KT_RTGIRO.fluxoDe(e, R) : null; if (!F) return "";
    const kp = (l, v, s, c) => `<div class="dd-k"><span>${l}</span><b${c ? ` style="color:${c}"` : ""}>${v}</b>${s ? `<small>${s}</small>` : ""}</div>`, cor = v => v > 0 ? "var(--bad)" : "var(--ok)";
    return `<div class="dd-kpis">${kp("Capital de giro em 2027", mi(F.a27.giro), F.a27.giro >= 0 ? "a mais pelo split (CBS)" : "liberado", cor(F.a27.giro))}${kp("Capital de giro em 2033", mi(F.a33.giro), F.a33.giro >= 0 ? "a mais pelo split (CBS + IBS)" : "liberado", cor(F.a33.giro))}${kp("Custo financeiro em 2033", mi(F.a33.custo), `taxa de ${fmD(P.taxa * 100)}% a.a.`, cor(F.a33.custo))}${kp("Separado no pagamento em 2033", mi(F.a33.sep / 12) + "/mês", P.cen === "cheia" ? "retenção cheia" : "retenção líquida")}</div>`; }
  function view(x, ed){ const e = x.e, R = x.R || R_.simular(e), Sp = calcular(e, R), {P, anos} = Sp, Lf = alertas(Sp), pv = parP(e);
    const noticias = (window.KT_RTN?.itens ? KT_RTN.itens() : []).filter(n => /split/i.test(n.titulo)).slice(0, 5);
    const kp = (l, v, s, c) => `<div class="dd-k"><span>${l}</span><b${c ? ` style="color:${c}"` : ""}>${v}</b>${s ? `<small>${s}</small>` : ""}</div>`, cor = v => v > 0 ? "var(--bad)" : "var(--ok)";
    const campo = (k, l, v, ph) => `<label style="display:flex;flex-direction:column;gap:3px;font-size:12px"><span class="sub" style="margin:0">${l}</span><input type="number" step="any" data-rtsp="${k}" value="${esc(pv[k] ?? "")}" placeholder="${esc(ph)}" ${ed}></label>`;
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div><div class="eyebrow">Simulação · recolhimento na liquidação financeira · LC 214/2025</div><h3 style="margin:2px 0 0">Split payment (simulação): como o novo imposto será pago e o efeito no caixa</h3></div>
      ${ENTENDA}
      <div class="banner" style="border-color:var(--warn);font-size:12.5px"><b style="color:var(--warn)">Em regulamentação.</b> ${esc(STATUS)} Use para mostrar ao cliente como funcionaria; acompanhe a regulamentação na aba Notícias.</div>
      <label style="display:flex;gap:8px;align-items:center;font-size:12.5px;flex-wrap:wrap"><span class="sub" style="margin:0">No dossiê do cliente:</span><select data-rtsp="spDossie" ${ed}><option value="" ${noDossie(e) ? "" : "selected"}>só o texto informativo (padrão)</option><option value="sim" ${noDossie(e) ? "selected" : ""}>incluir esta simulação com os valores</option></select></label>
      ${window.KT_RTALQ ? KT_RTALQ.html(R) : ""}
      ${x.semKpis ? "" : kpis(x)}
      <div class="dd-kpis" style="display:none">${kp("Capital de giro em 2027", mi(Sp.a27.giro), Sp.a27.giro >= 0 ? "a mais (CBS no split)" : "liberado", cor(Sp.a27.giro))}${kp("Capital de giro em 2033", mi(Sp.a33.giro), Sp.a33.giro >= 0 ? "a mais (CBS + IBS)" : "liberado", cor(Sp.a33.giro))}
        ${kp("Custo financeiro em 2033", mi(Sp.a33.custo), `taxa de ${fmD(P.taxa * 100)}% a.a.`, cor(Sp.a33.custo))}${kp("Imposto separado por mês (2033)", mi(Sp.a33.retMes), P.cen === "cheia" ? "retenção cheia" : "retenção líquida")}</div>
      ${vComparar(e, R)}
      ${window.KT_RTGIRO ? KT_RTGIRO.vFluxo({...x, semAliq:true}) : ""}
      <p class="sub" style="margin:0;font-size:11.5px">Capital de giro positivo = a empresa precisa de mais caixa; negativo = libera caixa. ${R.unidades ? "Empresa com unidades (ZFM e restante do país): somadas. " : ""}Em 2026 as alíquotas de teste não mudam o caixa; a CBS entra cheia em 2027 e o IBS cresce de 2029 a 2033.</p></div>
    <details class="card" style="margin-top:14px"><summary style="cursor:pointer;font-weight:700;font-size:14px">Como vai funcionar, premissas, pontos de atenção e controles</summary><div class="rt-g" style="margin-top:10px"><div class="card" style="display:flex;flex-direction:column;gap:8px"><h3 style="margin:0">Como vai funcionar</h3><ol class="rt-l" style="font-size:13px">${PASSOS.map(([t, d]) => `<li><b>${t}:</b> ${esc(d)}</li>`).join("")}</ol>
        <p class="sub" style="margin:0;font-size:12px"><b>Cronologia:</b> 2026 teste (alíquotas de 0,9% e 0,1%, sem efeito de caixa) · 2027 split opcional entre empresas, com a CBS cheia · 2028 obrigatoriedade entre empresas anunciada (sem ato oficial) · 2029 a 2032 o IBS cresce e a parte separada aumenta · 2033 sistema pleno.</p>
        <p class="sub" style="margin:0;font-size:12px"><b>A confirmar na regulamentação:</b> se a retenção desconta os créditos já disponíveis (cenário líquido) ou retém o destacado e devolve depois (cenário cheio); prazos de repasse de cada meio de pagamento; procedimento simplificado e recolhimento pelo próprio adquirente, quando permitidos.</p></div>
      <div class="card" style="display:flex;flex-direction:column;gap:8px"><h3 style="margin:0">Premissas do cálculo</h3><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px">
        ${campo("spPmr", "Prazo médio de recebimento (dias)", P.pmr, `${fmD(P.pmr)} (${P.pmrFonte})`)}${campo("spRecolh", "Prazo de recolhimento hoje (dias após a venda)", P.recolh, "40")}${campo("spElet", "Vendas por meio alcançado (%)", P.elet * 100, P.eletFonte === "padrão" ? "95" : `${fmD(P.elet * 100)} (${P.eletFonte})`)}
        ${campo("spAnt", "Recebíveis antecipados (%)", P.ant * 100, "0")}${campo("spTaxaAnt", "Taxa da antecipação (% ao mês)", P.taxaAnt * 100, "1,5")}${campo("spTaxa", "Custo do capital (% ao ano)", P.taxa * 100, `${fmD(selic() + 3)} (Selic + 3)`)}
        <label style="display:flex;flex-direction:column;gap:3px;font-size:12px"><span class="sub" style="margin:0">Início do split</span><select data-rtsp="spInicio" ${ed}>${Object.entries(INICIO).map(([k, t]) => `<option value="${k}" ${P.ini === k ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></label>
        ${P.ini === "parcial" ? campo("spAdes27", "Adesão em 2027 (% das vendas)", P.ades27 * 100, "50") : ""}
        <label style="display:flex;flex-direction:column;gap:3px;font-size:12px"><span class="sub" style="margin:0">Cenário de retenção</span><select data-rtsp="spCenario" ${ed}><option value="liquida" ${P.cen === "liquida" ? "selected" : ""}>Líquida (desconta créditos)</option><option value="cheia" ${P.cen === "cheia" ? "selected" : ""}>Cheia (devolve créditos depois)</option></select></label>
        ${P.cen === "cheia" ? campo("spDev", "Prazo de devolução dos créditos (dias)", P.dev, "60") : ""}</div>
        <p class="sub" style="margin:0;font-size:11.5px">Prazo de recolhimento hoje: ICMS por volta do dia 10 a 20 do mês seguinte e PIS/Cofins no dia 25 (média de ~40 dias após a venda).</p></div></div>
    <div class="rt-g" style="margin-top:14px"><div class="card"><h3 style="margin:0 0 6px">Pontos de atenção</h3>${R_.flagsHTML(Lf)}</div>
      <div class="card"><h3 style="margin:0 0 6px">Controles para o split payment</h3><ul class="rt-l">${CONTROLES.map(c => `<li>${esc(c)}</li>`).join("")}</ul>
        ${noticias.length ? `<h3 style="margin:12px 0 6px;font-size:14px">Notícias de split payment</h3><ul class="rt-l">${noticias.map(n => `<li><a href="${/^https:\/\//.test(n.url || "") ? esc(n.url) : "#"}" target="_blank" rel="noopener">${esc(n.titulo)}</a> <span class="sub" style="font-size:11px">${esc(n.fonte || "")} · ${esc(n.data || "")}</span></li>`).join("")}</ul>` : `<p class="sub" style="margin:10px 0 0;font-size:12px">As notícias de split payment aparecem aqui e na aba Notícias (sistema publicado).</p>`}</div></div></details>${window.KT_RTGIRO ? KT_RTGIRO.view(x, ed) + `<details class="card" style="margin-top:14px"><summary style="cursor:pointer;font-weight:700;font-size:14px">Como funciona o split payment: orientação, dúvidas frequentes e legislação</summary><div style="margin-top:10px">${KT_RTGIRO.vComo()}</div></details>` : ""}`; }
  function bind(host, x, salvar){ $$("[data-rtsp]", host).forEach(i => i.onchange = () => salvar({p:{[i.dataset.rtsp]:i.value}})); if (window.KT_RTGIRO) KT_RTGIRO.bind(host, x, salvar); }
  /* ---------- relatório ---------- */
  function secaoPdf(P, x, h1, h2){ try{ const e = x.e, Sp = calcular(e, x.R || R_.simular(e)), rr = window.KT_REL, miP = R_.miP, Lf = alertas(Sp); if (!noDossie(e)){ h1("Split payment (informativo)"); P.para("No split payment, a CBS e o IBS das vendas são separados no momento do pagamento (cartão, Pix, boleto e transferências) e vão direto ao governo. Na prática, a empresa deixa de ter o prazo entre receber do cliente e recolher o tributo, o que tende a pedir mais capital de giro.", {size:9}); P.para(STATUS.replace("Os valores são simulação com premissas editáveis.", "Quando a regulamentação for publicada, a Kinsey calcula o efeito no caixa da empresa."), {size:8.5}); docsPdf(P, e, h2); return; }
      h1("Split payment (simulação): como o novo imposto será pago e o efeito no caixa"); P.para(STATUS, {size:8.5});
      rr.kpisPdf(P, [["Capital de giro 2027", miP(Sp.a27.giro), Sp.a27.giro >= 0 ? "a mais" : "liberado"], ["Capital de giro 2033", miP(Sp.a33.giro), Sp.a33.giro >= 0 ? "a mais" : "liberado"], ["Custo financeiro 2033", miP(Sp.a33.custo), `${fmD(Sp.P.taxa * 100)}% a.a.`], ["Separado por mês 2033", miP(Sp.a33.retMes), Sp.P.cen === "cheia" ? "retenção cheia" : "retenção líquida"]]);
      rr.tab(P, ["Ano", "Destacado", "Créditos", "Líquido", "Por mês", "Capital de giro", "Custo"], Sp.anos.map(a => [String(a.y), miP(a.D), miP(a.C), miP(a.N), miP(a.retMes), miP(a.giro), miP(a.custo)]), [.1, .15, .14, .14, .14, .17, .16]);
      { const C = comparar(e, x.R || R_.simular(e)); P.para(`Início do split: ${INICIO[Sp.P.ini]}${Sp.P.ini === "parcial" ? ` (${fmD(Sp.P.ades27 * 100)}%)` : ""}. Comparação em 2027: adesão em 2027 = ${miP(C.c27.a27.giro)} de capital de giro; obrigatório só em 2028 = ${miP(C.c28.a27.giro)} (2028: ${miP(C.c28.a28.giro)}).`, {size:8.5}); }
      P.para(`Premissas: recebimento em ${fmD(Sp.P.pmr)} dias (${Sp.P.pmrFonte}), recolhimento hoje em ~${fmD(Sp.P.recolh)} dias, ${fmD(Sp.P.elet * 100)}% das vendas por meio alcançado pelo split, custo do capital de ${fmD(Sp.P.taxa * 100)}% ao ano, retenção ${Sp.P.cen === "cheia" ? `cheia com devolução dos créditos em ${fmD(Sp.P.dev)} dias` : "líquida (desconta os créditos)"}.`, {size:8.5});
      h2("Da nota fiscal ao caixa, em 5 passos"); ETAPAS.forEach(([t, d]) => P.para(`${t}: ${d}`, {size:9}));
      h2("Como vai funcionar"); PASSOS.forEach(([t, d], i) => P.para(`${i + 1}. ${t}: ${d}`, {size:9}));
      h2("Pontos de atenção"); Lf.forEach(f => P.para(`• ${f.t} — ${f.rec}`, {size:9})); h2("Controles"); CONTROLES.forEach(c => P.para("• " + c, {size:9}));
      P.para("Regulamentação em andamento: o funcionamento de cada meio de pagamento, a forma de considerar os créditos e os prazos de repasse estão a confirmar. Pré-modelagem.", {size:8}); docsPdf(P, e, h2); }catch(err){ console.warn("split", err); } }
  function docsPdf(P, e, h2){ if (!window.KT_RTGIRO) return; h2("Não é um imposto a mais"); P.para(KT_RTGIRO.COMO[0][1] + " " + KT_RTGIRO.COMO[2][1], {size:9});
    h2("Documentos para a análise do split payment"); KT_RTGIRO.docsSplit(e).forEach(d => P.para(`${d.ok ? "[recebido]" : "[pendente]"} ${d.n}${d.ess ? " (essencial)" : ""} — ${d.u}`, {size:8.5})); }
  /* a simulação só entra no dossiê do cliente quando o consultor marca; sem a marca, o dossiê traz só o texto informativo */
  /* da nota fiscal ao caixa: o que acontece em cada etapa (exemplo de venda de R$ 1.000 + R$ 282 de CBS/IBS) */
  const ETAPAS = [["1. Emite a nota", "A empresa vende R$ 1.000 e emite a nota com R$ 282 de CBS e IBS destacados por fora. A nota gera o débito de R$ 282 no sistema da Receita e do Comitê Gestor."],
    ["2. O cliente paga", "O cliente paga R$ 1.282 por Pix, cartão, boleto ou transferência, informando a nota (chave ou código do pagamento)."],
    ["3. O banco separa", "O banco ou a credenciadora consulta o sistema, separa os R$ 282 e envia direto ao governo. Na conta da empresa entram R$ 1.000."],
    ["4. A nota fica quitada", "Os R$ 282 separados já pagam o débito daquela nota. A empresa não paga de novo: na apuração, essa nota aparece como paga pelo split."],
    ["5. Apuração do mês", "No fim do mês, a apuração assistida soma os débitos das vendas e os créditos das compras. Se a empresa tem R$ 150 de crédito das compras e o split já pagou o débito, sobram R$ 150 de crédito: usa nos meses seguintes ou pede o ressarcimento. Não fica dinheiro preso na conta bancária: o crédito fica no sistema dos tributos."]];
  const ENTENDA = `<div style="display:flex;flex-direction:column;gap:6px"><b style="font-size:14px">Entenda em 5 passos: da nota fiscal ao caixa</b>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px">${ETAPAS.map(([t, d], i) => `<div style="border:1px solid var(--line-2);border-radius:10px;padding:10px;background:${i === 3 ? "rgba(47,191,113,.08)" : "rgba(56,182,255,.06)"}"><b style="font-size:12.5px;color:${i === 3 ? "var(--ok,#2fbf71)" : "var(--glow,#38B6FF)"}">${t}</b><div class="sub" style="margin:4px 0 0;font-size:12px">${d}</div></div>`).join("")}</div>
      <div class="sub" style="margin:0;font-size:12px"><b>O que muda no caixa:</b> hoje a empresa recebe R$ 1.282 e só recolhe os R$ 282 cerca de 40 dias depois, usando esse dinheiro como capital de giro. Com o split, ela nunca recebe os R$ 282: o imposto não aumenta, mas some esse prazo. <b>Se o cliente pagar em dinheiro</b> ou por meio não alcançado, o imposto é pago normalmente pela guia da apuração. <b>Retenção líquida ou cheia:</b> a lei prevê que o banco possa separar só o líquido (já descontando créditos disponíveis) ou o valor cheio, com devolução dos créditos depois; isso ainda está em regulamentação e a simulação abaixo testa os dois cenários.</div></div>`;
  const ENTENDA_PDF = ETAPAS;
  const noDossie = e => parP(e).spDossie === "sim";
  const STATUS = "Previsto na LC 214/2025 (arts. 31 a 35). Regras operacionais em regulamentação: meios de pagamento alcançados, forma de considerar os créditos e prazos de repasse. Cronograma divulgado pela Receita: opcional entre empresas em 2027 e obrigatório entre empresas a partir de 2028, ainda sem ato conjunto que fixe as datas. Os valores são simulação com premissas editáveis.";
  window.KT_RTSP = {INICIO, comparar, fator, vComparar, kpis, alertasDe:alertas, PASSOS, CONTROLES, noDossie, STATUS, calcular, view, bind, secaoPdf, prem, fluxos};
})();
