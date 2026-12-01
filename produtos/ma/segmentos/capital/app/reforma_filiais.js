/* ================= REFORMA TRIBUTÁRIA · MATRIZ E FILIAIS =================
   O estudo é único para a empresa contratante, com a consolidação e o detalhe de cada filial:
   - cadastro das filiais (CNPJ com consulta pública, estado, município, tipo de operação, produtos/segmento, participação
     na receita, carga de ICMS do estado e benefício de ICMS);
   - cálculo por filial no mesmo motor (KT_RT.simular trata cada filial como uma unidade, com o seu estado e produto) e
     consolidação na empresa: diagnóstico, dossiê, Plano B, Órbita e relatórios passam a refletir o grupo de estabelecimentos;
   - por que separar: até 2032 o ICMS (alíquota, benefício e substituição) é de cada estado onde a filial opera; o IBS
     passa a ser do estado e do município de destino; benefícios estaduais acabam entre 2029 e 2032; Zona Franca e Áreas
     de Livre Comércio têm regra própria. A filial com benefício ou em estado de alíquota alta pode ter efeito oposto ao da matriz.
   Na Órbita, ao tocar na empresa, as demais somem e aparecem as filiais ligadas à matriz por linhas pontilhadas. */
if (window.KT_RT && window.RT_BASE) (() => {
  const B = RT_BASE, R_ = KT_RT, mi = v => Math.abs(v) < 1e6 ? `${v < 0 ? "-" : ""}R$ ${Math.round(Math.abs(v) / 1e3).toLocaleString("pt-BR")} mil` : KT_DD.mi(v), miP = v => Math.abs(v) < 1e6 ? mi(v) : R_.miP(v), pcs = R_.pcs, pp = R_.pp;
  const ehSup = e => !!(e && e.nivel);
  /* empresas-modelo industriais com filiais (base organizada para demonstração) */
  const EXFIL = {
    "ex-rt-ind":[{id:"f-ind-1", nome:"Unidade de estampados", cnpj:"00.000.104/0002-00", uf:"MG", municipio:"BETIM", tipo:"Fábrica", share:25, seg:"ind", icms:"14", benef:"", obs:"Produz peças estampadas para montadoras de MG (vendas B2B)."},
      {id:"f-ind-2", nome:"Centro de distribuição Nordeste", cnpj:"00.000.104/0003-00", uf:"PE", municipio:"JABOATAO DOS GUARARAPES", tipo:"Centro de distribuição", share:15, seg:"atac", icms:"9", benef:"40", obs:"Revenda para o Nordeste com crédito presumido de ICMS do estado (benefício que acaba até 2032)."}],
    "ex-rt-alim":[{id:"f-alim-1", nome:"Unidade de queijos", cnpj:"00.000.103/0002-00", uf:"GO", municipio:"RIO VERDE", tipo:"Fábrica", share:30, seg:"alim", icms:"6", benef:"50", obs:"Laticínio com benefício de ICMS de Goiás (crédito outorgado)."}],
    "ex-rt-prof":[{id:"f-prof-1", nome:"Unidade de BPO", cnpj:"00.000.101/0002-00", uf:"SP", municipio:"SAO PAULO", tipo:"Comércio e serviços", share:37.5, seg:"serv", icms:"", benef:"", obs:"BPO financeiro e de folha em CNPJ próprio: não é profissão intelectual regulamentada, sem a redução de 30% da auditoria e da contabilidade."}],
    "ex-rt-zfm":[{id:"f-zfm-1", nome:"Assistência técnica e peças", cnpj:"00.000.106/0002-00", uf:"SP", municipio:"SAO PAULO", tipo:"Comércio e serviços", share:8, seg:"serv", icms:"", benef:"", obs:"Venda de peças e serviço de assistência técnica fora da Zona Franca."}]};
  /* cidade da matriz das empresas-modelo (para o nome da unidade) */
  const CIDM = {"ex-rt-prof":"São Paulo", "ex-rt-ind":"Campinas", "ex-rt-alim":"Juiz de Fora", "ex-rt-zfm":"Manaus"};
  const cidade = e => String(e.municipio || e.rf?.municipio || CIDM[e.id] || "").trim();
  const TIPOS = ["Fábrica", "Centro de distribuição", "Loja", "Comércio e serviços", "Escritório", "Depósito", "Outra"];
  const proprias = e => (ehSup(e) ? e.rt?.filiais : e.filiais);
  const lista = e => (proprias(e) || (e && e.exemplo && EXFIL[e.id]) || []).filter(f => f && f.uf);
  /* nível de impacto de cada unidade (mesmos critérios da empresa, proporcionais à receita da unidade) */
  function nivelUn(u, eb){ const ebU = (eb > 0 ? eb : u.p.rb * .1) * (u.shareUn || 1), rEb = ebU ? u.de2033 / ebU : 0, dc = u.dc2033 || 0, ben = u.benefAno || 0;
    return rEb <= -.1 || dc >= .03 || ben > ebU * .05 ? "red" : rEb <= -.04 || dc >= .015 ? "aten" : rEb >= .05 || dc <= -.02 ? "oport" : "neutro"; }
  const COR = {red:"#E5484D", aten:"#F5B14C", oport:"#2FBF71", neutro:"#9AA7BD"}, NOM = {red:"Red flag", aten:"Atenção", oport:"Economia", neutro:"Neutro"};
  /* pontos específicos da filial: estado, benefício, ZFM, produto diferente da matriz */
  function notas(e, f, u){ const L = [], uf = String(f.uf).toUpperCase(), ufM = String(e.uf || "").toUpperCase();
    if (uf !== ufM) L.push(`Estado diferente da matriz (${uf} × ${ufM}): até 2032 vale o ICMS de ${uf} (alíquotas, substituição tributária e benefícios próprios); o IBS passa a ser cobrado no destino e reduz a diferença entre estados a partir de 2029.`);
    if (+f.benef > 0) L.push(`Benefício de ICMS de ${f.benef}% em ${uf}: reduzido de forma escalonada entre 2029 e 2032 e extinto em 2033; avaliar o fundo de compensação de benefícios onerosos (EC 132/2023) e a localização da operação pela logística.`);
    if (uf === "AM") L.push("Filial na Zona Franca de Manaus: crédito presumido de IBS e CBS e regras próprias de habilitação (Suframa).");
    if (f.seg && f.seg !== (e.p?.seg || e.rt?.p?.seg)) L.push(`Operação diferente da matriz (${(B.SEG.find(s => s.id === f.seg) || {}).n || f.seg}): tratamento, alíquotas e créditos próprios dos produtos da filial.`);
    if (u && u.dc2033 > .015) L.push(`A carga sobre consumo da filial sobe ${pp(u.dc2033)} da receita até 2033: revisar preço e contratos dos clientes atendidos por ela.`);
    if (u && u.dc2033 < -.02) L.push(`A carga da filial cai ${pp(-u.dc2033).replace("+", "")}: definir a política de preço para preservar o ganho.`);
    return L; }
  function unidades(x){ const R = x.R || R_.simular(x.e); if (!R.filiais) return null; const eb = R.p.eb, F = lista(x.e);
    return R.unidades.map(u => ({u, f:u.filId === "matriz" ? null : F.find(f => f.id === u.filId), n:nivelUn(u, eb)})); }
  const kp = (l, v, c) => `<div class="dd-k"><span>${l}</span><b${c ? ` style="color:${c}"` : ""}>${v}</b></div>`;
  function tabela(x, ed, botoes){ const U = unidades(x); if (!U) return "";
    return `<div class="tbl"><table><thead><tr><th>Estabelecimento</th><th>Operação</th><th class="dd-num">Receita/ano</th><th class="dd-num">Carga hoje → 2033</th><th class="dd-num">EBITDA 2033</th><th>Nível</th>${botoes ? "<th></th>" : ""}</tr></thead><tbody>
      ${U.map(({u, f, n}) => `<tr><td data-label="Estabelecimento"><b style="font-size:12.5px">${esc(u.nomeUn)}</b>${f?.municipio ? `<div class="sub" style="font-size:11px">${esc(f.municipio)}${f.cnpj ? " · " + esc(f.cnpj) : ""}</div>` : ""}</td>
        <td data-label="Operação" style="font-size:12px">${esc(f ? `${f.tipo || ""}${f.seg ? " · " + ((B.SEG.find(s => s.id === f.seg) || {}).n || "") : ""}` : "Matriz")}</td><td class="dd-num" data-label="Receita/ano">${mi(u.p.rb)} <span class="sub" style="font-size:10.5px">(${pcs(u.shareUn || 0, 0)})</span></td>
        <td class="dd-num" data-label="Carga hoje → 2033">${pcs(u.atual)} → ${pcs(u.fim.c)}</td><td class="dd-num" data-label="EBITDA 2033" style="color:${u.de2033 < 0 ? "var(--bad)" : "var(--ok,#2fbf71)"}">${mi(u.de2033)}</td>
        <td data-label="Nível"><span style="background:${COR[n]};color:${n === "aten" ? "#1b1300" : "#fff"};font-size:10.5px;font-weight:800;padding:2px 8px;border-radius:99px">${NOM[n]}</span></td>
        ${botoes ? `<td data-label="">${f ? `<div style="display:flex;gap:4px;flex-wrap:wrap"><button type="button" class="btn sm" data-rtfil-ver="${esc(f.id)}">Dossiê da filial</button>${proprias(x.e) ? `<button type="button" class="btn sm" data-rtfil-del="${esc(f.id)}" ${ed}>Excluir</button>` : ""}</div>` : ""}</td>` : ""}</tr>`).join("")}</tbody></table></div>`; }
  function view(x, ed){ const F = lista(x.e), R = x.R || R_.simular(x.e), ex = !proprias(x.e) && x.e.exemplo && EXFIL[x.e.id];
    const form = `<details ${F.length ? "" : "open"}><summary style="cursor:pointer;font-weight:700;font-size:13px">Incluir filial</summary><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px;margin-top:8px">
        <label style="display:flex;flex-direction:column;gap:3px;font-size:12px"><span class="sub" style="margin:0">CNPJ da filial (consulta automática)</span><input id="rtfil-cnpj" inputmode="numeric" ${ed}></label>
        <label style="display:flex;flex-direction:column;gap:3px;font-size:12px"><span class="sub" style="margin:0">Nome da filial</span><input id="rtfil-nome" ${ed}></label>
        <label style="display:flex;flex-direction:column;gap:3px;font-size:12px"><span class="sub" style="margin:0">Estado (UF)</span><input id="rtfil-uf" maxlength="2" ${ed}></label>
        <label style="display:flex;flex-direction:column;gap:3px;font-size:12px"><span class="sub" style="margin:0">Município</span><input id="rtfil-mun" ${ed}></label>
        <label style="display:flex;flex-direction:column;gap:3px;font-size:12px"><span class="sub" style="margin:0">Tipo de operação</span><select id="rtfil-tipo" ${ed}>${TIPOS.map(t => `<option>${t}</option>`).join("")}</select></label>
        <label style="display:flex;flex-direction:column;gap:3px;font-size:12px"><span class="sub" style="margin:0">Produtos / segmento da filial</span><select id="rtfil-seg" ${ed}><option value="">Igual ao da matriz</option>${B.SEG.map(s => `<option value="${s.id}">${esc(s.n)}</option>`).join("")}</select></label>
        <label style="display:flex;flex-direction:column;gap:3px;font-size:12px"><span class="sub" style="margin:0">Participação na receita (%)</span><input id="rtfil-share" inputmode="decimal" ${ed}></label>
        <label style="display:flex;flex-direction:column;gap:3px;font-size:12px"><span class="sub" style="margin:0">Carga de ICMS no estado (% da receita, opcional)</span><input id="rtfil-icms" inputmode="decimal" ${ed}></label>
        <label style="display:flex;flex-direction:column;gap:3px;font-size:12px"><span class="sub" style="margin:0">Benefício de ICMS (% do ICMS, opcional)</span><input id="rtfil-benef" inputmode="decimal" ${ed}></label>
        <label style="display:flex;flex-direction:column;gap:3px;font-size:12px;grid-column:1/-1"><span class="sub" style="margin:0">Observação (operação, clientes, benefício)</span><input id="rtfil-obs" ${ed}></label></div>
        <div style="display:flex;gap:6px;margin-top:8px"><button type="button" class="btn sm primary" id="rtfil-add" ${ed}>Incluir filial</button><span class="sub" id="rtfil-info" style="margin:0;font-size:12px"></span></div></details>`;
    return `<div class="card" style="display:flex;flex-direction:column;gap:12px"><div><div class="eyebrow">Matriz e filiais · estudo único da empresa contratante, com o detalhe de cada estabelecimento</div><h3 style="margin:2px 0 0">Filiais</h3></div>
      ${ex ? `<div class="banner" style="font-size:12.5px">Empresa-modelo com filiais de exemplo, para demonstração. Ao incluir uma filial aqui, a lista passa a ser a cadastrada.</div>` : ""}
      ${F.length ? `<div class="dd-kpis">${kp("Estabelecimentos", String(F.length + 1), "")}${kp("Carga consolidada hoje → 2033", `${pcs(R.atual)} → ${pcs(R.fim.c)}`, R.dc2033 > 0 ? "var(--bad)" : "var(--ok,#2fbf71)")}${kp("EBITDA consolidado 2033", miP(R.de2033), R.de2033 < 0 ? "var(--bad)" : "var(--ok,#2fbf71)")}${kp("Estados", String(new Set([String(x.e.uf || "").toUpperCase(), ...F.map(f => String(f.uf).toUpperCase())]).size), "")}</div>${tabela(x, ed, true)}` : `<div class="empty" style="font-size:13px">Sem filiais cadastradas: o estudo considera só a matriz. Cadastre as filiais para calcular cada estabelecimento com o seu estado, produto, ICMS e benefício, e consolidar o resultado.</div>`}
      <div class="sub" style="margin:0;font-size:12px">Por que separar: até 2032 cada filial paga o ICMS do seu estado (alíquota, substituição e benefício próprios); o IBS passa a ser do destino; benefícios estaduais acabam entre 2029 e 2032; Zona Franca e Áreas de Livre Comércio têm regra própria. A consolidação entra no diagnóstico, no dossiê e na Órbita da empresa.</div>
      ${form}</div>`; }
  function bind(h, x, salvar){ const cn = $("#rtfil-cnpj", h), inf = $("#rtfil-info", h);
    if (cn) cn.onchange = async () => { const d = cn.value.replace(/\D/g, ""); if (d.length !== 14 || typeof ORG === "undefined") return; inf.textContent = "Consultando a Receita Federal…";
      try{ const r = await ORG.receita(d); $("#rtfil-nome", h).value = r.fantasia || r.razao || ""; $("#rtfil-uf", h).value = r.uf || ""; $("#rtfil-mun", h).value = r.municipio || ""; inf.textContent = `${r.situacao || ""} · CNAE ${r.cnae || ""} ${r.cnaeDesc || ""}`; }catch(er){ inf.textContent = "Consulta indisponível agora: preencha à mão."; } };
    const ad = $("#rtfil-add", h); if (ad) ad.onclick = () => { const v = id => ($("#" + id, h).value || "").trim(), uf = v("rtfil-uf").toUpperCase(); if (!v("rtfil-nome") || uf.length !== 2) return toast("Informe o nome e o estado (UF) da filial"); if (!(+v("rtfil-share").replace(",", ".") > 0)) return toast("Informe a participação da filial na receita (%)");
      const f = {id:"f" + Date.now().toString(36), nome:v("rtfil-nome"), cnpj:v("rtfil-cnpj"), uf, municipio:v("rtfil-mun").toUpperCase(), tipo:v("rtfil-tipo"), seg:v("rtfil-seg"), share:+v("rtfil-share").replace(",", "."), icms:v("rtfil-icms").replace(",", "."), benef:v("rtfil-benef").replace(",", "."), obs:v("rtfil-obs")};
      salvar({filiais:[...(proprias(x.e) || []), f]}); };
    $$("[data-rtfil-del]", h).forEach(b => b.onclick = () => { if (confirm("Excluir esta filial do estudo?")) salvar({filiais:(proprias(x.e) || []).filter(f => f.id !== b.dataset.rtfilDel)}); });
    $$("[data-rtfil-ver]", h).forEach(b => b.onclick = () => abrirFilial(x.id, b.dataset.rtfilVer)); }
  /* dossiê da filial (na tela) */
  function abrirFilial(id, fid){ const x = KT_RTC.empresas().find(y => y.id === id); if (!x) return; const U = unidades(x) || [], z = U.find(q => q.f && q.f.id === fid); if (!z) return; const {u, f, n} = z, N = notas(x.e, f, u);
    S.rtAberta = null; sheet(`<div class="sheet-h"><div><div class="eyebrow">Dossiê da filial · ${esc(x.e.nome || "")}</div><h2>${esc(f.nome)} · ${esc(f.uf)}</h2></div><button type="button" class="x" data-x aria-label="Fechar">×</button></div>
      <div class="sheet-b" style="display:flex;flex-direction:column;gap:12px"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span style="background:${COR[n]};color:${n === "aten" ? "#1b1300" : "#fff"};font-weight:800;font-size:12px;padding:4px 10px;border-radius:99px">${NOM[n]}</span><span class="sub" style="margin:0;font-size:12.5px">${esc([f.tipo, f.municipio, f.uf, f.cnpj].filter(Boolean).join(" · "))}</span></div>
        <div class="dd-kpis">${kp("Receita/ano", `${miP(u.p.rb)} (${pcs(u.shareUn, 0)} da empresa)`)}${kp("Carga hoje → 2033", `${pcs(u.atual)} → ${pcs(u.fim.c)}`, u.dc2033 > 0 ? "var(--bad)" : "var(--ok,#2fbf71)")}${kp("EBITDA 2033", miP(u.de2033), u.de2033 < 0 ? "var(--bad)" : "var(--ok,#2fbf71)")}${kp("Benefício de ICMS em risco", u.benefAno ? miP(u.benefAno) + "/ano" : "—")}</div>
        <div class="tbl"><table><thead><tr><th>Ano</th><th class="dd-num">Carga</th><th class="dd-num">Variação</th><th class="dd-num">EBITDA</th></tr></thead><tbody>${u.anos.map(a => `<tr><td>${a.y}</td><td class="dd-num">${pcs(a.c)}</td><td class="dd-num">${R_.ppP(a.dc)}</td><td class="dd-num">${mi(a.de)}</td></tr>`).join("")}</tbody></table></div>
        <div><b style="font-size:13.5px">Pontos da filial</b><ul style="margin:6px 0 0;padding-left:18px;font-size:12.5px">${N.map(t => `<li>${esc(t)}</li>`).join("") || "<li>Sem pontos específicos com os dados atuais.</li>"}</ul></div>
        ${f.obs ? `<div style="font-size:12.5px"><b>Observação:</b> ${esc(f.obs)}</div>` : ""}
        <p class="sub" style="margin:0;font-size:11.5px">A filial faz parte do estudo único da empresa contratante: o diagnóstico, o dossiê e o Plano B consolidam todas as unidades. Premissas da filial: segmento ${esc((B.SEG.find(s => s.id === (f.seg || x.R?.p.seg?.id)) || {}).n || "da matriz")}, carga de ICMS ${f.icms ? f.icms + "%" : "do segmento"}, benefício ${f.benef ? f.benef + "%" : "nenhum"}.</p></div>`); }
  /* seção para o dossiê em PDF */
  function secaoPdf(P, x, sec, par){ const U = unidades(x); if (!U) return; const rr = window.KT_REL; sec("Matriz e filiais");
    par("Estudo único da empresa contratante: cada estabelecimento calculado com o seu estado, produto, ICMS e benefício, e o resultado consolidado nas demais seções.", {size:9});
    rr.tab(P, ["Estabelecimento", "Receita/ano", "Hoje", "2033", "EBITDA 2033", "Nível"], U.map(({u, n}) => [u.nomeUn, miP(u.p.rb), pcs(u.atual), pcs(u.fim.c), miP(u.de2033), NOM[n]]), [.36, .14, .1, .1, .16, .14]);
    U.filter(z => z.f).forEach(({u, f}) => { const N = notas(x.e, f, u); if (!N.length) return; P.h2(`${f.nome} (${f.uf})`); N.forEach(t => par("• " + t, {size:8.8})); }); }
  /* aba na ficha */
  window.KT_RTFIL = {cidade, lista, unidades, nivelUn, notas, view, bind, abrirFilial, secaoPdf, EXFIL, COR, NOM, proprias};
})();
