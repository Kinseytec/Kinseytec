/* Base inicial · Clientes e exemplos: os 5 casos de exemplo ficam na base para o consultor aprender o sistema; qualquer um deles
   (ou o cliente) pode ser excluído da base. Excluir um CLIENTE só um sócio pode, com confirmação do nome e motivo, e tudo fica
   registrado na trilha de auditoria (quem, quando, o quê, por quê).
   - Sistema publicado (Firebase): a exclusão é feita pela função excluirClienteESG no servidor, que confere se quem pede é sócio
     (sócios da Kinsey BR ou e-mail na lista de sócios), guarda um backup completo do cliente no Storage antes de apagar e grava
     a auditoria; as regras do banco não deixam ninguém apagar um cliente direto do navegador.
   - Modo de teste (local): sem login, o sócio se identifica com o PIN cadastrado na lista de sócios deste navegador. */
(() => {
  if (typeof ESGC === "undefined" || !ESGC) return;
  const B = ESGC.FLAGS.find(f => f[0] === "base"); if (B && !B[3].includes("clientes")) B[3].push("clientes");
  const LS = {get: (k, d) => { try{ const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); }catch(e){ return d; } }, set: (k, v) => { try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }};
  const K_AUD = "kt-esg-auditoria", K_OC = "kt-esg-exemplos-excluidos", K_SOC = "kt-esg-socios", K_SEM = "kt-esg-base-vazia";
  const fb = () => !!(Store.db && window.KT_FB && KT_FB.me);
  const fn = nome => firebase.app().functions("southamerica-east1").httpsCallable(nome, {timeout: 300000});
  const casos = () => window.ESG_CASOS || [];
  const norm = s => String(s || "").trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ");
  async function hash(t){ try{ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("kt-socio|" + t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); }catch(e){ return "x" + [...String(t)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7).toString(16); } }

  /* depois de excluir tudo no modo de teste, a base não volta a ser semeada sozinha com o exemplo padrão */
  if (typeof seedLocal === "function"){ const orig = seedLocal; seedLocal = function(){ if (LS.get(K_SEM, false)) return; return orig.apply(this, arguments); }; }

  /* ---------- trilha de auditoria ---------- */
  const audLocal = () => LS.get(K_AUD, []);
  function registraLocal(ev){ const L = audLocal(); L.unshift({em: nowISO(), ...ev}); LS.set(K_AUD, L.slice(0, 500)); }
  async function auditoria(){ if (!fb()) return audLocal();
    try{ const q = await Store.db.collection("auditoria").orderBy("em", "desc").limit(60).get(); return q.docs.map(d => d.data()); }catch(e){ return [{em: "", acao: "erro", detalhe: "Sem acesso à trilha de auditoria (só administradores)."}]; } }

  /* ---------- sócios ---------- */
  const sociosLocal = () => LS.get(K_SOC, []);
  async function sociosFb(){ try{ return (await Store.db.collection("socios").get()).docs.map(d => ({email: d.id, ...d.data()})).filter(s => s.ativo !== false); }catch(e){ return null; } }
  const superAdm = () => fb() && typeof KT_ADMINS !== "undefined" && KT_ADMINS.includes(String(KT_FB.me.email || "").toLowerCase());

  /* ---------- exemplos ---------- */
  const excluidos = () => LS.get(K_OC, []);
  const atualLocal = () => (S.config.demo_caso || {}).id || "";
  async function criarExemplosFb(bt){
    const L = casos(); if (!L.length) return; bt.disabled = true; const enc = KT_FB.enc, db = Store.db, CF = KT_FB.CFGS || []; let n = 0;
    for (const c of L){ const cid = "exemplo_" + c.id; bt.textContent = `Criando ${++n}/${L.length}…`;
      await db.collection("clientes").doc(cid).set({...(c.cliente || {}), nome: c.nome, exemplo: true, caso: c.id, criadoEm: nowISO(), criadoPor: KT_FB.me.email}, {merge: true});
      for (let i = 0; i < c.suppliers.length; i += 300){ const b = db.batch(); c.suppliers.slice(i, i + 300).forEach(([id, s]) => b.set(db.collection("suppliers").doc(cid + "_" + id), enc({...s, clienteId: cid}))); await b.commit(); }
      const b = db.batch(); Object.entries(c.config || {}).forEach(([k, v]) => { if (CF.includes(k)) b.set(db.collection("config").doc(k + "__" + cid), enc(v)); }); await b.commit();
      await db.collection("auditoria").add({em: nowISO(), acao: "exemplo_criado", cid, cliente: c.nome, por: KT_FB.me.email}).catch(() => {}); }
    toast("Os 5 exemplos estão na base: escolha um em Usuários › Cliente atual"); setTimeout(() => location.reload(), 900); }

  function carregarLocal(c){ if (window.KT_CASOS) KT_CASOS.carregar(c); }
  function excluirExemploLocal(c){
    if (!confirm(`Excluir o exemplo "${c.nome}" da base deste navegador? A exclusão fica registrada e você pode restaurar os exemplos depois.`)) return;
    LS.set(K_OC, [...new Set([...excluidos(), c.id])]); registraLocal({acao: "exemplo_excluido", cliente: c.nome, por: "modo de teste"});
    if (atualLocal() === c.id){ const L = {}; COLS.forEach(k => L[k] = {}); Store.local = L; Store.saveLocal(); toast("Exemplo excluído"); setTimeout(() => location.reload(), 300); return; }
    toast("Exemplo excluído da base"); ESGC.render(); }
  function restaurarLocal(){ LS.set(K_OC, []); LS.set(K_SEM, false); registraLocal({acao: "exemplos_restaurados", por: "modo de teste"}); toast("Exemplos restaurados"); ESGC.render(); }

  /* ---------- exclusão do cliente (só sócios) ---------- */
  function janela(cli, onOk, socios){
    const o = document.createElement("div"); o.className = "kc-ov";
    o.innerHTML = `<div class="kc-m" role="dialog" aria-modal="true" aria-labelledby="kc-t"><h3 id="kc-t">Excluir da base: ${esc(cli.nome)}</h3>
      <p class="sub" style="margin:0">${cli.exemplo ? "Exemplo fictício." : "<b>Cliente real.</b> Só um sócio pode excluir."} Todos os dados deste ${cli.exemplo ? "exemplo" : "cliente"} (empresas, respostas, documentos, balancetes, relatórios e configurações) saem da base. ${fb() ? "Antes de apagar, o servidor guarda um backup completo, e a exclusão fica registrada na trilha de auditoria." : "A exclusão fica registrada na trilha de auditoria deste navegador."}</p>
      ${socios ? `<div class="fld"><label for="kc-s">Sócio responsável</label><select id="kc-s">${socios.map((s, i) => `<option value="${i}">${esc(s.nome)}</option>`).join("")}</select></div>
        <div class="fld"><label for="kc-p">PIN do sócio</label><input id="kc-p" type="password" inputmode="numeric" autocomplete="off"></div>` : ""}
      <div class="fld"><label for="kc-n">Para confirmar, digite o nome: <b>${esc(cli.nome)}</b></label><input id="kc-n" autocomplete="off"></div>
      <div class="fld"><label for="kc-mo">Motivo da exclusão (obrigatório)</label><textarea id="kc-mo" rows="2" placeholder="Ex.: contrato encerrado e dados devolvidos ao cliente"></textarea></div>
      <p class="kc-err" id="kc-e" hidden></p>
      <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap"><button type="button" class="btn sm ghost" data-x>Cancelar</button><button type="button" class="btn sm kc-del" id="kc-ok">Excluir definitivamente</button></div></div>`;
    document.body.appendChild(o); const fecha = () => o.remove(), err = t => { const e = o.querySelector("#kc-e"); e.textContent = t; e.hidden = false; };
    o.querySelector("[data-x]").onclick = fecha; o.onclick = e => { if (e.target === o) fecha(); }; o.querySelector("#kc-n").focus();
    o.querySelector("#kc-ok").onclick = async ev => { const nome = o.querySelector("#kc-n").value, motivo = o.querySelector("#kc-mo").value.trim();
      if (norm(nome) !== norm(cli.nome)) return err("O nome digitado não confere."); if (motivo.length < 8) return err("Descreva o motivo (mínimo de 8 caracteres).");
      let socio = null; if (socios){ socio = socios[+o.querySelector("#kc-s").value]; if (!socio || await hash(o.querySelector("#kc-p").value) !== socio.pin) return err("PIN do sócio incorreto."); }
      const b = ev.target; b.disabled = true; b.textContent = "Excluindo…"; try{ await onOk({nome, motivo, socio}); fecha(); }catch(e){ b.disabled = false; b.textContent = "Excluir definitivamente"; err(e.message || String(e)); } }; }

  function excluirClienteLocal(){
    const cad = ESGC.cfg().cad || {}, nome = (S.config.cliente || {}).nome || cad.nome || "", socios = sociosLocal();
    if (!nome && !S.suppliers.length){ toast("A base deste navegador já está vazia."); return; }
    if (!socios.length){ toast("Cadastre ao menos um sócio (com PIN) antes de excluir o cliente."); return; }
    janela({nome: nome || "cliente atual", exemplo: false}, async ({motivo, socio}) => {
      registraLocal({acao: "cliente_excluido", cliente: nome || "cliente atual", motivo, por: `${socio.nome} (sócio)`, itens: S.suppliers.length});
      const L = {}; COLS.forEach(k => L[k] = {}); Store.local = L; Store.saveLocal(); LS.set(K_SEM, true); toast("Cliente excluído da base e registrado na auditoria"); setTimeout(() => location.reload(), 500); }, socios); }

  function excluirFb(cli){
    janela(cli, async ({nome, motivo}) => { const r = await fn("excluirClienteESG")({cid: cli.id, confirmacao: nome, motivo}).catch(e => { throw new Error(e.message || "Falha na exclusão"); });
      toast(`Excluído: ${r.data.removidos} registro(s). Backup guardado e exclusão registrada.`);
      if (cli.id === KT_FB.cid){ try{ localStorage.removeItem("kt-cli"); }catch(e){} } setTimeout(() => location.reload(), 900); }, null); }

  /* ---------- tela ---------- */
  const ACAO = {cliente_excluido: "Cliente excluído", exemplo_excluido: "Exemplo excluído", exemplos_restaurados: "Exemplos restaurados", exemplo_criado: "Exemplo criado", socio_incluido: "Sócio incluído", socio_removido: "Sócio removido", exclusao_negada: "Tentativa de exclusão negada", erro: "Aviso"};
  const tabAud = L => L.length ? `<div style="overflow:auto"><table class="tbl kc-aud"><thead><tr><th>Quando</th><th>Ação</th><th>Cliente</th><th>Quem</th><th>Motivo</th></tr></thead><tbody>${L.map(a => `<tr class="${/negada/.test(a.acao) ? "neg" : ""}"><td class="mono">${a.em ? new Date(a.em).toLocaleString("pt-BR") : ""}</td><td>${esc(ACAO[a.acao] || a.acao)}</td><td>${esc(a.cliente || a.detalhe || "")}${a.removidos != null ? `<small> · ${a.removidos} registro(s)</small>` : a.itens != null ? `<small> · ${a.itens} empresa(s)</small>` : ""}</td><td>${esc(a.por || "")}</td><td>${esc(a.motivo || "")}${a.backup ? `<small> · backup: ${esc(a.backup)}</small>` : ""}</td></tr>`).join("")}</tbody></table></div>` : `<p class="sub" style="margin:0">Nenhuma exclusão registrada.</p>`;

  async function render(h){
    h.innerHTML = `<p class="sub">Carregando…</p>`;
    const aud = await auditoria(); let html = "";
    if (fb()){ const C = KT_FB.clientes || [], ex = C.filter(c => c.exemplo), reais = C.filter(c => !c.exemplo), soc = await sociosFb(), eu = String(KT_FB.me.email || "").toLowerCase(), souSocio = superAdm() || (soc || []).some(s => s.email === eu);
      const linhaC = c => `<div class="kc-c ${c.id === KT_FB.cid ? "on" : ""}"><b>${esc(c.nome || c.id)}</b>${c.exemplo ? `<span class="pill">exemplo</span>` : ""}${c.id === KT_FB.cid ? `<span class="pill" style="color:#3DDC97;border-color:#3DDC97">aberto</span>` : `<button type="button" class="btn sm ghost" data-kcab="${c.id}">Abrir</button>`}
        ${c.exemplo || souSocio ? `<button type="button" class="btn sm kc-del" data-kcx="${c.id}">Excluir da base</button>` : `<span class="sub" style="margin:0;font-size:11.5px">só sócios excluem</span>`}</div>`;
      html = ESGC.card("Exemplos na base", `${ex.length ? ex.map(linhaC).join("") : `<p class="sub" style="margin:0">Os 5 casos de exemplo ainda não estão na base publicada.</p>${casos().length ? `<div><button type="button" class="btn sm primary" id="kc-criar">Colocar os 5 exemplos na base</button></div>` : ""}`}`,
          "Empresas fictícias (marcadas EXEMPLO) para o consultor conhecer o sistema de ponta a ponta. Qualquer administrador pode excluir um exemplo; a exclusão fica registrada.")
        + ESGC.card("Clientes", reais.length ? reais.map(linhaC).join("") : `<p class="sub" style="margin:0">Nenhum cliente cadastrado.</p>`,
          souSocio ? "Você é sócio: pode excluir clientes. O servidor guarda um backup completo antes de apagar e registra quem, quando e por quê." : "Excluir um cliente da base é exclusivo dos sócios. O pedido de quem não é sócio é recusado pelo servidor e também fica registrado.")
        + (superAdm() ? ESGC.card("Sócios autorizados a excluir clientes", `${(soc || []).map(s => `<div class="kc-c"><b>${esc(s.nome || s.email)}</b><span class="mono" style="font-size:12px">${esc(s.email)}</span><button type="button" class="btn sm ghost" data-kcsr="${esc(s.email)}">Remover</button></div>`).join("") || `<p class="sub" style="margin:0">Só os sócios fundadores da Kinsey BR.</p>`}
          <div class="form" style="grid-template-columns:repeat(auto-fit,minmax(180px,1fr))"><div class="fld"><label for="kc-sn">Nome</label><input id="kc-sn"></div><div class="fld"><label for="kc-se">E-mail de acesso</label><input id="kc-se" type="email"></div><div class="fld" style="align-self:end"><button type="button" class="btn sm primary" id="kc-sa">Incluir sócio</button></div></div>`, "Só os sócios fundadores alteram esta lista; cada mudança fica registrada.") : "");
    } else { const oc = excluidos(), L = casos().filter(c => !oc.includes(c.id)), a = atualLocal(), soc = sociosLocal(), cad = ESGC.cfg().cad || {}, nome = (S.config.cliente || {}).nome || cad.nome || "";
      html = (casos().length ? ESGC.card(`Exemplos na base (${L.length} de ${casos().length})`, `<div class="kc-g">${L.map(c => `<div class="kc-c ${c.id === a ? "on" : ""}"><b>${esc(c.nome)}</b><small class="sub" style="margin:0">${esc(c.resumo || "")}</small><div class="kc-b">${c.id === a ? `<span class="pill" style="color:#3DDC97;border-color:#3DDC97">aberto</span>` : `<button type="button" class="btn sm ghost" data-kcl="${c.id}">Abrir</button>`}<button type="button" class="btn sm kc-del" data-kce="${c.id}">Excluir da base</button></div></div>`).join("")}</div>
          ${oc.length ? `<div><button type="button" class="btn sm ghost" id="kc-rest">Restaurar os exemplos excluídos (${oc.length})</button></div>` : ""}`, "Cinco empresas fictícias para o consultor conhecer o sistema. Excluir um exemplo o tira da lista; a exclusão fica registrada e pode ser desfeita.") : "")
        + ESGC.card("Cliente desta base", `<div class="kc-c"><b>${esc(nome || (a ? "(exemplo aberto)" : "Base de demonstração"))}</b><span class="sub" style="margin:0;font-size:12px">${S.suppliers.length} empresa(s) na base</span><button type="button" class="btn sm kc-del" id="kc-xl">Excluir da base</button></div>`,
          "Excluir o cliente é exclusivo dos sócios: escolha o sócio, digite o PIN, o nome do cliente e o motivo. No sistema publicado, a conferência é feita pelo login no servidor.")
        + ESGC.card("Sócios (modo de teste)", `${soc.map((s, i) => `<div class="kc-c"><b>${esc(s.nome)}</b><span class="sub" style="margin:0;font-size:12px">desde ${new Date(s.em).toLocaleDateString("pt-BR")}</span><button type="button" class="btn sm ghost" data-kcsl="${i}">Remover</button></div>`).join("") || `<p class="sub" style="margin:0">Nenhum sócio cadastrado neste navegador.</p>`}
          <div class="form" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr))"><div class="fld"><label for="kc-sn">Nome do sócio</label><input id="kc-sn"></div><div class="fld"><label for="kc-sp">PIN (4 a 8 dígitos)</label><input id="kc-sp" type="password" inputmode="numeric" autocomplete="new-password"></div>${soc.length ? `<div class="fld"><label for="kc-sq">PIN de um sócio atual</label><input id="kc-sq" type="password" inputmode="numeric" autocomplete="off"></div>` : ""}<div class="fld" style="align-self:end"><button type="button" class="btn sm primary" id="kc-sa">Incluir sócio</button></div></div>`,
          soc.length ? "Para incluir ou remover um sócio, confirme com o PIN de um sócio já cadastrado." : "O primeiro sócio se cadastra livremente; os próximos precisam do PIN de um sócio atual."); }
    h.innerHTML = html + ESGC.card("Trilha de auditoria", tabAud(aud), "Registro permanente para fins de segurança: as exclusões de clientes e exemplos, as tentativas negadas e as mudanças na lista de sócios.") + CSS;
    const q = (s, f) => { const e = $(s, h); if (e) e.onclick = f; };
    if (fb()){ q("#kc-criar", e => criarExemplosFb(e.target));
      $$("[data-kcab]", h).forEach(b => b.onclick = () => KT_FB.trocarCliente(b.dataset.kcab));
      $$("[data-kcx]", h).forEach(b => b.onclick = () => excluirFb((KT_FB.clientes || []).find(c => c.id === b.dataset.kcx)));
      q("#kc-sa", async () => { const nome = $("#kc-sn", h).value.trim(), em = $("#kc-se", h).value.trim().toLowerCase(); if (!nome || !/^\S+@\S+\.\S+$/.test(em)) return toast("Informe nome e e-mail");
        await Store.db.collection("socios").doc(em).set({nome, ativo: true, em: nowISO(), por: KT_FB.me.email}); await Store.db.collection("auditoria").add({em: nowISO(), acao: "socio_incluido", cliente: `${nome} <${em}>`, por: KT_FB.me.email}).catch(() => {}); render(h); });
      $$("[data-kcsr]", h).forEach(b => b.onclick = async () => { if (!confirm("Remover este sócio da lista?")) return; await Store.db.collection("socios").doc(b.dataset.kcsr).delete(); await Store.db.collection("auditoria").add({em: nowISO(), acao: "socio_removido", cliente: b.dataset.kcsr, por: KT_FB.me.email}).catch(() => {}); render(h); });
    } else {
      $$("[data-kcl]", h).forEach(b => b.onclick = () => carregarLocal(casos().find(c => c.id === b.dataset.kcl)));
      $$("[data-kce]", h).forEach(b => b.onclick = () => excluirExemploLocal(casos().find(c => c.id === b.dataset.kce)));
      q("#kc-rest", restaurarLocal); q("#kc-xl", excluirClienteLocal);
      q("#kc-sa", async () => { const nome = $("#kc-sn", h).value.trim(), pin = $("#kc-sp", h).value, soc = sociosLocal(); if (!nome || !/^\d{4,8}$/.test(pin)) return toast("Informe o nome e um PIN de 4 a 8 dígitos");
        if (soc.length){ const p = await hash(($("#kc-sq", h) || {}).value || ""); if (!soc.some(s => s.pin === p)) return toast("PIN de sócio atual incorreto"); }
        LS.set(K_SOC, [...soc, {nome, pin: await hash(pin), em: nowISO()}]); registraLocal({acao: "socio_incluido", cliente: nome, por: soc.length ? "confirmado por PIN de sócio" : "primeiro sócio"}); toast("Sócio incluído"); render(h); });
      $$("[data-kcsl]", h).forEach(b => b.onclick = async () => { const soc = sociosLocal(), s = soc[+b.dataset.kcsl], pin = prompt(`PIN de um sócio para remover ${s.nome}:`); if (pin == null) return;
        const p = await hash(pin); if (!soc.some(x => x.pin === p)) return toast("PIN incorreto"); soc.splice(+b.dataset.kcsl, 1); LS.set(K_SOC, soc); registraLocal({acao: "socio_removido", cliente: s.nome, por: "confirmado por PIN de sócio"}); render(h); }); }
  }
  const CSS = `<style>.kc-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px}.kc-c{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:9px 11px;border:1px solid var(--line-2);border-radius:12px;margin-bottom:6px}.kc-g .kc-c{flex-direction:column;align-items:flex-start;margin:0}.kc-c.on{border-color:#3DDC97}.kc-c>b{flex:1 1 auto;min-width:0}.kc-b{display:flex;gap:6px;flex-wrap:wrap}
    .btn.kc-del{border:1px solid rgba(255,107,107,.6);color:#FF8A8A;background:rgba(255,107,107,.08)}.kc-aud td{font-size:12px;vertical-align:top}.kc-aud tr.neg td{color:#FF8A8A}
    .kc-ov{position:fixed;inset:0;z-index:120;background:rgba(0,10,6,.66);display:grid;place-items:center;padding:16px}.kc-m{background:var(--panel,#0B2A1E);border:1px solid var(--line-2);border-radius:16px;max-width:460px;width:100%;padding:16px;display:flex;flex-direction:column;gap:10px;max-height:92vh;overflow:auto}.kc-m .fld{display:flex;flex-direction:column;gap:4px}.kc-m input,.kc-m select,.kc-m textarea{width:100%}.kc-err{margin:0;color:#FF8A8A;font-size:13px}</style>`;
  ESGC.aba({id: "clientes", nome: "Clientes e exemplos", ordem: .9, render});
  window.ESGC_CLI = {auditoria, registraLocal};
})();
