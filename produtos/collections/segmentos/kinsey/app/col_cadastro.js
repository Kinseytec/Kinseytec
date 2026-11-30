/* ================= KINSEY COLLECTIONS · CADASTRO =================
   Cadastro próprio da recuperação de créditos, no lugar da cadeia de fornecedores: credores (clientes, FIDCs,
   securitizadoras e empresas com carteira), devedores (com títulos, saldo, filtro e sinais de recuperação judicial) e
   canais (associações, gestoras, parceiros). Nova empresa com consulta do CNPJ (Receita, via BrasilAPI), importação por
   planilha e o dossiê de cada empresa (dados, cobrança, investigação, recuperabilidade, documentos e risco). */
if (window.KT_COL) (() => {
  const C = KT_COL, {brl, brlC, dig, nrm} = C;
  const NV = {credores:["N1", "Credores"], devedores:["N3", "Devedores"], canais:["N2", "Canais e parceiros"]};
  function lista(host, chave){
    const [nv, tit] = NV[chave], q = nrm(S.kcCadQ || ""), L = S.suppliers.filter(s => s.nivel === nv && (!q || nrm([s.nome, s.doc, s.uf, s.municipio, s.tipo].join(" ")).includes(q))).sort((a, b) => (a.nome || "").localeCompare(b.nome || "", "pt"));
    const linha = s => { if (nv === "N1"){ const O = C.ops().filter(o => o.credorId === s.id), r = O.map(o => KT_CART.resumoOp(o)); return `<td class="n">${O.length}</td><td class="n">${brlC(r.reduce((a, x) => a + x.total, 0))}</td><td class="n">${brlC(r.reduce((a, x) => a + x.rec, 0))}</td>`; }
      if (nv === "N3"){ const T = C.titulos().filter(t => t.devedorId === s.id), sal = T.reduce((a, t) => a + C.saldo(t), 0), e = C.elegivel(s.doc, sal), rj = s.invest?.rj?.v === "sim" || /recupera/i.test(s.tipo || ""); return `<td class="n">${T.length}</td><td class="n">${brlC(sal)}</td><td><span class="kc-tag ${e.ok ? "verde" : "verm"}">${e.ok ? "no filtro" : "fora do filtro"}</span>${rj ? ` <span class="kc-tag">RJ</span>` : ""}</td>`; }
      return `<td>${esc(s.obs || "")}</td>`; };
    const cab = nv === "N1" ? `<th class="n">Carteiras</th><th class="n">Carteira</th><th class="n">Recuperado</th>` : nv === "N3" ? `<th class="n">Títulos</th><th class="n">Saldo</th><th>Situação</th>` : `<th>Observação</th>`;
    host.innerHTML = `<div class="card" style="display:flex;flex-direction:column;gap:12px"><div class="head" style="margin:0"><div><div class="eyebrow">Cadastro · ${nv}</div><h3>${tit}</h3></div>
        ${C.ed() ? `<div class="kc-row"><button type="button" class="btn" id="kcd-i">Importar planilha</button><button type="button" class="btn gold" id="kcd-n">Nova empresa</button></div>` : ""}</div>
      <input id="kcd-q" placeholder="Buscar por nome, CNPJ, cidade ou UF" value="${esc(S.kcCadQ || "")}">
      ${L.length ? `<div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Empresa</th><th>CNPJ/CPF</th><th>Tipo</th><th>Cidade</th>${cab}</tr></thead><tbody>${L.map(s => `<tr data-k="${s.id}"><td><b>${esc(s.nome)}</b></td><td class="mono" style="font-size:12px">${esc(s.doc || "")}</td><td>${esc(s.tipo || "")}</td><td>${esc([s.municipio, s.uf].filter(Boolean).join("/"))}</td>${linha(s)}</tr>`).join("")}</tbody></table></div>` : `<p class="sub">Nenhum cadastro. ${nv === "N3" ? "Os devedores entram sozinhos quando os títulos da carteira são importados." : ""}</p>`}</div>`;
    const q0 = $("#kcd-q"); q0.oninput = () => { S.kcCadQ = q0.value; clearTimeout(q0._t); q0._t = setTimeout(() => { lista(host, chave); const n = $("#kcd-q"); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 300); };
    if ($("#kcd-n")) $("#kcd-n").onclick = () => nova(nv);
    if ($("#kcd-i")) $("#kcd-i").onclick = () => IMP.abrir();
    $$("[data-k]", host).forEach(r => r.onclick = () => openSupplier(r.dataset.k, "cobranca"));
  }
  function nova(nv){
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">Cadastro</div><h2>Nova empresa</h2></div></div>
      <form class="sheet-b" id="kcn" novalidate><div class="form">
        <div class="fld"><label for="kcn-v">Nível</label><select id="kcn-v">${[["N1", "Credor / cliente"], ["N3", "Devedor"], ["N2", "Canal ou parceiro"]].map(([k, l]) => `<option value="${k}" ${k === nv ? "selected" : ""}>${l}</option>`).join("")}</select></div>
        <div class="fld"><label for="kcn-t">Tipo</label><select id="kcn-t"></select></div>
        <div class="fld"><label for="kcn-d">CNPJ ou CPF</label><input id="kcn-d" inputmode="numeric" placeholder="Digite os 14 números: o sistema consulta a Receita"></div><div class="fld"><label for="kcn-n">Razão social / nome</label><input id="kcn-n"></div>
        <div class="fld"><label for="kcn-m">Município</label><input id="kcn-m"></div><div class="fld"><label for="kcn-u">UF</label><input id="kcn-u" maxlength="2"></div>
        <div class="fld"><label for="kcn-c">Contato (nome e cargo)</label><input id="kcn-c"></div><div class="fld"><label for="kcn-e">E-mail</label><input id="kcn-e"></div></div>
        <p class="sub" id="kcn-i" style="font-size:12.5px"></p><p class="err" id="kcn-er" hidden></p>
        <div class="kc-row"><span class="kc-sp"></span><button type="button" class="btn ghost" data-x>Cancelar</button><button type="submit" class="btn gold">Gravar</button></div></form>`);
    const tipos = () => { $("#kcn-t").innerHTML = (SUP_TYPES[$("#kcn-v").value] || []).map(t => `<option>${esc(t)}</option>`).join(""); }; $("#kcn-v").onchange = tipos; tipos();
    $("#kcn-d").oninput = async e => { const d = dig(e.target.value); if (d.length !== 14) return; const ex = S.suppliers.find(s => dig(s.doc) === d); if (ex){ $("#kcn-i").textContent = `Já cadastrada: ${ex.nome}.`; return; }
      $("#kcn-i").textContent = "Consultando a Receita…";
      try{ const r = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${d}`); if (!r.ok) throw 0; const j = await r.json();
        $("#kcn-n").value = j.razao_social || ""; $("#kcn-m").value = j.municipio || ""; $("#kcn-u").value = j.uf || ""; if (!$("#kcn-e").value) $("#kcn-e").value = j.email || "";
        $("#kcn-i").textContent = `${j.descricao_situacao_cadastral || ""} · ${j.cnae_fiscal_descricao || ""}${j.data_inicio_atividade ? " · aberta em " + j.data_inicio_atividade.split("-").reverse().join("/") : ""}`; }
      catch(x){ $("#kcn-i").textContent = "Consulta automática indisponível aqui: preencha os dados."; } };
    $("#kcn").onsubmit = async e => { e.preventDefault(); const nome = $("#kcn-n").value.trim(), d = dig($("#kcn-d").value);
      if (!nome){ $("#kcn-er").textContent = "Informe o nome."; $("#kcn-er").hidden = false; return; }
      if (d && S.suppliers.some(s => dig(s.doc) === d)){ $("#kcn-er").textContent = "CNPJ já cadastrado."; $("#kcn-er").hidden = false; return; }
      const uf = $("#kcn-u").value.trim().toUpperCase() || "SP", c = UF_CENTER[uf] || [-23.55, -46.63], doc = d.length === 14 ? d.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5") : d.length === 11 ? d.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4") : $("#kcn-d").value.trim();
      const id = "kc-" + uid(); await Store.set("suppliers", id, {nivel:$("#kcn-v").value, tipo:$("#kcn-t").value, nome, doc, municipio:$("#kcn-m").value.trim(), uf, lat:c[0], lng:c[1], pais:"Brasil", parentId:"", contatoNome:$("#kcn-c").value.trim(), email:$("#kcn-e").value.trim(), criadoEm:nowISO(), criadoPor:Store.me?.id || "", insp:{}, balanco:{}, invest:{}});
      close(); toast("Empresa cadastrada"); };
  }
  C.aba("cadastro", "credores", "Credores", h => lista(h, "credores"), 10);
  C.aba("cadastro", "devedores", "Devedores", h => lista(h, "devedores"), 20);
  C.aba("cadastro", "canais", "Canais e parceiros", h => lista(h, "canais"), 30);
})();
