/* ================= REFORMA TRIBUTÁRIA · ABA DO MENU (LEGISLAÇÃO, SEGMENTOS, EMPRESAS E COMERCIAL) =================
   Aba "Reforma tributária" no menu, depois do ESG:
   1. Painel: contagem regressiva até a virada de 2027, próximos passos priorizados (quem abordar primeiro e o que fazer),
      cronologia 2026–2033 e normas que precisam de nova conferência.
   2. Legislação e alíquotas: base normativa em camadas com status e data da última conferência, registro de norma nova ou
      alteração, alíquotas de referência editáveis (valem para todas as simulações), regras da Zona Franca de Manaus e
      fontes oficiais. Norma sem conferência há mais de 30 dias aparece como alerta ("reconfirmada antes de cada execução").
   3. Segmentos: os 20 principais segmentos do Brasil (e "Outros setores") com tendência (aumento, redução ou misto), impactos de redução e de
      aumento de carga, controles, perguntas do roteiro e empresas de referência de cada segmento.
   4. Empresas e prospecção: targets da base e empresas de prospecção da reforma, simulados automaticamente, com pontuação
      pelos sinais de prospect qualificado do treinamento comercial, prioridade, etapa do funil (seleção → abordagem →
      descoberta → encaminhamento → proposta), produto indicado e próxima ação. Cada empresa abre o simulador, o roteiro do
      perfil, o registro da descoberta e gera o diagnóstico preliminar e a proposta de trabalho em PDF.
   5. Roteiro comercial: fluxo da prospecção, 7 perguntas de descoberta, roteiros por perfil, escada de produtos,
      fala do cliente → produto, objeções, o que o comercial não responde e mensagens que funcionam.
   6. Controles: o que toda empresa precisa ter e os controles próprios de cada segmento.
   Dados guardados na configuração "reforma_tributaria" do cliente (empresas, alíquotas, normas) e, para os targets, no próprio
   registro (rt). */
if (window.RT_BASE && window.KT_RT && typeof EXT_VIEWS !== "undefined") (() => {
  const B = RT_BASE, R_ = KT_RT, D = KT_DD, CF = "reforma_tributaria";
  const doc = () => S.config[CF] || {};
  const salvarCfg = patch => { const o = {...doc(), ...patch}; delete o.id; S.config[CF] = o; return save(Store.set("config", CF, o)); };
  const hoje = () => new Date().toISOString().slice(0, 10), br = d => d ? d.slice(0, 10).split("-").reverse().join("/") : "—";
  const dias = d => d ? Math.floor((Date.now() - new Date(d).getTime()) / 864e5) : null;
  const uid = () => "rt" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const PRI = {alta:"var(--bad)", media:"var(--warn)", triagem:"var(--glow)"}, PRIn = {alta:"alta", media:"média", triagem:"triagem"};

  /* ---------- normas: base + registradas + conferências ---------- */
  function normas(){ const C = doc().normas || {}; const L = B.NORMAS.map(n => ({...n, ...(C[n.id] || {}), base:true}));
    Object.entries(C).filter(([id]) => !B.NORMAS.some(n => n.id === id)).forEach(([id, n]) => L.push({id, ...n}));
    return L.map(n => ({...n, idade:dias(n.conferido), alerta:n.status === "pendente" || n.status === "a conferir" || dias(n.conferido) == null || dias(n.conferido) > 30})); }

  /* ---------- empresas: targets da base + prospecção da reforma ---------- */
  /* empresas da prospecção ficam na coleção "rtemp" (uma por registro, isoladas por cliente); as da versão 3.41 (na configuração) migram sozinhas */
  const PROS = () => S.rtemp || [];
  let migrou = false; function migrar(){ if (migrou) return; const E = doc().empresas; if (!E || !Object.keys(E).length || !Store.me || Store.me.canEdit === false) return; migrou = true;
    Promise.all(Object.entries(E).map(([id, o]) => Store.set("rtemp", id, o))).then(() => salvarCfg({empresas:{}})).catch(err => { migrou = false; console.warn("migração rtemp", err); }); }
  const PORTE = 20; /* público-alvo: receita anual a partir de R$ 20 mi */
  function porteDe(x, R){ const ct = x.e.contabil || x.e.rt?.contabil, rb = Math.max(ct?.recBruta || 0, R?.p.rb || 0, (+x.e.receita || 0) * 1e6, (+x.e.fin?.receita || 0) * 1e6), rp = String(x.e.receita?.porte || x.e.porte || "");
    if (x.e.ref) return {ok:true, txt:"grande (referência de mercado)"}; if (rb) return rb >= PORTE * 1e6 ? {ok:true, txt:`receita ${KT_DD.mi(rb)}`} : {ok:false, txt:`receita ${KT_DD.mi(rb)}: abaixo de R$ ${PORTE} mi`};
    if (/micro|pequeno|\bme\b|epp|mei/i.test(rp)) return {ok:false, txt:`porte na Receita: ${rp}`}; return {ok:null, txt:"faturamento a confirmar"}; }
  function empresas(){ migrar();
    const tg = S.suppliers.filter(s => s.nivel === "N3" && s.etapa !== "descartada").map(s => ({k:"t", e:s, id:s.id, nome:s.mandato?.codinome ? `${s.mandato.codinome} · ${s.nome}` : s.nome, com:s.rt?.com || {}}));
    const pr = [...PROS().filter(o => !o.excluida && !o.exemplo), ...PROS().filter(o => !o.excluida && o.exemplo), ...Object.entries(doc().empresas || {}).filter(([id]) => !PROS().some(q => q.id === id)).map(([id, o]) => ({...o, id}))].map(o => ({k:"p", e:o, id:o.id, nome:o.nome, com:o.com || {}}));
    return [...tg, ...pr].map(x => { let R = null; try{ R = R_.simular(x.e); }catch(err){ console.warn(err); }
      /* empresa de referência sem dados próprios: vale a tendência do segmento, não um número simulado */
      const media = x.k === "p" && R && R.p.b.rb == null && !Object.keys(x.e.p || {}).some(k => k !== "seg" && x.e.p[k] !== "");
      const pt = porteDe(x, R), sc = pontua(x, R); if (pt.ok === false){ sc.prio = "triagem"; sc.por.unshift("abaixo do porte-alvo (R$ 20 mi)"); }
      return {...x, R, media, tend:media ? R.p.seg.tend : R?.tend, sc, porte:pt}; }); }
  function perfilDe(x, R){ if (R?.simples) return "Simples Nacional"; const sg = x.com.sinais || {}; if (sg.multi && R?.p.seg.perfil !== "Indústria") return "Grupo com múltiplos CNPJ"; return R?.p.seg.perfil || "Indústria"; }
  function pontua(x, R){ const sg = x.com.sinais || {}, seg = R?.p.seg, pf = perfilDe(x, R); let s = {alta:3, media:2, triagem:1}[B.PERFIS[pf]?.prio || "media"]; const por = [`perfil ${pf} (${B.PERFIS[pf]?.exp || "—"})`];
    B.SINAIS.forEach(([k, t, pts]) => { if (sg[k]){ s += pts; por.push((pts > 0 ? "+" : "") + pts + " " + t.toLowerCase()); } });
    if (R){ if (Math.abs(R.dc2033) > .03 && R.p.b.rb != null){ s += 2; por.push(`+2 variação de carga de ${R_.pp(R.dc2033)}`); } if (!sg.saldo && R.hIcms + R.hPc > 0){ s += 2; por.push("+2 saldo credor informado"); } if (!sg.benef && R.p.benef > 0){ s += 2; por.push("+2 benefício de ICMS informado"); } if (!sg.zfm && R.p.zfm){ s += 1; por.push("+1 Zona Franca de Manaus"); } }
    if (seg && seg.prio === "alta"){ s += 1; por.push(`+1 segmento ${seg.n} de prioridade alta`); }
    const prio = s >= 8 ? "alta" : s >= 5 ? "media" : "triagem"; return {s, prio, por, pf}; }
  const ACAO = {selecao:"Abordar o decisor (não o fiscal) com o gancho do calendário de 2027", abordagem:"Agendar a descoberta de 30 minutos com o roteiro do perfil", descoberta:"Registrar as respostas com as palavras do cliente e encaminhar à equipe técnica", encaminhamento:"Equipe técnica monta a proposta sobre a dor registrada", proposta:"Acompanhar a apresentação e conduzir o fechamento", fechado:"Abrir o projeto e o próximo degrau da escada", retomar:"Retomar na data registrada"};
  const closeLayer = () => { $("#layer").innerHTML = ""; S.rtAberta = null; };
  /* quadros recolhíveis abertos continuam abertos depois de salvar */
  const abertos = root => [...root.querySelectorAll("details[open] > summary")].map(z => z.textContent.trim());
  const reabreDet = (root, L) => L.forEach(t => { const z = [...root.querySelectorAll("details > summary")].find(q => q.textContent.trim() === t); if (z) z.parentElement.open = true; });
  /* abas do sistema: redesenhar a tela mantendo o campo usado na mesma posição e os quadros abertos */
  if (typeof renderView === "function" && !window.__rvPos){ window.__rvPos = true; const _rv = renderView; let ult = null;
    document.addEventListener("change", ev => { const el = ev.target; if (el && el.closest && el.closest("#app") && !el.closest("#layer")) ult = el; }, true);
    window.renderView = renderView = function(){ const app = document.getElementById("app"); if (!app || S.view !== "reforma") return _rv.apply(this, arguments);
      const det = abertos(app), el = ult && document.contains(ult) ? ult : null, sel = el ? (el.closest("label") && el.type === "file" ? null : seletor(el)) : null, top = el ? el.getBoundingClientRect().top : null, sy = scrollY;
      const r = _rv.apply(this, arguments); reabreDet(app, det);
      const novo = sel && app.querySelector(sel); if (novo && top != null){ window.scrollBy(0, novo.getBoundingClientRect().top - top); } else if (Math.abs(scrollY - sy) > 2) window.scrollTo(0, sy);
      return r; }; }
  /* reabrir a ficha sem perder o lugar: guarda o campo usado por último (ou o primeiro visível) e a posição dele na tela */
  let ancora = null;
  document.addEventListener("focusin", ev => { const el = ev.target; if (el && el.closest && el.closest("#layer .sheet-b")) ancora = el; }, true);
  document.addEventListener("change", ev => { const el = ev.target; if (el && el.closest && el.closest("#layer .sheet-b")) ancora = el; }, true);
  const seletor = el => { if (!el || !el.attributes) return null; for (const a of el.attributes) if (/^(data-|id$|name$)/.test(a.name) && a.value) return `${el.tagName.toLowerCase()}[${a.name}="${CSS.escape(a.value)}"]`; return null; };
  const reabrir = id => setTimeout(() => { if (!($("#layer").innerHTML && S.rtAberta === id)) return; const b0 = $("#layer .sheet-b"), sc = b0?.scrollTop || 0;
    let sel = null, top = null; const viz = el => { const r = el.getBoundingClientRect(), rb = b0.getBoundingClientRect(); return r.bottom > rb.top && r.top < rb.bottom; };
    if (b0){ const alvo = ancora && b0.contains(ancora) && viz(ancora) ? ancora : [...b0.querySelectorAll("[data-rtq],[data-rtqn],[data-rtqa],input,select,textarea,button,h3,h4")].find(el => seletor(el) && viz(el));
      sel = seletor(alvo); if (sel) top = alvo.getBoundingClientRect().top; }
    const foco = document.activeElement && b0 && b0.contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName) && document.activeElement.type !== "file" ? seletor(document.activeElement) : null;
    const det = b0 ? abertos(b0) : [];
    abrir(id); const b = $("#layer .sheet-b"); if (!b) return; reabreDet(b, det); b.scrollTop = sc;
    const novo = sel && b.querySelector(sel); if (novo && top != null) b.scrollTop += novo.getBoundingClientRect().top - top;
    if (foco){ const f = b.querySelector(foco); if (f && f !== document.activeElement){ try{ f.focus({preventScroll:true}); }catch(er){} } } }, 60);
  function salvarEmp(x, patch){ if (x.k === "t") return Promise.resolve(D.up(x.e, {rt:patch})).then(() => reabrir(x.id));
    const novo = !PROS().some(q => q.id === x.id); let pr;
    if (novo){ const o = JSON.parse(JSON.stringify(x.e)); o.id = null; const mg = (a, b) => { for (const k in b){ if (b[k] && typeof b[k] === "object" && !Array.isArray(b[k])){ a[k] = a[k] && typeof a[k] === "object" ? a[k] : {}; mg(a[k], b[k]); } else a[k] = b[k]; } return a; }; const z = mg(o, patch); const { id: _i, ...semId } = z; pr = Store.set("rtemp", x.id, semId); }
    else pr = Store.update("rtemp", x.id, patch);
    return save(pr).then(() => reabrir(x.id)); }

  /* ---------- estilo ---------- */
  const st = document.createElement("style");
  st.textContent = `#rtab .rt-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;align-items:start}
    #rtab .rt-l{margin:4px 0 0;padding-left:18px;font-size:12.5px;display:flex;flex-direction:column;gap:3px}
    #rtab .rt-chip{display:inline-block;border-radius:99px;padding:2px 9px;font-size:11.5px;font-weight:700;border:1px solid currentColor}
    #rtab .rt-crono{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}
    #rtab .rt-crono>div{border:1px solid var(--line-2);border-radius:10px;padding:10px;font-size:12px}
    #rtab .rt-crono>div.on{border-color:var(--glow);background:rgba(56,182,255,.08)}
    #rtab .rt-crono b{display:block;font-size:13px;margin-bottom:2px}
    #rtab .tbl td{vertical-align:top} #rtab .rt-big{font-family:var(--f-mono);font-size:30px;font-weight:700;color:var(--glow)}
    nav.tabs [data-go="reforma"] svg{stroke:#38B6FF;fill:none}
    .rt-form>label{display:flex;flex-direction:column;gap:3px;font-size:12.5px;min-width:0}
    .rt-form>label>input,.rt-form>label>select,.rt-form>label>textarea{width:100%;max-width:100%;min-width:0;box-sizing:border-box}`;
  document.head.appendChild(st);
  /* ---------- aba no menu ---------- */
  (() => { const nav = $("nav.tabs"); if (!nav || $("[data-go=reforma]", nav)) return; const ref = $("[data-go=esg]", nav) || $("[data-go=impairment]", nav);
    const bt = `<button type="button" data-go="reforma" title="Reforma tributária: legislação, segmentos, empresas e comercial"><svg viewBox="0 0 24 24"><path d="M4 20h16"/><path d="M6 20V10l6-5 6 5v10"/><path d="M10 20v-5h4v5"/><path d="M9 11h6"/></svg>Reforma tributária</button>`;
    if (ref) ref.insertAdjacentHTML("afterend", bt); else nav.insertAdjacentHTML("beforeend", bt);
    const v = document.querySelector("main .view:last-of-type") || document.querySelector("main"); if (!$("#v-reforma")) v.insertAdjacentHTML("afterend", `<section class="view" id="v-reforma" data-view="reforma" hidden data-sem-termos><div class="pad"><div id="rtab"></div></div></section>`);
    $("[data-go=reforma]", nav).onclick = () => go("reforma"); })();

  const TABS = [["cadastro", "1. Cadastro"], ["empresas", "2. Empresas"], ["estudo", "3. Estudo geral"], ["painel", "4. Prospecção"], ["segmentos", "5. Segmentos"], ["comercial", "6. Comercial"], ["leis", "7. Legislação"], ["controles", "8. Controles"]];
  const chip = (t, c) => `<span class="rt-chip" style="color:${c}">${esc(t)}</span>`;
  const tendChip = t => chip(R_.tendTxt(t).replace("tende a ", ""), R_.tendCor(t));

  /* ---------- 1. painel ---------- */
  function vPainel(){ const L = empresas(), N = normas(), d27 = Math.ceil((new Date("2027-01-01") - Date.now()) / 864e5), ano = new Date().getFullYear();
    const fila = L.filter(x => !["fechado"].includes(x.com.etapa)).sort((a, b) => b.sc.s - a.sc.s).slice(0, 10), al = N.filter(n => n.alerta);
    const cnt = p => L.filter(x => x.sc.prio === p).length;
    return `<div class="dd-kpis">${R_.kpis ? "" : ""}<div class="dd-k"><span>Até a virada de 2027</span><b class="rt-big">${d27 > 0 ? d27 + " dias" : "em vigor"}</b><small>CBS cheia, PIS e Cofins extintos, split payment</small></div>
      <div class="dd-k"><span>Empresas avaliadas</span><b>${L.length}</b><small>${cnt("alta")} prioridade alta · ${cnt("media")} média · ${cnt("triagem")} triagem</small></div>
      <div class="dd-k"><span>Tendência na carteira</span><b>${L.filter(x => x.tend === "aumento").length} ↑ · ${L.filter(x => x.tend === "reducao").length} ↓ · ${L.filter(x => x.tend === "misto").length} ±</b><small>aumento · redução · misto (sistema pleno)</small></div>
      <div class="dd-k"><span>Normas a reconferir</span><b style="color:${al.length ? "var(--warn)" : "var(--ok)"}">${al.length}</b><small>pendentes, a conferir ou sem conferência há 30 dias</small></div></div>
    <div class="card" style="display:flex;flex-direction:column;gap:8px;margin-top:14px"><h3 style="margin:0">Próximos passos priorizados</h3><p class="sub" style="margin:0;font-size:12px">Ordem de abordagem pela pontuação: perfil de exposição, sinais de prospect qualificado, variação de carga, benefícios, saldos credores e segmento. Volume qualificado, não volume bruto.</p>
      ${fila.length ? `<div class="tbl"><table><thead><tr><th>#</th><th>Empresa</th><th>Prioridade</th><th>Etapa</th><th>Próxima ação</th><th>Produto</th><th></th></tr></thead><tbody>${fila.map((x, i) => `<tr><td>${i + 1}</td><td><b>${esc(x.nome)}</b><div class="sub" style="margin:0;font-size:11px">${esc(x.R?.p.seg.n || "")} · ${esc(x.sc.pf)}</div></td><td>${chip(PRIn[x.sc.prio] + " · " + x.sc.s, PRI[x.sc.prio])}</td><td style="font-size:12px">${esc((B.FUNIL.find(f => f[0] === (x.com.etapa || "selecao")) || [])[1] || "Seleção")}</td>
        <td style="font-size:12px;min-width:200px">${esc(x.com.etapa === "retomar" && x.com.retomar ? `Retomar em ${br(x.com.retomar)}` : ACAO[x.com.etapa || "selecao"])}${x.com.proximo ? `<div class="sub" style="margin:0;font-size:11px">${esc(x.com.proximo)}</div>` : ""}</td><td style="font-size:12px">${esc(B.PRODUTOS[x.R ? R_.produto(x.e, x.R) : "diag"].n)}</td><td><button type="button" class="btn sm" data-rt-abrir="${x.id}">Abrir</button></td></tr>`).join("")}</tbody></table></div>` : `<div class="empty">Nenhuma empresa ainda. Em <b>Empresas e prospecção</b>, inclua as empresas de referência dos 20 segmentos ou cadastre uma nova.</div>`}</div>
    <div class="card" style="display:flex;flex-direction:column;gap:8px;margin-top:14px"><h3 style="margin:0">Cronologia da transição</h3><div class="rt-crono">${B.MARCOS.filter(m => !/-0[48]-/.test(m[0])).map(([d, t, x]) => `<div class="${+d.slice(0, 4) === ano ? "on" : ""}"><span class="sub" style="margin:0">${d.slice(0, 4)}</span><b>${esc(t)}</b>${esc(x)}</div>`).join("")}</div>
      <p class="sub" style="margin:0;font-size:12px">As decisões de preço, contrato, sistema e estrutura societária precisam estar tomadas antes de 2027. Depois disso a empresa não decide mais: ela reage.</p></div>
    ${al.length ? `<div class="card" style="display:flex;flex-direction:column;gap:6px;margin-top:14px"><h3 style="margin:0">Normas para reconferir antes de usar</h3><ul class="rt-l">${al.map(n => `<li><b>${esc(n.norma)}</b> · ${esc(n.status)}${n.conferido ? ` · conferida em ${br(n.conferido)}` : " · sem conferência registrada"}</li>`).join("")}</ul><button type="button" class="btn sm" data-rt-tab="leis" style="align-self:flex-start">Ir para Legislação e alíquotas</button></div>` : ""}`; }

  /* ---------- 2. empresas ---------- */
  function vEmpresas(){ const f = S.rtF || {}, L = empresas().filter(x => (!f.seg || x.R?.p.seg.id === f.seg) && (!f.tend || x.tend === f.tend) && (!f.prio || x.sc.prio === f.prio) && (f.porte === "todos" || x.porte.ok !== false) && (!f.q || nrmz(x.nome).includes(nrmz(f.q))) && (!f.rf || (window.KT_RTPB && x.R && KT_RTPB.nivel(x.e, x.R) === f.rf)));
    const met = x => { if (!x.R) return {dc:0, de:0, ev:0}; return {dc:x.R.dc2033 || 0, de:x.R.de2033 || 0, ev:x.R.dEV || 0}; }, ORD = {sobe:(a, b) => met(b).dc - met(a).dc, cai:(a, b) => met(a).dc - met(b).dc, ebneg:(a, b) => met(a).de - met(b).de, ebpos:(a, b) => met(b).de - met(a).de, valor:(a, b) => Math.abs(met(b).ev) - Math.abs(met(a).ev)};
    const ordem = ORD[f.ord] || ((a, b) => b.sc.s - a.sc.s); L.sort((a, b) => (a.e.exemplo ? 1 : 0) - (b.e.exemplo ? 1 : 0) || ordem(a, b));
    const ref = B.SEG.reduce((a, s) => a + s.emp.length, 0), ja = PROS().filter(o => o.ref).length;
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:flex-end"><div><h3 style="margin:0">Empresas e prospecção</h3><p class="sub" style="margin:2px 0 0;font-size:12px">Targets da base e empresas em prospecção para os trabalhos de reforma tributária, simulados e priorizados automaticamente.</p></div>
        <div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn sm primary" id="rt-nova">Nova empresa</button>${PROS().some(o => o.exemplo) ? "" : `<button type="button" class="btn sm" id="rt-ex">Incluir as empresas-modelo</button>`}${(() => { const tem = new Set(PROS().map(o => nrmz(o.nome))), G = B.SEG.map(sg => [sg, sg.emp.filter(([n]) => !tem.has(nrmz(n)))]).filter(g => g[1].length), n = G.reduce((a, g) => a + g[1].length, 0);
          return n ? `<select id="rt-refsel" title="Empresas de oportunidade: inclua uma a uma, conforme a necessidade" style="max-width:260px"><option value="">Oportunidades (${n}): escolha…</option>${G.map(([sg, L]) => `<optgroup label="${esc(sg.n)}">${L.map(([nome, uf]) => `<option value="${esc(sg.id)}|${esc(nome)}|${esc(uf || "")}">${esc(nome)}${uf ? ` · ${esc(uf)}` : ""}</option>`).join("")}</optgroup>`).join("")}</select><button type="button" class="btn sm" id="rt-ref1">Incluir</button>` : ""; })()}</div></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><input id="rt-q" placeholder="Buscar empresa" value="${esc(f.q || "")}" style="max-width:200px">
        <select data-rtf="seg"><option value="">Todos os segmentos</option>${B.SEG.map(s => `<option value="${s.id}" ${f.seg === s.id ? "selected" : ""}>${esc(s.n)}</option>`).join("")}</select>
        <select data-rtf="tend"><option value="">Aumento e redução</option><option value="aumento" ${f.tend === "aumento" ? "selected" : ""}>Aumento de carga</option><option value="reducao" ${f.tend === "reducao" ? "selected" : ""}>Redução de carga</option><option value="misto" ${f.tend === "misto" ? "selected" : ""}>Efeito misto</option><option value="neutro" ${f.tend === "neutro" ? "selected" : ""}>Neutro</option></select>
        <select data-rtf="porte"><option value="">A partir de R$ 20 mi de receita</option><option value="todos" ${f.porte === "todos" ? "selected" : ""}>Todos os portes</option></select><select data-rtf="prio"><option value="">Todas as prioridades</option>${["alta", "media", "triagem"].map(p => `<option value="${p}" ${f.prio === p ? "selected" : ""}>Prioridade ${PRIn[p]}</option>`).join("")}</select>
        <select data-rtf="ord"><option value="">Ordenar por prioridade</option>${[["sobe", "Maior aumento de carga"], ["cai", "Maior redução de carga"], ["ebneg", "Maior perda no EBITDA (R$)"], ["ebpos", "Maior ganho no EBITDA (R$)"], ["valor", "Maior impacto no valor da empresa"]].map(([k, n]) => `<option value="${k}" ${f.ord === k ? "selected" : ""}>${n}</option>`).join("")}</select>
        ${window.KT_RTPB ? `<select data-rtf="rf"><option value="">Todos os níveis de impacto</option>${[["red", "Só red flags (impacto muito alto)"], ["aten", "Atenção (impacto relevante)"], ["oport", "Oportunidade (redução relevante)"], ["neutro", "Neutro"]].map(([k, n]) => `<option value="${k}" ${f.rf === k ? "selected" : ""}>${n}</option>`).join("")}</select>` : ""}</div>
      ${L.length ? `<div class="tbl"><table><thead><tr><th>Empresa</th><th>Segmento</th><th>Tendência</th><th class="dd-num">Carga atual → 2033</th><th class="dd-num">EBITDA 2033</th><th>Prioridade</th><th>Etapa</th><th></th></tr></thead><tbody>${L.map(x => `<tr><td><b>${esc(x.nome)}</b>${(() => { if (!window.KT_RTPB || !x.R) return ""; const n = KT_RTPB.nivel(x.e, x.R); return n === "red" || n === "oport" ? ` <span style="background:${KT_RTPB.NIV[n][1]};color:#fff;font-size:10.5px;font-weight:800;padding:2px 7px;border-radius:99px;white-space:nowrap">${n === "red" ? "RED FLAG" : "OPORTUNIDADE"}</span>` : ""; })()}<div class="sub" style="margin:0;font-size:11px">${x.k === "t" ? "target da base" : x.e.exemplo ? "<b>empresa-modelo (exemplo)</b>" : x.e.ref ? "empresa de referência do mercado" : "prospecção"}${x.e.uf ? " · " + esc(x.e.uf) : ""} · ${esc(x.R?.p.reg || "")} · <span style="${x.porte.ok === false ? "color:var(--warn)" : ""}">${esc(x.porte.txt)}</span>${(x.e.fiscal || x.e.rt?.fiscal) ? " · <b>dados fiscais</b>" : ""}</div></td>
        <td style="font-size:12px">${esc(x.R?.p.seg.n || "—")}</td><td>${x.tend ? tendChip(x.tend) : "—"}${x.media ? `<div class="sub" style="margin:2px 0 0;font-size:11px">do segmento</div>` : ""}</td><td class="dd-num" style="white-space:nowrap">${x.R ? `${R_.pcs(x.R.atual)} → ${R_.pcs(x.R.fim.c)}<div class="sub" style="margin:0;font-size:11px">${R_.pp(x.R.dc2033)}${x.media ? " · médio" : ""}</div>` : "—"}</td><td class="dd-num">${x.R && x.R.p.rb ? D.mi(x.R.de2033) : "—"}</td>
        <td>${chip(PRIn[x.sc.prio] + " · " + x.sc.s, PRI[x.sc.prio])}</td><td style="font-size:12px">${esc((B.FUNIL.find(f2 => f2[0] === (x.com.etapa || "selecao")) || [])[1])}</td><td><button type="button" class="btn sm" data-rt-abrir="${x.id}">Abrir</button></td></tr>`).join("")}</tbody></table></div>` : `<div class="empty">Nenhuma empresa no filtro.</div>`}
      <p class="sub" style="margin:0;font-size:11.5px">Empresas de referência: grandes empresas brasileiras de cada segmento, para prospecção. A tendência delas é a do segmento (parâmetros médios), não estimativa da empresa: o número só sai do diagnóstico com os dados dela.</p></div>`; }
  const nrmz = t => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  /* cadastro da empresa: empresa (CNPJ e Receita Federal, CNAE principal e secundários → segmento), cliente (contato) e consultor */
  /* cadastro da empresa: nova (sem id) ou edição (com id), no mesmo formulário já preenchido */
  function novaEmpresa(edId){ const CO = doc().consultores || [], X = typeof edId === "string" ? PROS().find(o => o.id === edId) : null;
    const segOpts = sel => B.SEG.map(s => `<option value="${s.id}" ${sel === s.id ? "selected" : ""}>${esc(s.n)}</option>`).join("");
    sheet(`<div class="sheet-h"><div><div class="eyebrow">Reforma tributária · cadastro</div><h2>${X ? "Editar cadastro" : "Nova empresa"}</h2></div><button type="button" class="x" data-x aria-label="Fechar">×</button></div>
    <div class="sheet-b" style="display:flex;flex-direction:column;gap:12px">
      <div class="card rt-form" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px"><b style="grid-column:1/-1">Empresa</b>
        <label>CNPJ<input id="rtn-doc" inputmode="numeric" placeholder="digite e toque em Buscar"></label><div style="display:flex;align-items:flex-end"><button type="button" class="btn sm primary" id="rtn-rf">Buscar na Receita Federal</button></div>
        <label>Razão social<input id="rtn-nome"></label><label>Nome fantasia<input id="rtn-fant"></label><label>UF<input id="rtn-uf" maxlength="2"></label><label>Município<input id="rtn-mun"></label>
        <label>CNAE principal<input id="rtn-cnae" placeholder="ex.: 69.20-6-01"></label><label style="grid-column:span 2">CNAEs secundários (um por linha)<textarea id="rtn-sec" rows="2" placeholder="preenchido pela Receita"></textarea></label>
        <label>Segmento<select id="rtn-seg">${segOpts("")}</select></label><label>Outro segmento (se "Outros setores")<input id="rtn-segn" placeholder="ex.: Agência de publicidade"></label>
        <label>Grupo econômico<select id="rtn-grp"><option value="">— nenhum —</option>${Object.entries(doc().grupos || {}).map(([gi, g]) => `<option value="${gi}">${esc(g.nome)}</option>`).join("")}</select></label><label>Regime<select id="rtn-reg"><option>Lucro real</option><option>Lucro presumido</option><option>Simples Nacional</option></select></label>
        <label>Receita bruta anual (R$ mi)<input id="rtn-rb" type="number" step="any" placeholder="público-alvo: a partir de 20"></label><label>EBITDA (R$ mi)<input id="rtn-eb" type="number" step="any"></label><label>Funcionários<input id="rtn-func" type="number"></label>
        <div id="rtn-segs" class="sub" style="grid-column:1/-1;margin:0;font-size:12px"></div></div>
      <div class="card rt-form" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px"><b style="grid-column:1/-1">Zona Franca de Manaus</b>
        <label>Produção na Zona Franca de Manaus?<select id="rtn-zfm"><option value="nao">Não</option><option value="total">Sim, toda a produção na ZFM</option><option value="misto">Parte na ZFM e parte no restante do país</option><option value="alc">Área de Livre Comércio</option></select></label>
        <label>Receita produzida na ZFM (%)<input id="rtn-zsh" type="number" min="1" max="99" placeholder="só se for parte"></label>
        <label>Natureza dos produtos da ZFM<select id="rtn-zpct"><option value="55">Bem de consumo final (55%)</option><option value="75">Bem intermediário (75%)</option><option value="90.25">Bem de capital (90,25%)</option><option value="100">Informática e outros (100%)</option></select></label>
        <label>IPI do produto na Tipi de 31/12/2023<select id="rtn-zipi"><option value="nao">Abaixo de 6,5%</option><option value="sim">6,5% ou mais</option></select></label>
        <label>Segmento da unidade fora da ZFM<select id="rtn-zfora"><option value="">o mesmo da empresa</option>${B.SEG.map(s => `<option value="${s.id}">${esc(s.n)}</option>`).join("")}</select></label>
        <p class="sub" style="grid-column:1/-1;margin:0;font-size:12px">Com parte da produção na ZFM, o estudo é feito em duas unidades (ZFM e restante do país), com as regras e os benefícios de cada uma, e somado no fim. O percentual do crédito presumido de IBS depende da natureza do bem (art. 450 da LC 214/2025).</p></div>
      <div class="card rt-form" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px"><b style="grid-column:1/-1">Cliente (contato na empresa)</b>
        <label>Nome<input id="rtn-cn"></label><label>Cargo<input id="rtn-cc" placeholder="ex.: CFO, sócio, controller"></label><label>E-mail<input id="rtn-ce" type="email"></label><label>WhatsApp<input id="rtn-ct" inputmode="tel"></label></div>
      <div class="card rt-form" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px"><b style="grid-column:1/-1">Consultor responsável</b>
        <label>Consultor da equipe<select id="rtn-cons"><option value="">— escolher ou preencher abaixo —</option>${CO.map((c, i) => `<option value="${i}">${esc(c.nome)}</option>`).join("")}</select></label>
        <label>Nome<input id="rtn-kn"></label><label>E-mail<input id="rtn-ke" type="email"></label><label>WhatsApp<input id="rtn-kt" inputmode="tel"></label></div>
      <p id="rtn-info" class="sub" style="margin:0;font-size:12px"></p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" id="rtn-ok">${X ? "Salvar alterações" : "Cadastrar e ir para documentos e perguntas"}</button></div></div>`);
    let rf = X?.rf || null; const v = id => ($("#" + id)?.value || "").trim();
    if (X){ const P = X.p || {}, cl = X.cliente || {}, k = X.com?.consultor || {}, put = (id, val) => { const el = $("#" + id); if (el && val != null) el.value = val; };
      [["rtn-doc", X.doc], ["rtn-nome", X.nome], ["rtn-fant", X.fantasia], ["rtn-uf", X.uf], ["rtn-mun", X.municipio], ["rtn-cnae", X.cnae], ["rtn-sec", (X.cnaesSec || []).join("\n")], ["rtn-seg", P.seg], ["rtn-segn", P.segNome],
        ["rtn-reg", X.regime], ["rtn-grp", X.grupoId || ""], ["rtn-rb", X.receita], ["rtn-eb", X.ebitda], ["rtn-func", X.funcionarios], ["rtn-zfm", P.zfmModo || "nao"], ["rtn-zsh", P.zfmShare], ["rtn-zpct", P.zfmPct], ["rtn-zipi", P.zfmIpiAlto], ["rtn-zfora", P.segFora],
        ["rtn-cn", cl.nome], ["rtn-cc", cl.cargo], ["rtn-ce", cl.email], ["rtn-ct", cl.tel], ["rtn-kn", k.nome], ["rtn-ke", k.email], ["rtn-kt", k.tel]].forEach(([i, val]) => put(i, val)); }
    const mostraSegs = () => { const L = B.segsDe({cnae:v("rtn-cnae"), cnaesSec:v("rtn-sec").split(/\n/).filter(Boolean), rf:rf ? {...rf, cnaesSec:v("rtn-sec").split(/\n/).filter(Boolean)} : null});
      $("#rtn-segs").innerHTML = L.length ? `Segmento pelo CNAE: ${L.map(x => `<b>${esc(x.seg.n)}</b> (${x.tipo} ${esc(x.cnae)}${x.desc ? " · " + esc(x.desc) : ""})`).join(" · ")}` : "Informe o CNAE para identificar o segmento.";
      if (L[0]) $("#rtn-seg").value = L[0].seg.id; };
    $("#rtn-cnae").onchange = mostraSegs; $("#rtn-sec").onchange = mostraSegs;
    $("#rtn-uf").onchange = () => { if (v("rtn-uf").toUpperCase() === "AM" && $("#rtn-zfm").value === "nao") $("#rtn-zfm").value = "total"; };
    $("#rtn-cons").onchange = () => { const c = CO[+$("#rtn-cons").value]; if (!c) return; $("#rtn-kn").value = c.nome || ""; $("#rtn-ke").value = c.email || ""; $("#rtn-kt").value = c.tel || ""; };
    $("#rtn-rf").onclick = async () => { const d = v("rtn-doc").replace(/\D/g, ""); if (d.length !== 14) return toast("CNPJ com 14 dígitos"); const inf = $("#rtn-info"); inf.textContent = "Consultando a Receita Federal…";
      try{ rf = await ORG.receita(d); $("#rtn-nome").value = rf.razao || ""; $("#rtn-fant").value = rf.fantasia || ""; $("#rtn-uf").value = rf.uf || ""; $("#rtn-mun").value = rf.municipio || ""; $("#rtn-cnae").value = rf.cnae || ""; $("#rtn-sec").value = (rf.cnaesSec || []).join("\n"); if (rf.simples) $("#rtn-reg").value = "Simples Nacional"; if (rf.uf === "AM") $("#rtn-zfm").value = "total";
        mostraSegs(); inf.innerHTML = `${esc(rf.situacao || "")} · porte ${esc(rf.porte || "—")} · capital ${KT_DD.mi(rf.capital || 0)}${rf.simples ? " · <b>optante do Simples</b>" : ""} · ${(rf.socios || []).length} sócio(s)${/micro|pequeno|\bme\b|epp/i.test(rf.porte || "") ? ` · <b style="color:var(--warn)">porte abaixo do público-alvo (R$ ${PORTE} mi)</b>` : ""} · ${esc(rf.fonte || "")}`; }
      catch(e){ inf.textContent = "Consulta indisponível agora: preencha à mão."; } };
    /* CNPJ completo: consulta pública automática (Receita Federal) */
    $("#rtn-doc").addEventListener("change", () => { if (v("rtn-doc").replace(/\D/g, "").length === 14) $("#rtn-rf").click(); });
    if (!X) mostraSegs(); else $("#rtn-segs").textContent = "Segmento atual mantido; altere o CNAE para ver a sugestão pelo CNAE.";
    $("#rtn-ok").onclick = () => { if (!v("rtn-nome")) return toast("Informe a razão social"); const id = X ? X.id : uid(), sec = v("rtn-sec").split(/\n/).map(x => x.trim()).filter(Boolean);
      const o = {nome:v("rtn-nome"), fantasia:v("rtn-fant"), doc:v("rtn-doc"), uf:v("rtn-uf").toUpperCase(), municipio:v("rtn-mun"), cnae:v("rtn-cnae"), cnaesSec:sec, regime:v("rtn-reg"), receita:v("rtn-rb"), ebitda:v("rtn-eb"), funcionarios:v("rtn-func"), grupoId:v("rtn-grp"),
        p:{seg:v("rtn-seg"), ...(v("rtn-segn") ? {segNome:v("rtn-segn")} : {}), zfmModo:v("rtn-zfm"), ...(v("rtn-zfm") !== "nao" ? {zfmPct:v("rtn-zpct"), zfmIpiAlto:v("rtn-zipi"), ...(v("rtn-zfm") === "misto" ? {zfmShare:v("rtn-zsh") || "50", ...(v("rtn-zfora") ? {segFora:v("rtn-zfora")} : {})} : {})} : {})}, cliente:{nome:v("rtn-cn"), cargo:v("rtn-cc"), email:v("rtn-ce"), tel:v("rtn-ct")},
        com:{etapa:"selecao", decisor:[v("rtn-cn"), v("rtn-cc")].filter(Boolean).join(" · "), criado:hoje(), criadoPor:Store.me?.email || "", consultor:{nome:v("rtn-kn"), email:v("rtn-ke").toLowerCase(), tel:v("rtn-kt")}}, ...(rf ? {rf:{...rf, socios:(rf.socios || []).slice(0, 10), em:hoje()}} : {})};
      if (X){ const {id:_i, ...velho} = X, ZK = ["zfmPct", "zfmIpiAlto", "zfmShare", "segFora", "segNome"], pv = {...(velho.p || {})}; ZK.forEach(z => delete pv[z]);
        const novo = {...velho, ...o, p:{...pv, ...o.p}, com:{...(velho.com || {}), decisor:o.com.decisor, consultor:o.com.consultor}, ...(o.rf || velho.rf ? {rf:o.rf || velho.rf} : {})};
        return save(Store.set("rtemp", id, novo)).then(() => { closeLayer(); toast("Cadastro atualizado"); renderView(); setTimeout(() => abrir(id), 300); }); }
      save(Store.set("rtemp", id, o)).then(() => { closeLayer(); toast("Empresa cadastrada: agora importe os documentos e responda as perguntas"); renderView(); setTimeout(() => { S.rtFT = "docs"; abrir(id); }, 300); }); }; }
  /* empresas de oportunidade (referência de mercado): entram uma a uma, escolhidas na lista */
  function incluirUmaRef(val){ const [seg, nome, uf] = String(val || "").split("|"); if (!nome) return Promise.resolve(toast("Escolha uma empresa de oportunidade na lista"));
    if (PROS().some(o => nrmz(o.nome) === nrmz(nome))) return Promise.resolve(toast("Essa empresa já está na base"));
    return save(Store.set("rtemp", uid(), {nome, uf, ref:true, p:{seg}, regime:"Lucro real", com:{etapa:"selecao", criado:hoje()}})).then(() => { toast(`Incluída: ${nome}`); renderView(); }); }
  function incluirRef(){ const tem = new Set(PROS().map(o => nrmz(o.nome))); let n = 0; const P = [];
    B.SEG.forEach(sg => sg.emp.forEach(([nome, uf]) => { if (tem.has(nrmz(nome))) return; P.push(Store.set("rtemp", uid() + n, {nome, uf, ref:true, p:{seg:sg.id}, regime:"Lucro real", com:{etapa:"selecao", criado:hoje()}})); n++; }));
    return save(Promise.all(P)).then(() => { toast(`${n} empresas de referência incluídas`); renderView(); }); }

  /* ficha da empresa: prospecção, dados fiscais, créditos, erros, contratos, apuração comparada e dossiê */
  /* a ficha abre no estudo da empresa (diagnóstico resumido ou completo); depois as análises, os documentos e os relatórios */
  const FT = [["resumo", "1. Diagnóstico"], ["filiais", "2. Filiais"], ["comp", "3. Hoje × 2033"], ["preco", "4. Preços"], ["fiscal", "5. Dados fiscais"], ["conf", "6. Conferência NF"], ["cred", "7. Créditos"], ["fornec", "8. Fornecedores"], ["regimes", "9. Regimes"], ["erros", "10. Erros"], ["contr", "11. Contratos"], ["split", "12. Split"], ["fin", "13. Financeiro"], ["irpj", "14. IRPJ/CSLL"], ["sim", "15. Premissas"], ["docs", "16. Documentos"], ["rel", "17. Relatórios"], ["prosp", "18. Prospecção"]];
  function abrir(id){ const x = empresas().find(y => y.id === id); if (!x) return; S.rtAberta = id; const R = x.R, sc = x.sc, pf = B.PERFIS[sc.pf] || {}, seg = R.p.seg, c = x.com, sg = c.sinais || {}, ed = D.ed() ? "" : "disabled", ft = S.rtFT || "resumo";
    const pd = B.PRODUTOS[R_.produto(x.e, R)], RD = window.KT_RTD, ctL = (x.k === "t" ? x.e.rt?.contratos : x.e.contratos) || [];
    const prosp = `<div class="card" style="display:flex;flex-direction:column;gap:8px"><div><div class="eyebrow">Prospecção</div><h3 style="margin:2px 0 0">Prioridade ${chip(PRIn[sc.prio] + " · " + sc.s + " pontos", PRI[sc.prio])}</h3><p class="sub" style="margin:2px 0 0;font-size:12px">${esc(x.porte.txt)} · ${esc(sc.por.join(" · "))}</p>${x.e.rf ? `<p class="sub" style="margin:2px 0 0;font-size:12px">Receita Federal (${esc(x.e.rf.em || "")}): ${esc(x.e.rf.situacao || "")} · CNAE ${esc(x.e.rf.cnae || "")} ${esc(x.e.rf.cnaeDesc || "")} · porte ${esc(x.e.rf.porte || "—")}${x.e.rf.simples ? " · optante do Simples" : ""}</p>` : ""}</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px">
            <label style="font-size:12px">Etapa do funil<select data-rtc="etapa" ${ed}>${B.FUNIL.map(([k, l]) => `<option value="${k}" ${(c.etapa || "selecao") === k ? "selected" : ""}>${l}</option>`).join("")}</select></label>
            <label style="font-size:12px">Decisor<input data-rtc="decisor" value="${esc(c.decisor || "")}" ${ed}></label><label style="font-size:12px">Frente de maior dor<select data-rtc="frente" ${ed}><option value="">—</option>${["Custo e preço", "Caixa", "Contratos", "Benefícios e créditos", "Sistemas", "Estrutura societária"].map(f => `<option ${c.frente === f ? "selected" : ""}>${f}</option>`).join("")}</select></label>
            <label style="font-size:12px">Próxima ação<input data-rtc="proximo" value="${esc(c.proximo || "")}" placeholder="${esc(ACAO[c.etapa || "selecao"])}" ${ed}></label><label style="font-size:12px">Retomar em<input type="date" data-rtc="retomar" value="${esc(c.retomar || "")}" ${ed}></label></div>
          <div style="border-top:1px solid var(--line);padding-top:8px;display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px"><b style="grid-column:1/-1;font-size:13px">Consultor responsável</b>
            <label style="font-size:12px">Da equipe<select id="rt-csel" ${ed}><option value="">—</option>${(doc().consultores || []).map((k, i) => `<option value="${i}" ${k.email && k.email === c.consultor?.email ? "selected" : ""}>${esc(k.nome)}</option>`).join("")}</select></label>
            <label style="font-size:12px">Nome<input data-rtk="nome" data-rtc="kn" value="${esc(c.consultor?.nome || "")}" ${ed}></label><label style="font-size:12px">E-mail<input data-rtk="email" data-rtc="ke" value="${esc(c.consultor?.email || "")}" ${ed}></label><label style="font-size:12px">WhatsApp<input data-rtk="tel" data-rtc="kt" value="${esc(c.consultor?.tel || "")}" ${ed}></label>
            <div style="display:flex;align-items:flex-end"><button type="button" class="btn sm primary" id="rt-cenv">Enviar acesso ao consultor</button></div><div id="rt-cbox" style="grid-column:1/-1"></div></div>
          ${x.e.cliente?.nome ? `<p class="sub" style="margin:0;font-size:12px"><b>Cliente:</b> ${esc(x.e.cliente.nome)}${x.e.cliente.cargo ? " · " + esc(x.e.cliente.cargo) : ""}${x.e.cliente.email ? " · " + esc(x.e.cliente.email) : ""}${x.e.cliente.tel ? " · " + esc(x.e.cliente.tel) : ""}</p>` : ""}
          <label style="font-size:12px">Dor identificada e perguntas do cliente (com as palavras dele)<textarea data-rtc="dor" rows="3" ${ed}>${esc(c.dor || "")}</textarea></label>
          <details><summary style="cursor:pointer;font-weight:700;font-size:13px">Sinais de prospect qualificado</summary><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:4px 12px;margin-top:6px">${B.SINAIS.map(([k, t, p]) => `<label style="display:flex;gap:6px;align-items:flex-start;font-size:12.5px"><input type="checkbox" data-rts="${k}" ${sg[k] ? "checked" : ""} ${ed}><span>${esc(t)} <span class="sub" style="font-size:11px">(${p > 0 ? "+" : ""}${p})</span></span></label>`).join("")}</div></details></div>
        <div class="card" style="display:flex;flex-direction:column;gap:6px"><div class="eyebrow">Roteiro · ${esc(sc.pf)} · exposição ${esc(pf.exp || "—")}</div><p style="margin:0;font-size:13px">${esc(pf.txt || "")}</p>
          <b style="font-size:13px">Perguntas que abrem o caso</b><ol class="rt-l">${seg.perg.map(q => `<li>${esc(q)}</li>`).join("")}</ol>
          <p style="margin:0;font-size:12.5px"><b>Gancho de fechamento:</b> “${esc(seg.gancho)}”</p><p style="margin:0;font-size:12.5px"><b>Produto indicado:</b> ${esc(pd.n)}. ${esc(pd.txt)}</p><p class="sub" style="margin:0;font-size:12px;color:var(--warn)">${esc(pf.nunca || "")}</p></div>`;
    const relat = `<div class="card" style="display:flex;flex-direction:column;gap:10px"><h3 style="margin:0">Relatórios do cliente</h3>${[["rt-dossie", "Dossiê completo (PDF)", "Sumário, como apura hoje, como ficará de 2026 a 2033, comparação com a média do segmento e do sistema (sem citar outras empresas), Zona Franca, split payment (informativo; a simulação com valores só entra se marcada na aba Split payment), vendas, créditos, ZFM, erros e oportunidades, contratos, impactos, passo a passo, controles e base normativa."], ["rt-xlsx", "Memória de cálculo (Excel)", "Fórmulas e vínculos entre as abas, com a origem de cada número (XML e CFOP, SPED, EFD Contribuições, ECD, ECF)."], ["rt-diag", "Diagnóstico preliminar (PDF)", "Versão curta para a primeira reunião."], ["rt-sp-pdf", "Split payment e capital de giro (PDF)", "Relatório específico: balanço de capital de giro projetado de 2025 a 2033 sem e com o split, imposto separado ano a ano, teste com os extratos bancários, custo financeiro, efeito no valor da empresa e recomendações (simulação)."], ["rt-sp-xlsx", "Split payment e capital de giro (Excel)", "Premissas, fluxos, balanço projetado e extratos com fórmulas e a origem de cada número."], ["rt-sp-pptx", "Split payment e capital de giro (PowerPoint)", "Apresentação para a diretoria financeira."], ["rt-prop", "Proposta de trabalho (PDF)", "No formato das propostas Kinsey BR, com as fases e os honorários."]].map(([id, n, d]) => `<div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;border-top:1px solid var(--line);padding-top:8px"><div><b style="font-size:13px">${n}</b><div class="sub" style="margin:2px 0 0;font-size:12px">${d}</div></div><button type="button" class="btn sm primary" data-rt-rel="${id}">Gerar</button></div>`).join("")}</div>`;
    const XT = window.KT_RTFICHA_EXTRA || {}, xt = XT[ft];
    const corpo = xt ? xt.view(x, ed) : ft === "resumo" ? (window.KT_RTDIAG ? KT_RTDIAG.vFicha(x) : "") : ft === "fin" ? (window.KT_RTFIN ? KT_RTFIN.view(x, ed) : "") : ft === "irpj" ? (window.KT_RTIRPJ ? KT_RTIRPJ.view(x, ed) : "") : ft === "fornec" ? (window.KT_RTFORN ? KT_RTFORN.view(x, ed) : "") : ft === "filiais" ? (window.KT_RTFIL ? KT_RTFIL.view(x, ed) : "") : ft === "preco" ? (window.KT_RTPRECO ? KT_RTPRECO.view(x, ed) : "") : ft === "conf" ? (window.KT_RTCONF ? KT_RTCONF.view(x) : "") : ft === "regimes" ? (window.KT_RTREG ? KT_RTREG.view(x, ed) : "") : ft === "split" ? (window.KT_RTSP ? KT_RTSP.view(x, ed) : "") : ft === "rel" ? relat : ft === "docs" ? KT_RTDOC.html(x, ed) : ft === "prosp" ? prosp : ft === "fiscal" ? RD.vFiscal(x.e, ed) : ft === "cred" ? RD.vCreditos(x.e) : ft === "erros" ? RD.vErros(x.e) : ft === "contr" ? `<div class="card">${KT_RTCT.html(ctL, ed)}</div>` : ft === "comp" ? RD.vComparada(x.e) : `<div id="rt-sim"></div>`;
    const temF = !!(x.e.fiscal || x.e.rt?.fiscal);
    sheet(`<div class="sheet-h"><div><div class="eyebrow">Reforma tributária · ${x.k === "t" ? "target da base" : "prospecção"} · ${esc(seg.n)}</div><h2>${esc(x.nome)}</h2></div><button type="button" class="x" data-x aria-label="Fechar">×</button></div>
      <div class="sheet-b" id="rt-ficha" data-sem-termos style="display:flex;flex-direction:column;gap:12px">
        <div style="display:flex;gap:6px;flex-wrap:wrap">${x.k === "p" && D.ed() ? `<button type="button" class="btn sm" id="rt-editcad">✎ Editar cadastro</button>` : ""}${window.KT_RTGRP && KT_RTGRP.grupoDe(x.e) ? `<button type="button" class="btn sm" id="rt-grupo">Grupo: ${esc(KT_RTGRP.grupoDe(x.e).nome)}</button>` : ""}<button type="button" class="btn sm primary" id="rt-ler">Dossiê na tela</button><button type="button" class="btn sm primary" id="rt-1p">Resumo de 1 página (PDF)</button><button type="button" class="btn sm primary" id="rt-dossie">Dossiê completo (PDF)</button><button type="button" class="btn sm primary" id="rt-xlsx">Memória de cálculo (Excel)</button><button type="button" class="btn sm" id="rt-prop">Proposta de trabalho (PDF)</button><button type="button" class="btn sm" id="rt-diag">Diagnóstico preliminar (PDF)</button>${x.k === "t" ? `<button type="button" class="btn sm" id="rt-dos">Abrir dossiê do target</button>` : `<button type="button" class="btn sm" id="rt-del" ${ed}>${x.e.exemplo ? "Excluir exemplo" : "Excluir (só sócio)"}</button>`}</div>
        <p class="sub" style="margin:0;font-size:12px">${temF ? "Diagnóstico com os documentos fiscais da empresa." : "Sem documentos fiscais ainda: os números usam o cadastro e as médias do segmento. Importe XML e SPED em <b>Dados fiscais</b> para o diagnóstico completo."}</p>
        <div class="dd-tabs">${[...FT, ...Object.entries(XT).map(([k, o], i) => [k, `${FT.length + i + 1}. ${o.n}`])].map(([k, l]) => `<button type="button" class="fbtn" data-rtft="${k}" aria-pressed="${ft === k}">${l}</button>`).join("")}</div>${corpo}</div>`);
    const f = $("#rt-ficha");
    const ecad = $("#rt-editcad", f); if (ecad) ecad.onclick = () => { closeLayer(); setTimeout(() => novaEmpresa(id), 50); };
    const egr = $("#rt-grupo", f); if (egr) egr.onclick = () => { const gi = x.e.grupoId; closeLayer(); setTimeout(() => KT_RTGRP.abrir(gi), 50); };
    $$("[data-rtft]", f).forEach(b => b.onclick = () => { S.rtFT = b.dataset.rtft; abrir(id); });
    if (ft === "resumo" && window.KT_RTDIAG) KT_RTDIAG.bindFicha(f, x);
    if (ft === "fin" && window.KT_RTFIN) KT_RTFIN.bind(f, x, patch => salvarEmp(x, patch));
    if (ft === "filiais" && window.KT_RTFIL) KT_RTFIL.bind(f, x, patch => salvarEmp(x, patch));
    if (ft === "preco" && window.KT_RTPRECO) KT_RTPRECO.bind(f, x, patch => salvarEmp(x, patch));
    if (ft === "conf" && window.KT_RTCONF) KT_RTCONF.bind(f, x);
    if (ft === "regimes" && window.KT_RTREG) KT_RTREG.bind(f, x, patch => salvarEmp(x, patch));
    if (ft === "fornec" && window.KT_RTFORN) KT_RTFORN.bind(f, x, patch => salvarEmp(x, patch));
    if (ft === "irpj" && window.KT_RTIRPJ) KT_RTIRPJ.bind(f, x, patch => salvarEmp(x, patch));
    const sim = $("#rt-sim", f); if (sim){ sim.innerHTML = R_.cartao(x.e, {id:"rt-emp", titulo:"Simulação da reforma", semPdf:true}); R_.bind(sim, x.e, patch => salvarEmp(x, patch)); }
    $$("[data-rtc]:not([data-rtk])", f).forEach(i => i.onchange = () => salvarEmp(x, {com:{[i.dataset.rtc]:i.value}}).then(() => { if (S.view === "reforma") renderView(); }));
    $$("[data-rts]", f).forEach(i => i.onchange = () => salvarEmp(x, {com:{sinais:{[i.dataset.rts]:i.checked}}}).then(() => { if (S.view === "reforma") renderView(); }));
    /* dados fiscais */
    const fi = $("#rtf-file", f), pg = $("#rtf-prog", f);
    if (fi) fi.onchange = async () => { const fs = [...fi.files]; if (!fs.length) return; try{ const r = await KT_RTF.importar(fs, x.k === "t" ? {...x.e, fiscal:x.e.rt?.fiscal} : x.e, t => { if (pg) pg.textContent = t; });
        if (!r.ok){ toast("Nenhum documento fiscal reconhecido nos arquivos"); if (pg) pg.textContent = ""; return; } await salvarEmp(x, {fiscal:r.A}); toast(`${r.ok} documento(s) lido(s)${r.ign ? `, ${r.ign} ignorado(s) (repetidos ou de outra empresa)` : ""}`); }
      catch(e){ console.error(e); toast(e.message || "Não foi possível ler os arquivos", 6000); if (pg) pg.textContent = ""; } };
    const lf = $("#rtf-limpar", f); if (lf) lf.onclick = () => { if (confirm("Limpar os dados fiscais importados desta empresa?")) salvarEmp(x, {fiscal:null}); };
    const rfb = $("#rtf-rf", f); if (rfb) rfb.onclick = async () => { rfb.disabled = true; const e2 = x.k === "t" ? {...x.e, fiscal:x.e.rt?.fiscal} : x.e; const n = await KT_RTF.conferirFornecedores(e2, patch => salvarEmp(x, patch), t => { if (pg) pg.textContent = t; }); toast(`${n} fornecedor(es) conferido(s) na Receita Federal`); };
    $$("[data-rtncm]", f).forEach(sl => sl.onchange = () => salvarEmp(x, {p:{ncmTrat:{[sl.dataset.rtncm]:sl.value}}}));
    if (ft === "contr") KT_RTCT.bind(f, ctL, L => salvarEmp(x, {contratos:L}));
    if (ft === "docs") KT_RTDOC.bind(f, x, patch => salvarEmp(x, patch));
    if (ft === "split" && window.KT_RTSP) KT_RTSP.bind(f, x, patch => salvarEmp(x, patch));
    if (xt && xt.bind) xt.bind(f, x, patch => salvarEmp(x, patch));
    const r1 = $("#rt-1p", f); if (r1 && window.KT_RTMAIS) r1.onclick = () => { r1.disabled = true; KT_RTMAIS.resumo1p(x).catch(er => { console.error(er); toast("Não foi possível gerar"); }).finally(() => r1.disabled = false); };
    $("#rt-diag", f).onclick = () => R_.pdf(x.e).catch(e => { console.error(e); toast("Não foi possível gerar"); });
    const ler = $("#rt-ler", f); if (ler) ler.onclick = () => window.KT_RTLEITOR && KT_RTLEITOR.abrir(x.id);
    $("#rt-dossie", f).onclick = () => RD.pdf(x).catch(e => { console.error(e); toast("Não foi possível gerar o dossiê"); });
    $("#rt-prop", f).onclick = () => window.KT_RTPROP ? KT_RTPROP.abrirPara(x) : proposta(x);
    $$("[data-rt-rel]", f).forEach(b => b.onclick = () => { const k = b.dataset.rtRel, sp = {"rt-sp-pdf":"pdf", "rt-sp-xlsx":"xlsx", "rt-sp-pptx":"pptx"}[k];
      if (sp){ if (!window.KT_RTGIRO) return; b.disabled = true; Promise.resolve(KT_RTGIRO[sp](x)).catch(er => { console.error(er); toast("Não foi possível gerar"); }).finally(() => b.disabled = false); return; }
      $("#" + k, f)?.click(); });
    const dos = $("#rt-dos", f); if (dos) dos.onclick = () => openSupplier(x.id, "risco");
    const del = $("#rt-del", f); if (del) del.onclick = () => KT_RTCAD.excluir(x).then(ok => { if (ok){ closeLayer(); renderView(); } });
    const xl = $("#rt-xlsx", f); if (xl) xl.onclick = () => KT_RTCAD.xlsx(x).catch(e => { console.error(e); toast("Não foi possível gerar a planilha"); });
    const ce = $("#rt-cenv", f); if (ce) ce.onclick = async () => { const c = {nome:$("[data-rtc=kn]", f)?.value, email:$("[data-rtc=ke]", f)?.value, tel:$("[data-rtc=kt]", f)?.value}; const r = await KT_RTCAD.enviarAcesso(c, x, a => { if (a) toast(a, 6000); }); if (r){ const b = $("#rt-cbox", f); b.innerHTML = KT_RTCAD.caixaEnvio(r); $("[data-rt-copia]", b).onclick = () => navigator.clipboard?.writeText(r.msg).then(() => toast("Mensagem copiada")); } };
    $$("[data-rtk]", f).forEach(i => i.onchange = () => salvarEmp(x, {com:{consultor:{[i.dataset.rtk]:i.value.trim()}}}));
    const cs = $("#rt-csel", f); if (cs) cs.onchange = () => { const c = (doc().consultores || [])[+cs.value]; if (c) salvarEmp(x, {com:{consultor:{nome:c.nome || "", email:c.email || "", tel:c.tel || ""}}}); }; }

  /* ---------- proposta de trabalho (PDF, no formato das propostas Kinsey BR) ---------- */
  function proposta(x){ const c = x.com, h = c.honor || {};
    sheet(`<div class="sheet-h"><div><div class="eyebrow">Proposta de trabalho · reforma tributária</div><h2>${esc(x.nome)}</h2></div><button type="button" class="x" data-x aria-label="Fechar">×</button></div>
      <div class="sheet-b" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">
        <label>Número da proposta<input id="rtp-num" value="${esc(h.num || `CP RT ${String(Date.now()).slice(-4)}-${new Date().getFullYear()}`)}"></label><label>Cidade<input id="rtp-cid" value="${esc(h.cid || "Blumenau")}"></label>
        <label>Aos cuidados de<input id="rtp-dest" value="${esc(h.dest || c.decisor || "")}"></label><label>Prazo para aceite<input type="date" id="rtp-aceite" value="${esc(h.aceite || "")}"></label>
        <label>Fase 1 · pré-modelagem quantitativa (honorários)<input id="rtp-f1" value="${esc(h.f1 || "")}" placeholder="a definir pela equipe técnica"></label><label>Fase 2 · imersão executiva<input id="rtp-f2" value="${esc(h.f2 || "")}" placeholder="a definir pela equipe técnica"></label>
        <label>Fase 3 · governança de implementação<input id="rtp-f3" value="${esc(h.f3 || "")}" placeholder="a definir pela equipe técnica"></label><label>Prazo da Fase 1 (semanas)<input id="rtp-sem" type="number" value="${esc(h.sem || "6")}"></label>
        <p class="sub" style="grid-column:1/-1;margin:0;font-size:12px">Escopo e honorários são definidos pela equipe técnica. Sem valor informado, a proposta sai com "a definir" (rascunho para a mesa técnica).</p>
        <div style="grid-column:1/-1"><button type="button" class="btn primary" id="rtp-ok">Gerar proposta (PDF)</button></div></div>`);
    $("#rtp-ok").onclick = async () => { const v = id => $("#" + id).value.trim(), H = {num:v("rtp-num"), cid:v("rtp-cid"), dest:v("rtp-dest"), aceite:v("rtp-aceite"), f1:v("rtp-f1"), f2:v("rtp-f2"), f3:v("rtp-f3"), sem:v("rtp-sem")};
      try{ await salvarEmp(x, {com:{honor:H}}); await propostaPdf(x, H); }catch(e){ console.error(e); toast("Não foi possível gerar a proposta"); } }; }
  async function propostaPdf(x, H){ const rr = window.KT_REL, P = KTPdf(), R = R_.simular(x.e), seg = R.p.seg, pd = B.PRODUTOS[R_.produto(x.e, R)], c = x.com, N = normas().filter(n => n.status !== "pendente"), nome = x.e.nome || x.nome;
    const ref = `${H.num} | ${nome} | Reforma tributária`, sem = +H.sem || 6, a = v => v || "a definir";
    P.semTermos = true;
    rr.capa(P, "Proposta de trabalho", nome, [["Objeto", "Reforma tributária: impacto, preparação e decisão (2026–2033)"], ["Fases", "(i) pré-modelagem quantitativa · (ii) imersão executiva · (iii) governança"], ["Proposta", H.num], ["Emitida em", `${H.cid}, ${new Date().toLocaleDateString("pt-BR")}`]]);
    rr.sec(P, 1, "Carta de apresentação");
    rr.par(P, `${H.cid}, ${new Date().toLocaleDateString("pt-BR", {day:"numeric", month:"long", year:"numeric"})}.`, {size:10});
    rr.par(P, `À ${nome}${H.dest ? `, aos cuidados de ${H.dest}` : ""}.`, {size:10});
    rr.par(P, `A reforma tributária do consumo (EC 132/2023 e LC 214/2025, alterada pela LC 227/2026) substitui PIS, Cofins, ICMS, ISS e IPI pela CBS, pelo IBS e pelo Imposto Seletivo. Em 2027 a CBS entra cheia e PIS e Cofins deixam de existir; entre 2029 e 2032 o ICMS e o ISS caem enquanto o IBS sobe; em 2033 o sistema está pleno. Não é um assunto de departamento fiscal: é uma decisão de diretoria que altera preço, custo, caixa, contrato e estrutura societária ao mesmo tempo.`, {size:10});
    rr.par(P, `Apresentamos nossa proposta para medir com número o efeito da transição na ${nome}, por produto, operação e período, e transformar esse número em decisões antes da virada de 2027${c.frente ? `, começando pela frente que a empresa sente primeiro: ${c.frente.toLowerCase()}` : ""}.${H.aceite ? ` Para preservar o calendário, o aceite da Fase 1 deve ocorrer até ${br(H.aceite)}.` : ""}`, {size:10});
    rr.par(P, `Atenciosamente,\n${B.RESP.nome}\n${B.RESP.cargo}`, {size:10});
    rr.sec(P, 2, "Contexto e objetivo");
    rr.par(P, `Perfil: ${R_.regimeDe(x.e)} · segmento ${seg.n} (${(B.PERFIS[seg.perfil] || {}).exp || ""} exposição) · ${R_.tendTxt(seg.tend)} no segmento.${c.dor ? ` Dor registrada: ${c.dor}` : ""}`, {size:10});
    P.h2("O que tende a reduzir a carga no segmento"); seg.reduz.forEach(t => rr.par(P, "+ " + t, {size:9}));
    P.h2("O que tende a aumentar a carga ou exigir recalcular"); seg.aumenta.forEach(t => rr.par(P, "- " + t, {size:9}));
    rr.par(P, `Pré-modelagem com parâmetros ${R.p.b.rb != null ? "da empresa" : "médios do segmento"}: carga sobre consumo de ${R_.pcs(R.atual)} hoje para ${R_.pcs(R.fim.c)} da receita em 2033 (${R_.ppP(R.dc2033)}). Número ilustrativo, não estimativa do caso: o valor efetivo sai da Fase 1, com memória de cálculo.`, {size:9, color:[90,101,120]});
    rr.sec(P, 3, "Escopo de trabalho");
    rr.tab(P, ["Fase", "Abrangência", "Entregas"], [["Fase 1 · contratação inicial · pré-modelagem quantitativa", `Faturamento, custo, compras e classificação de bens e serviços; ${pd.n.toLowerCase()}`, "Apuração comparada modelo atual × novo modelo, por produto, operação e período, de 2026 a 2033, com memória de cálculo auditável"],
      ["Fase 2 · imersão executiva de decisão (2 dias)", "Lideranças de finanças, fiscal, comercial, compras, TI e jurídico", "Mapa de impactos por área, matriz de prioridades, roadmap até 2033 e planos de ação (preço, contratos, compras, sistemas, estrutura societária)"],
      ["Fase 3 · governança de implementação (opcional)", "Execução até a transição estadual", "Pontos de revisão, ajuste de sistemas e documento fiscal, monitoramento da regulamentação e do contencioso"]], [.28, .32, .4]);
    rr.par(P, "Natureza do trabalho: consultoria tributária de preparação para a reforma; não constitui auditoria das demonstrações contábeis e não resulta em opinião de asseguração. As decisões de preço, contrato, regime e estrutura são da diretoria, a partir do diagnóstico.", {size:9});
    P.h2("Split payment: o novo modo de pagar o tributo (módulo incluído na Fase 1)");
    rr.par(P, "O split payment não é um imposto a mais: é a forma como a CBS e o IBS passam a ser pagos. Quando o cliente paga por Pix, cartão, boleto ou transferência, o banco separa o tributo e o envia ao governo; a empresa recebe o valor líquido e a apuração mensal desconta o que já foi recolhido. Previsto na LC 214/2025 (arts. 31 a 35) para os contribuintes da CBS e do IBS que recebem por meio eletrônico; regras operacionais em regulamentação.", {size:9});
    rr.par(P, "Entregas: capital de giro e balanço projetado de 2025 a 2033 sem e com o split, teste com os extratos bancários (entradas por meio de pagamento e imposto que seria separado), custo financeiro, efeito no valor da empresa e plano de caixa (relatório em PDF, Excel com fórmulas e apresentação).", {size:9});
    rr.par(P, "Documentos: extratos bancários de 12 meses (OFX ou CSV), ECD ou balanço, relatórios das credenciadoras, contas a receber e a pagar por vencimento, guias pagas de ICMS, PIS/Cofins e ISS e contratos com bancos e credenciadoras.", {size:9});
    P.h2("Controles que o trabalho deixa implantados"); [...seg.controles, ...B.CONTROLES.slice(0, 6).map(k => `${k[0]}: ${k[1]}`)].forEach(t => rr.par(P, "• " + t, {size:9}));
    rr.sec(P, 4, "Base normativa");
    rr.tab(P, ["Camada", "Norma", "Situação"], N.map(n => [n.camada, n.norma, `${n.vig}${n.status === "a conferir" ? " (a reconfirmar)" : ""}`]), [.2, .5, .3]);
    rr.par(P, "Base normativa reconfirmada antes de cada execução. Alíquotas de referência seguem como projeção até a resolução do Senado; regulamentos da CBS e do IBS publicados em 30/04/2026, com revisão em curso.", {size:8.5});
    rr.sec(P, 5, "Cronograma e honorários");
    rr.tab(P, ["Etapa", "Prazo"], [["Levantamento de dados e pré-modelagem (Fase 1)", `${sem} semanas após o aceite`], ["Apresentação do diagnóstico à diretoria", `semana ${sem}`], ["Imersão executiva (Fase 2)", `2 dias, até a semana ${sem + 3}`], ["Governança (Fase 3)", "pontos de revisão trimestrais até 2029"]], [.62, .38]);
    rr.tab(P, ["Fase", "Honorários"], [["Fase 1 · pré-modelagem quantitativa (contratação inicial)", a(H.f1)], ["Fase 2 · imersão executiva", a(H.f2)], ["Fase 3 · governança de implementação (opcional)", a(H.f3)]], [.62, .38]);
    rr.par(P, "Os tributos incidentes sobre a prestação dos serviços não estão incluídos nos honorários e serão acrescidos conforme a legislação. A Fase 1 é a contratação inicial; as Fases 2 e 3 dependem de aceite específico. Esta proposta torna-se contrato após assinatura ou aprovação da diretoria.", {size:9});
    rr.par(P, `Responsabilidade técnica: ${B.RESP.nome}, ${B.RESP.cargo}. Kinsey Allen Brasil Auditoria e Consultoria · Audit | Consulting | M&A | BPO | ESG.`, {size:9});
    P.semTermos = false;
    await rptSave(P.out(`Proposta · ${nome}`, ref), `Kinsey_proposta_reforma_${nrmz(nome).replace(/[^a-z0-9]+/g, "_").slice(0, 40)}.pdf`, "application/pdf"); }

  /* ---------- cadastro: 1) equipe, 2) empresas com o progresso e o próximo passo ---------- */
  function vCadastro(){ const L = empresas().filter(x => !x.e.ref), Q = (RT_BASE && KT_RT.Q.length) + 9;
    const prog = x => { const st = window.KT_RTDOC ? KT_RTDOC.situacao(x) : {pct:0}, A = (x.k === "t" ? x.e.rt?.q : x.e.q) || {}, nq = Object.values(A).filter(a => a && (typeof a === "string" || a.v)).length, F = !!(x.e.fiscal || x.e.rt?.fiscal);
      const prox = st.pct < 50 ? ["Importar documentos", "docs"] : nq < 8 ? ["Responder as perguntas", "docs"] : !F ? ["Importar XML e SPED", "fiscal"] : ["Gerar o dossiê e a memória de cálculo", "rel"]; return {st, nq, prox}; };
    return `<div class="card" style="display:flex;flex-direction:column;gap:6px"><div class="eyebrow">Passo a passo</div><ol class="rt-l" style="font-size:13px"><li><b>Equipe:</b> cadastre os sócios e os consultores (o acesso do consultor sai por e-mail ou WhatsApp).</li><li><b>Empresa:</b> cadastre pelo CNPJ (Receita Federal), com o cliente e o consultor responsável.</li><li><b>Documentos e perguntas:</b> importe todos os documentos de uma vez e responda as perguntas (sim/não, explicação e documento).</li><li><b>Diagnóstico:</b> o sistema calcula créditos, erros, contratos e a curva de 2026 a 2033; gere o dossiê e a memória de cálculo em Excel.</li><li><b>Estudo geral:</b> veja todas as empresas do sistema juntas, por segmento.</li></ol></div>
      <div class="eyebrow" style="margin:14px 0 6px">1 · Equipe</div>${KT_RTCAD.vEquipe({semExcluidas:true})}
      <div class="eyebrow" style="margin:14px 0 6px">2 · Empresas cadastradas</div>
      ${KT_RTCAD.vExemplos ? KT_RTCAD.vExemplos(!PROS().some(o => o.exemplo)) + '<div style="height:10px"></div>' : ""}
      <div class="card" style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" id="rt-nova2">Cadastrar empresa</button>${PROS().some(o => o.exemplo) ? "" : `<button type="button" class="btn sm" id="rt-ex2">Incluir as empresas-modelo</button>`}</div>
        ${L.length ? `<div class="tbl"><table><thead><tr><th>Empresa</th><th>Segmento</th><th>Consultor</th><th class="dd-num">Documentos</th><th class="dd-num">Perguntas</th><th>Próximo passo</th><th></th></tr></thead><tbody>${L.map(x => { const g = prog(x); return `<tr><td><b>${esc(x.nome)}</b><div class="sub" style="margin:0;font-size:11px">${x.e.exemplo ? "empresa-modelo (exemplo)" : x.k === "t" ? "target da base" : esc(x.e.doc || "")}${window.KT_RTGRP && KT_RTGRP.grupoDe(x.e) ? " · " + esc(KT_RTGRP.grupoDe(x.e).nome) : ""}</div></td><td style="font-size:12px">${esc(((x.k === "t" ? x.e.rt?.p : x.e.p) || {}).segNome || x.R?.p.seg.n.split(" (")[0] || "—")}</td><td style="font-size:12px">${esc(x.com.consultor?.nome || "—")}</td>
          <td class="dd-num" style="color:${g.st.pct >= 80 ? "var(--ok)" : g.st.pct >= 50 ? "var(--warn)" : "var(--bad)"}"><b>${g.st.pct}%</b></td><td class="dd-num">${g.nq}/${Q}</td><td style="font-size:12px">${g.prox[0]}</td><td><button type="button" class="btn sm" data-rt-cont="${x.id}">Continuar</button></td></tr>`; }).join("")}</tbody></table></div>` : `<div class="empty">Nenhuma empresa cadastrada ainda.</div>`}</div>
      <div class="eyebrow" style="margin:14px 0 6px">3 · Grupos econômicos</div>${window.KT_RTGRP ? KT_RTGRP.card() : ""}
      <div class="eyebrow" style="margin:14px 0 6px">Registro de exclusões</div>${KT_RTCAD.vExcluidas()}`; }

  /* ---------- 3. segmentos ---------- */
  function vSegmentos(){ const L = empresas();
    return `<p class="sub" style="margin:0 0 10px">Os 20 principais segmentos da economia brasileira para a prospecção (os 10 primeiros de prioridade) e como a reforma tende a afetar cada um. Empresas de outros setores são reconhecidas em "Outros setores" para acompanhamento. Tendência do segmento, não do caso concreto: direção e tamanho dependem do custo, do mix e da localização de cada empresa.</p><div class="rt-g">${B.SEG.filter(s => s.id !== "outros").map(s => { const n = L.filter(x => x.R?.p.seg.id === s.id).length;
      return `<div class="card" style="display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;gap:6px;align-items:flex-start"><h3 style="margin:0;font-size:15px">${esc(s.n)}</h3>${tendChip(s.tend)}</div>
        <p class="sub" style="margin:0;font-size:12px">Perfil ${esc(s.perfil)} · prioridade comercial ${PRIn[s.prio]} · ${esc(B.TRAT[s.trat].n)} · ${n} empresa(s) na base</p>
        <div><b style="font-size:12.5px;color:var(--ok)">Reduz a carga</b><ul class="rt-l">${s.reduz.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>
        <div><b style="font-size:12.5px;color:var(--bad)">Aumenta a carga ou exige recalcular</b><ul class="rt-l">${s.aumenta.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>
        <details><summary style="cursor:pointer;font-weight:700;font-size:12.5px">Controles e roteiro</summary><ul class="rt-l">${s.controles.map(t => `<li>${esc(t)}</li>`).join("")}</ul><ol class="rt-l">${s.perg.map(t => `<li>${esc(t)}</li>`).join("")}</ol><p style="font-size:12px;margin:6px 0 0"><b>Produto:</b> ${esc(B.PRODUTOS[s.produto].n)}</p></details>
        <p class="sub" style="margin:0;font-size:11.5px"><b>Empresas de referência:</b> ${s.emp.map(e => esc(e[0])).join(", ")}</p>
        <button type="button" class="btn sm" data-rt-seg="${s.id}" style="align-self:flex-start">Ver empresas do segmento</button></div>`; }).join("")}</div>`; }

  /* ---------- 4. legislação ---------- */
  function vLeis(){ const N = normas(), A = R_.aliq(), ed = D.ed() ? "" : "disabled";
    return `<div class="card" style="display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><div><h3 style="margin:0">Base normativa em camadas</h3><p class="sub" style="margin:2px 0 0;font-size:12px">Toda decisão é checada nas camadas constitucional, complementar, regulamentar e operacional. Reconfirme antes de cada execução: norma sem conferência há mais de 30 dias fica em alerta.</p></div><button type="button" class="btn sm primary" id="rt-nnorma" ${ed}>Registrar norma nova ou alteração</button></div>
      <div class="tbl"><table><thead><tr><th>Camada</th><th>Norma</th><th>O que trata</th><th>Situação</th><th>Conferida</th><th></th></tr></thead><tbody>${N.map(n => `<tr><td style="font-size:12px">${esc(n.camada)}</td><td><b>${esc(n.norma)}</b>${n.data ? `<div class="sub" style="margin:0;font-size:11px">${br(n.data)}</div>` : ""}</td><td style="font-size:12px;min-width:260px">${esc(n.txt)}</td>
        <td style="font-size:12px">${chip(n.status, n.status === "conferido" ? "var(--ok)" : n.status === "pendente" ? "var(--muted)" : "var(--warn)")}<div class="sub" style="margin:2px 0 0;font-size:11px">${esc(n.vig || "")}</div></td><td style="font-size:12px;${n.alerta ? "color:var(--warn)" : ""}">${n.conferido ? br(n.conferido) + (n.conferidoPor ? `<div class="sub" style="margin:0;font-size:11px">${esc(n.conferidoPor)}</div>` : "") : "—"}</td>
        <td><button type="button" class="btn sm" data-rt-conf="${n.id}" ${ed}>Conferi hoje</button></td></tr>`).join("")}</tbody></table></div></div>
    <div class="card" style="display:flex;flex-direction:column;gap:8px;margin-top:14px"><h3 style="margin:0">Alíquotas usadas nas simulações</h3>${window.KT_RTALQ ? (() => { const c = KT_RTALQ.cenario(), P = KT_RTALQ.PRESETS; return `<div style="display:flex;flex-direction:column;gap:6px"><span class="sub" style="margin:0;font-size:12px">Cenário de alíquota para os estudos (vale para todas as empresas):</span><div style="display:flex;gap:6px;flex-wrap:wrap">${Object.entries(P).map(([k, p]) => `<button type="button" class="btn sm${c === k ? " primary" : ""}" data-rt-cen="${k}" aria-pressed="${c === k}" ${ed} title="${esc(p.d)}">${esc(p.n)}${k === "oficial" ? ` (CBS ${fmt(B.ALIQ.cbsRef, 1)}%)` : k === "anterior" ? " (CBS 8,8%)" : ""}</button>`).join("")}</div><span class="sub" style="margin:0;font-size:11.5px"><b>${esc(P[c].n)}:</b> ${esc(P[c].d)}.${c === "manual" ? " Digite os valores abaixo." : ""}</span></div>`; })() : ""}<p class="sub" style="margin:0;font-size:12px">IBS de referência ainda é projeção até a resolução do Senado. Ao mudar, todas as simulações, diagnósticos e propostas passam a usar o novo valor.${(doc().aliqHist || []).length ? ` Última alteração: ${br(doc().aliqHist.slice(-1)[0].em)} por ${esc(doc().aliqHist.slice(-1)[0].por || "—")}.` : ""}</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px">${[["cbsRef", "CBS de referência (%)"], ["ibsRef", "IBS de referência (%)"], ["trava", "Teto de referência (%)"], ["pisCofinsReal", "PIS/Cofins não cumulativo atual (%)"], ["pisCofinsPres", "PIS/Cofins cumulativo atual (%)"]].map(([k, l]) => `<label style="font-size:12px">${l}<input type="number" step="0.01" data-rta="${k}" value="${A[k]}" ${ed}></label>`).join("")}</div>
      <p class="sub" style="margin:0;font-size:12px">Referência somada: <b>${fmt(A.cbsRef + A.ibsRef, 1)}%</b>${A.cbsRef + A.ibsRef > A.trava ? ` · acima do teto de ${fmt(A.trava, 1)}%: revisão prevista em lei` : ""}. Teste em 2026: CBS ${fmt(A.cbsTeste, 1)}% e IBS ${fmt(A.ibsTeste, 1)}%, compensáveis. Reduções: 30% (profissões regulamentadas), 60% (saúde, educação, alimentos, insumos agropecuários) e alíquota zero (cesta básica nacional, medicamentos listados).</p></div>
    <div class="card" style="display:flex;flex-direction:column;gap:8px;margin-top:14px"><h3 style="margin:0">Zona Franca de Manaus e Áreas de Livre Comércio</h3><p class="sub" style="margin:0;font-size:12px">Benefícios assegurados até 2073 (art. 92-A do ADCT). O incentivo deixa de ser isenção de IPI e crédito estímulo de ICMS e passa a ser suspensão, alíquota zero e crédito presumido dentro da apuração, condicionado à habilitação na Suframa.</p>
      <div class="tbl"><table><thead><tr><th>Operação</th><th>Tratamento</th><th>LC 214/2025</th></tr></thead><tbody>${B.ZFM.map(z => `<tr><td style="font-size:12.5px">${esc(z[0])}</td><td style="font-size:12.5px;min-width:240px">${esc(z[1])}</td><td style="font-size:12px;white-space:nowrap">${esc(z[2])}</td></tr>`).join("")}</tbody></table></div></div>
    <div class="card" style="display:flex;flex-direction:column;gap:6px;margin-top:14px"><h3 style="margin:0">Fontes oficiais para acompanhar</h3><ul class="rt-l">${B.FONTES.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join("")}</ul>
      <p class="sub" style="margin:0;font-size:12px">Ao publicar norma nova (resolução do Senado, lei do Seletivo, revisão dos regulamentos, nota técnica), registre aqui: ela entra na base normativa das propostas e, se mudar alíquota, atualize o quadro acima.</p></div>`; }
  function novaNorma(){ sheet(`<div class="sheet-h"><div><div class="eyebrow">Legislação</div><h2>Registrar norma nova ou alteração</h2></div><button type="button" class="x" data-x aria-label="Fechar">×</button></div>
    <div class="sheet-b" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px">
      <label>Camada<select id="rnn-cam">${["Constitucional", "Complementar", "Regulamentar", "Operacional e técnica", "Renda", "Estadual ou municipal"].map(c => `<option>${c}</option>`).join("")}</select></label><label>Norma (tipo, número e ano)<input id="rnn-norma"></label>
      <label>Data de publicação<input type="date" id="rnn-data"></label><label>Situação<select id="rnn-st"><option value="conferido">conferido</option><option value="a conferir">a conferir</option><option value="pendente">pendente</option></select></label><label>Vigência<input id="rnn-vig" placeholder="ex.: vigente a partir de 01/01/2027"></label>
      <label style="grid-column:1/-1">O que muda (resumo e efeito nas empresas)<textarea id="rnn-txt" rows="4"></textarea></label>
      <div style="grid-column:1/-1"><button type="button" class="btn primary" id="rnn-ok">Registrar</button></div></div>`);
    $("#rnn-ok").onclick = () => { const v = id => $("#" + id).value.trim(); if (!v("rnn-norma")) return toast("Informe a norma");
      const C = {...(doc().normas || {})}; C[uid()] = {camada:v("rnn-cam"), norma:v("rnn-norma"), data:v("rnn-data"), status:v("rnn-st"), vig:v("rnn-vig"), txt:v("rnn-txt"), conferido:v("rnn-st") === "conferido" ? hoje() : "", conferidoPor:Store.me?.email || "", registrado:hoje()};
      salvarCfg({normas:C}).then(() => { closeLayer(); toast("Norma registrada"); renderView(); }); }; }

  /* ---------- 5. comercial ---------- */
  function vComercial(){ return `<div class="card" style="display:flex;flex-direction:column;gap:8px"><h3 style="margin:0">Fluxo da prospecção</h3><div class="rt-crono">${[["1. Seleção", "Filtrar a base por perfil de exposição: indústria, atacado, exportador e grupos com vários CNPJ entram primeiro."], ["2. Abordagem", "Contato com o decisor, não com o fiscal. Gancho: o calendário de 2027 e a janela que encolhe."], ["3. Descoberta", "Reunião de 30 minutos com o roteiro do perfil. Objetivo: a frente de maior dor e o decisor real."], ["4. Encaminhamento", "Registrar as respostas e acionar a equipe técnica, sem prometer escopo nem preço."], ["5. Proposta", "Construída pela equipe técnica sobre a dor registrada; o comercial conduz o fechamento."]].map(([t, x]) => `<div><b>${t}</b>${x}</div>`).join("")}</div>
      <p class="sub" style="margin:0;font-size:12px">A reforma não é um assunto para o contador da empresa: é decisão de diretoria que altera preço, custo, caixa, contrato e estrutura societária. Reconhecer · dimensionar · qualificar · encaminhar.</p></div>
    <div class="rt-g" style="margin-top:14px"><div class="card"><h3 style="margin:0 0 6px">Roteiro de descoberta (qualquer perfil)</h3><ol class="rt-l">${B.DESCOBERTA.map(([t, q, r]) => `<li><b>${t}:</b> “${esc(q)}” <span class="sub" style="font-size:11.5px">Revela: ${esc(r)}.</span></li>`).join("")}</ol></div>
      <div class="card"><h3 style="margin:0 0 6px">Exposição por perfil</h3><div class="tbl"><table><tbody>${Object.entries(B.PERFIS).map(([k, p]) => `<tr><td><b>${esc(k)}</b><div>${chip(PRIn[p.prio] || p.prio, PRI[p.prio])}</div></td><td style="font-size:12px">${esc(p.txt)}<div class="sub" style="margin:2px 0 0;font-size:11.5px;color:var(--warn)">${esc(p.nunca)}</div></td></tr>`).join("")}</tbody></table></div></div></div>
    <div class="rt-g" style="margin-top:14px"><div class="card"><h3 style="margin:0 0 6px">Escada de produtos Kinsey</h3><ol class="rt-l">${B.ESCADA.map(k => `<li><b>${esc(B.PRODUTOS[k].n)}:</b> ${esc(B.PRODUTOS[k].txt)}</li>`).join("")}</ol><p class="sub" style="margin:6px 0 0;font-size:12px">Treinamento e imersão geram demanda para o diagnóstico (produto âncora); do diagnóstico nascem as linhas especializadas. Cliente que sai sem próximo passo é venda incompleta.</p></div>
      <div class="card"><h3 style="margin:0 0 6px">Da fala do cliente ao produto</h3><div class="tbl"><table><tbody>${B.FALAS.map(([f, p, r]) => `<tr><td style="font-size:12.5px">“${esc(f)}”</td><td style="font-size:12px"><b>${esc(B.PRODUTOS[p].n)}</b><div class="sub" style="margin:0;font-size:11.5px">${esc(r)}</div></td></tr>`).join("")}</tbody></table></div></div></div>
    <div class="rt-g" style="margin-top:14px"><div class="card"><h3 style="margin:0 0 6px">Objeções e como responder</h3>${B.OBJECOES.map(([o, r]) => `<p style="margin:0 0 8px;font-size:12.5px"><b>“${esc(o)}”</b><br>${esc(r)}</p>`).join("")}</div>
      <div class="card"><h3 style="margin:0 0 6px">O que o comercial não responde em reunião</h3><ul class="rt-l">${B.NUNCA.map(t => `<li>${esc(t)}</li>`).join("")}</ul><p style="font-size:12.5px;margin:8px 0 0">Resposta correta: “Essa é exatamente a pergunta que o diagnóstico responde com número e memória de cálculo. Deixe eu levar para a equipe técnica e volto com a resposta fundamentada.” Registre a pergunta literalmente.</p>
        <h3 style="margin:12px 0 6px">Mensagens que funcionam</h3><ul class="rt-l">${B.MENSAGENS.map(t => `<li>“${esc(t)}”</li>`).join("")}</ul><p class="sub" style="margin:4px 0 0;font-size:11.5px">Use como abertura ou fechamento, nunca três em sequência.</p></div></div>
    <p class="sub" style="margin:14px 0 0;font-size:12px">Encaminhamento técnico: ${esc(B.RESP.nome)}, ${esc(B.RESP.cargo)}. Encaminhe com perfil da empresa, frente de atuação, dor identificada e nome do decisor. Material de uso interno; nenhum número deve ser apresentado ao cliente como estimativa do caso dele.</p>`; }
  /* ---------- 6. controles ---------- */
  function vControles(){ return `<div class="card" style="display:flex;flex-direction:column;gap:8px"><h3 style="margin:0">Controles que toda empresa precisa ter</h3><div class="tbl"><table><tbody>${B.CONTROLES.map(([a, t]) => `<tr><td style="white-space:nowrap"><b>${esc(a)}</b></td><td style="font-size:12.5px">${esc(t)}</td></tr>`).join("")}</tbody></table></div></div>
    <div class="rt-g" style="margin-top:14px">${B.SEG.map(s => `<div class="card"><h3 style="margin:0 0 4px;font-size:14px">${esc(s.n)}</h3><ul class="rt-l">${s.controles.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>`).join("")}</div>`; }

  /* ---------- render ---------- */
  EXT_VIEWS.reforma = function(){ const h = $("#rtab"); if (!h) return; const t = S.rtTab || "cadastro";
    const corpo = {cadastro:vCadastro, estudo:() => window.KT_RTEST ? KT_RTEST.view() : "", equipe:vCadastro, painel:vPainel, empresas:vEmpresas, segmentos:vSegmentos, leis:vLeis, comercial:vComercial, controles:vControles}[t] || vPainel;
    h.innerHTML = `<div class="head"><div><div class="eyebrow">Kinsey BR · Tax</div><h2>Reforma tributária</h2><p class="sub">EC 132/2023, LC 214/2025 (alterada pela LC 227/2026) e regulamentos da CBS e do IBS. Impactos por segmento, empresas priorizadas, simulação 2026–2033, controles e roteiro comercial.</p></div></div>
      <div class="dd-tabs">${TABS.map(([k, l]) => `<button type="button" class="fbtn" data-rt-tab="${k}" aria-pressed="${t === k}">${l}</button>`).join("")}</div><div style="margin-top:14px">${corpo()}</div>`;
    $$("[data-rt-tab]", h).forEach(b => b.onclick = () => { S.rtTab = b.dataset.rtTab; renderView(); });
    $$("[data-rt-abrir]", h).forEach(b => b.onclick = () => { S.rtFT = "resumo"; abrir(b.dataset.rtAbrir); });
    $$("[data-rt-seg]", h).forEach(b => b.onclick = () => { S.rtF = {seg:b.dataset.rtSeg}; S.rtTab = "empresas"; renderView(); });
    $$("[data-rtf]", h).forEach(s => s.onchange = () => { S.rtF = {...(S.rtF || {}), [s.dataset.rtf]:s.value}; renderView(); });
    const q = $("#rt-q", h); if (q) q.onchange = () => { S.rtF = {...(S.rtF || {}), q:q.value}; renderView(); };
    const exb = $("#rt-ex", h); if (exb) exb.onclick = () => KT_RTCAD.incluirExemplos().then(renderView);
    if (KT_RTCAD.bindExemplos) KT_RTCAD.bindExemplos(h);
    if (t === "cadastro" || t === "equipe"){ KT_RTCAD.bindEquipe(h); if (window.KT_RTGRP) KT_RTGRP.bindCard(h); const nc = $("#rt-nova2", h); if (nc) nc.onclick = novaEmpresa; $$("[data-rt-cont]", h).forEach(b => b.onclick = () => { S.rtFT = "docs"; abrir(b.dataset.rtCont); }); const e2 = $("#rt-ex2", h); if (e2) e2.onclick = () => KT_RTCAD.incluirExemplos().then(renderView); }
    if (t === "estudo" && window.KT_RTEST) KT_RTEST.bind(h);
    const nv = $("#rt-nova", h); if (nv) nv.onclick = novaEmpresa; const r1 = $("#rt-ref1", h); if (r1) r1.onclick = () => incluirUmaRef($("#rt-refsel", h)?.value).catch(e => { console.error(e); toast("Não foi possível incluir"); }); const rf = $("#rt-ref", h); if (rf) rf.onclick = () => incluirRef().catch(e => { console.error(e); toast("Não foi possível incluir"); });
    const nn = $("#rt-nnorma", h); if (nn) nn.onclick = novaNorma;
    $$("[data-rt-conf]", h).forEach(b => b.onclick = () => { const C = {...(doc().normas || {})}, id = b.dataset.rtConf; C[id] = {...(C[id] || {}), conferido:hoje(), conferidoPor:Store.me?.email || "", ...(B.NORMAS.find(n => n.id === id)?.status === "a conferir" && !C[id]?.status ? {status:"conferido"} : {})}; salvarCfg({normas:C}).then(() => { toast("Conferência registrada"); renderView(); }); });
    $$("[data-rt-cen]", h).forEach(b => b.onclick = () => { const k = b.dataset.rtCen, a = R_.aliq(), A = {...(doc().aliq || {}), cenario:k};
      if (k === "manual"){ A.cbsRef = a.cbsRef; A.ibsRef = a.ibsRef; }
      const Hh = [...(doc().aliqHist || []), {k:"cenario", v:k, em:hoje(), por:Store.me?.email || ""}].slice(-30); salvarCfg({aliq:A, aliqHist:Hh}).then(() => { toast(k === "manual" ? "Cenário manual: digite as alíquotas" : `Cenário ${KT_RTALQ.PRESETS[k].n.toLowerCase()} aplicado em todas as simulações`); renderView(); }); });
    $$("[data-rta]", h).forEach(i => i.onchange = () => { const v = +i.value; if (!isFinite(v) || v < 0) return toast("Valor inválido"); const A = {...(doc().aliq || {}), ...(/^(cbsRef|ibsRef)$/.test(i.dataset.rta) ? {cenario:"manual", cbsRef:R_.aliq().cbsRef, ibsRef:R_.aliq().ibsRef} : {}), [i.dataset.rta]:v}, Hh = [...(doc().aliqHist || []), {k:i.dataset.rta, v, em:hoje(), por:Store.me?.email || ""}].slice(-30); salvarCfg({aliq:A, aliqHist:Hh}).then(() => { toast("Alíquota atualizada em todas as simulações"); renderView(); }); }); };
  /* reforma no relatório de Due Diligence e na central de relatórios */
  function atualizado(){ if (S.view === "reforma") renderView(); if ($("#layer").innerHTML && S.rtAberta && $("#rt-ficha")) reabrir(S.rtAberta); }
  window.KT_RTC = {salvarEmp, empresas, normas, abrir, proposta, propostaPdf, pontua, atualizado, PORTE};
})();
