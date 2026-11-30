/* ================= KINSEY COLLECTIONS · EQUIPE E ACESSOS =================
   Cadastro · Equipe e acessos: a equipe da área (gestor, responsável técnica, analistas e consultores) com e-mail e
   WhatsApp, e o convite de acesso ao sistema. Na versão publicada, o convite usa o núcleo: cria o acesso do consultor
   (perfil Consultor), gera o link para criar a senha e envia a mensagem pelo e-mail ou pelo WhatsApp de quem convida.
   Só os administradores (ia@kinsey.com.br e newton.kao@kinsey.com.br) convidam. */
if (window.KT_COL) (() => {
  const C = KT_COL;
  const PAPEL = {gestor:"Gestor da área", rt:"Responsável técnica", prof:"Profissional jurídico / analista", consultor:"Consultor de suporte"};
  const telFmt = t => { const d = String(t || "").replace(/\D/g, ""); return d.length >= 10 && d.length <= 11 ? "55" + d : d.length >= 12 ? d : ""; };
  const app = () => Store.db && location.protocol === "https:" ? location.origin + "/" : "[endereço do sistema]";
  const msg = p => `Olá, ${String(p.nome || "").split(" ")[0]}! Você foi convidado(a) para acessar o sistema Kinsey Collections · Recuperação de Créditos, como ${PAPEL[p.papel] || "consultor(a)"}.\n\nEntre em ${app()} com o e-mail ${p.email || "[seu e-mail]"}. No primeiro acesso, use "Primeiro acesso / Esqueci a senha" para criar a sua senha.\n\nQualquer dúvida, a Kim (assistente do sistema) ajuda no canto inferior direito.\n\nKinsey Collections`;
  const admin = () => !Store.db || C.souGestor();
  function render(host){
    const E = C.equipe(), conv = S.kcConvites || {};
    host.innerHTML = `<div class="card" style="display:flex;flex-direction:column;gap:12px"><div class="head" style="margin:0"><div><div class="eyebrow">Cadastro · equipe</div><h3>Equipe e acessos</h3><p class="sub" style="margin:2px 0 0">Quem trabalha no sistema: gestor, responsável técnica, analistas e consultores de suporte. Convide por e-mail ou WhatsApp; a pessoa cria a própria senha no primeiro acesso.</p></div>${admin() && C.ed() ? `<button type="button" class="btn gold" id="keq-n">Novo consultor</button>` : ""}</div>
      ${admin() ? "" : `<div class="banner">Só os administradores enviam convites.</div>`}
      <div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Nome</th><th>Função</th><th>E-mail</th><th>WhatsApp</th><th></th></tr></thead><tbody>${E.map((p, i) => `<tr><td><b>${esc(p.nome)}</b><br><span class="sub" style="font-size:12px">${esc(p.cargo || "")}</span></td><td>${esc(PAPEL[p.papel] || p.papel)}</td>
        <td><input data-em="${i}" value="${esc(p.email || "")}" placeholder="e-mail" style="min-width:180px" ${admin() ? "" : "disabled"}></td><td><input data-wh="${i}" value="${esc(p.whats || "")}" placeholder="(11) 90000-0000" inputmode="tel" style="width:150px" ${admin() ? "" : "disabled"}></td>
        <td style="white-space:nowrap">${admin() ? `<button type="button" class="btn gold" data-cv="${i}">Convidar</button>` : ""}${conv[p.email] ? ` <span class="kc-tag verde">convite ${esc(conv[p.email])}</span>` : ""}</td></tr>`).join("")}</tbody></table></div>
      ${admin() ? `<div class="kc-row"><button type="button" class="btn" id="keq-s">Gravar e-mails e WhatsApp</button>${Store.db && window.KT_FB ? `<span class="kc-sp"></span><button type="button" class="btn ghost" id="keq-u">Todos os usuários e convites</button>` : ""}</div>` : ""}
      <p class="sub" style="font-size:12.5px;margin:0">Perfis de acesso: Administrador (tudo, inclusive convites e parâmetros), Consultor (trabalha nas carteiras, cobranças e propostas), Colaborador (consulta) e Credor (portal do cliente, quando liberado).</p></div><div id="keq-env"></div>`;
    const lerE = () => E.map((p, i) => ({...p, email:($(`[data-em="${i}"]`)?.value || "").trim().toLowerCase(), whats:($(`[data-wh="${i}"]`)?.value || "").trim()}));
    const grava = async L => { await save(Store.set("config", "col_equipe", {lista:L, em:nowISO()})); };
    if ($("#keq-s")) $("#keq-s").onclick = async () => { await grava(lerE()); toast("Equipe gravada"); };
    if ($("#keq-u")) $("#keq-u").onclick = () => KT_FB.openUsers();
    if ($("#keq-n")) $("#keq-n").onclick = () => { const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">Equipe</div><h2>Novo consultor</h2></div></div>
      <form class="sheet-b" id="keq-f" novalidate><div class="form"><div class="fld"><label for="keq-nn">Nome</label><input id="keq-nn"></div><div class="fld"><label for="keq-np">Função</label><select id="keq-np">${Object.entries(PAPEL).filter(([k]) => k !== "gestor").map(([k, l]) => `<option value="${k}" ${k === "consultor" ? "selected" : ""}>${l}</option>`).join("")}</select></div>
        <div class="fld"><label for="keq-nc">Cargo</label><input id="keq-nc" placeholder="Ex.: Consultora de recuperação de créditos"></div><div class="fld"><label for="keq-ne">E-mail</label><input id="keq-ne" type="email"></div><div class="fld"><label for="keq-nw">WhatsApp</label><input id="keq-nw" inputmode="tel"></div></div>
        <div class="kc-row" style="margin-top:10px"><span class="kc-sp"></span><button type="button" class="btn ghost" data-x>Cancelar</button><button type="submit" class="btn gold">Incluir</button></div></form>`);
      $("#keq-f").onsubmit = async e => { e.preventDefault(); const nome = $("#keq-nn").value.trim(); if (!nome){ toast("Informe o nome"); return; }
        await grava([...lerE(), {id:"p" + uid().slice(-6), nome, papel:$("#keq-np").value, cargo:$("#keq-nc").value.trim() || PAPEL[$("#keq-np").value], email:$("#keq-ne").value.trim().toLowerCase(), whats:$("#keq-nw").value.trim()}]); close(); toast("Consultor incluído"); }; };
    $$("[data-cv]", host).forEach(b => b.onclick = async () => { const L = lerE(), p = L[+b.dataset.cv]; if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(p.email)){ toast("Informe o e-mail da pessoa"); return; }
      await grava(L);
      /* versão publicada: o núcleo cria o acesso e gera o link de senha */
      if (Store.db && window.KT_FB?.openUsers){ KT_FB.openUsers(); setTimeout(() => { const set = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
        set("kt-ie", p.email); set("kt-in", p.nome); set("kt-ic", "Kinsey Collections"); set("kt-itel", p.whats || ""); const r = document.getElementById("kt-ir"); if (r) r.value = p.papel === "gestor" ? "admin" : "editor";
        document.getElementById("kt-inv")?.scrollIntoView({block:"start"}); toast("Confira os dados e toque em Salvar e enviar convite"); }, 400); return; }
      /* página de teste: mensagem pronta para e-mail e WhatsApp */
      const t = msg(p), w = telFmt(p.whats), box = $("#keq-env");
      box.innerHTML = `<div class="card" style="display:flex;flex-direction:column;gap:8px"><div class="eyebrow">Convite para ${esc(p.nome)}</div><div class="kc-pre">${esc(t)}</div>
        <div class="kc-row"><a class="btn gold" href="mailto:${encodeURIComponent(p.email)}?subject=${encodeURIComponent("Convite: acesso ao sistema Kinsey Collections")}&body=${encodeURIComponent(t)}" id="keq-m">Enviar por e-mail</a>${w ? `<a class="btn primary" target="_blank" rel="noopener" href="https://wa.me/${w}?text=${encodeURIComponent(t)}" id="keq-w">Enviar por WhatsApp</a>` : `<span class="sub">Informe o WhatsApp para enviar por lá.</span>`}<button type="button" class="btn" id="keq-c">Copiar mensagem</button></div>
        <p class="sub" style="font-size:12px;margin:0">Na versão publicada, o sistema também cria o acesso e manda o link para a pessoa criar a senha.</p></div>`;
      const marca = () => { S.kcConvites = {...(S.kcConvites || {}), [p.email]:new Date().toLocaleDateString("pt-BR")}; };
      $("#keq-m").onclick = marca; if ($("#keq-w")) $("#keq-w").onclick = marca; $("#keq-c").onclick = () => C.copia(t); box.scrollIntoView({block:"nearest"}); });
  }
  C.aba("cadastro", "equipe", "Equipe e acessos", render, 40);
})();
