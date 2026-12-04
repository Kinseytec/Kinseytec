/* ================= REFORMA TRIBUTÁRIA · FAIXA DE NOTÍCIAS E PORTAL DE NOTÍCIAS =================
   1. Faixa logo abaixo do cabeçalho, passando os títulos das notícias da reforma com a fonte, para o consultor ver as
      novidades ao entrar. Mudanças de lei, decreto, instrução normativa, resolução ou alíquota vêm marcadas ATENÇÃO.
      Clicar abre a notícia no portal. Para quem prefere menos movimento (configuração do aparelho), a faixa fica parada
      e rola com o dedo.
   2. Aba "Notícias" (portal): notícias do dia por categoria (legislação e normas, alíquotas, Imposto Seletivo, Zona
      Franca, Simples, split payment e sistemas, contencioso, impactos e setores), com fonte, data, resumo da fonte quando
      houver e o link para a reportagem; os alertas normativos em destaque, com o atalho para registrar na base
      normativa; e a base normativa oficial com o link de cada norma.
   Fonte: função agendada rtNoticias (3 vezes ao dia: 7h10, 13h10 e 19h10, Google Notícias), gravada em cotacoes/rt_noticias. Sem o
   servidor (modo local), a faixa mostra a base normativa e os marcos da transição, e o portal traz as buscas prontas. */
if (window.RT_BASE && typeof EXT_VIEWS !== "undefined" && EXT_VIEWS.reforma) (() => {
  const B = RT_BASE, nrm = t => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  let NOT = null;
  const CATS = [["leg", "Legislação e normas", /lei complementar|lei n|decreto|instrucao normativa|resolucao|portaria|nota tecnica|regulament|sancion|veto|diario oficial|senado|camara|plp|projeto de lei/],
    ["aliq", "Alíquotas", /aliquota|percentual|trava|26,5|28%|referencia/], ["is", "Imposto Seletivo", /imposto seletivo|bebida|cigarro|tabaco|mineral/],
    ["zfm", "Zona Franca de Manaus", /zona franca|manaus|suframa|livre comercio/], ["simples", "Simples Nacional", /simples nacional|\bmei\b|microempres|pequena empresa/],
    ["sist", "Split payment e sistemas", /split payment|nota fiscal|nf-e|nfs-e|sistema|erp|apuracao assistida|calculadora|cclasstrib|leiaute/],
    ["juri", "Contencioso", /\bstf\b|\bstj\b|tribunal|liminar|judicial|carf|inconstitucional/], ["imp", "Impactos e setores", /./]];
  const cat = n => { const t = nrm(n.titulo + " " + (n.resumo || "") + " " + (n.tema || "")); return (CATS.find(c => c[2].test(t)) || CATS[CATS.length - 1])[0]; };
  const nomeCat = k => (CATS.find(c => c[0] === k) || [, "Notícia"])[1];
  const ehAlerta = n => (NOT?.alertas || []).some(a => a.url === n.url) || cat(n) === "leg" || cat(n) === "aliq";
  /* relevante: mexe em alíquota ou tem impacto muito grande (resolução do Senado, TCU, trava, lei sancionada, adiamento) */
  const RELEV = /aliquota|resolucao do senado|\btcu\b|trava|teto de|sancion|lei complementar n|adia|prorroga|vigencia|imposto seletivo|split payment obrigat/;
  const ehRelev = n => !!n.relevante || n.aviso || cat(n) === "aliq" || RELEV.test(nrm(n.titulo + " " + (n.resumo || "")));
  const chave = n => n.id || n.url || n.titulo;
  const VK = "kt_rtn_cientes"; const cientes = () => { try{ return JSON.parse(localStorage.getItem(VK) || "[]"); }catch(e){ return []; } };
  const ciente = ks => { try{ localStorage.setItem(VK, JSON.stringify([...new Set([...cientes(), ...ks])].slice(-400))); }catch(e){} };
  const recente = n => !n.data || (Date.now() - new Date(n.data + "T12:00:00").getTime()) / 864e5 <= 30;
  /* avisos do sistema + notícias do dia */
  const todas = () => [...(B.AVISOS || []).map(a => ({...a, aviso:true})), ...((NOT?.itens) || [])];
  const novas = () => { const C = cientes(); return todas().filter(n => ehRelev(n) && recente(n) && !C.includes(chave(n))); };
  function sinal(){ const N = novas().length;
    $$('nav.tabs [data-go="rt-noticias"], [data-rt-tab=noticias], #rtn-ir').forEach(b => { b.classList.toggle("rtn-pisca", N > 0); let bd = b.querySelector(".rtn-n");
      if (N > 0){ if (!bd){ bd = document.createElement("span"); bd.className = "rtn-n"; b.appendChild(bd); } bd.textContent = N; b.title = `${N} notícia(s) relevante(s) sobre alíquotas ou de grande impacto`; } else if (bd) bd.remove(); }); }
  const PORQUE = {leg:"Possível mudança normativa: conferir o texto oficial e, se confirmada, registrar na base normativa (Legislação) para valer nos cálculos.", aliq:"Mexe nas alíquotas: se for oficial, atualizar o quadro de alíquotas na Legislação, e todas as simulações mudam juntas.",
    is:"Afeta quem vende produtos sujeitos ao Imposto Seletivo (bebidas, fumo, veículos, minerais).", zfm:"Afeta empresas instaladas na Zona Franca e quem vende para lá: conferir créditos presumidos e habilitação.",
    simples:"Afeta optantes do Simples e quem compra deles (crédito limitado).", sist:"Afeta ERP, notas fiscais e caixa (split payment): conferir prazos e leiautes.", juri:"Contencioso: cenário a monitorar, não a precificar até decisão definitiva.", imp:"Leitura de impacto: útil na conversa com o cliente do setor."};
  /* dados: notícias do servidor; sem servidor, base normativa e marcos */
  function ouvir(){ try{ if (Store.db && !ouvir.ok){ ouvir.ok = true; Store.db.collection("cotacoes").doc("rt_noticias").onSnapshot(d => { NOT = d.exists ? d.data() : null; faixa(); if (S.view === "reforma" && S.rtTab === "noticias") renderView(); }, () => {}); } }catch(e){} }
  function itensFaixa(){ const C = cientes(), Av = (B.AVISOS || []).filter(recente).map(n => ({t:n.titulo, f:n.fonte, url:n.url, alerta:true, relev:!C.includes(chave(n))}));
    if (NOT && (NOT.itens || []).length) return [...Av, ...(NOT.itens || []).slice(0, 25).map(n => ({t:n.titulo, f:n.fonte, url:n.url, alerta:ehAlerta(n), relev:ehRelev(n) && recente(n) && !C.includes(chave(n))}))];
    if (Av.length) return [...Av, ...itensLocal()]; return itensLocal(); }
  function itensLocal(){
    const N = B.NORMAS.filter(n => n.status !== "conferido" || /2026/.test(n.norma)).map(n => ({t:`${n.norma}: ${n.vig}`, f:"Base normativa Kinsey", url:n.url, alerta:n.status !== "conferido"}));
    const ano = new Date().getFullYear(), M = B.MARCOS.filter(m => +m[0].slice(0, 4) >= ano).slice(0, 4).map(m => ({t:`${m[0].slice(0, 4)} · ${m[1]}: ${m[2]}`, f:"EC 132/2023 e LC 214/2025", url:"", alerta:+m[0].slice(0, 4) === ano + 1}));
    return [...M, ...N]; }
  /* ---------- faixa ---------- */
  const st = document.createElement("style");
  st.textContent = `#rtn-bar{grid-column:1/-1;width:100%;box-sizing:border-box;display:flex;align-items:center;gap:0;background:#06152e;border-bottom:1px solid var(--line-2,#1d3b66);height:34px;overflow:hidden;font-size:12.5px;position:relative;z-index:5}
    #rtn-bar .rtn-tag{flex:none;display:flex;align-items:center;gap:6px;padding:0 12px;height:100%;background:#0b2a55;color:#7CCBFF;font-weight:700;letter-spacing:.06em;font-size:11px;text-transform:uppercase;cursor:pointer;border:0}
    #rtn-bar .rtn-vp{flex:1;overflow:hidden;position:relative;mask-image:linear-gradient(90deg,transparent,#000 24px,#000 calc(100% - 24px),transparent)}
    #rtn-bar .rtn-tr{display:inline-flex;gap:34px;white-space:nowrap;padding-left:20px;animation:rtnrola var(--rtn-dur,90s) linear infinite}
    #rtn-bar:hover .rtn-tr,#rtn-bar:focus-within .rtn-tr{animation-play-state:paused}
    #rtn-bar a{color:var(--fog,#E6E8EC);text-decoration:none;cursor:pointer} #rtn-bar a:hover b{text-decoration:underline} #rtn-bar a span{color:var(--muted,#9aa7bd);margin-left:6px}
    #rtn-bar .rtn-at{color:#06152e;background:#fbb315;border-radius:4px;padding:1px 6px;font-size:10.5px;font-weight:800;margin-right:6px;letter-spacing:.04em}
    @keyframes rtnrola{from{transform:translateX(0)}to{transform:translateX(-50%)}}
    @media (prefers-reduced-motion:reduce){#rtn-bar .rtn-tr{animation:none}#rtn-bar .rtn-vp{overflow-x:auto;mask-image:none}}
    .rtn-card{display:flex;flex-direction:column;gap:4px;border-top:1px solid var(--line);padding:10px 0} .rtn-card:first-child{border-top:0} .rtn-card a.rtn-t{color:var(--fog);font-weight:700;font-size:14px;text-decoration:none} .rtn-card a.rtn-t:hover{text-decoration:underline}
    .rtn-chips{display:flex;gap:6px;flex-wrap:wrap} .rtn-chips button{border:1px solid var(--line-2);background:transparent;color:var(--muted);border-radius:99px;padding:5px 11px;font-size:12px;font-weight:600;cursor:pointer} .rtn-chips button[aria-pressed="true"]{background:rgba(4,115,195,.35);color:var(--fog);border-color:var(--glow)}
    .rtn-pulse{animation:rtnp 1.6s ease-in-out 2} @keyframes rtnp{50%{background:rgba(251,179,21,.18)}}
    .rtn-pisca{animation:rtnpisca 1.1s ease-in-out infinite;position:relative} @keyframes rtnpisca{0%,100%{background:rgba(251,179,21,.08);box-shadow:0 0 0 0 rgba(251,179,21,0)}50%{background:#fbb315;color:#06152e;box-shadow:0 0 14px 2px rgba(251,179,21,.75)}}
    .rtn-pisca svg{stroke:currentColor!important} .rtn-n{display:inline-flex;align-items:center;justify-content:center;min-width:17px;height:17px;padding:0 4px;margin-left:6px;border-radius:99px;background:#fbb315;color:#06152e;font-size:10.5px;font-weight:800;line-height:1}
    nav.tabs .rtn-n{position:absolute;top:2px;right:4px;margin:0}
    #rtn-bar .rtn-at.rtn-rel{animation:rtnselo 1.1s ease-in-out infinite} @keyframes rtnselo{50%{background:#ffe08a;box-shadow:0 0 10px 2px rgba(251,179,21,.9)}}
    .rtn-relev{border:2px solid #fbb315!important;animation:rtnborda 1.2s ease-in-out infinite} @keyframes rtnborda{50%{box-shadow:0 0 18px rgba(251,179,21,.55);background:rgba(251,179,21,.12)}}
    .rtn-card.rtn-novo{border-left:4px solid #fbb315;padding-left:10px;animation:rtnp 1.2s ease-in-out infinite}
    @media (prefers-reduced-motion:reduce){.rtn-pisca,.rtn-relev,.rtn-card.rtn-novo,#rtn-bar .rtn-at.rtn-rel{animation:none}.rtn-pisca{background:#fbb315;color:#06152e}}`;
  document.head.appendChild(st);
  const visivel = () => window.KT_SO_REFORMA || S.view === "reforma";
  function faixa(){ let bar = $("#rtn-bar"); const head = document.querySelector("header") || document.querySelector(".top") || null;
    if (!visivel()){ if (bar) bar.hidden = true; sinal(); return; }
    if (!bar){ bar = document.createElement("div"); bar.id = "rtn-bar"; bar.setAttribute("role", "region"); bar.setAttribute("aria-label", "Notícias da reforma tributária"); bar.setAttribute("data-sem-termos", "");
      const ref = $("#pricebar") || (head && head.nextElementSibling); if (ref && ref.parentNode) ref.parentNode.insertBefore(bar, ref); else document.body.prepend(bar); }
    bar.hidden = false; const L = itensFaixa(); if (!L.length){ bar.hidden = true; return; }
    const item = n => `<a data-rtn-url="${esc(n.url || "")}" title="${esc(n.t)}">${n.relev ? `<em class="rtn-at rtn-rel">RELEVANTE</em>` : n.alerta ? `<em class="rtn-at">ATENÇÃO</em>` : ""}<b style="font-weight:600">${esc(n.t)}</b><span>${esc(n.f || "")}</span></a>`;
    const um = L.map(item).join("");
    bar.innerHTML = `<button type="button" class="rtn-tag" id="rtn-ir" title="Abrir o portal de notícias">● Notícias</button><div class="rtn-vp"><div class="rtn-tr" style="--rtn-dur:${Math.max(40, L.length * 7)}s">${um}${um}</div></div>`;
    /* velocidade de leitura constante (cerca de 28 px por segundo), qualquer que seja o tamanho dos textos */
    const tr = $(".rtn-tr", bar); requestAnimationFrame(() => { const w = tr.scrollWidth / 2; if (w > 0) tr.style.setProperty("--rtn-dur", Math.max(60, Math.round(w / 28)) + "s"); });
    $("#rtn-ir", bar).onclick = () => abrirPortal();
    $$("[data-rtn-url]", bar).forEach(a => a.onclick = () => abrirPortal(a.dataset.rtnUrl)); sinal(); }
  function abrirPortal(url){ S.rtTab = "noticias"; S.rtnFoco = url || null; if (window.KT_SO_REFORMA) go("rt-noticias"); else go("reforma"); }
  /* ---------- portal ---------- */
  const gnews = q => "https://news.google.com/search?hl=pt-BR&gl=BR&ceid=BR:pt-419&q=" + encodeURIComponent(q);
  function portal(){ const f = S.rtnCat || "", q = nrm(S.rtnQ || ""), C0 = cientes(), Rv = todas().filter(n => ehRelev(n) && recente(n)).map(n => ({...n, c:n.aviso ? "aliq" : cat(n), novo:!C0.includes(chave(n))})).sort((a, b) => b.novo - a.novo), L = (NOT?.itens || []).map(n => ({...n, c:cat(n)})), V = L.filter(n => (!f || n.c === f) && (!q || nrm(n.titulo + " " + n.fonte + " " + (n.resumo || "")).includes(q))), A = L.filter(n => ehAlerta(n) && !(ehRelev(n) && recente(n))).slice(0, 8);
    const card = n => `<div class="rtn-card${n.novo ? " rtn-novo" : ""}${S.rtnFoco && n.url === S.rtnFoco ? " rtn-pulse" : ""}" ${S.rtnFoco && n.url === S.rtnFoco ? 'id="rtn-foco"' : ""}><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><span class="rt-chip" style="color:${ehAlerta(n) ? "#fbb315" : "var(--glow)"}">${esc(nomeCat(n.c))}</span><span class="sub" style="margin:0;font-size:12px">${esc(n.fonte || "")} · ${esc((n.data || "").split("-").reverse().join("/"))}</span></div>
        <a class="rtn-t" href="${/^https:\/\//.test(n.url || "") ? esc(n.url) : "#"}" target="_blank" rel="noopener">${esc(n.titulo)}</a>${n.resumo ? `<p style="margin:0;font-size:12.5px">${esc(n.resumo)}</p>` : ""}
        <p class="sub" style="margin:0;font-size:12px"><b>Por que importa:</b> ${esc(PORQUE[n.c])}</p><div style="display:flex;gap:6px;flex-wrap:wrap">${/^https:\/\//.test(n.url || "") ? `<a class="btn sm" href="${esc(n.url)}" target="_blank" rel="noopener">Abrir a reportagem completa</a>` : ""}${(n.c === "leg" || n.c === "aliq") && !n.aviso ? `<button type="button" class="btn sm" data-rtn-leis>Registrar na legislação</button>` : ""}${n.novo ? `<button type="button" class="btn sm primary" data-rtn-ciente="${esc(chave(n))}">Ciente</button>` : ""}</div></div>`;
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:flex-end"><div><h3 style="margin:0">Portal de notícias da reforma tributária</h3><p class="sub" style="margin:2px 0 0;font-size:12px">${NOT ? `Atualizado em ${new Date(NOT.em).toLocaleString("pt-BR")} · ${esc(NOT.fonte || "")} · atualização 3 vezes ao dia (7h10, 13h10 e 19h10)` : "As notícias do dia chegam pela função agendada do sistema publicado (3 vezes ao dia: 7h10, 13h10 e 19h10)."}</p></div>
        <input id="rtn-q" placeholder="Buscar nas notícias" value="${esc(S.rtnQ || "")}" style="max-width:240px"></div>
      <div class="rtn-chips"><button type="button" data-rtn-cat="" aria-pressed="${!f}">Todas${L.length ? ` (${L.length})` : ""}</button>${CATS.map(([k, n]) => { const k2 = L.filter(x => x.c === k).length; return `<button type="button" data-rtn-cat="${k}" aria-pressed="${f === k}">${esc(n)}${k2 ? ` (${k2})` : ""}</button>`; }).join("")}</div></div>
    ${Rv.length && !f && !q ? `<div class="card${Rv.some(n => n.novo) ? " rtn-relev" : ""}" style="display:flex;flex-direction:column;gap:4px;margin-top:14px;border-color:#fbb315"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center"><h3 style="margin:0;color:#fbb315">Relevante: mudança de alíquota ou impacto muito grande${Rv.filter(n => n.novo).length ? ` · ${Rv.filter(n => n.novo).length} nova(s)` : ""}</h3>${Rv.some(n => n.novo) ? `<button type="button" class="btn sm" data-rtn-todas>Marcar todas como cientes</button>` : ""}</div><p class="sub" style="margin:0 0 4px;font-size:12px">Ficam piscando em amarelo (no menu, na faixa e aqui) até o consultor marcar "Ciente". Confira o efeito nas alíquotas em Leis e alíquotas e nos estudos dos clientes.</p>${Rv.slice(0, 8).map(card).join("")}</div>` : ""}
    ${A.length && !f && !q ? `<div class="card" style="display:flex;flex-direction:column;gap:4px;margin-top:14px;border-color:#fbb315"><h3 style="margin:0;color:#fbb315">Atenção: possíveis mudanças de lei, norma ou alíquota</h3><p class="sub" style="margin:0 0 4px;font-size:12px">Confira o texto oficial; se confirmada, registre na Legislação para valer nos cálculos, nos diagnósticos e nas propostas.</p>${A.map(card).join("")}</div>` : ""}
    <div class="card" style="margin-top:14px">${NOT && V.length ? V.map(card).join("") : NOT ? `<div class="empty">Nenhuma notícia no filtro.</div>` : `<p style="margin:0 0 8px;font-size:13px">Buscas prontas, enquanto o sistema não está publicado:</p><ul class="rt-l">${CATS.slice(0, -1).map(([k, n]) => `<li><a href="${gnews("reforma tributária " + n)}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join("")}<li><a href="${gnews("reforma tributária CBS IBS")}" target="_blank" rel="noopener">Todas as notícias da reforma</a></li></ul>`}</div>
    <div class="card" style="display:flex;flex-direction:column;gap:6px;margin-top:14px"><h3 style="margin:0">Base normativa oficial</h3><p class="sub" style="margin:0;font-size:12px">As normas que valem nos cálculos, com o link para o texto oficial. A situação e a data da última conferência ficam em Legislação.</p>
      <div class="tbl"><table><tbody>${B.NORMAS.map(n => `<tr><td style="font-size:12px;white-space:nowrap">${esc(n.camada)}</td><td><b style="font-size:13px">${esc(n.norma)}</b><div class="sub" style="margin:0;font-size:11.5px">${esc(n.vig)}</div></td><td style="font-size:12px;min-width:220px">${esc(n.txt)}</td><td>${n.url ? `<a class="btn sm" href="${esc(n.url)}" target="_blank" rel="noopener">Texto oficial</a>` : ""}</td></tr>`).join("")}</tbody></table></div></div>`; }
  /* aba "Notícias" no fim, depois do Curso */
  const _v = EXT_VIEWS.reforma;
  EXT_VIEWS.reforma = function(){ const tab = S.rtTab; _v.apply(this, arguments); ouvir(); faixa(); setTimeout(sinal, 0); const h = $("#rtab"); if (!h) return; const tb = $(".dd-tabs", h);
    if (tb && !$("[data-rt-tab=noticias]", tb)){ tb.insertAdjacentHTML("beforeend", `<button type="button" class="fbtn" data-rt-tab="noticias" aria-pressed="${tab === "noticias"}">Notícias</button>`); $("[data-rt-tab=noticias]", tb).onclick = () => { S.rtTab = "noticias"; renderView(); }; }
    if (tab !== "noticias") return; const c = tb && tb.nextElementSibling; if (!c) return; c.innerHTML = portal();
    $$("[data-rtn-cat]", c).forEach(b => b.onclick = () => { S.rtnCat = b.dataset.rtnCat; S.rtnFoco = null; renderView(); });
    const qi = $("#rtn-q", c); if (qi) qi.onchange = () => { S.rtnQ = qi.value; renderView(); };
    $$("[data-rtn-ciente]", c).forEach(b => b.onclick = () => { ciente([b.dataset.rtnCiente]); renderView(); faixa(); });
    { const bt = $("[data-rtn-todas]", c); if (bt) bt.onclick = () => { ciente(novas().map(chave)); renderView(); faixa(); }; }
    $$("[data-rtn-leis]", c).forEach(b => b.onclick = () => { S.rtTab = "leis"; if (window.KT_SO_REFORMA) go("rt-leis"); else renderView(); });
    const fo = $("#rtn-foco", c); if (fo) setTimeout(() => fo.scrollIntoView({block:"center"}), 60); };
  /* a faixa acompanha a navegação (no M&A só aparece na tela da reforma) */
  { const _g = go; go = function(){ const r = _g.apply(this, arguments); faixa(); return r; }; }
  setTimeout(() => { ouvir(); faixa(); }, 1500); window.addEventListener("load", () => setTimeout(faixa, 300));
  window.KT_RTN = {novas, sinal, ehRelev, itens:() => (NOT?.itens || []), faixa, portal, cat, itensFaixa, _dados:d => { NOT = d; faixa(); if (S.view === "reforma") renderView(); }};
})();
