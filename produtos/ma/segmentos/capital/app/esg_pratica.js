/* ================= ESG E SUSTENTABILIDADE NO M&A: PRÁTICAS, ENDEREÇO, MATERIALIDADE E RELATÓRIOS =================
   Complementa o ESG dos targets (esg.js e esg_ma.js) com o que costuma decidir uma negociação com investidores que
   exigem ESG, inclusive estrangeiros:
   1. Risco ESG pelo endereço e pelo setor: UF e município (Amazônia Legal, Cerrado/Matopiba, semiárido, polos
      industriais) e CNAE (agro, extrativa, química e metalurgia, alimentos, logística, construção, saúde).
   2. Questionário de práticas ESG (19 perguntas, ligadas aos 6 temas ESG): licença ambiental, inventário de emissões,
      resíduos, água, origem livre de desmatamento, passivo ambiental, saúde e segurança, processos trabalhistas,
      diversidade, fornecedores, comunidades, LGPD, conselho, canal de denúncias, integridade, auditoria, relatório
      de sustentabilidade e partes relacionadas. Nota de práticas por pilar.
   3. Matriz de materialidade do target: impacto (riscos do dossiê, endereço, setor e lacunas de prática) × relevância
      financeira (exigência dos investidores aderentes e exposição do setor), com os quadrantes.
   4. Investidores que exigem ESG: tese ESG cadastrada ou investidor estrangeiro (padrões SFDR/Taxonomia da UE e
      Padrões de Desempenho do IFC), com a aderência de cada target.
   5. Relatório de sustentabilidade (PDF) do target ou do investidor e seção ESG no relatório de Due Diligence. */
if (typeof ESGMA !== "undefined" && ESGMA.avaliar && window.KT_DD) (() => {
  const D = KT_DD, nrm = t => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
  const TEMA = {bio:"Clima e biodiversidade", pol:"Poluição, resíduos e água", trab:"Trabalho e pessoas", com:"Comunidades", cond:"Conduta e integridade", orig:"Rastreabilidade e transparência"}, PIL = {bio:"E", pol:"E", trab:"S", com:"S", cond:"G", orig:"G"};
  /* questionário de práticas (inv: "sim" é risco) */
  const Q = [
    ["e1", "pol", "Possui licença ambiental de operação válida (ou dispensa formal)?"],
    ["e2", "bio", "Faz inventário de emissões de gases de efeito estufa (GHG Protocol)?"],
    ["e3", "bio", "Tem metas de redução de emissões, eficiência energética ou energia renovável?"],
    ["e4", "pol", "Resíduos e efluentes têm destinação comprovada (MTR, contratos, laudos)?"],
    ["e5", "pol", "Consumo de água é monitorado, com outorga quando exigida?"],
    ["e6", "bio", "A origem das matérias-primas é rastreada e livre de desmatamento?"],
    ["e7", "pol", "Existe passivo ambiental, área contaminada ou autuação ambiental conhecida?", 1],
    ["s1", "trab", "Tem programa de saúde e segurança do trabalho com indicadores de acidentes?"],
    ["s2", "trab", "Há processos trabalhistas relevantes ou autuações do MTE nos últimos 5 anos?", 1],
    ["s3", "trab", "Tem política de diversidade, inclusão e equidade salarial?"],
    ["s4", "trab", "Avalia fornecedores quanto a trabalho infantil e análogo à escravidão?"],
    ["s5", "com", "Há conflito com comunidades do entorno, povos indígenas ou tradicionais?", 1],
    ["s6", "cond", "Tem programa de proteção de dados (LGPD) implantado?"],
    ["g1", "cond", "Tem conselho ou comitê consultivo com membro independente?"],
    ["g2", "cond", "Tem código de conduta e canal de denúncias?"],
    ["g3", "cond", "Tem programa de integridade (Lei Anticorrupção 12.846/2013)?"],
    ["g4", "cond", "As demonstrações financeiras são auditadas por auditor independente?"],
    ["g5", "orig", "Publica relatório de sustentabilidade (GRI, ISSB/CBPS ou similar)?"],
    ["g6", "cond", "Transações com partes relacionadas são formalizadas e a valor de mercado?"]];
  const VAL = {sim:1, parcial:.5, nao:0};
  function praticas(s){ const A = s.esgQ || {}, por = {E:[], S:[], G:[]}, porT = {}, lac = [];
    Q.forEach(([id, t, txt, inv]) => { const v = A[id]?.v; if (!(v in VAL)) return; const x = inv ? 1 - VAL[v] : VAL[v]; por[PIL[t]].push(x); (porT[t] = porT[t] || []).push(x); if (x < .5) lac.push({id, t, txt, v}); });
    const m = L => L.length ? Math.round(L.reduce((a, b) => a + b, 0) / L.length * 100) : null, E = m(por.E), S = m(por.S), G = m(por.G), resp = Object.values(A).filter(x => x?.v && x.v !== "na").length;
    const nota = [E, S, G].some(x => x != null) ? Math.round([[E, .35], [S, .35], [G, .3]].filter(([x]) => x != null).reduce((a, [x, w]) => a + x * w, 0) / [[E, .35], [S, .35], [G, .3]].filter(([x]) => x != null).reduce((a, [, w]) => a + w, 0)) : null;
    return {E, S, G, nota, resp, total:Q.length, lac, porT}; }
  /* risco pelo endereço e pelo setor */
  const AMZ = ["AC", "AM", "AP", "PA", "RO", "RR", "TO", "MT", "MA"], MATOPIBA = ["MA", "TO", "PI", "BA"], CERRADO = ["GO", "MT", "MS", "DF", "MG"], SEMIARIDO = ["PI", "CE", "RN", "PB", "PE", "AL", "SE", "BA"], POLOS = ["SP", "RJ", "MG", "RS", "PR", "SC", "BA", "PE", "ES", "AM"];
  function local(s){ const uf = String(s.uf || s.receita?.uf || "").toUpperCase(), mun = s.municipio || s.receita?.municipio || "", cn = +(String(s.receita?.cnae || s.cnae || "").replace(/\D/g, "").padStart(7, "0").slice(0, 2)) || 0, out = [], add = (t, n, txt) => out.push({t, n, txt});
    const agro = cn >= 1 && cn <= 3, extr = cn >= 5 && cn <= 9, alim = cn >= 10 && cn <= 12, quim = cn >= 19 && cn <= 25, metal = cn >= 24 && cn <= 25, ind = cn >= 10 && cn <= 33, ener = cn >= 35 && cn <= 39, constr = cn >= 41 && cn <= 43, logi = cn >= 49 && cn <= 53, saude = cn === 86 || cn === 21;
    const onde = [mun, uf].filter(Boolean).join("/") || "endereço não informado";
    if (AMZ.includes(uf)) add("bio", agro || extr || alim ? 4 : 2.5, `${onde}: Amazônia Legal${agro || alim ? ", com atividade ligada a commodities agrícolas (risco de desmatamento e EUDR)" : ""}`);
    if (AMZ.includes(uf) && (agro || extr)) add("com", 3, `${onde}: proximidade típica de terras indígenas e comunidades tradicionais na Amazônia Legal`);
    if (!AMZ.includes(uf) && MATOPIBA.includes(uf) && (agro || alim)) add("bio", 3.5, `${onde}: Matopiba, fronteira agrícola do Cerrado (conversão de vegetação nativa)`);
    else if (CERRADO.includes(uf) && agro) add("bio", 2.5, `${onde}: Cerrado com atividade agropecuária`);
    if (SEMIARIDO.includes(uf) && (agro || ind || ener)) add("pol", 2.5, `${onde}: semiárido, risco hídrico para atividade que usa água`);
    if (POLOS.includes(uf) && (quim || metal || extr)) add("pol", 3.5, `${onde}: polo industrial, atividade com emissões, efluentes e resíduos perigosos`);
    if (extr) add("pol", 4, "Setor extrativo (mineração): barragens, áreas degradadas e licenciamento");
    if (agro) add("trab", 3, "Setor agropecuário: risco típico de trabalho análogo à escravidão e infantil na cadeia");
    if (alim) add("orig", 2.5, "Alimentos: rastreabilidade da origem das matérias-primas");
    if (quim && !metal) add("pol", 3, "Química, petróleo ou plásticos: emissões e resíduos perigosos");
    if (constr) add("trab", 3, "Construção: acidentes de trabalho e terceirização");
    if (logi) add("bio", 2, "Transporte e logística: emissões de combustíveis fósseis");
    if (saude) add("pol", 2, "Saúde e farmacêutico: resíduos de serviços de saúde e efluentes");
    if (ener) add("pol", 2.5, "Energia, água ou saneamento: licenciamento e impacto em recursos hídricos");
    return out; }
  /* investidores que exigem ESG: tese ESG cadastrada ou estrangeiro (padrão internacional) */
  const estrangeiro = v => v.pais && !/^bra/i.test(v.pais);
  function exigentes(){ return S.suppliers.filter(v => v.nivel === "N1" && ((v.teseEsg && (v.teseEsg.notaMin || (v.teseEsg.exclusoes || []).length || v.teseEsg.exigeCadeiaMonitorada)) || estrangeiro(v))); }
  const temTese = v => !!(v.teseEsg && (v.teseEsg.notaMin || (v.teseEsg.exclusoes || []).length || v.teseEsg.exigeCadeiaMonitorada)), teseDe = v => temTese(v) ? v.teseEsg : {notaMin:50, exclusoes:["desmatamento", "trabalho", "comunidades", "corrupcao"]};
  function aderencia(v, s){ const a = ESGMA.aderencia({...v, teseEsg:teseDe(v)}, s), pr = praticas(s); const mot = [...a.motivos];
    if (estrangeiro(v) && !temTese(v)){ mot.unshift("investidor estrangeiro: padrão internacional (SFDR/Taxonomia da UE, Padrões de Desempenho do IFC)"); }
    if (estrangeiro(v) && pr.nota != null && pr.nota < 50) mot.push(`práticas ESG ${pr.nota}/100: abaixo do esperado por investidor estrangeiro`);
    return {ok:a.ok && !(estrangeiro(v) && pr.nota != null && pr.nota < 40), motivos:mot, padrao:!temTese(v)}; }
  /* materialidade do target */
  function materialidade(s){ const a = ESGMA.avaliar(s), L = local(s), pr = praticas(s), ex = exigentes(), excl = {bio:"desmatamento", trab:"trabalho", com:"comunidades", cond:"corrupcao", pol:"poluicao"};
    return Object.keys(TEMA).map(t => { const ev = a.f?.imp?.[t] || 0, lo = Math.max(0, ...L.filter(x => x.t === t).map(x => x.n)), lac = pr.lac.filter(x => x.t === t).length;
      const impacto = Math.min(5, Math.max(ev, lo) + lac * .7 + (a.flags.some(f => f.tema === t && f.lvl === "alto") ? 1.5 : 0));
      const dem = ex.length ? ex.filter(v => (teseDe(v).exclusoes || []).includes(excl[t]) || (estrangeiro(v) && ["bio", "trab", "com", "cond"].includes(t))).length / ex.length : 0;
      const fin = Math.min(5, dem * 3 + lo * .4 + (a.flags.some(f => f.tema === t) ? 1 : 0));
      const q = impacto >= 2.5 && fin >= 2.5 ? "Prioridade máxima" : impacto >= 2.5 ? "Impacto alto" : fin >= 2.5 ? "Exposição financeira" : "Monitorar";
      /* dupla materialidade: lente de impacto (GRI 3) e lente financeira (IFRS S1); o analista pode validar com justificativa */
      const auto = impacto >= 2.5 || fin >= 2.5, vv = s.esgVal?.[t], lente = impacto >= 2.5 && fin >= 2.5 ? "ambas" : fin >= 2.5 ? "financeira (IFRS S1)" : impacto >= 2.5 ? "impacto (GRI)" : "—";
      return {t, nome:TEMA[t], p:PIL[t], impacto:Math.round(impacto * 10) / 10, fin:Math.round(fin * 10) / 10, material:vv?.v ? vv.v === "sim" : auto, auto, validado:vv?.v ? vv : null, lente, q, lac, local:L.filter(x => x.t === t).map(x => x.txt)}; }); }
  function resumo(s){ const a = ESGMA.avaliar(s), pr = praticas(s), M = materialidade(s), L = local(s), ex = exigentes().map(v => ({v, r:aderencia(v, s)}));
    const vals = [a.nota, pr.nota].filter(x => x != null), nota = vals.length ? Math.round(vals.reduce((x, y) => x + y, 0) / vals.length) : null;
    return {a, pr, M, L, ex, nota:a.teto && nota != null ? Math.min(nota, ESGMA.TETO_ALTO) : nota}; }
  const cor = v => v == null ? "var(--muted)" : v >= 75 ? "var(--ok)" : v >= 50 ? "var(--warn)" : "var(--bad)";

  /* ---------- cartão no dossiê do target ---------- */
  function cartaoTarget(s){ const R = resumo(s), A = s.esgQ || {}, ed = D.ed() ? "" : "disabled";
    return `<div class="card" id="esgp-alvo" data-sem-termos style="display:flex;flex-direction:column;gap:10px">
      <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:flex-start"><div><div class="eyebrow">Sustentabilidade</div><h3 style="margin:2px 0 0">Práticas ESG e materialidade <span style="color:${cor(R.nota)}">${R.nota ?? "—"}</span></h3>
        <p class="sub" style="margin:2px 0 0;font-size:12px">Nota de sustentabilidade = média da nota ESG consolidada (${R.a.nota ?? "—"}) e da nota de práticas (${R.pr.nota ?? "—"}; ${R.pr.resp} de ${R.pr.total} perguntas respondidas)${R.a.teto ? ", limitada a 59 por red flag alta" : ""}.</p></div>
        <button type="button" class="btn sm primary" data-esgp-pdf="${s.id}">Relatório de sustentabilidade (PDF)</button></div>
      ${R.L.length ? `<div><b style="font-size:13px">Risco pelo endereço e pelo setor</b><ul style="margin:4px 0 0;padding-left:18px;font-size:12.5px">${R.L.map(x => `<li>${esc(x.txt)} <span class="sub">· ${esc(TEMA[x.t])}</span></li>`).join("")}</ul></div>` : `<p class="sub" style="margin:0;font-size:12.5px">Endereço e setor sem risco ESG típico relevante${s.uf ? "" : " (informe UF e município no cadastro)"}.</p>`}
      <div class="tbl"><table><thead><tr><th>Tema material</th><th class="dd-num">Impacto</th><th class="dd-num">Financeiro</th><th>Quadrante</th></tr></thead><tbody>${R.M.map(m => `<tr><td>${esc(m.nome)} <span class="sub">(${m.p})</span></td><td class="dd-num">${String(m.impacto).replace(".", ",")}</td><td class="dd-num">${String(m.fin).replace(".", ",")}</td><td style="font-size:12px;${m.q === "Prioridade máxima" ? "color:var(--bad);font-weight:700" : m.material ? "color:var(--warn)" : ""}">${m.q}</td></tr>`).join("")}</tbody></table></div>
      <details ${S.esgpQ ? "open" : ""} id="esgp-q"><summary style="cursor:pointer;font-weight:700;font-size:13px">Questionário de práticas ESG (${R.pr.resp}/${R.pr.total})</summary>
        <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">${["E", "S", "G"].map(p => `<div class="eyebrow" style="margin-top:4px">${{E:"Ambiental", S:"Social", G:"Governança"}[p]} · nota ${R.pr[p] ?? "—"}</div>` + Q.filter(q => PIL[q[1]] === p).map(([id, t, txt]) => `<div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;font-size:12.5px;border-top:1px solid var(--line);padding-top:6px"><span>${esc(txt)}</span>
          <select data-esgq="${id}" aria-label="${esc(txt)}" ${ed}><option value="">—</option>${[["sim", "Sim"], ["parcial", "Parcial"], ["nao", "Não"], ["na", "Não se aplica"]].map(([k, l]) => `<option value="${k}" ${A[id]?.v === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>`).join("")).join("")}</div></details>
      ${R.ex.length ? `<div><b style="font-size:13px">Investidores que exigem ESG</b><div class="tbl" style="margin-top:4px"><table><thead><tr><th>Investidor</th><th>Critério</th><th>Aderência</th></tr></thead><tbody>${R.ex.map(({v, r}) => `<tr><td>${esc(v.nome)}${estrangeiro(v) ? ` <span class="sub">· ${esc(v.pais)}</span>` : ""}</td><td style="font-size:12px">${r.padrao ? "padrão internacional" : "tese ESG cadastrada"}</td><td style="font-size:12px;color:${r.ok ? "var(--ok)" : "var(--bad)"}">${r.ok ? "aderente" : "fora"}: ${esc(r.motivos.slice(r.padrao ? 1 : 0).join("; ") || "sem restrição")}</td></tr>`).join("")}</tbody></table></div></div>` : ""}
      <p class="sub" style="margin:0;font-size:11.5px">Pré-análise automática: não substitui diligência ambiental de campo nem verificação de terceira parte.</p></div>`; }
  function bindCartao(host, s){ $$("[data-esgq]", host).forEach(x => x.onchange = () => { S.esgpQ = true; D.up(s, {esgQ:{[x.dataset.esgq]:{v:x.value, em:nowISO(), por:Store.me?.email || ""}}}); });
    const dq = $("#esgp-q", host); if (dq) dq.ontoggle = () => { S.esgpQ = dq.open; };
    $$("[data-esgp-pdf]", host).forEach(b => b.onclick = () => pdfTarget(supById(b.dataset.esgpPdf)).catch(e => { console.error(e); toast("Não foi possível gerar o relatório"); })); }
  /* ---------- cartão no dossiê do investidor ---------- */
  function cartaoInvest(v){ const ex = exigentes().includes(v); if (!ex) return "";
    const L = S.suppliers.filter(t => t.nivel === "N3" && t.etapa !== "descartada").map(t => ({t, r:aderencia(v, t), R:resumo(t)})).sort((a, b) => (b.r.ok - a.r.ok) || ((b.R.nota ?? -1) - (a.R.nota ?? -1)));
    return `<div class="card" id="esgp-inv" data-sem-termos style="display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:flex-start"><div><div class="eyebrow">Sustentabilidade</div><h3 style="margin:2px 0 0">Investidor que exige ESG</h3>
      <p class="sub" style="margin:2px 0 0;font-size:12px">${temTese(v) ? "Tese ESG cadastrada" : "Investidor estrangeiro: padrão internacional (SFDR/Taxonomia da UE, Padrões de Desempenho do IFC)"} · ${L.filter(x => x.r.ok).length} de ${L.length} targets aderentes.</p></div>
      <button type="button" class="btn sm primary" data-esgp-inv="${v.id}">Relatório de sustentabilidade (PDF)</button></div>
      <div class="tbl"><table><thead><tr><th>Target</th><th class="dd-num">Nota</th><th>Aderência</th></tr></thead><tbody>${L.slice(0, 12).map(({t, r, R}) => `<tr><td>${esc(t.mandato?.codinome || t.nome)}</td><td class="dd-num" style="color:${cor(R.nota)}">${R.nota ?? "—"}</td><td style="font-size:12px;color:${r.ok ? "var(--ok)" : "var(--bad)"}">${r.ok ? "aderente" : "fora"}${r.motivos.length > (r.padrao ? 1 : 0) ? ": " + esc(r.motivos.slice(r.padrao ? 1 : 0).join("; ")) : ""}</td></tr>`).join("")}</tbody></table></div></div>`; }

  /* ---------- relatórios (PDF) ---------- */
  const RR = () => window.KT_REL;
  function tabP(P, cols, rows, ws){ P.table(cols.map((c, i) => ({t:c, w:ws ? ws[i] : 1 / cols.length})), rows.map(r => r.map(x => x == null ? "—" : String(x)))); }
  function secoesTarget(P, s, h1){ const R = resumo(s), a = R.a, r = a.cadeia?.resumo; P.semTermos = true;
    h1("Sumário ESG"); RR().kpisPdf(P, [["Sustentabilidade", R.nota != null ? R.nota + "/100" : "—", a.teto ? "limitada por red flag alta" : "média ESG e práticas"], ["ESG consolidada", a.nota != null ? a.nota + "/100" : "—", a.cobertura], ["Práticas", R.pr.nota != null ? R.pr.nota + "/100" : "—", `${R.pr.resp}/${R.pr.total} respostas`], ["Red flags altas", String(a.flags.filter(f => f.lvl === "alto").length), `${a.flags.length} no total`]]);
    tabP(P, ["Pilar", "Nota ESG (riscos)", "Práticas"], [["Ambiental", a.E, R.pr.E], ["Social", a.S, R.pr.S], ["Governança", a.G, R.pr.G]], [.4, .3, .3]);
    if (r) P.para(`Cadeia monitorada: ${r.fornecedores} fornecedores (N1 ${r.porNivel?.N1 ?? "-"} · N2 ${r.porNivel?.N2 ?? "-"} · N3 ${r.porNivel?.N3 ?? "-"}), nota média ${r.nota}.${r.eudr ? ` Satélite: ${r.eudr.verificados} de ${r.eudr.n3} produtores verificados, ${r.eudr.comDesmatamento} com desmatamento após 2020.` : ""}`, {size:9});
    P.h2("Risco ESG pelo endereço e pelo setor"); R.L.length ? R.L.forEach(x => P.para(`• ${x.txt} (${TEMA[x.t]})`, {size:9})) : P.para("Endereço e setor sem risco ESG típico relevante.", {size:9});
    P.h2("Matriz de materialidade"); tabP(P, ["Tema", "Pilar", "Impacto (0-5)", "Financeiro (0-5)", "Quadrante"], R.M.map(m => [m.nome, m.p, String(m.impacto).replace(".", ","), String(m.fin).replace(".", ","), m.q]), [.34, .08, .16, .16, .26]);
    P.para("Impacto: riscos apurados no dossiê, endereço, setor e lacunas de prática. Financeiro: exigência dos investidores que pedem ESG e exposição do setor. Material: impacto ou financeiro a partir de 2,5.", {size:8});
    if (window.KT_ESGM) KT_ESGM.secaoPdf(P, s); /* análise de risco da materialidade, com a matriz desenhada */
    if (window.KT_ESGN) KT_ESGN.secaoPdf(P, s); /* lentes, horizontes, clima (IFRS S2), prontidão regulatória e normas de referência */
    P.h2("Red flags ESG e recomendações para o contrato"); a.flags.length ? tabP(P, ["Nível", "Red flag", "Recomendação"], a.flags.map(f => [f.lvl === "alto" ? "alta" : "atenção", f.txt, ESGMA.recomendacoes({flags:[f]})[0] || ""]), [.1, .45, .45]) : P.para("Nenhuma red flag ESG.", {size:9});
    P.h2("Práticas ESG (questionário)"); const A = s.esgQ || {}, rot = {sim:"Sim", parcial:"Parcial", nao:"Não", na:"Não se aplica"};
    tabP(P, ["Pilar", "Pergunta", "Resposta"], Q.map(([id, t, txt]) => [PIL[t], txt, rot[A[id]?.v] || "não respondida"]), [.08, .74, .18]);
    if (R.pr.lac.length) P.para(`Lacunas de prática: ${R.pr.lac.map(x => x.txt.replace(/\?$/, "")).join("; ")}.`, {size:8.5});
    P.semTermos = false;
    if (R.ex.length){ P.h2("Investidores que exigem ESG"); tabP(P, ["Investidor", "Critério", "Aderência"], R.ex.map(({v, r}) => [v.nome, r.padrao ? "padrão internacional" : "tese ESG", (r.ok ? "aderente" : "fora") + (r.motivos.length > (r.padrao ? 1 : 0) ? ": " + r.motivos.slice(r.padrao ? 1 : 0).join("; ") : "")]), [.3, .2, .5]); } }
  async function pdfTarget(s){ if (!s) return; const R = RR(), P = KTPdf(), nome = s.mandato?.codinome || s.nome;
    R.capa(P, "Relatório de sustentabilidade (ESG)", nome, [["Segmento", s.perfil?.segmento || s.segmento || "-"], ["Localização", [s.municipio, s.uf].filter(Boolean).join("/") || "-"], ["Emitido em", new Date().toLocaleDateString("pt-BR")]]);
    let n = 0; secoesTarget(P, s, t => R.sec(P, ++n, t));
    P.para("Pré-análise automática a partir do dossiê, do questionário de práticas, do endereço e do setor e dos pacotes ESG das cadeias. Não substitui diligência ambiental de campo nem verificação de terceira parte. Confidencial.", {size:8});
    await rptSave(P.out(`Sustentabilidade · ${nome}`, `Kinsey Capital · Relatório de sustentabilidade · ${nome} · confidencial`), R.arq(s, "sustentabilidade", "pdf"), "application/pdf"); }
  async function pdfInvest(v){ if (!v) return; const R = RR(), P = KTPdf(), L = S.suppliers.filter(t => t.nivel === "N3" && t.etapa !== "descartada").map(t => ({t, r:aderencia(v, t), R:resumo(t)})).sort((a, b) => (b.r.ok - a.r.ok) || ((b.R.nota ?? -1) - (a.R.nota ?? -1)));
    R.capa(P, "Relatório de sustentabilidade · oportunidades ESG", v.nome, [["Critério", temTese(v) ? "Tese ESG cadastrada" : "Padrão internacional (investidor estrangeiro)"], ["Targets aderentes", `${L.filter(x => x.r.ok).length} de ${L.length}`], ["Emitido em", new Date().toLocaleDateString("pt-BR")]]);
    R.sec(P, 1, "Targets pela aderência ESG");
    tabP(P, ["Target", "Sustentab.", "ESG", "Práticas", "Aderência"], L.map(({t, r, R: Z}) => [t.mandato?.codinome || t.nome, Z.nota, Z.a.nota, Z.pr.nota, (r.ok ? "aderente" : "fora") + (r.motivos.length > (r.padrao ? 1 : 0) ? ": " + r.motivos.slice(r.padrao ? 1 : 0).join("; ") : "")]), [.24, .1, .08, .1, .48]);
    P.para("Antes do NDA do mandato, cada target aparece só pelo nome-código. Notas de 0 a 100; sustentabilidade = média da nota ESG consolidada e da nota de práticas.", {size:8});
    let n = 1; P.semTermos = true; L.filter(x => x.r.ok).slice(0, 5).forEach(({t}) => { R.sec(P, ++n, `${t.mandato?.codinome || t.nome} · resumo ESG`); const Z = resumo(t);
      tabP(P, ["Tema", "Impacto", "Financeiro", "Quadrante"], Z.M.filter(m => m.material).map(m => [m.nome, String(m.impacto).replace(".", ","), String(m.fin).replace(".", ","), m.q]), [.4, .15, .15, .3]);
      Z.a.flags.slice(0, 5).forEach(f => P.para(`• ${f.lvl === "alto" ? "Red flag alta" : "Atenção"}: ${f.txt}`, {size:8.5})); });
    await rptSave(P.out(`Sustentabilidade · ${v.nome}`, `Kinsey Capital · Oportunidades ESG · ${v.nome} · confidencial`), R.arq(v, "sustentabilidade_investidor", "pdf"), "application/pdf"); }
  /* seção ESG no relatório de Due Diligence */
  function ddSecao(P, s, o){ try{ o.sec("ESG e sustentabilidade"); secoesTarget(P, s, t => P.h2(t)); }catch(e){ console.warn("ESG na DD", e); } P.semTermos = false; }
  function ddResumo(P, s){ try{ const R = resumo(s); P.h2("ESG e sustentabilidade"); P.para(`Nota de sustentabilidade ${R.nota ?? "—"}/100 (ESG consolidada ${R.a.nota ?? "—"}, práticas ${R.pr.nota ?? "—"}). Temas materiais: ${R.M.filter(m => m.material).map(m => `${m.nome} (${m.q})`).join("; ") || "nenhum"}. ${R.a.flags.filter(f => f.lvl === "alto").length} red flag(s) ESG alta(s).`, {size:9}); }catch(e){} }

  /* ---------- telas ---------- */
  const _rsb = renderSupBody;
  renderSupBody = function(){ const r = _rsb.apply(this, arguments); try{ if (S.supTab !== "risco") return r; const s = supById(S.openSup), b = $("#sup-body"); if (!s || !b || $("#esgp-alvo", b) || $("#esgp-inv", b)) return r;
    const h = s.nivel === "N3" ? cartaoTarget(s) : s.nivel === "N1" ? cartaoInvest(s) : ""; if (!h) return r; const w = document.createElement("div"); w.innerHTML = h; const el = w.firstElementChild, ref = $("#esgma-forn", b);
    if (ref) ref.after(el); else { const why = b.querySelector(".why"); if (why) why.after(el); else b.prepend(el); }
    bindCartao(b, s); $$("[data-esgp-inv]", b).forEach(x => x.onclick = () => pdfInvest(supById(x.dataset.esgpInv)).catch(e => { console.error(e); toast("Não foi possível gerar o relatório"); })); }catch(e){ console.warn("práticas ESG", e); } return r; };
  /* investidor: o cartão fica na aba M&A do dossiê (investidores não têm aba Risco) */
  { const _ma = EXT_TABS.ma; if (_ma) EXT_TABS.ma = (s, b, r) => { _ma(s, b, r); if (s.nivel !== "N1" || b.querySelector("#esgp-inv")) return; try{ const h = cartaoInvest(s); if (!h) return; const w = document.createElement("div"); w.innerHTML = h; (b.firstElementChild || b).appendChild(w.firstElementChild);
      $$("[data-esgp-inv]", b).forEach(x => x.onclick = () => pdfInvest(supById(x.dataset.esgpInv)).catch(e => { console.error(e); toast("Não foi possível gerar o relatório"); })); }catch(e){ console.warn("ESG do investidor", e); } }; }
  /* aba ESG: nota de sustentabilidade, risco pelo endereço e investidores que exigem ESG */
  if (EXT_VIEWS.esg){ const _v = EXT_VIEWS.esg; EXT_VIEWS.esg = function(){ _v.apply(this, arguments); const h = $("#esg"); if (!h || $("#esgp-aba", h)) return;
    const T = S.suppliers.filter(s => s.nivel === "N3" && s.etapa !== "descartada").map(s => ({s, R:resumo(s)})), EX = exigentes();
    const w = document.createElement("div"); w.id = "esgp-aba"; w.style.cssText = "display:flex;flex-direction:column;gap:14px;margin-top:14px";
    w.innerHTML = `<div class="card" style="display:flex;flex-direction:column;gap:8px"><h3>Sustentabilidade por target · endereço, práticas e materialidade</h3>
        <div class="tbl"><table><thead><tr><th>Target</th><th>Local</th><th class="dd-num">Sustentab.</th><th class="dd-num">Práticas</th><th>Temas materiais</th><th>Investidores ESG aderentes</th><th></th></tr></thead><tbody>${T.map(({s, R}) => `<tr><td><b>${esc(s.mandato?.codinome || s.nome)}</b></td><td style="font-size:12px">${esc([s.municipio, s.uf].filter(Boolean).join("/") || "—")}${R.L.length ? `<div class="sub" style="margin:0;font-size:11px">${esc(R.L[0].txt.split(": ").slice(-1)[0])}</div>` : ""}</td>
          <td class="dd-num" style="color:${cor(R.nota)}"><b>${R.nota ?? "—"}</b></td><td class="dd-num">${R.pr.nota ?? "—"} <span class="sub" style="font-size:11px">(${R.pr.resp}/${R.pr.total})</span></td><td style="font-size:12px">${esc(R.M.filter(m => m.material).map(m => m.nome).join(", ") || "—")}</td><td style="font-size:12px">${R.ex.filter(x => x.r.ok).length} de ${R.ex.length}</td>
          <td><button type="button" class="btn sm" data-esgp-pdf="${s.id}">Relatório</button></td></tr>`).join("") || `<tr><td colspan="7" class="sub">Nenhum target.</td></tr>`}</tbody></table></div>
        <p class="sub" style="margin:0;font-size:12px">Abra o dossiê do target (aba Risco) para responder o questionário de práticas ESG. A nota de sustentabilidade é a média da nota ESG consolidada e da nota de práticas.</p></div>
      <div class="card" style="display:flex;flex-direction:column;gap:8px"><h3>Investidores que exigem ESG (${EX.length})</h3><p class="sub" style="margin:0;font-size:12px">Com tese ESG cadastrada (nota mínima, exclusões, cadeia monitorada) ou estrangeiros, que costumam seguir a SFDR e a Taxonomia da UE ou os Padrões de Desempenho do IFC.</p>
        ${EX.length ? `<div class="tbl"><table><thead><tr><th>Investidor</th><th>País</th><th>Critério</th><th>Targets aderentes</th><th></th></tr></thead><tbody>${EX.map(v => { const n = T.filter(({s}) => aderencia(v, s).ok).length, tz = teseDe(v);
          return `<tr><td><b>${esc(v.nome)}</b></td><td>${esc(v.pais || "Brasil")}</td><td style="font-size:12px">${temTese(v) ? `nota mín. ${tz.notaMin || "—"}; exclui ${(tz.exclusoes || []).join(", ") || "—"}${tz.exigeCadeiaMonitorada ? "; exige cadeia monitorada" : ""}` : "padrão internacional"}</td><td>${n} de ${T.length}</td><td><button type="button" class="btn sm" data-esgp-inv="${v.id}">Relatório</button></td></tr>`; }).join("")}</tbody></table></div>` : `<div class="empty">Nenhum investidor com tese ESG ou estrangeiro. Cadastre a tese ESG no investidor (Base inicial).</div>`}</div>`;
    w.setAttribute("data-sem-termos", ""); h.appendChild(w);
    $$("[data-esgp-pdf]", w).forEach(b => b.onclick = () => pdfTarget(supById(b.dataset.esgpPdf)).catch(e => { console.error(e); toast("Não foi possível gerar o relatório"); }));
    $$("[data-esgp-inv]", w).forEach(b => b.onclick = () => pdfInvest(supById(b.dataset.esgpInv)).catch(e => { console.error(e); toast("Não foi possível gerar o relatório"); })); }; }
  /* nome da aba: só "ESG" no menu (a dica mostra "ESG e sustentabilidade") */
  setTimeout(() => { const b = document.querySelector('nav.tabs [data-go="esg"]'); if (b){ const t = [...b.childNodes].find(n => n.nodeType === 3 && n.textContent.trim()); if (t) t.textContent = "ESG"; b.title = "ESG e sustentabilidade"; } }, 0);
  window.KT_ESGP = {Q, praticas, local, materialidade, exigentes, aderencia, resumo, pdfTarget, pdfInvest, ddSecao, ddResumo};
})();
