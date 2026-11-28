/* ================= RANKING DE INVESTIDORES E GATILHOS DE VENDA =================
   1. Ranking de investidores de cada target (aba M&A do dossiê): junta os investidores da base, pontuados pela tese
      (matching), com os consolidadores listados do setor e as gestoras de private equity que ainda não estão na base.
      Soma sinais de atividade (interações recentes, propostas, acesso a outros targets do mesmo setor). Cada nome vem
      com o porquê; um toque indica o investidor ao target ou cadastra o candidato de mercado e já indica.
   2. Gatilhos de venda (prospecção): temperatura de 0 a 100 para cada target, com os sinais que costumam anteceder uma
      venda: empresa antiga (sucessão), sócio único ou sócios pessoas físicas, endividamento alto, queda de margem ou de
      receita, tributos em atraso e parcelamentos, crescimento que consome caixa, setor em consolidação, recuperação
      judicial, situação cadastral irregular e contato parado. Mostra os 10 mais quentes no topo da prospecção. */
if (window.KT_DD) (() => {
  const D = KT_DD, {mi, pc, xx} = D, nrm = t => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
  const dias = d => d ? (Date.now() - new Date(String(d).slice(0, 10) + "T12:00").getTime()) / 864e5 : null;
  const segDe = s => s?.perfil?.segmento || s?.segmento || "";

  /* ---------- 1. ranking de investidores ---------- */
  function ranking(t, n = 10){
    t = supById(t.id) || t; const seg = segDe(t), pai = seg.split(" · ")[0], out = [], ind = new Set(t.investidores || []);
    const mesmoSeg = x => { const sx = segDe(x); return sx && (sx === seg || sx.split(" · ")[0] === pai); };
    S.suppliers.filter(v => v.nivel === "N1").forEach(v => { const r = window.KT_MATCH ? KT_MATCH.score(v, t) : {score:0, M:[], elim:false}; if (r.elim) return;
      const pq = [], I = Object.values(v.interacoes || {}).filter(Boolean); let bonus = 0;
      const rec = I.filter(i => (dias(i.data) ?? 999) <= 90).length; if (rec){ bonus += 5; pq.push(`${rec} interação(ões) nos últimos 90 dias`); }
      const outros = S.suppliers.filter(x => x.nivel === "N3" && x.id !== t.id && mesmoSeg(x) && ((x.investidores || []).includes(v.id) || x.mandato?.acessos?.[v.id]));
      if (outros.length){ bonus += 8; pq.push(`já olhou ${outros.length} target(s) do mesmo setor`); }
      const props = S.contracts.filter(c => c.supplierId && /IOI|LOI|proposta/i.test(c.tipo || "") && (c.contraparte || "").toLowerCase().includes(String(v.nome || "").toLowerCase().slice(0, 12))).length; if (props){ bonus += 7; pq.push(`${props} proposta(s) já feitas`); }
      const bons = r.M.filter(m => m.pts === m.max && m.max >= 10).map(m => `${m.crit.toLowerCase()}: ${m.txt}`);
      out.push({id:v.id, nome:v.nome, tipo:v.tipo || "investidor", origem:"Base", score:Math.min(100, r.score + bonus), match:r.score, porque:[...bons.slice(0, 3), ...pq], indicado:ind.has(v.id)}); });
    /* candidatos de mercado que ainda não estão na base */
    const naBase = new Set(S.suppliers.filter(v => v.nivel === "N1").map(v => nrm(v.nome)));
    try{ (window.KT_MERC?.investidoresProvaveis ? KT_MERC.investidoresProvaveis(t, 12) : []).filter(c => c.origem !== "Órbita" && !naBase.has(nrm(c.nome))).forEach((c, i) => {
      out.push({nome:c.nome, tipo:c.tipo, origem:c.origem === "B3" ? "Mercado (B3)" : "Mercado", ticker:c.ticker || "", score:Math.max(40, 72 - i * 4), match:null, porque:[c.motivo, c.ticker ? `listada (${c.ticker})` : ""].filter(Boolean), novo:true}); }); }catch(e){}
    return out.sort((a, b) => (b.indicado ? 1 : 0) - (a.indicado ? 1 : 0) || b.score - a.score).slice(0, n);
  }
  const barra = sc => `<span style="display:inline-flex;align-items:center;gap:6px"><span style="width:56px;height:6px;border-radius:3px;background:var(--line);overflow:hidden;display:inline-block"><i style="display:block;height:100%;width:${sc}%;background:${sc >= 70 ? "var(--ok)" : sc >= 45 ? "var(--warn)" : "var(--bad)"}"></i></span><b class="mono">${sc}</b></span>`;
  function rankingHTML(t){ const L = ranking(t); if (!L.length) return "";
    return `<div class="card" id="rk-inv" style="display:flex;flex-direction:column;gap:8px"><div><div class="eyebrow">Ranking automático</div><h3 style="margin:2px 0 0">Investidores para este target</h3></div>
      <p class="sub" style="margin:0;font-size:12px">Base: pela tese de cada investidor e pela atividade recente. Mercado: consolidadores listados do setor e gestoras de private equity ainda fora da base.</p>
      ${L.map((x, i) => `<div style="display:grid;grid-template-columns:1.6rem minmax(0,1fr) auto;gap:8px;align-items:start;border-top:1px solid var(--line);padding-top:6px;font-size:12.5px">
        <b class="mono" style="color:var(--muted)">${i + 1}</b><span><b>${esc(x.nome)}</b> <span class="sub" style="font-size:11.5px">· ${esc(x.tipo)} · ${esc(x.origem)}</span><div class="sub" style="margin:2px 0 0;font-size:11.5px">${esc(x.porque.join("; ") || "aderente à tese")}</div></span>
        <span style="display:flex;flex-direction:column;align-items:flex-end;gap:4px">${barra(x.score)}${x.indicado ? `<span class="sub" style="font-size:11px;color:var(--ok)">indicado</span>` : D.ed() ? `<button type="button" class="btn sm" data-rk="${i}">${x.novo ? "Cadastrar e indicar" : "Indicar"}</button>` : ""}</span></div>`).join("")}</div>`; }
  function bindRanking(host, t){ const L = ranking(t);
    $$("[data-rk]", host).forEach(b => b.onclick = async () => { const x = L[+b.dataset.rk]; if (!x) return; b.disabled = true; let id = x.id;
      try{ if (!id){ id = "rk" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
          await Store.set("suppliers", id, {nivel:"N1", nome:x.nome, tipo:/private equity|gestora/i.test(x.tipo) ? "Private equity" : "Estratégico", pais:"Brasil", origem:"Ranking automático de investidores", ...(x.ticker ? {ticker:x.ticker} : {}), tese:{segmentos:[segDe(t)].filter(Boolean)}, answers:{}, docs:{}, criadoEm:nowISO(), criadoPor:Store.me?.id || ""}); }
        await save(Store.update("suppliers", t.id, {investidores:[...new Set([...((supById(t.id) || t).investidores || []), id])]})); toast(`${x.nome} indicado para ${t.mandato?.codinome || t.nome}`); renderAll(); }catch(e){ console.error(e); toast("Não foi possível indicar"); b.disabled = false; } }); }

  /* ---------- 2. gatilhos de venda ---------- */
  function gatilhos(s){ s = supById(s.id) || s; const G = [], add = (pts, txt) => G.push({pts, txt});
    const rf = s.receita || {}, ab = rf.abertura || s.abertura, idade = ab ? Math.floor((dias(ab) || 0) / 365.25) : null;
    if (idade != null && idade >= 25) add(15, `empresa com ${idade} anos: momento típico de sucessão`); else if (idade != null && idade >= 15) add(8, `empresa com ${idade} anos`);
    const soc = (rf.socios || []).filter(q => q && q.nome), pf = soc.filter(q => !/ltda|s\.?a\.?\b|holding|particip|fundo|investiment/i.test(q.nome));
    if (soc.length === 1) add(10, "sócio único: dependência do dono e sucessão"); else if (pf.length >= 2 && pf.length === soc.length) add(5, `${pf.length} sócios pessoas físicas (empresa familiar)`);
    if (soc.length && /holding|particip|fundo|investiment/i.test(soc.map(q => q.nome).join(" "))) add(-5, "já tem holding ou fundo no quadro societário");
    if (rf.situacao && !/ativa/i.test(rf.situacao)) add(12, `situação cadastral: ${rf.situacao}`);
    if (s.invest?.rj?.v === "sim") add(20, "em recuperação judicial: venda de ativos ou da empresa");
    const per = D.periodos(s), P = per.slice().sort();
    if (P.length){ const K = D.calc(s.dd.bal[P[P.length - 1]]), I = D.indic(K);
      if (I.dlEbitda != null && I.dlEbitda > 3) add(15, `dívida líquida de ${xx(I.dlEbitda)} o EBITDA: pressão financeira`); else if (I.dlEbitda != null && I.dlEbitda > 2) add(7, `dívida líquida de ${xx(I.dlEbitda)} o EBITDA`);
      if (P.length >= 2){ const K0 = D.calc(s.dd.bal[P[0]]), m0 = D.div(K0.ebitda, K0.recLiq), m1 = D.div(K.ebitda, K.recLiq), cr = D.div(K.recLiq, K0.recLiq) - 1;
        if (m0 != null && m1 != null && m1 < m0 - .03) add(10, `margem EBITDA caiu de ${pc(m0)} para ${pc(m1)}`);
        if (cr != null && cr < -.05) add(10, `receita caiu ${pc(-cr)}`); else if (cr != null && cr > .25 && K.ncg > K0.ncg * 1.25) add(8, `cresce ${pc(cr)} e consome capital de giro: precisa de sócio capitalizador`); }
      const b = s.dd.bal[P[P.length - 1]]; let achados = [];
      try{ achados = D.PROCS.filter(p => /x_trib|parc|inss|fgts|atraso/i.test(p.id + " " + p.t)).map(p => { try{ return p.f(K, b, s); }catch(e){ return null; } }).filter(r => r && r.st === "achado"); }catch(e){}
      if (achados.length) add(8, "tributos ou encargos em atraso / parcelamentos"); }
    else if (s.fin?.divLiq != null && s.fin?.ebitda){ const r = s.fin.divLiq / s.fin.ebitda; if (r > 3) add(12, `dívida líquida informada de ${xx(r)} o EBITDA`); }
    const seg = segDe(s); try{ const c = window.KT_MERC?.investidoresProvaveis ? KT_MERC.investidoresProvaveis(s, 6).filter(x => x.origem === "B3").length : 0; if (c >= 2) add(8, `setor em consolidação (${c} consolidadores listados ativos)`); }catch(e){}
    const notic = (s.ext?.socios || []).reduce((t, q) => t + ((q.noticias || []).length), 0); if (notic) add(6, `${notic} notícia(s) sobre os sócios (processos ou investigações) a conferir`);
    const I = Object.values(s.interacoes || {}).filter(Boolean).sort((a, b) => String(b.data).localeCompare(a.data)), ult = I[0]?.data, d = dias(ult);
    if (["abordada", "reuniao"].includes(s.etapa) && d != null && d > 60) add(5, `sem contato há ${Math.round(d)} dias: retomar a conversa`);
    const temp = Math.max(0, Math.min(100, G.reduce((t, g) => t + g.pts, 0)));
    return {temp, G:G.filter(g => g.pts > 0).sort((a, b) => b.pts - a.pts), nivel:temp >= 40 ? "quente" : temp >= 20 ? "morno" : "frio"}; }
  const CORN = {quente:"var(--bad)", morno:"var(--warn)", frio:"var(--muted)"};
  function topHTML(){ const L = S.suppliers.filter(s => s.nivel === "N3" && s.etapa !== "descartada" && !s.standby?.ativo).map(s => ({s, g:gatilhos(s)})).filter(x => x.g.temp > 0).sort((a, b) => b.g.temp - a.g.temp).slice(0, 10);
    if (!L.length) return "";
    return `<details class="card" id="gt-top" ${S.gtAberto ? "open" : ""} style="margin-bottom:12px"><summary style="cursor:pointer;display:flex;justify-content:space-between;gap:8px;align-items:center"><span><span class="eyebrow">Gatilhos de venda</span><b style="display:block;font-size:15px">${L.filter(x => x.g.nivel === "quente").length} target(s) com sinais fortes de venda</b></span><span class="sub" style="font-size:12px">ver os 10 mais quentes</span></summary>
      <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">${L.map(({s, g}) => `<div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;border-top:1px solid var(--line);padding-top:6px;font-size:12.5px">
        <span><button type="button" class="linkbtn" data-gt="${s.id}" style="background:none;border:0;padding:0;color:inherit;font:inherit;font-weight:700;cursor:pointer;text-align:left">${esc(s.mandato?.codinome || s.nome)}</button> <span class="sub" style="font-size:11.5px">· ${esc(segDe(s))}${s.uf ? " · " + esc(s.uf) : ""}</span><div class="sub" style="margin:2px 0 0;font-size:11.5px">${esc(g.G.slice(0, 3).map(x => x.txt).join("; "))}</div></span>
        <span style="text-align:right"><b class="mono" style="color:${CORN[g.nivel]}">${g.temp}</b><div class="sub" style="margin:0;font-size:11px;color:${CORN[g.nivel]}">${g.nivel}</div></span></div>`).join("")}
        <p class="sub" style="margin:4px 0 0;font-size:11.5px">Temperatura de 0 a 100 pelos dados do cadastro, da Receita, das notícias e da Due Diligence. Não substitui a conversa com o dono.</p></div></details>`; }

  /* ---------- telas ---------- */
  const _ma = EXT_TABS.ma;
  if (_ma) EXT_TABS.ma = (s, b, r) => { _ma(s, b, r); if (s.nivel !== "N3" || b.querySelector("#rk-inv")) return; const h = rankingHTML(s); if (!h) return;
    const w = document.createElement("div"); w.innerHTML = h; const ref = b.querySelector("#pm-painel")?.parentElement; if (ref) ref.appendChild(w.firstElementChild); else (b.firstElementChild || b).prepend(w.firstElementChild); bindRanking(b, s);
    const g = gatilhos(s); if (g.temp > 0 && !b.querySelector("#gt-alvo")){ const d = document.createElement("div"); d.id = "gt-alvo"; d.className = "banner"; d.style.cssText = `border-color:${CORN[g.nivel]}`; d.innerHTML = `<b>Gatilhos de venda · ${g.temp} (${g.nivel}):</b> ${esc(g.G.map(x => x.txt).join("; "))}`; const rk = b.querySelector("#rk-inv"); rk.parentElement.insertBefore(d, rk); } };
  if (EXT_VIEWS.prospeccao){ const _v = EXT_VIEWS.prospeccao; EXT_VIEWS.prospeccao = function(){ const r = _v.apply(this, arguments); const host = document.getElementById("prospeccao");
    if (host && (S.prosAba || "pros") === "pros" && !host.querySelector("#gt-top")){ const h = topHTML(); if (h){ const w = document.createElement("div"); w.innerHTML = h; const ab = host.querySelector(".pr-abas"); (ab ? ab.parentElement : host).insertBefore(w.firstElementChild, ab ? ab.nextSibling : host.firstChild);
      const dt = host.querySelector("#gt-top"); dt.ontoggle = () => { S.gtAberto = dt.open; }; $$("[data-gt]", host).forEach(x => x.onclick = () => openSupplier(x.dataset.gt, "ma")); } } return r; }; }
  /* temperatura também no cartão do target */
  if (window.EXT_TARGET) EXT_TARGET.push((s, el) => { if (s.nivel !== "N3") return; const g = gatilhos(s); if (g.nivel === "frio") return; const d = document.createElement("div"); d.style.cssText = `grid-column:1/-1;font-size:11.5px;color:${CORN[g.nivel]}`; d.textContent = `Gatilhos de venda ${g.temp} (${g.nivel}): ${g.G[0]?.txt || ""}`; el.appendChild(d); });
  window.KT_RANK = {ranking, gatilhos, rankingHTML, topHTML};
})();
