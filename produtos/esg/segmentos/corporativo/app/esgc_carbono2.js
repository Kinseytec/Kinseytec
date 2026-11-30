/* ================= CRÉDITO DE CARBONO · NEUTRALIZAÇÃO, VIABILIDADE, DOSSIÊ, CONTRATO, REGISTRO E SBCE =================
   Abas novas da flag Carbono (a aba "Crédito de carbono" continua com a explicação, elegibilidade e cadastro):
     1. Neutralização e viabilidade: emissões do inventário × potencial dos projetos; quantos hectares neutralizam as
        emissões em cada bioma (com custo de referência); viabilidade de cada projeto com curva de crescimento
        (Chapman-Richards normalizada pela taxa média), verificações periódicas, custos de implantação, manutenção,
        validação, verificação, monitoramento, taxas e comissão; VPL, TIR, payback, preço mínimo do crédito e
        sensibilidade preço × remoção.
     2. Dossiê e contrato: dossiê de pré-viabilidade (PDF) no roteiro das certificadoras e minuta do contrato de cessão
        de direitos de carbono (Word), para revisão do Jurídico.
     3. Registro de créditos: lotes emitidos, vendidos e aposentados (padrão, número de série, safra, comprador), com
        alerta de dupla contagem; entra no relatório de sustentabilidade.
     4. Mercado regulado (SBCE): obrigações por faixa de emissão, custo futuro estimado das cotas e ligação com o
        efeito financeiro do valuation.
   Referências com fonte e data; tudo editável. Documento de configuração: esg_carbono (chaves viab, reg, sbce). */
const ESGC_CARB2 = (() => {
  if (!ESGC || typeof ESGC_CARB === "undefined" || !ESGC_CARB) return null;
  const num = v => { const t = String(v ?? "").trim().replace(/\s|%|R\$/g, ""); if (t === "") return null; if (/^-?\d+\.\d+$/.test(t)) return parseFloat(t); const n = parseFloat(t.replace(/\./g, "").replace(",", ".")); return isFinite(n) ? n : null; };
  const d = () => ESGC.doc("esg_carbono"), grava = p => ESGC.grava("esg_carbono", p), ro = () => ESGC.ro();
  const f0 = v => v == null || !isFinite(v) ? "—" : fmt(Math.round(v)), mi = v => v == null || !isFinite(v) ? "—" : "R$ " + fmt(v / 1e6, 2) + " mi", rs = v => v == null || !isFinite(v) ? "—" : "R$ " + fmt(Math.round(v));
  const pc = v => v == null || !isFinite(v) ? "—" : fmt(v * 100, 1) + "%";
  /* custos de referência (R$/ha) — fonte e observação; o analista troca pelo orçamento do projeto */
  const CUSTO = {
    cerr: [26000, "Serviço Florestal Brasileiro, 'Quanto custa restaurar o Cerrado?' (2025): R$ 23 a 29 mil/ha com mudas, preparo, plantio, manutenção de 3 anos e monitoramento", "https://www.gov.br/florestal/pt-br/assuntos/noticias/2025/novembro/divulgados-os-ganhadores-do-ixpremiode-economia-e-mercado-floresta/2deg-lugar-quanto-custa-restaurar-o-cerrado-uma-avaliacao-de-viabilidade-e-impacto-climatico.pdf/@@display-file/file"],
    mata: [16500, "Referência de mercado (Pequi Ambiental, 2026): R$ 8 a 25 mil/ha conforme densidade e espécies — fonte comercial, conferir com orçamento", "https://pequiambiental.com.br/conteudo/quanto-custa-reflorestamento-hectare-2026/"],
    passiva: [3455, "IBAMA, Portaria 118/2022: restauração passiva (implantação, manutenção e monitoramento por 2 anos) R$ 3.455/ha; condução da regeneração natural R$ 981/ha", "https://www.ibama.gov.br/component/legislacao/?view=legislacao&legislacao=139171"]};
  /* estoque de carbono da floresta em pé (REDD+) — só a referência com fonte encontrada; nos demais biomas, o inventário florestal */
  const ESTOQUE = {amaz: [615, "INPA/FAPEAM: estoque médio da floresta no Amazonas 167,7 tC/ha (± 6,5) × 3,67 = 615 tCO2e/ha", "https://www.fapeam.am.gov.br/estoque-de-carbono-da-floresta-no-amazonas-e-de-1677-toneladas-por-hectare-aponta-pesquisa/"]};
  const PRECO_REF = {eua: [89, "€/tCO2e", "EU ETS (licença europeia), meados de nov/2026: cerca de € 88 a 90/t (GMK Center, ABN AMRO). Mercado regulado europeu, não é preço de crédito voluntário brasileiro.", "https://gmk.center/en/news/european-carbon-prices-exceeded-e90-t-in-november/"]};

  /* ---------- emissões e neutralização ---------- */
  function emissoes(esc){ const t = typeof ESGC_GHG !== "undefined" && ESGC_GHG ? ESGC_GHG.total() : null, ind = ESGC.cfg().ind || {};
    const e1 = t && t.temDados ? t.e1 : num(ind.esc1), e2 = t && t.temDados ? t.e2loc : num(ind.esc2), e3 = t && t.temDados ? t.e3 : num(ind.esc3);
    const v = {1: e1 || 0, 2: e2 || 0, 3: e3 || 0}; return {e1, e2, e3, total: esc.reduce((a, k) => a + (v[k] || 0), 0), tem: e1 != null || e2 != null}; }
  function neutraliza(){ const N = d().neutra || {}, esc = N.esc || [1, 2], E = emissoes(esc), RS = ESGC_CARB.resumo(), liq = 1 - .2 - .1;
    const op = [];
    Object.entries(ESGC_CARB.REF).forEach(([bi, r]) => [["ativa", "Plantio (restauração ativa)"], ["passiva", "Regeneração natural"]].forEach(([k, l]) => { if (!r[k]) return; const taxa = r[k][0], ha = E.total ? E.total / (taxa * liq) : null;
      const c = k === "passiva" ? CUSTO.passiva : CUSTO[bi]; op.push({bi, k, l, taxa, ha, custo: c && ha ? ha * c[0] : null, cFonte: c ? c[1] : "sem referência de custo: usar orçamento"}); }));
    return {esc, E, cobre: E.total ? RS.ano / E.total : null, RS, op}; }

  /* ---------- viabilidade de um projeto ---------- */
  const NOMEBI = {amaz: "Amazônia", mata: "Mata Atlântica", cerr: "Cerrado", caat: "Caatinga", pamp: "Pampa", pant: "Pantanal"};
  function curva(N, k = .1, c = 3){ const S = t => Math.pow(1 - Math.exp(-k * t), c), w = []; for (let t = 1; t <= N; t++) w.push(S(t) - S(t - 1)); const s = w.reduce((a, b) => a + b, 0); return w.map(x => x / s * N); }
  function viab(i){ const p = (ESGC_CARB.resumo().R[i] || {}).p, c = ESGC_CARB.calc(p || {}); if (!p || c.base == null) return {erro: c.falta ? "Falta no cadastro: " + c.falta : "Projeto sem cálculo"};
    const V = (d().viab || {})[i] || {}, area = num(p.area) || 0, anos = c.anos, florestal = ["arr", "redd", "solo"].includes(p.tipo);
    const custoHa = num(V.custoHa) ?? (p.tipo === "arr" ? (p.regen === "passiva" ? CUSTO.passiva[0] : (CUSTO[p.bioma] || [null])[0]) : null) ?? 0;
    const manutHa = num(V.manutHa) ?? (p.tipo === "arr" ? 0 : (p.tipo === "redd" ? 30 : 0)), validacao = num(V.validacao) ?? 350000, verif = num(V.verif) ?? 120000, cada = Math.max(1, num(V.cada) ?? 5);
    const monit = num(V.monit) ?? 40000, taxaReg = num(V.taxaReg) ?? 1.5, comissao = (num(V.comissao) ?? 10) / 100, imposto = (num(V.imposto) ?? 0) / 100;
    const W = (() => { try{ const va = typeof ESGC_FIN !== "undefined" && ESGC_FIN ? ESGC_FIN.valuation() : null; return va && !va.erro ? va.W.wacc : null; }catch(e){ return null; } })();
    const taxa = (num(V.taxa) ?? (W != null ? W * 100 : 12)) / 100, preco = num(V.preco) ?? num(p.preco);
    const w = p.tipo === "arr" ? curva(anos, p.regen === "passiva" ? .08 : .1) : Array(anos).fill(1), cred = w.map(x => x * c.emp);
    const F = [], fl = {ano: 0, cred: 0, emit: 0, receita: 0, custo: custoHa * area * (p.tipo === "arr" ? .7 : 1) + validacao}; F.push(fl);
    let acum = 0;
    for (let t = 1; t <= anos; t++){ acum += cred[t - 1]; const verifica = t % cada === 0 || t === anos, emit = verifica ? acum : 0; if (verifica) acum = 0;
      const implant = p.tipo === "arr" && t <= 3 ? custoHa * area * .1 : 0, manut = manutHa * area;
      F.push({ano: t, cred: cred[t - 1], emit, receita: emit * (preco || 0), custoVar: emit * ((preco || 0) * (comissao + imposto) + taxaReg), custo: implant + manut + monit + (verifica ? verif : 0)}); }
    F.forEach(x => { x.custoVar = x.custoVar || 0; x.liq = x.receita - x.custoVar - x.custo; });
    const vpl = r => F.reduce((a, x) => a + x.liq / Math.pow(1 + r, x.ano), 0);
    const tir = (() => { let lo = -.9, hi = 3, a = vpl(lo), b = vpl(hi); if (a * b > 0) return null; for (let k = 0; k < 120; k++){ const m = (lo + hi) / 2, v = vpl(m); if (a * v <= 0){ hi = m; b = v; } else { lo = m; a = v; } } return (lo + hi) / 2; })();
    let s = 0, pay = null; for (const x of F){ s += x.liq; if (s >= 0 && pay == null && x.ano > 0) pay = x.ano; }
    /* preço mínimo: VPL(P) = P·A − B */
    const A = F.reduce((a, x) => a + x.emit * (1 - comissao - imposto) / Math.pow(1 + taxa, x.ano), 0), B = F.reduce((a, x) => a + (x.custo + x.emit * taxaReg) / Math.pow(1 + taxa, x.ano), 0);
    const pmin = A > 0 ? B / A : null;
    /* sensibilidade: VPL recalculado com o preço e a remoção alterados (custos fixos iguais; taxas por crédito acompanham a remoção) */
    const vplPF = (P, fr) => F.reduce((a, x) => a + (x.emit * fr * (P * (1 - comissao - imposto) - taxaReg) - x.custo) / Math.pow(1 + taxa, x.ano), 0);
    const sens = [.7, 1, 1.3].map(fr => ({fr, L: [.5, .75, 1, 1.25, 1.5].map(fp => { const P = (preco || pmin || 0) * fp; return {fp, P, vpl: vplPF(P, fr)}; })}));
    const totalCred = F.reduce((a, x) => a + x.emit, 0), custoTot = F.reduce((a, x) => a + x.custo + x.custoVar, 0);
    return {p, c, V, area, anos, preco, taxa, taxaW: W, F, vpl: vpl(taxa), tir, pay, pmin, sens, totalCred, custoTot, custoT: totalCred ? custoTot / totalCred : null,
      prem: {custoHa, manutHa, validacao, verif, cada, monit, taxaReg, comissao, imposto, florestal}}; }

  /* ---------- registro de créditos ---------- */
  const regs = () => d().reg || [];
  function saldo(){ const L = regs(), soma = st => L.filter(x => x.st === st).reduce((a, x) => a + (num(x.qtd) || 0), 0);
    const emit = soma("emitido") + soma("vendido") + soma("aposentado"), vend = soma("vendido"), apos = soma("aposentado"), propria = L.filter(x => x.st === "aposentado" && x.uso === "propria").reduce((a, x) => a + (num(x.qtd) || 0), 0);
    const series = {}; L.forEach(x => { const k = String(x.serie || "").trim(); if (k) (series[k] = series[k] || []).push(x); });
    const duplas = Object.entries(series).filter(([, v]) => v.length > 1).map(([k]) => k);
    return {emit, vend, apos, carteira: soma("emitido"), propria, duplas, receita: L.filter(x => x.st === "vendido").reduce((a, x) => a + (num(x.qtd) || 0) * (num(x.preco) || 0), 0)}; }

  /* ---------- SBCE (empresas obrigadas) ---------- */
  function sbceCusto(){ const S = ESGC_CARB.sbce(), X = d().sbce || {}, livre = (num(X.gratuita) ?? 0) / 100, preco = num(X.preco), cred = (num(X.creditos) ?? 0) / 100;
    if (S.e1 == null || S.faixa !== "concilia") return {S, custo: null};
    const cotas = S.e1 * (1 - livre), compraveis = cotas * (1 - Math.min(cred, 1)); return {S, cotas, custo: preco != null ? compraveis * preco : null, livre, preco, cred}; }

  /* ---------- telas ---------- */
  const inp = (attr, v, ph = "", w = "") => `<input ${attr} value="${esc(v ?? "")}" placeholder="${esc(ph)}" ${w ? `style="width:${w}"` : ""} ${ro() ? "disabled" : ""}>`;
  function telaNeutra(h){ const N = neutraliza(), P = ESGC_CARB.resumo().R, V = d().viab || {};
    h.innerHTML = `${ESGC.card("Calculadora de neutralização", `<div class="filters" style="flex-wrap:wrap">${[[[1], "Escopo 1"], [[1, 2], "Escopos 1 e 2"], [[1, 2, 3], "Escopos 1, 2 e 3"]].map(([e, l]) => `<button type="button" class="fbtn" data-cnesc="${e.join(",")}" aria-pressed="${N.esc.join(",") === e.join(",")}">${l}</button>`).join("")}</div>
        ${N.E.tem ? `<div class="cb-topo"><div><b>${f0(N.E.total)}</b><span>tCO2e/ano a neutralizar</span></div><div><b>${f0(N.RS.ano)}</b><span>créditos/ano dos projetos cadastrados</span></div><div><b>${N.cobre == null ? "—" : pc(Math.min(N.cobre, 9.99))}</b><span>das emissões cobertas</span></div><div><b>${N.cobre != null && N.cobre >= 1 ? "Neutra" : "Falta " + f0(Math.max(0, N.E.total - N.RS.ano))}</b><span>tCO2e/ano</span></div></div>
          <div class="tbl"><table><thead><tr><th>Para neutralizar sozinho com</th><th>Taxa (tCO2e/ha/ano)</th><th>Área necessária</th><th>Custo estimado</th></tr></thead><tbody>${N.op.map(o => `<tr><td>${esc(NOMEBI[o.bi])} · ${esc(o.l)}</td><td class="mono">${fmt(o.taxa, 1)}</td><td class="mono"><b>${f0(o.ha)} ha</b></td><td class="mono" title="${esc(o.cFonte)}">${o.custo ? mi(o.custo) : "—"}</td></tr>`).join("")}</tbody></table></div>
          <p class="sub" style="margin:0">Área = emissões ÷ (taxa do bioma × 70%, descontadas a reserva de não permanência de 20% e incerteza de 10%). Custos de referência: Cerrado R$ 23 a 29 mil/ha (Serviço Florestal Brasileiro, 2025); Mata Atlântica R$ 8 a 25 mil/ha (fonte comercial); regeneração natural R$ 3.455/ha (IBAMA, Portaria 118/2022). Troque pelo orçamento real.</p>` : `<p class="sub" style="margin:0">Monte o inventário de GEE (Ambiental › Clima e GEE) ou informe as emissões nos indicadores da empresa para calcular.</p>`}`)}
      ${P.map(({p}, i) => { const r = viab(i), v = V[i] || {};
        return ESGC.card(`Viabilidade · ${esc(p.nome || "(sem nome)")} · ${esc((ESGC_CARB_TIPO()[p.tipo]) || "")}`, r.erro ? `<p class="sub" style="margin:0">${esc(r.erro)}</p>` : `
          <div class="cb-topo"><div><b style="color:${r.vpl >= 0 ? "var(--ok)" : "var(--bad)"}">${mi(r.vpl)}</b><span>VPL a ${pc(r.taxa)}${r.taxaW != null && num(v.taxa) == null ? " (WACC)" : ""}</span></div><div><b>${r.tir == null ? "—" : pc(r.tir)}</b><span>TIR</span></div>
            <div><b>${r.pmin == null ? "—" : rs(r.pmin)}</b><span>preço mínimo por crédito</span></div><div><b>${r.pay == null ? "não paga" : r.pay + " anos"}</b><span>payback</span></div></div>
          ${r.preco == null ? `<p style="margin:0;color:var(--warn)">Informe o preço do crédito (R$/tCO2e) para calcular a receita; o preço mínimo já mostra a partir de quanto o projeto se paga.</p>` : ""}
          <details><summary style="cursor:pointer;font-weight:700">Premissas de custo e de venda</summary><div class="form" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));margin-top:8px">
            ${[["custoHa", "Implantação (R$/ha)", r.prem.custoHa], ["manutHa", "Manutenção ou proteção (R$/ha/ano)", r.prem.manutHa], ["validacao", "Validação e registro (R$)", r.prem.validacao], ["verif", "Cada verificação (R$)", r.prem.verif], ["cada", "Verificação a cada (anos)", r.prem.cada], ["monit", "Monitoramento (R$/ano)", r.prem.monit], ["taxaReg", "Taxas de emissão (R$/crédito)", r.prem.taxaReg], ["comissao", "Comissão de venda (%)", r.prem.comissao * 100], ["imposto", "Tributos sobre a receita (%)", r.prem.imposto * 100], ["preco", "Preço do crédito (R$/tCO2e)", r.preco], ["taxa", "Taxa de desconto (% a.a.)", r.taxa * 100]]
              .map(([k, l, val]) => `<div class="fld"><label>${l}</label>${inp(`data-cnv="${i}" data-k="${k}" inputmode="decimal"`, v[k] ?? "", val == null ? "" : String(fmt(val, k === "taxa" || k === "comissao" || k === "imposto" ? 1 : 0)))}</div>`).join("")}</div>
            <p class="sub" style="margin:4px 0 0">Em branco = referência (cinza). Plantio: 70% da implantação no ano 0 e 10% nos anos 1 a 3. Crescimento da floresta pela curva de Chapman-Richards, normalizada pela taxa média do bioma; créditos emitidos a cada verificação. Validação, verificação e monitoramento: valores típicos de mercado para orçar (substitua pelas propostas do certificador).</p></details>
          <div class="tbl"><table><thead><tr><th>Ano</th><th>Remoção (t)</th><th>Créditos emitidos</th><th>Receita</th><th>Custos</th><th>Fluxo</th></tr></thead><tbody>${r.F.filter(x => x.ano === 0 || x.emit || x.ano <= 3).map(x => `<tr><td>${x.ano}</td><td class="mono">${f0(x.cred)}</td><td class="mono">${x.emit ? f0(x.emit) : ""}</td><td class="mono">${rs(x.receita)}</td><td class="mono">${rs(x.custo + x.custoVar)}</td><td class="mono" style="color:${x.liq >= 0 ? "var(--ok)" : "var(--bad)"}">${rs(x.liq)}</td></tr>`).join("")}</tbody></table></div>
          <div class="tbl"><table class="cn-sens"><thead><tr><th>VPL · remoção × preço</th>${r.sens[0].L.map(c => `<th>${rs(c.P)}</th>`).join("")}</tr></thead><tbody>${r.sens.map(row => `<tr><td>${row.fr === 1 ? "remoção esperada" : row.fr < 1 ? "30% menor" : "30% maior"}</td>${row.L.map(c => `<td class="mono" style="color:${c.vpl >= 0 ? "var(--ok)" : "var(--bad)"}">${mi(c.vpl)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
          <p class="sub" style="margin:0">${f0(r.totalCred)} créditos em ${r.anos} anos · custo por crédito ${rs(r.custoT)} · ${esc(r.c.fonte)}.</p>`); }).join("") || ESGC.card("Viabilidade dos projetos", `<p class="sub" style="margin:0">Cadastre as áreas e projetos na aba Crédito de carbono.</p>`)}`;
    $$("[data-cnesc]", h).forEach(b => b.onclick = async () => { await grava({neutra: {...(d().neutra || {}), esc: b.dataset.cnesc.split(",").map(Number)}}); telaNeutra(h); });
    $$("[data-cnv]", h).forEach(el => el.onchange = async () => { const V = {...(d().viab || {})}, i = el.dataset.cnv; V[i] = {...(V[i] || {}), [el.dataset.k]: el.value.trim()}; await grava({viab: V}); telaNeutra(h); }); }
  const ESGC_CARB_TIPO = () => ({arr: "Restauração ou reflorestamento", redd: "Conservação (REDD+)", solo: "Solo ou ILPF", energia: "Energia renovável", metano: "Biogás e metano"});

  function telaDossie(h){ const P = ESGC_CARB.resumo().R;
    h.innerHTML = `${ESGC.card("Dossiê de pré-viabilidade (PDF)", `<p style="margin:0">Roteiro das certificadoras: descrição e localização, situação fundiária e direito ao carbono, cenário de referência (sem o projeto), adicionalidade, cálculo das remoções ou reduções, vazamento, permanência e reserva, monitoramento, salvaguardas e consulta às comunidades, viabilidade financeira, documentos e pendências. Inclui a análise automática do mapa da área quando houver.</p>
        <div class="form" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))"><div class="fld"><label>Projeto</label>${ESGC.sel("id=cd-proj", "0", P.map(({p}, i) => [String(i), p.nome || `Projeto ${i + 1}`]))}</div>
          <div class="fld"><label>Padrão pretendido</label>${ESGC.sel("id=cd-pad", (d().dossie || {}).padrao || "sbce", [["sbce", "SBCE (metodologia credenciada, quando publicada)"], ["vcs", "Verra VCS"], ["gs", "Gold Standard"], ["outro", "Outro padrão"]])}</div></div>
        <div><button type="button" class="btn sm primary" id="cd-pdf" ${P.length ? "" : "disabled"}>Gerar dossiê (PDF)</button></div>`)}
      ${ESGC.card("Minuta do contrato de cessão de direitos de carbono (Word)", `<p style="margin:0">Entre o proprietário da área (cedente) e a empresa (cessionária): objeto e área, prazo do projeto, repartição dos créditos e das receitas, obrigações de conservação e monitoramento, perdas e reserva, ônus e anuência de credores, povos e comunidades tradicionais (repartição mínima da Lei 15.042/2024), sucessão, rescisão e foro.</p>
        <div class="form" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">${[["ced", "Cedente (proprietário)"], ["cedDoc", "CPF/CNPJ do cedente"], ["imovel", "Imóvel (nome e matrícula)"], ["prazo", "Prazo (anos)"], ["parteCed", "Parte do cedente nos créditos (%)"], ["foro", "Foro (cidade/UF)"]].map(([k, l]) => `<div class="fld"><label>${l}</label>${inp(`data-cdc="${k}"`, ((d().contrato || {})[k]) || "")}</div>`).join("")}</div>
        <div><button type="button" class="btn sm primary" id="cd-doc" ${P.length ? "" : "disabled"}>Gerar minuta (Word)</button></div><p class="sub" style="margin:0">Minuta-base para revisão do Jurídico; não substitui parecer.</p>`)}`;
    $$("[data-cdc]", h).forEach(i => i.onchange = () => grava({contrato: {...(d().contrato || {}), [i.dataset.cdc]: i.value.trim()}}));
    $("#cd-pad", h).onchange = e => grava({dossie: {...(d().dossie || {}), padrao: e.target.value}});
    const q = (id, f) => { const x = $(id, h); if (x) x.onclick = f; };
    q("#cd-pdf", () => dossie(+$("#cd-proj", h).value)); q("#cd-doc", () => minuta(+$("#cd-proj", h).value)); }

  function telaReg(h){ const L = regs(), S = saldo(), ST = [["emitido", "Emitido (em carteira)"], ["vendido", "Vendido"], ["aposentado", "Aposentado (compensado)"]];
    h.innerHTML = `<div class="cb-topo"><div><b>${f0(S.emit)}</b><span>créditos emitidos</span></div><div><b>${f0(S.carteira)}</b><span>em carteira</span></div><div><b>${f0(S.vend)}</b><span>vendidos · ${rs(S.receita)}</span></div><div><b>${f0(S.apos)}</b><span>aposentados (${f0(S.propria)} para a própria empresa)</span></div></div>
      ${S.duplas.length ? `<div class="mt-alerta" role="alert"><b>⚠ Possível dupla contagem</b><span>Número de série repetido: ${S.duplas.map(esc).join(", ")}. Cada crédito só pode ser vendido ou aposentado uma vez.</span></div>` : ""}
      ${ESGC.card(`Lotes de créditos · ${L.length}`, `${L.length ? `<div class="tbl"><table><thead><tr><th>Projeto</th><th>Safra</th><th>Padrão / registro</th><th>Nº de série</th><th>Qtd (tCO2e)</th><th>Situação</th><th>Comprador ou uso</th><th>Preço (R$/t)</th><th>Data</th>${ro() ? "" : "<th></th>"}</tr></thead><tbody>${L.map((x, i) => `<tr>
          <td>${inp(`data-crg="${i}" data-k="proj"`, x.proj, "", "120px")}</td><td>${inp(`data-crg="${i}" data-k="safra"`, x.safra, "2026", "60px")}</td><td>${ESGC.sel(`data-crg="${i}" data-k="padrao"`, x.padrao || "sbce", [["sbce", "SBCE (CRVE)"], ["vcs", "Verra VCS"], ["gs", "Gold Standard"], ["outro", "Outro"]])}</td>
          <td>${inp(`data-crg="${i}" data-k="serie"`, x.serie, "série", "130px")}</td><td>${inp(`data-crg="${i}" data-k="qtd" inputmode="numeric"`, x.qtd, "", "80px")}</td><td>${ESGC.sel(`data-crg="${i}" data-k="st"`, x.st || "emitido", ST)}</td>
          <td>${x.st === "aposentado" ? ESGC.sel(`data-crg="${i}" data-k="uso"`, x.uso || "propria", [["propria", "Compensação da própria empresa"], ["terceiro", "Em nome de terceiro"]]) : inp(`data-crg="${i}" data-k="comprador"`, x.comprador, "comprador", "120px")}</td>
          <td>${inp(`data-crg="${i}" data-k="preco" inputmode="decimal"`, x.preco, "", "70px")}</td><td>${inp(`data-crg="${i}" data-k="data"`, x.data, "AAAA-MM-DD", "95px")}</td>${ro() ? "" : `<td><button type="button" class="btn sm ghost" data-crx="${i}">×</button></td>`}</tr>`).join("")}</tbody></table></div>` : `<p class="sub" style="margin:0">Nenhum lote registrado. Registre cada emissão (CRVE no SBCE ou outro padrão) e acompanhe venda e aposentadoria.</p>`}
        ${ro() ? "" : `<div><button type="button" class="btn sm primary" id="crg-add">+ Lote de créditos</button></div>`}`, "Créditos aposentados para a própria empresa entram como compensação no relatório de sustentabilidade, separados das emissões brutas (nunca abatidos delas).")}`;
    $$("[data-crg]", h).forEach(el => el.onchange = async () => { const L2 = [...regs()], i = +el.dataset.crg; L2[i] = {...L2[i], [el.dataset.k]: el.value.trim()}; await grava({reg: L2}); telaReg(h); });
    $$("[data-crx]", h).forEach(b => b.onclick = async () => { const L2 = [...regs()]; L2.splice(+b.dataset.crx, 1); await grava({reg: L2}); telaReg(h); });
    const a = $("#crg-add", h); if (a) a.onclick = async () => { await grava({reg: [...regs(), {st: "emitido", padrao: "sbce", safra: String(new Date().getFullYear())}]}); telaReg(h); }; }

  function telaSbce(h){ const C = sbceCusto(), X = d().sbce || {}, S = C.S;
    h.innerHTML = `${ESGC.card("Obrigações da empresa no SBCE", `<div class="cb-sbce cb-${S.faixa}"><b>${S.e1 != null ? `${fmt(Math.round(S.e1))} tCO2e/ano de emissões diretas` : "Emissões ainda não calculadas"}</b><span>${esc(S.txt)}</span></div>
        <ol class="vr-com" style="list-style:decimal"><li>Confirmar se as instalações e a atividade estão no escopo do SBCE (atos do órgão gestor) e em que etapa entram pelo cronograma da Portaria SEMC/MF 3.199/2026 (2027 a 2031).</li>
          <li>Plano de monitoramento das emissões por instalação, com metodologia e responsáveis.</li><li>Relato anual verificado por organismo acreditado (Programa Brasileiro de MRV, em regulamentação).</li>
          <li>Acima de 25 mil tCO2e/ano: conciliação anual com cotas (CBE) recebidas ou compradas e certificados (CRVE), conforme o Plano Nacional de Alocação.</li><li>Guardar as evidências por instalação e por ano (base para auditoria e asseguração).</li></ol>`, "Regras finais em publicação pelo órgão gestor; acompanhe a aba Últimas notícias.")}
      ${ESGC.card("Custo futuro estimado das cotas", `<div class="form" style="grid-template-columns:repeat(auto-fit,minmax(180px,1fr))"><div class="fld"><label>Alocação gratuita esperada (% das emissões)</label>${inp('data-csb="gratuita" inputmode="decimal"', X.gratuita, "ex.: 80")}</div>
          <div class="fld"><label>Preço esperado da cota (R$/tCO2e)</label>${inp('data-csb="preco" inputmode="decimal"', X.preco, "com fonte")}</div><div class="fld"><label>Parte coberta com CRVE próprios (%)</label>${inp('data-csb="creditos" inputmode="decimal"', X.creditos, "0")}</div><div class="fld"><label>Fonte das premissas</label>${inp('data-csb="fonte"', X.fonte, "estudo, plano de alocação")}</div></div>
        ${S.faixa !== "concilia" ? `<p class="sub" style="margin:0">Só se aplica acima de 25 mil tCO2e/ano.</p>` : C.custo == null ? `<p class="sub" style="margin:0">Informe o preço esperado da cota.</p>` : `<div class="cb-topo"><div><b>${f0(C.cotas)}</b><span>tCO2e/ano sem alocação gratuita</span></div><div><b>${mi(C.custo)}</b><span>custo anual estimado das cotas</span></div><div><b>${pc(C.livre)}</b><span>alocação gratuita (premissa)</span></div><div><b>${rs(C.preco)}</b><span>por tCO2e</span></div></div>
          <p class="sub" style="margin:0">Leve esse custo ao valuation em Financeiro e valuation › Efeito financeiro de riscos climáticos (preço de carbono), para medir o efeito no EBITDA e no valor da empresa.</p>`}
        <p class="sub" style="margin:0">Referência internacional: ${esc(PRECO_REF.eua[2])} <a href="${esc(PRECO_REF.eua[3])}" target="_blank" rel="noopener noreferrer">fonte ↗</a></p>`)}`;
    $$("[data-csb]", h).forEach(i => i.onchange = async () => { await grava({sbce: {...(d().sbce || {}), [i.dataset.csb]: i.value.trim()}}); telaSbce(h); }); }

  /* ---------- dossiê (PDF) ---------- */
  function dossie(i){ const R = ESGC_CARB.resumo().R[i]; if (!R) return; const {p, c} = R, v = viab(i), E = ESGC_CARB.eleg(), cli = CLI(), P = KTPdf(), NAVY = [1, 31, 75], VERDE = [46, 158, 91], MUT = [90, 101, 120];
    const Q = d().q || {}, dk = d().docs || {}, area = (d().areas || {})[i] || null, pad = {sbce: "SBCE (metodologia credenciada)", vcs: "Verra VCS", gs: "Gold Standard", outro: "outro padrão"}[(d().dossie || {}).padrao || "sbce"];
    const resp = k => ({sim: "sim", nao: "não"})[Q[k]] || "sem resposta";
    P.page(); P.rect(0, 0, P.W, 86, NAVY); P.rect(0, 86, P.W, 4, VERDE); P.text(P.M, 36, "Dossiê de pré-viabilidade · projeto de carbono", 17, true, [255, 255, 255]); P.text(P.M, 58, `${p.nome || "Projeto"} · ${cli.nome}`, 11, false, [200, 210, 225]); P.text(P.M, 74, `Padrão pretendido: ${pad} · ${new Date().toLocaleDateString("pt-BR")}`, 9, false, [200, 210, 225]); P.y = 108;
    P.para("Documento de pré-viabilidade para conversa com certificador, comprador ou financiador. Não é PDD validado, não é crédito nem CRVE: os créditos só existem após metodologia credenciada, validação, verificação independente e registro (Lei 15.042/2024).", {size: 8.5, color: [160, 40, 40]});
    P.h2("1. Descrição e localização"); P.table([{t: "Item", w: .35}, {t: "Informação", w: .65}], [["Tipo", ESGC_CARB_TIPO()[p.tipo] || p.tipo], ["Área", p.area ? fmt(num(p.area)) + " ha" : "—"], ["Bioma", NOMEBI[p.bioma] || "—"], ["Situação da terra", {propria: "própria", arrendada: "arrendada ou com contrato de carbono", posse: "posse", comunidade: "terra de povos ou comunidades tradicionais", publica: "pública (concessão)"}[p.terra] || "—"], ["Período de crédito", c.anos + " anos"], ...(area ? [["Área no mapa", `${fmt(area.ha, 1)} ha · bioma ${area.bioma || "—"}`]] : [])], {size: 8});
    P.h2("2. Situação fundiária e direito ao carbono"); P.table([{t: "Verificação", w: .75}, {t: "Resposta", w: .25}], ESGC_CARB.PERG.slice(0, 4).map(([k, t]) => [t, resp(k)]).concat([[ESGC_CARB.PERG[6][1], resp("q7")]]), {size: 7.8});
    P.h2("3. Cenário de referência e adicionalidade"); P.para(`${p.tipo === "redd" ? `Sem o projeto, a área tende a perder ${p.taxaDesm || "—"}% da floresta por ano (linha de base informada).` : p.tipo === "arr" ? "Sem o projeto, a área permaneceria sem vegetação nativa (pastagem ou uso agrícola)." : "Sem o projeto, as emissões seguiriam o cenário atual da operação."} Adicionalidade declarada: ${resp("q5")} — o projeto vai além do exigido por lei (APP e Reserva Legal obrigatórias não geram crédito) e depende da receita do carbono.${area && area.prodes != null ? ` Mapa: ${area.prodes} polígono(s) de desmatamento PRODES no imóvel${area.prodesPos2008 ? `, ${area.prodesPos2008} após 2008` : ""}.` : ""}`, {size: 8.5});
    P.h2("4. Quantificação"); P.para(`${c.como} = ${f0(c.base)} tCO2e/ano. Descontos: ${fmt(c.buffer * 100)}% de reserva de não permanência e ${fmt(c.desc * 100)}% de incerteza e vazamento${c.parteCom ? `; ${fmt(c.parteCom * 100)}% para povos e comunidades (lei)` : ""}. Resultado: ${f0(c.emp)} créditos/ano para a empresa; ${f0(c.total)} no período. Fonte: ${c.fonte}.`, {size: 8.5});
    P.h2("5. Vazamento, permanência e monitoramento"); P.para(`Vazamento: verificar deslocamento da atividade (ex.: pecuária para outra área) e descontar. Permanência: reserva de ${fmt(c.buffer * 100)}%, ${resp("q8") === "sim" ? "plano de monitoramento definido" : "plano de monitoramento a definir"}; monitoramento anual por satélite (PRODES, DETER, queimadas) e campo; verificação a cada ${v.prem ? v.prem.cada : 5} anos.`, {size: 8.5});
    P.h2("6. Salvaguardas e partes interessadas"); P.para(`Povos e comunidades na área ou entorno: ${resp("q6")}. ${Q.q6 === "sim" ? "Consulta livre, prévia e informada (Convenção 169 da OIT) e repartição mínima de 50% (remoção) ou 70% (REDD+) prevista na lei." : ""} Sobreposição com Terra Indígena ou Unidade de Conservação: ${area ? (area.ti || area.uc ? "ENCONTRADA no mapa — " + [...(area.ti || []), ...(area.uc || [])].slice(0, 3).join(", ") : "não encontrada no mapa (TerraBrasilis/INPE)") : "a verificar no mapa"}.`, {size: 8.5});
    if (!v.erro){ P.h2("7. Viabilidade financeira"); P.table([{t: "Indicador", w: .6}, {t: "Valor", w: .4}], [["VPL", mi(v.vpl)], ["TIR", v.tir == null ? "—" : pc(v.tir)], ["Preço mínimo do crédito", rs(v.pmin)], ["Payback", v.pay == null ? "não paga no período" : v.pay + " anos"], ["Créditos no período", f0(v.totalCred)], ["Custo por crédito", rs(v.custoT)], ["Taxa de desconto", pc(v.taxa)]], {size: 8}); }
    P.h2("8. Documentos"); P.table([{t: "Documento", w: .8}, {t: "Situação", w: .2}], ESGC_CARB.DOCS.map(([k, t]) => [t, ({pend: "pendente", rec: "recebido", na: "não se aplica"})[dk[k] || "pend"]]), {size: 7.6});
    if (E.pend.length){ P.h2("9. Pendências"); E.pend.forEach(([, t, , dica]) => P.para(`• ${t} — ${dica}`, {size: 8})); }
    rptSave(P.out("Dossiê de carbono", `${cli.nome} · ${p.nome || "projeto"} · pré-viabilidade`, false), `KinseyTec_Dossie_carbono_${String(p.nome || "projeto").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w]+/g, "_").slice(0, 30)}_${new Date().toISOString().slice(0, 10)}.pdf`, "application/pdf").then(() => toast("Dossiê gerado")).catch(() => {}); }

  /* ---------- minuta (Word, OOXML mínimo) ---------- */
  function docx(paras){ const xe = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const body = paras.map(([t, est]) => `<w:p>${est === "t" ? '<w:pPr><w:jc w:val="center"/><w:spacing w:after="240"/></w:pPr>' : est === "h" ? '<w:pPr><w:spacing w:before="240" w:after="80"/></w:pPr>' : '<w:pPr><w:jc w:val="both"/><w:spacing w:after="120"/></w:pPr>'}<w:r><w:rPr>${est === "t" || est === "h" ? "<w:b/>" : ""}<w:sz w:val="${est === "t" ? 28 : 22}"/><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/></w:rPr><w:t xml:space="preserve">${xe(t)}</w:t></w:r></w:p>`).join("");
    const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
    return ktZip([["[Content_Types].xml", X + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'],
      ["_rels/.rels", X + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
      ["word/document.xml", X + `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1418" w:right="1418" w:bottom="1418" w:left="1701" w:header="709" w:footer="709" w:gutter="0"/></w:sectPr></w:body></w:document>`]]); }
  function minuta(i){ const R = ESGC_CARB.resumo().R[i]; if (!R) return; const {p, c} = R, K = d().contrato || {}, cli = CLI(), e = ESGC.cfg().cad || {}, prazo = K.prazo || c.anos, parte = K.parteCed || "__";
    const com = p.terra === "comunidade", L = [
      ["MINUTA · CONTRATO DE CESSÃO DE DIREITOS SOBRE CRÉDITOS DE CARBONO", "t"],
      [`CEDENTE: ${K.ced || "[nome do proprietário]"}, inscrito(a) no CPF/CNPJ ${K.cedDoc || "[documento]"}, proprietário(a) do imóvel ${K.imovel || "[nome e matrícula]"}.`],
      [`CESSIONÁRIA: ${e.nome || cli.nome}, inscrita no CNPJ ${e.cnpj || cli.doc || "[CNPJ]"}.`],
      ["Cláusula 1 · Objeto", "h"], [`Cessão à CESSIONÁRIA dos direitos sobre os créditos de carbono e certificados (inclusive CRVE, nos termos da Lei 15.042/2024) gerados pelo projeto "${p.nome || "[projeto]"}" (${(ESGC_CARB_TIPO()[p.tipo] || "").toLowerCase()}) em ${p.area ? fmt(num(p.area)) + " hectares" : "[área]"} do imóvel, delimitados no mapa georreferenciado anexo (Anexo I).`],
      ["Cláusula 2 · Prazo", "h"], [`Prazo de ${prazo} anos, contado da validação do projeto, renovável por acordo, sem prejuízo das obrigações de permanência exigidas pela metodologia e pelo registro.`],
      ["Cláusula 3 · Repartição", "h"], [`Dos créditos líquidos emitidos (após a reserva de não permanência e demais descontos da metodologia), ${parte}% caberão ao CEDENTE e o restante à CESSIONÁRIA, que poderá aliená-los ou aposentá-los. ${com ? "Por se tratar de terra tradicionalmente ocupada, fica assegurada aos povos e comunidades a parcela mínima prevista na Lei 15.042/2024 (no mínimo 50% dos créditos de remoção e 70% dos de REDD+), após consulta livre, prévia e informada (Convenção 169 da OIT)." : ""}`],
      ["Cláusula 4 · Obrigações do cedente", "h"], ["Manter a vegetação e a destinação da área; não desmatar, não ceder os mesmos direitos a terceiros; permitir acesso para monitoramento, auditoria e verificação; manter regulares a matrícula, o CAR, o CCIR e o ITR; comunicar em até 48 horas incêndios, invasões e embargos."],
      ["Cláusula 5 · Obrigações da cessionária", "h"], ["Custear o desenvolvimento do projeto, a validação, o registro, as verificações e o monitoramento; prestar contas dos créditos emitidos, vendidos e aposentados; pagar a parte do cedente em até 30 dias de cada venda."],
      ["Cláusula 6 · Perdas e reserva", "h"], ["Perdas por incêndio, invasão ou eventos naturais são cobertas pela reserva de não permanência da metodologia; perdas por culpa de uma das partes serão indenizadas por quem lhes der causa, inclusive a reposição dos créditos."],
      ["Cláusula 7 · Ônus e garantias", "h"], ["O cedente declara não haver ônus que impeça a cessão ou apresenta a anuência expressa dos credores (Anexo II). Os direitos acompanham o imóvel em caso de alienação, obrigando sucessores e adquirentes; o contrato será averbado na matrícula, quando cabível."],
      ["Cláusula 8 · Dupla contagem", "h"], ["Cada crédito será registrado uma única vez, com número de série, e só poderá ser vendido ou aposentado uma vez; nenhuma das partes registrará a mesma redução ou remoção em outro programa."],
      ["Cláusula 9 · Rescisão", "h"], ["Por descumprimento não sanado em 60 dias após notificação; pela inviabilidade técnica ou regulatória do projeto; os créditos já emitidos seguem a repartição da Cláusula 3."],
      ["Cláusula 10 · Foro", "h"], [`Fica eleito o foro de ${K.foro || "[cidade/UF]"}.`],
      ["Anexos: I — mapa georreferenciado e memorial; II — anuência de credores (se houver); III — plano de monitoramento; IV — registro da consulta às comunidades (se houver)."],
      ["MINUTA-BASE GERADA PELO KINSEYTEC – ESG PARA REVISÃO DO JURÍDICO. NÃO SUBSTITUI PARECER."]];
    rptSave(docx(L), `KinseyTec_Minuta_cessao_carbono_${new Date().toISOString().slice(0, 10)}.docx`, "application/vnd.openxmlformats-officedocument.wordprocessingml.document").then(() => toast("Minuta gerada")).catch(() => {}); }

  /* ---------- abas e relatório ---------- */
  ESGC.aba({id: "carb_neutra", nome: "Neutralização e viabilidade", ordem: 5.81, render: telaNeutra});
  ESGC.aba({id: "carb_dossie", nome: "Dossiê e contrato", ordem: 5.83, render: telaDossie});
  ESGC.aba({id: "carb_reg", nome: "Registro de créditos", ordem: 5.84, render: telaReg});
  ESGC.aba({id: "carb_sbce", nome: "Mercado regulado (SBCE)", ordem: 5.85, render: telaSbce});
  { const F = ESGC.FLAGS.find(f => f[0] === "carb"); if (F) ["carb_neutra", "carb_area", "carb_dossie", "carb_reg", "carb_sbce"].forEach(id => { if (!F[3].includes(id)) F[3].push(id); }); }
  RPT_EXT.push(Pd => { const S = saldo(), N = neutraliza(); if (!S.emit && !ESGC_CARB.resumo().R.length) return; Pd.h2("Créditos de carbono: registro e compensação");
    Pd.para(`Créditos emitidos ${f0(S.emit)} tCO2e (em carteira ${f0(S.carteira)}, vendidos ${f0(S.vend)}, aposentados ${f0(S.apos)}, dos quais ${f0(S.propria)} para compensação da própria empresa). Compensação informada à parte das emissões brutas. ${N.E.tem ? `Potencial dos projetos: ${f0(N.RS.ano)} tCO2e/ano, ${N.cobre == null ? "" : pc(Math.min(N.cobre, 9.99)) + " das emissões dos escopos " + N.esc.join(", ")}.` : ""}`, {size: 9}); });
  return {neutraliza, viab, saldo, sbceCusto, curva, docx, CUSTO, ESTOQUE, PRECO_REF};
})();
window.ESGC_CARB2 = ESGC_CARB2;
