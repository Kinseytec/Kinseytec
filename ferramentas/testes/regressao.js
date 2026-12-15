/* Teste de regressão dos cálculos (empresas fictícias EXEMPLO da base de demonstração).
   Uso:  node ferramentas/testes/regressao.js            confere com o gabarito (falha se algum número mudar mais de 0,1%)
         node ferramentas/testes/regressao.js --gravar   grava o gabarito novo (só quando a mudança de cálculo é intencional)
   Precisa do sistema montado (python3 ferramentas/construir.py ma capital) e do Playwright com o Chromium. */
const fs = require('fs'), path = require('path'), {chromium} = require('playwright');
const RAIZ = path.resolve(__dirname, '../..'), LIBS = RAIZ + '/nucleo/recursos/libs/', GAB = __dirname + '/gabarito_calculos.json';
const MAPA = {'d3@7.8.5': LIBS + 'd3-7.8.5/package/dist/d3.min.js', 'topojson-client@3.1.0': LIBS + 'topojson-client-3.1.0/package/dist/topojson-client.min.js'};
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext();
  await ctx.route('**/*', r => { const u = r.request().url(); for (const k in MAPA) if (u.includes(k)) return r.fulfill({path:MAPA[k], contentType:'application/javascript'}); return /^(file|data|blob):/.test(u) ? r.continue() : r.abort(); });
  const p = await ctx.newPage(), erros = []; p.on('pageerror', e => erros.push(e.message));
  await p.goto('file://' + RAIZ + '/dist/ma/capital/kinseytec.html'); await p.waitForTimeout(2500);
  const atual = await p.evaluate(() => { const o = {}, r = v => v == null || !isFinite(v) ? null : Math.round(v);
    S.suppliers.filter(s => KT_DD.temBal(s)).forEach(s => { try{ const R = KT_VAL.resumo(s); if (!R || R.X.vazio) return; const X = R.X;
      o[s.id] = {periodoBase:X.perBase, receitaLiquida:r(X.bp.rl), ebitda:r(X.bp.eb), dividaLiquida:r(X.dl), wacc:Math.round(X.W.wacc * 1e5) / 1e5, evFcdModerado:r(R.mod.c.ev), evFcdOtimista:r(R.ot.c.ev), faixaMin:r(Math.min(...R.rec)), faixaMax:r(Math.max(...R.rec)), equity:r(R.mod.c.eq), semReforma:r(R.RF && R.RF.ok ? R.RF.semMin : null)}; }catch(e){ o[s.id] = {erro:String(e.message)}; } });
    return o; });
  await b.close();
  if (erros.length){ console.error('ERROS DE TELA:', erros); process.exit(1); }
  if (process.argv.includes('--gravar') || !fs.existsSync(GAB)){ fs.writeFileSync(GAB, JSON.stringify(atual, null, 1) + '\n'); console.log('Gabarito gravado:', Object.keys(atual).length, 'empresas'); return; }
  const gab = JSON.parse(fs.readFileSync(GAB, 'utf8')), dif = [];
  for (const id of new Set([...Object.keys(gab), ...Object.keys(atual)])){ const g = gab[id], a = atual[id]; if (!g || !a){ dif.push(`${id}: ${g ? 'sumiu do cálculo' : 'empresa nova (grave o gabarito)'}`); continue; }
    for (const k of Object.keys(g)){ const x = g[k], y = a[k]; if (typeof x === 'number' && typeof y === 'number' ? Math.abs(x - y) > Math.max(1, Math.abs(x) * .001) : x !== y) dif.push(`${id} · ${k}: era ${x}, agora ${y}`); } }
  if (dif.length){ console.error('CÁLCULOS MUDARAM (' + dif.length + '):\n' + dif.join('\n')); process.exit(1); }
  console.log('OK:', Object.keys(atual).length, 'empresas conferidas, nenhum número mudou');
})();
