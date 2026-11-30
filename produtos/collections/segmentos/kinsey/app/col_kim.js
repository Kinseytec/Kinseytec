/* ================= KINSEY COLLECTIONS · KIM, ASSISTENTE DO SISTEMA =================
   Botão fixo no canto inferior direito com a foto da Kim. Abre a conversa de ajuda: a Kim entende a pergunta pela base
   de conhecimento do sistema (passo a passo da recuperação de créditos, política, cobrança, propostas, finanças) e
   responde com o caminho e um botão que leva direto à tela certa. Atalhos com o passo a passo. O administrador troca a
   foto da Kim (gravada em config.col_kim). */
if (window.KT_COL) (() => {
  const C = KT_COL;
  const FOTO_PADRAO = `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#F2B705"/><circle cx="32" cy="25" r="11" fill="#011F4B"/><path d="M12 56c3-11 11-16 20-16s17 5 20 16" fill="#011F4B"/><text x="32" y="29" font-family="Arial" font-size="9" font-weight="700" fill="#F2B705" text-anchor="middle">Kim</text></svg>')}`;
  const foto = () => S.config?.col_kim?.foto || (window.KC_MARCA?.kim ? "data:image/jpeg;base64," + KC_MARCA.kim.b64 : FOTO_PADRAO);
  /* base de conhecimento: [palavras-chave, resposta, [área, aba] para o botão] */
  const KB = [
    ["passo a passo começar inicio por onde comecar fluxo etapas como usar", "O caminho no sistema:\n1. Comercial: prospecção (listas importadas pelos administradores), pré-cadastro e proposta.\n2. Cadastro: credor (cliente) e equipe.\n3. Documentos: contratos, notas, duplicatas e comprovantes.\n4. Recuperação · Carteiras: crie a carteira e importe os títulos.\n5. Análise: contratos, processos e cálculos.\n6. Questionamentos e Comunicações: e-mails, notificações e acordos.\n7. Financeiro: cobranças por Pix ou boleto, baixa e repasse ao credor.", ["cadastro", "credores"]],
    ["cadastrar credor cliente nova empresa cnpj receita", "Em Cadastro · Credores toque em \"Nova empresa\". Digite o CNPJ: o sistema consulta a Receita e preenche razão social, cidade e UF. Os devedores entram sozinhos quando você importa os títulos da carteira.", ["cadastro", "credores"]],
    ["devedor devedores cadastrar listar", "Os devedores ficam em Cadastro · Devedores, com títulos, saldo, o filtro de R$ 500 mil e o sinal de recuperação judicial. Toque no devedor para abrir o dossiê na aba Cobrança.", ["cadastro", "devedores"]],
    ["importar documentos documento anexar lastro nota duplicata comprovante", "Em Documentos toque em \"Importar vários documentos\" ou em \"Incluir documento\". Ligue cada arquivo ao credor ou ao devedor. Para ler cláusulas, use Recuperação · Contratos.", ["evidencias", null]],
    ["importar titulos planilha carteira nova carteira", "Em Recuperação · Carteiras crie a carteira (credor, faixa da taxa de êxito, justificativa e meta inicial). Depois, na ficha da carteira, toque em \"Importar títulos\": devedor, CNPJ/CPF, documento, vencimento e valor. O sistema aplica o filtro (PJ a partir de R$ 500 mil; PF só a partir de R$ 1 milhão).", ["carteiras", "carteiras"]],
    ["contrato contratos analisar clausula multa juros execucao monitoria prescricao", "Em Recuperação · Contratos importe o PDF ou Word do contrato. O sistema extrai multa, juros, índice, garantias, testemunhas e cessão, indica a via (execução, monitória, cobrança ou habilitação na RJ), a prescrição, e leva os parâmetros para o cálculo.", ["carteiras", "contratos"]],
    ["processo processos datajud cnj importar processos judicial", "Em Recuperação · Processos importe a consulta processual ou digite o número CNJ para consultar no DataJud. Também dá para importar vários números de uma vez. A leitura mostra fase, prazos, o que falta e os e-mails à advogada e ao credor.", ["carteiras", "processos"]],
    ["calculo calcular atualizar debito correcao juros multa indice ipca selic excel planilha", "Em Recuperação · Cálculos escolha o título (ou faça um cálculo avulso): correção (IPCA, INPC, IGP-M, Tabela do TJSP…), juros contratuais ou legais, multa, honorários e pagamentos parciais. Sai a memória de cálculo e a planilha Excel com o modelo editável.", ["carteiras", "calculos"]],
    ["email e-mail notificacao extrajudicial acordo confissao enviar cobranca mensagem", "Abra o título e toque em \"Gerar e-mail ou notificação\", ou use Recuperação · Comunicações. O texto sai com os valores atualizados e a assinatura da Kinsey Collections. Notificação, termo de acordo e encaminhamento judicial passam pela aprovação da responsável técnica.", ["carteiras", "comunicacoes"]],
    ["aprovacao aprovar controle responsavel tecnica devolver", "O controle de envios fica em Recuperação · Comunicações (notificações, acordos e encaminhamentos) e em Questionamentos. A responsável técnica aprova ou devolve; depois o analista registra o envio.", ["carteiras", "comunicacoes"]],
    ["questionamento questionario perguntas base enviar perguntas", "Em Recuperação · Questionamentos monte o questionamento com as perguntas da base (credor, devedor, advogada ou FIDC) e o prazo. Ao devedor e à advogada, passa pela aprovação. Depois registre as respostas.", ["carteiras", "questionamentos"]],
    ["pix boleto cobranca gerar gero gera emitir cobrancas parcela acordo pagamento pagar btg c6 qr copia cola", "Abra o título e toque em \"Gerar cobranças\": valor do acordo, entrada, parcelas, vencimento e conta (BTG ou C6). Cada parcela sai com Pix copia e cola; o boleto vem do internet banking (ou da API do banco, quando liberada).", ["remuneracao", "cobrancas"]],
    ["extrato conciliacao baixa baixar pagamento ofx", "Em Financeiro · Cobranças e repasses · Conciliação importe o extrato (OFX ou CSV) do BTG ou do C6. O sistema encontra cada parcela pelo código do Pix ou por valor e data, e baixa.", ["remuneracao", "cobrancas"]],
    ["repasse repassar credor comissao reter", "Quando o devedor paga na conta da Kinsey, o sistema calcula: valor pago − êxito − despesas = repasse ao credor, com prazo e demonstrativo. Se pagou direto ao credor, aparece \"faturar êxito\". Credor FIDC recebe sempre na conta do fundo.", ["remuneracao", "cobrancas"]],
    ["proposta propostas pdf powerpoint emitir pre-cadastro minuta", "Em Comercial · Propostas, crie a proposta a partir do credor, do prospect ou da carteira (já vem pré-preenchida). O gestor aprova a minuta e você emite em PDF ou PowerPoint, no modelo Kinsey, com a escada de êxito e os termos e condições.", ["prospeccao", "propostas"]],
    ["termos condicoes juridico clausulas contrato padrao", "Os Termos e Condições Gerais (modelo Kinsey revisado pelo jurídico) ficam em Comercial · Propostas · \"Termos e condições\". Só o gestor altera, registrando a versão e a validação.", ["prospeccao", "propostas"]],
    ["prospeccao prospect prospects lista importar fidc cvm indicacoes associacoes", "Em Comercial · Prospecção importe listas e faça o pré-cadastro. Em Indicações, o sistema traz da CVM os FIDCs com mais créditos vencidos e as gestoras; e as associações setoriais como canais.", ["prospeccao", "prospects"]],
    ["mercado inadimplencia concorrentes noticias recuperacao judicial", "Em Comercial · Mercado: inadimplência de empresas (Banco Central), notícias de recuperações judiciais e falências, concorrentes e as fontes de dados automáticas.", ["prospeccao", "mercado"]],
    ["fluxo caixa previsao projecao recebimentos futuro", "Em Financeiro · Fluxo de caixa: as recuperações em andamento viram projeção de 24 meses (êxito, fixos, tributos, rateio e custos), em três cenários.", ["remuneracao", "fluxo"]],
    ["viabilidade vpl tir payback equilibrio economica", "Em Financeiro · Viabilidade: carteira atual + novas carteiras, com VPL, TIR, payback, ponto de equilíbrio e margem.", ["remuneracao", "viabilidade"]],
    ["rateio remuneracao apuracao fundo premio comissao equipe 75 25 politica", "Em Financeiro · Apuração: base líquida (16% de tributos), 75% Kinsey e 25% área jurídica (10 p.p. responsável técnica, 5 p.p. profissional, 10 p.p. Fundo), prêmio por superação da meta e data de pagamento. O Fundo da área tem tela própria.", ["remuneracao", "apuracao"]],
    ["faixa taxa exito perfil carteira percentual 5 30", "Faixas da política: 5% a 10% (recente, documentação completa); 10% a 15% (vencido com documentação); 15% a 22% (difícil negociação); 22% a 30% (antigo, lastro incompleto, devedor resistente). Fora da faixa, só com aprovação escrita do sócio.", ["carteiras", "carteiras"]],
    ["filtro pessoa fisica pf pj valor minimo 500 mil 1 milhao", "A Kinsey Collections atua em pessoa jurídica a partir de R$ 500 mil por devedor; pessoa física só a partir de R$ 1 milhão (grandes valores). O gestor ajusta em Financeiro · Parâmetros.", ["remuneracao", "parametros"]],
    ["fidc cvm 175 norma agente cobranca fundo", "Em Comercial · FIDCs e normas: Resolução CVM 175 e alterações, ofícios da CVM e o checklist para contratar com um fundo. Pagamentos de FIDC vão sempre para a conta do fundo.", ["prospeccao", "fidc"]],
    ["etica cdc constrangimento ameaca lgpd cobranca etica", "A cobrança é firme e respeitosa: sem exposição, ameaça ou constrangimento (CDC, art. 42). O sistema alerta expressões a revisar antes do envio. Dados pessoais seguem a LGPD.", ["carteiras", "comunicacoes"]],
    ["relatorio relatorios evolucao grafico graficos socio apresentacao churn perdas taxa recuperacao clientes consultor", "Em Relatórios: gráficos da evolução (clientes, propostas, carteira contratada × recebida, recebimentos × meta, perdas), por cliente e por consultor, processos e demandas. Em \"Emitir relatório\" sai a apresentação para o sócio em PDF ou PowerPoint, com a cartilha do sistema, a evolução, o fluxo e a viabilidade.", ["relatorios", "evolucao"]],
  ["painel metas resultado andamento proximas acoes regua", "Em Recuperação · Painel: carteira sob gestão, recuperado, metas do ciclo, saldo por etapa da régua e as próximas ações com atraso.", ["carteiras", "painel"]]
  ];
  const nrm = t => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, " ");
  const PARE = new Set("como que para por uma uns umas onde qual quais fazer faco faz usar uso sistema meu minha esse essa isso este esta tem ter posso pode quero preciso ajuda kim com dos das nos nas pelo pela sobre".split(" "));
  const KW = KB.map(k => nrm(k[0]).split(/\s+/).filter(x => x.length > 2 && !PARE.has(x)));
  const casa = (x, y) => x === y ? 1 : (x.length >= 4 && y.length >= 4 && (y.startsWith(x.slice(0, 5)) || x.startsWith(y.slice(0, 5)))) ? .6 : 0;
  function responde(q){
    const w = nrm(q).split(/\s+/).filter(x => x.length > 2 && !PARE.has(x)); if (!w.length) return KB[0];
    const df = x => Math.max(1, KW.filter(kw => kw.some(y => casa(x, y))).length);
    const sc = KB.map((k, i) => [k, w.reduce((a, x) => a + Math.max(0, ...KW[i].map(y => casa(x, y))) / df(x), 0)]).sort((a, b) => b[1] - a[1]);
    return sc[0][1] > 0 ? sc[0][0] : null;
  }
  const NOME = {carteiras:"Recuperação", prospeccao:"Comercial", remuneracao:"Financeiro", cadastro:"Cadastro", evidencias:"Documentos"};
  { const st = document.createElement("style"); st.textContent = `
#kim-fab{position:fixed;right:max(16px,env(safe-area-inset-right,0px));bottom:calc(env(safe-area-inset-bottom,0px) + 86px);z-index:40;width:62px;height:62px;border-radius:50%;border:3px solid #F2B705;padding:0;background:#011F4B;box-shadow:0 8px 22px rgba(0,0,0,.45);cursor:pointer;overflow:hidden}
#kim-fab img{width:100%;height:100%;object-fit:cover;display:block}
#kim-fab .tip{position:absolute}
#kim-box{position:fixed;right:max(16px,env(safe-area-inset-right,0px));bottom:calc(env(safe-area-inset-bottom,0px) + 158px);z-index:41;width:min(380px,calc(100vw - 32px));max-height:min(560px,calc(100vh - 220px));display:flex;flex-direction:column;background:#06234F;border:1px solid rgba(242,183,5,.6);border-radius:16px;box-shadow:0 16px 40px rgba(0,0,0,.5);overflow:hidden}
#kim-box header{display:flex;align-items:center;gap:10px;padding:10px 12px;background:#011F4B;border-bottom:2px solid #F2B705}#kim-box header img{width:38px;height:38px;border-radius:50%;object-fit:cover;border:2px solid #F2B705}
#kim-box header b{font-family:var(--f-display);color:#fff}#kim-box header small{display:block;color:#F7D46B;font-size:11px}
#kim-msgs{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px}
.kim-m{max-width:88%;padding:9px 11px;border-radius:12px;font-size:13.5px;line-height:1.45;white-space:pre-wrap}.kim-m.k{background:#0D3570;align-self:flex-start;border-top-left-radius:4px}.kim-m.u{background:#F2B705;color:#011F4B;align-self:flex-end;border-top-right-radius:4px}
.kim-m .btn{margin-top:8px;min-height:30px;padding:5px 10px;font-size:12px}
#kim-chips{display:flex;gap:6px;flex-wrap:wrap;padding:0 12px 8px}#kim-chips button{border:1px solid rgba(242,183,5,.5);background:none;color:#F7D46B;border-radius:999px;padding:4px 10px;font-size:12px;cursor:pointer}
#kim-f{display:flex;gap:6px;padding:10px;border-top:1px solid var(--line)}#kim-f input{flex:1;min-width:0;background:#01183D;border:1px solid var(--line-2);border-radius:10px;padding:8px 10px;color:var(--fog)}
@media (min-width:761px){#kim-fab{bottom:24px}#kim-box{bottom:98px}}`; document.head.appendChild(st); }
  const fab = document.createElement("button"); fab.id = "kim-fab"; fab.type = "button"; fab.setAttribute("aria-label", "Kim, assistente do sistema"); fab.innerHTML = `<img alt="Kim" src="${foto()}">`;
  const box = document.createElement("div"); box.id = "kim-box"; box.hidden = true; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Kim, assistente do sistema");
  box.innerHTML = `<header><img alt="" id="kim-ft" src="${foto()}"><div style="flex:1;min-width:0"><b>Kim</b><small>Assistente da Kinsey Collections</small></div><button type="button" class="x" id="kim-x" aria-label="Fechar">×</button></header>
    <div id="kim-msgs"></div><div id="kim-chips">${["Passo a passo", "Importar títulos", "Gerar Pix", "Emitir proposta", "Calcular débito", "Enviar notificação"].map(t => `<button type="button">${t}</button>`).join("")}</div>
    <form id="kim-f"><input id="kim-q" placeholder="Pergunte à Kim" autocomplete="off" aria-label="Pergunta"><button type="submit" class="btn primary">Enviar</button></form>`;
  const add = (t, quem, acao) => { const m = document.createElement("div"); m.className = "kim-m " + quem; m.textContent = t;
    if (acao){ const b = document.createElement("button"); b.type = "button"; b.className = "btn gold"; b.textContent = `Ir para ${NOME[acao[0]] || ""}${acao[1] ? " · " + (C.AREAS[acao[0]]?.abas.find(a => a.id === acao[1])?.nome || "") : ""}`;
      b.onclick = () => { $("#layer").innerHTML = ""; if (acao[1]) C.abrir(acao[0], acao[1]); else go(acao[0]); if (matchMedia("(max-width:760px)").matches) box.hidden = true; }; m.appendChild(document.createElement("br")); m.appendChild(b); }
    $("#kim-msgs", box).appendChild(m); $("#kim-msgs", box).scrollTop = 1e6; };
  const pergunta = q => { if (!q.trim()) return; add(q, "u"); const r = responde(q);
    setTimeout(() => r ? add(r[1], "k", r[2]) : add("Ainda não sei responder isso. Tente com outras palavras (ex.: \"gerar Pix\", \"importar processos\", \"emitir proposta\") ou toque em \"Passo a passo\".", "k"), 250); };
  const liga = () => { if (document.getElementById("kim-fab")) return; document.body.appendChild(fab); document.body.appendChild(box);
    fab.onclick = () => { box.hidden = !box.hidden; if (!box.hidden && !$("#kim-msgs", box).children.length){ const h = new Date().getHours(); add(`${h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite"}! Sou a Kim. Posso explicar qualquer etapa da recuperação de créditos no sistema e levar você até a tela certa.${C.souGestor() ? "\n\nAdministrador: para trocar minha foto, toque na foto aqui em cima." : ""}`, "k"); } if (!box.hidden) $("#kim-q", box).focus(); };
    $("#kim-x", box).onclick = () => { box.hidden = true; };
    $("#kim-f", box).onsubmit = e => { e.preventDefault(); const q = $("#kim-q", box); pergunta(q.value); q.value = ""; };
    $$("#kim-chips button", box).forEach(b => b.onclick = () => pergunta(b.textContent));
    $("#kim-ft", box).onclick = () => { if (!(C.ed() && C.souGestor())) return; const i = document.createElement("input"); i.type = "file"; i.accept = "image/*";
      i.onchange = async () => { const f = i.files[0]; if (!f) return; const bmp = await createImageBitmap(f), k = 240 / Math.min(bmp.width, bmp.height), cv = document.createElement("canvas"); cv.width = cv.height = 240;
        cv.getContext("2d").drawImage(bmp, (240 - bmp.width * k) / 2, (240 - bmp.height * k) / 2, bmp.width * k, bmp.height * k); const url = cv.toDataURL("image/jpeg", .85);
        await save(Store.set("config", "col_kim", {foto:url, em:nowISO(), por:Store.me?.email || ""})); $("img", fab).src = url; $("#kim-ft", box).src = url; toast("Foto da Kim atualizada"); }; i.click(); }; };
  if (document.body) setTimeout(liga, 600); else document.addEventListener("DOMContentLoaded", () => setTimeout(liga, 600));
  /* foto gravada pela equipe chega depois do login */
  setInterval(() => { const f = foto(), im = $("img", fab); if (im && im.src !== f) { im.src = f; const ft = $("#kim-ft", box); if (ft) ft.src = f; } }, 4000);
  window.KT_KIM = {responde, KB};
})();
