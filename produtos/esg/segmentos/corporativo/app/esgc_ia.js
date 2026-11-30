/* ================= IA QUE LÊ DOCUMENTOS E ESCREVE O RASCUNHO DO RELATÓRIO =================
   1. Leitura pela IA (flag Base): lê os documentos (PDF com texto, Word, Excel, TXT/CSV/XML) — os importados na Base
      inicial ou escolhidos aqui — e sugere, com o trecho que comprova (evidência):
        · respostas das perguntas ESG do nível da empresa (sim, parcial, não);
        · indicadores (energia, água, resíduos, empregados, mulheres na liderança, acidentes, treinamento…);
        · dados do imóvel (matrícula, proprietário, área, município, ônus, CAR) para o crédito de carbono, com alerta quando
          a área diverge do projeto ou do mapa.
      O consultor revisa e aplica o que aprovar. Sem IA disponível, regras automáticas por palavras-chave (menos completas).
      PDF digitalizado (imagem, sem texto) precisa de OCR antes.
   2. Textos do relatório (flag Relatórios): rascunho da mensagem da administração e da gestão de cada tema material
      (GRI 3-3: impactos, políticas, ações, metas e indicadores), a partir das respostas, red flags, indicadores, evidências
      e materialidade; editável; só entra no relatório o texto aprovado. Sem IA: modelo montado com os mesmos dados.
   O que vai para a IA: o texto do documento e a lista de perguntas, ou os dados do tema (sem e-mails ou telefones). */
const ESGC_IA = (() => {
  if (!ESGC) return null;
  const dE = () => ESGC.cfg(), N = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  let PEND = [], SUG = [], LIDOS = [];

  /* ---------- texto de um arquivo ---------- */
  async function textoDe(blob, nome){ const n = String(nome || "").toLowerCase();
    try{ if (/\.(xlsx|xlsm)$/.test(n)){ const L = await IMP.lerXLSX(await blob.arrayBuffer()); return (Array.isArray(L) ? L : Object.values(L || {}).flat()).map(r => Array.isArray(r) ? r.join(" ; ") : String(r)).join("\n"); }
      if (typeof DOCAN !== "undefined" && DOCAN.texto){ const t = await DOCAN.texto(blob, nome); if (t != null) return t; } }catch(e){}
    return null; }

  /* ---------- perguntas, indicadores e campos que a IA pode preencher ---------- */
  const perguntas = () => ESGC.Q.filter(([id]) => !window.ESGC_QAPLICA || ESGC_QAPLICA(id));
  const IND = () => ESGC.IND.map(([k, l, u]) => [k, l, u]);
  function instrucao(nome){ return `Você analisa documentos de empresas para um diagnóstico ESG (Kinsey BR). Leia o DOCUMENTO "${nome}" e devolva SOMENTE um objeto JSON, sem texto fora dele, no formato:
{"tipo":"<o que é o documento, em poucas palavras>","respostas":[{"id":"<id da pergunta>","v":"sim|parcial|nao","trecho":"<frase do documento que comprova, até 200 caracteres>"}],
"indicadores":[{"k":"<chave>","valor":"<número em formato brasileiro>","trecho":"<frase>"}],
"imovel":null ou {"matricula":"","proprietario":"","area_ha":"","municipio":"","uf":"","onus":["..."],"car":"","car_situacao":"","trecho":""},
"alertas":["<problema relevante para ESG encontrado no documento: autuação, embargo, passivo, processo, sanção>"]}
Regras: só responda uma pergunta quando o documento trouxer evidência clara; "nao" só quando o documento mostrar a ausência ou o problema; não invente números; valores no período do documento; deixe listas vazias quando não houver.
PERGUNTAS (id: texto):
${perguntas().map(([id, , txt]) => `${id}: ${txt}`).join("\n")}
INDICADORES (chave: nome, unidade):
${IND().map(([k, l, u]) => `${k}: ${l} (${u})`).join("\n")}`; }

  /* regras sem IA: evidências por palavras-chave (só respostas "sim" com trecho; nada de "não" sem a IA) */
  const REGRAS = [["e1", /licen[cç]a de opera[cç][aã]o|\bLO\s*n?[º°o]/i], ["e2", /invent[aá]rio de emiss|ghg protocol|escopo 1/i], ["e4", /\bMTR\b|\bCDF\b|manifesto de transporte de res[ií]duos|certificado de destina/i],
    ["e5", /outorga de (direito de )?uso|hidr[oô]metro|consumo de [aá]gua/i], ["s1", /\bPGR\b|programa de gerenciamento de riscos|\bPCMSO\b|\bCIPA\b/i], ["s6", /encarregado|\bDPO\b|lei geral de prote[cç][aã]o de dados|\bLGPD\b/i],
    ["s8", /riscos? psicossociais|pesquisa de clima/i], ["g2", /c[oó]digo de (conduta|[eé]tica)|canal de den[uú]ncias?/i], ["g3", /programa de integridade|compliance|anticorrup/i], ["g4", /auditor(es)? independentes?|relat[oó]rio do auditor/i],
    ["g5", /relat[oó]rio de sustentabilidade|relato integrado|\bGRI\b/i], ["g7", /matriz de riscos?|gest[aã]o de riscos/i]];
  function porRegras(t){ const R = [], ids = new Set(perguntas().map(q => q[0]));
    REGRAS.forEach(([id, re]) => { if (!ids.has(id)) return; const m = t.match(re); if (m){ const i = Math.max(0, m.index - 80); R.push({id, v: "sim", trecho: t.slice(i, i + 200).replace(/\s+/g, " ").trim()}); } });
    const imv = {}; const mat = t.match(/matr[ií]cula\s*(n[º°o.]*)?\s*([\d.]{3,})/i); if (mat) imv.matricula = mat[2];
    const ar = t.match(/[áa]rea\s+(total\s+)?(de\s+)?([\d.]+,\d+|\d+)\s*(ha|hectares)/i); if (ar) imv.area_ha = ar[3];
    const car = t.match(/\b([A-Z]{2}-\d{7}-[0-9A-F]{4}\.?[0-9A-F]{4}\.?[0-9A-F]{4}\.?[0-9A-F]{4}\.?[0-9A-F]{4}\.?[0-9A-F]{4}\.?[0-9A-F]{4}\.?[0-9A-F]{4})\b/i); if (car) imv.car = car[1];
    const on = [...t.matchAll(/\b(hipoteca|penhora|aliena[cç][aã]o fiduci[aá]ria|usufruto|servid[aã]o)\b/gi)].map(m => m[1].toLowerCase()); if (on.length) imv.onus = [...new Set(on)];
    return {tipo: "", respostas: R, indicadores: [], imovel: Object.keys(imv).length ? imv : null, alertas: []}; }

  /* ---------- leitura ---------- */
  async function ler(arquivos, onProg){ const out = [], motor = window.ESGC_ASSIST ? await ESGC_ASSIST.escolher() : "manual";
    for (const [k, a] of arquivos.entries()){ onProg && onProg(`Lendo ${k + 1} de ${arquivos.length}: ${a.nome}`);
      const t = await textoDe(a.blob, a.nome); if (!t || t.replace(/\s/g, "").length < 40){ out.push({doc: a.nome, erro: "sem texto legível (PDF digitalizado precisa de OCR)"}); continue; }
      let r = null; if (motor !== "manual"){ try{ r = await ESGC_ASSIST.ia(instrucao(a.nome), t.slice(0, 120000), true); }catch(e){ r = null; } }
      const via = r ? "IA" : "regras"; r = r && typeof r === "object" ? r : porRegras(t);
      out.push({doc: a.nome, via, tipo: r.tipo || "", respostas: Array.isArray(r.respostas) ? r.respostas : [], indicadores: Array.isArray(r.indicadores) ? r.indicadores : [], imovel: r.imovel && typeof r.imovel === "object" ? r.imovel : null, alertas: Array.isArray(r.alertas) ? r.alertas : [], chars: t.length}); }
    return out; }
  function montarSugestoes(L){ const S = [], A = dE().respostas || {}, I = dE().ind || {}, ids = new Set(perguntas().map(q => q[0])), Q = Object.fromEntries(ESGC.Q.map(q => [q[0], q[2]])), IN = Object.fromEntries(IND().map(x => [x[0], x]));
    L.forEach(r => { if (r.erro) return;
      r.respostas.forEach(x => { if (!ids.has(x.id) || !["sim", "parcial", "nao"].includes(x.v)) return; const at = A[x.id]?.v ?? A[x.id] ?? ""; S.push({sel: !at, tipo: "resposta", id: x.id, campo: Q[x.id], valor: x.v, atual: at, trecho: x.trecho || "", doc: r.doc, via: r.via}); });
      r.indicadores.forEach(x => { if (!IN[x.k] || x.valor == null || x.valor === "") return; S.push({sel: !I[x.k], tipo: "indicador", id: x.k, campo: `${IN[x.k][1]} (${IN[x.k][2]})`, valor: String(x.valor), atual: I[x.k] || "", trecho: x.trecho || "", doc: r.doc, via: r.via}); });
      if (r.imovel) S.push({sel: true, tipo: "imovel", id: "imovel", campo: "Dados do imóvel (crédito de carbono)", valor: r.imovel, atual: "", trecho: r.imovel.trecho || "", doc: r.doc, via: r.via});
      r.alertas.forEach(t => S.push({sel: false, tipo: "alerta", id: "alerta", campo: "Ponto de atenção encontrado", valor: String(t), atual: "", trecho: "", doc: r.doc, via: r.via})); });
    return S; }
  const numBR = v => { const t = String(v ?? "").replace(/[^\d.,-]/g, ""); if (!t) return null; const n = parseFloat(/,\d+$/.test(t) ? t.replace(/\./g, "").replace(",", ".") : t.replace(/,/g, "")); return isFinite(n) ? n : null; };
  /* imóvel × projetos de carbono e mapa: divergência de área */
  function confere(imv){ const out = [], a = numBR(imv.area_ha); if (a == null) return out; const C = ESGC.doc("esg_carbono"), P = C.proj || [], AR = C.areas || {};
    P.forEach((p, i) => { const pa = numBR(p.area), ma = AR[i] && AR[i].ha; if (pa && Math.abs(pa - a) / a > .05 && pa > a) out.push(`Projeto "${p.nome || i + 1}" com ${fmt(pa)} ha, maior que a área da matrícula (${fmt(a)} ha)`);
      if (ma && Math.abs(ma - a) / a > .05) out.push(`Mapa da área "${p.nome || i + 1}" com ${fmt(Math.round(ma))} ha × matrícula ${fmt(a)} ha: conferir georreferenciamento (SIGEF) e CAR`); });
    return out; }
  async function aplicar(S){ const e = dE(), A = {...(e.respostas || {})}, I = {...(e.ind || {})}, quem = (Store.me && (Store.me.nome || Store.me.email)) || "equipe"; let n = 0; const imv = [];
    S.filter(x => x.sel).forEach(x => { if (x.tipo === "resposta"){ A[x.id] = {...(typeof A[x.id] === "object" ? A[x.id] : {}), v: x.valor, obs: `${x.doc}: "${x.trecho}"`.slice(0, 300), fonte: `${x.via === "IA" ? "IA" : "leitura automática"} · ${x.doc}`, por: quem, em: nowISO()}; n++; }
      else if (x.tipo === "indicador"){ I[x.id] = x.valor; n++; } else if (x.tipo === "imovel") imv.push({...x.valor, doc: x.doc, em: nowISO()}); });
    await ESGC.grava("esg_empresa", {respostas: A, ind: I});
    if (imv.length){ const C = ESGC.doc("esg_carbono"), q = {...(C.q || {})}; if (imv.some(x => (x.onus || []).length)) q.q7 = "sim"; await ESGC.grava("esg_carbono", {imoveis: [...(C.imoveis || []), ...imv], q}); n += imv.length; }
    return n; }

  /* análise automática ao anexar: lê, aplica só o que ainda está vazio (nunca sobrescreve), guarda os conflitos e alertas
     para revisão na aba Leitura pela IA e devolve o resumo que fica registrado no documento */
  async function analisarEDistribuir(docId, arquivos){ const L = await ler(arquivos.map(f => ({nome: f.name, blob: f}))), S = montarSugestoes(L);
    const ok = S.filter(x => x.sel && x.tipo !== "alerta"), n = ok.length ? await aplicar(ok) : 0;
    const resto = S.filter(x => !x.sel || x.tipo === "alerta"); if (resto.length){ SUG = [...SUG, ...resto]; LIDOS = [...LIDOS, ...L]; }
    return {em: nowISO(), via: L.some(x => x.via === "IA") ? "IA" : "regras", aplicados: n, respostas: ok.filter(x => x.tipo === "resposta").length, indicadores: ok.filter(x => x.tipo === "indicador").length,
      imovel: ok.some(x => x.tipo === "imovel"), conflitos: resto.filter(x => x.tipo !== "alerta").length, alertas: S.filter(x => x.tipo === "alerta").map(x => String(x.valor).slice(0, 160)).slice(0, 6),
      semTexto: L.filter(x => x.erro).map(x => x.doc), tipo: (L.find(x => x.tipo) || {}).tipo || ""}; }

  /* ---------- tela: leitura pela IA ---------- */
  async function telaLer(h){ const motor = window.ESGC_ASSIST ? await ESGC_ASSIST.escolher() : "manual", D = ESGC_DOCS ? ESGC_DOCS.LISTA.filter(x => ESGC_DOCS.item(x.id).url) : [], IM = ESGC.doc("esg_carbono").imoveis || [];
    h.innerHTML = `${ESGC.card("Leitura automática dos documentos", `<p style="margin:0">${motor === "manual" ? "<b>Modo sem IA:</b> regras por palavras-chave encontram evidências simples (licença, PGR, código de conduta, LGPD, matrícula, área, ônus). Com a IA ativa, a leitura é completa: respostas, indicadores e dados do imóvel com o trecho que comprova." : "<b>IA ativa:</b> a Kim lê cada documento e sugere respostas, indicadores e dados do imóvel, com o trecho que comprova. Você revisa e aplica."}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap">${PEND.length ? `<button type="button" class="btn sm primary" id="ia-pend">Ler os ${PEND.length} documento(s) importado(s) agora</button>` : ""}<label class="btn sm ${PEND.length ? "" : "primary"}" style="cursor:pointer">Escolher documentos<input type="file" id="ia-f" multiple accept=".pdf,.docx,.xlsx,.xlsm,.txt,.csv,.xml" hidden></label>${D.length ? `<button type="button" class="btn sm ghost" id="ia-anex">Ler os ${D.length} documento(s) já anexado(s)</button>` : ""}</div>
        <p class="sub" id="ia-prog" style="margin:0">PDF digitalizado (foto) não tem texto: passe por OCR antes. ${motor !== "manual" ? "O texto dos documentos vai para a IA (da Anthropic) para a leitura." : ""}</p>`)}
      ${LIDOS.length ? ESGC.card(`Resultado · ${LIDOS.length} documento(s)`, `<ul class="vr-com">${LIDOS.map(r => `<li><b>${esc(r.doc)}</b>: ${r.erro ? `<span style="color:var(--warn)">${esc(r.erro)}</span>` : `${esc(r.tipo || "documento")} · ${r.respostas.length} resposta(s), ${r.indicadores.length} indicador(es)${r.imovel ? ", dados do imóvel" : ""}${r.alertas.length ? `, <span style="color:var(--bad)">${r.alertas.length} alerta(s)</span>` : ""} · ${r.via === "IA" ? "IA" : "regras"}`}</li>`).join("")}</ul>`) : ""}
      ${SUG.length ? ESGC.card(`Sugestões para revisar · ${SUG.filter(x => x.sel).length} de ${SUG.length} marcadas`, `<div class="tbl"><table><thead><tr><th></th><th>Campo</th><th>Sugerido</th><th>Atual</th><th>Evidência</th></tr></thead><tbody>${SUG.map((x, i) => `<tr class="${x.tipo === "alerta" ? "ia-al" : ""}"><td>${x.tipo === "alerta" ? "⚠" : `<input type="checkbox" data-ias="${i}" ${x.sel ? "checked" : ""} aria-label="Aplicar">`}</td>
          <td style="min-width:200px"><span class="ia-t">${({resposta: "Pergunta", indicador: "Indicador", imovel: "Imóvel", alerta: "Atenção"})[x.tipo]}</span> ${esc(x.campo)}</td>
          <td><b>${x.tipo === "imovel" ? esc(Object.entries(x.valor).filter(([k, v]) => k !== "trecho" && v && (!Array.isArray(v) || v.length)).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`).join(" · ")) : esc(({sim: "Sim", parcial: "Parcial", nao: "Não"})[x.valor] || x.valor)}</b>${x.tipo === "imovel" ? confere(x.valor).map(t => `<div class="ia-div">⚠ ${esc(t)}</div>`).join("") : ""}</td>
          <td style="font-size:12px">${esc(({sim: "Sim", parcial: "Parcial", nao: "Não"})[x.atual] || x.atual || "—")}</td><td style="font-size:11.5px;min-width:220px"><i>${esc(x.trecho ? `"${x.trecho}"` : "")}</i><div class="sub" style="margin:0">${esc(x.doc)} · ${x.via === "IA" ? "IA" : "regras"}</div></td></tr>`).join("")}</tbody></table></div>
        ${ESGC.ro() ? "" : `<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" id="ia-apl">Aplicar as marcadas</button><button type="button" class="btn ghost" id="ia-limpa">Descartar</button></div>`}`, "Marcadas por padrão: só o que ainda está vazio. Respostas aplicadas ficam com a fonte e o trecho (evidência) para o auditor.") : ""}
      ${IM.length ? ESGC.card(`Imóveis lidos · ${IM.length}`, `<div class="tbl"><table><thead><tr><th>Documento</th><th>Matrícula</th><th>Proprietário</th><th>Área (ha)</th><th>Município</th><th>Ônus</th><th>CAR</th></tr></thead><tbody>${IM.map(x => `<tr><td style="font-size:12px">${esc(x.doc)}</td><td>${esc(x.matricula || "—")}</td><td>${esc(x.proprietario || "—")}</td><td>${esc(x.area_ha || "—")}</td><td>${esc([x.municipio, x.uf].filter(Boolean).join("/") || "—")}</td><td style="color:${(x.onus || []).length ? "var(--bad)" : "inherit"}">${esc((x.onus || []).join(", ") || "nenhum")}</td><td style="font-size:11.5px">${esc(x.car || "—")}${x.car_situacao ? ` (${esc(x.car_situacao)})` : ""}</td></tr>`).join("")}</tbody></table></div>
        ${IM.flatMap(confere).map(t => `<p style="margin:0;color:var(--bad)">⚠ ${esc(t)}</p>`).join("")}`, "Ônus na matrícula marca a pergunta de elegibilidade do crédito de carbono (anuência do credor).") : ""}`;
    const prog = t => { const p = $("#ia-prog", h); if (p) p.textContent = t; };
    const roda = async arqs => { if (!arqs.length) return; $$("button,label", h).forEach(b => b.setAttribute("aria-disabled", "true"));
      LIDOS = await ler(arqs, prog); SUG = montarSugestoes(LIDOS); PEND = []; telaLer(h); };
    const f = $("#ia-f", h); if (f) f.onchange = () => roda([...f.files].map(x => ({nome: x.name, blob: x})));
    const q = (id, fn) => { const x = $(id, h); if (x) x.onclick = fn; };
    q("#ia-pend", () => roda(PEND));
    q("#ia-anex", async () => { const L = []; for (const x of D){ try{ const b = await (await fetch(ESGC_DOCS.item(x.id).url)).blob(); L.push({nome: ESGC_DOCS.item(x.id).nome || x.nome, blob: b}); }catch(e){} } roda(L); });
    $$("[data-ias]", h).forEach(c => c.onchange = () => { SUG[+c.dataset.ias].sel = c.checked; });
    q("#ia-apl", async () => { const n = await aplicar(SUG); toast(`${n} item(ns) aplicado(s)`); SUG = []; telaLer(h); });
    q("#ia-limpa", () => { SUG = []; LIDOS = []; telaLer(h); }); }

  /* ---------- textos do relatório ---------- */
  const textos = () => dE().textos || {};
  function dadosTema(t){ const a = ESGC.avaliar(), A = dE().respostas || {}, I = dE().ind || {};
    const qs = ESGC.Q.filter(([id, tm]) => tm === t.base || (ESGCAT.tema(t.id) || {}).base === tm).map(([id, , txt]) => { const r = A[id]; const v = r?.v ?? r; return v ? `${txt} → ${({sim: "sim", parcial: "parcial", nao: "não"})[v] || v}${r?.obs ? ` (evidência: ${String(r.obs).slice(0, 160)})` : ""}` : null; }).filter(Boolean);
    const fl = a.flags.filter(f => f.tema === t.id || f.tema === t.base).map(f => `[${f.lvl}] ${f.txt} — ação: ${f.acao}`);
    const ind = ESGC.IND.filter(x => x[3] === t.base && I[x[0]]).map(([k, l, u]) => `${l}: ${I[k]} ${u}`);
    return {qs, fl, ind, imp: t.impacto, fin: t.fin, quad: t.quadrante}; }
  function modelo(id){ const a = ESGC.avaliar(), cli = CLI(), e = dE();
    if (id === "_msg") return `Apresentamos o relatório de sustentabilidade de ${cli.nome} referente ao exercício ${e.exercicio || new Date().getFullYear() - 1}. A avaliação considerou ${a.M.filter(t => t.material).length} temas materiais, definidos por dupla materialidade${ESGC.doc("esg_mat").validacao?.em ? " validada pela administração" : ""}, e a cadeia de fornecimento com ${a.c.n} fornecedores.\n\nNossa nota ESG consolidada é ${ESGC.n0(a.cons)} (ambiental ${ESGC.n0(a.p.E)}, social ${ESGC.n0(a.p.S)}, governança ${ESGC.n0(a.p.G)}). ${a.flags.some(f => f.lvl === "alto") ? `Identificamos ${a.flags.filter(f => f.lvl === "alto").length} ponto(s) críticos, tratados no plano de ação com responsáveis e prazos.` : "Não identificamos pontos críticos no período."}\n\n[Completar com a visão da administração, os principais avanços do ano e os compromissos para o próximo exercício.]`;
    const t = a.M.find(x => x.id === id); if (!t) return ""; const D = dadosTema(t);
    return `${t.nome.split(" (")[0]} é tema material para ${cli.nome} (impacto ${fmt(D.imp, 1)} e financeira ${fmt(D.fin, 1)}, quadrante "${D.quad}").\n\nGestão: ${D.qs.length ? D.qs.join("; ") + "." : "[descrever políticas e processos]"}\n\n${D.fl.length ? `Pontos de atenção e ações: ${D.fl.join("; ")}.` : "Não foram identificados pontos críticos no período."}\n\nIndicadores: ${D.ind.length ? D.ind.join("; ") : "[incluir indicadores do tema]"}. Metas: [definir meta, prazo e responsável].`; }
  async function rascunho(id){ const a = ESGC.avaliar(), cli = CLI(); const motor = window.ESGC_ASSIST ? await ESGC_ASSIST.escolher() : "manual";
    if (motor === "manual") return {txt: modelo(id), via: "modelo"};
    let ped; if (id === "_msg") ped = `Escreva a MENSAGEM DA ADMINISTRAÇÃO (3 parágrafos curtos, tom sóbrio, sem promessas que os dados não sustentem) do relatório de sustentabilidade de ${cli.nome}. Dados: nota ESG ${a.cons} (E ${a.p.E}, S ${a.p.S}, G ${a.p.G}); temas materiais: ${a.M.filter(t => t.material).map(t => t.nome.split(" (")[0]).join(", ")}; red flags: ${a.flags.slice(0, 8).map(f => `[${f.lvl}] ${f.txt}`).join("; ") || "nenhuma"}. Marque entre colchetes o que a administração precisa completar.`;
    else { const t = a.M.find(x => x.id === id), D = dadosTema(t); ped = `Escreva o texto de GESTÃO DO TEMA MATERIAL "${t.nome}" (GRI 3-3) para o relatório de sustentabilidade de ${cli.nome}: impactos (positivos e negativos), políticas e compromissos, ações tomadas, metas e indicadores, em 3 a 4 parágrafos curtos, em português, tom técnico e factual. Use só os dados abaixo; o que faltar, marque entre colchetes para a empresa completar. Não invente números.
DADOS: impacto ${D.imp}, financeira ${D.fin}, quadrante ${D.quad}. Práticas: ${D.qs.join("; ") || "sem respostas"}. Pontos de atenção: ${D.fl.join("; ") || "nenhum"}. Indicadores: ${D.ind.join("; ") || "nenhum"}.`; }
    try{ const r = await ESGC_ASSIST.ia(ped, "", false); if (r && String(r).trim()) return {txt: String(r).trim(), via: "IA"}; }catch(e){}
    return {txt: modelo(id), via: "modelo"}; }
  function telaTextos(h){ const a = ESGC.avaliar(), T = textos(), L = [["_msg", "Mensagem da administração"], ...a.M.filter(t => t.material).map(t => [t.id, t.nome.split(" (")[0]])], ro = ESGC.ro();
    h.innerHTML = `${ESGC.card("Textos do relatório (rascunho pela IA)", `<p style="margin:0">A Kim escreve o rascunho da mensagem da administração e da gestão de cada tema material (GRI 3-3) a partir das respostas, evidências, red flags e indicadores. Você edita e aprova; só o texto aprovado entra no relatório.</p>
        ${ro ? "" : `<div><button type="button" class="btn sm primary" id="tx-todos">Escrever todos os que faltam</button></div>`}`)}
      ${L.map(([id, nome]) => { const x = T[id] || {}; return `<div class="card tx-c"><h3>${esc(nome)} ${x.aprovado ? `<span class="pill r-baixo" style="font-size:10px">aprovado</span>` : x.txt ? `<span class="pill r-medio" style="font-size:10px">rascunho${x.via ? " · " + esc(x.via) : ""}</span>` : ""}</h3>
        <textarea data-txt="${id}" rows="${x.txt ? 7 : 2}" placeholder="Sem texto ainda" ${ro ? "disabled" : ""}>${esc(x.txt || "")}</textarea>
        ${ro ? "" : `<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm" data-txg="${id}">${x.txt ? "Reescrever" : "Escrever rascunho"}</button>${x.txt ? `<button type="button" class="btn sm ${x.aprovado ? "ghost" : "primary"}" data-txa="${id}">${x.aprovado ? "Voltar a rascunho" : "Aprovar para o relatório"}</button>` : ""}</div>`}</div>`; }).join("")}`;
    const salva = (id, patch) => ESGC.grava("esg_empresa", {textos: {...textos(), [id]: {...(textos()[id] || {}), ...patch, em: nowISO()}}});
    $$("[data-txt]", h).forEach(t => t.onchange = () => salva(t.dataset.txt, {txt: t.value, aprovado: false}));
    const gera = async (id, b) => { if (b){ b.disabled = true; b.textContent = "Escrevendo…"; } const r = await rascunho(id); await salva(id, {txt: r.txt, via: r.via, aprovado: false}); };
    $$("[data-txg]", h).forEach(b => b.onclick = async () => { await gera(b.dataset.txg, b); telaTextos(h); });
    $$("[data-txa]", h).forEach(b => b.onclick = async () => { const id = b.dataset.txa, ap = !textos()[id].aprovado;
      if (id === "_msg" && ap && !(await aprovarMensagem(textos()[id].txt))) return; await salva(id, {aprovado: ap}); telaTextos(h); });
    const tt = $("#tx-todos", h); if (tt) tt.onclick = async () => { tt.disabled = true; for (const [id] of L){ if ((textos()[id] || {}).txt) continue; tt.textContent = "Escrevendo " + id + "…"; await gera(id); } telaTextos(h); }; }

  /* ganchos do relatório (esgc_rel.js) */
  /* mensagem aprovada vai para o campo "Mensagem da administração" do próprio relatório (esg_empresa.rel.msg) */
  async function aprovarMensagem(txt){ const R = dE().rel || {}; if (String(R.msg || "").trim() && String(R.msg).trim() !== String(txt).trim() && !confirm("Substituir a mensagem da administração já escrita no relatório pelo texto aprovado?")) return false;
    await ESGC.grava("esg_empresa", {rel: {...R, msg: txt}}); return true; }
  function temas(P){ const a = ESGC.avaliar(), T = textos(), L = a.M.filter(t => t.material && T[t.id] && T[t.id].aprovado && T[t.id].txt); if (!L.length) return;
    P.h2("Gestão dos temas materiais (GRI 3-3)"); L.forEach(t => { P.para(t.nome.split(" (")[0], {size: 10, bold: true}); String(T[t.id].txt).split(/\n\s*\n/).forEach(p => P.para(p.trim(), {size: 9})); }); }

  ESGC.aba({id: "ia_docs", nome: "Leitura pela IA", ordem: .6, render: h => { telaLer(h); }});
  ESGC.aba({id: "textos_ia", nome: "Textos do relatório (IA)", ordem: 7.9, render: telaTextos});
  { const F = ESGC.FLAGS, B = F.find(f => f[0] === "base"), R = F.find(f => f[0] === "rel"); if (B && !B[3].includes("ia_docs")) B[3].push("ia_docs"); if (R && !R[3].includes("textos_ia")) R[3].push("textos_ia"); }
  const st = document.createElement("style");
  st.textContent = `.ia-t{font-size:10px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#D4A72C;margin-right:4px}.ia-al td{color:var(--bad)}.ia-div{color:var(--bad);font-size:11.5px;margin-top:2px}
    .tx-c{display:flex;flex-direction:column;gap:8px}.tx-c h3{display:flex;gap:8px;align-items:center;margin:0}.tx-c textarea{min-height:60px;font-size:13.5px;line-height:1.5}`;
  document.head.appendChild(st);
  return {ler, textoDe, porRegras, montarSugestoes, aplicar, confere, rascunho, modelo, aprovarMensagem, temas, guardar: L => { PEND = L; }, pendentes: () => PEND, analisarEDistribuir};
})();
window.ESGC_IA = ESGC_IA;
