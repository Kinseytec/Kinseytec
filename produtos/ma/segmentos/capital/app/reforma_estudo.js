/* ================= REFORMA TRIBUTÁRIA · ESTUDO GERAL DAS EMPRESAS (SÓ VISUALIZAÇÃO) =================
   Visão consolidada de todas as empresas cadastradas no sistema, que se atualiza sozinha conforme o sistema é
   alimentado: carga média ponderada de 2026 a 2033 (carteira, empresas com aumento e com redução), tributos sobre o
   consumo da carteira por ano (a migração de PIS/Cofins, IPI, ICMS e ISS para CBS e IBS), variação por empresa
   (quem economiza e quem paga mais), variação média por segmento e mapa segmento × ano. Filtros por segmento,
   tendência e tipo de empresa; tabela com todos os números. Não altera nada: é só para enxergar a base.
   Nos relatórios de cada cliente entra a comparação dele com a média do segmento e da base, sem citar outras
   empresas (média só com 3 ou mais empresas, para preservar o sigilo). Cores validadas para o fundo do sistema
   (contraste e daltonismo). */
if (window.RT_BASE && window.KT_RT && window.KT_RTC) (() => {
  const B = RT_BASE, R_ = KT_RT, pcs = R_.pcs, mi = v => KT_DD.mi(v), MIN_SIGILO = 3;
  const CAT = ["#338ced", "#e76624", "#00a888", "#d28e05", "#e24d8b"], CINZA = "#3a4a66";
  const AZ = ["#84b9f3", "#338ced", "#1b64be"], VM = ["#f4a3a3", "#eb6263", "#c23b3c"]; /* divergente: economia (azul) × aumento (vermelho) */
  const ANOS = B.ANOS;
  /* ---------- dados ---------- */
  function linhas(R){ const rb = R.p.rb || 0; return ANOS.map(y => { const T = B.TRANS[y], o = {y, c:R.anos.find(a => a.y === y).c, tot:R.anos.find(a => a.y === y).c * rb};
      if (R.simples){ o.pc = 0; o.ipi = 0; o.ii = o.tot; o.cbs = 0; o.ibs = 0; return o; }
      o.pc = R.pcAt * T.pc * rb; o.ipi = (R.ipi || 0) * T.ipi * rb; o.ii = (R.icms + R.iss) * T.ii * rb; o.cbs = (R.cbsP * T.cbs + (y >= 2027 ? R.isP : 0)) * rb; o.ibs = R.ibsP * T.ibs * rb; return o; }); }
  function base(f){ f = f || {}; return KT_RTC.empresas().filter(x => x.R && x.R.p.rb > 0 && (f.ex !== false || !x.e.exemplo) && (!f.seg || x.R.p.seg.id === f.seg) && (!f.fisc || !!(x.e.fiscal || x.e.rt?.fiscal)) && (!f.tend || x.R.tend === f.tend))
    .map(x => ({x, nome:x.e.mandato?.codinome || x.nome, seg:x.R.p.seg, rb:x.R.p.rb, R:x.R, L:linhas(x.R), d:x.R.dc2033, ebitda:x.R.de2033})); }
  const pond = (L, y) => { const rb = L.reduce((a, e) => a + e.rb, 0); return rb ? L.reduce((a, e) => a + e.L.find(q => q.y === y).tot, 0) / rb : null; };
  function medias(L){ return ANOS.map(y => ({y, base:pond(L, y), aum:pond(L.filter(e => e.d > .002), y), red:pond(L.filter(e => e.d < -.002), y)})); }
  /* comparação de um cliente com o segmento e a base (relatórios): só médias, com mínimo de empresas */
  function comparacao(x){ const T = base({ex:true}).filter(e => e.x.id !== x.id), seg = T.filter(e => e.seg.id === x.R.p.seg.id), me = linhas(x.R);
    return {me:me.map(q => q.c), seg:seg.length >= MIN_SIGILO ? ANOS.map(y => pond(seg, y)) : null, base:T.length >= MIN_SIGILO ? ANOS.map(y => pond(T, y)) : null, nSeg:seg.length, nBase:T.length}; }

  /* ---------- gráficos (SVG) ---------- */
  const tt = () => $("#rte-tip") || (() => { const d = document.createElement("div"); d.id = "rte-tip"; d.setAttribute("role", "tooltip"); document.body.appendChild(d); return d; })();
  function dica(el){ el.querySelectorAll("[data-tip]").forEach(n => { n.addEventListener("mouseenter", ev => { const t = tt(); t.innerHTML = n.getAttribute("data-tip"); t.style.display = "block"; });
    n.addEventListener("mousemove", ev => { const t = tt(), w = t.offsetWidth; t.style.left = Math.min(innerWidth - w - 8, ev.clientX + 14) + "px"; t.style.top = (ev.clientY + 14) + "px"; }); n.addEventListener("mouseleave", () => { tt().style.display = "none"; }); }); }
  const fx = v => (v * 100).toFixed(1).replace(".", ",") + "%", fpp = v => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v * 100).toFixed(1).replace(".", ",") + " p.p.", fmi = v => KT_RT.miP(v);
  function legenda(L){ return `<div class="rte-leg">${L.map(([n, c, tr]) => `<span><i style="background:${c}${tr ? ";height:2px;border-radius:0" : ""}"></i>${esc(n)}</span>`).join("")}</div>`; }
  /* linhas: carga média ponderada */
  function gLinhas(M){ const W = 640, H = 270, l = 54, r = 110, t = 14, b = 30, S = [["Carteira", "base", CAT[0]], ["Empresas com aumento", "aum", CAT[1]], ["Empresas com redução", "red", CAT[2]]].filter(([, k]) => M.some(m => m[k] != null));
    const vals = M.flatMap(m => S.map(([, k]) => m[k]).filter(v => v != null)), mx = Math.max(.05, ...vals) * 1.15, X = i => l + i * (W - l - r) / (ANOS.length - 1), Y = v => t + (1 - v / mx) * (H - t - b);
    const ticks = [0, mx / 4, mx / 2, mx * 3 / 4, mx].map(v => Math.round(v * 1000) / 1000);
    return `<svg viewBox="0 0 ${W} ${H}" class="rte-svg" role="img" aria-label="Carga média ponderada de 2026 a 2033">${ticks.map(v => `<line x1="${l}" x2="${W - r}" y1="${Y(v)}" y2="${Y(v)}" class="rte-grid"/><text x="${l - 6}" y="${Y(v) + 4}" text-anchor="end" class="rte-ax">${fx(v)}</text>`).join("")}
      ${ANOS.map((y, i) => `<text x="${X(i)}" y="${H - 8}" text-anchor="middle" class="rte-ax">${y}</text>`).join("")}
      ${S.map(([n, k, c]) => { const P = M.map((m, i) => m[k] != null ? [X(i), Y(m[k])] : null).filter(Boolean); const last = P[P.length - 1];
        return `<polyline points="${P.map(p => p.join(",")).join(" ")}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>${P.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${c}" stroke="var(--panel,#0b2447)" stroke-width="2"/>`).join("")}${last ? `<text x="${last[0] + 8}" y="${last[1] + 4}" class="rte-lab">${esc(n.replace("Empresas com ", ""))} ${fx(M[M.length - 1][k])}</text>` : ""}`; }).join("")}
      ${ANOS.map((y, i) => `<rect x="${X(i) - (W - l - r) / (ANOS.length - 1) / 2}" y="${t}" width="${(W - l - r) / (ANOS.length - 1)}" height="${H - t - b}" fill="transparent" data-tip="<b>${y}</b>${S.map(([n, k, c]) => M[i][k] != null ? `<br><i style='background:${c}'></i>${n}: ${fx(M[i][k])}` : "").join("")}"/>`).join("")}</svg>${legenda(S.map(([n, , c]) => [n, c, true]))}`; }
  /* barras empilhadas: tributos da carteira por ano */
  function gPilhas(L){ const K = [["pc", "PIS/Cofins"], ["ipi", "IPI"], ["ii", L.some(e => e.R.simples) ? "ICMS e ISS (e DAS do Simples)" : "ICMS e ISS"], ["cbs", "CBS (e Seletivo)"], ["ibs", "IBS"]];
    const tot = ANOS.map(y => Object.fromEntries(K.map(([k]) => [k, L.reduce((a, e) => a + e.L.find(q => q.y === y)[k], 0)]))), som = tot.map(o => K.reduce((a, [k]) => a + o[k], 0));
    const W = 640, H = 270, l = 56, r = 10, t = 12, b = 30, mx = Math.max(1, ...som) * 1.1, bw = (W - l - r) / ANOS.length, Y = v => t + (1 - v / mx) * (H - t - b);
    const ticks = [0, mx / 4, mx / 2, mx * 3 / 4, mx];
    return `<svg viewBox="0 0 ${W} ${H}" class="rte-svg" role="img" aria-label="Tributos sobre consumo da carteira por ano">${ticks.map(v => `<line x1="${l}" x2="${W - r}" y1="${Y(v)}" y2="${Y(v)}" class="rte-grid"/><text x="${l - 6}" y="${Y(v) + 4}" text-anchor="end" class="rte-ax">${(v / 1e6).toLocaleString("pt-BR", {maximumFractionDigits:0})}</text>`).join("")}
      ${ANOS.map((y, i) => { let acc = 0; const x = l + i * bw + bw * .22, w = bw * .56;
        return K.map(([k, n], j) => { const v = tot[i][k]; if (v <= 0) return ""; const y0 = Y(acc), y1 = Y(acc + v); acc += v; const h = Math.max(0, y0 - y1 - 2);
          return `<rect x="${x}" y="${y1 + 1}" width="${w}" height="${h}" rx="${acc === som[i] ? 3 : 0}" fill="${CAT[j]}" data-tip="<b>${y} · ${n}</b><br>${fmi(v)} (${som[i] ? Math.round(v / som[i] * 100) : 0}% do ano)"/>`; }).join("") + `<text x="${x + w / 2}" y="${H - 8}" text-anchor="middle" class="rte-ax">${y}</text><text x="${x + w / 2}" y="${Y(som[i]) - 5}" text-anchor="middle" class="rte-lab">${(som[i] / 1e6).toLocaleString("pt-BR", {maximumFractionDigits:0})}</text>`; }).join("")}</svg>${legenda(K.map(([, n], j) => [n, CAT[j]]))}<p class="sub" style="margin:2px 0 0;font-size:11.5px">R$ milhões por ano (receita de cada empresa mantida). O total no topo de cada barra.</p>`; }
  /* barras divergentes */
  function gDiv(itens, rot, fmt, tip){ if (!itens.length) return `<div class="empty">Sem empresas no filtro.</div>`; const W = 640, rh = 28, l = 200, r = 80, H = itens.length * rh + 26, mx = Math.max(.005, ...itens.map(i => Math.abs(i.v))), c0 = l + (W - l - r) / 2, sx = v => v / mx * (W - l - r) / 2;
    return `<svg viewBox="0 0 ${W} ${H}" class="rte-svg" role="img" aria-label="Variação da carga">${[-mx, 0, mx].map(v => `<line x1="${c0 + sx(v)}" x2="${c0 + sx(v)}" y1="4" y2="${H - 20}" class="rte-grid"/><text x="${c0 + sx(v)}" y="${H - 6}" text-anchor="middle" class="rte-ax">${fmt(v)}</text>`).join("")}
      ${itens.map((it, i) => { const y = 6 + i * rh, w = Math.abs(sx(it.v)), neg = it.v < 0, x = neg ? c0 - w : c0, cor = neg ? (Math.abs(it.v) > mx * .66 ? AZ[2] : Math.abs(it.v) > mx * .33 ? AZ[1] : AZ[0]) : (it.v > mx * .66 ? VM[2] : it.v > mx * .33 ? VM[1] : VM[0]);
        return `<text x="${l - 8}" y="${y + 16}" text-anchor="end" class="rte-ax rte-nm">${esc(rot(it).replace(/^EXEMPLO /, "").slice(0, 26))}</text><rect x="${x}" y="${y + 3}" width="${Math.max(2, w)}" height="${rh - 9}" rx="3" fill="${cor}" data-tip="${esc(tip(it))}"/><text x="${neg ? c0 + 6 : x + w + 6}" y="${y + 16}" text-anchor="start" class="rte-lab">${fmt(it.v)}</text>`; }).join("")}</svg>${legenda([["Economia (carga cai)", AZ[1]], ["Aumento de carga", VM[1]]])}`; }
  /* mapa segmento × ano */
  function gMapa(L){ const S = [...new Set(L.map(e => e.seg.id))].map(id => ({id, n:B.SEG.find(s => s.id === id)?.n || id, L:L.filter(e => e.seg.id === id)})), Y0 = ANOS[0];
    const val = (s, y) => { const a = pond(s.L, y), b = pond(s.L, Y0); return a != null && b != null ? a - b : null; }, mx = Math.max(.005, ...S.flatMap(s => ANOS.map(y => Math.abs(val(s, y) || 0))));
    /* cores neutras: o tom de cinza indica o tamanho da variação; o sinal e um traço discreto indicam o sentido */
    const nulo = v => v == null || Math.abs(v) < .0015, SOBE = "#c7a27c", CAI = "#8ea6c4";
    const fundo = v => nulo(v) ? "rgba(230,232,236,.04)" : `rgba(230,232,236,${(.06 + Math.min(1, Math.abs(v) / mx) * .2).toFixed(3)})`;
    const cel = (s, y) => { const v = val(s, y), nm = esc(s.n.split(" (")[0]);
      return `<div class="rte-mp-c" style="background:${fundo(v)};box-shadow:inset 0 -2px 0 ${nulo(v) ? "transparent" : v < 0 ? CAI : SOBE}" data-tip="<b>${nm} · ${y}</b><br>carga ${fx(pond(s.L, y) || 0)} · ${v == null ? "—" : fpp(v)} vs 2026">${v == null ? "—" : nulo(v) ? "0" : fpp(v).replace(" p.p.", "")}</div>`; };
    return `<div class="rte-mp" style="--n:${ANOS.length}"><div class="rte-mp-h"><span>Segmento</span>${ANOS.map(y => `<span>${y}</span>`).join("")}</div>${S.map(s => `<div class="rte-mp-r"><div class="rte-mp-n">${esc(s.n.split(" (")[0])} <span class="sub">(${s.L.length})</span></div>${ANOS.map(y => cel(s, y)).join("")}</div>`).join("")}</div>${legenda([["Carga cai vs 2026 (−)", CAI], ["Sem variação", "rgba(230,232,236,.12)"], ["Carga sobe vs 2026 (+)", SOBE]])}<div class="sub" style="margin:4px 0 0;font-size:11.5px">Valores em pontos percentuais da receita. Tom mais claro = variação maior.</div>`; }

  /* ---------- consulta por segmento: carga de referência hoje × 2026–2033 ----------
     Referência do segmento = simulação com os parâmetros médios do segmento (não é estimativa de uma empresa); ao lado,
     a média real das empresas da base daquele segmento, quando houver. Para cada segmento: caminhos para economizar e
     o que separar de caixa (aumento de tributo por ano e capital de giro do split payment) a cada R$ 10 mi de receita. */
  const REF_RB = 10; /* R$ mi de receita usados para mostrar o efeito em reais */
  function refSeg(sg, reg){ const R = R_.simular({nome:sg.n, p:{seg:sg.id}, regime:reg, receita:REF_RB}), L = linhas(R);
    return {sg, R, c:L.map(q => q.c), d:R.dc2033, tend:R.tend, deltaAno:R.dc2033 * REF_RB * 1e6, giro:R.fim.c * REF_RB * 1e6 * 40 / 365}; }
  function caminhos(sg, X){ const C = [];
    if (X.d > .005) C.push("Rever preço e contratos antes de 2027: cláusula de reequilíbrio tributário e tributo destacado por fora");
    if (["serv", "prof", "saude", "edu", "hosp"].includes(sg.id)) C.push("Conferir o enquadramento nas reduções (30% profissões regulamentadas, 60% saúde e educação, 40% hotelaria e alimentação) e a estrutura societária");
    if (["ind", "alim", "quim", "auto", "text", "papel", "farma", "miner", "ener", "agro"].includes(sg.id)) C.push("Recalcular o custo por produto com o crédito amplo (energia, frete, manutenção, ativo) para não repassar ganho sem necessidade");
    if (["atac", "var", "log"].includes(sg.id)) C.push("Simular rotas e preço por UF no destino e trocar fornecedores do Simples com crédito limitado");
    C.push("Recuperar créditos de PIS/Cofins (ICMS na base, insumos sem crédito) antes da extinção em 2027");
    C.push("Inventariar saldos credores e benefícios de ICMS, que acabam entre 2029 e 2032");
    return [...C, ...sg.reduz.slice(0, 2)].slice(0, 5); }
  function vSegmentos(){ const reg = S.rteReg || "Lucro real", exp = !!S.rteSegX, Lb = base({ex:true});
    const T = B.SEG.map(sg => { const X = refSeg(sg, reg), G = Lb.filter(e => e.seg.id === sg.id); return {...X, n:G.length, base:G.length ? ANOS.map(y => pond(G, y)) : null}; }).sort((a, b) => b.d - a.d);
    const aberto = T.find(t => t.sg.id === S.rteSegOpen), anosV = exp ? ANOS : [2026, 2033], cor = d => d > .002 ? "var(--bad)" : d < -.002 ? "var(--ok)" : "var(--muted)";
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:flex-end"><div><h3 style="margin:0;font-size:15px">Carga sobre consumo por segmento · hoje × 2033</h3>
        <p class="sub" style="margin:2px 0 0;font-size:12px">Consulta rápida para mostrar ao cliente: como fica a carga do segmento até 2033, os caminhos para economizar e o que separar de caixa. Referência do segmento (parâmetros médios), não estimativa de uma empresa.</p></div>
        <div class="rte-f"><select data-rtereg><option ${reg === "Lucro real" ? "selected" : ""}>Lucro real</option><option ${reg === "Lucro presumido" ? "selected" : ""}>Lucro presumido</option></select><button type="button" class="btn sm" id="rte-segx">${exp ? "Ver sintético" : "Ver ano a ano"}</button></div></div>
      <div class="tbl"><table><thead><tr><th>Segmento</th>${anosV.map(y => `<th class="dd-num">${y === 2026 ? "Hoje (2026)" : y}</th>`).join("")}<th class="dd-num">Variação</th><th>Tendência</th><th class="dd-num">Base do sistema</th><th></th></tr></thead><tbody>${T.map(t => `<tr${t.sg.id === S.rteSegOpen ? ` style="background:rgba(56,182,255,.08)"` : ""}><td style="font-size:12.5px;min-width:170px"><b>${esc(t.sg.n.split(" (")[0])}</b></td>
        ${anosV.map(y => `<td class="dd-num">${fx(t.c[ANOS.indexOf(y)])}</td>`).join("")}<td class="dd-num" style="color:${cor(t.d)};font-weight:700">${fpp(t.d)}</td><td style="font-size:12px;color:${cor(t.d)}">${t.R.calibrado ? "regime específico (carga mantida)" : t.d > .002 ? "↑ aumento" : t.d < -.002 ? "↓ redução" : "estável"}</td>
        <td class="dd-num" style="font-size:12px">${t.base ? `${fx(t.base[0])} → ${fx(t.base[t.base.length - 1])} <span class="sub">(${t.n})</span>` : `<span class="sub">—</span>`}</td><td><button type="button" class="btn sm" data-rteseg="${t.sg.id}">${t.sg.id === S.rteSegOpen ? "Fechar" : "Detalhar"}</button></td></tr>
        ${t.sg.id === S.rteSegOpen ? `<tr><td colspan="${anosV.length + 5}">${detalheSeg(t, reg)}</td></tr>` : ""}`).join("")}</tbody></table></div>
      <p class="sub" style="margin:0;font-size:11.5px">${reg} · alíquotas de referência projetadas. Farmacêutico considera medicamentos com redução de 60% (cosméticos pagam a alíquota cheia); serviços financeiros têm regime específico calibrado para manter a carga. "Base do sistema": média real ponderada das empresas cadastradas no segmento (hoje → 2033), quando houver. Para o número da empresa, use o diagnóstico com os documentos dela.</p></div>`; }
  function detalheSeg(t, reg){ const sg = t.sg, C = caminhos(sg, t), W = 560, H = 120, mx = Math.max(.02, ...t.c) * 1.2, bw = W / ANOS.length;
    return `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:14px;padding:6px 0">
      <div><b style="font-size:13px">Curva de ${esc(sg.n.split(" (")[0])} (${reg})</b><svg viewBox="0 0 ${W} ${H + 24}" class="rte-svg" role="img" aria-label="Carga do segmento por ano">${t.c.map((v, i) => { const h = v / mx * H, d = v - t.c[0];
        return `<rect x="${i * bw + bw * .2}" y="${H - h}" width="${bw * .6}" height="${h}" rx="3" fill="${Math.abs(d) < .002 ? CINZA : d > 0 ? VM[1] : AZ[1]}" data-tip="<b>${ANOS[i]}</b><br>carga ${fx(v)} · ${fpp(d)} vs hoje"/><text x="${i * bw + bw / 2}" y="${H - h - 5}" text-anchor="middle" class="rte-lab">${fx(v)}</text><text x="${i * bw + bw / 2}" y="${H + 18}" text-anchor="middle" class="rte-ax">${ANOS[i]}</text>`; }).join("")}</svg>
        ${legenda([["Carga sobe vs hoje", VM[1]], ["Carga cai vs hoje", AZ[1]], ["Igual a hoje", CINZA]])}</div>
      <div style="display:flex;flex-direction:column;gap:8px"><div><b style="font-size:13px">Preparar o caixa · a cada R$ ${REF_RB} mi de receita</b><ul class="rt-l"><li>Tributo sobre consumo por ano: ${fmi(t.c[0] * REF_RB * 1e6)} hoje → ${fmi(t.c[t.c.length - 1] * REF_RB * 1e6)} em 2033 (<b style="color:${t.d > 0 ? "var(--bad)" : "var(--ok)"}">${t.d > 0 ? "+" : ""}${fmi(t.deltaAno)} por ano</b>)</li>
          <li>Split payment (simulação; regras em regulamentação): cerca de <b>${fmi(t.giro)}</b> a mais de capital de giro, pelo tributo que deixaria de ficar no caixa até o recolhimento</li><li>Primeiro impacto: 2027 (CBS cheia, ${fpp(t.c[1] - t.c[0])}); transição estadual de 2029 a 2032</li></ul></div>
        <div><b style="font-size:13px">Caminhos para economizar</b><ul class="rt-l">${C.map(c => `<li>${esc(c)}</li>`).join("")}</ul></div>
        <div><b style="font-size:13px">O que aumenta a carga</b><ul class="rt-l">${sg.aumenta.slice(0, 3).map(c => `<li>${esc(c)}</li>`).join("")}</ul></div>
        <button type="button" class="btn sm primary" data-rtesegpdf="${sg.id}" style="align-self:flex-start">Resumo do segmento para o cliente (PDF)</button></div></div>`; }
  /* PDF de uma página do segmento, para mostrar ao cliente (sem dados de outras empresas) */
  async function pdfSeg(id){ const sg = B.SEG.find(s => s.id === id); if (!sg) return; const reg = S.rteReg || "Lucro real", t = refSeg(sg, reg), C = caminhos(sg, t), rr = window.KT_REL, P = KTPdf(), fxP = v => fx(v), ppP = v => fpp(v).replace("−", "-"), miP = v => fmi(v).replace("−", "-");
    rr.capa(P, "Reforma tributária · carga do segmento", sg.n.split(" (")[0], [["Regime de referência", reg], ["Carga hoje -> 2033", `${fxP(t.c[0])} -> ${fxP(t.c[t.c.length - 1])}`], ["Variação", ppP(t.d)], ["Emitido em", new Date().toLocaleDateString("pt-BR")]]);
    rr.sec(P, 1, "Como fica a carga do segmento até 2033"); P.semTermos = true;
    rr.kpisPdf(P, [["Hoje (2026)", fxP(t.c[0]), "sobre a receita"], ["2027", fxP(t.c[1]), "CBS cheia"], ["2033", fxP(t.c[t.c.length - 1]), "sistema pleno"], ["Variação", ppP(t.d), t.d > .002 ? "aumento" : t.d < -.002 ? "redução" : "estável"]]);
    rr.barrasPdf(P, "Carga sobre consumo por ano (% da receita)", ANOS.map(String), [{n:"Carga", v:t.c.map(v => v * 100), c:[4,115,195]}], v => fmt(v, 1) + "%", 120);
    P.h2(`Preparar o caixa · a cada R$ ${REF_RB} mi de receita`);
    P.para(`• Tributo sobre consumo por ano: ${miP(t.c[0] * REF_RB * 1e6)} hoje e ${miP(t.c[t.c.length - 1] * REF_RB * 1e6)} em 2033 (${t.d > 0 ? "+" : ""}${miP(t.deltaAno)} por ano).`, {size:9.5});
    P.para(`• Split payment (simulação; regras em regulamentação): cerca de ${miP(t.giro)} a mais de capital de giro, pelo tributo que deixaria de ficar no caixa até o recolhimento.`, {size:9.5});
    P.para("• Primeiro impacto em 2027 (CBS cheia, PIS e Cofins extintos); de 2029 a 2032 o ICMS e o ISS caem e o IBS sobe; em 2033 o sistema está pleno.", {size:9.5});
    P.h2("Caminhos para economizar"); C.forEach(c => P.para("• " + c, {size:9.5}));
    P.h2("O que aumenta a carga ou exige recalcular"); sg.aumenta.forEach(c => P.para("• " + c, {size:9.5}));
    P.para("Referência do segmento, calculada com parâmetros médios e alíquotas de referência projetadas até a resolução do Senado. Não é estimativa da sua empresa: o número dela sai do diagnóstico com as notas fiscais e o SPED, com memória de cálculo. Kinsey BR.", {size:8});
    P.semTermos = false;
    await rptSave(P.out(`Carga do segmento · ${sg.n}`, `Kinsey BR · Reforma tributária · ${sg.n.split(" (")[0]}`), `Kinsey_reforma_segmento_${sg.id}.pdf`, "application/pdf"); }

  /* ---------- tela ---------- */
  const st = document.createElement("style");
  st.textContent = `.rte-svg{width:100%;height:auto;display:block;overflow:visible} .rte-grid{stroke:rgba(230,232,236,.10);stroke-width:1} .rte-ax{fill:var(--muted,#9aa7bd);font-size:13px} .rte-lab{fill:var(--fog,#E6E8EC);font-size:13px;font-weight:600} .rte-nm{fill:var(--fog,#E6E8EC)}
    .rte-leg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12px;color:var(--fog,#E6E8EC);margin-top:6px} .rte-leg i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;vertical-align:-1px}
    #rte-tip{position:fixed;z-index:50;display:none;pointer-events:none;background:#06152e;border:1px solid var(--line-2,#2a4a7a);color:#E6E8EC;font-size:12px;line-height:1.5;padding:8px 10px;border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.45);max-width:300px}
    #rte-tip i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:6px} .rte-g2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr));gap:14px} .rte-mp{font-variant-numeric:tabular-nums} .rte-mp-h,.rte-mp-r{display:grid;grid-template-columns:minmax(150px,1.6fr) repeat(var(--n),minmax(0,1fr));gap:3px;align-items:stretch} .rte-mp-r{margin-top:3px}
    .rte-mp-h span{font-size:11px;color:var(--muted,#9aa7bd);text-align:center;padding:2px 0} .rte-mp-h span:first-child{text-align:left} .rte-mp-n{font-size:12.5px;color:var(--fog,#E6E8EC);align-self:center;min-width:0;line-height:1.3} .rte-mp-n .sub{margin:0;font-size:11px}
    .rte-mp-c{text-align:center;font-size:12px;color:var(--fog,#E6E8EC);padding:7px 2px;border-radius:4px;white-space:nowrap;cursor:default} .rte-mp-c i{font-style:normal;font-size:8px;margin-right:2px;vertical-align:1px}
    @media (max-width:600px){ .rte-mp-h,.rte-mp-r{grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:2px} .rte-mp-h span:first-child{display:none} .rte-mp-n{grid-column:1/-1;padding:8px 0 2px;font-weight:600} .rte-mp-r{margin-top:0} .rte-mp-c{font-size:11px;padding:6px 0;letter-spacing:-.2px} .rte-mp-c i{display:none} .rte-mp-h span{font-size:10.5px} }
    .rte-f{display:flex;gap:8px;flex-wrap:wrap;align-items:center}`;
  document.head.appendChild(st);
  function view(){ const f = S.rteF || {ex:true}, L = base(f), M = medias(L), rb = L.reduce((a, e) => a + e.rb, 0), h0 = L.reduce((a, e) => a + e.L[0].tot, 0), h1 = L.reduce((a, e) => a + e.L[e.L.length - 1].tot, 0);
    const aum = L.filter(e => e.d > .002), red = L.filter(e => e.d < -.002), eco = red.reduce((a, e) => a + (e.L[0].tot - e.L[e.L.length - 1].tot), 0), mais = aum.reduce((a, e) => a + (e.L[e.L.length - 1].tot - e.L[0].tot), 0);
    const segs = [...new Set(KT_RTC.empresas().filter(x => x.R?.p.rb > 0).map(x => x.R.p.seg.id))];
    const filtros = `<div class="card rte-f"><b style="font-size:13px">Filtros</b><select data-rtef="seg"><option value="">Todos os segmentos</option>${segs.map(id => `<option value="${id}" ${f.seg === id ? "selected" : ""}>${esc((B.SEG.find(s => s.id === id)?.n || id).split(" (")[0])}</option>`).join("")}</select>
      <select data-rtef="tend"><option value="">Aumento e redução</option><option value="aumento" ${f.tend === "aumento" ? "selected" : ""}>Só aumento de carga</option><option value="reducao" ${f.tend === "reducao" ? "selected" : ""}>Só redução de carga</option></select>
      <label style="font-size:12.5px;display:flex;gap:6px;align-items:center"><input type="checkbox" data-rtef="ex" ${f.ex !== false ? "checked" : ""}>Incluir empresas-modelo</label><label style="font-size:12.5px;display:flex;gap:6px;align-items:center"><input type="checkbox" data-rtef="fisc" ${f.fisc ? "checked" : ""}>Só com documentos fiscais</label>
      <span class="sub" style="margin:0 0 0 auto;font-size:11.5px">Só visualização · atualiza conforme o sistema é alimentado</span></div>`;
    const consulta = `<div class="eyebrow" style="margin:22px 0 6px">Análises por segmento e por empresa</div>` + vSegmentos();
    const topo = `<div class="eyebrow" style="margin:0 0 6px">Resumo geral · empresas cadastradas no sistema</div>`;
    if (!L.length) return topo + filtros + `<div class="empty" style="margin-top:14px">Nenhuma empresa com receita no filtro. Cadastre empresas (aba Cadastro) com a receita ou os documentos fiscais; as empresas-modelo também entram aqui.</div>`;
    const kp = (l, v, s, c) => `<div class="dd-k"><span>${l}</span><b${c ? ` style="color:${c}"` : ""}>${v}</b>${s ? `<small>${s}</small>` : ""}</div>`;
    const porEmp = L.slice().sort((a, b) => a.d - b.d).map(e => ({v:e.d, e}));
    const porSeg = [...new Set(L.map(e => e.seg.id))].map(id => { const G = L.filter(e => e.seg.id === id), a = pond(G, 2026), b = pond(G, 2033); return {v:b - a, n:(B.SEG.find(s => s.id === id)?.n || id).split(" (")[0], k:G.length, rb:G.reduce((x, e) => x + e.rb, 0), a, b}; }).sort((a, b) => a.v - b.v);
    return topo + filtros + `<div class="dd-kpis" style="margin-top:14px">${kp("Empresas no estudo", L.length, `${[...new Set(L.map(e => e.seg.id))].length} segmento(s) · receita somada ${fmi(rb)}`)}${kp("Carga média ponderada", `${fx(M[0].base)} → ${fx(M[M.length - 1].base)}`, `2026 → 2033 · ${fpp(M[M.length - 1].base - M[0].base)}`, M[M.length - 1].base > M[0].base ? "var(--bad)" : "var(--ok)")}
        ${kp("Tributos sobre consumo por ano", `${fmi(h0)} → ${fmi(h1)}`, "2026 → 2033, mesma receita")}${kp("Economia somada (2033)", fmi(eco), `${red.length} empresa(s) com redução`, "var(--ok)")}${kp("Aumento somado (2033)", fmi(mais), `${aum.length} empresa(s) com aumento`, "var(--bad)")}</div>
      <div class="rte-g2" style="margin-top:14px"><div class="card"><h3 style="margin:0 0 6px;font-size:15px">Carga média ponderada · 2026 a 2033</h3><p class="sub" style="margin:0 0 6px;font-size:12px">Tributos sobre consumo ÷ receita, ponderado pela receita de cada empresa.</p>${gLinhas(M)}</div>
        <div class="card"><h3 style="margin:0 0 6px;font-size:15px">Tributos da carteira por ano</h3><p class="sub" style="margin:0 0 6px;font-size:12px">A migração de PIS/Cofins, IPI, ICMS e ISS para CBS e IBS.</p>${gPilhas(L)}</div></div>
      <div class="rte-g2" style="margin-top:14px"><div class="card"><h3 style="margin:0 0 6px;font-size:15px">Quem economiza e quem paga mais · variação 2026 → 2033</h3>${gDiv(porEmp.slice(0, S.rteTodas ? 999 : 15), it => it.e.nome, fpp, it => `<b>${it.e.nome}</b><br>${it.e.seg.n.split(" (")[0]}<br>carga ${fx(it.e.L[0].c)} → ${fx(it.e.L[it.e.L.length - 1].c)} (${fpp(it.v)})<br>tributos/ano ${fmi(it.e.L[0].tot)} → ${fmi(it.e.L[it.e.L.length - 1].tot)}<br>efeito no EBITDA ${fmi(it.e.ebitda)}`)}
          ${porEmp.length > 15 ? `<button type="button" class="btn sm" id="rte-todas" style="margin-top:6px">${S.rteTodas ? "Mostrar 15" : `Ver as ${porEmp.length}`}</button>` : ""}</div>
        <div class="card"><h3 style="margin:0 0 6px;font-size:15px">Variação média por segmento</h3>${gDiv(porSeg, it => `${it.n} (${it.k})`, fpp, it => `<b>${it.n}</b><br>${it.k} empresa(s) · receita ${fmi(it.rb)}<br>carga ${fx(it.a)} → ${fx(it.b)} (${fpp(it.v)})`)}</div></div>
      <div class="card" style="margin-top:14px"><h3 style="margin:0 0 6px;font-size:15px">Mapa da transição · variação da carga de cada segmento ano a ano</h3>${gMapa(L)}</div>
      ${consulta}
      <details class="card" style="margin-top:14px"><summary style="cursor:pointer;font-weight:700">Tabela com todas as empresas do estudo</summary><div class="tbl" style="margin-top:8px"><table><thead><tr><th>Empresa</th><th>Segmento</th><th class="dd-num">Receita</th><th class="dd-num">2026</th><th class="dd-num">2027</th><th class="dd-num">2029</th><th class="dd-num">2031</th><th class="dd-num">2033</th><th class="dd-num">Variação</th><th class="dd-num">EBITDA 2033</th></tr></thead>
        <tbody>${porEmp.map(({e}) => `<tr><td style="font-size:12px">${esc(e.nome)}</td><td style="font-size:12px">${esc(e.seg.n.split(" (")[0])}</td><td class="dd-num">${fmi(e.rb)}</td>${[2026, 2027, 2029, 2031, 2033].map(y => `<td class="dd-num">${fx(e.L.find(q => q.y === y).c)}</td>`).join("")}<td class="dd-num" style="color:${e.d > 0 ? "var(--bad)" : "var(--ok)"}">${fpp(e.d)}</td><td class="dd-num">${fmi(e.ebitda)}</td></tr>`).join("")}</tbody></table></div></details>
      <p class="sub" style="margin:10px 0 0;font-size:11.5px">Pré-modelagem com alíquotas de referência projetadas. Empresas com documentos fiscais usam a apuração real; as demais, os parâmetros do segmento. Empresas de referência sem receita ficam fora.</p>`; }
  function bind(h){ $$("[data-rtef]", h).forEach(i => i.onchange = () => { S.rteF = {...(S.rteF || {ex:true}), [i.dataset.rtef]:i.type === "checkbox" ? i.checked : i.value}; renderView(); });
    const t = $("#rte-todas", h); if (t) t.onclick = () => { S.rteTodas = !S.rteTodas; renderView(); };
    const rg = $("[data-rtereg]", h); if (rg) rg.onchange = () => { S.rteReg = rg.value; renderView(); };
    const sx = $("#rte-segx", h); if (sx) sx.onclick = () => { S.rteSegX = !S.rteSegX; renderView(); };
    $$("[data-rteseg]", h).forEach(b => b.onclick = () => { S.rteSegOpen = S.rteSegOpen === b.dataset.rteseg ? null : b.dataset.rteseg; renderView(); });
    $$("[data-rtesegpdf]", h).forEach(b => b.onclick = () => pdfSeg(b.dataset.rtesegpdf).catch(e => { console.error(e); toast("Não foi possível gerar o PDF"); }));
    dica(h); }

  /* ---------- relatórios do cliente: comparação com o segmento e a base (só médias) ---------- */
  function secaoPdf(P, x, h2){ try{ const C = comparacao(x), rr = window.KT_REL; h2("Comparação com o segmento e com as empresas do sistema");
      const S2 = [["Esta empresa", C.me, [4,115,195]], ...(C.seg ? [[`Média do segmento (${C.nSeg} empresas)`, C.seg, [231,102,36]]] : []), ...(C.base ? [[`Média do sistema (${C.nBase} empresas)`, C.base, [0,168,136]]] : [])];
      const W = P.CW, H = 150, x0 = P.M + 40, w = W - 60, mx = Math.max(.05, ...S2.flatMap(s => s[1])) * 1.15; P.ensure(H + 60); const y0 = P.y + 6, Y = v => y0 + (1 - v / mx) * H, X = i => x0 + i * w / (ANOS.length - 1);
      [0, mx / 2, mx].forEach(v => { P.line(x0, Y(v), x0 + w, Y(v), [220,226,234], .6); P.text(P.M, Y(v) + 3, fx(v), 7, false, [90,101,120]); });
      ANOS.forEach((y, i) => P.text(X(i) - 9, y0 + H + 12, String(y), 7.5, true, [1,31,75]));
      S2.forEach(([, v, c]) => { for (let i = 1; i < v.length; i++) P.line(X(i - 1), Y(v[i - 1]), X(i), Y(v[i]), c, 1.8); v.forEach((q, i) => P.rect(X(i) - 2, Y(q) - 2, 4, 4, c)); });
      let lx = P.M; S2.forEach(([n, , c]) => { P.rect(lx, y0 + H + 20, 8, 8, c); P.text(lx + 11, y0 + H + 27, n, 7.5, false, [90,101,120]); lx += 22 + n.length * 4.2; }); P.y = y0 + H + 40;
      rr.tab(P, ["Ano", "Esta empresa", "Média do segmento", "Média do sistema"], ANOS.map((y, i) => [String(y), fx(C.me[i]), C.seg ? fx(C.seg[i]) : "-", C.base ? fx(C.base[i]) : "-"]), [.16, .28, .28, .28]);
      P.para(`Médias ponderadas pela receita das empresas cadastradas no sistema, sem identificar nenhuma delas.${C.seg ? "" : ` Segmento com menos de ${MIN_SIGILO} outras empresas: comparação só com o sistema, para preservar o sigilo.`}`, {size:8}); }catch(e){ console.warn("comparação", e); } }
  window.KT_RTEST = {vSegmentos, refSeg, pdfSeg, view, bind, base, medias, comparacao, secaoPdf, linhas};
})();
