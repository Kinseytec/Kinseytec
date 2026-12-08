/* Base inicial · Acesso ao sistema: liga os cadastros (responsável da contratante, administrador do projeto, consultores e
   equipe que responde) aos acessos do sistema publicado. "Liberar acesso" cria o convite com o perfil e o cliente certos,
   o servidor (função convidar) cria a conta e gera o link para a pessoa criar a senha, e a mensagem sai pronta por e-mail
   ou WhatsApp. Mostra quem já tem acesso, quem foi convidado e quem ainda não. Só o administrador libera ou remove
   (mesmas regras do botão Usuários). No modo de teste (local), a liberação fica só registrada. */
const ESGC_ACESSO = (() => {
  if (typeof ESGC === "undefined" || !ESGC) return null;
  const PERFIS = [["editor", "Editor"], ["colaborador", "Colaborador"]];
  const PN = {admin: "Administrador", editor: "Editor", colaborador: "Colaborador", fornecedor: "Fornecedor"};
  const fb = () => !!(Store.db && window.KT_FB && KT_FB.me);
  const souAdmin = () => fb() && (KT_FB.me.role === "admin" || (typeof KT_ADMINS !== "undefined" && KT_ADMINS.includes(String(KT_FB.me.email || "").toLowerCase())));
  const okEmail = e => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(e || ""));
  const fone = v => { let d = String(v || "").replace(/\D/g, ""); if (d.length >= 10 && d.length <= 11) d = "55" + d; return d; };
  const reg = () => ESGC.cfg().acessos || {};

  /* pessoas cadastradas na Base inicial, sem repetir e-mail */
  function pessoas(){ const e = ESGC.cfg(), ct = e.contratante || {}, cad = e.cad || {}, L = [], vistos = new Set();
    const add = (nome, email, whats, origem, perfil) => { const em = String(email || "").trim().toLowerCase(); if (!nome && !em) return; if (em && vistos.has(em)){ const x = L.find(p => p.email === em); if (x && !x.origem.includes(origem)) x.origem += " · " + origem; return; } if (em) vistos.add(em); L.push({nome: nome || em, email: em, whats: whats || "", origem, perfil}); };
    add(ct.resp || ct.nome, ct.email, ct.whats, "Contratante", "editor");
    add(cad.admin, cad.adminEmail, cad.adminTel, "Administrador do projeto", "editor");
    (e.consultores || []).forEach(x => add(x.nome, x.email, x.whats, "Consultor", "colaborador"));
    (cad.equipe || []).forEach(x => add(x.nome, x.email, x.whats, "Equipe que responde", "colaborador"));
    return L; }

  /* situação no sistema publicado (o administrador lê convites e usuários) */
  let SIT = {}, carregando = false;
  async function carregar(L){ if (!fb()) return; const db = Store.db, cid = KT_FB.cid, out = {};
    await Promise.all(L.filter(p => p.email).map(async p => { const s = {};
      try{ const iv = await db.collection("invites").doc(p.email).get(); if (iv.exists) s.inv = iv.data(); }catch(e){}
      if (souAdmin()){ try{ const q = await db.collection("users").where("email", "==", p.email).get(); if (!q.empty) s.user = q.docs[0].data(); }catch(e){} }
      s.cid = cid; out[p.email] = s; }));
    SIT = out; }
  function situacao(p){ if (!p.email) return {k: "sememail", t: "Sem e-mail", c: "var(--muted)"};
    if (!fb()){ const r = reg()[p.email]; return r ? {k: "teste", t: `Liberado no teste (${PN[r.role] || r.role})`, c: "#38B6FF"} : {k: "nao", t: "Sem acesso", c: "var(--muted)"}; }
    const s = SIT[p.email]; if (!s) return {k: "?", t: "Verificando…", c: "var(--muted)"};
    const u = s.user, iv = s.inv;
    if (u && u.role === "admin") return {k: "admin", t: "Administrador (todos os clientes)", c: "#3DDC97"};
    if (u && u.clienteId && u.clienteId !== s.cid) return {k: "outro", t: `Acesso a outro cliente (${u.clienteNome || u.clienteId})`, c: "var(--warn)"};
    if (u && u.clienteId === s.cid) return {k: "ok", t: `Com acesso · ${PN[u.role] || u.role}`, c: "#3DDC97"};
    if (iv && iv.clienteId && iv.clienteId !== s.cid) return {k: "outro", t: `Convidado para outro cliente (${iv.clienteNome || iv.clienteId})`, c: "var(--warn)"};
    if (iv) return {k: "conv", t: `Convidado${iv.enviadoEm ? ` em ${new Date(iv.enviadoEm).toLocaleDateString("pt-BR")}` : ""} · ${PN[iv.role] || iv.role} · ainda não entrou`, c: "var(--warn)"};
    return {k: "nao", t: "Sem acesso", c: "var(--muted)"}; }

  /* mensagem com o link para criar a senha */
  function mensagem(p, link){ const emp = (ESGC.cfg().cad || {}).nome || CLI().nome, site = /^https?:/.test(location.protocol) ? location.origin + "/" : "";
    const assunto = `Seu acesso ao KinseyTec – ESG e Sustentabilidade · ${emp}`;
    const corpo = `Olá, ${p.nome}!\n\nSeu acesso ao KinseyTec – ESG e Sustentabilidade foi liberado para o trabalho de ESG de ${emp}.\n\n${link ? `1) Crie sua senha neste link: ${link}\n2) Depois, entre em ${site || "o sistema"} com este e-mail: ${p.email}` : `Entre em ${site || "o sistema"} com este e-mail: ${p.email} (use "Entrar com Google" ou "Primeiro acesso: criar senha").`}\n\nNo celular, abra o link no navegador e adicione à tela de início para usar como aplicativo.\n\nQualquer dúvida, toque na Kim, no canto inferior direito do sistema.`;
    return {assunto, corpo}; }
  function enviar(lista){ const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">Acesso ao sistema</div><h2>Enviar ${lista.length > 1 ? "os convites" : "o convite"}</h2></div></div><div class="sheet-b">
      <p class="sub">${fb() ? "O acesso foi liberado e o link para criar a senha já foi gerado. Envie pela forma que preferir: a mensagem abre pronta." : "Modo de teste: o acesso fica registrado e a mensagem sai sem o link de senha (ele é gerado no sistema publicado)."}</p>
      ${lista.map((x, i) => `<div class="ac-env"><div><b>${esc(x.p.nome)}</b><small>${esc(x.p.email)} · ${esc(PN[x.role] || x.role)}</small>${x.erro ? `<small style="color:var(--bad)">${esc(x.erro)}</small>` : ""}</div>
        <div class="ac-b"><button type="button" class="btn sm primary" data-acm="${i}">✉ E-mail</button><button type="button" class="btn sm" data-acw="${i}" ${x.p.whats ? "" : "disabled title='Sem WhatsApp no cadastro'"}>WhatsApp</button>${x.link ? `<button type="button" class="btn sm ghost" data-acc="${i}">Copiar link</button>` : ""}</div></div>`).join("")}</div>`);
    $$("[data-acm]").forEach(b => b.onclick = () => { const x = lista[+b.dataset.acm], m = mensagem(x.p, x.link); window.open(`mailto:${encodeURIComponent(x.p.email)}?subject=${encodeURIComponent(m.assunto)}&body=${encodeURIComponent(m.corpo)}`, "_blank"); b.textContent = "✓ E-mail aberto"; });
    $$("[data-acw]").forEach(b => b.onclick = () => { const x = lista[+b.dataset.acw], m = mensagem(x.p, x.link); window.open(`https://wa.me/${fone(x.p.whats)}?text=${encodeURIComponent(m.corpo)}`, "_blank", "noopener"); b.textContent = "✓ WhatsApp aberto"; });
    $$("[data-acc]").forEach(b => b.onclick = () => { const x = lista[+b.dataset.acc]; navigator.clipboard?.writeText(x.link).then(() => toast("Link copiado")); });
    return close; }

  /* liberar: convite com perfil e cliente, ajuste do usuário que já existe e link de senha pelo servidor */
  async function liberar(p, role){ const quem = Store.me.id || (window.KT_FB && KT_FB.me && KT_FB.me.email) || "";
    if (!fb()){ await ESGC.grava("esg_empresa", {acessos: {...reg(), [p.email]: {role, em: nowISO(), por: quem, nome: p.nome}}}); return {p, role}; }
    const db = Store.db, cid = KT_FB.cid, cli = (KT_FB.clientes || []).find(c => c.id === cid) || {}, cliNome = cli.nome || CLI().nome;
    await db.collection("invites").doc(p.email).set({role, nome: p.nome, empresa: cliNome, clienteId: cid, clienteNome: cliNome, ...(p.whats ? {tel: p.whats} : {}), em: nowISO(), por: KT_FB.me.email, origem: "Base inicial"}, {merge: true});
    const q = await db.collection("users").where("email", "==", p.email).get();
    await Promise.all(q.docs.filter(d => d.data().role !== "admin").map(d => d.ref.set({role, clienteId: cid, clienteNome: cliNome}, {merge: true})));
    let link = "", erro = "";
    try{ const r = await firebase.app().functions("southamerica-east1").httpsCallable("convidar", {timeout: 60000})({email: p.email, nome: p.nome, url: location.origin + "/"}); link = r.data?.link || ""; }
    catch(e){ const c = String(e?.code || ""); erro = /not-found/.test(c) ? "Convite salvo; a função de convite ainda não foi publicada: a pessoa entra com Google ou em \"Primeiro acesso\"." : "Convite salvo; o link de senha não foi gerado agora: a pessoa entra com Google ou em \"Primeiro acesso\"."; }
    await ESGC.grava("esg_empresa", {acessos: {...reg(), [p.email]: {role, em: nowISO(), por: quem, nome: p.nome}}});
    return {p, role, link, erro}; }
  async function remover(p){ const db = Store.db, cid = KT_FB.cid;
    await db.collection("invites").doc(p.email).delete().catch(() => {});
    const q = await db.collection("users").where("email", "==", p.email).get(); await Promise.all(q.docs.filter(d => d.data().role !== "admin" && d.data().clienteId === cid).map(d => d.ref.delete()));
    const R = {...reg()}; delete R[p.email]; await ESGC.grava("esg_empresa", {acessos: R}); }

  /* ---------- cartão na Base inicial ---------- */
  function card(){ const L = pessoas(), adm = souAdmin(), pode = !fb() || adm, ro = ESGC.ro();
    const linha = (p, i) => { const s = situacao(p), r = reg()[p.email] || {}, perfil = r.role || (s.k === "ok" || s.k === "conv" ? ((SIT[p.email] || {}).user || (SIT[p.email] || {}).inv || {}).role : "") || p.perfil;
      const acao = !p.email ? `<span class="sub" style="margin:0;font-size:11.5px">Informe o e-mail no cadastro</span>` : s.k === "admin" ? "" : !pode || ro ? "" :
        s.k === "ok" || s.k === "teste" || s.k === "conv" ? `<button type="button" class="btn sm ghost" data-aclib="${i}">${s.k === "conv" ? "Reenviar convite" : "Atualizar e reenviar"}</button>${fb() || s.k === "teste" ? `<button type="button" class="btn sm ghost ac-rm" data-acrm="${i}">Remover acesso</button>` : ""}` :
        `<button type="button" class="btn sm primary" data-aclib="${i}">Liberar acesso</button>`;
      return `<tr><td><b>${esc(p.nome)}</b><div class="sub" style="margin:0;font-size:11.5px">${esc(p.origem)}</div><div class="mono" style="font-size:11.5px">${esc(p.email || "")}</div></td>
        <td style="min-width:150px">${s.k === "admin" ? "Administrador" : ESGC.sel(`data-acp="${i}" ${pode && !ro ? "" : "disabled"}`, perfil, PERFIS)}</td>
        <td><b style="color:${s.c};font-size:12.5px">${esc(s.t)}</b></td><td style="white-space:nowrap">${acao}</td></tr>`; };
    const sem = L.filter(p => p.email && ["nao"].includes(situacao(p).k)).length;
    return ESGC.card("Acesso ao sistema", `${L.length ? `<div class="tbl"><table class="ac-t"><thead><tr><th>Pessoa</th><th>Perfil</th><th>Situação</th><th></th></tr></thead><tbody>${L.map(linha).join("")}</tbody></table></div>` : `<p class="sub" style="margin:0">Cadastre o responsável da contratante, o administrador do projeto (passo 2) e os consultores para liberar o acesso.</p>`}
      ${pode && !ro && sem > 1 ? `<div><button type="button" class="btn sm" id="ac-todos">Liberar acesso para todos sem acesso (${sem})</button></div>` : ""}
      ${fb() && !adm ? `<p class="sub" style="margin:0;color:var(--warn)">Só o administrador da Kinsey BR libera ou remove acessos. Peça a ele pelo botão Usuários ou envie esta lista.</p>` : ""}`,
      fb() ? "Liberar acesso cria o convite com o perfil e o cliente certos, gera o link para a pessoa criar a senha e abre a mensagem pronta por e-mail ou WhatsApp. Editor: vê e edita tudo do cliente (contratante, administrador do projeto). Colaborador: cadastra, responde e importa (consultores e equipe). Tudo aparece também em Usuários."
        : "Modo de teste: aqui não há login. A liberação fica registrada e, no sistema publicado, o mesmo botão cria o acesso de verdade, com o link para criar a senha."); }
  function liga(c, re){ const L = pessoas();
    if (fb() && !carregando && L.some(p => p.email && !SIT[p.email])){ carregando = true; carregar(L).then(() => { carregando = false; re(); }); }
    const perfilDe = i => { const s = $(`[data-acp="${i}"]`, c); return s ? s.value : L[i].perfil; };
    $$("[data-acp]", c).forEach(s => s.onchange = async () => { const p = L[+s.dataset.acp]; if (!fb() && reg()[p.email]) await ESGC.grava("esg_empresa", {acessos: {...reg(), [p.email]: {...reg()[p.email], role: s.value}}}); });
    $$("[data-aclib]", c).forEach(b => b.onclick = async () => { const i = +b.dataset.aclib, p = L[i], s = situacao(p), role = perfilDe(i);
      if (s.k === "outro" && !confirm(`${p.email} já tem acesso a outro cliente. Liberar aqui troca o cliente dessa pessoa. Continuar?`)) return;
      b.disabled = true; b.textContent = "Liberando…"; try{ const r = await liberar(p, role); delete SIT[p.email]; enviar([r]); toast("Acesso liberado"); }catch(e){ toast("Não foi possível liberar (permissão)"); } re(); });
    $$("[data-acrm]", c).forEach(b => b.onclick = async () => { const p = L[+b.dataset.acrm]; if (!confirm(`Remover o acesso de ${p.nome} (${p.email}) a este cliente?`)) return;
      if (fb()) await remover(p); else { const R = {...reg()}; delete R[p.email]; await ESGC.grava("esg_empresa", {acessos: R}); } delete SIT[p.email]; toast("Acesso removido"); re(); });
    const t = $("#ac-todos", c); if (t) t.onclick = async () => { const alvo = L.map((p, i) => ({p, i})).filter(({p}) => p.email && situacao(p).k === "nao"); t.disabled = true; const out = [];
      for (const {p, i} of alvo){ t.textContent = `Liberando ${out.length + 1}/${alvo.length}…`; try{ out.push(await liberar(p, perfilDe(i))); }catch(e){ out.push({p, role: perfilDe(i), erro: "Não foi possível liberar (permissão)"}); } delete SIT[p.email]; }
      enviar(out); toast(`${out.filter(x => !x.erro || /salvo/.test(x.erro)).length} acesso(s) liberado(s)`); re(); }; }
  const CSS = `<style>.ac-t td{vertical-align:top}.btn.ac-rm{color:#FF8A8A}.ac-env{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:center;padding:9px 0;border-bottom:1px solid var(--line-2)}.ac-env small{display:block;color:var(--muted);font-size:12px}.ac-b{display:flex;gap:6px;flex-wrap:wrap}</style>`;
  return {pessoas, situacao, card: () => card() + CSS, liga, liberar};
})();
window.ESGC_ACESSO = ESGC_ACESSO;
