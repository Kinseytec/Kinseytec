/* ================= KINSEY CAPITAL · CONFERÊNCIA DE UNIDADES (R$ × R$ MIL × R$ MI) =================
   O sistema guarda os valores sempre em R$ e mostra em R$ mil. Quando um documento chega em R$ mil (ou R$ mi) sem dizer
   a unidade (ex.: BEV com balanços em milhares e balancetes analíticos em reais), os números ficam mil vezes menores e
   contaminam as análises e o valuation; pior quando o balanço de um documento e a DRE de outro entram no mesmo período.
   A conferência olha cada parte de cada período em separado (balanço e DRE):
   1. referência: balancetes analíticos (muitas contas, valores com centavos) e o ECD são sempre em R$;
      sem eles, vale a mediana dos demais períodos (só a minoria é corrigida);
   2. a parte ~1.000 (ou ~1.000.000) vezes menor que a referência é convertida para R$;
   3. dentro do mesmo período, receita e ativo total com proporção impossível (mil vezes) indicam mistura: a parte
      menor é convertida quando o período juntou mais de um documento;
   4. versões guardadas para conferência (sininho) são ajustadas à mesma unidade antes de comparar.
   Tudo fica registrado na Due Diligence ("alertas de leitura"), com o fator e a parte convertida, e pode ser desfeito.
   Roda depois de cada importação, da análise automática e ao abrir a empresa (corrige bases já importadas). */
if (window.KT_DD) (() => {
  const D = KT_DD;
  const C = b => (b?.contas || []).filter(c => c && c[0] != null);
  const ehBP = c => /^[12]/.test(String(c[0])) && String(c[0]) !== "2.99", ehDRE = c => /^3/.test(String(c[0])) || String(c[0]) === "2.99";
  const med = L => { const a = L.slice().sort((x, y) => x - y), m = a.length >> 1; return a.length ? (a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2) : 0; };
  const somaAbs = L => L.reduce((t, c) => t + Math.abs(+c[2] || 0), 0);
  /* tamanho de cada parte: ativo total (balanço) e receita líquida anualizada (DRE); sem classificação, a soma dos saldos */
  function partes(b){
    const bp = C(b).filter(ehBP), dre = C(b).filter(c => /^3/.test(String(c[0]))), f = 12 / (+b?.meses || 12), o = {};
    if (bp.length){ let at = 0; try{ at = Math.abs(D.calc({contas:bp, meses:b.meses}).AT || 0); }catch(e){} o.bp = at > 0 ? at : somaAbs(bp) / 2; }
    if (dre.length){ let rl = 0; try{ rl = Math.abs(D.calc({contas:dre, meses:b.meses}).recLiq || 0); }catch(e){} o.dre = rl > 0 ? rl : somaAbs(dre) * f / 3; }
    return o; }
  /* parte confiável em R$: muitas contas e valores com centavos (balancete analítico, ECD) */
  /* regra da casa: balancete analítico emitido pelo sistema contábil está sempre em reais; os documentos da diligência (balanços, DRE, planilhas) costumam vir em R$ mil */
  const analiticoReais = b => !!b && ["dd", "diligencia"].includes(b.origem) && C(b).length >= 20;
  function confiavel(b, k){
    if (b?.unidade?.convertido) return false;
    if (analiticoReais(b)) return C(b).filter(k === "bp" ? ehBP : c => /^3/.test(String(c[0]))).filter(c => +c[2]).length >= 8;
    const L = C(b).filter(k === "bp" ? ehBP : c => /^3/.test(String(c[0]))).filter(c => +c[2]), cent = L.filter(c => Math.abs(+c[2] * 100 - Math.round(+c[2]) * 100) >= 1).length;
    return L.length >= 8 && (cent / L.length >= .3 || (b.origem === "dd" && L.length >= 40 && /ecd|sped/i.test((b.arquivos || []).join(" "))));
  }
  const faixa = r => r > 150 && r < 8000 ? 1e3 : r > 1.5e5 && r < 8e6 ? 1e6 : 0;
  const ROT = {bp:"balanço", dre:"DRE"}, NOME = f => f === 1e3 ? "R$ mil" : "R$ mi";
  function verificar(s){
    const B = s?.dd?.bal || {}, P = Object.keys(B).filter(p => B[p]?.contas?.length).sort(), T = {}, out = [], fixo = p => !!B[p]?.unidade?.manter;
    P.forEach(p => T[p] = partes(B[p]));
    const ja = new Set();
    ["bp", "dre"].forEach(k => {
      const L = P.filter(p => T[p][k] > 0); if (L.length < 2) return;
      const conf = L.filter(p => confiavel(B[p], k));
      const cand = [];
      L.filter(p => !fixo(p)).forEach(p => { const ref = conf.filter(q => q !== p).map(q => T[q][k]), outros = ref.length ? ref : L.filter(q => q !== p).map(q => T[q][k]);
        const fat = faixa(med(outros) / T[p][k]); if (fat) cand.push({per:p, parte:k, fator:fat, de:NOME(fat), ref:ref.length ? "balancetes analíticos em R$" : "demais períodos", trava:ref.length && confiavel(B[p], k)}); });
      /* sem referência confiável, só a minoria é corrigida (com dois períodos, o menor) */
      if (!conf.length){ /* reais é a maior unidade: valem como referência os períodos de maior grandeza; os mil (ou um milhão de) vezes menores são convertidos */
        const mx = Math.max(...L.map(p => T[p][k])), topo = L.filter(p => mx / T[p][k] < 150), ref = med(topo.map(p => T[p][k])); cand.length = 0;
        L.filter(p => !fixo(p) && !topo.includes(p)).forEach(p => { const fat = faixa(ref / T[p][k]); if (fat) cand.push({per:p, parte:k, fator:fat, de:NOME(fat), ref:"períodos de maior grandeza (em R$)"}); }); }
      cand.forEach(x => { const amb = !!x.trava; out.push(amb ? {...x, ambiguo:true} : x); if (!amb) ja.add(x.per + k); });
    });
    /* mistura dentro do período: receita × ativo total com proporção de mil vezes */
    P.forEach(p => { const t = T[p], b = B[p]; if (fixo(p) || !(t.bp > 0 && t.dre > 0) || ja.has(p + "bp") || ja.has(p + "dre")) return;
      const r = t.dre / t.bp, fat = faixa(1 / r) ? faixa(1 / r) : faixa(r), menor = r < 1 ? "dre" : "bp";
      if (!fat || (r >= 1 / 150 && r <= 150)) return;
      const varios = (b.arquivos || []).length >= 2 || Object.keys(s.dd?.demos?.[p] || {}).length > 0;
      out.push({per:p, parte:menor, fator:fat, de:NOME(fat), ref:"proporção entre receita e ativo do mesmo período", }); });
    return out;
  }
  const escala = (contas, parte, fat) => contas.map(c => (parte === "tudo" || (parte === "bp" ? ehBP(c) : ehDRE(c))) ? [c[0], c[1], Math.round((+c[2] || 0) * fat * 100) / 100, c[3]] : c);
  /* versões guardadas (sininho): mesma unidade do período em uso antes de comparar */
  function alinharDemos(s, B){
    const up = {}, itens = [];
    Object.entries(s?.dd?.demos || {}).forEach(([per, o]) => { const b = B[per]; if (!b?.contas?.length) return; const tb = partes(b);
      Object.entries(o || {}).forEach(([k, x]) => { if (!x?.contas?.length || x.unidade?.convertido) return; const tx = partes({contas:x.contas, meses:x.meses || b.meses});
        let contas = x.contas, conv = [];
        ["bp", "dre"].forEach(pt => { if (!(tb[pt] > 0 && tx[pt] > 0)) return; const fat = faixa(tb[pt] / tx[pt]); if (fat){ contas = escala(contas, pt, fat); conv.push(`${ROT[pt]} ${NOME(fat)}`); } });
        if (!conv.length) return;
        const cmp = window.KT_BEV ? KT_BEV.compara(b, {contas, meses:x.meses || b.meses}) : null;
        (up[per] = up[per] || {})[k] = {contas, unidade:{convertido:conv.join(", "), em:nowISO()}, ...(cmp && !cmp.diverge ? {conflito:false} : {})};
        itens.push(`${per.split("-").reverse().join("/")}: versão guardada (${x.arquivo || k}) em ${conv.join(" e ")}, convertida para R$${cmp && !cmp.diverge ? "; agora confere com a versão em uso" : ""}`); }); });
    return {up, itens};
  }
  let rodando = false;
  async function corrigir(s){
    if (rodando || !s) return []; rodando = true;
    try{ let s0 = supById(s.id) || s; const itens = [];
      /* balancete analítico convertido por engano em versões anteriores volta para reais (ele é a referência) */
      { const B0 = s0.dd?.bal || {}, volta = {}; Object.entries(B0).forEach(([per, b]) => { const h = b?.unidade?.hist || (b?.unidade?.fator ? [{parte:b.unidade.parte || "tudo", fator:b.unidade.fator}] : []); if (!analiticoReais(b) || !b.unidade?.convertido || !h.length) return;
          let contas = b.contas; h.slice().reverse().forEach(u => { contas = escala(contas, u.parte, 1 / u.fator); }); volta[per] = {...b, contas, unidade:{convertido:null, fator:null, hist:[], reais:true, em:nowISO()}};
          itens.push(`${per.split("-").reverse().join("/")}: balancete analítico mantido em reais (a conversão anterior de ${b.unidade.convertido} foi desfeita: balancete analítico está sempre em reais)`); });
        if (Object.keys(volta).length){ await save(Store.update("suppliers", s0.id, {dd:{bal:volta}})); s0 = supById(s.id) || {...s0, dd:{...s0.dd, bal:{...B0, ...volta}}}; } }
      const V = verificar(s0), ok = V.filter(x => !x.ambiguo); const B = s0.dd?.bal || {};
      const up = {};
      ok.forEach(x => { const b = up[x.per] || B[x.per], parte = x.parte;
        const hist = [...(b.unidade?.hist || []), {parte, fator:x.fator, em:nowISO()}];
        up[x.per] = {...b, contas:escala(b.contas, parte, x.fator), unidade:{convertido:x.de, fator:x.fator, parte, em:nowISO(), hist}};
        itens.push(`${x.per.split("-").reverse().join("/")}: ${ROT[parte]} lido em ${x.de} e convertido para R$ (referência: ${x.ref})`); });
      V.filter(x => x.ambiguo).forEach(x => itens.push(`${x.per.split("-").reverse().join("/")}: ${ROT[x.parte]} com tamanho cerca de ${x.fator === 1e3 ? "mil" : "um milhão de"} vezes diferente (${x.ref}); confira a unidade (R$ ou ${x.de})`));
      const Bn = {...B, ...up}, dm = alinharDemos(s0, Bn); itens.push(...dm.itens);
      Object.entries(s0.dd?.demos || {}).forEach(([per, o]) => Object.entries(o || {}).forEach(([k, x]) => { const novo = dm.up[per]?.[k]; if (!x?.contas?.length || !(novo ? novo.conflito !== false : x.conflito)) return;
        (dm.up[per] = dm.up[per] || {})[k] = {...(novo || {}), conflito:false, resolvido:{auto:true, em:nowISO(), escolha:"versão em uso"}};
        itens.push(`${per.split("-").reverse().join("/")}: duas versões com números diferentes; o sistema manteve a versão em uso (${analiticoReais(Bn[per]) ? "balancete analítico" : "documento mais completo"}) e guardou a outra (${x.arquivo || k}) para a segunda prova`); }));
      if (!itens.length) return [];
      const patch = {}; if (Object.keys(up).length) patch.bal = up; if (Object.keys(dm.up).length) patch.demos = dm.up;
      if (Object.keys(patch).length) await save(Store.update("suppliers", s0.id, {dd:patch}));
      const jaReg = Object.values(s0.dd?.alertasLeitura || {}).some(a => a?.arquivo === "Conferência de unidades" && JSON.stringify(a.itens) === JSON.stringify(itens));
      if (!jaReg) await save(Store.update("suppliers", s0.id, {dd:{alertasLeitura:{["u" + Date.now()]:{arquivo:"Conferência de unidades", em:nowISO(), itens}}}}));
      /* sem aviso na tela: fica registrado nos alertas de leitura */
      return ok;
    }catch(e){ console.warn("conferência de unidades", e); return []; } finally { rodando = false; }
  }
  /* desfaz a última conversão de um período */
  async function desfazer(s, per){
    const b = (supById(s.id) || s).dd?.bal?.[per], h = b?.unidade?.hist || (b?.unidade?.fator ? [{parte:b.unidade.parte || "tudo", fator:b.unidade.fator}] : []); if (!h.length) return false;
    const u = h[h.length - 1], resto = h.slice(0, -1);
    await save(Store.update("suppliers", s.id, {dd:{bal:{[per]:{...b, contas:escala(b.contas, u.parte, 1 / u.fator), unidade:resto.length ? {...b.unidade, hist:resto} : {convertido:null, desfeito:nowISO(), manter:true}}}}}));
    return true;
  }
  /* depois de cada importação de documentos */
  if (window.KT_DOCS?.aplicar){ const _ap = KT_DOCS.aplicar; KT_DOCS.aplicar = async function(s){ const r = await _ap.apply(this, arguments); try{ await corrigir(supById(s.id) || s); }catch(e){} return r; }; }
  /* ao abrir a empresa nas análises: corrige bases já importadas (uma vez por versão dos dados) */
  const vistos = new Map(), assin = s => Object.entries(s?.dd?.bal || {}).map(([p, b]) => p + ":" + (b?.contas?.length || 0) + ":" + (b?.importadoEm || "") + ":" + (b?.unidade?.em || "")).sort().join("|");
  function agendar(s){ if (!s?.id || !s.dd?.bal) return; const a = assin(s); if (vistos.get(s.id) === a) return; vistos.set(s.id, a);
    setTimeout(() => { const s1 = supById(s.id); if (!s1) return; const V = verificar(s1); if (V.some(x => !x.ambiguo) || Object.values(s1.dd?.demos || {}).some(o => Object.values(o || {}).some(x => x?.conflito && x.contas?.length)) || Object.values(s1.dd?.bal || {}).some(b => analiticoReais(b) && b.unidade?.convertido) || alinharDemos(s1, s1.dd?.bal || {}).itens.length) corrigir(s1).then(() => { const s2 = supById(s.id); if (s2) vistos.set(s.id, assin(s2)); }); }, 300); }
  if (typeof D.alvoSel === "function"){ const _as = D.alvoSel; D.alvoSel = function(){ const s = _as.apply(this, arguments); try{ agendar(s); }catch(e){} return s; }; }
  window.KT_UNID = {verificar, corrigir, desfazer, partes, agendar};
})();
