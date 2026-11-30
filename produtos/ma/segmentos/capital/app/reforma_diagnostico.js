/* ================= REFORMA TRIBUTÁRIA · DIAGNÓSTICO GERAL POR EMPRESA E BASE DO SPLIT PAYMENT =================
   Duas abas próprias logo depois de "Empresas":
   - Diagnóstico: escolhe a empresa e vê o diagnóstico geral com todos os impactos econômicos e financeiros de 2026 a
     2033 (carga, tributo, EBITDA, margem, preço para manter a margem, valor da empresa, benefícios de ICMS, saldos
     credores, capital de giro do split payment e custo financeiro), gráfico da transição, pontos de atenção e passo a
     passo; gera o diagnóstico em PowerPoint e PDF (16:9, identidade Kinsey BR), o dossiê completo e a memória de
     cálculo em Excel.
   - Split payment: a base do split em um só lugar: como funciona, dúvidas frequentes, exemplo, legislação, notícias,
     documentos (pedido ao cliente por e-mail ou WhatsApp) e, para a empresa escolhida, a simulação completa (imposto
     separado ano a ano, balanço de capital de giro, extratos bancários) com os relatórios em PDF, Excel e PowerPoint. */
if (window.KT_RT && window.RT_BASE && typeof EXT_VIEWS !== "undefined") (() => {
  const B = RT_BASE, R_ = KT_RT, mi = v => KT_DD.mi(v), miP = R_.miP, pcs = R_.pcs, pp = v => `${v >= 0 ? "+" : ""}${(v * 100).toFixed(1).replace(".", ",")} p.p.`;
  const emps = () => window.KT_RTC ? KT_RTC.empresas() : [];
  const atual = chave => { const L = emps(); return L.find(y => y.id === S[chave]) || L.find(y => y.e.exemplo) || L[0] || null; };
  const sel = (chave, x) => `<label style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:13px"><b>Empresa</b><select data-rtdg-emp="${chave}" style="min-width:240px;max-width:100%">${emps().map(y => `<option value="${esc(y.id)}" ${x && y.id === x.id ? "selected" : ""}>${esc(y.e.nome || y.nome)}</option>`).join("")}</select></label>`;
  const kp = (l, v, s, c) => `<div class="dd-k"><span>${l}</span><b${c ? ` style="color:${c}"` : ""}>${v}</b>${s ? `<small>${s}</small>` : ""}</div>`;
  const cor = v => v > 0 ? "var(--bad)" : v < 0 ? "var(--ok)" : "";

  /* ---------- números do diagnóstico ---------- */
  function dados(x){ const e = x.e, R = x.R || R_.simular(e), rb = R.p.rb || 0, eb = R.p.b?.eb ?? null, G = window.KT_RTGIRO ? (() => { try{ return KT_RTGIRO.projetar(e, R); }catch(er){ return null; } })() : null;
    const X = window.KT_RTF && window.KT_RTD ? (() => { try{ return KT_RTF.apuracao(KT_RTD.comFiscal(e), (e.nivel ? e.rt?.p : e.p) || {}); }catch(er){ return null; } })() : null;
    let acum = 0; const anos = R.anos.map(a => { acum += a.de; const g = G ? G.anos.find(z => z.y === a.y) : null; return {y:a.y, c:a.c, dc:a.dc, trib:a.c * rb, de:a.de, acum, giro:g ? g.giro : 0, custo:g ? g.custo : 0}; });
    const mg0 = eb != null && rb ? eb / rb : null, mg33 = mg0 != null ? (eb + R.de2033) / rb : null, preco = R.dc2033 > 0 ? R.dc2033 / Math.max(.01, 1 - R.atual) : 0;
    const F = R_.bandeiras(e, R), ct = (e.nivel ? e.rt?.contratos : e.contratos) || [], P = window.KT_RTD ? KT_RTD.passos(e, X, R, window.KT_RTCT ? KT_RTCT.resumo(ct) : null) : [];
    return {e, R, rb, eb, G, X, anos, mg0, mg33, preco, F, P, nome:e.nome || x.nome, fonte:X ? `documentos fiscais (${X.meses} meses)` : R.p.b?.rb != null ? (R.p.b.fonte || "dados da empresa") : "parâmetros médios do segmento"}; }

  /* ---------- aba Diagnóstico ---------- */
  function vDiag(){ const x = atual("rtDiagId"); if (!x) return `<div class="empty">Cadastre uma empresa para ver o diagnóstico.</div>`; const D = dados(x), R = D.R;
    const tb = (h, L) => `<div class="tbl"><table><thead><tr>${h.map((c, i) => `<th${i ? ' class="dd-num"' : ""}>${c}</th>`).join("")}</tr></thead><tbody>${L.map(r => `<tr>${r.map((c, i) => `<td${i ? ' class="dd-num"' : ""}>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    return `<div class="card" style="display:flex;flex-direction:column;gap:12px"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:flex-end"><div><div class="eyebrow">Diagnóstico geral por empresa · 2026 a 2033</div><h3 style="margin:2px 0 0">${esc(D.nome)}</h3><p class="sub" style="margin:2px 0 0;font-size:12px">${esc(R.p.seg.n)} · ${esc(R.p.reg)} · receita ${mi(D.rb)} · base: ${esc(D.fonte)}</p></div>${sel("rtDiagId", x)}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn sm primary" data-rtdg="pptx">Diagnóstico (PowerPoint)</button><button type="button" class="btn sm primary" data-rtdg="pdf">Diagnóstico (PDF)</button><button type="button" class="btn sm" data-rtdg="dossie">Dossiê completo (PDF)</button><button type="button" class="btn sm" data-rtdg="xlsx">Memória de cálculo (Excel)</button><button type="button" class="btn sm" data-rtdg="ficha">Abrir ficha da empresa</button></div>
      <div class="dd-kpis">${kp("Carga hoje → 2033", `${pcs(R.atual)} → ${pcs(R.fim.c)}`, `${pp(R.dc2033)} · ${R_.tendTxt(R.tend)}`, cor(R.dc2033))}${kp("EBITDA por ano em 2033", miP(R.de2033), `repasse de ${pcs(R.rep, 0)} ao preço`, cor(-R.de2033))}${kp("Valor da empresa", miP(R.dEV), "valor presente", cor(-R.dEV))}${kp("Capital de giro (split, 2033)", D.G ? miP(D.G.a33.giro) : "—", "simulação", D.G ? cor(D.G.a33.giro) : "")}</div>
      <div><h4 style="margin:4px 0 6px">Carga sobre consumo ano a ano</h4>${R_.grafico(R)}</div>
      <h4 style="margin:4px 0 0">Impactos ano a ano</h4>
      ${tb(["Ano", "Carga", "Variação", "Tributo no ano", "Efeito no EBITDA", "Acumulado", "Capital de giro (split)", "Custo financeiro"], D.anos.map(a => [String(a.y), pcs(a.c), pp(a.dc), mi(a.trib), `<span style="color:${cor(-a.de)}">${mi(a.de)}</span>`, mi(a.acum), mi(a.giro), mi(a.custo)]))}
      <div class="rt-g" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px">
        <div class="card"><h4 style="margin:0 0 6px">Impactos econômicos</h4><ul class="rt-l" style="font-size:13px">
          <li>Carga sobre consumo: ${pcs(R.atual)} hoje → ${pcs(R.fim.c)} em 2033 (${pp(R.dc2033)}).</li>
          <li>EBITDA: ${miP(R.de2033)} por ano em 2033, com repasse de ${pcs(R.rep, 0)} ao preço.</li>
          ${D.mg0 != null ? `<li>Margem EBITDA: ${pcs(D.mg0)} → ${pcs(D.mg33)}.</li>` : ""}
          <li>${D.preco > 0 ? `Para manter a margem sem repasse, o preço teria de subir cerca de ${pcs(D.preco)}.` : `A carga cai: há espaço para preço mais competitivo ou ganho de margem.`}</li>
          ${R.benefAno ? `<li>Benefícios de ICMS em extinção até 2032: ${miP(R.benefAno)} por ano hoje.</li>` : ""}
          <li>Valor da empresa: ${miP(R.dEV)} (${esc(R.x.fonte)}).</li></ul></div>
        <div class="card"><h4 style="margin:0 0 6px">Impactos financeiros</h4><ul class="rt-l" style="font-size:13px">
          ${D.G ? `<li>Split payment: capital de giro ${D.G.a27.giro >= 0 ? "a mais" : "liberado"} de ${miP(Math.abs(D.G.a27.giro))} em 2027 e ${miP(Math.abs(D.G.a33.giro))} em 2033 (simulação).</li><li>Custo financeiro do capital de giro: ${miP(D.G.a33.custo)} por ano em 2033.</li><li>Necessidade de capital de giro: ${miP(D.G.anos[0].ncgSem)} hoje → ${miP(D.G.a33.ncgCom)} em 2033.</li>` : ""}
          ${R.hIcms + R.hPc > 0 ? `<li>Saldos credores de ICMS e PIS/Cofins: deságio de ${miP(R.hIcms + R.hPc)} a valor presente; aproveitar antes da extinção.</li>` : ""}
          ${D.X ? `<li>Créditos: ${miP(Object.values(D.X.cred).reduce((a, c) => a + c.hoje, 0) * D.X.fa)} por ano hoje e ${miP(Object.values(D.X.cred).reduce((a, c) => a + c.novo, 0) * D.X.fa)} no modelo novo.</li><li>${D.X.ops.length} erro(s), risco(s) ou oportunidade(s) no cálculo atual.</li>` : `<li>Importe os documentos fiscais (aba 1 da ficha) para medir créditos, erros e oportunidades.</li>`}</ul></div></div>
      <div class="card"><h4 style="margin:0 0 6px">Pontos de atenção</h4>${R_.flagsHTML(D.F)}</div>
      ${D.P.length ? `<div class="card"><h4 style="margin:0 0 6px">Passo a passo até 2033</h4>${tb(["Quando", "Área", "O que fazer"], D.P.map(([q, a, t]) => [esc(q), esc(a), esc(t)]))}</div>` : ""}
      <p class="sub" style="margin:0;font-size:11.5px">Alíquotas de referência projetadas (resolução do Senado pendente). Números da pré-modelagem; o valor efetivo sai da apuração com os documentos da empresa.</p></div>`; }

  /* ---------- aba Split payment (base) ---------- */
  function vSplit(){ const x = atual("rtSplitId"), G = window.KT_RTGIRO;
    return `${G ? G.vComo() : ""}
      <div class="card" style="display:flex;flex-direction:column;gap:10px;margin-top:14px"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:flex-end"><div><div class="eyebrow">Simulação por empresa · previsto na LC 214/2025, arts. 31 a 35</div><h3 style="margin:2px 0 0">Split payment da empresa</h3></div>${x ? sel("rtSplitId", x) : ""}</div>
        ${x ? `<div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn sm primary" data-rtsb="pdf">Relatório do split (PDF)</button><button type="button" class="btn sm primary" data-rtsb="xlsx">Excel com fórmulas</button><button type="button" class="btn sm" data-rtsb="pptx">PowerPoint</button></div>` : `<div class="empty">Cadastre uma empresa para simular.</div>`}</div>
      ${x && window.KT_RTSP ? `<div id="rtsb-emp" style="margin-top:14px">${KT_RTSP.view(x, D_ed())}</div>` : ""}`; }
  const D_ed = () => KT_DD && KT_DD.ed && !KT_DD.ed() ? "disabled" : "";
  const salvar = x => patch => (window.KT_RTC?.salvarEmp ? KT_RTC.salvarEmp(x, patch) : Promise.resolve()).then(() => renderView());

  /* ---------- diagnóstico em PowerPoint e PDF (16:9) ---------- */
  const NAVY = "011F4B", AZUL = "0473C3", CLARO = "7FB8E6", CINZA = "5A6578", FUNDO = "EEF3F9", TXT = "1B2433", VERDE = "2E7D32", VERM = "C62828";
  function deck(x, med){ const D = dados(x), R = D.R, SL = []; let pg = 0;
    const T = (xx, y, w, t, o = {}) => { const sz = o.sz || 16, lh = o.lh || sz * 1.4, Ls = med(String(t ?? ""), sz, !!o.b, w); return {el:{k:"t", x:xx, y, w, h:Ls.length * lh, t:String(t ?? ""), L:Ls, sz, b:!!o.b, c:o.c || TXT, al:o.al, lh}, h:Ls.length * lh}; };
    const Rr = (xx, y, w, h, f) => ({k:"r", x:xx, y, w, h, f}), IM = (xx, y, w, h, im) => ({k:"i", x:xx, y, w, h, im});
    const novo = bg => { const s = {bg:bg || "FFFFFF", el:[]}; SL.push(s); pg++; return s; }, add = (s, ...e) => e.forEach(z => s.el.push(z.el || z));
    const pagina = t => { const s = novo(); add(s, Rr(0, 0, 1280, 70, NAVY), T(40, 20, 1120, t, {sz:24, b:true, c:"FFFFFF"}), IM(1210, 12, 46, 46 * 155 / 161, "icone"), Rr(40, 676, 1200, 1, "D5DCE6"), T(40, 686, 900, `Kinsey BR · Diagnóstico da reforma tributária · ${D.nome} · confidencial | ${pg}`, {sz:11, c:CINZA}), IM(1112, 682, 128, 128 * 228 / 1000, "navy")); return s; };
    const kps = (s, y, L) => L.forEach(([l, v, sub, c], i) => { const w = (1200 - 3 * 16) / 4, xx = 40 + i * (w + 16); add(s, Rr(xx, y, w, 120, FUNDO), T(xx + 14, y + 12, w - 28, l.toUpperCase(), {sz:11, b:true, c:CINZA}), T(xx + 14, y + 36, w - 28, v, {sz:22, b:true, c:c || NAVY}), T(xx + 14, y + 76, w - 28, sub || "", {sz:11.5, c:CINZA})); });
    const lista = (s, y, L, sz = 15) => { L.forEach(t => { const e = T(70, y, 1160, t, {sz}); add(s, Rr(44, y + 7, 12, 12, AZUL), e); y += e.h + 12; }); return y; };
    { const s = novo(NAVY); add(s, Rr(0, 0, 1280, 720, NAVY), IM(678, 0, 602, 720, "capa"), IM(40, 34, 220, 220 * 257 / 1000, "branco"), T(40, 150, 600, "DIAGNÓSTICO DA REFORMA TRIBUTÁRIA", {sz:13, b:true, c:"FFFFFF"})); const t1 = T(40, 186, 600, D.nome.toUpperCase(), {sz:32, b:true, c:"FFFFFF", lh:40}); add(s, t1);
      add(s, T(40, 200 + t1.h, 600, `Impactos econômicos e financeiros de 2026 a 2033 · ${R.p.seg.n}`, {sz:15, c:CLARO}), T(40, 612, 600, `Kinsey BR · ${new Date().toLocaleDateString("pt-BR")}`, {sz:13, c:"C9D6E8"})); }
    { const s = pagina("Resumo do diagnóstico"); kps(s, 96, [["Carga hoje → 2033", `${pcs(R.atual)} → ${pcs(R.fim.c)}`, pp(R.dc2033), R.dc2033 > 0 ? VERM : VERDE], ["EBITDA em 2033", miP(R.de2033), `repasse ${pcs(R.rep, 0)}`, R.de2033 < 0 ? VERM : VERDE], ["Valor da empresa", miP(R.dEV), "valor presente", R.dEV < 0 ? VERM : VERDE], ["Capital de giro 2033", D.G ? miP(D.G.a33.giro) : "—", "split payment (simulação)", D.G && D.G.a33.giro > 0 ? VERM : VERDE]]);
      lista(s, 250, [`${D.nome}: a reforma ${R.dc2033 > .002 ? "aumenta" : R.dc2033 < -.002 ? "reduz" : "mantém"} a carga sobre consumo de ${pcs(R.atual)} para ${pcs(R.fim.c)} da receita em 2033.`, `Efeito de ${miP(R.de2033)} por ano no EBITDA em 2033 e de ${miP(R.dEV)} no valor da empresa.`, D.G ? `Split payment: ${D.G.a33.giro >= 0 ? "necessidade de" : "liberação de"} ${miP(Math.abs(D.G.a33.giro))} de capital de giro em 2033 (simulação).` : "", `Base: ${D.fonte}. Receita anual de ${miP(D.rb)}.`].filter(Boolean)); }
    { const s = pagina("Carga sobre consumo ano a ano"); const L = D.anos, mx = Math.max(R.atual, ...L.map(a => a.c), .01) * 1.15, bw = 1100 / L.length, base = 470, alt = 300;
      add(s, Rr(70, base - R.atual / mx * alt, 1140, 2, CINZA), T(1000, base - R.atual / mx * alt - 22, 220, `hoje: ${pcs(R.atual)}`, {sz:12, c:CINZA, al:"ctr"}));
      L.forEach((a, i) => { const h = a.c / mx * alt, xx = 90 + i * bw; add(s, Rr(xx, base - h, bw * .62, h, a.dc > 0 ? "E76624" : AZUL), T(xx - 20, base - h - 24, bw * .62 + 40, pcs(a.c), {sz:12, b:true, al:"ctr"}), T(xx - 20, base + 8, bw * .62 + 40, String(a.y), {sz:12, c:CINZA, al:"ctr"})); });
      add(s, T(40, 520, 1200, "Laranja: carga acima da atual; azul: abaixo. Alíquotas de referência projetadas até a resolução do Senado.", {sz:12, c:CINZA})); }
    { const s = pagina("Impactos ano a ano"); const H = ["Ano", "Carga", "Variação", "Tributo", "EBITDA", "Acumulado", "Giro (split)"], w = [110, 150, 160, 190, 190, 190, 210]; let xx = 40, y = 96;
      add(s, Rr(40, y, 1200, 34, NAVY)); H.forEach((h, i) => { add(s, T(xx + 10, y + 9, w[i] - 20, h, {sz:12.5, b:true, c:"FFFFFF"})); xx += w[i]; }); y += 34;
      D.anos.forEach((a, k) => { xx = 40; add(s, Rr(40, y, 1200, 40, k % 2 ? "FFFFFF" : FUNDO)); [String(a.y), pcs(a.c), pp(a.dc), miP(a.trib), miP(a.de), miP(a.acum), miP(a.giro)].forEach((v, i) => { add(s, T(xx + 10, y + 11, w[i] - 20, v, {sz:13, c:i === 4 ? (a.de < 0 ? VERM : a.de > 0 ? VERDE : TXT) : TXT})); xx += w[i]; }); y += 40; }); }
    { const s = pagina("Impactos econômicos e financeiros"); let y = 92; add(s, T(40, y, 580, "Econômicos", {sz:17, b:true, c:NAVY})); add(s, T(660, y, 580, "Financeiros", {sz:17, b:true, c:NAVY}));
      const col = (xx, L) => { let yy = 130; L.forEach(t => { const e = T(xx + 26, yy, 554, t, {sz:14}); add(s, Rr(xx, yy + 6, 11, 11, AZUL), e); yy += e.h + 12; }); };
      col(40, [`Carga: ${pcs(R.atual)} → ${pcs(R.fim.c)} (${pp(R.dc2033)}).`, `EBITDA em 2033: ${miP(R.de2033)} por ano.`, ...(D.mg0 != null ? [`Margem EBITDA: ${pcs(D.mg0)} → ${pcs(D.mg33)}.`] : []), D.preco > 0 ? `Preço para manter a margem: +${pcs(D.preco)}.` : "Carga cai: espaço para preço ou margem.", ...(R.benefAno ? [`Benefícios de ICMS em extinção: ${miP(R.benefAno)} por ano.`] : []), `Valor da empresa: ${miP(R.dEV)}.`]);
      col(660, [...(D.G ? [`Capital de giro (split): ${miP(D.G.a27.giro)} em 2027 e ${miP(D.G.a33.giro)} em 2033.`, `Custo financeiro em 2033: ${miP(D.G.a33.custo)} por ano.`, `NCG: ${miP(D.G.anos[0].ncgSem)} hoje → ${miP(D.G.a33.ncgCom)} em 2033.`] : []), ...(R.hIcms + R.hPc > 0 ? [`Saldos credores: deságio de ${miP(R.hIcms + R.hPc)}.`] : []), ...(D.X ? [`${D.X.ops.length} erro(s), risco(s) ou oportunidade(s) no cálculo atual.`] : ["Créditos e erros: importar os documentos fiscais."])]); }
    if (D.F.length){ const s = pagina("Pontos de atenção"); lista(s, 96, D.F.slice(0, 8).map(f => `${f.t} — ${f.rec}`), 14); }
    if (D.P.length){ const s = pagina("Passo a passo até 2033"); lista(s, 96, D.P.slice(0, 10).map(([q, a, t]) => `${q} · ${a}: ${t}`), 14); }
    { const s = novo(NAVY); add(s, Rr(0, 0, 1280, 720, NAVY), IM(530, 230, 220, 220 * 257 / 1000, "branco"), T(140, 350, 1000, "Próximo passo: diagnóstico com os documentos fiscais da empresa", {sz:24, b:true, c:"FFFFFF", al:"ctr"}), T(140, 420, 1000, "www.kinsey.com.br  ·  contato@kinsey.com.br", {sz:15, c:CLARO, al:"ctr"})); }
    return {SL, D}; }
  const IMG = {}; const img = k => { if (IMG[k]) return IMG[k]; const Lg = k === "branco" || k === "navy" ? window.KT_LOGO?.[k] : window.KT_FOTOS?.[k]; if (!Lg) return null; try{ IMG[k] = {data:atob(Lg.b64), w:Lg.w, h:Lg.h, b64:Lg.b64}; }catch(e){ return null; } return IMG[k]; };
  const rgb = h => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  const medidor = () => { const P = KTPdf({W:960, H:540, M:0}); return (t, sz, b, w) => P.wrap(t, sz * .75, b, w * .75).filter((l, i, a) => l !== "" || i < a.length - 1); };
  const medW = (P, s, sz, b) => { let lo = 0, hi = 2000; while (hi - lo > 1){ const m = (lo + hi) / 2; if (P.wrap(s, sz, b, m).length > 1) lo = m; else hi = m; } return hi; };
  const arq = (n, ext) => `Kinsey_diagnostico_reforma_${String(n).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/^EXEMPLO /, "").replace(/[^\w]+/g, "_").slice(0, 40)}.${ext}`;
  async function pdf(x){ const P = KTPdf({W:960, H:540, M:0}), k = .75, {SL, D} = deck(x, medidor());
    SL.forEach(s => { P.page(); P.rect(0, 0, 960, 540, rgb(s.bg)); s.el.forEach(e => { if (e.k === "r") P.rect(e.x * k, e.y * k, e.w * k, e.h * k, rgb(e.f)); else if (e.k === "i"){ const im = img(e.im); if (im) P.image(e.x * k, e.y * k, e.w * k, e.h * k, im); }
      else e.L.forEach((l, i) => { const sz = e.sz * k, yy = (e.y + i * e.lh) * k + sz; let xx = e.x * k; if (e.al === "ctr") xx = (e.x + e.w / 2) * k - medW(P, l, sz, e.b) / 2; P.text(xx, yy, l, sz, e.b, rgb(e.c)); }); }); });
    await rptSave(P.out(`Diagnóstico · ${D.nome}`, "", true), arq(D.nome, "pdf"), "application/pdf"); }
  async function pptx(x){ if (typeof ktPptx !== "function") return toast("Gerador de apresentações indisponível"); const u = v => v / 96, {SL, D} = deck(x, medidor());
    const slides = SL.map(s => ({bg:s.bg, sh:s.el.map(e => e.k === "r" ? {x:u(e.x), y:u(e.y), w:u(e.w), h:u(e.h), f:e.f} : e.k === "i" ? (img(e.im) ? {x:u(e.x), y:u(e.y), w:u(e.w), h:u(e.h), img:img(e.im)} : null) : {x:u(e.x) - .05, y:u(e.y) - .03, w:u(e.w) + .1, h:u(e.h) + .08, pad:.04, al:e.al, p:[{t:e.L.join(" ").replace(/\s+/g, " ").trim() || e.t, s:e.sz * .75, b:e.b, c:e.c}]}).filter(Boolean)}));
    await rptSave(ktPptx(slides, `Diagnóstico · ${D.nome}`), arq(D.nome, "pptx"), "application/vnd.openxmlformats-officedocument.presentationml.presentation"); }

  function bind(h, tab){ $$("[data-rtdg-emp]", h).forEach(s => s.onchange = () => { S[s.dataset.rtdgEmp] = s.value; renderView(); });
    const x = atual(tab === "diagnostico" ? "rtDiagId" : "rtSplitId"); if (!x) return; const er = e => { console.error(e); toast("Não foi possível gerar"); };
    $$("[data-rtdg]", h).forEach(b => b.onclick = () => { const k = b.dataset.rtdg; b.disabled = true;
      const p = k === "pptx" ? pptx(x) : k === "pdf" ? pdf(x) : k === "dossie" ? KT_RTD.pdf(x) : k === "xlsx" ? KT_RTCAD.xlsx(x) : (KT_RTC.abrir(x.id), Promise.resolve()); Promise.resolve(p).catch(er).finally(() => b.disabled = false); });
    $$("[data-rtsb]", h).forEach(b => b.onclick = () => { b.disabled = true; Promise.resolve(KT_RTGIRO[b.dataset.rtsb](x)).catch(er).finally(() => b.disabled = false); });
    const sp = $("#rtsb-emp", h); if (sp && window.KT_RTSP) KT_RTSP.bind(sp, x, salvar(x)); if (window.KT_RTGIRO) KT_RTGIRO.bindDocs(h, x); }
  /* abas "Diagnóstico" e "Split payment", logo depois de "Empresas" */
  const ABAS = [["diagnostico", "Diagnóstico", vDiag], ["splitbase", "Split payment", vSplit]];
  const _v = EXT_VIEWS.reforma; EXT_VIEWS.reforma = function(){ const tab = S.rtTab; _v.apply(this, arguments); const h = $("#rtab"); if (!h) return; const tb = $(".dd-tabs", h); if (!tb) return;
    let ref = $("[data-rt-tab=empresas]", tb); ABAS.forEach(([k, l]) => { if (!$(`[data-rt-tab=${k}]`, tb)){ const b = document.createElement("button"); b.type = "button"; b.className = "fbtn"; b.dataset.rtTab = k; b.textContent = l; b.setAttribute("aria-pressed", String(tab === k)); b.onclick = () => { S.rtTab = k; renderView(); }; ref ? ref.after(b) : tb.appendChild(b); ref = b; } });
    const A = ABAS.find(a => a[0] === tab); if (A){ const c = tb.nextElementSibling; if (c){ c.innerHTML = A[2](); bind(c, tab); } } };
  window.KT_RTDIAG = {dados, deck, pdf, pptx, vDiag, vSplit};
})();
