/* ================= REFORMA TRIBUTÁRIA · VIRADA DE 2027 =================
   Aba "Virada 2027" da ficha da empresa, com as normas de novembro e dezembro de 2026:
   1. Imposto Seletivo (MP 1.399/2026, efeitos a partir de 02/02/2027): calculadora por produto, para quem fabrica ou
      importa (recolhe) e para quem compra (entra no custo, sem crédito).
   2. Calendário de pagamentos de 2027 (Ato Conjunto RFB/CGIBS 15/2026): estimativa e saldo da CBS e do IBS de janeiro
      a outubro, com valores estimados pela simulação da empresa.
   3. Notas fiscais e ERP: lista de verificação (NT 2026.011 da NF-e, NT 008 da NFS-e, cadastros, apuração assistida,
      vínculo nota-pagamento), com situação de cada item e envio ao plano de ação.
   4. Decisões de interpretação (Ato Conjunto RFB/CGIBS 9/2026, programa de conformidade de 2027): registro das escolhas
      em pontos ainda não regulamentados, com fundamento e documentos, para usar a proteção contra multa.
   Os itens entram nos pontos de atenção, no plano de ação e no dossiê em PDF. Conferir sempre o texto oficial. */
if (window.KT_RT && window.RT_BASE) (() => {
  const R_ = KT_RT, miP = v => R_.miP(v), pcs = R_.pcs, fmtD = d => d ? String(d).split("-").reverse().join("/") : "—";
  const ehSup = e => !!(e && e.nivel), dado = (e, k) => ehSup(e) ? e.rt?.[k] : e[k];
  const num = v => { const n = parseFloat(String(v ?? "").replace(/\./g, "").replace(",", ".")); return isFinite(n) ? n : 0; };
  const f1 = v => (Math.round(v * 100) / 100).toLocaleString("pt-BR", {maximumFractionDigits:2}) + "%";
  const vir = e => dado(e, "vir") || {};

  /* ---------- 1. Imposto Seletivo (MP 1.399/2026) ---------- */
  const IS_CAT = [
    ["cig", "Cigarros", 66.7, "mais parcela específica por unidade"], ["fum", "Demais produtos fumígenos", 37.5, ""],
    ["cer", "Cervejas", 4.2, ""], ["vin", "Vinhos e demais bebidas alcoólicas", 8, ""], ["des", "Destilados", 20, "de 16% a 24% conforme o tipo: ajustar"],
    ["acu", "Bebidas açucaradas", 2.6, ""], ["auto", "Automóveis", 6.3, "base, ajustada por critérios de sustentabilidade"],
    ["pic", "Picapes e veículos leves de carga", 3.9, "base, ajustada por sustentabilidade"], ["zero", "Caminhões, táxis e veículos para PcD", 0, "alíquota zero"],
    ["min", "Bens minerais extraídos", 0, "zero até 31/12/2027 (depois até 0,25%)"], ["out", "Outro (alíquota informada)", 0, ""]];
  const catDe = k => IS_CAT.find(c => c[0] === k) || IS_CAT[IS_CAT.length - 1];
  const MESES_IS_27 = 11 / 12; /* efeitos a partir de 02/02/2027 */
  function seletivo(e){ const L = (vir(e).is || []).map(l => { const c = catDe(l.cat), al = l.al !== "" && l.al != null ? num(l.al) : c[2], v = num(l.valor) * 1000, is = v * al / 100;
      return {...l, c, al, v, is, is27:is * MESES_IS_27, compra:l.papel === "compra"}; });
    const rec = L.filter(l => !l.compra), cus = L.filter(l => l.compra);
    return {L, recolhe:rec.reduce((a, l) => a + l.is, 0), custo:cus.reduce((a, l) => a + l.is, 0), custo27:cus.reduce((a, l) => a + l.is27, 0), recolhe27:rec.reduce((a, l) => a + l.is27, 0)}; }

  /* ---------- 2. Calendário de pagamentos de 2027 (Ato Conjunto 15/2026) ---------- */
  const FER = ["2027-01-01", "2027-03-26", "2027-04-21", "2027-05-01", "2027-09-07", "2027-10-12", "2027-11-02", "2027-11-15", "2027-11-20", "2027-12-25", "2028-01-01"];
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const util = d => d.getDay() !== 0 && d.getDay() !== 6 && !FER.includes(iso(d));
  const ultUtil = (a, m) => { const d = new Date(a, m + 1, 0, 12); while (!util(d)) d.setDate(d.getDate() - 1); return iso(d); }; /* m = 0..11 */
  const dia15 = (a, m) => { const d = new Date(a, m, 15, 12); while (!util(d)) d.setDate(d.getDate() - 1); return iso(d); };
  const MES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  function calendario(e, R){ R = R || R_.simular(e); let liq = 0, sC = 10.4 / 10.5;
    try{ if (window.KT_RTSP){ const F = KT_RTSP.fluxos(e, R).find(f => f.y === 2027); liq = F ? F.N : 0; } }catch(er){ console.warn(er); }
    const mes = liq / 12;
    return {mes, L:Array.from({length:10}, (_, m) => { const m2 = m + 2;
      const est = ultUtil(2027, m + 1), sCbs = m <= 4 ? ultUtil(2027, m2) : dia15(2027, m2), sIbs = m <= 2 ? ultUtil(2027, 3) : m <= 4 ? ultUtil(2027, m2) : dia15(2027, m2);
      return {m, nome:MES[m], est, estIbs:m <= 2 ? null : est, sCbs, sIbs, cbs:mes * sC, ibs:mes * (1 - sC)}; })}; }

  /* ---------- 3. Notas fiscais e ERP ---------- */
  const CHK = [
    {id:"cad", tema:"Cadastro de produtos e serviços", faz:"Revisar NCM, NBS, cClassTrib, CST e tratamento (cheia, 30%, 60%, zero, Seletivo) de cada item.", prazo:"2026-12-31", ap:c => "sim"},
    {id:"dest", tema:"Destaque de CBS e IBS na nota", faz:"Emitir com CBS e IBS destacados por fora (campos da NT 2025.002) e conferir as alíquotas de 2027 (CBS 10,4% e IBS 0,1%).", prazo:"2027-01-01", ap:c => "sim"},
    {id:"nfe", tema:"NF-e e NFC-e: 14 novos eventos (NT 2026.011)", faz:"Homologar com o fornecedor do ERP os eventos de CBS e IBS (crédito presumido, perecimento, roubo e furto, aceite de crédito, pagamento antecipado, importação): 1ª etapa em 18/01/2027 e 2ª em 05/04/2027.", prazo:"2027-01-18", ap:c => c.bens ? "sim" : "verificar"},
    {id:"nfse", tema:"NFS-e padrão nacional (NT 008 v1.03)", faz:"Ajustar a emissão de serviços ao leiaute nacional com CBS e IBS (Ato Técnico Conjunto 15/2026).", prazo:"2027-01-01", ap:c => c.serv ? "sim" : "verificar"},
    {id:"compras", tema:"Créditos nas compras", faz:"Rotina de conferência das notas de entrada: crédito só com débito do fornecedor extinto (pagamento, split ou recolhimento pelo comprador); manifestar e aceitar créditos pelos eventos.", prazo:"2027-01-31", ap:c => "sim"},
    {id:"apur", tema:"Apuração assistida", faz:"Conciliar todo mês débitos, créditos e valores já pagos (inclusive pelo split) com a apuração assistida da Receita e do Comitê Gestor.", prazo:"2027-02-28", ap:c => "sim"},
    {id:"venc", tema:"Calendário de pagamentos de 2027", faz:"Parametrizar no ERP e no financeiro os vencimentos transitórios do Ato Conjunto 15/2026 (estimativa e saldo da CBS e do IBS).", prazo:"2027-01-31", ap:c => "sim"},
    {id:"split", tema:"Vínculo nota e pagamento (split payment)", faz:"Preparar boleto, Pix e maquininha para levar a chave da nota; testar com bancos e credenciadoras em 2027 (opcional) antes da obrigatoriedade anunciada para 2028.", prazo:"2027-06-30", ap:c => "sim"},
    {id:"sel", tema:"Imposto Seletivo na nota", faz:"Configurar os campos e as alíquotas do Imposto Seletivo (MP 1.399/2026) para os produtos fabricados ou importados, com efeitos a partir de 02/02/2027.", prazo:"2027-02-01", ap:c => c.isRec ? "sim" : c.isCus ? "nao" : "verificar"},
    {id:"puc", tema:"Saldo de PIS e Cofins na CBS", faz:"Levantar o saldo credor de 31/12/2026 por trimestre e transmitir o Pedido de Utilização de Créditos (IN RFB 2.355/2026) para abater a CBS.", prazo:"2027-01-31", ap:c => c.real ? "sim" : "nao"}];
  const ST = {pend:["Pendente", "#E5484D"], and:["Em andamento", "#F5B14C"], ok:["Feito", "#2FBF71"]};
  function ctx(x){ const e = x.e, R = x.R || R_.simular(e), p = R.p || {}, S = seletivo(e);
    return {e, R, p, bens:p.tipo === "icms" || /ind|com|var|dist|agro|min|auto|bebid|alim|farm/i.test(p.seg?.id || p.seg || ""), serv:p.tipo === "iss" || /serv|saude|educ|tec|prof|fin|constr|imob/i.test(p.seg?.id || p.seg || ""),
      real:p.reg === "Lucro real", isRec:S.L.some(l => !l.compra && l.is > 0), isCus:S.L.some(l => l.compra), S}; }
  function itens(x){ const c = ctx(x), st = vir(x.e).chk || {}; return {c, L:CHK.map(m => ({...m, a:m.ap(c), st:st[m.id] || "pend"}))}; }

  /* ---------- 4. Decisões de interpretação (programa de conformidade) ---------- */
  const decs = e => (vir(e).dec || []).filter(d => d && (d.tema || d.interp));

  /* ---------- tela ---------- */
  const inp = (a, v, ph, ed, tipo = "text", w = "") => `<input type="${tipo}" ${tipo === "number" ? 'step="any"' : ""} ${a} value="${esc(v ?? "")}" placeholder="${esc(ph || "")}" ${ed} style="${w}">`;
  function vFicha(x, ed){ const e = x.e, {c, L} = itens(x), S = c.S, C = calendario(e, c.R), D = decs(e), V = vir(e), nPend = L.filter(m => m.a === "sim" && m.st !== "ok").length;
    const kp = (l, v, s, cor) => `<div class="dd-k"><span>${l}</span><b${cor ? ` style="color:${cor}"` : ""}>${v}</b>${s ? `<small>${s}</small>` : ""}</div>`;
    return `<div class="card" style="display:flex;flex-direction:column;gap:12px"><div><div class="eyebrow">Normas de novembro e dezembro de 2026</div><h3 style="margin:2px 0 0">Virada de 2027: o que preparar em ${esc(e.nome || "")}</h3>
        <p class="sub" style="margin:2px 0 0;font-size:12px">Imposto Seletivo (MP 1.399/2026), prazos de pagamento (Ato Conjunto 15/2026), notas fiscais e ERP (NT 2026.011 e NT 008) e programa de conformidade (Ato Conjunto 9/2026). Conferir o texto oficial.</p></div>
      <div class="dd-kpis">${kp("Imposto Seletivo no custo", miP(S.custo), S.custo ? `${miP(S.custo27)} em 2027 (11 meses)` : "sem compras informadas", S.custo ? "var(--bad)" : "")}${kp("Imposto Seletivo a recolher", miP(S.recolhe), S.recolhe ? `${miP(S.recolhe27)} em 2027` : "não fabrica ou importa", "")}${kp("CBS + IBS por mês em 2027", miP(C.mes), "estimativa da simulação")}${kp("Notas fiscais e ERP", `${nPend} pendente(s)`, `de ${L.filter(m => m.a === "sim").length} que se aplicam`, nPend ? "var(--warn)" : "var(--ok)")}${kp("Decisões registradas", D.length, "programa de conformidade", D.length ? "var(--ok)" : "")}</div>

      <details open class="card" style="padding:12px"><summary style="cursor:pointer;font-weight:800;font-size:14px">1. Imposto Seletivo por produto (MP 1.399/2026)</summary>
        <p class="sub" style="margin:6px 0;font-size:12px">Cobrado a partir de 02/02/2027 na fabricação ou importação, uma única vez. Para quem compra, entra no custo <b>sem crédito</b> e ainda compõe a base da CBS e do IBS. A MP precisa virar lei (PL 6.155/2026 no Senado): as alíquotas podem mudar. Valores em R$ mil por ano.</p>
        <div class="tbl"><table><thead><tr><th>Produto</th><th>Papel da empresa</th><th class="dd-num">Valor anual (R$ mil)</th><th class="dd-num">Alíquota</th><th class="dd-num">Seletivo por ano</th><th class="dd-num">% do valor</th><th></th></tr></thead><tbody>
          ${S.L.map((l, i) => `<tr><td><select data-vis="${i}" data-k="cat" ${ed}>${IS_CAT.map(([k, n, a]) => `<option value="${k}" ${l.cat === k ? "selected" : ""}>${esc(n)} (${f1(a)})</option>`).join("")}</select>${l.c[3] ? `<div class="sub" style="margin:2px 0 0;font-size:11px">${esc(l.c[3])}</div>` : ""}</td>
            <td><select data-vis="${i}" data-k="papel" ${ed}><option value="venda" ${!l.compra ? "selected" : ""}>Fabrica ou importa (recolhe)</option><option value="compra" ${l.compra ? "selected" : ""}>Compra para revenda ou uso (custo)</option></select></td>
            <td class="dd-num">${inp(`data-vis="${i}" data-k="valor"`, l.valor, "0", ed, "number", "max-width:120px")}</td><td class="dd-num">${inp(`data-vis="${i}" data-k="al"`, (V.is || [])[i]?.al ?? "", String(l.c[2]).replace(".", ","), ed, "number", "max-width:80px")}</td>
            <td class="dd-num"><b>${miP(l.is)}</b></td><td class="dd-num">${f1(l.al)}</td><td><button type="button" class="btn sm" data-vis-del="${i}" ${ed}>✕</button></td></tr>`).join("") || `<tr><td colspan="7" class="sub">Nenhum produto informado. Inclua os produtos sujeitos ao Imposto Seletivo que a empresa fabrica, importa ou compra.</td></tr>`}
        </tbody></table></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button type="button" class="btn sm" id="vir-is-add" ${ed}>+ Produto</button>
          ${S.custo > 0 ? `<span class="sub" style="margin:0;font-size:12px">Para manter a margem, o preço de venda desses itens precisa absorver ${miP(S.custo)} por ano (${miP(S.custo27)} em 2027), mais a CBS e o IBS sobre esse valor.</span>` : ""}</div></details>

      <details class="card" style="padding:12px"><summary style="cursor:pointer;font-weight:800;font-size:14px">2. Calendário de pagamentos de 2027 (Ato Conjunto RFB/CGIBS 15/2026)</summary>
        <p class="sub" style="margin:6px 0;font-size:12px">Regime transitório de janeiro a outubro de 2027. A estimativa de cada mês vence no último dia útil do mês seguinte (o IBS de janeiro a março não tem estimativa); pagar o saldo integral nesse prazo dispensa a estimativa. Vencimento em dia não útil antecipa. Valores estimados pela simulação (CBS + IBS líquidos de 2027 ÷ 12): ajuste pela apuração real.</p>
        <div class="tbl"><table><thead><tr><th>Apuração</th><th>Estimativa até</th><th>Saldo da CBS até</th><th>Saldo do IBS até</th><th class="dd-num">CBS do mês</th><th class="dd-num">IBS do mês</th></tr></thead><tbody>
          ${C.L.map(l => `<tr><td><b>${esc(l.nome)}</b></td><td>${fmtD(l.est)}${l.estIbs ? "" : " <small class=\"sub\">(só CBS)</small>"}</td><td>${fmtD(l.sCbs)}</td><td>${fmtD(l.sIbs)}</td><td class="dd-num">${miP(l.cbs)}</td><td class="dd-num">${miP(l.ibs)}</td></tr>`).join("")}
          <tr><td><b>novembro e dezembro</b></td><td colspan="5" class="sub">regra geral, a regulamentar</td></tr></tbody></table></div>
        <p class="sub" style="margin:0;font-size:11.5px">Feriados nacionais considerados. Feriados estaduais e municipais não mudam o vencimento federal, mas confira o calendário oficial publicado.</p></details>

      <details class="card" style="padding:12px"><summary style="cursor:pointer;font-weight:800;font-size:14px">3. Notas fiscais e ERP: lista de verificação</summary>
        <div class="tbl"><table><thead><tr><th>Aplica-se</th><th>Tema</th><th>O que fazer</th><th>Prazo</th><th>Situação</th></tr></thead><tbody>
          ${[...L].sort((a, b) => ["sim", "verificar", "nao"].indexOf(a.a) - ["sim", "verificar", "nao"].indexOf(b.a)).map(m => `<tr style="${m.a === "nao" ? "opacity:.55" : ""}"><td style="font-size:12px;font-weight:700;color:${m.a === "sim" ? "#E5484D" : m.a === "verificar" ? "#F5B14C" : "#5A6578"}">${m.a === "sim" ? "Sim" : m.a === "verificar" ? "Verificar" : "Não"}</td><td style="font-size:12.5px"><b>${esc(m.tema)}</b></td><td style="font-size:12px">${esc(m.faz)}</td><td style="font-size:12px;white-space:nowrap">${fmtD(m.prazo)}</td>
            <td><select data-vchk="${m.id}" ${ed} style="color:${ST[m.st][1]};font-weight:700">${Object.entries(ST).map(([k, [n]]) => `<option value="${k}" ${m.st === k ? "selected" : ""}>${n}</option>`).join("")}</select></td></tr>`).join("")}
        </tbody></table></div>
        <div><button type="button" class="btn sm primary" id="vir-plano" ${ed}>Incluir pendências no plano de ação</button></div></details>

      <details class="card" style="padding:12px"><summary style="cursor:pointer;font-weight:800;font-size:14px">4. Decisões de interpretação (programa de conformidade de 2027)</summary>
        <p class="sub" style="margin:6px 0;font-size:12px">Pelo Ato Conjunto RFB/CGIBS 9/2026, até 31/12/2027 a interpretação razoável e fundamentada de ponto ainda não regulamentado não gera multa por obrigação acessória, se cumpridas as condições (entre elas, não haver regra na data do fato e não haver intenção de reduzir o tributo). Não dispensa o tributo. Registre cada escolha com o fundamento e guarde os documentos.</p>
        <div class="tbl"><table><thead><tr><th>Data</th><th>Tema</th><th>Dúvida</th><th>Interpretação adotada</th><th>Fundamento</th><th>Responsável</th><th>Documentos</th><th></th></tr></thead><tbody>
          ${(V.dec || []).map((d, i) => `<tr>${[["data", "date", "130px"], ["tema", "text", "140px"], ["duvida", "text", "180px"], ["interp", "text", "200px"], ["fund", "text", "160px"], ["resp", "text", "120px"], ["doc", "text", "140px"]].map(([k, t, w]) => `<td>${inp(`data-vdec="${i}" data-k="${k}"`, d[k], "", ed, t, `min-width:${w}`)}</td>`).join("")}<td><button type="button" class="btn sm" data-vdec-del="${i}" ${ed}>✕</button></td></tr>`).join("") || `<tr><td colspan="8" class="sub">Nenhuma decisão registrada.</td></tr>`}
        </tbody></table></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm" id="vir-dec-add" ${ed}>+ Decisão</button><button type="button" class="btn sm" id="vir-xlsx">Registro em Excel</button></div></details></div>`; }

  function bindFicha(h, x, salvar){ const e = x.e, V = () => ({...vir(e)}), put = o => salvar({vir:{...V(), ...o}});
    const add = $("#vir-is-add", h); if (add) add.onclick = () => put({is:[...(V().is || []), {cat:"cer", papel:"compra", valor:"", al:""}]});
    $$("[data-vis]", h).forEach(i => i.onchange = () => { const L = [...(V().is || [])], k = +i.dataset.vis; L[k] = {...L[k], [i.dataset.k]:i.value}; if (i.dataset.k === "cat") L[k].al = ""; put({is:L}); });
    $$("[data-vis-del]", h).forEach(b => b.onclick = () => put({is:(V().is || []).filter((_, k) => k !== +b.dataset.visDel)}));
    $$("[data-vchk]", h).forEach(i => i.onchange = () => put({chk:{...(V().chk || {}), [i.dataset.vchk]:i.value}}));
    const dd = $("#vir-dec-add", h); if (dd) dd.onclick = () => put({dec:[...(V().dec || []), {data:new Date().toISOString().slice(0, 10), tema:"", duvida:"", interp:"", fund:"", resp:"", doc:""}]});
    $$("[data-vdec]", h).forEach(i => i.onchange = () => { const L = [...(V().dec || [])], k = +i.dataset.vdec; L[k] = {...L[k], [i.dataset.k]:i.value}; put({dec:L}); });
    $$("[data-vdec-del]", h).forEach(b => b.onclick = () => put({dec:(V().dec || []).filter((_, k) => k !== +b.dataset.vdecDel)}));
    const xl = $("#vir-xlsx", h); if (xl) xl.onclick = () => xlsxDec(x).catch(er => { console.error(er); toast("Não foi possível gerar a planilha"); });
    const pl = $("#vir-plano", h); if (pl) pl.onclick = () => { const atual = dado(e, "plano") || [], novos = tarefas(x).filter(t => !atual.some(a => a.txt === t.txt)); salvar({plano:[...atual, ...novos]}).then(() => toast(`${novos.length} ação(ões) incluída(s) no plano`)); }; }

  /* registro das decisões em Excel */
  async function xlsxDec(x){ const e = x.e, nome = e.nome || "empresa", T = v => ({v, s:"t"}), Hd = v => ({v, s:"h"});
    const L = [[T("Registro de decisões de interpretação · programa de conformidade de 2027")], [`${nome} · Ato Conjunto RFB/CGIBS 9/2026 · guardar com os documentos de suporte`], [],
      ["Data", "Tema", "Dúvida (ponto não regulamentado)", "Interpretação adotada", "Fundamento (norma, parecer, manifestação técnica)", "Responsável", "Documentos de suporte"].map(Hd),
      ...(vir(e).dec || []).map(d => [fmtD(d.data), d.tema || "", d.duvida || "", d.interp || "", d.fund || "", d.resp || "", d.doc || ""]), [],
      ["Condições do programa (resumo): ponto sem regulamentação na data do fato, interpretação razoável e fundamentada, sem intenção de reduzir ou suprimir tributo ou informação. Conferir o texto do Ato Conjunto."]];
    await rptSave(KT_XLSX.gerar([{nome:"Decisões", larguras:[12, 24, 40, 40, 36, 18, 30], linhas:L, congela:[4, 0]}]), `Kinsey_decisoes_interpretacao_${String(nome).replace(/[^\w]+/g, "_")}.xlsx`, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"); }

  /* plano de ação: pendências da lista que se aplicam */
  function tarefas(x){ const {L} = itens(x); return L.filter(m => m.a === "sim" && m.st !== "ok").map((m, i) => ({id:`v${Date.now().toString(36)}${i}`, txt:`Virada 2027 · ${m.tema}: ${m.faz}`, area:"Virada 2027", prazo:m.prazo, resp:"", status:"aberta", aprov:null})); }
  /* pontos de atenção */
  function flags(x){ try{ const {c, L} = itens(x), out = [], S = c.S, pend = L.filter(m => m.a === "sim" && m.st !== "ok");
      if (S.custo > 0) out.push({lvl:"alto", t:`Imposto Seletivo no custo de compra: ${miP(S.custo)} por ano, sem crédito (MP 1.399/2026, a partir de 02/02/2027)`, rec:"Repassar ao preço de venda dos itens afetados e rever contratos de fornecimento"});
      if (S.recolhe > 0) out.push({lvl:"alto", t:`Imposto Seletivo a recolher: ${miP(S.recolhe)} por ano`, rec:"Configurar a nota fiscal e a apuração do Seletivo antes de 02/02/2027"});
      if (pend.length) out.push({lvl:"medio", t:`Notas fiscais e ERP: ${pend.length} item(ns) pendente(s) para a virada de 2027`, rec:pend.slice(0, 3).map(m => m.tema).join("; ")});
      out.push({lvl:"medio", t:"Prazos transitórios de pagamento da CBS e do IBS em 2027 (Ato Conjunto 15/2026)", rec:"Ajustar o calendário fiscal e o fluxo de caixa de janeiro a outubro de 2027"});
      return out; }catch(er){ console.warn(er); return []; } }
  /* dossiê em PDF */
  function secaoPdf(P, x, sec, tab, par){ const e = x.e, {c, L} = itens(x), S = c.S, C = calendario(e, c.R), D = decs(e); sec("Virada de 2027: Imposto Seletivo, pagamentos, notas fiscais e conformidade");
    par("Normas de novembro e dezembro de 2026: MP 1.399/2026 (Imposto Seletivo, efeitos a partir de 02/02/2027), Ato Conjunto RFB/CGIBS 15/2026 (prazos transitórios de pagamento de janeiro a outubro de 2027), NT 2026.011 (NF-e) e NT 008 (NFS-e), e Ato Conjunto RFB/CGIBS 9/2026 (programa de conformidade de 2027).", {size:9});
    if (S.L.length) tab(P, ["Produto", "Papel", "Valor anual", "Alíquota", "Seletivo por ano"], S.L.map(l => [l.c[1], l.compra ? "compra (custo)" : "fabrica ou importa", miP(l.v), f1(l.al), miP(l.is)]), [.32, .2, .16, .12, .2]);
    tab(P, ["Apuração", "Estimativa", "Saldo CBS", "Saldo IBS", "CBS + IBS do mês"], C.L.map(l => [l.nome, fmtD(l.est), fmtD(l.sCbs), fmtD(l.sIbs), miP(l.cbs + l.ibs)]), [.18, .18, .18, .18, .28]);
    const A = L.filter(m => m.a !== "nao"); tab(P, ["Situação", "Tema", "O que fazer", "Prazo"], A.map(m => [ST[m.st][0], m.tema, m.faz, fmtD(m.prazo)]), [.13, .25, .5, .12]);
    if (D.length) tab(P, ["Data", "Tema", "Interpretação adotada", "Fundamento"], D.map(d => [fmtD(d.data), d.tema || "", d.interp || "", d.fund || ""]), [.12, .22, .4, .26]);
    else par("Nenhuma decisão de interpretação registrada até o momento.", {size:8.5}); }

  { const _b = R_.bandeiras; R_.bandeiras = function(e, R){ const F = _b.apply(this, arguments); return [...F, ...flags({e, R})]; }; }
  window.KT_RTFICHA_EXTRA = {...(window.KT_RTFICHA_EXTRA || {}), virada27:{n:"Virada 2027", view:vFicha, bind:bindFicha}};
  window.KT_RTVIR = {IS_CAT, seletivo, calendario, CHK, itens, tarefas, flags, secaoPdf, vFicha, xlsxDec};
})();
