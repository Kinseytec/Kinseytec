/* ================= KINSEY CAPITAL · VALUATION EXPLICADO (LINGUAGEM SIMPLES) =================
   Para quem não é técnico (novos negócios, assistentes): no topo do Valuation, quanto vale a empresa, como o sistema
   chegou ao número em 4 passos, o grau de confiança (pelos documentos importados e pelos alertas da base) e o que
   importar para melhorar. Inclui o quadro "E se…" (sensibilidade do valor à taxa de desconto e à margem).
   Não muda nenhum cálculo: só lê o resumo do valuation (KT_VAL.resumo) e a base das análises (KT_BBAL). */
if (window.KT_DD && window.KT_VAL) (() => {
  const D = KT_DD, M = v => KT_UN.com("mi", () => KT_UN.moeda(v)), pc = (v, d = 1) => (v * 100).toLocaleString("pt-BR", {minimumFractionDigits:d, maximumFractionDigits:d}) + "%";
  const BR = p => String(p || "").replace(/^(\d{4})-(\d{2}).*/, "$2/$1"), OURO = "#E8B923";

  function dados(s){
    if (!s) return null; let R = null; try{ R = KT_VAL.resumo(s); }catch(e){ return {erro:true}; }
    if (!R || R.X?.vazio) return {vazio:true};
    const X = R.X, c = R.mod.c, B = window.KT_BBAL ? KT_BBAL.base(s) : {A:[], F:[]}, AL = window.KT_BBAL ? KT_BBAL.alertas(s) : [], NG = window.KT_BBAL ? KT_BBAL.negativos(s) : [];
    const evMin = Math.min(R.rec[0], R.rec[1]), evMax = Math.max(R.rec[0], R.rec[1]), eqMin = evMin - X.dl, eqMax = evMax - X.dl;
    /* confiança: documentos da base e alertas */
    const mot = [], fazer = []; let pontos = 100;
    const nB = B.A.length;
    if (nB >= 3) mot.push([1, `${nB} balancetes analíticos na base (${B.A.map(f => BR(f.per)).join(", ")})`]);
    else { pontos -= nB ? 25 : 45; mot.push([0, nB ? `Só ${nB} balancete(s) analítico(s) na base, de ${B.F.length} período(s) importado(s): o mínimo recomendado são 3. O motivo de cada período fora da base está em "Ver períodos importados e origem"` : "Nenhum balancete analítico: o cálculo usa só balanço ou DRE resumidos"]); fazer.push("Importe os 3 últimos balancetes analíticos (com todas as contas) na Base inicial."); }
    const altos = AL.filter(a => a.sev === "alto"), medios = AL.filter(a => a.sev === "medio");
    if (altos.length){ pontos -= 35; mot.push([0, `${altos.length} alerta(s) grave(s) na base das análises (por exemplo, documento em reais misturado com milhares)`]); fazer.push('Abra o quadro "Base das análises", logo abaixo, e resolva os alertas em vermelho.'); }
    if (medios.length){ pontos -= 12; mot.push([0, `${medios.length} ponto(s) de atenção na base das análises`]); }
    if (!altos.length && !medios.length) mot.push([1, "Nenhum alerta de unidade ou de período fora do padrão"]);
    if (NG.some(x => x.k === "ev" || x.k === "eq")){ pontos -= 50; mot.push([0, "O cálculo deu valor negativo: não é resultado para uso"]); fazer.push("Peça a um sócio técnico para conferir a composição do EBITDA e da dívida."); }
    let falta = []; try{ falta = KT_VAL.perfilFalta ? (KT_VAL.perfilFalta(s) || []) : []; }catch(e){}
    if (Array.isArray(falta) && falta.length){ pontos -= 10; mot.push([0, `Cadastro do target incompleto (${falta.slice(0, 3).join(", ")})`]); fazer.push("Complete o cadastro do target (segmento, regime tributário, porte)."); }
    else mot.push([1, "Cadastro do target completo para o cálculo"]);
    const pend = (() => { try{ return Object.values(s.dd?.ajustes || {}).filter(a => a && !a.ok && !a.rejeitado).length; }catch(e){ return 0; } })();
    if (pend){ pontos -= 8; mot.push([0, `${pend} ajuste(s) da diligência aguardando o OK do consultor`]); fazer.push("Peça ao consultor o OK dos ajustes na Due Diligence."); }
    if (!R.C?.eb){ pontos -= 8; mot.push([0, "Sem empresas comparáveis do setor: a faixa usa só o fluxo de caixa"]); }
    else mot.push([1, `Comparado com ${R.C.eb.n} empresas do setor`]);
    const nivel = pontos >= 80 ? "alta" : pontos >= 55 ? "media" : "baixa";
    return {R, X, c, evMin, evMax, eqMin, eqMax, neg:c.ev <= 0 || eqMax < 0, nivel, pontos:Math.max(0, pontos), mot, fazer, NG, nB,
      rl:X.bp.rl, eb:X.bp.eb, mg:X.bp.rl ? X.bp.eb / X.bp.rl : 0, dl:X.dl, mult:c.mult, per:X.perBase};
  }
  /* "E se…": valor da empresa (FCD moderado) com a taxa de desconto e a margem um pouco diferentes */
  function sensib(s){
    let R; try{ R = KT_VAL.resumo(s); }catch(e){ return null; } if (!R || R.X?.vazio) return null; const X = R.X, dW = [-.01, 0, .01], dM = [-.02, 0, .02];
    try{ return {w:X.W.wacc, mg:X.mgHist, dW, dM, T:dM.map(m => dW.map(w => KT_VAL.cenario({...X, mgHist:X.mgHist + m}, "mod", w).ev))}; }catch(e){ return null; }
  }
  const esc2 = t => typeof esc === "function" ? esc(t) : String(t == null ? "" : t);
  function html(s){
    const d = dados(s); if (!d || d.erro) return "";
    const caixa = (cor, corpo) => `<div class="card" id="vs-card" style="display:flex;flex-direction:column;gap:10px;border:1px solid ${cor}">${corpo}</div>`;
    if (d.vazio) return caixa("var(--glow)", `<div><div class="eyebrow">Valuation explicado</div><h3 style="margin:2px 0 0">Ainda não dá para calcular o valor desta empresa</h3></div>
      <p class="sub" style="margin:0;font-size:13px">O sistema calcula o valor sozinho assim que os documentos certos forem importados. O que fazer:</p>
      <ol style="margin:0;padding-left:1.2rem;font-size:13px;display:flex;flex-direction:column;gap:4px"><li>Vá em <b>Base inicial</b> e toque em <b>Importar documentos</b>.</li><li>Envie os <b>3 últimos balancetes analíticos</b> (Excel ou PDF do sistema contábil, com todas as contas) ou o balanço e a DRE.</li><li>Confira o cadastro do target: segmento e regime tributário.</li><li>Volte aqui: o valor aparece nesta tela.</li></ol>${window.KT_ROT ? KT_ROT.html(s, {aberto:true}) : ""}`);
    const sem = {alta:["var(--ok)", "Confiança alta", "Os documentos importados sustentam o número."], media:["var(--warn)", "Confiança média", "O número serve de referência, mas há pontos a conferir."], baixa:["#FF5C5C", "Confiança baixa", "Não use este número com o cliente antes de resolver os pontos abaixo."]}[d.nivel];
    const passo = (nr, tit, val, exp) => `<div style="display:grid;grid-template-columns:1.7rem minmax(0,1fr);gap:8px;align-items:start"><span style="width:1.7rem;height:1.7rem;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:12px;border:1px solid var(--line-2)">${nr}</span><div><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><b style="font-size:13.5px">${tit}</b><b class="mono" style="font-size:13.5px">${val}</b></div><div class="sub" style="margin:0;font-size:12px">${exp}</div></div></div>`;
    const SB = sensib(s);
    const topo = d.neg ? `<div><div class="eyebrow">Valuation explicado</div><h3 style="margin:2px 0 0;color:#FF5C5C">O valor desta empresa está em conferência</h3><p class="sub" style="margin:4px 0 0;font-size:13px">O cálculo deu valor negativo ou menor que as dívidas. Isso quase sempre é problema de documento (unidade errada, conta classificada no lugar errado) e não o valor real da empresa. Não apresente este número.</p></div>
        ${d.NG.slice(0, 3).map(x => `<div style="font-size:12.5px">• ${esc2(x.txt)}</div>`).join("")}`
      : `<div><div class="eyebrow">Valuation explicado · data-base ${esc2(BR(d.per))}</div><h3 style="margin:2px 0 0">Quanto vale esta empresa</h3></div>
        <div class="dd-kpis"><div class="dd-k"><span>Valor da empresa (o negócio inteiro)</span><b style="color:${OURO}">${M(d.evMin)} a ${M(d.evMax)}</b><small>faixa recomendada pelo sistema</small></div>
          <div class="dd-k"><span>Valor para os sócios (depois das dívidas)</span><b style="color:${OURO}">${M(Math.max(0, d.eqMin))} a ${M(d.eqMax)}</b><small>é o que os donos receberiam por 100% da empresa</small></div></div>
        <div style="display:flex;flex-direction:column;gap:10px"><b style="font-size:13px">Como o sistema chegou a esse número, em 4 passos</b>
          ${passo(1, "Quanto a empresa vende por ano", M(d.rl), "É a receita líquida: as vendas menos os impostos sobre a venda e as devoluções. Vem dos balancetes importados.")}
          ${passo(2, "Quanto sobra da operação (EBITDA)", `${M(d.eb)} · ${pc(d.mg)}`, "É o que sobra das vendas depois de pagar custos e despesas do dia a dia, antes de juros, impostos sobre o lucro e depreciação. A porcentagem é a margem: de cada R$ 100 vendidos, quanto sobra.")}
          ${passo(3, "Quanto o mercado paga por essa sobra", d.eb > 0 ? `${(d.evMin / d.eb).toLocaleString("pt-BR", {maximumFractionDigits:1})} a ${(d.evMax / d.eb).toLocaleString("pt-BR", {maximumFractionDigits:1})} vezes` : "—", "O sistema projeta o caixa que a empresa deve gerar nos próximos anos e traz a valor de hoje (fluxo de caixa descontado), e compara com o que se paga por empresas parecidas. A faixa recomendada junta os dois métodos e equivale a esse número de vezes o EBITDA.")}
          ${passo(4, d.dl >= 0 ? "Menos as dívidas" : "Mais o caixa que sobra", M(Math.abs(d.dl)), d.dl >= 0 ? "Empréstimos e financiamentos menos o dinheiro em caixa. Quem compra a empresa assume essa dívida, por isso ela sai do valor dos sócios." : "A empresa tem mais caixa do que dívida: essa sobra soma no valor dos sócios.")}</div>`;
    return caixa(sem[0], `${topo}
      <div style="border-top:1px solid var(--line-2);padding-top:8px;display:flex;flex-direction:column;gap:6px"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span style="width:12px;height:12px;border-radius:50%;background:${sem[0]};flex:none"></span><b style="font-size:13.5px">${sem[1]}</b><span class="sub" style="font-size:12px">${sem[2]}</span></div>
        ${d.mot.map(([ok, x]) => `<div style="font-size:12.5px;display:grid;grid-template-columns:1.1rem minmax(0,1fr);gap:4px"><span style="color:${ok ? "var(--ok)" : "var(--warn)"}">${ok ? "✓" : "!"}</span><span>${esc2(x)}</span></div>`).join("")}
        ${d.fazer.length ? `<div style="font-size:12.5px;margin-top:2px"><b>O que fazer para melhorar a confiança</b><ol style="margin:4px 0 0;padding-left:1.2rem;display:flex;flex-direction:column;gap:3px">${d.fazer.map(x => `<li>${esc2(x)}</li>`).join("")}</ol></div>` : ""}</div>
      ${SB && !d.neg ? `<details${S.vsSens ? " open" : ""} id="vs-sens"><summary style="cursor:pointer;font-size:12.5px;color:var(--glow)">E se as premissas mudarem? (quadro de sensibilidade) ▾</summary>
        <p class="sub" style="margin:6px 0;font-size:12px">Valor da empresa pelo fluxo de caixa, em R$ milhões, se a taxa de desconto (o retorno que o investidor exige) ou a margem forem um pouco diferentes. Quanto maior a taxa, menor o valor; quanto maior a margem, maior o valor.</p>
        <div class="tbl" style="overflow:auto"><table style="font-size:12px"><thead><tr><th>Margem EBITDA</th>${SB.dW.map(w => `<th class="dd-num">Taxa ${pc(SB.w + w)}</th>`).join("")}</tr></thead><tbody>${SB.T.map((L, i) => `<tr><td>${pc(SB.mg + SB.dM[i])}${SB.dM[i] === 0 ? " (base)" : ""}</td>${L.map((v, j) => `<td class="dd-num" style="${SB.dM[i] === 0 && SB.dW[j] === 0 ? "font-weight:700;" : ""}color:${v > 0 ? OURO : "#FF5C5C"}">${(v / 1e6).toLocaleString("pt-BR", {maximumFractionDigits:1})}</td>`).join("")}</tr>`).join("")}</tbody></table></div></details>` : ""}
      ${window.KT_ROT && d.nivel !== "alta" ? KT_ROT.html(s) : ""}
      <details><summary style="cursor:pointer;font-size:12.5px;color:var(--glow)">O que cada palavra quer dizer ▾</summary><div style="font-size:12.5px;display:flex;flex-direction:column;gap:5px;margin-top:6px">
        <div><b>Valor da empresa (EV):</b> quanto vale o negócio inteiro, sem olhar quem o financia.</div><div><b>Valor para os sócios (equity):</b> valor da empresa menos as dívidas, mais o caixa.</div>
        <div><b>EBITDA:</b> a sobra da operação antes de juros, impostos sobre o lucro, depreciação e amortização.</div><div><b>Múltiplo:</b> quantas vezes o EBITDA o mercado paga por empresas parecidas.</div>
        <div><b>Fluxo de caixa descontado (FCD):</b> soma do caixa que a empresa deve gerar no futuro, trazido a valor de hoje.</div><div><b>Taxa de desconto (WACC):</b> o retorno mínimo que sócios e bancos exigem para investir na empresa.</div>
        <div><b>Balancete analítico:</b> relatório da contabilidade com o saldo de todas as contas; é o documento que alimenta o cálculo.</div></div></details>`);
  }
  function poe(){
    const host = document.querySelector("#valuation"); if (!host) return; host.querySelectorAll("#vs-card").forEach(e => e.remove());
    const s = D.alvoSel(); if (!s) return; const h = html(s); if (!h) return;
    const w = document.createElement("div"); w.innerHTML = h; const el = w.firstElementChild; el.style.margin = "12px 0";
    const ref = host.querySelector(".dd-tabs"); if (ref) ref.before(el); else host.prepend(el);
    const sd = el.querySelector("#vs-sens"); if (sd) sd.ontoggle = () => { S.vsSens = sd.open; };
  }
  if (EXT_VIEWS.valuation){ const _v = EXT_VIEWS.valuation; EXT_VIEWS.valuation = function(){ const r = _v.apply(this, arguments); try{ poe(); }catch(e){ console.warn("valuation explicado", e); } return r; }; }
  window.KT_VS = {dados, sensib, html};
})();
/* ---------- ordem de leitura da síntese do valuation: resumos, depois análises e demonstrativos, e no fim as conferências, divergências e composições ---------- */
if (typeof EXT_VIEWS === "object" && EXT_VIEWS.valuation) (() => {
  const _v = EXT_VIEWS.valuation;
  const tit = (t, sub) => { const d = document.createElement("div"); d.className = "vo-sec"; d.style.cssText = "display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin:18px 0 8px;padding-bottom:5px;border-bottom:1px solid var(--line-2)"; d.innerHTML = `<b style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#E8B923">${t}</b><span class="sub" style="margin:0;font-size:11.5px">${sub}</span>`; return d; };
  function ordenar(host){
    if (S.valTab !== "sintese" || host.querySelector(".vo-sec")) return;
    const split = host.querySelector(":scope > .dd-split"), topo = host.querySelector("#vx-topo"), tabs = host.querySelector(":scope > .dd-tabs"); if (!split || !topo || !tabs) return;
    const main = topo.parentElement, vs = host.querySelector(":scope > #vs-card"), proj = topo.previousElementSibling && topo.previousElementSibling.id !== "avt-trab" ? topo.previousElementSibling : null;
    const trab = host.querySelector("#avt-trab"), bb = host.querySelector(":scope > #bb-card"), comp = host.querySelector(":scope > #bb-comp"), fim = host.querySelector(":scope > .vw-fim");
    /* 1. resumos */
    const r = document.createElement("div"); r.id = "vo-resumo"; r.style.cssText = "display:flex;flex-direction:column;gap:12px;min-width:0";
    tabs.after(r); { let nm = ""; try{ nm = esc(KT_DD.alvoSel()?.nome || ""); }catch(e){} r.before(tit("Resumo", `${nm ? `<b style="color:var(--ink,#fff)">${nm}</b> · ` : ""}valor da empresa, dívida líquida e valor para os sócios`)); } [topo, vs].forEach(e => { if (e){ e.style.margin = "0"; r.appendChild(e); } });
    /* 2. análises e demonstrativos */
    split.before(tit("Análises e demonstrativos", "métodos, múltiplos, ponte de valor e ajustes da diligência")); split.style.marginTop = "0";
    if (trab && trab.parentElement === main) main.appendChild(trab);
    /* 3. conferências, divergências e composições */
    if (bb || comp){ const t3 = tit("Conferências, divergências e composições", "base usada, discrepâncias para conferir e composição dos números"); fim ? fim.before(t3) : host.appendChild(t3); [bb, comp].forEach(e => { if (e){ e.style.margin = "0 0 12px"; t3.after(e); } }); if (bb && comp) bb.after(comp); }
  }
  EXT_VIEWS.valuation = function(){ const r = _v.apply(this, arguments); try{ const host = $("#valuation"); if (host) ordenar(host); }catch(e){ console.warn("ordem do valuation", e); } return r; };
})();
