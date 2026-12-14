/* ================= KINSEY CAPITAL · UNIDADE DE EXIBIÇÃO DOS VALORES =================
   O sistema guarda tudo em R$ e mostra:
   - telas (Órbita, dossiê, quadros das Análises financeiras e do Valuation): R$ milhões (R$ mi), para leitura;
   - tabelas de análise, com a unidade no cabeçalho, e conferências conta a conta: R$ mil;
   - relatórios (PDF e PowerPoint): R$ mil ou R$ (reais), à escolha do consultor ("Relatórios em"), guardada neste aparelho;
   - planilhas Excel: seguem a própria base (modelagem em R$ mi, workbook da Due Diligence em R$ mil).
   Os formatadores de valores (KT_DD.mi e os das análises) passam por aqui. */
window.KT_UN = (() => {
  let modo = "tela"; /* tela: valores de leitura em R$ mi; tabelas de análise (unidade no cabeçalho) em R$ mil */
  const set = m => { const a = modo; modo = m; return a; };
  /* executa fn numa unidade e volta à anterior (também quando fn devolve uma promessa) */
  const com = (m, fn) => { const a = set(m); let r; try{ r = fn(); }catch(e){ set(a); throw e; }
    if (r && typeof r.then === "function") return r.finally(() => set(a)); set(a); return r; };
  const f = (v, d) => (typeof fmt === "function" ? fmt(v, d) : (+v).toLocaleString("pt-BR", {minimumFractionDigits:d, maximumFractionDigits:d}));
  function moeda(v, d){
    if (v == null || v === "" || !isFinite(v)) return "—";
    const x = +v, neg = x < 0 ? "−" : "", a = Math.abs(x);
    if (modo === "mi" || modo === "tela") return `${neg}R$ ${f(a / 1e6, d ?? (a >= 1e8 ? 0 : a >= 1e7 ? 1 : a >= 1e5 ? 2 : a > 0 ? 3 : 0))} mi`;
    if (modo === "reais") return `${neg}R$ ${f(a, 0)}`;
    return `${neg}R$ ${f(a / 1e3, a > 0 && a < 1e4 ? 1 : 0)} mil`;
  }
  /* número sem o "R$", para tabelas com a unidade no cabeçalho */
  const num = (v, d) => v == null || v === "" || !isFinite(v) ? "-" : modo === "mi" ? f(v / 1e6, d ?? 2) : modo === "reais" ? f(v, 0) : f(v / 1e3, 0);
  const rot = () => modo === "mi" ? "R$ mi" : modo === "reais" ? "R$" : "R$ mil";
  const nome = () => modo === "mi" ? "R$ milhões" : modo === "reais" ? "reais (R$)" : "R$ mil (milhares de reais)";
  const div = () => modo === "mi" ? 1e6 : modo === "reais" ? 1 : 1e3;
  const prefRel = () => { try{ return localStorage.getItem("kt-un-rel") === "reais" ? "reais" : "mil"; }catch(e){ return "mil"; } };
  const setPrefRel = v => { try{ localStorage.setItem("kt-un-rel", v === "reais" ? "reais" : "mil"); }catch(e){} };
  return {get modo(){ return modo; }, set, com, moeda, num, rot, nome, div, prefRel, setPrefRel};
})();
