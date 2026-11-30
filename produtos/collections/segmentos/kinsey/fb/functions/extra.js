/* Kinsey Collections · funções próprias do produto (carregadas pelo index.js do núcleo)
   colMercado  : todo dia às 7h10, Banco Central (SGS): índices mensais para os cálculos (IPCA, INPC, IGP-M, IPCA-E,
                 IPCA-15, Selic, CDI, taxa legal) e inadimplência de crédito de pessoas jurídicas; notícias de recuperações
                 judiciais, falências, inadimplência de empresas e FIDCs → cotacoes/col_mercado
   colFidc     : toda segunda às 6h, CVM dados abertos: cadastro de fundos (registro_fundo_classe) e informe mensal de
                 FIDC mais recente → ranking de fundos com direitos creditórios vencidos/inadimplidos, gestoras e
                 administradoras → cotacoes/col_fidc (prospecção automática)
   colProcesso : consulta de processo pelo número CNJ na API pública do DataJud (CNJ): classe, órgão julgador, assuntos e
                 movimentos. Chave pública do CNJ (pode ser trocada pelo segredo DATAJUD_KEY)
   colAtualizar: o administrador dispara colMercado e colFidc na hora
   colPixAviso : endereço para o aviso de pagamento Pix do banco (padrão da API Pix do Banco Central: {pix:[{txid,
                 valor, horario, endToEndId}]}), cadastrado no portal do BTG ou do C6 com o segredo PIX_AVISO_CHAVE na
                 URL (?k=...). Baixa a cobrança pelo identificador (txid), registra a recuperação e o êxito.
   colNegocia  : página do link de negociação do devedor (?t=token): débito atualizado, opções autorizadas; a escolha cria
                 o acordo e as cobranças com Pix copia e cola na hora e devolve a página com os códigos.
   colAceite   : página do aceite on-line da proposta pelo cliente (?t=token): resumo e aceite com nome, CPF e cargo;
                 registra data, hora e endereço de rede e marca a proposta como aceita (a carteira nasce pelas automações).
   colRotina   : todo dia às 6h20 (e sob pedido do administrador, colRotinaAgora), para cada cliente da base: quebra os
                 acordos com parcela em atraso acima do prazo (cancela as parcelas, registra o vencimento antecipado e
                 devolve o título à notificação), cria credor e carteira das propostas aceitas, levanta a prescrição dos
                 títulos (180/90/30 dias), as parcelas vencendo e os contatos da régua do dia, e grava o resumo em
                 config/col_rotina__<cliente> (o sistema mostra em Recuperação · Hoje).
   colBoleto   : registro de boleto pela API do banco; depende das credenciais (BTG_CLIENT_ID/SECRET, C6_CLIENT_ID/SECRET e
                 certificado) e do contrato de cobrança da conta PJ. Até lá, a linha digitável vem do internet banking.
   Só fontes públicas; nenhum dado de cliente ou devedor sai do Firebase (no DataJud vai apenas o número do processo). */
"use strict";
const {onCall, onRequest, HttpsError} = require("firebase-functions/v2/https");
const {defineSecret} = require("firebase-functions/params");
const PIX_AVISO = defineSecret("PIX_AVISO_CHAVE");
const DATAJUD_PUB = "cDZHYzlZa0JadVREZDJCendQbXY6SkJlTzNjLV9TRENyQk1RdnFKZGRQdw==";
module.exports = ({db, logger, onSchedule, F, ADMINS}) => {
  const SGS = {IPCA:433, INPC:188, IGPM:189, IPCAE:10764, IPCA15:7478, SELIC:4390, CDI:4391, TAXALEGAL:29543};
  const INAD = {total:21082, pj:21083, pf:21084, livresPJ:21086};
  const br = d => d.toLocaleDateString("pt-BR", {timeZone:"America/Sao_Paulo"});
  async function serie(cod, anos){ const ini = new Date(); ini.setFullYear(ini.getFullYear() - anos);
    const j = await (await F.pega(`https://api.bcb.gov.br/dados/serie/bcdata.sgs.${cod}/dados?formato=json&dataInicial=${br(ini)}&dataFinal=${br(new Date())}`)).json(), m = {};
    j.forEach(x => { const [d, mm, y] = String(x.data).split("/"); const v = parseFloat(String(x.valor).replace(",", ".")); if (isFinite(v)) m[`${y}-${mm}`] = v; }); return m; }
  async function rss(q, n = 6){
    const x = await (await F.pega(`https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=pt-BR&gl=BR&ceid=BR:pt-419`)).text();
    return [...x.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, n).map(m => { const g = t => (m[1].match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)) || [])[1] || "";
      const fonte = F.txt(g("source")); return {titulo:F.txt(g("title").replace(/<!\[CDATA\[|\]\]>/g, "")).replace(" - " + fonte, ""), url:F.txt(g("link")), fonte, data:new Date(g("pubDate") || Date.now()).toISOString().slice(0, 10), tema:q}; });
  }
  async function gravarMercado(){
    const erros = [], series = {}, inad = {}, tenta = async (k, f) => { try{ return await f(); }catch(e){ erros.push(k + ": " + e.message); return null; } };
    for (const [k, c] of Object.entries(SGS)){ const m = await tenta(k, () => serie(c, 12)); if (m) series[k] = m; }
    for (const [k, c] of Object.entries(INAD)){ const m = await tenta("inad_" + k, () => serie(c, 3)); if (m) inad[k] = m; }
    const temas = ["recuperação judicial pedido empresa", "pedido de falência empresa", "inadimplência empresas Serasa", "FIDC direitos creditórios inadimplência", "hospitais atraso pagamento fornecedores"];
    const noticias = []; for (const q of temas){ const L = await tenta("noticias", () => rss(q, 6)); if (L) noticias.push(...L); }
    await db.doc("cotacoes/col_mercado").set({em:new Date().toISOString(), fonte:"Banco Central do Brasil (SGS) e notícias públicas", series, inad, noticias:noticias.slice(0, 30), erros});
    logger.info("col_mercado", {series:Object.keys(series).length, noticias:noticias.length, erros}); return {series:Object.keys(series).length, noticias:noticias.length, erros};
  }
  /* ---------------- CVM ---------------- */
  const CVM = "https://dados.cvm.gov.br/dados/";
  const latin = b => new TextDecoder("latin1").decode(b);
  const tabela = t => { const L = F.csvLinhas(t), H = (L[0] || []).map(h => h.trim().toUpperCase()); return {H, L:L.slice(1), ix:k => H.indexOf(k)}; };
  async function gravarFidc(){
    const buf = await (await F.pega(CVM + "FI/CAD/DADOS/registro_fundo_classe.zip")).arrayBuffer();
    const RF = tabela(latin(await F.zipBytes(buf, "registro_fundo.csv"))), fundos = new Map();
    RF.L.forEach(r => { if (!/FIDC/i.test(r[RF.ix("TIPO_FUNDO")] || "") || /cancel/i.test(r[RF.ix("SITUACAO")] || "")) return;
      fundos.set((r[RF.ix("CNPJ_FUNDO")] || "").replace(/\D/g, ""), {cnpj:r[RF.ix("CNPJ_FUNDO")], nome:r[RF.ix("DENOMINACAO_SOCIAL")], admin:r[RF.ix("ADMINISTRADOR")], cnpjAdmin:r[RF.ix("CNPJ_ADMINISTRADOR")], gestor:r[RF.ix("GESTOR")], cnpjGestor:r[RF.ix("CPF_CNPJ_GESTOR")], pl:parseFloat(r[RF.ix("PATRIMONIO_LIQUIDO")]) || 0}); });
    /* informe mensal: o mais recente disponível (até 4 meses atrás) */
    let inf = null, comp = "";
    for (let k = 1; k <= 4 && !inf; k++){ const d = new Date(); d.setMonth(d.getMonth() - k); const ym = d.toISOString().slice(0, 7).replace("-", "");
      try{ const b = await (await F.pega(`${CVM}FIDC/DOC/INF_MENSAL/DADOS/inf_mensal_fidc_${ym}.zip`, {}, 1)).arrayBuffer(); if (b.byteLength > 1000){ inf = tabela(latin(await F.zipBytes(b, `inf_mensal_fidc_tab_I_${ym}.csv`))); comp = ym; } }catch(e){} }
    const venc = [], VK = ["TAB_I2A2_VL_CRED_VENC_INAD", "TAB_I2A3_VL_CRED_INAD", "TAB_I2A5_VL_CRED_VENCIDO_PENDENTE", "TAB_I2A6_VL_CRED_EMP_RECUP", "TAB_I2A8_VL_CRED_ACAO_JUDIC", "TAB_I2B2_VL_CRED_VENC_INAD", "TAB_I2B3_VL_CRED_INAD"];
    if (inf){ const c = inf.ix("CNPJ_FUNDO_CLASSE") >= 0 ? inf.ix("CNPJ_FUNDO_CLASSE") : inf.ix("CNPJ_FUNDO"), ks = VK.map(inf.ix).filter(i => i >= 0);
      inf.L.forEach(r => { const v = ks.reduce((a, i) => a + (parseFloat(r[i]) || 0), 0); if (v <= 0) return; const cn = (r[c] || "").replace(/\D/g, ""), f = fundos.get(cn) || {};
        venc.push({cnpj:r[c], nome:r[inf.ix("DENOM_SOCIAL")] || f.nome, admin:r[inf.ix("ADMIN")] || f.admin, gestor:f.gestor || "", cnpjGestor:f.cnpjGestor || "", carteira:parseFloat(r[inf.ix("TAB_I2_VL_CARTEIRA")]) || 0, vencido:v}); }); }
    const ag = k => { const m = new Map(); fundos.forEach(f => { const n = f[k]; if (!n) return; const x = m.get(n) || {nome:n, cnpj:f[k === "admin" ? "cnpjAdmin" : "cnpjGestor"], n:0, pl:0}; x.n++; x.pl += f.pl; m.set(n, x); }); return [...m.values()].sort((a, b) => b.pl - a.pl).slice(0, 60); };
    const out = {em:new Date().toISOString(), fonte:"CVM · dados abertos", competencia:comp, nFidc:fundos.size, fundos:venc.sort((a, b) => b.vencido - a.vencido).slice(0, 200), gestoras:ag("gestor"), administradoras:ag("admin")};
    await db.doc("cotacoes/col_fidc").set(out); logger.info("col_fidc", {fidc:fundos.size, vencidos:venc.length, comp}); return {fidc:fundos.size, fundos:out.fundos.length, competencia:comp};
  }
  /* ---------------- DataJud ---------------- */
  const TRIB = {"8.26":"tjsp", "8.19":"tjrj", "8.13":"tjmg", "8.16":"tjpr", "8.24":"tjsc", "8.21":"tjrs", "8.05":"tjba", "8.09":"tjgo", "8.07":"tjdft", "8.04":"tjam", "8.06":"tjce", "8.17":"tjpe", "8.08":"tjes", "8.11":"tjmt", "8.12":"tjms", "8.14":"tjpa", "8.10":"tjma", "8.15":"tjpb", "8.18":"tjpi", "8.20":"tjrn", "8.22":"tjro", "8.23":"tjrr", "8.25":"tjse", "8.27":"tjto", "8.01":"tjac", "8.02":"tjal", "8.03":"tjap", "4.01":"trf1", "4.02":"trf2", "4.03":"trf3", "4.04":"trf4", "4.05":"trf5", "4.06":"trf6"};
  async function processo(cnj){
    const m = String(cnj || "").match(/(\d{7})-?(\d{2})\.?(\d{4})\.?(\d)\.?(\d{2})\.?(\d{4})/); if (!m) throw new HttpsError("invalid-argument", "Número CNJ inválido");
    const alias = TRIB[`${m[4]}.${m[5]}`]; if (!alias) throw new HttpsError("failed-precondition", "Tribunal ainda não mapeado para o DataJud");
    const r = await F.pega(`https://api-publica.datajud.cnj.jus.br/api_publica_${alias}/_search`, {method:"POST", headers:{"Authorization":"APIKey " + (process.env.DATAJUD_KEY || DATAJUD_PUB), "Content-Type":"application/json"}, body:JSON.stringify({query:{match:{numeroProcesso:m.slice(1).join("")}}})});
    const j = await r.json(), h = j.hits?.hits?.[0]?._source; if (!h) return {achou:false, tribunal:alias.toUpperCase()};
    return {achou:true, tribunal:alias.toUpperCase(), numero:h.numeroProcesso, classe:h.classe?.nome, orgao:h.orgaoJulgador?.nome, ajuizamento:h.dataAjuizamento, assuntos:(h.assuntos || []).map(a => a.nome).filter(Boolean), grau:h.grau,
      atualizado:h.dataHoraUltimaAtualizacao, movimentos:(h.movimentos || []).map(x => ({d:x.dataHora, t:[x.nome, ...(x.complementosTabelados || []).map(c => c.nome)].filter(Boolean).join(" · ")})).sort((a, b) => String(b.d).localeCompare(a.d)).slice(0, 40)};
  }
  /* ---------------- aviso de pagamento Pix ---------------- */
  async function baixaPix(p){
    const txid = String(p.txid || "").trim(); if (!txid) return {ok:false, motivo:"sem txid"};
    const q = await db.collection("cobranca").where("tipo", "==", "cob").where("txid", "==", txid).limit(1).get(); if (q.empty) return {ok:false, motivo:"txid desconhecido"};
    const d = q.docs[0], cb = d.data(); if (cb.status === "paga") return {ok:true, repetido:true};
    const valor = parseFloat(p.valor) || cb.valor, data = String(p.horario || new Date().toISOString()).slice(0, 10);
    const op = cb.opId ? (await db.doc("cobranca/" + cb.opId).get()).data() || {} : {}, taxa = +op.taxa || 0, conta = ((await db.doc("config/col_banco__" + cb.clienteId).get()).data()?.contas || []).find(c => c.id === cb.contaId) || {}, kin = conta.titular === "kinsey";
    const recId = "rec-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    await db.doc("cobranca/" + recId).set({tipo:"rec", clienteId:cb.clienteId, opId:cb.opId || "", titId:cb.titId || "", devedorNome:cb.devedorNome || "", data, valor, taxa, taxaValor:valor * taxa / 100, recebidoEm:kin ? data : "", forma:"acordo", litigio:false, profs:op.profs || [], origem:op.origem || "", cobrancaId:d.id, obs:"Baixa automática · aviso Pix " + (p.endToEndId || ""), criadoEm:new Date().toISOString(), criadoPor:"aviso Pix"});
    await d.ref.set({status:"paga", valorPago:valor, pagoEm:data, origemBaixa:"aviso Pix", endToEndId:p.endToEndId || "", taxa, recId, repasseStatus:kin ? "a_repassar" : "faturar"}, {merge:true});
    if (cb.titId){ const tr = db.doc("cobranca/" + cb.titId), t = (await tr.get()).data(); if (t){ const pg = [...(t.pagamentos || []), {data, valor}]; await tr.set({pagamentos:pg}, {merge:true}); } }
    return {ok:true};
  }
  /* ---------------- páginas públicas (negociação e aceite) ---------------- */
  const H = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"}[c]));
  const R$ = v => "R$ " + (+v || 0).toLocaleString("pt-BR", {minimumFractionDigits:2, maximumFractionDigits:2});
  const pagina = (titulo, corpo) => `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${H(titulo)} · Kinsey Collections</title>
    <style>body{margin:0;font-family:Arial,Helvetica,sans-serif;background:#EAF2FA;color:#1B2433}header{background:#011F4B;color:#fff;padding:18px 20px;border-bottom:4px solid #F2B705}header b{font-size:20px}header b span{color:#F2B705}main{max-width:640px;margin:0 auto;padding:20px}
    .c{background:#fff;border-radius:12px;padding:18px;margin:14px 0;box-shadow:0 2px 10px rgba(1,31,75,.08)}h1{font-size:20px;color:#011F4B;margin:0 0 6px}.op{display:block;border:2px solid #D5DCE6;border-radius:10px;padding:14px;margin:10px 0;cursor:pointer}.op:has(input:checked){border-color:#F2B705;background:#FFF9E6}
    button{background:#F2B705;color:#011F4B;border:0;border-radius:10px;padding:14px 18px;font-weight:700;font-size:16px;width:100%;cursor:pointer}input[type=text]{width:100%;box-sizing:border-box;padding:10px;border:1px solid #C9D3E0;border-radius:8px;margin:4px 0 10px;font-size:15px}
    textarea{width:100%;box-sizing:border-box;font-family:monospace;font-size:12px;padding:8px;border-radius:8px;border:1px solid #C9D3E0}small{color:#5A6578}</style></head>
    <body><header><b>Kinsey <span>Collections</span></b><div style="font-size:12px;color:#BFD6F0;letter-spacing:.08em">RECUPERAÇÃO DE CRÉDITOS / DIREITOS CREDITÓRIOS</div></header><main>${corpo}<p><small>Cobrança conduzida com ética e dentro da lei (CDC, art. 42). Dados tratados conforme a LGPD.</small></p></main></body></html>`;
  const tlv = (id, v) => id + String(v.length).padStart(2, "0") + v;
  const crc16 = x => { let c = 0xFFFF; for (let i = 0; i < x.length; i++){ c ^= x.charCodeAt(i) << 8; for (let k = 0; k < 8; k++) c = c & 0x8000 ? (c << 1) ^ 0x1021 : c << 1; c &= 0xFFFF; } return c.toString(16).toUpperCase().padStart(4, "0"); };
  const lp = (t, n) => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9 .\-]/g, "").toUpperCase().slice(0, n);
  const pix = ({chave, nome, cidade, valor, txid, msg}) => { const p = tlv("00", "01") + tlv("26", tlv("00", "br.gov.bcb.pix") + tlv("01", String(chave).trim()) + (msg ? tlv("02", lp(msg, 40)) : "")) + tlv("52", "0000") + tlv("53", "986") + tlv("54", (+valor).toFixed(2)) + tlv("58", "BR") + tlv("59", lp(nome, 25) || "KINSEY COLLECTIONS") + tlv("60", lp(cidade, 15) || "SAO PAULO") + tlv("62", tlv("05", String(txid).replace(/[^A-Za-z0-9]/g, "").slice(0, 25))) + "6304"; return p + crc16(p); };
  const porToken = async (tipo, campo, t) => { if (!/^[a-f0-9]{36}$/.test(String(t || ""))) return null; const q = await db.collection("cobranca").where("tipo", "==", tipo).where(campo, "==", t).limit(1).get(); return q.empty ? null : q.docs[0]; };
  async function negocia(req, res){
    const d = await porToken("neg", "token", req.query.t); if (!d){ res.status(404).send(pagina("Link inválido", `<div class="c"><h1>Link não encontrado</h1><p>Peça um novo link à Kinsey Collections.</p></div>`)); return; }
    const n = d.data(), hoje = new Date().toISOString().slice(0, 10);
    if (n.validade < hoje && n.status === "aberta"){ res.send(pagina("Prazo encerrado", `<div class="c"><h1>Condições expiradas</h1><p>As condições valeram até ${H(n.validade.split("-").reverse().join("/"))}. Fale com a Kinsey Collections para novas condições.</p></div>`)); return; }
    const mostraPix = async () => { const cobs = (await db.collection("cobranca").where("tipo", "==", "cob").where("negId", "==", d.id).get()).docs.map(x => x.data()).sort((a, b) => a.ordem - b.ordem);
      return pagina("Acordo registrado", `<div class="c"><h1>Acordo registrado</h1><p>Obrigado, ${H(n.devedorNome)}. Seguem os pagamentos do acordo com ${H(n.credorNome)}. Copie o código Pix no aplicativo do seu banco.</p></div>${cobs.map(c => `<div class="c"><b>${H(c.rotulo)}</b> · ${R$(c.valor)} · vencimento ${H(c.vencimento.split("-").reverse().join("/"))}${c.pix ? `<textarea rows="4" readonly onclick="this.select()">${H(c.pix)}</textarea>` : "<p><small>O boleto será enviado por e-mail.</small></p>"}</div>`).join("")}`); };
    if (n.status === "escolhida"){ res.send(await mostraPix()); return; }
    if (req.method === "POST"){
      const i = parseInt(req.body?.opcao), o = n.opcoes?.[i]; if (!o){ res.status(400).send(pagina("Escolha uma opção", `<div class="c"><h1>Escolha uma das opções</h1></div>`)); return; }
      const conta = ((await db.doc("config/col_banco__" + n.clienteId).get()).data()?.contas || []).find(c => c.id === n.contaId) || {}, parc = [], d0 = new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10);
      if (o.entrada) parc.push([o.entrada, d0, "Entrada"]); const np = Math.max(1, o.parcelas || 1), vp = (o.nominal - (o.entrada || 0)) / np;
      for (let k = 0; k < np; k++){ const dt = new Date(d0 + "T12:00"); dt.setMonth(dt.getMonth() + k + (o.entrada ? 1 : 0)); parc.push([Math.round(vp * 100) / 100, dt.toISOString().slice(0, 10), np > 1 || o.entrada ? `Parcela ${k + 1}/${np}` : "Pagamento à vista"]); }
      const ac = "acd-" + Date.now().toString(36), b = db.batch();
      parc.forEach(([v, venc, rot], k) => { const id = "cob-" + Date.now().toString(36) + k + Math.random().toString(36).slice(2, 6), txid = ("KC" + id.replace(/[^A-Za-z0-9]/g, "")).slice(0, 25);
        b.set(db.doc("cobranca/" + id), {tipo:"cob", clienteId:n.clienteId, negId:d.id, acordoId:ac, opId:n.opId, titId:n.titId, devedorNome:n.devedorNome, rotulo:rot, ordem:k, valor:v, vencimento:venc, contaId:conta.id || "", meio:"pix", txid, status:"aberta", origem:"link de negociação",
          pix:conta.chavePix ? pix({chave:conta.chavePix, nome:conta.favorecido || "Kinsey Collections", cidade:conta.cidade || "Sao Paulo", valor:v, txid, msg:rot}) : "", criadoEm:new Date().toISOString(), criadoPor:"link de negociação"}); });
      b.set(d.ref, {status:"escolhida", escolha:i, escolhidaEm:new Date().toISOString(), processadaEm:new Date().toISOString(), ip:req.ip || ""}, {merge:true});
      const tr = db.doc("cobranca/" + n.titId), t = (await tr.get()).data(); if (t) b.set(tr, {etapa:"acordo", historico:[...(t.historico || []), {etapa:"acordo", em:new Date().toISOString(), por:"devedor (link)", obs:`Opção ${i + 1} escolhida pelo devedor: ${R$(o.nominal)} em ${parc.length} pagamento(s)`}]}, {merge:true});
      await b.commit(); res.send(await mostraPix()); return; }
    res.send(pagina("Condições de regularização", `<div class="c"><h1>Olá, ${H(n.devedorNome)}</h1><p>Identificamos um valor em aberto com <b>${H(n.credorNome)}</b>${n.documento ? ` (${H(n.documento)})` : ""} e queremos encontrar com você a melhor forma de regularizá-lo.</p><p>Valor atualizado: <b>${R$(n.total)}</b>. Condições válidas até ${H(n.validade.split("-").reverse().join("/"))}.</p></div>
      <form method="post" class="c"><h1>Escolha uma opção</h1>${n.opcoes.map((o, i) => `<label class="op"><input type="radio" name="opcao" value="${i}" ${i ? "" : "checked"}> <b>${o.parcelas > 1 ? `Entrada de ${R$(o.entrada)} + ${o.parcelas} parcelas de ${R$(o.pmt)}` : `À vista: ${R$(o.nominal)}`}</b>${o.desconto ? `<br><small>desconto de ${o.desconto}%</small>` : ""}</label>`).join("")}
      <button type="submit">Confirmar e receber o Pix</button><p><small>Ao confirmar, você reconhece o débito e concorda com as condições escolhidas. Em caso de atraso de parcela, as condições podem ser canceladas.</small></p></form>`));
  }
  async function aceite(req, res){
    const d = await porToken("prop", "aceiteToken", req.query.t); if (!d){ res.status(404).send(pagina("Link inválido", `<div class="c"><h1>Link não encontrado</h1></div>`)); return; }
    const p = d.data(), r = p.aceiteResumo || {};
    if (p.status === "aceita"){ res.send(pagina("Proposta aceita", `<div class="c"><h1>Proposta ${H(r.numero)} aceita</h1><p>Aceite registrado em ${H(String(p.aceite?.em || p.aceitaEm || "").slice(0, 10).split("-").reverse().join("/"))}${p.aceite?.nome ? ` por ${H(p.aceite.nome)}` : ""}. A equipe da Kinsey Collections entrará em contato para o início dos trabalhos.</p></div>`)); return; }
    if (req.method === "POST"){ const nome = String(req.body?.nome || "").trim().slice(0, 120), cpf = String(req.body?.cpf || "").replace(/\D/g, ""), cargo = String(req.body?.cargo || "").trim().slice(0, 80);
      if (nome.length < 5 || cpf.length !== 11 || !req.body?.concordo){ res.status(400).send(pagina("Dados incompletos", `<div class="c"><h1>Preencha nome, CPF e cargo e marque a concordância.</h1><p><a href="?t=${H(req.query.t)}">Voltar</a></p></div>`)); return; }
      await d.ref.set({status:"aceita", aceitaEm:new Date().toISOString(), aceite:{nome, cpf:cpf.replace(/^(\d{3})\d{6}(\d{2})$/, "$1.***.***-$2"), cargo, em:new Date().toISOString(), ip:req.ip || "", agente:String(req.get("user-agent") || "").slice(0, 200)}}, {merge:true});
      res.send(pagina("Proposta aceita", `<div class="c"><h1>Obrigado!</h1><p>O aceite da proposta ${H(r.numero)} foi registrado. A equipe da Kinsey Collections entrará em contato para o início dos trabalhos.</p></div>`)); return; }
    res.send(pagina("Aceite da proposta", `<div class="c"><h1>Proposta ${H(r.numero)}</h1><p>${H(r.cliente)} · recuperação da carteira de recebíveis${r.carteira ? ` (aproximadamente ${R$(r.carteira)})` : ""}.</p>
      <p>• Diagnóstico e estruturação: <b>${R$(r.fixoDiag)}</b><br>• Gestão mensal: <b>${R$(r.gestao)}</b> por ${H(r.meses)} meses<br>• Taxa de êxito: <b>${H(r.taxa)}%</b> sobre o efetivamente recuperado; ${H(r.escada || "")}<br>• Meta inicial: <b>${R$(r.meta)}</b><br>• Tributos acrescidos conforme o regime da contratada; validade até ${H(String(r.validade || "").split("-").reverse().join("/"))}.</p>
      <p><small>Os termos e condições gerais constam da proposta completa enviada em PDF. Este aceite tem validade de assinatura eletrônica (Lei 14.063/2020).</small></p></div>
      <form method="post" class="c"><h1>Aceite</h1><label>Nome completo<input type="text" name="nome" required></label><label>CPF<input type="text" name="cpf" inputmode="numeric" required></label><label>Cargo<input type="text" name="cargo"></label>
      <label style="display:block;margin:6px 0 14px"><input type="checkbox" name="concordo" value="1"> Li e aceito a proposta e os termos e condições gerais, e declaro ter poderes para contratar em nome da empresa.</label><button type="submit">Aceitar a proposta</button></form>`));
  }
  /* ---------------- rotina diária das automações ---------------- */
  const REGUA = {analise:0, email1:1, email2:7, proposta:15, notif:30, protesto:45, judicial:90};
  const ORDEM = ["analise", "email1", "email2", "proposta", "notif", "protesto", "acordo", "judicial", "rj", "recuperado", "baixado"];
  const dd = (a, b) => Math.round((new Date(String(b).slice(0, 10) + "T12:00") - new Date(String(a).slice(0, 10) + "T12:00")) / 864e5);
  const mais = (d, n) => { const x = new Date(String(d).slice(0, 10) + "T12:00"); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
  const novoId = p => p + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  async function rotinaCliente(cid, docs){
    const hoje = new Date().toLocaleDateString("sv-SE", {timeZone:"America/Sao_Paulo"}), agora = new Date().toISOString(), cfg = {diasQuebra:10, avisoParcela:3, ...((await db.doc("config/col_auto__" + cid).get()).data() || {})};
    const por = t => docs.filter(d => d.data.tipo === t), byId = new Map(docs.map(d => [d.id, d])), out = {em:agora, quebras:[], carteiras:[], prescricao:[], parcelas:[], fila:0};
    const saldo = t => Math.max(0, (+t.valor || 0) - (t.pagamentos || []).reduce((a, p) => a + (+p.valor || 0), 0));
    /* 1. quebra de acordos */
    const cobs = por("cob"), feitos = new Set();
    for (const cb of cobs.filter(c => c.data.status === "aberta" && !c.data.quebra && c.data.vencimento && dd(c.data.vencimento, hoje) > cfg.diasQuebra)){
      if (feitos.has(cb.data.acordoId)) continue; feitos.add(cb.data.acordoId);
      const b = db.batch(); cobs.filter(c => c.data.acordoId === cb.data.acordoId && c.data.status === "aberta").forEach(c => b.set(db.doc("cobranca/" + c.id), {status:"cancelada", quebra:true, quebraEm:hoje}, {merge:true}));
      const t = byId.get(cb.data.titId); if (t && !["recuperado", "baixado"].includes(t.data.etapa)) b.set(db.doc("cobranca/" + t.id), {etapa:"notif", reguaInicio:mais(hoje, -30), historico:[...(t.data.historico || []), {etapa:"notif", em:agora, por:"rotina diária", obs:`Acordo quebrado: parcela de ${cb.data.vencimento.split("-").reverse().join("/")} em atraso há mais de ${cfg.diasQuebra} dias. Vencimento antecipado do saldo; parcelas restantes canceladas.`}]}, {merge:true});
      await b.commit(); out.quebras.push(cb.data.devedorNome || cb.data.titId); }
    /* 2. propostas aceitas sem carteira */
    for (const p of por("prop").filter(x => x.data.status === "aceita" && !x.data.opId && !x.data.autoOp)){
      const d = p.data; let cr = d.credorId;
      if (!cr){ cr = novoId("cr"); await db.doc("suppliers/" + cr).set({nivel:"N1", tipo:/FIDC/i.test(d.cliente || "") ? "FIDC" : "Outra empresa credora", nome:d.cliente || "Cliente", doc:d.clienteDoc || "", uf:"SP", municipio:"", lat:-23.55, lng:-46.63, pais:"Brasil", parentId:"", contatoNome:d.contato || "", clienteId:cid, criadoEm:agora, criadoPor:"rotina diária", insp:{}, balanco:{}, invest:{}});
        if (d.prospectId) await db.doc("prospects/" + d.prospectId).set({status:"cliente", credorId:cr}, {merge:true}); }
      const op = novoId("op");
      await db.doc("cobranca/" + op).set({tipo:"op", clienteId:cid, nome:`${d.cliente} · carteira`, credorId:cr, status:"ativa", perfil:d.perfil || "f2", taxa:+d.taxa || 0, meta:+d.meta || 0, justificativa:d.justificativa || "Conforme proposta aceita", fixo:+d.fixoTotal || 0, origem:"comercial", responsavel:d.responsavel || "",
        profs:[{id:"camilla", part:0}, {id:"jade", part:100}], regras:{descontoMax:20, parcelasMax:10}, calcPadrao:{indice:"IPCA", juros:{modo:"contratual", taxa:1, cap:"simples"}, multa:2, honor:0}, escada:d.escada || null, propostaId:p.id, criadoEm:agora, criadoPor:"rotina diária"});
      await db.doc("cobranca/" + p.id).set({opId:op, credorId:cr, autoOp:agora}, {merge:true}); out.carteiras.push(d.cliente || p.id); }
    /* 3. prescrição, parcelas e fila da régua */
    por("tit").forEach(t => { const x = t.data; if (["recuperado", "baixado"].includes(x.etapa) || saldo(x) <= 0 || !x.vencimento) return;
      const anos = /duplic|cheque|promiss/i.test(x.documento || "") ? 3 : 5, intr = (x.historico || []).find(h => ["protesto", "acordo", "judicial", "rj"].includes(h.etapa)), fim = mais(intr ? String(intr.em).slice(0, 10) : x.vencimento, Math.round(anos * 365.25)), dias = dd(hoje, fim);
      if (dias <= 180) out.prescricao.push({titId:t.id, devedor:x.devedorNome || "", documento:x.documento || "", fim, dias, saldo:saldo(x)});
      const et = x.etapa || "analise", i = ORDEM.indexOf(et), nx = ORDEM.slice(i + 1).find(k => REGUA[k] != null);
      if (nx && !["acordo", "judicial", "rj"].includes(et) && ["email1", "email2", "proposta", "notif"].includes(nx) && dd(mais(x.reguaInicio || String(x.criadoEm || hoje).slice(0, 10), REGUA[nx]), hoje) >= 0) out.fila++; });
    out.prescricao.sort((a, b) => a.dias - b.dias); out.prescricao = out.prescricao.slice(0, 50);
    cobs.filter(c => c.data.status === "aberta" && c.data.vencimento && dd(hoje, c.data.vencimento) <= cfg.avisoParcela).forEach(c => out.parcelas.push({cobId:c.id, devedor:c.data.devedorNome || "", rotulo:c.data.rotulo || "", valor:c.data.valor, vencimento:c.data.vencimento, atraso:Math.max(0, dd(c.data.vencimento, hoje))}));
    await db.doc("config/col_rotina__" + cid).set(out);
    return {cliente:cid, quebras:out.quebras.length, carteiras:out.carteiras.length, prescricao:out.prescricao.length, parcelas:out.parcelas.length, fila:out.fila};
  }
  async function rotina(){
    const q = await db.collection("cobranca").get(), grupos = new Map();
    q.docs.forEach(d => { const x = d.data(), c = x.clienteId || ""; if (!c) return; (grupos.get(c) || grupos.set(c, []).get(c)).push({id:d.id, data:x}); });
    const res = []; for (const [cid, docs] of grupos){ try{ res.push(await rotinaCliente(cid, docs)); }catch(e){ logger.error("colRotina " + cid, e); res.push({cliente:cid, erro:e.message}); } }
    logger.info("colRotina", res); return res;
  }
  return {exports:{
    colRotina:onSchedule({schedule:"20 6 * * *", timeZone:"America/Sao_Paulo", memory:"512MiB", timeoutSeconds:540}, () => rotina()),
    colRotinaAgora:onCall({memory:"512MiB", timeoutSeconds:540}, async req => { if (!req.auth) throw new HttpsError("unauthenticated", "Entre no sistema");
      const e = String(req.auth.token?.email || "").toLowerCase(), u = await db.doc("users/" + req.auth.uid).get().catch(() => null);
      if (!((ADMINS || []).includes(e) && req.auth.token?.email_verified) && !(u?.exists && u.data().role === "admin")) throw new HttpsError("permission-denied", "Só o administrador");
      return rotina(); }),
    colNegocia:onRequest({memory:"256MiB", timeoutSeconds:60, maxInstances:5}, (req, res) => negocia(req, res).catch(e => { logger.error("colNegocia", e); res.status(500).send("Erro ao abrir a página."); })),
    colAceite:onRequest({memory:"256MiB", timeoutSeconds:60, maxInstances:5}, (req, res) => aceite(req, res).catch(e => { logger.error("colAceite", e); res.status(500).send("Erro ao abrir a página."); })),
    colPixAviso:onRequest({memory:"256MiB", timeoutSeconds:60, maxInstances:3, secrets:[PIX_AVISO]}, async (req, res) => {
      const chave = PIX_AVISO.value(); if (!chave || req.query.k !== chave){ res.status(403).send("chave inválida"); return; }
      if (req.method !== "POST"){ res.status(200).send("ok"); return; }   /* validação do cadastro do endereço pelo banco */
      const L = Array.isArray(req.body?.pix) ? req.body.pix : []; const out = [];
      for (const p of L){ try{ out.push(await baixaPix(p)); }catch(e){ logger.error("colPixAviso", e); out.push({ok:false}); } }
      logger.info("colPixAviso", {itens:L.length, out}); res.status(200).json({recebidos:L.length}); }),
    colBoleto:onCall({memory:"256MiB", timeoutSeconds:60}, async req => { if (!req.auth) throw new HttpsError("unauthenticated", "Entre no sistema");
      throw new HttpsError("failed-precondition", "Integração de boleto ainda não configurada: cadastre as credenciais da API do banco (conta PJ) e o contrato de cobrança. Enquanto isso, informe a linha digitável do internet banking."); }),
    colMercado:onSchedule({schedule:"10 7 * * *", timeZone:"America/Sao_Paulo", memory:"512MiB", timeoutSeconds:300}, () => gravarMercado()),
    colFidc:onSchedule({schedule:"0 6 * * 1", timeZone:"America/Sao_Paulo", memory:"2GiB", timeoutSeconds:540}, () => gravarFidc()),
    colProcesso:onCall({memory:"256MiB", timeoutSeconds:60, maxInstances:5}, async req => { if (!req.auth) throw new HttpsError("unauthenticated", "Entre no sistema"); return processo(req.data?.cnj); }),
    colAtualizar:onCall({memory:"2GiB", timeoutSeconds:540}, async req => { if (!req.auth) throw new HttpsError("unauthenticated", "Entre no sistema");
      const e = String(req.auth.token?.email || "").toLowerCase(), u = await db.doc("users/" + req.auth.uid).get().catch(() => null);
      if (!((ADMINS || []).includes(e) && req.auth.token?.email_verified) && !(u?.exists && u.data().role === "admin")) throw new HttpsError("permission-denied", "Só o administrador");
      const o = {}; if (req.data?.tipo !== "fidc") o.mercado = await gravarMercado(); if (req.data?.tipo !== "mercado") o.fidc = await gravarFidc(); return o; })
  }};
};
