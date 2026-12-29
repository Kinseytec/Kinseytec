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
  /* balancete analítico: importado como balancete com 20 contas ou mais; ou qualquer documento com 60 contas ou mais (balancete que chegou junto com outros documentos) */
  const analitico = b => !!b && ((b.origem !== "demonstracoes" && D.C(b).length >= 20) || D.C(b).length >= 60);
  /* por que um período importado não entra na base das análises */
  const HOJE = () => new Date().toISOString().slice(0, 7);
  const semPassivo = f => f.bp && Math.abs(f.K.AT) > 0 && Math.abs(f.K.PC) + Math.abs(f.K.PNC) < Math.abs(f.K.AT) * .005;
  const porque = f => f.per > HOJE() ? "data futura" : semPassivo(f) ? "passivo zerado: a leitura trouxe só o lado do ativo" : !f.an ? (f.contas < 20 ? `só ${f.contas} contas: lido como balanço ou DRE resumido, não como balancete analítico` : `lido como balanço ou DRE (${f.contas} contas), não como balancete analítico`) : !f.dre ? "sem contas de resultado: só o balanço patrimonial foi lido (receitas, custos e despesas não foram reconhecidos)" : !(f.rl > 0) ? `receita líquida ${f.rl < 0 ? "negativa" : "zerada"}: contas de receita não reconhecidas ou com sinal invertido` : "";
  const FX = {capex:[0, .15, .03], ncgp:[-.2, .4, .10]}; /* faixa possível e referência */

  function fontes(s){
    return D.periodos(s).map(per => { const b = s.dd.bal[per], K = D.calc(b), dre = temDRE(b), bp = temBP(b);
      let A = {ebitda:0}; try{ A = D.soma(s.dd?.vl?.semAj ? [] : D.ajustes(s, per).filter(D.okVal)); }catch(e){}
      const eb = K.ebitda + (A.ebitda || 0);
      return {per, b, K, an:analitico(b), dre, bp, meses:+b.meses || 12, contas:D.C(b).length, arq:(b.arquivos || []).join(", ") || b.arquivo || "", rl:dre ? K.recLiq : null, eb:dre ? eb : null,
        mg:dre ? dv(eb, K.recLiq) : null, ncgp:dre && bp ? dv(K.ncg, K.recLiq) : null, dap:dre ? dv(K.da, K.recLiq) : null, at:bp ? K.AT : null}; });
  }
  function base(s){ const F = fontes(s), A = F.filter(f => !porque(f)).slice(0, 5); F.forEach(f => { f.fora = porque(f) || (A.includes(f) ? "" : "mais antigo que os 5 balancetes usados"); }); return {F, A, falta:A.length < 3}; }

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
    const B = base(s), F0 = B.F.slice().reverse(), out = [], hoje = new Date().toISOString().slice(0, 7);
    /* períodos sem condição de análise ficam fora das comparações (e das análises e do valuation), com o motivo em português claro */
    const motivo = f => f.per > hoje ? "tem data futura (projeção ou data lida errada do arquivo)" : f.dre && !(f.rl > 0) ? `está com receita líquida ${f.rl < 0 ? "negativa" : "zerada"} (${mi(f.rl)}): documento incompleto ou com os sinais invertidos` : "";
    F0.filter(motivo).forEach(f => out.push({t:"fora", sev:"medio", per:f.per, txt:`${BR(f.per)} ${motivo(f)}. O período fica fora das análises e do valuation; confira o documento de origem (${f.arq || "arquivo não identificado"}) e reenvie se for o caso.`}));
    const F = F0.filter(f => !motivo(f));
    for (let i = 1; i < F.length; i++){ const a = F[i - 1], b = F[i];
      [["rl", "receita líquida (anualizada)"], ["at", "ativo total"]].forEach(([k, rot]) => { const x = Math.abs(a[k] || 0), y = Math.abs(b[k] || 0); if (!(x > 0 && y > 0)) return; const r = Math.max(x, y) / Math.min(x, y);
        if (r >= 4) out.push({t:"unid", sev:r >= 100 ? "alto" : "medio", per:b.per, txt:`${rot[0].toUpperCase() + rot.slice(1)} varia ${fmt(r, r >= 20 ? 0 : 1)} vezes entre ${BR(a.per)} (${mi(a[k])}) e ${BR(b.per)} (${mi(b[k])}). ${r >= 100 ? "Diferença de ordem de grandeza: os balancetes analíticos ficam em reais; o outro documento deve estar em milhares." : "Variação incomum: confira a unidade (reais ou milhares) e se o documento está completo."}`}); }); }
    F.forEach(f => { if (f.dre && f.bp && f.rl > 0 && f.at > 0){ const r = f.rl / f.at; if (r > 150 || r < 1 / 150) out.push({t:"unid", sev:"alto", per:f.per, txt:`${BR(f.per)}: receita (${mi(f.rl)}) e ativo total (${mi(f.at)}) com proporção impossível. Balanço e resultado estão em unidades diferentes.`}); } });
    const conv = F.filter(f => f.b.unidade?.convertido); if (conv.length) out.push({t:"conv", sev:"info", txt:`Unidade convertida para reais na leitura: ${conv.map(f => `${BR(f.per)} (${f.b.unidade.convertido})`).join(", ")}. As análises ficam em milhares de reais.`});
    const temUn = out.some(o => o.t === "unid");
    if (B.falta) out.push({t:"falta", sev:temUn ? "alto" : "medio", txt:`${B.A.length ? `Só ${B.A.length} balancete(s) analítico(s) com resultado` : "Nenhum balancete analítico com resultado"}. ${B.F.filter(f => f.fora).length ? `Dos ${B.F.length} períodos importados, ${B.F.filter(f => f.fora).length} ficaram fora: ${B.F.filter(f => f.fora).slice(0, 8).map(f => `${BR(f.per)} (${f.fora})`).join("; ")}. ` : ""}Inclua os 3 últimos balancetes analíticos (os mesmos da diligência) para a análise criteriosa${temUn ? " e para o sistema confirmar a unidade" : ""}.`});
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
    return QUADROS.map(([k, rot, gs, dre]) => { const c = comp(b, gs, 1), fa = dre ? K.f : 1; return {k, rot, ...c, bal:c.tot, tot:c.tot * fa, fa, anual:dre && K.f !== 1, meses:+b.meses || 12}; }).filter(q => q.L.length);
  }
  /* reclassificação de conta pela composição (excluir ou incluir): vale para análises, valuation e diligência; fica registrada e pode ser desfeita */
  const SUG = {rec:["naoOp", "naoRec", "recFin", "outrasOp"], eb:["naoOp", "naoRec", "recFin", "despFin", "da", "ir"], dl:["outrosPC", "outrosPNC", "fornecedores", "mutuoPassivo", "parcTrib", "outrosAC", "rlp"], cg:["empCP", "empLP", "caixa", "rlp", "outrosPNC", "mutuoAtivo", "mutuoPassivo"]};
  const NOTA = {naoOp:"fora do EBITDA", naoRec:"fica no EBITDA reportado; sai no ajustado com o OK da diligência"};
  const podeRecl = () => D.ed() && (!window.KT_AUTH || Store.me?.role === "admin");
  const socioNome = () => { try{ return localStorage.getItem("kt-socio-excl") || ""; }catch(e){ return ""; } };
  const gruposDe = k => QUADROS.find(q => q[0] === k)[2].map(x => x[0]);
  async function reclass(s, per, cod, desc, para, todos, motivo, socio, tipo){
    if (!podeRecl()) return 0; s = supById(s.id) || s; const up = {}, itens = [];
    (todos ? D.periodos(s) : [per]).forEach(pp => { const b = s.dd.bal[pp]; let mud = false;
      const contas = D.C(b).map(c => { if (String(c[0]) === String(cod) && String(c[1] || "") === String(desc || "") && c[3] !== para){ mud = true; itens.push({per:pp, de:c[3]}); return [c[0], c[1], c[2], para]; } return c; });
      if (mud) up[pp] = {...b, contas}; });
    if (!itens.length) return 0;
    await D.up(s, {dd:{bal:up, reclass:{["r" + Date.now().toString(36)]:{em:nowISO(), por:Store.me?.email || "teste local", socio:socio || "", tipo:tipo || "excluir", cod:String(cod), desc:desc || "", para, motivo:motivo || "", itens}}}});
    return itens.length;
  }
  async function desfazer(s, id){
    if (!podeRecl()) return; s = supById(s.id) || s; const r = s.dd?.reclass?.[id]; if (!r || r.desfeito) return; const up = {};
    (r.itens || []).forEach(it => { const b = up[it.per] || s.dd.bal[it.per]; if (!b) return;
      up[it.per] = {...b, contas:D.C(b).map(c => String(c[0]) === r.cod && String(c[1] || "") === r.desc && c[3] === r.para ? [c[0], c[1], c[2], it.de] : c)}; });
    await D.up(s, {dd:{bal:up, reclass:{[id]:{desfeito:true, desfeitoEm:nowISO(), desfeitoPor:Store.me?.email || "teste local", desfeitoSocio:socioNome()}}}});
  }
  const reclassDe = (s, per) => Object.entries(s.dd?.reclass || {}).filter(([, r]) => r && (r.itens || []).some(i => i.per === per)).sort((a, b) => String(b[1].em).localeCompare(String(a[1].em)));
  const ABERTO = new Set(); let LINHAS = [];
  /* ajustes da diligência por quadro: EBITDA e dívida */
  function ajustesDe(s, per, k){
    const campo = k === "eb" ? "ebitda" : k === "dl" ? "divida" : k === "cg" ? "ncg" : null; if (!campo) return null; let AJ = []; try{ AJ = D.ajustes(s, per); }catch(e){}
    const L = AJ.filter(a => +a.v?.[campo]).map(a => ({t:a.titulo, v:+a.v[campo], ok:D.okVal(a), fin:D.okFin(a)})); if (!L.length) return null;
    const sem = !!s.dd?.vl?.semAj; return {L, sem, tot:sem ? 0 : L.filter(a => a.ok).reduce((x, a) => x + a.v, 0)};
  }
  function htmlComp(s, per){
    const Q = composicao(s, per); if (!Q.length) return ""; const b = s.dd.bal[per], ed = podeRecl(), RC = reclassDe(s, per); LINHAS = [];
    const num = v => `<span style="white-space:nowrap${v < 0 ? ";color:var(--bad)" : ""}">${KT_UN.com("mil", () => KT_UN.num(v))}</span>`;
    const bx = `border:1px solid var(--line-2);background:none;color:var(--muted,#9fb3d1);border-radius:7px;font-size:10.5px;padding:1px 6px;cursor:pointer;white-space:nowrap`;
    return `<div class="card" id="bb-comp" style="display:flex;flex-direction:column;gap:8px"><div><div class="eyebrow">Composição dos números · conferência com o balancete</div>
      <p class="sub" style="margin:2px 0 0;font-size:12px">Período ${BR(per)} · ${esc((b.arquivos || []).join(", ") || b.arquivo || (analitico(b) ? "balancete analítico" : "demonstrações"))} · ${D.C(b).length} contas. Números sintetizados; toque em "ver composição" para abrir as contas, excluir uma conta ou incluir outra do balancete. Contas em R$ mil, como no Excel da diligência.</p></div>
      ${Q.map(q => { const AJ = ajustesDe(s, per, q.k);
        return `<details data-bbq="${q.k}"${ABERTO.has(q.k) ? " open" : ""} style="border:1px solid var(--line-2);border-radius:10px;padding:8px 10px"><summary style="cursor:pointer;list-style:none;display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:baseline"><b style="font-size:13.5px">${q.rot}${q.anual ? ` <span class="sub" style="font-size:11px">(anualizado; no balancete de ${q.meses} meses: ${mi(q.bal)})</span>` : ""}</b><span style="white-space:nowrap"><b>${mi(q.tot)}</b>${AJ && AJ.tot ? ` <span class="sub" style="font-size:11px">· ajustado ${mi(q.tot + AJ.tot)}</span>` : ""} <span class="bb-ver" style="font-size:11.5px;color:var(--glow);margin-left:6px">${ABERTO.has(q.k) ? "recolher ▴" : "ver composição ▾"}</span></span></summary>
        <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">${q.L.map(g => `<div><div style="display:flex;justify-content:space-between;gap:8px;font-size:12.5px;border-bottom:1px solid var(--line-2);padding-bottom:2px"><b>${g.sub < 0 ? "(−) " : ""}${esc(g.rot.replace(/^\(−\)\s*/, ""))}</b><b>${num(g.sub)}</b></div>
          ${g.contas.slice(0, 60).map(c => { const n = LINHAS.push({k:q.k, g:g.g, cod:c.cod, desc:c.desc || "", v:c.v}) - 1; return `<div style="display:flex;justify-content:space-between;gap:8px;font-size:11.5px;padding:2px 0 2px 8px;align-items:baseline"><span style="min-width:0;overflow-wrap:anywhere">${esc(String(c.cod))} ${esc(c.desc || "")}</span><span style="display:flex;gap:6px;align-items:baseline;flex:0 0 auto">${num(c.v)}${ed ? `<button type="button" data-bbx="${n}" style="${bx}">excluir</button>` : ""}</span></div>`; }).join("")}${g.contas.length > 60 ? `<div class="sub" style="margin:0;font-size:11px;padding-left:8px">e mais ${g.contas.length - 60} conta(s) menores</div>` : ""}</div>`).join("")}
          <div style="display:flex;justify-content:space-between;gap:8px;font-size:13px;border-top:1.5px solid var(--line);padding-top:4px"><b>${q.rot}${q.anual ? ` no balancete (acumulado de ${q.meses} meses, igual ao saldo final das contas)` : AJ ? " (balancete)" : ""}</b><b>${num(q.bal)}</b></div>
          ${q.anual ? `<div style="display:flex;justify-content:space-between;gap:8px;font-size:12.5px"><span>${q.rot} anualizado (× 12 ÷ ${q.meses}), usado nas análises e no valuation</span><b>${num(q.tot)}</b></div>` : ""}
          ${AJ ? `<div><div style="font-size:12.5px;border-bottom:1px solid var(--line-2);padding-bottom:2px"><b>Ajustes da diligência</b>${AJ.sem ? ` <span class="sub" style="font-size:11px">(valuation sem os ajustes)</span>` : ""}</div>
            ${AJ.L.map(a => `<div style="display:flex;justify-content:space-between;gap:8px;font-size:11.5px;padding:2px 0 2px 8px${a.ok && !AJ.sem ? "" : ";opacity:.6"}"><span style="min-width:0;overflow-wrap:anywhere">${esc(a.t)} <span class="sub" style="font-size:10.5px">${a.ok ? (AJ.sem ? "com OK, fora do valuation" : "com OK no valuation") : a.fin ? "aguardando OK no valuation" : "aguardando OK do consultor"}</span></span>${num(a.v)}</div>`).join("")}
            <div style="display:flex;justify-content:space-between;gap:8px;font-size:13px;border-top:1.5px solid var(--line);padding-top:4px;margin-top:4px"><b>${q.rot.replace(" (balancete)", "")} ajustado no valuation</b><b>${num(q.tot + AJ.tot)}</b></div></div>` : ""}
          ${ed ? `<div><button type="button" class="btn sm" data-bbinc="${q.k}">+ Incluir conta do balancete</button></div>` : ""}</div></details>`; }).join("")}
      ${RC.length ? `<details style="border:1px solid var(--line-2);border-radius:10px;padding:8px 10px"${ABERTO.has("rc") ? " open" : ""} data-bbq="rc"><summary style="cursor:pointer;font-size:12.5px;color:var(--glow)">Registro de contas excluídas ou incluídas (${RC.length}) <span class="bb-ver" style="display:none"></span></summary><div style="display:flex;flex-direction:column;gap:8px;margin-top:6px">${RC.map(([id, r]) => `<div style="display:flex;justify-content:space-between;gap:8px;font-size:11.5px;align-items:baseline${r.desfeito ? ";opacity:.55" : ""}"><span style="min-width:0;overflow-wrap:anywhere"><b>${r.tipo === "incluir" ? "Incluída" : "Excluída"}:</b> ${esc(r.cod)} ${esc(r.desc)}, de <b>${esc(D.GRUPOS[(r.itens.find(i => i.per === per) || r.itens[0]).de]?.[0] || "—")}</b> para <b>${esc(D.GRUPOS[r.para]?.[0] || r.para)}</b>${r.motivo ? ` · motivo: ${esc(r.motivo)}` : ""}<span class="sub" style="display:block;margin:0;font-size:10.5px">por ${esc(r.socio || "—")} (${esc(r.por || "")}) em ${String(r.em || "").slice(0, 10).split("-").reverse().join("/")} · ${r.itens.length} período(s)${r.desfeito ? ` · desfeita por ${esc(r.desfeitoSocio || "")} (${esc(r.desfeitoPor || "")}) em ${String(r.desfeitoEm || "").slice(0, 10).split("-").reverse().join("/")}` : ""}</span></span>${ed && !r.desfeito ? `<button type="button" data-bbundo="${id}" style="${bx}">desfazer</button>` : ""}</div>`).join("")}</div></details>` : ""}
      <p class="sub" style="margin:0;font-size:11.5px">${ed ? "" : "Excluir ou incluir conta: só sócio ou diretor responsável (perfil administrador). "}Excluir ou incluir uma conta muda a classificação dela no balancete: vale para as análises, o valuation e a diligência, fica no registro com o nome de quem alterou e pode ser desfeito.</p></div>`;
  }
  function telaExcluir(s, per, L){
    const fora = gruposDe(L.k), ops = [...SUG[L.k], ...Object.keys(D.GRUPOS).filter(g => !fora.includes(g) && !SUG[L.k].includes(g))].filter(g => g !== L.g);
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">Composição · excluir conta</div><h2>${esc(String(L.cod))} ${esc(L.desc)}</h2></div><button type="button" class="x" data-x aria-label="Fechar">×</button></div>
      <div class="sheet-b" style="display:flex;flex-direction:column;gap:10px"><p class="sub" style="margin:0;font-size:13px">Hoje em <b>${esc(D.GRUPOS[L.g][0])}</b>, valor de R$ ${KT_UN.com("mil", () => KT_UN.num(L.v))} mil. Escolha para onde a conta vai; ela sai desta composição.</p>
        <div class="fld"><label for="bbx-g">Nova classificação</label><select id="bbx-g">${ops.map(g => `<option value="${g}">${esc(D.GRUPOS[g][0])}${NOTA[g] ? ` (${NOTA[g]})` : ""}</option>`).join("")}</select></div>
        <div class="fld"><label for="bbx-m">Motivo (aparece no registro)</label><input id="bbx-m" placeholder="ex.: receita não recorrente, venda de ativo"></div>
        <div class="fld"><label for="bbx-s">Sócio ou diretor responsável pela exclusão</label><input id="bbx-s" autocomplete="name" placeholder="Nome completo" value="${esc(socioNome())}"></div>
        <label style="display:flex;gap:8px;align-items:center;font-size:13px"><input type="checkbox" id="bbx-t" checked> Aplicar a todos os períodos em que a conta aparece</label>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" id="bbx-ok">Excluir da composição</button><button type="button" class="btn ghost" data-x>Cancelar</button></div></div>`);
    $("#bbx-ok").onclick = async () => { const sc = $("#bbx-s").value.trim(), mt = $("#bbx-m").value.trim(); if (sc.length < 5 || !mt){ toast("Informe o motivo e o nome do sócio ou diretor responsável"); return; } try{ localStorage.setItem("kt-socio-excl", sc); }catch(e){}
      const n = await reclass(s, per, L.cod, L.desc, $("#bbx-g").value, $("#bbx-t").checked, mt, sc, "excluir"); close(); toast(n ? `Conta reclassificada em ${n} período(s)` : "Nada a alterar"); renderView(); };
  }
  function telaIncluir(s, per, k){
    const gs = gruposDe(k), b = s.dd.bal[per], q = QUADROS.find(x => x[0] === k), todas = D.C(b).filter(c => +c[2] && !gs.includes(c[3]));
    const lista = f => todas.filter(c => !f || D.norm(`${c[0]} ${c[1]}`).includes(D.norm(f))).slice(0, 80).map(c => `<button type="button" data-bbi="${todas.indexOf(c)}" style="display:flex;justify-content:space-between;gap:8px;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid var(--line-2);color:inherit;padding:7px 2px;font-size:12.5px;cursor:pointer"><span style="min-width:0;overflow-wrap:anywhere">${esc(String(c[0]))} ${esc(c[1] || "")}<span class="sub" style="display:block;margin:0;font-size:10.5px">${esc(D.GRUPOS[c[3]]?.[0] || "")}</span></span><span style="white-space:nowrap">${KT_UN.com("mil", () => KT_UN.num(Math.abs(+c[2])))}</span></button>`).join("") || `<p class="sub" style="margin:0">Nenhuma conta encontrada.</p>`;
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">Composição · incluir conta</div><h2>${esc(q[1])}</h2></div><button type="button" class="x" data-x aria-label="Fechar">×</button></div>
      <div class="sheet-b" style="display:flex;flex-direction:column;gap:10px"><p class="sub" style="margin:0;font-size:13px">Contas do balancete de ${BR(per)} que estão fora desta composição. Escolha o grupo e toque na conta para incluir. Valores em R$ mil.</p>
        <div class="fld"><label for="bbi-g">Incluir em</label><select id="bbi-g">${gs.map(g => `<option value="${g}">${esc(D.GRUPOS[g][0])}</option>`).join("")}</select></div>
        <div class="fld"><label for="bbi-s">Sócio ou diretor responsável pela inclusão</label><input id="bbi-s" autocomplete="name" placeholder="Nome completo" value="${esc(socioNome())}"></div>
        <div class="fld"><label for="bbi-f">Buscar conta (código ou nome)</label><input id="bbi-f" placeholder="ex.: 3.1 ou receita"></div>
        <label style="display:flex;gap:8px;align-items:center;font-size:13px"><input type="checkbox" id="bbi-t" checked> Aplicar a todos os períodos em que a conta aparece</label>
        <div id="bbi-l" style="max-height:46vh;overflow:auto">${lista("")}</div></div>`);
    const liga = () => $$("[data-bbi]", $("#bbi-l")).forEach(x => x.onclick = async () => { const sc = $("#bbi-s").value.trim(); if (sc.length < 5){ toast("Informe o nome do sócio ou diretor responsável"); return; } try{ localStorage.setItem("kt-socio-excl", sc); }catch(e){}
      const c = todas[+x.dataset.bbi], n = await reclass(s, per, c[0], c[1], $("#bbi-g").value, $("#bbi-t").checked, "incluída em " + q[1], sc, "incluir"); close(); toast(n ? `Conta incluída em ${q[1]} (${n} período(s))` : "Nada a alterar"); renderView(); });
    liga(); $("#bbi-f").oninput = e => { $("#bbi-l").innerHTML = lista(e.target.value); liga(); };
  }
  function ligaComp(host, s, per){
    host.querySelectorAll("#bb-comp details[data-bbq]").forEach(d => d.addEventListener("toggle", () => { d.open ? ABERTO.add(d.dataset.bbq) : ABERTO.delete(d.dataset.bbq); const v = d.querySelector(".bb-ver"); if (v && d.dataset.bbq !== "rc") v.textContent = d.open ? "recolher ▴" : "ver composição ▾"; }));
    host.querySelectorAll("[data-bbx]").forEach(x => x.onclick = () => telaExcluir(s, per, LINHAS[+x.dataset.bbx]));
    host.querySelectorAll("[data-bbinc]").forEach(x => x.onclick = () => telaIncluir(s, per, x.dataset.bbinc));
    host.querySelectorAll("[data-bbundo]").forEach(x => x.onclick = async () => { await desfazer(s, x.dataset.bbundo); toast("Reclassificação desfeita"); renderView(); });
  }

  /* ---------- quadro "Base das análises" ---------- */

  /* ---------- discrepâncias grandes de cada período importado, para o consultor conferir no balancete ----------
     passivo zerado com ativo lido; balanço que não fecha; conta com valor impossível; grupo do resultado muito fora do padrão dos outros períodos */
  const R2 = v => (+v || 0).toLocaleString("pt-BR", {minimumFractionDigits:2, maximumFractionDigits:2});
  function discrepancias(s){
    s = supById(s.id) || s; const hoje = HOJE(), F = fontes(s).filter(f => f.per <= hoje), out = [];
    const GD = Object.keys(D.GRUPOS).filter(g => D.GRUPOS[g][2] === "DRE" && !["recBruta", "deducoes", "ir", "recFin", "despFin", "da", "naoOp", "naoRec"].includes(g));
    const part = f => { const rl = Math.abs(f.K.G.recBruta - f.K.G.deducoes); return rl > 0 ? Object.fromEntries(GD.map(g => [g, Math.abs(f.K.G[g]) / rl])) : null; };
    const PT = new Map(F.map(f => [f.per, f.dre && f.rl > 0 ? part(f) : null]));
    F.forEach(f => { const K = f.K, it = [], AT = Math.abs(K.AT), pas = Math.abs(K.PC) + Math.abs(K.PNC);
      (D.foraLeitura ? D.foraLeitura(f.b) : []).forEach(x => it.push({g:x.g, cod:x.cod, txt:`a conta ${x.cod} ${x.desc} (${D.GRUPOS[x.g]?.[0] || ""}) veio com ${mi(x.v)}, mais de 20 vezes ${D.GRUPOS[x.g]?.[2] === "DRE" ? "a receita bruta do período" : "a soma das outras contas do balanço"}; ficou fora dos cálculos`}));
      if (f.bp && AT > 0 && pas < AT * .005) it.push({g:"passivo", txt:`passivo zerado com ativo de ${mi(K.AT)}: a leitura trouxe só o lado do ativo (coluna do passivo não lida, ou contas do passivo não reconhecidas)`});
      else if (f.bp && AT > 0 && !K.fecha && Math.abs(K.soma) > AT * .05 && !it.length) it.push({g:"fecha", txt:`o balanço não fecha: diferença de ${mi(Math.abs(K.soma))} entre o ativo e o passivo com o patrimônio líquido`});
      const eu = PT.get(f.per), outros = F.filter(o => o.per !== f.per && PT.get(o.per)).map(o => PT.get(o.per));
      if (eu && outros.length) GD.forEach(g => { const m = med(outros.map(o => o[g])), x = eu[g]; if (m == null || it.some(i => i.g === g)) return; const nome = D.GRUPOS[g][0];
        if (x > 3 * m && x - m > .05) it.push({g, txt:`${nome}: ${fmt(x * 100, 1)}% da receita líquida, contra ${fmt(m * 100, 1)}% nos outros períodos`});
        else if (x === 0 && m > .03) it.push({g, txt:`${nome}: zerado neste período, contra ${fmt(m * 100, 1)}% da receita líquida nos outros períodos (contas não lidas ou classificadas em outro grupo)`}); });
      if (it.length) out.push({per:f.per, arq:f.arq, itens:it, f}); });
    return out;
  }
  function discHtml(s){
    let L = []; try{ L = discrepancias(s); }catch(e){ console.warn("discrepâncias", e); } if (!L.length) return "";
    return `<div id="bb-disc" style="display:flex;flex-direction:column;gap:6px">${L.map(d => `<div class="banner" style="border-color:#FF5C5C;font-size:12.5px;display:flex;flex-direction:column;gap:6px"><div><b style="color:#FF5C5C">${BR(d.per)}: ${d.itens.length} discrepância(s) grande(s) para conferir no balancete importado.</b>${d.arq ? ` <span class="sub" style="font-size:11px">${esc(d.arq)}</span>` : ""}</div>
      <div>${d.itens.slice(0, 5).map(i => `• ${esc(i.txt)}`).join("<br>")}${d.itens.length > 5 ? `<br>• e mais ${d.itens.length - 5}` : ""}</div>
      <div><button type="button" class="btn sm primary" data-bbconf="${d.per}">Conferir o balancete importado de ${BR(d.per)}</button></div></div>`).join("")}</div>`;
  }
  /* tela de conferência: as contas como estão na base, em reais, com as discrepâncias em cima */
  function conferir(s, per){
    s = supById(s.id) || s; const b = s.dd?.bal?.[per]; if (!b) return; const K = D.calc(b), d = discrepancias(s).find(x => x.per === per), gs = new Set((d?.itens || []).map(i => i.g)), fora = new Set((D.foraLeitura ? D.foraLeitura(b) : []).map(x => x.cod + "|" + x.desc));
    const arq = (b.arquivos || []).join(", ") || b.arquivo || "", ev = (S.evidences || []).find(e => e.supplierId === s.id && e.url && arq && arq.split(/,\s*/).includes(e.nome));
    const todas = (b.contas || []).map(c => c[3] && D.GRUPOS[c[3]] ? c : [c[0], c[1], c[2], D.classifica(c[0], c[1])]);
    const peso = c => fora.has(String(c[0] || "") + "|" + String(c[1] || "")) ? 2 : gs.has(c[3]) ? 1 : 0;
    const L = todas.map((c, i) => ({c, i, p:peso(c)})).sort((x, y) => y.p - x.p || Math.abs(+y.c[2] || 0) * (y.p ? 1 : 0) - Math.abs(+x.c[2] || 0) * (x.p ? 1 : 0) || x.i - y.i);
    const k = (l, v, cor) => `<div class="dd-k"><span>${l}</span><b${cor ? ` style="color:${cor}"` : ""}>${v}</b></div>`;
    const U = b.unidade || {}, COR = b.correcoes || [], ed = Store.me?.canWrite !== false, planilha = !arq || /\.(xlsx|xlsm|xls|csv|ods)\b/i.test(arq), podeCorr = ed && planilha;
    const corrHtml = COR.length ? `<details open style="border:1px solid var(--line-2);border-radius:12px;padding:8px 10px"><summary style="cursor:pointer;font-size:12.5px"><b>Correções controladas neste período (${COR.filter(x => !x.desfeita).length})</b></summary><div style="display:flex;flex-direction:column;gap:5px;margin-top:6px">${COR.map((x, q) => `<div style="font-size:12px;${x.desfeita ? "opacity:.55" : ""}"><b>${esc(x.cod)} ${esc(x.desc)}</b>: de ${R2(x.de)} para ${R2(x.para)}<div class="sub" style="margin:0;font-size:11px">${esc(x.motivo || "")} · ${esc(x.por || "")} · ${String(x.em || "").slice(0, 10).split("-").reverse().join("/")}${x.desfeita ? " · desfeita" : ""}</div>${!x.desfeita && ed ? `<button type="button" class="btn sm ghost" style="font-size:10.5px;padding:2px 7px" data-bbdesf="${q}">Desfazer</button>` : ""}</div>`).join("")}</div></details>` : "";
    sheet(`<div class="sheet-h"><div><div class="eyebrow">Conferir o balancete importado</div><h3 style="margin:0">${esc(s.nome)} · ${BR(per)}</h3></div><button type="button" class="btn sm ghost" data-x>Fechar</button></div>
      <div class="sheet-b" style="display:flex;flex-direction:column;gap:10px">
        <p class="sub" style="margin:0;font-size:12.5px">${arq ? `Arquivo: <b>${esc(arq)}</b> · ` : ""}${+b.meses || 12} meses · ${todas.length} contas · ${analitico(b) ? "balancete analítico" : "balanço ou DRE"}${U.convertido ? ` · o documento veio em ${esc(String(U.convertido))} e foi convertido para reais` : ""}. Os valores abaixo estão em reais, como ficaram na base depois da leitura: compare com o documento.</p>
        ${d ? `<div class="banner" style="border-color:#FF5C5C;font-size:12.5px">${d.itens.map(i => `• ${esc(i.txt)}`).join("<br>")}</div>` : `<div class="banner" style="font-size:12.5px">Nenhuma discrepância grande neste período.</div>`}
        <div class="dd-kpis">${k("Ativo total", mi(K.AT))}${k("Passivo", mi(K.PC + K.PNC), Math.abs(K.AT) > 0 && Math.abs(K.PC) + Math.abs(K.PNC) < Math.abs(K.AT) * .005 ? "#FF5C5C" : "")}${k("Patrimônio líquido", mi(K.PL))}${k("Receita líquida", mi(K.recLiq / K.f), "#3DDC84")}${k("EBITDA", mi(K.ebitda / K.f), "#E8B923")}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">${ev ? `<a class="btn sm" href="${esc(ev.url)}" target="_blank" rel="noopener">Abrir o documento original</a>` : ""}<button type="button" class="btn sm primary" data-bbreimp>Importar de novo este período</button></div>
        <p class="sub" style="margin:0;font-size:11.5px">${podeCorr ? `Balancete importado em planilha: o botão <b>Corrigir</b>, em cada conta, troca o valor lido pelo valor do documento. A troca fica registrada com o valor anterior, o motivo, quem fez e a data, e pode ser desfeita.` : planilha ? "" : `Documento importado em PDF ou imagem: para acertar o valor, confira o documento original e importe de novo. A correção controlada de valor vale para balancetes importados em planilha.`}</p>
        <div id="bb-corrform"></div>${corrHtml}
        <div class="tbl" style="overflow:auto;max-height:52vh"><table style="font-size:12px"><thead><tr><th>Conta</th><th class="dd-num">Valor lido (R$)</th><th>Classificação</th></tr></thead><tbody>${L.map(({c, p, i}) => `<tr${p ? ` style="background:rgba(255,92,92,${p === 2 ? ".16" : ".07"})"` : ""}><td style="min-width:150px">${esc(String(c[1] || ""))}<div class="sub" style="margin:0;font-size:10.5px">${esc(String(c[0] || ""))}${p === 2 ? ` · <b style="color:#FF5C5C">fora dos cálculos</b>` : ""}${COR.some(x => x.i === i && !x.desfeita) ? ` · <b style="color:#E8B923">corrigido pelo consultor</b>` : ""}</div></td><td class="dd-num" style="white-space:nowrap">${R2(c[2])}${podeCorr ? `<div><button type="button" class="btn sm ghost" style="font-size:10.5px;padding:2px 7px;margin-top:3px" data-bbcorr="${i}">Corrigir</button></div>` : ""}</td><td style="font-size:11px">${esc(D.GRUPOS[c[3]]?.[0] || "não classificada")}</td></tr>`).join("")}</tbody></table></div>
        <p class="sub" style="margin:0;font-size:11px">Em vermelho, primeiro: as contas dos grupos com discrepância. Débito positivo e crédito negativo, como no balancete.</p></div>`);
    const L0 = document.querySelector("#layer"); if (!L0) return;
    L0.querySelectorAll("[data-x]").forEach(x => x.onclick = () => { L0.innerHTML = ""; });
    const grava = async (contas, correcoes, msg) => { await D.up(s, {dd:{bal:{[per]:{contas, correcoes}}}}); toast(msg); conferir(supById(s.id) || s, per); };
    const orig = (b.contas || []).map(c => [...c]);
    L0.querySelectorAll("[data-bbcorr]").forEach(x => x.onclick = () => { const i = +x.dataset.bbcorr, c = todas[i], box = L0.querySelector("#bb-corrform"); if (!c || !box) return;
      box.innerHTML = `<form id="bb-cf" style="border:1.5px solid #E8B923;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:8px"><b style="font-size:13px">Corrigir o valor de ${esc(String(c[0] || ""))} ${esc(String(c[1] || ""))}</b>
        <div class="sub" style="margin:0;font-size:12px">Valor lido: <b>R$ ${R2(c[2])}</b>. Digite o valor que está no documento, em reais, sem sinal: o sistema mantém o lado da conta (débito ou crédito).</div>
        <label style="font-size:12px">Valor correto (R$)<input id="bb-cv" inputmode="decimal" placeholder="ex.: 5.275.055,76" required style="width:100%"></label>
        <label style="font-size:12px">Motivo da correção<input id="bb-cm" placeholder="ex.: valor conferido com o balancete original, linha lida errada" required style="width:100%"></label>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm primary">Gravar a correção</button><button type="button" class="btn sm ghost" id="bb-cx">Cancelar</button></div></form>`;
      box.scrollIntoView({block:"center"}); box.querySelector("#bb-cx").onclick = () => { box.innerHTML = ""; };
      box.querySelector("#bb-cf").onsubmit = e => { e.preventDefault(); const t = box.querySelector("#bb-cv").value.replace(/[R$\s]/g, ""), mot = box.querySelector("#bb-cm").value.trim();
        const lc = t.lastIndexOf(","), n = Math.abs(parseFloat(lc > -1 ? t.replace(/\./g, "").replace(",", ".") : (t.match(/\./g) || []).length > 1 ? t.replace(/\./g, "") : t));
        if (!isFinite(n)){ toast("Digite o valor em reais, por exemplo 5.275.055,76"); return; } if (mot.length < 5){ toast("Escreva o motivo da correção"); return; }
        const de = +c[2] || 0, sinal = de < 0 ? -1 : de > 0 ? 1 : (["P", "R"].includes(D.GRUPOS[c[3]]?.[1]) ? -1 : 1), para = Math.round(sinal * n * 100) / 100, nv = orig.slice(); nv[i] = [c[0], c[1], para, c[3]];
        grava(nv, [...COR, {i, cod:String(c[0] || ""), desc:String(c[1] || ""), de, para, motivo:mot, por:Store.me?.email || "", em:nowISO()}], "Correção gravada e registrada"); }; });
    L0.querySelectorAll("[data-bbdesf]").forEach(x => x.onclick = () => { const q = +x.dataset.bbdesf, k = COR[q]; if (!k) return; const nv = orig.slice(), c = todas[k.i]; if (!c || String(c[0] || "") !== k.cod){ toast("A conta mudou de lugar depois de uma nova importação: não dá para desfazer"); return; }
      nv[k.i] = [c[0], c[1], k.de, c[3]]; grava(nv, COR.map((y, z) => z === q ? {...y, desfeita:true, desfeitaEm:nowISO(), desfeitaPor:Store.me?.email || ""} : y), "Correção desfeita"); });
    L0.querySelectorAll("[data-bbreimp]").forEach(x => x.onclick = () => { L0.innerHTML = ""; if (window.KT_DOCS?.importar) KT_DOCS.importar(s.id); });
  }
  function bindDisc(host, s){ host.querySelectorAll("[data-bbconf]").forEach(b => b.onclick = () => conferir(s, b.dataset.bbconf)); }
  function htmlBase(s, op = {}){
    const B = base(s); if (!B.F.length) return ""; const AL = alertas(s), NG = op.neg === false ? [] : negativos(s), usados = new Set(B.A.map(f => f.per));
    const grave = NG.length > 0 || (op.disc !== false && (() => { try{ return discrepancias(s).length > 0; }catch(e){ return false; } })()), cor = grave ? "#FF5C5C" : "var(--line-2)";
    const lin = f => `<tr${usados.has(f.per) ? "" : ` style="opacity:.6"`}><td><b>${BR(f.per)}</b>${usados.has(f.per) ? ` <span class="pill" style="font-size:10px">base</span>` : ""}<div class="sub" style="margin:0;font-size:10.5px">${f.an ? "Balancete analítico" : "Balanço ou DRE"} · ${f.meses} m · ${f.contas} contas${f.arq ? " · " + esc(f.arq) : ""}</div>${f.fora ? `<div style="font-size:10.5px;color:var(--warn)">Fora da base: ${esc(f.fora)}</div>` : ""}</td><td class="dd-num">${mi(f.rl)}${f.meses < 12 && f.rl != null ? `<div class="sub" style="margin:0;font-size:10.5px">no balancete ${mi(f.rl * f.meses / 12)}</div>` : ""}</td><td class="dd-num">${mi(f.eb)}${f.meses < 12 && f.eb != null ? `<div class="sub" style="margin:0;font-size:10.5px">no balancete ${mi(f.K.ebitda * f.meses / 12)}, sem ajustes</div>` : ""}</td><td class="dd-num">${pc(f.mg)}</td></tr>`;
    const pend = AL.some(a => a.t === "versao" && a.pendente);
    return `<div class="card" id="bb-card" style="display:flex;flex-direction:column;gap:8px;border:1.5px solid ${cor}"><div><div class="eyebrow"${grave ? ` style="color:${cor}"` : ""}>Base das análises · balancetes analíticos</div>
      <p class="sub" style="margin:2px 0 0;font-size:12.5px">${B.A.length ? `Análises financeiras, valuation e diligência usam os <b>${B.A.length} último(s) balancete(s) analítico(s)</b>: ${B.A.map(f => BR(f.per)).join(", ")}.` : "Sem balancete analítico com resultado: as análises usam o balanço e a DRE importados."} Valores na tela em R$ milhões; planilhas em R$ mil.</p></div>
      ${op.disc === false ? "" : discHtml(s)}
      ${NG.map(n => `<div class="banner" style="border-color:#FF5C5C;font-size:12.5px"><b style="color:#FF5C5C">${n.k === "base" || n.k === "troca" ? "Base ajustada pelo sistema." : "Conferir antes de usar."}</b> ${esc(n.txt)}</div>`).join("")}
      ${AL.length ? `<details id="bb-avisos"><summary style="cursor:pointer;font-size:12.5px;color:var(--glow)">Conferências feitas pelo sistema (${AL.length}) ▾</summary><p class="sub" style="margin:6px 0 4px;font-size:11.5px">O sistema já ajustou as unidades (reais e milhares), escolheu os documentos e deixou fora os períodos sem condição de análise. A lista abaixo é para consulta.</p><div style="display:flex;flex-direction:column;gap:6px">${AL.map(a => `<div style="font-size:12px;border-left:3px solid ${a.sev === "alto" ? "#FF5C5C" : a.sev === "medio" ? "var(--warn)" : "var(--line-2)"};padding-left:8px">${esc(a.txt)}</div>`).join("")}</div></details>` : ""}
      ${op.aj ? (() => { let n = 0, ok = 0, ef = 0; try{ const AJ = D.ajustes(s, op.per); n = AJ.length; const L = AJ.filter(D.okVal); ok = L.length; ef = D.soma(L).ebitda || 0; }catch(e){}
        const sem = !!s.dd?.vl?.semAj; return n ? `<div style="border:1px solid var(--line-2);border-radius:10px;padding:8px 10px;display:flex;flex-direction:column;gap:6px"><b style="font-size:13px">Ajustes da diligência no valuation</b>
          <div class="sub" style="margin:0;font-size:12px">${n} ajuste(s) no balancete de ${BR(op.per)}; ${ok} com OK para o valuation (efeito de ${mi(ef)} no EBITDA). ${sem ? "Hoje o valuation está <b>sem</b> os ajustes." : "Hoje o valuation está <b>com</b> os ajustes que têm OK."}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="fbtn" data-bbaj="0" aria-pressed="${!sem}" ${D.ed() ? "" : "disabled"}>Com os ajustes da diligência</button><button type="button" class="fbtn" data-bbaj="1" aria-pressed="${sem}" ${D.ed() ? "" : "disabled"}>Sem os ajustes</button></div></div>` : ""; })() : ""}
      ${pend ? `<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm" data-bbesc>Trocar a versão em uso (balancete ou balanço)</button></div>` : ""}
      <details><summary style="cursor:pointer;font-size:12.5px;color:var(--glow)">Ver períodos importados e origem (${B.F.length}) ▾</summary>
        <div class="tbl" style="margin-top:6px"><table style="font-size:12px"><thead><tr><th>Período e origem</th><th class="dd-num">Receita</th><th class="dd-num">EBITDA</th><th class="dd-num">Margem</th></tr></thead><tbody>${B.F.map(lin).join("")}</tbody></table></div>
        <p class="sub" style="margin:4px 0 0;font-size:11px">Nos períodos com menos de 12 meses, a receita e o EBITDA aparecem anualizados (× 12 ÷ meses do balancete); a linha "no balancete" mostra o acumulado do período, igual ao saldo final das contas.</p></details></div>`;
  }
  function poe(host, s, op){
    host.querySelectorAll("#bb-card,#bb-comp").forEach(e => e.remove()); if (!s || !D.temBal(s)) return;
    const w = document.createElement("div"); w.innerHTML = htmlBase(s, op) + (op.comp ? htmlComp(s, op.per) : "");
    const ref = host.querySelector("#vd-card") || host.querySelector(op.ref || ".dd-tabs") || host.querySelector(".dd-tabs,.dd-kpis");
    [...w.children].reverse().forEach(el => { el.style.margin = "12px 0"; if (ref) ref.after(el); else host.prepend(el); });
    bindDisc(host, s);
    host.querySelectorAll("[data-bbaj]").forEach(b => b.onclick = () => D.up(s, {dd:{vl:{semAj:b.dataset.bbaj === "1"}}}).then(() => toast(b.dataset.bbaj === "1" ? "Valuation sem os ajustes da diligência" : "Valuation com os ajustes da diligência")));
    if (op.comp) ligaComp(host, s, op.per);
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
  /* valores de avaliação em amarelo-ouro (valuation por FCD, múltiplos e outras avaliações); os demais ficam em branco */
  const RXV = /valuation|enterprise value|equity|valor da empresa|valor do neg[oó]cio|\bEV\b|FCD|fluxo de caixa descontado|m[uú]ltiplos|faixa recomendada|valor justo|avalia[cç][aã]o/i, OURO = "var(--ouro,#F4C440)";
  function ouro(root){
    try{ (root || document).querySelectorAll(".dd-k").forEach(k => { const l = k.querySelector("span"), b = k.querySelector("b"); if (!l || !b) return; if (RXV.test(l.textContent) && /R\$/.test(b.textContent)) b.style.color = OURO; else if (/F4C440|--ouro/i.test(b.getAttribute("style") || "")) b.style.color = ""; });
      (root || document).querySelectorAll("#valuation span.mono, .sheet span.mono").forEach(m => { const c = m.parentElement?.children[0]; if (c && c !== m && /enterprise value|equity value|valor da empresa/i.test(c.textContent) && /R\$/.test(m.textContent)) m.style.color = OURO; });
      (root || document).querySelectorAll(".tg-val > div").forEach(d => { const b = d.querySelector("b"); if (b && /R\$/.test(b.textContent)) b.style.color = OURO; });
      (root || document).querySelectorAll("#valuation tr, #pos tr, #financas tr, #reforma tr, #layer tr").forEach(r => { const c = r.children[0]; if (!c || !RXV.test(c.textContent)) return; [...r.children].slice(1).forEach(x => { if (/R\$/.test(x.textContent)) (x.querySelector("b") || x).style.color = OURO; }); }); }catch(e){}
  }
  if (typeof renderView === "function"){ const _rv = renderView; renderView = function(){ const r = _rv.apply(this, arguments); setTimeout(() => ouro(document), 0); setTimeout(() => ouro(document), 400); return r; }; }
  if (typeof renderSupBody === "function"){ const _rs = renderSupBody; renderSupBody = function(){ const r = _rs.apply(this, arguments); setTimeout(() => ouro(document), 0); return r; }; }
  if (typeof EXT_TARGET !== "undefined") EXT_TARGET.push((s, el) => setTimeout(() => ouro(el), 0));
  try{ let tm = 0; new MutationObserver(() => { clearTimeout(tm); tm = setTimeout(() => ouro(document), 150); }).observe(document.body, {childList:true, subtree:true}); }catch(e){}
  window.KT_BBAL = {discrepancias, discHtml, bindDisc, conferir, ouro, reclass, desfazer, fontes, base, perBase, premissas, alertas, negativos, composicao, htmlBase, htmlComp, analitico};
})();
