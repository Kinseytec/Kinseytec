/* ================= REFORMA TRIBUTÁRIA · VÍDEO DA KIM: COMO O SISTEMA FUNCIONA (ATÉ 6 MINUTOS) =================
   No fim da aba "Curso e vídeo": a Kim apresenta o sistema na ordem do passo a passo, com voz feminina suave
   (a melhor voz pt-BR disponível no navegador, mais lenta e um pouco mais aguda) e trilha de fundo em estilo
   ópera composta no próprio navegador (cordas, coro em "ah" e soprano com vibrato). A trilha cresce a cada
   capítulo, acompanhando a evolução do sistema, e abaixa de volume sempre que a Kim fala (volta nas pausas).
   - Assistir: slides + foto da Kim com anel animado enquanto fala + legenda + voz + trilha.
   - Vídeo (só no sistema publicado): grava slides, legendas e trilha (já com o volume baixando nas falas).
     A voz do navegador não pode ser gravada pela página; para o vídeo final, use a narração gravada
     (arquivo de áudio, seguindo o roteiro e a legenda .srt), que é misturada ao vídeo junto com a trilha.
     Também é possível trocar a trilha composta por uma gravação licenciada (arquivo de música). */
if (window.KT_RTCURSO && typeof EXT_VIEWS !== "undefined") (() => {
  const W = 1280, H = 720, WPS = 2.4, MAXS = 360;
  const CAP = [
    ["Olá, eu sou a Kim", ["Assistente da Kinsey para a reforma tributária", "Como o sistema funciona, passo a passo", "Do cadastro ao dossiê do cliente"],
      "Olá, eu sou a Kim, a assistente da Kinsey para a reforma tributária. Em poucos minutos, vou mostrar como este sistema funciona, na mesma ordem das abas, do cadastro da empresa até o dossiê entregue ao cliente. A ideia é simples: transformar a lei em número, com os dados reais de cada empresa."],
    ["1. Cadastro: empresa, cliente e consultor", ["CNPJ com dados da Receita", "CNAE principal e secundários definem o segmento", "Zona Franca de Manaus no cadastro", "Convite ao consultor por e-mail ou WhatsApp"],
      "Tudo começa no cadastro. Você informa o CNPJ e o sistema busca os dados da Receita, com o CNAE principal e os secundários, que definem o segmento da empresa. Se houver operação na Zona Franca de Manaus, você marca aqui, e o estudo passa a separar a unidade da Zona Franca do restante do país. Depois, cadastre o cliente e o consultor responsável, que recebe o link de acesso por e-mail ou WhatsApp."],
    ["2. Documentos e questionário", ["Importe vários arquivos de uma vez", "XML, SPED, ECD, ECF, balanços e contratos", "Reconhecimento e organização automáticos", "Perguntas sim ou não, com explicação"],
      "Em seguida, vêm os documentos. Você pode importar vários arquivos de uma vez: notas fiscais em XML, SPED fiscal e de contribuições, ECD, ECF, balanços, planilhas de compras, contrato social e contratos. O sistema reconhece cada arquivo, organiza por relevância e mostra o que ainda falta. O questionário tem perguntas de sim ou não, cada uma com explicação, e você pode anexar um documento em cada resposta."],
    ["3. Apuração fiscal e créditos", ["Vendas e compras por CFOP e NCM", "Apuração de hoje × CBS e IBS", "Créditos de agora e do novo modelo", "Conferência de fornecedores"],
      "Com os documentos, o sistema monta a apuração fiscal. Lê as vendas e as compras por CFOP e NCM, sem contar duas vezes a mesma nota, e compara os tributos de hoje com a CBS e o IBS. Na aba de créditos, você vê o que a empresa aproveita hoje, o que passa a aproveitar no crédito amplo e quais fornecedores merecem atenção."],
    ["4. Erros, oportunidades e contratos", ["Recálculo de PIS e Cofins", "Erros de classificação e de crédito", "Contratos longos sem reequilíbrio", "Cláusula sugerida para cada caso"],
      "Depois, o sistema aponta erros e oportunidades: créditos de PIS e Cofins a recuperar enquanto eles existem, classificações que merecem revisão e valores que podem ser recalculados. Na análise de contratos, ele lê os contratos importados, identifica os de prazo longo sem cláusula de reequilíbrio tributário e sugere a cláusula adequada."],
    ["5. Simulação de 2026 a 2033", ["Premissas editáveis", "Carga ano a ano na transição", "Zona Franca segregada", "Split payment e capital de giro"],
      "Na simulação, você ajusta as premissas e vê a carga ano a ano, de dois mil e vinte e seis a dois mil e trinta e três. Quando há Zona Franca, o estudo mostra a unidade de Manaus separada do restante do país, com os alertas de cada regra. Na aba de split payment, que não é um imposto a mais e sim uma nova forma de pagar o tributo, o sistema explica como funciona, lê o balanço e os extratos bancários e simula quanto de caixa a empresa deixa de ter com a retenção do tributo no pagamento e quanto isso custa em capital de giro."],
    ["6. Relatórios para o cliente", ["Dossiê completo em PDF", "Memória de cálculo em Excel com fórmulas", "Diagnóstico e proposta", "Sigilo: nunca o nome de outros clientes"],
      "Com tudo pronto, você gera os relatórios. O dossiê completo em PDF reúne apuração, créditos, erros, contratos, simulação e caixa. A memória de cálculo sai em Excel, com fórmulas, vínculos e a origem de cada número, do CFOP à ECD. Há também o diagnóstico e a proposta. E o sigilo é sempre preservado: nenhum relatório mostra o nome de outros clientes."],
    ["7. Estudo geral e prospecção", ["Todas as empresas em uma visão", "Consulta por segmento: hoje × 2033", "Caminhos para economizar e preparar o caixa", "Prospecção, segmentos e comercial"],
      "O estudo geral mostra todas as empresas do sistema numa visão só, com gráficos por segmento e a evolução até dois mil e trinta e três. Na consulta por segmento, você compara a carga de hoje com a de dois mil e trinta e três, abre o detalhe ano a ano e mostra ao cliente os caminhos para economizar e o caixa a preparar. As abas de prospecção, segmentos e comercial ajudam a encontrar e abordar novas empresas."],
    ["8. Legislação, controles, notícias e eu", ["Base normativa com os links oficiais", "Controles para a empresa", "Notícias atualizadas todos os dias", "A Kim no canto da tela"],
      "Na legislação, você encontra a base normativa com os links oficiais. Nos controles, a lista do que a empresa precisa acompanhar. As notícias passam no alto da tela e ficam completas no portal, atualizadas todos os dias. E, sempre que tiver uma dúvida, é só me chamar no canto inferior direito. Eu respondo sobre a reforma, sobre as notícias e sobre a empresa que estiver aberta."],
    ["Vamos começar?", ["Cadastre a primeira empresa", "Importe os documentos", "Entregue o dossiê", "Gere a proposta na aba Propostas"],
      "Agora é com você. Cadastre a primeira empresa, importe os documentos e deixe o sistema trabalhar. Em pouco tempo, você terá um diagnóstico completo para apresentar ao cliente. E, na última aba, o sistema gera a proposta de trabalho, com os valores pelo porte da empresa. Eu estou aqui para ajudar em cada passo. Até já!"]];
  const frases = t => t.match(/[^.!?]+[.!?]+/g).map(s => s.trim());
  const dur = t => Math.max(2.5, t.split(/\s+/).length / WPS);
  const PAUSA = .6, ENTRE = 1.4; /* respiro entre frases e entre capítulos, quando a trilha sobe */
  let DUR = null; /* durações reais de cada fala, em segundos, na ordem do roteiro */
  let INI = null; /* início de cada capítulo na gravação do sistema (treinamento com a tela real) */
  const tempos = () => { let t = 1.5, n = 0; return CAP.map((c, ci) => { if (INI && INI[ci] != null) t = Math.max(t, INI[ci]); const fs = frases(c[2]).map(f => { const o = {f, i:t, d:DUR && DUR[n] ? DUR[n] : dur(f)}; n++; t += o.d + PAUSA; return o; }); const r = {fs, ini:fs[0].i, fim:t}; t += ENTRE; return r; }); };
  const total = () => tempos().slice(-1)[0].fim + 2.5;
  const hms = s => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const { publicado } = KT_RTCURSO;
  /* ---------- trilha em estilo ópera, composta no navegador ---------- */
  const mf = m => 440 * Math.pow(2, (m - 69) / 12);
  const ACORDES = [[62, 0], [59, 1], [55, 0], [57, 0], [62, 0], [54, 1], [55, 0], [57, 0]]; /* Ré: I vi IV V I iii IV V */
  const MEL = [[74, 76, 78, 76], [74, 73, 71, 74], [71, 74, 79, 78], [76, 73, 76, 0], [78, 76, 74, 78], [81, 78, 76, 73], [74, 71, 74, 79], [78, 76, 73, 76]];
  const BAR = 4; /* 60 bpm, compasso de 4 s */
  function Trilha(dado){
    let ac = null, mus, master, rev, seco, timer = null, prox = 0, comp = 0, inten = 0, vol = .55, baixo = false, ext = null, extSrc = null;
    const dests = [];
    function iniciar(){ if (ac) return ac; ac = dado || new (window.AudioContext || window.webkitAudioContext)();
      const cp = ac.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 3; cp.connect(ac.destination); master = ac.createGain(); master.gain.value = 3.2; master.connect(cp);
      mus = ac.createGain(); mus.gain.value = 0; mus.connect(master);
      rev = ac.createConvolver(); const n = ac.sampleRate * 3.4, b = ac.createBuffer(2, n, ac.sampleRate);
      for (let c = 0; c < 2; c++){ const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6); }
      rev.buffer = b; const rg = ac.createGain(); rg.gain.value = .55; rev.connect(rg); rg.connect(mus);
      seco = ac.createGain(); seco.gain.value = .45; seco.connect(mus); return ac; }
    const env = (g, t, a, s, r, pk) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(pk, t + a); g.gain.setValueAtTime(pk, t + s - r); g.gain.linearRampToValueAtTime(0, t + s); };
    const saida = no => { no.connect(rev); no.connect(seco); };
    function formante(src, t, fim, pk){ /* vogal "ah": três filtros em paralelo */
      const g = ac.createGain(); env(g, t, 1.1, fim - t, 1.3, pk); saida(g);
      [[800, 7, 1], [1150, 9, .5], [2900, 12, .25]].forEach(([f, q, a]) => { const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = f; bp.Q.value = q; const ga = ac.createGain(); ga.gain.value = a; src.connect(bp); bp.connect(ga); ga.connect(g); }); }
    function compasso(t, k){ const [r, mn] = ACORDES[k % 8], tri = [0, mn ? 3 : 4, 7].map(x => r + x), fim = t + BAR + .6;
      /* cordas */
      const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 900 + 900 * inten; const gp = ac.createGain(); env(gp, t, 1.4, BAR + .6, 1.6, .05); lp.connect(gp); saida(gp);
      tri.forEach(m => [-6, 6].forEach(dt => { const o = ac.createOscillator(); o.type = "sawtooth"; o.frequency.value = mf(m - 12); o.detune.value = dt; o.connect(lp); o.start(t); o.stop(fim); }));
      /* baixo */
      if (inten > .35){ const o = ac.createOscillator(), g = ac.createGain(); o.type = "sine"; o.frequency.value = mf(r - 24); env(g, t, .8, BAR + .4, 1, .09 * inten); o.connect(g); saida(g); o.start(t); o.stop(fim); }
      /* coro em "ah" */
      tri.forEach(m => { const o = ac.createOscillator(); o.type = "sawtooth"; o.frequency.value = mf(m); o.detune.value = (Math.random() - .5) * 10; formante(o, t, fim, .018 + .03 * inten); o.start(t); o.stop(fim); });
      /* soprano com vibrato */
      if (inten > .12){ const mel = MEL[k % 8], q = BAR / 4; let i = 0;
        while (i < 4){ const m = mel[i]; let n = 1; while (i + n < 4 && !mel[i + n]) n++; const ti = t + i * q, tf = ti + n * q + .25;
          const o = ac.createOscillator(), o2 = ac.createOscillator(), lfo = ac.createOscillator(), lg = ac.createGain(), g = ac.createGain();
          o.type = "triangle"; o2.type = "sine"; o.frequency.value = o2.frequency.value = mf(m); o2.detune.value = 1200;
          lfo.frequency.value = 5.4; lg.gain.value = mf(m) * .007; lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
          const g2 = ac.createGain(); g2.gain.value = .12; o2.connect(g2); g2.connect(g); o.connect(g);
          const pk = .05 + .07 * inten; g.gain.setValueAtTime(0, ti); g.gain.linearRampToValueAtTime(pk, ti + .35); g.gain.setValueAtTime(pk, tf - .35); g.gain.linearRampToValueAtTime(0, tf); saida(g);
          [o, o2, lfo].forEach(x => { x.start(ti); x.stop(tf + .05); }); i += n; } } }
    function agendar(){ while (prox < ac.currentTime + 1.5){ compasso(prox, comp++); prox += BAR; } }
    const alvo = () => vol * (baixo ? .22 : 1);
    return {
      async tocar(){ iniciar(); try{ await ac.resume(); }catch(e){}
        if (ext){ if (!extSrc){ extSrc = ac.createMediaElementSource(ext); extSrc.connect(mus); } ext.loop = true; ext.currentTime = 0; try{ await ext.play(); }catch(e){} }
        else if (!timer){ prox = ac.currentTime + .1; comp = 0; agendar(); timer = setInterval(agendar, 250); }
        mus.gain.cancelScheduledValues(ac.currentTime); mus.gain.setValueAtTime(0, ac.currentTime); mus.gain.linearRampToValueAtTime(alvo(), ac.currentTime + 2); },
      parar(){ if (!ac) return; clearInterval(timer); timer = null; if (ext) ext.pause(); const t = ac.currentTime; mus.gain.cancelScheduledValues(t); mus.gain.setValueAtTime(mus.gain.value, t); mus.gain.linearRampToValueAtTime(0, t + 1.2); },
      /* a trilha abaixa quando a Kim fala e volta devagar nas pausas */
      falar(on){ baixo = on; if (!ac) return; const t = ac.currentTime; mus.gain.cancelScheduledValues(t); mus.gain.setTargetAtTime(alvo(), t, on ? .18 : .7); },
      intensidade(x){ inten = Math.max(0, Math.min(1, x)); },
      volume(x){ vol = x; if (ac){ mus.gain.cancelScheduledValues(ac.currentTime); mus.gain.setTargetAtTime(alvo(), ac.currentTime, .2); } },
      musica(el){ ext = el; },
      gravacao(){ iniciar(); const d = ac.createMediaStreamDestination(); master.connect(d); dests.push(d); return d; },
      fimGravacao(d){ try{ master.disconnect(d); }catch(e){} },
      ctx: () => iniciar(),
      /* trilha inteira em contexto offline: intensidade por capítulo e volume baixando em cada fala */
      offline(T, tot){ iniciar(); const cn = t => { const k = T.findIndex(x => t < x.fim + ENTRE); return k < 0 ? CAP.length - 1 : k; };
        for (let t = .1, k = 0; t < tot; t += BAR, k++){ inten = cn(t) / (CAP.length - 1); compasso(t, k); }
        const g = mus.gain; g.setValueAtTime(0, 0); g.linearRampToValueAtTime(vol, 2);
        T.flatMap(x => x.fs).forEach(f => { g.setTargetAtTime(vol * .22, Math.max(2.05, f.i - .15), .18); g.setTargetAtTime(vol, f.i + f.d, .7); });
        g.setTargetAtTime(0, tot - 2.5, .6); } };
  }
  const TR = Trilha();
  /* WAV 16 bits da trilha completa, já com o volume abaixando nas falas (para montar o vídeo em editor) */
  async function trilhaWav(sr = 32000){ const tot = total(), oc = new OfflineAudioContext(2, Math.ceil(sr * tot), sr), tr = Trilha(oc); tr.volume(.55); tr.offline(tempos(), tot);
    const b = await oc.startRendering(), n = b.length, L = b.getChannelData(0), R = b.getChannelData(1); let pk = 0; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i]));
    const k = pk > 0 ? .89 / pk : 1, buf = new ArrayBuffer(44 + n * 4), v = new DataView(buf), w = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    w(0, "RIFF"); v.setUint32(4, 36 + n * 4, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 4, true);
    for (let i = 0, o = 44; i < n; i++, o += 4){ v.setInt16(o, Math.max(-1, Math.min(1, L[i] * k)) * 32767, true); v.setInt16(o + 2, Math.max(-1, Math.min(1, R[i] * k)) * 32767, true); }
    return {blob:new Blob([buf], {type:"audio/wav"}), pico:pk}; }
  /* ---------- voz suave ---------- */
  const LS = k => { try{ return localStorage.getItem(k); }catch(e){ return null; } }, LSs = (k, v) => { try{ localStorage.setItem(k, v); }catch(e){} };
  const vozesPt = () => { try{ return (speechSynthesis.getVoices() || []).filter(v => /^pt[-_]BR/i.test(v.lang)); }catch(e){ return []; } };
  const PREF = [/Francisca/i, /Thalita/i, /Leila/i, /Yara/i, /Luciana/i, /Natural/i, /Online/i, /Google português/i, /Maria/i, /female|feminina/i];
  const MASC = /Daniel|Ant[oô]nio|Ricardo|Felipe|Donato|F[aá]bio|J[uú]lio|Humberto|Val[eé]rio|Nicolau|Macerio/i;
  function melhorVoz(){ const V = vozesPt(), esc = LS("kt-kimv-voz"); const e = esc && V.find(v => v.name === esc); if (e) return e;
    for (const r of PREF){ const v = V.find(x => r.test(x.name) && !MASC.test(x.name)); if (v) return v; } return V.find(v => !MASC.test(v.name)) || V[0] || null; }
  /* ---------- quadro ---------- */
  let FOTO = null; const foto = () => { if (!FOTO && window.KT_KIMR && KT_KIMR.foto){ FOTO = new Image(); FOTO.src = KT_KIMR.foto; } return FOTO && FOTO.complete && FOTO.naturalWidth ? FOTO : null; };
  function wrap(ctx, t, mw){ const L = []; let l = ""; t.split(" ").forEach(w => { const x = l ? l + " " + w : w; if (ctx.measureText(x).width > mw && l){ L.push(l); l = w; } else l = x; }); if (l) L.push(l); return L; }
  function quadro(ctx, i, leg, prog, fala, tt){ const c = CAP[i], t = tt != null ? tt : performance.now() / 1000;
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#011F4B"); g.addColorStop(1, "#06306b"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#38B6FF"; ctx.fillRect(0, 0, W, 6);
    /* Kim */
    const cx = W - 250, cy = 300, r = 150, f = foto();
    for (let k = 3; k >= 1; k--){ const p = fala ? (Math.sin(t * 5 + k) * .5 + .5) : .15; ctx.beginPath(); ctx.arc(cx, cy, r + 8 + k * 9 * (.5 + p * .8), 0, Math.PI * 2); ctx.fillStyle = `rgba(56,182,255,${(fala ? .10 : .04) / k * 2})`; ctx.fill(); }
    ctx.beginPath(); ctx.arc(cx, cy, r + 5, 0, Math.PI * 2); ctx.fillStyle = "#38B6FF"; ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
    if (f){ const s = Math.max(2 * r / f.naturalWidth, 2 * r / f.naturalHeight), w = f.naturalWidth * s, h = f.naturalHeight * s; ctx.drawImage(f, cx - w / 2, cy - r - (h - 2 * r) * .15, w, h); } else { ctx.fillStyle = "#0b3a7a"; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r); }
    ctx.restore();
    ctx.textAlign = "center"; ctx.font = "700 30px Montserrat, Arial, sans-serif"; ctx.fillStyle = "#FFFFFF"; ctx.fillText("Kim", cx, cy + r + 52);
    ctx.font = "500 18px Arial, sans-serif"; ctx.fillStyle = "#7CCBFF"; ctx.fillText("assistente Kinsey · reforma tributária", cx, cy + r + 80);
    /* ondas de voz */
    for (let k = 0; k < 9; k++){ const a = fala ? (Math.abs(Math.sin(t * (6 + k * .7) + k * 1.3)) * .8 + .2) : .12, hh = 6 + a * 30; ctx.fillStyle = "rgba(124,203,255,.85)"; ctx.fillRect(cx - 72 + k * 17, cy + r + 112 - hh / 2, 8, hh); }
    ctx.textAlign = "left";
    /* conteúdo */
    const X = 70, MW = W - 500 - X;
    ctx.font = "700 18px Montserrat, Arial, sans-serif"; ctx.fillStyle = "#7CCBFF"; ctx.fillText(`COMO O SISTEMA FUNCIONA · ${i + 1}/${CAP.length}`, X, 74);
    ctx.font = "700 42px Montserrat, Arial, sans-serif"; ctx.fillStyle = "#FFFFFF"; const tl = wrap(ctx, c[0], MW); tl.forEach((l, k) => ctx.fillText(l, X, 132 + k * 50));
    const y0 = 132 + tl.length * 50 + 40; ctx.font = "500 28px Montserrat, Arial, sans-serif";
    let y = y0; c[1].forEach(b => { const ls = wrap(ctx, b, MW - 40); ctx.fillStyle = "#38B6FF"; ctx.beginPath(); ctx.arc(X + 10, y - 9, 7, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#E6E8EC"; ls.forEach((l, k) => ctx.fillText(l, X + 34, y + k * 34)); y += ls.length * 34 + 22; });
    if (leg){ ctx.fillStyle = "rgba(0,0,0,.62)"; ctx.fillRect(0, H - 118, W, 118); ctx.font = "500 26px Arial, sans-serif"; ctx.fillStyle = "#FFFFFF"; wrap(ctx, leg, W - 140).slice(0, 3).forEach((l, k) => ctx.fillText(l, 70, H - 80 + k * 32)); }
    else { ctx.font = "600 16px Arial, sans-serif"; ctx.fillStyle = "rgba(230,232,236,.7)"; ctx.fillText("Kinsey Allen Brasil · Audit | Consulting | M&A | BPO | ESG", X, H - 28); }
    ctx.fillStyle = "rgba(255,255,255,.15)"; ctx.fillRect(0, H - 6, W, 6); ctx.fillStyle = "#38B6FF"; ctx.fillRect(0, H - 6, W * (prog || 0), 6); }
  /* ---------- quadro do treinamento com a tela real do sistema (1920 × 1080) ---------- */
  function painel(ctx, i, leg, prog, fala, tt){ const c = CAP[i], t = tt != null ? tt : performance.now() / 1000, W2 = 1920, H2 = 1080, SX = 1440, SY = 810;
    const g = ctx.createLinearGradient(0, 0, W2, H2); g.addColorStop(0, "#011F4B"); g.addColorStop(1, "#06306b"); ctx.fillStyle = g; ctx.fillRect(0, 0, W2, H2);
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, SX, SY); ctx.fillStyle = "#38B6FF"; ctx.fillRect(SX, 0, 4, SY);
    const cx = SX + 240, cy = 210, r = 128, f = foto();
    for (let k = 3; k >= 1; k--){ const p = fala ? (Math.sin(t * 5 + k) * .5 + .5) : .15; ctx.beginPath(); ctx.arc(cx, cy, r + 8 + k * 9 * (.5 + p * .8), 0, Math.PI * 2); ctx.fillStyle = `rgba(56,182,255,${(fala ? .10 : .04) / k * 2})`; ctx.fill(); }
    ctx.beginPath(); ctx.arc(cx, cy, r + 5, 0, Math.PI * 2); ctx.fillStyle = "#38B6FF"; ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
    if (f){ const s = Math.max(2 * r / f.naturalWidth, 2 * r / f.naturalHeight), w = f.naturalWidth * s, h = f.naturalHeight * s; ctx.drawImage(f, cx - w / 2, cy - r - (h - 2 * r) * .15, w, h); } else { ctx.fillStyle = "#0b3a7a"; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r); }
    ctx.restore(); ctx.textAlign = "center"; ctx.font = "700 30px Montserrat, Arial, sans-serif"; ctx.fillStyle = "#FFFFFF"; ctx.fillText("Kim", cx, cy + r + 48);
    ctx.font = "500 17px Arial, sans-serif"; ctx.fillStyle = "#7CCBFF"; ctx.fillText("assistente Kinsey · reforma tributária", cx, cy + r + 74);
    for (let k = 0; k < 9; k++){ const a = fala ? (Math.abs(Math.sin(t * (6 + k * .7) + k * 1.3)) * .8 + .2) : .12, hh = 6 + a * 26; ctx.fillStyle = "rgba(124,203,255,.85)"; ctx.fillRect(cx - 72 + k * 17, cy + r + 104 - hh / 2, 8, hh); }
    ctx.textAlign = "left"; const X = SX + 36, MW = 480 - 64;
    ctx.font = "700 15px Montserrat, Arial, sans-serif"; ctx.fillStyle = "#7CCBFF"; ctx.fillText(`TREINAMENTO · ${i + 1}/${CAP.length}`, X, 500);
    ctx.font = "700 25px Montserrat, Arial, sans-serif"; ctx.fillStyle = "#FFFFFF"; const tl = wrap(ctx, c[0], MW); tl.forEach((l, k) => ctx.fillText(l, X, 536 + k * 31));
    let y = 536 + tl.length * 31 + 18; ctx.font = "500 17px Montserrat, Arial, sans-serif"; c[1].forEach(b => { const ls = wrap(ctx, b, MW - 26); ctx.fillStyle = "#38B6FF"; ctx.beginPath(); ctx.arc(X + 6, y - 6, 5, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#E6E8EC"; ls.forEach((l, k) => ctx.fillText(l, X + 22, y + k * 22)); y += ls.length * 22 + 10; });
    ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(0, SY, W2, H2 - SY);
    if (leg){ ctx.font = "500 34px Arial, sans-serif"; ctx.fillStyle = "#FFFFFF"; wrap(ctx, leg, W2 - 160).slice(0, 3).forEach((l, k) => ctx.fillText(l, 80, SY + 70 + k * 46)); }
    ctx.font = "600 16px Arial, sans-serif"; ctx.fillStyle = "rgba(230,232,236,.65)"; ctx.fillText("Kinsey Allen Brasil · KinseyTec – Reforma Tributária", 80, H2 - 26);
    ctx.fillStyle = "rgba(255,255,255,.15)"; ctx.fillRect(0, H2 - 8, W2, 8); ctx.fillStyle = "#38B6FF"; ctx.fillRect(0, H2 - 8, W2 * (prog || 0), 8); }
  /* ---------- assistir ---------- */
  let sess = null, raf = 0, estado = {i:0, leg:"", prog:0, fala:false};
  const animar = cv => { cancelAnimationFrame(raf); const ctx = cv.getContext("2d"); const loop = () => { quadro(ctx, estado.i, estado.leg, estado.prog, estado.fala); if (sess || estado.fala) raf = requestAnimationFrame(loop); }; loop(); };
  function parar(){ sess = null; estado.fala = false; try{ speechSynthesis.cancel(); }catch(e){} TR.parar(); }
  function assistir(cv, de = 0){ parar(); try{ speechSynthesis.getVoices(); }catch(e){} const id = {}; sess = id; const T = tempos(), tot = total(); let i = de;
    TR.intensidade(i / (CAP.length - 1)); TR.tocar(); estado = {i, leg:"", prog:T[i].ini / tot, fala:false}; animar(cv);
    const passo = k => { if (sess !== id) return; if (i >= CAP.length){ estado.leg = ""; estado.prog = 1; setTimeout(() => { if (sess === id){ TR.parar(); sess = null; } }, 3500); return; }
      const f = T[i].fs[k]; if (!f){ i++; if (i < CAP.length){ TR.intensidade(i / (CAP.length - 1)); estado.i = i; estado.leg = ""; } setTimeout(() => passo(0), ENTRE * 1000); return; }
      estado.i = i; estado.leg = f.f; estado.prog = f.i / tot;
      let foi = false; const fim = () => { if (foi) return; foi = true; estado.fala = false; TR.falar(false); setTimeout(() => passo(k + 1), PAUSA * 1000); };
      let u = null; try{ u = new SpeechSynthesisUtterance(f.f); }catch(e){}
      if (!u){ estado.fala = true; TR.falar(true); setTimeout(fim, f.d * 1000); return; }
      u.lang = "pt-BR"; const v = melhorVoz(); if (v) u.voice = v; u.rate = .94; u.pitch = 1.12; u.volume = 1;
      u.onstart = () => { estado.fala = true; TR.falar(true); }; u.onend = fim; u.onerror = () => setTimeout(fim, f.d * 1000); TR.falar(true); estado.fala = true;
      setTimeout(fim, f.d * 1000 * 1.6 + 3000); try{ speechSynthesis.speak(u); }catch(e){ setTimeout(fim, f.d * 1000); } };
    setTimeout(() => passo(0), 1500); }
  /* ---------- vídeo (só no sistema publicado) ---------- */
  async function gravar(cv, narr, onProg){ if (!publicado()) throw new Error("O vídeo só é gerado no sistema publicado.");
    const mime = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)); if (!mime) throw new Error("Este navegador não grava vídeo (use o Chrome no computador).");
    parar(); const ac = TR.ctx(), d = TR.gravacao(); let nEl = null, nSrc = null;
    /* narração: um arquivo único ou um arquivo por fala (001, 002…), que define a linha do tempo pela duração real */
    const L0 = narr ? [...narr].sort((a, b) => a.name.localeCompare(b.name)) : [], nF = CAP.flatMap(c => frases(c[2])).length; let bufs = null;
    if (L0.length > 1){ if (L0.length !== nF) throw new Error(`A narração por fala precisa de ${nF} arquivos (001 a ${String(nF).padStart(3, "0")}); foram escolhidos ${L0.length}.`);
      onProg && onProg("Lendo a voz da Kim…"); bufs = []; for (const f of L0) bufs.push(await ac.decodeAudioData(await f.arrayBuffer())); DUR = bufs.map(b => b.duration); }
    else if (L0.length === 1){ DUR = null; nEl = new Audio(URL.createObjectURL(L0[0])); nSrc = ac.createMediaElementSource(nEl); nSrc.connect(d); nSrc.connect(ac.destination); }
    const st = new MediaStream([...cv.captureStream(30).getVideoTracks(), ...d.stream.getAudioTracks()]);
    const rec = new MediaRecorder(st, {mimeType:mime, videoBitsPerSecond:2.5e6, audioBitsPerSecond:160000}), pd = []; rec.ondataavailable = e => e.data.size && pd.push(e.data);
    const T = tempos(), tot = total(), L = T.flatMap((t, c) => t.fs.map(f => ({...f, c}))), ctx = cv.getContext("2d");
    TR.intensidade(0); await TR.tocar(); rec.start(1000); if (nEl) try{ await nEl.play(); }catch(e){} const t0 = performance.now(); let cap = -1, falando = null;
    const fontes = bufs ? L.map((f, k) => { const s = ac.createBufferSource(); s.buffer = bufs[k]; s.connect(d); s.connect(ac.destination); s.start(ac.currentTime + f.i); return s; }) : [];
    await new Promise(ok => { const loop = () => { const s = (performance.now() - t0) / 1000; if (s >= tot){ ok(); return; }
      const f = L.find(x => s >= x.i && s < x.i + x.d), k = T.findIndex(t => s < t.fim + ENTRE), idx = f ? f.c : (k < 0 ? CAP.length - 1 : k);
      const cn = Math.max(0, Math.min(CAP.length - 1, idx)); if (cn !== cap){ cap = cn; TR.intensidade(cn / (CAP.length - 1)); }
      const fl = !!f; if (fl !== falando){ falando = fl; TR.falar(fl); }
      quadro(ctx, cn, f ? f.f : "", s / tot, fl); onProg && onProg(`Gravando ${hms(s)} de ${hms(tot)}… mantenha esta aba aberta`); requestAnimationFrame(loop); }; loop(); });
    TR.parar(); await new Promise(ok => setTimeout(ok, 1300)); rec.stop(); await new Promise(ok => rec.onstop = ok); TR.fimGravacao(d); fontes.forEach(s => { try{ s.stop(); s.disconnect(); }catch(e){} }); if (nEl){ nEl.pause(); try{ nSrc.disconnect(); }catch(e){} }
    return new Blob(pd, {type:"video/webm"}); }
  const baixar = (blob, nome) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); };
  function srt(){ let n = 0; const ts = s => { const ms = Math.round(s * 1000); return `${String(Math.floor(ms / 3.6e6)).padStart(2, "0")}:${String(Math.floor(ms / 6e4) % 60).padStart(2, "0")}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")},${String(ms % 1000).padStart(3, "0")}`; };
    return tempos().flatMap(t => t.fs).map(f => `${++n}\n${ts(f.i)} --> ${ts(f.i + f.d)}\n${f.f}\n`).join("\n"); }
  const roteiro = () => { const T = tempos(); return `Kim: como o sistema KinseyTec Reforma Tributária funciona (${hms(total())})\n\nTom: voz feminina, doce e suave, sem pressa. A trilha em estilo ópera abaixa enquanto a Kim fala e sobe nas pausas.\n\n${CAP.map((c, i) => `[${hms(T[i].ini)}] ${c[0]}\n${c[2]}\n`).join("\n")}`; };
  /* tutorial para gravar a voz original da Kim em outro sistema e montar o vídeo único */
  function tutorial(){ const F = CAP.flatMap(c => frases(c[2])), T = tempos();
    return `TUTORIAL · VOZ ORIGINAL DA KIM NO VÍDEO "COMO O SISTEMA FUNCIONA"

O vídeo já sai num arquivo único (MP4) com a Kim à direita, os slides, a legenda e a trilha em estilo ópera que abaixa quando ela fala. Falta só a voz original. Siga os passos:

1. TOM DA VOZ
   Voz feminina, doce e suave, em português do Brasil, sem pressa (cerca de 150 palavras por minuto), sorriso na voz, sem música ou ruído de fundo.

2. UMA GRAVAÇÃO POR FALA
   Gere ou grave cada fala da lista abaixo em um arquivo separado, com o número da fala no nome: 001.wav, 002.wav, 003.wav… (WAV ou MP3, 44,1 kHz).
   - Não junte duas falas no mesmo arquivo e não pule números (são ${F.length} falas).
   - Deixe no máximo 0,2 segundo de silêncio no começo e no fim de cada arquivo.
   - Volume parecido em todas (normalizar em torno de -16 LUFS).

3. ENVIAR
   Coloque os ${F.length} arquivos numa pasta, compacte em .zip e envie para a equipe Kinsey BR (ou para a sessão que gera o vídeo).

4. MONTAGEM AUTOMÁTICA
   A montagem lê a duração real de cada fala e refaz a linha do tempo: slides, legenda (.srt), volume da música (abaixa em cada fala) e a voz, tudo no mesmo MP4.
   Comando da equipe técnica: node ferramentas/video_kim.js <pasta de saída> <pasta com 001.wav…>

5. ALTERNATIVA: UMA NARRAÇÃO ÚNICA
   Se o sistema de voz só gerar um arquivo, siga os tempos da legenda (.srt) e anexe o arquivo em "Narração da Kim" nesta aba, no sistema publicado; o vídeo é gravado com a narração, a trilha e a legenda. A divisão por fala (passo 2) dá um resultado mais preciso.

6. YOUTUBE
   Envie o MP4 e a legenda .srt. Título, descrição e tags estão na aba "Curso e vídeo".

FALAS NUMERADAS (${F.length})
${F.map((f, i) => `${String(i + 1).padStart(3, "0")}  ${f}`).join("\n")}

TEMPOS ESTIMADOS POR CAPÍTULO
${CAP.map((c, i) => `${hms(T[i].ini)}  ${c[0]}`).join("\n")}
`; }
  /* ---------- tela ---------- */
  function view(){ const T = tempos(), tot = total(), ok = publicado(), V = vozesPt(), mv = melhorVoz();
    return `<div class="card" id="kimv" style="display:flex;flex-direction:column;gap:10px;margin-top:14px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:flex-end"><div><h3 style="margin:0">Vídeo da Kim: como o sistema funciona</h3><p class="sub" style="margin:2px 0 0;font-size:12px">${CAP.length} capítulos · ${hms(tot)} · voz suave da Kim com trilha em estilo ópera que cresce a cada etapa e abaixa quando ela fala.</p><p class="sub" style="margin:2px 0 0;font-size:12px"><b>Treinamento com a tela real:</b> a versão para a equipe e o YouTube mostra o próprio sistema sendo usado (indicador apontando e clicando cada passo), com a Kim ao lado; é gerada pela equipe técnica com as empresas-modelo e a voz original.</p></div>
        <div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn sm primary" id="kimv-play">Assistir</button><button type="button" class="btn sm" id="kimv-stop">Parar</button></div></div>
      <div id="kimv-slot"></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;font-size:12.5px">
        <label style="display:flex;gap:6px;align-items:center">Voz <select id="kimv-voz" style="max-width:260px">${V.length ? V.map(v => `<option value="${esc(v.name)}" ${mv && v.name === mv.name ? "selected" : ""}>${esc(v.name)}</option>`).join("") : `<option value="">voz pt-BR do navegador</option>`}</select></label>
        <label style="display:flex;gap:6px;align-items:center">Trilha <input type="range" id="kimv-vol" min="0" max="100" value="${Math.round(+(LS("kt-kimv-vol") || 55))}" style="width:120px"></label>
        <button type="button" class="btn sm" id="kimv-ouvir">Ouvir a voz</button></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">${CAP.map((c, i) => `<button type="button" class="fbtn" data-kimv="${i}">${hms(T[i].ini)} · ${esc(c[0])}</button>`).join("")}</div>
      <h4 style="margin:6px 0 0">Gerar o vídeo</h4>
      ${ok ? `<p class="sub" style="margin:0;font-size:12.5px">Grava em tempo real (${hms(tot)}) slides, legendas e trilha, com o volume da música baixando em cada fala. A voz do navegador não entra no arquivo: anexe a voz original da Kim, de preferência um arquivo por fala (001, 002…, ver o tutorial), e o vídeo sai num arquivo só, com slides, legenda, trilha e voz. Para usar uma gravação de ópera licenciada no lugar da trilha composta, anexe o arquivo de música.</p>` : `<p style="margin:0;font-size:12.5px;color:var(--warn)">O vídeo só é gerado depois da publicação, no endereço publicado do sistema. Aqui você assiste, escolhe a voz e revisa o roteiro.</p>`}
      <div style="display:flex;gap:10px;flex-wrap:wrap;font-size:12.5px"><label>Voz da Kim: um arquivo por fala (001, 002…) ou uma narração única <input type="file" id="kimv-narr" accept="audio/*" multiple></label><label>Música própria (opcional) <input type="file" id="kimv-mus" accept="audio/*"></label></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn sm primary" id="kimv-gerar" ${ok ? "" : "disabled"}>Gerar vídeo da Kim</button><button type="button" class="btn sm" id="kimv-srt">Legenda (.srt)</button><button type="button" class="btn sm" id="kimv-txt">Roteiro da Kim (.txt)</button><button type="button" class="btn sm" id="kimv-wav">Trilha com as pausas (.wav)</button><button type="button" class="btn sm" id="kimv-tut">Tutorial da voz original (.txt)</button></div><span id="kimv-prog" class="sub" style="margin:0;font-size:12px"></span>
      <details><summary style="cursor:pointer;font-weight:700;font-size:13px">Roteiro da Kim</summary>${CAP.map((c, i) => `<p style="font-size:12.5px;margin:8px 0 0"><b>${hms(T[i].ini)} · ${esc(c[0])}</b><br>${esc(c[2])}</p>`).join("")}</details></div>`; }
  const CV = document.createElement("canvas"); CV.width = W; CV.height = H; CV.style.cssText = "width:100%;max-width:960px;aspect-ratio:16/9;border-radius:12px;border:1px solid var(--line-2);background:#011F4B;display:block";
  let narr = null;
  function bind(h){ const slot = $("#kimv-slot", h); if (!slot) return; slot.appendChild(CV); if (!sess) animar(CV);
    if (foto() === null && FOTO) FOTO.onload = () => { if (!sess) animar(CV); };
    TR.volume((+(LS("kt-kimv-vol") || 55)) / 100);
    $("#kimv-play", h).onclick = () => assistir(CV, 0); $("#kimv-stop", h).onclick = () => { parar(); estado.fala = false; animar(CV); };
    $$("[data-kimv]", h).forEach(b => b.onclick = () => assistir(CV, +b.dataset.kimv));
    $("#kimv-voz", h).onchange = e => LSs("kt-kimv-voz", e.target.value);
    $("#kimv-vol", h).oninput = e => { LSs("kt-kimv-vol", e.target.value); TR.volume(e.target.value / 100); };
    $("#kimv-ouvir", h).onclick = () => { try{ speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance("Olá, eu sou a Kim. Vou te mostrar como o sistema funciona."); u.lang = "pt-BR"; const v = melhorVoz(); if (v) u.voice = v; u.rate = .94; u.pitch = 1.12; speechSynthesis.speak(u); }catch(e){ toast("Este navegador não tem voz em português", 4000); } };
    $("#kimv-narr", h).onchange = e => { narr = e.target.files.length ? [...e.target.files] : null; };
    $("#kimv-mus", h).onchange = e => { const f = e.target.files[0]; TR.musica(f ? new Audio(URL.createObjectURL(f)) : null); };
    $("#kimv-srt", h).onclick = () => baixar(new Blob([srt()], {type:"text/plain"}), "Kinsey_Kim_como_funciona.srt");
    $("#kimv-txt", h).onclick = () => baixar(new Blob([roteiro()], {type:"text/plain"}), "Kinsey_Kim_como_funciona_roteiro.txt");
    $("#kimv-tut", h).onclick = () => baixar(new Blob([tutorial()], {type:"text/plain"}), "Kinsey_Kim_tutorial_voz_original.txt");
    $("#kimv-wav", h).onclick = async e => { const b = e.target, pg = $("#kimv-prog", h); b.disabled = true; pg.textContent = "Compondo a trilha completa…"; try{ const r = await trilhaWav(); baixar(r.blob, "Kinsey_Kim_trilha_opera.wav"); pg.textContent = "Trilha pronta: a música abaixa nos mesmos tempos da legenda .srt."; }catch(er){ console.error(er); toast("Não foi possível gerar a trilha", 5000); pg.textContent = ""; } b.disabled = false; };
    const g = $("#kimv-gerar", h), pg = $("#kimv-prog", h); if (g) g.onclick = async () => { if (!publicado()) return; g.disabled = true; try{ const v = await gravar(CV, narr, t => { pg.textContent = t; }); baixar(v, "Kinsey_Kim_como_funciona.webm"); pg.textContent = "Vídeo gerado. Envie o .webm ao YouTube com a legenda .srt."; }catch(e){ console.error(e); toast(e.message || "Não foi possível gerar o vídeo", 6000); pg.textContent = ""; } g.disabled = false; animar(CV); }; }
  try{ speechSynthesis.onvoiceschanged = () => { const s = $("#kimv-voz"); if (s && vozesPt().length && s.options.length < 2){ const mv = melhorVoz(); s.innerHTML = vozesPt().map(v => `<option value="${esc(v.name)}" ${mv && v.name === mv.name ? "selected" : ""}>${esc(v.name)}</option>`).join(""); } }; }catch(e){}
  /* no fim da aba "Curso e vídeo" */
  const _v = EXT_VIEWS.reforma; EXT_VIEWS.reforma = function(){ if (S.rtTab !== "curso") parar(); _v.apply(this, arguments);
    if (S.rtTab !== "curso") return; const h = $("#rtab"), tb = h && $(".dd-tabs", h), c = tb && tb.nextElementSibling; if (!c || $("#kimv", c)) return;
    c.insertAdjacentHTML("beforeend", view()); bind(c); };
  window.KT_KIMV = {painel, setIni:a => { INI = a && a.length ? a : null; }, tutorial, setDur:a => { DUR = a && a.length ? a : null; }, frases:() => CAP.flatMap(c => frases(c[2])), trilhaWav, CAP, tempos, total, srt, roteiro, quadro, Trilha, melhorVoz, assistir, parar};
})();
