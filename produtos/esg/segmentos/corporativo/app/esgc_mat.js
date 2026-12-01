/* ================= DUPLA MATERIALIDADE (todas as bases internacionais) =================
   Lista longa de temas (ESRS E1-E5, S1-S4, G1; GRI temáticas; categorias SASB do setor; clima da IFRS S2; temas das
   cadeias KinseyTec), cada um com duas lentes separadas:
   · IMPACTO (GRI 3 e ESRS 1): severidade = média de escala, alcance e irremediabilidade (esta só nos negativos);
     impacto real = severidade; potencial = severidade × probabilidade ÷ 5; nos temas sociais (direitos humanos) a
     severidade prevalece sobre a probabilidade (ESRS 1, §45); positivos = média de escala e alcance × probabilidade ÷ 5.
   · FINANCEIRA (IFRS S1 / CBPS 01): probabilidade × magnitude ÷ 5 do efeito em caixa, financiamento ou custo de
     capital, em cada horizonte (curto, médio, longo); vale o maior.
   · Partes interessadas (GRI 2-29 e 3-1): média ponderada por grupo; entra como referência ou com o peso que a
     empresa definir (padrão 0%).
   · Sugestão automática (quando o tema ainda não foi avaliado): evidências da cadeia (esg.js), relevância SASB do
     setor, lacunas do diagnóstico de práticas e, para clima, a exigência da IFRS S2.
   Material: impacto OU financeira ≥ limiar (padrão 2,5). Clima nunca sai da avaliação: se não for material, precisa
   de justificativa (IFRS S2). Validação com data, responsável e ata (governança da IFRS S1). Ano anterior guardado
   para mostrar o que mudou. Pequenas e médias: 12 temas e uma nota por lente (VSME). Documento: esg_mat. */
const ESGC_MAT = (() => {
  if (!ESGC) return null;
  const C = ESGCAT, d = () => ESGC.doc("esg_mat"), lim = () => { const v = num(d().limiar); return v != null && v > 0 && v <= 5 ? v : 2.5; };
  const pesoPartes = () => Math.max(0, Math.min(.5, (num(d().pesoPartes) || 0) / 100));
  /* notas de 0 a 5: aceita "4,5" e também "4.5" (campo numérico do navegador e respostas do link gravam com ponto) */
  const n5 = v => { const t = String(v ?? "").trim(), x = /^-?\d+\.\d+$/.test(t) ? parseFloat(t) : num(t); return x == null ? null : Math.max(0, Math.min(5, x)); };
  const media = L => { const V = L.filter(x => x != null); return V.length ? V.reduce((a, b) => a + b, 0) / V.length : null; };
  const r1 = v => v == null ? null : Math.round(v * 10) / 10;
  const lista = () => { const pme = ESGC.opcoes().porte === "pme", T = d().temas || {};
    return C.TEMAS.filter(t => T[t.id]?.inc != null ? T[t.id].inc : (!pme || C.TEMAS_PME.includes(t.id))); };

  /* ---------- sugestão automática ---------- */
  function sugestao(t, p, c){ const rel = (C.SETORES[ESGC.cfg().setor] || {rel: {}}).rel[t.id] || 0, ch = (c.T || []).find(x => x.id === t.base) || {impacto: 0, fin: 0};
    const L = (t.base && p.porT[t.base]) || [], gap = L.length ? 1 - L.reduce((a, x) => a + x, 0) / L.length : 0, grande = ESGC.opcoes().porte === "grande", w = t.base ? (t.cad ?? .25) : 0;
    const imp = Math.min(5, ch.impacto * w + rel * .9 + gap * 1.2), fin = Math.min(5, ch.fin * w + rel * .9 + gap * .6 + (t.s2 && grande ? .8 : 0));
    const pq = [ch.impacto || ch.fin ? `cadeia: impacto ${fmt(ch.impacto, 1)}, financeira ${fmt(ch.fin, 1)}` : "", rel ? `SASB do setor: relevância ${rel}` : "", gap ? `lacuna de prática ${Math.round(gap * 100)}%` : "", t.s2 && grande ? "clima exigido pela IFRS S2" : ""].filter(Boolean);
    return {imp: r1(imp), fin: r1(fin), pq: pq.join(" · ") || "sem evidência: avaliar"}; }

  /* ---------- notas avaliadas ---------- */
  function impactoAval(t, x){ const tipo = x.tipo || "neg_pot", esc_ = n5(x.esc), alc = n5(x.alc), irr = n5(x.irr), prob = n5(x.prob);
    if (x.impSimples != null && x.impSimples !== "") return n5(x.impSimples);
    if (tipo === "pos"){ const s = media([esc_, alc]); return s == null ? null : prob == null ? s : s * prob / 5; }
    const sev = media([esc_, alc, irr]); if (sev == null) return null;
    if (tipo === "neg_real") return sev;
    if (t.p === "S") return sev; /* direitos humanos: a severidade prevalece (ESRS 1, §45) */
    return prob == null ? sev : sev * prob / 5; }
  function finAval(x){ if (x.finSimples != null && x.finSimples !== "") return {v: n5(x.finSimples), h: null};
    let best = null, h = null; C.HORIZONTES.forEach(([k]) => { const y = x.fin?.[k] || {}, pp = n5(y.p), m = n5(y.m); if (pp != null && m != null){ const v = pp * m / 5; if (best == null || v > best){ best = v; h = k; } } });
    return {v: best, h}; }
  function partes(x){ const P = x.partes || {}; let s = 0, w = 0; C.PARTES.forEach(([k, , peso]) => { const v = n5(P[k]); if (v != null){ s += v * peso; w += peso; } }); return w ? s / w : null; }

  function calcular(p, c){ p = p || ESGC.praticas(); c = c || ESGC.cadeia(); const T = d().temas || {}, L = lim(), wP = pesoPartes();
    return lista().map(t => { const x = T[t.id] || {}, sg = sugestao(t, p, c), ia = impactoAval(t, x), fa = finAval(x), pa = partes(x);
      let impacto = ia ?? sg.imp, fin = fa.v ?? sg.fin; const avaliado = ia != null || fa.v != null;
      if (pa != null && wP){ impacto = impacto * (1 - wP) + pa * wP; fin = fin * (1 - wP) + pa * wP; }
      impacto = r1(impacto); fin = r1(fin);
      const calc = impacto >= L || fin >= L, material = x.val === "sim" ? true : x.val === "nao" ? false : calc;
      const lente = impacto >= L && fin >= L ? "dupla" : impacto >= L ? "impacto" : fin >= L ? "financeira" : "—";
      const quadrante = impacto >= L && fin >= L ? "Prioridade máxima" : impacto >= L ? "Impacto alto" : fin >= L ? "Exposição financeira" : "Monitorar";
      const ch = t.base ? (c.T || []).find(y => y.id === t.base) : null;
      return {...t, tipo: x.tipo || "", impacto, fin, material, calc, lente, quadrante, avaliado, sug: sg, partes: r1(pa), horiz: fa.h, just: x.just || "", val: x.val || "", exp: ch ? ch.exp : [],
        pendente: (!avaliado && !x.val) || (t.s2 && !material && !String(x.just || "").trim())}; })
      .sort((a, b) => (b.impacto + b.fin) - (a.impacto + a.fin)); }
  const validada = () => !!d().validacao?.em;

  /* matriz da empresa: bolhas numeradas e legenda (sem rótulos sobrepostos) */
  /* red flags por tema (para o alerta piscando na matriz) */
  const RF = () => { try{ return window.KT_ESGC ? KT_ESGC.avaliar().flags : []; }catch(e){ return []; } };
  /* tema das red flags da cadeia → um tema do catálogo (sem espalhar a mesma flag por vários temas) */
  const BASE_TEMA = {bio: "biod", pol: "polu", trab: "trab", com: "comun", cond: "etica", orig: "forn"};
  const doTema = (f, t) => f.tema === t.id || BASE_TEMA[f.tema] === t.id;
  const nivelRF = (t, F) => F.some(f => f.lvl === "alto" && doTema(f, t)) ? "alto" : F.some(f => doTema(f, t)) ? "medio" : "";
  function alerta(){ const F = RF(), A = F.filter(f => f.lvl === "alto"); if (!A.length) return "";
    return `<div class="mt-alerta" role="alert"><b>⚠ ATENÇÃO · ${A.length} red flag(s) alta(s)</b><span>${A.slice(0, 3).map(f => esc(f.txt)).join(" · ")}${A.length > 3 ? ` · e mais ${A.length - 3}` : ""}</span></div>`; }
  const VIVO = {E: "#2EE59D", S: "#FFC93C", G: "#3DB8FF"};
  function matriz(M, W = 560, H = 380){ const L = lim(), x = v => 46 + v / 5 * (W - 62), y = v => H - 38 - v / 5 * (H - 60), F = RF();
    const pts = M.map((t, i) => ({t, i: i + 1, cx: x(t.fin), cy: y(t.impacto), rf: nivelRF(t, F)}));
    /* afasta bolhas no mesmo ponto */
    pts.forEach((a, k) => { for (let j = 0; j < k; j++){ const b = pts[j]; if (Math.hypot(a.cx - b.cx, a.cy - b.cy) < 16){ a.cx += 15; } } });
    return `<svg viewBox="0 0 ${W} ${H}" class="esg-mat esg-mat-viva" role="img" aria-label="Matriz de dupla materialidade da empresa">
      <rect x="${x(0)}" y="${y(L)}" width="${x(L) - x(0)}" height="${y(0) - y(L)}" fill="rgba(46,229,157,.10)"/><rect x="${x(0)}" y="${y(5)}" width="${x(L) - x(0)}" height="${y(L) - y(5)}" fill="rgba(255,140,66,.20)"/>
      <rect x="${x(L)}" y="${y(L)}" width="${x(5) - x(L)}" height="${y(0) - y(L)}" fill="rgba(255,201,60,.18)"/><rect x="${x(L)}" y="${y(5)}" width="${x(5) - x(L)}" height="${y(L) - y(5)}" fill="rgba(255,77,79,.28)"/>
      ${[0, 1, 2, 3, 4, 5].map(v => `<line x1="${x(v)}" y1="${y(0)}" x2="${x(v)}" y2="${y(5)}" class="g"/><line x1="${x(0)}" y1="${y(v)}" x2="${x(5)}" y2="${y(v)}" class="g"/><text x="${x(v)}" y="${y(0) + 14}" text-anchor="middle" class="t">${v}</text><text x="${x(0) - 8}" y="${y(v) + 4}" text-anchor="end" class="t">${v}</text>`).join("")}
      <line x1="${x(L)}" y1="${y(0)}" x2="${x(L)}" y2="${y(5)}" stroke="#FF6B6B" stroke-dasharray="4 3"/><line x1="${x(0)}" y1="${y(L)}" x2="${x(5)}" y2="${y(L)}" stroke="#FF6B6B" stroke-dasharray="4 3"/>
      <text x="${(x(0) + x(5)) / 2}" y="${H - 6}" text-anchor="middle" class="ax">Materialidade financeira · IFRS S1 (0 a 5)</text>
      <text transform="translate(13 ${(y(0) + y(5)) / 2}) rotate(-90)" text-anchor="middle" class="ax">Impacto · GRI 3 / ESRS 1 (0 a 5)</text>
      <text x="${x(5) - 4}" y="${y(5) + 13}" text-anchor="end" class="q" style="fill:#FF6B6B">PRIORIDADE MÁXIMA</text><text x="${x(0) + 4}" y="${y(5) + 13}" class="q" style="fill:#FF9A52">IMPACTO ALTO</text><text x="${x(5) - 4}" y="${y(0) - 6}" text-anchor="end" class="q" style="fill:#FFC93C">EXPOSIÇÃO FINANCEIRA</text><text x="${x(0) + 4}" y="${y(0) - 6}" class="qm" style="fill:#2EE59D">MONITORAR</text>
      ${pts.map(({t, i, cx, cy, rf}) => `<g><title>${esc(t.nome)}: impacto ${fmt(t.impacto, 1)}, financeira ${fmt(t.fin, 1)}${rf ? ` · red flag ${rf === "alto" ? "alta" : "média"}` : ""}</title>${rf === "alto" ? `<circle cx="${cx}" cy="${cy}" r="15" class="mt-pulso"/>` : rf ? `<circle cx="${cx}" cy="${cy}" r="13.5" fill="none" stroke="#FFC93C" stroke-width="2"/>` : ""}<circle cx="${cx}" cy="${cy}" r="${t.material ? 10.5 : 8}" fill="${VIVO[t.p] || ESG.RGB[t.p]}" fill-opacity="${t.material ? 1 : .5}" stroke="#FFFFFF" stroke-width="${t.material ? 1.6 : .8}" style="filter:drop-shadow(0 0 ${t.material ? 5 : 0}px ${VIVO[t.p] || "#fff"})"/><text x="${cx}" y="${cy + 3.5}" text-anchor="middle" style="font:800 9.5px Montserrat,Arial;fill:#06201A">${i}</text></g>`).join("")}</svg>
      <ol class="mt-leg">${pts.map(({t, rf}) => `<li style="${t.material ? "font-weight:700" : "color:var(--muted)"}">${esc(t.nome)}${rf === "alto" ? ` <span class="mt-rf">red flag</span>` : ""}</li>`).join("")}</ol>`; }
  { const st = document.createElement("style"); st.textContent = `.esg-mat.esg-mat-viva{background:radial-gradient(120% 100% at 80% 0%,#124a3a 0%,#08261E 70%);max-width:680px;border:1px solid rgba(166,226,196,.25)}
    .esg-mat-viva .g{stroke:rgba(230,240,232,.10)}.esg-mat-viva .t{fill:#A6C2B5}.esg-mat-viva .ax{fill:#E6E8EC}.esg-mat-viva .q,.esg-mat-viva .qm{font:800 10px Montserrat,Arial;letter-spacing:.06em}
    .mt-pulso{fill:rgba(255,77,79,.25);stroke:#FF4D4F;stroke-width:2.5;transform-box:fill-box;transform-origin:center;animation:mt-pisca 1.1s ease-in-out infinite}
    @keyframes mt-pisca{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.15;transform:scale(1.35)}}
    .mt-leg{margin:0;padding-left:22px;columns:2 260px;font-size:12.5px}.mt-rf{font-size:10px;font-weight:800;color:#fff;background:#E5484D;border-radius:4px;padding:0 5px;animation:mt-luz 1.1s ease-in-out infinite}
    .mt-alerta{display:flex;flex-direction:column;gap:4px;border:2px solid #FF4D4F;border-radius:12px;padding:10px 14px;background:rgba(229,72,77,.14);animation:mt-borda 1.1s ease-in-out infinite}
    .mt-alerta b{color:#FF8A8A;letter-spacing:.04em}.mt-alerta span{font-size:13px}
    @keyframes mt-borda{0%,100%{box-shadow:0 0 0 0 rgba(255,77,79,.0);border-color:#FF4D4F}50%{box-shadow:0 0 18px 2px rgba(255,77,79,.55);border-color:#FFB3B3}}
    @keyframes mt-luz{0%,100%{opacity:1}50%{opacity:.35}}`; document.head.appendChild(st); }
  /* ---------- tela ---------- */
  const LENTE = {dupla: "dupla (IFRS S1 + GRI/ESRS)", impacto: "impacto (GRI 3 / ESRS 1)", financeira: "financeira (IFRS S1)", "—": "—"};
  function render(h){
    const pme = ESGC.opcoes().porte === "pme", M = calcular(), T = d().temas || {}, v = d().validacao || {}, ant = d().anterior, ro = ESGC.ro();
    const inp = (attr, val, w = 46) => `<input type="number" min="0" max="5" step="0.5" ${attr} value="${esc(val ?? "")}" style="width:${w}px" ${ro}>`;
    const linha = t => { const x = T[t.id] || {};
      const imp = pme ? inp(`data-mt="${t.id}" data-k="impSimples"`, x.impSimples) : `<div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center">${ESGC.sel(`data-mt="${t.id}" data-k="tipo" style="max-width:120px"`, x.tipo || "neg_pot", [["neg_pot", "Negativo potencial"], ["neg_real", "Negativo real"], ["pos", "Positivo"]])}${[["esc", "Escala"], ["alc", "Alcance"], ["irr", "Irremed."], ["prob", "Prob."]].map(([k, l]) => `<label style="font-size:10.5px;display:flex;flex-direction:column">${l}${inp(`data-mt="${t.id}" data-k="${k}"`, x[k], 44)}</label>`).join("")}</div>`;
      const fin = pme ? inp(`data-mt="${t.id}" data-k="finSimples"`, x.finSimples) : `<div style="display:flex;gap:4px">${C.HORIZONTES.map(([k, l]) => `<label style="font-size:10.5px;display:flex;flex-direction:column">${l.replace(" prazo", "")}<span style="display:flex;gap:2px">${inp(`data-mt="${t.id}" data-f="${k}" data-k="p" title="Probabilidade"`, x.fin?.[k]?.p, 38)}${inp(`data-mt="${t.id}" data-f="${k}" data-k="m" title="Magnitude"`, x.fin?.[k]?.m, 38)}</span></label>`).join("")}</div>`;
      return `<tr><td style="min-width:190px"><b>${esc(t.nome)}</b> <span class="sub" style="margin:0">(${t.p})</span><div class="sub" style="margin:2px 0 0;font-size:10.5px">${esc(t.esrs)} · ${esc(t.gri.join(", "))} · SASB: ${esc(t.sasb.join("; "))} · ODS ${t.ods.join(", ")}</div></td>
        <td>${imp}</td><td>${fin}</td><td>${inp(`data-mt="${t.id}" data-k="partesMedia" title="Média das partes interessadas (0 a 5)"`, t.partes, 46)}</td>
        <td class="mono" style="white-space:nowrap"><b style="color:${t.impacto >= lim() ? "var(--bad)" : "inherit"}">${fmt(t.impacto, 1)}</b> · <b style="color:${t.fin >= lim() ? "var(--bad)" : "inherit"}">${fmt(t.fin, 1)}</b>${t.avaliado ? "" : `<div class="sub" style="margin:0;font-size:10.5px">sugerido</div>`}</td>
        <td style="font-size:12px;min-width:120px">${t.material ? `<b>${t.quadrante}</b>` : t.quadrante}<div class="sub" style="margin:0;font-size:10.5px">lente ${LENTE[t.lente]}${t.horiz ? ` · ${t.horiz}` : ""}</div></td>
        <td style="min-width:110px">${ESGC.sel(`data-mt="${t.id}" data-k="val"`, x.val || "", [["", t.calc ? "Sim (calculado)" : "Não (calculado)"], ["sim", "Sim · validado"], ["nao", "Não · validado"]])}</td>
        <td style="min-width:200px"><textarea data-mt="${t.id}" data-k="just" placeholder="${esc(t.s2 && !t.material ? "Clima não material: justificativa obrigatória (IFRS S2)" : "Justificativa e evidência")}" ${ro}>${esc(x.just || "")}</textarea><div class="sub" style="margin:2px 0 0;font-size:10.5px">Sugestão: ${esc(t.sug.pq)}</div></td></tr>`; };
    const mud = ant ? M.map(t => { const a = (ant.temas || []).find(y => y.id === t.id); return a && a.material !== t.material ? `${t.nome}: ${a.material ? "deixou de ser material" : "passou a ser material"}` : !a && t.material ? `${t.nome}: novo tema material` : ""; }).filter(Boolean) : [];
    h.innerHTML = `
    ${alerta()}
    ${ESGC.card("Dupla materialidade", `${matriz(M)}
      <div class="sub" style="margin:0;font-size:11.5px"><span style="color:${ESG.RGB.E}">●</span> Ambiental · <span style="color:${ESG.RGB.S}">●</span> Social · <span style="color:${ESG.RGB.G}">●</span> Governança · limiar ${fmt(lim(), 1)}</div>
      <details class="esg-exp"><summary style="cursor:pointer;font-weight:700">Como ler e como é calculado</summary>
        <p><b>Impacto (eixo vertical · GRI 3 e ESRS 1):</b> o que a empresa causa ou pode causar às pessoas e ao meio ambiente. Severidade = média de escala, alcance e irremediabilidade (0 a 5). Impacto real = severidade; potencial = severidade × probabilidade ÷ 5; nos temas sociais a severidade prevalece. Positivo = média de escala e alcance × probabilidade ÷ 5.</p>
        <p><b>Financeira (eixo horizontal · IFRS S1 / CBPS 01):</b> efeito esperado em caixa, acesso a financiamento ou custo de capital. Em cada horizonte: probabilidade × magnitude ÷ 5; vale o maior.</p>
        <p><b>Material:</b> impacto ou financeira a partir de ${fmt(lim(), 1)}. A lente que embasa o tema vai para o relatório. Tema ainda não avaliado usa a sugestão automática (cadeia, setor SASB, lacunas de prática e IFRS S2), marcada como “sugerido”.</p>
        <p><b>Bases:</b> IFRS S1 e S2 (CBPS 01 e 02), normas SASB do setor, GRI 3 (2021), ESRS 1 (dupla materialidade), VSME para pequenas e médias, ODS.</p></details>`,
      pme ? "Modo pequenas e médias: uma nota de 0 a 5 por lente (VSME). Deixe em branco para usar a sugestão." : "Modo grandes e listadas: avaliação completa por critério e por horizonte, com consulta às partes interessadas.")}
    ${typeof ESGC_ROT !== "undefined" && ESGC_ROT ? ESGC_ROT.card("mat") : ""}
    ${ESGC.card("Parâmetros", `<div class="form" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))"><div class="fld"><label for="mt-lim">Limiar de materialidade (0 a 5)</label><input id="mt-lim" inputmode="decimal" value="${esc(d().limiar || "2,5")}" ${ro}></div>${`<div class="fld"><label for="mt-pp">Peso dos stakeholders (%, 0 a 50)</label><input id="mt-pp" inputmode="numeric" value="${esc(d().pesoPartes || "0")}" ${ro}></div>`}
      <div class="fld"><label>Temas na lista</label><div style="display:flex;flex-wrap:wrap;gap:6px">${C.TEMAS.map(t => `<label class="fbtn" style="cursor:pointer"><input type="checkbox" data-mtinc="${t.id}" ${lista().some(x => x.id === t.id) ? "checked" : ""} ${t.s2 ? "disabled title='Clima é sempre avaliado (IFRS S2)'" : ""} ${ro}> ${esc(t.nome.split(" (")[0])}</label>`).join("")}</div></div></div>
      ${`<p class="sub" style="margin:0">Stakeholders e pesos (consulta e resultado na aba Stakeholders): ${C.PARTES.map(([, n, w]) => `${n} ${String(w).replace(".", ",")}`).join(" · ")}. Registre a média da consulta (0 a 5) em cada tema.</p>`}
      ${ESGC.ro() ? "" : `<div><button type="button" class="btn sm" id="mt-psave">Gravar parâmetros</button></div>`}`)}
    ${ESGC.card(`Avaliação dos temas (${M.filter(t => t.material).length} materiais de ${M.length})`, `<div class="tbl"><table><thead><tr><th>Tema e bases</th><th>Impacto ${pme ? "(0 a 5)" : "(GRI 3 / ESRS)"}</th><th>Financeira ${pme ? "(0 a 5)" : "· prob. e magnitude (IFRS S1)"}</th><th title="Média da consulta aos stakeholders (aba Stakeholders)">Stakeholders</th><th>Imp · Fin</th><th>Quadrante e lente</th><th>Material?</th><th>Justificativa</th></tr></thead><tbody>${M.map(linha).join("")}</tbody></table></div>`)}
    ${ESGC.card("Validação e histórico", `<p style="margin:0">${v.em ? `Validada em ${dt(v.em)}${v.por ? "" : ""}${v.ata ? ` · ata: ${esc(v.ata)}` : ""}.` : "Matriz ainda não validada pela administração."} ${M.some(t => t.pendente) ? `<span style="color:var(--warn)">Pendências: ${M.filter(t => t.pendente).map(t => esc(t.nome.split(" (")[0])).join(", ")}.</span>` : ""}</p>
      ${mud.length ? `<p class="sub" style="margin:0">Mudanças em relação a ${esc(ant.ano || "o período anterior")}: ${mud.map(esc).join("; ")}.</p>` : ant ? `<p class="sub" style="margin:0">Sem mudanças nos temas materiais em relação a ${esc(ant.ano || "o período anterior")}.</p>` : ""}
      ${ESGC.ro() ? "" : `<div class="form" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))"><div class="fld"><label for="mt-ata">Ata ou documento de aprovação (comitê ou diretoria)</label><input id="mt-ata" value="${esc(v.ata || "")}"></div></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm primary" id="mt-val">Validar matriz</button><button type="button" class="btn sm ghost" id="mt-ant">Guardar como período anterior</button></div>`}`)}`;
    if (typeof ESGC_ROT !== "undefined" && ESGC_ROT) ESGC_ROT.liga(h);
    /* gravação */
    const T0 = () => ({...(d().temas || {})});
    $$("[data-mt]", h).forEach(el => el.onchange = () => { const id = el.dataset.mt, k = el.dataset.k, f = el.dataset.f, T = T0(), x = {...(T[id] || {})};
      if (f){ x.fin = {...(x.fin || {})}; x.fin[f] = {...(x.fin[f] || {}), [k]: el.value}; }
      else if (k === "partesMedia") x.partes = Object.fromEntries(C.PARTES.map(([pk]) => [pk, el.value]));
      else x[k] = el.value;
      T[id] = x; ESGC.grava("esg_mat", {temas: T}); if (el.tagName !== "TEXTAREA") render(h); });
    $$("[data-mtinc]", h).forEach(el => el.onchange = () => { const T = T0(); T[el.dataset.mtinc] = {...(T[el.dataset.mtinc] || {}), inc: el.checked}; ESGC.grava("esg_mat", {temas: T}); render(h); });
    const q = (id, f) => { const e = $(id, h); if (e) e.onclick = f; };
    q("#mt-psave", () => { ESGC.grava("esg_mat", {limiar: $("#mt-lim", h).value.trim(), pesoPartes: $("#mt-pp", h)?.value.trim() || "0"}); toast("Parâmetros gravados"); render(h); });
    q("#mt-val", () => { const P = calcular().filter(t => t.pendente); if (P.length && !confirm(`Há ${P.length} tema(s) pendente(s) (sem avaliação ou clima sem justificativa). Validar mesmo assim?`)) return;
      ESGC.grava("esg_mat", {validacao: {em: nowISO(), por: Store.me.id || "", ata: $("#mt-ata", h).value.trim(), materiais: calcular().filter(t => t.material).map(t => t.id)}}); toast("Matriz validada"); render(h); });
    q("#mt-ant", () => { ESGC.grava("esg_mat", {anterior: {ano: ESGC.cfg().exercicio || new Date().getFullYear() - 1, em: nowISO(), temas: calcular().map(t => ({id: t.id, impacto: t.impacto, fin: t.fin, material: t.material}))}}); toast("Matriz guardada como período anterior"); render(h); });
  }
  ESGC.aba({id: "materialidade", nome: "Materialidade", ordem: 3, render});
  return {calcular, validada, lista, lim, LENTE, matriz};
})();
window.ESGC_MAT = ESGC_MAT;
