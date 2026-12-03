/* ================= KINSEY CAPITAL · PLANILHAS (XLSX) =================
   Gera arquivos .xlsx sem bibliotecas externas: zip sem compressão, textos embutidos nas células e quatro estilos
   (título, cabeçalho, número com milhar e percentual). Usado para emitir a base dos cálculos (PPA, DD e valuation).
   Uso: KT_XLSX.gerar([{nome:"Aba", larguras:[30,14], linhas:[["Título"], ["Item", "Valor"], ["Receita", 1000]]}])
   Célula: texto, número ou {v, s:"t"|"h"|"n"|"p"|"b"}. */
(() => {
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++){ let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zip(files){ /* files: [[nome, Uint8Array]] → Uint8Array (store) */
    const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
    const u16 = v => [v & 255, (v >>> 8) & 255], u32 = v => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];
    files.forEach(([n, d]) => { const nb = enc.encode(n), c = crc32(d);
      const lh = new Uint8Array([...u32(0x04034b50), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(c), ...u32(d.length), ...u32(d.length), ...u16(nb.length), ...u16(0)]);
      parts.push(lh, nb, d);
      cen.push(new Uint8Array([...u32(0x02014b50), ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(c), ...u32(d.length), ...u32(d.length), ...u16(nb.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(off)]), nb);
      off += lh.length + nb.length + d.length; });
    const cs = cen.reduce((a, x) => a + x.length, 0), end = new Uint8Array([...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length), ...u32(cs), ...u32(off), ...u16(0)]);
    const all = [...parts, ...cen, end], out = new Uint8Array(all.reduce((a, x) => a + x.length, 0)); let p = 0; all.forEach(x => { out.set(x, p); p += x.length; }); return out;
  }
  const X = v => String(v).replace(/[<>&"]/g, c => ({"<":"&lt;", ">":"&gt;", "&":"&amp;", '"':"&quot;"})[c]).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
  const colL = i => { let s = ""; i++; while (i){ const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  const ST = {t:1, h:2, n:3, p:4, b:5, i:6, ip:7, fp:8, x:9, d:10, g:11, hh:12, hp:13, id:14, it:15, dt:16, gp:17, y:18, r:19, yt:20, rt:21, yp:22, rp:23, m:24, mg:25, im:26}; /* m, mg, im: R$ mi com 2 casas (fórmula, total, entrada) */ /* y = amarelo (revisar), r = vermelho (alto risco) */
  /* ---------------- valores calculados das fórmulas ----------------
     Cada fórmula sai com o resultado já gravado ao lado: a planilha abre preenchida no iPhone, no WhatsApp, no Google
     Drive e em leitores que não recalculam. O Excel continua recalculando as fórmulas normalmente. */
  function calcular(abas){
    const porNome = new Map(); abas.forEach(a => { porNome.set(a._n || a.nome, a); porNome.set(a.nome, a); });
    const memo = new Map(), emCurso = new Set();
    class XE { constructor(c){ this.c = c; } }
    const colN = s => { let n = 0; for (const ch of s.toUpperCase()) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };
    const bruto = (a, r, c) => { const L = a.linhas[r]; const x = L ? L[c] : undefined; return x == null || x === "" ? null : x; };
    function valor(a, r, c){ const x = bruto(a, r, c); if (x == null) return null; if (typeof x !== "object") return x;
      if (x.f != null){ const v = celula(a, r, c, x); if (v instanceof XE) throw v; return v; } return x.v ?? null; }
    function celula(a, r, c, x){ const k = (a._n || a.nome) + "!" + r + "," + c; if (memo.has(k)) return memo.get(k); if (emCurso.has(k)) return 0;
      emCurso.add(k); let v; try{ v = avaliar(String(x.f).replace(/^=/, ""), a); if (v && v.rg) v = v.rg[0]?.[0] ?? 0; if (v == null) v = 0; /* referência a célula vazia vale 0, como no Excel */ }catch(e){ v = e instanceof XE ? e : new XE("#VALUE!"); } emCurso.delete(k); memo.set(k, v); return v; }
    /* ---- análise da fórmula ---- */
    function tokens(f){
      const T = [], re = /\s*(?:("(?:[^"]|"")*")|((?:'(?:[^']|'')+'|[A-Za-zÀ-ÿ_][\wÀ-ÿ.]*)!\$?[A-Za-z]{1,3}\$?\d+(?::\$?[A-Za-z]{1,3}\$?\d+)?)|(\$?[A-Za-z]{1,3}\$?\d+(?::\$?[A-Za-z]{1,3}\$?\d+)?)(?![\w(])|([A-Za-z][A-Za-z0-9.]*)\(|(TRUE|FALSE)(?![\w(])|(\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+)|(<=|>=|<>|[-+*\/^&=<>%(),;]))/gy;
      let m, i = 0; f = String(f);
      while (i < f.length){ re.lastIndex = i; m = re.exec(f); if (!m){ if (/^\s*$/.test(f.slice(i))) break; throw new XE("#NAME?"); } i = re.lastIndex;
        if (m[1] != null) T.push({t:"s", v:m[1].slice(1, -1).replace(/""/g, '"')}); else if (m[2] != null) T.push({t:"r", v:m[2]}); else if (m[3] != null) T.push({t:"r", v:m[3]});
        else if (m[4] != null) T.push({t:"f", v:m[4].toUpperCase()}); else if (m[5] != null) T.push({t:"b", v:m[5].toUpperCase() === "TRUE"}); else if (m[6] != null) T.push({t:"n", v:parseFloat(m[6])}); else if (m[7] != null) T.push({t:"o", v:m[7] === ";" ? "," : m[7]}); }
      return T; }
    function referencia(txt, a0){
      let a = a0, s = txt; const ex = s.lastIndexOf("!"); if (ex > -1){ let nm = s.slice(0, ex); if (/^'.*'$/.test(nm)) nm = nm.slice(1, -1).replace(/''/g, "'"); a = porNome.get(nm); s = s.slice(ex + 1); if (!a) throw new XE("#REF!"); }
      const P = s.replace(/\$/g, "").split(":").map(p => { const m = p.match(/^([A-Za-z]+)(\d+)$/); return [+m[2] - 1, colN(m[1])]; });
      if (P.length === 1) return valor(a, P[0][0], P[0][1]);
      const [r1, c1] = P[0], [r2, c2] = P[1], rg = [];
      for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++){ const L = []; for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) L.push(valor(a, r, c)); rg.push(L); }
      return {rg}; }
    /* ---- avaliação ---- */
    const num = v => { if (v instanceof XE) throw v; if (v && v.rg) v = v.rg[0]?.[0]; if (v == null || v === "") return 0; if (typeof v === "boolean") return v ? 1 : 0; if (typeof v === "number") return v;
      const n = Number(String(v).replace(",", ".")); if (isFinite(n)) return n; throw new XE("#VALUE!"); };
    const txt = v => { if (v && v.rg) v = v.rg[0]?.[0]; return v == null ? "" : typeof v === "boolean" ? (v ? "TRUE" : "FALSE") : String(v); };
    const lista = args => { const out = []; args.forEach(x => { if (x && x.rg) x.rg.flat().forEach(v => { if (typeof v === "number" && isFinite(v)) out.push(v); }); else if (x != null && x !== "") out.push(num(x)); }); return out; };
    const pct = (A, p) => { const a = A.slice().sort((x, y) => x - y); if (!a.length) throw new XE("#NUM!"); const i = (a.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i); return a[lo] + (a[hi] - a[lo]) * (i - lo); };
    const criterio = c => { const s = txt(c), m = s.match(/^(<=|>=|<>|=|<|>)?(.*)$/), op = m[1] || "=", alvo = m[2], n = Number(alvo), ehN = alvo !== "" && isFinite(n);
      if (!ehN && /[*?]/.test(alvo) && (op === "=" || op === "<>")){ const re = new RegExp("^" + alvo.toLowerCase().replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$", "s");
        return v => { const ok = typeof v === "string" && re.test(v.toLowerCase()); return op === "=" ? ok : !ok; }; }
      return v => { const x = ehN && typeof v === "number" ? v : txt(v).toLowerCase(), y = ehN && typeof v === "number" ? n : alvo.toLowerCase();
        return op === "=" ? x == y : op === "<>" ? x != y : op === "<" ? x < y : op === ">" ? x > y : op === "<=" ? x <= y : x >= y; }; };
    const plano = x => x && x.rg ? x.rg.flat() : [x];
    const invN = p => { if (!(p > 0 && p < 1)) throw new XE("#NUM!"); const a = [-39.6968302866538, 220.946098424521, -275.928510446969, 138.357751867269, -30.6647980661472, 2.50662827745924], b = [-54.4760987982241, 161.585836858041, -155.698979859887, 66.8013118877197, -13.2806815528857], c = [-7.78489400243029e-3, -0.322396458041136, -2.40075827716184, -2.54973253934373, 4.37466414146497, 2.93816398269878], d = [7.78469570904146e-3, 0.32246712907004, 2.445134137143, 3.75440866190742], pl = 0.02425;
      let q, r; if (p < pl){ q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
      if (p > 1 - pl){ q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
      q = p - .5; r = q * q; return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); };
    const FN = {
      SUM:A => lista(A).reduce((t, v) => t + v, 0), PRODUCT:A => lista(A).reduce((t, v) => t * v, 1),
      AVERAGE:A => { const L = lista(A); if (!L.length) throw new XE("#DIV/0!"); return L.reduce((t, v) => t + v, 0) / L.length; },
      MIN:A => { const L = lista(A); return L.length ? Math.min(...L) : 0; }, MAX:A => { const L = lista(A); return L.length ? Math.max(...L) : 0; },
      MEDIAN:A => pct(lista(A), .5), COUNT:A => lista(A).length, ABS:A => Math.abs(num(A[0])), INT:A => Math.floor(num(A[0])), SQRT:A => Math.sqrt(num(A[0])),
      LN:A => { const x = num(A[0]); if (!(x > 0)) throw new XE("#NUM!"); return Math.log(x); }, EXP:A => Math.exp(num(A[0])), POWER:A => Math.pow(num(A[0]), num(A[1])), MOD:A => { const d = num(A[1]); if (!d) throw new XE("#DIV/0!"); const n = num(A[0]); return n - d * Math.floor(n / d); },
      ROUND:A => { const k = Math.pow(10, num(A[1] ?? 0)); return Math.round(num(A[0]) * k) / k; }, ROUNDUP:A => { const k = Math.pow(10, num(A[1] ?? 0)), x = num(A[0]); return Math.sign(x) * Math.ceil(Math.abs(x) * k) / k; }, ROUNDDOWN:A => { const k = Math.pow(10, num(A[1] ?? 0)), x = num(A[0]); return Math.sign(x) * Math.floor(Math.abs(x) * k) / k; },
      AND:A => A.flatMap(plano).every(v => !!num(v)), OR:A => A.flatMap(plano).some(v => !!num(v)), NOT:A => !num(A[0]),
      QUARTILE:A => pct(lista([A[0]]), num(A[1]) / 4), PERCENTILE:A => pct(lista([A[0]]), num(A[1])), NORMINV:A => num(A[1]) + num(A[2]) * invN(num(A[0])), RAND:() => Math.random(),
      SUMPRODUCT:A => { const L = A.map(plano), n = Math.min(...L.map(x => x.length)); let t = 0; for (let i = 0; i < n; i++){ let p = 1; L.forEach(x => { p *= typeof x[i] === "number" ? x[i] : 0; }); t += p; } return t; },
      COUNTIF:A => plano(A[0]).filter(criterio(A[1])).length,
      COUNTIFS:A => { const n = plano(A[0]).length; let k = 0; for (let i = 0; i < n; i++){ let ok = true; for (let j = 0; j < A.length; j += 2) if (!criterio(A[j + 1])(plano(A[j])[i])) ok = false; if (ok) k++; } return k; },
      SUMIF:A => { const R = plano(A[0]), V = plano(A[2] ?? A[0]), f = criterio(A[1]); return R.reduce((t, v, i) => t + (f(v) && typeof V[i] === "number" ? V[i] : 0), 0); },
      SUMIFS:A => { const V = plano(A[0]), Cs = []; for (let j = 1; j < A.length; j += 2) Cs.push([plano(A[j]), criterio(A[j + 1])]); let t = 0;
        V.forEach((v, i) => { if (typeof v === "number" && Cs.every(([R, f]) => f(R[i]))) t += v; }); return t; }};
    function avaliar(f, a){
      const T = tokens(f); let i = 0;
      const ve = () => T[i], toma = v => { if (T[i] && T[i].v === v){ i++; return true; } return false; };
      function comp(){ let x = conc(); for (;;){ const t = ve(); if (t && t.t === "o" && ["=", "<>", "<", ">", "<=", ">="].includes(t.v)){ i++; const y = conc(), op = t.v;
            const p = typeof x === "string" || typeof y === "string" ? [txt(x).toLowerCase(), txt(y).toLowerCase()] : [num(x), num(y)];
            x = op === "=" ? p[0] === p[1] : op === "<>" ? p[0] !== p[1] : op === "<" ? p[0] < p[1] : op === ">" ? p[0] > p[1] : op === "<=" ? p[0] <= p[1] : p[0] >= p[1]; } else return x; } }
      function conc(){ let x = soma(); while (toma("&")) x = txt(x) + txt(soma()); return x; }
      /* conta entre intervalos (fórmulas de matriz, ex.: SUMPRODUCT(C9:G9/(1+A27)^C10:G10)): elemento a elemento */
      const ar = (x, y, f) => { if (!(x && x.rg) && !(y && y.rg)) return f(num(x), num(y));
        const R = (x && x.rg) || y.rg, el = (v, r, c) => v && v.rg ? (v.rg[r] ?? v.rg[0])[c] ?? (v.rg[r] ?? v.rg[0])[0] : v;
        return {rg:R.map((L, r) => L.map((_, c) => { try{ return f(num(el(x, r, c)), num(el(y, r, c))); }catch(e){ return 0; } }))}; };
      const div0 = (p, q) => { if (!q) throw new XE("#DIV/0!"); return p / q; };
      function soma(){ let x = mult(); for (;;){ if (toma("+")) x = ar(x, mult(), (p, q) => p + q); else if (toma("-")) x = ar(x, mult(), (p, q) => p - q); else return x; } }
      function mult(){ let x = pot(); for (;;){ if (toma("*")) x = ar(x, pot(), (p, q) => p * q); else if (toma("/")) x = ar(x, pot(), div0); else return x; } }
      function pot(){ let x = un(); while (toma("^")) x = ar(x, un(), Math.pow); return x; }
      function un(){ if (toma("-")) return ar(-1, un(), (p, q) => p * q); if (toma("+")) return un(); let x = prim(); while (toma("%")) x = ar(x, 100, (p, q) => p / q); return x; }
      function args(){ const A = []; if (toma(")")) return A; for (;;){ A.push(comp()); if (toma(",")) continue; if (toma(")")) return A; throw new XE("#VALUE!"); } }
      function prim(){ const t = T[i++]; if (!t) throw new XE("#VALUE!");
        if (t.t === "n" || t.t === "s" || t.t === "b") return t.v;
        if (t.t === "r") return referencia(t.v, a);
        if (t.t === "o" && t.v === "("){ const x = comp(); if (!toma(")")) throw new XE("#VALUE!"); return x; }
        if (t.t === "f"){
          if (t.v === "IF"){ const c = comp(); toma(","); const ini = i; let r1, r2;
            /* avalia só o ramo escolhido (o outro pode ter erro) */
            const pula = () => { let d = 0; while (i < T.length){ const u = T[i]; if (u.t === "f" || (u.t === "o" && u.v === "(")) d++; else if (u.t === "o" && u.v === ")"){ if (!d) return; d--; } else if (u.t === "o" && u.v === "," && !d) return; i++; } };
            if (num(c)){ r1 = comp(); if (toma(",")) pula(); toma(")"); return r1; }
            i = ini; pula(); if (toma(",")){ r2 = comp(); toma(")"); return r2; } toma(")"); return false; }
          if (t.v === "IFERROR"){ const ini = i; let d = 0;
            try{ const x = comp(); if (x instanceof XE) throw x; if (typeof x === "number" && !isFinite(x)) throw new XE("#NUM!"); toma(","); let dd = 0; while (i < T.length){ const u = T[i]; if (u.t === "f" || (u.t === "o" && u.v === "(")) dd++; else if (u.t === "o" && u.v === ")"){ if (!dd) break; dd--; } i++; } toma(")"); return x; }
            catch(e){ if (!(e instanceof XE)) throw e; i = ini; while (i < T.length){ const u = T[i]; if (u.t === "f" || (u.t === "o" && u.v === "(")) d++; else if (u.t === "o" && u.v === ")") d--; else if (u.t === "o" && u.v === "," && !d){ i++; break; } i++; } const y = comp(); toma(")"); return y; } }
          const fn = FN[t.v]; if (!fn) throw new XE("#NAME?"); return fn(args()); }
        throw new XE("#VALUE!"); }
      const r = comp(); return r; }
    let n = 0;
    abas.forEach(a => (a.linhas || []).forEach((L, r) => (L || []).forEach((x, c) => { if (x && typeof x === "object" && x.f != null){ /* sempre recalcula: o valor gravado é o da fórmula, como o Excel faria */
      const v = celula(a, r, c, x); x._c = v instanceof XE ? {e:v.c} : v; n++; } })));
    return n;
  }
  function aba(a){
    const rows = (a.linhas || []).map((r, ri) => `<row r="${ri + 1}">${(r || []).map((c, ci) => { if (c == null || c === "") return "";
        const o = typeof c === "object" ? c : {v:c}, ref = colL(ci) + (ri + 1);
        if (o.f != null){ const st = o.s ? ST[o.s] : 3, fx = `<f>${X(String(o.f).replace(/^=/, ""))}</f>`, c0 = typeof o._c === "number" && isFinite(o._c) ? o._c : typeof o.v === "number" && isFinite(o.v) ? o.v : o._c;
          if (typeof c0 === "number" && isFinite(c0)) return `<c r="${ref}" s="${st}">${fx}<v>${+c0.toPrecision(15)}</v></c>`;
          if (typeof c0 === "boolean") return `<c r="${ref}" s="${st}" t="b">${fx}<v>${c0 ? 1 : 0}</v></c>`;
          if (typeof c0 === "string") return `<c r="${ref}" s="${st}" t="str">${fx}<v>${X(c0)}</v></c>`;
          if (c0 && c0.e) return `<c r="${ref}" s="${st}" t="e">${fx}<v>${X(c0.e)}</v></c>`;
          return `<c r="${ref}" s="${st}">${fx}</c>`; }
        let s = o.s ? ST[o.s] : 0; if (typeof o.v === "number" && isFinite(o.v)){ if (!o.s) s = Math.abs(o.v) < 1 && o.v !== 0 && a.pct?.includes(ci) ? 4 : 3; return `<c r="${ref}" s="${s}"><v>${o.v}</v></c>`; }
        return `<c r="${ref}" t="inlineStr" s="${s}"><is><t xml:space="preserve">${X(o.v)}</t></is></c>`; }).join("")}</row>`).join("");
    const cols = (a.larguras || []).length ? `<cols>${a.larguras.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols>` : "";
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0" showGridLines="0"${a.zoom ? ` zoomScale="${a.zoom}"` : ""}>${a.congela ? `<pane xSplit="${a.congela[1] || 0}" ySplit="${a.congela[0] || 0}" topLeftCell="${colL(a.congela[1] || 0)}${(a.congela[0] || 0) + 1}" activePane="bottomRight" state="frozen"/>` : ""}</sheetView></sheetViews>${cols}<sheetData>${rows}</sheetData></worksheet>`;
  }
  function gerar(abas){
    const enc = new TextEncoder(), nomes = []; const nm = n => { let b = String(n).replace(/[\\\/\?\*\[\]:]/g, " ").slice(0, 31) || "Aba", k = b, i = 2; while (nomes.includes(k)) k = b.slice(0, 28) + " " + i++; nomes.push(k); return k; };
    abas.forEach(a => a._n = nm(a.nome));
    try{ calcular(abas); }catch(e){ console.warn("valores das fórmulas", e); } /* resultado gravado junto da fórmula */
    const F = [["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${abas.map((a, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`],
      ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ["xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${abas.map((a, i) => `<sheet name="${X(a._n)}" sheetId="${i + 1}"${a.oculta ? ' state="hidden"' : ""} r:id="rId${i + 1}"/>`).join("")}</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`],
      ["xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${abas.map((a, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${abas.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
      ["xl/styles.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="7"><numFmt numFmtId="164" formatCode="#,##0;[Red]-#,##0"/><numFmt numFmtId="165" formatCode="0.00&quot;x&quot;"/><numFmt numFmtId="166" formatCode="0.0000"/><numFmt numFmtId="167" formatCode="0.0%"/><numFmt numFmtId="168" formatCode="dd/mm/yyyy"/><numFmt numFmtId="169" formatCode="0.00%"/><numFmt numFmtId="170" formatCode="#,##0.00;[Red]-#,##0.00"/></numFmts>`
        + `<fonts count="5"><font><sz val="10"/><name val="Arial"/></font><font><b/><sz val="13"/><color rgb="FF011F4B"/><name val="Arial"/></font><font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Arial"/></font><font><b/><sz val="10"/><name val="Arial"/></font><font><sz val="10"/><color rgb="FF0473C3"/><name val="Arial"/></font></fonts>`
        + `<fills count="8"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF011F4B"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE6E8EC"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FF7F7F7F"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0473C3"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFF2CC"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF8CBAD"/><bgColor indexed="64"/></patternFill></fill></fills>`
        + `<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="27">`
        + [[0,0,0],[0,1,0],[0,2,2],[164,0,0],[10,0,0],[164,3,0],[164,4,3],[169,4,3],[167,0,0],[165,0,0],[166,0,0],[164,3,3],[0,2,4],[0,2,5],[166,4,3],[0,4,3],[168,0,0],[167,3,3],[164,0,6],[164,0,7],[0,0,6],[0,0,7],[167,0,6],[167,0,7],[170,0,0],[170,3,3],[170,4,3]].map(([n, f, l]) => `<xf numFmtId="${n}" fontId="${f}" fillId="${l}" borderId="0" xfId="0"${n ? ' applyNumberFormat="1"' : ""}${f ? ' applyFont="1"' : ""}${l ? ' applyFill="1"' : ""}/>`).join("")
        + `</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],

      ...abas.map((a, i) => [`xl/worksheets/sheet${i + 1}.xml`, aba(a)])];
    return zip(F.map(([n, t]) => [n, enc.encode(t)]));
  }
  window.KT_XLSX = {gerar, zip, crc32};
})();
