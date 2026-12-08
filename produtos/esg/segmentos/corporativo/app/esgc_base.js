/* ================= BASE INICIAL (primeira flag: cadastro, perguntas e documentos) =================
   Ponto de partida do trabalho com cada cliente, antes do globo e das flags E, S, G, Materialidade e Relatórios:
     1. Cadastro: empresa avaliada (razão social, CNPJ, local, setor, porte, segmento B3), administrador do projeto
        e equipe que responde (com a área de cada um);
     2. Perguntas por nível da B3: essenciais (todas as empresas), Anexo ASG e Formulário de Referência item 1.9
        (listadas), Nível 2 e Novo Mercado (regulamento de listagem) e ISE B3 (carteira de sustentabilidade), em
        ambiental, social e governança. Cada resposta registra quem respondeu e quando; o link de resposta usa as
        mesmas perguntas;
     3. Matriz automática de pontuação e de risco (pilar × nível), recalculada a cada resposta, e o que ela já gerou
        nas outras flags (notas, red flags, materialidade, coleta, financeiro);
     4. Documentos: importação de vários arquivos de uma vez, com identificação automática do tipo de documento (pelo
        nome e, nos arquivos de texto e SPED, pelo conteúdo), lista do que é necessário e do que falta.
   As respostas ficam no mesmo lugar do diagnóstico de práticas (esg_empresa.respostas): a nota da empresa, as red
   flags, a materialidade e o relatório passam a usá-las sem passo extra. */
const ESGC_BASE = (() => {
  if (!ESGC) return null;
  /* ---------- níveis da B3 ---------- */
  const NIV = [["ess", "Essenciais", "Todas as empresas (VSME, GRI, legislação brasileira)"], ["asg", "B3 · Anexo ASG e FR 1.9", "Companhias listadas: pratique ou explique (Res. CVM 59, item 1.9; Anexo ASG do Regulamento do Emissor)"],
    ["nm", "B3 · Nível 2 e Novo Mercado", "Regulamento de listagem do Novo Mercado e do Nível 2 (governança reforçada)"], ["ise", "ISE B3", "Questionário do Índice de Sustentabilidade Empresarial (nível avançado)"]];
  const NIVN = Object.fromEntries(NIV.map(([k, n]) => [k, n]));
  /* perguntas novas (as 19 do diagnóstico de práticas são as essenciais de base): [id, tema, texto, "sim" é risco, nível, referência] */
  const NOVAS = [
    ["e8", "pol", "Tem política ambiental aprovada pela direção, com responsável definido?", 0, "ess", "GRI 2-23, VSME B2"],
    ["e9", "bio", "Monitora o consumo de energia e a parcela de fonte renovável?", 0, "ess", "VSME B3, GRI 302"],
    ["s7", "trab", "Cumpre as cotas legais de aprendizes e de pessoas com deficiência?", 0, "ess", "CLT art. 429; Lei 8.213/1991 art. 93"],
    ["s8", "trab", "Gerencia os riscos psicossociais no PGR e tem canal de escuta ou pesquisa de clima com os empregados?", 0, "ess", "NR-1 (2025), GRI 403"],
    ["g7", "cond", "Tem política de gestão de riscos com matriz atualizada, incluindo riscos ESG e climáticos?", 0, "ess", "IFRS S1, COSO ERM"],
    ["g8", "cond", "Há sanção, processo por corrupção ou inclusão em lista restritiva (CEIS, CNEP) nos últimos 5 anos?", 1, "ess", "Lei 12.846/2013, GRI 205-3"],
    ["a1", "bio", "Divulga o inventário de emissões (Registro Público de Emissões ou relatório anual)?", 0, "asg", "Anexo ASG B3, ICO2 B3"],
    ["a2", "bio", "Considera riscos e oportunidades climáticos na estratégia, com análise de cenários?", 0, "asg", "IFRS S2 (CBPS 02), TCFD"],
    ["a3", "trab", "Divulga a composição do conselho e da diretoria por gênero, cor ou raça e faixa etária?", 0, "asg", "Res. CVM 59 (FR item 1.9 e 7), Anexo ASG B3"],
    ["a4", "trab", "Tem pelo menos uma mulher e um membro de comunidade sub-representada no conselho ou na diretoria estatutária?", 0, "asg", "Anexo ASG B3 (pratique ou explique)"],
    ["a5", "orig", "Faz a materialidade com consulta às partes interessadas e a divulga?", 0, "asg", "GRI 3, IFRS S1, FR item 1.9"],
    ["a6", "orig", "O relatório de sustentabilidade passa por asseguração independente?", 0, "asg", "Res. CVM 193/2023, NBC TO 3000"],
    ["a7", "orig", "Indica no Formulário de Referência os ODS e os temas ESG mais relevantes, com os indicadores usados?", 0, "asg", "Res. CVM 59, FR item 1.9"],
    ["n1", "cond", "O conselho tem pelo menos 2 ou 20% de conselheiros independentes (o que for maior)?", 0, "nm", "Regulamento do Novo Mercado art. 15"],
    ["n2", "cond", "Tem comitê de auditoria (estatutário ou não) com maioria de membros independentes?", 0, "nm", "Regulamento do Novo Mercado art. 22"],
    ["n3", "cond", "Tem auditoria interna e área de compliance, controles internos e riscos corporativos?", 0, "nm", "Regulamento do Novo Mercado art. 24"],
    ["n4", "cond", "Tem políticas aprovadas de remuneração, indicação, riscos, partes relacionadas e negociação de valores mobiliários?", 0, "nm", "Regulamento do Novo Mercado art. 31"],
    ["n5", "cond", "Presidente do conselho e diretor-presidente são pessoas diferentes?", 0, "nm", "Regulamento do Novo Mercado art. 20"],
    ["n6", "cond", "Faz avaliação formal do conselho, dos comitês e da diretoria?", 0, "nm", "Regulamento do Novo Mercado art. 18"],
    ["n7", "cond", "Cumpre o free float mínimo e dá tag along de 100% a todos os acionistas?", 0, "nm", "Regulamentos do Nível 2 e do Novo Mercado"],
    ["i1", "bio", "Tem meta de descarbonização de longo prazo baseada na ciência ou plano de transição publicado?", 0, "ise", "ISE B3 (mudança do clima), SBTi"],
    ["i2", "bio", "Avalia dependências, impactos e riscos de natureza e biodiversidade?", 0, "ise", "ISE B3, TNFD, ESRS E4"],
    ["i3", "pol", "Tem metas de economia circular (redução, reúso, logística reversa)?", 0, "ise", "ISE B3, PNRS (Lei 12.305/2010)"],
    ["i4", "trab", "Tem metas de diversidade na liderança e mede a equidade salarial, com acompanhamento?", 0, "ise", "ISE B3, Lei 14.611/2023"],
    ["i5", "com", "Faz diligência de direitos humanos na cadeia, com plano de remediação?", 0, "ise", "ISE B3, Princípios Orientadores da ONU"],
    ["i6", "com", "Tem investimento social com indicadores de impacto na comunidade?", 0, "ise", "ISE B3, GRI 413"],
    ["i7", "cond", "A remuneração variável dos executivos inclui metas ESG?", 0, "ise", "ISE B3, IFRS S2 (remuneração)"],
    ["i8", "cond", "O conselho tem comitê ou membro com competência em sustentabilidade e pauta periódica do tema?", 0, "ise", "ISE B3, IBGC (6ª ed.)"]];
  const NIVEL = {}, REF = {};
  /* pilar de uma red flag: tema das cadeias (bio, pol, trab, com, cond, orig) ou tema do catálogo (clima, agua…) */
  const pilarDe = f => ESGC.PIL[f.tema] || (ESGCAT.tema(f.tema) || {}).p;
  ESGC.Q.forEach(([id]) => { NIVEL[id] = "ess"; });
  Object.assign(REF, {e1: "VSME B4, licenciamento (LC 140/2011)", e2: "GHG Protocol, VSME B3", e3: "IFRS S2, GRI 302/305", e4: "PNRS, VSME B7", e5: "Lei 9.433/1997, VSME B6", e6: "GHG Protocol escopo 3, IFRS S2", e7: "GRI 2-27",
    s1: "NR-1/NR-4, VSME B9", s2: "GRI 2-27", s3: "Lei 14.611/2023, GRI 405", s4: "Código Penal art. 149, GRI 408/409", s5: "Convenção 169 da OIT, GRI 413", s6: "LGPD (Lei 13.709/2018)",
    g1: "IBGC, IFRS S1 (governança)", g2: "GRI 2-26, Lei 14.457/2022", g3: "Lei 12.846/2013, Decreto 11.129/2022", g4: "Lei 6.404/1976, NBC TA", g5: "IFRS S1/S2, GRI, VSME", g6: "CPC 05, GRI 2-15"});
  NOVAS.forEach(([id, t, txt, inv, nv, ref]) => { if (!ESGC.Q.some(q => q[0] === id)) ESGC.Q.push(inv ? [id, t, txt, 1] : [id, t, txt]); NIVEL[id] = nv; REF[id] = ref; });

  /* quais níveis valem para a empresa: essenciais sempre; listadas, Anexo ASG; Nível 2 e Novo Mercado, o regulamento; candidata ao ISE, o ISE */
  const niveis = () => { const e = ESGC.cfg(), L = ["ess"]; if (e.listada) L.push("asg"); if (["nm", "n2"].includes(e.segB3)) L.push("nm"); if (e.ise) L.push("ise"); return L; };
  const aplica = id => niveis().includes(NIVEL[id] || "ess");
  window.ESGC_QAPLICA = aplica;
  const resp = id => { const A = ESGC.cfg().respostas || {}; return A[id] && typeof A[id] === "object" ? A[id] : A[id] != null ? {v: A[id]} : {}; };
  const valor = (id, inv) => { const v = resp(id).v; if (!(v in ESGC.VAL)) return null; return inv ? 1 - ESGC.VAL[v] : ESGC.VAL[v]; };

  /* red flags das perguntas novas (somadas às do núcleo) */
  (window.ESGC_FLAGS_EXT = window.ESGC_FLAGS_EXT || []).push((add, v) => {
    if (v("g8") === "sim") add("alto", "cond", "Sanção, processo por corrupção ou inclusão em lista restritiva (CEIS, CNEP) nos últimos 5 anos", "Avaliar com o Jurídico, reforçar o programa de integridade e divulgar no relatório (GRI 205-3)", "empresa");
    if (aplica("s7") && v("s7") === "nao") add("medio", "trab", "Cotas legais de aprendizes ou de pessoas com deficiência não cumpridas", "Plano de contratação com prazo (CLT art. 429; Lei 8.213/1991 art. 93): risco de autuação do MTE", "empresa");
    if (aplica("s8") && v("s8") === "nao") add("medio", "trab", "Riscos psicossociais fora do PGR (NR-1)", "Incluir os riscos psicossociais no PGR e abrir canal de escuta dos empregados", "empresa");
    const nm = ["n1", "n2", "n3", "n4", "n5", "n6", "n7"].filter(id => aplica(id) && v(id) === "nao");
    if (nm.length) add("medio", "cond", `Requisito(s) do regulamento de listagem da B3 não atendido(s): ${nm.map(id => ESGC.Q.find(q => q[0] === id)[2].replace(/\?$/, "").toLowerCase()).slice(0, 2).join("; ")}${nm.length > 2 ? ` e mais ${nm.length - 2}` : ""}`, "Adequar antes da próxima assembleia ou explicar no Informe do Código de Governança", "empresa");
    if (aplica("a4") && v("a4") === "nao") add("medio", "trab", "Sem mulher ou membro de comunidade sub-representada no conselho ou na diretoria (Anexo ASG B3)", "Explicar no Formulário de Referência (pratique ou explique) e definir meta de diversidade", "empresa");
  });

  /* ---------- matriz de pontuação e de risco ---------- */
  function matriz(){ const a = ESGC.avaliar(), Ls = niveis(), PIL = ESGC.PIL, cel = {}, pil = {};
    ESGC.Q.forEach(([id, t, , inv]) => { if (!aplica(id)) return; const p = PIL[t], n = NIVEL[id] || "ess", k = p + n, x = valor(id, inv);
      (cel[k] = cel[k] || {s: 0, n: 0, tot: 0}).tot++; (pil[p] = pil[p] || {s: 0, n: 0, tot: 0, lac: 0}).tot++;
      if (x != null){ cel[k].s += x; cel[k].n++; pil[p].s += x; pil[p].n++; if (x < .5) pil[p].lac++; } });
    const R = ["E", "S", "G"].map(p => { const x = pil[p] || {s: 0, n: 0, tot: 0, lac: 0}, nota = x.n ? Math.round(x.s / x.n * 100) : null;
      const fl = a.flags.filter(f => pilarDe(f) === p), alt = fl.filter(f => f.lvl === "alto").length, med = fl.length - alt;
      const risco = nota == null && !fl.length ? "sem" : alt || (nota != null && nota < 50) ? "alto" : med || (nota != null && nota < 75) ? "medio" : "baixo";
      return {p, nota, resp: x.n, tot: x.tot, lac: x.lac, alt, med, risco, cel: Object.fromEntries(Ls.map(n => { const c = cel[p + n]; return [n, c ? {nota: c.n ? Math.round(c.s / c.n * 100) : null, n: c.n, tot: c.tot} : null]; }))}; });
    const tot = R.reduce((s, r) => s + r.tot, 0), res = R.reduce((s, r) => s + r.resp, 0);
    const geral = a.flags.some(f => f.lvl === "alto") ? "alto" : R.some(r => r.risco === "alto") ? "alto" : R.some(r => r.risco === "medio") ? "medio" : R.every(r => r.risco === "sem") ? "sem" : "baixo";
    return {a, R, Ls, tot, res, pct: tot ? Math.round(res / tot * 100) : 0, geral}; }

  /* ---------- identificação automática de documentos ---------- */
  const N = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const PISTAS = [["cnpj", /cartao.?cnpj|comprovante.*inscricao|contrato.?social|estatuto|\bcnpj\b/], ["unid", /unidades|filiais|controladas|coligadas|estabelecimentos/], ["org", /organograma|composicao.*(conselho|diretoria)|conselho.*administracao/],
    ["regim", /regimento/], ["atas", /\bata[s]?\b|reuniao.*conselho/], ["codigo", /codigo.*(conduta|etica)|direitos humanos/], ["integ", /integridade|anticorrup|compliance/], ["denun", /denuncia|ouvidoria/],
    ["remun", /remunerac/], ["riscos", /matriz.*risco|gestao.*risco|politica.*risco/], ["lgpd", /lgpd|privacidade|protecao.*dados|\bdpo\b/], ["fre", /formulario.*referencia|\bfre?\b.*20\d\d|relatorio.*(sustentab|anual|integrado)/],
    ["bal", /balancete|trial.?balance/], ["dfs", /balanco|\bdre\b|demonstrac.*(financeir|resultado)|notas explicativas|\bdfs?\b/], ["ecd", /\becd\b|sped.?contab|lecd/], ["ecf", /\becf\b|sped.?fiscal|lecf/],
    ["dfc", /fluxo.*caixa|\bdfc\b|\bdva\b|valor adicionado/], ["capex", /capex|orcamento|plano.*investiment/], ["lic", /licenca|\blo\b|condicionante|licenciamento/], ["ctf", /\bctf\b|ibama|\brapp\b/],
    ["energia", /energia|eletric|\bconta.*luz|\bi-?rec\b|mercado livre|cemig|enel|copel|cpfl|light|celesc|coelba|equatorial|neoenergia/], ["comb", /combust|diesel|gasolina|etanol|\bglp\b|gas natural|frota|abastecimento/],
    ["refrig", /refriger|r-?410|r-?22|extintor|\bhvac\b/], ["agua", /\bagua\b|outorga|efluente|sabesp|copasa|cedae|saneamento/], ["resid", /residuo|\bmtr\b|\bcdf\b|destinacao/], ["gee", /\bgee\b|ghg|inventario.*emiss|emissoes|carbono/],
    ["autos", /auto.*infra|\btac\b|passivo.*ambiental|notificac|multa/], ["areas", /\bcar\b|\.kml|\.kmz|shapefile|georref|mapa/], ["pessoal", /quadro.*(pessoal|funcionarios|empregados)|headcount|esocial|\brais\b|\bcaged\b/],
    ["folha", /folha|salario|beneficio/], ["transp", /transparencia.*salarial|igualdade.*salarial|14\.?611/], ["sst", /\bpgr\b|pcmso|\bcat\b|acidente|seguranca.*trabalho|\bsst\b|\bnr-?1\b/], ["trein", /treinament|capacitac/],
    ["cct", /convencao.*coletiva|acordo.*coletivo|\bcct\b|\bact\b|sindicato/], ["proctrab", /process.*trabalhist|reclamac.*trabalhist|\bmte\b|autuac/], ["social", /investimento.*social|doac|patrocin|projeto.*social/],
    ["forn", /fornecedor|compras|supplier/], ["compras", /politica.*compra|clausula|contrato.?modelo/], ["avforn", /auditoria.*fornecedor|avaliac.*fornecedor|homologac/]];
  async function identificar(f){ const nome = N(f.name);
    if (/\.(txt|csv)$/i.test(f.name) && f.size < 60e6){ const ini = N(await f.slice(0, 4096).text());
      if (/\|0000\|lecd/.test(ini)) return {id: "ecd", conf: "alta", pq: "conteúdo do arquivo (SPED ECD)"}; if (/\|0000\|lecf/.test(ini)) return {id: "ecf", conf: "alta", pq: "conteúdo do arquivo (SPED ECF)"};
      if (/conta|saldo|debito|credito/.test(ini) && /ativo|passivo|receita|1\.1|^1;/.test(ini)) return {id: "bal", conf: "alta", pq: "conteúdo do arquivo (contas e saldos)"}; }
    if (/\.(kml|kmz|shp|geojson)$/i.test(f.name)) return {id: "areas", conf: "alta", pq: "tipo do arquivo (mapa)"};
    const ach = PISTAS.filter(([, re]) => re.test(nome)); if (ach.length) return {id: ach[0][0], conf: ach.length === 1 ? "alta" : "média", pq: `nome do arquivo${ach.length > 1 ? ` (também parece ${ach.slice(1, 3).map(([k]) => nomeDoc(k)).join(", ")})` : ""}`};
    return {id: "", conf: "baixa", pq: "nome não reconhecido: escolha o tipo"}; }
  const nomeDoc = id => { const x = ESGC_DOCS && ESGC_DOCS.LISTA.find(d => d.id === id); return x ? x.nome.split(/[,(]/)[0].trim() : id; };

  /* ---------- tela ---------- */
  let FILA = [], parte = "contr", filtroP = "";
  const COR = {E: "#2E9E5B", S: "#D4A72C", G: "#38B6FF"}, RISCO = {alto: ["Alto", "var(--bad)"], medio: ["Médio", "var(--warn)"], baixo: ["Baixo", "var(--ok)"], sem: ["Sem dados", "var(--muted)"]};
  const quem = () => (Store.me && (Store.me.nome || Store.me.email)) || "equipe";
  const dt = s => s ? new Date(s).toLocaleDateString("pt-BR") : "";
  function render(h){ const ro = ESGC.ro(), M = matriz(), dp = ESGC_DOCS ? ESGC_DOCS.progresso() : {n: 0, ok: 0, pct: 0, obrPend: 0}, e = ESGC.cfg(), cad = e.cad || {};
    const ct = e.contratante || {}, cs = e.consultores || [];
    const passos = [["contr", `1 · Contratante e convites${cs.length ? ` ${cs.filter(x => (x.conv || []).length).length}/${cs.length}` : ""}`, !!(ct.nome && cs.length && cs.every(x => (x.conv || []).length))], ["cad", "2 · Empresa avaliada", !!(cad.nome && cad.admin)], ["perg", `3 · Perguntas ${M.res}/${M.tot}`, M.pct >= 80], ["docs", `4 · Documentos ${dp.ok}/${dp.n}`, !dp.obrPend], ["mat", "5 · Matriz e resultado", M.res > 0]];
    h.innerHTML = `<div class="bs-steps" role="tablist">${passos.map(([k, l, ok]) => `<button type="button" role="tab" data-bsp="${k}" aria-selected="${k === parte}"><i style="background:${ok ? "var(--ok)" : "var(--line)"}"></i>${esc(l)}</button>`).join("")}</div>
      <div class="bs-resumo">${["E", "S", "G"].map(p => { const r = M.R.find(x => x.p === p); return `<div style="--c:${COR[p]}"><b>${p}</b><span class="n">${ESGC.n0(r.nota)}</span><span class="r" style="color:${RISCO[r.risco][1]}">risco ${RISCO[r.risco][0].toLowerCase()}${r.alt ? ` · ${r.alt} flag alta` : ""}</span></div>`; }).join("")}
        <div style="--c:#D4A72C"><b>ESG</b><span class="n" style="color:${ESGC.corN(M.a.cons)}">${ESGC.n0(M.a.cons)}</span><span class="r" style="color:${RISCO[M.geral][1]}">${M.a.flags.filter(f => f.lvl === "alto").length} red flag(s) alta(s)</span></div></div>
      <div id="bs-corpo" style="display:flex;flex-direction:column;gap:14px"></div>`;
    $$("[data-bsp]", h).forEach(b => b.onclick = () => { parte = b.dataset.bsp; render(h); });
    const c = $("#bs-corpo", h); ({contr: telaContr, cad: telaCad, perg: telaPerg, docs: telaDocs, mat: telaMat})[parte](c, h, M, ro); }

  /* 1 · cliente contratante, consultores e convites (e-mail ou WhatsApp) */
  const PAPEIS = [["coord", "Coordenação do projeto"], ["E", "Análise ambiental (E)"], ["S", "Análise social (S)"], ["G", "Análise de governança (G)"], ["val", "Financeiro e valuation"], ["rev", "Revisão técnica"]];
  const PAPEL = Object.fromEntries(PAPEIS);
  const TIPOS_CT = [["empresa", "A própria empresa avaliada"], ["grupo", "Controladora ou grupo econômico"], ["banco", "Banco ou financiador"], ["investidor", "Investidor ou fundo"], ["comprador", "Comprador (M&A)"], ["outro", "Outro"]];
  const fone = v => { let d = String(v || "").replace(/\D/g, ""); if (d.length >= 10 && d.length <= 11) d = "55" + d; return d; };
  const linkSis = () => /^https?:/.test(location.protocol) ? location.origin + location.pathname : "";
  function convite(x){ const e = ESGC.cfg(), ct = e.contratante || {}, emp = (e.cad || {}).nome || CLI().nome, lk = linkSis();
    const assunto = `Convite: análise ESG de ${emp} · KinseyTec – ESG e Sustentabilidade`;
    const corpo = `Olá, ${x.nome}!\n\nVocê foi convidado(a)${ct.nome ? ` por ${ct.nome}` : ""} para atuar em ${PAPEL[x.papel] || "análise ESG"} no trabalho de ESG e sustentabilidade de ${emp}, no KinseyTec – ESG e Sustentabilidade.\n\n${lk ? `Acesse: ${lk}\nEntre com este e-mail: ${x.email || "(informe o seu e-mail)"}` : "O link de acesso ao sistema será enviado pela equipe Kinsey."}\n\nNo sistema você encontra o cadastro da empresa, as perguntas da sua área, os documentos e a matriz de pontuação.\n\nObrigado,\n${ct.resp || "Equipe Kinsey"}`;
    return {assunto, corpo}; }
  function telaContr(c, h, M, ro){ const e = ESGC.cfg(), ct = e.contratante || {}, cs = e.consultores || [], dis = ro ? "disabled" : "";
    const inp = (id, l, v, x = "") => `<div class="fld"><label for="${id}">${l}</label><input id="${id}" value="${esc(v || "")}" ${x} ${dis}></div>`;
    c.innerHTML = `${ESGC.card("Cliente contratante", `<div class="form" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">
        <div class="fld"><label>Quem contrata o trabalho</label>${ESGC.sel("id=ct-tipo", ct.tipo || "empresa", TIPOS_CT)}</div>
        ${inp("ct-nome", "Razão social do contratante", ct.nome)}${inp("ct-cnpj", "CNPJ", ct.cnpj, 'inputmode="numeric" placeholder="00.000.000/0000-00"')}
        ${inp("ct-resp", "Responsável pelo contrato", ct.resp)}${inp("ct-email", "E-mail do responsável", ct.email, 'type="email"')}${inp("ct-whats", "WhatsApp do responsável", ct.whats, 'inputmode="tel" placeholder="(11) 90000-0000"')}</div>
        <p class="sub" style="margin:0">Quem contratou a Kinsey: pode ser a própria empresa avaliada ou outro (banco, investidor, controladora, comprador). A empresa avaliada é cadastrada no passo 2.</p>
        ${ro ? "" : `<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm primary" id="ct-gravar">Gravar contratante</button></div>`}`)}
      ${ESGC.card(`Consultores que farão as análises · ${cs.length}`, `${cs.length ? `<div class="ct-lista">${cs.map((x, i) => { const ult = (x.conv || []).slice(-1)[0];
          return `<div class="ct-c"><div class="ct-q"><b>${esc(x.nome)}</b><span>${esc(PAPEL[x.papel] || x.papel)}</span><small>${esc(x.email || "sem e-mail")}${x.whats ? ` · WhatsApp ${esc(x.whats)}` : ""}</small>
            <small class="${ult ? "ct-ok" : "ct-pend"}">${ult ? `Convidado(a) por ${ult.via === "whats" ? "WhatsApp" : "e-mail"} em ${dt(ult.em)}` : "Convite ainda não enviado"}</small></div>
            ${ro ? "" : `<div class="ct-b"><button type="button" class="btn sm primary" data-ctmail="${i}" ${x.email ? "" : "disabled title='Informe o e-mail'"}>✉ E-mail</button><button type="button" class="btn sm ct-wa" data-ctwa="${i}" ${x.whats ? "" : "disabled title='Informe o WhatsApp'"}>WhatsApp</button><button type="button" class="btn sm ghost" data-ctx="${i}" aria-label="Remover">×</button></div>`}</div>`; }).join("")}</div>` : `<p class="sub" style="margin:0">Nenhum consultor ainda. Inclua quem fará as análises e envie o convite.</p>`}
        ${ro ? "" : `<div class="form" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr));align-items:end"><div class="fld"><label for="cs-n">Nome do consultor</label><input id="cs-n"></div><div class="fld"><label>Papel</label>${ESGC.sel("id=cs-p", "coord", PAPEIS)}</div>
          <div class="fld"><label for="cs-e">E-mail</label><input id="cs-e" type="email" placeholder="nome@empresa.com.br"></div><div class="fld"><label for="cs-w">WhatsApp</label><input id="cs-w" inputmode="tel" placeholder="(11) 90000-0000"></div><div><button type="button" class="btn sm" id="cs-add">Incluir consultor</button></div></div>
          ${cs.filter(x => x.email).length > 1 ? `<div><button type="button" class="btn sm" id="cs-todos">✉ Convidar todos por e-mail</button></div>` : ""}`}`,
        `O convite abre no seu e-mail ou no WhatsApp com o texto pronto (empresa, papel e link de acesso); você só confere e envia. ${Store.db ? "Para entrar no sistema, libere o acesso no quadro Acesso ao sistema, logo abaixo." : "No teste local, o link de acesso vai depois, quando o sistema estiver publicado."}`)}
      ${window.ESGC_ACESSO ? ESGC_ACESSO.card() : ""}`;
    if (window.ESGC_ACESSO) ESGC_ACESSO.liga(c, () => render(h));
    const g = id => ($(id, c)?.value ?? "").trim(), q = (id, f) => { const x = $(id, c); if (x) x.onclick = f; };
    q("#ct-gravar", async () => { await ESGC.grava("esg_empresa", {contratante: {tipo: g("#ct-tipo"), nome: g("#ct-nome"), cnpj: g("#ct-cnpj"), resp: g("#ct-resp"), email: g("#ct-email"), whats: g("#ct-whats")}}); toast("Contratante gravado"); render(h); });
    q("#cs-add", async () => { const nome = g("#cs-n"); if (!nome){ toast("Informe o nome do consultor"); return; } const em = g("#cs-e"); if (em && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){ toast("E-mail inválido"); return; }
      await ESGC.grava("esg_empresa", {consultores: [...(ESGC.cfg().consultores || []), {nome, papel: g("#cs-p"), email: em, whats: g("#cs-w"), conv: []}]}); render(h); });
    const marca = async (i, via) => { const L = [...(ESGC.cfg().consultores || [])]; L[i] = {...L[i], conv: [...(L[i].conv || []), {em: nowISO(), via, por: quem()}]}; await ESGC.grava("esg_empresa", {consultores: L}); render(h); };
    $$("[data-ctmail]", c).forEach(b => b.onclick = () => { const i = +b.dataset.ctmail, x = cs[i], m = convite(x);
      window.open(`mailto:${encodeURIComponent(x.email)}?subject=${encodeURIComponent(m.assunto)}&body=${encodeURIComponent(m.corpo)}`, "_blank"); marca(i, "email"); });
    $$("[data-ctwa]", c).forEach(b => b.onclick = () => { const i = +b.dataset.ctwa, x = cs[i], m = convite(x);
      window.open(`https://wa.me/${fone(x.whats)}?text=${encodeURIComponent(m.corpo)}`, "_blank", "noopener"); marca(i, "whats"); });
    $$("[data-ctx]", c).forEach(b => b.onclick = async () => { const L = [...(ESGC.cfg().consultores || [])]; L.splice(+b.dataset.ctx, 1); await ESGC.grava("esg_empresa", {consultores: L}); render(h); });
    q("#cs-todos", async () => { const L = cs.filter(x => x.email), m = convite({nome: "consultor(a)", papel: "", email: ""});
      window.open(`mailto:?bcc=${encodeURIComponent(L.map(x => x.email).join(","))}&subject=${encodeURIComponent(m.assunto)}&body=${encodeURIComponent(m.corpo.replace("Entre com este e-mail: (informe o seu e-mail)", "Entre com o e-mail em que recebeu este convite."))}`, "_blank");
      const T = [...(ESGC.cfg().consultores || [])].map(x => x.email ? {...x, conv: [...(x.conv || []), {em: nowISO(), via: "email", por: quem()}]} : x); await ESGC.grava("esg_empresa", {consultores: T}); render(h); }); }

  /* 1 · cadastro */
  function telaCad(c, h, M, ro){ const e = ESGC.cfg(), cad = e.cad || {}, cli = CLI(), eq = cad.equipe || [], sug = ESGC.sugerePorte(), dis = ro ? "disabled" : "";
    const inp = (id, l, v, x = "") => `<div class="fld"><label for="${id}">${l}</label><input id="${id}" value="${esc(v || "")}" ${x} ${dis}></div>`;
    c.innerHTML = `${ESGC.card("Empresa avaliada (cliente)", `<div class="form" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">
        ${inp("bs-nome", "Razão social", cad.nome || (cli.nome !== (window.CLIENTE_PADRAO || {}).nome ? cli.nome : ""))}${inp("bs-cnpj", "CNPJ", cad.cnpj || cli.doc, 'inputmode="numeric" placeholder="00.000.000/0000-00"')}
        ${inp("bs-mun", "Município da sede", cad.municipio ?? (cli.local.split("/")[1] ? cli.local.split("/")[0] : ""))}<div class="fld"><label>UF</label>${ESGC.sel("id=bs-uf", cad.uf ?? ((cli.local.split("/")[1] || "").trim().slice(0, 2).toUpperCase()), [["", "—"], ...Object.keys(CAP).map(u => [u, u])])}</div>${inp("bs-site", "Site", cad.site, 'placeholder="www…"')}
        <div class="fld"><label>Setor (SASB)</label>${ESGC.sel("id=bs-setor", e.setor || "", [["", "Não informado"], ...Object.entries(ESGCAT.SETORES).map(([k, s]) => [k, s.nome])])}</div>
        ${inp("bs-rec", "Receita bruta anual (R$ milhões)", e.receita, 'inputmode="decimal"')}${inp("bs-emp", "Empregados", e.empregados, 'inputmode="numeric"')}
        <div class="fld"><label>Companhia listada na B3</label>${ESGC.sel("id=bs-list", e.listada ? "1" : "", [["", "Não"], ["1", "Sim"]])}</div>
        <div class="fld"><label>Segmento de listagem B3</label>${ESGC.sel("id=bs-seg", e.segB3 || "", [["", "—"], ["nm", "Novo Mercado"], ["n2", "Nível 2"], ["n1", "Nível 1"], ["trad", "Tradicional"], ["bdr", "BDR / outros"]])}</div>
        <div class="fld"><label>Candidata ao ISE B3</label>${ESGC.sel("id=bs-ise", e.ise ? "1" : "", [["", "Não"], ["1", "Sim"]])}</div>
        <div class="fld"><label>Modo de trabalho</label>${ESGC.sel("id=bs-porte", e.porte || "", [["", `Automático (${ESGC.PORTES[sug.porte][0].toLowerCase()})`], ["pme", ESGC.PORTES.pme[0]], ["grande", ESGC.PORTES.grande[0]]])}</div>
        ${inp("bs-ex", "Exercício do relatório", e.exercicio, 'inputmode="numeric"')}</div>
        <p class="sub" style="margin:0">Os níveis de perguntas seguem o cadastro: essenciais para todas; listada abre o Anexo ASG e o item 1.9 do FR; Nível 2 ou Novo Mercado abre o regulamento de listagem; candidata ao ISE abre o ISE B3.${Store.db ? " No sistema publicado, nome e CNPJ do cliente contratante também ficam no cadastro de clientes (Usuários)." : ""}</p>`)}
      ${ESGC.card("Administrador do projeto", `<div class="form" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">${inp("bs-an", "Nome", cad.admin)}${inp("bs-ac", "Cargo", cad.adminCargo)}${inp("bs-ae", "E-mail", cad.adminEmail, 'type="email"')}${inp("bs-at", "Telefone", cad.adminTel, 'inputmode="tel"')}</div>`, "Responsável pelo trabalho na empresa: recebe os links de resposta, aprova a materialidade e assina o envio dos documentos. O acesso dele ao sistema (perfil Editor) é liberado no passo 1, em Acesso ao sistema.")}
      ${ESGC.card("Equipe que responde", `${eq.length ? `<div class="tbl"><table><thead><tr><th>Nome</th><th>Área</th><th>E-mail</th><th></th></tr></thead><tbody>${eq.map((p, i) => `<tr><td>${esc(p.nome)}</td><td>${esc(AREA[p.area] || p.area)}</td><td style="font-size:12px">${esc(p.email || "")}</td><td>${ro ? "" : `<button type="button" class="btn sm ghost" data-bseqx="${i}" aria-label="Remover">×</button>`}</td></tr>`).join("")}</tbody></table></div>` : `<p class="sub" style="margin:0">Ninguém cadastrado ainda.</p>`}
        ${ro ? "" : `<div class="form" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));align-items:end"><div class="fld"><label for="bs-qn">Nome</label><input id="bs-qn"></div><div class="fld"><label>Área</label>${ESGC.sel("id=bs-qa", "E", Object.entries(AREA))}</div><div class="fld"><label for="bs-qe">E-mail</label><input id="bs-qe" type="email"></div><div><button type="button" class="btn sm" id="bs-qadd">Incluir</button></div></div>`}`, "Cada pessoa responde as perguntas da sua área, aqui ou pelo link de resposta. A resposta fica registrada com o nome de quem respondeu.")}
      ${ro ? "" : `<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" id="bs-gravar">Gravar cadastro</button><button type="button" class="btn ghost" id="bs-prox">Gravar e ir às perguntas</button></div>`}`;
    const g = id => ($(id, c)?.value ?? "").trim();
    const gravar = async () => { const uf = g("#bs-uf"), mun = g("#bs-mun"), cadN = {...(ESGC.cfg().cad || {}), nome: g("#bs-nome"), cnpj: g("#bs-cnpj"), municipio: mun, uf, site: g("#bs-site"), admin: g("#bs-an"), adminCargo: g("#bs-ac"), adminEmail: g("#bs-ae"), adminTel: g("#bs-at")};
      await ESGC.grava("esg_empresa", {cad: cadN, setor: g("#bs-setor"), receita: g("#bs-rec"), empregados: g("#bs-emp"), listada: g("#bs-list") === "1", segB3: g("#bs-seg"), ise: g("#bs-ise") === "1", porte: g("#bs-porte"), exercicio: g("#bs-ex")});
      /* modo local: o cadastro também vira o cliente contratante (nome no topo, ponto N0 no globo) */
      if (!Store.db && cadN.nome){ const ant = S.config.cliente || {}, ll = uf && CAP[uf] && (!ant.lat || ant.uf !== uf) ? {lat: CAP[uf][0], lng: CAP[uf][1]} : {};
        S.config.cliente = {...ant, nome: cadN.nome, doc: cadN.cnpj, local: [mun, uf].filter(Boolean).join("/"), uf, ...ll}; await Store.set("config", "cliente", S.config.cliente); }
      toast("Cadastro gravado"); };
    const q = (id, f) => { const x = $(id, c); if (x) x.onclick = f; };
    q("#bs-gravar", async () => { await gravar(); render(h); }); q("#bs-prox", async () => { await gravar(); parte = "perg"; render(h); });
    q("#bs-qadd", async () => { const nome = g("#bs-qn"); if (!nome){ toast("Informe o nome"); return; } const cad = ESGC.cfg().cad || {};
      await ESGC.grava("esg_empresa", {cad: {...cad, equipe: [...(cad.equipe || []), {nome, area: g("#bs-qa"), email: g("#bs-qe")}]}}); render(h); });
    $$("[data-bseqx]", c).forEach(b => b.onclick = async () => { const cad = ESGC.cfg().cad || {}, L = [...(cad.equipe || [])]; L.splice(+b.dataset.bseqx, 1); await ESGC.grava("esg_empresa", {cad: {...cad, equipe: L}}); render(h); }); }
  const AREA = {E: "Ambiental", S: "Social e pessoas", G: "Governança e jurídico", F: "Financeiro", geral: "Geral / coordenação"};
  /* capitais (latitude, longitude) para posicionar a empresa no globo pela UF */
  const CAP = {AC: [-9.97, -67.81], AL: [-9.67, -35.74], AM: [-3.12, -60.02], AP: [.03, -51.07], BA: [-12.97, -38.5], CE: [-3.73, -38.52], DF: [-15.79, -47.88], ES: [-20.32, -40.34], GO: [-16.69, -49.26],
    MA: [-2.53, -44.3], MG: [-19.92, -43.94], MS: [-20.45, -54.62], MT: [-15.6, -56.1], PA: [-1.46, -48.5], PB: [-7.12, -34.86], PE: [-8.05, -34.88], PI: [-5.09, -42.8], PR: [-25.43, -49.27],
    RJ: [-22.91, -43.17], RN: [-5.79, -35.21], RO: [-8.76, -63.9], RR: [2.82, -60.67], RS: [-30.03, -51.23], SC: [-27.6, -48.55], SE: [-10.91, -37.07], SP: [-23.55, -46.63], TO: [-10.18, -48.33]};

  /* 2 · perguntas por pilar e nível */
  function telaPerg(c, h, M, ro){ const Ls = niveis(), L = ESGC.Q.filter(([id, t]) => aplica(id) && (!filtroP || ESGC.PIL[t] === filtroP)), dis = ro ? "disabled" : "";
    const OP = [["sim", "Sim"], ["parcial", "Parcial"], ["nao", "Não"], ["na", "N/A"]];
    c.innerHTML = `${ESGC.card(`Perguntas ESG · ${M.res} de ${M.tot} respondidas (${M.pct}%)`, `<div class="prog" style="height:8px"><i style="width:${M.pct}%"></i></div>
        <div class="filters" style="flex-wrap:wrap">${[["", "Todas"], ["E", "E · Ambiental"], ["S", "S · Social"], ["G", "G · Governança"]].map(([k, l]) => `<button type="button" class="fbtn" data-bsf="${k}" aria-pressed="${k === filtroP}">${l}</button>`).join("")}</div>
        <p class="sub" style="margin:0">Níveis aplicados a esta empresa: ${Ls.map(n => `<b>${esc(NIVN[n])}</b>`).join(" · ")}. A cada resposta, a nota, o risco e as red flags das outras flags são recalculados.</p>
        ${typeof ESGC_LINK !== "undefined" && ESGC_LINK && !ro ? `<div><button type="button" class="btn sm ghost" id="bs-link">Enviar as perguntas por link</button></div>` : ""}`)}
      ${["E", "S", "G"].filter(p => !filtroP || p === filtroP).map(p => { const Lp = L.filter(([, t]) => ESGC.PIL[t] === p); if (!Lp.length) return "";
        return `<div class="card bs-pil" style="--c:${COR[p]}"><h3><span class="bs-l">${p}</span>${({E: "Ambiental", S: "Social", G: "Governança"})[p]}</h3>${Ls.map(n => { const Ln = Lp.filter(([id]) => (NIVEL[id] || "ess") === n); if (!Ln.length) return "";
          return `<div class="bs-niv">${esc(NIVN[n])}</div>${Ln.map(([id, , txt, inv]) => { const r = resp(id);
            return `<div class="bs-q"><div class="bs-qt">${esc(txt)}${inv ? ` <span class="bs-inv">“sim” é risco</span>` : ""}<small>${esc(REF[id] || "")}${r.v ? ` · ${esc(r.por || r.fonte || "")}${r.em ? " em " + dt(r.em) : ""}` : ""}</small></div>
              <div class="bs-op" role="group" aria-label="Resposta">${OP.map(([k, l]) => `<button type="button" data-bsq="${id}" data-v="${k}" aria-pressed="${r.v === k}" class="v-${k}${inv ? " inv" : ""}" ${dis}>${l}</button>`).join("")}</div>
              <input class="bs-obs" data-bsobs="${id}" placeholder="Observação ou evidência (opcional)" value="${esc(r.obs || "")}" ${dis}></div>`; }).join("")}`; }).join("")}</div>`; }).join("")}`;
    $$("[data-bsf]", c).forEach(b => b.onclick = () => { filtroP = b.dataset.bsf; render(h); });
    const salva = (id, patch) => { const A = {...(ESGC.cfg().respostas || {})}, ant = A[id] && typeof A[id] === "object" ? A[id] : A[id] != null ? {v: A[id]} : {}; A[id] = {...ant, ...patch, por: quem(), em: nowISO()}; return ESGC.grava("esg_empresa", {respostas: A}); };
    $$("[data-bsq]", c).forEach(b => b.onclick = async () => { const y = window.scrollY; await salva(b.dataset.bsq, {v: b.getAttribute("aria-pressed") === "true" ? "" : b.dataset.v}); render(h); window.scrollTo(0, y); });
    $$("[data-bsobs]", c).forEach(i => i.onchange = () => salva(i.dataset.bsobs, {obs: i.value.trim()}));
    const lk = $("#bs-link", c); if (lk) lk.onclick = () => ESGC_LINK.novo({tipo: "diag"}); }

  /* 3 · documentos */
  /* anexa arquivos a um documento da lista, guarda todos os anexos e roda a análise automática (financeiros: leitura do balancete) */
  const arqsDe = it => it.arqs || (it.url || it.nome ? String(it.nome || "").split(", ").filter(Boolean).map((n, i, L) => ({nome: n, url: i === L.length - 1 ? it.url || "" : ""})) : []);
  async function anexar(id, fs, onProg){ const x = ESGC_DOCS.LISTA.find(d => d.id === id), ant = ESGC_DOCS.item(id), arqs = arqsDe(ant); let grandes = 0, fin = null;
    if (x && x.fin && typeof ESGC_FIN !== "undefined" && ESGC_FIN){ onProg && onProg("Lendo a demonstração financeira…"); const r = await ESGC_FIN.importar(fs).catch(() => ({ok: false}));
      if (!r || !r.ok){ toast(`Não foi possível ler ${fs[0].name} como demonstração financeira`); return {ok: false}; }
      fs.forEach(f => arqs.push({nome: f.name, em: nowISO(), tam: f.size, fin: true})); fin = {em: nowISO(), via: "leitura financeira", aplicados: fs.length, fin: true};
      await ESGC_DOCS.salva(id, {st: "rec", arqs, nome: arqs.map(a => a.nome).join(", "), analise: fin}); return {ok: true, n: fs.length, analise: fin}; }
    for (const f of fs){ let url = ""; if (!Store.db && f.size > 1.5e6) grandes++; else { try{ url = (await Store.upload(f, {nome: f.name, natureza: "esg"})).url; }catch(e){} } arqs.push({nome: f.name, url, em: nowISO(), tam: f.size}); }
    await ESGC_DOCS.salva(id, {st: "rec", arqs, nome: arqs.map(a => a.nome).join(", "), url: (arqs.filter(a => a.url).pop() || {}).url || ""});
    let an = null; if (window.ESGC_IA){ onProg && onProg("Analisando e distribuindo as informações…"); try{ an = await ESGC_IA.analisarEDistribuir(id, fs); await ESGC_DOCS.salva(id, {analise: an}); }catch(e){ an = null; } }
    return {ok: true, n: fs.length, grandes, analise: an}; }
  const resumoAn = a => !a ? "" : a.fin ? `Lido pelo Financeiro e valuation em ${new Date(a.em).toLocaleDateString("pt-BR")}` : `Analisado (${a.via}) em ${new Date(a.em).toLocaleDateString("pt-BR")}: ${a.aplicados ? `${a.respostas} resposta(s), ${a.indicadores} indicador(es)${a.imovel ? ", dados do imóvel" : ""} aplicados` : "nada novo a aplicar"}${a.conflitos ? ` · ${a.conflitos} para revisar` : ""}${(a.alertas || []).length ? ` · ${a.alertas.length} alerta(s)` : ""}${(a.semTexto || []).length ? " · sem texto legível (precisa de OCR)" : ""}`;

  function telaDocs(c, h, M, ro){ const L = ESGC_DOCS ? ESGC_DOCS.lista() : [], pr = ESGC_DOCS ? ESGC_DOCS.progresso() : {n: 0, ok: 0, pct: 0, obrPend: 0}, st = id => ESGC_DOCS.item(id).st;
    const obr = L.filter(x => x.obr), outros = L.filter(x => !x.obr);
    const linha = x => { const it = ESGC_DOCS.item(x.id), s = it.st, ok = s === "rec", na = s === "na", A = arqsDe(it), an = it.analise;
      return `<li class="${ok ? "ok" : na ? "na" : ""}"><i>${ok ? "✓" : na ? "–" : "○"}</i><span class="bs-dl">${esc(x.nome)}<small>${esc(x.uso)}</small>
        ${A.length ? `<span class="bs-ax">${A.map((a, k) => `<span class="bs-a">${a.url ? `<a href="${esc(a.url)}" download="${esc(a.nome)}" target="_blank" rel="noopener">📎 ${esc(a.nome)}</a>` : `📎 ${esc(a.nome)}${a.fin ? " (lido)" : ""}`}${ro ? "" : `<button type="button" data-bsrm="${x.id}" data-k="${k}" aria-label="Remover anexo">×</button>`}</span>`).join("")}</span>` : ""}
        ${an ? `<em class="bs-an2 ${(an.alertas || []).length ? "al" : ""}">${esc(resumoAn(an))}${an.conflitos || (an.alertas || []).length ? ` <button type="button" class="bs-rev" data-bsrev="1">Revisar</button>` : ""}</em>` : ""}
        ${ro ? "" : `<span class="bs-acts"><label class="bs-anx">${A.length ? "+ Anexar outro" : "Anexar"}<input type="file" data-bsanx="${x.id}" multiple hidden></label>${!ok && !na ? `<button type="button" class="bs-na" data-bsna="${x.id}">Não se aplica</button>` : ""}</span>`}</span></li>`; };
    c.innerHTML = `${ro ? "" : ESGC.card("Importar documentos", `<label class="bs-drop" id="bs-drop"><input type="file" id="bs-files" multiple hidden><b>Arraste os arquivos aqui ou toque para escolher</b><span>Vários de uma vez (PDF, Excel, CSV, SPED, imagens, KML). O sistema identifica cada documento pelo nome e, nos arquivos de texto e SPED, pelo conteúdo.</span></label>
        ${FILA.length ? `<div class="bs-fila">${FILA.map((f, i) => `<div class="bs-arq"><div class="bs-an"><b>${esc(f.file.name)}</b><small>${(f.file.size / 1024).toFixed(0)} KB · identificado por ${esc(f.pq)}</small></div>
          ${ESGC.sel(`data-bsfid="${i}" aria-label="Tipo de documento"`, f.id, [["", "— escolha o tipo —"], ...(ESGC_DOCS ? ESGC_DOCS.LISTA : []).map(x => [x.id, `${x.area}: ${nomeDoc(x.id)}`])])}<span class="pill ${f.conf === "alta" ? "r-baixo" : f.conf === "média" ? "r-medio" : "r-alto"}">${f.conf}</span><button type="button" class="btn sm ghost" data-bsfx="${i}" aria-label="Tirar da lista">×</button></div>`).join("")}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" id="bs-imp">Importar ${FILA.length} documento(s)</button><button type="button" class="btn ghost" id="bs-limpa">Limpar lista</button></div>` : ""}`)}
      ${ESGC.card(`Documentos necessários · ${pr.ok} de ${pr.n} (${pr.pct}%)${pr.obrPend ? ` · <span style="color:var(--warn)">${pr.obrPend} obrigatório(s) pendente(s)</span>` : ""}`, `<div class="prog" style="height:8px"><i style="width:${pr.pct}%"></i></div>
        <div class="bs-niv">Obrigatórios</div><ul class="bs-docs">${obr.map(linha).join("")}</ul><details><summary class="bs-niv" style="cursor:pointer">Complementares (${outros.filter(x => st(x.id) === "rec").length} de ${outros.length} recebidos)</summary><ul class="bs-docs">${outros.map(linha).join("")}</ul></details>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm" id="bs-docab">Lista completa (situação, links, PDF para a empresa)</button>${window.ESGC_IA ? `<button type="button" class="btn sm primary" id="bs-ia">${ESGC_IA.pendentes().length ? `Ler os ${ESGC_IA.pendentes().length} importado(s) com a IA` : "Leitura pela IA"}</button>` : ""}</div>`, "Financeiros (balancete, balanço e DRE, ECD, ECF) vão direto para a leitura automática do Financeiro e valuation, na flag G.")}`;
    const fi = $("#bs-files", c), drop = $("#bs-drop", c);
    const add = async fs => { for (const f of fs){ const r = await identificar(f); FILA.push({file: f, ...r}); } render(h); };
    if (fi) fi.onchange = () => add([...fi.files]);
    if (drop){ drop.ondragover = ev => { ev.preventDefault(); drop.classList.add("on"); }; drop.ondragleave = () => drop.classList.remove("on"); drop.ondrop = ev => { ev.preventDefault(); drop.classList.remove("on"); add([...ev.dataTransfer.files]); }; }
    $$("[data-bsfid]", c).forEach(s => s.onchange = () => { const f = FILA[+s.dataset.bsfid]; f.id = s.value; f.conf = s.value ? "alta" : "baixa"; f.pq = s.value ? "escolha da equipe" : f.pq; render(h); });
    $$("[data-bsfx]", c).forEach(b => b.onclick = () => { FILA.splice(+b.dataset.bsfx, 1); render(h); });
    const q = (id, f) => { const x = $(id, c); if (x) x.onclick = f; };
    q("#bs-limpa", () => { FILA = []; render(h); });
    q("#bs-docab", () => ESGC.ir("documentos")); q("#bs-ia", () => ESGC.ir("ia_docs"));
    $$("[data-bsanx]", c).forEach(inp => inp.onchange = async () => { const fs = [...inp.files]; if (!fs.length) return; const lab = inp.parentElement; lab.textContent = "Anexando…";
      const r = await anexar(inp.dataset.bsanx, fs, t => { lab.textContent = t; }); if (r.ok) toast(r.analise && !r.analise.fin ? `Documento anexado e analisado: ${r.analise.aplicados} informação(ões) distribuída(s)` : "Documento anexado"); render(h); });
    $$("[data-bsrm]", c).forEach(b => b.onclick = async () => { if (!confirm("Remover este anexo?")) return; const id = b.dataset.bsrm, it = ESGC_DOCS.item(id), A = arqsDe(it); A.splice(+b.dataset.k, 1);
      await ESGC_DOCS.salva(id, {arqs: A, nome: A.map(a => a.nome).join(", "), url: (A.filter(a => a.url).pop() || {}).url || "", st: A.length ? "rec" : "pend"}); render(h); });
    $$("[data-bsna]", c).forEach(b => b.onclick = async () => { await ESGC_DOCS.salva(b.dataset.bsna, {st: "na"}); render(h); });
    $$("[data-bsrev]", c).forEach(b => b.onclick = () => ESGC.ir("ia_docs"));
    q("#bs-imp", async () => { const sem = FILA.filter(f => !f.id); if (sem.length){ toast(`Escolha o tipo de ${sem.length} arquivo(s) antes de importar`); return; }
      const b = $("#bs-imp", c); b.disabled = true; b.textContent = "Importando…"; let n = 0, grandes = 0, dist = 0; const por = {};
      FILA.forEach(f => (por[f.id] = por[f.id] || []).push(f.file));
      for (const [id, fs] of Object.entries(por)){ const r = await anexar(id, fs, t => { b.textContent = t; }); if (r.ok){ n += r.n; grandes += r.grandes || 0; dist += (r.analise && !r.analise.fin ? r.analise.aplicados : 0); } }
      FILA = []; toast(`${n} documento(s) importado(s) e analisado(s)${dist ? `: ${dist} informação(ões) distribuída(s)` : ""}${grandes ? ` · ${grandes} acima de 1,5 MB guardado(s) só pelo nome no modo local` : ""}`); render(h); }); }

  /* 4 · matriz de pontuação e de risco + o que já foi gerado nas outras flags */
  function telaMat(c, h, M){ const a = M.a, cel = v => v == null ? `<td class="bs-c" style="color:var(--muted)">—</td>` : `<td class="bs-c" style="background:color-mix(in srgb,${ESGC.corN(v.nota)} ${v.nota == null ? 0 : 22}%,transparent)"><b style="color:${ESGC.corN(v.nota)}">${ESGC.n0(v.nota)}</b><small>${v.n}/${v.tot}</small></td>`;
    const prog = typeof ESGC_COL !== "undefined" && ESGC_COL ? ESGC_COL.progresso() : null, mat = a.M.filter(t => t.material), fin = typeof ESGC_FIN !== "undefined" && ESGC_FIN ? ESGC_FIN.valuation() : null;
    const ir = (f, l) => `<button type="button" class="btn sm ghost" data-bsir="${f}">${l} ›</button>`;
    c.innerHTML = `${ESGC.card("Matriz de pontuação por pilar e nível da B3", `<div class="tbl"><table class="bs-m"><thead><tr><th>Pilar</th>${M.Ls.map(n => `<th>${esc(NIVN[n])}</th>`).join("")}<th>Nota</th><th>Risco</th></tr></thead><tbody>${M.R.map(r => `<tr><td><b style="color:${COR[r.p]}">${r.p}</b> ${({E: "Ambiental", S: "Social", G: "Governança"})[r.p]}</td>${M.Ls.map(n => cel(r.cel[n])).join("")}<td class="bs-c"><b style="color:${ESGC.corN(r.nota)};font-size:16px">${ESGC.n0(r.nota)}</b><small>${r.resp}/${r.tot}</small></td><td><span class="pill" style="color:${RISCO[r.risco][1]};border-color:${RISCO[r.risco][1]}">${RISCO[r.risco][0]}</span>${r.alt || r.med ? `<small style="display:block;color:var(--muted)">${r.alt} alta(s) · ${r.med} média(s)</small>` : ""}</td></tr>`).join("")}</tbody></table></div>`,
        "Nota de 0 a 100 (sim = 1, parcial = 0,5, não = 0; invertida quando “sim” é risco). Risco alto: red flag alta no pilar ou nota abaixo de 50; médio: red flag média ou nota abaixo de 75.")}
      ${ESGC.card("Matriz de risco (red flags geradas)", a.flags.length ? `<div class="bs-heat">${["alto", "medio"].map(l => ["E", "S", "G"].map(p => { const F = a.flags.filter(f => (l === "alto") === (f.lvl === "alto") && pilarDe(f) === p);
          return `<div class="bs-h bs-h-${l}"><b>${p} · ${l === "alto" ? "alta" : "média"}</b><span class="n">${F.length}</span>${F.slice(0, 2).map(f => `<small>${esc(f.txt)}</small>`).join("")}</div>`; }).join("")).join("")}</div>` : `<p class="sub" style="margin:0">Nenhuma red flag até aqui.</p>`)}
      ${ESGC.card("O que a base já gerou nas outras flags", `<div class="bs-ger">
        <div><b style="color:${COR.E}">E · Ambiental</b><span>Nota ${ESGC.n0(a.p.E)} · ${a.flags.filter(f => pilarDe(f) === "E").length} red flag(s)${window.ESGC_GHG ? ` · inventário GEE ${ESGC_GHG.total().temDados ? "com dados" : "pendente"}` : ""}</span>${ir("E", "Ambiental")}</div>
        <div><b style="color:${COR.S}">S · Social</b><span>Nota ${ESGC.n0(a.p.S)} · ${a.flags.filter(f => pilarDe(f) === "S").length} red flag(s)</span>${ir("S", "Social")}</div>
        <div><b style="color:${COR.G}">G · Governança</b><span>Nota ${ESGC.n0(a.p.G)} · ${a.flags.filter(f => pilarDe(f) === "G").length} red flag(s) · valuation ${fin && !fin.erro ? "calculado" : "aguarda balancete"}</span>${ir("G", "Governança")}</div>
        <div><b style="color:#3DDC97">Materialidade</b><span>${mat.length} tema(s) material(is) sugerido(s)${window.ESGC_MAT ? (ESGC_MAT.validada() ? " · validada" : " · falta validar") : ""}</span>${ir("mat", "Materialidade")}</div>
        <div><b style="color:#D4A72C">Relatórios</b><span>${prog ? `Requisitos ${prog.ok} de ${prog.n} (${prog.pct}%)` : ""} · nota consolidada ${ESGC.n0(a.cons)}${a.teto ? " (limitada a 59 por red flag alta)" : ""}</span>${ir("rel", "Relatórios")}</div></div>`)}`;
    $$("[data-bsir]", c).forEach(b => b.onclick = () => { ESGC.irFlag(b.dataset.bsir); const n = document.querySelector(`nav.tabs [data-esgnav="${b.dataset.bsir}"]`); if (n) n.setAttribute("aria-current", "page"); }); }

  const st = document.createElement("style");
  st.textContent = `.bs-steps{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none}.bs-steps::-webkit-scrollbar{display:none}
    .bs-steps button{flex:none;font:inherit;font-size:13px;font-weight:700;color:var(--muted);background:transparent;border:1px solid var(--line);border-radius:99px;padding:7px 13px;cursor:pointer;display:flex;align-items:center;gap:7px}
    .bs-steps button i{width:8px;height:8px;border-radius:50%}.bs-steps button[aria-selected="true"]{color:var(--fog);border-color:#D4A72C;background:rgba(212,167,44,.12)}
    .bs-resumo{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.bs-resumo div{border:1px solid var(--line);border-top:3px solid var(--c);border-radius:10px;padding:8px 10px;display:flex;flex-direction:column}
    .bs-resumo b{color:var(--c);font-size:12px;letter-spacing:.08em}.bs-resumo .n{font-size:22px;font-weight:800}.bs-resumo .r{font-size:11px}
    .bs-pil h3{display:flex;align-items:center;gap:8px}.bs-l{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;border:2px solid var(--c);color:var(--c);font-size:13px}
    .bs-niv{font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#D4A72C;margin:6px 0 2px}
    .bs-q{display:grid;grid-template-columns:1fr auto;gap:6px 12px;padding:9px 0;border-top:1px solid var(--line);align-items:center}
    .bs-qt{font-size:14px}.bs-qt small{display:block;font-size:11px;color:var(--muted);margin-top:2px}.bs-inv{font-size:10.5px;color:var(--warn);white-space:nowrap}
    .bs-op{display:flex;gap:4px}.bs-op button{font:inherit;font-size:12px;font-weight:700;padding:6px 10px;border-radius:8px;border:1px solid var(--line);background:transparent;color:var(--muted);cursor:pointer}
    .bs-op button[aria-pressed="true"].v-sim:not(.inv),.bs-op button[aria-pressed="true"].v-nao.inv{background:rgba(54,211,153,.16);border-color:var(--ok);color:var(--ok)}
    .bs-op button[aria-pressed="true"].v-nao:not(.inv),.bs-op button[aria-pressed="true"].v-sim.inv{background:rgba(255,107,107,.14);border-color:var(--bad);color:var(--bad)}
    .bs-op button[aria-pressed="true"].v-parcial{background:rgba(242,179,61,.14);border-color:var(--warn);color:var(--warn)}.bs-op button[aria-pressed="true"].v-na{background:rgba(147,163,188,.14);color:var(--fog)}
    .bs-obs{grid-column:1/-1;font:inherit;font-size:12.5px;background:transparent;color:inherit;border:1px dashed var(--line);border-radius:8px;padding:5px 8px}
    .bs-drop{display:flex;flex-direction:column;gap:4px;align-items:center;text-align:center;border:2px dashed rgba(212,167,44,.6);border-radius:14px;padding:22px 14px;cursor:pointer;background:rgba(212,167,44,.05)}.bs-drop.on{background:rgba(212,167,44,.16)}.bs-drop span{font-size:12.5px;color:var(--muted)}
    .bs-docs{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:4px 14px}.bs-docs li{display:flex;gap:8px;font-size:13px;padding:4px 0}.bs-docs li i{font-style:normal;color:var(--warn);font-weight:800;width:14px}
    .bs-docs li.ok i{color:var(--ok)}.bs-docs li.na{opacity:.6}.bs-docs small{display:block;font-size:11px;color:var(--muted)}
    .bs-fila{display:flex;flex-direction:column;gap:6px}.bs-arq{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) auto auto;gap:6px 10px;align-items:center;padding:8px 0;border-top:1px solid var(--line)}
    .bs-an b{display:block;font-size:13px;font-weight:600;word-break:break-all}.bs-an small{font-size:11px;color:var(--muted)}.bs-arq select{min-width:0;width:100%}
    .ct-lista{display:flex;flex-direction:column}.ct-c{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:10px 0;border-top:1px solid var(--line);flex-wrap:wrap}
    .ct-q{display:flex;flex-direction:column;gap:1px;min-width:0}.ct-q span{font-size:12.5px;color:#D4A72C;font-weight:700}.ct-q small{font-size:11.5px;color:var(--muted)}.ct-q .ct-ok{color:var(--ok)}.ct-q .ct-pend{color:var(--warn)}
    .ct-b{display:flex;gap:6px;flex-wrap:wrap}.ct-wa{background:#1FA855!important;border-color:#1FA855!important;color:#fff!important}
    .bs-docs li{align-items:flex-start}.bs-dl{display:flex;flex-direction:column;gap:3px;min-width:0}.bs-ax{display:flex;flex-wrap:wrap;gap:4px;margin-top:2px}.bs-a{display:inline-flex;align-items:center;gap:4px;font-size:11.5px;background:rgba(61,220,151,.10);border:1px solid rgba(61,220,151,.35);border-radius:99px;padding:2px 8px;max-width:100%;overflow:hidden}
    .bs-a a{color:var(--fog);text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:220px}.bs-a button{background:none;border:0;color:var(--muted);cursor:pointer;font-size:14px;padding:0 2px}
    .bs-an2{font-style:normal;font-size:11.5px;color:var(--ok)}.bs-an2.al{color:var(--warn)}.bs-rev{font:inherit;font-size:11px;background:none;border:1px solid currentColor;color:inherit;border-radius:99px;padding:0 7px;cursor:pointer}
    .bs-acts{display:flex;gap:6px;flex-wrap:wrap;margin-top:3px}.bs-anx,.bs-na{font:inherit;font-size:11.5px;font-weight:700;cursor:pointer;border-radius:99px;padding:3px 10px;border:1px solid #D4A72C;color:#D4A72C;background:rgba(212,167,44,.08)}.bs-na{border-color:var(--line-2);color:var(--muted);background:none}
    .bs-m td,.bs-m th{text-align:center}.bs-m td:first-child,.bs-m th:first-child{text-align:left}.bs-c b{display:block}.bs-c small{font-size:10.5px;color:var(--muted)}
    .bs-heat{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.bs-h{border-radius:10px;padding:8px;display:flex;flex-direction:column;gap:2px;border:1px solid var(--line)}.bs-h .n{font-size:20px;font-weight:800}.bs-h small{font-size:11px;color:var(--muted)}
    .bs-h-alto{background:rgba(255,107,107,.08)}.bs-h-alto .n{color:var(--bad)}.bs-h-medio{background:rgba(242,179,61,.07)}.bs-h-medio .n{color:var(--warn)}
    .bs-ger{display:flex;flex-direction:column;gap:2px}.bs-ger div{display:grid;grid-template-columns:150px 1fr auto;gap:10px;align-items:center;padding:8px 0;border-top:1px solid var(--line);font-size:13px}
    @media (max-width:640px){.bs-steps{display:grid;grid-template-columns:1fr 1fr}.bs-steps button:first-child{grid-column:1/-1}.bs-steps button{justify-content:center;padding:7px 6px;font-size:12px}.bs-arq{grid-template-columns:minmax(0,1fr) auto auto}.bs-an{grid-column:1/-1}.bs-q{grid-template-columns:1fr}.bs-op button{flex:1;padding:8px 0}.bs-resumo{gap:5px}.bs-resumo div{padding:6px 7px}.bs-resumo .n{font-size:18px}.bs-ger div{grid-template-columns:1fr auto}.bs-ger span{grid-column:1/-1;grid-row:2}.bs-heat small{display:none}}`;
  document.head.appendChild(st);
  ESGC.aba({id: "base", nome: "Base inicial", ordem: .5, render});
  return {NOVAS, NIV, NIVEL, REF, niveis, aplica, matriz, identificar, ir: p => { parte = p; }};
})();
window.ESGC_BASE = ESGC_BASE;
