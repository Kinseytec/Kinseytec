/* ================= PAINEL DO MANDATO, PONTE DE VALOR E RED FLAGS =================
   1. Painel do mandato (no dossiê do target): as etapas da prospecção ao fechamento, calculadas com o que já está no
      sistema (etapa do funil, NDA, mandato, documentos, Due Diligence, valuation, investidores, propostas e SPA), o que
      falta em cada uma e a próxima ação, com o botão que leva ao lugar certo. Nada a preencher.
   2. Ponte de valor: EBITDA reportado → ajustes com OK → EBITDA ajustado × múltiplo implícito → enterprise value →
      dívida líquida ajustada → equity value. Mostra também o efeito dos ajustes que ainda aguardam OK.
   3. Red flags: pontos da Due Diligence, contingências, versões divergentes e jurídico numa lista só, ordenada pelo
      efeito no valor (R$ mi), com PDF de uma página para a negociação. */
if (window.KT_DD) (() => {
  const D = KT_DD, {mi, pc, xx} = D;
  const FUN = typeof MA_FUNIL !== "undefined" ? MA_FUNIL : [], idx = k => FUN.findIndex(f => f[0] === k);
  const res = s => { try{ if (D.temBal(s) && window.KT_VAL){ const R = KT_VAL.resumo(s); if (R && R.X && !R.X.vazio && R.rec) return R; } }catch(e){ console.warn(e); } return null; };
  const ultPer = s => D.perUltimo(s) || D.periodos(s)[0] || "";

  /* ---------- 1. etapas do mandato ---------- */
  function etapas(s){
    s = supById(s.id) || s; const ei = idx(s.etapa || "mapeada"), C = S.contracts.filter(c => c.supplierId === s.id), tem = re => C.some(c => re.test(`${c.tipo || ""} ${c.numero || ""}`));
    const st = window.KT_DOCS?.statusDocs ? KT_DOCS.statusDocs(s) : null, per = ultPer(s), AJ = per ? D.ajustes(s, per) : [], R = res(s);
    const pF = AJ.filter(D.pendFin).length, pV = AJ.filter(D.pendVal).length, nInv = (s.investidores || []).length + Object.keys(s.mandato?.acessos || {}).length;
    const L = [
      {k:"prosp", t:"Prospecção e abordagem", ok:ei >= 1, falta:"Abordar a empresa e registrar a reunião ou ligação", ir:"prospeccao"},
      {k:"nda", t:"NDA", ok:!!s.nda?.aceito || ei >= idx("nda"), falta:"Emitir o NDA e registrar o assinado", ir:"juridico"},
      {k:"mand", t:"Mandato", ok:ei >= idx("mandato") || /assinad|vigente|ativo/i.test(String(s.mandato?.status || "")), falta:"Emitir o mandato e registrar a assinatura", ir:"juridico"},
      {k:"docs", t:"Documentos", ok:st?.cor === "verde", falta:st?.itens?.[0] || "Importar balanço, DRE, balancete ou BEV", ir:"docs"},
      {k:"dd", t:"Due Diligence", ok:!!per && !pF, falta:!per ? "Sem balancetes: importe os documentos financeiros" : `${pF} ajuste(s) aguardando o OK do consultor`, ir:"auditoria"},
      {k:"val", t:"Valuation", ok:!!R && !pV, falta:!R ? "O valuation depende dos balancetes" : `${pV} ajuste(s) aguardando o OK no valuation`, ir:"valuation"},
      {k:"inv", t:"Investidores", ok:nInv > 0, falta:"Indicar investidores aderentes à tese (matching)", ir:"orbita"},
      {k:"prop", t:"Propostas (IOI / LOI)", ok:tem(/\bIOI\b|\bLOI\b|proposta/i) || ei >= idx("ioi"), falta:"Registrar as propostas recebidas", ir:"juridico"},
      {k:"spa", t:"SPA e fechamento", ok:tem(/\bSPA\b/i) || ei >= idx("spa"), falta:"Negociar e registrar o SPA", ir:"juridico"}];
    const atual = L.findIndex(e => !e.ok), feitas = L.filter(e => e.ok).length;
    return {L, atual, feitas, pct:Math.round(feitas / L.length * 100), R, per};
  }
  function ir(s, dest){ if (dest === "docs"){ if (window.KT_DOCS?.importar) KT_DOCS.importar(s.id); return; } S.ddSel = s.id; const x = document.querySelector("#layer [data-x]"); if (x) x.click(); go(dest); }

  /* ---------- 2. ponte de valor ---------- */
  function ponteDados(s){ const R = res(s); if (!R) return null; const X = R.X, ev = (R.rec[0] + R.rec[1]) / 2, ebRep = X.bp.ebRep, eb = X.bp.eb, mult = eb > 0 ? ev / eb : null;
    const per = X.perBase, AJ = D.ajustes(s, per), pend = AJ.filter(a => !D.okVal(a)), pEb = pend.reduce((t, a) => t + (+a.v?.ebitda || 0), 0), pDv = pend.reduce((t, a) => t + (+a.v?.divida || 0), 0);
    return {ebRep, aj:eb - ebRep, eb, mult, ev, faixa:R.rec, dl:X.dl, eq:ev - X.dl, pend:pend.length, pEb, pDv, efeitoPend:(mult ? pEb * mult : 0) - pDv, per}; }
  function ponteHTML(s, compacto){ const P = ponteDados(s); if (!P) return "";
    const L = [["EBITDA reportado", P.ebRep, "base"], ["(±) Ajustes da DD com OK", P.aj, "delta"], ["EBITDA ajustado", P.eb, "total"], [`× múltiplo implícito ${P.mult ? xx(P.mult) : "—"}`, null, "nota"], ["Enterprise value (meio da faixa)", P.ev, "total"], ["(−) Dívida líquida ajustada", -P.dl, "delta"], ["Equity value", P.eq, "total"]];
    const mx = Math.max(...L.filter(l => l[1] != null).map(l => Math.abs(l[1])), 1);
    const lin = ([t, v, tp]) => v == null ? `<div class="sub" style="margin:0;font-size:12px;padding:2px 0 2px 2px">${esc(t)}</div>` : `<div style="display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) auto;gap:8px;align-items:center;font-size:12.5px">
        <span style="${tp === "total" ? "font-weight:700" : ""}">${esc(t)}</span><span style="height:10px;border-radius:3px;background:${tp === "delta" ? (v >= 0 ? "var(--ok)" : "var(--bad)") : tp === "total" ? "var(--glow)" : "var(--line-2)"};width:${Math.max(2, Math.abs(v) / mx * 100)}%"></span>
        <span class="mono" style="text-align:right;${tp === "total" ? "font-weight:700" : ""}">${tp === "delta" && v > 0 ? "+" : ""}${mi(v)}</span></div>`;
    return `<div class="card" style="display:flex;flex-direction:column;gap:6px"><div><div class="eyebrow">De onde vem o preço</div><h3 style="margin:2px 0 0">Ponte de valor</h3></div>
      ${L.map(lin).join("")}
      <p class="sub" style="margin:2px 0 0;font-size:12px">Faixa recomendada de ${mi(P.faixa[0])} a ${mi(P.faixa[1])} (enterprise value). Data-base ${esc(P.per.split("-").reverse().join("/"))}.${P.pend ? ` ${P.pend} ajuste(s) ainda sem OK no valuation: efeito potencial de ${P.efeitoPend >= 0 ? "+" : ""}${mi(P.efeitoPend)} no equity.` : ""}</p></div>`; }

  /* ---------- 3. red flags ---------- */
  function redFlags(s){
    s = supById(s.id) || s; const P = ponteDados(s), per = P?.per || ultPer(s), out = []; if (!per) return {L:out, per}; /* mesma data-base do valuation */
    const b = s.dd.bal[per], K = D.calc(b), mult = P?.mult || 6, ev = P?.ev || null, proc = s.dd?.proc || {};
    D.PROCS.forEach(p => { let r; try{ r = p.f(K, b, s); }catch(e){ return; } if (!r || r.st !== "achado") return; if (proc[p.id + "@" + per]?.st === "ok") return;
      const v = r.aj?.v || {}, imp = r.aj ? (+v.ebitda || 0) * mult - (+v.divida || 0) : null;
      out.push({area:D.areaNome ? D.areaNome(p.area) : p.area, t:p.t, txt:String(r.txt || "").replace(/<[^>]+>/g, ""), imp, fonte:"Due Diligence"}); });
    if (window.KT_EXP){ const ano = +String(b.dataBase || per).slice(0, 4); KT_EXP.lista(s).forEach(e => { let c = {}; try{ c = KT_EXP.calc(e, ano); }catch(x){}
      const v = c.qual ?? (e.aval === "provavel" ? c.max : null); out.push({area:"Contingências", t:e.titulo, txt:`${{provavel:"Provável", possivel:"Possível", remota:"Remota"}[e.aval] || "Não qualificada"}${c.min != null ? ` · de ${mi(c.min)} a ${mi(c.max)}` : ""}`, imp:v != null ? -v : null, fonte:"Exposições"}); }); }
    if (typeof ESGMA !== "undefined" && ESGMA.avaliar){ try{ const a = ESGMA.avaliar(s); a.flags.forEach(f => { const rc = ESGMA.recomendacoes({flags:[f]})[0]; out.push({area:"ESG", t:f.lvl === "alto" ? "Red flag ESG alta" : "Ponto de atenção ESG", txt:f.txt + (rc ? ` Contrato: ${rc}` : ""), imp:null, fonte:"ESG", fix:f.lvl === "alto" ? "alta" : "média"}); }); }catch(e){} }
    if (window.KT_BEV) KT_BEV.conflitos(s).forEach(c => out.push({area:"Contábil", t:`Duas versões da data-base ${c.per.split("-").reverse().join("/")}`, txt:`${c.x.arquivo || c.k}: escolha qual vale (sininho dos documentos)`, imp:null, fonte:"Documentos"}));
    try{ const R = KT_VAL.resumo(s); (R?.RF?.flags || []).forEach(f => out.push({area:"Reforma tributária", t:f.t, txt:f.txt + " Oportunidade: trabalho de reforma tributária.", imp:/valor menor/i.test(f.t) ? R.RF.imp : /split/i.test(f.t) ? R.RF.impSplit : null, fonte:"Reforma tributária", fix:f.grav})); }catch(e){}
    const lim = ev ? ev * .05 : 1e6;
    out.forEach(f => f.grav = f.fix ? f.fix : f.imp != null && Math.abs(f.imp) >= lim ? "alta" : f.imp != null && Math.abs(f.imp) >= lim / 5 ? "média" : f.imp == null && /contingên|jur[ií]d|tribut/i.test(f.area) ? "média" : "baixa");
    const ord = {alta:0, "média":1, baixa:2}; out.sort((a, b) => ord[a.grav] - ord[b.grav] || Math.abs(b.imp || 0) - Math.abs(a.imp || 0));
    return {L:out, per, ev, mult, total:out.reduce((t, f) => t + (f.imp || 0), 0)}; }
  const COR = {alta:"var(--bad)", "média":"var(--warn)", baixa:"var(--muted)"};
  function redHTML(s){ const F = redFlags(s); if (!F.per) return "";
    const top = F.L.slice(0, 6);
    return `<div class="card" style="display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:flex-start"><div><div class="eyebrow">Para a negociação</div><h3 style="margin:2px 0 0">Red flags (${F.L.length})</h3></div><button type="button" class="btn sm primary" data-pm-rf>PDF de uma página</button></div>
      ${top.length ? top.map(f => `<div style="display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:8px;align-items:start;font-size:12.5px;border-top:1px solid var(--line);padding-top:6px">
        <span class="pill" style="border-color:${COR[f.grav]};color:${COR[f.grav]};font-size:11px">${f.grav}</span><span><b>${esc(f.t)}</b> <span class="sub" style="font-size:11.5px">· ${esc(f.area)}</span><div class="sub" style="margin:2px 0 0;font-size:11.5px">${esc(f.txt.slice(0, 220))}${f.txt.length > 220 ? "…" : ""}</div></span>
        <span class="mono" style="white-space:nowrap">${f.imp != null ? (f.imp > 0 ? "+" : "") + mi(f.imp) : "a quantificar"}</span></div>`).join("") : `<div class="empty">Nenhum ponto de atenção aberto.</div>`}
      ${F.L.length > top.length ? `<p class="sub" style="margin:0;font-size:12px">Mais ${F.L.length - top.length} no PDF.</p>` : ""}
      <p class="sub" style="margin:0;font-size:11.5px">Efeito no valor: ajuste de EBITDA × múltiplo implícito (${xx(F.mult)}) e ajuste de dívida; contingências pelo valor qualificado. Positivo aumenta o valor.</p></div>`; }
  async function redPdf(s){ s = supById(s.id) || s; const F = redFlags(s), Pn = ponteDados(s), R = window.KT_REL, nome = s.mandato?.codinome || s.nome;
    if (!R || typeof KTPdf !== "function") throw new Error("gerador de PDF indisponível");
    const P = KTPdf(); R.sec(P, 1, `Red flags · ${nome}`);
    R.par(P, `Data-base ${F.per.split("-").reverse().join("/")} · emitido em ${new Date().toLocaleDateString("pt-BR")} · ${F.L.length} ponto(s) · valores em ${KT_UN.rot()}`, {size:9});
    if (Pn) R.tab(P, ["Ponte de valor", KT_UN.rot()], [["EBITDA reportado", mi(Pn.ebRep)], ["(±) Ajustes da DD com OK", mi(Pn.aj)], ["EBITDA ajustado", mi(Pn.eb)], [`Múltiplo implícito`, xx(Pn.mult)], ["Enterprise value (meio da faixa)", mi(Pn.ev)], ["(−) Dívida líquida ajustada", mi(-Pn.dl)], ["Equity value", mi(Pn.eq)]], [.7, .3]);
    R.tab(P, ["Gravidade", "Ponto", "Área", "Efeito no valor"], F.L.slice(0, 18).map(f => [f.grav, `${f.t}: ${f.txt.slice(0, 150)}`, f.area, f.imp != null ? (f.imp > 0 ? "+" : "") + mi(f.imp) : "a quantificar"]), [.1, .6, .14, .16]);
    R.par(P, "Efeito no valor: ajuste de EBITDA × múltiplo implícito e ajuste de dívida; contingências pelo valor qualificado. Positivo aumenta o valor. Não constitui auditoria. Confidencial.", {size:8});
    await rptSave(P.out(`Red flags · ${nome}`, R.T(`Kinsey Capital · Red flags · ${nome} · confidencial`)), R.arq(s, "red_flags", "pdf"), "application/pdf"); }

  /* ---------- painel no dossiê do target ---------- */
  function painelHTML(s){ const E = etapas(s), a = E.L[E.atual];
    return `<div class="card" id="pm-painel" style="display:flex;flex-direction:column;gap:10px;border-color:var(--glow)">
      <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:flex-start"><div><div class="eyebrow">Painel do mandato</div><h3 style="margin:2px 0 0">${E.feitas} de ${E.L.length} etapas concluídas</h3></div><span class="mono" style="font-size:20px;font-weight:700;color:var(--glow)">${E.pct}%</span></div>
      <div style="display:flex;gap:4px" aria-hidden="true">${E.L.map((e, i) => `<span title="${esc(e.t)}" style="flex:1;height:6px;border-radius:3px;background:${e.ok ? "var(--ok)" : i === E.atual ? "var(--glow)" : "var(--line-2)"}"></span>`).join("")}</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px">${E.L.map((e, i) => `<span class="pill" style="font-size:11px;${e.ok ? "border-color:var(--ok);color:var(--ok)" : i === E.atual ? "border-color:var(--glow);color:var(--glow)" : "opacity:.7"}">${e.ok ? "✓ " : ""}${esc(e.t)}</span>`).join("")}</div>
      ${a ? `<div class="banner" style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><span><b>Próxima ação · ${esc(a.t)}:</b> ${esc(a.falta)}</span><button type="button" class="btn sm primary" data-pm-ir="${a.ir}">Ir agora</button></div>` : `<div class="banner" style="border-color:var(--ok)"><b>Todas as etapas concluídas.</b> Siga para o pós-aquisição (PPA e impairment).</div>`}
      ${E.L.filter((e, i) => !e.ok && i !== E.atual).length ? `<details><summary style="cursor:pointer;font-size:12.5px">O que mais falta (${E.L.filter((e, i) => !e.ok && i !== E.atual).length})</summary><div style="display:flex;flex-direction:column;gap:4px;margin-top:6px">${E.L.filter((e, i) => !e.ok && i !== E.atual).map(e => `<div style="display:flex;justify-content:space-between;gap:8px;font-size:12.5px"><span><b>${esc(e.t)}:</b> ${esc(e.falta)}</span><button type="button" class="btn sm ghost" data-pm-ir="${e.ir}">Abrir</button></div>`).join("")}</div></details>` : ""}
    </div>${ponteHTML(s)}${redHTML(s)}`; }
  function bind(host, s){ $$("[data-pm-ir]", host).forEach(b => b.onclick = () => ir(s, b.dataset.pmIr));
    $$("[data-pm-rf]", host).forEach(b => b.onclick = async () => { b.disabled = true; toast("Gerando o PDF…"); try{ await redPdf(s); }catch(e){ console.error(e); toast("Não foi possível gerar: " + (e.message || "erro")); } b.disabled = false; }); }
  const _ma = EXT_TABS.ma;
  if (_ma) EXT_TABS.ma = (s, b, r) => { _ma(s, b, r); if (s.nivel !== "N3" || b.querySelector("#pm-painel")) return; const host = b.firstElementChild || b, w = document.createElement("div"); w.style.cssText = "display:flex;flex-direction:column;gap:12px;margin-bottom:12px";
    try{ w.innerHTML = painelHTML(s); host.prepend(w); bind(w, s); }catch(e){ console.warn("painel do mandato", e); } };
  /* ponte de valor e red flags também na síntese do valuation */
  if (EXT_VIEWS.valuation){ const _v = EXT_VIEWS.valuation; EXT_VIEWS.valuation = function(){ _v.apply(this, arguments); const host = document.getElementById("valuation"), s = D.alvoSel(); if (!host || !s || S.valTab !== "sintese" || host.querySelector("#pm-ponte")) return;
    const h = ponteHTML(s) + redHTML(s); if (!h) return; const w = document.createElement("div"); w.id = "pm-ponte"; w.style.cssText = "display:flex;flex-direction:column;gap:12px;margin-top:14px"; w.innerHTML = h;
    const alvo = [...host.querySelectorAll(".card")][0]; (alvo ? alvo.parentElement : host).insertBefore(w, alvo || null); bind(w, s); }; }
  window.KT_PAINEL = {etapas, ponteDados, ponteHTML, redFlags, redPdf, painelHTML};
})();
