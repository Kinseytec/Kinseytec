/* Base inicial: excluir a empresa e tudo o que foi importado para ela ("zerar a conta da empresa").
   Só editor ou administrador. Pede o nome da empresa digitado e o nome do sócio responsável;
   grava o registro da exclusão (quem, quando, o quê) no histórico, que não é apagado. */
(function(){
  if (typeof renderCadeia !== "function") return;
  const cid = () => (window.KT_FB && KT_FB.cid) || "";
  const LOG_ID = () => cid() ? "exclusoes__" + cid() : "exclusoes";
  const podeExcluir = () => Store.me?.canWrite !== false && Store.me?.canEdit !== false;
  const norm = t => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim();
  const quando = iso => { try{ return new Date(iso).toLocaleString("pt-BR", {dateStyle:"short", timeStyle:"short"}); }catch(e){ return iso || ""; } };

  /* tudo o que pertence à empresa */
  const lista = x => Array.isArray(x) ? x : x && typeof x === "object" ? Object.values(x) : [];
  function vinculados(s){
    const id = s.id, ev = lista(S.evidences).filter(e => e.supplierId === id), ct = lista(S.contracts).filter(c => c.supplierId === id),
      ctIds = new Set(ct.map(c => c.id)), pa = lista(S.pareceres).filter(p => ctIds.has(p.id) || p.supplierId === id),
      op = lista(S.operacoes).filter(o => o.supplierId === id), at = lista(S.ativos).filter(a => a.alvoId === id),
      pr = lista(S.prospects).filter(p => p.promovido?.supId === id || p.orbitaId === id);
    return {evidences:ev, contracts:ct, pareceres:pa, operacoes:op, ativos:at, prospects:pr};
  }
  const NOMES = {evidences:"documentos e evidências", contracts:"contratos", pareceres:"pareceres", operacoes:"operações importadas (notas, pedidos)", ativos:"ativos e inventário", prospects:"registros de prospecção"};
  const periodos = s => Object.keys(s.dd?.bal || {}).length;
  /* arquivos guardados (procura qualquer assetId nos registros) */
  function arquivos(objs){ const A = new Set(), vis = (o, d) => { if (!o || typeof o !== "object" || d > 6) return;
      for (const [k, v] of Object.entries(o)){ if (k === "assetId" && v) A.add(String(v)); else if (v && typeof v === "object") vis(v, d + 1); } };
    objs.forEach(o => vis(o, 0)); return [...A]; }

  async function lerLog(){
    if (Store.db && cid()){ try{ const d = await Store.db.collection("config").doc(LOG_ID()).get(); return d.exists ? (d.data().itens || []) : []; }catch(e){ return null; } }
    return (S.config?.exclusoes?.itens || []).slice();
  }
  async function gravarLog(reg){
    const L = (await lerLog()) || [], itens = [reg, ...L].slice(0, 500);
    if (Store.db && cid()) return Store.db.collection("config").doc(LOG_ID()).set({clienteId:cid(), itens});
    return Store.set("config", "exclusoes", {itens});
  }
  function copia(s, V){
    const o = {exportadoEm:nowISO(), empresa:s, ...V}, b = new Blob([JSON.stringify(o, null, 1)], {type:"application/json"}), a = document.createElement("a");
    a.href = URL.createObjectURL(b); a.download = "copia_" + norm(s.nome).replace(/[^a-z0-9]+/g, "_").slice(0, 40) + "_" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  async function excluir(s, socio, progresso){
    const V = vinculados(s), docs = [s, ...Object.values(V).flat()], A = arquivos(docs), cont = {}; let falhas = 0;
    const del = async (col, id) => { try{ await Store.del(col, id); return true; }catch(e){ falhas++; return false; } };
    for (const col of ["pareceres", "contracts", "evidences", "operacoes", "ativos", "prospects"]){ cont[col] = 0;
      for (const x of V[col]){ if (await del(col, x.id)) cont[col]++; progresso && progresso(); } }
    let arq = 0; if (Store.assets) for (const a of A){ try{ await Store.assets.delete(a); arq++; }catch(e){} }
    const per = periodos(s), ok = await del("suppliers", s.id);
    const reg = {em:nowISO(), empresa:s.nome || "", razao:s.razao || "", cnpj:s.doc || "", nivel:s.nivel || "", empresaId:s.id,
      socio, usuario:Store.me?.email || Store.me?.id || "teste local", itens:cont, arquivos:arq, balancetes:per, falhas, concluida:ok && !falhas};
    await gravarLog(reg);
    return reg;
  }

  function tela(sel){
    if (!podeExcluir()){ toast("Só editor ou administrador pode excluir empresas."); return; }
    const L = S.suppliers.slice().sort((a, b) => (a.nome || "").localeCompare(b.nome || "", "pt"));
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">Base inicial</div><h2>Excluir empresa e documentos</h2></div><button type="button" class="x" data-x aria-label="Fechar">×</button></div>
      <div class="sheet-b" style="display:flex;flex-direction:column;gap:12px">
        <div class="banner" style="border-color:#FF5C5C;font-size:13px"><b>Zera a conta da empresa.</b> Apaga o cadastro, os documentos importados, balancetes, contratos, pareceres, ativos e operações dela. Não dá para desfazer. A exclusão fica registrada com o nome do sócio que excluiu.</div>
        <label class="fld"><span>Empresa</span><select id="xe-sup" style="height:46px"><option value="">Escolha a empresa</option>${L.map(s => `<option value="${s.id}"${s.id === sel ? " selected" : ""}>${esc((s.mandato?.codinome ? s.mandato.codinome + " · " : "") + (s.nome || ""))}${s.doc ? " · " + esc(s.doc) : ""}</option>`).join("")}</select></label>
        <div id="xe-res"></div>
        <label class="fld"><span>Nome do sócio responsável pela exclusão</span><input id="xe-socio" autocomplete="name" placeholder="Nome completo" style="height:46px"></label>
        <label class="fld"><span>Para confirmar, digite o nome da empresa</span><input id="xe-conf" autocomplete="off" style="height:46px"></label>
        <p class="sub" id="xe-err" hidden style="margin:0;color:#FF8A8A"></p>
        <div style="display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap"><button type="button" class="btn ghost" id="xe-cp" disabled>Baixar cópia dos registros</button><button type="button" class="btn" id="xe-go" disabled style="background:#C62828;border-color:#C62828;color:#fff">Excluir definitivamente</button></div>
        <div id="xe-hist"></div></div>`);
    try{ const v = localStorage.getItem("kt-socio-excl"); if (v) $("#xe-socio").value = v; }catch(e){}
    const sup = () => supById($("#xe-sup").value);
    const pronto = () => { const s = sup(), ok = s && norm($("#xe-conf").value) === norm(s.nome) && $("#xe-socio").value.trim().length >= 3; $("#xe-go").disabled = !ok; $("#xe-cp").disabled = !s; };
    const resumo = () => { const s = sup(), box = $("#xe-res"); if (!s){ box.innerHTML = ""; pronto(); return; } const V = vinculados(s), A = arquivos([s, ...Object.values(V).flat()]), per = periodos(s);
      const linhas = Object.entries(V).filter(([, x]) => x.length).map(([k, x]) => `<li>${x.length} ${NOMES[k]}</li>`);
      if (per) linhas.unshift(`<li>${per} balancete(s) da due diligence</li>`); if (A.length) linhas.push(`<li>${A.length} arquivo(s) guardado(s)</li>`);
      box.innerHTML = `<div class="card" style="padding:10px 12px;font-size:13px"><b>${esc(s.nome || "")}</b>${s.doc ? ` · ${esc(s.doc)}` : ""}<div class="sub" style="margin:4px 0 0">Será excluído:</div><ul style="margin:4px 0 0;padding-left:18px">${linhas.join("") || "<li>só o cadastro (nada importado)</li>"}</ul></div>`; pronto(); };
    $("#xe-sup").onchange = () => { $("#xe-conf").value = ""; resumo(); }; $("#xe-conf").oninput = pronto; $("#xe-socio").oninput = pronto;
    $("#xe-cp").onclick = () => { const s = sup(); if (s) copia(s, vinculados(s)); };
    $("#xe-go").onclick = () => { const s = sup(), socio = $("#xe-socio").value.trim(); if (!s) return;
      confirmBox(`Excluir ${s.nome} e todos os documentos importados? Não dá para desfazer.`, "Excluir", async () => {
        const b = $("#xe-go"), err = $("#xe-err"); if (b){ b.disabled = true; b.textContent = "Excluindo…"; }
        try{ localStorage.setItem("kt-socio-excl", socio); }catch(e){}
        try{ const r = await excluir(s, socio); close(); renderAll && renderAll();
          toast(r.concluida ? `${s.nome} excluída · registrado por ${socio}` : `Exclusão parcial: ${r.falhas} item(ns) sem permissão`); }
        catch(e){ if (err){ err.textContent = "Não foi possível concluir: " + (e.message || e); err.hidden = false; } if (b){ b.disabled = false; b.textContent = "Excluir definitivamente"; } } }); };
    resumo(); historico($("#xe-hist"));
  }

  async function historico(box){ if (!box) return; const L = await lerLog();
    if (L === null){ box.innerHTML = `<p class="sub" style="margin:0;font-size:12px">Histórico de exclusões disponível para o administrador.</p>`; return; }
    if (!L.length){ box.innerHTML = `<p class="sub" style="margin:0;font-size:12px">Nenhuma empresa excluída até agora.</p>`; return; }
    const tot = r => Object.values(r.itens || {}).reduce((t, n) => t + n, 0) + (r.balancetes || 0);
    box.innerHTML = `<div class="eyebrow" style="margin-top:4px">Histórico de exclusões</div><div class="tbl" style="max-height:260px;overflow:auto"><table><thead><tr><th>Data</th><th>Empresa</th><th>Excluída por</th><th>Itens</th></tr></thead><tbody>${L.map(r => `<tr><td style="white-space:nowrap">${esc(quando(r.em))}</td><td>${esc(r.empresa)}${r.cnpj ? `<div class="sub" style="margin:0;font-size:11px">${esc(r.cnpj)}</div>` : ""}</td><td><b>${esc(r.socio || "")}</b><div class="sub" style="margin:0;font-size:11px">${esc(r.usuario || "")}</div></td><td>${tot(r)}${r.arquivos ? ` · ${r.arquivos} arq.` : ""}${r.concluida === false ? ` <span class="pill r-pend" style="font-size:10px">parcial</span>` : ""}</td></tr>`).join("")}</tbody></table></div>`;
  }

  /* botão na Base inicial */
  const _cad = renderCadeia;
  renderCadeia = function(){ const r = _cad.apply(this, arguments); const top = document.querySelector("#bi-top");
    if (top && podeExcluir() && !top.querySelector("#bi-excl")){ const kp = top.querySelector(".dd-kpis"), w = document.createElement("div");
      w.style.cssText = "display:flex;justify-content:flex-end"; w.innerHTML = `<button type="button" class="btn sm ghost" id="bi-excl" style="color:#FF8A8A;border-color:rgba(255,92,92,.45)">Excluir empresa (zerar conta)</button>`;
      if (kp) kp.after(w); else top.appendChild(w); w.querySelector("#bi-excl").onclick = () => tela(); }
    return r; };
  window.KT_EXCL = {tela, vinculados, excluir, lerLog};
})();
