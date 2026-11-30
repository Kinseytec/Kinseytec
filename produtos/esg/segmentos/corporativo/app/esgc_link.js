/* ================= LINKS DE RESPOSTA E CAIXA DE RESPOSTAS =================
   Três jeitos de responder: (1) dentro do sistema (abas Empresa, Materialidade, Coleta, Documentos); (2) link enviado
   ao respondente (e-mail ou WhatsApp), que abre a página pública responder.html e grava direto no sistema, sem login,
   só enquanto o link estiver ativo (regras esg_links/esg_respostas); (3) questionário em arquivo (.html), para quem
   está sem o sistema publicado ou prefere responder off-line: gera um arquivo de respostas (.json) que a equipe
   importa. Tipos de link: requisitos da coleta, diagnóstico de práticas, consulta às partes interessadas
   (materialidade) e documentos pendentes. As respostas recebidas podem ser aplicadas automaticamente: entram como
   "respondido" com a fonte (nome do respondente), para revisão do analista. */
const ESGC_LINK = (() => {
  if (!ESGC) return null;
  const C = ESGCAT, d = () => ESGC.doc("esg_coleta"), RESP_HTML = "__RESPONDER_HTML__";
  const online = () => !!(Store.db && window.KT_FB && KT_FB.cid && window.KT_AUTH);
  const TIPOS = [["coleta", "Requisitos da coleta (responsáveis da empresa)"], ["diag", "Perguntas ESG da Base inicial (por nível da B3)"], ["partes", "Consulta às partes interessadas (materialidade)"], ["docs", "Documentos pendentes (por link)"]];
  const token = () => [...crypto.getRandomValues(new Uint8Array(18))].map(b => "abcdefghijkmnpqrstuvwxyz23456789"[b % 32]).join("");
  let RECEB = [];   /* respostas online (esg_respostas) */

  /* perguntas do link (cópia sem pesos nem critérios internos) */
  function perguntas(tipo, f = {}){
    if (tipo === "diag") return ESGC.Q.filter(([id]) => !window.ESGC_QAPLICA || ESGC_QAPLICA(id)).map(([id, t, txt]) => ({id, kind: "q", grupo: ({E: "Ambiental", S: "Social", G: "Governança"})[ESGC.PIL[t]], titulo: txt}));
    if (tipo === "partes"){ const M = typeof ESGC_MAT !== "undefined" ? ESGC_MAT.lista() : C.TEMAS; return M.map(t => ({id: t.id, kind: "tema", grupo: "Quão importante é cada tema (0 = nada, 5 = muito)", titulo: t.nome.split(" (")[0], pergunta: `Impactos nas pessoas e no meio ambiente e efeitos no negócio. Referências: ${t.gri.join(", ")}.`})); }
    if (tipo === "docs"){ const L = typeof ESGC_DOCS !== "undefined" ? ESGC_DOCS.lista().filter(x => !["rec", "na"].includes(ESGC_DOCS.item(x.id).st)) : []; return L.map(x => ({id: x.id, kind: "doc", grupo: x.area, titulo: x.nome, pergunta: x.uso})); }
    const L = typeof ESGC_COL !== "undefined" ? ESGC_COL.lista() : []; return L.filter(r => (!f.grupo || r.grupo === f.grupo) && (!f.pend || !ESGC_COL.OK.includes(ESGC_COL.item(r.id).st)) && !r.sensivel).map(r => ({id: r.id, kind: "req", grupo: r.grupo, titulo: r.titulo, pergunta: r.pergunta + (r.evidencia ? ` Evidência: ${r.evidencia}.` : "")})); }
  function config(tipo, f){ const t = TIPOS.find(x => x[0] === tipo)[1], cli = CLI();
    return {tipo, titulo: f.titulo || t.replace(/ \(.*\)/, ""), empresa: cli.nome, intro: "Relatório de sustentabilidade", perguntas: perguntas(tipo, f), grupo: f.grupoParte || "", partes: C.PARTES.map(([k, n]) => [k, n])}; }

  /* ---------- criar link ---------- */
  function novo(pre = {}){
    const grupos = typeof ESGC_COL !== "undefined" ? [...new Set(ESGC_COL.lista().map(r => r.grupo))] : [];
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">ESG · enviar para responder</div><h2>Novo link de resposta</h2></div></div><div class="sheet-b">
      <div class="form" style="grid-template-columns:1fr"><div class="fld"><label>O que perguntar</label><select id="lk-tipo">${TIPOS.map(([k, l]) => `<option value="${k}" ${pre.tipo === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
        <div class="fld" id="lk-g"><label>Grupo de requisitos</label><select id="lk-grupo"><option value="">Todos</option>${grupos.map(g => `<option>${esc(g)}</option>`).join("")}</select><label style="display:flex;gap:6px;align-items:center;margin-top:6px"><input type="checkbox" id="lk-pend" checked> Só os pendentes</label></div>
        <div class="fld" id="lk-p" hidden><label>Parte interessada (padrão do link)</label><select id="lk-parte">${C.PARTES.map(([k, n]) => `<option value="${k}">${n}</option>`).join("")}</select></div>
        <div class="fld"><label for="lk-tit">Título que o respondente vê</label><input id="lk-tit" placeholder="ex.: Dados de pessoas e segurança 2025"></div></div>
      <p class="sub" id="lk-n"></p>
      <div style="display:flex;gap:8px;flex-wrap:wrap">${online() ? `<button type="button" class="btn primary" id="lk-on">Criar link</button>` : ""}<button type="button" class="btn ${online() ? "" : "primary"}" id="lk-arq">Questionário em arquivo (.html)</button></div>
      ${online() ? "" : `<p class="sub">Modo local: o link que grava direto no sistema funciona no sistema publicado. Aqui, gere o questionário em arquivo e importe o arquivo de respostas.</p>`}
      <div id="lk-out"></div></div>`);
    const f = () => ({grupo: $("#lk-grupo").value, pend: $("#lk-pend").checked, grupoParte: $("#lk-parte").value, titulo: $("#lk-tit").value.trim()});
    const upd = () => { const t = $("#lk-tipo").value; $("#lk-g").hidden = t !== "coleta"; $("#lk-p").hidden = t !== "partes"; $("#lk-n").textContent = `${perguntas(t, f()).length} pergunta(s) no link.`; };
    ["#lk-tipo", "#lk-grupo", "#lk-pend"].forEach(s => $(s).onchange = upd); upd();
    $("#lk-arq").onclick = () => { const cfg = config($("#lk-tipo").value, f()); if (!cfg.perguntas.length){ toast("Nenhuma pergunta para enviar"); return; }
      const html = RESP_HTML.replace("<script>\n/* Página pública", `<script>window.ESG_FORM = ${JSON.stringify(cfg).replace(/</g, "\\u003c")};<\/script>\n<script>\n/* Página pública`);
      rptSave(new TextEncoder().encode(html), `Questionario_ESG_${String(cfg.titulo).normalize("NFD").replace(/[^\w]+/g, "_").slice(0, 40)}.html`, "text/html").then(() => toast("Questionário gerado: envie o arquivo ao respondente")).catch(() => {}); registra({tk: null, tipo: cfg.tipo, titulo: cfg.titulo, arquivo: true, n: cfg.perguntas.length}); };
    const on = $("#lk-on"); if (on) on.onclick = async () => { const cfg = config($("#lk-tipo").value, f()); if (!cfg.perguntas.length){ toast("Nenhuma pergunta para enviar"); return; }
      const tk = token(); try{ await KT_AUTH.db.collection("esg_links").doc(tk).set({...cfg, clienteId: KT_FB.cid, ativo: true, criadoEm: nowISO(), por: Store.me.id || ""}); }catch(e){ toast("Não foi possível criar o link (permissão)"); return; }
      const url = `${location.origin}/responder.html?t=${tk}`, msg = `Olá! Pedimos a gentileza de responder o questionário de sustentabilidade de ${cfg.empresa}: ${url}`;
      registra({tk, tipo: cfg.tipo, titulo: cfg.titulo, url, n: cfg.perguntas.length});
      $("#lk-out").innerHTML = `<div class="card" style="display:flex;flex-direction:column;gap:8px"><b>Link criado</b><input value="${esc(url)}" readonly onclick="this.select()"><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm" id="lk-cp">Copiar</button><a class="btn sm ghost" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">WhatsApp</a><a class="btn sm ghost" href="mailto:?subject=${encodeURIComponent("Questionário de sustentabilidade")}&body=${encodeURIComponent(msg)}">E-mail</a></div></div>`;
      $("#lk-cp").onclick = () => navigator.clipboard?.writeText(url).then(() => toast("Link copiado")); };
  }
  function registra(x){ ESGC.grava("esg_coleta", {links: [...(d().links || []), {...x, criadoEm: nowISO(), ativo: !!x.tk}].slice(-60)}); }

  /* ---------- aplicar respostas ---------- */
  function aplicar(r, fonte){ const quem = `${r.nome || "respondente"}${r.cargo ? ` (${r.cargo})` : ""}`; let n = 0;
    Object.entries(r.respostas || {}).forEach(([id, x]) => {
      if (x.kind === "q"){ ESGC.grava("esg_empresa", {respostas: {...(ESGC.cfg().respostas || {}), [id]: {v: x.v, fonte: "link: " + quem}}}); n++; return; }
      if (typeof ESGC_COL === "undefined") return; const at = ESGC_COL.item(id), txt = [x.txt, x.evid ? `Evidência: ${x.evid}` : ""].filter(Boolean).join(" · ");
      const R = {...(d().req || {})}; R[id] = {...at, resp: String(at.resp || "").trim() ? `${at.resp}\n[${quem}] ${txt}` : txt, st: OKST(at.st) ? at.st : "respondido", fonte: "link: " + quem, evid: at.evid || x.evid || "", hist: [...(at.hist || []), {em: nowISO(), por: "link", st: "respondido"}].slice(-20)};
      S.config.esg_coleta = {...d(), req: R}; n++; });
    if (Object.keys(r.respostas || {}).some(k => r.respostas[k].kind === "req")) ESGC.grava("esg_coleta", {req: d().req});
    if (Object.keys(r.mat || {}).length && typeof ESGC_MAT !== "undefined"){ const g = r.grupo || "com", T = {...(ESGC.doc("esg_mat").temas || {})};
      Object.entries(r.mat).forEach(([id, x]) => { const t = {...(T[id] || {})}, L = {...(t.partesResp || {})}; L[g] = [...(L[g] || []), +x.v].slice(-200);
        t.partesResp = L; t.partes = Object.fromEntries(Object.entries(L).map(([k, a]) => [k, String(Math.round(a.reduce((s, v) => s + v, 0) / a.length * 10) / 10)])); if (x.c) t.comentarios = [...(t.comentarios || []), `${quem}: ${x.c}`].slice(-30); T[id] = t; n++; });
      ESGC.grava("esg_mat", {temas: T}); }
    if (Object.keys(r.docs || {}).length && typeof ESGC_DOCS !== "undefined") Object.entries(r.docs).forEach(([id, u]) => { ESGC_DOCS.salva(id, {st: "rec", url: u, nome: `link de ${quem}`}); n++; });
    return n; }
  const OKST = st => ["revisado", "aprovado"].includes(st);

  /* ---------- escuta online e aplicação automática ---------- */
  function escuta(){ if (!online() || escuta.on) return; escuta.on = true;
    KT_AUTH.db.collection("esg_respostas").where("clienteId", "==", KT_FB.cid).onSnapshot(s => { RECEB = s.docs.map(x => ({id: x.id, ...x.data()}));
      if (d().autoAplicar && Store.me.canWrite !== false) RECEB.filter(r => !r.aplicada).forEach(r => { aplicar(r); KT_AUTH.db.collection("esg_respostas").doc(r.id).update({aplicada: true, aplicadaEm: nowISO()}).catch(() => {}); });
      if (S.view === "esg") ESGC.render(); }, () => {}); }

  /* ---------- aba Links e respostas ---------- */
  function render(h){ escuta(); const ro = ESGC.ro(), L = (d().links || []).slice().reverse(), loc = d().recebidas || [], todas = [...RECEB.map(r => ({...r, origem: "link"})), ...loc.map((r, i) => ({...r, id: "loc" + i, origem: "arquivo"}))].sort((a, b) => String(b.em).localeCompare(String(a.em)));
    h.innerHTML = `${ESGC.card("Enviar para responder", `<div style="display:flex;gap:8px;flex-wrap:wrap">${ro ? "" : `<button type="button" class="btn sm primary" id="lk-novo">Novo link ou questionário</button><label class="btn sm" style="cursor:pointer">Importar respostas (.json)<input type="file" id="lk-imp" accept=".json" multiple hidden></label>`}
      <label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="lk-auto" ${d().autoAplicar ? "checked" : ""} ${ro}> Aplicar automaticamente as respostas que chegarem</label></div>
      <p class="sub" style="margin:0">${online() ? "O link abre a página do questionário; o que for respondido grava direto no sistema da empresa." : "Modo local: use o questionário em arquivo e importe o arquivo de respostas."} Respostas aplicadas entram como "respondido", com o nome de quem respondeu, para a revisão do analista.</p>`)}
      ${L.length ? ESGC.card("Links e questionários enviados", `<div class="tbl"><table><thead><tr><th>Data</th><th>Tipo</th><th>Título</th><th>Perguntas</th><th>Link</th>${ro ? "" : "<th></th>"}</tr></thead><tbody>${L.map(x => `<tr><td>${dt(x.criadoEm)}</td><td style="font-size:12px">${esc((TIPOS.find(t => t[0] === x.tipo) || [, x.tipo])[1])}</td><td>${esc(x.titulo)}</td><td>${x.n || "—"}</td><td style="font-size:12px">${x.url ? `<input value="${esc(x.url)}" readonly onclick="this.select()" style="width:220px">` : "arquivo"}</td>${ro ? "" : `<td>${x.tk && x.ativo ? `<button type="button" class="btn sm ghost" data-lkoff="${x.tk}">Encerrar</button>` : x.tk ? "encerrado" : ""}</td>`}</tr>`).join("")}</tbody></table></div>`) : ""}
      ${ESGC.card(`Respostas recebidas (${todas.length})`, todas.length ? `<div class="tbl"><table><thead><tr><th>Data</th><th>Quem</th><th>Origem</th><th>Conteúdo</th><th>Situação</th></tr></thead><tbody>${todas.map(r => `<tr><td>${dt(r.em)}</td><td><b>${esc(r.nome || "—")}</b><div class="sub" style="margin:0">${esc([r.cargo, r.email].filter(Boolean).join(" · "))}</div></td><td>${r.origem}${r.grupo ? ` · ${esc((C.PARTES.find(p => p[0] === r.grupo) || [, r.grupo])[1])}` : ""}</td><td style="font-size:12px">${Object.keys(r.respostas || {}).length} resposta(s), ${Object.keys(r.mat || {}).length} tema(s), ${Object.keys(r.docs || {}).length} documento(s)${r.obs ? ` · ${esc(String(r.obs).slice(0, 80))}` : ""}</td><td>${r.aplicada ? "aplicada" : ro ? "nova" : `<button type="button" class="btn sm" data-lkap="${r.id}">Aplicar</button>`}</td></tr>`).join("")}</tbody></table></div>` : `<p class="sub" style="margin:0">Nenhuma resposta ainda.</p>`)}`;
    const q = (id, f) => { const e = $(id, h); if (e) e.onclick = f; };
    q("#lk-novo", () => novo());
    const au = $("#lk-auto", h); if (au) au.onchange = () => ESGC.grava("esg_coleta", {autoAplicar: au.checked});
    const im = $("#lk-imp", h); if (im) im.onchange = async () => { const rec = [...(d().recebidas || [])]; let n = 0;
      for (const f of im.files){ try{ const o = JSON.parse(await f.text()); if (o.formato !== "kinseytec-esg-respostas" || !o.resposta) throw new Error("arquivo não é de respostas ESG"); rec.push({...o.resposta, link: o.link, arquivo: f.name, aplicada: false}); n++; }catch(e){ toast(`${f.name}: ${e.message}`); } }
      await ESGC.grava("esg_coleta", {recebidas: rec.slice(-200)}); if (n && d().autoAplicar){ const R2 = d().recebidas.map(r => r.aplicada ? r : (aplicar(r), {...r, aplicada: true})); await ESGC.grava("esg_coleta", {recebidas: R2}); } toast(`${n} arquivo(s) de respostas importado(s)`); render(h); };
    $$("[data-lkoff]", h).forEach(b => b.onclick = async () => { try{ await KT_AUTH.db.collection("esg_links").doc(b.dataset.lkoff).update({ativo: false}); }catch(e){} ESGC.grava("esg_coleta", {links: (d().links || []).map(x => x.tk === b.dataset.lkoff ? {...x, ativo: false} : x)}); toast("Link encerrado"); render(h); });
    $$("[data-lkap]", h).forEach(b => b.onclick = async () => { const id = b.dataset.lkap;
      if (id.startsWith("loc")){ const i = +id.slice(3), R2 = [...(d().recebidas || [])]; const n = aplicar(R2[i]); R2[i] = {...R2[i], aplicada: true}; await ESGC.grava("esg_coleta", {recebidas: R2}); toast(`${n} item(ns) aplicado(s)`); }
      else { const r = RECEB.find(x => x.id === id); const n = aplicar(r); KT_AUTH.db.collection("esg_respostas").doc(id).update({aplicada: true, aplicadaEm: nowISO()}).catch(() => {}); toast(`${n} item(ns) aplicado(s)`); } render(h); });
  }
  ESGC.aba({id: "links", nome: "Links e respostas", ordem: 4.5, render});
  return {novo, aplicar, perguntas, config, online};
})();
window.ESGC_LINK = ESGC_LINK;
