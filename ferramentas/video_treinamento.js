/* ================= VÍDEO DO TREINAMENTO DA REFORMA (KIM, ATÉ 15 MIN): ARQUIVO ÚNICO (MP4) =================
   Mesmo processo do vídeo da Kim, com o conteúdo editável do treinamento (KT_RTTREINO) em 1920×1080 e a trilha
   orquestral baixa (a música fica a 45% do volume quando há voz).

   Gera o vídeo "Kim: como o sistema funciona" num só arquivo MP4 (1280×720, H.264 + AAC):
   quadros do sistema com a Kim à direita, legenda na tela e em faixa .srt, trilha orquestral que abaixa
   nas falas e, quando houver, a voz da Kim.

   Uso (depois de "python3 ferramentas/construir.py reforma tributario"):
     node ferramentas/video_kim.js <pasta de saída> [pasta com a voz]

   Voz: uma gravação por fala, na ordem do arquivo "falas_numeradas_treinamento.txt" que este script gera
   (001.wav, 002.wav… ou .mp3). A linha do tempo, a legenda e a trilha seguem a duração real de cada fala.
   Sem a pasta de voz, o vídeo sai com trilha e legenda (tempos estimados), pronto para receber a voz.
   Requer Chromium com Playwright e ffmpeg/ffprobe. */
const {chromium} = require("playwright");
const fs = require("fs"), path = require("path"), {spawn, execFileSync} = require("child_process");
const RAIZ = path.resolve(__dirname, ".."), HTML = path.join(RAIZ, "dist/reforma/tributario/kinseytec.html");
const OUT = path.resolve(process.argv[2] || "video_treinamento"), VOZ = process.argv[3] ? path.resolve(process.argv[3]) : null, FPS = 15;
fs.mkdirSync(OUT, {recursive:true});
const dur = f => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());
const ts = s => { const ms = Math.round(s * 1000); return `${String(Math.floor(ms / 3.6e6)).padStart(2, "0")}:${String(Math.floor(ms / 6e4) % 60).padStart(2, "0")}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")},${String(ms % 1000).padStart(3, "0")}`; };
const run = (bin, args) => new Promise((ok, er) => { const p = spawn(bin, args, {stdio:["ignore", "ignore", "pipe"]}); let e = ""; p.stderr.on("data", d => e += d); p.on("close", c => c ? er(new Error(e.slice(-800))) : ok()); });

(async () => {
  const b = await chromium.launch(), pg = await b.newPage({viewport:{width:1400, height:900}});
  await pg.goto("file://" + HTML); await pg.waitForFunction(() => window.KT_RTTREINO && window.KT_KIMV && window.KT_KIMR, null, {timeout:30000}); await pg.waitForTimeout(1500);
  const falas = await pg.evaluate(() => KT_RTTREINO.conteudo().flatMap(s => KT_RTTREINO.frases(s.n)));
  fs.writeFileSync(path.join(OUT, "falas_numeradas_treinamento.txt"), falas.map((f, i) => `${String(i + 1).padStart(3, "0")}  ${f}`).join("\n") + "\n");
  /* voz por fala: durações reais */
  let vozes = null;
  if (VOZ){ const arqs = fs.readdirSync(VOZ).filter(f => /^\d{3}\.(wav|mp3|m4a|ogg)$/i.test(f)).sort();
    if (arqs.length !== falas.length) throw new Error(`A pasta de voz tem ${arqs.length} arquivos; o roteiro tem ${falas.length} falas (ver falas_numeradas.txt).`);
    vozes = arqs.map(f => path.join(VOZ, f)); const D = vozes.map(dur); await pg.evaluate(D => KT_RTTREINO.setDur(D), D); }
  const T = await pg.evaluate(() => ({T:KT_RTTREINO.tempos(), tot:KT_RTTREINO.total()}));
  const L = T.T.flatMap((t, c) => t.fs.map((f, k) => ({...f, c, k, m:t.fs.length})));
  fs.writeFileSync(path.join(OUT, "Treinamento_reforma.srt"), L.map((f, n) => `${n + 1}\n${ts(f.i)} --> ${ts(f.i + f.d)}\n${f.f}\n`).join("\n"));
  /* trilha (abaixa nas falas) */
  console.log("Compondo a trilha…");
  const wav = await pg.evaluate(async () => { const r = await KT_RTTREINO.trilhaWav(44100), u = new Uint8Array(await r.arrayBuffer()); let s = ""; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); });
  const trilha = path.join(OUT, "Treinamento_trilha_orquestra.wav"); fs.writeFileSync(trilha, Buffer.from(wav, "base64"));
  /* voz montada na linha do tempo */
  let vozWav = null;
  if (vozes){ vozWav = path.join(OUT, "Treinamento_voz.wav"); const args = ["-y"]; vozes.forEach(v => args.push("-i", v));
    const fl = vozes.map((v, i) => `[${i}:a]aresample=44100,aformat=channel_layouts=stereo,adelay=${Math.round(L[i].i * 1000)}|${Math.round(L[i].i * 1000)}[v${i}]`).join(";") + ";" + vozes.map((v, i) => `[v${i}]`).join("") + `amix=inputs=${vozes.length}:normalize=0,apad=whole_dur=${T.tot}[o]`;
    args.push("-filter_complex", fl, "-map", "[o]", "-t", String(T.tot), vozWav); console.log("Montando a voz…"); await run("ffmpeg", args); }
  /* quadros */
  const N = Math.ceil(T.tot * FPS); console.log(`Desenhando ${N} quadros…`);
  const semVoz = path.join(OUT, vozes ? "_video.mp4" : "Treinamento_reforma_sem_voz.mp4");
  const ff = spawn("ffmpeg", ["-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-pix_fmt", "yuv420p", "-movflags", "+faststart", semVoz], {stdio:["pipe", "ignore", "pipe"]});
  let ferr = ""; ff.stderr.on("data", d => ferr += d); const fim = new Promise((ok, er) => ff.on("close", c => c ? er(new Error(ferr.slice(-800))) : ok()));
  await pg.evaluate(() => { window.__cv = document.createElement("canvas"); __cv.width = 1920; __cv.height = 1080; window.__cx = __cv.getContext("2d"); });
  for (let k = 0; k < N; k += 48){
    const jpgs = await pg.evaluate(({k, n, FPS, L, T, tot}) => { const out = [];
      for (let q = k; q < Math.min(n, k + 48); q++){ const s = q / FPS, f = L.find(x => s >= x.i && s < x.i + x.d), j = T.findIndex(t => s < t.fim + 1.4), ci = f ? f.c : (j < 0 ? T.length - 1 : j);
        const g0 = f || [...L].reverse().find(x => x.i <= s); KT_RTTREINO.quadro(__cx, ci, f ? f.f : "", s / tot, !!f, s, g0 && g0.c === ci ? {k:g0.k, m:g0.m, ti:s - g0.i} : null); out.push(__cv.toDataURL("image/jpeg", .9).split(",")[1]); }
      return out; }, {k, n:N, FPS, L, T:T.T, tot:T.tot});
    for (const j of jpgs) if (!ff.stdin.write(Buffer.from(j, "base64"))) await new Promise(ok => ff.stdin.once("drain", ok));
    if (k % 960 === 0) console.log(`  ${Math.round(k / N * 100)}%`); }
  ff.stdin.end(); await fim; await b.close();
  /* arquivo único: vídeo + trilha (+ voz) + legenda selecionável */
  const final = path.join(OUT, vozes ? "Treinamento_reforma.mp4" : "Treinamento_reforma_sem_voz.mp4"), srt = path.join(OUT, "Treinamento_reforma.srt");
  const tmp = final.replace(/\.mp4$/, "_tmp.mp4");
  const args = ["-y", "-i", semVoz, "-i", trilha, ...(vozWav ? ["-i", vozWav] : []), "-i", srt,
    "-filter_complex", vozWav ? "[1:a]volume=0.45[m];[2:a]volume=1.0[v];[m][v]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" : "[1:a]volume=0.6[a]",
    "-map", "0:v", "-map", "[a]", "-map", `${vozWav ? 3 : 2}:s`, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-c:s", "mov_text", "-metadata:s:s:0", "language=por", "-shortest", "-movflags", "+faststart", tmp];
  console.log("Juntando vídeo, trilha, voz e legenda…"); await run("ffmpeg", args); fs.renameSync(tmp, final); if (vozes) fs.unlinkSync(semVoz);
  console.log("Pronto:", final);
})().catch(e => { console.error(e.message || e); process.exit(1); });
