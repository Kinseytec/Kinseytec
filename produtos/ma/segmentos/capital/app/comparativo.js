/* ================= KINSEY CAPITAL · BALANCETES LADO A LADO E BALANÇO RESUMIDO =================
   Sobre os 3 últimos balancetes válidos até a data-base dos trabalhos, o sistema monta:
   - os balancetes lado a lado, conta a conta (saldo final de cada balancete), com a variação entre os dois últimos:
     é a revisão analítica comparativa dos saldos contábeis;
   - o balanço resumido, com as principais variações;
   - o capital de giro, a dívida líquida (com os itens equivalentes a dívida) e o EBITDA;
   - o resumo da DRE na estrutura da IFRS 18: categorias operacional, de investimento e de financiamento, com os
     subtotais "lucro operacional" e "lucro antes do financiamento e dos tributos sobre o lucro"; o EBITDA aparece como
     medida de desempenho definida pela administração, conciliada com o lucro operacional;
   - os indicadores econômicos e financeiros.
   Aparece na Due Diligence (aba "Balancetes lado a lado"), nas Análises financeiras e no workbook da Due Diligence.
   Balanço: saldos finais, sem anualizar. Resultado: valores do período de cada balancete; as variações do resultado
   comparam valores anualizados quando os balancetes têm números de meses diferentes. */
if (window.KT_DD) (() => {
  const D = KT_DD, G = D.GRUPOS, {div} = D;
  const mi = v => v == null || !isFinite(v) ? "—" : KT_UN.moeda(v), BR = p => String(p || "").split("-").reverse().join("/");
  const nrm = t => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim();
  const pcx = v => v == null || !isFinite(v) ? "—" : (v * 100).toLocaleString("pt-BR", {maximumFractionDigits:1, minimumFractionDigits:1}) + "%";
  const num = (v, d = 2) => v == null || !isFinite(v) ? "—" : v.toLocaleString("pt-BR", {maximumFractionDigits:d, minimumFractionDigits:d});

  function periodos(s, per){
    const hoje = new Date().toISOString().slice(0, 7), ate = per || (D.perPadrao ? D.perPadrao(s) : "") || hoje;
    const ok = p => { if (p > hoje) return false; try{ const b = s.dd.bal[p], K = D.calc(b); return K.recLiq > 0 || !D.C(b).some(c => G[c[3]]?.[2] === "DRE"); }catch(e){ return false; } };
    return D.periodos(s).slice().sort().filter(p => p <= ate && (p === ate || ok(p))).slice(-3);
  }
  /* DRE na estrutura da IFRS 18 (valores do período) */
  function ifrs18(K, ebAj){
    const f = K.f || 1, g = K.G, v = k => (K[k] || 0) / f, outros = (K.naoOp || 0) / f, lucroOp = v("ebit") + outros, antesFin = lucroOp + (g.recFin || 0), lair = antesFin - (g.despFin || 0), ll = lair - (g.ir || 0);
    return {recLiq:v("recLiq"), lucroOp, antesFin, lair, ll, ebitda:v("ebitda"), linhas:[
      {s:"Categoria operacional"}, {l:"Receita líquida", v:v("recLiq"), b:1}, {l:"(−) Custo dos produtos, mercadorias e serviços", v:-v("cpv")}, {l:"Lucro bruto", v:v("lucroBruto"), b:1},
      {l:"(−) Despesas com pessoal", v:-((g.pessoal || 0) + (g.prolabore || 0))}, {l:"(−) Despesas administrativas e de ocupação", v:-((g.adm || 0) + (g.aluguel || 0))}, {l:"(−) Despesas comerciais", v:-(g.vendas || 0)},
      {l:"(+/−) Outras receitas e despesas operacionais", v:-((g.outrasOp || 0) + (g.naoRec || 0))}, {l:"(−) Depreciação e amortização", v:-(g.da || 0)}, {l:"(+/−) Outros resultados (ganhos e perdas não recorrentes)", v:outros},
      {l:"Lucro operacional", v:lucroOp, b:1, sub:1},
      {s:"Categoria de investimento"}, {l:"(+) Receitas de aplicações e de investimentos", v:g.recFin || 0},
      {l:"Lucro antes do financiamento e dos tributos sobre o lucro", v:antesFin, b:1, sub:1},
      {s:"Categoria de financiamento"}, {l:"(−) Despesas financeiras", v:-(g.despFin || 0)},
      {l:"Lucro antes dos tributos sobre o lucro", v:lair, b:1}, {s:"Tributos sobre o lucro"}, {l:"(−) IRPJ e CSLL", v:-(g.ir || 0)}, {l:"Lucro líquido do período", v:ll, b:1, sub:1},
      {s:"Medida de desempenho definida pela administração (EBITDA)"}, {l:"Lucro operacional", v:lucroOp}, {l:"(+) Depreciação e amortização", v:g.da || 0}, {l:"(−/+) Outros resultados (ganhos e perdas não recorrentes)", v:-outros},
      {l:"EBITDA", v:v("ebitda"), b:1, ouro:1}, {l:"Margem EBITDA", v:div(v("ebitda"), v("recLiq")), t:"p", ouro:1}, {l:"(+/−) Ajustes da diligência com OK", v:(ebAj ?? v("ebitda")) - v("ebitda")}, {l:"EBITDA ajustado", v:ebAj ?? v("ebitda"), b:1, ouro:1}, {l:"Margem EBITDA ajustada", v:div(ebAj ?? v("ebitda"), v("recLiq")), t:"p", ouro:1}]};
  }
  function modelo(s, per){
    const P = periodos(s, per); if (!P.length) return null;
    const H = P.map(p => { const b = s.dd.bal[p], K = D.calc(b); let A = {ebitda:0, divida:0, ncg:0, pl:0, lucro:0}; try{ A = {...A, ...D.soma(D.ajustes(s, p).filter(D.okFin))}; }catch(e){}
      const I = D.indic(K, A), R = ifrs18(K, I.ebitda / (K.f || 1)); return {p, b, K, g:K.G, I, R, m:+b.meses || 12, f:K.f || 1}; });
    const L = (l, fn, o = {}) => ({l, v:H.map(h => { try{ return fn(h); }catch(e){ return null; } }), ...o}), S0 = t => ({s:t});
    const eq = h => (h.g.parcTrib || 0) + (h.g.provisoes || 0) + (h.g.mutuoPassivo || 0);
    const bal = [S0("Ativo"), L("Caixa e aplicações", h => h.g.caixa), L("Clientes (líquido das perdas esperadas)", h => h.g.clientes + h.g.pdd), L("Estoques", h => h.g.estoques), L("Impostos a recuperar e outros", h => h.g.impRec + h.g.outrosAC), L("Ativo circulante", h => h.K.AC, {b:1}),
      L("Realizável a longo prazo, depósitos e partes relacionadas", h => h.g.rlp + h.g.deposJud + h.g.mutuoAtivo), L("Investimentos", h => h.g.investimentos), L("Imobilizado (líquido da depreciação)", h => h.g.imobilizado + h.g.deprec), L("Intangível", h => h.g.intangivel), L("Ativo não circulante", h => h.K.ANC, {b:1}), L("Ativo total", h => h.K.AT, {b:1, sub:1}),
      S0("Passivo e patrimônio líquido"), L("Fornecedores", h => h.g.fornecedores), L("Empréstimos e financiamentos (curto prazo)", h => h.g.empCP), L("Obrigações trabalhistas e tributárias", h => h.g.trab + h.g.tribCP), L("Adiantamentos de clientes e outros", h => h.g.adiantCli + h.g.outrosPC), L("Passivo circulante", h => h.K.PC, {b:1}),
      L("Empréstimos e financiamentos (longo prazo)", h => h.g.empLP), L("Parcelamentos tributários e provisões", h => h.g.parcTrib + h.g.provisoes), L("Partes relacionadas e outros", h => h.g.mutuoPassivo + h.g.outrosPNC), L("Passivo não circulante", h => h.K.PNC, {b:1}), L("Patrimônio líquido (com o resultado do período)", h => h.K.PL, {b:1}), L("Passivo e patrimônio líquido", h => h.K.PC + h.K.PNC + h.K.PL, {b:1, sub:1})];
    const giro = [L("Clientes (líquido)", h => h.g.clientes + h.g.pdd), L("Estoques", h => h.g.estoques), L("Impostos a recuperar e outros ativos circulantes", h => h.g.impRec + h.g.outrosAC), L("(−) Fornecedores", h => -h.g.fornecedores), L("(−) Obrigações trabalhistas e tributárias", h => -(h.g.trab + h.g.tribCP)), L("(−) Adiantamentos de clientes e outros", h => -(h.g.adiantCli + h.g.outrosPC)),
      L("Capital de giro líquido", h => h.K.ncg, {b:1, sub:1}), L("Capital de giro sobre a receita líquida anualizada", h => div(h.K.ncg, h.K.recLiq), {t:"p"}), L("Prazo médio de recebimento (dias)", h => h.K.pmr, {t:"d"}), L("Prazo médio de estocagem (dias)", h => h.K.pme, {t:"d"}), L("Prazo médio de pagamento (dias)", h => h.K.pmp, {t:"d"}), L("Ciclo financeiro (dias)", h => h.K.ciclo, {t:"d"})];
    const divida = [L("Empréstimos e financiamentos (curto prazo)", h => h.g.empCP), L("Empréstimos e financiamentos (longo prazo)", h => h.g.empLP), L("Dívida bruta", h => h.K.divBruta, {b:1}), L("(−) Caixa e aplicações", h => -h.K.caixa), L("Dívida líquida", h => h.K.dl, {b:1, sub:1}),
      L("(+) Itens equivalentes a dívida: parcelamentos, provisões e partes relacionadas", h => eq(h)), L("Dívida líquida com os itens equivalentes", h => h.K.dl + eq(h), {b:1}), L("Dívida líquida ajustada pela diligência", h => h.I.dl, {b:1, ouro:1}), L("Dívida líquida sobre o EBITDA ajustado (vezes)", h => h.I.dlEbitda, {t:"x"})];
    const dre = H[0].R.linhas.map((r, i) => r.s ? S0(r.s) : {l:r.l, v:H.map(h => h.R.linhas[i] ? h.R.linhas[i].v : null), b:r.b, sub:r.sub, ouro:r.ouro, t:r.t, dre:1, ev:r.t ? null : H.map((h, q) => { if (!q) return null; const x = h.R.linhas[i].v * h.f, y = H[q - 1].R.linhas[i].v * H[q - 1].f; return Math.abs(y) > 1 ? (x - y) / Math.abs(y) : null; })});
    const ind = [S0("Liquidez"), L("Liquidez corrente", h => h.I.lc, {t:"x"}), L("Liquidez seca", h => h.I.ls, {t:"x"}), L("Liquidez imediata", h => h.I.li, {t:"x"}), L("Liquidez geral", h => h.I.lg, {t:"x"}),
      S0("Endividamento"), L("Endividamento geral (passivo sobre o ativo)", h => h.I.endiv, {t:"p"}), L("Composição do endividamento (curto prazo)", h => h.I.compos, {t:"p"}), L("Dívida líquida sobre o EBITDA ajustado", h => h.I.dlEbitda, {t:"x"}), L("Cobertura de juros (EBITDA sobre despesas financeiras)", h => h.I.cobJuros, {t:"x"}),
      S0("Rentabilidade"), L("Margem bruta", h => h.I.mBruta, {t:"p"}), L("Margem EBITDA ajustada", h => h.I.mEbitda, {t:"p"}), L("Margem operacional (IFRS 18)", h => div(h.R.lucroOp, h.R.recLiq), {t:"p"}), L("Margem líquida", h => h.I.mLiq, {t:"p"}), L("Retorno sobre o patrimônio líquido (anualizado)", h => h.I.roe, {t:"p"}), L("Retorno sobre o ativo (anualizado)", h => h.I.roa, {t:"p"})];
    /* variação entre os dois últimos períodos; no resultado, sobre valores anualizados */
    const n = H.length, u = n - 1, a = n - 2;
    const vari = r => { if (r.s || n < 2 || r.t) return null; const x = r.v[u], y = r.v[a]; if (x == null || y == null) return null; const fx = r.dre ? H[u].f : 1, fy = r.dre ? H[a].f : 1, d = x * fx - y * fy; return {d:r.dre && (fx !== 1 || fy !== 1) ? d : x - y, p:Math.abs(y * fy) > 1 ? d / Math.abs(y * fy) : null, anual:r.dre && fx !== fy}; };
    const secoes = [["bal", "Balanço resumido", bal, "saldos finais de cada balancete"], ["giro", "Capital de giro", giro, "contas operacionais do circulante"], ["divida", "Dívida líquida", divida, "empréstimos menos caixa, com os itens equivalentes a dívida"], ["dre", "Resumo da DRE na estrutura da IFRS 18", dre, "valores do período de cada balancete; as categorias e os subtotais seguem a IFRS 18; o percentual embaixo de cada subtotal é a evolução sobre o período anterior, em valores anualizados; EBITDA em amarelo"], ["ind", "Indicadores econômicos e financeiros", ind, "resultado anualizado nos balancetes com menos de 12 meses"]]
      .map(([k, tit, rows, nota]) => ({k, tit, nota, rows:rows.map(r => ({...r, x:vari(r)}))}));
    /* principais variações do balanço e do resultado */
    const AT = Math.abs(H[u].K.AT) || 1, RL = Math.abs(H[u].R.recLiq * H[u].f) || 1, dest = [];
    secoes.filter(sc => ["bal", "dre"].includes(sc.k)).forEach(sc => sc.rows.forEach(r => { if (!r.x || r.b || r.s || /^Lucro operacional$|Depreciação e amortização$|^\(−\/\+\)/.test(r.l) && sc.k === "dre" && sc.rows.indexOf(r) > 19) return; const rel = Math.abs(r.x.d) / (sc.k === "bal" ? AT : RL);
      if (rel >= .02 && (r.x.p == null || Math.abs(r.x.p) >= .15)) dest.push({l:r.l.replace(/^\([−+\/]+\)\s*/, ""), d:r.x.d, p:r.x.p, onde:sc.k === "bal" ? "balanço" : "resultado", rel}); }));
    dest.sort((x, y) => y.rel - x.rel);
    return {P, H, secoes, dest:dest.slice(0, 8), n};
  }
  /* balancetes lado a lado, conta a conta */
  function contas(s, per){
    const P = periodos(s, per), M = new Map();
    P.forEach((p, i) => D.C(s.dd.bal[p]).forEach(c => { const g = c[3]; if (!G[g]) return; const k = String(c[0] || "").trim() || nrm(c[1]); let o = M.get(k); if (!o){ o = {cod:String(c[0] || ""), desc:String(c[1] || ""), g, v:P.map(() => null)}; M.set(k, o); }
      o.v[i] = (o.v[i] || 0) + (["P", "R"].includes(G[g][1]) ? -(+c[2] || 0) : (+c[2] || 0)); }));
    const n = P.length, L = [...M.values()].map(o => { const x = o.v[n - 1] || 0, y = n > 1 ? (o.v[n - 2] || 0) : null, d = y == null ? null : x - y; return {...o, d, p:d != null && Math.abs(y) > 1 ? d / Math.abs(y) : null, nova:n > 1 && o.v[n - 2] == null && o.v[n - 1] != null, saiu:n > 1 && o.v[n - 2] != null && o.v[n - 1] == null, dre:G[o.g][2] === "DRE"}; });
    L.sort((a, b) => a.cod.localeCompare(b.cod, "pt-BR", {numeric:true}) || a.desc.localeCompare(b.desc));
    return {P, L, meses:P.map(p => +s.dd.bal[p].meses || 12)};
  }

  /* ---------- tela ---------- */
  const OURO = "#E8B923", LIMAO = "#BFFF00";
  const cel = (r, v) => r.t === "p" ? pcx(v) : r.t === "x" ? (v == null || !isFinite(v) ? "—" : num(v, 2) + "×") : r.t === "d" ? (v == null || !isFinite(v) ? "—" : num(v, 0)) : mi(v);
  function tabela(M, sc){
    const cab = `<tr><th${sc.k === "dre" ? ` style="color:${LIMAO}"` : ""}>${sc.tit}</th>${M.H.map(h => `<th class="dd-num">${BR(h.p)}${sc.k === "dre" || sc.k === "ind" ? `<div style="font-weight:400;font-size:10px">${h.m} meses</div>` : ""}</th>`).join("")}${M.n > 1 ? `<th class="dd-num">Variação</th><th class="dd-num">%</th>` : ""}</tr>`;
    return `<div class="tbl" style="overflow:auto"><table style="font-size:12px"><thead>${cab}</thead><tbody>${sc.rows.map(r => r.s ? `<tr><td colspan="${1 + M.n + (M.n > 1 ? 2 : 0)}" style="font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;white-space:normal;overflow-wrap:anywhere;line-height:1.3;color:${sc.k === "dre" ? LIMAO : "var(--muted,#9fb3d1)"};${sc.k === "dre" ? "font-weight:700;" : ""}padding-top:8px">${r.s}</td></tr>` :
      `<tr style="${r.sub ? "border-top:1px solid var(--line-2);" : ""}${r.ouro ? `color:${OURO};background:rgba(232,185,35,.07);` : ""}"><td${r.ouro ? ` style="color:${OURO}"` : ""}>${r.b ? `<b>${r.l}</b>` : r.l}</td>${r.v.map((v, q) => `<td class="dd-num"${r.ouro ? ` style="color:${OURO}"` : ""}>${r.b ? `<b>${cel(r, v)}</b>` : cel(r, v)}${r.ev && r.ev[q] != null && (r.b || r.ouro) ? `<div style="font-size:10.5px;font-weight:400;color:${r.ev[q] >= 0 ? "var(--ok)" : "var(--bad)"}">${r.ev[q] >= 0 ? "+" : ""}${pcx(r.ev[q])}</div>` : ""}</td>`).join("")}${M.n > 1 ? `<td class="dd-num">${r.x ? mi(r.x.d) : ""}</td><td class="dd-num" style="color:${r.x && r.x.p != null && Math.abs(r.x.p) >= .15 ? "var(--warn)" : "inherit"}">${r.x && r.x.p != null ? (r.x.p >= 0 ? "+" : "") + pcx(r.x.p) : ""}</td>` : ""}</tr>`).join("")}</tbody></table></div>
      <p class="sub" style="margin:2px 0 0;font-size:11px">${sc.nota}${M.n > 1 && sc.k === "dre" && M.H[M.n - 1].f !== M.H[M.n - 2].f ? "; a variação compara valores anualizados, porque os balancetes têm números de meses diferentes" : ""}.</p>`;
  }
  const AB = (window.S ? (S.cmpAb = S.cmpAb || {bal:true}) : {bal:true});
  function blocos(M, quais){
    return M.secoes.filter(sc => !quais || quais.includes(sc.k)).map(sc => `<details data-cmp="${sc.k}"${AB[sc.k] ? " open" : ""} style="border:1px solid var(--line-2);border-radius:12px;padding:8px 10px"><summary style="cursor:pointer;display:flex;justify-content:space-between;gap:8px;align-items:center"><b style="font-size:13.5px${sc.k === "dre" ? `;color:${LIMAO}` : ""}">${sc.tit}</b><span style="font-size:12px;color:var(--glow)">ver ▾</span></summary><div style="margin-top:8px">${tabela(M, sc)}</div></details>`).join("");
  }
  const destaques = M => M.dest.length ? `<div style="border:1px solid var(--warn);border-radius:12px;padding:8px 10px"><b style="font-size:13px">Principais variações entre ${BR(M.P[M.n - 2])} e ${BR(M.P[M.n - 1])}</b><div style="display:flex;flex-direction:column;gap:3px;margin-top:4px">${M.dest.map(d => `<div style="font-size:12.5px">${esc(d.l)} <span class="sub" style="font-size:11px">(${d.onde})</span>: <b style="color:${d.d >= 0 ? "var(--ok)" : "var(--bad)"}">${d.d >= 0 ? "+" : ""}${mi(d.d)}</b>${d.p != null ? ` (${d.p >= 0 ? "+" : ""}${pcx(d.p)})` : ""}</div>`).join("")}</div></div>` : "";
  function ladoALado(s, per){
    const X = contas(s, per), n = X.P.length; if (!X.L.length) return "";
    const top = n > 1 ? X.L.filter(o => o.d != null && Math.abs(o.d) > 1).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 40) : X.L.slice(0, 40);
    return `<details data-cmp="contas"${AB.contas ? " open" : ""} style="border:1px solid var(--line-2);border-radius:12px;padding:8px 10px"><summary style="cursor:pointer;display:flex;justify-content:space-between;gap:8px;align-items:center"><b style="font-size:13.5px">Balancetes lado a lado, conta a conta (${X.L.length} contas)</b><span style="font-size:12px;color:var(--glow)">ver ▾</span></summary>
      <p class="sub" style="margin:6px 0 4px;font-size:11.5px">As 40 contas com maior variação entre os dois últimos balancetes, pelo saldo final de cada um. O workbook traz todas as contas.</p>
      <div class="tbl" style="overflow:auto;max-height:480px"><table style="font-size:12px"><thead><tr><th>Conta</th>${X.P.map((p, i) => `<th class="dd-num">${BR(p)}<div style="font-weight:400;font-size:10px">${X.meses[i]} meses</div></th>`).join("")}${n > 1 ? `<th class="dd-num">Variação</th><th class="dd-num">%</th>` : ""}</tr></thead><tbody>${top.map(o => `<tr><td style="min-width:170px"><b>${esc(o.desc)}</b><div class="sub" style="margin:0;font-size:10.5px">${esc(o.cod)} · ${esc(G[o.g][0])}${o.nova ? " · conta nova" : o.saiu ? " · sem saldo no último" : ""}</div></td>${o.v.map(v => `<td class="dd-num">${v == null ? "—" : mi(v)}</td>`).join("")}${n > 1 ? `<td class="dd-num">${mi(o.d)}</td><td class="dd-num" style="color:${o.p != null && Math.abs(o.p) >= .3 ? "var(--warn)" : "inherit"}">${o.p != null ? (o.p >= 0 ? "+" : "") + pcx(o.p) : ""}</td>` : ""}</tr>`).join("")}</tbody></table></div></details>`;
  }
  function html(s, per, o = {}){
    let M = null; try{ M = modelo(s, per); }catch(e){ console.warn("comparativo", e); } if (!M) return "";
    return `<div class="card" id="cmp-card" style="display:flex;flex-direction:column;gap:8px"><div class="head" style="margin:0"><div><h3 style="margin:0">${o.tit || "Balanço resumido, capital de giro, dívida líquida e DRE (IFRS 18)"}</h3><p class="sub" style="margin:2px 0 0;font-size:12px">${M.n} balancete(s) lado a lado: ${M.P.map(BR).join(", ")}. Saldos finais de cada balancete.</p></div><button type="button" class="btn sm" data-cmpx>Levar para o workbook (Excel)</button></div>
      ${destaques(M)}${blocos(M, o.quais)}${o.contas ? ladoALado(s, per) : ""}</div>`;
  }
  function bind(host, s){
    host.querySelectorAll("details[data-cmp]").forEach(d => d.querySelector("summary").addEventListener("click", () => setTimeout(() => { AB[d.dataset.cmp] = d.open; }, 0)));
    host.querySelectorAll("[data-cmpx]").forEach(b => b.onclick = () => window.KT_DDWB ? KT_DDWB.modeloDD(supById(s.id) || s).catch(e => { console.error(e); toast("Não foi possível gerar o workbook."); }) : null);
  }

  /* ---------- workbook (R$ mil) ---------- */
  function abas(s, per){
    let M = null; try{ M = modelo(s, per); }catch(e){} if (!M) return [];
    const H = v => ({v, s:"h"}), T = v => ({v, s:"t"}), B = v => ({v, s:"b"}), k = v => v == null || !isFinite(v) ? "" : Math.round(v / 10) / 100, nome = s.mandato?.codinome || s.nome || "";
    const val = (r, v) => r.t === "p" ? (v == null || !isFinite(v) ? "" : Math.round(v * 1000) / 10) : r.t ? (v == null || !isFinite(v) ? "" : Math.round(v * 100) / 100) : k(v);
    const cab = t => [[T(`${t} · ${nome}`)], [`Valores em R$ mil · balancetes de ${M.P.map(BR).join(", ")} · emitido em ${new Date().toLocaleDateString("pt-BR")}`], []];
    const linhas = sc => [[H(sc.tit), ...M.H.map(h => H(`${BR(h.p)} (${h.m} m)`)), ...(M.n > 1 ? [H("Variação"), H("%")] : [])],
      ...sc.rows.flatMap(r => r.s ? [[B(r.s)]] : [[r.b ? B(r.l + (r.t === "p" ? " (%)" : "")) : r.l + (r.t === "p" ? " (%)" : ""), ...r.v.map(v => r.ouro ? {v:val(r, v), s:"y"} : r.b ? B(val(r, v)) : val(r, v)), ...(M.n > 1 ? [r.x ? k(r.x.d) : "", r.x && r.x.p != null ? Math.round(r.x.p * 1000) / 10 : ""] : [])],
        ...(r.ev && (r.b || r.ouro) && M.n > 1 ? [[`   evolução sobre o período anterior (%), anualizada`, ...r.ev.map(e => e == null ? "" : Math.round(e * 1000) / 10)]] : [])]), []];
    const larg = [58, ...M.H.map(() => 16), 16, 10], X = contas(s, per), n = X.P.length;
    return [
      {nome:"Balanço resumido", larguras:larg, linhas:[...cab("Balanço resumido, capital de giro e dívida líquida"), ...["bal", "giro", "divida"].flatMap(q => linhas(M.secoes.find(sc => sc.k === q))),
        [B("Principais variações")], ...M.dest.map(d => [`${d.l} (${d.onde})`, ...M.H.map(() => ""), k(d.d), d.p != null ? Math.round(d.p * 1000) / 10 : ""]), [], ["Balanço: saldos finais de cada balancete, sem anualizar."]]},
      {nome:"DRE IFRS 18", larguras:larg, linhas:[...cab("Resumo da DRE na estrutura da IFRS 18 e indicadores"), ...linhas(M.secoes.find(sc => sc.k === "dre")), ...linhas(M.secoes.find(sc => sc.k === "ind")),
        ["Resultado: valores do período de cada balancete. A variação compara valores anualizados quando os balancetes têm números de meses diferentes."], ["IFRS 18: receitas e despesas em três categorias (operacional, de investimento e de financiamento), com os subtotais lucro operacional e lucro antes do financiamento e dos tributos sobre o lucro."], ["O EBITDA é medida de desempenho definida pela administração e está conciliado com o lucro operacional."]]},
      {nome:"Balancetes lado a lado", larguras:[16, 50, 34, 8, ...X.P.map(() => 16), 16, 10, 22], linhas:[...cab("Balancetes lado a lado: revisão analítica comparativa dos saldos contábeis"),
        [H("Código"), H("Conta"), H("Classificação"), H("Grupo"), ...X.P.map((p, i) => H(`${BR(p)} (${X.meses[i]} m)`)), ...(n > 1 ? [H("Variação"), H("%")] : []), H("Observação"), H("Conclusão do consultor")],
        ...X.L.map(o => { const forte = o.p != null && Math.abs(o.p) >= .3 && Math.abs(o.d) > 1000, c = v => forte ? {v, s:"y"} : v; return [o.cod, o.desc, G[o.g][0], G[o.g][2], ...o.v.map(v => v == null ? "" : k(v)), ...(n > 1 ? [c(k(o.d)), c(o.p != null ? Math.round(o.p * 1000) / 10 : "")] : []), o.nova ? "Conta nova no último balancete" : o.saiu ? "Sem saldo no último balancete" : forte ? "Variação de 30% ou mais: pedir a composição" : "", ""]; }),
        [], ["Saldo final de cada balancete. Contas de resultado: acumulado do período de cada balancete (veja o número de meses no cabeçalho)."], ["Em amarelo: variação de 30% ou mais entre os dois últimos balancetes."]], congela:[4, 2]}];
  }

  /* ---------- Due Diligence: aba "Balancetes lado a lado" ---------- */
  if (typeof renderAuditoria === "function"){ const _r = renderAuditoria;
    renderAuditoria = function(){
      const eu = S.ddTab === "cmp"; if (eu) S.ddTab = "geral"; const r = _r.apply(this, arguments); if (eu) S.ddTab = "cmp";
      const host = $("#auditoria"), s = D.alvoSel(); if (!host) return r; const tabs = host.querySelector(".dd-tabs"); if (!tabs || tabs.querySelector('[data-ddtab="cmp"]')) return r;
      const bt = document.createElement("button"); bt.type = "button"; bt.className = "fbtn"; bt.dataset.ddtab = "cmp"; bt.textContent = "Balancetes lado a lado"; const g = tabs.querySelector('[data-ddtab="geral"]'); if (g) g.after(bt); else tabs.prepend(bt);
      bt.onclick = () => { S.ddTab = "cmp"; renderAuditoria(); };
      if (!eu) return r; tabs.querySelectorAll("[data-ddtab]").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.ddtab === "cmp")));
      if (!s || !D.temBal(s)) return r;
      let n = tabs.nextSibling; while (n){ const nx = n.nextSibling; n.remove(); n = nx; }
      tabs.insertAdjacentHTML("afterend", html(s, S.ddPer, {tit:"Balancetes lado a lado e balanço resumido", contas:true}) || `<div class="empty">Importe os balancetes para montar o comparativo.</div>`);
      AB.contas = AB.contas == null ? true : AB.contas; bind(host, s);
      return r; };
  }
  window.KT_CMP = {modelo, contas, ifrs18, html, bind, abas, periodos};
})();
