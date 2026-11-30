/* ================= KIM · ASSISTENTE DE IA DO KINSEYTEC – ESG =================
   Botão com a foto da Kim no canto inferior direito; abre um chat para tirar dúvidas sobre o sistema e os cálculos
   (nota ESG, materialidade, níveis da B3, GEE, crédito de carbono, valuation), usando o manual abaixo e um resumo da
   tela atual. Três motores, escolhidos sozinhos:
     1. página de teste publicada: a IA da própria página (capacidade "sample", com a autorização de quem usa);
     2. sistema publicado no Firebase: função "assistente" no servidor (IA da Anthropic, chave guardada como segredo do Firebase);
     3. sem IA disponível (teste local, sem conexão, chave não configurada): o manual de perguntas e respostas embutido.
   O que vai para a IA: a pergunta, as últimas mensagens da conversa e um resumo da tela (empresa, notas, red flags,
   materialidade, valuation e carbono). Nenhum e-mail ou telefone da equipe é enviado. */
const ESGC_ASSIST = (() => {
  if (!ESGC) return null;
  const NOME = "Kim", FOTO = window.KT_ASSIST_FOTO || "";
  /* ---------- manual (base das respostas da IA e do modo sem IA) ---------- */
  const MANUAL = `KinseyTec – ESG e Sustentabilidade (Kinsey BR). Sistema para avaliar a empresa e a cadeia de fornecedores e gerar relatórios de sustentabilidade pelas normas vigentes.
MENU (flags, embaixo no celular): Base inicial · Globo ESG · Painel · Matriz (materialidade) · Ambiental (E) · Social (S) · Governança (G) · Valuation · Carbono · Relatórios · Cadeia. A faixa do topo traz notícias de ESG, práticas contábeis, CVM e B3; "Ver todas" abre a aba Últimas notícias.
BASE INICIAL (ponto de partida, 5 passos): 1) Contratante e convites: quem contrata (a própria empresa, controladora, banco, investidor, comprador), responsável, e os consultores (nome, papel, e-mail, WhatsApp) com convite pronto por e-mail ou WhatsApp. 2) Empresa avaliada: razão social, CNPJ, município/UF, setor SASB, receita, empregados, listada, segmento B3, candidata ao ISE, modo (pequena e média ou grande e listada), administrador e equipe. 3) Perguntas por nível da B3: essenciais (todas), Anexo ASG e Formulário de Referência item 1.9 (listadas), Nível 2 e Novo Mercado (regulamento de listagem), ISE B3; o cadastro decide quais aparecem (fechada 25, listada no Novo Mercado 39, com ISE 47). 4) Documentos: arrastar vários arquivos; o sistema identifica o tipo pelo nome e, em texto e SPED, pelo conteúdo; financeiros vão para o valuation. 5) Matriz e resultado: pontuação por pilar e nível, matriz de risco e o que foi gerado nas outras flags.
NOTA ESG: cada resposta vale sim = 1, parcial = 0,5, não = 0 (invertida quando "sim" é risco, ex.: passivo ambiental). Nota da empresa = média por pilar (E 35%, S 35%, G 30%), de 0 a 100, só com as perguntas do nível da empresa. Nota consolidada = empresa 60% + cadeia 40%. Com qualquer red flag alta, a consolidada fica limitada a 59. Faixas: 75 a 100 boa (árvores no globo), 50 a 74 atenção, abaixo de 50 crítica (área degradada). Risco do pilar: alto com red flag alta ou nota abaixo de 50; médio com red flag média ou nota abaixo de 75.
RED FLAGS: altas, por exemplo passivo ou área contaminada, conflito com comunidades, unidade sem licença, sanção ou corrupção (CEIS/CNEP), trabalho escravo ou infantil na cadeia, desmatamento após 31/12/2020 (EUDR), sobreposição com terra indígena ou unidade de conservação. Médias: sem inventário de GEE, sem programa de integridade, processos trabalhistas, cotas legais, riscos psicossociais (NR-1), requisitos do Novo Mercado, diversidade do Anexo ASG, embargo ou sanção de fornecedor, rastreio incompleto.
CADEIA: N1 fornecedor direto, N2 fornecedor do fornecedor, N3 origem (fazenda, mina, fábrica). Os botões do globo mostram ou escondem cada nível e as rotas. A nota de cada fornecedor vem das evidências (investigação, questionário, documentos, satélite).
MATERIALIDADE DUPLA: impacto (GRI 3 e ESRS 1, eixo vertical): severidade = média de escala, alcance e irremediabilidade (0 a 5); impacto real = severidade; potencial = severidade × probabilidade ÷ 5. Financeira (IFRS S1, eixo horizontal): em cada horizonte, probabilidade × magnitude ÷ 5, vale o maior. Material a partir do limiar (padrão 2,5) em qualquer das lentes. Quadrantes: prioridade máxima, impacto alto, exposição financeira, monitorar. Tema sem avaliação usa sugestão automática (setor SASB, cadeia, lacunas, IFRS S2). Clima é sempre avaliado. Temas com red flag alta piscam em vermelho.
GEE (flag Ambiental › Clima e GEE): emissões = quantidade da atividade × fator de emissão com fonte (Programa Brasileiro GHG Protocol, MCTI). Escopo 1 direto, escopo 2 energia comprada (por localização e por escolha de compra), escopo 3 cadeia.
CRÉDITO DE CARBONO (flag Carbono, Lei 15.042/2024, SBCE): 1 crédito = 1 tCO2e reduzida ou removida. Mercado regulado: acima de 10 mil tCO2e/ano de emissões diretas monitora e relata; acima de 25 mil também entrega cotas (CBE) ou certificados (CRVE). Caminho do crédito oficial (CRVE): metodologia credenciada, medição e relato, verificação independente, Registro Central do SBCE. Cálculo de potencial: restauração = área (ha) × taxa de remoção do bioma (referências com fonte: Amazônia 16,9 ativa / 7,3 passiva; Mata Atlântica 10,2 / 3,4; Cerrado 6 tCO2e/ha/ano); REDD+ = área × desmatamento evitado (%/ano) × estoque (tCO2e/ha); energia = MWh × fator da rede; metano = t CH4 × 28. Descontos: 20% de reserva de não permanência (florestais) e 10% de incerteza e vazamento. Em terra de povos indígenas e comunidades tradicionais, a lei garante a eles ao menos 50% (remoção) e 70% (REDD+). Documentos: matrícula, CCIR/ITR, georreferenciamento SIGEF, CAR, contrato que dá o direito ao carbono (compra, arrendamento ou cessão), licenças, inventário florestal, imagens de satélite, consulta prévia, plano de monitoramento. A declaração em PDF é estimativa, não é crédito nem certidão oficial.
VALUATION (flag Valuation): usa os balancetes importados (ideal 3 exercícios). WACC por CAPM: custo do capital próprio = taxa livre de risco + beta realavancado × prêmio de mercado + risco-país (em dólar, convertido pela inflação), dívida líquida de IR, pesos pela estrutura de capital; todo parâmetro de mercado exige valor, fonte e data. Fluxo de caixa descontado: 5 anos + perpetuidade (crescimento real com fonte), fluxo livre = EBITDA − IR/CS − capex − variação do capital de giro, desconto no meio do ano; faixa com WACC ±1 p.p. Múltiplos: EV/EBITDA e EV/Receita dos comparáveis (p25, mediana, p75), com fonte; o botão sugere empresas da B3 do mesmo setor, os números vêm da CVM ou do RI. Comparação: dentro da faixa de mercado = ok; até 25% fora = atenção; mais longe = alerta para revisar premissas. Ponte: EV − dívida líquida e ajustes = valor do patrimônio. Relatório em PDF e PowerPoint.
VIABILIDADE ECONÔMICA: projetos com investimento, fluxos, VPL e TIR, e toneladas de CO2e evitadas.
RELATÓRIOS: relatório de sustentabilidade pelo padrão escolhido (IFRS S1/S2 e CBPS, GRI, VSME, Relato Integrado), índices de conteúdo, versão congelada para o auditor. Regulação: Res. CVM 193/2023 alterada pela 244/2026 (relatório voluntário para companhias abertas desde 29/05/2026; quem divulga segue as normas por inteiro, com asseguração e por 3 exercícios; "pratique ou explique" a partir de 2027).
LIMITES: o sistema faz pré-análise automática; não substitui a asseguração do auditor independente, laudo de avaliação nem parecer jurídico.`;
  /* perguntas prontas do modo sem IA: [palavras-chave, pergunta, resposta] */
  const FAQ = [
    [/nota|consolidad|calcul.*esg|pontua/, "Como a nota ESG é calculada?", "Cada resposta vale **sim = 1, parcial = 0,5, não = 0** (invertida quando \"sim\" é risco). A nota da empresa é a média por pilar (E 35%, S 35%, G 30%), de 0 a 100. A **consolidada** é empresa 60% + cadeia 40%; com qualquer **red flag alta** ela fica limitada a **59**."],
    [/59|teto|limit/, "Por que a nota parou em 59?", "Existe pelo menos uma **red flag alta** (por exemplo passivo ambiental, conflito com comunidade, trabalho escravo na cadeia ou desmatamento). Enquanto ela existir, a nota consolidada fica no máximo em 59. Veja a lista em Painel › Red flags e plano de ação."],
    [/red ?flag|bandeira|alerta/, "O que é uma red flag?", "É um ponto grave encontrado nas respostas, na cadeia ou na materialidade. **Alta**: passivo ou área contaminada, conflito com comunidades, sem licença, corrupção (CEIS/CNEP), trabalho escravo ou infantil, desmatamento após 2020, terra indígena. **Média**: sem inventário de GEE, sem programa de integridade, cotas legais, NR-1, requisitos da B3. No globo aparece como bandeira vermelha."],
    [/materialidade|matriz|dupla|limiar|quadrante/, "Como funciona a materialidade dupla?", "Dois eixos de 0 a 5: **impacto** (GRI 3/ESRS 1: escala, alcance, irremediabilidade e probabilidade) e **financeira** (IFRS S1: probabilidade × magnitude por horizonte). O tema é **material** quando passa do limiar (padrão 2,5) em qualquer eixo. Temas com red flag alta piscam em vermelho na matriz."],
    [/n1|n2|n3|nivel|cadeia|fornecedor/, "O que são N1, N2 e N3?", "Os níveis da cadeia: **N1** fornecedor direto, **N2** fornecedor do fornecedor e **N3** a origem (fazenda, mina, fábrica). Os botões do globo mostram ou escondem cada nível e as rotas."],
    [/b3|novo mercado|nivel 2|ise|anexo asg|perguntas/, "Quais perguntas aparecem para a empresa?", "Depende do cadastro: **essenciais** para todas; **Anexo ASG e item 1.9** para listadas; **Nível 2 e Novo Mercado** para esses segmentos; **ISE B3** para candidatas. Fechada: 25 perguntas; listada no Novo Mercado: 39; com ISE: 47."],
    [/documento|importar|balancete|arquivo|sped/, "Como importo os documentos?", "Na **Base inicial › Documentos**, arraste vários arquivos de uma vez. O sistema identifica o tipo pelo nome (e pelo conteúdo em texto e SPED); você confirma ou corrige. Balancetes, balanços, ECD e ECF vão direto para o **Valuation**. O ideal são **3 exercícios**."],
    [/convite|consultor|whats|contratante/, "Como convido os consultores?", "Na **Base inicial › 1 · Contratante e convites**, inclua o consultor (nome, papel, e-mail, WhatsApp) e toque em **E-mail** ou **WhatsApp**: a mensagem abre pronta e o sistema registra o envio. No sistema publicado, libere o mesmo e-mail em Usuários."],
    [/wacc|desconto|taxa|capm|beta/, "Como o WACC é calculado?", "Por **CAPM**: custo do capital próprio = taxa livre de risco + beta realavancado × prêmio de mercado + risco-país (em dólar, convertido pela inflação); custo da dívida líquido de IR; pesos pela estrutura de capital. Todo parâmetro exige **valor, fonte e data**."],
    [/fluxo de caixa|fcd|valuation|perpetuidade|ev\b|valor da empresa/, "Como funciona o valuation?", "**Fluxo de caixa descontado** de 5 anos + perpetuidade (fluxo livre = EBITDA − IR/CS − capex − variação do capital de giro), com faixa de WACC ±1 p.p. Depois é comparado aos **múltiplos** (EV/EBITDA e EV/Receita dos comparáveis). EV − dívida líquida = valor do patrimônio. Relatório em PDF e PowerPoint na aba Resumo e relatório."],
    [/multiplo|comparav|mercado|p25|mediana/, "Como uso os múltiplos?", "Na aba **Financeiro e valuation**, toque em **Sugerir comparáveis do segmento (B3)** e preencha EV, EBITDA e receita com **fonte e data** (DFP/ITR na CVM ou site de RI). O sistema calcula p25, mediana e p75 e diz se o fluxo de caixa está dentro do mercado, perto (atenção) ou muito fora (alerta)."],
    [/carbono|credito|sbce|crve|15\.?042/, "Como calculo o crédito de carbono?", "Na flag **Carbono**: responda as perguntas de elegibilidade e cadastre a área. Restauração = área × taxa do bioma (ex.: Mata Atlântica 10,2 tCO2e/ha/ano); REDD+ = área × desmatamento evitado × estoque. Descontos de 20% (não permanência) e 10% (incerteza). 1 crédito = 1 tCO2e. O crédito oficial (CRVE) só existe após verificação independente e registro no SBCE."],
    [/documentos.*carbono|matricula|car\b|sigef|cessao/, "Que documentos preciso para crédito de carbono?", "Matrícula atualizada e ônus, CCIR/ITR, georreferenciamento SIGEF, CAR, **contrato que dá o direito ao carbono** (compra, arrendamento ou cessão), licenças, inventário florestal, imagens de satélite, consulta prévia (se houver comunidades) e plano de monitoramento."],
    [/gee|emiss|escopo|inventario/, "Como as emissões são calculadas?", "Quantidade da atividade (diesel, energia, gás…) × **fator de emissão com fonte** (Programa Brasileiro GHG Protocol, MCTI). Escopo 1 = direto; escopo 2 = energia comprada; escopo 3 = cadeia. Acima de 10 mil tCO2e/ano a empresa entra no mercado regulado (SBCE)."],
    [/relatorio|cvm|193|244|ifrs|s1|s2|gri|vsme/, "Qual padrão de relatório usar?", "Grandes e listadas: **IFRS S1/S2 (CBPS 01 e 02)**, com GRI e índices; pequenas e médias: **VSME**. Desde a Res. CVM 244/2026 o relatório é voluntário para companhias abertas; quem divulga segue as normas por inteiro, com asseguração e por 3 exercícios ('pratique ou explique' a partir de 2027)."],
    [/noticia/, "Onde vejo as notícias?", "Na faixa do topo (manchetes rolando). Toque nela ou em **Ver todas** para abrir **Últimas notícias**: resumo do que exige atenção, filtros e link direto para cada notícia (títulos em inglês traduzidos)."],
    [/globo|arvore|brejo|cerrado|cor|legenda/, "O que as cores do globo significam?", "A natureza de cada empresa mostra a **nota ESG**: árvores = **boa** (75 a 100), dourado = **atenção** (50 a 74), área degradada = **crítica** (abaixo de 50). Bandeira vermelha = red flag. Toque na empresa para ver riscos, pontos bons e recomendações."]];
  const N = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const doFaq = q => { const n = N(q), R = FAQ.map(f => ({f, s: (n.match(f[0]) ? 3 : 0) + N(f[1]).split(/\W+/).filter(w => w.length > 4 && n.includes(w)).length})).filter(x => x.s > 0).sort((a, b) => b.s - a.s); return R.map(x => x.f); };

  /* ---------- resumo da tela atual (contexto para a IA) ---------- */
  function contexto(){ const L = [];
    try{ const v = typeof S !== "undefined" ? S.view : "", ab = ESGC.atual(); L.push(`Tela: ${v === "esg" ? `ESG › flag ${ESGC.flagDe(ab)} › aba ${ab}` : v || "—"}`); }catch(e){}
    try{ const c = CLI(), op = ESGC.opcoes(); L.push(`Empresa avaliada: ${c.nome} (${c.local}); modo ${op.porte === "pme" ? "pequena e média" : "grande e listada"}${op.listada ? ", listada" : ""}`); }catch(e){}
    try{ const a = ESGC.avaliar(); L.push(`Notas: consolidada ${a.cons ?? "—"}${a.teto ? " (limitada a 59 por red flag alta)" : ""}; empresa ${a.p.nota ?? "—"} (E ${a.p.E ?? "—"}, S ${a.p.S ?? "—"}, G ${a.p.G ?? "—"}; ${a.p.resp}/${a.p.total} respostas); cadeia ${a.c.nota ?? "—"} (${a.c.n} fornecedores)`);
      L.push(`Red flags (${a.flags.length}): ${a.flags.slice(0, 8).map(f => `[${f.lvl}] ${f.txt}`).join("; ") || "nenhuma"}`);
      L.push(`Temas materiais: ${a.M.filter(t => t.material).map(t => t.nome.split(" (")[0]).join(", ") || "nenhum"}`); }catch(e){}
    try{ if (window.ESGC_VALREL){ const C = ESGC_VALREL.comparar(); L.push(C.erro ? `Valuation: ${C.erro}` : `Valuation: EV pelo FCD R$ ${(C.fcd.c / 1e6).toFixed(1)} mi (faixa ${(C.fcd.min / 1e6).toFixed(1)} a ${(C.fcd.max / 1e6).toFixed(1)}); WACC ${(C.va.W.wacc * 100).toFixed(1)}%; ${C.txt}`); } }catch(e){}
    try{ if (window.ESGC_CARB){ const r = ESGC_CARB.resumo(); if (r.R.length) L.push(`Carbono: ${r.R.length} área(s), ${Math.round(r.ano)} créditos/ano estimados; ${ESGC_CARB.sbce().txt}`); } }catch(e){}
    return L.join("\n").slice(0, 6000); }

  /* ---------- motores ---------- */
  let motor = null;   /* "pagina" | "servidor" | "manual" */
  async function escolher(){ if (motor) return motor;
    try{ if (window.__ktHost && window.__ktHost.use){ const s = await window.__ktHost.use("sample"); if (typeof s === "function"){ motor = "pagina"; escolher.s = s; return motor; } } }catch(e){}
    if (typeof Store !== "undefined" && Store.db && window.firebase && firebase.app && firebase.app().functions) return motor = "servidor";
    return motor = "manual"; }
  const INSTR = `Você é ${NOME}, assistente de IA do KinseyTec – ESG e Sustentabilidade (Kinsey BR). Responda em português do Brasil, com clareza e poucas linhas (use listas curtas quando ajudar), a dúvidas de consultores e leitores sobre o sistema, os cálculos e as normas. Use o MANUAL e o RESUMO DA TELA abaixo; quando a pergunta for sobre os números da empresa, explique de onde vêm. Se não souber ou o manual não cobrir, diga isso e indique onde conferir (texto oficial da norma, CVM, auditor). Não invente números, normas ou prazos. Lembre, quando couber, que é pré-análise e não substitui auditor, laudo ou parecer jurídico.`;
  let TURNOS = [], ctl = null;

  async function perguntar(q, ui){ const m = await escolher(), ctx = contexto();
    TURNOS.push({role: "user", content: q}); const hist = TURNOS.slice(-10);
    if (m === "pagina"){ ctl = new AbortController(); ui.parar(true);
      try{ const {text} = await escolher.s([{role: "user", content: `${INSTR}\n\nMANUAL:\n${MANUAL}\n\nRESUMO DA TELA:\n${ctx}`}, ...hist], {cache: false, signal: ctl.signal, onText: ({text}) => ui.escreve(text)});
        TURNOS.push({role: "assistant", content: text}); ui.escreve(text, true); return; }
      catch(e){ if (e && e.code === "cancelled"){ ui.escreve((e.text || "") + "\n\n_(interrompida)_", true); TURNOS.pop(); return; }
        if (e && ["not_granted", "sampling_disabled", "not_declared", "capability_disabled", "capability_removed"].includes(e.code)) motor = "manual";
        ui.aviso(e && e.code === "rate_limited" ? "Muitas perguntas seguidas: espere um pouco e tente de novo." : e && e.code === "refused" ? "Não posso responder essa pergunta assim. Tente reformular." : "A IA não respondeu agora; respondo pelo manual."); }
      finally{ ui.parar(false); } }
    else if (m === "servidor"){
      try{ const fn = firebase.app().functions("southamerica-east1").httpsCallable("assistente", {timeout: 120000});
        const r = await fn({manual: `${INSTR}\n\nMANUAL:\n${MANUAL}`, contexto: ctx, mensagens: hist}); const t = String(r.data?.texto || "").trim();
        if (t){ TURNOS.push({role: "assistant", content: t}); ui.escreve(t, true); return; } }
      catch(e){ const c = e && e.code; if (/failed-precondition|not-found|unimplemented/.test(c || "")) motor = "manual";
        ui.aviso(/resource-exhausted/.test(c || "") ? "Limite de perguntas de hoje atingido; respondo pelo manual." : "A IA não está disponível agora; respondo pelo manual."); } }
    /* manual */
    TURNOS.pop(); const F = doFaq(q);
    ui.escreve(F.length ? `${F[0][2]}${F.length > 1 ? `\n\nTalvez ajude também: ${F.slice(1, 3).map(f => `"${f[1]}"`).join(" · ")}` : ""}` : "Não encontrei isso no manual. Tente com outras palavras (ex.: nota ESG, materialidade, WACC, crédito de carbono) ou toque numa das perguntas abaixo.", true); }

  /* ---------- tela ---------- */
  const md = t => esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|\n)_(.+?)_(?=\n|$)/g, "$1<i>$2</i>").replace(/(^|\n)[-•] (.+)/g, "$1<span class=\"ka-li\">• $2</span>").replace(/\n/g, "<br>");
  function montar(){ if ($("#ka-fab")) return;
    document.body.insertAdjacentHTML("beforeend", `<button type="button" id="ka-fab" aria-label="Falar com a ${NOME}, assistente de IA" title="Dúvidas? Fale com a ${NOME}"><img src="${FOTO}" alt=""><i>?</i></button>
      <section id="ka-pan" role="dialog" aria-label="Assistente ${NOME}" hidden><header><img src="${FOTO}" alt=""><div><b>${NOME} · assistente de IA</b><small id="ka-modo">Dúvidas sobre o sistema e os cálculos</small></div><button type="button" id="ka-x" aria-label="Fechar">×</button></header>
        <div id="ka-msgs" aria-live="polite"></div><div id="ka-sug"></div>
        <form id="ka-f"><textarea id="ka-q" rows="1" placeholder="Pergunte, por exemplo: como a nota ESG é calculada?" aria-label="Sua pergunta"></textarea><button type="submit" class="btn sm primary" id="ka-env">Enviar</button><button type="button" class="btn sm ghost" id="ka-stop" hidden>Parar</button></form>
        <p class="ka-rod">Pré-análise; confira decisões com o auditor ou o texto oficial. A pergunta e um resumo da tela (empresa, notas, red flags) vão para a IA (da Anthropic) quando ela estiver disponível.</p></section>`);
    const fab = $("#ka-fab"), pan = $("#ka-pan"), msgs = $("#ka-msgs"), q = $("#ka-q");
    const bolha = (quem, html) => { msgs.insertAdjacentHTML("beforeend", `<div class="ka-m ka-${quem}">${quem === "bot" ? `<img src="${FOTO}" alt="">` : ""}<div>${html}</div></div>`); msgs.scrollTop = msgs.scrollHeight; return msgs.lastElementChild.querySelector("div"); };
    const sugest = () => { $("#ka-sug").innerHTML = FAQ.slice(0, 6).map((f, i) => `<button type="button" data-kas="${i}">${esc(f[1])}</button>`).join("");
      $$("[data-kas]").forEach(b => b.onclick = () => enviar(FAQ[+b.dataset.kas][1])); };
    const abre = async on => { pan.hidden = !on; fab.setAttribute("aria-expanded", String(on)); if (!on) return;
      if (!msgs.children.length){ bolha("bot", md(`Olá! Sou a ${NOME}, assistente de IA do KinseyTec. Posso explicar o sistema, os cálculos (nota ESG, materialidade, valuation, crédito de carbono) e os números da tela em que você está. O que você quer saber?`)); sugest(); }
      const m = await escolher(); $("#ka-modo").textContent = m === "manual" ? "Modo manual: respostas do guia do sistema" : "IA ativa · dúvidas sobre o sistema e os cálculos"; setTimeout(() => q.focus(), 50); };
    fab.onclick = () => abre(pan.hidden); $("#ka-x").onclick = () => abre(false);
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !pan.hidden) abre(false); });
    let ocup = false;
    async function enviar(t){ t = String(t || "").trim(); if (!t || ocup) return; ocup = true; q.value = ""; bolha("eu", md(t)); $("#ka-sug").innerHTML = "";
      const alvo = bolha("bot", "<span class=\"ka-pens\">Pensando…</span>");
      const ui = {escreve: (tx, fim) => { alvo.innerHTML = md(tx); msgs.scrollTop = msgs.scrollHeight; },
        aviso: tx => { msgs.insertAdjacentHTML("beforeend", `<p class="ka-av">${esc(tx)}</p>`); },
        parar: on => { $("#ka-stop").hidden = !on; $("#ka-env").hidden = on; }};
      try{ await perguntar(t, ui); }catch(e){ ui.escreve("Não consegui responder agora. Tente de novo.", true); }
      ocup = false; ui.parar(false); sugest(); q.focus(); }
    $("#ka-f").onsubmit = e => { e.preventDefault(); enviar(q.value); };
    q.onkeydown = e => { if (e.key === "Enter" && !e.shiftKey){ e.preventDefault(); enviar(q.value); } };
    $("#ka-stop").onclick = () => { if (ctl) ctl.abort(); };
    const st = document.createElement("style");
    st.textContent = `#ka-fab{position:fixed;right:max(14px,env(safe-area-inset-right,0px));bottom:calc(76px + env(safe-area-inset-bottom,0px));z-index:19;width:58px;height:58px;border-radius:50%;padding:0;border:3px solid #3DDC97;background:#0A3328;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.35),0 0 0 4px rgba(61,220,151,.18)}
      #ka-fab img{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block}#ka-fab i{position:absolute;right:-4px;top:-4px;width:20px;height:20px;border-radius:50%;background:#D4A72C;color:#011F4B;font:800 12px/20px Montserrat,Arial;font-style:normal;text-align:center}
      #ka-fab:hover{transform:scale(1.05)}#ka-fab[aria-expanded="true"]{display:none}
      #ka-pan{position:fixed;right:max(12px,env(safe-area-inset-right,0px));bottom:calc(72px + env(safe-area-inset-bottom,0px));z-index:30;width:min(400px,calc(100vw - 24px));height:min(600px,calc(100dvh - 150px));display:flex;flex-direction:column;background:var(--panel);border:1px solid var(--line-2);border-radius:16px;box-shadow:0 18px 50px rgba(0,0,0,.45);overflow:hidden}
      #ka-pan[hidden]{display:none}#ka-pan header{display:flex;align-items:center;gap:10px;padding:10px 12px;background:linear-gradient(90deg,#011F4B,#0B4A38);border-bottom:2px solid #D4A72C}
      #ka-pan header img{width:40px;height:40px;border-radius:50%;object-fit:cover;border:2px solid #3DDC97}#ka-pan header div{flex:1;min-width:0;display:flex;flex-direction:column}#ka-pan header small{font-size:11px;color:#A6C2B5}
      #ka-x{background:none;border:0;color:#E6E8EC;font-size:22px;cursor:pointer;padding:2px 8px}
      #ka-msgs{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:10px;-webkit-overflow-scrolling:touch}
      .ka-m{display:flex;gap:8px;align-items:flex-end;max-width:92%}.ka-m>div{padding:9px 12px;border-radius:14px;font-size:13.5px;line-height:1.45}.ka-m img{width:26px;height:26px;border-radius:50%;object-fit:cover;flex:none}
      .ka-bot>div{background:var(--panel-2);border-bottom-left-radius:4px}.ka-eu{align-self:flex-end}.ka-eu>div{background:linear-gradient(120deg,#2E9E5B,#1B5E20);color:#fff;border-bottom-right-radius:4px}
      .ka-li{display:block;padding-left:4px}.ka-pens{color:var(--muted);animation:mt-luz 1.2s ease-in-out infinite}.ka-av{margin:0;font-size:11.5px;color:var(--warn);text-align:center}
      #ka-sug{display:flex;gap:6px;overflow-x:auto;padding:0 12px 8px;scrollbar-width:none}#ka-sug::-webkit-scrollbar{display:none}#ka-sug button{flex:none;font:inherit;font-size:12px;border:1px solid rgba(61,220,151,.5);background:rgba(61,220,151,.08);color:var(--fog);border-radius:99px;padding:6px 10px;cursor:pointer}
      #ka-f{display:flex;gap:6px;padding:8px 10px;border-top:1px solid var(--line);align-items:flex-end}#ka-q{flex:1;resize:none;font:inherit;font-size:14px;background:#0A3328;color:var(--fog);border:1px solid var(--line-2);border-radius:10px;padding:8px 10px;max-height:110px}
      .ka-rod{margin:0;padding:0 12px 8px;font-size:10.5px;color:var(--muted)}
      /* no globo: a legenda abre espaço para o botão (computador) e o botão sobe acima da faixa de empresas (celular) */
      body:has(#v-orbita:not([hidden])) .nat-leg{right:84px!important}
      @media (max-width:760px){#ka-fab{width:52px;height:52px;bottom:calc(62px + env(safe-area-inset-bottom,0px))}#ka-pan{bottom:calc(60px + env(safe-area-inset-bottom,0px));height:calc(100dvh - 130px)}
        body:has(#v-orbita:not([hidden])) #ka-fab{bottom:calc(118px + env(safe-area-inset-bottom,0px))}body:has(#v-orbita:not([hidden])) .nat-leg{right:72px!important}
        body:has(#v-orbita.alvo-aberto:not([hidden])) #ka-fab{display:none}}`;
    document.head.appendChild(st); }
  if (document.body) montar(); else document.addEventListener("DOMContentLoaded", montar);
  /* pedido avulso à IA (leitura de documentos, textos do relatório): devolve texto, objeto JSON ou null (sem IA) */
  const jsonDe = t => { const s = String(t || "").trim(); try{ return JSON.parse(s); }catch(e){} const m = s.match(/```(?:json)?\s*([\s\S]*?)```/); if (m){ try{ return JSON.parse(m[1]); }catch(e){} }
    const i = s.search(/[\[{]/), j = Math.max(s.lastIndexOf("}"), s.lastIndexOf("]")); if (i >= 0 && j > i){ try{ return JSON.parse(s.slice(i, j + 1)); }catch(e){} } return null; };
  async function ia(instrucao, documento = "", json = false){ const m = await escolher(); if (m === "manual") return null;
    if (m === "pagina"){ const entrada = documento ? `${instrucao}\n\nDOCUMENTO:\n${documento}` : instrucao;
      try{ if (json && escolher.s.json) return await escolher.s.json(entrada, {cache: false}); const {text} = await escolher.s(entrada, {cache: false}); return json ? jsonDe(text) : text; }
      catch(e){ if (e && ["not_granted", "sampling_disabled", "not_declared", "capability_disabled", "capability_removed"].includes(e.code)) motor = "manual"; return null; } }
    try{ const fn = firebase.app().functions("southamerica-east1").httpsCallable("assistente", {timeout: 120000});
      const r = await fn({manual: "Você é a assistente de IA do KinseyTec – ESG (Kinsey BR). Responda em português do Brasil e siga exatamente o formato pedido.", contexto: "", documento: documento || "", pergunta: instrucao});
      const t = String(r.data?.texto || ""); return json ? jsonDe(t) : t; }
    catch(e){ if (/failed-precondition|not-found|unimplemented/.test((e && e.code) || "")) motor = "manual"; return null; } }
  return {perguntar, contexto, faq: doFaq, MANUAL, escolher: () => escolher(), ia};
})();
window.ESGC_ASSIST = ESGC_ASSIST;
