/* ================= KINSEY COLLECTIONS · PROSPECÇÃO =================
   Prospects (coleção "prospects"): listas importadas (Econodata, Ramper, associações, planilhas próprias) com CNPJ,
   segmento, contato e contas a receber estimadas; filtros da Kinsey Collections (pessoa jurídica com recebíveis a
   partir de R$ 500 mil); funil até a proposta e a promoção a credor (N1), com a proposta pré-preenchida.
   Indicações do sistema:
   - dados abertos da CVM: o cadastro de fundos (registro_fundo / registro_classe ou cad_fi) ranqueia administradores e
     gestores de FIDC pelo número de fundos e patrimônio; o Informe Mensal de FIDC (tab_I) aponta os fundos com maior
     volume de direitos creditórios vencidos e inadimplidos, os de maior aderência ao serviço;
   - associações setoriais e sindicatos patronais de setores com contas a receber elevadas e inadimplência estrutural
     (política 3.1 e 3.2), como canais de originação (N2). */
if (window.KT_COL) (() => {
  const C = KT_COL, {brl, brlC, pc, dBR, hoje, valor, nrm, dig} = C;
  const ST = [["novo", "Novo"], ["contato", "Em contato"], ["reuniao", "Reunião"], ["proposta", "Proposta enviada"], ["cliente", "Cliente"], ["fora", "Descartado"]];
  const TIPOS = ["FIDC", "Gestora de FIDC", "Administradora fiduciária", "Securitizadora", "Distribuidora médico-hospitalar", "Indústria", "Prestador de serviços", "Comércio atacadista", "Associação / sindicato", "Outra empresa"];
  /* canais setoriais (política 3.1): nomes de entidades conhecidas, para conferência e contato institucional */
  const CANAIS = [
    ["Saúde · distribuidores e consignação", "ABRAIDI · Associação Brasileira de Importadores e Distribuidores de Produtos para Saúde", "Distribuidores de OPME e materiais em consignação em hospitais, com faturamento após o consumo e atraso frequente (política 3.1, b)"],
    ["Saúde · indústria", "ABIMED · Associação Brasileira da Indústria de Tecnologia para Saúde", "Fabricantes de equipamentos e dispositivos médicos com contas a receber de hospitais e operadoras"],
    ["Saúde · indústria", "ABIMO · Associação Brasileira da Indústria de Dispositivos Médicos", "Fornecedores de hospitais públicos e privados"],
    ["Saúde · farmacêutico", "Sindusfarma · Sindicato da Indústria de Produtos Farmacêuticos", "Recebíveis de distribuidores, hospitais e governo"],
    ["Fundos de recebíveis", "ANFIDC · Associação Nacional dos Participantes em Fundos de Investimento em Direitos Creditórios", "FIDCs multicedentes e multissacados, com carteiras vencidas para cobrança"],
    ["Fomento mercantil", "ANFAC · Associação Nacional das Sociedades de Fomento Mercantil", "Factorings e securitizadoras com títulos inadimplidos"],
    ["Mercado de capitais", "ANBIMA · Associação Brasileira das Entidades dos Mercados Financeiro e de Capitais", "Gestoras e administradoras de FIDC (mapeamento e eventos do setor)"],
    ["Atacado e distribuição", "ABAD · Associação Brasileira de Atacadistas e Distribuidores", "Grandes carteiras de pessoa jurídica no varejo e atacado"],
    ["Indústria", "ABIMAQ · Associação Brasileira da Indústria de Máquinas e Equipamentos", "Vendas a prazo com valores altos por cliente"],
    ["Indústria química", "ABIQUIM · Associação Brasileira da Indústria Química", "Fornecimento recorrente a indústrias, com prazos longos"],
    ["Construção", "SindusCon-SP · Sindicato da Indústria da Construção Civil de SP", "Construtoras e fornecedores com medições e retenções em aberto"],
    ["Infraestrutura", "ABDIB · Associação Brasileira da Infraestrutura e Indústrias de Base", "Contratos com concessionárias e poder público"],
    ["Indústria em geral", "FIESP / CIESP · Federação e Centro das Indústrias do Estado de São Paulo", "Base ampla de indústrias; departamentos jurídico e de crédito"]
  ];
  S.prospects = S.prospects || [];
  const lista = () => (S.prospects || []).filter(p => p.tipoCad !== "canal");
  const salvar = (id, o) => save(Store.set("prospects", id, o)), atualizar = (p, patch) => save(Store.update("prospects", p.id, patch));
  const filtro = p => { const v = valor(p.recebiveis); return v == null ? {ok:null, txt:"Recebíveis a apurar"} : C.elegivel(p.doc || "00000000000000", v); };

  function telaProspects(host){
    const f = S.kcPf || "ativos", q = nrm(S.kcPq || ""), L = lista().filter(p => (f === "todos" || (f === "ativos" ? p.status !== "fora" && p.status !== "cliente" : p.status === f)) && (!q || nrm([p.nome, p.doc, p.segmento, p.uf].join(" ")).includes(q))).sort((a, b) => (valor(b.recebiveis) || 0) - (valor(a.recebiveis) || 0));
    host.innerHTML = `<div class="card" style="display:flex;flex-direction:column;gap:12px"><div class="head" style="margin:0"><div><div class="eyebrow">Comercial · prospecção</div><h3>Prospects</h3><p class="sub" style="margin:2px 0 0">Empresas, fundos e securitizadoras com contas a receber vencidas. Filtro Kinsey Collections: pessoa jurídica com recebíveis a partir de ${brlC(C.P().filtro.pjMin)}; pessoa física só a partir de ${brlC(C.P().filtro.pfMin)}.</p></div>
        <div class="kc-row">${C.ed() && C.souSocio() ? `<button type="button" class="btn" id="kpr-i">Importar lista</button><button type="button" class="btn" id="kpr-x">Exportar lista</button>` : ""}${C.ed() ? `<button type="button" class="btn primary" id="kpr-n">Novo prospect</button>` : ""}</div></div>
      ${C.souSocio() ? "" : `<p class="sub" style="margin:0;font-size:12.5px">Importar e exportar listas: só os administradores do sistema.</p>`}
      <div class="kc-row"><input id="kpr-q" placeholder="Buscar nome, CNPJ, segmento, UF" value="${esc(S.kcPq || "")}" style="flex:1;min-width:200px"><select id="kpr-f">${[["ativos", "Em andamento"], ...ST, ["todos", "Todos"]].map(([k, l]) => `<option value="${k}" ${f === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
      ${L.length ? `<div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Prospect</th><th>Tipo · segmento</th><th>UF</th><th class="n">Recebíveis</th><th>Filtro</th><th>Situação</th></tr></thead><tbody>${L.map(p => { const e = filtro(p); return `<tr data-k="${p.id}"><td><b>${esc(p.nome)}</b><br><span class="sub mono" style="font-size:11.5px">${esc(p.doc || "")}</span></td><td>${esc([p.tipo, p.segmento].filter(Boolean).join(" · "))}</td><td>${esc(p.uf || "")}</td><td class="n">${valor(p.recebiveis) ? brlC(valor(p.recebiveis)) : "—"}</td><td><span class="kc-tag ${e.ok === null ? "" : e.ok ? "verde" : "verm"}">${esc(e.txt)}</span></td><td><span class="kc-tag azul">${esc((ST.find(s => s[0] === p.status) || ST[0])[1])}</span></td></tr>`; }).join("")}</tbody></table></div>` : `<p class="sub">Nenhum prospect nesta seleção. Importe uma lista ou use as indicações do sistema.</p>`}</div>`;
    $("#kpr-q").oninput = e => { S.kcPq = e.target.value; clearTimeout(e.target._t); e.target._t = setTimeout(() => { telaProspects(host); const n = $("#kpr-q"); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 300); };
    $("#kpr-f").onchange = e => { S.kcPf = e.target.value; telaProspects(host); };
    if ($("#kpr-n")) $("#kpr-n").onclick = () => ficha({}); if ($("#kpr-i")) $("#kpr-i").onclick = importar;
    if ($("#kpr-x")) $("#kpr-x").onclick = async () => { if (!C.souSocio()) return;
      const cab = ["Razão social", "CNPJ", "Tipo", "Segmento", "Contas a receber (R$)", "Devedores", "Contato", "E-mail", "Telefone", "UF", "Município", "Situação", "Filtro", "Origem", "Anotações"].map(v => ({v, s:"h"}));
      const rows = L.map(p => [p.nome || "", p.doc || "", p.tipo || "", p.segmento || "", valor(p.recebiveis) != null ? {v:valor(p.recebiveis), s:"m"} : "", p.devedores || "", p.contato || "", p.email || "", p.fone || "", p.uf || "", p.municipio || "", (ST.find(s => s[0] === p.status) || ST[0])[1], filtro(p).txt, p.origem || "", p.obs || ""]);
      C.baixaXlsx([{nome:"Prospects", larguras:[40, 20, 22, 22, 18, 10, 26, 28, 16, 6, 18, 16, 30, 20, 40], linhas:[[{v:"Kinsey Collections · lista de prospects", s:"t"}], [`Exportada em ${dBR(hoje())} por ${Store.me?.email || "sócio responsável"} · ${L.length} prospect(s) · uso restrito (LGPD)`], [], cab, ...rows]}], "prospects");
      await save(Store.set("config", "col_export_log", {ultimo:{em:nowISO(), por:Store.me?.email || "", qtd:L.length, filtro:S.kcPf || "ativos"}})); toast(`${L.length} prospect(s) exportado(s)`); };
    $$("[data-k]", host).forEach(r => r.onclick = () => ficha((S.prospects || []).find(p => p.id === r.dataset.k)));
  }
  function ficha(p){
    const novo = !p.id, e = filtro(p);
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">Prospect${p.origem ? " · " + esc(p.origem) : ""}</div><h2>${esc(p.nome || "Novo prospect")}</h2></div></div>
      <form class="sheet-b" id="kpf" novalidate style="display:flex;flex-direction:column;gap:12px">${novo ? "" : `<div class="kc-row"><span class="kc-tag ${e.ok ? "verde" : e.ok === false ? "verm" : ""}">${esc(e.txt)}</span></div>`}<div class="form">
        <div class="fld"><label for="kpf-n">Nome / razão social</label><input id="kpf-n" value="${esc(p.nome || "")}"></div><div class="fld"><label for="kpf-d">CNPJ</label><input id="kpf-d" value="${esc(p.doc || "")}"></div>
        <div class="fld"><label for="kpf-t">Tipo</label><select id="kpf-t">${TIPOS.map(t => `<option ${p.tipo === t ? "selected" : ""}>${t}</option>`).join("")}</select></div><div class="fld"><label for="kpf-s">Segmento</label><input id="kpf-s" value="${esc(p.segmento || "")}"></div>
        <div class="fld"><label for="kpf-r">Contas a receber vencidas (estimativa, R$)</label><input id="kpf-r" inputmode="decimal" value="${esc(p.recebiveis || "")}"></div><div class="fld"><label for="kpf-dv">Nº de devedores</label><input id="kpf-dv" inputmode="numeric" value="${esc(p.devedores || "")}"></div>
        <div class="fld"><label for="kpf-c">Contato (nome e cargo)</label><input id="kpf-c" value="${esc(p.contato || "")}"></div><div class="fld"><label for="kpf-e">E-mail</label><input id="kpf-e" value="${esc(p.email || "")}"></div>
        <div class="fld"><label for="kpf-f">Telefone</label><input id="kpf-f" value="${esc(p.fone || "")}"></div><div class="fld"><label for="kpf-u">UF / município</label><input id="kpf-u" value="${esc([p.uf, p.municipio].filter(Boolean).join(" / "))}"></div>
        <div class="fld"><label for="kpf-as">Associação / entidade</label><input id="kpf-as" placeholder="Ex.: ABRAIDI" value="${esc(p.associacao || "")}"></div>
        <div class="fld"><label for="kpf-st">Situação</label><select id="kpf-st">${ST.map(([k, l]) => `<option value="${k}" ${(p.status || "novo") === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
        <div class="fld full"><label for="kpf-o">Anotações</label><textarea id="kpf-o" rows="3">${esc(p.obs || "")}</textarea></div></div>
        ${novo || !window.KC_ROT ? "" : `<div class="kc-row"><button type="button" class="btn primary" id="kpf-em">E-mail de prospecção</button><button type="button" class="btn primary" id="kpf-wa">WhatsApp</button>${(p.contatos || []).length ? `<span class="sub" style="font-size:12px">${p.contatos.length} contato(s) · último em ${dBR(String(p.ultimoContato || "").slice(0, 10))} por ${esc((p.contatos.at(-1) || {}).canal || "")}</span>` : ""}</div>`}
        <div class="kc-row">${novo ? "" : `<button type="button" class="btn gold" id="kpf-p">Gerar proposta pré-preenchida</button><button type="button" class="btn" id="kpf-m">Promover a credor (N1)</button><button type="button" class="btn ghost" id="kpf-x">Excluir</button>`}<span class="kc-sp"></span><button type="submit" class="btn primary">Gravar</button></div></form>`);
    const ler = () => { const [uf, ...mu] = $("#kpf-u").value.split("/").map(s => s.trim()); return {nome:$("#kpf-n").value.trim(), doc:$("#kpf-d").value.trim(), tipo:$("#kpf-t").value, segmento:$("#kpf-s").value.trim(), recebiveis:$("#kpf-r").value.trim(), devedores:$("#kpf-dv").value.trim(), contato:$("#kpf-c").value.trim(), email:$("#kpf-e").value.trim(), fone:$("#kpf-f").value.trim(), uf:(uf || "").toUpperCase().slice(0, 2), municipio:mu.join("/"), associacao:$("#kpf-as").value.trim(), status:$("#kpf-st").value, obs:$("#kpf-o").value}; };
    $("#kpf").onsubmit = async ev => { ev.preventDefault(); const o = ler(); if (!o.nome){ toast("Informe o nome"); return; } if (novo) await salvar("pr-" + uid(), {...o, criadoEm:nowISO(), criadoPor:Store.me?.email || "", origem:"manual"}); else await atualizar(p, o); close(); toast("Prospect gravado"); };
    if (novo) return;
    if ($("#kpf-em")) { const vai = t => async () => { const o = ler(); await atualizar(p, o); close(); KC_ROT.enviar({...p, ...o}, t); }; $("#kpf-em").onclick = vai("email"); $("#kpf-wa").onclick = vai("whats"); }
    $("#kpf-p").onclick = async () => { await atualizar(p, {...ler(), status:"proposta"}); close(); KT_PROP.nova({prospectId:p.id, credorId:p.credorId || ""}); };
    $("#kpf-m").onclick = async () => { const o = ler(); let id = p.credorId; const d = dig(o.doc), ex = S.suppliers.find(s => s.nivel === "N1" && d && dig(s.doc) === d); if (ex) id = ex.id;
      if (!id){ id = "cr-" + uid(); const c = UF_CENTER[o.uf] || [-23.55, -46.63]; await Store.set("suppliers", id, {nivel:"N1", tipo:/FIDC/.test(o.tipo) ? "FIDC" : /Securit/.test(o.tipo) ? "Securitizadora" : /Gestora|Administradora/.test(o.tipo) ? "Gestora / administradora (cliente)" : /médico/.test(o.tipo) ? "Distribuidora médico-hospitalar" : /Indústria/.test(o.tipo) ? "Indústria" : "Outra empresa credora", nome:o.nome, doc:o.doc, uf:o.uf || "SP", municipio:o.municipio, lat:c[0], lng:c[1], pais:"Brasil", parentId:"", contatoNome:o.contato, email:o.email, col:{carteira:valor(o.recebiveis)}, criadoEm:nowISO(), insp:{}, balanco:{}, invest:{}}); }
      await atualizar(p, {...o, status:"cliente", credorId:id}); close(); toast("Promovido a credor (N1)"); };
    $("#kpf-x").onclick = () => confirmBox(`Excluir o prospect ${p.nome}?`, "Excluir", async () => { await save(Store.del("prospects", p.id)); close(); });
  }
  const MAPA = {nome:/raz[aã]o|nome|empresa|denomina/, doc:/cnpj/, tipo:/^tipo/, segmento:/segmento|setor|cnae|atividade/, recebiveis:/receb|carteira|inadimpl|contas a receber|valor/, devedores:/devedores|sacados/, contato:/contato|decisor|respons/, email:/e-?mail/, fone:/telefone|celular|fone/, uf:/^uf$|estado/, municipio:/munic|cidade/, associacao:/associa|entidade/};
  function importar(){
    if (!C.souSocio()){ toast("Só os administradores importam listas"); return; }
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">Prospecção</div><h2>Importar lista</h2></div></div><div class="sheet-b" style="display:flex;flex-direction:column;gap:10px"><p class="sub">Excel ou CSV com: razão social, CNPJ, segmento, contas a receber (estimativa), nº de devedores, contato, e-mail, telefone, UF e município. CNPJs já cadastrados são atualizados, não duplicados.</p><input type="file" id="kpi-f" accept=".xlsx,.ods,.csv,.txt"><div id="kpi-r"></div></div>`);
    $("#kpi-f").onchange = async e => { const f = e.target.files[0]; if (!f) return; let L; try{ L = C.colunas(await C.lerTabela(f), MAPA).filter(x => String(x.nome || "").trim()); }catch(x){ $("#kpi-r").innerHTML = `<p class="err">Não foi possível ler o arquivo.</p>`; return; }
      const ok = L.filter(x => { const v = valor(x.recebiveis); return v == null || C.elegivel(x.doc || "00000000000000", v).ok; });
      $("#kpi-r").innerHTML = `<p>${L.length} linha(s) · ${ok.length} dentro do filtro ou sem valor informado.</p><label class="check"><input type="checkbox" id="kpi-all"> Importar também as abaixo do valor mínimo (marcadas como descartadas)</label><button type="button" class="btn primary" id="kpi-go">Importar</button>`;
      $("#kpi-go").onclick = async () => { const sel = $("#kpi-all").checked ? L : ok; let n = 0, u = 0;
        for (const x of sel){ const o = {nome:String(x.nome).trim(), doc:String(x.doc || "").trim(), tipo:String(x.tipo || "Outra empresa"), segmento:String(x.segmento || ""), recebiveis:String(x.recebiveis || ""), devedores:String(x.devedores || ""), contato:String(x.contato || ""), email:String(x.email || ""), fone:String(x.fone || ""), uf:String(x.uf || "").toUpperCase().slice(0, 2), municipio:String(x.municipio || ""), associacao:String(x.associacao || "")};
          const v = valor(o.recebiveis), dentro = v == null || C.elegivel(o.doc || "00000000000000", v).ok, d = dig(o.doc), ex = d && S.prospects.find(p => dig(p.doc) === d);
          if (ex){ await atualizar(ex, o); u++; } else { await salvar("pr-" + uid(), {...o, status:dentro ? "novo" : "fora", origem:"lista " + f.name, criadoEm:nowISO(), criadoPor:Store.me?.email || ""}); n++; } }
        close(); toast(`${n} novo(s), ${u} atualizado(s)`); };
    };
  }

  /* ---------------- indicações: CVM e canais ---------------- */
  function telaIndicacoes(host){
    const R = S.kcCvm;
    host.innerHTML = `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="head" style="margin:0"><div><div class="eyebrow">Comercial · indicações do sistema</div><h3>FIDCs, gestoras e administradoras (dados abertos da CVM)</h3>
        <p class="sub" style="margin:2px 0 0">Baixe em dados.cvm.gov.br o cadastro de fundos (<b>registro_fundo_classe.zip</b>: registro_fundo.csv e registro_classe.csv, ou cad_fi.csv) e, para achar quem tem mais créditos vencidos, o <b>Informe Mensal de FIDC</b> (inf_mensal_fidc_AAAAMM.zip, arquivo tab_I). Importe os CSVs aqui (pode selecionar vários).</p></div></div>
        <div class="kc-row"><input type="file" id="kcv-f" accept=".csv,.txt" multiple><a class="btn ghost" href="https://dados.cvm.gov.br/dataset/fi-cad" target="_blank" rel="noopener">Cadastro de fundos (CVM)</a><a class="btn ghost" href="https://dados.cvm.gov.br/dataset/fidc-doc-inf_mensal" target="_blank" rel="noopener">Informe mensal FIDC (CVM)</a></div><div id="kcv-r"></div></div>
      <div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="eyebrow">Associações e sindicatos com carteiras de recebíveis relevantes (canais de originação · N2)</div>
        <p class="sub" style="margin:0;font-size:12.5px">Contato institucional: apresentação da Kinsey Collections aos associados. Sem captação de clientela para a advocacia nem divisão de honorários (Código de Ética da OAB, arts. 39 a 47).</p>
        <div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Setor</th><th>Entidade</th><th>Por que</th><th></th></tr></thead><tbody>${CANAIS.map(([s, n, w], i) => `<tr><td>${esc(s)}</td><td><b>${esc(n)}</b></td><td style="font-size:12.5px">${esc(w)}</td><td>${C.ed() ? `<button type="button" class="btn ghost" data-cn="${i}">Incluir como canal</button>` : ""}</td></tr>`).join("")}</tbody></table></div></div>`;
    $$("[data-cn]", host).forEach(b => b.onclick = async () => { const [s, n] = CANAIS[+b.dataset.cn], nome = n.split(" · ")[0]; if (S.suppliers.some(x => x.nivel === "N2" && nrm(x.nome) === nrm(nome))){ toast("Canal já cadastrado"); return; }
      await Store.set("suppliers", "cn-" + uid(), {nivel:"N2", tipo:/Sindicato|Sindus|FIESP/.test(n) ? "Sindicato patronal" : "Associação setorial", nome, uf:"SP", municipio:"São Paulo", lat:-23.56 + Math.random() * .05, lng:-46.65 + Math.random() * .05, pais:"Brasil", parentId:"", obs:n + " · " + s, criadoEm:nowISO(), insp:{}, balanco:{}, invest:{}}); toast("Canal incluído (N2)"); });
    $("#kcv-f").onchange = async e => { const fs = [...e.target.files]; if (!fs.length) return; $("#kcv-r").innerHTML = `<p class="sub">Lendo ${fs.length} arquivo(s)…</p>`;
      const fundos = new Map(), inf = new Map(), classes = new Map();
      for (const f of fs){ const buf = await f.arrayBuffer(), t = new TextDecoder("latin1").decode(buf), rows = C.csv(t); if (!rows.length) continue; const H = rows[0].map(h => h.trim().toUpperCase()), ix = k => H.indexOf(k);
        if (ix("TAB_I2A2_VL_CRED_VENC_INAD") >= 0 || H.some(h => /^TAB_I/.test(h))){ const c = ix("CNPJ_FUNDO_CLASSE") >= 0 ? ix("CNPJ_FUNDO_CLASSE") : ix("CNPJ_FUNDO"), n = ix("DENOM_SOCIAL"), ad = ix("ADMIN"), cad = ix("CNPJ_ADMIN"), cart = ix("TAB_I2_VL_CARTEIRA"), ven = ["TAB_I2A2_VL_CRED_VENC_INAD", "TAB_I2A3_VL_CRED_INAD", "TAB_I2A5_VL_CRED_VENCIDO_PENDENTE", "TAB_I2A6_VL_CRED_EMP_RECUP", "TAB_I2A8_VL_CRED_ACAO_JUDIC", "TAB_I2B2_VL_CRED_VENC_INAD", "TAB_I2B3_VL_CRED_INAD"].map(ix).filter(i => i >= 0), dtc = ix("DT_COMPTC");
          rows.slice(1).forEach(r => { const k = dig(r[c]); if (!k) return; const v = ven.reduce((a, i) => a + (parseFloat(r[i]) || 0), 0); inf.set(k, {cnpj:r[c], nome:r[n], admin:r[ad], cnpjAdmin:r[cad], carteira:parseFloat(r[cart]) || 0, vencido:v, data:r[dtc]}); }); continue; }
        if (ix("CNPJ_FUNDO") >= 0 && ix("TP_FUNDO") >= 0 && ix("ADMIN") >= 0){ const tp = ix("TP_FUNDO"), cl = ix("CLASSE"), sit = ix("SIT");
          rows.slice(1).forEach(r => { if (!/FIDC/i.test((r[tp] || "") + " " + (r[cl] || ""))) return; if (sit >= 0 && /CANCEL/i.test(r[sit])) return; fundos.set(dig(r[ix("CNPJ_FUNDO")]), {cnpj:r[ix("CNPJ_FUNDO")], nome:r[ix("DENOM_SOCIAL")], admin:r[ix("ADMIN")], cnpjAdmin:r[ix("CNPJ_ADMIN")], gestor:r[ix("GESTOR")], cnpjGestor:r[ix("CPF_CNPJ_GESTOR")], pl:parseFloat(r[ix("VL_PATRIM_LIQ")]) || 0}); }); continue; }
        const cf = H.findIndex(h => h === "CNPJ_FUNDO"), idr = H.findIndex(h => h === "ID_REGISTRO_FUNDO");
        if (H.includes("TIPO_CLASSE")){ rows.slice(1).forEach(r => { if (/FIDC/i.test(r[ix("TIPO_CLASSE")])) classes.set(r[idr], {pl:parseFloat(r[ix("PATRIMONIO_LIQUIDO")]) || 0, publico:r[ix("PUBLICO_ALVO")], custodiante:r[ix("CUSTODIANTE")]}); }); continue; }
        if (cf >= 0 && H.includes("ADMINISTRADOR")){ const tp = ix("TIPO_FUNDO"), sit = ix("SITUACAO");
          rows.slice(1).forEach(r => { if (tp >= 0 && !/FIDC/i.test(r[tp])) return; if (sit >= 0 && /cancel/i.test(r[sit])) return; fundos.set(dig(r[cf]), {cnpj:r[cf], nome:r[ix("DENOMINACAO_SOCIAL")], admin:r[ix("ADMINISTRADOR")], cnpjAdmin:r[ix("CNPJ_ADMINISTRADOR")], gestor:r[ix("GESTOR")], cnpjGestor:r[ix("CPF_CNPJ_GESTOR")], pl:parseFloat(r[ix("PATRIMONIO_LIQUIDO")]) || 0, id:r[idr]}); }); }
      }
      fundos.forEach(f => { const c = classes.get(f.id); if (c && !f.pl) f.pl = c.pl; });
      S.kcCvmManual = true; S.kcCvm = {fundos:[...fundos.values()], inf:[...inf.values()]}; mostraCvm();
    };
    if (!S.kcCvm && S.kcFidcAuto) S.kcCvm = {fundos:[], inf:[], auto:S.kcFidcAuto};
    if (S.kcCvm) mostraCvm();
  }
  function mostraCvm(){
    const R = S.kcCvm, host = $("#kcv-r"); if (!R || !host) return;
    const ag = k => { const m = new Map(); R.fundos.forEach(f => { const n = f[k]; if (!n) return; const x = m.get(n) || {nome:n, cnpj:f[k === "admin" ? "cnpjAdmin" : "cnpjGestor"], n:0, pl:0}; x.n++; x.pl += f.pl; m.set(n, x); }); return [...m.values()].sort((a, b) => b.pl - a.pl).slice(0, 25); };
    const AU = R.auto, G = AU ? AU.gestoras || [] : ag("gestor"), A = AU ? AU.administradoras || [] : ag("admin"), I = AU ? (AU.fundos || []).slice(0, 60) : R.inf.filter(x => x.vencido > 0).sort((a, b) => b.vencido - a.vencido).slice(0, 40);
    const tab = (L, tit, tipo) => L.length ? `<div class="eyebrow">${tit}</div><div class="kc-wrap" style="max-height:300px;overflow:auto"><table class="kc-tbl"><thead><tr><th>${tipo === "fundo" ? "Fundo" : "Instituição"}</th><th>CNPJ</th><th class="n">${tipo === "fundo" ? "Vencidos / inadimplidos" : "FIDCs"}</th><th class="n">${tipo === "fundo" ? "Carteira" : "Patrimônio"}</th><th></th></tr></thead><tbody>${L.map((x, i) => `<tr><td>${esc(x.nome)}${tipo === "fundo" && x.admin ? `<br><span class="sub" style="font-size:11.5px">adm. ${esc(x.admin)}</span>` : ""}</td><td class="mono" style="font-size:12px">${esc(x.cnpj || "")}</td><td class="n">${tipo === "fundo" ? brlC(x.vencido) + ` <span class="sub">(${x.carteira ? pc(x.vencido / x.carteira * 100, 0) : "—"})</span>` : x.n}</td><td class="n">${brlC(tipo === "fundo" ? x.carteira : x.pl)}</td><td>${C.ed() ? `<button type="button" class="btn ghost" data-add="${tipo}:${i}">Prospect</button>` : ""}</td></tr>`).join("")}</tbody></table></div>` : "";
    host.innerHTML = `<p class="sub">${AU ? `<span class="kc-tag verde">automático</span> CVM atualizada em ${dt(AU.em)} · ${AU.nFidc || 0} FIDCs ativos · informe mensal ${esc(String(AU.competencia || "").replace(/(\d{4})(\d{2})/, "$2/$1"))}` : `${R.fundos.length} FIDC(s) no cadastro · ${R.inf.length} no informe mensal.`}</p>${tab(I, "Fundos com maior volume de direitos creditórios vencidos e inadimplidos (informe mensal)", "fundo")}${tab(G, "Gestoras de FIDC por patrimônio (quem contrata o agente de cobrança)", "gestor")}${tab(A, "Administradoras de FIDC por patrimônio", "admin")}`;
    $$("[data-add]", host).forEach(b => b.onclick = async () => { const [t, i] = b.dataset.add.split(":"), x = (t === "fundo" ? I : t === "gestor" ? G : A)[+i];
      if (S.prospects.some(p => dig(p.doc) && dig(p.doc) === dig(x.cnpj))){ toast("Já está na prospecção"); return; }
      await salvar("pr-" + uid(), {nome:x.nome, doc:x.cnpj || "", tipo:t === "fundo" ? "FIDC" : t === "gestor" ? "Gestora de FIDC" : "Administradora fiduciária", segmento:"Direitos creditórios", recebiveis:t === "fundo" ? String(Math.round(x.vencido)) : "", status:"novo", origem:"CVM · dados abertos", obs:t === "fundo" ? `Carteira ${brl(x.carteira, 0)}; vencidos/inadimplidos ${brl(x.vencido, 0)} em ${x.data || ""}; administrador ${x.admin || ""}` : `${x.n} FIDC(s); patrimônio ${brl(x.pl, 0)}`, criadoEm:nowISO(), criadoPor:Store.me?.email || ""}); toast("Incluído na prospecção"); });
  }
  C.aba("prospeccao", "prospects", "Prospecção", telaProspects, 10);
  C.aba("prospeccao", "indicacoes", "Indicações (CVM e associações)", telaIndicacoes, 15);
  window.KT_PROSP = {ficha, CANAIS};
})();
