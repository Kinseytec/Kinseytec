/* ================= CADEIAS IMPORTADAS (pacotes "kinseytec-esg-cadeia" dos sistemas de commodities) =================
   Os sistemas de cadeias (Cacau, Soja, Açaí, Gado, Café, Cobre e Metal) exportam na aba ESG o pacote da cadeia do
   cliente (formato v1, references/pacote_cadeia.md da skill ESG). Aqui ele é importado e ligado pelo CNPJ:
   · pacote cujo cliente é a empresa do relatório → é a cadeia de valor dela: entra na nota da cadeia (quando não há
     fornecedores avaliados aqui), nos temas da cadeia da materialidade (como fonte, nunca como decisão), no capítulo
     "cadeia de valor" do relatório (EUDR, rastreio e índice GRI/ESRS da cadeia);
   · fornecedores do pacote (só pessoas jurídicas) com CNPJ igual a um fornecedor cadastrado aqui: a nota da cadeia
     de origem aparece ao lado da nota local (nada é sobrescrito);
   · a empresa do relatório aparece como fornecedora na cadeia de outro cliente: a nota dela lá vira evidência.
   Regras: CPF nunca é aceito; um pacote mais antigo não substitui um mais novo do mesmo cliente; a importação
   registra quem, quando e qual arquivo. Documento de configuração: esg_cadeias (por cliente). */
const ESGC_PAC = (() => {
  if (!ESGC) return null;
  const dig = v => String(v || "").replace(/\D/g, ""), base = () => (ESGC.doc("esg_cadeias").pacotes || {});
  function validar(p){
    if (!p || p.formato !== "kinseytec-esg-cadeia") throw new Error("arquivo não é um pacote ESG de cadeia");
    if (p.versao !== 1) throw new Error("versão do pacote não suportada: " + p.versao);
    if (dig(p.cliente?.cnpj).length !== 14) throw new Error("pacote sem CNPJ do cliente");
    if (!p.resumo || typeof p.resumo !== "object") throw new Error("pacote sem resumo da cadeia");
    (p.fornecedores || []).forEach(f => { if (dig(f.cnpj).length !== 14) throw new Error("fornecedor sem CNPJ (pessoa física não pode ser importada)"); });
    return p; }
  async function importar(files){ const P = {...base()}, msgs = []; let n = 0;
    for (const f of files){ try{ const p = validar(JSON.parse(await f.text())), k = dig(p.cliente.cnpj), ant = P[k];
        if (ant && ant.geradoEm > p.geradoEm){ msgs.push(`${f.name}: já existe pacote mais novo deste cliente`); continue; }
        P[k] = {...p, importadoEm: nowISO(), importadoPor: Store.me.id || "", arquivo: f.name}; n++; msgs.push(`${f.name}: ${p.segmento} · ${p.cliente.nome}`); }
      catch(e){ msgs.push(`${f.name}: ${e.message}`); } }
    await ESGC.grava("esg_cadeias", {pacotes: P}); return {n, msgs}; }
  /* a cadeia da própria empresa do relatório */
  const propria = () => { const k = dig(CLI().doc); return k.length === 14 ? base()[k] || null : null; };
  /* a empresa como fornecedora em cadeias de outros clientes */
  const comoFornecedora = () => { const k = dig(CLI().doc); if (k.length !== 14) return []; const out = [];
    Object.values(base()).forEach(p => (p.fornecedores || []).forEach(f => { if (dig(f.cnpj) === k) out.push({cliente: p.cliente.nome, segmento: p.segmento, geradoEm: p.geradoEm, ...f}); })); return out; };
  /* nota de um fornecedor local nas cadeias importadas (pelo CNPJ) */
  function notaDe(s){ const k = dig(s.doc); if (k.length !== 14) return null; let r = null;
    Object.values(base()).forEach(p => (p.fornecedores || []).forEach(f => { if (dig(f.cnpj) === k && !f.semDados && (!r || p.geradoEm > r.geradoEm)) r = {nota: f.nota, E: f.E, S: f.S, G: f.G, cliente: p.cliente.nome, segmento: p.segmento, geradoEm: p.geradoEm, alertas: f.alertas || []}; }));
    return r; }
  /* resumo da cadeia no formato de ESGC.cadeia() (usado quando não há fornecedores avaliados aqui) */
  function cadeiaResumo(){ const p = propria(); if (!p) return null; const r = p.resumo;
    const T = (r.temas || []).map(t => ({id: t.id, nome: t.nome, p: t.pilar || t.p, impacto: +t.impacto || 0, fin: +(t.financeira ?? t.fin) || 0, exp: Array.from({length: +t.expostos || 0}), material: !!t.material}));
    return {n: r.fornecedores || 0, comDados: r.comDados || 0, nota: r.nota ?? null, E: r.E ?? null, S: r.S ?? null, G: r.G ?? null, porNivel: r.porNivel || {N1: 0, N2: 0, N3: 0}, faixas: r.faixas || {bom: 0, atencao: 0, critico: 0},
      eudr: r.eudr || {n3: 0, verificados: 0, comDesmatamento: 0, haDesmatados: 0, terraIndigena: 0, ucIntegral: 0}, rastreio: r.rastreio || {n1: 0, n1ComCadeiaAteN3: 0}, T, F: [], fonte: `pacote ${p.segmento} de ${new Date(p.geradoEm).toLocaleDateString("pt-BR")}`, indicesGri: r.indicesGri || []}; }

  function render(h){ const P = Object.values(base()).sort((a, b) => String(b.importadoEm).localeCompare(String(a.importadoEm))), pr = propria(), cf = comoFornecedora(), ro = ESGC.ro();
    const loc = S.suppliers.map(s => ({s, n: notaDe(s)})).filter(x => x.n);
    h.innerHTML = `${ESGC.card("Cadeias importadas dos sistemas de commodities", `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${ro ? "" : `<label class="btn sm primary" style="cursor:pointer">Importar notas das cadeias (.json)<input type="file" id="pc-up" accept=".json" multiple hidden></label>`}<span class="sub" style="margin:0">Gerado em cada sistema de cadeia: aba ESG › Notas para M&A (.json).</span></div>
      ${dig(CLI().doc).length !== 14 ? `<p style="margin:0;color:var(--warn)">Informe o CNPJ da empresa (Usuários › Cliente contratante) para ligar a cadeia própria.</p>` : ""}`,
      "O pacote é uma pré-análise automática da cadeia: entra como fonte da nota da cadeia, dos temas da materialidade e do capítulo da cadeia de valor no relatório. A materialidade da empresa continua decidida com as duas lentes e validada em ata.")}
      ${pr ? ESGC.card(`Cadeia de valor da empresa · ${esc(pr.segmento)}`, `<div class="stats" style="grid-template-columns:repeat(auto-fit,minmax(110px,1fr))">${ESGC.stat(pr.resumo.nota, "Nota da cadeia")}${ESGC.stat(pr.resumo.E, "Ambiental")}${ESGC.stat(pr.resumo.S, "Social")}${ESGC.stat(pr.resumo.G, "Governança")}${ESGC.stat(pr.resumo.fornecedores, "Fornecedores", "var(--fog)")}</div>
        <p class="sub" style="margin:0">N1 ${pr.resumo.porNivel?.N1 ?? "—"} · N2 ${pr.resumo.porNivel?.N2 ?? "—"} · N3 ${pr.resumo.porNivel?.N3 ?? "—"}${pr.resumo.eudr ? ` · satélite: ${pr.resumo.eudr.verificados} de ${pr.resumo.eudr.n3} origens verificadas, ${pr.resumo.eudr.comDesmatamento} com desmatamento após 2020` : ""}${pr.resumo.rastreio ? ` · rastreio até a origem em ${pr.resumo.rastreio.n1ComCadeiaAteN3} de ${pr.resumo.rastreio.n1} fornecedores diretos` : ""}.
        ${S.suppliers.some(s => !ESG.fornecedor(s).semDados) ? "Há fornecedores avaliados neste sistema: a nota da cadeia usa a avaliação local; o pacote fica como referência." : "Sem fornecedores avaliados aqui: a nota da cadeia usa este pacote."}</p>
        ${(pr.resumo.temas || []).length ? `<div class="tbl"><table><thead><tr><th>Tema da cadeia</th><th>Pilar</th><th>Impacto</th><th>Financeira</th><th>Expostos</th><th>Quadrante</th></tr></thead><tbody>${pr.resumo.temas.map(t => `<tr><td>${t.material ? `<b>${esc(t.nome)}</b>` : esc(t.nome)}</td><td>${esc(t.pilar || t.p || "")}</td><td class="mono">${fmt(+t.impacto, 1)}</td><td class="mono">${fmt(+(t.financeira ?? t.fin), 1)}</td><td>${t.expostos ?? "—"}</td><td>${esc(t.quadrante || "")}</td></tr>`).join("")}</tbody></table></div>` : ""}`) : ""}
      ${loc.length ? ESGC.card("Fornecedores daqui que aparecem nas cadeias importadas", `<div class="tbl"><table><thead><tr><th>Fornecedor</th><th>Nota local</th><th>Nota na cadeia de origem</th><th>Cadeia</th></tr></thead><tbody>${loc.map(({s, n}) => { const f = ESG.fornecedor(s); return `<tr><td><span class="lvtag">${s.nivel}</span> ${esc(s.nome)}</td><td class="mono">${f.semDados ? "—" : f.nota}</td><td class="mono" style="color:${ESGC.corN(n.nota)}"><b>${n.nota}</b> (E ${n.E} · S ${n.S} · G ${n.G})</td><td style="font-size:12px">${esc(n.segmento)} · ${esc(n.cliente)}</td></tr>`; }).join("")}</tbody></table></div>`) : ""}
      ${cf.length ? ESGC.card("A empresa como fornecedora em outras cadeias", `<div class="tbl"><table><tbody>${cf.map(x => `<tr><td>${esc(x.cliente)} · ${esc(x.segmento)}</td><td>${x.nivel}</td><td class="mono" style="color:${ESGC.corN(x.semDados ? null : x.nota)}"><b>${x.semDados ? "em avaliação" : x.nota}</b></td><td style="font-size:12px">${esc((x.alertas || []).slice(0, 2).map(a => a.txt).join("; "))}</td></tr>`).join("")}</tbody></table></div>`) : ""}
      ${P.length ? ESGC.card(`Pacotes importados (${P.length})`, `<div class="tbl"><table><thead><tr><th>Cliente</th><th>CNPJ</th><th>Sistema</th><th>Gerado</th><th>Abrangência</th><th>Importado</th>${ro ? "" : "<th></th>"}</tr></thead><tbody>${P.map(p => `<tr><td>${esc(p.cliente.nome)}${dig(p.cliente.cnpj) === dig(CLI().doc) ? " <b>(esta empresa)</b>" : ""}</td><td class="mono">${esc(p.cliente.cnpj)}</td><td>${esc(p.segmento)}</td><td>${new Date(p.geradoEm).toLocaleDateString("pt-BR")}</td><td>${p.abrangencia === "com_fornecedores" ? `com ${(p.fornecedores || []).length} fornecedores` : "resumo"}</td><td style="font-size:12px">${dt(p.importadoEm)} · ${esc(p.arquivo || "")}</td>${ro ? "" : `<td><button type="button" class="btn sm ghost" data-pcdel="${esc(dig(p.cliente.cnpj))}">×</button></td>`}</tr>`).join("")}</tbody></table></div>`) : ""}`;
    const up = $("#pc-up", h); if (up) up.onchange = async () => { const r = await importar([...up.files]); toast(`${r.n} pacote(s) importado(s)`); if (r.msgs.length) alert(r.msgs.join("\n")); render(h); };
    $$("[data-pcdel]", h).forEach(b => b.onclick = () => { if (!confirm("Remover este pacote?")) return; const P2 = {...base()}; delete P2[b.dataset.pcdel]; ESGC.grava("esg_cadeias", {pacotes: P2}); render(h); });
  }
  ESGC.aba({id: "cadeias", nome: "Cadeias importadas", ordem: 4.7, render});
  return {validar, importar, propria, comoFornecedora, notaDe, cadeiaResumo};
})();
window.ESGC_PAC = ESGC_PAC;
