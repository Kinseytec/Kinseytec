/* ================= KINSEYTEC – ESG E SUSTENTABILIDADE · GLOBO NATUREZA E PAINEL ESG =================
   Produto somente ESG (relatórios completos de sustentabilidade). A cara do sistema é a natureza:
   · Globo com continentes verdes e atmosfera verde-ciano; cada empresa (a avaliada e a sua cadeia) aparece como um
     pedaço de natureza que reflete a nota ESG: floresta viva (75 a 100), cerrado dourado (50 a 74) ou brejo apagado
     (abaixo de 50, cores fracas e lama); red flags aparecem como bandeira vermelha com árvores cortadas.
   · Tocar na empresa abre o painel ESG: problemas e riscos, pontos bons e exemplares e recomendações, separados em
     ambiental, social e governança, com a nota de cada pilar.
   · Paleta: cores do branding KinseyTec (navy, azul, azul oceano, ciano) + amarelo ouro e verdes da sustentabilidade.
   · Abas de auditoria de cadeia e Jurídico ficam fora deste produto (continuam no KinseyTec – ESG de cadeias). */
(() => {
  if (typeof ESGC === "undefined" || !ESGC || typeof ESG === "undefined") return;
  const COR = {navy: "#011F4B", azul: "#0473C3", oceano: "#0A5CA8", ciano: "#38B6FF", ouro: "#D4A72C", verde: "#2E9E5B", folha: "#7BC67E", mata: "#1B5E20", menta: "#3DDC97", brejo: "#5E5A2E", lama: "#7A6A3A", verm: "#E5484D", cinza: "#8A97AB"};
  window.KT_COR = COR;
  const PIL = {E: ["Ambiental", COR.verde], S: ["Social", COR.ouro], G: ["Governança", COR.ciano]};

  /* ---------- identidade do produto ---------- */
  const st = document.createElement("style");
  st.textContent = `:root{--ouro:${COR.ouro};--verde:${COR.verde};--folha:${COR.folha};--mata:${COR.mata};--ok:${COR.menta}}
    .brand b span{color:${COR.menta}!important}.topbar{border-bottom:2px solid ${COR.ouro}!important}
    nav.tabs [data-go="orbita"] svg{stroke:${COR.menta}}nav.tabs button[aria-current="page"]{box-shadow:inset 3px 0 0 ${COR.ouro}}
    #esgc .eyebrow{color:${COR.ouro}}#esgc .fbtn[aria-pressed="true"]{background:linear-gradient(120deg,${COR.verde},${COR.mata});border-color:${COR.menta};color:#fff}
    #esgc .btn.primary,.sheet .btn.primary{background:linear-gradient(120deg,${COR.verde},${COR.mata});border-color:${COR.menta}}
    #esgc .card h3{border-left:3px solid ${COR.ouro};padding-left:8px}
    .nat-leg{position:absolute;right:12px;bottom:64px;z-index:3;background:rgba(1,31,75,.82);border:1px solid rgba(212,167,44,.5);border-radius:12px;padding:8px 10px;font-size:11.5px;color:#E6E8EC;display:flex;flex-direction:column;gap:4px;max-width:250px;pointer-events:none}
    .nat-leg i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;vertical-align:-1px}
    .nat-pil{border-radius:12px;padding:10px 12px;border:1px solid var(--line);display:flex;flex-direction:column;gap:6px}
    .nat-pil h4{margin:0;font-size:14px;display:flex;justify-content:space-between;gap:8px}.nat-pil ul{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:4px;font-size:13px}
    .nat-tag{font-size:10.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase}
    .target.nat-compacto{padding:8px 34px 8px 10px;gap:4px 8px}.target.nat-compacto h3{font-size:14px}.target.nat-compacto .coords{font-size:11px}
    .target.nat-compacto [data-close-target]{position:absolute;top:6px;right:6px;z-index:3}
    .target.nat-compacto .acts{gap:6px;margin-top:2px}.target.nat-compacto .acts .btn{padding:5px 9px;font-size:12px;min-height:0}
    .nat-why{font:inherit;font-size:12px;font-weight:700;border-radius:99px;padding:4px 11px;cursor:pointer;justify-self:start;background:rgba(147,163,188,.12);border:1px solid rgba(147,163,188,.5);color:#C8D3E3}
    .nat-why-alto{background:rgba(255,107,107,.12);border-color:rgba(255,107,107,.55);color:#FF9A9A}.nat-why-medio{background:rgba(242,179,61,.12);border-color:rgba(242,179,61,.55);color:#F5C86B}.nat-why-baixo{background:rgba(54,211,153,.12);border-color:rgba(54,211,153,.55);color:#6FE3B6}
    .brand>div{min-width:0;overflow:hidden}.brand b{display:block;overflow:hidden;text-overflow:ellipsis}
    #v-orbita.alvo-aberto .nat-leg,#v-orbita.alvo-aberto .orb-busca{display:none}
    .lvl{flex-direction:row!important;flex-wrap:wrap;align-items:center;gap:4px!important;max-width:calc(100vw - 90px)}
    .lvl button{display:inline-flex!important;align-items:center;gap:4px;height:24px!important;padding:0 8px!important;border-radius:99px!important;font-size:10.5px!important;letter-spacing:.02em!important;backdrop-filter:blur(6px)}
    .lvl button i{font-style:normal;font-size:9px;opacity:.9}.lvl button small{font-size:inherit;font-weight:500;opacity:.75}
    .lvl-tit{font-size:9px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);padding:0 2px}
    @media (max-width:760px){.lvl button small{display:none}.lvl-tit{display:none}}
    .orb-busca{top:auto!important;bottom:66px!important;left:max(12px,env(safe-area-inset-left,0px))!important;right:auto!important;transform:none!important;width:auto!important;min-width:0!important;display:flex;align-items:flex-end;gap:6px}
    .orb-busca .orb-tit{display:none}.orb-busca>div[style]{display:none;width:min(330px,calc(100vw - 150px))}.orb-busca.aberta>div[style]{display:block}
    .orb-busca .orb-res{position:absolute;left:0;bottom:100%;margin:0 0 6px;width:min(380px,calc(100vw - 24px))}
    .orb-lupa{flex:none;display:flex;align-items:center;gap:7px;height:40px;padding:0 14px 0 12px;border-radius:99px;border:1px solid var(--line-2);background:rgba(10,51,40,.85);color:var(--fog);font:inherit;font-size:13px;font-weight:700;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.25)}
    .orb-lupa svg{width:17px;height:17px;stroke:currentColor;fill:none;stroke-width:2.2}.orb-busca.aberta .orb-lupa span{display:none}.orb-busca.aberta .orb-lupa{padding:0 11px}
    @media (max-width:760px){
      .brand b .sys{display:none}.brand small{max-width:44vw}.modechip{display:none!important}.topbar{gap:8px}
      #v-orbita.alvo-aberto .orb-busca,#v-orbita.alvo-aberto .lvl{display:none}
      #target{max-height:46vh;overflow-y:auto;-webkit-overflow-scrolling:touch}
      .nat-leg{left:134px;right:8px;bottom:62px;max-width:none;flex-direction:row;flex-wrap:wrap;gap:4px 10px;padding:5px 9px;font-size:10.5px;border-radius:10px}
      .nat-leg b,.nat-leg span:last-child,.nat-leg .leg-n{display:none}.nat-leg i{width:8px;height:8px;margin-right:4px}}
    @media (max-width:440px){.brand small{display:block!important;max-width:38vw}}`;
  document.head.appendChild(st);
  const sm = $(".brand small"); if (sm) sm.textContent = "ESG e Sustentabilidade";
  ["auditoria", "juridico", "evidencias", "relatorio"].forEach(v => { const b = $(`nav.tabs [data-go="${v}"]`); if (b) b.hidden = true; });
  /* menu principal: Globo · Painel · Materialidade · E · S · G · Relatórios · Cadeia (as flags do ESG viram o menu) */
  (() => { const nav = $("nav.tabs"), esg = $('nav.tabs [data-go="esg"]'); if (!nav || !esg || $("[data-esgnav]", nav)) return;
    /* "Dados da empresa" (perfil, documentos, coleta, links, cadeias importadas) fica dentro do Painel */
    const F = ESGC.FLAGS, P = F.find(f => f[0] === "painel"); if (P) ["empresa", "documentos", "coleta", "links", "cadeias"].forEach(id => { if (!P[3].includes(id)) P[3].push(id); });
    const letra = (l, c) => `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" style="stroke:${c};fill:${c}22"/><text x="12" y="16.3" text-anchor="middle" style="font:800 12px Montserrat,Arial;fill:${c};stroke:none">${l}</text></svg>`;
    const IT = [["painel", "Painel", "Painel", `<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>`],
      ["mat", "Materialidade", "Matriz", `<svg viewBox="0 0 24 24"><path d="M4 20V4M4 20h16"/><circle cx="9" cy="14" r="2"/><circle cx="15" cy="9" r="2.6"/><circle cx="17.5" cy="15.5" r="1.6"/></svg>`],
      ["stk", "Stakeholders", "Stakeh.", `<svg viewBox="0 0 24 24"><circle cx="12" cy="7" r="2.8"/><circle cx="5.2" cy="10" r="2.2"/><circle cx="18.8" cy="10" r="2.2"/><path d="M7.5 20c0-3 2-5.2 4.5-5.2s4.5 2.2 4.5 5.2"/><path d="M1.8 18.5c0-2.3 1.4-4 3.4-4M22.2 18.5c0-2.3-1.4-4-3.4-4"/></svg>`],
      ["E", "Ambiental", "Amb.", letra("E", COR.verde)], ["S", "Social", "Social", letra("S", COR.ouro)], ["G", "Governança", "Gov.", letra("G", COR.ciano)],
      ["val", "Valuation", "Valuat.", `<svg viewBox="0 0 24 24"><path d="M4 19.5h16"/><path d="M6.5 16V11M11 16V7.5M15.5 16v-5.5M20 16V5"/><path d="M5 8.5l5-4 4 3 5.5-4"/></svg>`],
      ["carb", "Crédito de carbono", "Carbono", `<svg viewBox="0 0 24 24"><path d="M12 21c-5-2.5-7-6.5-7-11 4 0 7 1.5 7 5 0-3.5 3-7 7-7 0 6.5-2.5 10.5-7 13z"/><path d="M12 21v-6"/></svg>`],
      ["rel", "Relatórios", "Relat.", `<svg viewBox="0 0 24 24"><path d="M6 2.5h8.5L19 7v14.5H6z"/><path d="M14.5 2.5V7H19M9 12h7M9 15.5h7M9 8.5h3"/></svg>`]];
    const mq = matchMedia("(max-width: 760px)");
    esg.insertAdjacentHTML("afterend", IT.map(([k, l, c, ic]) => `<button type="button" data-go="esg" data-esgnav="${k}" title="${l}">${ic}<span class="nl" data-l="${l}" data-c="${c}">${l}</span></button>`).join(""));
    esg.hidden = true;
    /* Base inicial (cadastro, perguntas por nível da B3, documentos e matriz): primeira flag, antes do globo */
    { const g0 = $('nav.tabs [data-go="orbita"]'), bb = `<button type="button" data-go="esg" data-esgnav="base" title="Base inicial: cadastro, perguntas e documentos"><svg viewBox="0 0 24 24"><path d="M4 20V9l8-5 8 5v11z"/><path d="M9 20v-6h6v6M8 10.5h8"/></svg><span class="nl" data-l="Base inicial" data-c="Base">Base inicial</span></button>`;
      if (g0) g0.insertAdjacentHTML("beforebegin", bb); else nav.insertAdjacentHTML("afterbegin", bb); }
    const glo = $('nav.tabs [data-go="orbita"]');
    const rot = () => { nav.querySelectorAll("[data-esgnav] .nl").forEach(sp => { sp.textContent = mq.matches ? sp.dataset.c : sp.dataset.l; }); if (glo) glo.lastChild.textContent = mq.matches ? "Globo" : "Globo ESG"; }; rot(); if (mq.addEventListener) mq.addEventListener("change", rot);
    /* o núcleo liga o clique de cada botão do menu a go(data-go) na abertura; aqui a flag é escolhida antes (o ouvinte é registrado primeiro) */
    nav.querySelectorAll("[data-esgnav]").forEach(b => b.addEventListener("click", () => { ESGC.irFlag(b.dataset.esgnav); setTimeout(marca, 0); }));
    function marca(){ const f = S.view === "esg" ? ESGC.flagDe(ESGC.atual()) : null; nav.querySelectorAll("[data-esgnav]").forEach(b => { if (b.dataset.esgnav === f){ b.setAttribute("aria-current", "page"); if (nav.scrollWidth > nav.clientWidth) b.scrollIntoView({block: "nearest", inline: "nearest"}); } else b.removeAttribute("aria-current"); }); }
    const host = $("#esgc"); if (host) new MutationObserver(marca).observe(host, {childList: true});
    const st2 = document.createElement("style"); st2.id = "kt-esgnav-css";
    st2.textContent = `nav.tabs [data-esgnav] svg{stroke:currentColor;fill:none}#esgc .esg-flags{display:none}
      @media (max-width:899px){nav.tabs{display:flex!important;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-webkit-overflow-scrolling:touch}nav.tabs::-webkit-scrollbar{display:none}nav.tabs button{flex:1 0 46px;min-width:46px}}@media (max-width:760px){nav.tabs button{font-size:9.5px;letter-spacing:0;padding:8px 0 7px;white-space:nowrap;overflow:hidden}nav.tabs button svg{width:20px;height:20px}}`; document.head.appendChild(st2); })();
  { const b = $(`nav.tabs [data-go="orbita"]`); if (b) b.lastChild.textContent = matchMedia("(max-width: 760px)").matches ? "Globo" : "Globo ESG"; }
  { const l = $("#v-orbita .hud-tl .hud-line"); if (l) l.textContent = "KINSEYTEC ESG · GLOBO"; }
  { const v = $("#v-orbita"); if (v && !$(".nat-leg", v)){ if (getComputedStyle(v).position === "static") v.style.position = "relative"; v.insertAdjacentHTML("beforeend", `<div class="nat-leg" aria-hidden="true"><b style="color:${COR.ouro}">Nota ESG de cada empresa</b><span><i style="background:${COR.verde}"></i>Boa · 75 a 100 (árvores)</span><span><i style="background:${COR.ouro}"></i>Atenção · 50 a 74</span><span><i style="background:${COR.lama}"></i>Crítica · abaixo de 50 (área degradada)</span><span><i style="background:${COR.verm}"></i>Bandeira vermelha · red flag (problema grave)</span><span class="leg-n">N1 fornecedor direto · N2 fornecedor do fornecedor · N3 origem (fazenda, mina, fábrica)</span><span>Toque na empresa para ver riscos, pontos bons e recomendações</span></div>`); } }

  /* com o cartão de uma empresa aberto, a busca e a legenda saem de cena (nada fica por cima do cartão) */
  (() => { const t = $("#target"), v = $("#v-orbita"); if (!t || !v) return; const f = () => v.classList.toggle("alvo-aberto", !t.hidden);
    new MutationObserver(f).observe(t, {attributes: true, attributeFilter: ["hidden"]}); f(); })();
  /* rótulos curtos da legenda no celular */
  { const L = $(".nat-leg"); if (L) [...L.querySelectorAll("span")].slice(0, 4).forEach((sp, i) => { sp.dataset.curto = ["Boa 75+", "Atenção 50–74", "Crítica <50", "Red flag"][i]; sp.dataset.longo = sp.lastChild.textContent; });
    const mq = matchMedia("(max-width: 760px)"), troca = () => L && [...L.querySelectorAll("span[data-curto]")].forEach(sp => { sp.lastChild.textContent = mq.matches ? sp.dataset.curto : sp.dataset.longo; });
    troca(); if (mq.addEventListener) mq.addEventListener("change", troca); }

  /* rótulos do globo: só o primeiro nome da empresa (sem "EXEMPLO", sem o nível), para o mapa não ficar poluído */
  const primeiroNome = n => { const w = String(n || "").replace(/[·|–-].*$/, "").split(/\s+/).filter(x => x && !/^(exemplo|empresa|cia\.?|companhia|grupo|s\.?a\.?|ltda\.?|me|eireli|de|da|do|dos|das|e)$/i.test(x)); return (w[0] || String(n || "").split(/\s+/)[0] || "").slice(0, 16); };
  window.ORB_ROTULO = s => primeiroNome(s.nome);
  window.ORB_ROTULO_CLI = c => { let n = ""; try{ n = (typeof ESGC !== "undefined" && (ESGC.cfg().cad || {}).nome) || ((S.config || {}).cliente || {}).nome || ""; }catch(e){} n = n || c.nome || "";
    return (!n || n === (window.CLIENTE_PADRAO || {}).nome || /^empresa avaliada$/i.test(n) ? "EMPRESA AVALIADA" : primeiroNome(n)).toUpperCase(); };
  /* camadas do mapa: botões pequenos em uma linha (o detalhe aparece ao tocar e segurar / passar o mouse) */
  { const D = {N1: ["◆", "N1", "diretos", "N1: fornecedores diretos da empresa avaliada (mostrar ou esconder no mapa)"], N2: ["■", "N2", "do fornecedor", "N2: fornecedores dos fornecedores diretos (mostrar ou esconder)"],
      N3: ["●", "N3", "origem", "N3: origem da matéria-prima: fazenda, mina ou fábrica (mostrar ou esconder)"], rotas: ["⟿", "Rotas", "", "Linhas que ligam origem, fornecedor e empresa avaliada (mostrar ou esconder)"]};
    $$(".lvl [data-lv]").forEach(b => { const d = D[b.dataset.lv]; if (d){ b.innerHTML = `<i>${d[0]}</i>${d[1]}${d[2] ? `<small> · ${d[2]}</small>` : ""}`; b.title = d[3]; b.setAttribute("aria-label", d[3]); } });
    const g = $(".lvl"); if (g && !$(".lvl-tit", g)) g.insertAdjacentHTML("afterbegin", `<span class="lvl-tit">Mapa</span>`); }
  /* consulta de empresa (nome ou CNPJ): botão no canto inferior esquerdo que abre a caixa, em vez de ficar no meio do globo */
  (function consulta(t = 0){ const el = $("#orb-busca"); if (!el){ if (t < 40) setTimeout(() => consulta(t + 1), 150); return; } if ($(".orb-lupa", el)) return;
    const q = $("#orb-q", el), res = $("#orb-res", el);
    el.insertAdjacentHTML("afterbegin", `<button type="button" class="orb-lupa" aria-label="Consultar empresa por nome ou CNPJ" title="Consultar empresa por nome ou CNPJ"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><span>Consultar</span></button>`);
    if (q){ q.placeholder = "Nome ou CNPJ da empresa"; q.setAttribute("aria-label", "Consultar empresa: nome ou CNPJ"); }
    const abre = on => { el.classList.toggle("aberta", on); if (on && q) setTimeout(() => q.focus(), 30); if (!on && res) res.hidden = true; };
    $(".orb-lupa", el).onclick = () => abre(!el.classList.contains("aberta"));
    if (q) q.addEventListener("blur", () => setTimeout(() => { if (!q.value.trim() && document.activeElement !== q) abre(false); }, 200));
    if (q) q.addEventListener("keydown", e => { if (e.key === "Escape"){ q.value = ""; abre(false); } }); })();

  /* ---------- notas (com cache) ---------- */
  let cache = {t: 0, m: new Map(), emp: null};
  function notas(now){ if (now - cache.t < 2500 && cache.m.size === S.suppliers.length) return cache; const m = new Map();
    S.suppliers.forEach(s => { try{ const f = ESG.fornecedor(s), r = riskOf(s); m.set(s.id, {nota: f.semDados ? null : f.nota, flag: r.level === "alto" || /desmat|Terra Ind|escravo|lista suja|embarg/i.test(r.reasons.map(x => x.txt).join(" ")) && f.nota < 75}); }catch(e){} });
    let emp = null; try{ const a = ESGC.avaliar(); emp = {nota: a.cons, flag: a.flags.some(x => x.lvl === "alto")}; }catch(e){}
    cache = {t: now, m, emp}; return cache; }
  const corNota = v => v == null ? COR.cinza : v >= 75 ? COR.verde : v >= 50 ? COR.ouro : COR.lama;
  window.ORB_COR = s => { const x = cache.m.get(s.id); return x ? corNota(x.nota) : null; };

  /* ---------- desenho da natureza ---------- */
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  function arvore(ctx, x, y, h, cor, sway){ ctx.save(); ctx.translate(x, y); ctx.rotate(sway);
    ctx.fillStyle = "#5B3A1E"; ctx.fillRect(-h * .07, -h * .32, h * .14, h * .32);
    ctx.fillStyle = cor; ctx.beginPath(); ctx.moveTo(0, -h); ctx.lineTo(h * .38, -h * .32); ctx.lineTo(-h * .38, -h * .32); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -h * 1.18); ctx.lineTo(h * .3, -h * .62); ctx.lineTo(-h * .3, -h * .62); ctx.closePath(); ctx.fill(); ctx.restore(); }
  function toco(ctx, x, y, h){ ctx.fillStyle = "#6B4A2B"; ctx.fillRect(x - h * .12, y - h * .25, h * .24, h * .25); ctx.fillStyle = "#C9A66B"; ctx.beginPath(); ctx.ellipse(x, y - h * .25, h * .12, h * .05, 0, 0, 7); ctx.fill(); }
  function bandeira(ctx, x, y, h, now){ const w = Math.sin(now / 300) * 1.5; ctx.strokeStyle = "#E6E8EC"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h); ctx.stroke();
    ctx.fillStyle = COR.verm; ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x + h * .6, y - h * .82 + w); ctx.lineTo(x, y - h * .62); ctx.closePath(); ctx.fill(); }
  function natureza(ctx, x, y, nota, flag, R, now, seed){
    const rnd = i => { const v = Math.sin(seed * 9301 + i * 49297) * 233280; return v - Math.floor(v); };
    if (nota == null){ ctx.save(); ctx.setLineDash([3, 3]); ctx.strokeStyle = rgba(COR.cinza, .7); ctx.beginPath(); ctx.arc(x, y, R * .7, 0, 7); ctx.stroke(); ctx.restore(); return; }
    if (nota >= 50){ /* floresta (verde) ou cerrado (dourado) */
      const verde = nota >= 75, g = ctx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, rgba(verde ? COR.folha : COR.ouro, .55)); g.addColorStop(1, rgba(verde ? COR.verde : COR.ouro, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill();
      const n = verde ? 3 + Math.round((nota - 75) / 6) : 2, h = R * (verde ? .55 : .42);
      for (let i = 0; i < n; i++){ const a = rnd(i) * 6.28, dd = R * (.25 + rnd(i + 9) * .45), sw = Math.sin(now / 900 + i) * .05;
        if (flag && i % 2) toco(ctx, x + Math.cos(a) * dd, y + Math.sin(a) * dd * .6 + h * .3, h); else arvore(ctx, x + Math.cos(a) * dd, y + Math.sin(a) * dd * .6 + h * .3, h * (.8 + rnd(i + 3) * .4), verde ? (i % 2 ? COR.mata : COR.verde) : "#B08A2E", sw); }
    } else { /* brejo: lama e água parada, cores fracas, bolhas */
      ctx.save(); ctx.globalAlpha = .75; for (let i = 0; i < 4; i++){ const g = ctx.createRadialGradient(x + (rnd(i) - .5) * R * .6, y + (rnd(i + 5) - .5) * R * .4, 0, x, y, R * (.6 + rnd(i + 2) * .4));
        g.addColorStop(0, rgba(i % 2 ? COR.brejo : COR.lama, .55)); g.addColorStop(1, rgba(COR.brejo, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x + (rnd(i) - .5) * R * .5, y + (rnd(i + 7) - .5) * R * .3, R * (.6 + rnd(i + 1) * .4), R * (.35 + rnd(i + 4) * .25), rnd(i + 8), 0, 7); ctx.fill(); }
      for (let i = 0; i < 4; i++){ const t = ((now / 1600 + rnd(i + 11)) % 1); ctx.strokeStyle = rgba("#C8C3A0", .6 * (1 - t)); ctx.beginPath(); ctx.arc(x + (rnd(i + 13) - .5) * R, y - t * R * .5, 1 + rnd(i) * 2, 0, 7); ctx.stroke(); }
      for (let i = 0; i < 2; i++) toco(ctx, x + (rnd(i + 20) - .5) * R * .8, y + R * .1, R * .4);
      ctx.restore(); }
    if (flag) bandeira(ctx, x + R * .35, y - R * .05, R * .7, now);
  }
  EXT_ORB.push((ctx, now, list) => {
    const N = notas(now), Rb = Math.max(12, Math.min(48, 10 + G.k * 3.2));
    /* continentes verdes e Brasil em destaque */
    ctx.save(); ctx.beginPath(); G.countries.forEach(f => { if (f !== G.brazil) G.path(f); }); ctx.fillStyle = "rgba(46,158,91,.30)"; ctx.fill();
    ctx.beginPath(); G.path(G.brazil); const gb = ctx.createLinearGradient(0, 0, G.w, G.h); gb.addColorStop(0, "rgba(123,198,126,.42)"); gb.addColorStop(1, "rgba(27,94,32,.42)"); ctx.fillStyle = gb; ctx.fill();
    ctx.beginPath(); G.path(G.brazil); ctx.strokeStyle = rgba(COR.ouro, .65); ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
    /* natureza de cada empresa da cadeia */
    list.forEach(s => { if (!visible(s.lng, s.lat)) return; const p = G.proj([s.lng, s.lat]), x = N.m.get(s.id) || {}; natureza(ctx, p[0], p[1], x.nota, x.flag, Rb * (s.nivel === "N1" ? 1 : .8), now, s.id.length + s.id.charCodeAt(s.id.length - 1)); });
    /* a empresa avaliada: maior */
    const CL = CLI(); if (visible(CL.lng, CL.lat) && N.emp){ const p = G.proj([CL.lng, CL.lat]); natureza(ctx, p[0], p[1], N.emp.nota, N.emp.flag, Rb * 1.6, now, 7);
      ctx.strokeStyle = COR.ouro; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p[0], p[1], Rb * .45, 0, 7); ctx.stroke(); G.empXY = p; }
    else G.empXY = null;
    if (!G.reduce) G.dirty = true;
  });
  /* toque na empresa avaliada (o núcleo só detecta os fornecedores) */
  (() => { const c = $("#globe"); if (!c) return; let p0 = null;
    c.addEventListener("pointerdown", e => { p0 = [e.clientX, e.clientY]; });
    c.addEventListener("pointerup", e => { if (!p0 || Math.hypot(e.clientX - p0[0], e.clientY - p0[1]) > 8 || !G.empXY) return; const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const dE = Math.hypot(G.empXY[0] - x, G.empXY[1] - y), dH = Math.min(99, ...(G.hits || []).map(h => Math.hypot(h.x - x, h.y - y)));
      if (dE < 30 && dE <= dH){ setTimeout(() => { selectSup(null); painel(null); }, 0); } }); })();

  /* ---------- pontos bons (só com evidência registrada) ---------- */
  function fortes(s){ const R = riskOf(s).reasons, tem = re => R.some(r => re.test(r.crit + " " + r.txt)), v = s.invest || {}, sn = k => v[k]?.v, out = [], ac = answersCount(s);
    const ev = S.evidences.filter(e => e.supplierId === s.id), gps = ev.filter(e => PHOTO_TYPES.includes(e.tipo) && e.gps && !(e.distKm > 5));
    if (v.situacao === "Ativa") out.push(["G", "CNPJ ativo na Receita Federal"]);
    if (Object.keys(v).length && !tem(/lista|CEIS|CNEP|Cadastro de Empregadores|\bPEP\b|embarg/i)) out.push(["G", "Sem registro em listas restritivas, sanções ou embargos"]);
    if (s.nda?.aceito) out.push(["G", "NDA e termo LGPD assinados"]);
    if (ac.total && ac.done / ac.total >= .8) out.push(["G", `Questionário respondido (${ac.done}/${ac.total}): transparência`]);
    if (sn("desmat") === "nao") out.push(["E", "Sem desmatamento após 31/12/2020 na área (verificado)"]);
    if (sn("licenca") === "nao" && sn("contam") === "nao") out.push(["E", "Licença ambiental válida e sem área contaminada registrada"]);
    if (sn("ibama") === "nao") out.push(["E", "Sem embargo ou autuação ambiental"]);
    if (sn("mte") === "nao" && !tem(/trabalh|escravo|infantil|menor/i)) out.push(["S", "Sem indício de trabalho irregular (lista suja e respostas)"]);
    if (sn("ti_uc") === "nao") out.push(["S", "Sem sobreposição com terras indígenas, quilombolas ou unidades de conservação"]);
    if (gps.length >= 3) out.push(["E", `${gps.length} fotos com GPS no local declarado`]);
    return out; }
  /* recomendação para cada problema (base de recomendações do relatório do núcleo) */
  const rec = r => { const ru = (typeof RPT_REC !== "undefined" && RPT_REC.find(([re]) => re.test(r.crit + " " + r.txt))) || (typeof RPT_DEF !== "undefined" ? RPT_DEF : [null, "Tratar o ponto com o fornecedor e documentar o plano de ação."]); return ru[1] + (ru[2] ? ` (${ru[2]})` : ""); };

  /* ---------- painel ESG da empresa ou de um fornecedor ---------- */
  function painel(id){
    let titulo, sub, notaG, P = {E: null, S: null, G: null}, prob = {E: [], S: [], G: []}, bons = {E: [], S: [], G: []}, recs = {E: [], S: [], G: []}, extra = "";
    if (!id){ const a = ESGC.avaliar(), cli = CLI(), A = ESGC.cfg().respostas || {};
      titulo = cli.nome; sub = `Empresa avaliada · ${cli.local} · ${ESGC.PORTES[a.op.porte][0]}`; notaG = a.cons;
      ["E", "S", "G"].forEach(k => P[k] = a.p[k] ?? a.c[k]);
      const pil = t => (ESG.TEMAS.find(x => x.id === t) || ESGCAT.tema(t) || {p: "G"}).p;
      a.flags.forEach(f => { const k = pil(f.tema); prob[k].push(`${f.lvl === "alto" ? "🔴" : "🟡"} ${f.txt}`); recs[k].push(f.acao); });
      ESGC.Q.forEach(([q, t, txt, inv]) => { const v = A[q]?.v ?? A[q], k = ESGC.PIL[t]; if (!(v in ESGC.VAL)) return; const bom = inv ? v === "nao" : v === "sim";
        /* pergunta de risco respondida "não" vira afirmação positiva (não a própria pergunta) */
        const NEG = {e7: "Sem passivo ambiental, área contaminada ou autuação ambiental conhecida", s2: "Sem processos trabalhistas relevantes nem autuações do MTE nos últimos 5 anos", s5: "Sem conflito com comunidades do entorno, povos indígenas ou tradicionais"};
        if (bom) bons[k].push(inv ? (NEG[q] || txt.replace(/\?$/, "")) : txt.replace(/\?$/, "")); else if (!inv && v !== "sim") recs[k].push(`Implantar: ${txt.replace(/\?$/, "").toLowerCase()}`); });
      const mat = a.M.filter(t => t.material); extra = `<p class="sub" style="margin:0">Temas materiais: ${mat.map(t => esc(t.nome.split(" (")[0])).join(", ") || "nenhum"}. Cadeia: ${a.c.n} fornecedores, nota média ${ESGC.n0(a.c.nota)}.</p>`;
    } else { const s = supById(id); if (!s) return; const f = ESG.fornecedor(s);
      titulo = s.nome; sub = `${s.nivel} · ${s.tipo || ""} · ${s.municipio || "—"}/${s.uf || "—"}`; notaG = f.semDados ? null : f.nota; P = {E: f.E, S: f.S, G: f.G};
      ESG.TEMAS.forEach(t => (f.ev[t.id] || []).forEach(r => { prob[t.p].push(`${r.pts >= 4 ? "🔴" : "🟡"} ${r.txt.replace(/ — (SIM|NÃO)\b.*$/, (m, x) => ` → resposta ${x}`).replace(/ — .*$/, "")}`); recs[t.p].push(rec(r)); }));
      fortes(s).forEach(([k, t]) => bons[k].push(t)); }
    const uniq = L => [...new Set(L)];
    const bloco = k => `<div class="nat-pil" style="border-color:${rgba(PIL[k][1], .6)}"><h4><span style="color:${PIL[k][1]}">${PIL[k][0]}</span><span style="color:${corNota(P[k])}">${ESGC.n0(P[k])}</span></h4>
      <div class="nat-tag" style="color:${COR.verm}">Problemas e riscos</div><ul>${uniq(prob[k]).slice(0, 8).map(t => `<li>${esc(t)}</li>`).join("") || "<li class='sub'>Nenhum identificado.</li>"}</ul>
      <div class="nat-tag" style="color:${COR.menta}">Pontos bons e exemplares</div><ul>${uniq(bons[k]).slice(0, 8).map(t => `<li>${esc(t)}</li>`).join("") || "<li class='sub'>Ainda sem evidência registrada.</li>"}</ul>
      <div class="nat-tag" style="color:${COR.ouro}">Recomendações</div><ul>${uniq(recs[k]).slice(0, 6).map(t => `<li>${esc(t)}</li>`).join("") || "<li class='sub'>Manter o monitoramento.</li>"}</ul></div>`;
    const amb = notaG == null ? "em avaliação" : notaG >= 75 ? "nota boa" : notaG >= 50 ? "atenção" : "nota crítica";
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow" style="color:${COR.ouro}">ESG · ${amb}</div><h2>${esc(titulo)} <span style="color:${corNota(notaG)}">${ESGC.n0(notaG)}</span></h2><p class="sub" style="margin:0">${esc(sub)}</p></div></div>
      <div class="sheet-b">${extra}<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px">${["E", "S", "G"].map(bloco).join("")}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">${id ? `<button type="button" class="btn sm" id="nat-dos">Abrir dossiê</button>` : `<button type="button" class="btn sm primary" id="nat-esg">Abrir ESG da empresa</button><button type="button" class="btn sm" id="nat-rel">Relatório</button>`}</div>
      <p class="sub" style="margin:0">Pré-análise automática a partir das evidências e respostas registradas. Não substitui a asseguração independente.</p></div>`);
    const q = (s, f) => { const e = $(s); if (e) e.onclick = f; };
    q("#nat-dos", () => { close(); openSupplier(id, "risco"); }); q("#nat-esg", () => { close(); go("esg"); }); q("#nat-rel", () => { close(); go("esg"); ESGC.ir("relatorio"); });
  }
  /* cartão da empresa no globo, enxuto: sem coordenadas (ficam no Satélite e no dossiê), "por que o risco" vira um botão
     que abre a lista, sem o aviso de "nenhuma foto", botões menores; o × de fechar fica sempre à vista */
  EXT_TARGET.push((s, el) => { el.classList.add("nat-compacto");
    const c = el.querySelector(".coords"); if (c){ const p = c.textContent.split(" · "); if (p.length > 1 && /°/.test(p[0])) c.textContent = p.slice(1).join(" · "); }
    const why = el.querySelector(".why"); if (why && !el.querySelector(".nat-why")){ const lv = riskOf(s).level, n = why.querySelectorAll("li").length, tit = (why.querySelector("b") || {}).textContent || "Por que este risco";
      why.hidden = true; why.insertAdjacentHTML("beforebegin", `<button type="button" class="nat-why nat-why-${lv}" aria-expanded="false">${esc(tit)} · ${n} ▾</button>`);
      const bt = el.querySelector(".nat-why"); bt.onclick = () => { why.hidden = !why.hidden; bt.setAttribute("aria-expanded", String(!why.hidden)); bt.lastChild.textContent = bt.textContent.replace(/[▾▴]$/, why.hidden ? "▾" : "▴"); }; }
    const ph = el.querySelector(".photos"); if (ph && !ph.querySelector("img")) ph.hidden = true; });
  EXT_TARGET.push((s, el) => { const x = cache.m.get(s.id), acts = el.querySelector(".acts"); if (!acts) return;
    acts.insertAdjacentHTML("afterbegin", `<button type="button" class="btn sm" style="border-color:${COR.ouro}" data-nat>ESG <b style="color:${corNota(x?.nota)}">${ESGC.n0(x?.nota)}</b> · riscos e recomendações</button>`);
    el.querySelector("[data-nat]").onclick = () => painel(s.id); });
  window.KT_NAT = {painel, fortes, COR};
})();
