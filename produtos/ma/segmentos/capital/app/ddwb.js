/* ================= KINSEY CAPITAL · WORKBOOKS DE DILIGÊNCIA =================
   1) Workbook de Due Diligence (Excel do auditor ou consultor): o sistema lê todas as abas e reconhece pelos cabeçalhos
      ajustes (EBITDA, dívida, capital de giro, PL, lucro), exposições (principal, mínimo, máximo, avaliação),
      conferências (procedimento, situação, conclusão) e pontos e recomendações. Os ajustes vão para as Análises
      financeiras, as exposições para a aba Exposições e o relatório passa de "prévio" (balancetes e informações do
      sistema) para "completo" (workbook do auditor). Reimportar substitui a versão anterior do workbook.
   2) Workbook de diligência jurídica: gerado pelo sistema conforme o segmento e os riscos do setor (questionário,
      documentos, contratos, processos e matriz de riscos setoriais); o jurídico preenche e importa de volta.
   3) Relatório completo de DD: painel executivo, red flags por gravidade, impacto na negociação (preço, retenção,
      mecanismo de capital de giro e proteções do SPA) e anexos do workbook. */
if (window.KT_DD) (() => {
  const D = KT_DD, {mi} = D, nrm = t => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  /* ---------------- Excel: todas as abas ---------------- */
  async function planilhas(buf){
    const z = await IMP.unzip(buf), X = async n => z[n] ? new DOMParser().parseFromString(await z[n].get(), "application/xml") : null, by = (d, t) => [...d.getElementsByTagName(t)];
    const ss = [], sx = await X("xl/sharedStrings.xml"); if (sx) by(sx, "si").forEach(si => ss.push(by(si, "t").map(t => t.textContent).join("")));
    const wb = await X("xl/workbook.xml"), rel = await X("xl/_rels/workbook.xml.rels"), R = {}, out = {}; if (!wb || !rel) throw new Error("Arquivo Excel inválido.");
    by(rel, "Relationship").forEach(r => R[r.getAttribute("Id")] = r.getAttribute("Target"));
    const col = r => { let c = 0; for (const ch of r.match(/^[A-Z]+/)[0]) c = c * 26 + ch.charCodeAt(0) - 64; return c - 1; };
    for (const sh of by(wb, "sheet")){ const t = R[sh.getAttribute("r:id")]; if (!t) continue; const d = await X("xl/" + t.replace(/^\/?xl\//, "")); if (!d) continue; const rows = [];
      by(d, "row").forEach(row => { const a = []; by(row, "c").forEach(c => { const ty = c.getAttribute("t"), v = by(c, "v")[0]?.textContent ?? ""; a[col(c.getAttribute("r"))] = ty === "s" ? ss[+v] ?? "" : ty === "inlineStr" ? by(c, "t").map(x => x.textContent).join("") : v; });
        rows[+row.getAttribute("r") - 1] = Array.from(a, x => (x ?? "").toString().trim()); });
      out[sh.getAttribute("name")] = Array.from(rows, r => r || []); }
    return out;
  }
  const numBR = v => { let t = String(v ?? "").trim(); if (!t || t === "-" || /^n\/?[aqc]/i.test(t)) return null; const neg = /^\(.*\)$/.test(t) || /^-/.test(t); t = t.replace(/[R$\s()%-]/g, "");
    if (/,\d{1,2}$/.test(t)) t = t.replace(/\./g, "").replace(",", "."); else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, ""); else t = t.replace(/,/g, ""); const n = parseFloat(t); return isFinite(n) ? (neg ? -n : n) : null; };
  /* cabeçalho: primeira linha (até a 15ª) com 3+ células de texto */
  const cab = rows => { for (let i = 0; i < Math.min(15, rows.length); i++){ const r = rows[i] || []; if (r.filter(c => c && isNaN(numBR(c) ?? NaN)).length >= 3) return i; } return -1; };
  const ix = (H, re) => H.findIndex(h => re.test(h));
  const AREA = t => { const x = nrm(t); return /trab/.test(x) ? "trabalhista" : /previd|inss|fgts/.test(x) ? "previdenciaria" : /trib|fisc|imposto/.test(x) ? "tributaria" : /jur|legal|civ/.test(x) ? "legal" : /cont[aá]b|contab/.test(x) ? "contabil" : /financ/.test(x) ? "financeira" : ""; };
  const AVAL = t => { const x = nrm(t); return /prov/.test(x) ? "provavel" : /poss/.test(x) ? "possivel" : /remot/.test(x) ? "remota" : "nq"; };
  const MESES = {jan:"01", fev:"02", mar:"03", abr:"04", mai:"05", jun:"06", jul:"07", ago:"08", set:"09", out:"10", nov:"11", dez:"12"};
  function perDe(t){ const x = nrm(t); let m = x.match(/(19|20)\d\d[-_/.](0[1-9]|1[0-2])/); if (m) return `${m[0].slice(0, 4)}-${m[2]}`;
    m = x.match(/(0?[1-9]|1[0-2])[-_/.]((19|20)\d\d)/); if (m) return `${m[2]}-${String(m[1]).padStart(2, "0")}`;
    m = x.match(/(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[a-z]*[-_/. ]*((19|20)?\d\d)\b/); if (m){ const y = m[2].length === 2 ? "20" + m[2] : m[2]; return `${y}-${MESES[m[1]]}`; }
    m = x.match(/\b((19|20)\d\d)\b/); return m ? `${m[1]}-12` : ""; }
  function lerWorkbookDD(P, perPadrao){
    const out = {ajustes:[], expo:[], conf:[], pontos:[], bal:{}, abas:{}};
    for (const [nome, rows] of Object.entries(P)){
      if (/^(sum[aá]rio|posi[cç][aã]o patrimonial|dre comparativa|an[aá]lise do ebitda|capital de giro|endividamento|base de grupos|legenda|notas dos ajustes|instru[cç][oõ]es|cadastro)$/i.test(nome.trim())){ out.abas[nome] = "análise (recalculada pelo sistema)"; continue; }
      if (/balancete|balan[cç]o|trial|razao/i.test(nome)){ const per = perDe(nome) || perDe((rows[0] || []).join(" ")) || perDe((rows[1] || []).join(" "));
        try{ const contas = D.lerTabela(rows), hi = rows.findIndex(r => (r || []).some(c => /^grupo/i.test(String(c ?? "").trim())));
          if (hi >= 0){ const h = rows[hi].map(c => nrm(c)), ig = h.findIndex(c => /^grupo/.test(c)), ic = h.findIndex(c => /^conta|^codigo/.test(c)), G = {};
            rows.slice(hi + 1).forEach(r => { const g = String(r?.[ig] ?? "").trim(); if (g && r?.[ic] != null) G[String(r[ic]).trim()] = g; });
            contas.forEach(c => { const g = G[String(c[0]).trim()]; if (g) c[3] = g; }); }
          if (per && contas.length){ out.bal[per] = contas; out.abas[nome] = `balancete ${per} (${contas.length} contas)`; continue; } }catch(e){} }
      const h = cab(rows); if (h < 0){ out.abas[nome] = "sem tabela"; continue; } const H = rows[h].map(c => nrm(c)), L = rows.slice(h + 1).filter(r => r && r.some(c => c));
      const cDesc = ix(H, /descri|ajuste|item|ponto|achado|risco|conting|exposi|procedimento|teste|assunto|t[ií]tulo/), cArea = ix(H, /^[aá]rea|area|disciplina|natureza/);
      const tem = re => ix(H, re) >= 0, mil = H.some(h => /mr\$|mil|000/.test(h)) ? 1 : 1e-3; /* exposições em MR$ */
      if ((tem(/m[ií]n/) && tem(/m[aá]x/)) || (tem(/principal/) && tem(/avalia|progn|probab|classif/))){
        const c = {mn:ix(H, /m[ií]n/), mx:ix(H, /m[aá]x/), q:ix(H, /qualif/), p:ix(H, /principal|valor original|base/), a:ix(H, /avalia|progn|probab|classif/), i:ix(H, /de$|in[ií]cio|ano ini|per[ií]odo/), f:ix(H, /at[eé]$|fim|ano fim/), sit:ix(H, /situa|status/), ref:ix(H, /^ref/)};
        L.forEach(r => { const t = r[cDesc] || r[0]; if (!t || /^total/i.test(t)) return; const v = k => c[k] >= 0 ? numBR(r[c[k]]) : null;
          out.expo.push({ref:c.ref >= 0 ? String(r[c.ref] || "").trim() : "", excl:c.sit >= 0 && SIT_EXCL.test(r[c.sit] || ""), titulo:t, area:AREA(r[cArea]) || AREA(nome) || "tributaria", aval:c.a >= 0 ? AVAL(r[c.a]) : "nq", principal:v("p") != null ? v("p") * (mil === 1 ? 1000 : 1) : null, min:v("mn") != null ? v("mn") * mil : null, max:v("mx") != null ? v("mx") * mil : null, qual:v("q") != null ? v("q") * mil : null, anoIni:+(String(r[c.i] || "").match(/(19|20)\d\d/) || [])[0] || null, anoFim:+(String(r[c.f] || "").match(/(19|20)\d\d/) || [])[0] || null}); });
        out.abas[nome] = `exposições (${out.expo.length})`; continue; }
      if (tem(/ebitda|d[ií]vida|capital de giro|ncg|patrim|lucro/) || (tem(/ajuste/) && tem(/valor|impacto|efeito/))){
        const c = {eb:ix(H, /ebitda/), dv:ix(H, /d[ií]vida|debt/), ncg:ix(H, /capital de giro|ncg|working/), pl:ix(H, /patrim|^pl\b/), ll:ix(H, /lucro/), val:ix(H, /valor|impacto|efeito/), tipo:ix(H, /tipo|natureza|classif/), per:ix(H, /per[ií]odo|data|exerc|ano/), sit:ix(H, /situa|status/), ref:ix(H, /^ref/)};
        const fAj = H.some(h => /r\$ ?mil|\(mil\)|mr\$|milhares/.test(h)) || /milhares|r\$ ?mil/.test(nrm((rows[1] || []).join(" "))) ? 1e3 : 1; /* v3.27: ajustes em R$ mil */
        L.forEach(r => { const t = r[cDesc] || r[0]; if (!t || /^total/i.test(t)) return; const g = k => { const x = c[k] >= 0 ? numBR(r[c[k]]) : null; return x == null ? null : x * fAj; }, v = {};
          if (g("eb") != null) v.ebitda = g("eb"); if (g("dv") != null) v.divida = g("dv"); if (g("ncg") != null) v.ncg = g("ncg"); if (g("pl") != null) v.pl = g("pl"); if (g("ll") != null) v.lucro = g("ll");
          if (!Object.keys(v).length && g("val") != null){ const tp = nrm(r[c.tipo] || t); v[/d[ií]vida|debt|parcel|passivo/.test(tp) ? "divida" : /giro|ncg|estoque|receb/.test(tp) ? "ncg" : /patrim|^pl|contab/.test(tp) ? "pl" : "ebitda"] = g("val"); }
          const ref = c.ref >= 0 ? String(r[c.ref] || "").trim() : "", excl = c.sit >= 0 && SIT_EXCL.test(r[c.sit] || "");
          if (!Object.keys(v).length && !(ref && excl)) return; const pr = String(r[c.per] || ""), y = (pr.match(/(19|20)\d\d/) || [])[0], m = (pr.match(/(?:^|\D)(0[1-9]|1[0-2])(?:\D|$)/) || [])[1];
          out.ajustes.push({titulo:t, area:AREA(r[cArea]) || AREA(nome) || "financeira", v, per:y ? `${y}-${m || "12"}` : perPadrao, tipo:r[c.tipo] || "Workbook do auditor", ref, excl}); });
        out.abas[nome] = `ajustes (${out.ajustes.length})`; continue; }
      if (tem(/recomenda/)){ const cr = ix(H, /recomenda/), cg = ix(H, /risco|gravid|criticid|prioridade|impacto/), cs = ix(H, /situa|status/);
        L.forEach(r => { const t = r[cDesc] || r[0]; if (!t || (cs >= 0 && SIT_EXCL.test(r[cs] || ""))) return; out.pontos.push({area:AREA(r[cArea]) || AREA(nome), ponto:t, recomendacao:r[cr] || "", gravidade:nrm(r[cg] || "")}); }); out.abas[nome] = `pontos e recomendações (${out.pontos.length})`; continue; }
      if (tem(/procedimento|teste|confer|check/) && tem(/status|situa|conclus|resultado|ok/)){ const cs = ix(H, /status|situa|ok/), cc = ix(H, /conclus|resultado|coment|observa/), cref = ix(H, /ref|pt|papel/);
        L.forEach(r => { const t = r[ix(H, /procedimento|teste|confer|check/)]; if (!t) return; out.conf.push({area:AREA(r[cArea]) || AREA(nome), proc:t, status:r[cs] || "", conclusao:cc >= 0 ? r[cc] || "" : "", ref:cref >= 0 ? r[cref] || "" : ""}); }); out.abas[nome] = `conferências (${out.conf.length})`; continue; }
      out.abas[nome] = "não reconhecida";
    }
    return out;
  }
  async function importarDD(s, f){
    const P = await planilhas(await f.arrayBuffer()), per0 = [...D.periodos(s)].sort().pop() || "", W0 = lerWorkbookDD(P, per0), per = Object.keys(W0.bal).sort().pop() || per0, W = per === per0 ? W0 : lerWorkbookDD(P, per), nb = Object.keys(W.bal).length, n = W.ajustes.length + W.expo.length + W.conf.length + W.pontos.length + nb;
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">Workbook de Due Diligence · ${esc(s.nome)}</div><h2>${esc(f.name)}</h2></div><button type="button" class="x" data-x aria-label="Fechar">×</button></div>
      <div class="sheet-b" style="display:flex;flex-direction:column;gap:10px"><div class="dd-kpis"><div class="dd-k"><span>Balancetes</span><b>${nb}</b><small>${nb ? "substituem os do cadastro" : "mantidos os do cadastro"}</small></div><div class="dd-k"><span>Ajustes</span><b>${W.ajustes.length}</b><small>vão para as Análises</small></div><div class="dd-k"><span>Exposições</span><b>${W.expo.length}</b><small>mín., máx., avaliação</small></div><div class="dd-k"><span>Conferências</span><b>${W.conf.length}</b><small>procedimentos</small></div><div class="dd-k"><span>Pontos</span><b>${W.pontos.length}</b><small>e recomendações</small></div></div>
      <div class="tbl"><table><thead><tr><th>Aba</th><th>Leitura</th></tr></thead><tbody>${Object.entries(W.abas).map(([a, t]) => `<tr><td>${esc(a)}</td><td class="${/não|sem/.test(t) ? "sub" : ""}">${esc(t)}</td></tr>`).join("")}</tbody></table></div>
      <p class="sub" style="margin:0">${n ? "Ao confirmar, o workbook substitui a importação anterior e o relatório de due diligence passa a ser emitido como completo." : "Nenhuma aba reconhecida: confira se as tabelas têm cabeçalho (descrição, valor, mínimo, máximo, status…)."}</p>
      <div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" class="btn ghost" data-x>Cancelar</button>${n ? `<button type="button" class="btn primary" id="wb-ok">Importar</button>` : ""}</div></div>`);
    const ok = $("#wb-ok"); if (ok) ok.onclick = async () => { ok.disabled = true; const ant = s.dd?.wb || {}, aj = {}, ex = {}, agora = nowISO(), por = Store.me?.email || "";
      (ant.ajIds || []).forEach(id => aj[id] = null); (ant.exIds || []).forEach(id => ex[id] = {excluido:true});
      const EFK = ["ebitda", "divida", "ncg", "pl", "lucro"], cheio = v => Object.fromEntries(EFK.map(k => [k, +v?.[k] || 0])), antAj = new Set(ant.ajIds || []), antEx = new Set(ant.exIds || []);
      const ehSis = ref => /@\d{4}-\d{2}$/.test(ref), ehMan = ref => ref && s.dd?.aj?.[ref] && !antAj.has(ref);
      W.ajustes = W.ajustes.filter(a => { /* linhas do sistema: confirmam, alteram ou excluem o ajuste de origem */
        if (a.ref && ehSis(a.ref)){ aj[a.ref] = {v:a.excl ? cheio({}) : cheio(a.v), wb:{arquivo:f.name, em:agora, excl:!!a.excl}}; return false; }
        if (a.ref && ehMan(a.ref)){ aj[a.ref] = a.excl ? null : {...s.dd.aj[a.ref], v:cheio(a.v), titulo:a.titulo}; return false; }
        return !a.excl; });
      W.expo = W.expo.filter(e => { if (e.ref && s.dd?.expo?.[e.ref] && !antEx.has(e.ref)){ const {ref, excl, ...rest} = e; ex[e.ref] = excl ? {excluido:true} : {...s.dd.expo[e.ref], ...Object.fromEntries(Object.entries(rest).filter(([, v]) => v != null && v !== ""))}; return false; } return !e.excl; });
      W.expo.forEach(e => { delete e.ref; delete e.excl; }); W.ajustes.forEach(a => { delete a.ref; delete a.excl; });
      const ajIds = W.ajustes.map((a, i) => { const id = "wb" + Date.now().toString(36) + i; aj[id] = {manual:true, per:a.per || per, area:a.area, titulo:a.titulo, norma:"Workbook do auditor", tipo:a.tipo, v:a.v, desc:`Importado de ${f.name}`, criadoEm:agora, por, fonte:"workbook"}; return id; });
      const exIds = W.expo.map((e, i) => { const id = "wbx" + Date.now().toString(36) + i; ex[id] = {...e, obs:`Workbook ${f.name}`, em:agora, por, fonte:"workbook"}; return id; });
      const bal = {}, balOrig = {}; Object.entries(W.bal).forEach(([p, contas]) => { const atual = s.dd?.bal?.[p], m = +p.slice(5, 7), y = +p.slice(0, 4);
        if (atual && atual.origem !== "workbook" && !s.dd?.balOrig?.[p]) balOrig[p] = atual;
        bal[p] = {dataBase:`${p}-${String(new Date(y, m, 0).getDate()).padStart(2, "0")}`, meses:atual?.meses || m, contas, importadoEm:agora, por, arquivo:f.name, origem:"workbook"}; });
      await D.up(s, {dd:{aj, expo:ex, ...(Object.keys(bal).length ? {bal, balOrig} : {}), wb:{arquivo:f.name, em:agora, por, abas:W.abas, conf:W.conf, pontos:W.pontos, ajIds, exIds, balancetes:Object.keys(bal)}}}); close(); toast(`Workbook importado: ${W.ajustes.length} ajuste(s), ${W.expo.length} exposição(ões)`); renderView(); };
  }
  /* ---------------- riscos setoriais (diligência jurídica) ---------------- */
  const SETORES = [
    [/sa[uú]de|hospital|cl[ií]nic|medicament|farm|86|21|4644|4771/, "Saúde e medicamentos", {riscos:[["Licença sanitária, AFE/AE da ANVISA e responsável técnico", "Lei 6.360/76; RDC ANVISA 16/2014", "Autuação, interdição e perda de contratos"], ["Rastreabilidade e guarda de medicamentos controlados", "Portaria SVS/MS 344/98", "Infração sanitária e criminal"], ["Responsabilidade civil por erro ou produto", "CDC arts. 12 e 14", "Indenizações"], ["Contratos com o SUS, planos de saúde e licitações", "Lei 14.133/21; ANS", "Glosas e rescisão"], ["Proteção de dados de saúde (dado sensível)", "LGPD art. 11", "Sanções da ANPD"]], docs:["AFE/AE da ANVISA", "Licença sanitária de cada unidade", "Certificado de responsabilidade técnica (CRF/CRM)", "Relação de contratos com operadoras e órgãos públicos"]}],
    [/terceiriz|m[aã]o de obra|tempor[aá]ri|facilities|limpeza|vigil|seguran[cç]a privada|78|80|81/, "Serviços e terceirização de mão de obra", {riscos:[["Responsabilidade subsidiária e solidária perante os tomadores", "Lei 6.019/74; Súmula 331 do TST", "Condenações trabalhistas e retenções de pagamentos"], ["Reconhecimento de vínculo e pejotização", "CLT arts. 2º, 3º e 9º", "Passivo trabalhista e previdenciário"], ["Registro de empresa de trabalho temporário e autorização da PF (vigilância)", "Lei 6.019/74; Lei 7.102/83", "Impedimento de operar"], ["Repactuação e reajuste de contratos públicos", "Lei 14.133/21", "Desequilíbrio econômico-financeiro"], ["Acidentes de trabalho, NR e insalubridade", "CLT; NRs do MTE", "Indenizações e FAP"]], docs:["Registro no Ministério do Trabalho", "Contratos com tomadores (cláusulas de retenção e responsabilidade)", "Convenções coletivas aplicáveis", "CNDT e certidões do FGTS"]}],
    [/ind[uú]stri|fabric|qu[ií]mic|metal|pl[aá]stic|t[eê]xtil|1[0-9]|2[0-9]|3[0-3]/, "Indústria", {riscos:[["Licença ambiental de operação e outorgas", "Lei 6.938/81; CONAMA 237/97", "Embargo e multas"], ["Passivo ambiental e áreas contaminadas", "Lei 9.605/98; CONAMA 420/09", "Remediação e responsabilidade solidária"], ["Segurança do trabalho (NR-12, insalubridade)", "NRs do MTE", "Interdição de máquinas e indenizações"], ["Benefícios fiscais estaduais condicionados", "LC 160/17", "Cobrança retroativa de ICMS"], ["Propriedade industrial (patentes, processos)", "Lei 9.279/96", "Perda de exclusividade"]], docs:["LO e outorgas vigentes", "Laudos ambientais e de áreas contaminadas", "Laudos de NR-12 e PPRA/PGR", "Termos de acordo de benefícios fiscais"]}],
    [/aliment|bebida|latic|frigor|10|11/, "Alimentos e bebidas", {riscos:[["Registro no MAPA (SIF/SIE) ou ANVISA e rotulagem", "Lei 1.283/50; RDC 429/20", "Recolhimento de produtos"], ["Recall e responsabilidade pelo produto", "CDC art. 12", "Indenizações e dano de imagem"], ["Licença ambiental (efluentes)", "Lei 6.938/81", "Multas e embargos"], ["Contratos com grandes redes (rebaixas, verbas)", "Código Civil", "Glosas e perda de margem"]], docs:["Registros de produtos e estabelecimentos", "Laudos de rotulagem", "Contratos com redes de varejo", "Licença ambiental"]}],
    [/varej|com[eé]rcio|loja|atacad|4[5-7]/, "Comércio e varejo", {riscos:[["Relação de consumo (Procon, recall, garantia)", "CDC", "Multas e indenizações"], ["Locações das lojas (renovatória, luvas, CTO)", "Lei 8.245/91", "Perda de pontos comerciais"], ["Substituição tributária e créditos de ICMS", "LC 87/96", "Autuações"], ["Franquias e distribuição", "Lei 13.966/19", "Rescisões e disputas"]], docs:["Contratos de locação das lojas", "Relatórios do Procon e consumidor.gov", "Contratos de franquia/distribuição"]}],
    [/tecnolog|software|saas|internet|dados|62|63/, "Tecnologia e software", {riscos:[["Titularidade do código e cessão de direitos dos desenvolvedores", "Lei 9.609/98", "Disputa de propriedade do produto"], ["Licenças de terceiros e open source", "Lei 9.610/98", "Violação de licença"], ["Proteção de dados e incidentes", "LGPD", "Sanções e indenizações"], ["Contratos SaaS (SLA, limitação de responsabilidade)", "Código Civil", "Multas contratuais"], ["Contratação de desenvolvedores PJ", "CLT", "Passivo trabalhista"]], docs:["Contratos de cessão de direitos dos desenvolvedores", "Inventário de licenças de software", "Política de privacidade e registro de operações (LGPD)", "Contratos-padrão com clientes"]}],
    [/log[ií]stic|transport|armaz|49|52/, "Logística e transporte", {riscos:[["RNTRC/ANTT e licenças", "Lei 11.442/07", "Impedimento de operar"], ["Agregados e motoristas autônomos (vínculo)", "Lei 11.442/07; CLT", "Passivo trabalhista"], ["Responsabilidade por carga e acidentes", "Código Civil", "Indenizações"], ["Frota com alienação fiduciária", "Lei 9.514/97", "Restrição de ativos"]], docs:["RNTRC e apólices de seguro de carga", "Contratos com agregados", "Relação da frota e gravames"]}],
    [/constru|imobili|incorpor|engenharia|41|42|43|68/, "Construção e imobiliário", {riscos:[["Regularidade dos imóveis (matrícula, ônus, habite-se)", "Lei 6.015/73", "Inviabilidade de venda"], ["Patrimônio de afetação e distratos", "Lei 10.931/04; Lei 13.786/18", "Devoluções a compradores"], ["Responsabilidade técnica e vícios construtivos", "CC art. 618", "Indenizações por 5 anos"], ["Licenças ambientais e urbanísticas", "Estatuto da Cidade", "Embargos de obras"]], docs:["Matrículas atualizadas", "Alvarás, habite-se e licenças", "Contratos com adquirentes", "Laudos técnicos"]}],
    [/agro|rural|fazend|gr[aã]o|01|02|03/, "Agronegócio", {riscos:[["Regularidade fundiária e CAR", "Lei 12.651/12", "Restrições de crédito e embargo"], ["Áreas embargadas e desmatamento", "Lei 9.605/98", "Bloqueio comercial"], ["Trabalho rural e lista suja", "Lei 5.889/73", "Restrições comerciais"], ["CPR e garantias sobre a safra", "Lei 8.929/94", "Execução de garantias"]], docs:["CAR e georreferenciamento", "Matrículas e contratos de arrendamento", "Certidões do IBAMA", "CPRs emitidas"]}],
    [/educa|escola|ensino|85/, "Educação", {riscos:[["Credenciamento no MEC e notas de avaliação", "Lei 9.394/96", "Descredenciamento"], ["FIES e programas públicos", "Lei 10.260/01", "Bloqueio de repasses"], ["Relação de consumo com alunos", "CDC", "Ações coletivas"]], docs:["Atos de credenciamento", "Contratos com alunos", "Termos do FIES/PROUNI"]}],
    [/energ|el[eé]tric|solar|35/, "Energia", {riscos:[["Outorgas e autorizações da ANEEL", "Lei 9.427/96", "Perda de autorização"], ["Contratos de compra e venda de energia", "CCEE", "Penalidades de lastro"], ["Licença ambiental", "Lei 6.938/81", "Embargos"]], docs:["Outorgas ANEEL", "Contratos de energia", "Licenças ambientais"]}],
    [/financ|cr[eé]dito|seguro|banc|64|65|66/, "Serviços financeiros", {riscos:[["Autorização do Banco Central, SUSEP ou CVM", "Lei 4.595/64", "Impedimento de operar"], ["Prevenção à lavagem de dinheiro", "Lei 9.613/98", "Sanções do COAF/BACEN"], ["Relação de consumo e superendividamento", "CDC; Lei 14.181/21", "Ações coletivas"]], docs:["Autorizações regulatórias", "Política de PLD/FT", "Relatórios do regulador"]}]];
  const GERAL = {riscos:[["Passivo trabalhista e terceirização", "CLT; Súmula 331 do TST", "Condenações"], ["Contingências tributárias e sucessão", "CTN arts. 132 e 133", "Autuações herdadas pelo comprador"], ["Proteção de dados (LGPD)", "Lei 13.709/18", "Sanções da ANPD"], ["Contratos relevantes com mudança de controle", "Código Civil", "Perda de clientes ou vencimento antecipado"]], docs:["Contrato social e alterações", "Certidões negativas", "Relação de contratos e processos"]};
  function setor(s){ const t = nrm([s.perfil?.segmento, s.segmento, s.receita?.cnaeDesc].join(" ")) + " " + String(s.receita?.cnae || "").replace(/\D/g, "").slice(0, 4);
    const x = SETORES.find(([re]) => re.test(t)); return x ? {nome:x[1], ...x[2]} : {nome:"Geral", ...GERAL}; }
  /* workbook jurídico gerado pelo sistema */
  async function workbookJur(s){
    const J = KT_JDD, St = setor(s), q = s.jdd?.q || {}, H = v => ({v, s:"h"}), T = v => ({v, s:"t"}), nome = s.mandato?.codinome || s.nome;
    const abas = [
      {nome:"Instruções", larguras:[110], linhas:[[T(`Workbook de diligência jurídica · ${nome}`)], [`Setor: ${St.nome}. Preencha as abas e importe o arquivo de volta no Jurídico do KinseyTec (Diligência jurídica · Importar workbook).`], ["Respostas: Sim, Não ou N/A. Prognóstico: Provável, Possível ou Remota. Valores em R$."], ["As respostas preenchidas pelo sistema podem ser revistas; o que o advogado preencher prevalece."]]},
      {nome:"Questionário", larguras:[8, 22, 70, 12, 50, 30], linhas:[[H("ID"), H("Grupo"), H("Pergunta"), H("Resposta"), H("Observação"), H("Documento esperado")], ...J.QS.map(x => [x.id, x.g, x.t, {sim:"Sim", nao:"Não", na:"N/A"}[q[x.id]?.v] || "", q[x.id]?.n || "", x.doc || ""]), ...St.riscos.map(([r], i) => [`set${i + 1}`, `Setor · ${St.nome}`, `${r}: há pendência ou risco identificado?`, {sim:"Sim", nao:"Não", na:"N/A"}[q["set" + (i + 1)]?.v] || "", q["set" + (i + 1)]?.n || "", ""])]},
      {nome:"Documentos", larguras:[50, 14, 40], linhas:[[H("Documento"), H("Recebido"), H("Observação")], ...[...St.docs, ...GERAL.docs].filter((x, i, a) => a.indexOf(x) === i).map(d => [d, "", ""])]},
      {nome:"Contratos", larguras:[30, 22, 12, 12, 14, 12, 12, 12, 12, 12, 40], linhas:[[H("Contraparte"), H("Tipo"), H("Início"), H("Fim"), H("Valor (R$)"), H("Mudança de controle"), H("Exclusividade"), H("Não concorrência"), H("Multa rescisória"), H("Garantias"), H("Observação")], ...J.contratos(s).map(c => [c.contraparte || "", c.tipo || "", c.assinatura || "", c.fim || "", c.valor || "", c.flags.coc ? "Sim" : "", c.flags.excl ? "Sim" : "", c.flags.nc ? "Sim" : "", c.flags.multa ? "Sim" : "", c.flags.gar ? "Sim" : "", c.obs || ""])]},
      {nome:"Processos", larguras:[24, 14, 44, 14, 14, 14, 40], linhas:[[H("Número"), H("Área"), H("Objeto"), H("Valor (R$)"), H("Prognóstico"), H("Provisão (R$)"), H("Observação")], ...Object.values(s.jdd?.pr || {}).filter(Boolean).map(p => [p.numero || "", p.area || "", p.objeto || "", +p.valor || "", {provavel:"Provável", possivel:"Possível", remota:"Remota"}[p.prog] || "", +p.provisao || "", p.obs || ""])]},
      {nome:"Riscos do setor", larguras:[50, 34, 34, 14, 14, 44], linhas:[[H("Risco"), H("Base legal"), H("Consequência"), H("Probabilidade"), H("Impacto"), H("Conclusão e recomendação")], ...St.riscos.map(([r, b, c]) => [r, b, c, "", "", ""])]}];
    await rptSave(KT_XLSX.gerar(abas), KT_REL.arq(s, "workbook_diligencia_juridica", "xlsx"), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  }
  async function importarJur(s, f){
    const P = await planilhas(await f.arrayBuffer()), aba = re => P[Object.keys(P).find(n => re.test(nrm(n)))] || [], up = {jdd:{q:{}, ct:{}, pr:{}}}, agora = nowISO(), por = Store.me?.email || ""; let nq = 0, nc = 0, np = 0;
    const tab = rows => { const h = cab(rows); return h < 0 ? {H:[], L:[]} : {H:rows[h].map(nrm), L:rows.slice(h + 1).filter(r => r && r.some(c => c))}; };
    { const {H, L} = tab(aba(/question/)), ci = ix(H, /^id$/), cr = ix(H, /resposta/), co = ix(H, /observa/);
      L.forEach(r => { const id = r[ci], v = nrm(r[cr]); if (!id || !v) return; up.jdd.q[id] = {v:/^s/.test(v) ? "sim" : /^n[aã]o/.test(v) ? "nao" : /n\/?a/.test(v) ? "na" : "", n:r[co] || "", manual:true, auto:false, fonte:"workbook jurídico", em:agora, por}; nq++; }); }
    { const {H, L} = tab(aba(/contrato/)), g = re => ix(H, re), S_ = (r, re) => /^s/i.test(r[g(re)] || "");
      L.forEach((r, i) => { if (!r[g(/contraparte/)]) return; up.jdd.ct["wbj" + Date.now().toString(36) + i] = {contraparte:r[g(/contraparte/)], tipo:r[g(/tipo/)] || "", assinatura:r[g(/in[ií]cio/)] || "", fim:r[g(/^fim/)] || "", valor:r[g(/valor/)] || "", obs:r[g(/observa/)] || "", flags:{coc:S_(r, /mudan/), excl:S_(r, /exclusiv/), nc:S_(r, /concorr/), multa:S_(r, /multa/), gar:S_(r, /garant/)}, fonte:"workbook jurídico", em:agora}; nc++; }); }
    { const {H, L} = tab(aba(/process/)), g = re => ix(H, re);
      L.forEach((r, i) => { if (!r[g(/n[uú]mero|objeto/)]) return; up.jdd.pr["wbp" + Date.now().toString(36) + i] = {numero:r[g(/n[uú]mero/)] || "", area:r[g(/[aá]rea/)] || "", objeto:r[g(/objeto/)] || "", valor:numBR(r[g(/^valor/)]) || 0, prog:AVAL(r[g(/progn/)]).replace("nq", "possivel"), provisao:numBR(r[g(/provis/)]) || 0, obs:r[g(/observa/)] || "", fonte:"workbook jurídico"}; np++; }); }
    { const {H, L} = tab(aba(/riscos/)); up.jdd.setor = {em:agora, riscos:L.map(r => ({risco:r[0], base:r[1], consequencia:r[2], prob:r[ix(H, /probab/)] || "", impacto:r[ix(H, /impacto/)] || "", conclusao:r[ix(H, /conclus/)] || ""}))}; }
    await D.up(s, up); toast(`Workbook jurídico importado: ${nq} resposta(s), ${nc} contrato(s), ${np} processo(s)`); renderView(); if (typeof renderJuridico === "function") renderJuridico();
  }
  /* ---------------- relatório completo de DD: seções adicionais ---------------- */
  function contexto(s, per){
    const b = s.dd.bal[per], K = D.calc(b), AJ = D.ajustes(s, per).filter(D.okFin), A = D.soma(AJ), ate = +(String(b.dataBase).slice(0, 4));
    const EX = (window.KT_EXP ? KT_EXP.lista(s) : []).map(e => ({e, c:KT_EXP.calc(e, ate)}));
    let mult = null, ev = null; try{ const R = KT_VAL.resumo(s); if (R.rec && R.X?.bp?.eb){ ev = (R.rec[0] + R.rec[1]) / 2; mult = ev / R.X.bp.eb; } }catch(e){} if (!mult || !isFinite(mult) || mult <= 0) mult = 6;
    return {b, K, AJ, A, EX, mult, ev:ev || (K.ebitda + A.ebitda) * mult, wb:s.dd?.wb};
  }
  function flags(s, per, C){
    const L = [], ebR = C.K.ebitda || 1;
    if (Math.abs(C.A.ebitda) > Math.abs(ebR) * .1) L.push(["alta", "Financeira", `EBITDA ajustado difere ${fmt(C.A.ebitda / ebR * 100, 0)}% do reportado (${mi(C.A.ebitda)})`]);
    if (C.A.divida > 0) L.push([C.A.divida > C.ev * .05 ? "alta" : "media", "Financeira", `Itens equivalentes a dívida de ${mi(C.A.divida)} reduzem o equity`]);
    C.EX.forEach(({e, c}) => L.push([e.aval === "provavel" ? "alta" : e.aval === "possivel" ? "media" : "baixa", {tributaria:"Tributária", trabalhista:"Trabalhista", previdenciaria:"Previdenciária", legal:"Legal"}[e.area] || e.area, `${e.titulo}${c.max ? ` (até MR$ ${fmt(c.max / 1e3, 0)})` : ""}`]));
    (C.wb?.pontos || []).forEach(p => L.push([/alt|crit|grav|elev/.test(p.gravidade) ? "alta" : /m[eé]d|moder/.test(p.gravidade) ? "media" : "baixa", D.areaNome?.(p.area) || p.area || "Workbook", p.ponto]));
    if (window.KT_REL){ KT_REL.papeis(s, per).filter(p => p.st === "achado").forEach(p => { if (!L.some(x => x[2].includes(p.titulo))) L.push(["media", D.areaNome(p.area), `${p.titulo}: ${String(p.resultado).slice(0, 140)}`]); }); }
    const ord = {alta:0, media:1, baixa:2}; return L.sort((a, b) => ord[a[0]] - ord[b[0]]);
  }
  function painel(P, s, per, ctx){
    const R = KT_REL, C = contexto(s, per), F = flags(s, per, C), G = window.KT_GRAF, n = k => F.filter(f => f[0] === k).length;
    ctx.sec("Painel executivo");
    R.kpisPdf(P, [["Red flags de alta gravidade", String(n("alta")), `${n("media")} média · ${n("baixa")} baixa`], ["EBITDA ajustado", mi(C.K.ebitda + C.A.ebitda), `reportado ${mi(C.K.ebitda)}`], ["Dívida líquida ajustada", mi(C.K.dl + C.A.divida), `reportada ${mi(C.K.dl)}`], ["Base", C.wb ? "Workbook" : "Prévia", C.wb ? C.wb.arquivo : "balancetes e sistema"]]);
    if (G){ const ar = {}; F.forEach(f => { const k = f[1] || "Outros"; ar[k] = ar[k] || {alta:0, media:0, baixa:0}; ar[k][f[0]]++; });
      const cols = ["Área", "Alta", "Média", "Baixa"], cor = (v, k) => v ? {t:String(v), b:true, bg:k === "alta" ? [250, 205, 205] : k === "media" ? [252, 233, 196] : [214, 238, 222]} : "—";
      P.ensure(60 + Object.keys(ar).length * 20); P.h2(R.T("Mapa de risco por área")); R.tab(P, cols, Object.entries(ar).map(([a, v]) => [a, cor(v.alta, "alta"), cor(v.media, "media"), cor(v.baixa, "baixa")]), [.4, .2, .2, .2]); }
    P.h2(R.T("Red flags")); R.tab(P, ["Gravidade", "Área", "Ponto"], F.slice(0, 18).map(f => [{t:f[0] === "alta" ? "ALTA" : f[0] === "media" ? "Média" : "Baixa", b:true, c:f[0] === "alta" ? [198, 40, 40] : f[0] === "media" ? [178, 121, 26] : [46, 150, 105]}, f[1], f[2]]), [.13, .17, .7]);
    return {C, F};
  }
  function impacto(P, s, per, ctx){
    const R = KT_REL, C = contexto(s, per), G = window.KT_GRAF, prov = C.EX.filter(x => x.e.aval === "provavel").reduce((a, x) => a + (x.c.max || 0), 0), poss = C.EX.filter(x => x.e.aval === "possivel").reduce((a, x) => a + (x.c.min || 0), 0);
    const efEb = C.A.ebitda * C.mult, eqBase = C.K.ebitda * C.mult - C.K.dl, eqFinal = eqBase + efEb - C.A.divida - prov;
    ctx.sec("Impacto na negociação");
    R.par(P, `Partindo do valor que o vendedor obteria com o EBITDA reportado (${mi(C.K.ebitda)} × ${fmt(C.mult, 1)}x, menos a dívida líquida reportada), os efeitos dos achados no preço, considerando o múltiplo implícito de ${fmt(C.mult, 1)}x o EBITDA${C.ev ? " (faixa moderada do valuation)" : " (referência de mercado)"}. Valores indicativos para a negociação; dependem da validação dos consultores e do jurídico.`, {size:9.5});
    if (G) G.cascata(P, "Do equity pelo EBITDA reportado ao equity após a due diligence", [{l:"Equity pelo EBITDA reportado", v:eqBase, tipo:"base"}, {l:`Ajuste de EBITDA × ${fmt(C.mult, 1)}`, v:efEb, tipo:"delta"}, {l:"Itens de dívida", v:-C.A.divida, tipo:"delta"}, {l:"Retenção (exposições prováveis)", v:-prov, tipo:"delta"}, {l:"Equity após a DD", v:eqFinal, tipo:"total"}].filter(p => p.tipo !== "delta" || Math.abs(p.v) > 1), v => mi(v, 1));
    R.tab(P, ["Mecanismo", "Valor", "Fundamento"], [["Ajuste de preço pelo EBITDA normalizado", mi(efEb), `${mi(C.A.ebitda)} × ${fmt(C.mult, 1)}x`], ["Dedução de itens equivalentes a dívida", mi(-C.A.divida), "parcelamentos, encargos e tributos em atraso, provisões"], ["Retenção (escrow) para exposições prováveis", mi(prov), "máximo das exposições prováveis"], ["Indenização específica no SPA", mi(poss), "mínimo das exposições possíveis"], ["Capital de giro de referência (peg)", mi(C.K.ncg + C.A.ncg), "NCG normalizada na data-base; ajuste de preço no fechamento"]], [.38, .17, .45]);
    const prot = ["Declarações e garantias do vendedor sobre tributos, trabalho, contratos e litígios", prov ? `Retenção de ${mi(prov)} por prazo compatível com a decadência (5 anos)` : "", poss ? "Indenização específica para as exposições possíveis listadas" : "", C.A.divida ? "Definição de dívida líquida no SPA incluindo os itens equivalentes apurados" : "", "Mecanismo de ajuste de capital de giro no fechamento (locked box ou completion accounts)", ...(KT_JDD ? KT_JDD.recomendacoes(s).slice(0, 4) : [])].filter(Boolean);
    P.h2(R.T("Proteções recomendadas para o SPA")); prot.forEach(t => R.par(P, "• " + t, {size:9.5, gap:2}));
  }
  function anexos(P, s, ctx){
    const W = s.dd?.wb; if (!W) return; const R = KT_REL;
    if (W.conf?.length){ ctx.sec("Anexo · conferências do workbook"); R.par(P, `Workbook ${W.arquivo}, importado em ${dt(W.em)}.`, {size:9}); R.tab(P, ["Área", "Procedimento", "Situação", "Conclusão", "Ref."], W.conf.map(c => [D.areaNome?.(c.area) || c.area || "", c.proc, c.status, c.conclusao, c.ref]), [.13, .37, .12, .3, .08]); }
    if (W.pontos?.length){ ctx.sec("Anexo · pontos e recomendações do workbook"); R.tab(P, ["Área", "Ponto", "Recomendação", "Gravidade"], W.pontos.map(p => [D.areaNome?.(p.area) || p.area || "", p.ponto, p.recomendacao, p.gravidade]), [.13, .37, .37, .13]); }
  }
  /* planilha modelo do workbook de DD, já com o cadastro do cliente (provisória até o modelo Kinsey) */
  /* ---------------- workbook: análises prontas a partir do que já está no sistema ----------------
     Estrutura dos relatórios de diligência Kinsey: sumário (reportado × ajustado), posição patrimonial, DRE, análise do
     EBITDA (do reportado ao ajustado), capital de giro (NCG, prazos e média mensal para o mecanismo de preço),
     endividamento (dívida bancária e itens equivalentes a dívida) e pró-forma. O consultor revisa em vez de remontar. */
  const MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  const rotPer = (s, p) => { const b = s.dd.bal[p], m = +b.meses || 12; return `${MES[+p.slice(5, 7) - 1]}/${p.slice(0, 4)}${m < 12 ? ` (${m}m)` : ""}`; };
  const R0 = v => v == null || !isFinite(v) ? "" : Math.round(v);
  /* análises dos balancetes no workbook: R$ mil (milhares de reais), sem casas */
  const K0 = v => v == null || !isFinite(v) ? "" : Math.round(v / 1e3);
  const Pc = v => v == null || !isFinite(v) ? "" : {v:Math.round(v * 1000) / 1000, s:"p"};
  function colunas(s){ /* exercícios fechados + o período mais recente (LTM/parcial) */
    const P = [...D.periodos(s)].sort(), anuais = P.filter(p => /-12$/.test(p) || +s.dd.bal[p].meses === 12), ult = P[P.length - 1];
    const C = [...new Set([...anuais.slice(-5), ult].filter(Boolean))].sort(); return C; }
  const efTot = (s, p, k) => D.ajustes(s, p).reduce((t, a) => t + (+a.v?.[k] || 0), 0);
  /* ---------------- análises com fórmulas ligadas aos balancetes e à aba Ajustes ----------------
     Base de grupos: SUMIF de cada balancete pelo grupo do sistema (coluna Grupo). As análises leem a Base de grupos e
     a aba Ajustes (SUMIFS por período, sem as linhas marcadas Excluir); cada ajuste tem a sua referência [n], com a nota
     explicativa na aba Notas dos ajustes, no padrão dos relatórios de diligência Kinsey (reportado → potenciais ajustes → ajustado). */
  const colL = i => { let t = ""; i++; while (i){ const m = (i - 1) % 26; t = String.fromCharCode(65 + m) + t; i = Math.floor((i - 1) / 26); } return t; };
  const Q = n => `'${n.replace(/'/g, "''")}'`;
  const Folha = (nome, larguras, extra) => { const f = {nome, larguras, linhas:[], idx:{}, ...(extra || {})}; f.add = (c, k) => { f.linhas.push(c); if (k) f.idx[k] = f.linhas.length; return f.linhas.length; };
    f.r = k => { if (!f.idx[k]) throw new Error(`linha ${k} inexistente em ${nome}`); return f.idx[k]; }; f.x = (k, c) => `${Q(nome)}!${c}${f.r(k)}`; return f; };
  const FN_ = f => ({f, s:"n"}), FG = f => ({f, s:"g"}), FPc = f => ({f, s:"fp"}), FXx = f => ({f, s:"x"}), TK = v => ({v, s:"t"});
  /* colunas da aba Ajustes */
  const AJC = {desc:"A", area:"B", per:"C", ebitda:"D", divida:"E", ncg:"F", pl:"G", lucro:"H", fund:"I", sit:"J", ref:"K", n:"L", tick:"M"}, AJ0 = 5, AJMAX = 600;
  function listaAjustes(s){ /* uma linha por ajuste e período, com o número [n] por título */
    const pers = [...D.periodos(s)].sort(), L = [], num = {}; let k = 0;
    pers.forEach(p => D.ajustes(s, p).forEach(a => { if (!(a.titulo in num)) num[a.titulo] = ++k; L.push({a, p, n:num[a.titulo], row:AJ0 + L.length}); }));
    return {L, num};
  }
  const somaAj = (ef, p) => `SUMIFS(Ajustes!$${AJC[ef]}$${AJ0}:$${AJC[ef]}$${AJMAX},Ajustes!$${AJC.per}$${AJ0}:$${AJC.per}$${AJMAX},"*${p}",Ajustes!$${AJC.sit}$${AJ0}:$${AJC.sit}$${AJMAX},"<>Exclu*")`;
  function abasAnaliticas(s, nome, AJ){
    const C = colunas(s); if (!C.length) return [];
    const K = Object.fromEntries(C.map(p => [p, D.calc(s.dd.bal[p])])), H = v => ({v, s:"h"}), B = v => ({v, s:"b"});
    const semDRE = p => !K[p].recLiq && !K[p].ebitda && !K[p].cpv && !K[p].despOp;
    const cl = i => colL(1 + i), nota = "Valores em R$ mil (milhares de reais). Fórmulas ligadas às abas Balancete (pela Base de grupos) e à aba Ajustes. Períodos com menos de 12 meses aparecem anualizados na DRE (estimativa LTM). Tickmarks na coluna Ref.: veja a aba Legenda.";
    const head = (f, t, sub) => { f.add([TK(`${t} · ${nome}`)]); f.add([sub || nota]); f.add([]); };
    const cab = (f, l, extra) => f.add([H(l), ...C.map(p => H(rotPer(s, p))), H("Ref."), ...(extra || [])], "cab");
    /* ---- Base de grupos ---- */
    const GK = Object.keys(D.GRUPOS), Bg = Folha("Base de grupos", [18, 44, ...C.map(() => 15)]);
    Bg.add([TK(`Base de grupos · ${nome}`)]); Bg.add(["Soma de cada balancete pelo grupo do sistema (coluna Grupo da aba Balancete), em R$ mil, com o sinal natural do grupo (ativo e despesa positivos; passivo, PL e receita positivos). Altere o grupo de uma conta na aba Balancete e as análises se recalculam."]); Bg.add([]);
    Bg.add([H("Grupo"), H("Descrição"), ...C.map(p => H(rotPer(s, p)))], "cab");
    Bg.add(["meses", "Meses do período", ...C.map(p => ({v:+s.dd.bal[p].meses || 12, s:"i"}))], "meses");
    Bg.add(["fator", "Fator de anualização da DRE (12 ÷ meses)", ...C.map((_, i) => FN_(`12/${colL(2 + i)}${Bg.r("meses")}`))], "fator");
    Bg.linhas[Bg.r("fator") - 1] = ["fator", "Fator de anualização da DRE (12 ÷ meses)", ...C.map((_, i) => ({f:`12/${colL(2 + i)}${Bg.r("meses")}`, s:"d"}))];
    GK.forEach(k => { const sg = ["P", "R"].includes(D.GRUPOS[k][1]) ? "-" : "";
      Bg.add([k, D.GRUPOS[k][0], ...C.map(p => { const n = (s.dd.bal[p].contas || []).length + 4, bl = Q(`Balancete ${p}`);
        return FN_(`${sg}SUMIF(${bl}!$D$5:$D$${n},"${k}",${bl}!$C$5:$C$${n})`); })], "g_" + k); });
    Bg.add([]); Bg.add(["soma", "Soma dos saldos do balancete (deve ser zero)", ...C.map(p => { const n = (s.dd.bal[p].contas || []).length + 4; return {f:`ROUND(SUM(${Q(`Balancete ${p}`)}!$C$5:$C$${n}),1)`, s:"g"}; })], "soma");
    Bg.congela = [4, 2];
    const g = (k, i) => `${Q(Bg.nome)}!${colL(2 + i)}${Bg.r("g_" + k)}`, fa = i => `${Q(Bg.nome)}!${colL(2 + i)}${Bg.r("fator")}`;
    /* linha com fórmula por período (vazia nos períodos só com balanço, quando é linha de resultado) */
    const L = (f, rot, fx, key, o = {}) => f.add([o.b ? B(rot) : rot, ...C.map((p, i) => o.dre && semDRE(p) ? "" : (o.tot ? FG : o.pc ? FPc : o.x ? FXx : FN_)(fx(i, cl(i), p))), o.tk || ""], key);
    const ref = (f, k, i) => `${cl(i)}${f.r(k)}`;
    /* ---- DRE comparativa ---- */
    const Dr = Folha("DRE comparativa", [50, ...C.map(() => 15), 10]); head(Dr, "Demonstração do resultado comparativa"); cab(Dr, "R$ mil");
    L(Dr, "Receita bruta", i => `${g("recBruta", i)}*${fa(i)}`, "rb", {dre:1, tk:"B"}); L(Dr, "(−) Deduções da receita", i => `-${g("deducoes", i)}*${fa(i)}`, "ded", {dre:1, tk:"B"});
    L(Dr, "Receita líquida", (i, c) => `${c}${Dr.r("rb")}+${c}${Dr.r("ded")}`, "rl", {dre:1, tot:1, b:1, tk:"Σ"});
    L(Dr, "(−) Custo dos produtos e serviços", i => `-${g("cpv", i)}*${fa(i)}`, "cpv", {dre:1, tk:"B"}); L(Dr, "Lucro bruto", (i, c) => `${c}${Dr.r("rl")}+${c}${Dr.r("cpv")}`, "lb", {dre:1, tot:1, b:1, tk:"Σ"});
    L(Dr, "Margem bruta", (i, c) => `IFERROR(${c}${Dr.r("lb")}/${c}${Dr.r("rl")},0)`, "mb", {dre:1, pc:1});
    const DESP = [["pessoal", "(−) Pessoal e encargos"], ["prolabore", "(−) Pró-labore"], ["adm", "(−) Despesas administrativas"], ["aluguel", "(−) Aluguéis"], ["vendas", "(−) Despesas comerciais"], ["outrasOp", "(−) Outras despesas operacionais"], ["naoRec", "(−) Itens não recorrentes"]];
    const d0 = Dr.linhas.length + 1; DESP.forEach(([k, l]) => L(Dr, l, i => `-${g(k, i)}*${fa(i)}`, "d_" + k, {dre:1, tk:"B"})); const d1 = Dr.linhas.length;
    L(Dr, "EBITDA reportado", (i, c) => `${c}${Dr.r("lb")}+SUM(${c}${d0}:${c}${d1})`, "eb", {dre:1, tot:1, b:1, tk:"Σ"});
    L(Dr, "Margem EBITDA", (i, c) => `IFERROR(${c}${Dr.r("eb")}/${c}${Dr.r("rl")},0)`, "meb", {dre:1, pc:1});
    L(Dr, "(−) Depreciação e amortização", i => `-${g("da", i)}*${fa(i)}`, "da", {dre:1, tk:"B"}); L(Dr, "EBIT", (i, c) => `${c}${Dr.r("eb")}+${c}${Dr.r("da")}`, "ebit", {dre:1, tot:1, b:1, tk:"Σ"});
    L(Dr, "Resultado financeiro", i => `(${g("recFin", i)}-${g("despFin", i)})*${fa(i)}`, "rf", {dre:1, tk:"B"}); L(Dr, "Resultado não operacional", i => `-${g("naoOp", i)}*${fa(i)}`, "nop", {dre:1, tk:"B"});
    L(Dr, "Lucro antes do IR e CS", (i, c) => `${c}${Dr.r("ebit")}+${c}${Dr.r("rf")}+${c}${Dr.r("nop")}`, "lair", {dre:1, tot:1, b:1, tk:"Σ"});
    L(Dr, "(−) IR e CS", i => `-${g("ir", i)}*${fa(i)}`, "ir", {dre:1, tk:"B"}); L(Dr, "Lucro líquido", (i, c) => `${c}${Dr.r("lair")}+${c}${Dr.r("ir")}`, "ll", {dre:1, tot:1, b:1, tk:"Σ"});
    L(Dr, "Margem líquida", (i, c) => `IFERROR(${c}${Dr.r("ll")}/${c}${Dr.r("rl")},0)`, "ml", {dre:1, pc:1});
    L(Dr, "Despesas financeiras (para a cobertura de juros)", i => `${g("despFin", i)}*${fa(i)}`, "df", {dre:1, tk:"B"});
    Dr.congela = [4, 1];
    /* ---- Posição patrimonial ---- */
    const Pp = Folha("Posição patrimonial", [50, ...C.map(() => 15), 10]); head(Pp, "Posição patrimonial comparativa", "Valores em R$ mil (milhares de reais), saldos na data-base de cada período, pelos grupos do sistema (Base de grupos)."); cab(Pp, "R$ mil");
    const grp = lado => GK.filter(k => D.GRUPOS[k][2] === lado && C.some(p => Math.abs(K[p].G[k]) > .5));
    const bloco = (lado, tit, tot, key) => { Pp.add([B(tit)]); const a = Pp.linhas.length + 1; grp(lado).forEach(k => L(Pp, D.GRUPOS[k][0], i => g(k, i), "b_" + k, {tk:"B"})); const b = Pp.linhas.length;
      L(Pp, tot, (i, c) => b >= a ? `SUM(${c}${a}:${c}${b})` : "0", key, {tot:1, b:1, tk:"Σ"}); };
    bloco("AC", "ATIVO CIRCULANTE", "Total do ativo circulante", "ac"); bloco("ANC", "ATIVO NÃO CIRCULANTE", "Total do ativo não circulante", "anc");
    L(Pp, "TOTAL DO ATIVO", (i, c) => `${c}${Pp.r("ac")}+${c}${Pp.r("anc")}`, "at", {tot:1, b:1, tk:"Σ"}); Pp.add([]);
    bloco("PC", "PASSIVO CIRCULANTE", "Total do passivo circulante", "pc"); bloco("PNC", "PASSIVO NÃO CIRCULANTE", "Total do passivo não circulante", "pnc");
    const llPer = i => `(${["recBruta", "recFin"].map(k => g(k, i)).join("+")}-(${["deducoes", "cpv", "pessoal", "prolabore", "adm", "aluguel", "vendas", "outrasOp", "naoRec", "naoOp", "da", "despFin", "ir"].map(k => g(k, i)).join("+")}))`;
    L(Pp, "Patrimônio líquido (capital e reservas)", i => g("pl", i), "plc", {tk:"B"}); L(Pp, "Resultado do período (não encerrado)", i => llPer(i), "llp", {tk:"B"});
    L(Pp, "Patrimônio líquido (com o resultado do período)", (i, c) => `${c}${Pp.r("plc")}+${c}${Pp.r("llp")}`, "pl", {tot:1, b:1, tk:"Σ"});
    L(Pp, "TOTAL DO PASSIVO E PL", (i, c) => `${c}${Pp.r("pc")}+${c}${Pp.r("pnc")}+${c}${Pp.r("pl")}`, "ppl", {tot:1, b:1, tk:"Σ"}); Pp.add([]);
    L(Pp, "Conferência: ativo − passivo − PL (deve ser zero)", (i, c) => `ROUND(${c}${Pp.r("at")}-${c}${Pp.r("ppl")},0)`, "conf", {tk:"✓"});
    L(Pp, "Liquidez corrente (x)", (i, c) => `IFERROR(${c}${Pp.r("ac")}/${c}${Pp.r("pc")},0)`, "lc", {x:1});
    Pp.congela = [4, 1];
    /* ---- Análise do EBITDA: reportado → potenciais ajustes [n] → ajustado ---- */
    const Eb = Folha("Análise do EBITDA", [58, ...C.map(() => 15), 10, 22]); head(Eb, "Qualidade dos resultados · EBITDA normalizado", "Valores em R$ mil. Potenciais ajustes de due diligence: normalização (não recorrentes, fora do período, despesas pessoais dos sócios, pró-labore a mercado, partes relacionadas). Positivo aumenta o EBITDA. Cada ajuste tem a referência [n] e a nota na aba Notas dos ajustes; os valores vêm da aba Ajustes.");
    cab(Eb, "R$ mil", [H("Situação")]);
    L(Eb, "Receita líquida", (i, c) => `'${Dr.nome}'!${c}${Dr.r("rl")}`, "rl", {dre:1, tk:"DRE"});
    L(Eb, "EBITDA reportado (balancete contábil)", (i, c) => `'${Dr.nome}'!${c}${Dr.r("eb")}`, "eb", {dre:1, tot:1, b:1, tk:"DRE"});
    L(Eb, "EBITDA % reportado", (i, c) => `IFERROR(${c}${Eb.r("eb")}/${c}${Eb.r("rl")},0)`, "meb", {dre:1, pc:1});
    Eb.add([B("Potenciais ajustes de due diligence")]);
    const tits = [], linhaAj = (t, p) => AJ.L.filter(x => x.a.titulo === t && x.p === p);
    AJ.L.forEach(x => { if (+x.a.v?.ebitda && !tits.includes(x.a.titulo)) tits.push(x.a.titulo); });
    const a0 = Eb.linhas.length + 1;
    tits.forEach(t => { const n = AJ.num[t], x0 = AJ.L.find(x => x.a.titulo === t)?.a;
      Eb.add([`[${n}] ${t}`, ...C.map(p => { const R = linhaAj(t, p); return R.length ? FN_(R.map(x => `IF(COUNTIF(Ajustes!$${AJC.sit}$${x.row},"Exclu*"),0,Ajustes!$${AJC.ebitda}$${x.row})`).join("+")) : ""; }), `[${n}]`,
        x0 ? (D.okFin(x0) ? "aprovado pelo consultor" : x0.manual ? "ajuste do consultor" : "sugerido pelo sistema") : ""], "aj" + n); });
    const a1 = Eb.linhas.length;
    L(Eb, "(±) Outros ajustes incluídos na aba Ajustes", (i, c, p) => `${somaAj("ebitda", p)}${a1 >= a0 ? `-SUM(${c}${a0}:${c}${a1})` : ""}`, "outros", {tk:"AJ"});
    L(Eb, "Total de ajustes de due diligence", (i, c, p) => somaAj("ebitda", p), "taj", {tot:1, b:1, tk:"Σ"});
    L(Eb, "EBITDA ajustado", (i, c) => `${c}${Eb.r("eb")}+${c}${Eb.r("taj")}`, "ebaj", {dre:1, tot:1, b:1, tk:"Σ"});
    L(Eb, "EBITDA % ajustado", (i, c) => `IFERROR(${c}${Eb.r("ebaj")}/${c}${Eb.r("rl")},0)`, "mebaj", {dre:1, pc:1});
    if (!tits.length) Eb.add(["Nenhum ajuste de EBITDA identificado ainda: inclua na aba Ajustes os que o consultor confirmar (entram em Outros ajustes)."]);
    Eb.congela = [4, 1];
    /* ---- Capital de giro ---- */
    const Gi = Folha("Capital de giro", [52, ...C.map(() => 15), 10]); head(Gi, "Capital de giro líquido (NCG)", "Valores em R$ mil. Ativos operacionais menos passivos operacionais; caixa e dívida ficam no Endividamento. Potenciais ajustes da aba Ajustes (coluna Capital de giro)."); cab(Gi, "R$ mil");
    const AO = ["clientes", "pdd", "estoques", "impRec", "outrosAC"], PO = ["fornecedores", "trab", "tribCP", "adiantCli", "outrosPC"];
    const o0 = Gi.linhas.length + 1; AO.forEach(k => L(Gi, D.GRUPOS[k][0], i => g(k, i), "o_" + k, {tk:"B"})); const o1 = Gi.linhas.length;
    L(Gi, "Ativos operacionais", (i, c) => `SUM(${c}${o0}:${c}${o1})`, "ao", {tot:1, b:1, tk:"Σ"});
    const q0 = Gi.linhas.length + 1; PO.forEach(k => L(Gi, `(−) ${D.GRUPOS[k][0]}`, i => `-${g(k, i)}`, "p_" + k, {tk:"B"})); const q1 = Gi.linhas.length;
    L(Gi, "Passivos operacionais", (i, c) => `SUM(${c}${q0}:${c}${q1})`, "po", {tot:1, b:1, tk:"Σ"});
    L(Gi, "Capital de giro reportado", (i, c) => `${c}${Gi.r("ao")}+${c}${Gi.r("po")}`, "ncg", {tot:1, b:1, tk:"Σ"});
    L(Gi, "(±) Potenciais ajustes de due diligence (aba Ajustes)", (i, c, p) => somaAj("ncg", p), "aj", {tk:"AJ"});
    L(Gi, "Capital de giro ajustado", (i, c) => `${c}${Gi.r("ncg")}+${c}${Gi.r("aj")}`, "ncgaj", {tot:1, b:1, tk:"Σ"});
    L(Gi, "Capital de giro / receita líquida", (i, c) => `IFERROR(${c}${Gi.r("ncgaj")}/'${Dr.nome}'!${c}${Dr.r("rl")},0)`, "pr", {dre:1, pc:1}); Gi.add([]);
    L(Gi, "Prazo médio de recebimento (dias)", (i, c) => `IFERROR(${g("clientes", i)}/'${Dr.nome}'!${c}${Dr.r("rb")}*365,0)`, "pmr", {dre:1});
    L(Gi, "Prazo médio de estocagem (dias)", (i, c) => `IFERROR(${g("estoques", i)}/-'${Dr.nome}'!${c}${Dr.r("cpv")}*365,0)`, "pme", {dre:1});
    L(Gi, "Prazo médio de pagamento (dias)", (i, c) => `IFERROR(${g("fornecedores", i)}/-'${Dr.nome}'!${c}${Dr.r("cpv")}*365,0)`, "pmp", {dre:1});
    L(Gi, "Ciclo financeiro (dias)", (i, c) => `${c}${Gi.r("pmr")}+${c}${Gi.r("pme")}-${c}${Gi.r("pmp")}`, "ciclo", {dre:1, tot:1, b:1, tk:"Σ"});
    const P = [...D.periodos(s)].sort(), ultAno = (C[C.length - 1] || "").slice(0, 4), mens = P.filter(p => p.slice(0, 4) === ultAno && (+s.dd.bal[p].meses !== 12 || !/-12$/.test(p)));
    if (mens.length > 1){ Gi.add([]); Gi.add([B(`Capital de giro mês a mês · ${ultAno} (base para o capital de giro de referência / peg)`)]); Gi.add([H("Mês"), H("Capital de giro (R$ mil)")]);
      const m0 = Gi.linhas.length + 1; mens.forEach(p => Gi.add([rotPer(s, p), Math.round(D.calc(s.dd.bal[p]).ncg / 100) / 10])); const m1 = Gi.linhas.length;
      Gi.add([B("Média do período (peg)"), FG(`AVERAGE(B${m0}:B${m1})`)], "peg"); }
    else { Gi.add([]); Gi.add(["Importe os balancetes mensais do ano para a média mensal de capital de giro (peg)."]); }
    Gi.congela = [4, 1];
    /* ---- Endividamento ---- */
    const En = Folha("Endividamento", [56, ...C.map(() => 15), 10]); head(En, "Endividamento e dívida líquida", "Valores em R$ mil. Dívida bancária, itens equivalentes a dívida (debt-like) e caixa. Reclassificações e potenciais ajustes da aba Ajustes (coluna Dívida)."); cab(En, "R$ mil");
    L(En, D.GRUPOS.empCP[0], i => g("empCP", i), "cp", {tk:"B"}); L(En, D.GRUPOS.empLP[0], i => g("empLP", i), "lp", {tk:"B"});
    L(En, "Dívida bancária bruta", (i, c) => `${c}${En.r("cp")}+${c}${En.r("lp")}`, "db", {tot:1, b:1, tk:"Σ"}); L(En, "(−) Caixa e aplicações", i => `-${g("caixa", i)}`, "cx", {tk:"B"});
    L(En, "Dívida líquida reportada", (i, c) => `${c}${En.r("db")}+${c}${En.r("cx")}`, "dl", {tot:1, b:1, tk:"Σ"}); En.add([]);
    En.add([B("Itens equivalentes a dívida a avaliar (debt-like) · informativo")]);
    [["parcTrib", "Parcelamentos tributários"], ["mutuoPassivo", "Mútuos e partes relacionadas (passivo)"], ["provisoes", "Provisões (contingências, férias, 13º)"], ["adiantCli", "Adiantamentos de clientes"]].forEach(([k, l]) => L(En, l, i => g(k, i), "dl_" + k, {tk:"B"}));
    L(En, "(±) Reclassificações e ajustes de dívida considerados (aba Ajustes)", (i, c, p) => somaAj("divida", p), "aj", {tk:"AJ"});
    L(En, "Dívida líquida ajustada", (i, c) => `${c}${En.r("dl")}+${c}${En.r("aj")}`, "dlaj", {tot:1, b:1, tk:"Σ"}); En.add([]);
    L(En, "Dívida líquida ajustada / EBITDA ajustado (x)", (i, c) => `IFERROR(${c}${En.r("dlaj")}/'${Eb.nome}'!${c}${Eb.r("ebaj")},0)`, "mx", {dre:1, x:1});
    L(En, "Cobertura de juros (EBITDA ajustado / despesas financeiras)", (i, c) => `IFERROR('${Eb.nome}'!${c}${Eb.r("ebaj")}/'${Dr.nome}'!${c}${Dr.r("df")},0)`, "cob", {dre:1, x:1});
    L(En, "Endividamento geral (passivo / ativo)", (i, c) => `IFERROR(('${Pp.nome}'!${c}${Pp.r("pc")}+'${Pp.nome}'!${c}${Pp.r("pnc")})/'${Pp.nome}'!${c}${Pp.r("at")},0)`, "eg", {pc:1});
    En.congela = [4, 1];
    /* ---- Sumário: reportado × ajustado, tudo por fórmula ---- */
    const Su = Folha("Sumário", [52, ...C.map(() => 15), 10]); head(Su, "Sumário da diligência · reportado × ajustado"); cab(Su, "R$ mil");
    const x = (f, k) => (i, c) => `'${f.nome}'!${c}${f.r(k)}`;
    L(Su, "Receita líquida", x(Dr, "rl"), "rl", {dre:1, tk:"DRE"}); L(Su, "EBITDA reportado", x(Eb, "eb"), "eb", {dre:1, tk:"EB"}); L(Su, "(±) Potenciais ajustes de EBITDA", x(Eb, "taj"), "aeb", {tk:"[n]"});
    L(Su, "EBITDA ajustado", (i, c) => `${c}${Su.r("eb")}+${c}${Su.r("aeb")}`, "ebaj", {dre:1, tot:1, b:1, tk:"Σ"}); L(Su, "Margem EBITDA ajustada", (i, c) => `IFERROR(${c}${Su.r("ebaj")}/${c}${Su.r("rl")},0)`, "m", {dre:1, pc:1}); Su.add([]);
    L(Su, "Dívida líquida reportada", x(En, "dl"), "dl", {tk:"EN"}); L(Su, "(±) Itens equivalentes a dívida e ajustes", x(En, "aj"), "adl", {tk:"[n]"});
    L(Su, "Dívida líquida ajustada", (i, c) => `${c}${Su.r("dl")}+${c}${Su.r("adl")}`, "dlaj", {tot:1, b:1, tk:"Σ"});
    L(Su, "Dívida líquida ajustada / EBITDA ajustado (x)", (i, c) => `IFERROR(${c}${Su.r("dlaj")}/${c}${Su.r("ebaj")},0)`, "mx", {dre:1, x:1}); Su.add([]);
    L(Su, "Capital de giro reportado", x(Gi, "ncg"), "ncg", {tk:"CG"}); L(Su, "(±) Ajustes de capital de giro", x(Gi, "aj"), "ancg", {tk:"[n]"});
    L(Su, "Capital de giro ajustado", (i, c) => `${c}${Su.r("ncg")}+${c}${Su.r("ancg")}`, "ncgaj", {tot:1, b:1, tk:"Σ"}); Su.add([]);
    L(Su, "Patrimônio líquido reportado", x(Pp, "pl"), "pl", {tk:"BP"}); L(Su, "(±) Ajustes de PL", (i, c, p) => somaAj("pl", p), "apl", {tk:"[n]"});
    L(Su, "Patrimônio líquido ajustado", (i, c) => `${c}${Su.r("pl")}+${c}${Su.r("apl")}`, "plaj", {tot:1, b:1, tk:"Σ"}); Su.add([]);
    L(Su, "Lucro líquido reportado", x(Dr, "ll"), "ll", {dre:1, tk:"DRE"}); L(Su, "(±) Ajustes de lucro", (i, c, p) => somaAj("lucro", p), "all", {tk:"[n]"});
    L(Su, "Lucro líquido ajustado", (i, c) => `${c}${Su.r("ll")}+${c}${Su.r("all")}`, "llaj", {dre:1, tot:1, b:1, tk:"Σ"}); Su.add([]);
    Su.add([B("Exposições (contingências) · fora do EBITDA e da dívida, salvo se tratadas como ajuste")]);
    Su.add(["Riscos mínimo · máximo · qualificado (MR$, aba Contingências)", FG("Contingências!$D$TOTMIN"), FG("Contingências!$E$TOTMAX"), FG("Contingências!$F$TOTQ")], "expo");
    Su.congela = [4, 1];
    /* conferência com o sistema (valores calculados pelo KinseyTec, para o consultor ver que as fórmulas batem) */
    Su.add([]); Su.add([H("Conferência com o sistema"), ...C.map(p => H(rotPer(s, p)))]);
    Su.add(["EBITDA reportado (sistema)", ...C.map(p => semDRE(p) ? "" : Math.round(K[p].ebitda / 100) / 10)], "s_eb");
    Su.add(["Diferença fórmula × sistema", ...C.map((p, i) => semDRE(p) ? "" : FN_(`ROUND(${cl(i)}${Su.r("eb")}-${cl(i)}${Su.r("s_eb")},0)`)), "✓"], "d_eb");
    Su.add(["Patrimônio líquido (sistema)", ...C.map(p => Math.round(K[p].PL / 100) / 10)], "s_pl");
    Su.add(["Diferença fórmula × sistema", ...C.map((p, i) => FN_(`ROUND(${cl(i)}${Su.r("pl")}-${cl(i)}${Su.r("s_pl")},0)`)), "✓"], "d_pl");
    return [Su, Pp, Dr, Eb, Gi, En, Bg];
  }
  const SIT_EXCL = /exclu|descart|recus|n[aã]o (se )?aplica|n[aã]o confirm/i;
  async function modeloDD(s){
    const H = v => ({v, s:"h"}), T = v => ({v, s:"t"}), P = v => ({v, s:"p"}), rf = s.receita || {}, pj = s.projeto || {}, pd = pj.periodo || {}, nome = s.mandato?.codinome || s.nome;
    const pers = [...D.periodos(s)].sort(), ult = pers[pers.length - 1], br = d => d ? String(d).slice(0, 10).split("-").reverse().join("/") : "";
    const RT = window.KT_REL ? KT_REL.papeis(s, ult) : [], EX = window.KT_EXP ? KT_EXP.lista(s) : [], AJ = listaAjustes(s);
    const cab0 = (t, sub) => [[T(`${t} · ${nome}`)], [sub || "Workbook de Due Diligence · modelo provisório KinseyTec"], []];
    const abas = [
      {nome:"Instruções", larguras:[120], linhas:[...cab0("Instruções"), ["O workbook já vem montado com o que está no sistema: cadastro, sumário reportado × ajustado, posição patrimonial, DRE, análise do EBITDA, capital de giro (com a média mensal), endividamento, revisão analítica, balancetes, ajustes, contingências, conferências e pontos."],
        ["O consultor revisa em vez de remontar: nas abas Ajustes, Contingências e Pontos, cada linha do sistema tem a coluna Situação. Mantenha, altere os valores ou escreva Excluir. Linhas novas entram como ajustes do workbook."],
        ["As abas de análise (Sumário, Posição patrimonial, DRE comparativa, Análise do EBITDA, Capital de giro, Endividamento) são fórmulas: leem as abas Balancete (pela Base de grupos) e a aba Ajustes. Mude o grupo de uma conta, um saldo ou um ajuste e tudo se recalcula. Na importação, o sistema recalcula pelos balancetes e ajustes."],
        ["Potenciais ajustes de due diligence: cada ajuste tem a referência [n] (coluna Nº), a nota na aba Notas dos ajustes e entra na Análise do EBITDA, no Capital de giro, no Endividamento e no Sumário. Para excluir, escreva Excluir na Situação: as fórmulas deixam de somar a linha."],
        ["Tickmarks (coluna Ref.): veja a aba Legenda. B = conferido com o balancete; Σ = soma conferida; [n] = potencial ajuste; ✓ = conferência que deve dar zero."],
        ["Mantenha os cabeçalhos e a coluna Ref. sistema: o KinseyTec reconhece as colunas pelo nome e atualiza o registro de origem, sem duplicar."], ["Valores em R$ mil, milhares de reais (análises, ajustes e contingências); só as abas Balancete AAAA-MM ficam em R$, com o saldo contábil exato. Datas no formato dd/mm/aaaa. Área: Contábil, Financeira, Trabalhista, Previdenciária, Tributária ou Legal."], ["Importe em Due Diligence > Visão geral > Importar workbook. Reimportar substitui a versão anterior."], ["Abas Balancete AAAA-MM: o auditor revisa os saldos; ao importar, o balancete do workbook passa a ser a base da due diligence (o do cadastro fica guardado)."], ["As abas Cadastro, Resumo financeiro, Sugestões do sistema e Exposições registradas são informativas e não são importadas."]]},
      {nome:"Cadastro", larguras:[36, 70], linhas:[...cab0("Cadastro do cliente"), [H("Campo"), H("Informação")],
        ["Nome-código", s.mandato?.codinome || ""], ...(window.KT_CNPJ?.ficha ? KT_CNPJ.ficha(s) : [["Razão social", rf.razao || s.nome], ["CNPJ", s.doc || ""], ["Atividade principal (CNAE)", `${rf.cnae || ""} ${rf.cnaeDesc || ""}`.trim()]]), ["Segmento", s.perfil?.segmento || s.segmento || ""],
        ["Regime tributário", s.perfil?.regime || ""], ["Data-base", br(s.perfil?.dataBase || (ult && s.dd.bal[ult]?.dataBase))], ["Período contábil e financeiro", pd.contabil ? `${pd.contabil} exercícios + LTM` : (() => { const P = Object.keys(s.dd?.bal || {}).sort(), an = [...new Set(P.filter(p => /-12$/.test(p)).map(p => p.slice(0, 4)))], ul = P[P.length - 1];
          return P.length ? `${an.length} exercício(s) (${an.join(", ") || "—"})${ul && !/-12$/.test(ul) ? ` + parcial até ${ul.split("-").reverse().join("/")}` : ""} · conforme balancetes no sistema` : "a definir"; })()],
        ["Período fiscal, trabalhista e previdenciário", pd.fiscalDe ? `${br(pd.fiscalDe)} a ${br(pd.fiscalAte)}` : (() => { const db = s.perfil?.dataBase || (ult && s.dd.bal[ult]?.dataBase); if (!db) return "últimos 5 anos (prazo prescricional)"; const d = String(db).slice(0, 10), y = +d.slice(0, 4); return `${br((y - 5) + d.slice(4))} a ${br(d)} (5 anos, prazo prescricional)`; })()],
        ["Diligência jurídica", {kinsey:"Kinsey", cliente:"Assessores do cliente", nao:"Não contratada"}[pj.ddJur] || (s.jdd ? "Kinsey (diligência jurídica em andamento no sistema)" : "a definir")], ["Sócio do projeto", pj.socio || pj.socioMandato || s.mandato?.socio || "a definir (Cadastro do projeto)"], ...Object.entries(s.dd?.cons || {}).filter(([, v]) => v).map(([a, v]) => [`Consultor · ${D.areaNome(a)}`, v]),
        ["Balancetes no sistema", pers.join(", ")]]},
      ...abasAnaliticas(s, nome, AJ),
      {nome:"Resumo financeiro", oculta:!!pers.length, larguras:[34, ...pers.map(() => 16)], linhas:[...cab0("Resumo dos balancetes importados", "Valores em R$ mil (milhares de reais) · base do sistema"), [H("R$ mil"), ...pers.map(p => H(p))],
        ...[["Receita líquida", K => K.recLiq], ["EBITDA reportado", K => K.ebitda], ["Lucro líquido", K => K.ll], ["Capital de giro (NCG)", K => K.ncg], ["Dívida líquida", K => K.dl], ["Patrimônio líquido", K => K.PL]].map(([r, f]) => [r, ...pers.map(p => K0(f(D.calc(s.dd.bal[p]))))])]},
      ...pers.map(p => ({nome:`Balancete ${p}`, larguras:[18, 60, 18, 16], linhas:[[T(`Balancete ${p} · ${nome}`)], ["Valores em R$ mil (milhares de reais). Saldo final com sinal: devedor positivo, credor negativo. O Grupo (sistema) alimenta a Base de grupos e as análises por fórmula. Revise e devolva no workbook: o balancete do workbook substitui o do cadastro."], [], [H("Conta"), H("Descrição"), H("Saldo final (R$ mil)"), H("Grupo (sistema)")], ...D.C(s.dd.bal[p]).map(c => [String(c[0]), c[1], {v:Math.round((+c[2] || 0)) / 1000, s:"i"}, c[3] || ""])]})),
      {nome:"Ajustes", larguras:[50, 16, 12, 16, 16, 16, 16, 16, 40], linhas:[...cab0("Ajustes de due diligence", "Um ajuste por linha, em R$ mil (milhares de reais). Valores positivos aumentam o item; negativos reduzem."), [H("Descrição"), H("Área"), H("Período"), H("EBITDA (R$ mil)"), H("Dívida (R$ mil)"), H("Capital de giro (R$ mil)"), H("PL (R$ mil)"), H("Lucro (R$ mil)"), H("Fundamento"), H("Situação"), H("Ref. sistema"), H("Nº"), H("Tickmark")],
        ...AJ.L.map(({a, p, n}) => [a.titulo, D.areaNome(a.area), p, ...["ebitda", "divida", "ncg", "pl", "lucro"].map(k => +a.v?.[k] ? {v:Math.round(a.v[k] / 100) / 10, s:"i"} : ""), String(a.desc || a.norma || "").slice(0, 300),
          D.okFin(a) ? "Aprovado pelo consultor" : a.fonte === "workbook" ? "Workbook anterior" : a.manual ? "Ajuste do consultor" : "Sugerido pelo sistema", a.id, `[${n}]`, D.okFin(a) ? "✓" : "?"])]},
      {nome:"Notas dos ajustes", larguras:[8, 46, 16, 14, 70, 22], linhas:[...cab0("Notas dos potenciais ajustes de due diligence", "Uma nota por referência [n]: o que foi identificado, a base e o efeito. Mesma numeração das abas de análise."), [H("Nº"), H("Ajuste"), H("Área"), H("Períodos"), H("Nota explicativa"), H("Efeito (R$ mil)")],
        ...Object.entries(AJ.num).map(([t, n]) => { const L = AJ.L.filter(x => x.a.titulo === t), a = L[0].a;
          return [`[${n}]`, t, D.areaNome(a.area), L.map(x => x.p).join(", "), String(a.desc || a.norma || "Ajuste a documentar pelo consultor.").slice(0, 600), D.efeitoTxt ? String(D.efeitoTxt(a) || "").replace(/<[^>]+>/g, "").slice(0, 120) : ""]; })]},
      {nome:"Contingências", larguras:[50, 16, 16, 16, 16, 16, 14, 10, 10, 40], linhas:[...cab0("Contingências e exposições", "Valores em MR$ (milhares de reais), exceto o principal em R$."), [H("Item"), H("Área"), H("Principal (MR$)"), H("Mínimo (MR$)"), H("Máximo (MR$)"), H("Qualificado (MR$)"), H("Avaliação"), H("De"), H("Até"), H("Fundamento"), H("Situação"), H("Ref. sistema"), H("Calculado mín. (MR$)"), H("Calculado máx. (MR$)")],
        ...EX.map(e => { const c = window.KT_EXP ? KT_EXP.calc(e, +(String(ult || "").slice(0, 4)) || new Date().getFullYear()) : {}; const m = v => v == null || v === "" ? "" : +v;
          return [e.titulo, e.area, e.principal ? Math.round(e.principal / 1e3) : "", m(e.min), m(e.max), m(e.qual), {provavel:"Provável", possivel:"Possível", remota:"Remota"}[e.aval] || "NQ", e.anoIni || "", e.anoFim || "", String(e.base || e.obs || "").slice(0, 200), e.fonte === "workbook" ? "Workbook anterior" : "Registrada no sistema", e.id,
            c.min != null ? Math.round(c.min / 1e3) : "", c.max != null ? Math.round(c.max / 1e3) : ""]; }),
        ...(() => { const n = EX.length, a = 5, b = 4 + n, sm = c => n ? `SUM(${c}${a}:${c}${b})` : "0", ar = [...new Set(EX.map(e => e.area))];
          return [[], ...ar.map(x => [{v:`Total · ${x}`, s:"b"}, "", "", ...["D", "E", "F"].map(c => ({f:n ? `SUMIF(B${a}:B${b},"${x}",${c}${a}:${c}${b})` : "0", s:"g"}))]),
            [{v:"TOTAL GERAL", s:"b"}, "", {f:sm("C"), s:"g"}, {f:sm("D"), s:"g"}, {f:sm("E"), s:"g"}, {f:sm("F"), s:"g"}]]; })()]},
      {nome:"Legenda", larguras:[12, 90], linhas:[...cab0("Legenda e tickmarks", "Marcas usadas nas colunas Ref. e Tickmark do workbook."), [H("Marca"), H("Significado")],
        ["B", "Conferido com o balancete (fórmula na Base de grupos)"], ["Σ", "Soma ou subtotal conferido (fórmula)"], ["[n]", "Potencial ajuste de due diligence; nota na aba Notas dos ajustes"], ["AJ", "Vem da aba Ajustes (soma do período, sem as linhas Excluir)"],
        ["DRE", "Vem da DRE comparativa"], ["EB", "Vem da Análise do EBITDA"], ["EN", "Vem do Endividamento"], ["CG", "Vem do Capital de giro"], ["BP", "Vem da Posição patrimonial"], ["✓", "Conferência: deve dar zero ou foi aprovada pelo consultor"], ["?", "Sugerido pelo sistema, a confirmar pelo consultor"],
        ["MR$", "Valores em milhares de reais"], ["NQ", "Não quantificado"], ["N/A", "Não aplicável"], ["", "Células em azul: entradas (saldos e ajustes); demais: fórmulas."], [],
        [H("Contingências"), H("Metodologia de cálculo dos riscos e da exposição (regra geral)")], ["20%", "Pagamento espontâneo: multa de mora de 20% (Lei 9.430/96, art. 61, § 2º)."], ["75%", "Auto de infração: multa de ofício de 75% (Lei 9.430/96, art. 44, I)."],
        ["150%", "Multa qualificada quando a fiscalização considera a operação evasão fiscal (Lei 9.430/96, art. 44, § 1º)."], ["Selic", "Atualização monetária pelos juros Selic."],
        ["5 anos", "Decadência: em regra 5 anos do fato gerador (Código Civil e Código Tributário Nacional); trabalhista: 5 anos, limitados a 2 anos após o fim do contrato."],
        ["Mín.", "Exposição mínima: principal e encargos com multa reduzida."], ["Máx.", "Exposição máxima: principal, multa de ofício e Selic."], ["Qualif.", "Com multa qualificada, quando aplicável."]]},
      {nome:"Conferências", larguras:[56, 16, 14, 50, 12], linhas:[...cab0("Conferências e procedimentos", "Status: OK, Achado, Pendente ou N/A. Os procedimentos do sistema vêm listados com o resultado automático."), [H("Procedimento"), H("Área"), H("Status"), H("Conclusão"), H("Ref.")],
        ...RT.filter(p => p.tipo !== "Ajuste").map(p => [p.titulo, D.areaNome(p.area), p.st === "ok" ? "OK" : p.st === "achado" ? "Achado" : p.st === "na" ? "N/A" : "Pendente", String(p.resultado || "").slice(0, 300), p.cod])]},
      {nome:"Pontos", larguras:[56, 16, 56, 12, 22], linhas:[...cab0("Pontos e recomendações", "Achados do sistema já listados: confirme, ajuste a recomendação ou marque Excluir na Situação."), [H("Ponto"), H("Área"), H("Recomendação"), H("Gravidade"), H("Situação")],
        ...((s.dd?.wb?.pontos || []).map(p => [p.ponto, D.areaNome(p.area) || p.area || "", p.recomendacao || "", p.gravidade || "", "Workbook anterior"])),
        ...RT.filter(p => p.st === "achado" && !(s.dd?.wb?.pontos || []).some(x => x.ponto === p.titulo)).map(p => [p.titulo, D.areaNome(p.area), String(p.resultado || "").slice(0, 300), "médio", "Sugerido pelo sistema"])]},
      {nome:"Sugestões do sistema", oculta:true, larguras:[50, 16, 12, 50], linhas:[...cab0("Sugestões do sistema (informativo)", "Achados automáticos sobre os balancetes. Copie para Ajustes ou Pontos o que o auditor confirmar."), [H("Sugestão"), H("Área"), H("Período"), H("Descrição do efeito")],
        ...D.ajustes(s, ult || "").filter(a => !a.manual).map(a => [a.titulo, D.areaNome(a.area), ult, D.efeitoTxt(a)]), ...RT.filter(p => p.st === "achado").map(p => [p.titulo, D.areaNome(p.area), ult, String(p.resultado || "").slice(0, 300)])]},
      {nome:"Exposições registradas", oculta:true, larguras:[50, 16, 20, 14], linhas:[...cab0("Exposições já registradas no sistema (informativo)"), [H("Exposição registrada"), H("Área"), H("Faixa (MR$)"), H("Avaliação")],
        ...EX.map(e => { const c = KT_EXP.calc(e, +(String(ult || "").slice(0, 4)) || new Date().getFullYear()); return [e.titulo, e.area, `${c.min != null ? Math.round(c.min / 1e3) : "NQ"} a ${c.max != null ? Math.round(c.max / 1e3) : "NQ"}`, e.aval || ""]; })]}];
    if (window.KT_RA){ try{ abas.splice(3, 0, ...KT_RA.abas(s)); }catch(e){ console.error(e); } }
    if (window.KT_CMP){ try{ abas.splice(3, 0, ...KT_CMP.abas(s)); }catch(e){ console.error(e); } } /* balanço resumido, DRE IFRS 18 e balancetes lado a lado */ /* revisão analítica: anual, por período e alertas para o consultor */
    { const Co = abas.find(a => a.nome === "Contingências"), rT = Co ? Co.linhas.findIndex(l => l && l[0] && l[0].v === "TOTAL GERAL") + 1 : 0, Su = abas.find(a => a.nome === "Sumário");
      if (Su) Su.linhas.forEach(l => (l || []).forEach(c => { if (c && typeof c.f === "string" && /TOT(MIN|MAX|Q)/.test(c.f)) c.f = rT ? c.f.replace(/TOTMIN|TOTMAX|TOTQ/, String(rT)) : "0"; })); }
    await rptSave(KT_XLSX.gerar(abas), KT_REL.arq(s, "workbook_due_diligence_modelo", "xlsx"), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  }
  /* ---------------- telas ---------------- */
  const _ra = renderAuditoria;
  renderAuditoria = function(){ const r = _ra.apply(this, arguments); if (S.ddTab !== "geral" && S.ddTab !== "rel") return r; const host = $("#auditoria"), s = D.alvoSel(); if (!host || !s || host.querySelector("[data-wbdd]")) return r;
    const W = s.dd?.wb, el = document.createElement("div"); el.className = "card"; el.setAttribute("data-wbdd", "1"); el.style.cssText = "display:flex;flex-direction:column;gap:8px;margin-bottom:14px";
    el.innerHTML = `<div class="head" style="margin:0"><div><div class="eyebrow">${W ? "Due diligence completa" : "Due diligence prévia"}</div><h3 style="margin:0">Workbook de Due Diligence</h3><p class="sub" style="margin:2px 0 0">${W ? `<b>Base da due diligence: workbook ${esc(W.arquivo)}</b> · importado em ${dt(W.em)} · ${Object.values(W.abas).filter(t => !/não|sem/.test(t)).join(" · ")}` : `<b>Base: balancetes do cadastro (${esc(D.periodos(s).join(", ") || "nenhum ainda")})</b> · due diligence prévia automática. Quando o workbook do auditor for importado, ele passa a ser a base: balancetes, análises, papéis de trabalho e relatório.`}</p></div><div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn sm" id="wb-mod">Exportar planilha modelo</button>${D.ed() ? `<label class="btn sm primary">${W ? "Reimportar workbook" : "Importar workbook (Excel)"}<input type="file" id="wb-f" accept=".xlsx,.xlsm" hidden></label>` : ""}</div></div>
      <p class="sub" style="margin:0;font-size:12px">A planilha já vem montada com o que está no sistema: sumário reportado × ajustado, posição patrimonial, DRE, análise do EBITDA, capital de giro, endividamento, revisão analítica, ajustes, contingências, conferências e pontos. O consultor só revisa (coluna Situação) e importa de volta.</p>`;
    const ref = host.querySelector(".dd-tabs"); if (ref) ref.after(el); else host.prepend(el);
    if (S.ddTab === "geral"){ const rf = s.receita || {}, pj = s.projeto || {}, pd = pj.periodo || {}, br = d => d ? String(d).slice(0, 10).split("-").reverse().join("/") : "—", v = window.KT_SB ? KT_SB.vigencia(s) : {};
      const B = D.periodos(s).sort().map(p => `${p}${s.dd.bal[p]?.origem === "workbook" ? " (workbook)" : ""}`);
      const L = [["CNPJ", s.doc || "—"], ["Razão social", rf.razao || s.nome], ["Atividade (CNAE)", `${rf.cnae || ""} ${rf.cnaeDesc || ""}`.trim() || "—"], ["Cidade / UF", [s.municipio, s.uf].filter(Boolean).join(" / ") || "—"], ["Segmento", s.perfil?.segmento || s.segmento || "—"], ["Regime tributário", s.perfil?.regime || "—"],
        ["Due diligence", {kinsey:"pela Kinsey", self:"self due (target responde, Kinsey revisa)", nao:"não contratada"}[pj.dd] || "—"], ["Diligência jurídica", {kinsey:"pela Kinsey", cliente:"assessores do cliente", nao:"não contratada"}[pj.ddJur] || "—"],
        ["Período contábil e financeiro", pd.contabil ? `${pd.contabil} exercícios + LTM` : "—"], ["Período fiscal e trabalhista", pd.fiscalDe ? `${br(pd.fiscalDe)} a ${br(pd.fiscalAte)}` : "—"], ["Data-base", br(s.perfil?.dataBase)], ["Sócio do projeto", pj.socio || "—"],
        ["Mandato", s.mandato?.status === "assinado" ? `assinado${v.fim ? ` · prazo final ${br(v.fim)}` : ""}` : s.mandato?.status || "—"], ["Balancetes", B.join(", ") || "aguardando"]];
      const c = document.createElement("div"); c.className = "card"; c.setAttribute("data-ddcadc", "1"); c.style.cssText = "display:flex;flex-direction:column;gap:8px;margin-bottom:14px";
      c.innerHTML = `<div class="head" style="margin:0"><div><div class="eyebrow">Vem do cadastro inicial</div><h3 style="margin:0">Cadastro do projeto</h3></div>${window.KT_PROJ ? `<button type="button" class="btn sm" data-ddcad2>Abrir o cadastro do projeto</button>` : ""}</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:4px 16px;font-size:13px">${L.map(([k, x]) => `<div><span class="sub" style="font-size:11.5px">${esc(k)}</span><div>${esc(x)}</div></div>`).join("")}</div>`;
      el.before(c); const b2 = $("[data-ddcad2]", c); if (b2) b2.onclick = () => KT_PROJ.novoProjeto(s.id); }
    const md = $("#wb-mod", el); if (md) md.onclick = () => modeloDD(s).catch(e => { console.error(e); toast("Não foi possível gerar a planilha."); });
    const f = $("#wb-f", el); if (f) f.onchange = () => f.files[0] && importarDD(s, f.files[0]).catch(e => { console.error(e); toast("Não foi possível ler o workbook."); }); return r; };
  if (window.KT_JDD){ const J = KT_JDD, _h = J.html, _bd = J.bind;
    J.html = function(s){ const St = setor(s), q = s.jdd?.q || {}, ed = D.ed() ? "" : "disabled", h = _h.apply(this, arguments);
      const card = `<div class="card" data-jwb style="display:flex;flex-direction:column;gap:8px"><div class="head" style="margin:0"><div><h3 style="margin:0">Workbook de diligência jurídica · ${esc(St.nome)}</h3><p class="sub" style="margin:2px 0 0">Montado pelo sistema conforme o setor: questionário (com riscos setoriais), documentos, contratos, processos e matriz de riscos. Preencha e importe de volta.${s.jdd?.setor?.em ? ` Última importação: ${dt(s.jdd.setor.em)}.` : ""}</p></div><div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn sm" data-jwbg>Gerar workbook</button>${D.ed() ? `<label class="btn sm primary">Importar workbook<input type="file" data-jwbi accept=".xlsx" hidden></label>` : ""}</div></div>
        ${S.jddTab === "quest" ? `<div class="qgroup"><div class="eyebrow">Riscos do setor · ${esc(St.nome)}</div>${St.riscos.map(([r, b], i) => { const id = "set" + (i + 1), c = q[id] || {}; return `<div class="q"><span class="qn">S${i + 1}</span><div class="qt">${esc(r)}: há pendência ou risco identificado? ${c.v === "sim" ? `<span class="flag">● RISCO</span>` : ""}<div class="sub" style="margin:2px 0 0;font-size:11.5px">Base: ${esc(b)}</div></div><div class="qa"><div class="seg">${[["sim", "Sim"], ["nao", "Não"], ["na", "N/A"]].map(([v, l]) => `<button type="button" data-jsq="${id}" data-v="${v}" class="v-${v} ${v === "sim" ? "risk" : ""}" aria-pressed="${c.v === v}" ${ed}>${l}</button>`).join("")}</div></div></div>`; }).join("")}</div>` : ""}</div>`;
      return card + h; };
    J.bind = function(host, s){ const r = _bd.apply(this, arguments); const g = host.querySelector("[data-jwbg]"); if (g) g.onclick = () => workbookJur(supById(s.id) || s).catch(e => { console.error(e); toast("Não foi possível gerar o workbook."); });
      const i = host.querySelector("[data-jwbi]"); if (i) i.onchange = () => i.files[0] && importarJur(supById(s.id) || s, i.files[0]).catch(e => { console.error(e); toast("Não foi possível ler o workbook."); });
      $$("[data-jsq]", host).forEach(b => b.onclick = () => { const cur = s.jdd?.q?.[b.dataset.jsq]?.v; D.up(supById(s.id) || s, {jdd:{q:{[b.dataset.jsq]:{v:cur === b.dataset.v ? "" : b.dataset.v, manual:true, em:nowISO(), por:Store.me?.email || ""}}}}); });
      return r; }; }
  window.KT_DDWB = {modeloDD, planilhas, lerWorkbookDD, importarDD, setor, SETORES, workbookJur, importarJur, painel, impacto, anexos, flags, contexto};
})();
