/* Materialidade · Stakeholders (partes interessadas): mapa de influência × interesse, cadastro, consulta por grupo com
   acompanhamento de respostas, painel "visão da empresa × visão de cada grupo" e registro de engajamento (reuniões,
   pesquisas, reclamações e respostas dadas), que vira evidência do relatório (GRI 2-29 e 3-1, ESRS 1 e S1–S4, IFRS S1,
   Pacto Global, Princípios do Equador 5 e 6, TNFD Governança C). Documento: esg_partes.
   As notas da consulta continuam em esg_mat.temas[id].partes e partesResp (o link de resposta já grava ali). */
const ESGC_PARTES = (() => {
  if (typeof ESGC === "undefined" || !ESGC) return null;
  const C = ESGCAT, d = () => ESGC.doc("esg_partes"), sv = p => ESGC.grava("esg_partes", p), dm = () => ESGC.doc("esg_mat");
  /* flag própria, logo depois da Materialidade (fora da análise de materialidade) */
  { const F = ESGC.FLAGS; F.forEach(f => { const i = f[3].indexOf("stakeholders"); if (i >= 0 && f[0] !== "stk") f[3].splice(i, 1); });
    if (!F.some(f => f[0] === "stk")){ const i = F.findIndex(f => f[0] === "mat"); F.splice(i < 0 ? F.length - 1 : i + 1, 0, ["stk", "Stakeholders", "#FF8A8A", ["stakeholders"]]); } }
  const COR = {inv: "#D4A72C", col: "#3DDC97", cli: "#38B6FF", forn: "#F2B33D", com: "#FF8A8A", gov: "#B58CFF"};
  const GRUPO = Object.fromEntries(C.PARTES.map(([k, n]) => [k, n]));
  const TIPOS_ENG = [["reuniao", "Reunião ou entrevista"], ["pesquisa", "Pesquisa ou consulta"], ["oficina", "Oficina ou painel"], ["audiencia", "Audiência pública"], ["visita", "Visita de campo"], ["reclamacao", "Reclamação ou queixa"], ["denuncia", "Denúncia (canal)"], ["comunicado", "Comunicado ou relatório"]];
  const TIPO = Object.fromEntries(TIPOS_ENG), QUEIXA = ["reclamacao", "denuncia"];
  const ST_ENG = [["aberto", "Aberto"], ["andamento", "Em andamento"], ["respondido", "Respondido"], ["concluido", "Concluído"]], STN = Object.fromEntries(ST_ENG);
  /* notas de 0 a 5: aceita "4,5" e também "4.5" (campo numérico do navegador e respostas do link gravam com ponto) */
  const n5 = v => { const t = String(v ?? "").trim(), x = /^-?\d+\.\d+$/.test(t) ? parseFloat(t) : num(t); return x == null ? null : Math.max(0, Math.min(5, x)); };
  const dias = iso => iso ? Math.floor((Date.now() - new Date(iso).getTime()) / 864e5) : 0;
  const quad = (i, n) => i >= 3 && n >= 3 ? ["Gerenciar de perto", "#FF8A8A"] : i >= 3 ? ["Manter satisfeito", "#F2B33D"] : n >= 3 ? ["Manter informado", "#38B6FF"] : ["Monitorar", "#93A3BC"];

  /* ---------- dados ---------- */
  const lista = () => d().lista || [];
  const eng = () => (d().eng || []).slice().sort((a, b) => String(b.data || "").localeCompare(String(a.data || "")));
  function respondentes(){ const T = dm().temas || {}, R = {}; C.PARTES.forEach(([k]) => { R[k] = Math.max(0, ...Object.values(T).map(t => ((t.partesResp || {})[k] || []).length)); }); return R; }
  function mediaGrupo(temaId, g){ const x = ((dm().temas || {})[temaId] || {}).partes || {}; return n5(x[g]); }
  function status(){ const L = lista(), R = respondentes(), E = d().eng || [], Q = E.filter(x => QUEIXA.includes(x.tipo)), abertas = Q.filter(x => !["respondido", "concluido"].includes(x.st));
    const gruposCad = [...new Set(L.map(x => x.grupo))], T = dm().temas || {}, gruposResp = C.PARTES.filter(([k]) => R[k] > 0 || Object.values(T).some(t => n5((t.partes || {})[k]) != null && !((t.partesResp || {})[k] || []).length)).map(([k]) => k);
    return {n: L.length, gruposCad, gruposResp, resp: Object.values(R).reduce((a, b) => a + b, 0), R, eng: E.length, queixas: Q.length, abertas: abertas.length, atrasadas: abertas.filter(x => dias(x.data) > 30).length,
      mapa: L.some(x => x.inf && x.int), consulta: gruposResp.length > 0, registro: E.length > 0}; }
  /* visão da empresa (sem a influência da consulta) e de cada grupo, por tema */
  function comparativo(){ if (typeof ESGC_MAT === "undefined") return []; const T = dm().temas || {};
    return ESGC_MAT.calcular().map(t => { const emp = Math.max(t.impacto, t.fin); const G = {};
      C.PARTES.forEach(([k]) => { G[k] = mediaGrupo(t.id, k); }); const vals = Object.values(G).filter(v => v != null), med = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
      return {id: t.id, nome: t.nome.split(" (")[0], material: t.material, emp: Math.round(emp * 10) / 10, G, med: med == null ? null : Math.round(med * 10) / 10, gap: med == null ? null : Math.round((med - emp) * 10) / 10, coment: (T[t.id] || {}).comentarios || []}; }); }

  /* red flags: queixas sem resposta há mais de 30 dias; comunidade sem nenhum canal de engajamento quando há conflito */
  (window.ESGC_FLAGS_EXT = window.ESGC_FLAGS_EXT || []).push(add => { const s = status();
    if (s.atrasadas) add("medio", "com", `${s.atrasadas} reclamação(ões) de partes interessadas sem resposta há mais de 30 dias`, "Responder e registrar o encaminhamento no registro de engajamento (mecanismo de queixas: Princípios do Equador 6, GRI 2-25)", "stakeholders"); });

  /* ---------- mapa de influência × interesse (SVG) ---------- */
  function mapa(L){ const W = 520, H = 380, P = 44, x = v => P + (v - .5) / 5 * (W - P - 14), y = v => H - P - (v - .5) / 5 * (H - P - 48), mx = x(3) - 12, my = y(3) + 12;
    const pos = {}; const pts = L.filter(s => s.inf && s.int).map((s, i) => { const k = `${s.int}|${s.inf}`, j = pos[k] = (pos[k] || 0) + 1, a = j * 2.1, r = j > 1 ? 11 : 0; return {s, i, cx: x(+s.int) + Math.cos(a) * r, cy: y(+s.inf) + Math.sin(a) * r}; });
    return `<svg viewBox="0 0 ${W} ${H}" class="sh-mapa" role="img" aria-label="Mapa de influência e interesse das partes interessadas">
      <rect x="${mx}" y="${P - 30}" width="${W - mx - 14}" height="${my - P + 30}" fill="rgba(255,138,138,.10)"/><rect x="${P}" y="${P - 30}" width="${mx - P}" height="${my - P + 30}" fill="rgba(242,179,61,.08)"/>
      <rect x="${mx}" y="${my}" width="${W - mx - 14}" height="${H - P - my}" fill="rgba(56,182,255,.08)"/><rect x="${P}" y="${my}" width="${mx - P}" height="${H - P - my}" fill="rgba(147,163,188,.06)"/>
      <text x="${W - 18}" y="${P - 14}" text-anchor="end" class="q" fill="#FF8A8A">GERENCIAR DE PERTO</text><text x="${P + 6}" y="${P - 14}" class="q" fill="#F2B33D">MANTER SATISFEITO</text>
      <text x="${W - 18}" y="${H - P - 8}" text-anchor="end" class="q" fill="#38B6FF">MANTER INFORMADO</text><text x="${P + 6}" y="${H - P - 8}" class="q" fill="#93A3BC">MONITORAR</text>
      <line x1="${P}" y1="${H - P}" x2="${W - 14}" y2="${H - P}" stroke="currentColor" opacity=".35"/><line x1="${P}" y1="${P - 30}" x2="${P}" y2="${H - P}" stroke="currentColor" opacity=".35"/>
      ${[1, 2, 3, 4, 5].map(v => `<text x="${x(v)}" y="${H - P + 16}" text-anchor="middle" class="t">${v}</text><text x="${P - 10}" y="${y(v) + 4}" text-anchor="end" class="t">${v}</text>`).join("")}
      <text x="${(W + P) / 2}" y="${H - 6}" text-anchor="middle" class="ax">Interesse nos temas da empresa →</text><text transform="translate(12 ${(H - P) / 2}) rotate(-90)" text-anchor="middle" class="ax">Influência sobre a empresa →</text>
      ${pts.map(p => `<g><circle cx="${p.cx}" cy="${p.cy}" r="10" fill="${COR[p.s.grupo] || "#93A3BC"}" stroke="#06281D" stroke-width="1.5"><title>${esc(p.s.nome)} · ${esc(GRUPO[p.s.grupo] || "")}</title></circle><text x="${p.cx}" y="${p.cy + 4}" text-anchor="middle" class="n">${p.i + 1}</text></g>`).join("")}</svg>`; }

  /* ---------- tela ---------- */
  let ABA = "mapa";
  function render(h){ const ro = ESGC.ro(), s = status(), L = lista(), R = respondentes(), pme = ESGC.opcoes().porte === "pme";
    const sub = [["mapa", `Mapa e cadastro (${L.length})`], ["consulta", `Consulta (${s.resp} resp.)`], ["resultado", "Resultado"], ["registro", `Registro de engajamento (${s.eng})`]];
    const topo = `<div class="sh-kpis">${[[L.length, "stakeholders mapeados"], [`${s.gruposResp.length}/${C.PARTES.length}`, "grupos consultados"], [s.resp, "respostas recebidas"], [s.eng, "registros de engajamento"], [s.abertas, "queixas em aberto", s.atrasadas ? "bad" : ""]]
      .map(([v, l, c]) => `<div class="sh-k ${c || ""}"><b>${v}</b><span>${l}</span></div>`).join("")}</div>
      <div class="sh-tabs" role="tablist">${sub.map(([k, l]) => `<button type="button" role="tab" aria-selected="${ABA === k}" class="${ABA === k ? "on" : ""}" data-shab="${k}">${l}</button>`).join("")}</div>`;
    let corpo = "";
    if (ABA === "mapa"){ const li = (x, i) => { const [qn, qc] = quad(+x.inf || 0, +x.int || 0); return `<tr><td class="mono">${i + 1}</td><td><b>${esc(x.nome)}</b>${x.org ? `<div class="sub" style="margin:0;font-size:11.5px">${esc(x.org)}</div>` : ""}</td>
        <td><span class="sh-dot" style="background:${COR[x.grupo]}"></span>${esc(GRUPO[x.grupo] || "")}</td><td class="mono">${x.inf || "–"}</td><td class="mono">${x.int || "–"}</td><td><span style="color:${qc};font-weight:700;font-size:12px">${x.inf && x.int ? qn : "–"}</span></td>
        <td style="font-size:12px">${esc(x.canal || "")}${x.email ? `<div class="mono" style="font-size:11px">${esc(x.email)}</div>` : ""}</td>
        <td style="white-space:nowrap">${ro ? "" : `<button type="button" class="btn sm ghost" data-shmsg="${x.id}" title="Mensagem com o convite para a consulta">✉</button><button type="button" class="btn sm ghost" data-shed="${x.id}">Editar</button><button type="button" class="btn sm ghost" data-shdel="${x.id}" aria-label="Excluir">×</button>`}</td></tr>`; };
      corpo = ESGC.card("Mapa de influência × interesse", `<div class="sh-mw">${L.some(x => x.inf && x.int) ? mapa(L) : `<p class="sub" style="margin:0">Cadastre os stakeholders com influência e interesse (1 a 5) para ver o mapa.</p>`}
          <div class="sh-leg">${C.PARTES.map(([k, n]) => `<span><i style="background:${COR[k]}"></i>${n} (${L.filter(x => x.grupo === k).length})</span>`).join("")}</div></div>`,
          "Gerenciar de perto: alta influência e alto interesse (engajamento contínuo). Manter satisfeito: alta influência, interesse menor. Manter informado: interesse alto, influência menor. Monitorar: os demais (AA1000SES, GRI 2-29).")
        + ESGC.card(`Stakeholders cadastrados (${L.length})`, `${L.length ? `<div class="tbl"><table><thead><tr><th>#</th><th>Nome</th><th>Grupo</th><th>Infl.</th><th>Inter.</th><th>Estratégia</th><th>Canal e contato</th><th></th></tr></thead><tbody>${L.map(li).join("")}</tbody></table></div>` : `<p class="sub" style="margin:0">Nenhum stakeholder cadastrado.</p>`}
          ${ro ? "" : `<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm primary" id="sh-novo">+ Stakeholder</button>${L.length ? "" : `<button type="button" class="btn sm ghost" id="sh-mod">Começar pelos 6 grupos típicos</button>`}<button type="button" class="btn sm ghost" id="sh-csv">Exportar (.csv)</button></div>`}`,
          "Quem são, de qual grupo, quanto influenciam e quanto se interessam, e por qual canal a empresa fala com cada um. Nomes e contatos ficam só no sistema: não vão para o relatório.");
    }
    if (ABA === "consulta"){ const LK = (ESGC.doc("esg_coleta").links || []).filter(x => x.tipo === "partes").slice(-6).reverse();
      corpo = ESGC.card("Consulta por grupo", `<div class="tbl"><table><thead><tr><th>Grupo</th><th>Peso</th><th>Cadastrados</th><th>Respostas</th><th>Taxa</th><th></th></tr></thead><tbody>${C.PARTES.map(([k, n, w]) => { const cad = L.filter(x => x.grupo === k).length, r = R[k], tx = cad ? Math.min(100, Math.round(r / cad * 100)) : null;
          return `<tr><td><span class="sh-dot" style="background:${COR[k]}"></span><b>${n}</b></td><td class="mono">${String(w).replace(".", ",")}</td><td class="mono">${cad}</td><td class="mono">${r}</td>
            <td style="min-width:110px">${tx == null ? `<span class="sub" style="margin:0">${r ? "sem cadastro" : "–"}</span>` : `<div class="sh-bar"><i style="width:${tx}%;background:${tx >= 50 ? "var(--ok)" : tx >= 20 ? "var(--warn)" : "var(--bad)"}"></i></div><span class="mono" style="font-size:11px">${tx}%</span>`}</td>
            <td>${ro ? "" : `<button type="button" class="btn sm" data-shlink="${k}">Criar consulta</button>`}</td></tr>`; }).join("")}</tbody></table></div>`,
          "Cada consulta pergunta a importância de cada tema da materialidade (0 a 5), com comentário. As respostas voltam sozinhas para a Materialidade e para o Resultado. No modo local, envie o questionário em arquivo e importe as respostas em Relatórios › Link de resposta.")
        + ESGC.card("Consulta presencial (oficina ou entrevista)", `<p class="sub" style="margin:0">Para registrar notas dadas numa oficina, escolha o grupo e informe a média de cada tema. Vale só para grupos sem respostas por link.</p>
          <div class="form" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))"><div class="fld"><label for="sh-og">Grupo</label>${ESGC.sel('id="sh-og"', "", C.PARTES.filter(([k]) => !R[k]).map(([k, n]) => [k, n]))}</div></div>
          ${ro || C.PARTES.every(([k]) => R[k]) ? "" : `<div><button type="button" class="btn sm" id="sh-of">Lançar notas da oficina</button></div>`}`)
        + (LK.length ? ESGC.card("Últimas consultas criadas", `<ul style="margin:0;padding-left:18px">${LK.map(x => `<li>${esc(x.titulo || "Consulta")} · ${new Date(x.criadoEm).toLocaleDateString("pt-BR")}${x.url ? ` · <a href="${esc(x.url)}" target="_blank" rel="noopener">link</a>` : x.arquivo ? " · questionário em arquivo" : ""}</li>`).join("")}</ul>`) : "");
    }
    if (ABA === "resultado"){ const CP = comparativo(), com = CP.filter(t => t.med != null), div = com.filter(t => Math.abs(t.gap) >= 1.5).sort((a, b) => Math.abs(b.gap) - Math.abs(a.gap));
      const cel = v => v == null ? `<td class="sh-c">–</td>` : `<td class="sh-c" style="background:rgba(${v >= 3.5 ? "255,107,107" : v >= 2.5 ? "242,179,61" : "61,220,151"},${.12 + v / 5 * .35})">${fmt(v, 1)}</td>`;
      corpo = (com.length ? "" : `<div class="card"><p style="margin:0">Ainda não há respostas da consulta. Crie a consulta na aba <b>Consulta</b>; o resultado aparece aqui assim que as respostas chegarem.</p></div>`)
        + ESGC.card("Visão da empresa × visão dos stakeholders", `<div class="tbl"><table class="sh-heat"><thead><tr><th>Tema</th><th>Empresa</th>${C.PARTES.map(([k, n]) => `<th title="${n}"><span class="sh-dot" style="background:${COR[k]}"></span>${n.split(" ")[0]}</th>`).join("")}<th>Média</th><th>Diferença</th></tr></thead>
          <tbody>${CP.map(t => `<tr><td>${t.material ? "<b>" : ""}${esc(t.nome)}${t.material ? "</b>" : ""}</td>${cel(t.emp)}${C.PARTES.map(([k]) => cel(t.G[k])).join("")}${cel(t.med)}<td class="mono" style="font-weight:700;color:${t.gap == null ? "inherit" : t.gap >= 1.5 ? "var(--bad)" : t.gap <= -1.5 ? "var(--warn)" : "inherit"}">${t.gap == null ? "–" : (t.gap > 0 ? "+" : "") + fmt(t.gap, 1)}</td></tr>`).join("")}</tbody></table></div>`,
          "Notas de 0 a 5. Empresa = maior nota entre impacto e efeito financeiro na avaliação da empresa. Diferença = média dos stakeholders menos a nota da empresa.")
        + (div.length ? ESGC.card("Maiores divergências", `<ul style="margin:0;padding-left:18px">${div.slice(0, 6).map(t => `<li><b>${esc(t.nome)}</b>: ${t.gap > 0 ? `os stakeholders dão mais importância (${fmt(t.med, 1)}) do que a empresa (${fmt(t.emp, 1)}). Rever a avaliação e explicar no relatório.` : `a empresa dá mais importância (${fmt(t.emp, 1)}) do que os stakeholders (${fmt(t.med, 1)}). Pode indicar falta de comunicação sobre o tema.`}</li>`).join("")}</ul>`) : "")
        + (com.some(t => t.coment.length) ? ESGC.card("Comentários recebidos", `<ul style="margin:0;padding-left:18px">${com.flatMap(t => t.coment.slice(-3).map(c => `<li><b>${esc(t.nome)}</b>: ${esc(c)}</li>`)).slice(0, 15).join("")}</ul>`) : "")
        + ESGC.card("Peso da consulta na materialidade", `<p style="margin:0">Hoje as notas dos stakeholders entram com <b>${fmt(num(dm().pesoPartes) || 0, 0)}%</b> na nota de cada tema${pme ? " (modo pequenas e médias: consulta simplificada)" : ""}. Ajuste em Materialidade › Parâmetros.</p>`);
    }
    if (ABA === "registro"){ const E = eng(), nome = id => (L.find(x => x.id === id) || {}).nome;
      corpo = ESGC.card(`Registro de engajamento (${E.length})`, `${E.length ? `<div class="tbl"><table><thead><tr><th>Data</th><th>Tipo</th><th>Com quem</th><th>Temas</th><th>O que foi tratado</th><th>Encaminhamento</th><th>Situação</th><th></th></tr></thead><tbody>${E.map(x => { const q = QUEIXA.includes(x.tipo), ab = q && !["respondido", "concluido"].includes(x.st), at = ab && dias(x.data) > 30;
          return `<tr class="${at ? "sh-atr" : ""}"><td class="mono" style="white-space:nowrap">${x.data ? new Date(x.data + "T12:00").toLocaleDateString("pt-BR") : ""}</td><td>${esc(TIPO[x.tipo] || x.tipo)}</td><td>${esc(nome(x.quem) || GRUPO[x.grupo] || "")}</td><td style="font-size:12px">${esc((x.temas || []).map(id => (C.TEMAS.find(t => t.id === id) || {nome: id}).nome.split(" (")[0]).join(", "))}</td>
            <td style="font-size:12.5px">${esc(x.resumo || "")}</td><td style="font-size:12.5px">${esc(x.enc || "")}</td><td><b style="color:${ab ? (at ? "var(--bad)" : "var(--warn)") : "var(--ok)"}">${STN[x.st] || ""}</b>${at ? `<div class="sub" style="margin:0;font-size:11px;color:var(--bad)">${dias(x.data)} dias</div>` : ""}</td>
            <td style="white-space:nowrap">${ro ? "" : `<button type="button" class="btn sm ghost" data-shee="${x.id}">Editar</button><button type="button" class="btn sm ghost" data-shed2="${x.id}" aria-label="Excluir">×</button>`}</td></tr>`; }).join("")}</tbody></table></div>` : `<p class="sub" style="margin:0">Nenhum engajamento registrado.</p>`}
        ${ro ? "" : `<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm primary" id="sh-eng">+ Registrar engajamento</button><button type="button" class="btn sm ghost" id="sh-queixa">+ Registrar reclamação</button></div>`}`,
        "Reuniões, pesquisas, oficinas, audiências, visitas e o mecanismo de queixas: o que foi tratado e a resposta dada. Reclamação sem resposta há mais de 30 dias vira ponto de atenção. O resumo (sem nomes) entra no relatório como evidência de GRI 2-25 e 2-29.");
    }
    h.innerHTML = topo + corpo + CSS;
    $$("[data-shab]", h).forEach(b => b.onclick = () => { ABA = b.dataset.shab; render(h); });
    liga(h);
  }

  /* ---------- ações ---------- */
  function formSH(x, onOk){ const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">Stakeholders</div><h2>${x.id ? "Editar" : "Novo"} stakeholder</h2></div><button type="button" class="x" data-x aria-label="Fechar">×</button></div><div class="sheet-b">
      <div class="form" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">
        <div class="fld"><label for="sf-n">Nome ou representação</label><input id="sf-n" value="${esc(x.nome || "")}" placeholder="ex.: Associação de moradores do bairro"></div>
        <div class="fld"><label for="sf-o">Organização ou cargo</label><input id="sf-o" value="${esc(x.org || "")}"></div>
        <div class="fld"><label for="sf-g">Grupo</label>${ESGC.sel('id="sf-g"', x.grupo || "com", C.PARTES.map(([k, n]) => [k, n]))}</div>
        <div class="fld"><label for="sf-i">Influência sobre a empresa (1 a 5)</label>${ESGC.sel('id="sf-i"', String(x.inf || "3"), ["1", "2", "3", "4", "5"].map(v => [v, v]))}</div>
        <div class="fld"><label for="sf-t">Interesse nos temas (1 a 5)</label>${ESGC.sel('id="sf-t"', String(x.int || "3"), ["1", "2", "3", "4", "5"].map(v => [v, v]))}</div>
        <div class="fld"><label for="sf-c">Canal de engajamento</label><input id="sf-c" value="${esc(x.canal || "")}" placeholder="ex.: reunião trimestral, pesquisa anual"></div>
        <div class="fld"><label for="sf-e">E-mail</label><input id="sf-e" type="email" value="${esc(x.email || "")}"></div>
        <div class="fld"><label for="sf-w">WhatsApp</label><input id="sf-w" value="${esc(x.whats || "")}"></div></div>
      <div class="fld"><label for="sf-obs">Observações (expectativas, temas de interesse)</label><textarea id="sf-obs" rows="2">${esc(x.obs || "")}</textarea></div>
      <div style="display:flex;gap:8px"><button type="button" class="btn primary" id="sf-ok">Gravar</button></div></div>`);
    $("#sf-ok").onclick = () => { const g = s => $(s).value.trim(), nome = g("#sf-n"); if (!nome){ toast("Informe o nome"); return; }
      onOk({...x, id: x.id || uid(), nome, org: g("#sf-o"), grupo: $("#sf-g").value, inf: $("#sf-i").value, int: $("#sf-t").value, canal: g("#sf-c"), email: g("#sf-e"), whats: g("#sf-w"), obs: g("#sf-obs")}); close(); }; }
  function formEng(x, onOk){ const L = lista(), tem = new Set(x.temas || []), TM = typeof ESGC_MAT !== "undefined" ? ESGC_MAT.lista() : C.TEMAS;
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">Stakeholders · registro</div><h2>${QUEIXA.includes(x.tipo) ? "Reclamação" : "Engajamento"}</h2></div><button type="button" class="x" data-x aria-label="Fechar">×</button></div><div class="sheet-b">
      <div class="form" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">
        <div class="fld"><label for="ef-d">Data</label><input id="ef-d" type="date" value="${esc(x.data || new Date().toISOString().slice(0, 10))}"></div>
        <div class="fld"><label for="ef-t">Tipo</label>${ESGC.sel('id="ef-t"', x.tipo || "reuniao", TIPOS_ENG)}</div>
        <div class="fld"><label for="ef-q">Com quem</label>${ESGC.sel('id="ef-q"', x.quem || (x.grupo ? "g:" + x.grupo : ""), [["", "—"], ...L.map(s => [s.id, s.nome]), ...C.PARTES.map(([k, n]) => ["g:" + k, "Grupo: " + n])])}</div>
        <div class="fld"><label for="ef-s">Situação</label>${ESGC.sel('id="ef-s"', x.st || "aberto", ST_ENG)}</div></div>
      <div class="fld"><label>Temas tratados</label><div style="display:flex;flex-wrap:wrap;gap:6px">${TM.map(t => `<label class="fbtn" style="cursor:pointer"><input type="checkbox" data-eft="${t.id}" ${tem.has(t.id) ? "checked" : ""}> ${esc(t.nome.split(" (")[0])}</label>`).join("")}</div></div>
      <div class="fld"><label for="ef-r">O que foi tratado</label><textarea id="ef-r" rows="3">${esc(x.resumo || "")}</textarea></div>
      <div class="fld"><label for="ef-e">Encaminhamento ou resposta dada</label><textarea id="ef-e" rows="2">${esc(x.enc || "")}</textarea></div>
      <div style="display:flex;gap:8px"><button type="button" class="btn primary" id="ef-ok">Gravar</button></div></div>`);
    $("#ef-ok").onclick = () => { const q = $("#ef-q").value, r = $("#ef-r").value.trim(); if (!r){ toast("Descreva o que foi tratado"); return; }
      onOk({...x, id: x.id || uid(), data: $("#ef-d").value, tipo: $("#ef-t").value, quem: q.startsWith("g:") ? "" : q, grupo: q.startsWith("g:") ? q.slice(2) : ((L.find(s => s.id === q) || {}).grupo || ""), st: $("#ef-s").value,
        temas: $$("[data-eft]").filter(c => c.checked).map(c => c.dataset.eft), resumo: r, enc: $("#ef-e").value.trim(), em: x.em || nowISO(), por: Store.me.id || ""}); close(); }; }
  function liga(h){ const q = (s, f) => { const e = $(s, h); if (e) e.onclick = f; }, re = () => render(h);
    q("#sh-novo", () => formSH({}, x => { sv({lista: [...lista(), x]}); re(); }));
    q("#sh-mod", () => { sv({lista: [["inv", "Investidores e bancos financiadores", 5, 4], ["col", "Empregados", 3, 5], ["cli", "Principais clientes", 4, 4], ["forn", "Fornecedores críticos", 3, 3], ["com", "Comunidade do entorno", 3, 4], ["gov", "Órgãos ambientais e reguladores", 5, 3]]
      .map(([grupo, nome, inf, int]) => ({id: uid(), nome, grupo, inf: String(inf), int: String(int), canal: ""}))}); toast("Seis grupos típicos cadastrados: ajuste nomes, influência e interesse"); re(); });
    $$("[data-shed]", h).forEach(b => b.onclick = () => formSH(lista().find(x => x.id === b.dataset.shed), x => { sv({lista: lista().map(y => y.id === x.id ? x : y)}); re(); }));
    $$("[data-shdel]", h).forEach(b => b.onclick = () => { if (confirm("Excluir este stakeholder?")){ sv({lista: lista().filter(y => y.id !== b.dataset.shdel)}); re(); } });
    $$("[data-shmsg]", h).forEach(b => b.onclick = () => { const x = lista().find(y => y.id === b.dataset.shmsg), lk = (ESGC.doc("esg_coleta").links || []).filter(l => l.tipo === "partes" && l.url).pop(), emp = CLI().nome;
      const txt = `Olá, ${x.nome}! A ${emp} está ouvindo as partes interessadas para definir os temas mais importantes do seu relatório de sustentabilidade. Sua opinião é muito importante: leva cerca de 5 minutos.${lk ? `\n\nResponda aqui: ${lk.url}` : "\n\nO questionário segue anexo."}`;
      if (x.whats) window.open(`https://wa.me/${String(x.whats).replace(/\D/g, "")}?text=${encodeURIComponent(txt)}`, "_blank", "noopener");
      else location.href = `mailto:${encodeURIComponent(x.email || "")}?subject=${encodeURIComponent("Consulta sobre sustentabilidade · " + emp)}&body=${encodeURIComponent(txt)}`; });
    q("#sh-csv", () => { const qq = v => `"${String(v ?? "").replace(/"/g, '""')}"`, out = [["Nome", "Organização", "Grupo", "Influência", "Interesse", "Estratégia", "Canal", "E-mail", "WhatsApp"].map(qq).join(";")];
      lista().forEach(x => out.push([x.nome, x.org, GRUPO[x.grupo], x.inf, x.int, quad(+x.inf, +x.int)[0], x.canal, x.email, x.whats].map(qq).join(";")));
      rptSave(new TextEncoder().encode("﻿" + out.join("\n")), `KinseyTec_ESG_stakeholders_${new Date().toISOString().slice(0, 10)}.csv`, "text/csv").then(() => toast("Lista exportada")).catch(() => {}); });
    $$("[data-shlink]", h).forEach(b => b.onclick = () => { if (!window.ESGC_LINK){ toast("Link de resposta indisponível"); return; } ESGC_LINK.novo({tipo: "partes"}); const s = $("#lk-parte"), t = $("#lk-tit");
      if (s){ s.value = b.dataset.shlink; } if (t) t.value = `Consulta às partes interessadas · ${GRUPO[b.dataset.shlink]}`; });
    q("#sh-of", () => { const g = $("#sh-og", h).value; if (!g) return; const TM = typeof ESGC_MAT !== "undefined" ? ESGC_MAT.lista() : C.TEMAS, T0 = dm().temas || {};
      const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">Consulta presencial</div><h2>${esc(GRUPO[g])}</h2></div><button type="button" class="x" data-x aria-label="Fechar">×</button></div><div class="sheet-b">
        <p class="sub">Média das notas dadas pelo grupo (0 = nada importante, 5 = muito importante).</p>
        <div class="tbl"><table><tbody>${TM.map(t => `<tr><td>${esc(t.nome.split(" (")[0])}</td><td><input type="number" min="0" max="5" step="0.5" data-ofn="${t.id}" value="${esc(((T0[t.id] || {}).partes || {})[g] ?? "")}" style="width:70px"></td></tr>`).join("")}</tbody></table></div>
        <div class="fld"><label for="of-r">Como foi a oficina (data, participantes, local)</label><input id="of-r"></div>
        <button type="button" class="btn primary" id="of-ok">Gravar</button></div>`);
      $("#of-ok").onclick = () => { const T = {...(dm().temas || {})}; let n = 0;
        $$("[data-ofn]").forEach(i => { const v = n5(i.value); if (v == null) return; const x = {...(T[i.dataset.ofn] || {})}; x.partes = {...(x.partes || {}), [g]: String(v)}; T[i.dataset.ofn] = x; n++; });
        ESGC.grava("esg_mat", {temas: T}); const r = $("#of-r").value.trim();
        sv({eng: [...(d().eng || []), {id: uid(), data: new Date().toISOString().slice(0, 10), tipo: "oficina", grupo: g, st: "concluido", temas: [], resumo: `Consulta presencial sobre a importância dos temas (${n} temas avaliados)${r ? `: ${r}` : ""}`, enc: "Notas registradas na materialidade", em: nowISO(), por: Store.me.id || ""}]});
        close(); toast("Notas da oficina registradas"); ABA = "resultado"; render(h); }; });
    q("#sh-eng", () => formEng({}, x => { sv({eng: [...(d().eng || []), x]}); re(); }));
    q("#sh-queixa", () => formEng({tipo: "reclamacao"}, x => { sv({eng: [...(d().eng || []), x]}); re(); }));
    $$("[data-shee]", h).forEach(b => b.onclick = () => formEng((d().eng || []).find(x => x.id === b.dataset.shee), x => { sv({eng: (d().eng || []).map(y => y.id === x.id ? x : y)}); re(); }));
    $$("[data-shed2]", h).forEach(b => b.onclick = () => { if (confirm("Excluir este registro?")){ sv({eng: (d().eng || []).filter(y => y.id !== b.dataset.shed2)}); re(); } });
  }

  /* ---------- relatório: seção de engajamento (sem nomes nem contatos) ---------- */
  function relatorio(P, H){ const s = status(), E = d().eng || [], CP = comparativo().filter(t => t.med != null); if (!s.n && !s.resp && !E.length) return;
    H("Engajamento das partes interessadas");
    P.para(`Grupos mapeados: ${C.PARTES.map(([k, n]) => `${n} (${lista().filter(x => x.grupo === k).length})`).join(", ")}. Cada stakeholder foi classificado por influência e interesse (1 a 5) para definir a estratégia de engajamento: gerenciar de perto, manter satisfeito, manter informado ou monitorar (GRI 2-29).`);
    P.para(s.resp ? `A consulta sobre a importância dos temas recebeu ${s.resp} resposta(s) de ${s.gruposResp.length} grupo(s): ${s.gruposResp.map(k => GRUPO[k]).join(", ")}. As notas entram na materialidade com peso de ${fmt(num(dm().pesoPartes) || 0, 0)}% (GRI 3-1, ESRS 1).` : "A consulta formal sobre os temas ainda não recebeu respostas.");
    if (CP.length) P.table([{t: "Tema", w: .46}, {t: "Empresa", w: .16}, {t: "Stakeholders", w: .18}, {t: "Diferença", w: .2}], CP.map(t => [t.nome, fmt(t.emp, 1), fmt(t.med, 1), (t.gap > 0 ? "+" : "") + fmt(t.gap, 1)]), {size: 7.8});
    if (E.length){ const por = {}; E.forEach(x => { por[x.tipo] = (por[x.tipo] || 0) + 1; }); const Q = E.filter(x => QUEIXA.includes(x.tipo));
      P.para(`Engajamentos registrados no período: ${Object.entries(por).map(([k, n]) => `${TIPO[k] || k} (${n})`).join(", ")}.${Q.length ? ` Mecanismo de queixas (GRI 2-25): ${Q.length} reclamação(ões) recebida(s), ${Q.filter(x => ["respondido", "concluido"].includes(x.st)).length} respondida(s) ou concluída(s).` : ""}`); } }

  const CSS = `<style>.sh-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}.sh-k{border:1px solid var(--line-2);border-radius:12px;padding:9px 12px;display:flex;flex-direction:column;background:rgba(255,255,255,.03)}.sh-k b{font-size:22px;font-family:var(--f-mono,monospace)}.sh-k span{font-size:11.5px;color:var(--muted)}.sh-k.bad b{color:var(--bad)}
    .sh-tabs{display:flex;gap:6px;flex-wrap:wrap}.sh-tabs button{font:inherit;font-size:12.5px;font-weight:700;padding:6px 12px;border-radius:99px;border:1px solid var(--line-2);background:none;color:var(--fog);cursor:pointer}.sh-tabs button.on{background:rgba(61,220,151,.16);border-color:#3DDC97;color:#3DDC97}
    .sh-mw{display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start}.sh-mapa{width:100%;max-width:560px;color:var(--fog)}.sh-mapa .q{font-size:10px;font-weight:800;letter-spacing:.08em}.sh-mapa .t{font-size:10px;fill:var(--muted)}.sh-mapa .ax{font-size:11px;fill:var(--muted)}.sh-mapa .n{font-size:10px;font-weight:800;fill:#06281D}
    .sh-leg{display:flex;flex-direction:column;gap:6px;font-size:12.5px}.sh-leg i,.sh-dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;vertical-align:middle}
    .sh-bar{height:6px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden;margin-bottom:2px}.sh-bar i{display:block;height:100%}.sh-heat .sh-c{text-align:center;font-family:var(--f-mono,monospace);font-size:12px}.sh-atr td{background:rgba(255,107,107,.06)}</style>`;
  ESGC.aba({id: "stakeholders", nome: "Stakeholders e engajamento", ordem: 3.1, render});
  return {lista, status, comparativo, respondentes, relatorio, eng};
})();
window.ESGC_PARTES = ESGC_PARTES;
