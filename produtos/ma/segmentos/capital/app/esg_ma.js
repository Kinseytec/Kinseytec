/* ================= ESG NO M&A (prospects / targets) =================
   Avalia cada target (N3 no M&A) em ESG, de forma automática:
   1. Nota própria: o mesmo método ESG das cadeias (esg.js), a partir dos riscos já apurados no dossiê do target
      (Receita, listas oficiais, processos, notícias, documentos e Jurídico). Sem questionário extra.
   2. Nota da cadeia: importada do pacote "kinseytec-esg-cadeia" exportado pelos sistemas de cadeias
      (aba ESG → Notas para M&A), ligado ao target pelo CNPJ do cliente. Quando o target também aparece como
      fornecedor numa cadeia exportada "com fornecedores", a nota dele nessa cadeia entra como evidência.
   3. Nota consolidada = 60% própria + 40% cadeia (só a própria quando não há cadeia; com red flag alta, no
      máximo 59), red flags ESG para a
      diligência, recomendações para o contrato (SPA), linha ESG anônima para o teaser e aderência à tese ESG
      do investidor (nota mínima e exclusões).
   Depende de esg.js (ESG). Pacotes guardados no documento de configuração "esg_cadeias" (por CNPJ). */
const ESGMA = (() => {
  if (typeof ESG === "undefined") return {};
  const dig = v => String(v || "").replace(/\D/g, ""), PESO_CADEIA = .4, TETO_ALTO = 59;
  const base = () => (S.config.esg_cadeias || {}).pacotes || {};
  const ehTarget = s => s.nivel === "N3", ehInvest = s => s.nivel === "N1";
  const corN = v => v == null ? "var(--muted)" : v >= 75 ? "var(--ok)" : v >= 50 ? "var(--warn)" : "var(--bad)";

  /* ---------- importação do pacote da cadeia ---------- */
  function validar(p){
    if (!p || p.formato !== "kinseytec-esg-cadeia") throw new Error("Arquivo não é um pacote ESG de cadeia.");
    if (p.versao !== 1) throw new Error("Versão do pacote não suportada: " + p.versao);
    if (dig(p.cliente?.cnpj).length !== 14) throw new Error("Pacote sem CNPJ do cliente: não há como ligar ao target.");
    (p.fornecedores || []).forEach(f => { if (dig(f.cnpj).length !== 14) throw new Error("Pacote com fornecedor sem CNPJ (pessoa física não pode ser importada)."); });
    return p; }
  async function importar(arquivos){
    const P = {...base()}; let n = 0, err = [];
    for (const a of arquivos){ try{ const p = validar(JSON.parse(await a.text())), k = dig(p.cliente.cnpj);
        const ant = P[k]; if (ant && ant.geradoEm > p.geradoEm){ err.push(`${a.name}: já existe pacote mais novo deste cliente`); continue; }
        P[k] = {...p, importadoEm: nowISO(), importadoPor: Store.me.id || "", arquivo: a.name}; n++; }
      catch(e){ err.push(`${a.name}: ${e.message}`); } }
    S.config.esg_cadeias = {pacotes: P}; await Store.set("config", "esg_cadeias", S.config.esg_cadeias);
    return {n, err}; }
  function remover(cnpj){ const P = {...base()}; delete P[dig(cnpj)]; S.config.esg_cadeias = {pacotes: P}; return Store.set("config", "esg_cadeias", S.config.esg_cadeias); }

  /* ---------- notas do target ---------- */
  function cadeiaDe(s){ const k = dig(s.doc); if (k.length !== 14) return null; const P = base();
    const propria = P[k] || null, comoForn = [];
    Object.values(P).forEach(p => (p.fornecedores || []).forEach(f => { if (dig(f.cnpj) === k) comoForn.push({cliente: p.cliente.nome, segmento: p.segmento, geradoEm: p.geradoEm, ...f}); }));
    return {propria, comoForn}; }
  function avaliar(s){
    const f = ESG.fornecedor(s), c = cadeiaDe(s), pr = c?.propria, r = pr?.resumo;
    const notaCad = r && r.comDados ? r.nota : null, flags = [];
    /* red flags ESG da cadeia do target (o que pesa na diligência e no preço) */
    if (r){
      if (r.eudr?.comDesmatamento) flags.push({lvl: "alto", tema: "bio", txt: `Cadeia com ${r.eudr.comDesmatamento} produtor(es) com desmatamento após 31/12/2020 (${r.eudr.haDesmatados} ha): risco de bloqueio de exportação à União Europeia (EUDR)`});
      if (r.eudr?.terraIndigena || r.eudr?.ucIntegral) flags.push({lvl: "alto", tema: "com", txt: `Cadeia com áreas em terra indígena (${r.eudr.terraIndigena}) ou unidade de conservação integral (${r.eudr.ucIntegral})`});
      if (r.eudr && r.eudr.verificados < r.eudr.n3) flags.push({lvl: "medio", tema: "orig", txt: `Só ${r.eudr.verificados} de ${r.eudr.n3} produtores verificados por satélite`});
      if (r.rastreio && r.rastreio.n1 && r.rastreio.n1ComCadeiaAteN3 / r.rastreio.n1 < .8) flags.push({lvl: "medio", tema: "orig", txt: `Rastreio incompleto: ${r.rastreio.n1ComCadeiaAteN3} de ${r.rastreio.n1} fornecedores diretos com cadeia mapeada até a origem`});
      (r.temas || []).filter(t => t.material && t.quadrante === "Prioridade máxima").forEach(t => flags.push({lvl: "alto", tema: t.id, txt: `Tema material de prioridade máxima na cadeia: ${t.nome} (${t.expostos} fornecedores expostos)`}));
      if (notaCad != null && notaCad < 50) flags.push({lvl: "medio", tema: "cond", txt: `Nota ESG média da cadeia crítica: ${notaCad}`});
      if (r.faixas?.critico) flags.push({lvl: r.faixas.critico / Math.max(1, r.comDados) >= .2 ? "alto" : "medio", tema: "cond", txt: `${r.faixas.critico} fornecedor(es) da cadeia com nota ESG abaixo de 50`});
    }
    (c?.comoForn || []).filter(x => !x.semDados && x.nota < 50).forEach(x => flags.push({lvl: "medio", tema: "cond", txt: `Nota ESG ${x.nota} como fornecedor (${x.nivel}) na cadeia monitorada de ${x.cliente}`}));
    /* o target como fornecedor de terceiros: a pior nota registrada entra como evidência na própria */
    const notaForn = (c?.comoForn || []).filter(x => !x.semDados).reduce((m, x) => Math.min(m, x.nota), 101);
    const notaPropria = f.semDados ? (notaForn <= 100 ? notaForn : null) : notaForn <= 100 ? Math.round(f.nota * .7 + notaForn * .3) : f.nota;
    const cons = notaPropria == null ? notaCad : notaCad == null ? notaPropria : Math.round(notaPropria * (1 - PESO_CADEIA) + notaCad * PESO_CADEIA);
    const lvl = flags.some(x => x.lvl === "alto") ? "alto" : flags.length ? "medio" : "baixo";
    /* teto: red flag alta impede nota "boa" (máximo 59, faixa de atenção) */
    const teto = lvl === "alto" && cons != null && cons > TETO_ALTO;
    return {f, notaPropria, notaCadeia: notaCad, nota: teto ? TETO_ALTO : cons, notaSemTeto: cons, teto, E: f.semDados ? null : f.E, S: f.semDados ? null : f.S, G: f.semDados ? null : f.G, cadeia: pr, comoForn: c?.comoForn || [], flags, nivel: lvl,
      cobertura: notaCad != null && notaPropria != null ? "Própria + cadeia" : notaCad != null ? "Só cadeia" : notaPropria != null ? "Só própria" : "Sem dados"}; }

  /* ---------- recomendações para o contrato (diligência e SPA) ---------- */
  const SPA = {bio: "Condição precedente: plano de exclusão dos produtores com desmatamento após 2020 e geolocalização de 100% da origem (EUDR); declaração e garantia específica de cadeia livre de desmatamento, com indenização.",
    com: "Declaração e garantia sobre áreas protegidas e terras indígenas; exclusão dos fornecedores afetados antes do fechamento.",
    trab: "Declaração e garantia de ausência de trabalho análogo à escravidão e infantil na cadeia; retenção (escrow) ou indenização específica.",
    orig: "Condição precedente ou obrigação pós-fechamento: completar o rastreio até a origem e confirmar volumes com notas fiscais.",
    cond: "Ajuste de preço ou retenção (escrow) proporcional à exposição; programa de integridade de fornecedores como obrigação pós-fechamento.",
    pol: "Declaração e garantia de licenças ambientais e destinação de resíduos; auditoria ambiental antes do fechamento."};
  const recomendacoes = av => [...new Set(av.flags.map(x => SPA[x.tema]).filter(Boolean))];

  /* ---------- teaser anônimo (sem nomes de clientes ou fornecedores) ---------- */
  function teaser(s){ const a = avaliar(s), r = a.cadeia?.resumo; if (a.nota == null) return "";
    const p = [`ESG: nota consolidada ${a.nota}/100${a.teto ? " (limitada por alerta grave)" : ""}${a.E != null ? `; empresa: ambiental ${a.E} · social ${a.S} · governança ${a.G}` : ""}`];
    if (r) p.push(`cadeia de ${r.fornecedores} fornecedores monitorada (N1 → N3), nota média ${r.nota}`);
    if (r?.eudr?.n3) p.push(`${Math.round((r.eudr.verificados - r.eudr.comDesmatamento) / r.eudr.n3 * 100)}% dos produtores verificados por satélite sem desmatamento após 2020`);
    return p.join("; ") + "."; }

  /* ---------- tese ESG do investidor: nota mínima e exclusões ---------- */
  const EXCL = {desmatamento: ["bio"], trabalho: ["trab"], comunidades: ["com"], corrupcao: ["cond"], poluicao: ["pol"]};
  function aderencia(inv, s){ const t = inv.teseEsg || {}, a = avaliar(s), mot = []; let ok = true, pts = 0;
    if (t.notaMin && a.nota != null){ if (a.nota < t.notaMin){ ok = false; mot.push(`nota ESG ${a.nota} abaixo do mínimo ${t.notaMin}`); } else { pts += 10; mot.push(`nota ESG ${a.nota} ≥ ${t.notaMin}`); } }
    if (t.notaMin && a.nota == null) mot.push("target ainda sem nota ESG");
    (t.exclusoes || []).forEach(x => { const temas = EXCL[x] || []; const hit = a.flags.filter(fl => fl.lvl === "alto" && temas.includes(fl.tema)); if (hit.length){ ok = false; mot.push(`exclusão da tese: ${x}`); } });
    if (t.exigeCadeiaMonitorada && !a.cadeia){ ok = false; mot.push("tese exige cadeia monitorada"); }
    return {ok, pts, motivos: mot}; }

  /* ---------- telas: aba ESG do M&A e cartão no dossiê ---------- */
  function abrirImport(){
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">Pacotes ESG das cadeias monitoradas</div><h2>Importar notas ESG das cadeias</h2></div><button type="button" class="x" data-x aria-label="Fechar">×</button></div>
      <div class="sheet-b"><p class="sub" style="margin:0">Selecione os arquivos .json exportados pelos sistemas de cadeias (aba ESG → Notas para M&A). Cada pacote se liga ao target com o mesmo CNPJ do cliente. Pacote mais novo substitui o anterior.</p>
        <input type="file" id="esgma-arq" accept=".json,application/json" multiple><p class="err" id="esgma-err" hidden></p>
        <div style="display:flex;gap:8px"><button type="button" class="btn primary" id="esgma-ok">Importar</button><button type="button" class="btn ghost" data-x>Cancelar</button></div></div>`);
    $("#esgma-ok").onclick = async () => { const fs = [...$("#esgma-arq").files], e = $("#esgma-err"); if (!fs.length){ e.textContent = "Escolha ao menos um arquivo."; e.hidden = false; return; }
      const r = await importar(fs); if (r.err.length){ e.textContent = r.err.join(" · "); e.hidden = false; } if (r.n){ toast(`${r.n} pacote(s) importado(s)`); if (!r.err.length) close(); renderAll(); } }; }
  function render(){
    const h = $("#esg"); if (!h) return;
    const T = S.suppliers.filter(ehTarget).map(s => ({s, a: avaliar(s)})).sort((x, y) => (x.a.nota ?? 999) - (y.a.nota ?? 999)), P = Object.values(base());
    const lig = P.filter(p => S.suppliers.some(s => dig(s.doc) === dig(p.cliente.cnpj))).length, alto = T.filter(x => x.a.nivel === "alto").length;
    h.innerHTML = `<div class="head"><div><div class="eyebrow">ESG dos prospects · automático</div><h2>ESG dos targets</h2>
        <p class="sub" style="margin:4px 0 0;max-width:820px">Nota própria (riscos do dossiê) e nota da cadeia (pacotes dos sistemas de cadeias), red flags ESG para a diligência e recomendações para o contrato.</p></div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${Store.me.canWrite !== false ? `<button type="button" class="btn sm primary" id="esgma-imp">Importar notas das cadeias (.json)</button>` : ""}</div></div>
      <div class="stats"><div class="stat"><div class="n">${T.length}</div><div class="l">Targets</div></div><div class="stat"><div class="n">${T.filter(x => x.a.nota != null).length}</div><div class="l">Com nota ESG</div></div>
        <div class="stat"><div class="n">${lig}<small style="font-size:14px;color:var(--muted)">/${P.length}</small></div><div class="l">Cadeias ligadas a targets</div></div><div class="stat"><div class="n" style="color:${alto ? "var(--bad)" : "inherit"}">${alto}</div><div class="l">Com red flag ESG alta</div></div></div>
      <div class="card"><div class="tbl"><table><thead><tr><th>Target</th><th>Consolidada</th><th>Própria</th><th>Cadeia</th><th>Cobertura</th><th>Principal red flag</th></tr></thead><tbody>${T.map(({s, a}) => `<tr data-esgma="${s.id}" style="cursor:pointer"><td style="min-width:170px"><b>${esc(s.mandato?.codinome || s.codigo || s.nome)}</b></td><td class="mono" style="color:${corN(a.nota)}"><b>${a.nota ?? "—"}</b></td><td class="mono">${a.notaPropria ?? "—"}</td><td class="mono">${a.notaCadeia ?? "—"}</td><td style="font-size:12px">${a.cobertura}</td><td style="font-size:12px;min-width:220px">${a.flags[0] ? esc(a.flags[0].txt) : "—"}</td></tr>`).join("") || `<tr><td colspan="6" class="sub">Nenhum target cadastrado.</td></tr>`}</tbody></table></div></div>
      ${P.length ? `<div class="card"><h3>Pacotes de cadeias importados</h3><div class="tbl"><table><thead><tr><th>Cliente da cadeia</th><th>CNPJ</th><th>Segmento</th><th>Gerado em</th><th>Abrangência</th><th>Target ligado</th><th></th></tr></thead><tbody>${P.map(p => { const t = S.suppliers.find(s => dig(s.doc) === dig(p.cliente.cnpj));
        return `<tr><td>${esc(p.cliente.nome)}</td><td class="mono">${esc(p.cliente.cnpj)}</td><td>${esc(p.segmento)}</td><td>${new Date(p.geradoEm).toLocaleDateString("pt-BR")}</td><td>${p.abrangencia === "com_fornecedores" ? `com ${p.fornecedores.length} fornecedores` : "resumo"}</td><td>${t ? esc(t.mandato?.codinome || t.codigo || t.nome) : "<span class='sub'>nenhum</span>"}</td><td>${Store.me.canWrite !== false ? `<button type="button" class="btn sm ghost" data-esgrm="${p.cliente.cnpj}">Remover</button>` : ""}</td></tr>`; }).join("")}</tbody></table></div></div>` : ""}`;
    const im = $("#esgma-imp", h); if (im) im.onclick = abrirImport;
    $$("[data-esgma]", h).forEach(r => r.onclick = () => openSupplier(r.dataset.esgma, "risco"));
    $$("[data-esgrm]", h).forEach(b => b.onclick = () => remover(b.dataset.esgrm).then(() => { toast("Pacote removido"); render(); })); }
  EXT_VIEWS.esg = render;
  const _rsb = renderSupBody;
  renderSupBody = function(){ _rsb.apply(this, arguments); if (S.supTab !== "risco") return; const s = supById(S.openSup), b = $("#sup-body"); if (!s || !b || !ehTarget(s) || $("#esgma-forn", b)) return;
    const a = avaliar(s), rc = recomendacoes(a), r = a.cadeia?.resumo, el = document.createElement("div"); el.className = "card"; el.id = "esgma-forn"; el.style.cssText = "display:flex;flex-direction:column;gap:8px";
    el.innerHTML = `<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center"><h3>ESG do target <span style="color:${corN(a.nota)}">${a.nota ?? "—"}</span></h3><span class="sub" style="margin:0;font-size:12px">própria ${a.notaPropria ?? "—"} · cadeia ${a.notaCadeia ?? "—"} · ${a.cobertura}${a.teto ? ` · limitada a ${TETO_ALTO} por red flag alta (seria ${a.notaSemTeto})` : ""}</span></div>
      ${r ? `<p class="sub" style="margin:0">Cadeia monitorada: ${r.fornecedores} fornecedores (N1 ${r.porNivel.N1} · N2 ${r.porNivel.N2} · N3 ${r.porNivel.N3}), nota média ${r.nota} (E ${r.E} · S ${r.S} · G ${r.G}). Temas materiais: ${(r.temas || []).filter(t => t.material).map(t => esc(t.nome)).join(", ") || "nenhum"}.${r.eudr ? ` Satélite: ${r.eudr.verificados} de ${r.eudr.n3} produtores verificados, ${r.eudr.comDesmatamento} com desmatamento após 2020.` : ""}</p>` : `<p class="sub" style="margin:0">Sem pacote de cadeia para este CNPJ. A nota usa só o dossiê do target.</p>`}
      ${a.flags.length ? `<ul class="reasons">${a.flags.map(x => `<li><span class="crit">${x.lvl === "alto" ? "Red flag alta" : "Atenção"}</span><span>${esc(x.txt)}</span></li>`).join("")}</ul>` : ""}
      ${rc.length ? `<div><b style="font-size:13px">Recomendações para o contrato</b><ul style="margin:4px 0 0;padding-left:18px;font-size:12.5px">${rc.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>` : ""}`;
    const why = b.querySelector(".why"); if (why) why.after(el); else b.prepend(el); };
  /* relatório do target / diligência */
  if (typeof RPT_EXT !== "undefined") RPT_EXT.push(P => { const L = S.suppliers.filter(ehTarget).map(s => ({s, a: avaliar(s)})).filter(x => x.a.nota != null); if (!L.length) return;
    P.h2("ESG dos targets (nota própria e da cadeia)");
    P.table([{t: "Target", w: .26}, {t: "Consolidada", w: .1}, {t: "Própria", w: .08}, {t: "Cadeia", w: .08}, {t: "Red flags ESG", w: .48}], L.map(({s, a}) => [s.mandato?.codinome || s.codigo || s.nome, String(a.nota), String(a.notaPropria ?? "—"), String(a.notaCadeia ?? "—"), a.flags.map(x => x.txt).slice(0, 3).join(" | ") || "—"]), {size: 7.6});
    P.para("Nota consolidada = 60% nota própria (riscos do dossiê do target) + 40% nota média da cadeia monitorada; com red flag ESG alta, a nota fica limitada a 59. Red flags vêm dos pacotes ESG das cadeias (satélite, rastreio, temas materiais) e entram na diligência e nas recomendações para o contrato.", {size: 7.8}); });
  return {importar, validar, avaliar, teaser, aderencia, recomendacoes, cadeiaDe, render, PESO_CADEIA, TETO_ALTO};
})();
