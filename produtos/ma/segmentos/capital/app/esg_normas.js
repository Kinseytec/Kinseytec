/* ================= ESG · DUPLA MATERIALIDADE, CLIMA (IFRS S2) E PRONTIDÃO REGULATÓRIA =================
   Ideias trazidas da metodologia KinseyTec ESG e Sustentabilidade para o M&A, no que pesa numa negociação:
   1. Dupla materialidade com as duas lentes separadas: impacto (GRI 3) e financeira (IFRS S1, risco a caixa, acesso a
      financiamento e custo de capital), com o horizonte típico do efeito (curto, médio ou longo prazo) e a validação do
      analista com justificativa, autor e data. Clima nunca sai da avaliação: se não for material, precisa justificar.
   2. Riscos e oportunidades climáticos (IFRS S2): físicos (agudos e crônicos) e de transição (política e legal,
      tecnologia, mercado e reputação), a partir do endereço, do setor, das red flags e das práticas.
   3. Prontidão regulatória: o que o target já tem para a CVM 193 (CBPS 01 e 02, equivalentes à IFRS S1 e S2), o
      Formulário de Referência (item ASG) e o Anexo ASG da B3 ("pratique ou explique"). Comprador listado na B3 reporta
      pela CVM 193 a partir de 2026: depois da compra, o target entra no relatório e no inventário de emissões dele.
   4. Normas de referência por tema (GRI, IFRS) e Objetivos de Desenvolvimento Sustentável (ODS).
   Regra: nenhum texto promete o que a evidência não sustenta; o que é automático aparece como pré-análise. */
if (window.KT_ESGP && window.KT_ESGM) (() => {
  const D = KT_DD, P_ = KT_ESGP;
  const HOR = {bio:"longo", pol:"médio", trab:"curto", com:"médio", cond:"curto", orig:"médio"};
  const GRI = {bio:"GRI 101 Biodiversidade · GRI 305 Emissões · IFRS S2", pol:"GRI 303 Água e efluentes · GRI 306 Resíduos", trab:"GRI 403 Saúde e segurança · GRI 405 Diversidade · GRI 408/409 Trabalho infantil e forçado",
    com:"GRI 411 Povos indígenas · GRI 413 Comunidades locais", cond:"GRI 205 Anticorrupção · GRI 2-27 Conformidade · GRI 418 Privacidade", orig:"GRI 308/414 Avaliação de fornecedores · GRI 2-6 Cadeia de valor"};
  const ODS_N = ["Erradicação da pobreza", "Fome zero e agricultura sustentável", "Saúde e bem-estar", "Educação de qualidade", "Igualdade de gênero", "Água potável e saneamento", "Energia limpa e acessível", "Trabalho decente e crescimento econômico", "Indústria, inovação e infraestrutura", "Redução das desigualdades", "Cidades e comunidades sustentáveis", "Consumo e produção responsáveis", "Ação contra a mudança global do clima", "Vida na água", "Vida terrestre", "Paz, justiça e instituições eficazes", "Parcerias e meios de implementação"];
  const ODS = {bio:[13, 15], pol:[6, 12], trab:[5, 8, 10], com:[11, 16], cond:[16], orig:[12, 17]};
  const odsTxt = t => (ODS[t] || []).map(n => `ODS ${n} ${ODS_N[n - 1]}`).join("; ");
  const AMZ = ["AC", "AM", "AP", "PA", "RO", "RR", "TO", "MT", "MA"], SEMI = ["PI", "CE", "RN", "PB", "PE", "AL", "SE", "BA"], CERR = ["GO", "MT", "MS", "DF", "MG", "TO", "MA", "PI", "BA"];
  /* ---------- clima (IFRS S2) ---------- */
  function clima(s){ const uf = String(s.uf || s.receita?.uf || "").toUpperCase(), cn = +(String(s.receita?.cnae || s.cnae || "").replace(/\D/g, "").padStart(7, "0").slice(0, 2)) || 0, A = s.esgQ || {}, a = ESGMA.avaliar(s), out = [], add = (tipo, cat, txt, h) => out.push({tipo, cat, txt, h});
    const agro = cn >= 1 && cn <= 3, alim = cn >= 10 && cn <= 12, emissor = (cn >= 5 && cn <= 9) || (cn >= 19 && cn <= 25) || (cn >= 35 && cn <= 36) || (cn >= 49 && cn <= 51), ind = cn >= 10 && cn <= 33;
    if (AMZ.includes(uf) || CERR.includes(uf)) add("físico", "agudo", `Secas, ondas de calor e queimadas na região (${uf}) podem parar a operação ou a oferta de insumos`, "curto");
    if (SEMI.includes(uf) && (agro || ind)) add("físico", "crônico", `Escassez hídrica no semiárido (${uf}) para atividade que usa água`, "médio");
    if (agro || alim) add("físico", "crônico", "Mudança no regime de chuvas e de temperatura afeta a produtividade agrícola e o custo dos insumos", "longo");
    if (emissor) add("transição", "política e legal", "Precificação de carbono: Sistema Brasileiro de Comércio de Emissões (Lei 15.042/2024, regulamentação em andamento) e metas setoriais", "médio");
    if ((agro || alim) && (AMZ.includes(uf) || a.flags.some(f => f.tema === "bio"))) add("transição", "mercado e legal", "Regulamento europeu contra o desmatamento (EUDR): exportação à União Europeia exige origem geolocalizada e livre de desmatamento após 2020", "curto");
    if (a.flags.some(f => f.tema === "bio" && f.lvl === "alto")) add("transição", "reputação", "Desmatamento na cadeia expõe a empresa a perda de clientes, crédito e investidores", "curto");
    if (P_.exigentes().some(v => v.pais && !/^bra/i.test(v.pais))) add("transição", "mercado de capitais", "Investidores estrangeiros exigem informação climática (SFDR, Taxonomia da UE, IFC): sem inventário e metas, o custo de capital sobe ou o investidor sai", "médio");
    if (A.e2?.v !== "sim") add("transição", "política e legal", "Sem inventário de emissões: não atende ao comprador listado nem ao Formulário de Referência (item ASG)", "curto");
    if (A.e3?.v !== "sim") add("oportunidade", "eficiência e energia", "Eficiência energética, energia renovável e mercado livre reduzem custo e emissões (escopo 2)", "médio");
    if (agro) add("oportunidade", "produtos e mercados", "Rastreabilidade e baixo carbono abrem mercados com prêmio (exportação, certificações)", "médio");
    return out; }
  /* ---------- prontidão regulatória ---------- */
  const ITENS = [["e2", "Inventário de emissões de GEE (GHG Protocol)", "IFRS S2 · Formulário de Referência (ASG)"], ["e3", "Metas de clima ou energia", "IFRS S2 · metas"], ["g1", "Conselho ou comitê com membro independente", "IFRS S1 · governança"],
    ["g2", "Código de conduta e canal de denúncias", "B3 · Anexo ASG"], ["g3", "Programa de integridade", "Lei 12.846 · IFRS S1"], ["g4", "Demonstrações auditadas", "base da asseguração (CVM 193)"], ["g5", "Relatório de sustentabilidade publicado", "Formulário de Referência (ASG)"],
    ["s3", "Diversidade e equidade", "B3 · Anexo ASG"], ["s6", "Proteção de dados (LGPD)", "IFRS S1 · gestão de riscos"]];
  function prontidao(s){ const A = s.esgQ || {}, M = P_.materialidade(s), L = ITENS.map(([id, txt, norma]) => { const v = A[id]?.v; return {id, txt, norma, st:v === "sim" ? "atende" : v === "parcial" ? "parcial" : v === "nao" ? "não atende" : v === "na" ? "não se aplica" : "não respondido", x:v === "sim" ? 1 : v === "parcial" ? .5 : 0, na:v === "na"}; });
    L.push({id:"mat", txt:"Materialidade validada pelo analista", norma:"IFRS S1 · GRI 3", ...(M.some(m => m.validado) ? {st:"atende", x:1} : {st:"pré-análise do sistema", x:.5})});
    L.push({id:"clima", txt:"Riscos climáticos avaliados", norma:"IFRS S2", st:"pré-análise do sistema", x:.5});
    const V = L.filter(i => !i.na), pct = Math.round(V.reduce((a, i) => a + i.x, 0) / Math.max(1, V.length) * 100);
    return {L, pct, nivel:pct >= 75 ? "pronto" : pct >= 40 ? "em construção" : "inicial", faltas:L.filter(i => i.x < 1 && !i.na)}; }
  const listado = v => !!(v.capac?.ticker || /aberta|listad|b3/i.test(String(v.tipo || "")));
  function compradoresListados(){ return S.suppliers.filter(v => v.nivel === "N1" && listado(v)); }
  /* ---------- dossiê do target ---------- */
  function html(s){ const M = P_.materialidade(s), C = clima(s), Pr = prontidao(s), ed = D.ed() ? "" : "disabled", bioM = M.find(m => m.t === "bio"), LB = compradoresListados();
    return `<div id="esgn-alvo" data-sem-termos style="display:flex;flex-direction:column;gap:8px;border-top:1px solid var(--line-2);padding-top:8px">
      <b style="font-size:13px">Dupla materialidade: lentes, horizonte e validação</b>
      <div class="tbl"><table><thead><tr><th>Tema</th><th>Lente</th><th>Horizonte</th><th>Material?</th></tr></thead><tbody>${M.map(m => `<tr><td style="font-size:12.5px">${esc(m.nome)}</td><td style="font-size:12px">${esc(m.lente)}</td><td style="font-size:12px">${HOR[m.t]} prazo</td>
        <td style="font-size:12px;min-width:150px"><select data-esgv="${m.t}" aria-label="Material: ${esc(m.nome)}" ${ed}><option value="">${m.auto ? "Sim (pré-análise)" : "Não (pré-análise)"}</option><option value="sim" ${m.validado?.v === "sim" ? "selected" : ""}>Sim · validado</option><option value="nao" ${m.validado?.v === "nao" ? "selected" : ""}>Não · validado</option></select>
          <input data-esgj="${m.t}" value="${esc(m.validado?.just || "")}" placeholder="justificativa (obrigatória)" aria-label="Justificativa: ${esc(m.nome)}" style="width:100%;margin-top:4px;font-size:12px" ${ed}>
          ${m.validado ? `<div class="sub" style="margin:2px 0 0;font-size:11px">${esc(m.validado.por || "")} ${m.validado.em ? new Date(m.validado.em).toLocaleDateString("pt-BR") : ""}</div>` : ""}</td></tr>`).join("")}</tbody></table></div>
      ${bioM && !bioM.material ? `<div class="banner">Clima avaliado e não material: a IFRS S2 pede a justificativa (valide o tema "Clima e biodiversidade" com o motivo).</div>` : ""}
      <b style="font-size:13px">Riscos e oportunidades climáticos (IFRS S2)</b>
      ${C.length ? `<ul style="margin:0;padding-left:18px;font-size:12.5px">${C.map(c => `<li><b>${esc(c.tipo)} · ${esc(c.cat)}:</b> ${esc(c.txt)} <span class="sub">(${c.h} prazo)</span></li>`).join("")}</ul>` : `<p class="sub" style="margin:0;font-size:12px">Nenhum risco climático típico pelo endereço e pelo setor.</p>`}
      <b style="font-size:13px">Prontidão regulatória (CVM 193 · CBPS 01/02 · B3): <span style="color:${Pr.pct >= 75 ? "var(--ok)" : Pr.pct >= 40 ? "var(--warn)" : "var(--bad)"}">${Pr.pct}% · ${Pr.nivel}</span></b>
      ${Pr.faltas.length ? `<p class="sub" style="margin:0;font-size:12px">Falta: ${esc(Pr.faltas.map(i => `${i.txt} (${i.norma})`).join("; "))}.</p>` : ""}
      ${LB.length ? `<p class="sub" style="margin:0;font-size:12px"><b>Compradores listados na base (${LB.length}):</b> reportam pela CVM 193 a partir de 2026; depois da compra, o target entra no relatório de sustentabilidade e no inventário de emissões deles. Prontidão baixa pesa no preço ou vira obrigação pós-fechamento.</p>` : ""}
      <p class="sub" style="margin:0;font-size:11px">Pré-análise automática. Nenhum texto promete o que a evidência não sustenta; a asseguração é do auditor independente.</p></div>`; }
  function bind(host, s){ $$("[data-esgv]", host).forEach(x => x.onchange = () => { const t = x.dataset.esgv; if (!x.value){ D.up(s, {esgVal:{[t]:null}}); return; }
      const j = (host.querySelector(`[data-esgj="${t}"]`)?.value || "").trim(); if (!j){ toast("Escreva a justificativa ao lado e escolha de novo"); x.value = ""; host.querySelector(`[data-esgj="${t}"]`)?.focus(); return; }
      D.up(s, {esgVal:{[t]:{v:x.value, just:j.slice(0, 300), por:Store.me?.email || Store.me?.id || "", em:nowISO()}}}).then(() => toast("Validação registrada")); });
    $$("[data-esgj]", host).forEach(i => i.onchange = () => { const t = i.dataset.esgj, sel = host.querySelector(`[data-esgv="${t}"]`), j = i.value.trim(); if (sel?.value && j) D.up(s, {esgVal:{[t]:{v:sel.value, just:j.slice(0, 300), por:Store.me?.email || Store.me?.id || "", em:nowISO()}}}); }); }
  /* ---------- PDF ---------- */
  const tab = (P, cols, rows, ws) => P.table(cols.map((c, i) => ({t:c, w:ws[i]})), rows.map(r => r.map(x => x == null ? "—" : String(x))));
  function secaoPdf(P, s){ try{ const M = P_.materialidade(s), C = clima(s), Pr = prontidao(s), LB = compradoresListados(), sem = P.semTermos; P.semTermos = true;
    P.h2("Dupla materialidade: lentes, horizonte e normas"); tab(P, ["Tema", "Lente", "Horizonte", "Material", "Normas de referência", "ODS"], M.map(m => [m.nome, m.lente, HOR[m.t], m.validado ? `${m.validado.v === "sim" ? "sim" : "não"} (validado)` : `${m.auto ? "sim" : "não"} (pré-análise)`, GRI[m.t], odsTxt(m.t)]), [.16, .13, .08, .12, .3, .21]);
    P.para("Lente de impacto (GRI 3): efeitos da empresa nas pessoas e no meio ambiente. Lente financeira (IFRS S1): riscos e oportunidades que afetam caixa, acesso a financiamento e custo de capital. Clima é sempre avaliado (IFRS S2).", {size:8});
    const val = M.filter(m => m.validado); if (val.length) tab(P, ["Tema validado", "Decisão", "Justificativa", "Por", "Em"], val.map(m => [m.nome, m.validado.v === "sim" ? "material" : "não material", m.validado.just || "", m.validado.por || "", m.validado.em ? new Date(m.validado.em).toLocaleDateString("pt-BR") : ""]), [.2, .12, .38, .18, .12]);
    P.h2("Riscos e oportunidades climáticos (IFRS S2)"); C.length ? tab(P, ["Tipo", "Categoria", "Descrição", "Horizonte"], C.map(c => [c.tipo, c.cat, c.txt, c.h]), [.12, .16, .58, .14]) : P.para("Nenhum risco climático típico pelo endereço e pelo setor.", {size:9});
    P.h2(`Prontidão regulatória (CVM 193 · CBPS 01/02 · B3): ${Pr.pct}% · ${Pr.nivel}`); tab(P, ["Item", "Norma", "Situação"], Pr.L.map(i => [i.txt, i.norma, i.st]), [.46, .32, .22]);
    if (LB.length) P.para(`Há ${LB.length} comprador(es) listado(s) na base. Companhias abertas reportam pela CVM 193 (CBPS 01/02) a partir dos exercícios iniciados em 2026: depois da compra, o target entra no relatório de sustentabilidade e no inventário de emissões do comprador. Prontidão baixa costuma virar ajuste de preço ou obrigação pós-fechamento.`, {size:8.5});
    P.para("Pré-análise automática: nenhum texto promete o que a evidência não sustenta. Prazos e requisitos regulatórios devem ser conferidos no texto vigente (CVM, CBPS, B3).", {size:8}); P.semTermos = sem; }catch(e){ console.warn("ESG normas no PDF", e); } }
  function carteiraPdf(P, C, sec){ try{ const sem = P.semTermos; P.semTermos = true; sec("Prontidão regulatória e clima");
    tab(P, ["Target", "Prontidão", "Clima material", "Riscos climáticos principais"], C.L.map(({s}) => { const Pr = prontidao(s), M = P_.materialidade(s), cl = clima(s); return [s.mandato?.codinome || s.nome, `${Pr.pct}% · ${Pr.nivel}`, M.find(m => m.t === "bio")?.material ? "sim" : "não (justificar)", cl.filter(c => c.tipo !== "oportunidade").slice(0, 2).map(c => `${c.tipo} · ${c.cat}`).join("; ") || "—"]; }), [.22, .16, .14, .48]);
    P.para("Prontidão para a CVM 193 (CBPS 01/02), o Formulário de Referência (item ASG) e o Anexo ASG da B3, pelo questionário de práticas e pela validação da materialidade.", {size:8}); P.semTermos = sem; }catch(e){ console.warn("ESG normas na carteira", e); } }
  /* ---------- ligações ---------- */
  { const _r = renderSupBody; renderSupBody = function(){ const x = _r.apply(this, arguments); try{ const b = $("#sup-body"), c = b && $("#esgp-alvo", b), s = supById(S.openSup); if (c && s && !$("#esgn-alvo", c)){ const w = document.createElement("div"); w.innerHTML = html(s); const ref = $("#esgm-alvo", c) || c.querySelector(".tbl"); (ref || c).after(w.firstElementChild); bind(c, s); } }catch(e){ console.warn("ESG normas", e); } return x; }; }
  if (EXT_VIEWS.esg){ const _v = EXT_VIEWS.esg; EXT_VIEWS.esg = function(){ _v.apply(this, arguments); const h = $("#esg"); if (!h || $("#esgn-aba", h)) return; const T = S.suppliers.filter(s => s.nivel === "N3" && s.etapa !== "descartada"); if (!T.length) return;
    const w = document.createElement("div"); w.id = "esgn-aba"; w.className = "card"; w.setAttribute("data-sem-termos", ""); w.style.cssText = "display:flex;flex-direction:column;gap:8px;margin-top:14px";
    w.innerHTML = `<h3>Prontidão regulatória e clima</h3><p class="sub" style="margin:0;font-size:12px">CVM 193 (CBPS 01/02, equivalentes à IFRS S1 e S2), Formulário de Referência (item ASG) e Anexo ASG da B3. ${compradoresListados().length ? `${compradoresListados().length} comprador(es) listado(s) na base: depois da compra, o target entra no relatório e no inventário de emissões deles.` : ""}</p>
      <div class="tbl"><table><thead><tr><th>Target</th><th>Prontidão</th><th>Clima material</th><th>Riscos climáticos</th></tr></thead><tbody>${T.map(s => { const Pr = prontidao(s), M = P_.materialidade(s), cl = clima(s).filter(c => c.tipo !== "oportunidade");
        return `<tr><td><b>${esc(s.mandato?.codinome || s.nome)}</b></td><td style="color:${Pr.pct >= 75 ? "var(--ok)" : Pr.pct >= 40 ? "var(--warn)" : "var(--bad)"}"><b>${Pr.pct}%</b> <span class="sub" style="font-size:11px">${Pr.nivel}</span></td><td style="font-size:12px">${M.find(m => m.t === "bio")?.material ? "sim" : "não (justificar)"}</td><td style="font-size:12px">${esc(cl.slice(0, 2).map(c => `${c.tipo} · ${c.cat}`).join("; ") || "—")}</td></tr>`; }).join("")}</tbody></table></div>`;
    const ref = $("#esgp-aba", h); (ref || h).appendChild(w); }; }
  window.KT_ESGN = {clima, prontidao, secaoPdf, carteiraPdf, compradoresListados, GRI, ODS, HOR};
})();
