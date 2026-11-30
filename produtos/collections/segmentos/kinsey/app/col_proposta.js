/* ================= KINSEY COLLECTIONS · PROPOSTA DE SERVIÇOS =================
   Proposta no padrão Kinsey (apresentação em paisagem: capa navy com foto, carta, contexto, escopo por fases,
   metodologia, honorários, despesas, termo de aceite, termos e condições, equipe e institucional), com a marca Kinsey
   Collections e o amarelo-ouro nos destaques.
   Remuneração (política 4.1 a 4.4 e prática de mercado):
   - Fase 1 · diagnóstico e estruturação da carteira: honorários fixos pelas horas estimadas;
   - Fase 2 · cobrança extrajudicial e negociação: gestão mensal fixa + taxa de êxito pela faixa do perfil da carteira,
     com ESCADA DE DESEMPENHO sobre a meta inicial (até a meta, a taxa base; acima da meta, adicional em pontos
     percentuais só sobre o excedente), limitada ao teto de 30% da política;
   - Fase 3 · medidas judiciais (condicional): a Kinsey Collections cobra o acompanhamento e o êxito sobre acordos que
     negociar durante o processo; os honorários advocatícios são contratados à parte, diretamente entre o cliente e a
     advogada, com procuração direta e sucumbência da advogada (Lei 8.906/1994, arts. 22 e 23; política 2.5 e 11.2);
   - Fase 4 · habilitação em recuperação judicial (opcional), com êxito sobre as parcelas pagas pelo plano.
   A proposta sai pré-preenchida do cadastro do credor (N1), do prospect ou da carteira importada. */
if (window.KT_COL) (() => {
  const C = KT_COL, {brl, brlC, pc, dBR, hoje, valor, nrm} = C;
  const NAVY = [1, 31, 75], AZUL = [4, 115, 195], CLARO = [111, 168, 220], GOLD = [242, 183, 5], OURO = [217, 154, 0], NEVOA = [234, 242, 250], BR = [255, 255, 255], TXT = [27, 36, 51], MUT = [90, 101, 120];
  const PAD = () => ({valorHora:450, horasDiag:40, horasMes:20, meses:6, judMensal:1500, rjFixo:3500, escada:[[100, 0], [120, 2], [null, 5]], cauda:6, validade:15, tributos:16, ...(S.config?.col_proposta || {})});

  /* ---------------- escada de êxito ---------------- */
  /* escada: [[até % da meta, adicional em p.p.], ...]; última linha com limite null */
  function taxaEscada(op, antes, v){
    const base = +op.taxa || 0, meta = +op.meta || 0, E = op.escada; if (!E || !meta || !v) return base;
    let ini = antes, rest = v, soma = 0, ant = 0; const max = C.P().exitoMax;
    for (const [lim, add] of E){ const top = lim == null ? Infinity : meta * lim / 100; if (rest <= 0) break; if (ini < top){ const parte = Math.min(rest, top - ini); soma += parte * Math.min(max, base + (+add || 0)); rest -= parte; ini += parte; } ant = top; }
    if (rest > 0) soma += rest * base; return soma / v;
  }
  const escadaTxt = (E, base, meta) => (E || []).map(([lim, add], i) => { const de = i ? E[i - 1][0] : 0; return `${lim == null ? `acima de ${fmt(de, 0)}%` : `de ${fmt(de, 0)}% a ${fmt(lim, 0)}%`} da meta: ${fmt(Math.min(C.P().exitoMax, base + (+add || 0)), 1)}%`; }).join(" · ");

  /* ---------------- dados da proposta ---------------- */
  const numero = () => { const n = C.lista("prop").length + 1, y = new Date().getFullYear(); return `CP KC ${String(1000 + n)}-${y}`; };
  function pre(o = {}){
    const d = PAD(), cr = supById(o.credorId), pr = (S.prospects || []).find(p => p.id === o.prospectId), op = C.byId(o.opId);
    const T = op ? C.titulos(op.id) : [], tot = T.reduce((a, t) => a + (+t.valor || 0), 0), devs = new Set(T.map(t => t.devedorId)).size;
    const idade = T.length ? T.reduce((a, t) => a + Math.max(0, C.dias(t.vencimento || hoje(), hoje())) * (+t.valor || 0), 0) / (tot || 1) : null;
    const carteira = tot || valor(pr?.recebiveis) || valor(cr?.col?.carteira) || 0;
    const perfil = op?.perfil || C.perfilSugerido({idadeDias:idade ?? 200, docCompleta:true, volume:carteira});
    const F = C.faixa(perfil);
    return {numero:numero(), data:hoje(), cidade:"São Paulo", credorId:cr?.id || "", prospectId:pr?.id || "", opId:op?.id || "",
      cliente:cr?.nome || pr?.nome || "", clienteDoc:cr?.doc || pr?.doc || "", contato:pr?.contato || cr?.contatoNome || "", tipo:cr?.tipo || pr?.tipo || "",
      carteira, devedores:devs || +(pr?.devedores || 0) || null, idade:idade != null ? Math.round(idade) : null, perfil, taxa:op?.taxa || (F ? (F[2] + F[3]) / 2 : 20),
      justificativa:op?.justificativa || (F ? F[1] : ""), meta:op?.meta || Math.round(carteira * .35 / 1000) * 1000, ...d, judicial:true, rj:true, ...o};
  }
  function valores(p){
    const fixoDiag = p.valorHora * p.horasDiag, gestao = p.valorHora * p.horasMes, gestaoTot = gestao * p.meses;
    const exitoMeta = p.meta * p.taxa / 100, exito120 = exitoMeta + (p.meta * .2) * taxaEscada({taxa:p.taxa, meta:p.meta, escada:p.escada}, p.meta, p.meta * .2) / 100;
    return {fixoDiag, gestao, gestaoTot, fixoTotal:fixoDiag + gestaoTot, exitoMeta, exito120};
  }

  /* ---------------- PDF (paisagem 16:9) ---------------- */
  const termos = () => S.config?.col_proposta?.tc || COL_TC;
  const pdf = p => desenha(p, KTPdf({W:960, H:540, M:36})), pptx = p => desenha(p, KC_PPTX({W:960, H:540, M:36}));
  function desenha(p, P){
    const V = valores(p), W = 960, H = 540, M = 48, I = {neg:C.pdfImg("logoNeg"), pos:C.pdfImg("logoPos"), simb:C.pdfImg("simbNeg"), capa:C.pdfImg("capa")};
    const foot = `${p.numero} | ${p.cliente} | Recuperação de créditos`;
    const wrapT = (s, x, y, w, sz = 10, b = false, c = TXT, ld = 1.38) => { P.wrap(s, sz, b, w).forEach((l, i) => P.text(x, y + i * sz * ld, l, sz, b, c)); return y + P.wrap(s, sz, b, w).length * sz * ld; };
    const logoP = (x, y, h, k = "pos") => { const im = I[k]; if (im) P.image(x, y, h * im.w / im.h, h, im); };
    const cab = t => { P.page(); P.rect(0, 0, W, 58, NAVY); P.text(M, 37, t, 17, true, BR); if (I.simb) P.image(W - M - 34, 12, 34, 34, I.simb); P.rect(M, 58, 70, 3, GOLD); return 86; };
    const card = (x, y, w, h, tit, corpo, o = {}) => { P.rect(x, y, w, h, NEVOA); P.rect(x, y, w, 30, o.head || NAVY); P.text(x + 12, y + 20, tit, 10.5, true, o.headTxt || BR);
      let yy = y + 48; (Array.isArray(corpo) ? corpo : [corpo]).forEach(t => { if (t && typeof t === "object"){ P.text(x + 12, yy, t.t, t.sz || 16, true, t.c || NAVY); yy += (t.sz || 16) + 8; } else yy = wrapT(t, x + 12, yy, w - 24, 9.3, false, TXT) + 5; }); };
    const divisor = (n, tit, sub) => { P.page(); P.rect(0, 0, W, H, NAVY); if (I.capa) P.image(W * .58, -60, W * .42 + 10, (W * .42 + 10) * I.capa.h / I.capa.w, I.capa); P.rect(W * .58, 0, 4, H, GOLD);
      P.text(M, 230, String(n).padStart(2, "0"), 40, true, GOLD); P.text(M, 280, tit, 26, true, BR); wrapT(sub || "", M, 312, W * .5, 11, false, [201, 214, 234]); logoP(M, H - 70, 30, "neg"); };

    /* 1 · capa */
    P.page(); P.rect(0, 0, W, H, NAVY); if (I.capa) P.image(W * .55, -40, W * .45 + 6, (W * .45 + 6) * I.capa.h / I.capa.w, I.capa); P.rect(W * .55, 0, 5, H, GOLD);
    logoP(M, 40, 42, "neg"); P.text(M, 140, "PROPOSTA DE TRABALHO", 10, true, GOLD);
    let y = 160; P.wrap(p.cliente || "Cliente", 26, true, W * .46).slice(0, 3).forEach(l => { y += 30; P.text(M, y, l, 26, true, BR); });
    y += 26; P.text(M, y, "Recuperação de créditos e direitos creditórios", 12, false, [201, 214, 234]);
    y += 34; ["(i) Diagnóstico e estruturação da carteira", "(ii) Cobrança extrajudicial, negociação e acordos", p.judicial ? "(iii) Medidas judiciais e recuperação judicial, se necessárias" : "(iii) Relatórios de recuperação ao credor"].forEach(t => { P.rect(M, y - 8, 6, 6, GOLD); P.text(M + 14, y, t, 10.5, false, BR); y += 20; });
    if (minuta(p)) P.text(M, 128, "MINUTA · SUJEITA À APROVAÇÃO", 9, true, [247, 212, 107]);
    P.text(M, H - 70, p.numero, 13, true, BR); P.text(M, H - 52, `${p.cidade}, ${new Date(p.data + "T12:00").toLocaleDateString("pt-BR", {month:"long", year:"numeric"})}`, 10, false, [201, 214, 234]);

    /* 2 · carta */
    y = cab("Carta de apresentação"); const rt = C.RT(), an = C.equipe().find(x => x.papel === "prof") || {}, ges = C.GESTOR();
    const carta = [`${p.cidade}, ${new Date(p.data + "T12:00").toLocaleDateString("pt-BR", {day:"numeric", month:"long", year:"numeric"})}.`, `À ${p.cliente}${p.clienteDoc ? ` · CNPJ ${p.clienteDoc}` : ""}${p.contato ? `\nA/C ${p.contato}` : ""}`, "Prezados Senhores,",
      `Apresentamos nossa proposta para a recuperação da carteira de recebíveis vencidos ${p.carteira ? `de aproximadamente ${brlC(p.carteira)}` : ""}${p.devedores ? `, distribuída em ${p.devedores} devedores` : ""}. A Kinsey Collections atua em carteiras de difícil recebimento, com foco em pessoas jurídicas e em direitos creditórios de fundos e securitizadoras, sempre com cobrança ética, técnica e transparente.`,
      `O trabalho começa pelo diagnóstico da carteira (lastro, prescrição, situação de cada devedor e prioridades), segue com a cobrança extrajudicial e a negociação de acordos dentro das condições que V.Sas. autorizarem e, quando necessário, passa às medidas judiciais, conduzidas pela advogada responsável técnica mediante contratação própria.`,
      `A remuneração combina honorários fixos pelas horas de diagnóstico e gestão e uma taxa de êxito sobre os valores efetivamente recuperados, com escada de desempenho: superada a meta inicial de ${brlC(p.meta)}, o excedente tem um adicional que premia o resultado acima do esperado.`,
      "Esta proposta torna-se contrato após assinatura ou aprovação da diretoria. Colocamo-nos à disposição para quaisquer esclarecimentos.", "Atenciosamente,"];
    y += 10; carta.forEach(t => { y = wrapT(t, M, y, W - 2 * M, 10.3) + 7; });
    P.text(M, y + 14, ges.nome, 10.5, true, NAVY); P.text(M, y + 28, "Gestor da área de Recuperação de Créditos", 9, false, MUT);
    P.text(M + 330, y + 14, rt.nome, 10.5, true, NAVY); P.text(M + 330, y + 28, rt.cargo || "Advogada responsável técnica", 9, false, MUT);

    /* 3 · contexto */
    divisor(1, "Contexto e objetivo", "Recuperar valor com rapidez, preservando a relação entre credor e devedor");
    y = cab("Contexto e objetivo do trabalho");
    y = wrapT(`Recuperar a carteira de recebíveis vencidos ${p.cliente ? "de " + p.cliente : ""} com a maior taxa de recebimento no menor prazo, priorizando os maiores saldos e os créditos com risco de prescrição, sem constranger os devedores e com relatórios periódicos ao credor.`, M, y + 6, W - 2 * M, 11, false, TXT) + 12;
    const cw = (W - 2 * M - 24) / 3;
    card(M, y, cw, 150, "Carteira", [{t:p.carteira ? brlC(p.carteira) : "a apurar"}, `${p.devedores ? p.devedores + " devedores" : "Devedores a confirmar no diagnóstico"}${p.idade ? ` · idade média de ${p.idade} dias` : ""}.`]);
    card(M + cw + 12, y, cw, 150, "Perfil e faixa da taxa", [{t:`${fmt(p.taxa, 1)}% de êxito`}, (C.faixa(p.perfil) || [, ""])[1]], {head:AZUL});
    card(M + 2 * (cw + 12), y, cw, 150, "Meta inicial", [{t:brlC(p.meta), c:OURO}, "Referência para a escada de desempenho e para os relatórios ao credor."], {head:OURO, headTxt:NAVY});
    y += 168; P.rect(M, y, W - 2 * M, 70, NEVOA); P.text(M + 14, y + 20, "Por que agora", 10.5, true, NAVY);
    wrapT("Crédito vencido perde valor a cada mês: o devedor prioriza outros credores, o lastro se dispersa e corre a prescrição (3 anos para duplicatas; 5 anos para contratos). Começar pelo diagnóstico permite protestar e notificar primeiro os títulos mais expostos.", M + 14, y + 38, W - 2 * M - 28, 9.5);

    /* 4 · escopo */
    divisor(2, "Escopo de trabalho", "Diagnóstico e cobrança extrajudicial na contratação inicial; medidas judiciais condicionais");
    y = cab("Visão geral do escopo"); const n = p.judicial ? (p.rj ? 4 : 3) : 2, w4 = (W - 2 * M - 12 * (n - 1)) / n;
    const fases = [["FASE 1 | CONTRATAÇÃO INICIAL", "Diagnóstico e estruturação", ["Conferência do lastro e da titularidade de cada crédito", "Prescrição, garantias e situação dos devedores (RJ, protestos, bens)", "Segmentação e plano de cobrança por devedor", "Cálculo atualizado de cada título"]],
      ["FASE 2 | CONTRATAÇÃO INICIAL", "Cobrança extrajudicial", ["Régua de contatos: e-mail, telefone e reuniões com decisores", "Notificação extrajudicial e protesto, quando autorizados", "Propostas de acordo nas condições do credor", "Termos de acordo e confissão de dívida"]],
      ["FASE 3 | CONDICIONAL", "Medidas judiciais", ["Execução, monitória ou cobrança pela advogada responsável", "Contrato de honorários próprio entre o cliente e a advogada", "Kinsey: cálculos, documentos, pesquisa de bens e acordos"]],
      ["FASE 4 | OPCIONAL", "Recuperação judicial", ["Habilitação ou divergência de crédito", "Análise do plano e voto na assembleia", "Acompanhamento dos pagamentos do plano"]]].slice(0, n);
    fases.forEach(([a, b, L], i) => { const x = M + i * (w4 + 12); P.rect(x, y, w4, 250, NEVOA); P.rect(x, y, w4, 52, i < 2 ? NAVY : i === 2 ? AZUL : OURO); P.text(x + 10, y + 18, a, 7.5, true, i === 3 ? NAVY : GOLD); P.text(x + 10, y + 38, b, 12, true, i === 3 ? NAVY : BR);
      let yy = y + 72; L.forEach(t => { P.rect(x + 10, yy - 6, 4, 4, GOLD); yy = wrapT(t, x + 20, yy, w4 - 30, 9) + 6; }); });
    y += 266; P.rect(M, y, W - 2 * M, 64, NEVOA); P.text(M + 14, y + 20, "Natureza do trabalho", 10.5, true, NAVY);
    wrapT("Consultoria, diagnóstico, gestão de cobrança e negociação extrajudicial. Os atos privativos de advocacia são praticados exclusivamente por advogados, com procuração outorgada diretamente pelo cliente; a remuneração da Kinsey Collections não se confunde com honorários advocatícios.", M + 14, y + 36, W - 2 * M - 28, 9.3);

    /* 5 · metodologia */
    y = cab("Metodologia · régua de cobrança"); const etapas = [["Diagnosticar", "Lastro, prescrição, devedores e prioridades"], ["Contatar", "E-mail e telefone ao decisor, D+1 e D+7"], ["Negociar", "Proposta nas condições autorizadas, D+15"], ["Formalizar", "Notificação, protesto (D+30 a D+45) e termo de acordo"], ["Recuperar", "Acompanhar parcelas; judicial a partir de D+90, se preciso"]];
    const w5 = (W - 2 * M - 4 * 14) / 5; etapas.forEach(([a, b], i) => { const x = M + i * (w5 + 14); P.rect(x, y + 10, w5, 150, NEVOA); P.pie(x + 26, y + 38, 14, 0, 6.2832, AZUL); P.text(x + (i + 1 > 9 ? 20 : 22.5), y + 42.5, String(i + 1), 11, true, BR); P.text(x + 48, y + 43, a, 11.5, true, NAVY); wrapT(b, x + 12, y + 76, w5 - 24, 9.3); if (i < 4) P.text(x + w5 + 3, y + 90, ">", 12, true, GOLD); });
    y += 180; P.rect(M, y, W - 2 * M, 120, NEVOA); P.text(M + 14, y + 22, "Premissas e boas práticas", 10.5, true, NAVY);
    ["Cobrança firme e respeitosa, sem exposição, ameaça ou constrangimento do devedor (CDC, art. 42)", "Valores sempre atualizados por memória de cálculo (índice, juros e multa do contrato ou legais)", "Relatório ao credor com a carteira por etapa, acordos e valores recebidos", "Dados tratados conforme a LGPD, com acesso restrito à equipe da carteira"].forEach((t, i) => { P.rect(M + 14, y + 40 + i * 19 - 6, 4, 4, GOLD); P.text(M + 26, y + 40 + i * 19, t, 9.5, false, TXT); });

    /* 6 · honorários */
    divisor(3, "Nossos honorários", "Fixos pelas horas de trabalho e êxito sobre o que for efetivamente recuperado");
    y = cab("Honorários por fase"); const w3 = (W - 2 * M - 24) / 3;
    card(M, y, w3, 170, "FASE 1 · DIAGNÓSTICO", [{t:brl(V.fixoDiag, 0)}, `${p.horasDiag} horas estimadas de diagnóstico e estruturação. 50% na assinatura e 50% na entrega do diagnóstico.`]);
    card(M + w3 + 12, y, w3, 170, "FASE 2 · COBRANÇA EXTRAJUDICIAL", [{t:`${brl(V.gestao, 0)}/mês + ${fmt(p.taxa, 1)}%`}, `Gestão mensal (${p.horasMes} h) por ${p.meses} meses e taxa de êxito sobre os valores efetivamente recebidos pelo credor.`], {head:AZUL});
    card(M + 2 * (w3 + 12), y, w3, 170, p.judicial ? "FASE 3 · JUDICIAL (CONDICIONAL)" : "CONDIÇÕES", p.judicial ? [{t:`${brl(p.judMensal, 0)}/mês por processo`}, `Acompanhamento, cálculos e documentos; êxito de ${fmt(p.taxa, 1)}% só sobre acordos negociados pela Kinsey durante o processo. Honorários advocatícios contratados à parte com a advogada.`] : ["Êxito faturado mensalmente sobre os recebimentos do credor."], {head:OURO, headTxt:NAVY});
    y += 186; P.text(M, y, "Escada de desempenho sobre a meta inicial", 12, true, NAVY); P.rect(M, y + 6, 60, 3, GOLD); y += 22;
    const E = p.escada || [], wE = (W - 2 * M) * .55 / Math.max(1, E.length);
    E.forEach(([lim, add], i) => { const tx = Math.min(C.P().exitoMax, +p.taxa + (+add || 0)), h = 40 + i * 26, x = M + i * (wE + 6); P.rect(x, y + 90 - h, wE, h, i ? GOLD : AZUL); P.text(x + 8, y + 90 - h + 16, fmt(tx, 1) + "%", 12, true, i ? NAVY : BR);
      P.text(x, y + 104, lim == null ? `acima de ${fmt(E[i - 1]?.[0] || 0, 0)}%` : `${i ? `${fmt(E[i - 1][0], 0)}% a ` : "até "}${fmt(lim, 0)}%`, 8.5, true, NAVY); P.text(x, y + 116, "da meta", 8, false, MUT); });
    const xr = M + (W - 2 * M) * .6; wrapT(`Até a meta inicial (${brlC(p.meta)}), vale a taxa base de ${fmt(p.taxa, 1)}%. Superada a meta, o adicional incide apenas sobre o valor excedente, como prêmio pelo resultado acima do esperado, sempre limitado a ${fmt(C.P().exitoMax, 0)}%.`, xr, y + 10, W - M - xr, 9.3);
    wrapT(`Exemplo: recuperando a meta, o êxito é de ${brl(V.exitoMeta, 0)}; recuperando 120% da meta, ${brl(V.exito120, 0)}.`, xr, y + 82, W - M - xr, 9.3, true, NAVY);
    P.rect(M, H - 76, W - 2 * M, 34, NEVOA); wrapT(`Os tributos incidentes sobre a prestação dos serviços não estão incluídos e serão acrescidos conforme a alíquota do Simples Nacional (estimativa de ${fmt(p.tributos, 0)}%). Validade da proposta: ${p.validade} dias.`, M + 12, H - 62, W - 2 * M - 24, 8.8);

    /* 6b · cenários de contratação (A, B e C) */
    if (p.cenarios && window.KT_PRECO){ y = cab("Cenários de contratação"); const CN = KT_PRECO.cenarios(p), w3c = (W - 2 * M - 24) / 3;
      y = wrapT(`Três formas de contratar a mesma carteira. Estimativa com a recuperação da meta inicial (${brlC(p.meta)}); o cliente escolhe a que prefere.`, M, y + 4, W - 2 * M, 10.5) + 12;
      CN.forEach((c, i) => { const x = M + i * (w3c + 12), hd = i === 1 ? OURO : i ? AZUL : NAVY; P.rect(x, y, w3c, 300, NEVOA); P.rect(x, y, w3c, 34, hd); P.text(x + 12, y + 22, c.nome, 11, true, i === 1 ? NAVY : BR);
        let yy = y + 60; [["Honorários fixos", brl(c.fixo, 0)], ["Taxa de êxito", `${fmt(c.taxa, 1)}%`], ["Êxito na meta", brl(c.exito, 0)], ["Custo total estimado", brl(c.custo, 0)]].forEach(([a, b]) => { P.text(x + 12, yy, a, 8.5, false, MUT); P.text(x + 12, yy + 16, b, 13, true, NAVY); yy += 40; });
        P.text(x + 12, yy + 4, "Líquido para o cliente", 8.5, true, MUT); P.text(x + 12, yy + 24, brl(c.liquido, 0), 16, true, i === 1 ? [150, 105, 0] : NAVY); wrapT(c.txt, x + 12, yy + 48, w3c - 24, 8.8); }); }

    /* 7 · condições e fase judicial */
    y = cab("Condições da taxa de êxito e da fase judicial");
    const cond = [`O êxito incide sobre os valores efetivamente recebidos pelo credor, à vista, em parcelas de acordo, por levantamento judicial, pelo plano de recuperação judicial ou por dação em pagamento (pelo valor atribuído no acordo), e é faturado no mês seguinte ao recebimento.`,
      `Acordos fechados com devedores contatados pela Kinsey Collections até ${p.cauda} meses após o encerramento do contrato também geram êxito, proporcional ao trabalho realizado.`,
      "Pagamentos feitos diretamente ao credor devem ser informados em até 5 dias úteis, para atualização da carteira e do faturamento.",
      "A meta inicial só pode ser revista por escrito, com a concordância do cliente e da Kinsey Collections.",
      "Fase judicial: a advogada responsável técnica é contratada diretamente pelo cliente, com procuração própria e contrato de honorários (referência: Tabela de Honorários da OAB/SP: execução, 20%; monitória, 10%; habilitação em recuperação judicial, 20%, com os mínimos da tabela vigente). Os honorários de sucumbência pertencem à advogada (Lei 8.906/1994, art. 23).",
      `Recuperação judicial (opcional): honorários fixos de ${brl(p.rjFixo, 0)} por habilitação ou divergência, e êxito de ${fmt(p.taxa, 1)}% sobre cada parcela paga pelo plano.`];
    cond.forEach(t => { P.rect(M, y - 7, 5, 5, GOLD); y = wrapT(t, M + 14, y, W - 2 * M - 14, 10) + 10; });

    /* 8 · despesas */
    y = cab("Despesas acessórias"); y = wrapT("O trabalho é executado remotamente, por e-mail, telefone e reuniões online. Despesas com terceiros são aprovadas previamente pelo cliente e reembolsadas com comprovante.", M, y + 4, W - 2 * M, 10.5) + 14;
    [["Protesto de títulos", "Emolumentos do cartório; em regra pagos pelo devedor no pagamento ou cancelamento (Lei 9.492/1997)"], ["Notificação por cartório de títulos e documentos", "Pelo valor efetivo dos emolumentos e diligências"], ["Correspondência com aviso de recebimento", "Pelo valor efetivo"], ["Certidões, pesquisas patrimoniais e de endereço", "Pelo valor efetivo"], ["Custas judiciais e periciais", "Pagas pelo cliente, na fase judicial"], ["Deslocamentos", "Somente se aprovados; passagem pelo valor efetivo ou R$ 1,50 por km"]].forEach(([a, b], i) => {
      if (i % 2 === 0) P.rect(M, y - 13, W - 2 * M, 22, NEVOA); P.text(M + 10, y, a, 9.8, true, NAVY); P.text(M + 330, y, b, 9.5, false, TXT); y += 24; });

    /* 9 · termo de aceite */
    y = cab("Termo de aceite");
    y = wrapT("A Kinsey Collections compromete-se a manter em sigilo todas as informações obtidas e a usá-las exclusivamente nos trabalhos contratados. As decisões sobre descontos, parcelamentos, protestos e medidas judiciais são do cliente, a partir das recomendações da Kinsey Collections. A responsabilidade da Kinsey Collections limita-se ao valor dos honorários pagos. Esta proposta torna-se contrato após assinatura ou aprovação da diretoria.", M, y + 4, W - 2 * M, 9.8) + 10;
    P.rect(M, y, W - 2 * M, 150, NEVOA); P.text(M + 14, y + 20, "Resumo das condições aceitas", 10.5, true, NAVY);
    [`Objeto: recuperação da carteira de recebíveis de ${p.cliente}${p.carteira ? ` (aproximadamente ${brlC(p.carteira)})` : ""}`, `Fase 1 · diagnóstico: ${brl(V.fixoDiag, 0)} (tributos não inclusos)`, `Fase 2 · cobrança extrajudicial: ${brl(V.gestao, 0)} por mês, por ${p.meses} meses, e êxito de ${fmt(p.taxa, 1)}% com escada sobre a meta de ${brlC(p.meta)} (${escadaTxt(p.escada, +p.taxa, +p.meta)})`,
      p.judicial ? `Fase 3 · judicial (condicional): ${brl(p.judMensal, 0)} por mês por processo e êxito sobre acordos negociados pela Kinsey; honorários advocatícios à parte` : "", p.rj ? `Fase 4 · recuperação judicial (opcional): ${brl(p.rjFixo, 0)} por habilitação e êxito de ${fmt(p.taxa, 1)}% sobre as parcelas do plano` : "", `Faturamento: ${p.cliente}${p.clienteDoc ? " · CNPJ " + p.clienteDoc : ""}`].filter(Boolean)
      .forEach((t, i) => { P.rect(M + 14, y + 38 + i * 18 - 6, 4, 4, GOLD); P.wrap(t, 9, false, W - 2 * M - 50).slice(0, 1).forEach(l => P.text(M + 26, y + 38 + i * 18, l, 9, false, TXT)); });
    y += 186; P.line(M, y, M + 280, y, NAVY); P.line(W - M - 280, y, W - M, y, NAVY);
    P.text(M, y + 14, "Kinsey Collections Consulting Ltda.", 9.5, true, NAVY); P.text(M, y + 27, `${ges.nome} · ${rt.nome}`, 8.5, false, MUT);
    P.text(W - M - 280, y + 14, p.cliente || "Cliente", 9.5, true, NAVY); P.text(W - M - 280, y + 27, "Representante legal", 8.5, false, MUT);

    /* 10 · responsabilidades e limites de escopo; termos e condições gerais (texto revisado pelo jurídico) */
    y = cab("Responsabilidades e limitações de escopo"); const cw2 = (W - 2 * M - 24) / 2;
    [["Responsabilidades do cliente", COL_ESCOPO.cliente, M], ["Fora do escopo desta proposta", COL_ESCOPO.fora, M + cw2 + 24]].forEach(([t, L, x]) => { P.rect(x, y, cw2, 30, NAVY); P.text(x + 12, y + 20, t, 10.5, true, BR); let yy = y + 50; L.forEach(l => { P.rect(x + 12, yy - 6, 4, 4, GOLD); yy = wrapT(l, x + 22, yy, cw2 - 34, 9.5) + 8; }); });
    const TCx = termos(); let col = 0, yt = 0; const novaTC = () => { yt = cab("Termos e Condições Gerais"); col = 0; };
    novaTC();
    TCx.forEach(([sec, itens]) => { const x = () => M + col * (cw2 + 24);
      const blocos = [[sec, 9.5, true, NAVY], ...itens.map(t => [t, 8.2, false, TXT])];
      blocos.forEach(([t, sz, b, cor], k) => { const L = P.wrap(t, sz, b, cw2), h = L.length * sz * 1.32 + (k ? 5 : 3);
        if (yt + h > H - 50){ if (col === 0){ col = 1; yt = 86; } else novaTC(); }
        L.forEach((l, j) => P.text(x(), yt + sz + j * sz * 1.32, l, sz, b, cor)); yt += h; }); });

    /* 11 · equipe */
    y = cab("Equipe designada"); const eq = C.equipe(), we = (W - 2 * M - 12 * (eq.length - 1)) / eq.length;
    const papel = {gestor:"Condução estratégica, aprovação das propostas e governança da área.", rt:"Validação jurídica das estratégias, peças e manifestações privativas de advocacia.", prof:"Diagnóstico da carteira, cálculos, régua de cobrança, negociação e relatórios ao credor."};
    eq.forEach((e, i) => { const x = M + i * (we + 12); P.rect(x, y, we, 170, NEVOA); P.rect(x, y, we, 5, i ? AZUL : GOLD); P.text(x + 14, y + 30, e.nome.split(" ").slice(0, 3).join(" "), 11.5, true, NAVY); wrapT(e.cargo || "", x + 14, y + 48, we - 28, 9, true, AZUL); wrapT(papel[e.papel] || "", x + 14, y + 84, we - 28, 9.3); });

    /* 12 · institucional */
    P.page(); P.rect(0, 0, W, H, NAVY); logoP(M, 60, 54, "neg"); P.text(M, 170, "Recuperar valor, aproximar negócios.", 22, true, BR);
    wrapT("A Kinsey Collections é a empresa de recuperação de créditos da família Kinsey. Atua em cobrança extrajudicial, negociação de acordos, recuperação de carteiras e análise e estruturação de direitos creditórios para fundos, securitizadoras e empresas de todos os setores.", M, 204, W * .55, 11, false, [201, 214, 234]);
    [["Qualidade", "Análise técnica de carteiras e direitos creditórios"], ["Integridade", "Cobrança ética, transparente e dentro da lei"], ["Sustentabilidade", "Acordos que preservam a relação entre credor e devedor"], ["Integração", "Rede de advogados parceiros, fundos e empresas"]].forEach(([a, b], i) => { const x = M + i * ((W - 2 * M) / 4); P.rect(x, 300, (W - 2 * M) / 4 - 12, 110, [10, 45, 96]); P.rect(x, 300, 30, 3, GOLD); P.text(x + 12, 328, a, 12, true, GOLD); wrapT(b, x + 12, 350, (W - 2 * M) / 4 - 36, 9.5, false, BR); });
    P.text(M, H - 60, `${(S.config?.col_contato?.site) || "www.kinsey.com.br"}   ·   ${(S.config?.col_contato?.email) || "contato@kinsey.com.br"}`, 11, true, GOLD);
    return P.out(`Proposta ${p.numero} · ${p.cliente}`, foot, true);
  }

  /* ---------------- telas ---------------- */
  const ST = [["rascunho", "Pré-cadastro / rascunho"], ["aprovacao", "Em aprovação"], ["aprovada", "Aprovada pelo gestor"], ["enviada", "Enviada ao cliente"], ["aceita", "Aceita"], ["recusada", "Recusada"]];
  const minuta = p => ["rascunho", "aprovacao"].includes(p.status || "rascunho");
  function render(host){
    const L = C.lista("prop").sort((a, b) => String(b.criadoEm).localeCompare(a.criadoEm));
    host.innerHTML = `<div class="card" style="display:flex;flex-direction:column;gap:12px"><div class="head" style="margin:0"><div><div class="eyebrow">Comercial · propostas</div><h3>Propostas de serviços</h3><p class="sub" style="margin:2px 0 0">Modelo Kinsey em paisagem, com a marca Kinsey Collections, fases, escada de êxito sobre a meta, despesas, termo de aceite e termos gerais. Escolha o credor, o prospect ou a carteira: a proposta sai pré-preenchida.</p></div><div class="kc-row"><button type="button" class="btn" id="kpp-tc">Termos e condições</button>${C.ed() ? `<button type="button" class="btn gold" id="kpp-n">Nova proposta</button>` : ""}</div></div>
      <p class="sub" style="margin:0;font-size:12.5px">Controle: o pré-cadastro gera a minuta; o gestor aprova; depois a proposta é emitida em PDF ou PowerPoint e enviada. Minutas saem marcadas na capa.</p>
      ${L.length ? `<div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Número</th><th>Cliente</th><th>Data</th><th class="n">Carteira</th><th class="n">Êxito</th><th class="n">Fixos</th><th>Situação</th></tr></thead><tbody>${L.map(p => `<tr data-k="${p.id}"><td class="mono">${esc(p.numero)}</td><td>${esc(p.cliente)}</td><td>${dBR(p.data)}</td><td class="n">${brlC(+p.carteira)}</td><td class="n">${pc(+p.taxa)}</td><td class="n">${brl(+p.fixoTotal, 0)}</td><td><span class="kc-tag ${p.status === "aceita" ? "verde" : p.status === "recusada" ? "verm" : "azul"}">${esc((ST.find(s => s[0] === p.status) || ST[0])[1])}</span></td></tr>`).join("")}</tbody></table></div>` : `<p class="sub">Nenhuma proposta ainda.</p>`}</div>`;
    if ($("#kpp-n")) $("#kpp-n").onclick = () => nova();
    $("#kpp-tc").onclick = editarTermos;
    $$("[data-k]", host).forEach(r => r.onclick = () => editar(C.byId(r.dataset.k)));
  }
  function nova(o = {}){
    if (o.credorId || o.prospectId || o.opId) return editar(pre(o));
    sheet(`<div class="sheet-h"><div><div class="eyebrow">Nova proposta</div><h2>Para quem é a proposta?</h2></div></div><div class="sheet-b" style="display:flex;flex-direction:column;gap:10px">
      <div class="fld"><label for="kpn-c">Credor cadastrado (N1)</label><select id="kpn-c"><option value="">—</option>${C.credores().map(s => `<option value="${s.id}">${esc(s.nome)}</option>`).join("")}</select></div>
      <div class="fld"><label for="kpn-p">Prospect</label><select id="kpn-p"><option value="">—</option>${(S.prospects || []).filter(p => p.status !== "fora").map(p => `<option value="${p.id}">${esc(p.nome)}</option>`).join("")}</select></div>
      <div class="fld"><label for="kpn-o">Carteira já importada</label><select id="kpn-o"><option value="">—</option>${C.ops().map(x => `<option value="${x.id}">${esc(x.nome)}</option>`).join("")}</select></div>
      <div class="kc-row"><span class="kc-sp"></span><button type="button" class="btn ghost" id="kpn-b">Em branco</button><button type="button" class="btn primary" id="kpn-go">Continuar</button></div></div>`);
    $("#kpn-go").onclick = () => { const op = C.byId($("#kpn-o").value); editar(pre({credorId:$("#kpn-c").value || op?.credorId || "", prospectId:$("#kpn-p").value, opId:$("#kpn-o").value})); };
    $("#kpn-b").onclick = () => editar(pre({}));
  }
  function editar(p){
    const F = (k, l, v, o = "") => `<div class="fld ${o}"><label for="kpe-${k}">${l}</label><input id="kpe-${k}" ${typeof v === "number" ? 'inputmode="decimal"' : ""} value="${esc(typeof v === "number" ? fmt(v, Number.isInteger(v) ? 0 : 2) : v ?? "")}"></div>`;
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">${esc(p.numero)}</div><h2>Proposta · ${esc(p.cliente || "novo cliente")}</h2></div></div>
      <form class="sheet-b" id="kpe" novalidate style="display:flex;flex-direction:column;gap:12px"><div class="form">
        ${F("cl", "Cliente", p.cliente)}${F("cd", "CNPJ", p.clienteDoc)}${F("ct", "A/C (contato)", p.contato)}${F("ci", "Cidade", p.cidade)}
        ${F("ca", "Carteira (R$)", +p.carteira || 0)}${F("dv", "Nº de devedores", p.devedores || "")}${F("id", "Idade média (dias)", p.idade || "")}
        <div class="fld"><label for="kpe-pf">Perfil (faixa 4.2)</label><select id="kpe-pf">${C.P().faixas.map(([k, n, a, b]) => `<option value="${k}" ${p.perfil === k ? "selected" : ""}>${fmt(a, 0)}–${fmt(b, 0)}% · ${esc(n.slice(0, 60))}</option>`).join("")}</select></div>
        ${F("tx", "Taxa de êxito base (%)", +p.taxa)}${F("mt", "Meta inicial (R$)", +p.meta)}
        <div class="fld full"><label for="kpe-ju">Justificativa da faixa</label><input id="kpe-ju" value="${esc(p.justificativa || "")}"></div>
        ${F("vh", "Valor-hora (R$)", +p.valorHora)}${F("hd", "Horas de diagnóstico", +p.horasDiag)}${F("hm", "Horas de gestão por mês", +p.horasMes)}${F("me", "Meses de gestão", +p.meses)}
        ${F("jm", "Judicial: acompanhamento mensal por processo (R$)", +p.judMensal)}${F("rf", "RJ: fixo por habilitação (R$)", +p.rjFixo)}${F("cu", "Cauda (meses)", +p.cauda)}${F("va", "Validade (dias)", +p.validade)}
        <div class="fld full"><label for="kpe-es">Escada sobre a meta (uma faixa por linha: até % da meta ; adicional em p.p.) · última linha "acima"</label><textarea id="kpe-es" rows="3">${esc((p.escada || []).map(([l, a]) => `${l == null ? "acima" : fmt(l, 0)} ; ${fmt(+a, 1)}`).join("\n"))}</textarea></div>
        <div class="fld"><label class="check"><input type="checkbox" id="kpe-jd" ${p.judicial ? "checked" : ""}> Incluir fase judicial (condicional)</label></div><div class="fld"><label class="check"><input type="checkbox" id="kpe-cn" ${p.cenarios ? "checked" : ""}> Incluir cenários A, B e C</label></div><div class="fld"><label class="check"><input type="checkbox" id="kpe-rj" ${p.rj ? "checked" : ""}> Incluir recuperação judicial (opcional)</label></div>
        <div class="fld"><label for="kpe-st">Situação</label><select id="kpe-st">${ST.map(([k, l]) => `<option value="${k}" ${p.status === k ? "selected" : ""}>${l}</option>`).join("")}</select></div></div>
        <div id="kpe-sum" class="kc-kpis"></div><div id="kpe-al"></div>
        <div class="kc-row"><button type="button" class="btn ghost" data-x>Fechar</button><span class="kc-sp"></span><button type="button" class="btn" id="kpe-sv">Gravar</button>${p.id ? `<button type="button" class="btn" id="kpe-op">Criar carteira a partir da proposta</button>` : ""}<button type="button" class="btn" id="kpe-ac">Aceite on-line</button><button type="button" class="btn" id="kpe-pp">PowerPoint</button><button type="submit" class="btn gold">PDF</button></div></form>`);
    const ler = () => { const v = k => valor($("#kpe-" + k).value); return {...p, cliente:$("#kpe-cl").value.trim(), clienteDoc:$("#kpe-cd").value.trim(), contato:$("#kpe-ct").value.trim(), cidade:$("#kpe-ci").value.trim() || "São Paulo", carteira:v("ca") || 0, devedores:v("dv"), idade:v("id"), perfil:$("#kpe-pf").value, taxa:v("tx") || 0, meta:v("mt") || 0, justificativa:$("#kpe-ju").value.trim(),
      valorHora:v("vh") || 0, horasDiag:v("hd") || 0, horasMes:v("hm") || 0, meses:v("me") || 0, judMensal:v("jm") || 0, rjFixo:v("rf") || 0, cauda:v("cu") || 0, validade:v("va") || 15, judicial:$("#kpe-jd").checked, cenarios:$("#kpe-cn").checked, rj:$("#kpe-rj").checked, status:$("#kpe-st").value,
      escada:$("#kpe-es").value.split(/\n/).map(l => l.split(";")).filter(a => a.length === 2).map(([a, b]) => [/acima/i.test(a) ? null : valor(a), valor(b) || 0])}; };
    const sum = () => { const q = ler(), V = valores(q), fora = !C.dentroFaixa(q.taxa, q.perfil);
      $("#kpe-sum").innerHTML = `<div class="kc-kpi"><span>Fase 1</span><b>${brl(V.fixoDiag, 0)}</b></div><div class="kc-kpi"><span>Gestão (${q.meses} meses)</span><b>${brl(V.gestaoTot, 0)}</b></div><div class="kc-kpi"><span>Êxito na meta</span><b class="g">${brl(V.exitoMeta, 0)}</b></div><div class="kc-kpi"><span>Êxito em 120%</span><b class="g">${brl(V.exito120, 0)}</b></div>`;
      $("#kpe-al").innerHTML = fora ? `<div class="banner">Taxa fora da faixa de referência do perfil: depende de aprovação escrita do sócio responsável (política 4.3).</div>` : ""; };
    $$("#kpe input, #kpe select, #kpe textarea").forEach(i => i.addEventListener("input", sum)); sum();
    const grava = async () => { const q = ler(); if (!q.cliente){ toast("Informe o cliente"); return null; } const V = valores(q); const id = q.id || C.novoId("prop"); const body = {...q, tipo:"prop", fixoTotal:V.fixoTotal, ...(q.status === "aceita" && !p.aceitaEm ? {aceitaEm:nowISO()} : {}), ...(q.status === "aprovada" && p.status !== "aprovada" ? {aprovadaEm:nowISO(), aprovadaPor:Store.me?.email || ""} : {})}; delete body.id;
      if (q.id) await C.altera(id, body); else await C.grava(id, body); p = {...body, id}; return p; };
    $("#kpe-sv").onclick = async () => { if (await grava()) toast("Proposta gravada"); };
    const emite = async tipo => { const q = await grava(); if (!q) return; const nome = `Proposta_${q.numero}_${q.cliente}`;
      try{ if (tipo === "pdf") await C.baixaPdf(pdf(q), nome); else await rptSave(pptx(q), `KinseyCollections_${C.nomeArq(nome)}.pptx`, "application/vnd.openxmlformats-officedocument.presentationml.presentation");
        await C.altera(q.id, {emissoes:[...(C.byId(q.id)?.emissoes || []), {em:nowISO(), por:Store.me?.email || "", formato:tipo, minuta:minuta(q)}]}); }
      catch(x){ console.warn(x); toast("Não foi possível gerar o arquivo"); } };
    $("#kpe").onsubmit = e => { e.preventDefault(); emite("pdf"); };
    $("#kpe-pp").onclick = () => emite("pptx");
    $("#kpe-ac").onclick = async () => { if (minuta(ler())){ toast("A proposta precisa estar aprovada pelo gestor antes do aceite on-line"); return; } const q = await grava(); if (q && window.KT_PRECO) KT_PRECO.linkAceite(q); };
    $("#kpe-st").onchange = e => { if (["aprovada"].includes(e.target.value) && !C.souGestor()){ toast("Só o gestor da área aprova a proposta (política 2.1)"); e.target.value = p.status || "aprovacao"; } };
    if ($("#kpe-op")) $("#kpe-op").onclick = () => { const q = ler(); if (!q.credorId){ toast("Cadastre o cliente como credor (N1) antes de criar a carteira"); return; } close(); KT_CART.formOp({}, {nome:`${q.cliente} · carteira`, credorId:q.credorId, perfil:q.perfil, taxa:q.taxa, meta:q.meta, justificativa:q.justificativa, fixo:valores(q).fixoTotal, status:"ativa", propostaId:p.id, escada:q.escada}); };
  }
  function editarTermos(){
    const T = termos(), cfg = S.config?.col_proposta || {}, ok = C.ed() && C.souGestor(), txt = T.map(([s, L]) => `## ${s}\n${L.join("\n")}`).join("\n\n");
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">Propostas · ${esc(cfg.tcVersao || COL_TC_VERSAO)}</div><h2>Termos e Condições Gerais</h2></div></div>
      <div class="sheet-b" style="display:flex;flex-direction:column;gap:10px"><p class="sub">Texto do modelo Kinsey BR revisado pelo jurídico, com a Kinsey Collections como contratada. Cada seção começa com "## ". ${cfg.tcEm ? `Última revisão: ${dt(cfg.tcEm)} por ${esc(cfg.tcPor || "")}${cfg.tcJuridico ? ` · validada por ${esc(cfg.tcJuridico)}` : ""}.` : "Versão original do modelo."}</p>
        <textarea id="ktc-t" rows="22" style="width:100%;font-family:Arial,sans-serif;font-size:13px" ${ok ? "" : "readonly"}>${esc(txt)}</textarea>
        ${ok ? `<div class="form"><div class="fld"><label for="ktc-v">Versão</label><input id="ktc-v" value="${esc(cfg.tcVersao || "")}" placeholder="Ex.: Revisão jurídica de dezembro/2026"></div><div class="fld"><label for="ktc-j">Validado pelo jurídico (nome)</label><input id="ktc-j" value="${esc(cfg.tcJuridico || C.RT().nome || "")}"></div></div>
        <div class="kc-row"><button type="button" class="btn ghost" id="ktc-r">Voltar ao texto do modelo</button><span class="kc-sp"></span><button type="button" class="btn gold" id="ktc-s">Gravar nova versão</button></div>` : `<p class="sub">Só o gestor da área altera os termos.</p>`}</div>`);
    if (!ok) return;
    const grava = async tc => { await save(Store.set("config", "col_proposta", {...(S.config.col_proposta || {}), tc, tcVersao:$("#ktc-v").value.trim(), tcJuridico:$("#ktc-j").value.trim(), tcEm:nowISO(), tcPor:Store.me?.email || ""})); close(); toast("Termos gravados"); };
    $("#ktc-s").onclick = () => { const tc = []; $("#ktc-t").value.split(/\n/).forEach(l => { l = l.trim(); if (!l) return; if (l.startsWith("## ")) tc.push([l.slice(3), []]); else if (tc.length) tc[tc.length - 1][1].push(l); else tc.push(["Termos", [l]]); }); if (!tc.length){ toast("Texto vazio"); return; } grava(tc); };
    $("#ktc-r").onclick = () => grava(null);
  }
  C.aba("prospeccao", "propostas", "Propostas", render, 20);
  window.KT_PROP = {taxaEscada, escadaTxt, nova, editar, pdf, pptx, pre, valores, termos};
})();
