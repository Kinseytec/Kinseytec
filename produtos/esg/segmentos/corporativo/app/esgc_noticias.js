/* ================= NOTÍCIAS ESG, PRÁTICAS CONTÁBEIS E REGULAÇÃO =================
   Substitui a faixa de cotações ("Mercado") por uma faixa de notícias rolando no topo, com as que pedem atenção
   marcadas, e abre a aba "Últimas notícias": resumo do que exige atenção da empresa, filtros por assunto
   (práticas contábeis, CVM e B3, normas ESG, sustentabilidade e clima) e, em cada notícia, título em português
   (traduzido quando a fonte é em inglês, com o título original abaixo), resumo, fonte, data e link direto.
   Base: levantamento de 30/11/2026 em fontes oficiais (CVM, IFRS/ISSB, CFC/CPC, Ministério da Fazenda, B3, ONU,
   GHG Protocol) e em análises de escritórios e imprensa especializada. Datas e prazos devem ser conferidos no texto
   oficial antes de qualquer decisão.
   Atualização sem novo build: no sistema publicado, um arquivo noticias.json na raiz do site (mesmo formato de
   NOT abaixo, lista de objetos) substitui esta lista quando existir. */
const ESGC_NOT = (() => {
  if (!ESGC) return null;
  const CAT = {cont: ["Práticas contábeis", "#38B6FF"], cvm: ["CVM e B3", "#D4A72C"], esg: ["Normas ESG", "#3DDC97"], sust: ["Sustentabilidade e clima", "#7BC67E"]};
  /* d: data (AAAA-MM-DD, ou AAAA-MM quando a fonte não dá o dia); en: título original quando a notícia é em inglês; at: pede atenção da empresa */
  let NOT = [
    {d: "2026-11-22", cat: "sust", at: false, tit: "COP31 termina sem acordo geral: impasse sobre combustíveis fósseis",
      en: "COP31 ends without climate pact as UN chief warns there is ‘no ambiguity in the science’", fonte: "ONU News", url: "https://news.un.org/en/story/2026/11/1168855",
      res: "A conferência em Antalya (Turquia) terminou dois dias depois do previsto sem decisão de cobertura. Houve avanços pontuais, como um mecanismo de transição justa. Sinal de incerteza regulatória sobre clima para os próximos anos."},
    {d: "2026-11-24", cat: "esg", at: false, tit: "TNFD pede que o ISSB transforme as divulgações sobre natureza em norma completa",
      en: "TNFD urges ISSB to make nature disclosures a full standard", fonte: "ESG News", url: "https://esgnews.com/tnfd-issb-nature-disclosures-standard/",
      res: "A TNFD defende métricas obrigatórias sobre natureza e biodiversidade, e não só uma orientação. Empresas com dependência de recursos naturais devem acompanhar."},
    {d: "2026-11-18", cat: "esg", at: false, tit: "ISSB se reúne em Frankfurt: taxonomia de emissões de GEE e aprimoramento das normas SASB",
      en: "International Sustainability Standards Board meeting, November 2026", fonte: "IFRS Foundation", url: "https://www.ifrs.org/news-and-events/calendar/2026/november/international-sustainability-standards-board/",
      res: "Pauta de 18 e 19/11: retorno sobre a atualização da taxonomia de divulgação de emissões de gases de efeito estufa e a melhoria das normas SASB, usadas na materialidade por setor."},
    {d: "2026-11-18", cat: "sust", at: false, tit: "Pacto Global da ONU e IDIS apresentam o Índice de Maturidade ESG das empresas brasileiras",
      fonte: "Revista Amazônia", url: "https://revistaamazonia.com.br/relatorio-indice-maturidade-esg-empresas-brasileiras",
      res: "Relatório sobre como as empresas brasileiras incorporam ESG, direitos humanos e anticorrupção. Boa referência de comparação para o diagnóstico da empresa."},
    {d: "2026-11", cat: "cvm", at: true, tit: "Relatório de sustentabilidade: pratique ou explique a partir de 2027 (Resolução CVM 244/2026)",
      fonte: "CS Hub (fórum)", url: "https://hubcs.com.br/forum/regulacao-brasil-ue/resolucao-cvm-193-hoje-o-relatorio-de-sustentabilidade-ainda",
      res: "Desde 29/05/2026 o relatório pelas normas CBPS (IFRS S1 e S2) é voluntário para companhias abertas. Quem divulgar deve seguir as normas por inteiro, com asseguração e por 3 exercícios seguidos; quem não divulgar explica os motivos ao mercado. Há ação na Justiça Federal pedindo a volta da obrigatoriedade (fonte secundária: conferir).",
      acao: "Companhias abertas: decidir e registrar se vão divulgar em 2027 e preparar a justificativa no Formulário de Referência."},
    {d: "2026-05-29", cat: "cvm", at: true, tit: "CVM torna voluntário o relatório financeiro de sustentabilidade e de clima (Resolução CVM 244/2026)",
      fonte: "Mattos Filho", url: "https://www.mattosfilho.com.br/unico/cvm-obrigatoriedade-relatorio-sustentabilidade/",
      res: "A Resolução CVM 244 alterou a 193/2023 e revogou a obrigatoriedade para exercícios iniciados a partir de 01/01/2026. Continua a exigência de asseguração por auditor independente para quem divulgar.",
      acao: "Revisar o cronograma do relatório e o contrato de asseguração."},
    {d: "2026-10-29", cat: "sust", at: true, tit: "Mercado regulado de carbono (SBCE): portaria define cronograma de medição de emissões da indústria",
      fonte: "Ministério da Fazenda", url: "https://www.gov.br/fazenda/pt-br/assuntos/noticias/2026/outubro/mercado-regulado-de-carbono-define-cronograma-para-que-setores-da-industria-comecem-a-medir-emissoes",
      res: "A Portaria SEMC/MF 3.199/2026 fixa as obrigações de medição, relato e verificação (MRV) em três etapas, de 2027 a 2031. Decretos do programa de MRV e de compensação devem passar por consulta pública; a meta é publicar as normas principais até dezembro de 2026.",
      acao: "Empresas acima de 10 mil tCO2e/ano: conferir em que etapa o setor entra e preparar o inventário verificável."},
    {d: "2026-10-28", cat: "esg", at: true, tit: "ISSB abre consulta sobre divulgações relacionadas à natureza (até 19/02/2027)",
      en: "ISSB consults on its proposals for nature-related disclosures", fonte: "IFRS Foundation", url: "https://www.ifrs.org/news-and-events/news/2026/10/issb-consults-on-proposals-nature-related-disclosures/",
      res: "Proposta de requisitos adicionais aos do IFRS S1 e S2 sobre natureza e biodiversidade, em forma de declaração de prática. Comentários até 19/02/2027.",
      acao: "Avaliar dependências e impactos de natureza (água, solo, biodiversidade) na materialidade."},
    {d: "2026-10-23", cat: "cont", at: false, tit: "CFC e CPC em audiência pública sobre o CPC 52 (IFRS 19) até novembro",
      fonte: "Mix Vale", url: "https://www.mixvale.com.br/2026/10/23/cfc-e-cpc-abrem-audiencia-publica-sobre-a-norma-cpc-52-ate-novembro/",
      res: "Minuta da Revisão de Pronunciamentos Técnicos nº 31: divulgações reduzidas para controladas sem obrigação de prestação pública de contas."},
    {d: "2026-10-16", cat: "esg", at: false, tit: "GHG Protocol avança com dois métodos para o escopo 2 (energia comprada); norma final só em 2027 ou 2028",
      en: "Scope 2 market-based method update: from 2025-2026 public consultation to current status", fonte: "GHG Protocol", url: "https://ghgprotocol.org/blog/scope-2-market-based-method-update-2025-2026-public-consultation-current-status",
      res: "Um método mantém as regras de 2015 e outro exige correspondência horária entre energia renovável comprada e consumo. Até lá, vale a orientação de 2015 do escopo 2."},
    {d: "2026-09-21", cat: "esg", at: false, tit: "União Europeia publica as ESRS simplificadas: cerca de 61% menos dados obrigatórios, a partir de 2027",
      en: "CSRD Omnibus update 2026: ESRS simplification explained", fonte: "IntegrityNext", url: "https://www.integritynext.com/resources/blog/article/csrd-omnibus-update-2026-esrs-simplification-what-companies-must-do-now",
      res: "Regulamento Delegado (UE) 2026/1563, em vigor em 10/11/2026 e obrigatório a partir do exercício de 2027. Afeta exportadoras e controladas de grupos europeus (fonte secundária: conferir no Jornal Oficial da UE)."},
    {d: "2026-08-26", cat: "cont", at: true, tit: "CPC 51 (IFRS 18): nova estrutura da DRE e das divulgações a partir de 2027",
      fonte: "Ledware", url: "https://www.ledware.com.br/2026/08/26/cpc-51-o-que-muda-em-2027/",
      res: "Substitui a forma de apresentar o resultado: novos subtotais (operacional, investimento e financiamento) e divulgação das medidas de desempenho definidas pela administração. Aplicação retrospectiva, com comparativos.",
      acao: "Ajustar o plano de contas e o balancete de 2026 para o comparativo; o valuation usa a nova DRE."},
    {d: "2026-07", cat: "cont", at: true, tit: "Orientação Técnica CFC 01/2026: contabilização do IBS e da CBS no ano de teste da reforma tributária",
      fonte: "Conselho Federal de Contabilidade", url: "https://cfc.org.br/wp-content/uploads/2026/07/CFC_Orientacao_Tecnica.pdf",
      res: "Tratamento contábil dos novos tributos sobre consumo no período de teste operacional de 2026, para entidades obrigadas à escrituração contábil.",
      acao: "Conferir os lançamentos de IBS e CBS no balancete antes de importar."},
    {d: "2026-04-17", cat: "cont", at: false, tit: "Revisão NBC 33 publicada: alterações em várias normas para exercícios a partir de 2026",
      fonte: "LegisJet", url: "https://legisjet.com.br/uncategorized/norma-brasileira-de-contabilidade-revisao-nbc-n-033-de-09-de-abril-de-2026-dou-de-17-04-2026/",
      res: "Corresponde à Revisão de Pronunciamentos Técnicos nº 29; altera NBC TG 03, NBC TG 40 e NBC TG 48, entre outras. Aplicação para períodos iniciados em ou após 01/01/2026."},
    {d: "2026-03", cat: "esg", at: false, tit: "Omnibus I: União Europeia reduz o alcance da CSRD e da diretiva de diligência (CSDDD)",
      en: "EU Omnibus I finalized: comparing key structural changes to the CSRD and CSDDD", fonte: "Adherent", url: "https://www.adherent.com/blog/eu-omnibus-i-finalized-comparing-key-structural-changes-to-the-csrd-and-csddd/",
      res: "Diretiva (UE) 2026/470: menos empresas obrigadas, prazos adiados e normas mais enxutas. Países da UE têm até 19/03/2027 para incorporar. Clientes europeus continuam pedindo dados ESG da cadeia."},
    {d: "2026", cat: "cvm", at: false, tit: "B3 divulga a carteira do ISE B3 2026 — último ciclo com a metodologia atual",
      fonte: "B3 (Bora Investir)", url: "https://borainvestir.b3.com.br/noticias/esg/b3-divulga-nova-carteira-do-indice-de-sustentabilidade-empresarial-ise-b3-para-2026/",
      res: "Cerca de 90% das empresas que permaneceram na carteira elevaram a nota de sustentabilidade. A B3 indicou mudança de metodologia no próximo ciclo: candidatas ao ISE devem acompanhar."}
  ];
  const ord = () => NOT.slice().sort((a, b) => String(b.d).localeCompare(String(a.d)));
  const dBR = d => { const p = String(d || "").split("-"); return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : p.length === 2 ? `${p[1]}/${p[0]}` : p[0] || ""; };
  /* lista do site publicado (noticias.json), quando houver */
  if (/^https?:/.test(location.protocol)) fetch("noticias.json", {cache: "no-store"}).then(r => r.ok ? r.json() : null).then(L => { if (Array.isArray(L) && L.length && L.every(x => x.tit && x.url)){ NOT = L; barra(); } }).catch(() => {});

  /* ---------- faixa de notícias no topo (no lugar das cotações) ---------- */
  function barra(){ let el = $("#pricebar"); if (!el) return;
    /* tira os ouvintes de clique das cotações (o núcleo abre a janela de preços): a faixa só abre as notícias */
    if (!el.dataset.nt){ const n = el.cloneNode(false); n.dataset.nt = "1"; el.replaceWith(n); el = n; } const L = ord().slice(0, 10), nat = NOT.filter(x => x.at).length;
    const item = x => `<span class="nt-it">${x.at ? `<b class="nt-at">ATENÇÃO</b>` : ""}<span class="nt-cat" style="color:${CAT[x.cat][1]}">${CAT[x.cat][0]}</span>${esc(x.tit)}</span>`;
    el.setAttribute("aria-label", "Últimas notícias de ESG, práticas contábeis e regulação: abrir");
    el.innerHTML = `<span class="lab nt-lab"><i></i>Notícias<span class="hide-sm">&nbsp;ESG</span>${nat ? `<em class="nt-n">${nat}</em>` : ""}</span><span class="nt-vp"><span class="nt-trk">${L.map(item).join("")}${L.map(item).join("")}</span></span><span class="more">Ver todas ›</span>`;
    el.onclick = abrir; }
  const abrir = () => { if (typeof go === "function") go("esg"); ESGC.ir("noticias"); };
  window.renderPriceBar = barra; try{ renderPriceBar = barra; }catch(e){}
  setTimeout(barra, 0); setTimeout(barra, 600);

  /* ---------- aba Últimas notícias ---------- */
  let filtro = "";
  function render(h){ const L = ord(), A = L.filter(x => x.at), V = L.filter(x => !filtro || (filtro === "at" ? x.at : x.cat === filtro));
    h.innerHTML = `${ESGC.card(`Resumo · ${A.length} ponto(s) de atenção para a empresa`, `<ul class="nt-res">${A.map(x => `<li><span class="nt-cat" style="color:${CAT[x.cat][1]}">${CAT[x.cat][0]}</span><b>${esc(x.tit)}</b>${x.acao ? `<span>O que fazer: ${esc(x.acao)}</span>` : ""}</li>`).join("")}</ul>`,
        "Levantamento de 30/11/2026 em fontes oficiais e especializadas. Confira o texto oficial antes de decidir.")}
      <div class="filters" style="flex-wrap:wrap">${[["", "Todas"], ["at", "Atenção"], ...Object.entries(CAT).map(([k, [n]]) => [k, n])].map(([k, n]) => `<button type="button" class="fbtn" data-ntf="${k}" aria-pressed="${k === filtro}">${n}</button>`).join("")}</div>
      <div class="nt-lista">${V.map(x => `<article class="card nt-card" style="--c:${CAT[x.cat][1]}">
        <div class="nt-meta"><span class="nt-cat" style="color:${CAT[x.cat][1]}">${CAT[x.cat][0]}</span>${x.at ? `<b class="nt-at">ATENÇÃO</b>` : ""}<span>${esc(dBR(x.d))} · ${esc(x.fonte)}</span></div>
        <h3>${esc(x.tit)}</h3>${x.en ? `<p class="nt-en">Traduzido do inglês · título original: <i>${esc(x.en)}</i></p>` : ""}
        <p>${esc(x.res)}</p>${x.acao ? `<p class="nt-acao"><b>O que fazer:</b> ${esc(x.acao)}</p>` : ""}
        <a class="btn sm" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">Ler a notícia na fonte ↗</a></article>`).join("") || `<p class="sub">Nenhuma notícia neste filtro.</p>`}</div>`;
    $$("[data-ntf]", h).forEach(b => b.onclick = () => { filtro = b.dataset.ntf; render(h); }); }
  ESGC.aba({id: "noticias", nome: "Últimas notícias", ordem: 1.5, render});
  const F = ESGC.FLAGS; if (!F.some(f => f[0] === "noticias")){ const i = F.findIndex(f => f[0] === "rel"); F.splice(i < 0 ? F.length - 1 : i + 1, 0, ["noticias", "Notícias", "#38B6FF", ["noticias"]]); }

  const st = document.createElement("style");
  st.textContent = `.pricebar{overflow:hidden}.nt-lab{flex:none}.nt-lab i{background:#3DDC97!important;box-shadow:0 0 8px #3DDC97}
    .nt-n{font-style:normal;margin-left:6px;background:#D4A72C;color:#011F4B;border-radius:99px;padding:0 6px;font-size:10px;letter-spacing:0}
    .nt-vp{flex:1;min-width:0;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 3%,#000 97%,transparent);mask-image:linear-gradient(90deg,transparent,#000 3%,#000 97%,transparent)}
    .nt-trk{display:inline-flex;gap:34px;white-space:nowrap;animation:nt-rola 110s linear infinite;font-size:12.5px;color:var(--fog)}.pricebar:hover .nt-trk{animation-play-state:paused}
    @keyframes nt-rola{from{transform:translateX(0)}to{transform:translateX(-50%)}}
    @media (prefers-reduced-motion:reduce){.nt-trk{animation:none}}
    .nt-it{display:inline-flex;align-items:center;gap:7px}.nt-cat{font-size:10px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}
    .nt-at{font-size:9.5px;font-weight:800;letter-spacing:.08em;color:#011F4B;background:#D4A72C;border-radius:4px;padding:1px 5px}
    .pricebar .more{flex:none}
    .nt-res{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:10px}.nt-res li{display:flex;flex-direction:column;gap:2px;border-left:3px solid #D4A72C;padding-left:10px}.nt-res li span:last-child{font-size:12.5px;color:var(--muted)}
    .nt-lista{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:12px}
    .nt-card{display:flex;flex-direction:column;gap:8px;border-top:3px solid var(--c)}.nt-card h3{margin:0;font-size:15px;line-height:1.35;border:0!important;padding:0!important}.nt-card p{margin:0;font-size:13px}
    .nt-card .btn{align-self:flex-start;margin-top:auto}.nt-meta{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;font-size:11.5px;color:var(--muted)}
    .nt-en{font-size:11.5px!important;color:var(--muted)}.nt-acao{background:rgba(212,167,44,.10);border-radius:8px;padding:6px 9px}
    @media (max-width:640px){.nt-lista{grid-template-columns:1fr}}`;
  document.head.appendChild(st);
  return {lista: ord, CAT, barra, abrir};
})();
window.ESGC_NOT = ESGC_NOT;
