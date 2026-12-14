/* ================= KINSEY CAPITAL · BASE DAS ANÁLISES: BALANCETES ANALÍTICOS =================
   As análises financeiras, o valuation e a diligência partem dos mesmos números: os últimos 3 a 5 balancetes analíticos.
   1. premissas do FCD (margem, depreciação e capital de giro sobre a receita) saem da mediana desses balancetes; premissa
      fora da faixa possível (sinal de reais misturados com milhares) é trocada pela referência e fica sinalizada;
   2. conferência de unidade: variação muito grande de um período para outro (receita ou ativo total) gera alerta e o
      pedido dos 3 últimos balancetes analíticos;
   3. versões diferentes do mesmo período (balanço ou DRE × balancete): o sistema pergunta qual usar; o balancete é o padrão;
   4. valuation ou fluxo de caixa de terceiros no dossiê: só comunica, as análises seguem os balancetes;
   5. composição da receita, do EBITDA, da dívida líquida e do capital de giro, conta a conta, para conferência do auditor;
   6. valor da empresa, equity ou goodwill negativo: alerta de conferência (não é resultado para uso). */
(function(){
  if (!window.KT_DD || !window.KT_VAL || typeof EXT_VIEWS === "undefined") return;
  const D = KT_DD, mi = v => KT_UN.moeda(v), pc = (v, d = 1) => v == null || !isFinite(v) ? "—" : fmt(v * 100, d) + "%", dv = (a, b) => b ? a / b : null;
  const med = L => { const a = L.filter(x => x != null && isFinite(x)).sort((x, y) => x - y), m = a.length >> 1; return a.length ? (a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2) : null; };
  const BR = p => String(p || "").split("-").reverse().join("/");
  const temDRE = b => D.C(b).some(c => D.GRUPOS[c[3]]?.[2] === "DRE"), temBP = b => D.C(b).some(c => ["AC", "ANC", "PC", "PNC"].includes(D.GRUPOS[c[3]]?.[2]));
  const analitico = b => !!b && b.origem !== "demonstracoes" && D.C(b).length >= 20;
  const FX = {capex:[0, .15, .03], ncgp:[-.2, .4, .10]}; /* faixa possível e referência */

  function fontes(s){
    return D.periodos(s).map(per => { const b = s.dd.bal[per], K = D.calc(b), dre = temDRE(b), bp = temBP(b);
      let A = {ebitda:0}; try{ A = D.soma(s.dd?.vl?.semAj ? [] : D.ajustes(s, per).filter(D.okVal)); }catch(e){}
      const eb = K.ebitda + (A.ebitda || 0);
      return {per, b, K, an:analitico(b), dre, bp, meses:+b.meses || 12, contas:D.C(b).length, arq:(b.arquivos || []).join(", ") || b.arquivo || "", rl:dre ? K.recLiq : null, eb:dre ? eb : null,
        mg:dre ? dv(eb, K.recLiq) : null, ncgp:dre && bp ? dv(K.ncg, K.recLiq) : null, dap:dre ? dv(K.da, K.recLiq) : null, at:bp ? K.AT : null}; });
  }
  function base(s){ const F = fontes(s), A = F.filter(f => f.an && f.dre && f.rl > 0).slice(0, 5); return {F, A, falta:A.length < 3}; }

  /* período-base do valuation: se o escolhido não é balancete analítico ou destoa dos balancetes (4 vezes ou mais em receita ou ativo), vale o balancete analítico mais próximo */
  function perBase(s, per){
    try{ const B = base(s), f = B.F.find(x => x.per === per); if (!f || !B.A.length) return null;
      const out = B.A.filter(x => x.per !== per), dist = k => { const m = med(out.map(x => Math.abs(x[k] || 0)).filter(Boolean)), v = Math.abs(f[k] || 0); return m && v ? Math.max(m, v) / Math.min(m, v) : 1; };
      const fora = out.length >= 2 && (dist("rl") >= 4 || dist("at") >= 4), resumida = !f.an || !f.dre;
      if (!fora && !resumida) return null;
      const C = out.filter(x => x.bp), alvo = C.filter(x => x.meses === 12 && x.per > per)[0] || C.slice().sort((a, b) => Math.abs(new Date(a.per + "-01") - new Date(per + "-01")) - Math.abs(new Date(b.per + "-01") - new Date(per + "-01")))[0];
      if (!alvo || (resumida && !fora && alvo.per < per && f.dre)) return null; /* demonstração mais nova que os balancetes e coerente: mantém */
      return {de:per, para:alvo.per, motivo:fora ? "destoa dos balancetes analíticos" : "não é balancete analítico"}; }catch(e){ return null; }
  }
  /* premissas do FCD pelos balancetes (chamado em KT_VAL.contexto) */
  function premissas(X){
    const B = base(X.s), vl = X.vl || {}, bb = X.bb = {n:B.A.length, pers:B.A.map(f => f.per), falta:B.falta, troca:[]};
    if (B.A.length){ const m = med(B.A.map(f => f.mg)); if (m != null){ bb.mg0 = X.mgHist; X.mgHist = m; bb.mg = true; }
      if (vl.capex == null){ const c = med(B.A.map(f => f.dap)); if (c) { X.capex = c; bb.capex = true; } }
      if (vl.ncgp == null){ const g = med(B.A.map(f => f.ncgp)); if (g != null){ X.ncgp = g; bb.ncgp = true; } } }
    ["capex", "ncgp"].forEach(k => { if (vl[k] != null) return; const [a, b, ref] = FX[k], v = X[k];
      if (v == null || !isFinite(v) || v < a || v > b){ bb.troca.push({k, de:v, para:ref}); X[k] = ref; } });
    return X;
  }

  /* ---------- conferências ---------- */
  function alertas(s){
    const B = base(s), F = B.F.slice().reverse(), out = [];
    for (let i = 1; i < F.length; i++){ const a = F[i - 1], b = F[i];
      [["rl", "receita líquida (anualizada)"], ["at", "ativo total"]].forEach(([k, rot]) => { const x = Math.abs(a[k] || 0), y = Math.abs(b[k] || 0); if (!(x > 0 && y > 0)) return; const r = Math.max(x, y) / Math.min(x, y);
        if (r >= 4) out.push({t:"unid", sev:r >= 100 ? "alto" : "medio", per:b.per, txt:`${rot[0].toUpperCase() + rot.slice(1)} varia ${fmt(r, r >= 20 ? 0 : 1)} vezes entre ${BR(a.per)} (${mi(a[k])}) e ${BR(b.per)} (${mi(b[k])}). ${r >= 100 ? "Diferença de ordem de grandeza: um dos documentos deve estar em milhares e o outro em reais." : "Variação incomum: confira a unidade (reais ou milhares) e se o documento está completo."}`}); }); }
    F.forEach(f => { if (f.dre && f.bp && f.rl > 0 && f.at > 0){ const r = f.rl / f.at; if (r > 150 || r < 1 / 150) out.push({t:"unid", sev:"alto", per:f.per, txt:`${BR(f.per)}: receita (${mi(f.rl)}) e ativo total (${mi(f.at)}) com proporção impossível. Balanço e resultado estão em unidades diferentes.`}); } });
    const conv = F.filter(f => f.b.unidade?.convertido); if (conv.length) out.push({t:"conv", sev:"info", txt:`Unidade convertida para reais na leitura: ${conv.map(f => `${BR(f.per)} (${f.b.unidade.convertido})`).join(", ")}. As análises ficam em milhares de reais.`});
    const temUn = out.some(o => o.t === "unid");
    if (B.falta) out.push({t:"falta", sev:temUn ? "alto" : "medio", txt:`${B.A.length ? `Só ${B.A.length} balancete(s) analítico(s) com resultado` : "Nenhum balancete analítico com resultado"}. Inclua os 3 últimos balancetes analíticos (os mesmos da diligência) para a análise criteriosa${temUn ? " e para o sistema confirmar a unidade" : ""}.`});
    /* versões diferentes do mesmo período */
    if (window.KT_BEV) D.periodos(s).forEach(per => { let L = []; try{ L = KT_BEV.divergencias(s, per); }catch(e){}
      L.forEach(x => out.push({t:"versao", sev:x.pendente ? "alto" : "info", per, pendente:x.pendente, txt:`${BR(per)}: ${x.arquivo} difere do ${analitico(s.dd.bal[per]) ? "balancete em uso" : "documento em uso"} (${x.c.itens.slice(0, 3).map(i => `${i.rot} ${mi(i.a)} × ${mi(i.b)}`).join("; ")}). ${x.pendente ? "Escolha qual usar; o padrão é o balancete." : "Em uso a versão escolhida; a outra fica para conferência."}`})); });
    /* valuation ou fluxo de caixa de terceiros no dossiê */
    const terc = (S.evidences || []).filter(e => e.supplierId === s.id && /valuation|avalia[cç][aã]o econ|fluxo de caixa|\bfcd\b|\bdcf\b|laudo de avalia/i.test(`${e.nome || ""} ${e.tipo || ""} ${e.titulo || ""}`));
    if (terc.length) out.push({t:"terc", sev:"info", txt:`${terc.length} documento(s) de valuation ou fluxo de caixa de terceiros no dossiê (${terc.slice(0, 3).map(e => e.nome || e.titulo || "documento").join(", ")}). Servem para conferência: receita, EBITDA e dívida das análises, do valuation e da diligência seguem os balancetes.`});
    return out;
  }
  /* valor negativo: valuation e PPA */
  function negativos(s){
    const out = []; let R = null; try{ R = KT_VAL.resumo(s); }catch(e){}
    if (R && !R.X?.vazio){ const ev = R.mod.c.ev, eq = ev - R.X.dl, eb = R.X.bp.eb;
      if (ev <= 0) out.push({k:"ev", txt:`Valor da empresa pelo fluxo de caixa descontado negativo (${mi(ev)})${eb > 0 ? ` com EBITDA positivo (${mi(eb)})` : ""}. Não é resultado para uso: há premissa ou base distorcida.`});
      else if (eq < 0) out.push({k:"eq", txt:`Equity value negativo (${mi(eq)}): a dívida líquida e os ajustes (${mi(R.X.dl)}) superam o valor da empresa (${mi(ev)}). Confira a composição da dívida abaixo: unidade, contas classificadas como empréstimo e itens em duplicidade.`});
      if (R.X.bb?.baseTroca){ const T = R.X.bb.baseTroca; out.push({k:"base", txt:`O período ${BR(T.de)} ${T.motivo}. O valuation usa o balancete analítico de ${BR(T.para)} como base (receita, EBITDA, dívida líquida e capital de giro) até o período ser corrigido ou substituído.`}); }
      (X => { (X.bb?.troca || []).forEach(t => out.push({k:"troca", txt:`${t.k === "ncgp" ? "Capital de giro" : "Depreciação e reinvestimento"} sobre a receita calculado em ${pc(t.de)}, fora da faixa possível. O valuation usa a referência de ${pc(t.para)} até a base ser corrigida ou a premissa ser informada.`})); })(R.X); }
    let Z = null; try{ Z = window.KT_POS?.ppa ? KT_POS.ppa(s) : null; }catch(e){}
    if (Z && Z.goodwill < 0) out.push({k:"gw", txt:`Goodwill negativo (${mi(Z.goodwill)}): compra vantajosa é exceção e o CPC 15 exige revisar a mensuração antes de reconhecer ganho. Confira o preço de referência (${mi(Z.preco)}), a unidade dos balancetes e o valor justo dos ativos.`});
    return out;
  }

  /* ---------- composição conta a conta ---------- */
  const nat = (g, v) => ["P", "R"].includes(D.GRUPOS[g]?.[1]) ? -v : v;
  function comp(b, grupos, f = 1){ /* grupos: [[classe, sinal]] */
    const L = []; let tot = 0;
    grupos.forEach(([g, sn]) => { const cs = D.C(b).filter(c => c[3] === g && +c[2]); if (!cs.length) return; const sub = cs.reduce((t, c) => t + nat(g, +c[2]), 0) * sn * f; tot += sub;
      L.push({g, rot:D.GRUPOS[g][0], sub, contas:cs.map(c => ({cod:c[0], desc:c[1], v:nat(g, +c[2]) * sn * f})).sort((x, y) => Math.abs(y.v) - Math.abs(x.v))}); });
    return {L, tot};
  }
  const QUADROS = [
    ["rec", "Receita líquida", [["recBruta", 1], ["deducoes", -1]], true],
    ["eb", "EBITDA", [["recBruta", 1], ["deducoes", -1], ["cpv", -1], ["pessoal", -1], ["prolabore", -1], ["adm", -1], ["aluguel", -1], ["vendas", -1], ["outrasOp", -1], ["naoRec", -1]], true],
    ["dl", "Dívida líquida (balancete)", [["empCP", 1], ["empLP", 1], ["caixa", -1]], false],
    ["cg", "Capital de giro", [["clientes", 1], ["pdd", 1], ["estoques", 1], ["impRec", 1], ["outrosAC", 1], ["fornecedores", -1], ["trab", -1], ["tribCP", -1], ["adiantCli", -1], ["outrosPC", -1]], false]];
  function composicao(s, per){
    const b = s.dd?.bal?.[per]; if (!b) return []; const K = D.calc(b);
    return QUADROS.map(([k, rot, gs, dre]) => { const c = comp(b, gs, dre ? K.f : 1); return {k, rot, ...c, anual:dre && K.f !== 1, meses:+b.meses || 12}; }).filter(q => q.L.length);
  }
  function htmlComp(s, per){
    const Q = composicao(s, per); if (!Q.length) return ""; const b = s.dd.bal[per];
    const num = v => `<span style="white-space:nowrap${v < 0 ? ";color:var(--bad)" : ""}">${KT_UN.com("mil", () => KT_UN.num(v))}</span>`;
    return `<div class="card" id="bb-comp" style="display:flex;flex-direction:column;gap:8px"><div><div class="eyebrow">Composição dos números · conferência com o balancete</div>
      <p class="sub" style="margin:2px 0 0;font-size:12px">Período ${BR(per)} · ${esc((b.arquivos || []).join(", ") || b.arquivo || (analitico(b) ? "balancete analítico" : "demonstrações"))} · ${D.C(b).length} contas. Números sintetizados; toque em \"ver composição\" para abrir as contas que formam cada um. Contas em R$ mil, como no Excel da diligência.</p></div>
      ${Q.map(q => `<details style="border:1px solid var(--line-2);border-radius:10px;padding:8px 10px" ontoggle="this.querySelector('.bb-ver').textContent = this.open ? 'recolher ▴' : 'ver composição ▾'"><summary style="cursor:pointer;list-style:none;display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:baseline"><b style="font-size:13.5px">${q.rot}${q.anual ? ` <span class="sub" style="font-size:11px">(${q.meses} meses, anualizado)</span>` : ""}</b><span style="white-space:nowrap"><b>${mi(q.tot)}</b> <span class="bb-ver" style="font-size:11.5px;color:var(--glow);margin-left:6px">ver composição ▾</span></span></summary>
        <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">${q.L.map(g => `<div><div style="display:flex;justify-content:space-between;gap:8px;font-size:12.5px;border-bottom:1px solid var(--line-2);padding-bottom:2px"><b>${g.sub < 0 ? "(−) " : ""}${esc(g.rot.replace(/^\(−\)\s*/, ""))}</b><b>${num(g.sub)}</b></div>
          ${g.contas.slice(0, 40).map(c => `<div style="display:flex;justify-content:space-between;gap:8px;font-size:11.5px;padding:1px 0 1px 8px"><span style="min-width:0;overflow-wrap:anywhere">${esc(String(c.cod))} ${esc(c.desc || "")}</span>${num(c.v)}</div>`).join("")}${g.contas.length > 40 ? `<div class="sub" style="margin:0;font-size:11px;padding-left:8px">e mais ${g.contas.length - 40} conta(s) menores</div>` : ""}</div>`).join("")}
          <div style="display:flex;justify-content:space-between;gap:8px;font-size:13px;border-top:1.5px solid var(--line);padding-top:4px"><b>${q.rot}</b><b>${num(q.tot)}</b></div></div></details>`).join("")}
      <p class="sub" style="margin:0;font-size:11.5px">Se uma conta estiver no grupo errado, corrija a classificação no balancete da Due Diligence: o ajuste vale para as análises, o valuation e a diligência.</p></div>`;
  }

  /* ---------- quadro "Base das análises" ---------- */
  function htmlBase(s, op = {}){
    const B = base(s); if (!B.F.length) return ""; const AL = alertas(s), NG = op.neg === false ? [] : negativos(s), usados = new Set(B.A.map(f => f.per));
    const grave = NG.length || AL.some(a => a.sev === "alto"), cor = grave ? "#FF5C5C" : AL.some(a => a.sev === "medio") ? "var(--warn)" : "var(--line-2)";
    const lin = f => `<tr${usados.has(f.per) ? "" : ` style="opacity:.6"`}><td><b>${BR(f.per)}</b>${usados.has(f.per) ? ` <span class="pill" style="font-size:10px">base</span>` : ""}<div class="sub" style="margin:0;font-size:10.5px">${f.an ? "Balancete analítico" : "Balanço ou DRE"} · ${f.meses} m · ${f.contas} contas</div></td><td class="dd-num">${mi(f.rl)}</td><td class="dd-num">${mi(f.eb)}</td><td class="dd-num">${pc(f.mg)}</td></tr>`;
    const pend = AL.some(a => a.t === "versao" && a.pendente);
    return `<div class="card" id="bb-card" style="display:flex;flex-direction:column;gap:8px;border:1.5px solid ${cor}"><div><div class="eyebrow"${grave ? ` style="color:${cor}"` : ""}>Base das análises · balancetes analíticos</div>
      <p class="sub" style="margin:2px 0 0;font-size:12.5px">${B.A.length ? `Análises financeiras, valuation e diligência usam os <b>${B.A.length} último(s) balancete(s) analítico(s)</b>: ${B.A.map(f => BR(f.per)).join(", ")}.` : "Sem balancete analítico com resultado: as análises usam o balanço e a DRE importados."} Valores na tela em R$ milhões; planilhas em R$ mil.</p></div>
      ${NG.map(n => `<div class="banner" style="border-color:#FF5C5C;font-size:12.5px"><b style="color:#FF5C5C">${n.k === "base" || n.k === "troca" ? "Base ajustada pelo sistema." : "Conferir antes de usar."}</b> ${esc(n.txt)}</div>`).join("")}
      ${AL.map(a => `<div class="banner" style="font-size:12.5px;border-color:${a.sev === "alto" ? "#FF5C5C" : a.sev === "medio" ? "var(--warn)" : "var(--line-2)"}">${esc(a.txt)}</div>`).join("")}
      ${op.aj ? (() => { let n = 0, ok = 0, ef = 0; try{ const AJ = D.ajustes(s, op.per); n = AJ.length; const L = AJ.filter(D.okVal); ok = L.length; ef = D.soma(L).ebitda || 0; }catch(e){}
        const sem = !!s.dd?.vl?.semAj; return n ? `<div style="border:1px solid var(--line-2);border-radius:10px;padding:8px 10px;display:flex;flex-direction:column;gap:6px"><b style="font-size:13px">Ajustes da diligência no valuation</b>
          <div class="sub" style="margin:0;font-size:12px">${n} ajuste(s) no balancete de ${BR(op.per)}; ${ok} com OK para o valuation (efeito de ${mi(ef)} no EBITDA). ${sem ? "Hoje o valuation está <b>sem</b> os ajustes." : "Hoje o valuation está <b>com</b> os ajustes que têm OK."}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="fbtn" data-bbaj="0" aria-pressed="${!sem}" ${D.ed() ? "" : "disabled"}>Com os ajustes da diligência</button><button type="button" class="fbtn" data-bbaj="1" aria-pressed="${sem}" ${D.ed() ? "" : "disabled"}>Sem os ajustes</button></div></div>` : ""; })() : ""}
      ${pend ? `<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm primary" data-bbesc>Escolher: balancete ou balanço</button></div>` : ""}
      <details><summary style="cursor:pointer;font-size:12.5px;color:var(--glow)">Ver períodos importados e origem (${B.F.length}) ▾</summary>
        <div class="tbl" style="margin-top:6px"><table style="font-size:12px"><thead><tr><th>Período e origem</th><th class="dd-num">Receita</th><th class="dd-num">EBITDA</th><th class="dd-num">Margem</th></tr></thead><tbody>${B.F.map(lin).join("")}</tbody></table></div>
        <p class="sub" style="margin:4px 0 0;font-size:11px">Receita e EBITDA anualizados nos períodos com menos de 12 meses.</p></details></div>`;
  }
  function poe(host, s, op){
    host.querySelectorAll("#bb-card,#bb-comp").forEach(e => e.remove()); if (!s || !D.temBal(s)) return;
    const w = document.createElement("div"); w.innerHTML = htmlBase(s, op) + (op.comp ? htmlComp(s, op.per) : "");
    const ref = host.querySelector("#vd-card") || host.querySelector(op.ref || ".dd-tabs") || host.querySelector(".dd-tabs,.dd-kpis");
    [...w.children].reverse().forEach(el => { el.style.margin = "12px 0"; if (ref) ref.after(el); else host.prepend(el); });
    host.querySelectorAll("[data-bbaj]").forEach(b => b.onclick = () => D.up(s, {dd:{vl:{semAj:b.dataset.bbaj === "1"}}}).then(() => toast(b.dataset.bbaj === "1" ? "Valuation sem os ajustes da diligência" : "Valuation com os ajustes da diligência")));
    const be = host.querySelector("[data-bbesc]"); if (be) be.onclick = () => { try{ KT_BEV.escolher(s.id); }catch(e){ toast("Abra a Due Diligence para escolher a versão"); } };
  }
  const embr = (v, op) => { const _f = EXT_VIEWS[v]; if (!_f) return; EXT_VIEWS[v] = function(){ const r = _f.apply(this, arguments);
    try{ const host = $("#" + v), s = D.alvoSel(); if (host && s) poe(host, s, typeof op === "function" ? op(s) : op); }catch(e){ console.warn("base das análises", e); } return r; }; };
  embr("financas", s => ({comp:true, ref:".dd-kpis", per:S.ddPer && s.dd?.bal?.[S.ddPer] ? S.ddPer : D.periodos(s)[0]}));
  embr("valuation", s => ({comp:true, aj:true, per:(() => { try{ return KT_VAL.contexto(s).perBase; }catch(e){ return D.periodos(s)[0]; } })()}));
  /* PPA: goodwill negativo */
  { const _p = EXT_VIEWS.pos; if (_p) EXT_VIEWS.pos = function(){ const r = _p.apply(this, arguments);
      try{ const host = $("#pos"), s = D.alvoSel(); if (host){ host.querySelectorAll("#bb-gw").forEach(e => e.remove()); const n = s && D.temBal(s) ? negativos(s) : [];
          if (n.length){ const el = document.createElement("div"); el.id = "bb-gw"; el.className = "card"; el.style.cssText = "margin:12px 0;border:1.5px solid #FF5C5C;display:flex;flex-direction:column;gap:6px";
            el.innerHTML = `<div class="eyebrow" style="color:#FF5C5C">Conferir antes de usar</div>${n.map(x => `<div style="font-size:12.5px">${esc(x.txt)}</div>`).join("")}`;
            const ref = host.querySelector(".dd-tabs"); if (ref) ref.after(el); } } }catch(e){ console.warn("base das análises (PPA)", e); } return r; }; }
  window.KT_BBAL = {fontes, base, perBase, premissas, alertas, negativos, composicao, htmlBase, htmlComp, analitico};
})();
