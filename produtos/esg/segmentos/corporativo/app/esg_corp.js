/* ================= KINSEYTEC ESG · NÚCLEO DA TELA (EMPRESA + CADEIA) =================
   Produto ESG sobre o núcleo das cadeias. A empresa avaliada é o cliente contratante (N0); a cadeia são os
   fornecedores diretos (N1), subfornecedores (N2) e origens (N3), com a diligência do núcleo.
   Dois modos, para a empresa escolher (com sugestão automática):
     · Pequenas e médias (pme): VSME da EFRAG adaptado ao Brasil, materialidade simplificada, GEE escopos 1 e 2,
       relatório enxuto;
     · Grandes e listadas (grande): IFRS S1 e S2 (CBPS 01 e 02) com o regime da CVM (Res. 193, 217-219 e 244),
       Formulário de Referência item 1.9, Anexo ASG e ISE B3, GRI e ESRS, GEE com escopo 3, riscos climáticos,
       índices de conteúdo e relatório com asseguração.
   Este arquivo: modo e perfil da empresa, notas (empresa 60% + cadeia 40%, máximo 59 com red flag alta), red flags,
   abas internas (os outros módulos esgc_*.js se registram em ESGC.aba) e o pacote "kinseytec-esg-cadeia" do M&A.
   Documentos de configuração por cliente: esg_empresa, esg_mat, esg_coleta, esg_ghg. Catálogo em esgc_catalogo.js. */
/* dados do modo local com chave própria: não mistura com os sistemas de cadeias (nem um ESG com o outro) no mesmo navegador */
(() => { if (typeof Store === "undefined") return; const LK = /Sustentabilidade/i.test(typeof SEG_NOME !== "undefined" ? SEG_NOME : "") ? "kinseytec-esg-sust-v1" : "kinseytec-esg-v1";
  Store.loadLocal = function(){ try{ this.local = JSON.parse(localStorage.getItem(LK)) || {}; }catch(e){ this.local = {}; } COLS.forEach(c => this.local[c] ||= {});
    /* demonstração já aberta antes: acrescenta só as configurações de exemplo novas (nada do que foi editado é trocado) */
    if (Object.keys(this.local.suppliers).length) (window.SEED || []).forEach(([c, id, body]) => { if (c === "config" && !this.local.config[id]) this.local.config[id] = body; }); };
  Store.saveLocal = function(){ try{ localStorage.setItem(LK, JSON.stringify(this.local)); }catch(e){ toast("Armazenamento local cheio: remova evidências antigas."); } }; })();
const ESGC = (() => {
  if (typeof ESG === "undefined" || !ESG.fornecedor || typeof ESGCAT === "undefined") return null;
  const PESO_CADEIA = .4, TETO_ALTO = 59, dig = v => String(v || "").replace(/\D/g, "");
  const NOME = Object.fromEntries(ESG.TEMAS.map(t => [t.id, t.nome])), PIL = {bio: "E", pol: "E", trab: "S", com: "S", cond: "G", orig: "G"};
  /* diagnóstico rápido de práticas (os dois modos) — inv: "sim" é risco */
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
    ["g5", "orig", "Publica relatório de sustentabilidade (IFRS S1 e S2, GRI, VSME ou similar), com asseguração?"],
    ["g6", "cond", "Transações com partes relacionadas são formalizadas e a valor de mercado?"]];
  const VAL = {sim: 1, parcial: .5, nao: 0};
  const IND = [["esc1", "Emissões escopo 1", "tCO2e", "bio"], ["esc2", "Emissões escopo 2", "tCO2e", "bio"], ["esc3", "Emissões escopo 3", "tCO2e", "bio"], ["energia", "Consumo de energia", "MWh", "bio"], ["energiaRenov", "Energia de fonte renovável", "%", "bio"],
    ["agua", "Água captada", "m³", "pol"], ["residuos", "Resíduos gerados", "t", "pol"], ["reciclados", "Resíduos reciclados ou reaproveitados", "%", "pol"],
    ["empregados", "Empregados", "pessoas", "trab"], ["mulheresLid", "Mulheres na liderança", "%", "trab"], ["difSalarial", "Diferença salarial mulheres × homens", "%", "trab"], ["acidentes", "Taxa de frequência de acidentes", "por milhão de h", "trab"], ["treinamento", "Treinamento", "h por empregado", "trab"]];
  const PORTES = {pme: ["Pequenas e médias empresas", "VSME (EFRAG) adaptado ao Brasil · 11 blocos básicos e 9 opcionais · materialidade simplificada · GEE escopos 1 e 2 · relatório enxuto"],
    grande: ["Grandes empresas e listadas na B3", "IFRS S1 e S2 (CBPS 01 e 02) · regime CVM · Formulário de Referência item 1.9 · Anexo ASG e ISE B3 · GRI e ESRS · GEE com escopo 3 · riscos climáticos · índices"]};

  /* ---------- documentos de configuração ---------- */
  const doc = n => S.config[n] || {};
  const cfg = () => doc("esg_empresa");
  function grava(n, patch){ S.config[n] = {...doc(n), ...patch, em: nowISO(), por: Store.me.id || ""}; return Store.set("config", n, S.config[n]).catch(() => toast("Não foi possível gravar")); }
  const porte = () => cfg().porte || sugerePorte().porte;
  /* sugestão: listada, receita bruta acima de R$ 300 mi ou 250 empregados ou mais → grande (critérios BNDES e EU) */
  function sugerePorte(){ const e = cfg(), rec = num(e.receita), emp = num(e.empregados ?? e.ind?.empregados);
    if (e.listada) return {porte: "grande", pq: "companhia aberta ou listada na B3"};
    if (rec != null && rec > 300) return {porte: "grande", pq: `receita bruta de R$ ${fmt(rec)} mi (acima de R$ 300 mi)`};
    if (emp != null && emp >= 250) return {porte: "grande", pq: `${fmt(emp)} empregados (250 ou mais)`};
    return {porte: "pme", pq: rec != null || emp != null ? "receita e número de empregados de pequena ou média empresa" : "sem receita e empregados informados"}; }
  const opcoes = () => { const e = cfg(); return {porte: porte(), listada: !!e.listada, abrangente: !!e.abrangente, climaPrimeiro: !!e.climaPrimeiro}; };

  /* ---------- nota da empresa (práticas) ---------- */
  function praticas(){ const A = cfg().respostas || {}, por = {E: [], S: [], G: []}, porT = {}, lac = [];
    const ap = id => !window.ESGC_QAPLICA || ESGC_QAPLICA(id);   /* perguntas do nível da B3 que vale para a empresa (Base inicial) */
    Q.forEach(([id, t, txt, inv]) => { const v = A[id]?.v ?? A[id]; if (!ap(id) || !(v in VAL)) return; const x = inv ? 1 - VAL[v] : VAL[v]; por[PIL[t]].push(x); (porT[t] = porT[t] || []).push(x); if (x < .5) lac.push({id, t, txt, v, inv: !!inv}); });
    const m = L => L.length ? Math.round(L.reduce((a, b) => a + b, 0) / L.length * 100) : null, E = m(por.E), So = m(por.S), G = m(por.G);
    const W = [[E, .35], [So, .35], [G, .3]].filter(([x]) => x != null), nota = W.length ? Math.round(W.reduce((a, [x, w]) => a + x * w, 0) / W.reduce((a, [, w]) => a + w, 0)) : null;
    const resp = Q.filter(([id]) => ap(id) && (A[id]?.v ?? A[id]) in VAL).length;
    return {E, S: So, G, nota, resp, total: Q.filter(([id]) => ap(id)).length, lac, porT}; }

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
    /* sem fornecedores avaliados aqui: usa a cadeia importada do sistema de commodities (pacote kinseytec-esg-cadeia) */
    if (!V.length && typeof ESGC_PAC !== "undefined" && ESGC_PAC){ const r = ESGC_PAC.cadeiaResumo(); if (r) return r; }
    return {F, n: F.length, comDados: V.length, nota: V.length ? med("nota") : null, E: V.length ? med("E") : null, S: V.length ? med("S") : null, G: V.length ? med("G") : null, porNivel, faixas, eudr, rastreio, T}; }

  /* ---------- materialidade (o módulo esgc_mat.js substitui esta versão simples) ---------- */
  function materialidade(p, c){ if (window.ESGC_MAT) return ESGC_MAT.calcular(p, c);
    const st = (ESGCAT.SETORES[cfg().setor] || {rel: {}}).rel;
    return ESGCAT.TEMAS.map(t => { const b = (c.T || []).find(x => x.id === t.base) || {impacto: 0, fin: 0}, impacto = Math.min(5, +(b.impacto + (st[t.id] || 0) * .5).toFixed(2)), fin = Math.min(5, +(b.fin + (st[t.id] || 0) * .75).toFixed(2));
      const x = {...t, impacto, fin, material: impacto >= 2.5 || fin >= 2.5}; x.quadrante = ESG.quadrante(x); return x; }); }

  /* ---------- red flags (empresa, cadeia e materialidade) ---------- */
  function flags(p, c, M){ const L = [], add = (lvl, tema, txt, acao, origem) => L.push({lvl, tema, txt, acao, origem});
    const A = cfg().respostas || {}, v = id => A[id]?.v ?? A[id];
    if (v("e7") === "sim") add("alto", "pol", "Passivo ambiental, área contaminada ou autuação ambiental conhecida", "Plano de remediação com o órgão ambiental, provisão contábil e divulgação no relatório", "empresa");
    if (v("s2") === "sim") add("medio", "trab", "Processos trabalhistas relevantes ou autuações do MTE nos últimos 5 anos", "Análise de causa raiz, plano de correção e acompanhamento pelo Jurídico", "empresa");
    if (v("s5") === "sim") add("alto", "com", "Conflito com comunidades do entorno, povos indígenas ou tradicionais", "Diálogo estruturado, mecanismo de queixas e consulta prévia (Convenção 169 da OIT)", "empresa");
    if (v("e1") === "nao") add("alto", "pol", "Unidades sem licença ambiental de operação válida", "Regularizar o licenciamento antes de ampliar a operação", "empresa");
    if (v("e2") === "nao") add("medio", "bio", "Sem inventário de emissões (GHG Protocol)", "Fazer o inventário dos escopos 1 e 2 na aba Clima e GEE (IFRS S2, VSME B3 e mercado regulado de carbono)", "empresa");
    if (v("g3") === "nao" || v("g2") === "nao") add("medio", "cond", "Sem programa de integridade ou canal de denúncias", "Implantar o programa de integridade (Decreto 11.129/2022) e canal independente", "empresa");
    if (v("s4") === "nao") add("medio", "trab", "Fornecedores não avaliados quanto a trabalho infantil e análogo à escravidão", "Homologação socioambiental de fornecedores (lista suja, embargos, CEIS/CNEP) na aba Cadeia", "empresa");
    if (c.eudr.comDesmatamento) add("alto", "bio", `${c.eudr.comDesmatamento} origem(ns) com desmatamento após 31/12/2020${c.eudr.haDesmatados ? ` (${fmt(c.eudr.haDesmatados)} ha)` : ""}: risco de bloqueio de venda à União Europeia (EUDR)`, "Excluir as origens ou exigir plano de restauração; geolocalização de 100% das origens", "cadeia");
    if (c.eudr.terraIndigena) add("alto", "com", `${c.eudr.terraIndigena} origem(ns) sobreposta(s) a Terra Indígena, quilombola ou Unidade de Conservação`, "Suspender as compras dessas origens e verificar a sobreposição (FUNAI, INCRA, ICMBio)", "cadeia");
    if (c.eudr.n3 && c.eudr.verificados < c.eudr.n3) add("medio", "orig", `Só ${c.eudr.verificados} de ${c.eudr.n3} origens verificadas por satélite`, "Completar a verificação de satélite (PRODES/DETER, MapBiomas Alerta)", "cadeia");
    if (c.rastreio.n1 && c.rastreio.n1ComCadeiaAteN3 / c.rastreio.n1 < .8) add("medio", "orig", `Rastreio incompleto: ${c.rastreio.n1ComCadeiaAteN3} de ${c.rastreio.n1} fornecedores diretos com cadeia mapeada até a origem`, "Pedir aos fornecedores diretos a lista de subfornecedores e origens", "cadeia");
    if (c.faixas.critico) add(c.faixas.critico / Math.max(1, c.comDados) >= .2 ? "alto" : "medio", "cond", `${c.faixas.critico} fornecedor(es) com nota ESG abaixo de 50`, "Plano de desenvolvimento com prazo; substituir quem não evoluir", "cadeia");
    if (typeof ESGC_PAC !== "undefined" && ESGC_PAC) ESGC_PAC.comoFornecedora().filter(x => !x.semDados && x.nota < 50).forEach(x => add("medio", "cond", `Nota ESG ${x.nota} como fornecedora (${x.nivel}) na cadeia monitorada de ${x.cliente}`, "Tratar os alertas apontados pelo cliente e registrar o plano de correção", "cadeia"));
    /* direitos humanos e meio ambiente na cadeia, fornecedor a fornecedor (diligência devida: CSDDD, GRI 408, 409 e 414) */
    /* só evidência real: pergunta de processo ("faz homologação?", "tem contratos?") respondida "não" não é achado (regra da base ESG das cadeias) */
    const processo = r => r.crit === "Questionário" && /homologa|cruza|Faz |Tem |Possui |Avalia|Entregou|cláusulas|contratos/i.test(r.txt);
    const quem = re => S.suppliers.filter(s => riskOf(s).reasons.some(r => !processo(r) && re.test(r.txt))).map(s => s.nome.replace(/^EXEMPLO /, ""));
    const esc_ = quem(/Cadastro de Empregadores|lista suja|escravo|retenção de documentos|restrição de saída/i), inf = quem(/infantil|menores de 18/i), emb = quem(/Embargo/i), san = quem(/CEIS|CNEP/i);
    if (esc_.length) add("alto", "trab", `Trabalho análogo à escravidão na cadeia: ${esc_.slice(0, 3).join(", ")}${esc_.length > 3 ? ` e mais ${esc_.length - 3}` : ""}`, "Suspender o fornecedor, remediar os trabalhadores com ele e auditar toda a cadeia (Código Penal art. 149; Cadastro de Empregadores do MTE)", "cadeia");
    if (inf.length) add("alto", "trab", `Trabalho infantil na cadeia: ${inf.slice(0, 3).join(", ")}`, "Afastar o adolescente com proteção e renda à família, notificar o Conselho Tutelar e auditar o fornecedor (CF art. 7º, XXXIII; ECA)", "cadeia");
    if (emb.length) add("medio", "bio", `Embargo ambiental em fornecedor: ${emb.slice(0, 3).join(", ")}`, "Bloquear compras da área embargada e exigir comprovação de origem (Decreto 6.514/2008, art. 54)", "cadeia");
    if (san.length) add("medio", "cond", `Fornecedor em lista de sanções (CEIS/CNEP): ${san.slice(0, 3).join(", ")}`, "Avaliar a continuidade do contrato com o Jurídico (Lei 12.846/2013)", "cadeia");
    (window.ESGC_FLAGS_EXT || []).forEach(fn => { try{ fn(add, v, c); }catch(e){ console.error(e); } });   /* red flags de outros módulos (Base inicial) */
    /* tema material de prioridade máxima é prioridade de gestão (atenção), não red flag; impacto positivo não entra */
    M.filter(t => t.material && t.quadrante === "Prioridade máxima" && t.tipo !== "pos").forEach(t => add("medio", t.base || t.id, `Tema material de prioridade máxima: ${t.nome}`, "Meta, indicador e responsável no plano de ação; divulgação no relatório", "materialidade"));
    return L.sort((a, b) => (a.lvl === "alto" ? 0 : 1) - (b.lvl === "alto" ? 0 : 1)); }

  /* ---------- avaliação geral ---------- */
  function avaliar(){ const p = praticas(), c = cadeia(), M = materialidade(p, c), F = flags(p, c, M), alta = F.some(x => x.lvl === "alto");
    let cons = p.nota == null ? c.nota : c.nota == null ? p.nota : Math.round(p.nota * (1 - PESO_CADEIA) + c.nota * PESO_CADEIA);
    const teto = alta && cons != null && cons > TETO_ALTO; if (teto) cons = TETO_ALTO;
    return {p, c, M, flags: F, cons, teto, op: opcoes()}; }

  /* ---------- utilidades de tela ---------- */
  const corN = v => v == null ? "var(--muted)" : ESG.corNota(v), n0 = v => v == null ? "—" : String(v);
  const card = (h, body, sub = "") => `<div class="card" style="display:flex;flex-direction:column;gap:10px"><h3>${h}</h3>${sub ? `<p class="sub" style="margin:0">${sub}</p>` : ""}${body}</div>`;
  const stat = (v, l, cor) => `<div class="stat"><div class="n" style="color:${cor || corN(v)}">${n0(v)}</div><div class="l">${l}</div></div>`;
  const ro = () => Store.me.canWrite === false ? "disabled" : "";
  const sel = (attr, val, ops) => `<select ${attr} ${ro()}>${ops.map(([k, l]) => `<option value="${k}" ${String(val ?? "") === k ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`;

  /* ---------- abas internas ---------- */
  const ABAS = [];
  function aba(o){ const i = ABAS.findIndex(x => x.id === o.id); if (i >= 0) ABAS[i] = o; else ABAS.push(o); ABAS.sort((a, b) => (a.ordem || 50) - (b.ordem || 50)); }
  let atual = "painel";
  /* flags principais: E (ambiental), S (social), G (governança, valuation e viabilidade), materialidade e relatórios;
     cada flag agrupa as abas do pilar (segunda linha). O que não tem flag própria fica em "Dados da empresa". */
  const FLAGS = [["base", "Base inicial", "#D4A72C", ["base"]], ["painel", "Painel", "#93A3BC", ["painel"]], ["E", "E · Ambiental", "#2E9E5B", ["amb", "clima"]], ["S", "S · Social", "#D4A72C", ["soc"]],
    ["G", "G · Governança", "#38B6FF", ["govv", "gov"]], ["val", "Valuation e viabilidade", "#D4A72C", ["financeiro", "viab"]], ["mat", "Materialidade", "#3DDC97", ["materialidade"]], ["rel", "Relatórios", "#D4A72C", ["relatorio", "indices"]], ["dados", "Dados da empresa", "#93A3BC", []]];
  const flagDe = id => (FLAGS.find(f => f[3].includes(id)) || FLAGS[FLAGS.length - 1])[0];
  function render(){
    const host = $("#esgc"); if (!host) return; const op = opcoes(), vis = ABAS.filter(a => !a.so || a.so === op.porte);
    if (!vis.some(a => a.id === atual)) atual = "painel";
    const cli = CLI(), pt = PORTES[op.porte], fl = flagDe(atual), curto = matchMedia("(max-width: 640px)").matches, subs = vis.filter(a => flagDe(a.id) === fl).sort((a, b) => { const L = FLAGS.find(f => f[0] === fl)[3]; return (L.indexOf(a.id) + 1 || 99) - (L.indexOf(b.id) + 1 || 99) || (a.ordem || 50) - (b.ordem || 50); });
    host.innerHTML = `<div class="head" style="margin-bottom:0"><div><div class="eyebrow">ESG e sustentabilidade · ${esc(pt[0])}</div><h2>${esc(cli.nome)}</h2><p class="sub">${cli.doc ? `CNPJ ${esc(cli.doc)} · ` : ""}${esc(cli.local)}${cfg().porte ? "" : " · modo sugerido automaticamente (escolha na Base inicial › Cadastro)"}</p></div></div>
      <div class="esg-flags" role="tablist">${FLAGS.filter(f => vis.some(a => flagDe(a.id) === f[0])).map(([k, n, c]) => `<button type="button" role="tab" data-esgflag="${k}" aria-selected="${k === fl}" style="--fc:${c}" title="${esc(n)}">${esc(curto ? ({base: "Base", val: "Valuation", noticias: "Notícias", painel: "Painel", E: "E", S: "S", G: "G", mat: "Materialid.", rel: "Relatórios", dados: "Dados"})[k] : n)}</button>`).join("")}</div>
      ${subs.length > 1 ? `<div class="filters" style="flex-wrap:wrap;margin-top:-4px">${subs.map(a => `<button type="button" class="fbtn" data-esgab="${a.id}" aria-pressed="${a.id === atual}">${esc(a.nome)}</button>`).join("")}</div>` : ""}<div id="esgc-corpo" style="display:flex;flex-direction:column;gap:16px"></div>`;
    $$("[data-esgflag]", host).forEach(b => b.onclick = () => { const f = b.dataset.esgflag, L = vis.filter(a => flagDe(a.id) === f).sort((x, y) => { const O = FLAGS.find(q => q[0] === f)[3]; return (O.indexOf(x.id) + 1 || 99) - (O.indexOf(y.id) + 1 || 99) || (x.ordem || 50) - (y.ordem || 50); }); if (L.length){ atual = L[0].id; render(); } });
    $$("[data-esgab]", host).forEach(b => b.onclick = () => { atual = b.dataset.esgab; render(); });
    const a = ABAS.find(x => x.id === atual); try{ a.render($("#esgc-corpo", host)); }catch(e){ console.error(e); $("#esgc-corpo", host).innerHTML = `<div class="card">Não foi possível abrir esta parte: ${esc(e.message)}</div>`; }
  }
  const ir = id => { atual = id; render(); };
  /* vai para a primeira aba de uma flag (usado pelo menu principal do ESG e Sustentabilidade) */
  const irFlag = f => { const op = opcoes(), L = ABAS.filter(a => (!a.so || a.so === op.porte) && flagDe(a.id) === f), O = (FLAGS.find(q => q[0] === f) || [, , , []])[3];
    L.sort((x, y) => (O.indexOf(x.id) + 1 || 99) - (O.indexOf(y.id) + 1 || 99) || (x.ordem || 50) - (y.ordem || 50)); if (L.length){ atual = L[0].id; render(); } };

  /* ---------- aba Painel ---------- */
  aba({id: "painel", nome: "Painel", ordem: 1, render(h){
    const a = avaliar(), {p, c} = a, prog = window.ESGC_COL ? ESGC_COL.progresso() : null, mat = a.M.filter(t => t.material);
    h.innerHTML = `
    ${cfg().porte ? "" : card("Escolha o modo de trabalho", `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px">${Object.entries(PORTES).map(([k, [n, d]]) => `<button type="button" class="card" data-esgporte="${k}" style="text-align:left;cursor:pointer;border:${k === a.op.porte ? "2px solid #3DDC97" : "1px solid var(--line)"}"><b style="font-size:15px">${n}</b><span class="sub" style="margin:6px 0 0;display:block">${d}</span>${k === a.op.porte ? `<span class="sub" style="margin:6px 0 0;display:block;color:#3DDC97">Sugerido: ${esc(sugerePorte().pq)}</span>` : ""}</button>`).join("")}</div>`, "Pode trocar depois em Empresa. Os dados já preenchidos são mantidos.")}
    <div class="stats" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">${stat(a.cons, "Nota ESG consolidada")}${stat(p.nota, `Empresa (${p.resp}/${p.total})`)}${stat(c.nota, `Cadeia (${c.comDados} de ${c.n})`)}${stat(mat.length, "Temas materiais", "var(--fog)")}${prog ? stat(prog.pct + "%", `Requisitos (${prog.ok} de ${prog.n})`, prog.pct >= 80 ? "var(--ok)" : prog.pct >= 40 ? "var(--warn)" : "var(--bad)") : ""}${stat(a.flags.filter(x => x.lvl === "alto").length, "Red flags altas", a.flags.some(x => x.lvl === "alto") ? "var(--bad)" : "var(--ok)")}</div>
    <div class="stats" style="grid-template-columns:repeat(auto-fit,minmax(110px,1fr))">${[["E", "Ambiental"], ["S", "Social"], ["G", "Governança"]].map(([k, l]) => stat(p[k], `${l} · empresa`) + stat(c[k], `${l} · cadeia`)).join("")}</div>
    ${card("Próximos passos", `<ol style="margin:0;padding-left:20px;display:flex;flex-direction:column;gap:6px">${passos(a, prog).map(([t, ab]) => `<li>${esc(t)}${ab ? ` <button type="button" class="btn sm ghost" data-esgir="${ab}">Ir</button>` : ""}</li>`).join("")}</ol>`)}
    ${card("Red flags e plano de ação", a.flags.length ? `<div class="tbl"><table><thead><tr><th>Nível</th><th>Tema</th><th>Ponto</th><th>Ação recomendada</th><th>Origem</th></tr></thead><tbody>${a.flags.map(f => `<tr><td><span class="pill r-${f.lvl === "alto" ? "alto" : "medio"}">${f.lvl === "alto" ? "Alta" : "Média"}</span></td><td style="font-size:12px">${esc(NOME[f.tema] || ESGCAT.tema(f.tema)?.nome || f.tema)}</td><td>${esc(f.txt)}</td><td style="font-size:12.5px">${esc(f.acao)}</td><td style="font-size:12px">${f.origem}</td></tr>`).join("")}</tbody></table></div>` : `<p class="sub" style="margin:0">Nenhuma red flag no momento.</p>`)}
    ${card("Fornecedores com menor nota ESG", c.n ? `<div class="tbl"><table><thead><tr><th>Fornecedor</th><th>Nota</th><th>E</th><th>S</th><th>G</th></tr></thead><tbody>${c.F.filter(x => !x.f.semDados).sort((x, y) => x.f.nota - y.f.nota).slice(0, 8).map(({s, f}) => `<tr data-esgco="${s.id}" style="cursor:pointer"><td><span class="lvtag">${s.nivel}</span> ${esc(s.nome)}</td><td class="mono" style="color:${corN(f.nota)}"><b>${f.nota}</b></td><td class="mono">${f.E}</td><td class="mono">${f.S}</td><td class="mono">${f.G}</td></tr>`).join("")}</tbody></table></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm" id="esgc-matc">Materialidade da cadeia</button><button type="button" class="btn sm ghost" id="esgc-csv">Notas da cadeia (.csv)</button><button type="button" class="btn sm ghost" id="esgc-exp">Exportar para M&amp;A</button></div>` : `<p class="sub" style="margin:0">Cadastre ou importe os fornecedores na aba Cadeia.</p>`)}
    <p class="sub" style="margin:0">Pré-análise automática a partir das evidências e das respostas da empresa. Não substitui a asseguração do auditor independente.</p>`;
    $$("[data-esgporte]", h).forEach(b => b.onclick = () => { if (Store.me.canWrite === false) return; grava("esg_empresa", {porte: b.dataset.esgporte}); render(); });
    $$("[data-esgir]", h).forEach(b => b.onclick = () => ir(b.dataset.esgir));
    $$("[data-esgco]", h).forEach(r => r.onclick = () => openSupplier(r.dataset.esgco, "risco"));
    const q = (id, f) => { const e = $(id, h); if (e) e.onclick = f; }; q("#esgc-matc", () => ESG.abrir()); q("#esgc-csv", () => ESG.csv()); q("#esgc-exp", () => exportar());
  }});
  function passos(a, prog){ const e = cfg(), L = [];
    if (!e.porte) L.push(["Confirme o modo (pequena e média ou grande e listada) no cadastro.", "base"]);
    if (!e.setor) L.push(["Informe o setor (SASB) da empresa no cadastro: ele define os temas típicos da materialidade.", "base"]);
    if (a.p.resp < a.p.total) L.push([`Responda as perguntas ESG da Base inicial (${a.p.resp} de ${a.p.total}).`, "base"]);
    if (window.ESGC_MAT && !ESGC_MAT.validada()) L.push(["Avalie e valide a materialidade (impacto e financeira).", "materialidade"]);
    if (prog && prog.pct < 100) L.push([`Complete a coleta dos requisitos (${prog.ok} de ${prog.n}).`, "coleta"]);
    if (window.ESGC_GHG && !ESGC_GHG.total().temDados) L.push(["Monte o inventário de GEE (carregue os fatores oficiais com fonte).", "clima"]);
    if (!a.c.n) L.push(["Mapeie os fornecedores na aba Cadeia (N1, N2 e N3).", null]);
    L.push(["Gere o relatório e congele a versão para o auditor.", "relatorio"]); return L; }

  /* ---------- aba Empresa (perfil, modo, diagnóstico, indicadores) ---------- */
  aba({id: "empresa", nome: "Empresa", ordem: 2, render(h){
    const e = cfg(), A = e.respostas || {}, I = e.ind || {}, sug = sugerePorte(), op = opcoes(), p = praticas();
    h.innerHTML = `
    ${card("Perfil e modo de trabalho", `<div class="form" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">
      <div class="fld"><label>Modo</label>${sel("id=esgc-porte", e.porte || "", [["", `Automático (${PORTES[sug.porte][0].toLowerCase()})`], ["pme", PORTES.pme[0]], ["grande", PORTES.grande[0]]])}</div>
      <div class="fld"><label>Setor (SASB)</label>${sel("id=esgc-setor", e.setor || "", [["", "Não informado"], ...Object.entries(ESGCAT.SETORES).map(([k, s]) => [k, `${s.nome} · ${s.sics}`])])}</div>
      <div class="fld"><label for="esgc-rec">Receita bruta anual (R$ milhões)</label><input id="esgc-rec" inputmode="decimal" value="${esc(e.receita || "")}" ${ro()}></div>
      <div class="fld"><label for="esgc-emp">Empregados</label><input id="esgc-emp" inputmode="numeric" value="${esc(e.empregados || I.empregados || "")}" ${ro()}></div>
      <div class="fld"><label>Companhia aberta / listada na B3</label>${sel("id=esgc-list", e.listada ? "1" : "", [["", "Não"], ["1", "Sim"]])}</div>
      <div class="fld"><label>Segmento B3</label>${sel("id=esgc-seg", e.segB3 || "", [["", "—"], ["nm", "Novo Mercado"], ["n2", "Nível 2"], ["n1", "Nível 1"], ["trad", "Tradicional"], ["bdr", "BDR / outros"]])}</div>
      <div class="fld"><label for="esgc-ex">Exercício do relatório</label><input id="esgc-ex" inputmode="numeric" value="${esc(e.exercicio || I.ano || "")}" ${ro()}></div>
      <div class="fld"><label>Abordagem de consolidação (GEE)</label>${sel("id=esgc-cons", e.consolid || "", [["", "—"], ...ESGCAT.CONSOLIDACAO])}</div>
      ${op.porte === "pme" ? `<div class="fld"><label>Módulo VSME</label>${sel("id=esgc-abr", e.abrangente ? "1" : "", [["", "Básico (B1 a B11)"], ["1", "Básico + abrangente (C1 a C9)"]])}</div>` : `<div class="fld"><label>Alívio de transição (1º ano)</label>${sel("id=esgc-cp", e.climaPrimeiro ? "1" : "", [["", "Relatório completo (S1 e S2)"], ["1", "Só clima no primeiro ano (S2)"]])}</div>`}
      </div><p class="sub" style="margin:0">Sugestão automática: <b>${esc(PORTES[sug.porte][0])}</b> (${esc(sug.pq)}). ${op.porte === "grande" ? "Regime CVM: desde a Resolução CVM 244/2026 o relatório pelo CBPS 01 e 02 é voluntário; quem opta segue as normas por inteiro, com asseguração de auditor registrado na CVM e compromisso de 3 exercícios seguidos (conferir o texto vigente)." : "Base: VSME (EFRAG, recomendação da Comissão Europeia 2025/1710), adaptada às obrigações brasileiras."}</p>
      ${Store.me.canWrite === false ? "" : `<div><button type="button" class="btn sm" id="esgc-psave">Gravar perfil</button></div>`}`)}
    ${card(`Diagnóstico de práticas · nota da empresa ${n0(p.nota)}`, `<div class="tbl"><table><thead><tr><th>Pilar</th><th>Pergunta</th><th>Resposta</th></tr></thead><tbody>${Q.map(([id, t, txt, inv]) => `<tr><td class="mono">${PIL[t]}</td><td style="min-width:260px">${esc(txt)}${inv ? ` <span class="sub" style="margin:0;font-size:11px">(“sim” é risco)</span>` : ""}</td><td>${sel(`data-esgq="${id}"`, A[id]?.v ?? A[id] ?? "", [["", "—"], ["sim", "Sim"], ["parcial", "Parcial"], ["nao", "Não"], ["na", "Não se aplica"]])}</td></tr>`).join("")}</tbody></table></div>`, "Sim = 1, parcial = 0,5, não = 0 (perguntas de risco invertidas). Nota = 35% ambiental + 35% social + 30% governança.")}
    ${card("Indicadores-chave", `<div class="form" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr))"><div class="fld"><label for="esgc-ano">Ano-base</label><input id="esgc-ano" inputmode="numeric" value="${esc(I.ano || "")}" ${ro()}></div>${IND.map(([k, l, u]) => `<div class="fld"><label for="esgc-i-${k}">${l} (${u})</label><input id="esgc-i-${k}" data-esgi="${k}" inputmode="decimal" value="${esc(I[k] || "")}" ${ro()}></div>`).join("")}</div>
      <p class="sub" style="margin:0">Emissões calculadas no inventário (aba Clima e GEE) substituem os valores digitados aqui no relatório.</p>${Store.me.canWrite === false ? "" : `<div><button type="button" class="btn sm" id="esgc-isave">Gravar indicadores</button></div>`}`)}`;
    $$("[data-esgq]", h).forEach(s => s.onchange = () => { grava("esg_empresa", {respostas: {...(cfg().respostas || {}), [s.dataset.esgq]: {v: s.value}}}); render(); });
    const ps = $("#esgc-psave", h); if (ps) ps.onclick = () => { const g = id => $(id, h)?.value ?? "";
      const patch = {porte: g("#esgc-porte"), setor: g("#esgc-setor"), receita: g("#esgc-rec").trim(), empregados: g("#esgc-emp").trim(), listada: g("#esgc-list") === "1", segB3: g("#esgc-seg"), exercicio: g("#esgc-ex").trim(), consolid: g("#esgc-cons")};
      if ($("#esgc-abr", h)) patch.abrangente = g("#esgc-abr") === "1"; if ($("#esgc-cp", h)) patch.climaPrimeiro = g("#esgc-cp") === "1";
      grava("esg_empresa", patch); toast("Perfil gravado"); render(); };
    const is = $("#esgc-isave", h); if (is) is.onclick = () => { const ind = {...(cfg().ind || {}), ano: $("#esgc-ano", h).value.trim()}; $$("[data-esgi]", h).forEach(i => ind[i.dataset.esgi] = i.value.trim()); grava("esg_empresa", {ind}); toast("Indicadores gravados"); };
  }});

  /* ---------- pacote para o M&A ("kinseytec-esg-cadeia", versão 1) ---------- */
  function pacote(){ const a = avaliar(), c = a.c, cli = CLI();
    const forn = c.F.filter(x => dig(x.s.doc).length === 14).map(({s, f}) => ({cnpj: s.doc, nome: s.nome, nivel: s.nivel, uf: s.uf || "", municipio: s.municipio || "", nota: f.nota, E: f.E, S: f.S, G: f.G, semDados: !!f.semDados, impactos: f.imp}));
    return {formato: "kinseytec-esg-cadeia", versao: 1, geradoEm: nowISO(), segmento: SEG_NOME || "ESG", abrangencia: "com_fornecedores", cliente: {nome: cli.nome, cnpj: cli.doc},
      resumo: {fornecedores: c.n, comDados: c.comDados, nota: c.nota ?? 0, E: c.E ?? 0, S: c.S ?? 0, G: c.G ?? 0, porNivel: c.porNivel, faixas: c.faixas, eudr: c.eudr, rastreio: c.rastreio,
        temas: c.T.map(t => ({id: t.id, nome: t.nome, p: t.p, impacto: t.impacto, fin: t.fin, material: t.material, quadrante: ESG.quadrante(t), expostos: t.exp.length})),
        empresa: {porte: a.op.porte, nota: a.p.nota, E: a.p.E, S: a.p.S, G: a.p.G, consolidada: a.cons, respostas: a.p.resp, temasMateriais: a.M.filter(t => t.material).map(t => t.nome)}},
      fornecedores: forn}; }
  function exportar(){ const cli = CLI();
    if (dig(cli.doc).length !== 14){ toast("Informe o CNPJ da empresa em Usuários → Cliente contratante antes de exportar"); return; }
    const p = pacote(), nome = `KinseyTec_ESG_para_MA_${String(cli.nome).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w]+/g, "_").slice(0, 40)}_${p.geradoEm.slice(0, 10)}.json`;
    rptSave(new TextEncoder().encode(JSON.stringify(p, null, 1)), nome, "application/json").then(() => toast(`Pacote exportado com ${p.fornecedores.length} fornecedores (pessoas físicas ficam de fora)`)).catch(() => {}); }

  /* ---------- aba ESG no menu (depois da Órbita) ---------- */
  (() => { const nav = $("nav.tabs"); if (!nav || $("[data-go=esg]", nav)) return; const ref = $("[data-go=orbita]", nav);
    const bt = `<button type="button" data-go="esg" title="ESG e sustentabilidade"><svg viewBox="0 0 24 24"><path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15"/><path d="M5 19c3-4 6-7 10-9"/></svg>ESG</button>`;
    if (ref) ref.insertAdjacentHTML("afterend", bt); else nav.insertAdjacentHTML("afterbegin", bt);
    const v = $("#v-cadeia"); if (v && !$("#v-esg")) v.insertAdjacentHTML("beforebegin", `<section class="view" id="v-esg" data-view="esg" hidden><div class="pad"><div id="esgc" style="display:flex;flex-direction:column;gap:14px"></div></div></section>`);
    $("[data-go=esg]", nav).onclick = () => go("esg");
    const st = document.createElement("style"); st.textContent = `nav.tabs [data-go="esg"] svg{stroke:#3DDC97;color:#3DDC97;fill:none}#esgc textarea{width:100%;min-height:64px;font:inherit;background:transparent;color:inherit;border:1px solid var(--line);border-radius:8px;padding:6px}#esgc input[type=number]{width:72px}
    .esg-flags{display:flex;gap:6px;flex-wrap:wrap;border-bottom:1px solid var(--line);padding-bottom:0}
    .esg-flags button{font:inherit;font-weight:700;font-size:13.5px;color:var(--muted);background:transparent;border:1px solid var(--line);border-bottom:0;border-radius:10px 10px 0 0;padding:9px 14px;cursor:pointer;position:relative;top:1px}
    .esg-flags button::before{content:"";display:inline-block;width:9px;height:9px;border-radius:2px;background:var(--fc);margin-right:7px;vertical-align:0}
    @media (max-width:760px){.esg-flags{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}.esg-flags::-webkit-scrollbar{display:none}.esg-flags button{flex:none;padding:8px 11px;font-size:12.5px}}
    .esg-flags button[aria-selected="true"]{color:var(--fog);background:linear-gradient(180deg,color-mix(in srgb,var(--fc) 22%,transparent),transparent);border-color:var(--fc);box-shadow:inset 0 3px 0 var(--fc)}`; document.head.appendChild(st); })();
  EXT_VIEWS.esg = render;
  RPT_EXT.push(P => { const a = avaliar(); P.h2("ESG da empresa (práticas próprias e nota consolidada)");
    P.para(`Modo: ${PORTES[a.op.porte][0]}. Nota ESG consolidada ${n0(a.cons)} · empresa ${n0(a.p.nota)} (E ${n0(a.p.E)}, S ${n0(a.p.S)}, G ${n0(a.p.G)}) · cadeia ${n0(a.c.nota)}. Temas materiais: ${a.M.filter(t => t.material).map(t => t.nome).join(", ") || "nenhum"}. Red flags: ${a.flags.filter(x => x.lvl === "alto").length} altas e ${a.flags.filter(x => x.lvl !== "alto").length} médias.`, {size: 9}); });
  const api = {FLAGS, flagDe, irFlag, atual: () => atual, avaliar, pacote, exportar, praticas, cadeia, Q, IND, PORTES, PIL, VAL, aba, render, ir, doc, grava, cfg, opcoes, sugerePorte, card, stat, sel, ro, corN, n0, NOME};
  window.KT_ESGC = api; return api;
})();
