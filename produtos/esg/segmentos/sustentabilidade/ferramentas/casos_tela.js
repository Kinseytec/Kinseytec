/* tela "Casos de exemplo" (Painel): carrega um dos casos no modo local, substituindo os dados de demonstração */
(() => {
  if (typeof ESGC === "undefined" || !ESGC || !window.ESG_CASOS) return;
  const P = ESGC.FLAGS.find(f => f[0] === "painel"); if (P && !P[3].includes("casos")) P[3].splice(1, 0, "casos");
  const atual = () => (S.config.demo_caso || {}).id || "";
  function carregar(c){
    if (Store.db){ toast("Os casos de exemplo só podem ser carregados no modo de teste (local)."); return; }
    if (!confirm(`Carregar o caso "${c.nome}"? Os dados de demonstração deste navegador serão substituídos (nada é enviado a lugar nenhum).`)) return;
    const L = {}; COLS.forEach(k => L[k] = {});
    c.suppliers.forEach(([id, s]) => L.suppliers[id] = s);
    L.config = {cliente: c.cliente, demo_caso: {id: c.id, em: nowISO(), auto: true}, ...JSON.parse(JSON.stringify(c.config))};
    Store.local = L; Store.saveLocal(); toast("Caso carregado"); setTimeout(() => location.reload(), 300);
  }
  function padrao(){ if (Store.db) return; if (!confirm("Voltar ao exemplo padrão do sistema?")) return; try{ localStorage.removeItem("kt-esg-base-vazia"); }catch(e){} const L = {}; COLS.forEach(k => L[k] = {}); Store.local = L; Store.saveLocal(); setTimeout(() => location.reload(), 200); }
  function render(h){ const a = atual();
    h.innerHTML = ESGC.card("Casos de exemplo de ponta a ponta (fictícios)", `<p class="sub" style="margin:0">Cinco empresas fictícias com cadeia de fornecedores, respostas, indicadores, inventário de emissões, balancete, valuation, projetos, materialidade, documentos e textos do relatório. Carregue um caso e percorra o menu: Globo ESG, Materialidade, E, S, G e Relatórios. Tudo marcado EXEMPLO.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px">${ESG_CASOS.filter(c => { try{ return !(JSON.parse(localStorage.getItem("kt-esg-exemplos-excluidos") || "[]")).includes(c.id); }catch(e){ return true; } }).map(c => `<div class="card" style="display:flex;flex-direction:column;gap:6px;${c.id === a ? "border-color:#3DDC97" : ""}"><b>${esc(c.nome)}</b><span class="sub" style="margin:0;font-size:12.5px">${esc(c.resumo)}</span>
        <div>${c.id === a ? `<span class="pill" style="color:#3DDC97;border-color:#3DDC97">em uso</span>` : `<button type="button" class="btn sm primary" data-caso="${c.id}">Carregar este caso</button>`}</div></div>`).join("")}</div>
      ${Store.db ? `<p class="sub" style="margin:0;color:var(--warn)">Sistema conectado ao banco da equipe: os casos de exemplo só funcionam no modo de teste.</p>` : `<div><button type="button" class="btn sm ghost" id="caso-padrao">Voltar ao exemplo padrão</button></div>`}`,
      "Para ver o resultado: Globo ESG (natureza e painel ao tocar na empresa), flags E, S e G (roteiros, red flags, pontos bons, recomendações) e Relatórios (relatório de sustentabilidade pela norma do caso).");
    $$("[data-caso]", h).forEach(b => b.onclick = () => carregar(ESG_CASOS.find(c => c.id === b.dataset.caso)));
    const pd = $("#caso-padrao", h); if (pd) pd.onclick = padrao; }
  ESGC.aba({id: "casos", nome: "Casos de exemplo", ordem: 1.05, render});
  /* depois de carregar um caso: o analista "preenche com os dados do sistema" o que o sistema já calcula (uma vez) */
  setTimeout(function auto(){ const d = S.config.demo_caso; if (!d || !d.auto || Store.db) return; if (typeof ESGC_COL === "undefined" || !S.suppliers.length){ setTimeout(auto, 500); return; }
    const R = {...(ESGC.doc("esg_coleta").req || {})}; let n = 0;
    ESGC_COL.lista().forEach(r => { if (String((R[r.id] || {}).resp || "").trim()) return; let t = null; try{ t = ESGC_COL.auto(r); }catch(e){} if (t){ R[r.id] = {...(R[r.id] || {}), resp: t, st: "respondido", fonte: "sistema"}; n++; } });
    if (n) ESGC.grava("esg_coleta", {req: R}); ESGC.grava("demo_caso", {...d, auto: false}); if (S.view === "esg") ESGC.render(); }, 1200);
  window.KT_CASOS = {carregar, lista: () => ESG_CASOS};
})();
