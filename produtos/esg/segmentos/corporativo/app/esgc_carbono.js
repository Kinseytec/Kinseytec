/* ================= CRÉDITO DE CARBONO (Lei 15.042/2024 · SBCE) =================
   Flag própria com:
     1. Explicação curta da lei: o mercado regulado (SBCE: quem emite mais de 10 mil tCO2e/ano monitora e relata; mais
        de 25 mil também entrega cotas) e como um projeto vira crédito (CRVE = 1 tCO2e): metodologia credenciada,
        medição, verificação independente e inscrição no Registro Central do SBCE;
     2. Enquadramento da empresa no SBCE pelas emissões diretas (escopo 1) do inventário de GEE;
     3. Perguntas de elegibilidade (terra, direito ao carbono, desmatamento e embargos, CAR e sobreposição, adicionalidade,
        comunidades, ônus, permanência);
     4. Cadastro de áreas e projetos com cálculo automático do potencial de créditos: restauração e reflorestamento
        (área × taxa de remoção do bioma, com fonte), conservação REDD+ (área × desmatamento evitado × estoque), energia
        renovável (MWh × fator da rede), metano evitado (t CH4 × 28) e solo/ILPF; descontos de não permanência (buffer) e
        de incerteza e vazamento; parcela mínima de povos indígenas e comunidades tradicionais (50% remoção, 70% REDD+);
     5. Documentos necessários e Declaração de potencial de créditos (PDF) — estimativa, não é certificado nem CRVE.
   Documento de configuração: esg_carbono. */
const ESGC_CARB = (() => {
  if (!ESGC) return null;
  const num = v => { const t = String(v ?? "").trim().replace(/\s|%/g, ""); if (t === "") return null; if (/^-?\d+\.\d+$/.test(t)) return parseFloat(t); const n = parseFloat(t.replace(/\./g, "").replace(",", ".")); return isFinite(n) ? n : null; };
  const d = () => ESGC.doc("esg_carbono"), f1 = v => v == null || !isFinite(v) ? "—" : fmt(Math.round(v)), ro = () => ESGC.ro();
  const TIPOS = [["arr", "Restauração ou reflorestamento (remoção)"], ["redd", "Conservação de floresta em pé (REDD+)"], ["solo", "Agricultura de baixo carbono, ILPF ou solo"], ["energia", "Energia renovável (redução)"], ["metano", "Biogás e metano evitado (redução)"]];
  const TIPO = Object.fromEntries(TIPOS);
  const BIOMAS = [["amaz", "Amazônia"], ["mata", "Mata Atlântica"], ["cerr", "Cerrado"], ["caat", "Caatinga"], ["pamp", "Pampa"], ["pant", "Pantanal"]];
  /* taxas de remoção de referência (tCO2e/ha/ano) — só para a primeira estimativa; o projeto usa o inventário florestal e a metodologia */
  const REF = {
    amaz: {ativa: [16.9, "ICMBio, Projeto Gestão Florestal (Bom Futuro), incremento médio da restauração ativa", "https://www.gov.br/icmbio/pt-br/assuntos/programas-e-projetos/projeto-gestao-florestal/documentos/bom-futuro/produto-1-estimativa-estoque-de-carbono-bom-futuro.pdf"],
      passiva: [7.3, "ICMBio, Projeto Gestão Florestal (Bom Futuro), regeneração passiva", "https://www.gov.br/icmbio/pt-br/assuntos/programas-e-projetos/projeto-gestao-florestal/documentos/bom-futuro/produto-1-estimativa-estoque-de-carbono-bom-futuro.pdf"]},
    mata: {ativa: [10.2, "UNESP, biomassa e carbono em restauração da Mata Atlântica (2,16 a 3,39 tC/ha/ano; média × 3,67)", "https://repositorio.unesp.br/entities/publication/eefa6876-998d-4d3a-913f-c6b7de3bed85"],
      passiva: [3.4, "UNESP, mesmo estudo (restauração passiva 0,94 tC/ha/ano × 3,67)", "https://repositorio.unesp.br/entities/publication/eefa6876-998d-4d3a-913f-c6b7de3bed85"]},
    cerr: {ativa: [6, "Serviço Florestal Brasileiro, 'Quanto custa restaurar o Cerrado?' (cenário conservador de 6 a 14 tCO2e/ha/ano)", "https://www.gov.br/florestal/pt-br/assuntos/noticias/2025/novembro/divulgados-os-ganhadores-do-ixpremiode-economia-e-mercado-floresta/2deg-lugar-quanto-custa-restaurar-o-cerrado-uma-avaliacao-de-viabilidade-e-impacto-climatico.pdf/@@display-file/file"]}};
  const refDe = p => { const r = REF[p.bioma]; return r ? r[p.regen === "passiva" ? "passiva" : "ativa"] || r.ativa : null; };
  const PERG = [
    ["q1", "A área tem documentação fundiária regular (matrícula atualizada, CCIR e georreferenciamento no SIGEF)?", "nao", "Regularizar a documentação: sem ela a certificadora não valida o projeto."],
    ["q2", "A empresa tem o direito ao carbono garantido (propriedade, arrendamento ou contrato de cessão de direitos de carbono)?", "nao", "Formalizar contrato com o proprietário que dê à empresa o direito aos créditos, pelo período do projeto."],
    ["q3", "A área está livre de desmatamento ilegal e de embargos ambientais (IBAMA e órgão estadual)?", "nao", "Área com embargo ou desmatamento ilegal não gera crédito e é red flag."],
    ["q4", "O CAR está ativo e sem sobreposição com Terra Indígena, território quilombola ou Unidade de Conservação?", "nao", "Corrigir o CAR; sobreposição pode inviabilizar a área sobreposta."],
    ["q5", "O projeto vai além do exigido por lei e só acontece com a receita do carbono (adicionalidade)?", "nao", "Recompor APP ou Reserva Legal obrigatória pode não ser adicional: separe o que é obrigação legal."],
    ["q6", "Há povos indígenas ou comunidades tradicionais na área ou no entorno?", "sim", "Consulta livre, prévia e informada (Convenção 169 da OIT) e repartição mínima dos créditos prevista na lei."],
    ["q7", "Há ônus na matrícula (hipoteca, penhora, usufruto, servidão)?", "sim", "Obter a anuência do credor ou resolver o ônus antes de ceder direitos de carbono."],
    ["q8", "Há plano de monitoramento da área por todo o período de crédito (permanência)?", "nao", "Definir quem monitora, com que frequência (satélite e campo) e o seguro ou reserva para perdas (incêndio, invasão)."]];
  const DOCS = [["mat", "Matrícula atualizada do imóvel e certidão de ônus reais"], ["ccir", "CCIR e ITR"], ["sigef", "Georreferenciamento certificado (SIGEF/INCRA) e mapa da área (KML ou shapefile)"], ["car", "Recibo e situação do CAR"],
    ["contr", "Contrato que dá o direito ao carbono (compra, arrendamento ou cessão de direitos de carbono), com anuência de credores se houver ônus"], ["lic", "Licenças e autorizações ambientais; certidão negativa de embargos"],
    ["inv", "Inventário florestal ou estudo de estoque de carbono (linha de base)"], ["sat", "Série histórica de imagens de satélite da área (uso do solo e ausência de desmatamento)"], ["consulta", "Registro da consulta livre, prévia e informada (se houver comunidades)"],
    ["monit", "Plano de monitoramento e de manejo, com responsáveis"], ["metod", "Metodologia escolhida (credenciada no SBCE ou padrão voluntário) e contrato com o certificador"]];
  const ST = [["pend", "Pendente"], ["rec", "Recebido"], ["na", "Não se aplica"]];

  /* ---------- cálculo de um projeto ---------- */
  function calc(p){ const area = num(p.area), anos = num(p.anos) ?? (["arr", "redd", "solo"].includes(p.tipo) ? 20 : 10);
    let base = null, como = "", fonte = "", falta = "";
    if (p.tipo === "arr"){ const r = refDe(p), f = num(p.fator) ?? (r ? r[0] : null); if (area == null) falta = "área"; else if (f == null) falta = "taxa de remoção do bioma (com fonte)";
      else { base = area * f; como = `${fmt(area)} ha × ${fmt(f, 1)} tCO2e/ha/ano`; fonte = num(p.fator) != null ? (p.fatorFonte || "informada pelo analista") : r[1]; } }
    else if (p.tipo === "redd"){ const estRef = p.bioma === "amaz" && num(p.estoque) == null ? 615 : null, est = num(p.estoque) ?? estRef, tx = num(p.taxaDesm); if (area == null) falta = "área"; else if (est == null || tx == null) falta = "estoque de carbono (tCO2e/ha) e taxa de desmatamento de referência (%/ano), do inventário e da linha de base";
      else { base = area * tx / 100 * est; como = `${fmt(area)} ha × ${fmt(tx, 2)}%/ano de desmatamento evitado × ${fmt(est)} tCO2e/ha`; fonte = p.fatorFonte || (estRef ? "estoque de referência da Amazônia: INPA/FAPEAM, 167,7 tC/ha × 3,67 = 615 tCO2e/ha (trocar pelo inventário florestal)" : "inventário e linha de base informados"); } }
    else if (p.tipo === "solo"){ const f = num(p.fator); if (area == null) falta = "área"; else if (f == null) falta = "taxa de remoção no solo (tCO2e/ha/ano, com fonte)"; else { base = area * f; como = `${fmt(area)} ha × ${fmt(f, 1)} tCO2e/ha/ano`; fonte = p.fatorFonte || "informada"; } }
    else if (p.tipo === "energia"){ const m = num(p.mwh), f = num(p.fatorRede); if (m == null || f == null) falta = "energia gerada (MWh/ano) e fator de emissão da rede (tCO2/MWh, MCTI)"; else { base = m * f; como = `${fmt(m)} MWh/ano × ${fmt(f, 4)} tCO2/MWh`; fonte = p.fatorFonte || "fator da rede informado (MCTI)"; } }
    else if (p.tipo === "metano"){ const t = num(p.ch4); if (t == null) falta = "metano capturado ou evitado (t CH4/ano)"; else { base = t * 28; como = `${fmt(t, 1)} t CH4/ano × 28 (potencial de aquecimento, IPCC AR5)`; fonte = "GWP do metano, IPCC AR5 (usado no Programa Brasileiro GHG Protocol)"; } }
    if (base == null) return {falta, anos};
    const florestal = ["arr", "redd", "solo"].includes(p.tipo), buffer = (num(p.buffer) ?? (florestal ? 20 : 0)) / 100, desc = (num(p.desconto) ?? 10) / 100;
    const liq = base * Math.max(0, 1 - buffer - desc), parteCom = p.terra === "comunidade" ? (p.tipo === "redd" ? .7 : .5) : 0;   /* parcela mínima da lei em terras tradicionais */
    const emp = liq * (1 - parteCom), preco = num(p.preco);
    return {base, liq, emp, parteCom, anos, total: emp * anos, valor: preco != null ? emp * anos * preco : null, preco, buffer, desc, como, fonte}; }
  const projetos = () => d().proj || [];
  const resumo = () => { const R = projetos().map(p => ({p, c: calc(p)})), ok = R.filter(x => x.c.emp != null);
    return {R, ano: ok.reduce((a, x) => a + x.c.emp, 0), total: ok.reduce((a, x) => a + x.c.total, 0), valor: ok.some(x => x.c.valor != null) ? ok.reduce((a, x) => a + (x.c.valor || 0), 0) : null}; };
  function eleg(){ const Q = d().q || {}, pend = PERG.filter(([k, , ruim]) => Q[k] === ruim), sem = PERG.filter(([k]) => !Q[k]);
    return {pend, sem, ok: !pend.some(([k]) => ["q1", "q2", "q3", "q5"].includes(k)) && !sem.length}; }
  /* enquadramento no SBCE pelas emissões diretas (escopo 1) */
  function sbce(){ const t = typeof ESGC_GHG !== "undefined" && ESGC_GHG ? ESGC_GHG.total() : null, e1 = t && t.temDados ? t.e1 : num((ESGC.cfg().ind || {}).esc1);
    if (e1 == null) return {e1: null, faixa: "sem", txt: "Monte o inventário de GEE (flag Ambiental › Clima e GEE) para saber se a empresa entra no mercado regulado."};
    if (e1 > 25000) return {e1, faixa: "concilia", txt: "Acima de 25 mil tCO2e/ano: além de monitorar e relatar, a empresa deverá entregar cotas (CBE) ou certificados (CRVE) equivalentes às emissões, conforme o plano de alocação."};
    if (e1 > 10000) return {e1, faixa: "relata", txt: "Entre 10 mil e 25 mil tCO2e/ano: a empresa deverá apresentar plano de monitoramento e relatar as emissões ao SBCE (cronograma da Portaria SEMC/MF 3.199/2026, de 2027 a 2031)."};
    return {e1, faixa: "fora", txt: "Até 10 mil tCO2e/ano: fora das obrigações do SBCE. A empresa pode gerar e vender créditos de projetos próprios ou compensar emissões voluntariamente."}; }

  /* ---------- tela ---------- */
  function render(h){ const D = d(), Q = D.q || {}, P = projetos(), E = eleg(), S = sbce(), RS = resumo(), r_ = ro() ? "disabled" : "", dk = D.docs || {}, dok = DOCS.filter(([k]) => ["rec", "na"].includes(dk[k])).length;
    const inp = (attr, v, ph = "", w = "") => `<input ${attr} value="${esc(v ?? "")}" placeholder="${esc(ph)}" ${w ? `style="width:${w}"` : ""} ${r_}>`;
    h.innerHTML = `
    <div class="cb-topo"><div><b>${f1(RS.ano)}</b><span>créditos estimados por ano (tCO2e)</span></div><div><b>${f1(RS.total)}</b><span>no período dos projetos</span></div>
      <div><b>${RS.valor != null ? "R$ " + fmt(RS.valor / 1e6, 2) + " mi" : "—"}</b><span>valor estimado ${RS.valor != null ? "" : "(informe o preço)"}</span></div><div><b style="color:${E.ok ? "var(--ok)" : "var(--warn)"}">${E.ok ? (E.pend.length ? `Apta · ${E.pend.length} atenção` : "Apta") : E.sem.length ? `${PERG.length - E.sem.length}/${PERG.length}` : "Pendências"}</b><span>elegibilidade</span></div></div>
    ${ESGC.card("Como funciona o crédito de carbono (Lei 15.042/2024)", `<div class="cb-exp">
      <p><b>1 crédito = 1 tonelada de CO₂ equivalente</b> que deixou de ser emitida (redução) ou foi retirada da atmosfera (remoção), por exemplo por floresta plantada ou conservada.</p>
      <p><b>Dois lados da lei.</b> O <b>mercado regulado (SBCE)</b> obriga quem emite muito: acima de 10 mil tCO₂e/ano monitora e relata; acima de 25 mil também entrega cotas (CBE) ou certificados (CRVE). Já <b>quem tem um projeto</b> (restauração, floresta em pé, energia, biogás, solo) pode gerar créditos e vendê-los ou usá-los.</p>
      <p><b>Caminho do crédito:</b> metodologia credenciada → medição e relato pelo responsável → verificação por entidade independente → inscrição no Registro Central do SBCE → <b>CRVE</b> (o crédito oficial). Desenvolvedores e certificadores precisam ter empresa no Brasil.</p>
      <p><b>Terras de povos indígenas e comunidades tradicionais:</b> eles têm direito a pelo menos 50% dos créditos de remoção e 70% dos de REDD+ gerados em suas terras, com consulta prévia.</p>
      <p class="sub" style="margin:0">Esta tela estima o potencial e organiza os documentos. O crédito oficial só existe depois da verificação independente e do registro no SBCE. <a href="https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2024/lei/l15042.htm" target="_blank" rel="noopener noreferrer">Texto da lei ↗</a></p></div>`)}
    ${ESGC.card("A empresa no mercado regulado (SBCE)", `<div class="cb-sbce cb-${S.faixa}"><b>${S.e1 != null ? `${fmt(Math.round(S.e1))} tCO₂e/ano de emissões diretas (escopo 1)` : "Emissões ainda não calculadas"}</b><span>${esc(S.txt)}</span></div>`)}
    ${ESGC.card(`Perguntas iniciais (elegibilidade) · ${PERG.length - E.sem.length} de ${PERG.length}`, `${PERG.map(([k, t, ruim, dica]) => `<div class="cb-q"><div>${esc(t)}${Q[k] === ruim ? `<small class="cb-al">⚠ ${esc(dica)}</small>` : ""}</div>
        <div class="bs-op">${[["sim", "Sim"], ["nao", "Não"]].map(([v, l]) => `<button type="button" data-cbq="${k}" data-v="${v}" aria-pressed="${Q[k] === v}" class="v-${v === ruim ? "nao" : "sim"}" ${r_}>${l}</button>`).join("")}</div></div>`).join("")}`)}
    ${ESGC.card(`Áreas e projetos · ${P.length}`, `${P.map((p, i) => { const c = calc(p), r = p.tipo === "arr" ? refDe(p) : null;
        return `<div class="cb-p"><div class="form" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">
          <div class="fld"><label>Nome da área ou projeto</label>${inp(`data-cbp="${i}" data-k="nome"`, p.nome, "Fazenda, unidade…")}</div>
          <div class="fld"><label>Tipo</label>${ESGC.sel(`data-cbp="${i}" data-k="tipo"`, p.tipo, TIPOS)}</div>
          ${["arr", "redd", "solo"].includes(p.tipo) ? `<div class="fld"><label>Área (ha)</label>${inp(`data-cbp="${i}" data-k="area" inputmode="decimal"`, p.area)}</div><div class="fld"><label>Bioma</label>${ESGC.sel(`data-cbp="${i}" data-k="bioma"`, p.bioma || "", [["", "—"], ...BIOMAS])}</div>
            <div class="fld"><label>Situação da terra</label>${ESGC.sel(`data-cbp="${i}" data-k="terra"`, p.terra || "propria", [["propria", "Própria"], ["arrendada", "Arrendada ou com contrato de carbono"], ["posse", "Posse"], ["comunidade", "Terra de povos ou comunidades tradicionais"], ["publica", "Pública (concessão)"]])}</div>` : ""}
          ${p.tipo === "arr" ? `<div class="fld"><label>Restauração</label>${ESGC.sel(`data-cbp="${i}" data-k="regen"`, p.regen || "ativa", [["ativa", "Ativa (plantio)"], ["passiva", "Passiva (regeneração natural)"]])}</div>
            <div class="fld"><label>Taxa de remoção (tCO₂e/ha/ano)</label>${inp(`data-cbp="${i}" data-k="fator" inputmode="decimal"`, p.fator, r ? `referência ${fmt(r[0], 1)}` : "informe com fonte")}</div>` : ""}
          ${p.tipo === "redd" ? `<div class="fld"><label>Estoque de carbono (tCO₂e/ha)</label>${inp(`data-cbp="${i}" data-k="estoque" inputmode="decimal"`, p.estoque, p.bioma === "amaz" ? "referência 615 (INPA)" : "inventário florestal")}</div><div class="fld"><label>Desmatamento de referência (%/ano)</label>${inp(`data-cbp="${i}" data-k="taxaDesm" inputmode="decimal"`, p.taxaDesm, "linha de base")}</div>` : ""}
          ${p.tipo === "solo" ? `<div class="fld"><label>Remoção no solo (tCO₂e/ha/ano)</label>${inp(`data-cbp="${i}" data-k="fator" inputmode="decimal"`, p.fator, "com fonte")}</div>` : ""}
          ${p.tipo === "energia" ? `<div class="fld"><label>Energia gerada (MWh/ano)</label>${inp(`data-cbp="${i}" data-k="mwh" inputmode="decimal"`, p.mwh)}</div><div class="fld"><label>Fator da rede (tCO₂/MWh, MCTI)</label>${inp(`data-cbp="${i}" data-k="fatorRede" inputmode="decimal"`, p.fatorRede)}</div>` : ""}
          ${p.tipo === "metano" ? `<div class="fld"><label>Metano capturado (t CH₄/ano)</label>${inp(`data-cbp="${i}" data-k="ch4" inputmode="decimal"`, p.ch4)}</div>` : ""}
          <div class="fld"><label>Período de crédito (anos)</label>${inp(`data-cbp="${i}" data-k="anos" inputmode="numeric"`, p.anos, ["arr", "redd", "solo"].includes(p.tipo) ? "20" : "10")}</div>
          <div class="fld"><label>Preço (R$/tCO₂e, opcional)</label>${inp(`data-cbp="${i}" data-k="preco" inputmode="decimal"`, p.preco, "com fonte")}</div>
          <div class="fld"><label>Fonte da taxa ou do preço</label>${inp(`data-cbp="${i}" data-k="fatorFonte"`, p.fatorFonte, "estudo, inventário, cotação")}</div></div>
          <div class="cb-res">${c.emp != null ? `<b>${f1(c.emp)} créditos/ano</b> · ${f1(c.total)} em ${c.anos} anos${c.valor != null ? ` · R$ ${fmt(c.valor / 1e6, 2)} mi` : ""}
            <small>${esc(c.como)} = ${f1(c.base)} tCO₂e/ano; menos ${fmt(c.buffer * 100)}% de reserva de não permanência e ${fmt(c.desc * 100)}% de incerteza e vazamento${c.parteCom ? `; ${fmt(c.parteCom * 100)}% para povos e comunidades (lei)` : ""}. Fonte: ${esc(c.fonte)}${r && num(p.fator) == null ? ` <a href="${esc(r[2])}" target="_blank" rel="noopener noreferrer">↗</a>` : ""}.</small>`
            : `<span style="color:var(--warn)">Falta: ${esc(c.falta)}</span>`}</div>
          ${ro() ? "" : `<div><button type="button" class="btn sm ghost" data-cbx="${i}">Remover</button></div>`}</div>`; }).join("") || `<p class="sub" style="margin:0">Nenhuma área cadastrada. Inclua a área florestal, a fazenda ou o projeto (energia, biogás) para calcular o potencial.</p>`}
      ${ro() ? "" : `<div><button type="button" class="btn sm primary" id="cb-add">+ Área ou projeto</button></div>`}`,
      "Estimativa automática: área × taxa do bioma (referência com fonte, troque pelo inventário florestal quando tiver). Descontos padrão: 20% de reserva de não permanência nos projetos florestais e 10% de incerteza e vazamento.")}
    ${ESGC.card(`Documentos para o projeto · ${dok} de ${DOCS.length}`, `<div class="cb-docs">${DOCS.map(([k, t]) => `<div><span>${esc(t)}</span>${ESGC.sel(`data-cbd="${k}"`, dk[k] || "pend", ST)}</div>`).join("")}</div>`,
      "Os arquivos podem ser anexados na Base inicial › Documentos. Sem matrícula, georreferenciamento e contrato que garanta o direito ao carbono, a certificadora não valida o projeto.")}
    ${ESGC.card("Declaração de potencial de créditos", `<p style="margin:0">Gera um PDF com a empresa, as áreas, o cálculo, as pendências de elegibilidade e de documentos. Serve para conversar com certificador, comprador ou banco.</p>
      <p class="sub" style="margin:0">Não é certificado nem CRVE: o crédito oficial só é emitido após metodologia credenciada, verificação independente e registro no SBCE.</p><div><button type="button" class="btn sm primary" id="cb-pdf">Emitir declaração (PDF)</button></div>`)}`;
    const grava = patch => ESGC.grava("esg_carbono", patch);
    $$("[data-cbq]", h).forEach(b => b.onclick = async () => { const q = {...(d().q || {})}; q[b.dataset.cbq] = b.getAttribute("aria-pressed") === "true" ? "" : b.dataset.v; await grava({q}); render(h); });
    $$("[data-cbp]", h).forEach(el => el.onchange = async () => { const L = [...projetos()], i = +el.dataset.cbp; L[i] = {...L[i], [el.dataset.k]: el.value.trim()}; await grava({proj: L}); render(h); });
    $$("[data-cbx]", h).forEach(b => b.onclick = async () => { const L = [...projetos()]; L.splice(+b.dataset.cbx, 1); await grava({proj: L}); render(h); });
    $$("[data-cbd]", h).forEach(s => s.onchange = () => grava({docs: {...(d().docs || {}), [s.dataset.cbd]: s.value}}));
    const q = (id, f) => { const x = $(id, h); if (x) x.onclick = f; };
    q("#cb-add", async () => { await grava({proj: [...projetos(), {nome: "", tipo: "arr", regen: "ativa", terra: "propria"}]}); render(h); });
    q("#cb-pdf", pdf); }

  function pdf(){ const cli = CLI(), P = KTPdf(), NAVY = [1, 31, 75], VERDE = [46, 158, 91], MUT = [90, 101, 120], RS = resumo(), E = eleg(), S = sbce(), dk = d().docs || {};
    P.page(); P.rect(0, 0, P.W, 70, NAVY); P.rect(0, 70, P.W, 4, VERDE); P.text(P.M, 34, "Declaração de potencial de créditos de carbono", 16, true, [255, 255, 255]); P.text(P.M, 54, `${cli.nome} · ${new Date().toLocaleDateString("pt-BR")}`, 10, false, [200, 210, 225]); P.y = 92;
    P.para("ESTIMATIVA. Este documento não é certificado, não é crédito de carbono e não é CRVE. Pela Lei 15.042/2024, o crédito oficial só existe após metodologia credenciada, medição e relato, verificação por entidade independente e inscrição no Registro Central do SBCE.", {size: 8.5, color: [160, 40, 40]});
    P.h2("Resumo"); P.table([{t: "Indicador", w: .6}, {t: "Valor", w: .4}], [["Créditos estimados por ano (tCO2e)", f1(RS.ano)], ["Créditos no período dos projetos (tCO2e)", f1(RS.total)], ["Valor estimado", RS.valor != null ? "R$ " + fmt(RS.valor / 1e6, 2) + " mi" : "preço não informado"], ["Elegibilidade", E.ok ? (E.pend.length ? `apta, com ${E.pend.length} ponto(s) de atenção` : "sem impedimentos nas respostas") : `${E.pend.length} pendência(s), ${E.sem.length} pergunta(s) sem resposta`], ["Mercado regulado (SBCE)", S.txt]], {size: 8});
    P.h2("Áreas e projetos"); P.table([{t: "Área ou projeto", w: .28}, {t: "Cálculo", w: .44}, {t: "Créditos/ano", w: .14}, {t: "Período", w: .14}], resumo().R.map(({p, c}) => [`${p.nome || "(sem nome)"} · ${TIPO[p.tipo] || ""}`, c.emp != null ? `${c.como}; descontos ${fmt(c.buffer * 100)}% + ${fmt(c.desc * 100)}%${c.parteCom ? `; ${fmt(c.parteCom * 100)}% comunidades` : ""}. Fonte: ${c.fonte}` : `Falta: ${c.falta}`, c.emp != null ? f1(c.emp) : "—", c.emp != null ? `${c.anos} anos` : "—"]), {size: 7.6});
    if (E.pend.length) { P.h2("Pendências e pontos de atenção"); E.pend.forEach(([, t, , dica]) => P.para(`• ${t} — ${dica}`, {size: 8})); }
    P.h2("Documentos"); P.table([{t: "Documento", w: .8}, {t: "Situação", w: .2}], DOCS.map(([k, t]) => [t, ({pend: "pendente", rec: "recebido", na: "não se aplica"})[dk[k] || "pend"]]), {size: 7.6});
    P.para("Base legal: Lei 15.042/2024 (SBCE); Portaria SEMC/MF 3.199/2026 (cronograma de monitoramento); Código Florestal (Lei 12.651/2012); Convenção 169 da OIT. Taxas de remoção de referência com fonte indicada; substituir pelo inventário florestal e pela metodologia do projeto.", {size: 7.5, color: MUT});
    rptSave(P.out("Crédito de carbono", `${cli.nome} · declaração de potencial (estimativa)`, false), `KinseyTec_ESG_potencial_credito_carbono_${new Date().toISOString().slice(0, 10)}.pdf`, "application/pdf").then(() => toast("Declaração gerada")).catch(() => {}); }

  ESGC.aba({id: "carbono", nome: "Crédito de carbono", ordem: 5.8, render});
  const F = ESGC.FLAGS; if (!F.some(f => f[0] === "carb")){ const i = F.findIndex(f => f[0] === "val"); F.splice(i < 0 ? F.length - 1 : i + 1, 0, ["carb", "Crédito de carbono", "#2E9E5B", ["carbono"]]); }
  RPT_EXT.push(Pd => { const RS = resumo(); if (!projetos().length) return; Pd.h2("Crédito de carbono (potencial estimado)");
    Pd.para(`${projetos().length} área(s) ou projeto(s): ${f1(RS.ano)} tCO2e/ano e ${f1(RS.total)} tCO2e no período (estimativa, antes de verificação e registro no SBCE, Lei 15.042/2024). ${sbce().txt}`, {size: 9}); });
  const st = document.createElement("style");
  st.textContent = `.cb-topo{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.cb-topo div{border:1px solid var(--line);border-top:3px solid #2E9E5B;border-radius:10px;padding:9px 11px;display:flex;flex-direction:column;background:var(--panel)}
    .cb-topo b{font-size:20px;color:#3DDC97}.cb-topo span{font-size:11px;color:var(--muted)}
    .cb-exp p{margin:0 0 8px;font-size:13.5px}.cb-sbce{display:flex;flex-direction:column;gap:4px;border-left:4px solid var(--muted);padding:4px 0 4px 12px}.cb-sbce span{font-size:13px}
    .cb-concilia{border-color:var(--bad)}.cb-relata{border-color:var(--warn)}.cb-fora{border-color:var(--ok)}
    .cb-q{display:grid;grid-template-columns:1fr auto;gap:6px 12px;align-items:center;padding:8px 0;border-top:1px solid var(--line);font-size:13.5px}.cb-al{display:block;color:var(--warn);font-size:11.5px;margin-top:2px}
    .cb-p{border:1px solid var(--line);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:10px}.cb-res{background:rgba(46,158,91,.10);border-radius:10px;padding:8px 11px}.cb-res b{color:#3DDC97;font-size:15px}.cb-res small{display:block;font-size:11.5px;color:var(--muted);margin-top:3px}
    .cb-docs{display:flex;flex-direction:column}.cb-docs div{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;padding:7px 0;border-top:1px solid var(--line);font-size:13px}
    @media (max-width:640px){.cb-topo{grid-template-columns:1fr 1fr}.cb-q{grid-template-columns:1fr}.cb-docs div{grid-template-columns:1fr}}`;
  document.head.appendChild(st);
  return {calc, resumo, eleg, sbce, REF, PERG, DOCS};
})();
window.ESGC_CARB = ESGC_CARB;
