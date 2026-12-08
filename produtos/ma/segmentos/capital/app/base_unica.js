/* Base única do M&A: todos os sócios trabalham no mesmo espaço online.
   - indicador fixo: "Online · base …" no sistema publicado; aviso vermelho no teste local (dados só no aparelho)
   - tela do administrador: lista os espaços (bases) existentes, procura uma empresa em todos,
     define a base única, traz os dados das outras bases para ela (com backup antes; nada é apagado)
     e vincula os usuários à base única. */
(function(){
  const esc2 = t => typeof esc === "function" ? esc(t) : String(t == null ? "" : t);
  const norm = t => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
  const dig = t => String(t || "").replace(/\D/g, "");

  /* ---------- teste local: aviso fixo ---------- */
  function avisoLocal(){
    if (window.KT_AUTH || document.querySelector("#kt-local-aviso")) return;
    const d = document.createElement("div"); d.id = "kt-local-aviso";
    d.style.cssText = "position:sticky;top:0;z-index:40;background:#B71C1C;color:#fff;font-size:12.5px;line-height:1.35;padding:6px 12px;text-align:center";
    d.innerHTML = `<b>Teste local</b> · os dados ficam só neste aparelho e não aparecem para os outros sócios. Para a base online use <b>kinseytec-ma.web.app</b>.`;
    document.body.prepend(d);
  }
  setTimeout(avisoLocal, 400);

  /* ---------- sistema publicado ---------- */
  let ligado = false;
  function ligar(){
    const F = window.KT_FB; if (ligado || !F || !F.me || !F.cliChip) return false; ligado = true;
    const chip0 = F.cliChip.bind(F);
    F.cliChip = function(){ chip0(); const b = document.querySelector("#kt-cliente"); if (!b) return;
      const nome = ((S.config && S.config.cliente) || {}).nome || "", admin = F.me.role === "admin";
      b.innerHTML = `<span style="color:#00E676">●</span> Online${nome ? " · base " + esc2(nome) : ""}${admin ? " ▾" : ""}`;
      b.title = "Base online compartilhada por todos os sócios" + (F.unica ? " (base única)" : "") + (admin ? " · toque para ver as bases" : "");
      b.style.color = ""; b.style.borderColor = "rgba(0,230,118,.45)"; };
    const cli0 = F.openClientes.bind(F);
    F.openClientes = () => tela(cli0);
    F.cliChip();
    if (F.me.role === "admin") setTimeout(() => verificar(), 2500);
    return true;
  }
  { let n = 0; const t = setInterval(() => { if (ligar() || ++n > 60) clearInterval(t); }, 500); }

  const COLS = () => [...((window.KT_FB && KT_FB.SCOPED) || ["suppliers", "evidences", "contracts", "pareceres", "operacoes", "prospects", "presenca", "ativos"]), "ddbal"];
  const CFGS = () => [...((window.KT_FB && KT_FB.CFGS) || []), "exclusoes", "unificacoes"];
  const db = () => KT_AUTH.db;

  async function carregar(){
    const C = (await db().collection("clientes").get()).docs.map(d => ({id:d.id, ...d.data()}));
    for (const c of C){ try{ c.emp = (await db().collection("suppliers").where("clienteId", "==", c.id).get()).docs.map(d => ({id:d.id, nome:d.data().nome || "", doc:d.data().doc || "", nivel:d.data().nivel || ""})); }catch(e){ c.emp = []; } }
    let U = []; try{ U = (await db().collection("users").get()).docs.map(d => ({uid:d.id, ...d.data()})); }catch(e){}
    let I = []; try{ I = (await db().collection("invites").get()).docs.map(d => ({id:d.id, ...d.data()})); }catch(e){}
    C.sort((a, b) => (b.unica ? 1 : 0) - (a.unica ? 1 : 0) || b.emp.length - a.emp.length);
    return {C, U, I};
  }

  /* aviso ao administrador quando há mais de uma base com empresas ou usuários fora da base única */
  async function verificar(){
    try{ const {C, U} = await carregar(), com = C.filter(c => c.emp.length && !c.unificadoPara), un = C.find(c => c.unica);
      const fora = un ? U.filter(u => ["editor", "colaborador"].includes(u.role) && (u.clienteId || "") !== un.id).length : 0;
      if (!un && com.length > 1 || (un && com.some(c => c.id !== un.id)) || fora){
        const m = document.createElement("div"); m.className = "banner"; m.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:90px;z-index:60;max-width:560px;width:calc(100% - 32px);display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;font-size:13px";
        m.innerHTML = `<span>${un ? "" : `Há <b>${com.length}</b> bases com empresas. `}${un && com.some(c => c.id !== un.id) ? "Há empresas fora da base única. " : ""}${fora ? `<b>${fora}</b> usuário(s) fora da base única. ` : ""}Unifique para todos verem os mesmos dados.</span><span style="display:flex;gap:6px"><button type="button" class="btn sm primary" data-a>Ver bases</button><button type="button" class="btn sm ghost" data-f>Depois</button></span>`;
        document.body.appendChild(m); m.querySelector("[data-a]").onclick = () => { m.remove(); tela(); }; m.querySelector("[data-f]").onclick = () => m.remove(); } }catch(e){}
  }

  async function tela(antigo){
    const F = window.KT_FB; if (!F || F.me.role !== "admin"){ toast("Só o administrador vê as bases."); return; }
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">Administração</div><h2>Bases online</h2></div><button type="button" class="x" data-x aria-label="Fechar">×</button></div>
      <div class="sheet-b" id="bu-b" style="display:flex;flex-direction:column;gap:12px"><div class="banner">Carregando as bases…</div></div>`);
    let D; try{ D = await carregar(); }catch(e){ $("#bu-b").innerHTML = `<div class="banner">Não foi possível ler as bases: ${esc2(e.message || e)}</div>`; return; }
    const {C, U, I} = D, un = C.find(c => c.unica), sug = C.slice().sort((a, b) => b.emp.length - a.emp.length)[0];
    const usr = id => U.filter(u => ["editor", "colaborador"].includes(u.role) && (u.clienteId || "") === id).length;
    const fora = un ? U.filter(u => ["editor", "colaborador"].includes(u.role) && (u.clienteId || "") !== un.id) : [];
    const foraI = un ? I.filter(i => ["editor", "colaborador"].includes(i.role) && (i.clienteId || "") !== un.id) : [];
    const b = $("#bu-b");
    b.innerHTML = `<p class="sub" style="margin:0">Todos os sócios devem trabalhar na mesma base online. ${un ? `Base única: <b>${esc2(un.nome || un.id)}</b>.` : `Escolha a base única${sug ? ` (sugestão: <b>${esc2(sug.nome || sug.id)}</b>, a que tem mais empresas)` : ""}.`} Trazer outra base para a base única não apaga nada: antes o sistema baixa um backup.</p>
      <input type="search" id="bu-q" placeholder="Procurar empresa em todas as bases (nome ou CNPJ)" autocomplete="off" style="height:46px;border-radius:12px;border:1px solid var(--line-2);background:rgba(1,31,75,.6);color:var(--fog);padding:0 14px;font:inherit;font-size:15px">
      <div id="bu-r"></div>
      ${C.map(c => `<div class="card" style="padding:12px;display:flex;flex-direction:column;gap:8px;${c.unica ? "border-color:#00E676" : ""}">
        <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><div><b>${esc2(c.nome || "sem nome")}</b> ${c.unica ? `<span class="pill" style="background:rgba(0,230,118,.18);color:#00E676;font-size:11px">base única</span>` : ""}${c.id === F.cid ? ` <span class="pill r-pend" style="font-size:11px">aberta agora</span>` : ""}${c.unificadoPara ? ` <span class="pill" style="font-size:11px">já unificada</span>` : ""}
          <div class="sub" style="margin:2px 0 0;font-size:12px">${c.emp.length} empresa(s) · ${usr(c.id)} usuário(s) · código ${esc2(c.id)}</div></div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:flex-start">${!c.unica ? `<button type="button" class="btn sm" data-uni="${c.id}">Definir como base única</button>` : ""}${un && !c.unica && c.emp.length ? `<button type="button" class="btn sm primary" data-tra="${c.id}">Trazer para a base única</button>` : ""}</div></div>
        ${c.emp.length ? `<details><summary class="sub" style="cursor:pointer;font-size:12px">ver empresas</summary><div style="font-size:12px;max-height:160px;overflow:auto;margin-top:4px">${c.emp.slice().sort((x, y) => x.nome.localeCompare(y.nome, "pt")).map(e => esc2(e.nome) + (e.doc ? ` <span class="sub">${esc2(e.doc)}</span>` : "")).join("<br>")}</div></details>` : ""}</div>`).join("")}
      ${un && (fora.length || foraI.length) ? `<div class="banner" style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center"><span><b>${fora.length}</b> usuário(s) e <b>${foraI.length}</b> convite(s) ligados a outra base.</span><button type="button" class="btn sm primary" id="bu-us">Vincular todos à base única</button></div>` : ""}
      ${antigo ? `<button type="button" class="btn sm ghost" id="bu-old" style="align-self:flex-start">Cadastro de clientes</button>` : ""}`;
    const q = $("#bu-q"), r = $("#bu-r");
    q.oninput = () => { const t = norm(q.value), d = dig(q.value); if (t.length < 2){ r.innerHTML = ""; return; }
      const H = []; C.forEach(c => c.emp.forEach(e => { if (norm(e.nome).includes(t) || (d.length >= 4 && dig(e.doc).includes(d))) H.push([e, c]); }));
      r.innerHTML = H.length ? `<div class="tbl"><table><tbody>${H.slice(0, 40).map(([e, c]) => `<tr><td><b>${esc2(e.nome)}</b>${e.doc ? `<div class="sub" style="margin:0;font-size:11px">${esc2(e.doc)}</div>` : ""}</td><td>base <b>${esc2(c.nome || c.id)}</b>${c.unica ? " (única)" : ""}</td></tr>`).join("")}</tbody></table></div>` : `<p class="sub" style="margin:0">Não encontrada em nenhuma base online.</p>`; };
    $$("[data-uni]", b).forEach(x => x.onclick = () => { const c = C.find(y => y.id === x.dataset.uni);
      confirmBox(`Definir "${c.nome || c.id}" como a base única? Todos os administradores passam a entrar nela.`, "Definir", async () => {
        try{ const bt = db().batch(); C.forEach(y => bt.set(db().collection("clientes").doc(y.id), {unica: y.id === c.id}, {merge:true})); await bt.commit();
          try{ localStorage.setItem("kt-cli", c.id); localStorage.setItem("kt-cli-nome", c.nome || ""); }catch(e){}
          toast("Base única definida"); setTimeout(() => location.reload(), 800); }catch(e){ toast("Não foi possível: " + (e.message || e)); } }); });
    $$("[data-tra]", b).forEach(x => x.onclick = () => { const c = C.find(y => y.id === x.dataset.tra);
      confirmBox(`Trazer as ${c.emp.length} empresa(s) da base "${c.nome || c.id}", com documentos e análises, para a base única "${un.nome || un.id}"? Antes o sistema baixa um backup. Nada é apagado.`, "Trazer", async () => {
        x.disabled = true; x.textContent = "Trazendo…";
        try{ const n = await trazer(c, un); close(); toast(`${n} registro(s) trazido(s) para a base única`); setTimeout(() => location.reload(), 1200); }
        catch(e){ x.disabled = false; x.textContent = "Trazer para a base única"; toast("Não concluído: " + (e.message || e)); } }); });
    const bu = $("#bu-us"); if (bu) bu.onclick = () => confirmBox(`Vincular ${fora.length} usuário(s) e ${foraI.length} convite(s) à base única "${un.nome || un.id}"?`, "Vincular", async () => {
      try{ const bt = db().batch(); fora.forEach(u => bt.update(db().collection("users").doc(u.uid), {clienteId: un.id})); foraI.forEach(i => bt.update(db().collection("invites").doc(i.id), {clienteId: un.id})); await bt.commit();
        toast("Usuários vinculados à base única"); close(); }catch(e){ toast("Não foi possível: " + (e.message || e)); } });
    const bo = $("#bu-old"); if (bo) bo.onclick = () => { close(); antigo(); };
  }

  /* traz tudo de uma base para a base única: backup, troca do clienteId (nada é apagado), cópia das configurações que faltam */
  async function trazer(c, un){
    const bk = {exportadoEm: new Date().toISOString(), origem: {id: c.id, nome: c.nome || ""}, destino: {id: un.id, nome: un.nome || ""}, dados: {}}, refs = [];
    for (const col of COLS()){ const q = await db().collection(col).where("clienteId", "==", c.id).get(); bk.dados[col] = q.docs.map(d => ({id: d.id, ...d.data()})); q.docs.forEach(d => refs.push(d.ref)); }
    const cfg = []; for (const id of CFGS()){ const d = await db().collection("config").doc(id + "__" + c.id).get().catch(() => null); if (d && d.exists){ (bk.dados.config ||= []).push({id: d.id, ...d.data()}); cfg.push([id, d.data()]); } }
    { const a = document.createElement("a"), bl = new Blob([JSON.stringify(bk)], {type: "application/json"}); a.href = URL.createObjectURL(bl);
      a.download = `backup_base_${norm(c.nome || c.id).replace(/[^a-z0-9]+/g, "_").slice(0, 30)}_${new Date().toISOString().slice(0, 10)}.json`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800); }
    for (let i = 0; i < refs.length; i += 400){ const bt = db().batch(); refs.slice(i, i + 400).forEach(rf => bt.update(rf, {clienteId: un.id})); await bt.commit(); }
    for (const [id, data] of cfg){ const alvo = db().collection("config").doc(id + "__" + un.id), a = await alvo.get();
      if (!a.exists) await alvo.set({...data, clienteId: un.id}); else if (Array.isArray(data.itens) && Array.isArray(a.data().itens)) await alvo.set({itens: [...a.data().itens, ...data.itens].slice(0, 500)}, {merge: true}); }
    const reg = {em: new Date().toISOString(), de: c.nome || c.id, deId: c.id, registros: refs.length, empresas: c.emp.length, por: KT_FB.me.email};
    await db().collection("clientes").doc(c.id).set({unificadoPara: un.id, unificadoEm: reg.em, unificadoPor: reg.por}, {merge: true});
    try{ const lg = db().collection("config").doc("unificacoes__" + un.id), a = await lg.get(); await lg.set({clienteId: un.id, itens: [reg, ...((a.exists && a.data().itens) || [])].slice(0, 200)}); }catch(e){}
    return refs.length;
  }
  window.KT_BASE = {tela, trazer, carregar};
})();
