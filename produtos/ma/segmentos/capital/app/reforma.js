/* ================= KINSEY CAPITAL · IMPACTOS DA REFORMA TRIBUTÁRIA NO VALUATION =================
   Não é uma análise tributária: estima o efeito econômico da troca de PIS/Cofins, IPI, ICMS e ISS por CBS, IBS e
   Imposto Seletivo (EC 132/2023 e LC 214/2025) no EBITDA e no valor, com o FCD estendido até 2033, quando a
   transição termina. Base: balancete da data-base (tributos sobre a receita e custos com crédito), cadastro do target
   (regime tributário e CNAE) e premissas editáveis, sempre com a fonte.
   Cronograma usado:
     2026: teste (CBS 0,9% e IBS 0,1%, compensáveis) · sem efeito econômico;
     2027: CBS no lugar de PIS/Cofins; IPI zerado (exceto produtos com industrialização na ZFM); começa o Imposto Seletivo;
     2029 a 2032: ICMS e ISS a 90%, 80%, 70% e 60% das alíquotas; o IBS ocupa a parte reduzida;
     2033: ICMS e ISS extintos; IBS pleno. O FCD perpetua o regime pleno.
   Modelo (por ano, em % da receita líquida da base):
     carga líquida antiga = tributos sobre a venda (balancete) − créditos atuais estimados (PIS/Cofins no lucro real; ICMS nas compras);
     carga líquida nova = alíquota efetiva × receita líquida − crédito amplo sobre as compras com crédito;
     efeito no EBITDA = −(nova − antiga) × (1 − repasse), repasse = clientes empresas (tomam crédito) + consumidor final × repasse informado. */
if (window.KT_VAL && window.KT_DD) (() => {
  const D = KT_DD, {mi, pc, div} = D;
  const dg = v => String(v || "").replace(/\D/g, "");
  /* alíquotas de referência: estimativa oficial até a fixação pelo Senado (conferir a cada versão) */
  /* histórico das referências: ao mudar a alíquota oficial, acrescente uma linha aqui e atualize REF (empresas com a alíquota padrão antiga salva passam para a nova) */
  const REF_HIST = [{data:"2024", cbs:8.8, ibs:17.7, txt:"Estimativa do Ministério da Fazenda (soma 26,5%)"},
    {data:"28/10/2026", cbs:11.3, ibs:null, txt:"TCU calcula a CBS de referência de 2027 em 11,3% (11,3468%), Acórdão 2933/2026; resolução do Senado prevista até 15/12/2026 (se não sair até 22/12, vale o cálculo do TCU)."},
    {data:"09/12/2026", cbs:10.5, ibs:null, txt:"Senado fixa a alíquota de referência da CBS de 2027 em 10,5% (PRS 76/2026, Resolução do Senado nº 61/2026, publicada em 11/12/2026), abaixo dos 11,3% calculados pelo TCU. Em 2027 e 2028 a CBS cobrada é a referência menos 0,1 p.p. (10,4%) e o IBS é de 0,1%."}];
  const CBS_ANTIGAS = [8.8, 11.3];
  /* cenários de alíquota para o estudo, até a fixação oficial: o consultor escolhe por empresa (ou informa manualmente) */
  const CEN = {senado:{cbs:10.5, ibs:17.7, nome:"CBS 10,5% · fixada pelo Senado para 2027 (Resolução nº 61/2026) · padrão"}, tcu11:{cbs:11.3, ibs:17.7, nome:"CBS 11,3% · cálculo do TCU (não adotado pelo Senado) · estudo"}, fazenda:{cbs:8.8, ibs:17.7, nome:"CBS 8,8% · estimativa do Ministério da Fazenda (2024) · estudo"}, manual:{nome:"Manual · alíquotas informadas pelo consultor"}};
  const REF = {cbs:{v:10.5, fonte:"CBS · 10,5%: alíquota de referência de 2027 fixada pelo Senado em 09/12/2026 (PRS 76/2026, Resolução nº 61/2026); o TCU havia calculado 11,3%, usado pelo sistema até a versão 3.57"},
    ibs:{v:17.7, fonte:"IBS · estimativa da alíquota de referência (Ministério da Fazenda, 2024); a referência do IBS ainda será calculada e fixada por resolução do Senado [conferir]"}};
  const ICMS_ISS = {2026:1, 2027:1, 2028:1, 2029:.9, 2030:.8, 2031:.7, 2032:.6};
  const fIcms = y => y <= 2028 ? 1 : (ICMS_ISS[y] ?? 0);
  /* alíquotas nominais aplicadas no ano: CBS e IBS (com a redução do tratamento) e parcela do ICMS/ISS mantida */
  const t01 = (M, y) => y >= 2027 && y <= 2028 && M.cbs > 0 ? Math.min(.001 * M.cbs / (M.Pm.cbs / 100), M.cbs) : 0;
  const aliq = (M, y) => { const novo = !(y <= 2026 || M.simples), fi = fIcms(y), t = novo ? t01(M, y) : 0; return {cbs:novo ? M.cbs - t : 0, ibs:novo ? (1 - fi) * M.ibs + t : 0, icms:novo ? fi : 1, novo, t}; };
  const ETAPA = y => y <= 2026 ? "teste: CBS 0,9% e IBS 0,1% compensáveis" : y <= 2028 ? "CBS (referência − 0,1 p.p.) e IBS 0,1% no lugar de PIS/Cofins · IPI zerado · Imposto Seletivo" : y <= 2032 ? `ICMS/ISS a ${Math.round(fIcms(y) * 100)}% · IBS ${Math.round((1 - fIcms(y)) * 100)}%` : "IBS e CBS plenos · ICMS e ISS extintos";
  const TRAT = {geral:["Alíquota geral", 0], r30:["Redução de 30% (profissões intelectuais regulamentadas)", .3], r60:["Redução de 60% (saúde, educação, alimentos, insumos agropecuários, cultura e outros)", .6], zero:["Alíquota zero (cesta básica nacional, medicamentos da lista e outros)", 1], esp:["Regime específico (estimado com a alíquota geral; conferir)", 0]};
  /* sugestão pelo CNAE (7 dígitos); o consultor confirma */
  const SUG = [[/^(85)/, "r60", "educação"], [/^(86)/, "r60", "saúde humana"], [/^(3250)/, "r60", "dispositivos médicos"], [/^(2121)/, "r60", "medicamentos (parte da lista tem alíquota zero)"],
    [/^(01|02|03)/, "r60", "produção agropecuária e insumos"], [/^(10)/, "r60", "alimentos (itens da cesta básica nacional têm alíquota zero)"], [/^(90)/, "r60", "produções artísticas e culturais"],
    [/^(6911|6920|7111|7112|7500)/, "r30", "profissão intelectual regulamentada"],
    [/^(64|65|66)/, "esp", "serviços financeiros e seguros"], [/^(68|41)/, "esp", "bens imóveis"], [/^(19)/, "esp", "combustíveis"], [/^(55|56|79|9321)/, "esp", "hotelaria, bares e restaurantes, turismo e parques"], [/^(92)/, "esp", "apostas e prognósticos"]];
  const IS_SUG = [[/^(12)/, "produtos fumígenos", null], [/^(111[1-3])/, "bebidas alcoólicas", null], [/^(1122)/, "bebidas açucaradas", null], [/^(291|3011|3012|3041)/, "veículos, embarcações e aeronaves", null],
    [/^(05|06|07|08)/, "extração de bens minerais", .25], [/^(92)/, "apostas e prognósticos", null]];
  /* setor: parcela de custos e despesas com crédito e parcela de clientes empresas (B2B) sugeridas */
  const SET = [[/^(46)/, "comércio atacadista", 90, 90], [/^(47)/, "comércio varejista", 85, 10], [/^(45)/, "comércio de veículos", 85, 30], [/^(1|2|3[0-3])/, "indústria", 75, 80],
    [/^(0[1-3])/, "agropecuária", 70, 90], [/^(0[5-9])/, "extração", 70, 95], [/^(4[1-3])/, "construção", 60, 60], [/^(85)/, "educação", 30, 5], [/^(86|87|88)/, "saúde", 40, 30],
    [/^(49|50|51|52|53)/, "transporte e logística", 60, 70], [/^(6[2-3])/, "tecnologia", 35, 80], [/^(69|70|71|72|73|74)/, "serviços profissionais", 35, 85], [/^(55|56)/, "alimentação e hospedagem", 60, 15]];
  const cnaeDe = s => dg(s.receita?.cnae || s.cnae || "").padStart(7, "0").slice(0, 7);
  const setorDe = c => { const x = SET.find(([re]) => re.test(c)); return x ? {nome:x[1], cred:x[2], b2b:x[3]} : {nome:"serviços em geral", cred:50, b2b:50}; };
  const servico = c => !/^(0|1|2|3[0-3]|4[5-7])/.test(c);

  function premissas(s){
    const c = cnaeDe(s), st = setorDe(c), sg = SUG.find(([re]) => re.test(c)), is = IS_SUG.find(([re]) => re.test(c)), o = s.dd?.vl?.reforma || {};
    const num = (v, d) => v == null || v === "" || !isFinite(+v) ? d : +v;
    return {cnae:c, setor:st.nome, sugTrat:sg ? sg[1] : "geral", sugMot:sg ? sg[2] : "", isMot:is ? is[1] : "",
      credAliq:num(o.credAliq, sg && ["r60", "zero"].includes(sg[1]) && /^(01|02|03|10)/.test(c) ? 40 : 100),
      trat:o.trat || (sg ? sg[1] : "geral"), is:num(o.is, is && is[2] != null ? is[2] : 0), cred:num(o.cred, st.cred), b2b:num(o.b2b, st.b2b), rep:num(o.rep, 50), aprov:num(o.aprov, 90),
      ...(() => { /* sem escolha salva: CBS antiga (8,8%) ou vazia → padrão TCU; outra alíquota salva → manual */
        const cen = o.cenAliq === "tcu" ? "senado" : CEN[o.cenAliq] ? o.cenAliq : (o.cbs == null || CBS_ANTIGAS.includes(+o.cbs) ? "senado" : "manual"); /* "tcu" era o padrão até a 3.57: passa para a alíquota fixada pelo Senado */
        return cen === "manual" ? {cen, cbs:num(o.cbs, REF.cbs.v), ibs:num(o.ibs, REF.ibs.v), cbsAntiga:false} : {cen, cbs:CEN[cen].cbs, ibs:CEN[cen].ibs, cbsAntiga:(o.cenAliq === "tcu" || !o.cenAliq) && o.cbs != null && CBS_ANTIGAS.includes(+o.cbs)}; })(), spEl:num(o.spEl, 100), spVenc:num(o.spVenc, 40), spRes:num(o.spRes, 60), simplesRegular:o.simplesRegular === true, regime:s.perfil?.regime || "", salvo:!!s.dd?.vl?.reforma};
  }

  /* tributos sobre a venda e custos com crédito, do balancete da data-base (valores anuais) */
  function base(s, X, Pm){
    const b = s.dd?.bal?.[X.perBase], K = X.bp.K, f = K.f || 1, G = K.G;
    const T = {pc:0, ipi:0, icms:0, iss:0, outros:0};
    D.C(b || {}).forEach(([cod, desc, v, g]) => { if (g !== "deducoes") return; const t = D.norm(desc), x = (+v || 0) * f;
      if (/devol|cancel|abatim|desconto|bonific/.test(t)) return; if (/\bpis\b|cofins|pis\/|pis e /.test(t)) T.pc += x; else if (/\bipi\b/.test(t)) T.ipi += x;
      else if (/\bicms\b|difal|substitui/.test(t)) T.icms += x; else if (/\biss\b|issqn/.test(t)) T.iss += x; else T.outros += x; });
    const RB = K.recBruta, RL = K.recLiq, regime = Pm.regime;
    let aviso = "";
    if (T.pc + T.ipi + T.icms + T.iss === 0){ /* balancete sem os tributos separados: divide as deduções pelo regime */
      const Dt = Math.max(0, T.outros || K.deducoes), pcR = regime === "Lucro real" ? .0925 : .0365;
      T.pc = Math.min(Dt, RB * pcR); const resto = Math.max(0, Dt - T.pc); if (servico(Pm.cnae)) T.iss = resto; else T.icms = resto; T.outros = 0;
      aviso = `Deduções sem PIS/Cofins, ICMS e ISS separados no balancete: divididas pelo regime (${regime || "não informado"}) e pelo setor.`; }
    const custos = (G.cpv + G.adm + G.aluguel + G.vendas + G.outrasOp) * f, C = Math.max(0, custos) * Pm.cred / 100, cpvC = Math.max(0, G.cpv * f) * Pm.cred / 100;
    /* créditos atuais limitados ao débito: crédito acumulado raramente é recuperado */
    const crPc = regime === "Lucro real" ? Math.min(.0925 * C, T.pc + T.ipi) : 0, crIcms = T.icms > 0 && !servico(Pm.cnae) ? Math.min(div(T.icms, RB) * cpvC, T.icms) : 0;
    return {T, RB, RL, C, crPc, crIcms, aviso};
  }

  /* efeito anual no EBITDA, em fração da receita líquida (positivo = ganho) */
  function modelo(s, X){
    const Pm = premissas(s), B = base(s, X, Pm), red = TRAT[Pm.trat]?.[1] || 0, cbs = Pm.cbs / 100 * (1 - red), ibs = Pm.ibs / 100 * (1 - red), Tref = (Pm.cbs + Pm.ibs) / 100;
    const simples = /simples/i.test(Pm.regime) && !Pm.simplesRegular;
    const oldPc = B.T.pc + B.T.ipi - B.crPc, oldIcms = B.T.icms + B.T.iss - B.crIcms;
    const crNovo = B.C / (1 + Tref) * Pm.aprov / 100 * Pm.credAliq / 100, cbsLiq = cbs * B.RL - Pm.cbs / 100 * crNovo, ibsLiq = ibs * B.RL - Pm.ibs / 100 * crNovo, isV = Pm.is / 100 * B.RL;
    const rep = Pm.b2b / 100 + (1 - Pm.b2b / 100) * Pm.rep / 100;
    const ano = y => { if (y <= 2026 || simples) return {dTax:0, carga:oldPc + oldIcms}; const fi = fIcms(y);
      const carga = cbsLiq + isV + fi * oldIcms + (1 - fi) * ibsLiq; return {dTax:carga - (oldPc + oldIcms), carga}; };
    const delta = y => -ano(y).dTax * (1 - rep) / (B.RL || 1);
    /* tributos sobre a venda de cada ano (R$, na receita líquida do ano), líquidos dos créditos */
    const quebra = (y, rl) => { const k = (rl || 0) / (B.RL || 1), fi = fIcms(y), novo = !(y <= 2026 || simples);
      const o = {pcIpi:novo ? 0 : oldPc * k, icmsIss:(novo ? fi : 1) * oldIcms * k, cbs:novo ? cbsLiq * k : 0, ibs:novo ? (1 - fi) * ibsLiq * k : 0, is:novo ? isV * k : 0};
      /* 2027 e 2028: 0,1 p.p. da CBS vira IBS (0,1%); a carga total não muda */
      if (novo && y <= 2028 && cbs > 0){ const q = o.cbs * .001 / (Pm.cbs / 100); o.cbs -= q; o.ibs += q; }
      o.total = o.pcIpi + o.icmsIss + o.cbs + o.ibs + o.is; o.atual = (oldPc + oldIcms) * k; o.repasse = (o.total - o.atual) * rep; o.etapa = ETAPA(y); return o; };
    /* split payment (LC 214/2025): o banco retém a CBS e o IBS no recebimento; os créditos das compras ficam a compensar ou a ressarcir.
       Capital de giro adicional (saldo no fim do ano) = parcela recebida por meios eletrônicos × [imposto sobre as vendas ÷ 360 × (vencimento atual − prazo de recebimento)
       + créditos das compras ÷ 360 × prazo de ressarcimento]. Estimativa para o valuation; a análise com os extratos fica no trabalho de reforma tributária. */
    const pmr = X.bp?.K?.pmr != null && isFinite(X.bp.K.pmr) ? Math.max(0, Math.min(360, X.bp.K.pmr)) : 45;
    const split = (y, rl) => { const z = {saldo:0, perda:0, cred:0, Tv:0, Tc:0, pmr}; if (y <= 2026 || simples) return z; const k = (rl || 0) / (B.RL || 1), fi = fIcms(y), el = Pm.spEl / 100;
      z.Tv = (cbs + (1 - fi) * ibs) * B.RL * k; z.Tc = (Pm.cbs / 100 + (1 - fi) * Pm.ibs / 100) * crNovo * k;
      z.perda = el * z.Tv / 360 * (Pm.spVenc - pmr); z.cred = el * z.Tc / 360 * Pm.spRes; z.saldo = z.perda + z.cred; return z; };
    return {Pm, B, red, cbs, ibs, rep, simples, oldPc, oldIcms, cbsLiq, ibsLiq, isV, ano, delta, quebra, split, pmr, cargaAtual:div(oldPc + oldIcms, B.RL), cargaPlena:div(cbsLiq + ibsLiq + isV, B.RL)};
  }

  /* red flags da reforma: aumento relevante de carga, queda do EBITDA ou do valor, Imposto Seletivo e capital de giro do split payment.
     Cada uma é também uma oportunidade de trabalho de reforma tributária (precificação, créditos, regime e split payment). */
  function alertas(M, r){
    const L = [], dC = (M.cargaPlena || 0) - (M.cargaAtual || 0), pp = v => `${fmt(v * 100, 1)} p.p.`;
    if (!M.simples && dC > .005) L.push({grav:dC > .015 ? "alta" : "média", t:"Aumento da carga tributária", txt:`Carga sobre a receita sobe de ${pc(M.cargaAtual)} para ${pc(M.cargaPlena)} em 2033 (+${pp(dC)}).`});
    const qe = div(r.pleno, r.ebBase); if (qe != null && qe < -.03) L.push({grav:qe < -.08 ? "alta" : "média", t:"EBITDA menor com a reforma", txt:`EBITDA ${pc(qe)} no regime pleno (${mi(r.pleno)}/ano), depois do repasse estimado ao preço.`});
    const qv = div(r.imp, r.semC); if (qv != null && qv < -.03) L.push({grav:qv < -.08 ? "alta" : "média", t:"Valor menor com a reforma", txt:`Enterprise value ${pc(qv)} frente ao FCD sem a reforma (${mi(r.imp)}).`});
    if (M.Pm.isMot) L.push({grav:"média", t:"Imposto Seletivo", txt:`Atividade sujeita ao Imposto Seletivo (${M.Pm.isMot})${M.Pm.is ? `: ${fmt(M.Pm.is, 2)}% da receita simulado` : ": alíquota a definir em lei"}.`});
    const qs = div(r.spFim, r.rlFim); if (qs != null && qs > .01) L.push({grav:qs > .03 ? "alta" : "média", t:"Capital de giro do split payment", txt:`Estimativa: a retenção dos tributos no recebimento exige ${mi(r.spFim)} de capital de giro em 2033 (${fmt(qs * 360, 0)} dias de receita); efeito no valor ${mi(r.impSplit)}.`});
    if (M.simples && !M.Pm.simplesRegular) L.push({grav:"média", t:"Simples Nacional e clientes empresas", txt:"Clientes empresas só aproveitam o crédito do valor pago no Simples: risco de perda de competitividade; avaliar IBS e CBS por fora."});
    return L.map(f => ({...f, area:"Reforma tributária", oportunidade:true}));
  }

  /* valuation com os impactos: FCD moderado até 2033 com e sem os efeitos; o impacto soma-se ao FCD padrão */
  function calc(s, X, mod){
    if (!X || X.vazio || !X.bp?.K) return null;
    /* o FCD do valuation já vai até 2033 com a reforma (X.rf); aqui o mesmo FCD sem a reforma, para mostrar o impacto */
    const M = X.rf || modelo(s, X), X2 = X.rf ? X : {...X, rf:M};
    const sem = KT_VAL.cenario(X2, "mod", 0, {semRef:true}), com = KT_VAL.cenario(X2, "mod", 0);
    const semA = KT_VAL.cenario(X2, "mod", .01, {semRef:true}), semB = KT_VAL.cenario(X2, "mod", -.01, {semRef:true}), comA = KT_VAL.cenario(X2, "mod", .01), comB = KT_VAL.cenario(X2, "mod", -.01);
    const semSp = KT_VAL.cenario(X2, "mod", 0, {semSplit:true}), impSplit = com.ev - semSp.ev;
    const imp = com.ev - sem.ev, evs = [Math.min(comA.ev, comB.ev), Math.max(comA.ev, comB.ev)], semEv = [Math.min(semA.ev, semB.ev), Math.max(semA.ev, semB.ev)];
    const anos = sem.anos.map((a, i) => ({y:a.y, rl:a.rl, ebSem:a.eb, ebCom:com.anos[i].eb, d:com.anos[i].eb - a.eb, fclSem:a.fcl, fclCom:com.anos[i].fcl, ir:com.anos[i].ir, trib:M.quebra(a.y, a.rl), sp:com.anos[i].sp || 0, dsp:com.anos[i].dsp || 0, split:M.split(a.y, com.anos[i].rl), carga:div(M.ano(a.y).carga, M.B.RL), al:aliq(M, a.y), etapa:ETAPA(a.y)})).filter(a => a.y >= 2026 && a.y <= 2033);
    const pleno = M.delta(2033) * X.bp.rl, u = anos[anos.length - 1] || {}, flags = alertas(M, {imp, semC:sem.ev, pleno, ebBase:X.bp.eb, spFim:u.sp || 0, rlFim:u.rl || X.bp.rl, impSplit});
    return {ok:true, M, imp, impSplit, flags, spFim:u.sp || 0, min:evs[0], max:evs[1], c:com.ev, semC:sem.ev, semMin:semEv[0], semMax:semEv[1], com, sem, anos, pleno, ebBase:X.bp.eb,
      base:`mesmo FCD sem os tributos da reforma; impacto da reforma ${imp >= 0 ? "+" : "−"}${mi(Math.abs(imp))} no valor, EBITDA ${pleno >= 0 ? "+" : "−"}${mi(Math.abs(pleno))}/ano no regime pleno (2033)`};
  }

  /* ---------- aba "Reforma tributária" do valuation ---------- */
  const inp = (id, l, v, dica, extra = "") => `<div class="fld" style="min-width:150px;flex:1"><label for="${id}">${l}</label><input id="${id}" type="number" step="0.1" value="${v}" ${extra}>${dica ? `<div class="sub" style="margin:2px 0 0;font-size:11px">${dica}</div>` : ""}</div>`;
  function aba(s, R){
    const RF = R.RF; if (!RF) return `<div class="card"><h3>Reforma tributária</h3><p class="sub">Importe o balancete da data-base para estimar os impactos.</p></div>`;
    const {M} = RF, Pm = M.Pm, ed = D.ed() ? "" : "disabled", k = (l, v, sm) => `<div class="dd-k"><span>${l}</span><b>${v}</b>${sm ? `<small>${sm}</small>` : ""}</div>`;
    const sinal = v => (v >= 0 ? "+" : "−") + mi(Math.abs(v));
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px">
        <div><div class="eyebrow">Impactos econômicos · EC 132/2023 e LC 214/2025</div><h3 style="margin:2px 0 0">Valuation com os impactos da reforma tributária</h3>
        <p class="sub" style="margin:4px 0 0">Estimativa do efeito da troca de PIS/Cofins, IPI, ICMS e ISS por CBS, IBS e Imposto Seletivo no EBITDA e no valor, ano a ano até 2033, com o balancete da data-base e o cadastro. Não substitui a análise tributária: use para negociar com números e premissas à vista.</p></div>
        <div class="dd-kpis">${k("Enterprise value com a reforma", `${mi(RF.min)} a ${mi(RF.max)}`, "FCD moderado até 2033 · usado no valuation")}${k("Sem a reforma (comparação)", `${mi(RF.semMin)} a ${mi(RF.semMax)}`, "mesmo FCD, tributos atuais")}${k("Impacto no valor", sinal(RF.imp), "com × sem a reforma")}
          ${k("Impacto no EBITDA · regime pleno (2033)", sinal(RF.pleno) + "/ano", `${pc(div(RF.pleno, RF.ebBase))} do EBITDA da base`)}${k("Carga líquida sobre a receita", `${pc(M.cargaAtual)} → ${pc(M.cargaPlena)}`, "hoje → 2033")}</div>
        ${M.simples ? `<div class="banner">Simples Nacional: o target continua no regime único, sem efeito direto estimado. Clientes empresas passam a aproveitar só o crédito do valor pago no Simples; se a maior parte da receita for com empresas, avalie a opção de recolher IBS e CBS por fora (marque abaixo para simular).</div>` : ""}
        ${M.B.aviso ? `<div class="banner">${esc(M.B.aviso)}</div>` : ""}
        <div class="tbl"><table><thead><tr><th>Ano</th><th>Etapa da transição</th><th class="dd-num">Carga líquida (% da receita)</th><th class="dd-num">EBITDA sem a reforma</th><th class="dd-num">Impacto</th><th class="dd-num">EBITDA com a reforma</th></tr></thead><tbody>
          ${RF.anos.map(a => `<tr><td class="mono">${a.y}</td><td style="font-size:12px">${esc(a.etapa)}</td><td class="dd-num">${pc(a.carga)}</td><td class="dd-num">${mi(a.ebSem)}</td><td class="dd-num" style="color:${a.d < 0 ? "var(--bad)" : a.d > 0 ? "var(--ok)" : "inherit"}">${a.d ? sinal(a.d) : "—"}</td><td class="dd-num"><b>${mi(a.ebCom)}</b></td></tr>`).join("")}</tbody></table></div>
        <p class="sub" style="margin:0;font-size:12px">Depois de 2033 a perpetuidade segue o regime pleno. O fim dos benefícios fiscais de ICMS já entra no cálculo, porque o IBS é calculado à alíquota cheia. O capital de giro do split payment (retenção no recebimento) entra no fluxo de caixa como estimativa; o cálculo efetivo com os extratos é oferecido como trabalho de reforma tributária. Não estão no modelo: os créditos acumulados de ICMS e os regimes específicos em detalhe.</p></div>
      <div class="card" style="display:flex;flex-direction:column;gap:10px"><h3>Premissas</h3>
        <div class="sub" style="margin:0;font-size:12.5px">Regime atual: <b>${esc(Pm.regime || "não informado")}</b> (Cadastro) · CNAE <b>${Pm.cnae.replace(/^(\d{4})(\d)(\d{2})$/, "$1-$2/$3")}</b> · setor ${esc(Pm.setor)}${Pm.sugMot ? ` · sugestão: ${esc(TRAT[Pm.sugTrat][0].split(" (")[0].toLowerCase())} (${esc(Pm.sugMot)})` : ""}${Pm.isMot ? ` · sujeito ao Imposto Seletivo (${esc(Pm.isMot)})` : ""}</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <div class="fld" style="min-width:220px;flex:2"><label for="rf-trat">Tratamento do produto ou serviço</label><select id="rf-trat" ${ed}>${Object.entries(TRAT).map(([v, [l]]) => `<option value="${v}" ${v === Pm.trat ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></div>
          ${inp("rf-is", "Imposto Seletivo (% da receita)", Pm.is, Pm.isMot ? (Pm.cnae.match(/^0[5-8]/) ? "extração mineral: até 0,25%" : "alíquota a definir em lei; informe para simular") : "só para produtos do Imposto Seletivo", ed)}
          ${/simples/i.test(Pm.regime) ? `<div class="fld" style="min-width:200px;flex:1"><label for="rf-sr">Simples: IBS e CBS por fora?</label><select id="rf-sr" ${ed}><option value="nao" ${!Pm.simplesRegular ? "selected" : ""}>Não (continua no Simples)</option><option value="sim" ${Pm.simplesRegular ? "selected" : ""}>Sim (regime regular)</option></select></div>` : ""}</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          ${inp("rf-cred", "Custos e despesas com crédito (%)", Pm.cred, "sem pessoal, depreciação e juros; sugestão pelo setor", ed)}
          ${inp("rf-b2b", "Receita com clientes empresas (%)", Pm.b2b, "tomam o crédito: aumento de imposto repassado", ed)}
          ${inp("rf-rep", "Repasse ao consumidor final (%)", Pm.rep, "parte da variação de carga que vai ao preço", ed)}
          ${inp("rf-apr", "Aproveitamento dos créditos (%)", Pm.aprov, "compras de empresas do Simples e uso e consumo", ed)}
          ${inp("rf-ca", "Alíquota média nas compras (% da referência)", Pm.credAliq, "100 = compras à alíquota cheia; menor se os insumos também têm redução", ed)}</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <div class="fld" style="min-width:220px;flex:1.4"><label for="rf-cen">Alíquotas para o estudo</label><select id="rf-cen" ${ed}>${Object.entries(CEN).map(([k, c]) => `<option value="${k}" ${Pm.cen === k ? "selected" : ""}>${esc(c.nome)}</option>`).join("")}</select><div class="sub" style="margin:2px 0 0;font-size:11px">Até a resolução do Senado: escolha a alíquota da legislação para o estudo ou informe manualmente.</div></div>
          ${inp("rf-cbs", "CBS · alíquota de referência (%)", Pm.cbs, esc(REF.cbs.fonte), ed)}${inp("rf-ibs", "IBS · alíquota de referência (%)", Pm.ibs, esc(REF.ibs.fonte), ed)}</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          ${inp("rf-spel", "Split payment · recebimentos eletrônicos (%)", Pm.spEl, "PIX, boleto, cartão e transferências: retenção no recebimento", ed)}
          ${inp("rf-spv", "Vencimento atual dos tributos (dias após a venda)", Pm.spVenc, "meio do mês + vencimento no mês seguinte; prazo médio de recebimento: " + fmt(M.pmr, 0) + " dias", ed)}
          ${inp("rf-spr", "Prazo para compensar ou ressarcir os créditos (dias)", Pm.spRes, "LC 214/2025: 60 dias no programa de conformidade, até 180 dias", ed)}</div>
        <div class="tbl"><table><thead><tr><th>Base do balancete (anual)</th><th class="dd-num">Valor</th></tr></thead><tbody>
          ${[["Receita bruta", M.B.RB], ["Receita líquida", M.B.RL], ["PIS/Cofins e IPI sobre a venda", M.B.T.pc + M.B.T.ipi], ["ICMS e ISS sobre a venda", M.B.T.icms + M.B.T.iss], ["Créditos atuais estimados (PIS/Cofins e ICMS)", M.B.crPc + M.B.crIcms], ["Custos e despesas com crédito", M.B.C]].map(([l, v]) => `<tr><td>${l}</td><td class="dd-num">${mi(v)}</td></tr>`).join("")}</tbody></table></div>
        ${ed ? "" : `<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm primary" id="rf-ok">Salvar premissas e recalcular</button>${Pm.salvo ? `<button type="button" class="btn sm ghost" id="rf-auto">Voltar às sugestões</button>` : ""}</div>`}</div>`;
  }
  function bind(host, s){
    const ok = $("#rf-ok", host); if (ok) ok.onclick = () => { const v = id => $("#" + id, host)?.value;
      const o = {trat:v("rf-trat"), is:+v("rf-is") || 0, cred:+v("rf-cred"), b2b:+v("rf-b2b"), rep:+v("rf-rep"), aprov:+v("rf-apr"), credAliq:+v("rf-ca"), cenAliq:CEN[v("rf-cen")] ? v("rf-cen") : "manual", cbs:+v("rf-cbs"), ibs:+v("rf-ibs"), spEl:+v("rf-spel"), spVenc:+v("rf-spv"), spRes:+v("rf-spr"), simplesRegular:v("rf-sr") === "sim", por:Store.me?.email || "", em:nowISO()};
      if ([o.cred, o.b2b, o.rep, o.aprov, o.credAliq, o.spEl].some(x => !(x >= 0 && x <= 100)) || !(o.spVenc >= 0 && o.spVenc <= 180 && o.spRes >= 0 && o.spRes <= 360) || !(o.cbs > 0 && o.ibs > 0)){ toast("Percentuais entre 0 e 100 e alíquotas maiores que zero"); return; }
      D.up(s, {dd:{vl:{reforma:o}}}).then(() => { toast("Premissas da reforma salvas"); renderView(); }); };
    /* cenário escolhido preenche a CBS e o IBS; digitar outra alíquota passa para manual */
    const ce = $("#rf-cen", host), cb = $("#rf-cbs", host), ib = $("#rf-ibs", host);
    if (ce && cb && ib){ ce.onchange = () => { const c = CEN[ce.value]; if (c?.cbs != null){ cb.value = c.cbs; ib.value = c.ibs; } };
      [cb, ib].forEach(x => x.oninput = () => { const c = CEN[ce.value]; if (c?.cbs != null && (+cb.value !== c.cbs || +ib.value !== c.ibs)) ce.value = "manual"; }); }
    const a = $("#rf-auto", host); if (a) a.onclick = () => D.up(s, {dd:{vl:{reforma:null}}}).then(() => { toast("Premissas sugeridas restabelecidas"); renderView(); });
  }
  /* troca rápida do cenário de alíquotas (salva as premissas atuais com a nova escolha) */
  function trocaCen(s, cen, cbs, ibs){
    const P = premissas(s), c = CEN[cen] || CEN.manual, o = {trat:P.trat, is:P.is, cred:P.cred, b2b:P.b2b, rep:P.rep, aprov:P.aprov, credAliq:P.credAliq, cenAliq:CEN[cen] ? cen : "manual",
      cbs:c.cbs != null ? c.cbs : +cbs, ibs:c.ibs != null ? c.ibs : +ibs, spEl:P.spEl, spVenc:P.spVenc, spRes:P.spRes, simplesRegular:P.simplesRegular, por:Store.me?.email || "", em:nowISO()};
    if (!(o.cbs > 0 && o.cbs < 50 && o.ibs > 0 && o.ibs < 50)){ toast("Informe alíquotas entre 0 e 50%"); return Promise.resolve(false); }
    return D.up(s, {dd:{vl:{reforma:o}}}).then(() => true);
  }
  window.KT_REFORMA = {calc, aba, bind, modelo, premissas, alertas, REF, REF_HIST, CEN, trocaCen, ETAPA, aliq, fIcms};
})();
