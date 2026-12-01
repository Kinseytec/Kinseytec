/* ================= TREINAMENTO DA KIM COM A TELA REAL DO SISTEMA (MP4 ÚNICO) =================
   Grava o próprio sistema (KinseyTec – Reforma Tributária, com as empresas-modelo) sendo usado passo a passo:
   um indicador (cursor com destaque e balão) aponta e clica cada tela enquanto a Kim explica. O vídeo final
   (1920×1080, H.264 + AAC) tem o sistema à esquerda, a Kim à direita, a legenda embaixo, a trilha orquestral
   que abaixa nas falas e, quando houver, a voz da Kim; a legenda também vai em faixa .srt.

   Uso (depois de "python3 ferramentas/construir.py reforma tributario"):
     node ferramentas/treinamento_kim.js <pasta de saída> [pasta com a voz: 001.wav, 002.wav…]

   Cada capítulo da Kim tem um roteiro de telas; o capítulo dura o maior entre a fala e o roteiro, e a fala,
   a legenda e a trilha seguem o início real de cada capítulo na gravação. Requer Playwright e ffmpeg. */
const {chromium} = require("playwright");
const fs = require("fs"), path = require("path"), {spawn, execFileSync} = require("child_process");
const RAIZ = path.resolve(__dirname, ".."), HTML = path.join(RAIZ, "dist/reforma/tributario/kinseytec.html");
const OUT = path.resolve(process.argv[2] || "treinamento_kim"), VOZ = process.argv[3] ? path.resolve(process.argv[3]) : null, FPS = 12, SW = 1440, SH = 810;
fs.mkdirSync(OUT, {recursive:true}); const GRAV = path.join(OUT, "_gravacao"); fs.mkdirSync(GRAV, {recursive:true});
const dur = f => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());
const ts = s => { const ms = Math.round(s * 1000); return `${String(Math.floor(ms / 3.6e6)).padStart(2, "0")}:${String(Math.floor(ms / 6e4) % 60).padStart(2, "0")}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")},${String(ms % 1000).padStart(3, "0")}`; };
const run = (bin, args) => new Promise((ok, er) => { const p = spawn(bin, args, {stdio:["ignore", "ignore", "pipe"]}); let e = ""; p.stderr.on("data", d => e += d); p.on("close", c => c ? er(new Error(e.slice(-800))) : ok()); });

/* indicador na página: cursor, clique, destaque com balão */
const CURSOR = () => { const ini = () => { if (document.getElementById("__cur")) return;
    const st = document.createElement("style"); st.textContent = `#__cur{position:fixed;left:-50px;top:-50px;z-index:2147483647;pointer-events:none;width:34px;height:34px;filter:drop-shadow(0 2px 4px rgba(0,0,0,.6))}
      .__rip{position:fixed;z-index:2147483646;pointer-events:none;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;border:3px solid #38B6FF;animation:__rp .7s ease-out forwards}
      @keyframes __rp{to{transform:scale(4.5);opacity:0}}
      #__spot{position:fixed;z-index:2147483645;pointer-events:none;border:3px solid #38B6FF;border-radius:12px;box-shadow:0 0 0 9999px rgba(1,10,30,.38),0 0 22px rgba(56,182,255,.9);transition:all .35s ease;opacity:0}
      #__lab{position:fixed;z-index:2147483646;pointer-events:none;background:#38B6FF;color:#011F4B;font:700 17px/1.3 Montserrat,Arial,sans-serif;padding:8px 14px;border-radius:10px;max-width:460px;box-shadow:0 6px 18px rgba(0,0,0,.45);transition:opacity .3s;opacity:0}`;
    document.head.appendChild(st);
    const c = document.createElement("div"); c.id = "__cur"; c.innerHTML = '<svg viewBox="0 0 24 24" width="34" height="34"><path d="M3 2l17 9.5-7.2 1.8L9.6 21z" fill="#fff" stroke="#011F4B" stroke-width="1.6" stroke-linejoin="round"/></svg>'; document.body.appendChild(c);
    const s = document.createElement("div"); s.id = "__spot"; document.body.appendChild(s); const l = document.createElement("div"); l.id = "__lab"; document.body.appendChild(l);
    document.addEventListener("mousemove", e => { c.style.left = e.clientX - 4 + "px"; c.style.top = e.clientY - 2 + "px"; }, true);
    document.addEventListener("mousedown", e => { const r = document.createElement("div"); r.className = "__rip"; r.style.left = e.clientX + "px"; r.style.top = e.clientY + "px"; document.body.appendChild(r); setTimeout(() => r.remove(), 800); }, true);
    window.__spot = (b, txt) => { const p = 8; Object.assign(s.style, {left:b.x - p + "px", top:b.y - p + "px", width:b.width + 2 * p + "px", height:b.height + 2 * p + "px", opacity:1});
      if (txt){ l.textContent = txt; l.style.opacity = 1; const below = b.y + b.height + 70 < innerHeight; l.style.left = Math.max(10, Math.min(innerWidth - 480, b.x)) + "px"; l.style.top = (below ? b.y + b.height + 16 : Math.max(10, b.y - 58)) + "px"; } else l.style.opacity = 0; };
    window.__unspot = () => { s.style.opacity = 0; l.style.opacity = 0; }; };
  if (document.body) ini(); else document.addEventListener("DOMContentLoaded", ini); };

(async () => {
  const b = await chromium.launch();
  /* falas, durações e roteiro (antes de gravar, para saber quanto cada capítulo dura) */
  const pre = await b.newPage(); await pre.goto("file://" + HTML); await pre.waitForFunction(() => window.KT_KIMV, null, {timeout:30000});
  const falas = await pre.evaluate(() => KT_KIMV.frases()); fs.writeFileSync(path.join(OUT, "falas_numeradas.txt"), falas.map((f, i) => `${String(i + 1).padStart(3, "0")}  ${f}`).join("\n") + "\n");
  let vozes = null, D = null;
  if (VOZ){ const arqs = fs.readdirSync(VOZ).filter(f => /^\d{3}\.(wav|mp3|m4a|ogg)$/i.test(f)).sort(); if (arqs.length !== falas.length) throw new Error(`A pasta de voz tem ${arqs.length} arquivos; o roteiro tem ${falas.length} falas.`); vozes = arqs.map(f => path.join(VOZ, f)); D = vozes.map(dur); }
  const T0 = await pre.evaluate(D => { KT_KIMV.setDur(D); return KT_KIMV.tempos(); }, D); await pre.close();
  const durCap = T0.map(t => t.fim - t.ini + 1.4);

  /* gravação do sistema */
  /* a tela do sistema é gravada um pouco menor e ampliada no vídeo, para os textos ficarem legíveis */
  const VW = Math.round(SW * .8), VH = Math.round(SH * .8);
  const ctx = await b.newContext({viewport:{width:VW, height:VH}, recordVideo:{dir:GRAV, size:{width:VW, height:VH}}, acceptDownloads:true});
  /* bibliotecas do globo da Órbita servidas do próprio pacote (a gravação roda sem internet) */
  const LIB = path.join(RAIZ, "dist/reforma/tributario/firebase/public/libs/");
  await ctx.route(/d3(@|\.min)/, r => r.fulfill({body:fs.readFileSync(LIB + "d3.min.js"), contentType:"text/javascript"}));
  await ctx.route(/topojson-client/, r => r.fulfill({body:fs.readFileSync(LIB + "topojson-client.min.js"), contentType:"text/javascript"}));
  await ctx.addInitScript(CURSOR); const tCria = Date.now(); const pg = await ctx.newPage();
  await pg.goto("file://" + HTML); await pg.waitForFunction(() => window.KT_RTC && window.KT_KIMR && document.querySelector("nav.tabs [data-go=rt-cadastro]"), null, {timeout:30000}); await pg.waitForTimeout(2500);
  await pg.evaluate(() => { try{ localStorage.setItem("kt-rt-ex", "1"); }catch(e){} });
  let mx = VW / 2, my = VH / 2; await pg.mouse.move(mx, my);
  const espera = ms => pg.waitForTimeout(ms);
  const mover = async (x, y) => { const n = 28, x0 = mx, y0 = my; for (let k = 1; k <= n; k++){ const e = k / n, q = e < .5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2; await pg.mouse.move(x0 + (x - x0) * q, y0 + (y - y0) * q); await espera(14); } mx = x; my = y; };
  const achar = async alvo => { try{ const l = typeof alvo === "string" ? pg.locator(alvo).first() : alvo; if (!(await l.count())) return null; await l.evaluate(el => el.scrollIntoView({behavior:"smooth", block:"center"})); await espera(650); return l; }catch(e){ return null; } };
  /* aponta: move o indicador até o elemento, destaca com o balão e, se pedido, clica */
  const aponta = async (alvo, txt, o = {}) => { const l = await achar(alvo); if (!l){ console.warn("  (não encontrado)", typeof alvo === "string" ? alvo : txt); return false; }
    const bb = await l.boundingBox(); if (!bb){ console.warn("  (sem posição)", txt); return false; }
    await mover(bb.x + Math.min(bb.width / 2, 160), bb.y + Math.min(bb.height / 2, 24)); if (txt !== null) await pg.evaluate(([r, t]) => window.__spot && __spot(r, t), [bb, txt || ""]);
    await espera(o.ms || 2200); if (o.click){ await pg.evaluate(() => window.__unspot && __unspot()); await pg.mouse.down(); await pg.mouse.up(); await espera(o.depois || 1200); } else await pg.evaluate(() => window.__unspot && __unspot()); return true; };
  const aba = async (k, txt) => aponta(`nav.tabs [data-go=rt-${k}]`, txt, {click:true, ms:1300, depois:1400});
  const ficha = async (k, txt) => aponta(`[data-rtft=${k}]`, txt, {click:true, ms:1300, depois:1300});
  const rolar = async (px, n = 1) => { for (let k = 0; k < n; k++){ await pg.mouse.wheel(0, px); await espera(700); } };
  const fecharFicha = async () => { const x = pg.locator(".sheet .x, [data-x]").first(); if (await x.count()) await aponta(x, null, {click:true, ms:500, depois:900}); };
  const abrirFicha = async (id, ft) => { await pg.evaluate(([i, f]) => { S.rtFT = f; KT_RTC.abrir(i); }, [id, ft]); await espera(1500); };
  const ROTEIRO = [
    async () => { await aba("orbita", "KinseyTec · Reforma Tributária"); await espera(1500);
      for (const [k, t] of [["cadastro", "Cadastro"], ["documentos", "Documentos"], ["empresas", "Empresas"], ["diagnostico", "Diagnóstico"], ["precos", "Preços"], ["splitbase", "Split payment"], ["estudo", "Estudo geral"], ["noticias", "Notícias"], ["valuation", "Valuation"], ["relatorios", "Relatórios: a última aba"]]) await aponta(`nav.tabs [data-go=rt-${k}]`, `As abas, na ordem do trabalho: ${t}`, {ms:700}); },
    async () => { await aba("orbita", "1. Órbita: a carteira no globo"); await aponta("#rtorb-cv", "Bandeiras por nível de impacto", {ms:2600}); await aponta("[data-rtorb-n=red]", "Filtro: red flags", {click:true, ms:1500, depois:1500});
      await aponta("[data-rtorb-n=red]", null, {click:true, ms:400, depois:900}); await pg.evaluate(() => { S.rtOrbSel = "ex-rt-ind"; renderView(); }); await espera(1800);
      await aponta("#rtorb-pn", "Painel: carga, valor da empresa, dívidas e motivos", {ms:3400}); await aponta('#rtorb-pn div:has(> b:text-is("Filiais:"))', "Filiais da empresa", {ms:2200}); await aponta("#rtorb-cv", "No globo, linhas pontilhadas ligam a matriz às filiais", {ms:2600}); },
    async () => { await aba("cadastro", "2. Cadastro"); await aponta("#rt-nova2", "Clique em Cadastrar empresa", {click:true, depois:1500});
      await aponta("#rtn-doc", "CNPJ: dados públicos da Receita automaticamente", {ms:2800}); await aponta("#rtn-cnae", "CNAE: comparado com o que a empresa compra e vende", {ms:2800});
      await aponta("#rtn-zfm", "Zona Franca de Manaus", {ms:1800}); await aponta("#rtn-kn", "Consultor: recebe o acesso por e-mail ou WhatsApp", {ms:2400}); await fecharFicha(); },
    async () => { await aba("documentos", "3. Documentos de todas as empresas"); await aponta("#rtab .tbl", "O que falta em cada empresa", {ms:2400});
      await aponta('[data-rtdocs-ab="ex-rt-ind"]', "Incluir documentos", {click:true, ms:1400, depois:1800}); await aponta(".sheet .rt-drop", "Arraste tudo de uma vez: XML, SPED, ECD, ECF, balancetes, extratos, listas de produtos e fornecedores", {ms:3600});
      await aponta(".sheet .rt-drop", "Cada documento alimenta todas as análises", {ms:2200}); await fecharFicha(); },
    async () => { await aba("empresas", "4. Empresas: filtros de impacto e red flags"); await aponta("#rtab .tbl, #rtab .card", "Maior aumento, maior redução e red flags", {ms:3000});
      await abrirFicha("ex-rt-ind", "resumo"); await aponta(".sheet [data-rtft]", "Ficha com abas numeradas", {ms:2600}); await ficha("filiais", "2. Filiais: estudo único"); await ficha("comp", "3. Hoje × 2033"); await aponta(".sheet svg", "A transição ano a ano", {ms:2600}); },
    async () => { await ficha("fiscal", "5. Dados fiscais: vendas e compras por CFOP e NCM"); await rolar(380, 1); await ficha("conf", "6. Conferência das notas de 2026");
      await ficha("fornec", "8. Fornecedores do Simples e crédito"); await rolar(300, 1); await ficha("irpj", "14. IRPJ e CSLL com a LC 239"); await aponta(".sheet .tbl", "Lucro presumido × lucro real", {ms:2600}); },
    async () => { await ficha("preco", "4. Preços por produto, estado, canal e categoria"); await aponta(".sheet .tbl", "Preço que mantém a margem em cada ano", {ms:3000}); await rolar(380, 2); await aponta(".sheet .card, .sheet .tbl", "Diretrizes prioritárias", {ms:2600}); },
    async () => { await ficha("split", "12. Split payment"); await aponta("text=Como funciona o split payment", "Não é imposto a mais", {ms:2800}); await aponta("text=Evolução do capital de giro", "Capital de giro projetado", {ms:2800}); await aponta("text=Entradas por meio de pagamento", "Teste com os extratos bancários", {ms:2400}); },
    async () => { await ficha("resumo", "1. Diagnóstico: nível de impacto e Plano B"); await rolar(400, 2); await aponta(".sheet .card", "Preocupações, recomendações e Plano B dentro da lei", {ms:3000});
      await aponta("#rt-ler", "Dossiê completo na tela", {click:true, ms:1600, depois:2200}); await aponta("text=Valor da empresa, dívidas e impactos", "Valor da empresa, dívidas e impactos", {ms:3200}); await fecharFicha(); await fecharFicha(); },
    async () => { await aba("estudo", "9. Estudo geral: todas as empresas"); await aponta("#rtab svg", "Evolução até 2033 por segmento", {ms:2400}); await aba("comercial", "Comercial: roteiro e mensagens"); await aba("propostas", "Propostas pelo porte da empresa"); await aba("curso", "Curso e treinamento"); },
    async () => { await aba("noticias", "10. Notícias atualizadas todos os dias"); await aponta("#rtn-bar", "As manchetes passam no alto da tela", {ms:2200}); await aba("leis", "Legislação com os links oficiais");
      await aponta("#kimr-bt", "E a Kim, no canto da tela", {click:true, depois:1200}); const i = pg.locator("#kimr-i"); if (await i.count()){ await aponta(i, "Pergunte o que quiser", {ms:900}); await i.type("Split payment é um imposto a mais?", {delay:45}); await pg.keyboard.press("Enter"); await espera(1200); await aponta("#kimr-c", "A Kim responde na hora", {ms:3000}); await aponta("#kimr-x", null, {click:true, ms:300}); } },
    async () => { await pg.evaluate(() => { S.rtValId = "ex-rt-atac"; }); await aba("valuation", "11. Valuation com os impactos da reforma"); await aponta("#rtval-q", "Consulta por nome ou CNPJ", {ms:2000});
      await aponta("text=Impacto da reforma tributária no valuation", "Valor com e sem a reforma", {ms:3000}); await rolar(450, 2); await aponta("text=Dívida líquida · dívidas tributárias em destaque", "Dívidas tributárias em destaque", {ms:2600}); await rolar(450, 1); await aponta("text=Premissas do consultor", "Premissas do consultor com justificativa", {ms:2400}); },
    async () => { await pg.evaluate(() => { S.rtRelId = "ex-rt-atac"; }); await aba("relatorios", "12. Relatórios: a última aba"); await aponta("[data-rtrel=dossie]", "Dossiê completo em PDF (R$ mil)", {ms:2400});
      await aponta("[data-rtrel=val-pdf]", "Valuation completo com os impactos da reforma", {ms:2800}); await aponta("[data-rtrel=xlsx]", "Memórias de cálculo em Excel", {ms:2000}); await aponta("[data-rtrel=sp-pdf]", "Split payment: PDF, Excel e PowerPoint", {ms:2000}); },
    async () => { await aba("orbita", "Agora é com você!"); await espera(2500); }];
  const ini = []; const t0 = Date.now(), off = (t0 - tCria) / 1000;
  for (let c = 0; c < ROTEIRO.length; c++){ const s = (Date.now() - t0) / 1000; ini.push(s); console.log(`Capítulo ${c + 1}: ${s.toFixed(1)} s`);
    await ROTEIRO[c]().catch(e => console.warn("  roteiro:", e.message)); const gasto = (Date.now() - t0) / 1000 - s; if (gasto < durCap[c]) await espera((durCap[c] - gasto) * 1000); }
  const fimGrav = (Date.now() - t0) / 1000 + 2; await espera(2500);
  const vid = await pg.video().path(); await ctx.close();
  /* linha do tempo final: a fala de cada capítulo começa junto com o roteiro */
  const ov = await b.newPage({viewport:{width:1400, height:900}}); await ov.goto("file://" + HTML); await ov.waitForFunction(() => window.KT_KIMV && window.KT_KIMR, null, {timeout:30000}); await ov.waitForTimeout(1200);
  const T = await ov.evaluate(([D, I]) => { KT_KIMV.setDur(D); KT_KIMV.setIni(I.map(x => x + .8)); return {T:KT_KIMV.tempos(), tot:KT_KIMV.total()}; }, [D, ini]);
  const tot = Math.max(T.tot, fimGrav), L = T.T.flatMap((t, c) => t.fs.map(f => ({...f, c})));
  fs.writeFileSync(path.join(OUT, "Kim_treinamento.srt"), L.map((f, n) => `${n + 1}\n${ts(f.i)} --> ${ts(f.i + f.d)}\n${f.f}\n`).join("\n"));
  console.log("Compondo a trilha…");
  const wav = await ov.evaluate(async () => { const r = await KT_KIMV.trilhaWav(44100, "suave"), u = new Uint8Array(await r.blob.arrayBuffer()); let s = ""; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); });
  const trilha = path.join(OUT, "Kim_treinamento_trilha.wav"); fs.writeFileSync(trilha, Buffer.from(wav, "base64"));
  let vozWav = null; if (vozes){ vozWav = path.join(OUT, "_voz.wav"); const a = ["-y"]; vozes.forEach(v => a.push("-i", v));
    a.push("-filter_complex", vozes.map((v, i) => `[${i}:a]aresample=44100,aformat=channel_layouts=stereo,adelay=${Math.round(L[i].i * 1000)}|${Math.round(L[i].i * 1000)}[v${i}]`).join(";") + ";" + vozes.map((v, i) => `[v${i}]`).join("") + `amix=inputs=${vozes.length}:normalize=0,apad=whole_dur=${tot}[o]`, "-map", "[o]", "-t", String(tot), vozWav); console.log("Montando a voz…"); await run("ffmpeg", a); }
  /* quadro (Kim, legenda, progresso) */
  const N = Math.ceil(tot * FPS), quadro = path.join(OUT, "_quadro.mp4"); console.log(`Desenhando ${N} quadros da Kim…`);
  const ff = spawn("ffmpeg", ["-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", quadro], {stdio:["pipe", "ignore", "pipe"]});
  let fe = ""; ff.stderr.on("data", d => fe += d); const fimFF = new Promise((ok, er) => ff.on("close", c => c ? er(new Error(fe.slice(-600))) : ok()));
  await ov.evaluate(() => { window.__cv = document.createElement("canvas"); __cv.width = 1920; __cv.height = 1080; window.__cx = __cv.getContext("2d"); });
  for (let k = 0; k < N; k += 36){ const jp = await ov.evaluate(({k, N, FPS, L, T, tot}) => { const o = []; for (let q = k; q < Math.min(N, k + 36); q++){ const s = q / FPS, f = L.find(x => s >= x.i && s < x.i + x.d), j = T.findIndex(t => s < t.fim + 1.4), ci = f ? f.c : (j < 0 ? T.length - 1 : j);
        KT_KIMV.painel(__cx, ci, f ? f.f : "", s / tot, !!f, s); o.push(__cv.toDataURL("image/jpeg", .9).split(",")[1]); } return o; }, {k, N, FPS, L, T:T.T, tot});
    for (const j of jp) if (!ff.stdin.write(Buffer.from(j, "base64"))) await new Promise(ok => ff.stdin.once("drain", ok)); }
  ff.stdin.end(); await fimFF; await b.close();
  /* junta: quadro + sistema gravado (a partir do início do roteiro) + trilha (+ voz) + legenda */
  const final = path.join(OUT, vozes ? "Kim_treinamento.mp4" : "Kim_treinamento_sem_voz.mp4"), srt = path.join(OUT, "Kim_treinamento.srt");
  const fc = `[1:v]trim=start=${off.toFixed(3)},setpts=PTS-STARTPTS,fps=25,scale=${SW}:${SH}:flags=lanczos[s];[0:v]fps=25[q];[q][s]overlay=0:0:shortest=0:eof_action=repeat[v];` + (vozWav ? "[2:a][3:a]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" : "[2:a]anull[a]");
  const args = ["-y", "-i", quadro, "-i", vid, "-i", trilha, ...(vozWav ? ["-i", vozWav] : []), "-i", srt, "-filter_complex", fc, "-map", "[v]", "-map", "[a]", "-map", `${vozWav ? 4 : 3}:s`,
    "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-c:s", "mov_text", "-metadata:s:s:0", "language=por", "-t", String(tot), "-movflags", "+faststart", final];
  console.log("Juntando tudo…"); await run("ffmpeg", args);
  [quadro, vozWav].filter(Boolean).forEach(f => fs.existsSync(f) && fs.unlinkSync(f)); fs.rmSync(GRAV, {recursive:true, force:true});
  console.log("Pronto:", final);
})().catch(e => { console.error(e.message || e); process.exit(1); });
