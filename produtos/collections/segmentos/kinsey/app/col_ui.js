/* ================= KINSEY COLLECTIONS · INTERFACE =================
   Só o que serve à recuperação de créditos:
   - menu na ordem do trabalho: Comercial, Cadastro, Documentos, Recuperação e Financeiro (saem órbita, cadeia de fornecedores, auditoria,
     jurídico de cadeias e relatório de pontos); o sistema abre na Recuperação;
   - topo limpo (sem idioma, tour e barra de cotações), letras padronizadas e abas roláveis no celular;
   - Documentos: importação de contratos, notas, títulos, notificações e comprovantes, sem foto de campo nem GPS;
   - dossiê: Dados, Cobrança, Investigação, Recuperabilidade (questionário), Documentos, Confidencialidade e Risco;
   - órbita: sem fotos no cartão e sem a busca sobreposta no celular. */
if (window.KT_COL) (() => {
  const C = KT_COL, {brl, brlC, dBR} = C;
  { const st = document.createElement("style"); st.id = "kc-ui"; st.textContent = `
#pricebar,.langbtn,#kim-tour,#rpt-top{display:none!important}
#app{grid-template-rows:auto 0 minmax(0,1fr) auto}
.topbar .brand b{font-size:18px;white-space:nowrap}.topbar .brand small{font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}
.view:not(#v-orbita) h2{font-size:20px;line-height:1.25}.view:not(#v-orbita) h3,.sheet h3{font-size:16px;line-height:1.3}
.view:not(#v-orbita) .sub,.sheet .sub{font-size:13.5px}.view .eyebrow,.sheet .eyebrow{font-size:11px}
.view:not(#v-orbita) .btn,.sheet .btn{font-size:13px}.kc-tbl{font-size:13px}.kc-kpi b{font-size:20px}
.sheet .stabs{flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none}.sheet .stabs button{flex:none}
#target .photos,#target .nophoto{display:none!important}
.kc-docs-nota{font-size:13px;color:var(--muted)}
@media (max-width:760px){
  .modechip{display:none!important}
  .topbar .brand b{font-size:16px}.topbar .brand .logo{width:34px;height:34px}
  #orb-busca{display:none!important}
  .kc-tabs{flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;margin-inline:-4px;padding-inline:4px}.kc-tabs::-webkit-scrollbar{display:none}
  .kc-tabs button{flex:none;font-size:12.5px;padding:7px 12px}
  .view:not(#v-orbita) h2{font-size:18px}.view:not(#v-orbita) h3,.sheet h3{font-size:15px}.kc-kpi b{font-size:17px}.kc-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}
  nav.tabs{display:flex!important}nav.tabs button{flex:1 1 0;min-width:0;max-width:17%;font-size:9.5px!important;letter-spacing:-.01em;padding-inline:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:flex;flex-direction:column;align-items:center}nav.tabs button svg{margin-inline:auto}
}`; document.head.appendChild(st); }

  /* ---------------- menu ---------------- */
  const ORDEM = ["prospeccao", "cadastro", "evidencias", "carteiras", "remuneracao", "relatorios"], FORA = ["auditoria", "juridico", "relatorio", "cadeia", "orbita"];
  function menu(){
    const nav = $("nav.tabs"); if (!nav) return;
    FORA.forEach(k => { const b = $(`[data-go=${k}]`, nav); if (b) b.hidden = true; });
    ORDEM.forEach(k => { const b = $(`[data-go=${k}]`, nav); if (b) nav.appendChild(b); });
    const ev = $("[data-go=evidencias]", nav); if (ev && !ev.dataset.kc){ ev.dataset.kc = "1"; ev.innerHTML = `<svg viewBox="0 0 24 24"><path d="M6 2.5h8.5L19 7v14.5H6z"/><path d="M14.5 2.5V7H19M9 12h7M9 15.5h7"/></svg>Documentos`; }
  }
  [0, 350, 1000, 2000].forEach(t => setTimeout(menu, t));
  /* abre na Recuperação (a órbita continua no menu) */
  setTimeout(() => { if (!/^#(prospeccao|remuneracao|cadastro|evidencias)$/.test(location.hash) && ["orbita", "cadeia"].includes(S.view)) go("carteiras"); }, 500);
  setTimeout(() => { if (["orbita", "cadeia"].includes(S.view)) go("carteiras"); }, 1500);

  /* ---------------- dossiê ---------------- */
  (() => { const fora = ["insp", "testes"]; for (let i = TABS.length - 1; i >= 0; i--) if (fora.includes(TABS[i][0])) TABS.splice(i, 1);
    const q = TABS.find(t => t[0] === "quest"); if (q) q[1] = "Recuperabilidade"; const l = TABS.find(t => t[0] === "lgpd"); if (l) l[1] = "Confidencialidade";
    const ord = ["dados", "cobranca", "invest", "quest", "docs", "lgpd", "risco"]; if (!TABS.some(t => t[0] === "cobranca")) TABS.splice(1, 0, ["cobranca", "Cobrança"]);
    for (let i = TABS.length - 1; i >= 0; i--) if (["ops", "mapa", "conf"].includes(TABS[i][0])) TABS.splice(i, 1);
    const nova = [...ord.map(k => TABS.find(t => t[0] === k)).filter(Boolean), ...TABS.filter(t => !ord.includes(t[0]))]; TABS.splice(0, TABS.length, ...nova); })();
  EXT_TABS.cobranca = (s, b) => {
    if (s.nivel === "N3"){
      const T = C.titulos().filter(t => t.devedorId === s.id), R = C.recs().filter(r => T.some(t => t.id === r.titId)), sal = T.reduce((a, t) => a + C.saldo(t), 0), e = C.elegivel(s.doc, sal);
      b.innerHTML = `<div class="kc-kpis"><div class="kc-kpi"><span>Títulos</span><b>${T.length}</b></div><div class="kc-kpi"><span>Saldo em aberto</span><b>${brlC(sal)}</b></div><div class="kc-kpi"><span>Recuperado</span><b class="g">${brlC(R.reduce((a, r) => a + (+r.valor || 0), 0))}</b></div></div>
        <div class="kc-row" style="margin:10px 0"><span class="kc-tag ${e.ok ? "verde" : "verm"}">${esc(e.txt)}</span></div>
        ${T.length ? `<div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Carteira</th><th>Documento</th><th>Vencimento</th><th class="n">Saldo</th><th>Etapa</th></tr></thead><tbody>${T.map(t => `<tr data-kt="${t.id}"><td>${esc(C.byId(t.opId)?.nome || "")}</td><td>${esc(t.documento || "")}</td><td>${dBR(t.vencimento)}</td><td class="n">${brl(C.saldo(t))}</td><td><span class="kc-tag azul">${esc(C.etapa(t.etapa)[1])}</span></td></tr>`).join("")}</tbody></table></div>` : `<p class="sub">Nenhum título deste devedor nas carteiras.</p>`}`;
      $$("[data-kt]", b).forEach(r => r.onclick = () => window.KT_CART && KT_CART.fichaTitulo(C.byId(r.dataset.kt)));
    } else if (s.nivel === "N1"){
      const O = C.ops().filter(o => o.credorId === s.id), P = C.lista("prop").filter(p => p.credorId === s.id);
      b.innerHTML = `${O.length ? `<div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Carteira</th><th class="n">Títulos</th><th class="n">Carteira</th><th class="n">Recuperado</th><th class="n">Êxito</th></tr></thead><tbody>${O.map(o => { const r = KT_CART.resumoOp(o); return `<tr data-ko="${o.id}"><td>${esc(o.nome)}</td><td class="n">${r.T.length}</td><td class="n">${brlC(r.total)}</td><td class="n">${brlC(r.rec)}</td><td class="n">${C.pc(+o.taxa)}</td></tr>`; }).join("")}</tbody></table></div>` : `<p class="sub">Nenhuma carteira deste credor.</p>`}
        <div class="kc-row" style="margin-top:10px"><button type="button" class="btn gold" id="kd-p">Gerar proposta</button><button type="button" class="btn" id="kd-o">Nova carteira</button><span class="sub">${P.length} proposta(s)</span></div>`;
      $$("[data-ko]", b).forEach(r => r.onclick = () => KT_CART.fichaOp(C.byId(r.dataset.ko)));
      $("#kd-p").onclick = () => KT_PROP.nova({credorId:s.id}); $("#kd-o").onclick = () => KT_CART.formOp({}, {credorId:s.id, nome:`${s.nome} · carteira`});
    } else b.innerHTML = `<p class="sub">Canal ou parceiro de originação. Registre os contatos e as indicações em Comercial · Prospecção.</p>`;
  };

  /* cadastro: sem o andamento de projeto das cadeias (questionário, inspeção física, fotos) */
  if (typeof renderCadeia === "function"){ const _rc = renderCadeia; renderCadeia = function(){ _rc.apply(this, arguments); const g = $("#prog-geral"); if (g) g.remove(); }; }

  /* ---------------- documentos (sem foto de campo e GPS) ---------------- */
  if (typeof renderEvidencias === "function"){
    const _re = renderEvidencias;
    renderEvidencias = function(){ _re.apply(this, arguments); const h = $("#evidencias"); if (!h) return;
      const hd = $(".head", h); if (hd){ const e = $(".eyebrow", hd), t = $("h2", hd), p = $(".sub", hd); if (e) e.textContent = "Documentos das carteiras"; if (t) t.textContent = "Contratos, títulos e comprovantes"; if (p) p.textContent = "Importe contratos, notas fiscais, duplicatas, relatórios de consumo, notificações, ARs, acordos e comprovantes de pagamento, ligados ao credor ou ao devedor. Para ler cláusulas e processos, use Recuperação · Contratos e Processos."; }
      const add = $("#ev-add"); if (add) add.lastChild.textContent = "Incluir documento";
      $$(".stats", h).forEach(x => x.remove());
      const emp = $(".empty", h); if (emp) emp.innerHTML = "<b>Nenhum documento ainda.</b>Importe o lastro dos créditos: contratos, notas, duplicatas, relatórios de consumo e comprovantes.";
    };
  }
})();
