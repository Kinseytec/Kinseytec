/* ================= REFORMA TRIBUTÁRIA · CURSO EM 10 MINUTOS E VÍDEO PARA O YOUTUBE =================
   Aba "Curso" na Reforma tributária: 10 capítulos (cerca de 1 minuto cada) com slide, roteiro de narração e legenda.
   - Assistir no sistema: os slides avançam sozinhos e a narração é lida pela voz do navegador (pt-BR), com legenda.
   - Vídeo para o YouTube: grava os slides com legendas em vídeo WebM 1280×720 (aceito pelo YouTube), mais a legenda
     .srt, o roteiro em texto e título, descrição, capítulos e tags prontos. Para não gerar vídeo de versão em
     andamento, o botão só é liberado no sistema publicado (endereço https do Firebase Hosting ou domínio próprio),
     nunca no arquivo local nem em teste. A gravação acontece em tempo real (cerca de 10 minutos) com a aba aberta.
   Conteúdo da base normativa consolidada até set/2026; alíquotas como projeção até a resolução do Senado. */
if (window.RT_BASE && typeof EXT_VIEWS !== "undefined") (() => {
  const B = RT_BASE, W = 1280, H = 720, WPS = 2.5; /* 150 palavras por minuto */
  const CAP = [
    ["Reforma tributária: a decisão é da diretoria", ["5 tributos viram 3", "Transição de 2026 a 2033", "Preço, custo, caixa, contrato e estrutura mudam juntos"],
      "A reforma tributária do consumo já está na Constituição e em lei complementar. Ela não é um ajuste do departamento fiscal. É uma decisão de diretoria, porque muda ao mesmo tempo o preço, o custo, o caixa, os contratos e a estrutura societária. Neste vídeo, em dez minutos, você vai entender o que muda, quando muda, quem tende a ganhar, quem tende a perder e o que a sua empresa precisa decidir antes de 2027."],
    ["O que muda: CBS, IBS e Imposto Seletivo", ["CBS substitui PIS e Cofins (federal)", "IBS substitui ICMS e ISS (estados e municípios)", "Imposto Seletivo sobre bens prejudiciais", "IPI a zero, salvo para proteger a Zona Franca"],
      "Cinco tributos sobre o consumo dão lugar a três. A CBS, federal, substitui PIS e Cofins. O IBS, de estados e municípios, substitui ICMS e ISS. E o Imposto Seletivo incide sobre bens prejudiciais à saúde ou ao meio ambiente, como cigarro, bebidas e veículos. O IPI fica com alíquota zero, mantido só para preservar a Zona Franca de Manaus. A alíquota de referência ainda é projeção, perto de vinte e seis e meio por cento somadas, cobrada por fora do preço."],
    ["O relógio: 2026 a 2033", ["2026: teste, sem sanção", "2027: CBS cheia, PIS e Cofins extintos", "2029 a 2032: ICMS e ISS caem 10% ao ano", "2033: sistema pleno"],
      "Este é o relógio da reforma. Dois mil e vinte e seis é o ano de teste: CBS a zero vírgula nove e IBS a zero vírgula um, compensáveis, sem sanção. Em dois mil e vinte e sete a CBS entra cheia, PIS e Cofins deixam de existir e começa o split payment. De dois mil e vinte e nove a dois mil e trinta e dois, o ICMS e o ISS caem dez por cento ao ano enquanto o IBS sobe. Em dois mil e trinta e três o sistema está pleno. O erro de hoje é barato. Em dois mil e vinte e sete, ele custa o valor cheio."],
    ["Crédito amplo: quem ganha e quem perde", ["Crédito sobre quase tudo o que se compra", "Energia, frete, uso e consumo, ativo", "Cadeia longa e indústria tendem a ganhar", "Custo em folha tende a perder"],
      "O princípio que mais muda o resultado é o crédito amplo. A empresa passa a se creditar de quase tudo o que compra para a atividade: insumos, energia, frete, manutenção, serviços, uso e consumo e ativo imobilizado. Quem compra muito insumo tributado, como a indústria, tende a ganhar. Quem concentra custo em folha, como os serviços, tende a perder, porque salário não gera crédito. Mas direção e tamanho dependem do custo, do mix e do estado de cada empresa. Só o cálculo com os dados reais responde."],
    ["Tributação no destino e o fim dos benefícios", ["Imposto devido onde se consome", "Benefícios de ICMS acabam até 2032", "Vantagem de origem perde sustentação", "Fim da substituição tributária e do DIFAL"],
      "O imposto passa a ser devido no destino, onde o bem é consumido, e não onde é produzido. Toda vantagem de preço construída sobre incentivo estadual de origem perde sustentação, e os benefícios de ICMS se extinguem de forma escalonada até dois mil e trinta e dois. Acabam também a substituição tributária e o diferencial de alíquota. Para quem tem centro de distribuição posicionado por razão fiscal, a pergunta é direta: quando o benefício acabar, o preço de hoje ainda fecha?"],
    ["Split payment: não é imposto a mais, é o caixa que muda", ["Forma de pagar a CBS e o IBS, não um tributo novo", "O banco separa o tributo no Pix, cartão e boleto", "No extrato entra o valor sem o tributo", "Apuração desconta o que já foi pago"],
      "Uma dúvida comum: o split payment é um imposto a mais? Não. É uma nova forma de pagar a CBS e o IBS que a reforma já prevê. Quando o cliente paga por Pix, cartão, boleto ou transferência, o banco separa a parte do tributo e manda direto ao governo. Numa nota de mil e duzentos e sessenta e cinco reais, com duzentos e sessenta e cinco de tributo, entram mil reais no extrato da empresa. No fim do mês, a apuração desconta o que já foi recolhido, e ninguém paga duas vezes. O que muda é o caixa: o tributo sai no recebimento, e não cerca de quarenta dias depois. Por isso, é preciso prever capital de giro e testar os sistemas ainda em dois mil e vinte e seis."],
    ["Simples Nacional e a cadeia de fornecedores", ["Crédito limitado ao pago no Simples", "Fornecedor pode sair da cadeia", "Opção pelo regime regular", "Decisão exige número"],
      "O Simples Nacional continua, mas quem compra de um optante tem crédito limitado ao que foi pago no regime. Para o cliente do regime regular, o fornecedor do Simples pode ficar mais caro sem mudar o preço. O optante pode escolher recolher CBS e IBS por fora. Ficar ou sair não é decisão de opinião: exige comparar os dois cenários com os números da empresa. E, do lado de quem compra, o crédito depende do fornecedor ter pago o tributo."],
    ["Zona Franca de Manaus", ["Preservada até 2073", "De isenção para crédito presumido", "Habilitação na Suframa", "Comprovação do internamento"],
      "A Zona Franca de Manaus foi preservada até dois mil e setenta e três. Mas o incentivo mudou de natureza: sai a isenção de IPI e o crédito estímulo de ICMS, entram suspensão, alíquota zero e crédito presumido dentro da própria apuração. Na venda para fora, o crédito presumido de IBS vai de cinquenta e cinco a cem por cento do saldo devedor, conforme o bem. Tudo depende de habilitação na Suframa, projeto aprovado e comprovação do internamento. Benefício preservado não significa benefício livre."],
    ["O que decidir antes de 2027", ["Recalcular custo e preço por produto", "Cláusula de reequilíbrio nos contratos", "ERP com CBS, IBS e cClassTrib", "Recuperar créditos de PIS e Cofins"],
      "O que a empresa precisa decidir antes de dois mil e vinte e sete? Recalcular custo e preço produto a produto, com o tributo por fora. Revisar os contratos longos, que raramente têm cláusula de reequilíbrio tributário. Preparar o sistema para os novos campos e testar na apuração assistida. E recuperar créditos de PIS e Cofins enquanto eles existem. Depois de dois mil e vinte e sete, a empresa não decide mais: ela reage."],
    ["Diagnóstico com os dados da sua empresa", ["Apuração comparada hoje × 2027–2033", "Créditos, erros e oportunidades", "Contratos e Zona Franca", "Dossiê com memória de cálculo"],
      "A Kinsey transforma a lei em número. Com as notas fiscais e o SPED da sua empresa, fazemos a apuração comparada entre o modelo atual e o novo, ano a ano de dois mil e vinte e seis a dois mil e trinta e três, com os créditos de hoje e de amanhã, os erros e oportunidades de recálculo, a análise dos contratos e o efeito no resultado, no caixa e no valor da empresa. A pergunta não é se muda. É quanto muda, no seu produto, no seu estado e no seu contrato. Fale com a Kinsey."]];
  const frases = t => t.match(/[^.!?]+[.!?]+/g).map(s => s.trim());
  const dur = t => Math.max(3, t.split(/\s+/).length / WPS);
  const tempos = () => { let t = 0; return CAP.map(c => { const fs = frases(c[2]).map(f => { const o = {f, i:t, d:dur(f)}; t += o.d; return o; }); return {fs, ini:fs[0].i, fim:t}; }); };
  const total = () => tempos().slice(-1)[0].fim;
  const hms = s => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const publicado = () => location.protocol === "https:" && !/^(localhost|127\.|0\.0\.0\.0)/.test(location.hostname);
  /* ---------- desenho do slide ---------- */
  function wrap(ctx, t, mw){ const L = []; let l = ""; t.split(" ").forEach(w => { const x = l ? l + " " + w : w; if (ctx.measureText(x).width > mw && l){ L.push(l); l = w; } else l = x; }); if (l) L.push(l); return L; }
  function slide(ctx, i, leg, prog){ const c = CAP[i]; ctx.fillStyle = "#011F4B"; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(56,182,255,.10)"; ctx.lineWidth = 2; for (let k = 0; k < 4; k++){ ctx.beginPath(); ctx.ellipse(1080, 170, 260 - k * 40, 110 - k * 14, k * .7, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = "#38B6FF"; ctx.fillRect(0, 0, W, 6);
    ctx.font = "700 20px Montserrat, Arial, sans-serif"; ctx.fillStyle = "#7CCBFF"; ctx.fillText(`KINSEY BR · REFORMA TRIBUTÁRIA · ${i + 1}/${CAP.length}`, 70, 70);
    ctx.font = "700 48px Montserrat, Arial, sans-serif"; ctx.fillStyle = "#FFFFFF"; wrap(ctx, c[0], 1000).forEach((l, k) => ctx.fillText(l, 70, 140 + k * 58));
    ctx.font = "500 32px Montserrat, Arial, sans-serif"; c[1].forEach((b, k) => { ctx.fillStyle = "#38B6FF"; ctx.beginPath(); ctx.arc(84, 292 + k * 66, 8, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#E6E8EC"; ctx.fillText(b, 110, 303 + k * 66); });
    if (leg){ ctx.fillStyle = "rgba(0,0,0,.62)"; ctx.fillRect(0, H - 128, W, 128); ctx.font = "500 27px Arial, sans-serif"; ctx.fillStyle = "#FFFFFF"; wrap(ctx, leg, W - 140).slice(0, 3).forEach((l, k) => ctx.fillText(l, 70, H - 88 + k * 34)); }
    ctx.fillStyle = "rgba(255,255,255,.15)"; ctx.fillRect(0, H - 6, W, 6); ctx.fillStyle = "#38B6FF"; ctx.fillRect(0, H - 6, W * (prog || 0), 6);
    ctx.font = "600 16px Arial, sans-serif"; ctx.fillStyle = "rgba(230,232,236,.7)"; ctx.fillText("Kinsey Allen Brasil · Audit | Consulting | M&A | BPO | ESG", 70, H - (leg ? 140 : 24)); }
  /* ---------- player no sistema (voz do navegador) ---------- */
  let tocando = null;
  function parar(){ tocando = null; try{ speechSynthesis.cancel(); }catch(e){} }
  function tocar(cv, de = 0){ parar(); const ctx = cv.getContext("2d"), T = tempos(), tot = T.slice(-1)[0].fim, id = {}; tocando = id; let i = de;
    const voz = () => (speechSynthesis.getVoices() || []).find(v => /pt[-_]BR/i.test(v.lang)) || null;
    const passo = (k = 0) => { if (tocando !== id || i >= CAP.length){ if (tocando === id) tocando = null; return; } const f = T[i].fs[k]; if (!f){ i++; passo(0); return; }
      slide(ctx, i, f.f, f.i / tot); const u = new SpeechSynthesisUtterance(f.f); u.lang = "pt-BR"; const v = voz(); if (v) u.voice = v; u.rate = 1.02;
      let foi = false; const prox = () => { if (foi) return; foi = true; passo(k + 1); }; u.onend = prox; u.onerror = prox; setTimeout(prox, f.d * 1000 + 2500); try{ speechSynthesis.speak(u); }catch(e){ setTimeout(prox, f.d * 1000); } };
    passo(0); }
  /* ---------- vídeo (só no sistema publicado) ---------- */
  async function gravar(cv, onProg){ if (!publicado()) throw new Error("O vídeo só é gerado no sistema publicado.");
    const mime = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)); if (!mime) throw new Error("Este navegador não grava vídeo (use o Chrome no computador).");
    const ctx = cv.getContext("2d"), st = cv.captureStream(30), rec = new MediaRecorder(st, {mimeType:mime, videoBitsPerSecond:2.5e6}), pd = []; rec.ondataavailable = e => e.data.size && pd.push(e.data);
    const T = tempos(), tot = T.slice(-1)[0].fim, L = T.flatMap((t, i) => t.fs.map(f => ({...f, i}))); rec.start(1000); const t0 = performance.now();
    await new Promise(ok => { const loop = () => { const s = (performance.now() - t0) / 1000; if (s >= tot + 1){ ok(); return; } const f = L.find(x => s >= x.i && s < x.i + x.d) || L[L.length - 1]; slide(ctx, f.i, f.f, s / tot); onProg && onProg(`Gravando ${hms(s)} de ${hms(tot)}… mantenha esta aba aberta`); requestAnimationFrame(loop); }; loop(); });
    rec.stop(); await new Promise(ok => rec.onstop = ok); return new Blob(pd, {type:"video/webm"}); }
  const baixar = (blob, nome) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); };
  function srt(){ let n = 0; const ts = s => { const ms = Math.round(s * 1000); return `${String(Math.floor(ms / 3.6e6)).padStart(2, "0")}:${String(Math.floor(ms / 6e4) % 60).padStart(2, "0")}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")},${String(ms % 1000).padStart(3, "0")}`; };
    return tempos().flatMap(t => t.fs).map(f => `${++n}\n${ts(f.i)} --> ${ts(f.i + f.d)}\n${f.f}\n`).join("\n"); }
  function youtube(){ const T = tempos();
    return {titulo:"Reforma tributária em 10 minutos: o que muda para a sua empresa (2026–2033)",
      descricao:`CBS, IBS e Imposto Seletivo, a transição de 2026 a 2033, crédito amplo, tributação no destino, fim dos benefícios de ICMS, split payment, Simples Nacional, Zona Franca de Manaus e o que decidir antes de 2027.\n\nCapítulos:\n${T.map((t, i) => `${hms(t.ini)} ${CAP[i][0]}`).join("\n")}\n\nBase normativa: EC 132/2023, LC 214/2025 (alterada pela LC 227/2026) e regulamentos da CBS e do IBS. Alíquotas de referência são projeção até a resolução do Senado. Conteúdo informativo, não é consultoria para o caso concreto.\n\nKinsey Allen Brasil · Audit | Consulting | M&A | BPO | ESG · contato@kinsey.com.br`,
      tags:["reforma tributária", "CBS", "IBS", "Imposto Seletivo", "split payment", "Zona Franca de Manaus", "LC 214/2025", "tributário", "Kinsey"]}; }
  function view(){ const T = tempos(), tot = total(), ok = publicado(), Y = youtube();
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:flex-end"><div><h3 style="margin:0">Curso: reforma tributária em ${Math.ceil(tot / 60)} minutos</h3><p class="sub" style="margin:2px 0 0;font-size:12px">${CAP.length} capítulos · ${hms(tot)} · para a equipe e para o YouTube (atrair empresas para o diagnóstico).</p></div>
        <div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn sm primary" id="rtv-play">Assistir</button><button type="button" class="btn sm" id="rtv-stop">Parar</button></div></div>
      <div id="rtv-slot"></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">${CAP.map((c, i) => `<button type="button" class="fbtn" data-rtv="${i}">${hms(T[i].ini)} · ${esc(c[0])}</button>`).join("")}</div></div>
    <div class="card" style="display:flex;flex-direction:column;gap:8px;margin-top:14px"><h3 style="margin:0">Vídeo para o YouTube</h3>
      ${ok ? `<p class="sub" style="margin:0;font-size:12.5px">Gera o vídeo (WebM 1280×720, com legendas na tela) gravando os slides em tempo real: cerca de ${Math.ceil(tot / 60)} minutos com esta aba aberta. Baixe também a legenda .srt e o roteiro para gravar a narração.</p>` : `<p style="margin:0;font-size:12.5px;color:var(--warn)">O vídeo só é gerado depois da publicação, no endereço publicado do sistema. Aqui você revisa o roteiro, os slides e o texto do YouTube enquanto o sistema muda.</p>`}
      <div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn sm primary" id="rtv-gerar" ${ok ? "" : "disabled"}>Gerar vídeo para o YouTube</button><button type="button" class="btn sm" id="rtv-srt">Legenda (.srt)</button><button type="button" class="btn sm" id="rtv-txt">Roteiro e texto do YouTube (.txt)</button></div><span id="rtv-prog" class="sub" style="margin:0;font-size:12px"></span>
      <details><summary style="cursor:pointer;font-weight:700;font-size:13px">Título, descrição e tags</summary><p style="font-size:12.5px;margin:6px 0"><b>${esc(Y.titulo)}</b></p><pre style="white-space:pre-wrap;font-size:12px;margin:0">${esc(Y.descricao)}</pre><p class="sub" style="font-size:12px">Tags: ${esc(Y.tags.join(", "))}</p></details>
      <details><summary style="cursor:pointer;font-weight:700;font-size:13px">Roteiro completo</summary>${CAP.map((c, i) => `<p style="font-size:12.5px;margin:8px 0 0"><b>${hms(T[i].ini)} · ${esc(c[0])}</b><br>${esc(c[2])}</p>`).join("")}</details></div>`; }
  /* um só quadro, reaproveitado a cada redesenho da tela (a gravação continua se a tela for atualizada) */
  const CV = document.createElement("canvas"); CV.width = W; CV.height = H; CV.style.cssText = "width:100%;max-width:960px;aspect-ratio:16/9;border-radius:12px;border:1px solid var(--line-2);background:#011F4B;display:block"; let desenhado = false;
  function bind(h){ const slot = $("#rtv-slot", h); if (!slot) return; slot.appendChild(CV); const cv = CV; if (!desenhado){ slide(cv.getContext("2d"), 0, "", 0); desenhado = true; }
    $("#rtv-play", h).onclick = () => tocar(cv, 0); $("#rtv-stop", h).onclick = parar;
    $$("[data-rtv]", h).forEach(b => b.onclick = () => tocar(cv, +b.dataset.rtv));
    $("#rtv-srt", h).onclick = () => baixar(new Blob([srt()], {type:"text/plain"}), "Kinsey_reforma_tributaria_curso.srt");
    $("#rtv-txt", h).onclick = () => { const Y = youtube(), T = tempos(); baixar(new Blob([`${Y.titulo}\n\n${Y.descricao}\n\nTags: ${Y.tags.join(", ")}\n\n=== ROTEIRO ===\n\n${CAP.map((c, i) => `[${hms(T[i].ini)}] ${c[0]}\n${c[2]}\n`).join("\n")}`], {type:"text/plain"}), "Kinsey_reforma_tributaria_roteiro.txt"); };
    const g = $("#rtv-gerar", h), pg = $("#rtv-prog", h); if (g) g.onclick = async () => { if (!publicado()) return; parar(); g.disabled = true; try{ const v = await gravar(cv, t => { pg.textContent = t; }); baixar(v, "Kinsey_reforma_tributaria_10min.webm"); pg.textContent = "Vídeo gerado. Envie o .webm ao YouTube com a legenda .srt e o texto acima."; }catch(e){ console.error(e); toast(e.message || "Não foi possível gerar o vídeo", 6000); pg.textContent = ""; } g.disabled = false; }; }
  /* aba "Curso" dentro da Reforma tributária */
  if (EXT_VIEWS.reforma){ const _v = EXT_VIEWS.reforma; EXT_VIEWS.reforma = function(){ const tab = S.rtTab; if (tab !== "curso") parar();
      _v.apply(this, arguments); const h = $("#rtab"); if (!h) return; const tb = $(".dd-tabs", h);
      if (tb && !$("[data-rt-tab=curso]", tb)){ tb.insertAdjacentHTML("beforeend", `<button type="button" class="fbtn" data-rt-tab="curso" aria-pressed="${tab === "curso"}">Curso e vídeo</button>`); $("[data-rt-tab=curso]", tb).onclick = () => { S.rtTab = "curso"; renderView(); }; }
      if (tab === "curso"){ const c = tb && tb.nextElementSibling; if (c){ c.innerHTML = view(); bind(c); } } }; }
  window.KT_RTCURSO = {CAP, tempos, total, srt, youtube, publicado, slide};
})();
