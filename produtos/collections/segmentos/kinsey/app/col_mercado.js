/* ================= KINSEY COLLECTIONS · MERCADO E FONTES AUTOMÁTICAS =================
   - Indicadores: inadimplência de crédito de pessoas jurídicas e total (Banco Central, SGS 21082 a 21086), atualizados
     todo dia pela função colMercado; notícias de recuperações judiciais, falências e inadimplência de empresas (sinais
     de prospecção: credores de empresas em dificuldade).
   - Concorrentes e referências do mercado de recuperação de créditos e NPL.
   - Fontes automáticas: o que o sistema já busca sozinho (Banco Central, CVM, DataJud do CNJ, CNPJ) e o que depende de
     contratação (ANBIMA Feed, protestos, monitoramento de processos).
   - Liga os dados automáticos às telas: índices dos cálculos, ranking de FIDCs da CVM em Indicações e consulta de
     processos pelo número CNJ no DataJud. */
if (window.KT_COL) (() => {
  const C = KT_COL, {brl, brlC, pc, dBR} = C;
  const CONC = [
    ["Recovery (Itaú)", "Gestora e compradora de carteiras inadimplidas (NPL)", "PF e PJ; carteiras de bancos; mais de R$ 144 bi em créditos inadimplidos sob gestão"],
    ["Ativos S.A. (Banco do Brasil)", "Securitizadora de créditos do conglomerado", "Recuperação da carteira do BB"],
    ["JiveMauá", "Gestora de distressed e NPL corporativo", "Créditos de empresas médias e grandes, disputas judiciais, FIDCs; cerca de R$ 25 bi sob gestão"],
    ["Enforce (BTG Pactual)", "Plataforma de NPL", "Compra e gestão de carteiras"],
    ["Ipanema Credit Management (Santander)", "Compradora de carteiras via FIDC", "Foco em pessoa física"],
    ["Emgea (Caixa) e Bradesco/Vinci", "Braços de NPL dos bancos", "Carteiras bancárias"],
    ["Paschoalotto", "Assessoria de cobrança e telesserviços", "Grande porte; serviços financeiros e PF"],
    ["Zanc", "Assessoria de cobrança", "PF de bancos; grupo em recuperação judicial (TJRS)"],
    ["Capsicum Assets / NPL Brasil", "Gestora de créditos corporativos inadimplidos", "Créditos single name (devedor individual)"],
    ["TW Capital", "Gestão e aquisição de carteiras inadimplentes", "Carteiras diversas"],
    ["Neofin", "Fintech de cobrança B2B", "PMEs: régua automática, protesto e portal de renegociação"]
  ];
  const FONTES = [
    ["Banco Central · SGS", "Índices (IPCA, INPC, IGP-M, IPCA-15, Selic, CDI, taxa legal) e inadimplência PJ", "Automático · diário", "Gratuita, sem chave"],
    ["CVM · dados abertos", "Cadastro de FIDCs, gestoras, administradoras e informe mensal com créditos vencidos", "Automático · semanal", "Gratuita, sem chave"],
    ["CNJ · DataJud", "Classe, órgão julgador e movimentos do processo pelo número CNJ", "Automático · sob consulta", "Gratuita, chave pública do CNJ"],
    ["Receita Federal (CNPJ)", "Razão social, sócios, situação e endereço do devedor ou do prospect", "Automático · no cadastro", "Gratuita"],
    ["Portal da Transparência · CEIS/CNEP", "Empresas punidas", "Automático · diário", "Gratuita"],
    ["Notícias públicas", "Recuperações judiciais, falências e inadimplência de empresas", "Automático · diário", "Gratuita"],
    ["ANBIMA Feed", "Fundos estruturados e FIDCs (dados ANBIMA)", "Contratação", "Cadastro e convênio; gratuito para associados"],
    ["Protestos (CENPROT)", "Protestos por CNPJ", "Manual ou contratação", "Consulta gratuita no site; API por revendedor pago"],
    ["Escavador, Jusbrasil, JUDIT", "Monitoramento de processos e de recuperações judiciais com partes", "Contratação", "Pagas, sob cotação"],
    ["Serasa · indicador de RJ e falências", "Volume mensal de pedidos de recuperação e falência", "Manual", "Comunicado mensal, sem API pública"]
  ];
  const ASSOC = [
    ["ABRAIDI", "Distribuidores de produtos para saúde", "Relata R$ 5,8 bi em pagamentos pendentes de hospitais e operadoras, R$ 3,5 bi inadimplentes"],
    ["ABIMED", "Indústria de tecnologia para saúde", "Atua contra a retenção de faturamento por hospitais e operadoras"],
    ["ANFIDC", "Participantes em FIDCs multicedentes e multissacados", "Fundos com carteiras vencidas para cobrança"],
    ["SINFAC-SP e ANFAC", "Factoring e fomento comercial", "Títulos inadimplidos de cedentes e sacados"],
    ["TMA Brasil", "Reestruturação e turnaround", "Credores e assessores em recuperações judiciais"],
    ["Instituto GEOC", "Entidade do setor de cobrança", "Referência de boas práticas do setor"]
  ];

  /* ---------------- dados automáticos (Firebase) ---------------- */
  S.kcMercado = null; S.kcFidcAuto = null;
  const liga = () => { if (!Store.db || liga.ok) return; liga.ok = true;
    Store.db.collection("cotacoes").doc("col_mercado").onSnapshot(d => { S.kcMercado = d.exists ? d.data() : null; }, () => {});
    Store.db.collection("cotacoes").doc("col_fidc").onSnapshot(d => { S.kcFidcAuto = d.exists ? d.data() : null; if (S.kcFidcAuto && !S.kcCvmManual) S.kcCvm = {fundos:[], inf:[], auto:S.kcFidcAuto}; }, () => {}); };
  const tl = setInterval(() => { liga(); if (liga.ok) clearInterval(tl); }, 1500); setTimeout(() => clearInterval(tl), 120000);
  const fn = n => firebase.app().functions("southamerica-east1").httpsCallable(n, {timeout:540000});
  const inad = () => S.kcMercado?.inad || (typeof COL_INAD_BASE !== "undefined" ? COL_INAD_BASE.inad : {});
  const ult = m => { const k = Object.keys(m || {}).sort(); return k.length ? [k[k.length - 1], m[k[k.length - 1]]] : [null, null]; };

  function linha(series){
    const W = 700, H = 200, pl = 40, pb = 28, ks = [...new Set(Object.values(series).flatMap(m => Object.keys(m)))].sort().slice(-36); if (!ks.length) return "";
    const vals = Object.values(series).flatMap(m => ks.map(k => m[k]).filter(v => v != null)), mx = Math.ceil(Math.max(...vals) + .5), mn = Math.max(0, Math.floor(Math.min(...vals) - .5));
    const x = i => pl + i * (W - pl - 10) / Math.max(1, ks.length - 1), y = v => 10 + (mx - v) / (mx - mn || 1) * (H - 10 - pb), COR = {pj:"#F2B705", livresPJ:"#6FA8DC", total:"#0473C3", pf:"#93A3BC"}, NOME = {pj:"PJ total", livresPJ:"PJ recursos livres", total:"Total", pf:"PF total"};
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto" role="img" aria-label="Inadimplência da carteira de crédito">
      ${[mn, (mn + mx) / 2, mx].map(v => `<line x1="${pl}" x2="${W - 6}" y1="${y(v)}" y2="${y(v)}" stroke="rgba(150,190,240,.18)"/><text x="${pl - 6}" y="${y(v) + 4}" text-anchor="end" font-size="10" fill="#93A3BC">${fmt(v, 1)}%</text>`).join("")}
      ${ks.map((k, i) => i % 6 === 0 ? `<text x="${x(i)}" y="${H - 8}" text-anchor="middle" font-size="10" fill="#93A3BC">${k.slice(5)}/${k.slice(2, 4)}</text>` : "").join("")}
      ${Object.entries(series).map(([s, m]) => `<polyline fill="none" stroke="${COR[s] || "#fff"}" stroke-width="${s === "pj" ? 3 : 1.8}" points="${ks.map((k, i) => m[k] != null ? `${x(i)},${y(m[k])}` : "").filter(Boolean).join(" ")}"/>`).join("")}</svg>
      <div class="kc-row" style="font-size:12px;color:var(--muted)">${Object.keys(series).map(s => `<span><i style="display:inline-block;width:14px;height:3px;background:${COR[s]};vertical-align:middle"></i> ${NOME[s] || s}</span>`).join("")}</div>`;
  }
  function telaMercado(host){
    const I = inad(), [kp, vp] = ult(I.pj), [, vl] = ult(I.livresPJ), [, vt] = ult(I.total), ano = I.pj ? I.pj[Object.keys(I.pj).sort().slice(-13)[0]] : null, N = S.kcMercado?.noticias || [], adm = C.souGestor() && Store.db;
    host.innerHTML = `<div class="card" style="display:flex;flex-direction:column;gap:12px"><div class="head" style="margin:0"><div><div class="eyebrow">Comercial · mercado</div><h3>Inadimplência das empresas</h3><p class="sub" style="margin:2px 0 0">Banco Central, carteira de crédito com atraso acima de 90 dias. ${S.kcMercado ? `Atualizado automaticamente em ${dt(S.kcMercado.em)}.` : "Carga de 30/11/2026; na versão publicada atualiza todo dia sozinho."}</p></div>${adm ? `<button type="button" class="btn" id="kme-up">Atualizar agora</button>` : ""}</div>
      <div class="kc-kpis"><div class="kc-kpi"><span>Inadimplência PJ</span><b class="g">${vp != null ? fmt(vp, 2) + "%" : "—"}</b><small>${kp ? kp.slice(5) + "/" + kp.slice(0, 4) : ""}${ano != null ? ` · há 12 meses ${fmt(ano, 2)}%` : ""}</small></div><div class="kc-kpi"><span>PJ recursos livres</span><b>${vl != null ? fmt(vl, 2) + "%" : "—"}</b></div><div class="kc-kpi"><span>Carteira total</span><b>${vt != null ? fmt(vt, 2) + "%" : "—"}</b></div><div class="kc-kpi"><span>Recuperações judiciais 2025</span><b>2.466</b><small>empresas (977 processos) · Serasa</small></div></div>
      <div class="card" style="padding:12px">${linha({pj:I.pj || {}, livresPJ:I.livresPJ || {}, total:I.total || {}})}</div></div>
      <div class="card" style="display:flex;flex-direction:column;gap:8px"><div class="eyebrow">Sinais de prospecção · notícias do dia</div>
        ${N.length ? N.slice(0, 15).map(n => `<div style="border-top:1px solid var(--line);padding-top:8px"><a href="${/^https:\/\//.test(n.url) ? esc(n.url) : "#"}" target="_blank" rel="noopener" style="color:var(--fog);font-weight:600;text-decoration:none">${esc(n.titulo)}</a><div class="sub" style="font-size:12px">${esc(n.fonte || "")} · ${dBR(n.data)} · ${esc(n.tema || "")}</div></div>`).join("") : `<p class="sub">Na versão publicada, o sistema traz todo dia as notícias de recuperações judiciais, pedidos de falência e atraso de pagamento a fornecedores. Credores dessas empresas são prospects naturais.</p>`}</div>
      <div class="card" style="display:flex;flex-direction:column;gap:8px"><div class="eyebrow">Fontes de dados do sistema</div><div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Fonte</th><th>O que traz</th><th>Como</th><th>Custo</th></tr></thead><tbody>${FONTES.map(([a, b, c, d]) => `<tr><td><b>${esc(a)}</b></td><td>${esc(b)}</td><td><span class="kc-tag ${/Automático/.test(c) ? "verde" : /Contrata/.test(c) ? "" : "azul"}">${esc(c)}</span></td><td style="font-size:12.5px">${esc(d)}</td></tr>`).join("")}</tbody></table></div></div>
      <div class="card" style="display:flex;flex-direction:column;gap:8px"><div class="eyebrow">Concorrentes e referências do mercado</div><p class="sub" style="margin:0;font-size:12.5px">Cessões de carteiras inadimplidas projetadas entre R$ 40 bi (Recovery) e R$ 52 bi (Deloitte) em 2026; FIDCs de recuperação passaram de 140 para 157 (R$ 22,5 bi de patrimônio, Uqbar). Os grandes compradores focam em carteiras bancárias e pessoa física: o espaço da Kinsey Collections são as carteiras B2B de alto valor de FIDCs e empresas.</p>
        <div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Empresa</th><th>Tipo</th><th>Foco</th></tr></thead><tbody>${CONC.map(([a, b, c]) => `<tr><td><b>${esc(a)}</b></td><td>${esc(b)}</td><td style="font-size:12.5px">${esc(c)}</td></tr>`).join("")}</tbody></table></div></div>
      <div class="card" style="display:flex;flex-direction:column;gap:8px"><div class="eyebrow">Entidades com empresas que precisam recuperar créditos</div><div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Entidade</th><th>Quem representa</th><th>Por que</th></tr></thead><tbody>${ASSOC.map(([a, b, c]) => `<tr><td><b>${esc(a)}</b></td><td>${esc(b)}</td><td style="font-size:12.5px">${esc(c)}</td></tr>`).join("")}</tbody></table></div></div>`;
    if ($("#kme-up")) $("#kme-up").onclick = async e => { const b = e.target; b.disabled = true; b.textContent = "Atualizando…"; try{ const r = await fn("colAtualizar")({}); toast(`Atualizado: ${r.data?.fidc?.fidc || 0} FIDCs, ${r.data?.mercado?.noticias || 0} notícias`); }catch(x){ toast("Não foi possível atualizar: " + (x.message || x)); } b.disabled = false; b.textContent = "Atualizar agora"; };
  }
  C.aba("prospeccao", "mercado", "Mercado", telaMercado, 12);

  /* ---------------- índices automáticos nos cálculos ---------------- */
  if (window.KT_CALC){ const base = typeof COL_INDICES_BASE !== "undefined" ? COL_INDICES_BASE : null;
    if (base) Object.defineProperty(window, "COL_INDICES_AUTO", {get:() => S.kcMercado?.series || null}); }

  /* ---------------- processos: consulta no DataJud ---------------- */
  window.KT_DATAJUD = async cnj => { if (!Store.db) throw new Error("A consulta automática ao DataJud funciona na versão publicada (com login)."); return (await fn("colProcesso")({cnj})).data; };
})();
