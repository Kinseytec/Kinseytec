/* ================= KINSEY COLLECTIONS · ROTEIROS DAS SDRs =================
   Modelos de e-mail de prospecção e mensagens rápidas de WhatsApp, cadência de contatos, pitch, perguntas de
   qualificação e respostas às objeções. Os mesmos textos alimentam a cartilha das SDRs (PDF).
   No sistema: Comercial · Roteiros SDR (consulta, cópia e ajuste dos modelos pelos administradores) e, na ficha do
   prospect, "E-mail de prospecção" e "WhatsApp", com os campos preenchidos e o contato registrado no histórico.
   Campos: {contato} {empresa} {segmento} {associacao} {sdr} {sdr_tel} {sdr_email}. */
window.KC_ROTEIROS = {
  publicos: {fidc:"FIDC, gestora, administradora ou securitizadora", empresa:"Empresa com carteira de recebíveis", associado:"Empresa associada a uma entidade setorial", associacao:"Associação ou sindicato (canal)", todos:"Qualquer público"},
  emails: [
    {id:"e-fidc", publico:"fidc", momento:"1º contato", assunto:"{empresa}: recuperação dos direitos creditórios vencidos",
     corpo:`Olá, {contato}, tudo bem?

Sou {sdr}, da Kinsey Collections, empresa do grupo Kinsey BR dedicada à recuperação de créditos de pessoa jurídica para FIDCs, securitizadoras e empresas com carteiras relevantes.

Atuamos como agente de cobrança dos direitos creditórios vencidos e não pagos: diagnóstico do lastro e da prescrição de cada título, cobrança extrajudicial com régua e acordos dentro das condições que o fundo autoriza e, quando necessário, medidas judiciais conduzidas por advogados. Os recebimentos caem na conta do fundo, e o gestor acompanha tudo em um sistema próprio, com relatórios por cedente e por sacado.

A remuneração combina honorários fixos enxutos de diagnóstico e gestão com uma taxa de êxito sobre o que for efetivamente recuperado.

Faz sentido conversarmos 20 minutos para entender o perfil dos créditos vencidos da {empresa}? Qual o melhor horário para você nesta semana?

Atenciosamente,
{sdr}
Kinsey Collections · Recuperação de Créditos / Direitos Creditórios
{sdr_tel} · {sdr_email}

Se preferir não receber nossos contatos, é só responder este e-mail.`},
    {id:"e-empresa", publico:"empresa", momento:"1º contato", assunto:"Contas a receber vencidas da {empresa}",
     corpo:`Olá, {contato}, tudo bem?

Sou {sdr}, da Kinsey Collections, do grupo Kinsey BR. Ajudamos empresas de {segmento} a transformar contas a receber vencidas de outras empresas em caixa, sem desgastar a relação comercial com os clientes que ainda compram.

Funciona em três passos: diagnóstico da carteira (lastro, prescrição e situação de cada devedor), cobrança extrajudicial com negociação de acordos dentro das condições que vocês aprovam e, se necessário, medidas judiciais conduzidas por advogados. Vocês acompanham cada valor recuperado em um sistema com relatórios mensais.

Cada mês parado pesa: duplicatas prescrevem em 3 anos e contratos em 5. Posso apresentar em 20 minutos como seria com a carteira da {empresa}? Qual o melhor horário para você?

Atenciosamente,
{sdr}
Kinsey Collections · Recuperação de Créditos / Direitos Creditórios
{sdr_tel} · {sdr_email}

Se preferir não receber nossos contatos, é só responder este e-mail.`},
    {id:"e-associado", publico:"associado", momento:"1º contato", assunto:"Para associados da {associacao}: recebíveis vencidos",
     corpo:`Olá, {contato}, tudo bem?

Sou {sdr}, da Kinsey Collections, do grupo Kinsey BR. Trabalhamos com empresas associadas a entidades como a {associacao}, que vendem a prazo para outras empresas e acumulam títulos vencidos, como faturamentos após consumo, medições e entregas contestadas.

Fazemos o diagnóstico da carteira, a cobrança extrajudicial e a negociação de acordos dentro das condições que a {empresa} aprova, com medidas judiciais conduzidas por advogados quando necessário. Tudo fica registrado em um sistema com os valores recuperados e os relatórios mensais.

Posso mostrar em 20 minutos como funcionaria na {empresa}? Qual o melhor horário para você?

Atenciosamente,
{sdr}
Kinsey Collections · Recuperação de Créditos / Direitos Creditórios
{sdr_tel} · {sdr_email}

Se preferir não receber nossos contatos, é só responder este e-mail.`},
    {id:"e-associacao", publico:"associacao", momento:"Apresentação institucional", assunto:"Conteúdo sobre inadimplência entre empresas para os associados da {empresa}",
     corpo:`Olá, {contato}, tudo bem?

Sou {sdr}, da Kinsey Collections, do grupo Kinsey BR, especializada na recuperação de créditos entre empresas.

Gostaríamos de oferecer aos associados da {empresa} um conteúdo prático sobre contas a receber vencidas: como evitar a prescrição dos títulos (3 anos para duplicatas, 5 para contratos), o que levantar antes de cobrar e como negociar sem perder o cliente. Pode ser um encontro on-line de 40 minutos ou um material para o informativo da entidade, sem custo para a associação.

Podemos conversar 15 minutos para ver o formato que faz mais sentido para vocês?

Atenciosamente,
{sdr}
Kinsey Collections · Recuperação de Créditos / Direitos Creditórios
{sdr_tel} · {sdr_email}`},
    {id:"e-follow1", publico:"todos", momento:"Retorno (4 dias depois)", assunto:"Re: créditos vencidos da {empresa}",
     corpo:`Olá, {contato},

Retomo minha mensagem de alguns dias atrás. Uma forma simples de começar: se você me enviar uma planilha com os títulos vencidos (devedor, CNPJ, valor e vencimento), devolvo em até dois dias úteis uma leitura da carteira, com o que é recuperável, o que está perto de prescrever e uma estimativa de taxa. Sem compromisso.

Pode ser?

{sdr} · Kinsey Collections
{sdr_tel}`},
    {id:"e-follow2", publico:"todos", momento:"Último contato (14 dias depois)", assunto:"Encerro por aqui, {contato}",
     corpo:`Olá, {contato},

Como não tive retorno, imagino que recuperar créditos vencidos não seja prioridade agora, e encerro meus contatos por aqui.

Se a situação mudar, por exemplo um cliente importante atrasando ou títulos perto de completar 3 anos, é só responder este e-mail que retomamos de onde paramos.

Obrigado pela atenção,
{sdr} · Kinsey Collections`},
    {id:"e-pos", publico:"todos", momento:"Depois da reunião", assunto:"Próximos passos · Kinsey Collections e {empresa}",
     corpo:`Olá, {contato},

Obrigado pela conversa de hoje. Como combinamos, os próximos passos são:

1. Vocês enviam a planilha dos títulos vencidos (devedor, CNPJ, valor, vencimento e documento: duplicata, nota fiscal ou contrato).
2. Em até dois dias úteis enviamos a proposta, com a taxa de êxito pela faixa da carteira, a meta e os cenários de recebimento.
3. Com a proposta aprovada, o aceite é feito on-line, e o diagnóstico começa no mesmo dia.

Fico à disposição para qualquer dúvida.

{sdr} · Kinsey Collections
{sdr_tel} · {sdr_email}`}
  ],
  whats: [
    {id:"w-apos", publico:"todos", momento:"Depois do e-mail", texto:"Olá, {contato}! Aqui é {sdr}, da Kinsey Collections. Te enviei um e-mail sobre a recuperação dos créditos vencidos da {empresa}. Posso te ligar 10 minutos hoje ou amanhã?"},
    {id:"w-fidc", publico:"fidc", momento:"1º contato", texto:"Olá, {contato}! Sou {sdr}, da Kinsey Collections (grupo Kinsey BR). Atuamos como agente de cobrança de FIDCs e securitizadoras: diagnóstico, cobrança extrajudicial e acordos, com relatório por cedente e sacado e recebimento direto na conta do fundo. Faz sentido uma conversa rápida esta semana?"},
    {id:"w-empresa", publico:"empresa", momento:"1º contato", texto:"Olá, {contato}! Sou {sdr}, da Kinsey Collections (grupo Kinsey BR). Ajudamos empresas de {segmento} a recuperar contas a receber vencidas de outras empresas, com remuneração principalmente por êxito. Posso te explicar em 10 minutos?"},
    {id:"w-associado", publico:"associado", momento:"1º contato", texto:"Olá, {contato}! Sou {sdr}, da Kinsey Collections. Trabalhamos com empresas associadas à {associacao} na recuperação de títulos vencidos de outras empresas. Posso te mostrar em 10 minutos como funciona para a {empresa}?"},
    {id:"w-reuniao", publico:"todos", momento:"Confirmar reunião", texto:"Combinado, {contato}! Reunião confirmada para [data] às [hora]; te envio o convite por e-mail. Se puder, separe a planilha dos títulos vencidos (devedor, CNPJ, valor e vencimento): com ela já levo a precificação."},
    {id:"w-planilha", publico:"todos", momento:"Lembrete da planilha", texto:"Oi, {contato}, tudo bem? Conseguiu separar a planilha dos títulos vencidos? Com ela devolvo em até dois dias úteis a leitura da carteira e a proposta."},
    {id:"w-follow", publico:"todos", momento:"Retorno", texto:"Oi, {contato}! Passando para saber se viu minha mensagem sobre os créditos vencidos da {empresa}. Lembrando que duplicatas prescrevem em 3 anos: quanto antes o diagnóstico, mais se recupera. Podemos falar amanhã?"},
    {id:"w-fim", publico:"todos", momento:"Encerramento", texto:"{contato}, encerro meus contatos por aqui para não incomodar. Se precisar recuperar algum crédito vencido, é só me chamar neste número. Obrigado!"}
  ],
  /* cadência: [dia, canal, ação] */
  cadencia: [
    ["Dia 1", "E-mail", "1º contato pelo modelo do público (FIDC, empresa, associado ou associação)"],
    ["Dia 2", "WhatsApp", "\"Depois do e-mail\": pedir 10 minutos de ligação"],
    ["Dia 3", "Ligação", "Pitch de 30 segundos e perguntas de qualificação; marcar a reunião"],
    ["Dia 5", "E-mail", "Retorno: oferecer a leitura gratuita da planilha de títulos vencidos"],
    ["Dia 8", "WhatsApp", "Retorno curto lembrando a prescrição"],
    ["Dia 10", "Ligação", "Segunda tentativa; deixar recado com o nome e o assunto"],
    ["Dia 15", "E-mail e WhatsApp", "Encerramento educado; o prospect volta para a lista em 90 dias"]
  ],
  pitch: "A Kinsey Collections, do grupo Kinsey BR, recupera créditos vencidos entre empresas para FIDCs, securitizadoras e empresas com carteiras relevantes. Fazemos o diagnóstico de cada título, a cobrança extrajudicial e os acordos dentro das condições que o credor aprova e, se preciso, as medidas judiciais com advogados. O credor acompanha cada valor em um sistema próprio e paga, principalmente, sobre o que for recuperado.",
  perguntas: [
    "Qual o volume aproximado de contas a receber vencidas hoje? (filtro: pessoa jurídica a partir de R$ 500 mil; pessoa física só a partir de R$ 1 milhão)",
    "Os devedores são empresas ou pessoas físicas? Quantos são, mais ou menos?",
    "Há quanto tempo estão vencidos? Algum perto de 3 anos (duplicatas) ou 5 anos (contratos)?",
    "Os títulos têm lastro: nota fiscal, comprovante de entrega, contrato ou duplicata aceita?",
    "Quem cobra hoje: equipe interna, escritório ou ninguém? O que já foi tentado?",
    "Algum devedor em recuperação judicial ou com protestos?",
    "Para FIDC: o regulamento prevê a contratação de agente de cobrança? Quem decide é o gestor?",
    "Quem participa da decisão e qual o prazo para começar?"
  ],
  objecoes: [
    ["\"Já temos cobrança interna.\"", "Ótimo, nós complementamos: assumimos a carteira que a equipe interna não conseguiu recuperar, normalmente a mais antiga, e a remuneração é principalmente por êxito. A equipe fica livre para o que vence agora."],
    ["\"Já temos um escritório de advocacia.\"", "Somos complementares: cuidamos do diagnóstico, da gestão da cobrança e dos acordos extrajudiciais, com sistema e relatórios. Os atos judiciais são sempre de advogados, e podemos trabalhar junto com o escritório de vocês."],
    ["\"Não quero desgastar o relacionamento com o cliente.\"", "A régua é ética e as condições de acordo são aprovadas por vocês antes de qualquer proposta ao devedor. Para clientes que ainda compram, começamos pelo contato amigável."],
    ["\"Quanto custa?\"", "Há honorários fixos enxutos de diagnóstico e gestão e uma taxa de êxito entre 5% e 30%, conforme o perfil da carteira, sobre o que for efetivamente recuperado. A proposta sai depois da leitura da planilha, com a faixa justificada."],
    ["\"São créditos muito antigos.\"", "O diagnóstico verifica a prescrição e os caminhos possíveis de cada título. Carteiras antigas entram na faixa de maior êxito justamente pelo esforço maior."],
    ["\"Me manda um material.\"", "Mando, sim. E, para o material fazer sentido, que tal 15 minutos na quinta ou na sexta para eu entender a carteira de vocês? (envie a apresentação e já proponha o horário)"],
    ["\"O FIDC já tem custodiante e administrador.\"", "Eles fazem a cobrança ordinária e a guarda do lastro. O agente de cobrança cuida dos vencidos e não pagos e é contratado pelo gestor, como prevê a Resolução CVM 175, sempre conforme o regulamento do fundo."],
    ["\"Agora não é prioridade.\"", "Entendo. Posso só deixar uma leitura gratuita da carteira? Se houver títulos perto de prescrever, vale saber agora. Se não, retomo daqui a três meses."]
  ],
  regras: [
    "Prospecção só com empresas, fundos e entidades (B2B). Pessoa física só como credora de valores a partir de R$ 1 milhão.",
    "A SDR fala com credores, nunca com devedores: a cobrança é feita pela equipe da carteira, com a régua do sistema.",
    "Não prometer resultado, percentual de recuperação ou prazo. A proposta define taxa e meta depois do diagnóstico.",
    "Não oferecer serviços de advocacia nem falar em honorários advocatícios: atos privativos de advogado são feitos por advogados, com procuração do cliente (Código de Ética da OAB, arts. 39 a 47).",
    "Associações e sindicatos são canais institucionais: oferecer conteúdo e apresentação aos associados, sem divisão de honorários nem pagamento por indicação.",
    "LGPD: contatos profissionais, com o motivo do contato claro e a opção de não receber mais mensagens; quem pedir para sair é marcado como Descartado.",
    "Listas de prospects são de uso restrito: não exportar nem compartilhar fora do sistema.",
    "WhatsApp só em horário comercial, uma mensagem por vez, sem áudio no primeiro contato."
  ]
};

if (window.KT_COL) (() => {
  const C = KT_COL, R = window.KC_ROTEIROS, {nrm} = C;
  const ajustes = () => S.config?.col_roteiros || {};
  const modelo = (tipo, id) => { const base = (tipo === "email" ? R.emails : R.whats).find(m => m.id === id); return base ? {...base, ...(ajustes()[id] || {})} : null; };
  const lista = tipo => (tipo === "email" ? R.emails : R.whats).map(m => modelo(tipo, m.id));
  const telFmt = t => { const d = String(t || "").replace(/\D/g, ""); return d.length >= 10 && d.length <= 11 ? "55" + d : d.length >= 12 ? d : ""; };
  const publicoDe = p => p.associacao ? "associado" : /FIDC|Gestora|Administradora|Securitiz/i.test(p.tipo || "") ? "fidc" : /Associa|sindicato/i.test(p.tipo || "") ? "associacao" : "empresa";
  const eu = () => { const e = (Store.me?.email || "").toLowerCase(), q = C.equipe().find(x => (x.email || "").toLowerCase() === e); return {nome:q?.nome || Store.me?.name || (e ? e.split("@")[0] : "Equipe Kinsey Collections"), tel:q?.whats || q?.fone || "", email:e}; };
  const campos = p => { const m = eu(), c = String(p.contato || "").split(/[,(\-–·/]/)[0].trim(), n = c.split(/\s+/)[0] || "", cargo = /^(cfo|ceo|coo|cto|head|diretor|diretora|gerente|gestor|gestora|coordenador|coordenadora|analista|supervisor|supervisora|s[oó]cio|s[oó]cia|presidente|vice|controller|tesoureiro|tesoureira|respons[aá]vel|departamento|setor|financeiro|jur[ií]dico|cr[eé]dito|cobran[cç]a|contas)$/i.test(n); return {contato:cargo ? "" : n, empresa:p.nome || "", segmento:p.segmento ? p.segmento.toLowerCase() : "", associacao:p.associacao || "", sdr:m.nome, sdr_tel:m.tel, sdr_email:m.email}; };
  const RESERVA = {empresa:"sua empresa", segmento:"diversos setores", associacao:"sua associação setorial"};
  /* troca os campos: sem nome do contato, a saudação fica neutra; telefone ou e-mail da SDR em branco somem da assinatura */
  function preenche(t, v){
    let s = String(t || "");
    if (!v.contato) s = s.replace(/,\s*\{contato\}(?=[,!?.:]|$)/gm, "").replace(/^\{contato\},\s*(.)/gm, (_, c) => c.toUpperCase());
    return s.split("\n").map(l => { const assin = /\{sdr_(tel|email)\}/.test(l);
      const x = l.replace(/\{(\w+)\}/g, (_, k) => v[k] || RESERVA[k] || "");
      return assin ? x.split(" · ").map(p => p.trim()).filter(Boolean).join(" · ") : x; }).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }

  /* ---------------- envio a partir da ficha do prospect ---------------- */
  function enviar(p, tipo){
    const L = lista(tipo), pub = publicoDe(p), ini = L.find(m => m.publico === pub && /1º/.test(m.momento)) || L[0], v = campos(p), tel = telFmt(p.fone);
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">${tipo === "email" ? "E-mail de prospecção" : "WhatsApp"} · ${esc(p.nome || "")}</div><h2>${tipo === "email" ? esc(p.email || "Sem e-mail cadastrado") : esc(p.fone || "Sem telefone cadastrado")}</h2></div></div>
      <div class="sheet-b" style="display:flex;flex-direction:column;gap:10px">
        <div class="fld"><label for="krt-m">Modelo</label><select id="krt-m">${L.map(m => `<option value="${m.id}" ${m.id === ini.id ? "selected" : ""}>${esc(m.momento)} · ${esc(R.publicos[m.publico] || "")}</option>`).join("")}</select></div>
        ${tipo === "email" ? `<div class="fld"><label for="krt-a">Assunto</label><input id="krt-a"></div>` : ""}
        <div class="fld"><label for="krt-t">Mensagem (revise antes de enviar)</label><textarea id="krt-t" rows="${tipo === "email" ? 16 : 6}"></textarea></div>
        <p class="sub" style="font-size:12px;margin:0">Dados da ficha: contato ${esc(v.contato || "não informado")} · segmento ${esc(v.segmento || "não informado")}${pub === "associado" ? ` · associação ${esc(v.associacao)}` : ""}. Complete [data] e [hora] quando aparecerem.</p>
        <div class="kc-row">${tipo === "email" ? `<button type="button" class="btn gold" id="krt-go">Abrir no e-mail</button>` : `<button type="button" class="btn gold" id="krt-go" ${tel ? "" : "disabled"}>Abrir no WhatsApp</button>`}<button type="button" class="btn" id="krt-c">Copiar</button><span class="kc-sp"></span><button type="button" class="btn ghost" id="krt-x">Fechar</button></div>
        ${tipo === "whats" && !tel ? `<p class="sub" style="font-size:12px;margin:0">Informe o telefone na ficha para abrir direto no WhatsApp; enquanto isso, copie a mensagem.</p>` : ""}</div>`);
    const carrega = () => { const m = modelo(tipo, $("#krt-m").value); if ($("#krt-a")) $("#krt-a").value = preenche(m.assunto, v); $("#krt-t").value = preenche(tipo === "email" ? m.corpo : m.texto, v); };
    carrega(); $("#krt-m").onchange = carrega;
    const registra = async () => { const c = {em:nowISO(), canal:tipo === "email" ? "e-mail" : "WhatsApp", modelo:$("#krt-m").selectedOptions[0].textContent, por:Store.me?.email || ""};
      await save(Store.update("prospects", p.id, {contatos:[...(p.contatos || []), c], ultimoContato:c.em, status:(!p.status || p.status === "novo") ? "contato" : p.status})); };
    $("#krt-c").onclick = async () => { C.copia(($("#krt-a") ? $("#krt-a").value + "\n\n" : "") + $("#krt-t").value); await registra(); };
    $("#krt-x").onclick = () => close();
    $("#krt-go").onclick = async () => { const t = $("#krt-t").value, a = document.createElement("a");
      if (tipo === "email"){ a.href = `mailto:${encodeURIComponent(p.email || "")}?subject=${encodeURIComponent($("#krt-a").value)}&body=${encodeURIComponent(t.slice(0, 1800))}`; }
      else { if (!tel) return; a.href = `https://wa.me/${tel}?text=${encodeURIComponent(t)}`; a.target = "_blank"; a.rel = "noopener"; }
      a.click(); await registra(); close(); toast("Contato registrado na ficha"); };
  }

  /* ---------------- tela Comercial · Roteiros SDR ---------------- */
  function tela(host){
    const adm = C.ed() && C.souSocio(), q = nrm(S.kcRtq || ""), pf = S.kcRtp || "", ok = m => (!pf || m.publico === pf || m.publico === "todos") && (!q || nrm([m.momento, m.assunto, m.corpo, m.texto].join(" ")).includes(q));
    const E = lista("email").filter(ok), W = lista("whats").filter(ok), edit = id => ajustes()[id] ? `<span class="kc-tag">ajustado</span>` : "";
    host.innerHTML = `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="head" style="margin:0"><div><div class="eyebrow">Comercial · pré-vendas</div><h3>Roteiros das SDRs</h3><p class="sub" style="margin:2px 0 0">Modelos de e-mail e WhatsApp, cadência, pitch, perguntas e objeções. Para enviar a um prospect, abra a ficha dele em Prospecção e toque em <b>E-mail de prospecção</b> ou <b>WhatsApp</b>: os campos vêm preenchidos e o contato fica registrado.</p></div></div>
        <div class="kc-row"><input id="krt-q" placeholder="Buscar nos modelos" value="${esc(S.kcRtq || "")}" style="flex:1;min-width:180px"><select id="krt-p"><option value="">Todos os públicos</option>${Object.entries(R.publicos).filter(([k]) => k !== "todos").map(([k, l]) => `<option value="${k}" ${pf === k ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></div></div>
      <div class="card" style="display:flex;flex-direction:column;gap:8px"><div class="eyebrow">Pitch de 30 segundos</div><p style="margin:0">${esc(R.pitch)}</p></div>
      <div class="card" style="display:flex;flex-direction:column;gap:8px"><div class="eyebrow">Cadência de 15 dias</div><div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Quando</th><th>Canal</th><th>O que fazer</th></tr></thead><tbody>${R.cadencia.map(([d, c, a]) => `<tr><td><b>${esc(d)}</b></td><td>${esc(c)}</td><td>${esc(a)}</td></tr>`).join("")}</tbody></table></div></div>
      <div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="eyebrow">E-mails de prospecção (${E.length})</div>${E.map(m => `<div style="border-top:1px solid var(--line);padding-top:10px"><div class="kc-row"><b>${esc(m.momento)}</b><span class="kc-tag azul">${esc(R.publicos[m.publico])}</span>${edit(m.id)}<span class="kc-sp"></span><button type="button" class="btn ghost" data-cp="email:${m.id}">Copiar</button>${adm ? `<button type="button" class="btn ghost" data-ed="email:${m.id}">Ajustar</button>` : ""}</div><p style="margin:6px 0 4px;font-size:13px"><b>Assunto:</b> ${esc(m.assunto)}</p><div class="kc-pre" style="max-height:220px">${esc(m.corpo)}</div></div>`).join("") || `<p class="sub">Nenhum modelo nesta busca.</p>`}</div>
      <div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="eyebrow">WhatsApp: mensagens rápidas (${W.length})</div>${W.map(m => `<div style="border-top:1px solid var(--line);padding-top:10px"><div class="kc-row"><b>${esc(m.momento)}</b><span class="kc-tag azul">${esc(R.publicos[m.publico])}</span>${edit(m.id)}<span class="kc-sp"></span><button type="button" class="btn ghost" data-cp="whats:${m.id}">Copiar</button>${adm ? `<button type="button" class="btn ghost" data-ed="whats:${m.id}">Ajustar</button>` : ""}</div><div class="kc-pre" style="margin-top:6px">${esc(m.texto)}</div></div>`).join("") || `<p class="sub">Nenhum modelo nesta busca.</p>`}</div>
      <div class="card" style="display:flex;flex-direction:column;gap:8px"><div class="eyebrow">Perguntas de qualificação</div><ol style="margin:0 0 0 18px;padding:0;font-size:13.5px">${R.perguntas.map(x => `<li style="margin:3px 0">${esc(x)}</li>`).join("")}</ol></div>
      <div class="card" style="display:flex;flex-direction:column;gap:8px"><div class="eyebrow">Objeções e respostas</div><div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>O prospect diz</th><th>A SDR responde</th></tr></thead><tbody>${R.objecoes.map(([o, r]) => `<tr><td><b>${esc(o)}</b></td><td style="font-size:13px">${esc(r)}</td></tr>`).join("")}</tbody></table></div></div>
      <div class="card" style="display:flex;flex-direction:column;gap:8px"><div class="eyebrow">Regras da prospecção</div><ul style="margin:0 0 0 18px;padding:0;font-size:13.5px">${R.regras.map(x => `<li style="margin:3px 0">${esc(x)}</li>`).join("")}</ul></div>`;
    $("#krt-q").oninput = e => { S.kcRtq = e.target.value; clearTimeout(e.target._t); e.target._t = setTimeout(() => { tela(host); const n = $("#krt-q"); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 300); };
    $("#krt-p").onchange = e => { S.kcRtp = e.target.value; tela(host); };
    $$("[data-cp]", host).forEach(b => b.onclick = () => { const [t, id] = b.dataset.cp.split(":"), m = modelo(t, id); C.copia(t === "email" ? `Assunto: ${m.assunto}\n\n${m.corpo}` : m.texto); });
    $$("[data-ed]", host).forEach(b => b.onclick = () => { const [t, id] = b.dataset.ed.split(":"); ajustar(t, id, () => tela(host)); });
  }
  function ajustar(tipo, id, depois){
    const m = modelo(tipo, id);
    const close = sheet(`<div class="sheet-h"><div><div class="eyebrow">Ajustar modelo · ${esc(R.publicos[m.publico])}</div><h2>${esc(m.momento)}</h2></div></div>
      <form class="sheet-b" id="kra" style="display:flex;flex-direction:column;gap:10px">${tipo === "email" ? `<div class="fld"><label for="kra-a">Assunto</label><input id="kra-a" value="${esc(m.assunto)}"></div>` : ""}
        <div class="fld"><label for="kra-t">Texto</label><textarea id="kra-t" rows="${tipo === "email" ? 18 : 6}">${esc(tipo === "email" ? m.corpo : m.texto)}</textarea></div>
        <p class="sub" style="font-size:12px;margin:0">Campos disponíveis: {contato} {empresa} {segmento} {associacao} {sdr} {sdr_tel} {sdr_email}.</p>
        <div class="kc-row"><button type="button" class="btn ghost" id="kra-r">Voltar ao texto original</button><span class="kc-sp"></span><button type="submit" class="btn primary">Gravar</button></div></form>`);
    const grava = async o => { const a = {...ajustes()}; if (o) a[id] = o; else delete a[id]; await save(Store.set("config", "col_roteiros", a)); close(); toast(o ? "Modelo ajustado" : "Texto original restaurado"); depois && depois(); };
    $("#kra").onsubmit = ev => { ev.preventDefault(); grava(tipo === "email" ? {assunto:$("#kra-a").value, corpo:$("#kra-t").value, por:Store.me?.email || "", em:nowISO()} : {texto:$("#kra-t").value, por:Store.me?.email || "", em:nowISO()}); };
    $("#kra-r").onclick = () => grava(null);
  }
  C.aba("prospeccao", "roteiros", "Roteiros SDR", tela, 11);
  window.KC_ROT = {enviar, preenche, campos};
})();
