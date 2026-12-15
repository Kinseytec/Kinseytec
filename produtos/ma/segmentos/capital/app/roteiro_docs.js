/* ================= KINSEY CAPITAL · ROTEIRO DE DOCUMENTOS (O QUE IMPORTAR) =================
   Para o assistente e para novos negócios: lista, por empresa, os documentos que o sistema precisa, o que já entrou e
   o que cada um libera (análises, valuation, diligência, jurídico, ativos e PPA). Só lê o que já está na base;
   aparece no quadro da análise automática (Base inicial e dossiê) e no "Valuation explicado". */
if (window.KT_DD) (() => {
  const D = KT_DD, esc2 = t => typeof esc === "function" ? esc(t) : String(t == null ? "" : t);
  function itens(s){
    s = supById(s.id) || s; const E = (S.evidences || []).filter(e => e.supplierId === s.id), tem = re => E.some(e => re.test(`${e.tipoDoc || ""} ${e.tipo || ""} ${e.nome || ""}`.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")));
    const B = window.KT_BBAL ? KT_BBAL.base(s) : {A:[], F:[]}, nA = B.A.length, nF = B.F.length, bens = (S.ativos || []).filter(a => a.alvoId === s.id), cib = bens.filter(a => a.origem === "cib").length, lau = bens.filter(a => a.laudo).length;
    const seg = s.perfil?.segmento || s.segmento, raz = Object.keys(s.dd?.razao || {}).length, L = [];
    const p = (k, nome, ok, st, libera, como) => L.push({k, nome, ok:!!ok, st, libera, como});
    p("cad", "Cadastro da empresa (CNPJ e segmento)", s.doc && seg, s.doc && seg ? "completo" : !s.doc ? "falta o CNPJ" : "falta o segmento", "consulta à Receita, comparáveis do setor e taxa de desconto", "Base inicial: abra a empresa e complete os dados.");
    p("bal", "3 últimos balancetes analíticos", nA >= 3, nA ? `${nA} na base` : nF ? "só balanço ou DRE resumidos" : "nenhum", "análises financeiras, valuation e Due Diligence", "Excel ou PDF do sistema contábil, com todas as contas e o saldo de cada uma.");
    p("dre", "Resultado do exercício (DRE) no período", B.F.some(f => Math.abs(f.rl || 0) > 0), B.F.some(f => Math.abs(f.rl || 0) > 0) ? "tem receita no período" : "sem receita nos documentos", "EBITDA, margem e valor da empresa", "O balancete analítico já traz; se enviar só o balanço, envie também a DRE.");
    p("raz", "Razão contábil ou ECD", raz > 0, raz ? `${raz} período(s)` : "não importado", "análise de gastos fora do usual e ajustes de EBITDA", "Arquivo da ECD (SPED) ou razão em Excel com data, histórico, débito e crédito.");
    p("soc", "Contrato social e alterações", s.jdd?.soc || tem(/contrato[ _]?social|estatuto/), s.jdd?.soc || tem(/contrato[ _]?social|estatuto/) ? "importado" : "não importado", "diligência jurídica: sócios, administração e capital", "PDF com texto (não foto) ou Word.");
    p("cnd", "Certidões (federal, estadual, municipal, FGTS, trabalhista)", tem(/certid|cnd/), tem(/certid|cnd/) ? "há certidão no dossiê" : "nenhuma", "checklist documental e red flags fiscais", "PDF emitido pelo site de cada órgão.");
    p("nda", "NDA e mandato assinados", tem(/\bnda\b|confidencialidade/) && tem(/mandato|assessoria/), [tem(/\bnda\b|confidencialidade/) ? "NDA ok" : "falta o NDA", tem(/mandato|assessoria/) ? "mandato ok" : "falta o mandato"].join(" · "), "painel do mandato e honorários", "PDF ou Word assinados.");
    p("cib", "Controle individual de bens ou mapa do imobilizado", cib > 0, cib ? `${cib.toLocaleString("pt-BR")} bens` : "não importado", "avaliação de ativos, amostra de 80% e PPA", "Planilha .xlsx ou CSV com código, descrição, custo, depreciação e valor contábil.");
    p("lau", "Laudo de avaliação dos ativos", lau > 0, lau ? `${lau.toLocaleString("pt-BR")} bens com laudo` : "não importado", "confronto CIB × laudo, vida útil e mais-valia", "Planilha do laudo com valor, vida útil remanescente e valor residual.");
    return L;
  }
  function html(s, op = {}){
    if (!s) return ""; let L; try{ L = itens(s); }catch(e){ return ""; } const ok = L.filter(x => x.ok).length, essenc = L.filter(x => ["cad", "bal", "dre"].includes(x.k)), pronto = essenc.every(x => x.ok);
    return `<details id="rot-docs"${op.aberto || !pronto ? " open" : ""} style="border-top:1px solid var(--line-2);padding-top:8px"><summary style="cursor:pointer;font-size:13px"><b>Roteiro de documentos</b> · ${ok} de ${L.length} ${pronto ? `<span style="color:var(--ok)">· o essencial para o valuation já entrou</span>` : `<span style="color:var(--warn)">· falta o essencial para o valuation</span>`} ▾</summary>
      <p class="sub" style="margin:6px 0;font-size:12px">O que importar e o que cada documento libera. Os três primeiros são o mínimo para o sistema calcular o valor da empresa.</p>
      ${L.map(x => `<div style="display:grid;grid-template-columns:1.2rem minmax(0,1fr);gap:6px;padding:5px 0;border-top:1px solid var(--line-2);font-size:12.5px"><span style="color:${x.ok ? "var(--ok)" : "var(--warn)"};font-weight:700">${x.ok ? "✓" : "!"}</span><div><b>${esc2(x.nome)}</b> <span class="sub" style="font-size:11.5px">· ${esc2(x.st)}</span><div class="sub" style="margin:0;font-size:11.5px">Libera: ${esc2(x.libera)}.${x.ok ? "" : ` <span style="color:var(--fg,inherit)">Como enviar: ${esc2(x.como)}</span>`}</div></div></div>`).join("")}</details>`;
  }
  window.KT_ROT = {itens, html};
})();
