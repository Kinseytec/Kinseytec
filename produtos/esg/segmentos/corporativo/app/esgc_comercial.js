/* ================= COMERCIAL E ENTREGÁVEIS: PROPOSTA, LEADS, SELO, RELATÓRIO WEB E PACOTE DO AUDITOR =================
   Flag Base: Proposta comercial (escopo, entregáveis, cronograma e honorários a partir do cadastro, em PDF e Word, com a
   tabela de honorários da Kinsey editável) e Leads do diagnóstico expresso (página pública diagnostico.html do site, que
   dá uma nota preliminar ao visitante e grava o contato pela função leadESG).
   Flag Relatórios: Selo de maturidade ESG (Bronze, Prata, Ouro, com critérios objetivos, código de verificação, selo em
   SVG e certificado em PDF), Relatório web (página HTML interativa e independente para o site do cliente) e Pacote do
   auditor (ZIP com trilha de auditoria das respostas, red flags e plano, materialidade, GEE, documentos e o índice). */
const ESGC_COM = (() => {
  if (!ESGC) return null;
  const dE = () => ESGC.cfg(), hoje = () => new Date().toISOString().slice(0, 10), num = v => { const t = String(v ?? "").trim(); if (!t) return null; const n = parseFloat(t.replace(/\./g, "").replace(",", ".")); return isFinite(n) ? n : null; };
  const rs = v => v == null || !isFinite(v) ? "a definir" : "R$ " + fmt(Math.round(v)), nomeArq = t => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w]+/g, "_").slice(0, 40);

  /* ---------- tabela de honorários (EXEMPLO até a Kinsey definir) ---------- */
  const SERV = [["diag", "Diagnóstico ESG expresso", "Base inicial, perguntas por nível da B3, leitura de documentos, matriz de pontuação e risco, red flags e plano de ação", 4, "fixo"],
    ["rel", "Relatório de sustentabilidade", "Materialidade dupla, inventário de GEE, textos dos temas materiais, índices e relatório pelo padrão do porte (VSME, GRI, IFRS S1/S2)", 10, "fixo"],
    ["cad", "Diligência da cadeia de fornecedores", "Campanha de questionários, investigação, listas oficiais, satélite e nota ESG de cada fornecedor", 8, "fixo"],
    ["mon", "Monitoramento contínuo (mensal)", "Listas oficiais, cadeia, áreas, plano de ação, notícias e resumo mensal", 0, "mensal"],
    ["carb", "Pré-viabilidade de crédito de carbono", "Mapa da área (INPE), elegibilidade, potencial, viabilidade, dossiê e minuta de cessão", 5, "fixo"],
    ["val", "Valuation e viabilidade econômica", "Análise de 3 exercícios, fluxo de caixa descontado, múltiplos da B3 e relatório em PDF e PowerPoint", 4, "fixo"],
    ["exp", "Módulo exportador (EUDR e CBAM)", "Due diligence de desmatamento das origens e emissões incorporadas dos produtos exportados", 5, "fixo"]];
  const PRECO_EX = {diag: [15000, 45000], rel: [35000, 120000], cad: [20000, 60000], mon: [2500, 9000], carb: [25000, 40000], val: [18000, 45000], exp: [20000, 50000]};
  const tabela = () => { const T = dE().honorarios || {}; return Object.fromEntries(SERV.map(([k]) => [k, {pme: num(T[k]?.pme) ?? PRECO_EX[k][0], grande: num(T[k]?.grande) ?? PRECO_EX[k][1], exemplo: !T[k]}])); };
  function proposta(){ const e = dE(), op = ESGC.opcoes(), P = e.proposta || {}, sel = P.serv || ["diag", "rel"], T = tabela(), nf = (S.suppliers || []).length;
    const fator = 1 + (nf > 200 ? .6 : nf > 50 ? .3 : 0) + (op.listada ? .2 : 0);
    const L = SERV.filter(([k]) => sel.includes(k)).map(([k, n, ent, sem, tipo]) => { const base = T[k][op.porte], v = k === "cad" || k === "mon" ? base * fator : base; return {k, n, ent, sem, tipo, v, exemplo: T[k].exemplo}; });
    const fixo = L.filter(x => x.tipo === "fixo").reduce((a, x) => a + x.v, 0), mensal = L.filter(x => x.tipo === "mensal").reduce((a, x) => a + x.v, 0);
    const desc = (num(P.desc) || 0) / 100; return {L, fixo: fixo * (1 - desc), mensal, desc, fator, nf, op, semanas: Math.max(...L.map(x => x.sem), 0), exemplo: L.some(x => x.exemplo), P}; }
  function telaProposta(h){ const R = proposta(), T = tabela(), e = dE(), ct = e.contratante || {}, cad = e.cad || {}, ro = ESGC.ro();
    h.innerHTML = `${ESGC.card("Proposta comercial", `<p style="margin:0">Escopo, entregáveis, cronograma e honorários calculados a partir do cadastro (porte ${R.op.porte === "pme" ? "pequena e média" : "grande e listada"}${R.op.listada ? ", listada" : ""}, ${R.nf} fornecedor(es)).</p>
        <div class="pr-serv">${SERV.map(([k, n, ent, , tipo]) => `<label class="pr-s"><input type="checkbox" data-prs="${k}" ${R.P.serv ? (R.P.serv.includes(k) ? "checked" : "") : ["diag", "rel"].includes(k) ? "checked" : ""} ${ro ? "disabled" : ""}><span><b>${esc(n)}</b><small>${esc(ent)}</small></span><em>${rs(T[k][R.op.porte])}${tipo === "mensal" ? "/mês" : ""}</em></label>`).join("")}</div>
        <div class="form" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))"><div class="fld"><label>Desconto (%)</label><input id="pr-desc" value="${esc(R.P.desc || "")}" inputmode="decimal" ${ro ? "disabled" : ""}></div><div class="fld"><label>Validade (dias)</label><input id="pr-val" value="${esc(R.P.validade || "30")}" inputmode="numeric" ${ro ? "disabled" : ""}></div><div class="fld"><label>Pagamento</label><input id="pr-pag" value="${esc(R.P.pagamento || "50% na assinatura e 50% na entrega")}" ${ro ? "disabled" : ""}></div></div>
        <div class="cb-topo"><div><b>${rs(R.fixo)}</b><span>honorários fixos${R.desc ? ` (com ${fmt(R.desc * 100)}% de desconto)` : ""}</span></div><div><b>${R.mensal ? rs(R.mensal) + "/mês" : "—"}</b><span>monitoramento</span></div><div><b>${R.semanas} semanas</b><span>prazo estimado</span></div><div><b>${esc(ct.nome || cad.nome || CLI().nome)}</b><span>contratante</span></div></div>
        ${R.exemplo ? `<p style="margin:0;color:var(--warn)">Valores de EXEMPLO: defina a tabela de honorários da Kinsey abaixo antes de enviar.</p>` : ""}
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm primary" id="pr-pdf">Proposta em PDF</button><button type="button" class="btn sm" id="pr-doc">Proposta em Word</button></div>`, "Diligência da cadeia e monitoramento: +30% acima de 50 fornecedores, +60% acima de 200; +20% para listadas.")}
      ${ESGC.card("Tabela de honorários da Kinsey", `<div class="tbl"><table><thead><tr><th>Serviço</th><th>Pequenas e médias (R$)</th><th>Grandes e listadas (R$)</th></tr></thead><tbody>${SERV.map(([k, n, , , tipo]) => `<tr><td>${esc(n)}${tipo === "mensal" ? " (por mês)" : ""}${T[k].exemplo ? ` <span class="pill r-medio" style="font-size:10px">exemplo</span>` : ""}</td><td><input data-prh="${k}" data-p="pme" value="${esc((e.honorarios || {})[k]?.pme || "")}" placeholder="${fmt(PRECO_EX[k][0])}" inputmode="decimal" style="width:110px" ${ro ? "disabled" : ""}></td><td><input data-prh="${k}" data-p="grande" value="${esc((e.honorarios || {})[k]?.grande || "")}" placeholder="${fmt(PRECO_EX[k][1])}" inputmode="decimal" style="width:110px" ${ro ? "disabled" : ""}></td></tr>`).join("")}</tbody></table></div>`, "Em branco = valor de exemplo (cinza). A tabela fica com este cliente; copie para os próximos.")}`;
    const salva = patch => ESGC.grava("esg_empresa", {proposta: {...(dE().proposta || {}), ...patch}}).then(() => telaProposta(h));
    $$("[data-prs]", h).forEach(c => c.onchange = () => salva({serv: $$("[data-prs]", h).filter(x => x.checked).map(x => x.dataset.prs)}));
    [["#pr-desc", "desc"], ["#pr-val", "validade"], ["#pr-pag", "pagamento"]].forEach(([id, k]) => { const x = $(id, h); if (x) x.onchange = () => salva({[k]: x.value.trim()}); });
    $$("[data-prh]", h).forEach(i => i.onchange = () => { const H = {...(dE().honorarios || {})}; H[i.dataset.prh] = {...(H[i.dataset.prh] || {}), [i.dataset.p]: i.value.trim()}; ESGC.grava("esg_empresa", {honorarios: H}).then(() => telaProposta(h)); });
    const q = (id, f) => { const x = $(id, h); if (x) x.onclick = f; }; q("#pr-pdf", () => propostaPdf(proposta())); q("#pr-doc", () => propostaDoc(proposta())); }
  function textoProposta(R){ const e = dE(), ct = e.contratante || {}, cad = e.cad || {}, cli = cad.nome || CLI().nome;
    return {cli, ct: ct.nome || cli, intro: `A Kinsey BR apresenta a ${ct.nome || cli} proposta de serviços de ESG e sustentabilidade para ${cli}${R.op.listada ? ", companhia listada na B3" : ""}, com o sistema KinseyTec – ESG e Sustentabilidade, que automatiza a coleta, a análise e os relatórios, e a equipe de consultores da Kinsey.`,
      cond: [`Honorários fixos: ${rs(R.fixo)}${R.mensal ? `; monitoramento: ${rs(R.mensal)} por mês (mínimo de 12 meses)` : ""}.`, `Pagamento: ${R.P.pagamento || "50% na assinatura e 50% na entrega"}.`, `Prazo estimado: ${R.semanas} semanas a partir do recebimento dos documentos.`, `Validade da proposta: ${R.P.validade || 30} dias (${new Date(Date.now() + (+R.P.validade || 30) * 864e5).toLocaleDateString("pt-BR")}).`, "Despesas de viagem, traduções, taxas de certificadoras, registros e asseguração por auditor independente não estão incluídas.", "Confidencialidade e tratamento de dados conforme a LGPD."]}; }
  function propostaPdf(R){ const t = textoProposta(R), P = KTPdf(), NAVY = [1, 31, 75], VERDE = [46, 158, 91], OURO = [212, 167, 44];
    P.page(); P.rect(0, 0, P.W, 120, NAVY); P.rect(0, 120, P.W, 4, OURO); P.text(P.M, 46, "Proposta de serviços · ESG e sustentabilidade", 18, true, [255, 255, 255]); P.text(P.M, 70, t.cli, 13, false, [200, 225, 210]); P.text(P.M, 92, `Kinsey BR · ${new Date().toLocaleDateString("pt-BR")}`, 10, false, [200, 210, 225]); P.y = 144;
    P.para(t.intro, {size: 10}); if (R.exemplo) P.para("RASCUNHO: valores de exemplo, a confirmar.", {size: 9, color: [170, 60, 40], bold: true});
    P.h2("Escopo e entregáveis"); P.table([{t: "Serviço", w: .3}, {t: "Entregáveis", w: .5}, {t: "Honorários", w: .2}], R.L.map(x => [{t: x.n, b: true}, x.ent, rs(x.v) + (x.tipo === "mensal" ? "/mês" : "")]), {size: 8.5});
    P.h2("Como trabalhamos"); ["1. Contratante e convites: cadastro e acesso dos consultores e da equipe da empresa.", "2. Base inicial: cadastro, perguntas por nível da B3 e importação dos documentos (a IA lê e propõe as respostas, com evidência).", "3. Análise: matriz de pontuação e risco, materialidade dupla, cadeia, red flags e plano de ação.", "4. Entrega: relatórios, apresentação à administração e, quando contratado, monitoramento mensal."].forEach(x => P.para(x, {size: 9.5}));
    P.h2("Condições"); t.cond.forEach(x => P.para("• " + x, {size: 9.5}));
    P.para("Kinsey BR · KinseyTec – ESG e Sustentabilidade", {size: 8.5, color: VERDE});
    rptSave(P.out("Proposta ESG", `${t.cli} · proposta de serviços`, false), `Kinsey_Proposta_ESG_${nomeArq(t.cli)}_${hoje()}.pdf`, "application/pdf").then(() => toast("Proposta gerada")).catch(() => {}); }
  function propostaDoc(R){ if (!window.ESGC_CARB2){ toast("Gerador de Word indisponível"); return; } const t = textoProposta(R);
    const L = [["PROPOSTA DE SERVIÇOS · ESG E SUSTENTABILIDADE", "t"], [`${t.cli} · ${new Date().toLocaleDateString("pt-BR")}`], [t.intro], ...(R.exemplo ? [["RASCUNHO: valores de exemplo, a confirmar."]] : []), ["Escopo e entregáveis", "h"], ...R.L.map(x => [`${x.n} — ${x.ent}. Honorários: ${rs(x.v)}${x.tipo === "mensal" ? " por mês" : ""}.`]), ["Condições", "h"], ...t.cond.map(x => [x]), ["Kinsey BR · KinseyTec – ESG e Sustentabilidade"]];
    rptSave(ESGC_CARB2.docx(L), `Kinsey_Proposta_ESG_${nomeArq(t.cli)}_${hoje()}.docx`, "application/vnd.openxmlformats-officedocument.wordprocessingml.document").then(() => toast("Proposta gerada")).catch(() => {}); }

  /* ---------- leads do diagnóstico expresso ---------- */
  async function telaLeads(h){ const link = /^https?:/.test(location.protocol) ? location.origin + "/diagnostico.html" : "";
    h.innerHTML = ESGC.card("Diagnóstico ESG expresso (página pública)", `<p style="margin:0">Página do site em que qualquer empresa responde 14 perguntas e recebe na hora uma nota ESG preliminar, os principais riscos e o convite para o diagnóstico completo. O contato fica registrado aqui como lead.</p>
      ${link ? `<p style="margin:0">Link para divulgar (site, LinkedIn, e-mail): <b class="mono" style="user-select:all">${esc(link)}</b></p>` : `<p class="sub" style="margin:0">A página fica em <b>/diagnostico.html</b> do site publicado no Firebase.</p>`}<div id="ld-l"><p class="sub" style="margin:0">${Store.db ? "Carregando leads…" : "Os leads aparecem aqui no sistema publicado (Firebase)."}</p></div>`);
    if (!Store.db || !window.firebase?.app) return;
    try{ const r = await firebase.app().functions("southamerica-east1").httpsCallable("leadsESG", {timeout: 60000})({}), L = r.data?.leads || [];
      $("#ld-l", h).innerHTML = L.length ? `<div class="tbl"><table><thead><tr><th>Data</th><th>Empresa</th><th>Contato</th><th>Porte</th><th>Nota preliminar</th><th>Riscos</th></tr></thead><tbody>${L.map(x => `<tr><td>${new Date(x.em).toLocaleDateString("pt-BR")}</td><td><b>${esc(x.empresa)}</b><div class="sub" style="margin:0">${esc(x.cnpj || "")} · ${esc(x.setor || "")}</div></td><td>${esc(x.nome)}<div class="sub" style="margin:0">${esc(x.email)} ${esc(x.whats || "")}</div></td><td>${esc(x.porte || "")}</td><td class="mono"><b>${esc(String(x.nota ?? "—"))}</b></td><td style="font-size:12px">${esc((x.riscos || []).slice(0, 3).join("; "))}</td></tr>`).join("")}</tbody></table></div>` : `<p class="sub" style="margin:0">Nenhum lead ainda.</p>`; }
    catch(e){ $("#ld-l", h).innerHTML = `<p class="sub" style="margin:0">Só o administrador vê os leads.</p>`; } }

  /* ---------- selo de maturidade ---------- */
  async function hash(t){ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("").slice(0, 10).toUpperCase(); }
  function selo(){ const a = ESGC.avaliar(), B = window.ESGC_BASE ? ESGC_BASE.matriz() : null, dp = window.ESGC_DOCS ? ESGC_DOCS.progresso() : {obrPend: 1}, ghg = typeof ESGC_GHG !== "undefined" && ESGC_GHG ? ESGC_GHG.total().temDados : false;
    const matv = window.ESGC_MAT ? ESGC_MAT.validada() : false, altas = a.flags.filter(f => f.lvl === "alto").length, pl = window.ESGC_MONIT ? ESGC_MONIT.plano() : [], plOk = pl.length ? pl.filter(x => x.st === "concluida").length / pl.length : 1, rel = !!((ESGC.cfg().rel || {}).congelado || ESGC.doc("esg_coleta").versoes?.length);
    const C = [["Perguntas da Base respondidas (80% ou mais)", B ? B.pct >= 80 : false, 1], ["Documentos obrigatórios recebidos", !dp.obrPend, 1], ["Nota ESG consolidada 50 ou mais", a.cons != null && a.cons >= 50, 1],
      ["Materialidade validada pela administração", matv, 2], ["Inventário de GEE (escopos 1 e 2)", ghg, 2], ["Nota ESG consolidada 65 ou mais", a.cons != null && a.cons >= 65, 2],
      ["Nota ESG consolidada 80 ou mais", a.cons != null && a.cons >= 80, 3], ["Nenhuma red flag alta", !altas, 3], ["Plano de ação 80% concluído", plOk >= .8, 3], ["Relatório de sustentabilidade emitido (versão congelada)", rel, 3]];
    const nivel = [1, 2, 3].reduce((n, k) => C.filter(c => c[2] <= k).every(c => c[1]) ? k : n, 0);
    return {C, nivel, nome: ["Em desenvolvimento", "Bronze", "Prata", "Ouro"][nivel], a}; }
  const COR_SELO = ["#8A97AB", "#B87333", "#AEB9C6", "#D4A72C"];
  const svgSelo = (S, cod) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0B4A38"/><stop offset="1" stop-color="#011F4B"/></linearGradient></defs>
    <circle cx="120" cy="120" r="112" fill="url(#g)" stroke="${COR_SELO[S.nivel]}" stroke-width="10"/><circle cx="120" cy="120" r="92" fill="none" stroke="${COR_SELO[S.nivel]}" stroke-width="1.5" stroke-dasharray="3 4"/>
    <text x="120" y="70" text-anchor="middle" font-family="Montserrat,Arial" font-size="13" font-weight="700" fill="#7BC67E" letter-spacing="2">KINSEY BR</text>
    <text x="120" y="104" text-anchor="middle" font-family="Montserrat,Arial" font-size="20" font-weight="800" fill="#FFFFFF">MATURIDADE</text><text x="120" y="128" text-anchor="middle" font-family="Montserrat,Arial" font-size="20" font-weight="800" fill="#FFFFFF">ESG</text>
    <text x="120" y="162" text-anchor="middle" font-family="Montserrat,Arial" font-size="24" font-weight="800" fill="${COR_SELO[S.nivel]}">${S.nome.toUpperCase()}</text>
    <text x="120" y="190" text-anchor="middle" font-family="Montserrat,Arial" font-size="10" fill="#C9D6EA">${new Date().getFullYear()} · ${cod}</text></svg>`;
  async function telaSelo(h){ const S = selo(), cod = await hash([dl(CLI().doc), S.nivel, S.a.cons, hoje()].join("|"));
    h.innerHTML = `${ESGC.card(`Selo de maturidade ESG · ${S.nome}`, `<div class="se-g"><div class="se-s">${svgSelo(S, cod)}</div><div><ul class="se-c">${S.C.map(([t, ok, n]) => `<li class="${ok ? "ok" : ""}"><i>${ok ? "✓" : "○"}</i><span>${esc(t)}</span><small>${["", "Bronze", "Prata", "Ouro"][n]}</small></li>`).join("")}</ul>
        <p class="sub" style="margin:0">Cada nível exige os critérios dele e os dos níveis abaixo. Código de verificação ${cod} (validade de 12 meses). Selo de maturidade da Kinsey BR a partir da pré-análise do sistema; não é certificação de terceira parte nem asseguração.</p>
        ${S.nivel ? `<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm primary" id="se-svg">Baixar o selo (SVG)</button><button type="button" class="btn sm" id="se-pdf">Certificado (PDF)</button></div>` : `<p style="margin:0;color:var(--warn)">Complete os critérios do Bronze para emitir o selo.</p>`}</div></div>`)}`;
    const q = (id, f) => { const x = $(id, h); if (x) x.onclick = f; };
    q("#se-svg", () => rptSave(new TextEncoder().encode(svgSelo(S, cod)), `Selo_ESG_Kinsey_${S.nome}_${nomeArq(CLI().nome)}.svg`, "image/svg+xml").catch(() => {}));
    q("#se-pdf", () => { const P = KTPdf(), NAVY = [1, 31, 75], cor = {Bronze: [184, 115, 51], Prata: [120, 135, 150], Ouro: [212, 167, 44]}[S.nome] || NAVY;
      P.page(); P.rect(0, 0, P.W, P.H, [250, 251, 248]); P.rect(30, 30, P.W - 60, P.H - 60, [255, 255, 255]); P.rect(30, 30, P.W - 60, 8, cor); P.y = 110;
      P.text(P.M + 10, 100, "CERTIFICADO DE MATURIDADE ESG", 20, true, NAVY); P.text(P.M + 10, 130, `Nível ${S.nome}`, 28, true, cor); P.y = 160;
      P.para(`A Kinsey BR atesta que ${CLI().nome}${CLI().doc ? `, CNPJ ${CLI().doc},` : ""} atingiu o nível ${S.nome} de maturidade ESG em ${new Date().toLocaleDateString("pt-BR")}, com nota ESG consolidada ${ESGC.n0(S.a.cons)}, pelos critérios abaixo, apurados no KinseyTec – ESG e Sustentabilidade.`, {size: 11});
      P.table([{t: "Critério", w: .8}, {t: "Atendido", w: .2}], S.C.map(([t, ok]) => [t, ok ? "sim" : "não"]), {size: 9});
      P.para(`Código de verificação: ${cod}. Validade: 12 meses. Selo de maturidade baseado em pré-análise; não substitui certificação de terceira parte nem asseguração por auditor independente.`, {size: 8.5, color: [90, 101, 120]});
      rptSave(P.out("Selo ESG", `${CLI().nome} · nível ${S.nome}`, false), `Certificado_Selo_ESG_${S.nome}_${nomeArq(CLI().nome)}.pdf`, "application/pdf").then(() => toast("Certificado gerado")).catch(() => {}); }); }
  const dl = v => String(v || "").replace(/\D/g, "");

  /* ---------- relatório web (HTML independente) ---------- */
  function relatorioWeb(){ const a = ESGC.avaliar(), cli = CLI(), e = dE(), I = e.ind || {}, mat = a.M.filter(t => t.material), T = e.textos || {}, gt = typeof ESGC_GHG !== "undefined" && ESGC_GHG ? ESGC_GHG.total() : null;
    const svg = window.ESGC_MAT ? ESGC_MAT.matriz(a.M) : "", x = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const kpi = [["Nota ESG", a.cons ?? "—"], ["Ambiental", a.p.E ?? "—"], ["Social", a.p.S ?? "—"], ["Governança", a.p.G ?? "—"], ["Temas materiais", mat.length], ["Fornecedores avaliados", a.c.comDados]];
    if (gt && gt.temDados) kpi.push(["Emissões escopos 1 e 2 (tCO2e)", fmt(Math.round(gt.e1 + gt.e2loc))]);
    const ind = ESGC.IND.filter(([k]) => I[k]).map(([k, l, u]) => [l, `${I[k]} ${u}`]);
    const msg = (e.rel || {}).msg || (T._msg && T._msg.aprovado ? T._msg.txt : "");
    return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${x(cli.nome)} · Relatório de sustentabilidade ${x(e.exercicio || "")}</title>
<style>:root{--navy:#011F4B;--verde:#2E9E5B;--mata:#1B5E20;--menta:#3DDC97;--ouro:#D4A72C;--fog:#F4F8F5;--txt:#14243A;--mut:#5A6B7E}*{box-sizing:border-box}body{margin:0;font:16px/1.6 Montserrat,Arial,sans-serif;color:var(--txt);background:var(--fog)}
header{background:linear-gradient(120deg,var(--navy),#0B4A38);color:#fff;padding:56px 20px 44px;border-bottom:5px solid var(--ouro)}header div,main,nav div{max-width:1040px;margin:0 auto}header small{letter-spacing:.14em;text-transform:uppercase;color:#7BC67E;font-weight:700}header h1{font-size:clamp(28px,5vw,46px);margin:8px 0}header p{color:#C9D6EA;margin:0}
nav{position:sticky;top:0;background:#fff;border-bottom:1px solid #DDE6E0;z-index:2}nav div{display:flex;gap:18px;overflow-x:auto;padding:12px 20px}nav a{color:var(--mata);font-weight:700;text-decoration:none;white-space:nowrap;font-size:14px}
main{padding:24px 20px 60px}section{background:#fff;border-radius:16px;padding:24px;margin:18px 0;box-shadow:0 2px 10px rgba(1,31,75,.06)}h2{margin:0 0 14px;color:var(--navy);border-left:5px solid var(--verde);padding-left:12px}
.k{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}.k div{border-radius:12px;padding:16px;background:linear-gradient(160deg,#EAF5EE,#fff);border:1px solid #D7E8DD}.k b{display:block;font-size:30px;color:var(--mata)}.k span{font-size:13px;color:var(--mut)}
table{width:100%;border-collapse:collapse;font-size:14px}td,th{padding:9px;border-bottom:1px solid #E5ECE7;text-align:left}th{color:var(--mut);font-size:12px;text-transform:uppercase;letter-spacing:.06em}
.esg-mat{width:100%;max-width:640px;height:auto;background:#0B2F25;border-radius:12px}.esg-mat .g{stroke:rgba(255,255,255,.1)}.esg-mat .t{font:10px Montserrat,Arial;fill:#A6C2B5}.esg-mat .ax{font:600 10.5px Montserrat,Arial;fill:#E6E8EC}.esg-mat .q,.esg-mat .qm{font:800 10px Montserrat,Arial}.mt-pulso{fill:rgba(255,77,79,.25);stroke:#FF4D4F;stroke-width:2.5}.mt-leg{columns:2 260px;font-size:14px}.mt-rf{font-size:11px;color:#fff;background:#E5484D;border-radius:4px;padding:0 5px}
.tema{border-top:1px solid #E5ECE7;padding:14px 0}.tema h3{margin:0 0 6px;color:var(--mata)}footer{text-align:center;color:var(--mut);font-size:13px;padding:30px 20px}</style></head><body>
<header><div><small>Relatório de sustentabilidade ${x(e.exercicio || "")}</small><h1>${x(cli.nome)}</h1><p>${x(cli.local)} · elaborado com a Kinsey BR · KinseyTec – ESG e Sustentabilidade</p></div></header>
<nav><div><a href="#destaques">Destaques</a>${msg ? '<a href="#mensagem">Mensagem</a>' : ""}<a href="#materialidade">Materialidade</a><a href="#temas">Temas materiais</a>${ind.length ? '<a href="#indicadores">Indicadores</a>' : ""}</div></nav>
<main><section id="destaques"><h2>Destaques</h2><div class="k">${kpi.map(([l, v]) => `<div><b>${x(v)}</b><span>${x(l)}</span></div>`).join("")}</div></section>
${msg ? `<section id="mensagem"><h2>Mensagem da administração</h2>${String(msg).split(/\n\s*\n/).map(p => `<p>${x(p)}</p>`).join("")}</section>` : ""}
<section id="materialidade"><h2>Materialidade dupla</h2><p>Impacto da empresa nas pessoas e no meio ambiente (GRI 3, ESRS 1) e efeito financeiro na empresa (IFRS S1). Temas acima do limiar são materiais.</p>${svg}</section>
<section id="temas"><h2>Temas materiais</h2>${mat.map(t => `<div class="tema"><h3>${x(t.nome.split(" (")[0])}</h3><p style="margin:0;color:var(--mut);font-size:14px">Impacto ${fmt(t.impacto, 1)} · financeira ${fmt(t.fin, 1)} · ${x(t.quadrante)}</p>${T[t.id] && T[t.id].aprovado ? String(T[t.id].txt).split(/\n\s*\n/).map(p => `<p>${x(p)}</p>`).join("") : ""}</div>`).join("")}</section>
${ind.length ? `<section id="indicadores"><h2>Indicadores</h2><table><thead><tr><th>Indicador</th><th>Valor</th></tr></thead><tbody>${ind.map(([l, v]) => `<tr><td>${x(l)}</td><td>${x(v)}</td></tr>`).join("")}</tbody></table></section>` : ""}
</main><footer>Pré-análise e relatório preparados no KinseyTec – ESG e Sustentabilidade (Kinsey BR). ${new Date().toLocaleDateString("pt-BR")}.</footer></body></html>`; }
  function telaWeb(h){ h.innerHTML = ESGC.card("Relatório web interativo", `<p style="margin:0">Página única (HTML) com destaques, mensagem da administração, matriz de materialidade, temas materiais (com os textos aprovados) e indicadores, no padrão visual dos relatórios das grandes empresas. Funciona sozinha: basta publicar no site do cliente.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm primary" id="rw-baixa">Baixar o relatório web (.html)</button><button type="button" class="btn sm" id="rw-ver">Pré-visualizar</button></div><iframe id="rw-if" title="Pré-visualização do relatório web" hidden style="width:100%;height:520px;border:1px solid var(--line);border-radius:12px;background:#fff"></iframe>`);
    $("#rw-baixa", h).onclick = () => rptSave(new TextEncoder().encode(relatorioWeb()), `Relatorio_web_${nomeArq(CLI().nome)}_${hoje()}.html`, "text/html").then(() => toast("Relatório web gerado")).catch(() => {});
    $("#rw-ver", h).onclick = () => { const f = $("#rw-if", h); f.hidden = false; f.srcdoc = relatorioWeb(); }; }

  /* ---------- pacote do auditor (ZIP com arquivos binários) ---------- */
  function zip(files){ const T = new Uint32Array(256); for (let n = 0; n < 256; n++){ let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; }
    const crc = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }, te = new TextEncoder();
    const parts = [], cen = []; let off = 0; const h = (n, f) => { const a = new Uint8Array(n); f(new DataView(a.buffer)); return a; };
    files.forEach(([name, data]) => { const nb = te.encode(name), db = typeof data === "string" ? te.encode(data) : data, c = crc(db);
      parts.push(h(30, v => { v.setUint32(0, 0x04034b50, true); v.setUint16(4, 20, true); v.setUint16(6, 0x0800, true); v.setUint32(14, c, true); v.setUint32(18, db.length, true); v.setUint32(22, db.length, true); v.setUint16(26, nb.length, true); }), nb, db);
      cen.push(h(46, v => { v.setUint32(0, 0x02014b50, true); v.setUint16(4, 20, true); v.setUint16(6, 20, true); v.setUint16(8, 0x0800, true); v.setUint32(16, c, true); v.setUint32(20, db.length, true); v.setUint32(24, db.length, true); v.setUint16(28, nb.length, true); v.setUint32(42, off, true); }), nb);
      off += 30 + nb.length + db.length; });
    const cs = cen.reduce((t, a) => t + a.length, 0), end = h(22, v => { v.setUint32(0, 0x06054b50, true); v.setUint16(8, files.length, true); v.setUint16(10, files.length, true); v.setUint32(12, cs, true); v.setUint32(16, off, true); });
    const all = [...parts, ...cen, end], out = new Uint8Array(all.reduce((t, a) => t + a.length, 0)); let p = 0; all.forEach(a => { out.set(a, p); p += a.length; }); return out; }
  const csv = (cab, L) => "﻿" + [cab, ...L].map(r => r.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(";")).join("\n");
  async function pacote(onProg){ const a = ESGC.avaliar(), e = dE(), A = e.respostas || {}, F = [], cli = CLI();
    F.push(["00_LEIA-ME.txt", `Pacote do auditor · ${cli.nome} · ${new Date().toLocaleString("pt-BR")}\nGerado no KinseyTec – ESG e Sustentabilidade (Kinsey BR).\n\n01 respostas e evidências (quem respondeu, quando, fonte e trecho)\n02 red flags\n03 plano de ação\n04 materialidade\n05 inventário de GEE (fontes e fatores)\n06 índice de documentos\ndocumentos/ arquivos anexados disponíveis\n\nPré-análise: não substitui a asseguração.`]);
    F.push(["01_respostas_e_evidencias.csv", csv(["Pergunta", "Pilar", "Resposta", "Respondido por", "Em", "Fonte", "Evidência"], ESGC.Q.filter(([id]) => !window.ESGC_QAPLICA || ESGC_QAPLICA(id)).map(([id, t, txt]) => { const r = A[id] && typeof A[id] === "object" ? A[id] : {v: A[id]}; return [txt, ESGC.PIL[t], r.v || "", r.por || "", r.em || "", r.fonte || "", r.obs || ""]; }))]);
    F.push(["02_red_flags.csv", csv(["Nível", "Tema", "Ponto", "Ação recomendada", "Origem"], a.flags.map(f => [f.lvl, f.tema, f.txt, f.acao, f.origem]))]);
    if (window.ESGC_MONIT) F.push(["03_plano_de_acao.csv", csv(["Nível", "Ação", "Responsável", "Prazo", "Situação", "Evidência"], ESGC_MONIT.plano().map(x => [x.nivel, x.acao, x.resp, x.prazo, x.st, x.ev]))]);
    F.push(["04_materialidade.csv", csv(["Tema", "Impacto", "Financeira", "Material", "Quadrante", "Lente"], a.M.map(t => [t.nome, fmt(t.impacto, 2), fmt(t.fin, 2), t.material ? "sim" : "não", t.quadrante, t.lente]))]);
    const G = ESGC.doc("esg_ghg"); F.push(["05_inventario_gee.csv", csv(["Escopo", "Categoria", "Descrição", "Quantidade", "Fator", "Fonte do fator"], (G.fontes || []).map(f => { const ft = (G.fatores || []).find(x => x.id === f.fatorId) || {}; return [f.escopo, f.cat, f.desc, f.qtd, `${ft.nome || ""} ${ft.valor || ""} ${ft.unidade || ""}`, ft.fonte || ""]; }))]);
    const D = window.ESGC_DOCS ? ESGC_DOCS.lista() : []; F.push(["06_indice_documentos.csv", csv(["Área", "Documento", "Situação", "Arquivo", "Recebido em"], D.map(x => { const i = ESGC_DOCS.item(x.id); return [x.area, x.nome, i.st || "pendente", i.nome || "", i.em || ""]; }))]);
    let n = 0; for (const x of D){ const i = ESGC_DOCS.item(x.id); if (!i.url) continue; try{ onProg && onProg(`Juntando ${++n}: ${i.nome || x.nome}`); const b = new Uint8Array(await (await fetch(i.url)).arrayBuffer()); F.push([`documentos/${nomeArq(x.area)}/${String(i.nome || x.id).replace(/[\\/:*?"<>|]/g, "_").slice(0, 80)}`, b]); }catch(e){} }
    return zip(F); }
  function telaAuditor(h){ h.innerHTML = ESGC.card("Pacote do auditor", `<p style="margin:0">Arquivo ZIP para a asseguração: trilha das respostas (quem respondeu, quando, fonte e trecho de evidência), red flags, plano de ação, materialidade, inventário de GEE com fatores e fontes, índice de documentos e os arquivos anexados. Junte com o relatório congelado (aba Relatório).</p>
      <div><button type="button" class="btn sm primary" id="pa-zip">Gerar pacote (.zip)</button></div><p class="sub" id="pa-p" style="margin:0"></p>`);
    $("#pa-zip", h).onclick = async () => { const b = $("#pa-zip", h); b.disabled = true; const z = await pacote(t => { $("#pa-p", h).textContent = t; }); $("#pa-p", h).textContent = "";
      rptSave(z, `Pacote_auditor_${nomeArq(CLI().nome)}_${hoje()}.zip`, "application/zip").then(() => toast("Pacote gerado")).catch(() => {}); b.disabled = false; }; }

  ESGC.aba({id: "proposta", nome: "Proposta comercial", ordem: .7, render: telaProposta});
  ESGC.aba({id: "leads", nome: "Leads do diagnóstico", ordem: .8, render: telaLeads});
  ESGC.aba({id: "selo", nome: "Selo de maturidade", ordem: 7.95, render: telaSelo});
  ESGC.aba({id: "relweb", nome: "Relatório web", ordem: 7.96, render: telaWeb});
  ESGC.aba({id: "auditor", nome: "Pacote do auditor", ordem: 7.97, render: telaAuditor});
  { const F = ESGC.FLAGS, B = F.find(f => f[0] === "base"), R = F.find(f => f[0] === "rel"); ["proposta", "leads"].forEach(id => { if (B && !B[3].includes(id)) B[3].push(id); }); ["selo", "relweb", "auditor"].forEach(id => { if (R && !R[3].includes(id)) R[3].push(id); }); }
  const st = document.createElement("style");
  st.textContent = `.pr-serv{display:flex;flex-direction:column}.pr-s{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;padding:9px 0;border-top:1px solid var(--line);cursor:pointer}.pr-s span{display:flex;flex-direction:column}.pr-s small{font-size:12px;color:var(--muted)}.pr-s em{font-style:normal;font-weight:700;color:#3DDC97;white-space:nowrap}
    .se-g{display:grid;grid-template-columns:240px 1fr;gap:18px;align-items:start}.se-s svg{width:100%;height:auto}.se-c{list-style:none;margin:0 0 8px;padding:0;display:flex;flex-direction:column;gap:4px}.se-c li{display:grid;grid-template-columns:18px 1fr auto;gap:8px;font-size:13px}.se-c i{font-style:normal;color:var(--muted)}.se-c li.ok i{color:var(--ok)}.se-c small{color:#D4A72C;font-weight:700;font-size:11px}
    @media (max-width:640px){.se-g{grid-template-columns:1fr}.se-s{max-width:200px}}`;
  document.head.appendChild(st);
  return {proposta, selo, relatorioWeb, pacote, zip, tabela};
})();
window.ESGC_COM = ESGC_COM;
