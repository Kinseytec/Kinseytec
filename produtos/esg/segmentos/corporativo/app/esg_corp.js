/* ================= KINSEYTEC ESG · EMPRESA + CADEIA DE SUPRIMENTOS =================
   Produto ESG sobre o núcleo das cadeias. A empresa avaliada é o cliente contratante (N0); a cadeia são os
   fornecedores diretos (N1), subfornecedores (N2) e origens (N3), com a diligência do núcleo (consultas públicas,
   listas, satélite, questionários, notas, contratos e Jurídico).
   1. Nota da cadeia: método ESG das cadeias (esg.js): 6 temas, nota por pilar, nota = 35% E + 35% S + 30% G.
   2. Nota da empresa: questionário de práticas ESG próprias (19 perguntas ligadas aos 6 temas), nota por pilar.
   3. Nota consolidada = 60% empresa + 40% cadeia; com red flag alta, no máximo 59 (mesma regra do M&A).
   4. Matriz de dupla materialidade da empresa: a da cadeia, somadas as lacunas de prática da empresa e o risco
      típico do setor; red flags e plano de ação com prazo e responsável.
   5. Indicadores (GHG escopos 1, 2 e 3, energia, água, resíduos, pessoas e segurança) e aderência às normas
      (IFRS S1 e S2 / CVM 193, GRI, mercado regulado de carbono, EUDR e CSDDD).
   6. Relatório de sustentabilidade (PDF) e pacote "kinseytec-esg-cadeia" para o M&A (ESG › Exportar para M&A).
   Depende de esg.js (ESG). Dados da empresa no documento de configuração "esg_empresa" (por cliente). */
if (typeof ESG !== "undefined" && ESG.fornecedor) (() => {
  const PESO_CADEIA = .4, TETO_ALTO = 59, dig = v => String(v || "").replace(/\D/g, "");
  const NOME = Object.fromEntries(ESG.TEMAS.map(t => [t.id, t.nome])), PIL = {bio: "E", pol: "E", trab: "S", com: "S", cond: "G", orig: "G"};
  /* questionário de práticas da empresa (inv: "sim" é risco) */
  const Q = [
    ["e1", "pol", "Possui licença ambiental de operação válida (ou dispensa formal) em todas as unidades?"],
    ["e2", "bio", "Faz inventário de emissões de gases de efeito estufa (GHG Protocol), com escopos 1 e 2?"],
    ["e3", "bio", "Tem metas de redução de emissões, eficiência energética ou energia renovável?"],
    ["e4", "pol", "Resíduos e efluentes têm destinação comprovada (MTR, CDF, contratos, laudos)?"],
    ["e5", "pol", "Consumo de água é monitorado, com outorga quando exigida?"],
    ["e6", "bio", "Mede as emissões da cadeia (escopo 3) e exige dados dos fornecedores relevantes?"],
    ["e7", "pol", "Existe passivo ambiental, área contaminada ou autuação ambiental conhecida?", 1],
    ["s1", "trab", "Tem programa de saúde e segurança do trabalho com indicadores de acidentes?"],
    ["s2", "trab", "Há processos trabalhistas relevantes ou autuações do MTE nos últimos 5 anos?", 1],
    ["s3", "trab", "Tem política de diversidade, inclusão e equidade salarial, com metas?"],
    ["s4", "trab", "Avalia fornecedores quanto a trabalho infantil e análogo à escravidão (due diligence de direitos humanos)?"],
    ["s5", "com", "Há conflito com comunidades do entorno, povos indígenas ou tradicionais?", 1],
    ["s6", "cond", "Tem programa de proteção de dados (LGPD) implantado, com encarregado (DPO)?"],
    ["g1", "cond", "Tem conselho ou comitê com membro independente e responsabilidade definida sobre ESG?"],
    ["g2", "cond", "Tem código de conduta e canal de denúncias independente?"],
    ["g3", "cond", "Tem programa de integridade (Lei Anticorrupção 12.846/2013 e Decreto 11.129/2022)?"],
    ["g4", "cond", "As demonstrações financeiras são auditadas por auditor independente?"],
    ["g5", "orig", "Publica relatório de sustentabilidade (IFRS S1 e S2, GRI ou similar), com asseguração?"],
    ["g6", "cond", "Transações com partes relacionadas são formalizadas e a valor de mercado?"]];
  const VAL = {sim: 1, parcial: .5, nao: 0};
  /* risco típico do setor da empresa (0 a 2 por tema) */
  const SETORES = {ind: ["Indústria de transformação", {pol: 2, trab: 1, bio: 1}], quim: ["Química, petróleo e plásticos", {pol: 2, bio: 2, trab: 1}], extr: ["Mineração e extração", {pol: 2, com: 2, bio: 2, trab: 1}],
    agro: ["Agronegócio", {bio: 2, trab: 2, com: 1, orig: 2}], alim: ["Alimentos e bebidas", {orig: 2, bio: 1, trab: 1, pol: 1}], ener: ["Energia e saneamento", {bio: 2, com: 1, pol: 1}],
    constr: ["Construção e imobiliário", {trab: 2, pol: 1, cond: 1}], logi: ["Transporte e logística", {bio: 2, trab: 1}], varejo: ["Varejo e bens de consumo", {orig: 2, trab: 1}],
    fin: ["Serviços financeiros", {cond: 2, orig: 1}], serv: ["Serviços e tecnologia", {cond: 1, trab: 1}], saude: ["Saúde e farmacêutico", {pol: 1, cond: 1, trab: 1}]};
  /* indicadores do relatório: [chave, rótulo, unidade, tema] */
  const IND = [["esc1", "Emissões escopo 1", "tCO2e", "bio"], ["esc2", "Emissões escopo 2", "tCO2e", "bio"], ["esc3", "Emissões escopo 3", "tCO2e", "bio"], ["energiaRenov", "Energia de fonte renovável", "%", "bio"],
    ["agua", "Água captada", "m³", "pol"], ["residuos", "Resíduos gerados", "t", "pol"], ["reciclados", "Resíduos reciclados ou reaproveitados", "%", "pol"],
    ["empregados", "Empregados", "pessoas", "trab"], ["mulheresLid", "Mulheres na liderança", "%", "trab"], ["acidentes", "Taxa de frequência de acidentes", "por milhão de h", "trab"], ["treinamento", "Treinamento", "h por empregado", "trab"]];
  const cfg = () => S.config.esg_empresa || {};
  const corN = v => v == null ? "var(--muted)" : ESG.corNota(v);
  const pdfCor = v => v == null ? [90, 101, 120] : v >= 75 ? [46, 125, 50] : v >= 50 ? [178, 106, 0] : [198, 40, 40];
  const n0 = v => v == null ? "—" : String(v);

  /* ---------- nota da empresa (práticas) ---------- */
  function praticas(){ const A = cfg().respostas || {}, por = {E: [], S: [], G: []}, porT = {}, lac = [];
    Q.forEach(([id, t, txt, inv]) => { const v = A[id]?.v ?? A[id]; if (!(v in VAL)) return; const x = inv ? 1 - VAL[v] : VAL[v]; por[PIL[t]].push(x); (porT[t] = porT[t] || []).push(x); if (x < .5) lac.push({id, t, txt, v, inv: !!inv}); });
    const m = L => L.length ? Math.round(L.reduce((a, b) => a + b, 0) / L.length * 100) : null, E = m(por.E), So = m(por.S), G = m(por.G);
    const W = [[E, .35], [So, .35], [G, .3]].filter(([x]) => x != null), nota = W.length ? Math.round(W.reduce((a, [x, w]) => a + x * w, 0) / W.reduce((a, [, w]) => a + w, 0)) : null;
    const resp = Q.filter(([id]) => (A[id]?.v ?? A[id]) in VAL).length;
    return {E, S: So, G, nota, resp, total: Q.length, lac, porT}; }

  /* ---------- nota e resumo da cadeia ---------- */
  function cadeia(){
    const F = S.suppliers.map(s => ({s, f: ESG.fornecedor(s)})), V = F.filter(x => !x.f.semDados), med = k => ESG.media(F, k);
    const porNivel = Object.fromEntries(["N1", "N2", "N3"].map(l => [l, F.filter(x => x.s.nivel === l).length]));
    const faixas = {bom: V.filter(x => x.f.nota >= 75).length, atencao: V.filter(x => x.f.nota >= 50 && x.f.nota < 75).length, critico: V.filter(x => x.f.nota < 50).length};
    const N3 = S.suppliers.filter(s => s.nivel === "N3"), sn = (s, k) => s.invest?.[k]?.v;
    const eudr = {n3: N3.length, verificados: N3.filter(s => sn(s, "desmat")).length, comDesmatamento: N3.filter(s => sn(s, "desmat") === "sim").length,
      haDesmatados: N3.filter(s => sn(s, "desmat") === "sim").reduce((a, s) => a + (num(String(s.invest.desmat.n || "").match(/([\d.,]+)\s*ha/i)?.[1]) || 0), 0),
      terraIndigena: N3.filter(s => sn(s, "ti_uc") === "sim").length, ucIntegral: 0};
    const temN3 = s => { const fil = S.suppliers.filter(k => k.parentId === s.id); return fil.some(k => k.nivel === "N3" || temN3(k)); };
    const N1 = S.suppliers.filter(s => s.nivel === "N1"), rastreio = {n1: N1.length, n1ComCadeiaAteN3: N1.filter(temN3).length};
    const T = S.suppliers.length ? ESG.cadeia() : [];
    return {F, n: F.length, comDados: V.length, nota: V.length ? med("nota") : null, E: V.length ? med("E") : null, S: V.length ? med("S") : null, G: V.length ? med("G") : null, porNivel, faixas, eudr, rastreio, T}; }

  /* ---------- red flags (empresa e cadeia) ---------- */
  function flags(p, c){ const L = [], add = (lvl, tema, txt, acao, origem) => L.push({lvl, tema, txt, acao, origem});
    const A = cfg().respostas || {}, v = id => A[id]?.v ?? A[id];
    if (v("e7") === "sim") add("alto", "pol", "Passivo ambiental, área contaminada ou autuação ambiental conhecida", "Plano de remediação com o órgão ambiental, provisão contábil e divulgação no relatório", "empresa");
    if (v("s2") === "sim") add("medio", "trab", "Processos trabalhistas relevantes ou autuações do MTE nos últimos 5 anos", "Análise de causa raiz, plano de correção e acompanhamento pelo Jurídico", "empresa");
    if (v("s5") === "sim") add("alto", "com", "Conflito com comunidades do entorno, povos indígenas ou tradicionais", "Diálogo estruturado, mecanismo de queixas e consulta prévia (Convenção 169 da OIT)", "empresa");
    if (v("e1") === "nao") add("alto", "pol", "Unidades sem licença ambiental de operação válida", "Regularizar o licenciamento antes de ampliar a operação", "empresa");
    if (v("e2") === "nao") add("medio", "bio", "Sem inventário de emissões (GHG Protocol)", "Fazer o inventário dos escopos 1 e 2 (exigido pelo IFRS S2 e pelo mercado regulado de carbono acima de 10 mil tCO2e)", "empresa");
    if (v("g3") === "nao" || v("g2") === "nao") add("medio", "cond", "Sem programa de integridade ou canal de denúncias", "Implantar o programa de integridade (Decreto 11.129/2022) e canal independente", "empresa");
    if (v("s4") === "nao") add("medio", "trab", "Fornecedores não avaliados quanto a trabalho infantil e análogo à escravidão", "Homologação socioambiental de fornecedores (lista suja, embargos, CEIS/CNEP) nesta plataforma", "empresa");
    if (c.eudr.comDesmatamento) add("alto", "bio", `${c.eudr.comDesmatamento} origem(ns) com desmatamento após 31/12/2020${c.eudr.haDesmatados ? ` (${fmt(c.eudr.haDesmatados)} ha)` : ""}: risco de bloqueio de venda à União Europeia (EUDR)`, "Excluir as origens ou exigir plano de restauração; geolocalização de 100% das origens", "cadeia");
    if (c.eudr.terraIndigena) add("alto", "com", `${c.eudr.terraIndigena} origem(ns) sobreposta(s) a Terra Indígena, quilombola ou Unidade de Conservação`, "Suspender as compras dessas origens e verificar a sobreposição (FUNAI, INCRA, ICMBio)", "cadeia");
    if (c.eudr.n3 && c.eudr.verificados < c.eudr.n3) add("medio", "orig", `Só ${c.eudr.verificados} de ${c.eudr.n3} origens verificadas por satélite`, "Completar a verificação de satélite (PRODES/DETER, MapBiomas Alerta)", "cadeia");
    if (c.rastreio.n1 && c.rastreio.n1ComCadeiaAteN3 / c.rastreio.n1 < .8) add("medio", "orig", `Rastreio incompleto: ${c.rastreio.n1ComCadeiaAteN3} de ${c.rastreio.n1} fornecedores diretos com cadeia mapeada até a origem`, "Pedir aos fornecedores diretos a lista de subfornecedores e origens", "cadeia");
    if (c.faixas.critico) add(c.faixas.critico / Math.max(1, c.comDados) >= .2 ? "alto" : "medio", "cond", `${c.faixas.critico} fornecedor(es) com nota ESG abaixo de 50`, "Plano de desenvolvimento com prazo; substituir quem não evoluir", "cadeia");
    materialidade(p, c).filter(t => t.quadrante === "Prioridade máxima").forEach(t => add("alto", t.id, `Tema material de prioridade máxima: ${t.nome}`, "Meta, indicador e responsável no plano de ação; divulgação no relatório", "materialidade"));
    return L.sort((a, b) => (a.lvl === "alto" ? 0 : 1) - (b.lvl === "alto" ? 0 : 1)); }

  /* ---------- matriz de materialidade da empresa ---------- */
  function materialidade(p, c){ const st = (SETORES[cfg().setor] || [, {}])[1], base = Object.fromEntries((c.T || []).map(t => [t.id, t]));
    return ESG.TEMAS.map(t => { const b = base[t.id] || {impacto: 0, fin: 0, exp: []}, L = p.porT[t.id] || [], gap = L.length ? 1 - L.reduce((a, x) => a + x, 0) / L.length : 0;
      const impacto = Math.min(5, +(b.impacto + gap * 2 + (st[t.id] || 0) * .5).toFixed(2)), fin = Math.min(5, +(b.fin + (st[t.id] || 0) * .75 + gap).toFixed(2));
      const x = {...t, impacto, fin, exp: b.exp || [], material: impacto >= 2.5 || fin >= 2.5}; x.quadrante = ESG.quadrante(x); return x; })
      .sort((a, b) => (b.impacto + b.fin) - (a.impacto + a.fin)); }

  /* ---------- nota consolidada ---------- */
  function avaliar(){ const p = praticas(), c = cadeia(), F = flags(p, c), alta = F.some(x => x.lvl === "alto");
    let cons = p.nota == null ? c.nota : c.nota == null ? p.nota : Math.round(p.nota * (1 - PESO_CADEIA) + c.nota * PESO_CADEIA);
    const teto = alta && cons != null && cons > TETO_ALTO; if (teto) cons = TETO_ALTO;
    return {p, c, flags: F, cons, teto, M: materialidade(p, c)}; }

  /* ---------- aderência às normas ---------- */
  function normas(a){ const I = cfg().ind || {}, A = cfg().respostas || {}, v = id => A[id]?.v ?? A[id], tem = k => String(I[k] ?? "").trim() !== "";
    const st = (ok, parc) => ok ? "atende" : parc ? "parcial" : "pendente";
    return [
      ["IFRS S1 e S2 (Resolução CVM 193/2023)", st(v("g5") === "sim" && tem("esc1") && tem("esc2") && tem("esc3"), v("g5") || tem("esc1")), "Relatório com governança, estratégia, riscos e métricas climáticas (escopos 1, 2 e 3); obrigatório para companhias abertas a partir de 2026, com asseguração"],
      ["GRI (padrões universais e temáticos)", st(v("g5") === "sim" && a.M.some(t => t.material), v("g5")), "Temas materiais, conteúdos por tema e índice GRI"],
      ["Mercado regulado de carbono (Lei 15.042/2024)", st(v("e2") === "sim", v("e2") === "parcial"), "Acima de 10 mil tCO2e por ano: monitorar e relatar; acima de 25 mil: também conciliar com cotas"],
      ["EUDR (Regulamento UE 2023/1115)", st(a.c.eudr.n3 && a.c.eudr.verificados === a.c.eudr.n3 && !a.c.eudr.comDesmatamento, a.c.eudr.verificados), "Origens geolocalizadas e sem desmatamento após 31/12/2020 para vender à União Europeia"],
      ["CSDDD (Diretiva UE 2024/1760)", st(v("s4") === "sim" && a.c.rastreio.n1 && a.c.rastreio.n1ComCadeiaAteN3 === a.c.rastreio.n1, v("s4") || a.c.n), "Diligência de direitos humanos e meio ambiente na cadeia de atividades (clientes e investidores europeus)"],
      ["Lei Anticorrupção e programa de integridade", st(v("g3") === "sim" && v("g2") === "sim", v("g3") || v("g2")), "Lei 12.846/2013 e Decreto 11.129/2022"]]; }

  /* ---------- tela ---------- */
  const card = (h, body, extra = "") => `<div class="card" style="display:flex;flex-direction:column;gap:10px" ${extra}><h3>${h}</h3>${body}</div>`;
  const stat = (v, l, cor) => `<div class="stat"><div class="n" style="color:${cor || corN(v)}">${n0(v)}</div><div class="l">${l}</div></div>`;
  const pend = s => String(s).replace("atende", "✓ atende").replace("parcial", "◐ parcial").replace("pendente", "○ pendente");
  function render(){
    const host = $("#esgc"); if (!host) return; const a = avaliar(), {p, c} = a, cli = CLI(), e = cfg(), A = e.respostas || {}, I = e.ind || {}, ro = Store.me.canWrite === false ? "disabled" : "";
    host.innerHTML = `
    <div class="head"><div><div class="eyebrow">ESG · empresa e cadeia de suprimentos</div><h2>${esc(cli.nome)}</h2><p class="sub">${cli.doc ? `CNPJ ${esc(cli.doc)} · ` : ""}${esc(cli.local)} · nota consolidada = 60% práticas da empresa + 40% cadeia de suprimentos${a.teto ? " · limitada a 59 por red flag alta" : ""}</p></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" id="esgc-pdf">Relatório de sustentabilidade (PDF)</button><button type="button" class="btn" id="esgc-mat">Materialidade da cadeia</button><button type="button" class="btn" id="esgc-exp">Exportar para M&amp;A</button><button type="button" class="btn ghost" id="esgc-csv">Notas da cadeia (.csv)</button></div></div>
    <div class="stats" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">${stat(a.cons, "Nota ESG consolidada")}${stat(p.nota, `Empresa (${p.resp}/${p.total} respostas)`)}${stat(c.nota, `Cadeia (${c.comDados} de ${c.n} avaliados)`)}${stat(a.flags.filter(x => x.lvl === "alto").length, "Red flags altas", a.flags.some(x => x.lvl === "alto") ? "var(--bad)" : "var(--ok)")}</div>
    <div class="stats" style="grid-template-columns:repeat(auto-fit,minmax(110px,1fr))">${[["E", "Ambiental"], ["S", "Social"], ["G", "Governança"]].map(([k, l]) => stat(p[k], `${l} · empresa`) + stat(c[k], `${l} · cadeia`)).join("")}</div>
    ${card("Red flags e plano de ação", a.flags.length ? `<div class="tbl"><table><thead><tr><th>Nível</th><th>Tema</th><th>Ponto</th><th>Ação recomendada</th><th>Origem</th></tr></thead><tbody>${a.flags.map(f => `<tr><td><span class="pill r-${f.lvl === "alto" ? "alto" : "medio"}">${f.lvl === "alto" ? "Alta" : "Média"}</span></td><td style="font-size:12px">${esc(NOME[f.tema] || f.tema)}</td><td>${esc(f.txt)}</td><td style="font-size:12.5px">${esc(f.acao)}</td><td style="font-size:12px">${f.origem}</td></tr>`).join("")}</tbody></table></div>` : `<p class="sub" style="margin:0">Nenhuma red flag no momento.</p>`)}
    ${card("Matriz de dupla materialidade da empresa", `<p class="sub" style="margin:0">A da cadeia (evidências da diligência e volume comprado exposto), somadas as lacunas de prática da empresa e o risco típico do setor (${esc((SETORES[e.setor] || ["setor não informado"])[0])}).</p>${ESG.matriz(a.M)}
      <div class="tbl"><table><thead><tr><th>Tema</th><th>Impacto</th><th>Financeira</th><th>Quadrante</th></tr></thead><tbody>${a.M.map(t => `<tr><td><b>${esc(t.nome)}</b> <span class="sub" style="margin:0">(${t.p})</span></td><td class="mono">${fmt(t.impacto, 1)}</td><td class="mono">${fmt(t.fin, 1)}</td><td>${t.material ? "<b>" + t.quadrante + "</b>" : t.quadrante}</td></tr>`).join("")}</tbody></table></div>`)}
    ${card("Práticas ESG da empresa", `<div class="fld" style="max-width:360px"><label for="esgc-setor">Setor da empresa (risco típico na materialidade)</label><select id="esgc-setor" ${ro}><option value="">Não informado</option>${Object.entries(SETORES).map(([k, [l]]) => `<option value="${k}" ${e.setor === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
      <div class="tbl"><table><thead><tr><th>Pilar</th><th>Pergunta</th><th>Resposta</th></tr></thead><tbody>${Q.map(([id, t, txt, inv]) => { const v = A[id]?.v ?? A[id] ?? ""; return `<tr><td class="mono">${PIL[t]}</td><td style="min-width:260px">${esc(txt)}${inv ? ` <span class="sub" style="margin:0;font-size:11px">(“sim” é risco)</span>` : ""}</td><td><select data-esgq="${id}" ${ro}>${[["", "—"], ["sim", "Sim"], ["parcial", "Parcial"], ["nao", "Não"], ["na", "Não se aplica"]].map(([k, l]) => `<option value="${k}" ${v === k ? "selected" : ""}>${l}</option>`).join("")}</select></td></tr>`; }).join("")}</tbody></table></div>`)}
    ${card("Indicadores de sustentabilidade", `<div class="form" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr))"><div class="fld"><label for="esgc-ano">Ano-base</label><input id="esgc-ano" inputmode="numeric" value="${esc(I.ano || "")}" ${ro}></div>${IND.map(([k, l, u]) => `<div class="fld"><label for="esgc-i-${k}">${l} (${u})</label><input id="esgc-i-${k}" data-esgi="${k}" inputmode="decimal" value="${esc(I[k] || "")}" ${ro}></div>`).join("")}</div>
      ${Store.me.canWrite === false ? "" : `<div><button type="button" class="btn sm" id="esgc-isave">Gravar indicadores</button></div>`}`)}
    ${card("Aderência às normas e exigências", `<div class="tbl"><table><thead><tr><th>Norma</th><th>Situação</th><th>O que pede</th></tr></thead><tbody>${normas(a).map(([n, s, o]) => `<tr><td><b>${esc(n)}</b></td><td style="white-space:nowrap;color:${s === "atende" ? "var(--ok)" : s === "parcial" ? "var(--warn)" : "var(--bad)"}">${pend(s)}</td><td style="font-size:12.5px">${esc(o)}</td></tr>`).join("")}</tbody></table></div>`)}
    ${card("Fornecedores com menor nota ESG", c.n ? `<div class="tbl"><table><thead><tr><th>Fornecedor</th><th>Nota</th><th>E</th><th>S</th><th>G</th></tr></thead><tbody>${c.F.filter(x => !x.f.semDados).sort((x, y) => x.f.nota - y.f.nota).slice(0, 10).map(({s, f}) => `<tr data-esgco="${s.id}" style="cursor:pointer"><td><span class="lvtag">${s.nivel}</span> ${esc(s.nome)}</td><td class="mono" style="color:${corN(f.nota)}"><b>${f.nota}</b></td><td class="mono">${f.E}</td><td class="mono">${f.S}</td><td class="mono">${f.G}</td></tr>`).join("")}</tbody></table></div>` : `<p class="sub" style="margin:0">Cadastre ou importe os fornecedores na aba Cadeia.</p>`)}
    <p class="sub" style="margin:0">Pré-análise automática a partir das evidências da diligência e das respostas da empresa, com temas na linha do ESRS, do GRI e do IFRS S2. Não substitui a asseguração do relatório nem a diligência ambiental de campo.</p>`;
    const grava = patch => { S.config.esg_empresa = {...cfg(), ...patch, em: nowISO(), por: Store.me.id || ""}; return Store.set("config", "esg_empresa", S.config.esg_empresa).catch(() => toast("Não foi possível gravar")); };
    $$("[data-esgq]", host).forEach(sel => sel.onchange = () => { grava({respostas: {...(cfg().respostas || {}), [sel.dataset.esgq]: {v: sel.value}}}); render(); });
    const se = $("#esgc-setor", host); se.onchange = () => { grava({setor: se.value}); render(); };
    const is = $("#esgc-isave", host); if (is) is.onclick = () => { const ind = {...(cfg().ind || {}), ano: $("#esgc-ano", host).value.trim()}; $$("[data-esgi]", host).forEach(i => ind[i.dataset.esgi] = i.value.trim()); grava({ind}); toast("Indicadores gravados"); };
    $$("[data-esgco]", host).forEach(r => r.onclick = () => openSupplier(r.dataset.esgco, "risco"));
    $("#esgc-pdf", host).onclick = () => pdf(); $("#esgc-mat", host).onclick = () => ESG.abrir(); $("#esgc-csv", host).onclick = () => ESG.csv(); $("#esgc-exp", host).onclick = () => exportar();
  }

  /* ---------- pacote para o M&A ("kinseytec-esg-cadeia", versão 1) ---------- */
  function pacote(){ const a = avaliar(), c = a.c, cli = CLI();
    const forn = c.F.filter(x => dig(x.s.doc).length === 14).map(({s, f}) => ({cnpj: s.doc, nome: s.nome, nivel: s.nivel, uf: s.uf || "", nota: f.nota, E: f.E, S: f.S, G: f.G, semDados: !!f.semDados}));
    return {formato: "kinseytec-esg-cadeia", versao: 1, geradoEm: nowISO(), segmento: SEG_NOME || "ESG", abrangencia: "com_fornecedores", cliente: {nome: cli.nome, cnpj: cli.doc},
      resumo: {fornecedores: c.n, comDados: c.comDados, nota: c.nota ?? 0, E: c.E ?? 0, S: c.S ?? 0, G: c.G ?? 0, porNivel: c.porNivel, faixas: c.faixas, eudr: c.eudr, rastreio: c.rastreio,
        temas: c.T.map(t => ({id: t.id, nome: t.nome, p: t.p, impacto: t.impacto, fin: t.fin, material: t.material, quadrante: ESG.quadrante(t), expostos: t.exp.length})),
        empresa: {nota: a.p.nota, E: a.p.E, S: a.p.S, G: a.p.G, consolidada: a.cons, respostas: a.p.resp}},
      fornecedores: forn}; }
  function exportar(){ const cli = CLI();
    if (dig(cli.doc).length !== 14){ toast("Informe o CNPJ da empresa em Usuários → Cliente contratante antes de exportar"); return; }
    const p = pacote(), nome = `KinseyTec_ESG_para_MA_${String(cli.nome).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w]+/g, "_").slice(0, 40)}_${p.geradoEm.slice(0, 10)}.json`;
    rptSave(new TextEncoder().encode(JSON.stringify(p, null, 1)), nome, "application/json").then(() => toast(`Pacote exportado com ${p.fornecedores.length} fornecedores (pessoas físicas ficam de fora)`)).catch(() => {}); }

  /* ---------- relatório de sustentabilidade (PDF) ---------- */
  function pdf(){
    try{ const a = avaliar(), {p, c} = a, cli = CLI(), e = cfg(), I = e.ind || {}, A = e.respostas || {}, P = KTPdf(), M = P.M, CW = P.CW, NAVY = [1, 31, 75], MUT = [90, 101, 120];
      /* capa */
      P.page(); P.rect(0, 0, P.W, P.H, NAVY); P.text(M, 220, "Relatório de sustentabilidade", 26, true, [255, 255, 255]); P.text(M, 252, cli.nome, 15, true, [61, 220, 151]);
      P.text(M, 274, `${cli.doc ? "CNPJ " + cli.doc + " · " : ""}${I.ano ? "ano-base " + I.ano + " · " : ""}emitido em ${new Date().toLocaleDateString("pt-BR")}`, 10, false, [200, 210, 225]);
      P.text(M, 320, `Nota ESG consolidada: ${n0(a.cons)}   ·   Empresa: ${n0(p.nota)}   ·   Cadeia: ${n0(c.nota)}`, 12, true, [255, 255, 255]);
      P.text(M, P.H - 70, "KINSEY BR · Audit | Consulting | M&A | BPO | ESG", 9, true, [200, 210, 225]);
      /* 1. sumário */
      P.page(); P.h1(1, "Sumário executivo");
      P.para(`A nota ESG consolidada de ${cli.nome} é ${n0(a.cons)} (0 a 100), formada por 60% das práticas da própria empresa (${n0(p.nota)}, ${p.resp} de ${p.total} perguntas respondidas) e 40% da cadeia de suprimentos (${n0(c.nota)}, ${c.comDados} de ${c.n} fornecedores avaliados: N1 ${c.porNivel.N1} · N2 ${c.porNivel.N2} · N3 ${c.porNivel.N3}).${a.teto ? " A nota foi limitada a 59 porque há red flag alta." : ""}`);
      const pc = k => p[k] == null ? c[k] : c[k] == null ? p[k] : Math.round(p[k] * (1 - PESO_CADEIA) + c[k] * PESO_CADEIA), fx = v => v == null ? "—" : v >= 75 ? "bom" : v >= 50 ? "atenção" : "crítico";
      P.table([{t: "Pilar", w: .3}, {t: "Empresa", w: .17}, {t: "Cadeia", w: .17}, {t: "Consolidada", w: .18}, {t: "Faixa", w: .18}], [["Ambiental", "E"], ["Social", "S"], ["Governança", "G"]].map(([l, k]) => [l, {t: n0(p[k]), b: true, c: pdfCor(p[k])}, {t: n0(c[k]), b: true, c: pdfCor(c[k])}, {t: n0(pc(k)), b: true, c: pdfCor(pc(k))}, fx(pc(k))]));
      P.para("Faixas: 75 a 100 bom · 50 a 74 atenção · 0 a 49 crítico.", {size: 8, color: MUT});
      /* 2. materialidade */
      P.h1(2, "Materialidade (dupla)");
      P.para("Impacto: o que a empresa e a cadeia podem causar a pessoas e ao meio ambiente (evidências da diligência, lacunas de prática e risco típico do setor). Relevância financeira: exposição do negócio (volume comprado de fornecedores expostos e risco do setor). Tema material: impacto ou relevância financeira a partir de 2,5.", {size: 8.8});
      P.table([{t: "Tema", w: .36}, {t: "Pilar", w: .08}, {t: "Impacto", w: .12}, {t: "Financeira", w: .12}, {t: "Quadrante", w: .32}], a.M.map(t => [{t: t.nome, b: t.material}, t.p, fmt(t.impacto, 1), fmt(t.fin, 1), {t: t.quadrante, b: t.material, c: t.material ? [198, 40, 40] : MUT}]));
      /* 3. red flags */
      P.h1(3, "Red flags e plano de ação");
      if (a.flags.length) P.table([{t: "Nível", w: .08}, {t: "Ponto", w: .42}, {t: "Ação recomendada", w: .38}, {t: "Origem", w: .12}], a.flags.map(f => [{t: f.lvl === "alto" ? "Alta" : "Média", b: true, c: f.lvl === "alto" ? [198, 40, 40] : [178, 106, 0]}, f.txt, f.acao, f.origem]), {size: 7.8});
      else P.para("Nenhuma red flag na data do relatório.");
      /* 4. indicadores */
      P.h1(4, "Indicadores");
      const temI = IND.filter(([k]) => String(I[k] ?? "").trim());
      if (temI.length){ P.table([{t: "Indicador", w: .5}, {t: "Valor", w: .25}, {t: "Unidade", w: .25}], IND.map(([k, l, u]) => [l, String(I[k] ?? "").trim() || "não informado", u]));
        const e1 = num(I.esc1), e2 = num(I.esc2), e3 = num(I.esc3); if (e1 != null || e2 != null) P.para(`Emissões totais informadas: ${fmt((e1 || 0) + (e2 || 0) + (e3 || 0))} tCO2e${e3 == null ? " (sem escopo 3)" : ""}. ${(e1 || 0) + (e2 || 0) >= 10000 ? "Acima de 10 mil tCO2e (escopos 1 e 2): sujeita ao monitoramento e relato do mercado regulado de carbono (Lei 15.042/2024)." : ""}`, {size: 8.8}); }
      else P.para("Indicadores ainda não informados (aba ESG › Indicadores de sustentabilidade).", {color: MUT});
      /* 5. cadeia */
      P.h1(5, "Cadeia de suprimentos");
      P.para(`${c.n} fornecedores mapeados (N1 ${c.porNivel.N1} · N2 ${c.porNivel.N2} · N3 ${c.porNivel.N3}). Faixas: ${c.faixas.bom} bom, ${c.faixas.atencao} atenção, ${c.faixas.critico} crítico. Rastreio: ${c.rastreio.n1ComCadeiaAteN3} de ${c.rastreio.n1} fornecedores diretos com cadeia mapeada até a origem. Satélite: ${c.eudr.verificados} de ${c.eudr.n3} origens verificadas, ${c.eudr.comDesmatamento} com desmatamento após 31/12/2020.`, {size: 9});
      const piores = c.F.filter(x => !x.f.semDados).sort((x, y) => x.f.nota - y.f.nota).slice(0, 15);
      if (piores.length) P.table([{t: "Fornecedor", w: .4}, {t: "Nível", w: .08}, {t: "Nota", w: .08}, {t: "E", w: .06}, {t: "S", w: .06}, {t: "G", w: .06}, {t: "Tema principal", w: .26}], piores.map(({s, f}) => { const tp = ESG.TEMAS.slice().sort((x, y) => f.imp[y.id] - f.imp[x.id])[0];
        return [fixMoji(s.nome), s.nivel, {t: String(f.nota), b: true, c: pdfCor(f.nota)}, String(f.E), String(f.S), String(f.G), f.imp[tp.id] ? tp.nome : "—"]; }), {size: 7.6});
      /* 6. práticas */
      P.h1(6, "Práticas da empresa");
      const R = {sim: "Sim", parcial: "Parcial", nao: "Não", na: "Não se aplica"};
      P.table([{t: "Pilar", w: .07}, {t: "Pergunta", w: .73}, {t: "Resposta", w: .2}], Q.map(([id, t, txt, inv]) => { const v = A[id]?.v ?? A[id]; const ruim = v in VAL && (inv ? 1 - VAL[v] : VAL[v]) < .5;
        return [PIL[t], txt, {t: R[v] || "não respondida", b: ruim, c: ruim ? [198, 40, 40] : v ? [27, 36, 51] : MUT}]; }), {size: 7.6});
      /* 7. normas */
      P.h1(7, "Aderência às normas e exigências");
      P.table([{t: "Norma", w: .32}, {t: "Situação", w: .14}, {t: "O que pede", w: .54}], normas(a).map(([n, s, o]) => [{t: n, b: true}, {t: s, b: true, c: s === "atende" ? [46, 125, 50] : s === "parcial" ? [178, 106, 0] : [198, 40, 40]}, o]), {size: 7.8});
      P.para("Metodologia: nota por fornecedor e por pilar pelo método ESG das cadeias KinseyTec (6 temas, base ESRS e GRI 13; nota = 35% ambiental + 35% social + 30% governança); práticas da empresa pelas respostas (sim = 1, parcial = 0,5, não = 0; perguntas de risco invertidas). Pré-análise automática: não substitui a asseguração independente do relatório.", {size: 7.6, color: MUT});
      rptSave(P.out(`Relatório de sustentabilidade · ${cli.nome}`, `${cli.nome} · relatório de sustentabilidade · confidencial`, true), `KinseyTec_Relatorio_Sustentabilidade_${String(cli.nome).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w]+/g, "_").slice(0, 40)}.pdf`, "application/pdf").then(() => toast("Relatório de sustentabilidade gerado"));
    }catch(err){ console.error(err); toast("Não foi possível gerar o relatório"); }
  }

  /* ---------- aba ESG no menu (depois da Órbita) e tela ---------- */
  (() => { const nav = $("nav.tabs"); if (!nav || $("[data-go=esg]", nav)) return; const ref = $("[data-go=orbita]", nav);
    const bt = `<button type="button" data-go="esg" title="ESG e sustentabilidade"><svg viewBox="0 0 24 24"><path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15"/><path d="M5 19c3-4 6-7 10-9"/></svg>ESG</button>`;
    if (ref) ref.insertAdjacentHTML("afterend", bt); else nav.insertAdjacentHTML("afterbegin", bt);
    const v = $("#v-cadeia"); if (v && !$("#v-esg")) v.insertAdjacentHTML("beforebegin", `<section class="view" id="v-esg" data-view="esg" hidden><div class="pad"><div id="esgc" style="display:flex;flex-direction:column;gap:16px"></div></div></section>`);
    $("[data-go=esg]", nav).onclick = () => go("esg");
    const st = document.createElement("style"); st.textContent = `nav.tabs [data-go="esg"] svg{stroke:#3DDC97;color:#3DDC97;fill:none}`; document.head.appendChild(st); })();
  EXT_VIEWS.esg = render;
  /* relatório geral (PDF de pontos): resumo da empresa */
  RPT_EXT.push(P => { const a = avaliar(); P.h2("ESG da empresa (práticas próprias e nota consolidada)");
    P.para(`Nota ESG consolidada ${n0(a.cons)} · empresa ${n0(a.p.nota)} (E ${n0(a.p.E)}, S ${n0(a.p.S)}, G ${n0(a.p.G)}; ${a.p.resp} de ${a.p.total} respostas) · cadeia ${n0(a.c.nota)}. Red flags: ${a.flags.filter(x => x.lvl === "alto").length} altas e ${a.flags.filter(x => x.lvl !== "alto").length} médias.`, {size: 9}); });
  window.KT_ESGC = {avaliar, pacote, praticas, pdf, exportar, Q, IND, SETORES};
})();
