/* Lista todas as falas da Kim do sistema montado (curso, vídeo da Kim e treinamento), sem repetição, em JSON.
   Uso: node ferramentas/falas_kim.js > falas.json   (depois de "python3 ferramentas/construir.py reforma tributario") */
const {chromium} = require("playwright"), path = require("path");
(async () => { const b = await chromium.launch(), p = await b.newPage();
  await p.goto("file://" + path.resolve(__dirname, "../dist/reforma/tributario/kinseytec.html")); await p.waitForFunction(() => window.KT_KIMV && window.KT_RTTREINO && window.KT_RTCURSO, null, {timeout:60000});
  const L = await p.evaluate(() => { const fr = t => (String(t || "").match(/[^.!?]+[.!?]+/g) || [String(t || "")]).map(s => s.trim()).filter(Boolean);
    return [...KT_RTCURSO.CAP.flatMap(c => fr(c[2])), ...KT_KIMV.frases(), ...KT_RTTREINO.tempos().flatMap(t => t.fs.map(f => f.f)), "Olá, eu sou a Kim. Vou te mostrar como o sistema funciona."]; });
  process.stdout.write(JSON.stringify([...new Set(L)])); await b.close(); })();
