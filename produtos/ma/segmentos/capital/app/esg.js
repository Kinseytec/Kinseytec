/* ================= ESG E MATERIALIDADE (pré-análise automática) =================
   Sem pedir nada novo ao fornecedor: usa só o que o sistema já apurou (consultas públicas, satélite, listas,
   questionário, notas, transações, Jurídico e pedidos). Cada ponto de risco é classificado num tema ESG
   (base ESRS/GRI 13), a matriz de dupla materialidade cruza o impacto (evidência + risco típico do setor) com a
   relevância financeira (volume comprado exposto) e a nota ESG por fornecedor (0 a 100) é recalculada sozinha.
   O analista confirma ou ajusta; a essência continua a origem da mercadoria (N1 → N2 → N3). */
const ESG = (() => {
  const TEMAS = [
    {id: "bio", nome: "Clima e biodiversidade", p: "E", re: /desmat|sat[ée]lite|embarg|\bCAR\b|polígono|bioma|unidade de conserva|C[óo]digo Florestal|queimad|área (da|do) |capacidade da área|Origem e territ/i},
    {id: "pol", nome: "Poluição e resíduos", p: "E", re: /licen[çc]a ambiental|\bMTR\b|res[íi]duo|polui|agrot[óo]x|cobre queimado|ambiental/i},
    {id: "trab", nome: "Trabalho na cadeia", p: "S", re: /trabalh|escravo|infantil|menor|\bMTE\b|Cadastro de Empregadores|lista suja|\bEPI\b|jornada|diarist|eSocial|Condições de trabalho/i},
    {id: "com", nome: "Comunidades e povos tradicionais", p: "S", re: /Terra Ind[íi]gena|comunidade|conflit|quilomb|ribeirinh|ind[íi]gena/i},
    {id: "cond", nome: "Conduta e integridade", p: "G", re: /CEIS|CNEP|\bPEP\b|politicamente|corrup|lavagem|esp[ée]cie|terceiro|s[óo]cio|fachada|Jur[íi]dico|reprov|Contratual|processo|d[íi]vida|protest|Perfil societ|Receita|CNPJ|Integridade|Listas restritivas/i},
    {id: "orig", nome: "Rastreabilidade da origem", p: "G", re: /origem|nota|SEFAZ|balan[çc]o|volume|contest|confirma|espelho|transa[çc]|Coer[êe]ncia|Opera[çc][õo]es|Rastreio|Cadeia|fornecedor(es)? (n|do mapeamento)|Pre[çc]o|Existência|Geolocaliza/i}
  ];
  /* risco típico do setor (inerente), de 0 a 2: entra no impacto mesmo sem evidência */
  const SETOR = (() => { const n = typeof SEG_NOME !== "undefined" ? SEG_NOME : "";
    if (/metal/i.test(n)) return {pol: 2, cond: 2, trab: 1, orig: 2};
    if (/gado/i.test(n)) return {bio: 2, trab: 1, com: 1, orig: 2};
    if (/soja/i.test(n)) return {bio: 2, com: 1, orig: 1};
    if (/caf/i.test(n)) return {trab: 2, bio: 1, orig: 1};
    if (/a[çc]a/i.test(n)) return {trab: 2, com: 1, bio: 1, orig: 1};
    return {trab: 2, bio: 2, com: 1, orig: 1}; })();
  const ORD = ["bio", "trab", "com", "pol", "cond", "orig"].map(id => TEMAS.find(t => t.id === id));
  const tema = r => { if (/lista (parcial|completa)|lista (de |dos )?(produtores|fornecedores)|entregou|rastreab|homologa/i.test(r.txt)) return "orig";
    if (/trabalhista/i.test(r.txt)) return "trab";
    return (ORD.find(t => t.re.test(r.txt)) || ORD.find(t => t.re.test(r.crit)) || TEMAS[5]).id; };
  const vol = s => Math.max(0, num(s.volume) || 0);
  /* por fornecedor: impacto por tema (0 a 5), notas E, S, G e geral (0 a 100) */
  function fornecedor(s){
    const R = riskOf(s).reasons, pts = Object.fromEntries(TEMAS.map(t => [t.id, 0])), ev = Object.fromEntries(TEMAS.map(t => [t.id, []]));
    R.forEach(r => { const k = tema(r); pts[k] += r.pts; ev[k].push(r); });
    const imp = Object.fromEntries(TEMAS.map(t => [t.id, Math.min(5, Math.round(pts[t.id] / 2))]));
    const pil = p => { const m = Math.max(...TEMAS.filter(t => t.p === p).map(t => imp[t.id])); return Math.max(0, 100 - m * 18 - TEMAS.filter(t => t.p === p).reduce((a, t) => a + imp[t.id], 0) * 2); };
    const E = pil("E"), So = pil("S"), G = pil("G");
    return {imp, ev, E, S: So, G, nota: Math.round(E * .35 + So * .35 + G * .3), semDados: riskOf(s).auto === "pend" && !R.length};
  }
  /* média das notas sem os fornecedores ainda sem dados (em avaliação) */
  const media = (L, k) => { const V = L.map(x => x.f || x).filter(f => !f.semDados); return V.length ? Math.round(V.reduce((a, f) => a + f[k], 0) / V.length) : 0; };
  const quadrante = t => t.impacto >= 2.5 && t.fin >= 2.5 ? "Prioridade máxima" : t.impacto >= 2.5 ? "Impacto alto" : t.fin >= 2.5 ? "Exposição financeira" : "Monitorar";
  /* explicação em linguagem simples: como ler a matriz (com exemplo dos dados) */
  function leitura(T){ const t = T[0], nF = S.suppliers.length || 1;
    return {
      geral: ["Cada bolha é um tema ESG. A cor mostra o pilar (verde: ambiental · amarelo: social · azul: governança) e o tamanho mostra quantos fornecedores têm o tema relevante (impacto 3 ou mais).",
        "Eixo vertical · IMPACTO (0 a 5): quanto a cadeia pode causar dano a pessoas e ao meio ambiente naquele tema. Sobe com as evidências encontradas (satélite, listas oficiais, respostas, notas fiscais, Jurídico) e com o risco típico do setor.",
        "Eixo horizontal · RELEVÂNCIA FINANCEIRA (0 a 5): quanto do volume comprado pelo cliente vem de fornecedores com o tema relevante. Quanto mais à direita, maior o efeito no negócio: multas, bloqueio de compra ou exportação, perda de clientes e reputação.",
        "A linha de 2,5 divide o gráfico em quatro quadrantes. Tema na área rosa (impacto OU relevância financeira a partir de 2,5) é MATERIAL: a empresa deve gerir e reportar."],
      quad: [["Prioridade máxima", "alto impacto e alta relevância financeira", "plano de ação imediato, com prazo e responsável; acompanhar no relatório"],
        ["Impacto alto", "dano relevante, mas em pouco volume comprado", "tratar com os fornecedores envolvidos; evitar que o volume com eles cresça"],
        ["Exposição financeira", "muito volume exposto, impacto ainda moderado", "monitorar de perto e exigir evidências antes de ampliar compras"],
        ["Monitorar", "impacto e relevância baixos", "manter a checagem automática"]],
      exemplo: t ? `Exemplo desta cadeia: “${t.nome}” está com impacto ${fmt(t.impacto, 1)} e relevância financeira ${fmt(t.fin, 1)}, no quadrante “${quadrante(t)}”: ${t.exp.length} de ${nF} fornecedores têm o tema relevante${t.partVol ? `, com ${Math.round(t.partVol * 100)}% do volume comprado` : ""}.` : ""
    }; }
  /* critério da nota ESG, com exemplo de um fornecedor real da base */
  function criterio(){
    const passos = ["1. Classificação: cada ponto de risco encontrado na diligência (com os pontos da matriz de risco, ex.: desmatamento após 2020 = 6, lista suja = 5, pagamento em espécie = 2) é colocado num dos 6 temas ESG.",
      "2. Impacto do tema no fornecedor (0 a 5): soma dos pontos do tema dividida por 2, arredondada, no máximo 5. Ex.: 6 pontos = impacto 3.",
      "3. Nota do pilar (0 a 100): começa em 100; desconta 18 para cada nível do tema mais grave do pilar e mais 2 para cada nível de todos os temas do pilar. Nunca fica abaixo de 0. Ambiental = clima e biodiversidade + poluição e resíduos; Social = trabalho + comunidades; Governança = conduta e integridade + rastreabilidade da origem.",
      "4. Nota ESG do fornecedor = 35% ambiental + 35% social + 30% governança.",
      "5. Faixas: 75 a 100 = bom (verde) · 50 a 74 = atenção (amarelo) · 0 a 49 = crítico (vermelho).",
      "6. A nota só cai com evidência de risco; os pontos fortes aparecem na ficha, mas não somam nota. Fornecedor ainda em avaliação (sem respostas nem consultas) não entra nas médias."];
    const L = S.suppliers.map(s => ({s, f: fornecedor(s)})).filter(x => !x.f.semDados && x.f.nota < 90 && x.f.nota > 10).sort((a, b) => Object.values(b.f.imp).filter(Boolean).length - Object.values(a.f.imp).filter(Boolean).length)[0];
    let ex = "";
    if (L){ const {s, f} = L, pil = p => { const T = TEMAS.filter(t => t.p === p), m = Math.max(...T.map(t => f.imp[t.id])), sm = T.reduce((a, t) => a + f.imp[t.id], 0); return `100 - 18×${m} - 2×${sm} = ${f[p]}`; };
      ex = `Exemplo: ${fixMoji(s.nome)} (${s.nivel}). Impactos: ${TEMAS.filter(t => f.imp[t.id]).map(t => `${t.nome.toLowerCase()} ${f.imp[t.id]}`).join(", ") || "nenhum"}. Ambiental: ${pil("E")}. Social: ${pil("S")}. Governança: ${pil("G")}. Nota ESG = 0,35×${f.E} + 0,35×${f.S} + 0,30×${f.G} = ${f.nota}.`; }
    return {passos, ex};
  }
  /* cadeia: matriz de dupla materialidade por tema */
  function cadeia(){
    const L = S.suppliers.map(s => ({s, f: fornecedor(s), v: vol(s)})), V = L.reduce((t, x) => t + x.v, 0) || 1, n = L.length || 1;
    return TEMAS.map(t => { const exp = L.filter(x => x.f.imp[t.id] >= 3), media = L.reduce((a, x) => a + x.f.imp[t.id], 0) / n;
      const impacto = Math.min(5, +(media * 1.6 + (SETOR[t.id] || 0) + (exp.length / n) * 2).toFixed(2));
      const vExp = exp.reduce((a, x) => a + x.v, 0) / V, fin = Math.min(5, +((V > 1 ? vExp * 5 : (exp.length / n) * 5) + (SETOR[t.id] || 0) * .5).toFixed(2));
      return {...t, impacto, fin, exp: exp.map(x => x.s).sort((a, b) => vol(b) - vol(a)), material: impacto >= 2.5 || fin >= 2.5, partVol: vExp}; })
      .sort((a, b) => (b.impacto + b.fin) - (a.impacto + a.fin));
  }
  /* afasta rótulos de temas com posições próximas */
  const afasta = (T, Y, min) => { const L = T.map(t => ({t, y: Y(t.impacto)})).sort((a, b) => a.y - b.y); for (let i = 1; i < L.length; i++) if (L[i].y - L[i - 1].y < min) L[i].y = L[i - 1].y + min; return new Map(L.map(o => [o.t.id, o.y])); };
  const corNota = v => v >= 75 ? "var(--ok)" : v >= 50 ? "var(--warn)" : "var(--bad)";
  const RGB = {E: "#36D399", S: "#F2B33D", G: "#38B6FF"};

  /* ---------- matriz (SVG) ---------- */
  function matriz(T, W = 520, H = 370){
    const x = v => 50 + v / 5 * (W - 70), y = v => H - 40 - v / 5 * (H - 70);
    return `<svg viewBox="0 0 ${W} ${H}" class="esg-mat" role="img" aria-label="Matriz de dupla materialidade">
      <rect x="${x(0)}" y="${y(5)}" width="${x(5) - x(0)}" height="${y(2.5) - y(5)}" fill="rgba(255,107,107,.07)"/><rect x="${x(2.5)}" y="${y(2.5)}" width="${x(5) - x(2.5)}" height="${y(0) - y(2.5)}" fill="rgba(255,107,107,.07)"/>
      ${[0, 1, 2, 3, 4, 5].map(v => `<line x1="${x(v)}" y1="${y(0)}" x2="${x(v)}" y2="${y(5)}" class="g"/><line x1="${x(0)}" y1="${y(v)}" x2="${x(5)}" y2="${y(v)}" class="g"/><text x="${x(v)}" y="${y(0) + 14}" text-anchor="middle" class="t">${v}</text><text x="${x(0) - 8}" y="${y(v) + 4}" text-anchor="end" class="t">${v}</text>`).join("")}
      <text x="${(x(0) + x(5)) / 2}" y="${H - 6}" text-anchor="middle" class="ax">Relevância financeira para o cliente (volume exposto)</text>
      <text transform="translate(14 ${(y(0) + y(5)) / 2}) rotate(-90)" text-anchor="middle" class="ax">Impacto (evidências + risco do setor)</text>
      <text x="${x(5)}" y="${y(5) - 6}" text-anchor="end" class="q">PRIORIDADE MÁXIMA ↗</text><text x="${x(0)}" y="${y(5) - 6}" class="q">↖ IMPACTO ALTO</text>
      <text x="${x(5) - 6}" y="${y(2.5) + 14}" text-anchor="end" class="q">EXPOSIÇÃO FINANCEIRA</text><text x="${x(0) + 6}" y="${y(2.5) + 14}" class="qm">MONITORAR</text>
      ${(() => { const ly = afasta(T, y, 15); return T.map(t => `<circle cx="${x(t.fin)}" cy="${y(t.impacto)}" r="${7 + Math.min(10, t.exp.length / 2)}" fill="${RGB[t.p]}" fill-opacity=".75" stroke="#011F4B"/>`).join("") + T.map(t => { const r = 7 + Math.min(10, t.exp.length / 2), lx = x(t.fin) + r + 6, yy = ly.get(t.id);
        return `${Math.abs(yy - y(t.impacto)) > 2 ? `<line x1="${x(t.fin) + r}" y1="${y(t.impacto)}" x2="${lx - 2}" y2="${yy - 4}" stroke="#96A5BE"/>` : ""}<text x="${lx}" y="${yy + 4}" class="lb">${esc(t.nome)}</text>`; }).join(""); })()}</svg>`;
  }
  /* ---------- janela: matriz, temas e notas ---------- */
  function abrir(){
    const T = cadeia(), F = S.suppliers.map(s => ({s, f: fornecedor(s)})), med = k => media(F, k), val = (S.config.esg_validacao || {}).temas || {};
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">ESG · pré-análise automática a partir das evidências da diligência</div><h2>Materialidade e nota ESG da cadeia</h2></div><button type="button" class="x" data-x aria-label="Fechar">×</button></div>
      <div class="sheet-b">
        <div class="stats" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr))">${[["nota", "Nota ESG média"], ["E", "Ambiental"], ["S", "Social"], ["G", "Governança"]].map(([k, l]) => `<div class="stat"><div class="n" style="color:${corNota(med(k))}">${med(k)}</div><div class="l">${l}</div></div>`).join("")}</div>
        <div class="card" style="display:flex;flex-direction:column;gap:8px"><h3>Matriz de dupla materialidade</h3><p class="sub" style="margin:0">Impacto: o que a cadeia causa (evidências encontradas + risco típico do setor). Relevância financeira: parte do volume comprado que está exposta ao tema. Tamanho da bolha: fornecedores com o tema relevante.</p>${matriz(T)}
          <div class="sub" style="margin:0;font-size:11.5px"><span style="color:${RGB.E}">●</span> Ambiental · <span style="color:${RGB.S}">●</span> Social · <span style="color:${RGB.G}">●</span> Governança</div>
          ${(() => { const l = leitura(T); return `<details open class="esg-exp"><summary style="cursor:pointer;font-weight:700">Como ler a matriz</summary>${l.geral.map(t => `<p>${esc(t)}</p>`).join("")}
            <div class="tbl"><table><thead><tr><th>Quadrante</th><th>O que significa</th><th>O que fazer</th></tr></thead><tbody>${l.quad.map(q => `<tr><td><b>${q[0]}</b></td><td>${q[1]}</td><td>${q[2]}</td></tr>`).join("")}</tbody></table></div>
            ${l.exemplo ? `<p><b>${esc(l.exemplo)}</b></p>` : ""}</details>`; })()}
          ${(() => { const c = criterio(); return `<details class="esg-exp"><summary style="cursor:pointer;font-weight:700">Como a nota ESG é calculada</summary>${c.passos.map(t => `<p>${esc(t)}</p>`).join("")}${c.ex ? `<p><b>${esc(c.ex)}</b></p>` : ""}</details>`; })()}</div>
        <div class="tbl"><table><thead><tr><th>Tema</th><th>Impacto</th><th>Financeira</th><th>Fornecedores expostos</th><th>Material?</th></tr></thead><tbody>${T.map(t => { const v = val[t.id];
          return `<tr><td><b>${esc(t.nome)}</b> <span class="sub" style="margin:0">(${t.p})</span></td><td class="mono">${fmt(t.impacto, 1)}</td><td class="mono">${fmt(t.fin, 1)}</td><td style="font-size:12px;min-width:200px">${t.exp.length ? esc(t.exp.slice(0, 4).map(s => s.nome).join("; ")) + (t.exp.length > 4 ? `; e mais ${t.exp.length - 4}` : "") : "—"}</td>
            <td><select data-esgv="${t.id}" ${Store.me.canWrite === false ? "disabled" : ""}><option value="">${t.material ? "Sim (sugerido)" : "Não (sugerido)"}</option><option value="sim" ${v === "sim" ? "selected" : ""}>Sim · confirmado</option><option value="nao" ${v === "nao" ? "selected" : ""}>Não · confirmado</option></select></td></tr>`; }).join("")}</tbody></table></div>
        <div class="card" style="display:flex;flex-direction:column;gap:8px"><h3>Fornecedores com menor nota ESG</h3>
          <div class="tbl"><table><thead><tr><th>Fornecedor</th><th>Nota</th><th>E</th><th>S</th><th>G</th><th>Tema principal</th></tr></thead><tbody>${F.sort((a, b) => a.f.nota - b.f.nota).slice(0, 15).map(({s, f}) => { const tp = TEMAS.slice().sort((a, b) => f.imp[b.id] - f.imp[a.id])[0];
            return `<tr data-esgo="${s.id}" style="cursor:pointer"><td style="min-width:160px"><span class="lvtag">${s.nivel}</span> ${esc(s.nome)}</td><td class="mono" style="color:${corNota(f.nota)}"><b>${f.nota}</b></td><td class="mono">${f.E}</td><td class="mono">${f.S}</td><td class="mono">${f.G}</td><td style="font-size:12px">${f.imp[tp.id] ? esc(tp.nome) : "—"}</td></tr>`; }).join("")}</tbody></table></div></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" id="esg-pdf">Relatório ESG (PDF)</button><button type="button" class="btn" id="esg-csv">Notas ESG (.csv)</button></div>
        <p class="sub" style="margin:0">Pré-análise automática: os temas e notas vêm das evidências já registradas (consultas públicas, satélite, listas, questionário, notas fiscais, transações e Jurídico), sem questionário extra. Confirme os temas materiais na tabela; a confirmação vai para o relatório.</p></div>`);
    $$("[data-esgv]").forEach(sel => sel.onchange = () => { const t = {...((S.config.esg_validacao || {}).temas || {}), [sel.dataset.esgv]: sel.value}; S.config.esg_validacao = {...(S.config.esg_validacao || {}), temas: t, em: nowISO(), por: Store.me.id || ""};
      Store.set("config", "esg_validacao", S.config.esg_validacao).catch(() => {}); toast("Validação registrada"); });
    $$("[data-esgo]").forEach(r => r.onclick = () => { close(); openSupplier(r.dataset.esgo, "risco"); });
    $("#esg-pdf").onclick = () => pdf(); $("#esg-csv").onclick = () => csv();
  }
  function csv(){ const q = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const L = [["Nível", "Fornecedor", "CNPJ/CPF", "Município", "UF", "Nota ESG", "Ambiental", "Social", "Governança", ...TEMAS.map(t => "Impacto · " + t.nome)].map(q).join(";"),
      ...S.suppliers.map(s => { const f = fornecedor(s); return [s.nivel, s.nome, s.doc, s.municipio, s.uf, f.nota, f.E, f.S, f.G, ...TEMAS.map(t => f.imp[t.id])].map(q).join(";"); })];
    rptSave(new TextEncoder().encode("﻿" + L.join("\n")), `KinseyTec_notas_ESG_${new Date().toISOString().slice(0, 10)}.csv`, "text/csv").then(() => toast("Notas ESG exportadas")).catch(() => {}); }
  function pdf(){
    try{ const T = cadeia(), F = S.suppliers.map(s => ({s, f: fornecedor(s)})), P = KTPdf({land: true}), M = P.M, CW = P.CW, NAVY = [1, 31, 75], MUT = [90, 101, 120], cli = CLI(), val = (S.config.esg_validacao || {}).temas || {};
      const med = k => media(F, k);
      P.page(); P.rect(0, 0, P.W, 6, [4, 115, 195]); P.text(M, M + 6, "ESG da cadeia de fornecimento · materialidade", 16, true, NAVY); P.text(M, M + 22, `${cli.nome} · ${S.suppliers.length} fornecedores (N1, N2 e N3) · ${new Date().toLocaleDateString("pt-BR")}`, 9, false, MUT);
      /* matriz desenhada */
      const x0 = M + 30, y0 = M + 50, w = 300, h = 300, X = v => x0 + v / 5 * w, Y = v => y0 + h - v / 5 * h;
      P.rect(X(0), Y(5), w, h / 2, [253, 240, 240]); P.rect(X(2.5), Y(2.5), w / 2, h / 2, [253, 240, 240]);
      for (let v = 0; v <= 5; v++){ P.line(X(v), Y(0), X(v), Y(5), [213, 220, 230], .5); P.line(X(0), Y(v), X(5), Y(v), [213, 220, 230], .5); P.text(X(v) - 2, Y(0) + 11, String(v), 7, false, MUT); P.text(X(0) - 10, Y(v) + 3, String(v), 7, false, MUT); }
      P.text(x0 + 60, Y(0) + 24, "Relevância financeira (volume exposto)", 8, true, MUT); P.text(x0 - 26, y0 - 8, "Impacto", 8, true, MUT);
      const C = {E: [46, 125, 50], S: [178, 106, 0], G: [4, 115, 195]};
      const ly = afasta(T, Y, 11); T.forEach(t => { const r = 4 + Math.min(6, t.exp.length / 3); P.rect(X(t.fin) - r, Y(t.impacto) - r, r * 2, r * 2, C[t.p]); const yy = ly.get(t.id); if (Math.abs(yy - Y(t.impacto)) > 2) P.line(X(t.fin) + r, Y(t.impacto), X(t.fin) + r + 4, yy - 2, [150, 165, 190], .5); P.text(X(t.fin) + r + 5, yy + 3, t.nome, 7.5, true, NAVY); });
      /* quadro à direita */
      P.y = y0; const xr = x0 + w + 50, wr = CW - (xr - M);
      [["Nota ESG média", med("nota")], ["Ambiental", med("E")], ["Social", med("S")], ["Governança", med("G")]].forEach(([l, v], i) => { P.rect(xr + i * (wr / 4), y0, wr / 4 - 6, 40, [238, 245, 252]); P.text(xr + i * (wr / 4) + 8, y0 + 22, String(v), 16, true, v >= 75 ? [46, 125, 50] : v >= 50 ? [178, 106, 0] : [198, 40, 40]); P.text(xr + i * (wr / 4) + 8, y0 + 34, l, 7, false, MUT); });
      let yy = y0 + 60; P.text(xr, yy, "Temas", 9, true, NAVY); yy += 6;
      T.forEach(t => { yy += 14; const v = val[t.id], mat = v ? v === "sim" : t.material; P.text(xr, yy, `${t.nome} (${t.p})`, 8, true, NAVY); P.text(xr + 170, yy, `impacto ${fmt(t.impacto, 1)} · financeira ${fmt(t.fin, 1)} · ${t.exp.length} expostos · ${mat ? "MATERIAL" : "não material"}${v ? " (confirmado)" : ""}`, 7, mat, mat ? [198, 40, 40] : MUT); });
      P.page(); P.text(M, M + 6, "Fornecedores com menor nota ESG", 13, true, NAVY); P.y = M + 18;
      P.table([{t: "Fornecedor", w: .34}, {t: "Nível", w: .06}, {t: "Nota", w: .07}, {t: "E", w: .06}, {t: "S", w: .06}, {t: "G", w: .06}, {t: "Principais evidências", w: .35}],
        F.sort((a, b) => a.f.nota - b.f.nota).slice(0, 40).map(({s, f}) => [fixMoji(s.nome), s.nivel, {t: String(f.nota), b: true}, String(f.E), String(f.S), String(f.G), TEMAS.filter(t => f.imp[t.id] >= 2).map(t => t.nome + ": " + (f.ev[t.id][0]?.txt || "").replace(/ — .*$/, "").slice(0, 70)).slice(0, 2).join(" | ") || "—"]), {size: 7.4});
      P.para("Pré-análise automática a partir das evidências da diligência (consultas públicas, satélite, listas, questionário, notas fiscais, transações e Jurídico), com temas na linha do padrão europeu ESRS e do GRI 13. Não substitui a avaliação de materialidade da empresa; serve de base para ela.", {size: 7.6, color: MUT});
      rptSave(P.out(`ESG da cadeia · ${cli.nome}`, `${cli.nome} · ESG e materialidade da cadeia · confidencial`, false), `KinseyTec_ESG_Materialidade_${String(cli.nome).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w]+/g, "_").slice(0, 40)}.pdf`, "application/pdf").then(() => toast("Relatório ESG gerado"));
    }catch(e){ console.error(e); toast("Não foi possível gerar o relatório ESG"); }
  }

  /* ---------- bloco no dossiê ---------- */
  const _rsb = renderSupBody;
  renderSupBody = function(){ _rsb.apply(this, arguments); if (S.supTab !== "risco") return; const s = supById(S.openSup), b = $("#sup-body"); if (!s || !b || $("#esg-forn", b)) return;
    const f = fornecedor(s), el = document.createElement("div"); el.className = "card"; el.id = "esg-forn"; el.style.cssText = "display:flex;flex-direction:column;gap:8px";
    el.innerHTML = `<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center"><h3>Nota ESG <span style="color:${corNota(f.nota)}">${f.nota}</span> <span class="sub" style="margin:0;font-size:12px">E ${f.E} · S ${f.S} · G ${f.G}</span></h3><span class="sub" style="margin:0;font-size:11.5px">calculada das evidências, sem questionário extra</span></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">${TEMAS.map(t => `<span class="fbtn" style="cursor:default;${f.imp[t.id] >= 3 ? "border-color:var(--bad);color:var(--fog)" : f.imp[t.id] ? "border-color:var(--warn)" : ""}">${esc(t.nome)} <b>${f.imp[t.id]}</b></span>`).join("")}</div>`;
    const why = b.querySelector(".why"); if (why) why.after(el); else b.prepend(el); };
  /* relatório de pontos: resumo ESG */
  RPT_EXT.push(P => { if (!S.suppliers.length) return; const T = cadeia(), F = S.suppliers.map(s => fornecedor(s)), med = k => media(F, k), val = (S.config.esg_validacao || {}).temas || {};
    P.h2("ESG e materialidade da cadeia (pré-análise)");
    P.para(`Nota ESG média ${med("nota")} (ambiental ${med("E")}, social ${med("S")}, governança ${med("G")}), calculada a partir das evidências da diligência.`, {size: 9});
    P.table([{t: "Tema", w: .34}, {t: "Impacto", w: .12}, {t: "Financeira", w: .12}, {t: "Expostos", w: .12}, {t: "Material", w: .3}], T.map(t => [t.nome, fmt(t.impacto, 1), fmt(t.fin, 1), String(t.exp.length), val[t.id] ? (val[t.id] === "sim" ? "Sim (confirmado)" : "Não (confirmado)") : t.material ? "Sim (sugerido)" : "Não (sugerido)"]), {size: 7.8}); });
  if (!document.getElementById("kt-esg-css")){ const st = document.createElement("style"); st.id = "kt-esg-css"; st.textContent = `.esg-mat{width:100%;max-width:620px;height:auto;background:#F4F7FB;border-radius:12px}.esg-mat .g{stroke:#D5DEEA;stroke-width:1}.esg-mat .t{font:10px Montserrat,Arial;fill:#5A6578}.esg-mat .ax{font:600 10.5px Montserrat,Arial;fill:#011F4B}.esg-mat .lb{font:700 10.5px Montserrat,Arial;fill:#011F4B}.esg-mat .q{font:700 9.5px Montserrat,Arial;fill:#C62828;letter-spacing:.06em}.esg-mat .qm{font:700 9.5px Montserrat,Arial;fill:#5A6578;letter-spacing:.06em}.esg-exp{font-size:12.5px;display:flex;flex-direction:column;gap:6px}.esg-exp p{margin:0}.esg-exp table{font-size:12px}`; document.head.appendChild(st); }
  return {fornecedor, cadeia, abrir, pdf, csv, matriz, corNota, RGB, TEMAS, leitura, criterio, quadrante, media};
})();
