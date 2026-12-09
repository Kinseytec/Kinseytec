/* ================= REFORMA TRIBUTÁRIA · GRUPO ECONÔMICO =================
   Cadastro de grupos econômicos: nome, CNPJ raiz e as empresas da base que fazem parte do grupo.
   - O grupo fica na configuração "reforma_tributaria" (grupos) e cada empresa guarda o vínculo (grupoId).
   - Documentos do grupo entram de uma vez (pasta, vários arquivos ou .zip): o sistema lê o CNPJ de cada arquivo
     (emitente ou destinatário do XML, registro 0000 do SPED, ECD e ECF, texto de PDF, Word e planilhas, nome do arquivo)
     e separa por empresa, inclusive filiais. Antes de gravar mostra a distribuição para conferir e corrigir.
   - Visão consolidada: empresas, receita, carga atual e em 2033 ponderadas pela receita e documentos de cada empresa. */
if (window.KT_RTC && window.KT_RTDOC) (() => {
  const CF = "reforma_tributaria", D = KT_DD, R_ = KT_RT;
  const doc = () => S.config[CF] || {};
  const salvarCfg = patch => { const o = {...doc(), ...patch}; delete o.id; S.config[CF] = o; return save(Store.set("config", CF, o)); };
  const hoje = () => new Date().toISOString().slice(0, 10), br = d => d ? String(d).slice(0, 10).split("-").reverse().join("/") : "—";
  const uid = () => "gr" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const dig = s => String(s || "").replace(/\D/g, ""), raizDe = s => dig(s).slice(0, 8);
  const fmtCnpj = s => { const d = dig(s); return d.length === 14 ? d.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5") : d.length === 8 ? d.replace(/^(\d{2})(\d{3})(\d{3})$/, "$1.$2.$3") : String(s || ""); };
  const ed = () => Store.me?.canWrite === false ? "disabled" : "";
  const grupos = () => doc().grupos || {};
  const PROS = () => (S.rtemp || []).filter(o => !o.excluida);
  const membros = gid => KT_RTC.empresas().filter(x => x.k === "p" && x.e.grupoId === gid);
  const grupoDe = e => e && e.grupoId && grupos()[e.grupoId] ? {id:e.grupoId, ...grupos()[e.grupoId]} : null;
  const nomeCurto = x => x.e.fantasia || x.nome;
  const partes = n => String(n || "").replace(/\(exemplo\)/i, "").replace(/^\s*grupo\s+/i, "").split(/[\/,;&]| e /).map(k => k.trim().toLowerCase()).filter(k => k.length >= 3);

  /* ---------- números consolidados ---------- */
  function consolida(M){ let rb = 0, ca = 0, cf = 0, n = 0, de = 0; M.forEach(x => { const r = x.R; if (!r) return; const w = r.p.rb || 0; de += r.p.rb ? (r.de2033 || 0) : 0;
      if (w > 0){ rb += w; ca += w * (r.atual || 0); cf += w * (r.fim?.c || 0); } else n++; });
    const simples = M.filter(x => x.R).map(x => x.R); const med = k => simples.length ? simples.reduce((a, r) => a + ((k === "a" ? r.atual : r.fim?.c) || 0), 0) / simples.length : null;
    return {rb, atual:rb ? ca / rb : med("a"), fim:rb ? cf / rb : med("f"), pond:!!rb, de}; }

  /* ---------- card na aba Cadastro ---------- */
  function card(){ const G = Object.entries(grupos());
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:flex-start"><div><b>Grupos econômicos</b><p class="sub" style="margin:2px 0 0;font-size:12px">Junte as empresas do mesmo grupo e importe a documentação do grupo de uma vez: o sistema separa cada arquivo pela empresa (CNPJ) e organiza os documentos de cada uma.</p></div><button type="button" class="btn primary" id="rtg-novo" ${ed()}>Cadastrar grupo econômico</button></div>
      ${G.length ? `<div class="tbl"><table><thead><tr><th>Grupo</th><th>CNPJ raiz</th><th class="dd-num">Empresas</th><th class="dd-num">Receita</th><th class="dd-num">Carga atual → 2033</th><th class="dd-num">Documentos</th><th></th></tr></thead><tbody>${G.map(([id, g]) => { const M = membros(id), c = consolida(M), nd = M.reduce((a, x) => a + ((x.e.docs || []).length), 0);
        return `<tr><td><b>${esc(g.nome)}</b>${g.exemplo ? `<div class="sub" style="margin:0;font-size:11px">grupo de exemplo</div>` : ""}</td><td style="font-size:12px">${esc(fmtCnpj(g.raiz) || "—")}</td><td class="dd-num">${M.length}</td><td class="dd-num">${c.rb ? D.mi(c.rb) : "—"}</td><td class="dd-num" style="white-space:nowrap">${c.atual != null ? `${R_.pcs(c.atual)} → ${R_.pcs(c.fim)}` : "—"}</td><td class="dd-num">${nd}</td><td><button type="button" class="btn sm primary" data-rtg-abrir="${id}">Abrir grupo</button></td></tr>`; }).join("")}</tbody></table></div>`
        : `<div class="empty">Nenhum grupo econômico cadastrado. Cadastre o grupo e escolha as empresas da base que fazem parte dele.</div>`}</div>`; }
  function bindCard(h){ const n = $("#rtg-novo", h); if (n) n.onclick = () => editar(null); $$("[data-rtg-abrir]", h).forEach(b => b.onclick = () => abrir(b.dataset.rtgAbrir)); }

  /* ---------- cadastro / edição do grupo ---------- */
  function editar(gid){ const g = gid ? grupos()[gid] : null, L = PROS().slice().sort((a, b) => String(a.nome).localeCompare(String(b.nome)));
    sheet(`<div class="sheet-h"><div><div class="eyebrow">Reforma tributária · cadastro</div><h2>${g ? "Editar grupo econômico" : "Novo grupo econômico"}</h2></div><button type="button" class="x" data-x aria-label="Fechar">×</button></div>
      <div class="sheet-b" style="display:flex;flex-direction:column;gap:12px">
        <div class="card rt-form" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px"><b style="grid-column:1/-1">Grupo</b>
          <label>Nome do grupo<input id="rtg-nome" placeholder="ex.: Grupo GDRW"></label><label>CNPJ raiz (8 primeiros dígitos da empresa líder)<input id="rtg-raiz" inputmode="numeric" placeholder="ex.: 12.345.678"></label>
          <label style="grid-column:1/-1">Observações (atividade, controladores, estrutura)<textarea id="rtg-obs" rows="2"></textarea></label></div>
        <div class="card" style="display:flex;flex-direction:column;gap:8px"><b>Empresas do grupo</b><p class="sub" style="margin:0;font-size:12px">Marque as empresas da base que fazem parte do grupo. As de mesmo CNPJ raiz ou com o nome do grupo aparecem marcadas como sugestão. Empresa nova: cadastre primeiro em "Cadastrar empresa" e volte aqui.</p>
          <div id="rtg-lista" style="display:flex;flex-direction:column;gap:4px;max-height:340px;overflow:auto">${L.map(o => { const outro = o.grupoId && o.grupoId !== gid && grupos()[o.grupoId];
            return `<label style="display:flex;gap:8px;align-items:center;font-size:13px;flex-direction:row"><input type="checkbox" data-rtg-m="${o.id}" ${o.grupoId === gid && gid ? "checked" : ""} style="width:auto"><span><b>${esc(o.fantasia || o.nome)}</b> <span class="sub" style="font-size:11.5px">${esc(fmtCnpj(o.doc) || "sem CNPJ")}${o.uf ? " · " + esc(o.uf) : ""}${o.exemplo ? " · exemplo" : ""}${outro ? ` · hoje no ${esc(outro.nome)}` : ""}</span></span></label>`; }).join("") || `<div class="empty">Nenhuma empresa na base.</div>`}</div></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" id="rtg-ok" ${ed()}>${g ? "Salvar alterações" : "Cadastrar grupo"}</button>${g ? `<button type="button" class="btn" id="rtg-del" ${ed()}>Excluir grupo</button>` : ""}</div></div>`);
    const v = id => ($("#" + id)?.value || "").trim();
    if (g){ $("#rtg-nome").value = g.nome || ""; $("#rtg-raiz").value = fmtCnpj(g.raiz); $("#rtg-obs").value = g.obs || ""; }
    const sugerir = () => { if (g) return; const r = raizDe(v("rtg-raiz")), chaves = partes(v("rtg-nome"));
      $$("[data-rtg-m]").forEach(c => { const o = PROS().find(z => z.id === c.dataset.rtgM); if (!o) return; const nm = `${o.nome || ""} ${o.fantasia || ""}`.toLowerCase();
        c.checked = (r.length === 8 && raizDe(o.doc) === r) || chaves.some(k => nm.includes(k)); }); };
    $("#rtg-raiz").onchange = sugerir; $("#rtg-nome").onchange = sugerir;
    $("#rtg-ok").onclick = async () => { if (!v("rtg-nome")) return toast("Informe o nome do grupo"); const id = gid || uid(), sel = $$("[data-rtg-m]").filter(c => c.checked).map(c => c.dataset.rtgM);
      const G = {...grupos(), [id]:{...(g || {criado:hoje(), criadoPor:Store.me?.email || ""}), nome:v("rtg-nome"), raiz:raizDe(v("rtg-raiz")), obs:v("rtg-obs")}};
      await salvarCfg({grupos:G});
      for (const o of PROS()){ const dentro = sel.includes(o.id); if (dentro && o.grupoId !== id) await save(Store.update("rtemp", o.id, {grupoId:id})); else if (!dentro && o.grupoId === id) await save(Store.update("rtemp", o.id, {grupoId:""})); }
      toast(g ? "Grupo atualizado" : `Grupo cadastrado com ${sel.length} empresa(s)`); renderView(); abrir(id); };
    const del = $("#rtg-del"); if (del) del.onclick = async () => { if (!confirm(`Excluir o grupo ${g.nome}? As empresas e os documentos continuam na base; só o vínculo com o grupo sai.`)) return;
      for (const o of PROS().filter(z => z.grupoId === gid)) await save(/^ex-grp-/.test(o.id) ? Store.del("rtemp", o.id) : Store.update("rtemp", o.id, {grupoId:""}));
      const G = {...grupos()}; delete G[gid]; await salvarCfg({grupos:G}); $("#layer").innerHTML = ""; toast("Grupo excluído"); renderView(); }; }

  /* ---------- visão do grupo ---------- */
  function abrir(gid){ const g = grupos()[gid]; if (!g) return; const M = membros(gid), c = consolida(M), e_ = ed();
    const sug = PROS().filter(o => !o.grupoId && ((g.raiz && raizDe(o.doc) === g.raiz) || partes(g.nome).some(k => `${o.nome} ${o.fantasia || ""}`.toLowerCase().includes(k))));
    const kp = (l, v) => `<div class="dd-k"><span>${l}</span><b>${v}</b></div>`;
    const docsDe = x => (x.e.docs || []).slice().reverse();
    sheet(`<div class="sheet-h"><div><div class="eyebrow">Grupo econômico${g.raiz ? " · raiz " + esc(fmtCnpj(g.raiz)) : ""}</div><h2>${esc(g.nome)}</h2></div><button type="button" class="x" data-x aria-label="Fechar">×</button></div>
      <div class="sheet-b" id="rtg-ficha" style="display:flex;flex-direction:column;gap:12px">
        ${g.obs ? `<p class="sub" style="margin:0;font-size:12.5px">${esc(g.obs)}</p>` : ""}
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px">${kp("Empresas", M.length)}${kp("Filiais", M.reduce((a, x) => a + (KT_RTFIL?.lista ? KT_RTFIL.lista(x.e).length : 0), 0))}${kp("Receita somada", c.rb ? D.mi(c.rb) : "—")}${kp(c.pond ? "Carga atual (ponderada)" : "Carga atual (média)", c.atual != null ? R_.pcs(c.atual) : "—")}${kp("Carga em 2033", c.fim != null ? R_.pcs(c.fim) : "—")}${kp("Documentos", M.reduce((a, x) => a + docsDe(x).length, 0))}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" id="rtg-imp" ${e_}>Importar documentos do grupo</button><button type="button" class="btn" id="rtg-ed" ${e_}>✎ Editar grupo e empresas</button></div>
        <div id="rtg-drop" class="card" style="border:1.5px dashed var(--line-2);padding:14px;text-align:center;font-size:12.5px">Arraste aqui os arquivos ou o .zip do grupo (XML, SPED, ECD, ECF, balanços, contratos, extratos). Cada arquivo vai para a empresa do CNPJ encontrado nele.<input type="file" id="rtg-file" multiple accept=".zip,.xml,.txt,.pdf,.docx,.xlsx,.csv,.ofx" style="display:none"></div>
        <p id="rtg-prog" class="sub" style="margin:0;font-size:12px"></p>
        ${sug.length ? `<div class="card" style="display:flex;flex-direction:column;gap:6px"><b style="font-size:13px">Empresas sugeridas para o grupo (${sug.length})</b>${sug.map(o => `<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;font-size:12.5px"><span>${esc(o.fantasia || o.nome)} <span class="sub" style="font-size:11.5px">${esc(fmtCnpj(o.doc) || "")}</span></span><button type="button" class="btn sm" data-rtg-inc="${o.id}" ${e_}>Incluir no grupo</button></div>`).join("")}</div>` : ""}
        <div class="card" style="display:flex;flex-direction:column;gap:8px"><b>Empresas do grupo</b>
          ${M.length ? `<div class="tbl"><table><thead><tr><th>Empresa</th><th>CNPJ</th><th>Regime</th><th class="dd-num">Receita</th><th class="dd-num">Carga atual → 2033</th><th class="dd-num">Documentos</th><th></th></tr></thead><tbody>${M.map(x => { const st = KT_RTDOC.situacao(x);
            return `<tr><td><b>${esc(nomeCurto(x))}</b><div class="sub" style="margin:0;font-size:11px">${esc(x.e.uf || "")}${KT_RTFIL?.lista && KT_RTFIL.lista(x.e).length ? ` · ${KT_RTFIL.lista(x.e).length} filial(is)` : ""}</div></td><td style="font-size:12px;white-space:nowrap">${esc(fmtCnpj(x.e.doc) || "—")}</td><td style="font-size:12px">${esc(x.e.regime || "—")}</td><td class="dd-num">${x.R && x.R.p.rb ? D.mi(x.R.p.rb) : "—"}</td>
              <td class="dd-num" style="white-space:nowrap">${x.R ? `${R_.pcs(x.R.atual)} → ${R_.pcs(x.R.fim.c)}` : "—"}</td><td class="dd-num" style="color:${st.pct >= 80 ? "var(--ok)" : st.pct >= 50 ? "var(--warn)" : "var(--bad)"}"><b>${docsDe(x).length}</b><div class="sub" style="margin:0;font-size:11px">${st.pct}% completo</div></td><td><button type="button" class="btn sm" data-rtg-emp="${x.id}">Abrir</button></td></tr>`; }).join("")}</tbody></table></div>` : `<div class="empty">Nenhuma empresa no grupo. Use "Editar grupo e empresas".</div>`}</div>
        <div class="card" style="display:flex;flex-direction:column;gap:6px"><b>Documentos do grupo por empresa</b>${M.map(x => { const L = docsDe(x), cats = {}; L.forEach(d => { (cats[d.tipo || d.cat] = cats[d.tipo || d.cat] || []).push(d); });
          return `<details><summary style="cursor:pointer;font-size:13px"><b>${esc(nomeCurto(x))}</b> <span class="sub" style="font-size:11.5px">${L.length} documento(s)</span></summary>${L.length ? `<div class="tbl" style="margin-top:6px"><table><thead><tr><th>Tipo</th><th>Arquivo</th><th>Resumo</th><th>Importado</th></tr></thead><tbody>${Object.entries(cats).map(([t, ds]) => ds.map((d, i) => `<tr><td style="font-size:12px">${i ? "" : `<b>${esc(t)}</b> (${ds.length})`}</td><td style="font-size:12px">${esc(String(d.nome).slice(0, 60))}</td><td style="font-size:11.5px">${esc(d.resumo || d.periodo || "")}</td><td style="font-size:11.5px;white-space:nowrap">${br(d.em)}</td></tr>`).join("")).join("")}</tbody></table></div>` : `<p class="sub" style="margin:6px 0 0;font-size:12px">Sem documentos ainda.</p>`}</details>`; }).join("") || `<p class="sub" style="margin:0;font-size:12px">Sem empresas.</p>`}</div>
        ${(g.imp || []).length ? `<div class="card" style="display:flex;flex-direction:column;gap:6px"><b>Importações do grupo</b><div class="tbl"><table><thead><tr><th>Data</th><th class="dd-num">Arquivos</th><th>Distribuição</th><th>Sem empresa</th></tr></thead><tbody>${g.imp.slice().reverse().map(i => `<tr><td style="font-size:12px;white-space:nowrap">${br(i.em)}<div class="sub" style="margin:0;font-size:11px">${esc(i.por || "")}</div></td><td class="dd-num">${i.n}</td><td style="font-size:12px">${Object.entries(i.dist || {}).map(([k, n]) => `${esc(k)}: ${n}`).join(" · ")}</td><td style="font-size:12px">${(i.sem || []).length ? esc(i.sem.slice(0, 6).join(", ")) + (i.sem.length > 6 ? "…" : "") : "—"}</td></tr>`).join("")}</tbody></table></div></div>` : ""}
      </div>`);
    const f = $("#rtg-ficha"); if (!f) return;
    $("#rtg-ed", f).onclick = () => editar(gid);
    const fi = $("#rtg-file", f), drop = $("#rtg-drop", f); $("#rtg-imp", f).onclick = () => fi.click(); drop.onclick = ev => { if (ev.target === drop) fi.click(); };
    fi.onchange = () => { if (fi.files.length) preparar(gid, [...fi.files]); };
    drop.ondragover = ev => { ev.preventDefault(); drop.style.borderColor = "var(--glow)"; }; drop.ondragleave = () => { drop.style.borderColor = ""; };
    drop.ondrop = ev => { ev.preventDefault(); drop.style.borderColor = ""; preparar(gid, [...ev.dataTransfer.files]); };
    $$("[data-rtg-emp]", f).forEach(b => b.onclick = () => { $("#layer").innerHTML = ""; S.rtFT = "docs"; setTimeout(() => KT_RTC.abrir(b.dataset.rtgEmp), 50); });
    $$("[data-rtg-inc]", f).forEach(b => b.onclick = async () => { await save(Store.update("rtemp", b.dataset.rtgInc, {grupoId:gid})); toast("Empresa incluída no grupo"); renderView(); abrir(gid); }); }

  /* ---------- distribuição dos documentos pelo CNPJ ---------- */
  const RX = /(?<!\d)(\d{2})\.?(\d{3})\.?(\d{3})\/?(\d{4})-?(\d{2})(?!\d)/g;
  const cnpjsEm = t => { const out = []; let m; RX.lastIndex = 0; while ((m = RX.exec(t)) && out.length < 400) out.push(m.slice(1).join("")); return out; };
  async function textoDe(f){ const n = f.name.toLowerCase(), buf = await f.arrayBuffer();
    try{ if (/\.pdf$/.test(n)) return (await IMP.lerPDF(buf)).map(r => Array.isArray(r) ? r.join(" ") : r).join("\n").slice(0, 60000);
      if (/\.docx$/.test(n)){ const d = await IMP.lerDOCX(buf); return [...(d.linhas || []), ...(d.tabela || [])].map(r => Array.isArray(r) ? r.join(" ") : r).join("\n").slice(0, 60000); }
      if (/\.xlsx$/.test(n)) return (await IMP.lerXLSX(buf)).slice(0, 400).map(r => (r || []).join(" ")).join("\n");
      const b = buf.slice(0, 400000); try{ return new TextDecoder("utf-8", {fatal:true}).decode(b); }catch(e){ return new TextDecoder("windows-1252").decode(b); } }
    catch(e){ return ""; } }
  function mapa(M){ const C = {}, Rz = {}; M.forEach(x => { const d = dig(x.e.doc); if (d.length === 14) C[d] = x; if (d.length >= 8 && !Rz[d.slice(0, 8)]) Rz[d.slice(0, 8)] = x;
      (KT_RTFIL?.lista ? KT_RTFIL.lista(x.e) : x.e.filiais || []).forEach(fl => { const c = dig(fl.cnpj); if (c.length === 14 && !C[c]) C[c] = x; if (c.length >= 8 && !Rz[c.slice(0, 8)]) Rz[c.slice(0, 8)] = x; }); });
    return {C, Rz}; }
  function dono(lista, mp){ for (const c of lista) if (mp.C[c]) return {x:mp.C[c], c}; for (const c of lista) if (mp.Rz[c.slice(0, 8)]) return {x:mp.Rz[c.slice(0, 8)], c}; return null; }
  async function identificar(f, M, mp){ const n = f.name, t = await textoDe(f);
    if (/\.xml$/i.test(n)){ const em = (t.match(/<emit>[\s\S]*?<CNPJ>(\d{14})<\/CNPJ>/) || [])[1], de = (t.match(/<dest>[\s\S]*?<CNPJ>(\d{14})<\/CNPJ>/) || [])[1];
      const a = em && dono([em], mp); if (a) return {...a, por:"emitente da nota"}; const b = de && dono([de], mp); if (b) return {...b, por:"destinatário da nota"}; }
    if (/^﻿?\|0000\|/.test(t)){ const l = t.split(/\r?\n/, 1)[0], cs = l.split("|").map(dig).filter(s => s.length === 14), a = dono(cs, mp); if (a) return {...a, por:/\|LECD\|/.test(l) ? "ECD (registro 0000)" : /\|LECF\|/.test(l) ? "ECF (registro 0000)" : "SPED (registro 0000)"}; }
    const fn = dono(cnpjsEm(n.replace(/[_\s]/g, "")), mp); if (fn) return {...fn, por:"CNPJ no nome do arquivo"};
    const tx = dono(cnpjsEm(t), mp); if (tx) return {...tx, por:"CNPJ no conteúdo"};
    const low = (n + " " + t.slice(0, 8000)).toLowerCase();
    for (const x of M){ const ks = [x.e.fantasia, x.e.nome].filter(Boolean).map(s => String(s).toLowerCase().replace(/\b(ltda|s\.?a\.?|eireli|me|epp|grupo)\b/g, "").trim()).filter(s => s.length >= 4);
      if (ks.some(k => low.includes(k))) return {x, c:"", por:"nome da empresa"}; }
    return null; }
  async function preparar(gid, files){ const g = grupos()[gid], M = membros(gid); if (!M.length) return toast("Inclua as empresas no grupo antes de importar");
    const pg = $("#rtg-prog"), prog = t => { if (pg) pg.textContent = t; };
    const arqs = []; for (const f of files){ if (/\.zip$/i.test(f.name)){ prog(`Abrindo ${f.name}…`); const z = await IMP.unzip(await f.arrayBuffer());
        for (const k of Object.keys(z)){ if (/\/$/.test(k) || /(^|\/)(__MACOSX|\.)/.test(k)) continue; if (/\.zip$/i.test(k)) continue; arqs.push(new File([await z[k].bytes()], k.split("/").pop())); } } else arqs.push(f); }
    const mp = mapa(M), L = []; let i = 0;
    for (const f of arqs){ i++; if (i % 10 === 1) prog(`Identificando a empresa de cada arquivo… ${i}/${arqs.length}`); let r = null; try{ r = await identificar(f, M, mp); }catch(e){ console.warn(f.name, e); } L.push({f, r}); }
    prog(""); revisar(gid, L, M); }
  function revisar(gid, L, M){ const g = grupos()[gid], cont = {}; L.forEach(z => { const k = z.r ? z.r.x.id : ""; cont[k] = (cont[k] || 0) + 1; });
    const opts = sel => `<option value="">— não importar —</option>${M.map(x => `<option value="${x.id}" ${sel === x.id ? "selected" : ""}>${esc(nomeCurto(x))}</option>`).join("")}`;
    const sem = L.filter(z => !z.r).length, ordem = L.slice().sort((a, b) => (a.r ? 1 : 0) - (b.r ? 1 : 0));
    sheet(`<div class="sheet-h"><div><div class="eyebrow">${esc(g.nome)} · importação do grupo</div><h2>Conferir a distribuição dos documentos</h2></div><button type="button" class="x" data-x aria-label="Fechar">×</button></div>
      <div class="sheet-b" style="display:flex;flex-direction:column;gap:12px">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px">${M.map(x => `<div class="dd-k"><span>${esc(nomeCurto(x))}</span><b>${cont[x.id] || 0}</b></div>`).join("")}<div class="dd-k"><span>Sem empresa identificada</span><b style="color:${sem ? "var(--warn)" : "var(--ok)"}">${sem}</b></div></div>
        <p class="sub" style="margin:0;font-size:12px">${L.length} arquivo(s). Confira a empresa de cada um e corrija se precisar; os sem empresa identificada aparecem primeiro. Depois toque em "Importar": cada empresa recebe os seus documentos e os cálculos são refeitos.</p>
        ${sem ? `<label style="font-size:12.5px;display:flex;gap:6px;align-items:center;flex-direction:row">Mandar todos os sem empresa para <select id="rtg-todos" style="width:auto">${opts("")}</select></label>` : ""}
        <div class="tbl"><table><thead><tr><th>Arquivo</th><th>Identificado por</th><th>Empresa</th></tr></thead><tbody>${ordem.map(z => `<tr><td style="font-size:12px">${esc(z.f.name.slice(0, 70))}</td><td style="font-size:11.5px">${z.r ? esc(z.r.por) + (z.r.c ? `<div class="sub" style="margin:0;font-size:11px">${esc(fmtCnpj(z.r.c))}</div>` : "") : `<span style="color:var(--warn)">não identificado</span>`}</td><td><select data-rtg-arq="${L.indexOf(z)}" ${z.r ? "" : 'data-rtg-sem="1"'}>${opts(z.r ? z.r.x.id : "")}</select></td></tr>`).join("")}</tbody></table></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" id="rtg-go" ${ed()}>Importar nos cadastros das empresas</button><button type="button" class="btn" id="rtg-volta">Voltar ao grupo</button></div><p id="rtg-prog2" class="sub" style="margin:0;font-size:12px"></p></div>`);
    const tdos = $("#rtg-todos"); if (tdos) tdos.onchange = () => $$("[data-rtg-sem]").forEach(s => s.value = tdos.value);
    $("#rtg-volta").onclick = () => abrir(gid);
    $("#rtg-go").onclick = async () => { const bt = $("#rtg-go"), pg = $("#rtg-prog2"), por = {}; $$("[data-rtg-arq]").forEach(s => { if (s.value) (por[s.value] = por[s.value] || []).push(L[+s.dataset.rtgArq].f); });
      const ids = Object.keys(por); if (!ids.length) return toast("Nenhum arquivo com empresa escolhida"); bt.disabled = true; const dist = {};
      try{ for (const id of ids){ const x = KT_RTC.empresas().find(y => y.id === id); if (!x) continue; const nm = nomeCurto(x);
          const r = await KT_RTDOC.processar(por[id], x, t => { pg.textContent = `${nm}: ${t}`; }); pg.textContent = `${nm}: gravando…`;
          await save(Store.update("rtemp", id, r.patch)); dist[nm] = por[id].length; }
        const semN = L.filter((z, i) => !$(`[data-rtg-arq="${i}"]`)?.value).map(z => z.f.name), G = {...grupos()};
        G[gid] = {...G[gid], imp:[...(G[gid].imp || []), {em:hoje(), por:Store.me?.email || "", n:L.length - semN.length, dist, sem:semN.slice(0, 40)}].slice(-30)}; await salvarCfg({grupos:G});
        toast(`Documentos do grupo importados em ${ids.length} empresa(s)`); renderView(); abrir(gid); }
      catch(e){ console.error(e); bt.disabled = false; toast(e.message || "Não foi possível importar", 6000); } }; }

  /* ---------- grupo de exemplo fictício: Grupo Ferrum (nome inventado, para não confundir com grupos reais da base) ---------- */
  const DOCF = (n, ano) => [["xml_vendas", "XML de notas fiscais"], ["xml_compras", "XML de notas fiscais"], ["efd_icms", "EFD ICMS/IPI"], ["efd_contrib", "EFD Contribuições"], ["ecd", "ECD (SPED Contábil)"], ["ecf", "ECF"], ["contrato_social", "Contrato social"], ["fornecedores", "Lista de fornecedores"]]
    .map(([c, t]) => ({nome:`EXEMPLO_${n}_${c}`, cat:c, tipo:t, rel:/xml|efd|ecf/.test(c) ? "essencial" : "importante", resumo:"fictício", em:ano}));
  const EXG = "gr-ex-ferrum";
  const EXEMP = () => [
    {id:"ex-grp-ferrum-1", nome:"EXEMPLO Ferrum Reciclagem de Metais S.A.", fantasia:"EXEMPLO Ferrum Metais", doc:"00.000.201/0001-00", uf:"SP", municipio:"SAO PAULO", cnae:"24.21-1-00", regime:"Lucro real", receita:"180", ebitda:"18", funcionarios:"240",
      p:{seg:"ind", zfmModo:"nao"}, com:{etapa:"descoberta", criado:"2026-12-09"}, exemplo:true, ref:false, grupoId:EXG, docs:DOCF("FERRUM_METAIS", "2026-12-09"),
      filiais:[{id:"f-ferrum-1", nome:"Pátio de sucata e prensagem", cnpj:"00.000.201/0002-00", uf:"MG", municipio:"CONTAGEM", tipo:"Depósito", share:25, seg:"ind", icms:"12", benef:"", obs:"Compra e prepara sucata ferrosa (fictício)."}]},
    {id:"ex-grp-ferrum-2", nome:"EXEMPLO Ferrum Cobre e Alumínio Ltda.", fantasia:"EXEMPLO Ferrum Não Ferrosos", doc:"00.000.202/0001-00", uf:"SP", municipio:"GUARULHOS", cnae:"24.41-5-02", regime:"Lucro real", receita:"60", ebitda:"5", funcionarios:"70",
      p:{seg:"ind", zfmModo:"nao"}, com:{etapa:"descoberta", criado:"2026-12-09"}, exemplo:true, ref:false, grupoId:EXG, docs:DOCF("FERRUM_NAO_FERROSOS", "2026-12-09")}];
  function exemploGrupo(){ if (Store.me?.canWrite === false) return; const c = doc(), G = {...grupos()}, tarefas = [];
    /* versão anterior criava "Grupo GDRW" como exemplo com empresas reais: vira grupo real (sem marca de exemplo nem texto fictício) */
    if (G["gr-gdrw"] && G["gr-gdrw"].exemplo){ G["gr-gdrw"] = {...G["gr-gdrw"], nome:"Grupo GDRW / Infiniti", exemplo:false, obs:""}; }
    if (!c.grupoExemplo && !G[EXG]){ G[EXG] = {nome:"Grupo Ferrum (exemplo)", raiz:"00000201", exemplo:true, obs:"Grupo fictício para treinar a equipe: reciclagem de metais (ferro, alumínio e cobre), compra sucata e vende barras. Não é cliente; os documentos são de exemplo.", criado:hoje(), criadoPor:Store.me?.email || ""};
      EXEMP().forEach(o => { if (!(S.rtemp || []).some(z => z.id === o.id)){ const {id, ...r} = o; tarefas.push(save(Store.set("rtemp", id, r))); } }); }
    if (JSON.stringify(G) === JSON.stringify(grupos()) && c.grupoExemplo) return;
    Promise.all(tarefas).then(() => salvarCfg({grupos:G, grupoExemplo:c.grupoExemplo || hoje()})).then(() => { if (S.view === "reforma") renderView(); }).catch(e => console.warn("grupo exemplo", e)); }
  function incluirExemplo(){ const G = {...grupos()}; delete G[EXG]; return salvarCfg({grupos:G, grupoExemplo:""}).then(exemploGrupo); }
  let tent = 0; const esperar = () => { tent++; if (S.config && S.config[CF] && Array.isArray(S.rtemp) && Store.me) return exemploGrupo(); if (tent < 40) setTimeout(esperar, 1500); }; setTimeout(esperar, 2500);

  window.KT_RTGRP = {incluirExemplo, grupos, grupoDe, membros, card, bindCard, abrir, editar};
})();
