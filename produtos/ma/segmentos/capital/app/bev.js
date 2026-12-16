/* ================= PLANILHAS COMPLETAS (BEV), CONFRONTO ENTRE FONTES E GASTOS NÃO USUAIS =================
   1. Planilha com várias abas (ex.: BEV, com balanços, DRE e fluxos de caixa de vários períodos e balancetes):
      todas as abas são lidas. Abas de balancete (código, descrição, saldo) viram balancetes; abas de demonstração
      em colunas (um período por coluna) viram balanço e DRE de cada período, sem os subtotais; o fluxo de caixa fica
      guardado como referência; aba de razão (data, histórico, débito, crédito) vai para a análise de gastos.
   2. Duas versões da mesma data-base com números diferentes (ex.: balancete × BEV × ECF): o sistema não duplica nem
      substitui; mantém a que está em uso, guarda a outra e pergunta qual usar (sininho dos documentos).
   3. ECD, ECF, balancetes, BEV e razão são confrontados por data-base; as divergências viram ponto da Due Diligence.
   4. Razão contábil e lançamentos da ECD: gastos não usuais (multas, indenizações, acordos, doações, brindes, sinistros,
      perdas, despesas de exercícios anteriores, lançamentos fora do padrão da conta) viram sugestão de ajuste de
      EBITDA na Due Diligence, para o OK do consultor. */
(() => {
  const D = () => window.KT_DD;
  const nrm = t => String(t ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim();
  const MES = {jan:1, fev:2, mar:3, abr:4, mai:5, jun:6, jul:7, ago:8, set:9, out:10, nov:11, dez:12, feb:2, apr:4, may:5, aug:8, sep:9, oct:10, dec:12};
  const r2 = v => Math.round(v * 100) / 100;
  const ultimoDia = (a, m) => new Date(Date.UTC(+a, +m, 0)).toISOString().slice(0, 10);
  /* número em formato brasileiro, americano, contábil (parênteses) ou vindo do Excel */
  const num = v => { if (v == null) return null; if (typeof v === "number") return isFinite(v) ? v : null; let t = String(v).trim(); if (!t || /^[-–—]$/.test(t)) return null;
    const neg = /^\(.*\)$/.test(t) || /^[-–]/.test(t) || /-$/.test(t); t = t.replace(/[R$\s()–—%]/g, "").replace(/-/g, "");
    if (!/^[\d.,]+(e[+-]?\d+)?$/i.test(t)) return null;
    if (/^\d+(\.\d+)?e[+-]?\d+$/i.test(t)) t = String(+t); else if (/,\d{1,2}$/.test(t)) t = t.replace(/\./g, "").replace(",", "."); else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, ""); else t = t.replace(/,/g, "");
    const n = parseFloat(t); return isFinite(n) ? (neg ? -n : n) : null; };
  /* período de um texto: 31/12/2024, 12/2024, dez/24, dez-2024, 2024-12, 9M25, 1S25, 2024 → "AAAA-MM" */
  function perDe(v){
    if (v == null || v === "") return "";
    if (typeof v === "number" || /^\d{5}(\.\d+)?$/.test(String(v).trim())){ const x = +v; if (x > 30000 && x < 60000){ const d = new Date(Date.UTC(1899, 11, 30) + Math.round(x) * 864e5); return d.toISOString().slice(0, 7); } if (x >= 1990 && x <= 2100 && Number.isInteger(x)) return `${x}-12`; return ""; }
    const t = nrm(v); let m;
    if ((m = t.match(/\b(\d{1,2})[\/.\-](\d{1,2})[\/.\-]((?:19|20)\d{2})\b/))) return `${m[3]}-${String(m[2]).padStart(2, "0")}`;
    if ((m = t.match(/\b((?:19|20)\d{2})[\/.\-](\d{1,2})\b/))) return +m[2] >= 1 && +m[2] <= 12 ? `${m[1]}-${String(m[2]).padStart(2, "0")}` : "";
    if ((m = t.match(/\b(\d{1,2})[\/.\-]((?:19|20)\d{2})\b/))) return +m[1] >= 1 && +m[1] <= 12 ? `${m[2]}-${String(m[1]).padStart(2, "0")}` : "";
    if ((m = t.match(/\b(jan|fev|feb|mar|abr|apr|mai|may|jun|jul|ago|aug|set|sep|out|oct|nov|dez|dec)[a-z]*[\s\/.\-_]*((?:19|20)?\d{2})\b/))) return `${m[2].length === 2 ? "20" + m[2] : m[2]}-${String(MES[m[1]]).padStart(2, "0")}`;
    if ((m = t.match(/\b(\d{1,2})m[\s\/.\-_]*((?:19|20)?\d{2})\b/))) return `${m[2].length === 2 ? "20" + m[2] : m[2]}-${String(Math.min(12, +m[1])).padStart(2, "0")}`; /* 9M25 */
    if ((m = t.match(/\b([12])s[\s\/.\-_]*((?:19|20)?\d{2})\b/))) return `${m[2].length === 2 ? "20" + m[2] : m[2]}-${m[1] === "1" ? "06" : "12"}`; /* 1S25 */
    if ((m = t.match(/\b([1-4])t[\s\/.\-_]*((?:19|20)?\d{2})\b/))) return `${m[2].length === 2 ? "20" + m[2] : m[2]}-${String(+m[1] * 3).padStart(2, "0")}`; /* 3T25 */
    if ((m = t.match(/(?:^|[^\d])((?:19|20)\d{2})(?:[^\d]|$)/))) return `${m[1]}-12`;
    return ""; }
  const ANO_MAX = new Date().getFullYear() + 1;
  const CAB_OK = /^(classifica|codigo|cod\.?$|reduzid|tipo$|nivel$|grau$|s\/?a$|descri|conta|contas|rubrica|item|r\$|valores|em (r\$|milhares|reais)|periodo|exercicio|ano|data|saldo|balanco|balanco patrimonial|demonstra|dre|consolidado|controladora|notas?|ref|realizado|historico|acumulado|em \d|mes|competencia|base|31|30|28|29|ativo|passivo|patrimonio|resultado|fluxo|dfc|bp\b|em milhares|av\b|ah\b|%|av ?%|ah ?%|var|\d{2,4} ?[ep]\b|proj|orc|budget|ltm|nota)/;
  function perCab(v){ const t = String(v ?? "").trim(); if (!t) return "";
    if (/\d{2,4}\s*[ep]\b|\bproj|orcad|orcament|budget|estimad|previs|\bmeta\b|\bltm\b|\bav\b|\bah\b|%|var/i.test(t)) return ""; /* projeção, LTM, análise vertical ou variação */
    if (typeof v === "number" || /^\d+([.,]\d+)?$/.test(t)){ const x = +t.replace(",", ".");
      if (Number.isInteger(x) && x >= 1995 && x <= ANO_MAX) return `${x}-12`;
      if (Number.isInteger(x) && x > 34700 && x < 47900){ const d = new Date(Date.UTC(1899, 11, 30) + x * 864e5), dm = new Date(d.getTime() + 864e5); if (dm.getUTCDate() === 1) return d.toISOString().slice(0, 7); } /* data do Excel só se for o último dia do mês */
      return ""; }
    const p = perDe(t); if (!p) return ""; const y = +p.slice(0, 4); return y >= 1995 && y <= ANO_MAX ? p : ""; }
  const periodoDe = per => ({ini:`${per.slice(0, 4)}-01-01`, fim:ultimoDia(per.slice(0, 4), per.slice(5, 7))});

  /* ---------- tipos de aba ---------- */
  const ehCod = c => /^\d[\d.\-\/]*$/.test(String(c ?? "").trim()) && String(c).replace(/\D/g, "").length >= 1;
  const SUBT = /^(\(?=\)?\s*)?(total|soma|subtotal)\b|^\(=\)|^=|\blucro\b|\bpreju[ií]zo\b(?! acumulad)|resultado (bruto|operacional|liquido|antes|do exercicio|do periodo|financeiro liquido)|^ebitda|^ebit\b|^lajida|^lajir|margem|^receita (operacional )?liquida|^ativo total|^passivo total|^total do (ativo|passivo)|^ativo$|^passivo$|^passivo e patrimonio|^ativo circulante$|^ativo nao circulante$|^passivo circulante$|^passivo nao circulante$|^realizavel a longo prazo$|^exigivel a longo prazo$|^permanente$/;
  function secaoDe(t, atual){ t = nrm(t);
    if (/^ativo (nao circulante|permanente|realizavel a longo)|^realizavel a longo/.test(t)) return "1.2";
    if (/^ativo circulante|^ativo$|^ativo total/.test(t)) return "1.1";
    if (/^passivo (nao circulante|exigivel a longo)|^exigivel a longo/.test(t)) return "2.2";
    if (/^passivo circulante|^passivo$|^passivo e patrimonio|^passivo total/.test(t)) return "2.1";
    if (/^patrimonio liquido|^pl$/.test(t)) return "2.3";
    if (/^(demonstracao do resultado|dre\b|receita (operacional )?bruta|receitas? (de vendas|operaciona|brutas?)|faturamento bruto)/.test(t)) return "3";
    if (/^(fluxo de caixa|demonstracao dos fluxos|atividades operacionais)/.test(t)) return "dfc";
    return atual; }
  const tipoAba = (nome, labels) => { const t = nrm(nome + " " + labels.slice(0, 60).join(" | "));
    const dfc = (t.match(/fluxo de caixa|atividades (operacionais|de investimento|de financiamento)|caixa gerado|caixa liquido/g) || []).length;
    const bp = (t.match(/ativo circulante|passivo circulante|patrimonio liquido|imobilizado|fornecedores|clientes|contas a receber|emprestimos/g) || []).length;
    const dre = (t.match(/receita|custo|despesas?|lucro|ebitda|deducoes|resultado financeiro/g) || []).length;
    if (dfc >= 2 && dfc >= bp) return "dfc"; if (/\bdfc\b|fluxo/.test(nrm(nome))) return "dfc";
    if (bp >= 3 && bp >= dre / 2) return dre >= 4 && !/balan|bp\b|patrimon/.test(nrm(nome)) ? "misto" : "bp"; if (dre >= 3) return "dre"; return ""; };

  /* demonstração em colunas: rótulos numa coluna, um período por coluna */
  function lerDemonstracao(nome, rows, perArq){
    const R = rows.map(r => (r || []).map(c => c ?? ""));
    /* cabeçalho dos períodos: só uma linha de títulos (rótulo vazio ou "Descrição", "Conta", "R$"…), nunca uma linha de valores.
       Número só vale como período se for um ano plausível ou uma data de fim de mês do Excel; projeções (2027E, orçamento) ficam de fora */
    let hi = -1, cols = [];
    for (let i = 0; i < Math.min(30, R.length) && hi < 0; i++){ const row = R[i], c = [], txt = row.filter(v => /[a-z]/i.test(String(v)) && !perCab(v)).map(nrm);
      if (txt.some(t => !CAB_OK.test(t))) continue;
      row.forEach((v, j) => { const p = perCab(v); if (p && j > 0 && !c.some(x => x.per === p)) c.push({j, per:p, rot:String(v)}); });
      if (!c.length || c.length > 24) continue;
      if (R.slice(i + 1, i + 40).filter(r => c.some(x => num(r[x.j]) != null)).length >= 5){ hi = i; cols = c; } }
    if (hi < 0) return null;
    /* unidade da planilha: R$ mil (milhares) ou R$ milhões, pelo título ou pelo cabeçalho */
    const topo = nrm(R.slice(0, hi + 1).map(r => r.join(" ")).join(" ") + " " + nome), esc = /r\$ ?mil\b|em milhares|\(mil\)|r\$ ?000|\bmr\$|em r\$ mil/.test(topo) ? 1e3 : /r\$ ?mi\b|r\$ ?milh|em milh|\(mm\)|r\$ ?mm\b/.test(topo) ? 1e6 : 1;
    /* coluna dos rótulos: a mais à esquerda com texto na maioria das linhas */
    const corpo = R.slice(hi + 1).filter(r => r.some(v => String(v).trim()));
    let lc = 0, best = -1; for (let j = 0; j < Math.min(...cols.map(c => c.j)); j++){ const n = corpo.filter(r => /[a-z]/i.test(String(r[j] || "")) && num(r[j]) == null).length; if (n > best){ best = n; lc = j; } }
    /* colunas repetidas do mesmo período (ex.: valor e %): fica a primeira com números grandes */
    const usa = []; cols.forEach(c => { const vals = corpo.map(r => num(r[c.j])).filter(v => v != null); if (!vals.length) return; const grandes = vals.filter(v => Math.abs(v) > 1.5).length; if (grandes < vals.length * .5) return; if (usa.some(u => u.per === c.per)) return; usa.push(c); });
    if (!usa.length) return null;
    usa.sort((a, b) => a.per.localeCompare(b.per)); if (usa.length > 16) usa.splice(0, usa.length - 16); /* no máximo os 16 períodos mais recentes */
    /* coluna de código (classificação) e de tipo S/A, quando a planilha tem: ajudam a separar sintéticas de analíticas */
    const minV = Math.min(...cols.map(c => c.j)), ehCod = v => /^\d+([.\-\/]\d+)*[.\-]?$/.test(String(v ?? "").trim());
    let cc = -1, tc = -1; { let mh = 0; for (let j = 0; j < minV; j++){ if (j === lc) continue; const cs = corpo.filter(r => ehCod(r[j])).length, hs = corpo.filter(r => /^\d+([.\-]\d+)+/.test(String(r[j] ?? "").trim())).length;
        if (cs >= corpo.length * .5 && (cc < 0 || hs > mh)){ cc = j; mh = hs; }
        if (tc < 0 && corpo.filter(r => /^(s|a|t|sint[eé]tica|anal[ií]tica)$/i.test(String(r[j] ?? "").trim())).length >= corpo.length * .6) tc = j; } }
    const L = []; let sec = "", cab = true;
    corpo.forEach(r => { const bruto = String(r[lc] || ""), cr = bruto.trim().match(/^(\d+(?:[.\-]\d+)+)[.\-]?\s+(\S.*)$/); r = r.slice(); if (cr && cc < 0){ r[lc] = cr[2]; r.__cod = cr[1]; } const rot = String(r[lc] || "").trim(); r.__ind = bruto.match(/^\s*/)[0].length; if (!rot || /%|^av\b|^ah\b|analise (vertical|horizontal)|indicador/.test(nrm(rot))) { if (rot){ sec = secaoDe(rot, sec); cab = true; } return; }
      sec = secaoDe(rot, sec); const v = usa.map(c => num(r[c.j])); if (v.every(x => x == null)){ cab = true; return; } L.push({rot, sec, v:v.map(x => (x || 0) * esc), ini:cab, cod:cc > -1 ? String(r[cc] ?? "").trim().replace(/[.\-]$/, "") : r.__cod || "", tipo:tc > -1 ? String(r[tc] ?? "").trim() : "", ind:r.__ind}); cab = false; });
    if (L.length < 4) return null;
    /* subtotais: pelo nome, ou porque somam um bloco inteiro de linhas logo abaixo (cabeçalho com valor) ou logo acima (total),
       e o bloco termina num limite (outro subtotal, título de seção ou fim): evita tomar uma conta igual à soma das vizinhas por coincidência */
    const ehSub = L.map(l => SUBT.test(nrm(l.rot)));
    /* sintéticas em níveis (sintética dentro de sintética): tipo S/A, código hierárquico ou soma das contas de baixo, com conferência */
    let confS = null; try{ const S = D().sinteticas(L.map((l, i) => ({rot:l.rot, v:l.v, cod:l.cod, tipo:l.tipo, ind:l.ind, sub:ehSub[i], tot:ehSub[i] && !/^(ativo|passivo)/.test(nrm(l.rot))}))); S.sub.forEach((x, i) => { if (x) ehSub[i] = true; });
      confS = {ok:S.conf.ok, dif:S.conf.dif.map(d => ({rot:d.rot, per:usa[d.per]?.per, sint:d.sint, soma:d.soma}))}; }catch(e){}
    for (let it = 0; it < 3; it++){ let mud = false;
      L.forEach((l, i) => { if (ehSub[i]) return; let votos = 0, val = 0;
        usa.forEach((_, j) => { const x = l.v[j]; if (!x) return; val++; const tol = Math.max(1, Math.abs(x) * .0005);
          let s = 0; for (let k = i + 1, n = 0; k < L.length && n < 60; k++, n++){ if (k > i + 1 && L[k].ini) break; s += L[k].v[j]; if (n >= 1 && Math.abs(s - x) <= tol && (k + 1 === L.length || ehSub[k + 1] || L[k + 1].ini)){ votos++; return; } }
          s = 0; for (let k = i - 1, n = 0; k >= 0 && n < 60; k--, n++){ s += L[k].v[j]; if (n >= 1 && Math.abs(s - x) <= tol && (k === 0 || L[k].ini || ehSub[k - 1])){ votos++; return; } if (L[k].ini) break; } });
        if (val > 0 && votos / val > .5){ ehSub[i] = true; mud = true; } });
      if (!mud) break; }
    const folhas = L.filter((l, i) => !ehSub[i]);
    const tp = tipoAba(nome, L.map(l => l.rot));
    /* convenção de sinal da DRE: despesas negativas (mais comum) ou positivas */
    const KD = D(); const G = KD.GRUPOS;
    const desp = folhas.filter(l => (l.sec === "3" || tp === "dre") && G[KD.classifica("3", l.rot)]?.[1] === "D").flatMap(l => l.v).filter(Boolean), conv = desp.filter(v => v < 0).length >= desp.length / 2 ? "neg" : "pos";
    const porPer = {}; let k = 0;
    folhas.forEach(l => { k++;
      const ehDRE = l.sec === "3" || (tp === "dre" && !/^1|^2/.test(l.sec));
      if (l.sec === "dfc" || tp === "dfc") return;
      const pre = ehDRE ? "3" : (l.sec && /^[12]/.test(l.sec) ? l.sec : (/passiv|fornecedor|emprestim|financiament|a pagar|a recolher|obrigac|provis|capital social|reserva|lucros? acum|patrimon/.test(nrm(l.rot)) ? "2.1" : "1.1"));
      const cod = `${pre}.${k}`; let g = KD.classifica(pre === "2.3" ? "2.3" : cod, l.rot); if (pre === "2.3") g = "pl";
      const nat = G[g]?.[1];
      usa.forEach((c, j) => { const x = l.v[j]; if (!x) return; let v;
        if (ehDRE) v = nat === "R" ? -x : (conv === "neg" ? -x : x);
        else if (nat === "P" || pre.startsWith("2")) v = -x;
        else v = /^\(-\)|^\(\s*-\s*\)|\(-\)$/.test(l.rot.trim()) && x > 0 ? -x : x;
        (porPer[c.per] = porPer[c.per] || []).push([cod, l.rot, r2(v), g]); }); });
    const dfc = tp === "dfc" ? Object.fromEntries(usa.map((c, j) => [c.per, folhas.map(l => [l.rot, l.v[j]]).filter(x => x[1]).slice(0, 80)])) : null;
    const chk = {}; L.forEach((l, i) => { if (!ehSub[i]) return; const t = nrm(l.rot), k = /^ebitda|^lajida/.test(t) ? "eb" : /^receita (operacional )?liquida/.test(t) ? "rec" : /^lucro liquido|^resultado liquido|^lucro \(prejuizo\) liquido|^prejuizo liquido/.test(t) ? "ll" : /^total do ativo|^ativo total/.test(t) ? "AT" : /^receita (operacional )?bruta|^receitas? brutas?|^faturamento bruto/.test(t) ? "rb" : "";
      if (k) usa.forEach((c, j) => { (chk[c.per] = chk[c.per] || {})[k] = l.v[j]; }); });
    return {aba:nome, tipo:tp, porPer, dfc, chk, confS, periodos:usa.map(c => c.per), linhas:L.length, subtotais:ehSub.filter(Boolean).length, unidade:esc === 1e3 ? "R$ mil" : esc === 1e6 ? "R$ mi" : "R$"};
  }

  /* razão: data, histórico, débito/crédito (ou valor com D/C), conta na coluna ou no cabeçalho de cada bloco */
  function lerRazao(nome, rows){
    const R = rows.map(r => (r || []).map(c => c ?? "")); let hi = -1, ci = {};
    for (let i = 0; i < Math.min(30, R.length); i++){ const H = R[i].map(nrm), f = re => H.findIndex(h => re.test(h));
      const c = {data:f(/^data|^dt\b|^lancamento$/), hist:f(/hist|descri|complemento/), deb:f(/^debito|^debitos|^d$|^valor debito/), cred:f(/^credito|^creditos|^c$|^valor credito/), valor:f(/^valor$|^vl\b|^valor do lancamento/), dc:f(/^d\/?c$|^natureza$|^dc$/), conta:f(/^conta|^codigo|^cod\b|^classifica/), nomeConta:f(/^nome da conta|^descricao da conta|^titulo da conta/), saldo:f(/^saldo/)};
      if (c.data >= 0 && c.hist >= 0 && (c.deb >= 0 || c.cred >= 0 || c.valor >= 0)){ hi = i; ci = c; break; } }
    if (hi < 0) return null;
    const out = []; let conta = {cod:"", nome:""}, fim = "";
    R.slice(hi + 1).forEach(r => { const txt = r.map(x => String(x)).join(" ").trim(); if (!txt) return;
      const d = perDe(r[ci.data]) ? r[ci.data] : "";
      if (!d){ const m = txt.match(/(?:conta\s*:?\s*)?(\d[\d.\-]{2,})\s*[-–:]?\s*([A-Za-zÀ-ú][^|]{2,80})/i); if (m && !/total|saldo anterior|transporte/i.test(txt)){ conta = {cod:m[1].trim(), nome:m[2].trim()}; } return; }
      if (/saldo anterior|transporte/i.test(txt)) return;
      const cod = ci.conta >= 0 && String(r[ci.conta]).trim() ? String(r[ci.conta]).trim() : conta.cod, nm = ci.nomeConta >= 0 && String(r[ci.nomeConta]).trim() ? String(r[ci.nomeConta]).trim() : conta.nome;
      let v = 0; if (ci.deb >= 0 || ci.cred >= 0) v = (num(r[ci.deb]) || 0) - (num(r[ci.cred]) || 0); else { const x = num(r[ci.valor]) || 0; v = /^c/i.test(String(r[ci.dc] || "")) ? -Math.abs(x) : Math.abs(x); }
      if (!v) return; const per = perDe(r[ci.data]); if (per > fim) fim = per;
      const dd = String(r[ci.data]).trim(), dtx = /^\d{5}(\.\d+)?$/.test(dd) ? new Date(Date.UTC(1899, 11, 30) + Math.round(+dd) * 864e5).toISOString().slice(0, 10).split("-").reverse().join("/") : dd.slice(0, 10);
      out.push({cod, conta:nm, data:dtx, hist:String(r[ci.hist] || "").slice(0, 160), v, saldo:ci.saldo >= 0 ? num(r[ci.saldo]) : null}); });
    return out.length >= 5 ? {aba:nome, lanc:out, fim} : null;
  }

  /* ---------- gastos não usuais (razão ou lançamentos da ECD) ---------- */
  const NAO_USUAL = [
    [/multa|juros de mora|mora\b|autuac|auto de infracao/, "multa ou encargo por atraso"], [/indeniza|acordo (judicial|trabalhista)|reclamat|condenac|processo|acao judicial|sentenca/, "indenização, acordo ou processo"],
    [/doac|patrocin|brinde|presente|cesta de natal|confraterniz/, "doação, patrocínio ou brinde"], [/sinistro|furto|roubo|incendio|perda de estoque|quebra|baixa de (estoque|ativo|imobiliz)|perda/, "perda ou sinistro"],
    [/exercicio(s)? anterior|ajuste de periodo|competencia anterior|estorno de (exercicio|ano)/, "despesa de exercício anterior"], [/indedut|nao dedut/, "despesa indedutível"],
    [/(socio|socios|particular|pessoal do|familia|conjuge)/, "possível despesa pessoal dos sócios"], [/(assessoria|consultoria|advogad|honorarios).{0,40}(m&a|venda|transac|aquisic|due diligence|valuation|reestrutur)|reestrutura/, "custo da transação ou reestruturação"],
    [/rescis.{0,20}(diretor|gerente|executiv)|verbas rescisorias de (diretor|executivo)/, "rescisão de executivo"]];
  function gastosNaoUsuais(lanc){ /* lanc: [{cod, conta, data, hist, v}] — v com sinal (débito positivo) */
    const KD = D(), G = KD.GRUPOS, porConta = {}, itens = []; let totDesp = 0, n = 0;
    lanc.forEach(l => { const g = KD.classifica(/^[3-9]/.test(l.cod) ? l.cod : "3." + (l.cod || "9"), l.conta || l.hist); const ehDesp = G[g]?.[1] === "D" && G[g]?.[2] === "DRE" && !["ir", "da", "despFin"].includes(g);
      if (!ehDesp || l.v <= 0) return; n++; totDesp += l.v; (porConta[l.cod || l.conta] = porConta[l.cod || l.conta] || []).push(l.v); l._g = g; l._d = true; });
    const med = {}; Object.entries(porConta).forEach(([k, a]) => { const s = a.slice().sort((x, y) => x - y); med[k] = s[Math.floor(s.length / 2)]; });
    lanc.forEach(l => { if (!l._d) return; const kh = NAO_USUAL.find(([re]) => re.test(nrm(l.hist))), kc = NAO_USUAL.find(([re]) => re.test(nrm(l.conta))), kw = kh || kc, k = l.cod || l.conta, nConta = porConta[k].length;
      const fora = nConta >= 6 && l.v > med[k] * 5 && l.v > totDesp * .002 && l.v >= 20000;
      /* entra na sugestão de ajuste só o que o histórico revela dentro de conta comum: conta inteira de multas, indenizações etc. já é ajustada pelo balancete */
      if (kw && l.v >= 1000) itens.push({...l, motivo:kw[1], nr:!!kh && !kc && l._g !== "naoRec"}); else if (fora) itens.push({...l, motivo:`lançamento ${Math.round(l.v / med[k])} vezes o valor usual da conta`, nr:false}); });
    itens.sort((a, b) => b.v - a.v);
    const nr = itens.filter(i => i.nr), somaNR = nr.reduce((t, i) => t + i.v, 0);
    return {n, totDesp:r2(totDesp), itens:itens.slice(0, 40).map(i => ({data:i.data, cod:i.cod, conta:String(i.conta || "").slice(0, 80), hist:i.hist, v:r2(i.v), motivo:i.motivo, nr:i.nr})), qtd:itens.length, sugestao:{v:r2(somaNR), n:nr.length}};
  }

  /* ---------- confronto de duas versões da mesma data-base ---------- */
  function resumo(b){ try{ const K = D().calc(b), temBP = (b.contas || []).some(c => /^[12]/.test(String(c[0]))), temDRE = (b.contas || []).some(c => /^3/.test(String(c[0])));
    return {AT:temBP ? K.AT : null, PL:temBP ? K.PL : null, rec:temDRE ? K.recLiq : null, eb:temDRE ? K.ebitda : null, ll:temDRE ? K.ll : null, n:(b.contas || []).length}; }catch(e){ return {n:(b.contas || []).length}; } }
  const ROT = {AT:"Ativo total", PL:"Patrimônio líquido", rec:"Receita líquida", eb:"EBITDA", ll:"Lucro líquido"};
  function compara(a, b){ const A = resumo(a), B = resumo(b), itens = [];
    Object.keys(ROT).forEach(k => { if (A[k] == null || B[k] == null || (!A[k] && !B[k])) return; const dif = B[k] - A[k], rel = Math.abs(dif) / Math.max(1, Math.abs(A[k]));
      if (Math.abs(dif) > 1000 && rel > .005) itens.push({k, rot:ROT[k], a:A[k], b:B[k], dif}); });
    return {diverge:itens.length > 0, itens, A, B}; }
  const txtDif = c => c.itens.map(i => `${i.rot}: ${D().mi(i.a)} × ${D().mi(i.b)}`).join("; ");
  /* versões guardadas para escolha: dd.demos[per][chave] com conflito */
  function conflitos(s){ const out = []; Object.entries(s?.dd?.demos || {}).forEach(([per, o]) => Object.entries(o || {}).forEach(([k, x]) => { if (x?.conflito && x.contas?.length && s.dd?.bal?.[per]) out.push({per, k, x}); })); return out.sort((a, b) => a.per.localeCompare(b.per)); }
  function divergencias(s, per){ const o = s?.dd?.demos?.[per] || {}, b = s?.dd?.bal?.[per], out = []; if (!b) return out;
    Object.entries(o).forEach(([k, x]) => { if (!x?.contas?.length) return; const c = compara(b, {contas:x.contas, meses:x.meses || b.meses}); if (c.diverge) out.push({k, arquivo:x.arquivo || k, c, pendente:!!x.conflito}); });
    const rz = s?.dd?.razao?.[per]; if (rz?.diverg?.length) out.push({k:"razao", arquivo:rz.arquivo, razao:rz.diverg});
    return out; }

  /* ---------- tela: escolher a base de análise ---------- */
  function escolher(supId){
    const s = supById(supId); if (!s) return; const L = conflitos(s), mi = D().mi, dBRx = d => String(d || "").split("-").reverse().join("/");
    const lin = (r, ref) => Object.keys(ROT).filter(k => r[k] != null).map(k => `<tr><td>${ROT[k]}</td><td class="dd-num">${mi(r[k])}</td>${ref ? `<td class="dd-num" style="color:${ref[k] != null && Math.abs((r[k] - ref[k]) / Math.max(1, Math.abs(ref[k]))) > .005 ? "var(--bad)" : "inherit"}">${ref[k] != null ? mi(r[k] - ref[k]) : "—"}</td>` : ""}</tr>`).join("");
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">Base de análise</div><h2>${esc(s.nome)}</h2></div><button type="button" class="x" data-x aria-label="Fechar">×</button></div>
      <div class="sheet-b" style="display:flex;flex-direction:column;gap:12px">
        <p class="sub" style="margin:0">Há mais de uma versão para a mesma data-base, com números diferentes. Escolha qual vale para a Due Diligence, as análises e o valuation; a outra fica guardada para conferência (nada é apagado).</p>
        ${L.length ? L.map((c, i) => { const atual = s.dd.bal[c.per], RA = resumo(atual), RB = resumo({contas:c.x.contas, meses:c.x.meses || atual.meses});
          return `<div class="card" style="display:flex;flex-direction:column;gap:8px"><b>Data-base ${dBRx(atual.dataBase || c.per)}</b>
            <div class="tbl"><table><thead><tr><th>Em uso: ${esc((atual.arquivos || []).join(", ") || atual.origem || "balancete")} (${RA.n} contas)</th><th class="dd-num">Valor</th></tr></thead><tbody>${lin(RA)}</tbody></table></div>
            <div class="tbl"><table><thead><tr><th>Alternativa: ${esc(c.x.arquivo || c.k)}${c.x.aba ? " · aba " + esc(c.x.aba) : ""} (${RB.n} contas)</th><th class="dd-num">Valor</th><th class="dd-num">Diferença</th></tr></thead><tbody>${lin(RB, RA)}</tbody></table></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm" data-bk="${i}">Manter a versão em uso</button><button type="button" class="btn sm primary" data-bu="${i}">Usar a alternativa</button></div></div>`; }).join("") : `<div class="empty">Nenhuma data-base com versões divergentes pendentes.</div>`}
      </div>`);
    $$("#layer [data-x]").forEach(b => b.onclick = close);
    const reg = () => ({em:nowISO(), por:Store.me?.email || ""});
    $$("#layer [data-bk]").forEach(b => b.onclick = async () => { const c = L[+b.dataset.bk]; b.disabled = true;
      await save(Store.update("suppliers", s.id, {dd:{demos:{[c.per]:{[c.k]:{conflito:false, resolvido:{...reg(), escolha:"versão em uso"}}}}}})); toast("Mantida a versão em uso"); close(); escolher(s.id); });
    $$("#layer [data-bu]").forEach(b => b.onclick = async () => { const c = L[+b.dataset.bu], atual = s.dd.bal[c.per]; b.disabled = true;
      const novo = {dataBase:atual.dataBase || periodoDe(c.per).fim, meses:c.x.meses || atual.meses, contas:c.x.contas, importadoEm:nowISO(), por:Store.me?.email || "", origem:c.k === "balancete" ? "dd" : "demonstracoes", arquivos:[c.x.arquivo || c.k], escolhidoPor:Store.me?.email || ""};
      await save(Store.update("suppliers", s.id, {dd:{bal:{[c.per]:novo}, demos:{[c.per]:{[c.k]:{contas:atual.contas, meses:atual.meses, arquivo:(atual.arquivos || []).join(", ") || atual.origem || "versão anterior", conflito:false, resolvido:{...reg(), escolha:"alternativa"}, em:nowISO()}}}}}));
      toast("Base de análise trocada: as análises usam a versão escolhida"); close(); escolher(s.id); });
  }

  /* ---------- leitura da planilha inteira ---------- */
  async function analisar(f){
    if (!/\.(xlsx|xlsm)$/i.test(f.name) || !window.KT_DDWB?.planilhas) return null;
    const P = await KT_DDWB.planilhas(await f.arrayBuffer()), nomes = Object.keys(P); const perArq = perDe(f.name);
    /* workbook da Due Diligence gerado pelo KinseyTec: volta pela Due Diligence > Importar workbook, não por aqui */
    if (nomes.includes("Instruções") && nomes.includes("Ajustes") && /workbook de due diligence|kinseytec/i.test(JSON.stringify(P["Instruções"] || []).slice(0, 3000))) return null;
    const bal = [], dem = [], abas = {}, razoes = []; let dfc = {};
    for (const nome of nomes){ const rows = (P[nome] || []).filter(Boolean); if (rows.length < 4){ abas[nome] = "vazia"; continue; }
      const rz = lerRazao(nome, rows); if (rz){ razoes.push(rz); abas[nome] = `razão (${rz.lanc.length} lançamentos)`; continue; }
      const codLinhas = rows.filter(r => (r || []).slice(0, 3).some((c, j) => /^\d+([.\-]\d+)+$|^\d{1,7}$/.test(String(c ?? "").trim()) && /[a-z]{3}/i.test(String((r || [])[j + 1] ?? "")))).length; /* código de conta seguido da descrição (não valores nem números de nota) */
      if (codLinhas >= 8){ try{ const contas = D().lerTabela(rows); if (contas.length >= 5){ const per = perDe(nome) || perDe((rows.slice(0, 6).map(r => (r || []).join(" ")).join(" "))) || perArq;
          if (per){ bal.push({per, contas, aba:nome}); abas[nome] = `balancete ${per.split("-").reverse().join("/")} (${contas.length} contas)`; continue; } } }catch(e){} }
      const d = lerDemonstracao(nome, rows, perArq); if (d){ if (d.dfc){ dfc = {...dfc, ...d.dfc}; abas[nome] = `fluxo de caixa (${d.periodos.length} período(s), guardado como referência)`; continue; }
        if (Object.keys(d.porPer).length){ dem.push(d); abas[nome] = `${d.tipo === "dre" ? "DRE" : d.tipo === "bp" ? "balanço" : "demonstrações"} em colunas · ${d.periodos.length} período(s), ${d.subtotais} conta(s) sintética(s)/subtotal(is) fora da soma${d.confS?.ok ? `, ${d.confS.ok} conferida(s) com a soma das analíticas` : ""}${d.unidade !== "R$" ? `, valores em ${d.unidade} convertidos` : ""}`; continue; } }
      abas[nome] = "sem contas reconhecidas (ignorada)"; }
    /* junta balanço e DRE do mesmo período (abas diferentes) */
    const porPer = {}; dem.forEach(d => Object.entries(d.porPer).forEach(([per, contas]) => { const o = porPer[per] = porPer[per] || {contas:[], abas:[], chk:{}}; Object.assign(o.chk, d.chk?.[per] || {});
      const secs = new Set(contas.map(c => String(c[0])[0])); o.contas = [...o.contas.filter(c => !secs.has(String(c[0])[0])), ...contas]; o.abas.push(d.aba); }));
    const multi = [], alertas = [], conf = [];
    dem.forEach(d => (d.confS?.dif || []).slice(0, 6).forEach(x => alertas.push(`${x.per ? x.per.split("-").reverse().join("/") + ": " : ""}conta sintética "${x.rot}" (${D().mi(x.sint)}) não bate com a soma das analíticas abaixo dela (${D().mi(x.soma)}): confira se falta conta no arquivo`)));
    bal.sort((a, b) => a.per.localeCompare(b.per)).forEach(b => multi.push({periodo:periodoDe(b.per), contas:b.contas, tipo:"balancete", fonte:`aba ${b.aba}`, aba:b.aba}));
    Object.entries(porPer).sort((a, b) => a[0].localeCompare(b[0])).forEach(([per, o]) => { const contas = o.contas.slice(), dre = contas.filter(c => /^3/.test(c[0]));
      if (dre.length && contas.some(c => /^[12]/.test(c[0]))){ const r0 = -dre.reduce((x, c) => x + c[2], 0); if (Math.abs(r0) > .01) contas.push(["2.99", "(−) Resultado do período já incluído no patrimônio líquido do balanço encerrado", r2(r0), "pl"]); }
      multi.push({periodo:periodoDe(per), contas, tipo:"balanco", fonte:`aba ${o.abas.join(" + ")}`, aba:o.abas.join(" + ")});
      /* conferência: o que o sistema calculou × os totais escritos na planilha */
      try{ const K = D().calc({contas, meses:+per.slice(5, 7) || 12}), f = 12 / (+per.slice(5, 7) || 12), cmp = [["rb", "Receita bruta", K.recBruta / f], ["eb", "EBITDA", K.ebitda / f], ["rec", "Receita líquida", K.recLiq / f], ["ll", "Lucro líquido", K.ll / f], ["AT", "Ativo total", K.AT]];
        cmp.forEach(([k, rot, v]) => { const x = o.chk[k]; if (x == null || !isFinite(v)) return; if (Math.abs(x - v) > Math.max(1000, Math.abs(x) * .01)) alertas.push(`${per.split("-").reverse().join("/")}: ${rot} da planilha ${D().mi(x)} × calculado ${D().mi(v)} (confira a classificação das contas)`); else conf.push(per); }); }catch(e){} });
    const lanc = razoes.flatMap(r => r.lanc), razao = lanc.length ? {abas:razoes.map(r => r.aba), fim:razoes.map(r => r.fim).sort().pop() || perArq, analise:gastosNaoUsuais(lanc), saldos:saldosRazao(lanc)} : null;
    if (!multi.length && !razao) return null;
    return {multi, abas, dfc, razao, nAbas:nomes.length, alertas, conferidos:[...new Set(conf)]};
  }
  /* saldo do razão por conta (movimento do período ou último saldo informado) */
  function saldosRazao(lanc){ const o = {}; lanc.forEach(l => { if (!l.cod) return; const x = o[l.cod] = o[l.cod] || {conta:l.conta, mov:0, saldo:null}; x.mov += l.v; if (l.saldo != null) x.saldo = l.saldo; }); return o; }
  function confrontaRazao(b, saldos){ const out = []; if (!b?.contas?.length || !saldos) return out; const porCod = {}; b.contas.forEach(c => { const k = String(c[0]).split(".").pop(); porCod[String(c[0])] = c; porCod[k] = porCod[k] || c; });
    Object.entries(saldos).forEach(([cod, x]) => { const c = porCod[cod] || porCod[String(cod).replace(/\D/g, "")]; if (!c) return; const doRazao = /^3/.test(String(c[0])) ? x.mov : (x.saldo != null ? x.saldo : null); if (doRazao == null) return;
      const dif = Math.abs(Math.abs(doRazao) - Math.abs(c[2])); if (dif > Math.max(100, Math.abs(c[2]) * .005)) out.push({cod, conta:x.conta || c[1], razao:r2(doRazao), balancete:c[2], dif:r2(dif)}); });
    return out.sort((a, b) => b.dif - a.dif).slice(0, 40); }

  window.KT_BEV = {perCab, ANO_MAX, NAO_USUAL, analisar, perDe, lerDemonstracao, lerRazao, gastosNaoUsuais, compara, resumo, txtDif, conflitos, divergencias, escolher, confrontaRazao, saldosRazao, num};
})();
