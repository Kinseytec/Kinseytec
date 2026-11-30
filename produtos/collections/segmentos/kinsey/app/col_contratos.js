/* ================= KINSEY COLLECTIONS · LEITURA DE CONTRATOS =================
   Importa o contrato (PDF com texto, Word ou texto colado) e extrai: partes e CNPJs, valor, vencimentos e parcelas,
   multa, juros, índice de correção, honorários, garantias, vencimento antecipado, foro, testemunhas e assinatura
   eletrônica, cessão do crédito (FIDC, notificação do devedor) e lastro de consignação.
   Com isso indica a via de cobrança (execução de título extrajudicial, monitória, cobrança ou habilitação em
   recuperação judicial), o prazo prescricional e os parâmetros de cálculo, que podem ir direto para o cálculo ou
   para os títulos da carteira. É leitura de apoio: a validação é sempre da advogada responsável técnica. */
if (window.KT_COL && window.KT_CALC) (() => {
  const C = KT_COL, {brl, dBR, hoje, nrm, valor, data} = C;
  const num = s => parseFloat(String(s).replace(/\./g, "").replace(",", "."));
  const perto = (t, re, alvo, n = 160) => { const out = []; let m; const g = new RegExp(re.source, "g"); while ((m = g.exec(t))){ const j = t.slice(Math.max(0, m.index - n), m.index + n), x = j.match(alvo); if (x) out.push(x); } return out; };
  function analisa(texto){
    const t = nrm(texto).replace(/\s+/g, " "), raw = String(texto).replace(/\s+/g, " ");
    const docs = [...new Set((raw.match(/\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}/g) || []))];
    const partes = docs.slice(0, 6).map(d => { const i = raw.indexOf(d), antes = raw.slice(Math.max(0, i - 220), i); const m = antes.match(/([A-ZÀ-Ú0-9][A-ZÀ-Ú0-9&.,\- ]{4,90}(LTDA|S\.?A\.?|EIRELI|ME|EPP|FIDC|FUNDO[^,]*|COOPERATIVA[^,]*|HOSPITAL[^,]*))/g); return {doc:d, nome:m ? m[m.length - 1].split(/\.\s+(?=[A-ZÀ-Ú])/).pop().replace(/^(e|E)\s+/, "").trim() : ""}; });
    const valores = (raw.match(/R\$\s?[\d.]+,\d{2}/g) || []).map(v => valor(v)).filter(Boolean);
    const vTotal = (perto(raw, /(valor total|valor do contrato|pre[cç]o total|montante|valor de)/i, /R\$\s?[\d.]+,\d{2}/)[0] || [])[0];
    const multa = (perto(t, /multa/, /(\d{1,2}(?:[.,]\d{1,2})?)\s?(%|por cento)/)[0] || [])[1];
    const jm = perto(t, /juros/, /(\d{1,2}(?:[.,]\d{1,3})?)\s?(%|por cento)\s?(ao mes|a\.?\s?m\.?|ao ano|a\.?\s?a\.?|mensa|anua)/)[0];
    const juros = jm ? {taxa:num(jm[1]) / (/ano|a\.?\s?a|anua/.test(jm[3]) ? 12 : 1), txt:jm[0]} : null;
    const idx = (perto(t, /(corre[cç][aã]o|reajust|atualiza)/, /\b(igp-?m|ipca-?e|ipca-?15|ipca|inpc|cdi|selic|\btr\b|igp-?di)\b/)[0] || [])[1];
    const honor = (perto(t, /honor[aá]rios/, /(\d{1,2}(?:[.,]\d{1,2})?)\s?(%|por cento)/)[0] || [])[1];
    const venc = [...new Set((perto(raw, /vencimento|vencer|vencíve|pagamento em|pag[aá]vel/i, /\d{1,2}\/\d{1,2}\/\d{4}/g, 120) || []).flat())].map(data).filter(Boolean).sort();
    const parcelas = (t.match(/(\d{1,3})\s?\(?[a-z ]*\)?\s?(parcelas|prestac)/) || [])[1];
    const tem = re => re.test(t);
    const gar = [["aval", /\baval|avalista/], ["fiança", /fian[cç]a|fiador/], ["alienação fiduciária", /aliena[cç][aã]o fiduci/], ["cessão fiduciária de recebíveis", /cess[aã]o fiduci/], ["hipoteca", /hipotec/], ["penhor", /\bpenhor/], ["nota promissória", /nota promiss/], ["caução", /cau[cç][aã]o/]].filter(([, re]) => tem(re)).map(([n]) => n);
    const testemunhas = tem(/testemunha/), eletr = tem(/assinatura eletr|assinado eletronicamente|docusign|clicksign|d4sign|icp-?brasil|certificado digital/);
    const confissao = tem(/confiss[aã]o de d[ií]vida|reconhece e confessa/), duplicata = tem(/duplicata/), aceite = tem(/\baceite\b|aceita a duplicata/), nf = tem(/nota fiscal|nf-?e/);
    const cessao = tem(/cess[aã]o de cr[eé]dito|cedente|cession[aá]ri|fundo de investimento em direitos credit|\bfidc\b/), notifCessao = tem(/notifica[cç][aã]o (da|de) cess|art\.? ?290/);
    const consig = tem(/consigna[cç]|consignad|relat[oó]rio de consumo|opme|material implant/), rj = tem(/recupera[cç][aã]o judicial|recuperanda/);
    const antecip = tem(/vencimento antecipado|vencer[aã]o antecipadamente|antecipa[cç][aã]o do vencimento/), foro = (raw.match(/foro (da comarca )?de ([A-ZÀ-Úa-zà-ú\/ ]{3,40})/i) || [])[2], arbitr = tem(/arbitra(gem|l)/);
    /* via de cobrança */
    const executivo = (confissao || testemunhas || eletr) && !rj, dupExec = duplicata && (aceite || tem(/comprovante de entrega|canhoto|protest/));
    const via = rj ? "Habilitação ou divergência de crédito na recuperação judicial (Lei 11.101/2005, arts. 7º a 10)" : executivo || dupExec ? "Execução de título extrajudicial (CPC, art. 784" + (dupExec ? "; Lei 5.474/1968, art. 15" : ", III") + ")" : (nf || valores.length) ? "Ação monitória (CPC, art. 700): prova escrita sem eficácia de título executivo" : "Ação de cobrança (procedimento comum)";
    const prazoAnos = duplicata ? 3 : tem(/nota promiss|cheque/) ? 3 : 5, baseP = venc[venc.length - 1] || "";
    const prescr = baseP ? C.addDias(baseP, Math.round(prazoAnos * 365.25)) : "";
    const alertas = [];
    if (cessao && !notifCessao) alertas.push("Crédito cedido: confira a notificação do devedor sobre a cessão (Código Civil, art. 290) antes de cobrar em nome do cessionário.");
    if (consig) alertas.push("Material em consignação: o lastro é o relatório de consumo do hospital com a nota fiscal de faturamento; reúna os dois por título.");
    if (!testemunhas && !eletr && !confissao && !dupExec) alertas.push("Sem testemunhas, assinatura eletrônica ou aceite: o documento pode não ter força executiva; considerar monitória ou obter confissão de dívida no acordo.");
    if (prescr && C.dias(hoje(), prescr) < 180) alertas.push(`Prescrição estimada em ${dBR(prescr)} (${prazoAnos} anos do vencimento): ${C.dias(hoje(), prescr) < 0 ? "possivelmente já prescrito; verificar causas interruptivas" : "priorizar protesto ou ação para interromper"} (Código Civil, art. 202).`);
    if (juros && juros.taxa > 1) alertas.push("Juros acima de 1% ao mês: confira a natureza das partes (Lei 14.905/2024 afastou a Lei de Usura entre pessoas jurídicas).");
    if (arbitr) alertas.push("Cláusula arbitral: a execução de título é admitida, mas a discussão de mérito pode ir à arbitragem.");
    return {partes, valores, vTotal:vTotal ? valor(vTotal) : (valores.length ? Math.max(...valores) : null), multa:multa ? num(multa) : null, juros, indice:idx ? idx.replace(/-/g, "").toUpperCase() : null, honor:honor ? num(honor) : null, venc, parcelas:parcelas ? +parcelas : null,
      gar, testemunhas, eletr, confissao, duplicata, aceite, cessao, notifCessao, consig, rj, antecip, foro, arbitr, via, prazoAnos, prescr, alertas};
  }
  const IDXMAP = {IGPM:"IGPM", IPCA:"IPCA", IPCAE:"IPCAE", IPCA15:"IPCA15", INPC:"INPC", CDI:"CDI", SELIC:"SELIC"};
  const params = a => ({indice:IDXMAP[a.indice] || "IPCA", juros:a.juros ? {modo:"contratual", taxa:a.juros.taxa, cap:"simples"} : {modo:"legal"}, multa:a.multa ?? 0, honor:a.honor ?? 0});
  function resumoTxt(a, nome){
    return [`ANÁLISE DO CONTRATO · ${nome || ""}`, `Partes: ${a.partes.map(p => `${p.nome || "—"} (${p.doc})`).join("; ") || "não identificadas"}`, `Valor: ${a.vTotal ? brl(a.vTotal) : "—"}${a.parcelas ? ` · ${a.parcelas} parcelas` : ""}`, `Vencimentos: ${a.venc.map(dBR).join(", ") || "—"}`,
      `Multa: ${a.multa != null ? fmt(a.multa, 2) + "%" : "não encontrada"} · Juros: ${a.juros ? fmt(a.juros.taxa, 2) + "% ao mês" : "não pactuados (juros legais)"} · Correção: ${a.indice || "não pactuada (IPCA, Código Civil, art. 389)"} · Honorários: ${a.honor != null ? fmt(a.honor, 2) + "%" : "—"}`,
      `Garantias: ${a.gar.join(", ") || "nenhuma identificada"} · Vencimento antecipado: ${a.antecip ? "sim" : "não"} · Foro: ${a.foro || "—"}${a.arbitr ? " · arbitragem" : ""}`,
      `Formalização: ${[a.testemunhas && "duas testemunhas", a.eletr && "assinatura eletrônica", a.confissao && "confissão de dívida", a.duplicata && "duplicata" + (a.aceite ? " com aceite" : "")].filter(Boolean).join(", ") || "sem elementos de título executivo"}`,
      `Cessão: ${a.cessao ? (a.notifCessao ? "crédito cedido, com notificação prevista" : "crédito cedido, notificação do devedor a conferir") : "não"}`,
      `Via sugerida: ${a.via}`, `Prescrição: ${a.prazoAnos} anos${a.prescr ? ` · estimada em ${dBR(a.prescr)}` : ""}`, ...(a.alertas.length ? ["Alertas:", ...a.alertas.map(x => "• " + x)] : []), "", "Leitura automática de apoio; validação da advogada responsável técnica."].join("\n");
  }

  function render(host){
    const L = C.lista("ctr").sort((a, b) => String(b.criadoEm).localeCompare(a.criadoEm));
    host.innerHTML = `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="head" style="margin:0"><div><div class="eyebrow">Recuperação · contratos</div><h3>Leitura de contratos</h3><p class="sub" style="margin:2px 0 0">Importe o contrato, a duplicata, a confissão de dívida ou o termo de cessão. O sistema extrai as cláusulas de cobrança, indica a via judicial e leva os parâmetros para o cálculo.</p></div></div>
      <div class="form"><div class="fld"><label for="kct-f">Arquivo (PDF com texto, Word, TXT)</label><input type="file" id="kct-f" accept=".pdf,.docx,.txt"></div>
        <div class="fld"><label for="kct-o">Vincular à carteira</label><select id="kct-o"><option value="">—</option>${C.ops().map(o => `<option value="${o.id}">${esc(o.nome)}</option>`).join("")}</select></div>
        <div class="fld full"><label for="kct-t">Ou cole o texto do contrato</label><textarea id="kct-t" rows="5"></textarea></div>
        <div class="fld full kc-row"><button type="button" class="btn primary" id="kct-go">Analisar</button></div></div></div><div id="kct-r"></div>
      <div class="card" style="display:flex;flex-direction:column;gap:8px"><div class="eyebrow">Contratos analisados</div>${L.length ? `<div class="kc-wrap"><table class="kc-tbl"><thead><tr><th>Data</th><th>Contrato</th><th>Carteira</th><th>Via sugerida</th></tr></thead><tbody>${L.map(x => `<tr data-k="${x.id}"><td>${dt(x.criadoEm)}</td><td>${esc(x.nome)}</td><td>${esc(C.byId(x.opId)?.nome || "—")}</td><td>${esc((x.a?.via || "").split("(")[0])}</td></tr>`).join("")}</tbody></table></div>` : `<p class="sub">Nenhum contrato analisado.</p>`}</div>`;
    $("#kct-go").onclick = async () => { const f = $("#kct-f").files[0]; let tx = $("#kct-t").value; const nome = f ? f.name : "Texto colado";
      try{ if (f) tx = await C.lerTexto(f); }catch(e){ toast("Não foi possível ler o arquivo"); return; }
      if (!tx || tx.trim().length < 80){ toast(f ? "Arquivo sem texto legível (PDF digitalizado?). Cole o texto." : "Cole o texto do contrato"); return; }
      const a = analisa(tx), id = C.novoId("ctr"); await C.grava(id, {tipo:"ctr", nome, opId:$("#kct-o").value, a, resumo:{via:a.via}, trecho:tx.slice(0, 20000)}); mostra({id, nome, a, opId:$("#kct-o").value}); };
    $$("[data-k]", host).forEach(r => r.onclick = () => mostra(C.byId(r.dataset.k)));
  }
  function mostra(x){
    const a = x.a, host = $("#kct-r"), txt = resumoTxt(a, x.nome), p = params(a), op = C.byId(x.opId);
    const out = `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="kc-kpis"><div class="kc-kpi"><span>Valor</span><b>${a.vTotal ? brl(a.vTotal) : "—"}</b></div><div class="kc-kpi"><span>Multa · juros</span><b>${a.multa != null ? fmt(a.multa, 1) + "%" : "—"} · ${a.juros ? fmt(a.juros.taxa, 2) + "% a.m." : "legais"}</b></div><div class="kc-kpi"><span>Correção</span><b>${esc(a.indice || "IPCA (lei)")}</b></div><div class="kc-kpi"><span>Prescrição</span><b class="g">${a.prescr ? dBR(a.prescr) : "—"}</b><small>${a.prazoAnos} anos</small></div></div>
      <div class="banner"><b>Via sugerida:</b> ${esc(a.via)}</div>${a.alertas.map(t => `<div class="banner" style="border-color:var(--warn)">${esc(t)}</div>`).join("")}
      <div class="kc-pre">${esc(txt)}</div><div class="kc-row"><button type="button" class="btn" id="kcr-cp">Copiar análise</button><button type="button" class="btn primary" id="kcr-c">Levar parâmetros ao cálculo</button>${op ? `<button type="button" class="btn" id="kcr-op">Aplicar como padrão da carteira</button>` : ""}<button type="button" class="btn gold" id="kcr-w">Parecer em Word</button></div></div>`;
    if (host) host.innerHTML = out; else sheet(`<div class="sheet-h"><div><div class="eyebrow">Contrato</div><h2>${esc(x.nome)}</h2></div></div><div class="sheet-b" id="kct-r">${out}</div>`);
    $("#kcr-cp").onclick = () => C.copia(txt);
    $("#kcr-c").onclick = () => { $("#layer").innerHTML = ""; S.kcCalc = {...S.kcCalc, ...p, principal:a.vTotal || S.kcCalc.principal, venc:a.venc[a.venc.length - 1] || S.kcCalc.venc, base:hoje(), titId:""}; C.abrir("carteiras", "calculos"); };
    if ($("#kcr-op")) $("#kcr-op").onclick = () => C.altera(op.id, {calcPadrao:p}).then(() => toast("Parâmetros aplicados à carteira"));
    $("#kcr-w").onclick = () => C.baixaDocx(txt.split("\n").map((l, i) => ({t:l || " ", b:i === 0 || /^(Via sugerida|Alertas)/.test(l)})), {header:"Kinsey Collections · análise de contrato", titulo:"Análise de contrato"}, "analise_" + x.nome);
  }
  C.aba("carteiras", "contratos", "Contratos", render, 40);
  window.KT_CTR = {analisa, params, resumoTxt};
})();
