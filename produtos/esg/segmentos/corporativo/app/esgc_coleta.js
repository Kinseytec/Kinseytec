/* ================= COLETA DE REQUISITOS, B3/CVM E ÍNDICES DE CONTEÚDO =================
   A norma manda, o sistema organiza: cada requisito do catálogo (esgc_catalogo.js) vira um item de coleta com
   situação, resposta, evidência, responsável, prazo e histórico. Os requisitos aparecem conforme o porte (VSME para
   pequenas e médias; CBPS 01/02, GRI, CVM e B3 para grandes e listadas), a escolha do módulo e os temas materiais
   (GRI 3-3 de cada tema). Itens ligados a outros módulos (materialidade, GEE, clima, cadeia) podem ser preenchidos
   com os dados do sistema em um toque. Também: "pratique ou explique" do Formulário de Referência (item 1.9) e do
   Anexo ASG da B3, autoavaliação ISE B3 e índices de conteúdo (IFRS S1/S2, VSME, GRI, ESRS, SASB, ODS, B3).
   Documento: esg_coleta. */
const ESGC_COL = (() => {
  if (!ESGC) return null;
  const C = ESGCAT, d = () => ESGC.doc("esg_coleta");
  const ST = [["aberto", "Aberto"], ["respondido", "Respondido"], ["revisado", "Revisado pelo analista"], ["aprovado", "Aprovado pela empresa"], ["na", "Não se aplica (justificar)"], ["nm", "Não material (justificar)"]];
  const OK = ["respondido", "revisado", "aprovado", "na", "nm"];
  /* requisitos da empresa: catálogo + gestão de cada tema material (GRI 3-3) no modo grande */
  function lista(){ const op = ESGC.opcoes(), L = C.requisitos(op).map(r => ({...r}));
    if (op.porte === "grande" && typeof ESGC_MAT !== "undefined") ESGC_MAT.calcular().filter(t => t.material).forEach(t =>
      L.push({id: "tm-" + t.id, norma: `GRI 3-3 · ${t.gri.join(", ")} · ${t.esrs}`, grupo: "Temas materiais", titulo: `Gestão do tema: ${t.nome}`, pergunta: `Impactos, riscos e oportunidades; políticas; ações; metas e indicadores (${t.gri.join(", ")}; SASB: ${t.sasb.join("; ")}); acompanhamento da eficácia.`, evidencia: "Políticas, indicadores e metas do tema", porte: ["grande"], tipo: "texto", tema: t.id}));
    return L; }
  const item = id => (d().req || {})[id] || {};
  function progresso(){ const L = lista(), ok = L.filter(r => OK.includes(item(r.id).st) && (String(item(r.id).resp || "").trim() || ["na", "nm"].includes(item(r.id).st))).length; return {n: L.length, ok, pct: L.length ? Math.round(ok / L.length * 100) : 0}; }

  /* ---------- respostas com dados do sistema ---------- */
  function auto(r){ const a = ESGC.avaliar(), mat = a.M.filter(t => t.material), G = typeof ESGC_GHG !== "undefined" ? ESGC_GHG : null, ind = ESGC.cfg().ind || {};
    const matTxt = () => `Temas materiais (limiar ${fmt(ESGC_MAT ? ESGC_MAT.lim() : 2.5, 1)}): ${mat.map(t => `${t.nome} (impacto ${fmt(t.impacto, 1)}, financeira ${fmt(t.fin, 1)}, lente ${t.lente})`).join("; ") || "nenhum"}. Fontes da lista longa: SASB (${(C.SETORES[ESGC.cfg().setor] || {sics: "setor não informado"}).sics}), GRI, ESRS, IFRS S2 e evidências da cadeia de fornecimento.`;
    const cad = () => `Cadeia mapeada: ${a.c.n} fornecedores (N1 ${a.c.porNivel.N1}, N2 ${a.c.porNivel.N2}, N3 ${a.c.porNivel.N3}); nota ESG média ${ESGC.n0(a.c.nota)}; ${a.c.faixas.critico} com nota crítica; rastreio até a origem em ${a.c.rastreio.n1ComCadeiaAteN3} de ${a.c.rastreio.n1} fornecedores diretos.`;
    const ghg = () => G && G.total().temDados ? G.texto() : null;
    const M = {"s1-base-fontes": matTxt, "s1-est-ro": matTxt, "gri-3-1": matTxt, "fr-asg-mat": matTxt, "c1": null,
      "gri-2-29": () => `Consulta às partes interessadas (${C.PARTES.map(p => p[1]).join(", ")}) registrada por tema na matriz de materialidade${ESGC_MAT && ESGC_MAT.validada() ? ", validada pela administração" : ""}.${window.ESGC_PARTES ? (s => s.n || s.eng ? ` ${s.n} stakeholder(s) mapeado(s) por influência e interesse; ${s.resp} resposta(s) de ${s.gruposResp.length} grupo(s); ${s.eng} engajamento(s) registrado(s)${s.queixas ? `, incluindo ${s.queixas} reclamação(ões)` : ""}.` : "")(ESGC_PARTES.status()) : ""}`,
      "fr-asg-ods": () => { const o = [...new Set(mat.flatMap(t => t.ods))].sort((x, y) => x - y); return o.length ? `ODS ligados aos temas materiais: ${o.map(n => `${n} (${C.ODS[n - 1]})`).join("; ")}.` : null; },
      "s1-est-cadeia": cad, "gri-2-6": cad, "b3": ghg, "s2-met-ghg": ghg, "fr-asg-gee": ghg, "b3-ico2": ghg, "br-sbce": ghg,
      "c4": () => G ? G.riscosTexto() : null, "s2-est-ro": () => G ? G.riscosTexto() : null,
      "b8": () => ind.empregados ? `${ind.empregados} empregados${ind.ano ? ` em ${ind.ano}` : ""}.` : null,
      "b6": () => ind.agua ? `Captação de água: ${ind.agua} m³${ind.ano ? ` em ${ind.ano}` : ""}.` : null,
      "b7": () => ind.residuos ? `Resíduos gerados: ${ind.residuos} t; reciclados ou reaproveitados: ${ind.reciclados || "—"}%.` : null,
      "b9": () => ind.acidentes ? `Taxa de frequência de acidentes: ${ind.acidentes} por milhão de horas trabalhadas.` : null,
      "c9": () => ind.mulheresLid ? `Mulheres na liderança: ${ind.mulheresLid}%.` : null};
    G && C.S2_TRANSVERSAIS.slice(1).forEach(([id]) => { M[id] = () => G.transversal(id); });
    const f = M[r.id]; return f ? f() : null; }

  /* ---------- gravação ---------- */
  function salva(id, patch){ const R = {...(d().req || {})}, x = {...(R[id] || {})};
    if (patch.st && patch.st !== x.st) x.hist = [...(x.hist || []), {em: nowISO(), por: Store.me.id || "", st: patch.st}].slice(-20);
    R[id] = {...x, ...patch}; return ESGC.grava("esg_coleta", {req: R}); }

  /* ---------- aba Coleta ---------- */
  let filtro = "todos";
  function render(h){
    const L = lista(), pr = progresso(), ro = ESGC.ro(), grupos = [...new Set(L.map(r => r.grupo))];
    const mostra = r => filtro === "todos" || (filtro === "pend" ? !OK.includes(item(r.id).st) : filtro === "conferir" ? r.conferir : r.grupo === filtro);
    h.innerHTML = `${ESGC.card(`Coleta de dados · ${pr.ok} de ${pr.n} requisitos concluídos (${pr.pct}%)`, `<div class="prog" style="height:8px"><i style="width:${pr.pct}%"></i></div>
      <div class="filters" style="flex-wrap:wrap">${[["todos", "Todos"], ["pend", "Pendentes"], ["conferir", "Conferir norma"], ...grupos.map(g => [g, g])].map(([k, l]) => `<button type="button" class="fbtn" data-colf="${esc(k)}" aria-pressed="${filtro === k}">${esc(l)}</button>`).join("")}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm" id="col-csv">Planilha de coleta (.csv)</button>${ro ? "" : `<button type="button" class="btn sm ghost" id="col-auto">Preencher com os dados do sistema</button>`}</div>`,
      ESGC.opcoes().porte === "pme" ? "Base VSME (módulo básico B1 a B11; o abrangente C1 a C9 entra quando escolhido em Empresa) e obrigações brasileiras." : "Base CBPS 01/02 (IFRS S1 e S2), regime CVM, GRI, Formulário de Referência item 1.9 e B3. Gestão de cada tema material (GRI 3-3) entra automaticamente.")}
      ${grupos.map(g => { const R = L.filter(r => r.grupo === g && mostra(r)); if (!R.length) return ""; return ESGC.card(esc(g), R.map(r => { const x = item(r.id), au = !ro && !String(x.resp || "").trim() ? auto(r) : null;
        return `<div style="border-top:1px solid var(--line);padding-top:10px;display:flex;flex-direction:column;gap:6px">
          <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><div><b>${esc(r.titulo)}</b> <span class="sub" style="margin:0;font-size:11px">${esc(r.norma)}${r.conferir ? " · <span style='color:var(--warn)'>conferir texto vigente</span>" : ""}${r.sensivel ? " · dado sensível (LGPD): só com consentimento" : ""}</span></div>
            <div style="display:flex;gap:6px;align-items:center">${ESGC.sel(`data-colst="${r.id}" style="max-width:190px"`, x.st || "aberto", ST)}</div></div>
          <div class="sub" style="margin:0">${esc(r.pergunta)} <i>Evidência: ${esc(r.evidencia)}.</i></div>
          <textarea data-colk="resp" data-colid="${r.id}" placeholder="Resposta${r.unidade ? ` (${r.unidade})` : ""}" ${ro}>${esc(x.resp || "")}</textarea>
          ${au ? `<div class="sub" style="margin:0;font-size:11.5px">Do sistema: ${esc(au)} <button type="button" class="btn sm ghost" data-colau="${r.id}">Usar</button></div>` : ""}
          <div class="form" style="grid-template-columns:2fr 1fr 1fr;gap:6px"><input data-colk="evid" data-colid="${r.id}" placeholder="Evidência (link ou documento)" value="${esc(x.evid || "")}" ${ro}><input data-colk="respons" data-colid="${r.id}" placeholder="Responsável" value="${esc(x.respons || "")}" ${ro}><input type="date" data-colk="prazo" data-colid="${r.id}" value="${esc(x.prazo || "")}" ${ro}></div></div>`; }).join("")); }).join("")}`;
    $$("[data-colf]", h).forEach(b => b.onclick = () => { filtro = b.dataset.colf; render(h); });
    $$("[data-colst]", h).forEach(s => s.onchange = () => { salva(s.dataset.colst, {st: s.value}); render(h); });
    $$("[data-colk]", h).forEach(i => i.onchange = () => salva(i.dataset.colid, {[i.dataset.colk]: i.value}));
    $$("[data-colau]", h).forEach(b => b.onclick = () => { const r = L.find(x => x.id === b.dataset.colau), t = auto(r); if (t){ salva(r.id, {resp: t, st: item(r.id).st && item(r.id).st !== "aberto" ? item(r.id).st : "respondido", fonte: "sistema"}); render(h); } });
    const q = (id, f) => { const e = $(id, h); if (e) e.onclick = f; };
    q("#col-csv", () => csv(L));
    q("#col-auto", () => { let n = 0; L.forEach(r => { if (String(item(r.id).resp || "").trim()) return; const t = auto(r); if (t){ salva(r.id, {resp: t, st: "respondido", fonte: "sistema"}); n++; } }); toast(n ? `${n} requisito(s) preenchido(s) com os dados do sistema` : "Nada novo para preencher"); render(h); });
  }
  function csv(L){ const q = v => `"${String(v ?? "").replace(/"/g, '""')}"`, sl = Object.fromEntries(ST);
    const linhas = [["Grupo", "Norma", "Requisito", "Pergunta", "Evidência esperada", "Situação", "Resposta", "Evidência", "Responsável", "Prazo", "Conferir norma"].map(q).join(";"),
      ...L.map(r => { const x = item(r.id); return [r.grupo, r.norma, r.titulo, r.pergunta, r.evidencia, sl[x.st || "aberto"], x.resp, x.evid, x.respons, x.prazo, r.conferir ? "sim" : ""].map(q).join(";"); })];
    rptSave(new TextEncoder().encode("﻿" + linhas.join("\n")), `KinseyTec_ESG_coleta_${new Date().toISOString().slice(0, 10)}.csv`, "text/csv").then(() => toast("Planilha de coleta exportada")).catch(() => {}); }
  ESGC.aba({id: "coleta", nome: "Coleta", ordem: 4, render});

  /* ---------- aba Governança e B3 (grandes e listadas) ---------- */
  function renderGov(h){ const g = d().gov || {}, ro = ESGC.ro(), op = ESGC.opcoes(), B = C.REQ.filter(r => r.grupo === "B3 e CVM" || r.grupo === "Regime CVM");
    const ise = g.ise || {}, mIse = (() => { const v = C.ISE.map(x => num(ise[x])).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; })();
    h.innerHTML = `
    ${op.listada ? "" : ESGC.card("Empresa não marcada como listada", `<p class="sub" style="margin:0">Os itens da CVM e da B3 valem para companhias abertas. Marque "listada" em Empresa para incluí-los na coleta e no relatório; abaixo, servem de preparação.</p>`)}
    ${ESGC.card("Regime CVM do relatório de sustentabilidade", `<ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:4px">
      <li>Resolução CVM 193/2023 e Resoluções 217, 218 e 219/2024: CBPS 01 (IFRS S1) e CBPS 02 (IFRS S2), obrigatórios para companhias abertas a partir de 2026.</li>
      <li><b>Resolução CVM 244/2026 (29/05/2026): o relatório passou a ser voluntário.</b> Quem opta segue o CBPS 01 e 02 por inteiro, com asseguração de auditor independente registrado na CVM e compromisso mínimo de 3 exercícios seguidos.</li>
      <li>Formulário de Referência (Resolução CVM 59/2021), item 1.9: informações ASG no modelo "pratique ou explique".</li>
      <li>B3 · Anexo ASG do Regulamento do Emissor: uma mulher e um membro de comunidade sub-representada no conselho ou na diretoria estatutária, informados no Formulário de Referência (pratique ou explique).</li></ul>`, "Situação registrada em 29/11/2026: confira o texto vigente na CVM e na B3 antes de cada relatório.")}
    ${ESGC.card("Pratique ou explique · Formulário de Referência (item 1.9) e Anexo ASG", `<div class="tbl"><table><thead><tr><th>Item</th><th>Situação</th><th>Prática ou explicação</th></tr></thead><tbody>${B.map(r => { const x = item(r.id);
      return `<tr><td style="min-width:220px"><b>${esc(r.titulo)}</b><div class="sub" style="margin:0;font-size:11px">${esc(r.norma)}</div></td><td>${ESGC.sel(`data-gvp="${r.id}"`, x.pratica || "", [["", "—"], ["pratica", "Pratica"], ["parcial", "Parcial"], ["explica", "Não pratica (explica)"]])}</td><td style="min-width:240px"><textarea data-colk="resp" data-colid="${r.id}" ${ro}>${esc(x.resp || "")}</textarea></td></tr>`; }).join("")}</tbody></table></div>`, "A CVM apontou explicações vazias e genéricas no item 1.9: explique o motivo concreto, o plano e o prazo.")}
    ${ESGC.card("Composição do conselho e da diretoria (diversidade)", `<div class="form" style="grid-template-columns:repeat(auto-fit,minmax(180px,1fr))">${[["cons", "Membros do conselho"], ["consM", "Mulheres no conselho"], ["consSub", "Comunidade sub-representada (conselho)"], ["dir", "Diretores estatutários"], ["dirM", "Mulheres na diretoria"], ["dirSub", "Comunidade sub-representada (diretoria)"], ["indep", "Conselheiros independentes"], ["remESG", "Remuneração variável ligada a metas ESG (%)"]].map(([k, l]) => `<div class="fld"><label>${l}</label><input data-gv="${k}" inputmode="numeric" value="${esc(g[k] || "")}" ${ro}></div>`).join("")}</div>
      <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-gvc="consent" ${g.consent ? "checked" : ""} ${ro}> Dados de diversidade por autodeclaração, com consentimento dos titulares (LGPD, dado sensível)</label>
      <p class="sub" style="margin:0">${(num(g.consM) || 0) + (num(g.dirM) || 0) > 0 && (num(g.consSub) || 0) + (num(g.dirSub) || 0) > 0 ? "✓ Atende à medida do Anexo ASG (ao menos uma mulher e um membro de comunidade sub-representada)." : "Medida do Anexo ASG ainda não atendida: explicar no Formulário de Referência."}</p>`)}
    ${ESGC.card(`Autoavaliação ISE B3 ${mIse != null ? `· média ${fmt(mIse, 1)} de 5` : ""}`, `<div class="tbl"><table><thead><tr><th>Dimensão</th><th>Maturidade (0 a 5)</th></tr></thead><tbody>${C.ISE.map(x => `<tr><td>${esc(x)}</td><td><input type="number" min="0" max="5" step="1" data-gvi="${esc(x)}" value="${esc(ise[x] ?? "")}" ${ro}></td></tr>`).join("")}</tbody></table></div>`, "0 = inexistente · 1 = inicial · 2 = em implantação · 3 = implantado · 4 = medido com metas · 5 = referência com verificação externa. Confira as dimensões e o calendário da edição vigente do ISE B3.")}`;
    const sg = patch => ESGC.grava("esg_coleta", {gov: {...(d().gov || {}), ...patch}});
    $$("[data-gvp]", h).forEach(s => s.onchange = () => { salva(s.dataset.gvp, {pratica: s.value, st: s.value ? "respondido" : item(s.dataset.gvp).st}); });
    $$("[data-colk]", h).forEach(i => i.onchange = () => salva(i.dataset.colid, {[i.dataset.colk]: i.value}));
    $$("[data-gv]", h).forEach(i => i.onchange = () => { sg({[i.dataset.gv]: i.value}); render2(h); });
    $$("[data-gvc]", h).forEach(i => i.onchange = () => sg({consent: i.checked}));
    $$("[data-gvi]", h).forEach(i => i.onchange = () => { sg({ise: {...((d().gov || {}).ise || {}), [i.dataset.gvi]: i.value}}); render2(h); });
  }
  const render2 = h => setTimeout(() => renderGov(h), 0);
  ESGC.aba({id: "gov", nome: "Governança e B3", ordem: 6, so: "grande", render: renderGov});

  /* ---------- índices de conteúdo ---------- */
  const SECAO = {"Base": "Sobre o relatório", "Governança": "Governança", "Estratégia": "Estratégia", "Gestão de riscos": "Gestão de riscos", "Métricas e metas": "Métricas e metas", "GRI": "Perfil e materialidade", "B3 e CVM": "Governança e B3", "Regime CVM": "Sobre o relatório",
    "Ambiental": "Indicadores ambientais", "Social": "Indicadores sociais", "Abrangente": "Estratégia e riscos", "Brasil": "Conformidade legal", "Temas materiais": "Temas materiais"};
  function indices(){ const L = lista(), sl = Object.fromEntries(ST), M = typeof ESGC_MAT !== "undefined" ? ESGC_MAT.calcular() : [], mat = M.filter(t => t.material), set = C.SETORES[ESGC.cfg().setor];
    const sit = r => { const x = item(r.id); return x.st === "na" || x.st === "nm" ? `Omitido: ${sl[x.st].replace(" (justificar)", "")}${x.resp ? ` · ${x.resp}` : ""}` : OK.includes(x.st) ? "Respondido" : "Pendente"; };
    const norma = re => L.filter(r => re.test(r.norma)).map(r => ({cod: r.norma, item: r.titulo, onde: SECAO[r.grupo] || r.grupo, sit: sit(r)}));
    return {
      ifrs: norma(/CBPS|IFRS|CVM 193|CVM 244/), vsme: norma(/VSME/), b3: norma(/FR item|B3|ICO2|ISE|GHG Protocol/),
      gri: [...norma(/^GRI/).filter(x => !/GRI 3-3/.test(x.cod)), ...mat.map(t => ({cod: t.gri.join(", "), item: t.nome, onde: "Temas materiais", sit: OK.includes(item("tm-" + t.id).st) ? "Respondido" : "Pendente"}))],
      esrs: M.map(t => ({cod: t.esrs, item: t.nome, onde: t.material ? "Temas materiais" : "—", sit: t.material ? `Material (${t.lente})` : "Não material"})),
      sasb: set ? mat.flatMap(t => t.sasb.map(s => ({cod: set.sics, item: s, onde: t.nome, sit: "Material"}))) : [],
      ods: [...new Set(mat.flatMap(t => t.ods))].sort((a, b) => a - b).map(n => ({cod: "ODS " + n, item: C.ODS[n - 1], onde: mat.filter(t => t.ods.includes(n)).map(t => t.nome.split(" (")[0]).join("; "), sit: "Ligado a tema material"}))}; }
  function renderIdx(h){ const I = indices(), op = ESGC.opcoes();
    const tab = (titulo, L, sub) => L.length ? ESGC.card(`${titulo} (${L.length})`, `<div class="tbl"><table><thead><tr><th>Código</th><th>Conteúdo</th><th>Onde no relatório</th><th>Situação</th></tr></thead><tbody>${L.map(x => `<tr><td class="mono" style="font-size:11.5px;min-width:110px">${esc(x.cod)}</td><td>${esc(x.item)}</td><td style="font-size:12px">${esc(x.onde)}</td><td style="font-size:12px;color:${/Pendente/.test(x.sit) ? "var(--warn)" : "inherit"}">${esc(x.sit)}</td></tr>`).join("")}</tbody></table></div>`, sub) : "";
    h.innerHTML = (op.porte === "pme" ? tab("Índice VSME (EFRAG)", I.vsme, "Módulo básico e, se escolhido, abrangente.") : tab("Índice CBPS 01 e 02 (IFRS S1 e S2) e regime CVM", I.ifrs, "Declaração de conformidade só quando todos os requisitos aplicáveis estiverem respondidos ou justificados."))
      + tab("Índice GRI", I.gri, "Conteúdos universais (GRI 2 e 3) e normas temáticas dos temas materiais.") + tab("ESRS (correspondência, para clientes e investidores europeus)", I.esrs) + tab("SASB (setor e temas materiais)", I.sasb, "Confira as métricas da norma do setor no site da IFRS Foundation.")
      + tab("Objetivos de Desenvolvimento Sustentável", I.ods) + (op.porte === "grande" ? tab("Formulário de Referência (item 1.9), B3 e GHG Protocol", I.b3) : "")
      + ESGC.card("Glossário", `<p class="sub" style="margin:0"><b>CBPS</b>: Comitê Brasileiro de Pronunciamentos de Sustentabilidade (CBPS 01 = IFRS S1, requisitos gerais; CBPS 02 = IFRS S2, clima). <b>GRI</b>: Global Reporting Initiative (impacto). <b>ESRS</b>: normas europeias de relato (CSRD). <b>SASB</b>: normas setoriais da IFRS Foundation. <b>VSME</b>: norma voluntária da EFRAG para pequenas e médias empresas. <b>FR 1.9</b>: item ASG do Formulário de Referência da CVM. <b>ODS</b>: Objetivos de Desenvolvimento Sustentável da ONU.</p>`)
      + `<div><button type="button" class="btn sm" id="idx-csv">Índices (.csv)</button></div>`;
    $("#idx-csv", h).onclick = () => { const q = v => `"${String(v ?? "").replace(/"/g, '""')}"`, out = [["Índice", "Código", "Conteúdo", "Onde no relatório", "Situação"].map(q).join(";")];
      Object.entries(I).forEach(([k, L]) => L.forEach(x => out.push([k.toUpperCase(), x.cod, x.item, x.onde, x.sit].map(q).join(";"))));
      rptSave(new TextEncoder().encode("﻿" + out.join("\n")), `KinseyTec_ESG_indices_${new Date().toISOString().slice(0, 10)}.csv`, "text/csv").then(() => toast("Índices exportados")).catch(() => {}); };
  }
  ESGC.aba({id: "indices", nome: "Índices", ordem: 7, render: renderIdx});
  return {lista, progresso, item, indices, auto, ST, OK};
})();
window.ESGC_COL = ESGC_COL;
