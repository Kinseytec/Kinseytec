/* ================= KINSEY CAPITAL · CONFERÊNCIA DE UNIDADES ENTRE PERÍODOS =================
   O sistema guarda os balancetes sempre em R$ e mostra em R$ mi (ou R$ mil nos workbooks). Quando um documento chega em
   R$ mil (ou R$ mi) sem dizer a unidade, o período fica mil vezes menor que os demais e contamina as análises e o
   valuation. Esta conferência compara o tamanho de cada período (soma dos saldos absolutos) com a mediana dos outros:
   o período ~1.000 (ou ~1.000.000) vezes menor é convertido para R$, com registro na Due Diligence ("alertas de leitura").
   Roda depois de cada importação de documentos, da leitura do workbook e da análise automática. */
if (window.KT_DD) (() => {
  const D = KT_DD;
  const tam = b => (b?.contas || []).reduce((t, c) => t + Math.abs(+c[2] || 0), 0);
  const med = L => { const a = L.slice().sort((x, y) => x - y), m = a.length >> 1; return a.length ? (a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2) : 0; };
  function verificar(s){
    const B = s?.dd?.bal || {}, P = Object.keys(B).filter(p => B[p]?.contas?.length), T = Object.fromEntries(P.map(p => [p, tam(B[p])])), out = [];
    if (P.length < 2) return out;
    P.forEach(p => { const outros = P.filter(q => q !== p).map(q => T[q]).filter(v => v > 0); if (!outros.length || !(T[p] > 0)) return;
      const r = med(outros) / T[p];
      if (r > 300 && r < 3000) out.push({per:p, fator:1e3, de:"R$ mil", r});
      else if (r > 3e5 && r < 3e6) out.push({per:p, fator:1e6, de:"R$ mi", r}); });
    /* só corrige a minoria: se metade ou mais dos períodos parecem "pequenos", a referência é ambígua e o consultor decide */
    const minoria = out.length < P.length && (P.length === 2 || out.length * 2 < P.length);
    return minoria ? out : out.map(x => ({...x, ambiguo:true}));
  }
  let rodando = false;
  async function corrigir(s){
    if (rodando || !s) return []; rodando = true;
    try{ const s0 = supById(s.id) || s, V = verificar(s0), ok = V.filter(x => !x.ambiguo); if (!V.length) return [];
      const B = s0.dd.bal, up = {}, itens = [];
      ok.forEach(x => { const b = B[x.per]; up[x.per] = {...b, contas:b.contas.map(c => [c[0], c[1], Math.round((+c[2] || 0) * x.fator * 100) / 100, c[3]]), unidade:{convertido:x.de, fator:x.fator, em:nowISO()}};
        itens.push(`${x.per.split("-").reverse().join("/")}: valores lidos em ${x.de} e convertidos para R$ (o período estava cerca de ${x.fator === 1e3 ? "mil" : "um milhão de"} vezes menor que os demais)`); });
      V.filter(x => x.ambiguo).forEach(x => itens.push(`${x.per.split("-").reverse().join("/")}: tamanho muito diferente dos demais períodos (unidade a conferir: R$ ou ${x.de})`));
      if (Object.keys(up).length) await save(Store.update("suppliers", s0.id, {dd:{bal:up}}));
      const ja = Object.values(s0.dd?.alertasLeitura || {}).some(a => a?.arquivo === "Conferência de unidades entre períodos" && JSON.stringify(a.itens) === JSON.stringify(itens));
      if (itens.length && !ja) await save(Store.update("suppliers", s0.id, {dd:{alertasLeitura:{["u" + Date.now()]:{arquivo:"Conferência de unidades entre períodos", em:nowISO(), itens}}}}));
      if (ok.length) toast(`${ok.length} período(s) convertido(s) de R$ mil para R$`);
      return ok;
    }catch(e){ console.warn("conferência de unidades", e); return []; } finally { rodando = false; }
  }
  /* depois de cada importação de documentos */
  if (window.KT_DOCS?.aplicar){ const _ap = KT_DOCS.aplicar; KT_DOCS.aplicar = async function(s){ const r = await _ap.apply(this, arguments); try{ await corrigir(supById(s.id) || s); }catch(e){} return r; }; }
  window.KT_UNID = {verificar, corrigir};
})();
