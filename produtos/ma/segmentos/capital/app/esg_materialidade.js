/* ================= ESG · ANÁLISE DE RISCO DA MATERIALIDADE (AUTOMÁTICA) =================
   A partir da materialidade de cada target (KT_ESGP.materialidade: impacto × relevância financeira por tema), monta
   sozinha a análise de risco:
   - índice de risco de cada tema (0 a 100) = (60% impacto + 40% financeiro) ÷ 5, com nível alto (≥ 60), médio (≥ 35)
     ou baixo, os motivos (endereço e setor, red flags, lacunas do questionário e evidências do dossiê) e a ação
     recomendada (gestão e contrato);
   - risco ESG do target = o maior índice dos temas;
   - carteira: matriz consolidada dos temas (média dos targets), mapa de calor targets × temas e os temas que mais
     pesam na carteira.
   Saídas: aba ESG, cartão do dossiê, relatório ESG do target (seção com a matriz desenhada), relatório da carteira ESG
   e a aba Relatórios. */
if (window.KT_ESGP && typeof ESGMA !== "undefined") (() => {
  const P_ = KT_ESGP, ORD = ["bio", "pol", "trab", "com", "cond", "orig"];
  const ACAO = {bio:"Geolocalizar 100% da origem, inventário de emissões (GHG Protocol) com metas de redução e política de desmatamento zero (EUDR).",
    pol:"Regularizar licenças e outorgas, comprovar a destinação de resíduos e efluentes (MTR) e investigar passivo ambiental antes do fechamento.",
    trab:"Programa de saúde e segurança com indicadores, avaliação de fornecedores quanto a trabalho infantil e escravo e plano para os processos trabalhistas.",
    com:"Mapear comunidades e áreas protegidas no entorno, canal de diálogo e exclusão de fornecedores em terras indígenas ou unidades de conservação.",
    cond:"Programa de integridade (Lei 12.846), canal de denúncias, conselho com membro independente e partes relacionadas a valor de mercado.",
    orig:"Rastrear a origem com notas fiscais e confirmações e publicar relatório de sustentabilidade (GRI, ISSB/CBPS)."};
  const CURTO = {bio:"Clima", pol:"Poluição", trab:"Trabalho", com:"Comunidades", cond:"Conduta", orig:"Rastreabilidade"};
  const NIVEL = v => v >= 60 ? "alto" : v >= 35 ? "médio" : "baixo";
  function analise(s){ const R = P_.resumo(s), A = R.a, ev = A.f?.ev || {};
    const T = R.M.map(m => { const idx = Math.round((m.impacto * .6 + m.fin * .4) / 5 * 100), mot = [];
        m.local.forEach(t => mot.push(t)); A.flags.filter(f => f.tema === m.t).forEach(f => mot.push((f.lvl === "alto" ? "Red flag alta: " : "Atenção: ") + f.txt));
        R.pr.lac.filter(x => x.t === m.t).forEach(x => mot.push("Lacuna de prática: " + x.txt.replace(/\?$/, "")));
        (ev[m.t] || []).slice(0, 2).forEach(r => mot.push("Dossiê: " + (r.txt || r.crit || "")));
        const contrato = ESGMA.recomendacoes({flags:[{tema:m.t}]})[0] || "";
        return {...m, idx, nivel:NIVEL(idx), mot:mot.filter(Boolean).slice(0, 5), acao:ACAO[m.t], contrato}; }).sort((a, b) => b.idx - a.idx);
    const top = T[0]?.idx || 0; return {R, T, idx:top, nivel:NIVEL(top), criticos:T.filter(t => t.nivel === "alto")}; }
  function carteira(){ const L = S.suppliers.filter(s => s.nivel === "N3" && s.etapa !== "descartada").map(s => ({s, X:analise(s)}));
    const temas = ORD.map(t => { const xs = L.map(({X}) => X.T.find(m => m.t === t)).filter(Boolean), md = k => xs.length ? Math.round(xs.reduce((a, m) => a + m[k], 0) / xs.length * 10) / 10 : 0;
      const nome = xs[0]?.nome || t, p = xs[0]?.p || ""; return {t, nome, p, impacto:md("impacto"), fin:md("fin"), idx:xs.length ? Math.round(xs.reduce((a, m) => a + m.idx, 0) / xs.length) : 0, materiais:xs.filter(m => m.material).length, altos:L.filter(({X}) => X.T.find(m => m.t === t)?.nivel === "alto").map(({s}) => s)}; })
      .sort((a, b) => b.idx - a.idx);
    return {L, temas}; }
  const COR = {alto:"var(--bad)", "médio":"var(--warn)", baixo:"var(--ok)"};
  const ROT = s => s.mandato?.codinome || s.nome;
  /* matriz em SVG (tela) */
  /* matriz de materialidade: fundo em faixas de risco (verde = baixo, amarelo = médio, vermelho = alto, pelo mesmo índice
     60% impacto + 40% financeiro), bolinhas pelo pilar (E, S, G) e rótulos e bolinhas afastados quando caem no mesmo ponto */
  const corRisco = v => { const r = Math.max(0, Math.min(1, v / 100)), mix = (a, b, t) => a.map((x, k) => Math.round(x + (b[k] - x) * t));
    const c = r < .35 ? [61, 220, 151] : r < .6 ? mix([61, 220, 151], [242, 193, 78], (r - .35) / .25) : mix([242, 193, 78], [255, 92, 92], Math.min(1, (r - .6) / .3)); return `rgb(${c.join(",")})`; };
  function matrizSVG(pts, titulo){ const W = 340, H = 250, x0 = 40, y0 = 14, w = 280, h = 200, X = v => x0 + v / 5 * w, Y = v => y0 + h - v / 5 * h, C = {E:"#2ECC8F", S:"#F5B829", G:"#3AA8FF"};
    const cel = []; for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++){ const fin = (a + .5) / 2, imp = (b + .5) / 2, idx = (imp * .6 + fin * .4) / 5 * 100;
      cel.push(`<rect x="${X(a / 2)}" y="${Y((b + 1) / 2)}" width="${w / 10 + .4}" height="${h / 10 + .4}" fill="${corRisco(idx)}" fill-opacity=".52"/>`); }
    const pos = []; const P = pts.map(m => { let cx = X(Math.min(5, Math.max(0, m.fin))), cy = Y(Math.min(5, Math.max(0, m.impacto))), k = 0;
      const r = 6 + Math.min(5, (m.materiais || 0)), x00 = cx, y00 = cy;
      while (k < 16 && pos.some(p => Math.hypot(p.cx - cx, p.cy - cy) < p.r + r + 2)){ const ang = k * Math.PI / 4, d = (p => 2 * r + 4 + Math.floor(k / 8) * (r + 4))(); cx = x00 + d * Math.cos(ang); cy = y00 - d * Math.sin(ang); k++; }
      cx = Math.max(x0 + 6, Math.min(x0 + w - 6, cx)); cy = Math.max(y0 + 6, Math.min(y0 + h - 6, cy)); const p = {m, cx, cy, r}; pos.push(p); return p; });
    const usados = P.map(p => ({x1:p.cx - p.r, x2:p.cx + p.r, y:p.cy + 3}));
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titulo)}" style="width:100%;max-width:520px;height:auto">
      <rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="4" fill="#E8F1FB" fill-opacity=".22"/>${cel.join("")}
      ${[0, 1, 2, 3, 4, 5].map(v => `<line x1="${X(v)}" y1="${Y(0)}" x2="${X(v)}" y2="${Y(5)}" stroke="#fff" stroke-opacity=".14"/><line x1="${X(0)}" y1="${Y(v)}" x2="${X(5)}" y2="${Y(v)}" stroke="#fff" stroke-opacity=".14"/><text x="${X(v)}" y="${Y(0) + 12}" font-size="9" text-anchor="middle" fill="currentColor" opacity=".8">${v}</text><text x="${X(0) - 6}" y="${Y(v) + 3}" font-size="9" text-anchor="end" fill="currentColor" opacity=".8">${v}</text>`).join("")}
      <text x="${X(2.5)}" y="${H - 2}" font-size="9.5" text-anchor="middle" fill="currentColor" opacity=".9">Relevância financeira →</text><text x="10" y="${Y(2.5)}" font-size="9.5" text-anchor="middle" fill="currentColor" opacity=".9" transform="rotate(-90 10 ${Y(2.5)})">Impacto →</text>
      ${P.map(({m, cx, cy, r}) => { const dir = cx > X(3.6) ? -1 : 1, nome = CURTO[m.t] || m.nome, lg = nome.length * 5.4, tx = cx + dir * 11, x1 = dir > 0 ? tx : tx - lg, x2 = dir > 0 ? tx + lg : tx; const cabe = y => y > y0 + 8 && y < y0 + h - 2, livre = y => !usados.some(u => Math.abs(u.y - y) < 11 && x1 < u.x2 + 2 && x2 > u.x1 - 2);
        let ty = cy + 3; if (!(cabe(ty) && livre(ty))){ const op = [cy + 3, cy - 12, cy + 16, cy - 24, cy + 28, cy - 36, cy + 40].filter(cabe); ty = op.find(livre) ?? op[0] ?? cy + 3; }
        usados.push({x1, x2, y:ty});
        return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${C[m.p] || "#3AA8FF"}" stroke="#fff" stroke-width="1.5"/><text x="${tx}" y="${ty}" font-size="9.5" font-weight="600" text-anchor="${dir < 0 ? "end" : "start"}" fill="currentColor" paint-order="stroke" stroke="rgba(1,31,75,.55)" stroke-width="2.5">${esc(nome)}</text>`; }).join("")}
    </svg><div class="sub" style="margin:0;font-size:11.5px;display:flex;gap:4px 10px;flex-wrap:wrap;align-items:center">
      <span>Fundo:</span><span style="display:inline-flex;align-items:center;gap:4px"><i style="width:34px;height:8px;border-radius:4px;display:inline-block;background:linear-gradient(90deg,#3DDC97,#F2C14E,#FF5C5C)"></i>risco baixo → alto</span>
      <span>Temas: <span style="color:${C.E}">●</span> Ambiental <span style="color:${C.S}">●</span> Social <span style="color:${C.G}">●</span> Governança</span></div>
    <details style="margin-top:6px;font-size:12px"><summary style="cursor:pointer;color:var(--glow)">Como ler a materialidade</summary>
      <div class="sub" style="margin:6px 0 0;font-size:12px;line-height:1.5">Cada bolinha é um tema ESG. Para <b>cima</b>, maior o impacto da empresa nas pessoas e no meio ambiente (lente de impacto, GRI). Para a <b>direita</b>, maior o efeito no caixa, no custo de capital e no valor (lente financeira, IFRS S1). As notas vão de 0 a 5.
        <br>O fundo mostra o risco de cada posição (60% impacto + 40% financeiro): <b style="color:#3DDC97">verde</b> abaixo de 35 é risco baixo, <b style="color:#F2C14E">amarelo</b> de 35 a 59 é médio e <b style="color:#FF5C5C">vermelho</b> a partir de 60 é alto, prioridade na diligência e no contrato.
        <br>Bolinha maior: tema material em mais targets. Quanto mais temas no verde, melhor a materialidade do target.</div></details>`; }
  /* ---------- tela: aba ESG ---------- */
  function abaHTML(){ const C = carteira(); if (!C.L.length) return "";
    const cel = m => { const bg = m.nivel === "alto" ? "rgba(255,107,107,.28)" : m.nivel === "médio" ? "rgba(242,179,61,.22)" : "rgba(61,220,151,.12)"; return `<td class="dd-num" style="background:${bg};font-size:12px" title="${esc(m.nome)}: impacto ${m.impacto} · financeiro ${m.fin} · ${m.q}">${m.idx}</td>`; };
    return `<div class="card" id="esgm-aba" data-sem-termos style="display:flex;flex-direction:column;gap:10px"><div><div class="eyebrow">Automático</div><h3 style="margin:2px 0 0">Análise de risco da materialidade</h3>
        <p class="sub" style="margin:2px 0 0;font-size:12px">Índice de risco por tema de 0 a 100 = 60% impacto + 40% relevância financeira. Alto a partir de 60, médio a partir de 35. Calculado sozinho com o dossiê, o endereço e o setor, as red flags das cadeias, o questionário de práticas e a exigência dos investidores.</p></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;align-items:start"><div><b style="font-size:13px">Matriz consolidada da carteira (média dos targets)</b>${matrizSVG(C.temas, "Matriz de materialidade da carteira")}</div>
        <div style="display:flex;flex-direction:column;gap:6px"><b style="font-size:13px">Temas que mais pesam</b>${C.temas.slice(0, 4).map(t => `<div style="border-top:1px solid var(--line);padding-top:6px;font-size:12.5px"><b>${esc(t.nome)}</b> <span class="mono" style="color:${COR[NIVEL(t.idx)]}">${t.idx}</span> <span class="sub" style="font-size:11.5px">· material em ${t.materiais} de ${C.L.length} target(s)${t.altos.length ? ` · risco alto em ${esc(t.altos.map(ROT).join(", "))}` : ""}</span><div class="sub" style="margin:2px 0 0;font-size:11.5px">${esc(ACAO[t.t])}</div></div>`).join("")}</div></div>
      <div class="tbl"><table><thead><tr><th>Target</th><th class="dd-num">Risco</th>${ORD.map(t => `<th class="dd-num" style="font-size:11px">${esc(CURTO[t])}</th>`).join("")}<th>Tema crítico</th></tr></thead><tbody>${C.L.sort((a, b) => b.X.idx - a.X.idx).map(({s, X}) => `<tr><td><b>${esc(ROT(s))}</b></td><td class="dd-num" style="color:${COR[X.nivel]}"><b>${X.idx}</b></td>${ORD.map(t => cel(X.T.find(m => m.t === t))).join("")}<td style="font-size:12px">${esc(X.T[0]?.nome || "—")}</td></tr>`).join("")}</tbody></table></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm primary" id="esgm-cart">Relatório ESG da carteira (PDF)</button></div></div>`; }
  /* ---------- tela: dossiê do target ---------- */
  function alvoHTML(s){ const X = analise(s);
    return `<div style="display:flex;flex-direction:column;gap:6px" id="esgm-alvo"><b style="font-size:13px">Análise de risco da materialidade · risco ESG <span style="color:${COR[X.nivel]}">${X.idx} (${X.nivel})</span></b>
      ${X.T.filter(t => t.nivel !== "baixo").slice(0, 4).map(t => `<div style="border-top:1px solid var(--line);padding-top:6px;font-size:12.5px"><b>${esc(t.nome)}</b> <span class="mono" style="color:${COR[t.nivel]}">${t.idx}</span> <span class="sub" style="font-size:11.5px">· ${esc(t.q)}</span>
        ${t.mot.length ? `<ul style="margin:3px 0 0;padding-left:18px;font-size:12px">${t.mot.slice(0, 3).map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}<div class="sub" style="margin:3px 0 0;font-size:11.5px"><b>Ação:</b> ${esc(t.acao)}${t.contrato ? ` <b>Contrato:</b> ${esc(t.contrato)}` : ""}</div></div>`).join("") || `<p class="sub" style="margin:0;font-size:12px">Nenhum tema com risco médio ou alto.</p>`}</div>`; }
  /* ---------- PDF ---------- */
  function matrizPdf(P, pts){ P.ensure(250); const M = P.M, x0 = M + 34, y0 = P.y + 8, w = 230, h = 190, X = v => x0 + v / 5 * w, Y = v => y0 + h - v / 5 * h, MUT = [90, 101, 120], C = {E:[46, 125, 50], S:[178, 106, 0], G:[4, 115, 195]};
    P.rect(X(0), Y(5), w, h / 2, [255, 246, 228]); P.rect(X(2.5), Y(2.5), w / 2, h / 2, [255, 246, 228]); P.rect(X(2.5), Y(5), w / 2, h / 2, [253, 228, 228]);
    for (let v = 0; v <= 5; v++){ P.line(X(v), Y(0), X(v), Y(5), [213, 220, 230], .5); P.line(X(0), Y(v), X(5), Y(v), [213, 220, 230], .5); P.text(X(v) - 2, Y(0) + 11, String(v), 7, false, MUT); P.text(X(0) - 10, Y(v) + 3, String(v), 7, false, MUT); }
    P.text(X(1.2), Y(0) + 23, "Relevância financeira", 8, true, MUT); P.text(x0 - 30, y0 - 4, "Impacto", 8, true, MUT); P.text(X(3.2), Y(2.7), "prioridade máxima", 7, false, MUT);
    pts.forEach(m => { const r = 4 + Math.min(5, m.materiais || 0); P.rect(X(Math.min(5, m.fin)) - r, Y(Math.min(5, m.impacto)) - r, r * 2, r * 2, C[m.p] || C.G); const lb = CURTO[m.t] || m.nome, dir = m.fin > 3.6; P.text(dir ? X(Math.min(5, m.fin)) - r - 4 - lb.length * 3.6 : X(Math.min(5, m.fin)) + r + 2, Y(Math.min(5, m.impacto)) + (m.impacto > 4.7 ? 12 : 3), lb, 7.5, false, [30, 40, 60]); });
    let yy = y0 + 4; const xr = x0 + w + 30; P.text(xr, yy, "Legenda", 8, true, [1, 31, 75]); [["Ambiental", C.E], ["Social", C.S], ["Governança", C.G]].forEach(([l, c]) => { yy += 13; P.rect(xr, yy - 7, 8, 8, c); P.text(xr + 12, yy, l, 7.5, false, MUT); });
    yy += 18; P.text(xr, yy, "Quadrantes", 8, true, [1, 31, 75]); ["Prioridade máxima: impacto e financeiro ≥ 2,5", "Impacto alto: só impacto ≥ 2,5", "Exposição financeira: só financeiro ≥ 2,5", "Monitorar: ambos < 2,5"].forEach(t => { yy += 12; P.text(xr, yy, t, 7, false, MUT); });
    P.y = y0 + h + 30; }
  function secaoPdf(P, s){ const X = analise(s);
    P.h2("Análise de risco da materialidade (automática)"); matrizPdf(P, X.T.map(t => ({...t, materiais:t.material ? 3 : 0})));
    P.para(`Risco ESG do target: ${X.idx}/100 (${X.nivel}). Índice por tema = 60% impacto + 40% relevância financeira, de 0 a 100; alto a partir de 60, médio a partir de 35.`, {size:9});
    P.table([{t:"Tema", w:.2}, {t:"Risco", w:.08}, {t:"Por quê", w:.4}, {t:"Ação e contrato", w:.32}], X.T.map(t => [`${t.nome} (${t.p})`, `${t.idx} · ${t.nivel}`, t.mot.slice(0, 3).join("; ") || "sem evidência relevante", t.nivel === "baixo" ? "monitorar" : `${t.acao}${t.contrato ? " Contrato: " + t.contrato : ""}`])); }
  async function pdfCarteira(){ const R = window.KT_REL, P = KTPdf(), C = carteira(); if (!C.L.length) throw new Error("nenhum target");
    R.capa(P, "Relatório ESG · carteira e materialidade", "Targets em mandato", [["Targets", String(C.L.length)], ["Risco alto", String(C.L.filter(x => x.X.nivel === "alto").length)], ["Emitido em", new Date().toLocaleDateString("pt-BR")]]);
    P.semTermos = true; R.sec(P, 1, "Matriz de materialidade da carteira");
    P.para("Média de cada tema entre os targets; o tamanho do ponto mostra em quantos targets o tema é material. Pré-análise automática a partir do dossiê, do endereço e do setor, das red flags das cadeias, do questionário de práticas e da exigência dos investidores.", {size:8.5});
    matrizPdf(P, C.temas);
    P.table([{t:"Tema", w:.28}, {t:"Impacto", w:.1}, {t:"Financeiro", w:.1}, {t:"Risco", w:.08}, {t:"Material em", w:.12}, {t:"Risco alto em", w:.32}], C.temas.map(t => [`${t.nome} (${t.p})`, String(t.impacto).replace(".", ","), String(t.fin).replace(".", ","), String(t.idx), `${t.materiais} de ${C.L.length}`, t.altos.map(ROT).join(", ") || "—"]));
    R.sec(P, 2, "Mapa de risco · targets × temas");
    P.table([{t:"Target", w:.22}, {t:"Risco", w:.08}, ...ORD.map(t => ({t:CURTO[t], w:.1})), {t:"Nota ESG", w:.1}], C.L.sort((a, b) => b.X.idx - a.X.idx).map(({s, X}) => [ROT(s), `${X.idx} ${X.nivel}`, ...ORD.map(t => String(X.T.find(m => m.t === t)?.idx ?? "—")), String(X.R.nota ?? "—")]));
    let n = 2; C.L.filter(x => x.X.nivel !== "baixo").slice(0, 8).forEach(({s, X}) => { R.sec(P, ++n, `${ROT(s)} · materialidade e risco`);
      P.para(`Risco ESG ${X.idx}/100 (${X.nivel}) · nota de sustentabilidade ${X.R.nota ?? "—"} · ${[s.municipio, s.uf].filter(Boolean).join("/") || "local não informado"}.`, {size:9});
      P.table([{t:"Tema", w:.22}, {t:"Risco", w:.1}, {t:"Por quê", w:.38}, {t:"Ação", w:.3}], X.T.filter(t => t.nivel !== "baixo").map(t => [t.nome, `${t.idx} · ${t.q}`, t.mot.slice(0, 3).join("; ") || "—", t.acao])); });
    if (window.KT_ESGN) KT_ESGN.carteiraPdf(P, C, t => R.sec(P, ++n, t));
    P.semTermos = false; P.para("Pré-análise automática: não substitui diligência ambiental de campo nem verificação de terceira parte. Targets pelo nome-código. Confidencial.", {size:8});
    await rptSave(P.out("Relatório ESG da carteira", "Kinsey Capital · Relatório ESG da carteira · confidencial"), `Kinsey_relatorio_ESG_carteira_${new Date().toISOString().slice(0, 10)}.pdf`, "application/pdf"); }

  /* ---------- ligações ---------- */
  if (EXT_VIEWS.esg){ const _v = EXT_VIEWS.esg; EXT_VIEWS.esg = function(){ _v.apply(this, arguments); const h = $("#esg"); if (!h || $("#esgm-aba", h)) return; const html = abaHTML(); if (!html) return;
    const w = document.createElement("div"); w.innerHTML = html; const ref = $("#esgp-aba", h); if (ref) ref.prepend(w.firstElementChild); else h.appendChild(w.firstElementChild);
    const b = $("#esgm-cart", h); if (b) b.onclick = async () => { b.disabled = true; try{ await pdfCarteira(); }catch(e){ console.error(e); toast("Não foi possível gerar o relatório"); } b.disabled = false; }; }; }
  { const _r = renderSupBody; renderSupBody = function(){ const x = _r.apply(this, arguments); try{ const b = $("#sup-body"), c = b && $("#esgp-alvo", b), s = supById(S.openSup); if (c && s && !$("#esgm-alvo", c)){ const w = document.createElement("div"); w.innerHTML = alvoHTML(s); const tb = c.querySelector(".tbl"); (tb || c).after(w.firstElementChild); } }catch(e){ console.warn("análise de materialidade", e); } return x; }; }
  window.KT_ESGM = {analise, carteira, secaoPdf, pdfCarteira, matrizSVG};
})();
