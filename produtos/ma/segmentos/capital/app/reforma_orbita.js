/* ================= REFORMA TRIBUTÁRIA · ÓRBITA (GLOBO COM AS EMPRESAS) =================
   Item "Órbita" do menu: globo com o Brasil em destaque e uma bandeirinha tremulando no município de cada empresa,
   na cor do nível de impacto da reforma (KT_RTPB):
     vermelha = red flag (impacto muito alto) · amarela = atenção · verde = redução de carga (economia) · cinza = neutro.
   Ocupa toda a área de trabalho (filtros, lista de empresas e zoom flutuam por cima; tela cheia opcional).
   Arrastar gira; botões + e −, roda do mouse, pinça ou duplo clique aproximam; tocar na bandeira ou no nome abre o resumo da empresa, com o
   Plano B e os botões do diagnóstico e do dossiê. Posição pelo município (base pública do IBGE, RT_MUN); sem município,
   na capital do estado, com um pequeno deslocamento para as bandeiras não se sobreporem. */
if (window.KT_RT && typeof EXT_VIEWS !== "undefined" && EXT_VIEWS.reforma) (() => {
  const R_ = KT_RT, miP = R_.miP, pcs = R_.pcs, pp = R_.pp;
  const COR = {red:"#E5484D", aten:"#F5B14C", oport:"#2FBF71", neutro:"#9AA7BD"}, NOME = {red:"Red flag", aten:"Atenção", oport:"Economia", neutro:"Neutro"};
  /* empresas-modelo: município de cada uma, para o globo ficar realista */
  const EXMUN = {"ex-rt-ind":"CAMPINAS", "ex-rt-atac":"ANAPOLIS", "ex-rt-alim":"JUIZ DE FORA", "ex-rt-prof":"SAO PAULO", "ex-rt-saude":"BELO HORIZONTE", "ex-rt-zfm":"MANAUS", "ex-rt-zfmmix":"MANAUS", "ex-rt-farmadist":"LONDRINA", "ex-rt-bebdist":"ITAJAI", "ex-rt-soft":"SAO PAULO", "ex-rt-cobr":"BARUERI", "ex-rt-split":"RIBEIRAO PRETO"};
  /* nome curto no globo: nome fantasia; nas empresas-modelo, o nome principal; senão, a razão social sem o tipo societário */
  const CURTO = {"ex-rt-ind":"Metalúrgica Forte", "ex-rt-atac":"Centro-Oeste Alimentos", "ex-rt-alim":"Vale Verde", "ex-rt-prof":"Auditoria e BPO", "ex-rt-soft":"Software e Compliance", "ex-rt-cobr":"Recupera Créditos", "ex-rt-saude":"Hospital Dia", "ex-rt-zfm":"Eletrônicos Amazônia", "ex-rt-zfmmix":"Norte-Sul", "ex-rt-farmadist":"Medicamentos Sul", "ex-rt-bebdist":"Bebidas Litoral", "ex-rt-split":"Ponto Certo"};
  const curto = x => { const f = String(x.e.fantasia || x.e.rf?.fantasia || "").trim(); if (CURTO[x.id]) return CURTO[x.id]; if (f) return f.slice(0, 22);
    const n = String(x.e.nome || "").replace(/^EXEMPLO\s+/i, "").replace(/^.*·\s*/, "").replace(/\s+(LTDA|S\.?\/?A\.?|EIRELI|ME|EPP|SOCIEDADE ANONIMA)\.?$/i, "").trim(); return n.split(/\s+/).slice(0, 3).join(" ").slice(0, 22); };
  /* empresas-modelo com empresa do grupo no exterior (para a demonstração das ligações) */
  const EXEXT = {"ex-rt-ind":[{nome:"Forte Holdings Inc. (exemplo)", pais:"EUA"}], "ex-rt-zfmmix":[{nome:"Norte-Sul Participations SAS (exemplo)", pais:"França"}], "ex-rt-zfm":[{nome:"Controladora do grupo (exemplo)", pais:"Coreia do Sul"}]};
  const ext = x => window.KT_RTLEITOR ? KT_RTLEITOR.grupoExt(x) : (EXEXT[x.id] || []);
  const coord = pais => { const P = (window.KT_RTLEITOR?.PAISES || []).find(p => p[0] === pais); return P ? [P[2], P[1]] : null; };
  /* filiais da empresa escolhida (modo foco): posição pelo município da filial */
  const posFil = (f, xid) => { const M = window.RT_MUN, uf = String(f.uf || "").toUpperCase(), mun = nrm(f.municipio || ""), c = M && M.m[uf]?.[mun] || M?.cap[uf]; return c ? [c[1] + (hash(xid + f.id) - .5) * (M.m[uf]?.[mun] ? .05 : .9), c[0] + (hash(f.id + xid) - .5) * (M.m[uf]?.[mun] ? .05 : .9)] : null; };
  const unidadesDe = x => { try{ return window.KT_RTFIL ? KT_RTFIL.unidades(x) : null; }catch(er){ return null; } };
  const nrm = t => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/['-]/g, " ").replace(/\s+/g, " ").trim();
  const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 100003; return h / 100003; };
  function local(x){ const e = x.e, uf = String(e.uf || e.rf?.uf || e.receita?.uf || "").toUpperCase(), mun = nrm(e.municipio || e.rf?.municipio || e.receita?.municipio || EXMUN[x.id] || ""), M = window.RT_MUN;
    const c = M && uf && mun && M.m[uf]?.[mun]; if (c) return {lat:c[0] + (hash(x.id) - .5) * .06, lng:c[1] + (hash(x.id + "x") - .5) * .06, onde:`${mun} · ${uf}`, exato:true};
    const k = M && M.cap[uf]; if (k) return {lat:k[0] + (hash(x.id) - .5) * 1.2, lng:k[1] + (hash(x.id + "x") - .5) * 1.2, onde:uf, exato:false};
    return {lat:-15.8 + (hash(x.id) - .5) * 2, lng:-47.9 + (hash(x.id + "x") - .5) * 2, onde:"sem endereço", exato:false}; }
  function dados(){ const L = window.KT_RTC ? KT_RTC.empresas() : []; return L.map(x => { let I = null; try{ I = KT_RTPB.impacto(x.e, x.R); }catch(er){} const lo = local(x); return {x, I, n:I?.nivel || "neutro", uf:String(x.e.uf || x.e.rf?.uf || x.e.receita?.uf || "").toUpperCase(), ...lo}; }); }
  /* ---------- globo ---------- */
  let G = null, raf = 0;
  function geo(){ if (G?.geo) return G.geo; try{ const w = JSON.parse($("#geo-world").textContent), b = JSON.parse($("#geo-bra").textContent), C = topojson.feature(w, w.objects.countries).features;
      return {C, br:C.find(f => f.id === "076"), mesh:topojson.mesh(b, b.objects.bra, (a, c) => a !== c), est:topojson.feature(b, b.objects.bra).features, grat:d3.geoGraticule10()}; }catch(er){ return null; } }
  function iniciar(cv, D){ const g = geo(); if (!g || !window.d3){ cv.replaceWith(Object.assign(document.createElement("div"), {className:"empty", textContent:"Globo indisponível neste navegador (mapa não carregado)."})); return; }
    G = {cv, ctx:cv.getContext("2d"), geo:g, proj:d3.geoOrthographic().clipAngle(90).precision(.4), rot:[52, 14, 0], k:1.6, D, hits:[], sel:S.rtOrbSel || null, anim:null, ult:0};
    G.path = d3.geoPath(G.proj, G.ctx); let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; G.stars = Array.from({length:160}, () => ({x:rnd(), y:rnd(), r:rnd() * 1.1 + .2, a:rnd() * .6 + .2}));
    const tam = () => { if (!G || G.cv !== cv) return; const r = cv.getBoundingClientRect(); G.dpr = Math.min(devicePixelRatio || 1, 2); G.w = r.width; G.h = r.height; cv.width = r.width * G.dpr; cv.height = r.height * G.dpr; }; tam(); new ResizeObserver(tam).observe(cv);
    const P = new Map(); let mv = 0, pin = null;
    cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); P.set(e.pointerId, {x:e.clientX, y:e.clientY}); mv = 0; G.anim = null; G.ult = performance.now(); if (P.size === 2){ const [a, b] = [...P.values()]; pin = {d:Math.hypot(a.x - b.x, a.y - b.y), k:G.k}; } });
    cv.addEventListener("pointermove", e => { const p = P.get(e.pointerId); if (!p) return; G.ult = performance.now(); const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; mv += Math.abs(dx) + Math.abs(dy);
      if (P.size === 1){ const f = .3 / G.k; G.rot[0] += dx * f; G.rot[1] = Math.max(-85, Math.min(85, G.rot[1] - dy * f)); } else if (P.size === 2 && pin){ const [a, b] = [...P.values()]; G.k = Math.max(.8, Math.min(40, pin.k * Math.hypot(a.x - b.x, a.y - b.y) / pin.d)); } });
    const up = e => { const n = P.size; P.delete(e.pointerId); if (P.size < 2) pin = null; if (n === 1 && mv < 8 && e.type === "pointerup"){ const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best = null, bd = 26; G.hits.forEach(h => { const d = Math.min(Math.hypot(h.x - x, h.y - y), Math.hypot(h.fx - x, h.fy - y)); if (d < bd){ bd = d; best = h; } }); if (best) escolher(best.id, false); } };
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    cv.addEventListener("wheel", e => { e.preventDefault(); G.anim = null; G.ult = performance.now(); G.k = Math.max(.8, Math.min(40, G.k * Math.exp(-e.deltaY * .0016))); }, {passive:false});
    cancelAnimationFrame(raf); const loop = t => { if (!cv.isConnected){ G = null; return; } if (G.anim){ const u = Math.min(1, (t - G.anim.t0) / 1200), q = d3.easeCubicInOut(u); G.rot = [G.anim.r0[0] + (G.anim.r1[0] - G.anim.r0[0]) * q, G.anim.r0[1] + (G.anim.r1[1] - G.anim.r0[1]) * q, 0]; G.k = Math.exp(Math.log(G.anim.k0) + (Math.log(G.anim.k1) - Math.log(G.anim.k0)) * q); if (u >= 1){ G.anim = null; G.ult = t; } }
      /* parado, sem empresa escolhida: o globo volta devagar para o Brasil e balança suavemente em torno dele (±16°, 60 s) */
      else if (!P.size && !G.sel && !PARADO && t - G.ult > 3500){ const alvo = 52 + 16 * Math.sin(t / 60000 * 2 * Math.PI); G.rot[0] += (alvo - G.rot[0]) * .012; G.rot[1] += (14 - G.rot[1]) * .012; }
      desenhar(t); const zk = document.getElementById("rtorb-k"); if (zk){ const v = fmt(G.k, G.k < 10 ? 1 : 0) + "×"; if (zk.textContent !== v) zk.textContent = v; } raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop); }
  const PARADO = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  function voar(lng, lat, k){ if (!G) return; G.ult = performance.now(); const r0 = G.rot.slice(), r1 = [-lng, -lat, 0]; while (r1[0] - r0[0] > 180) r1[0] -= 360; while (r1[0] - r0[0] < -180) r1[0] += 360; G.anim = {t0:performance.now(), r0, r1, k0:G.k, k1:k}; }
  const visivel = (lng, lat) => { const c = G.proj.invert([G.w / 2, G.h / 2]); return c && d3.geoDistance([lng, lat], c) < Math.PI / 2 - .02; };
  /* bandeirinha tremulando: mastro, pano com ondas (seno) e sombreamento pela inclinação de cada faixa */
  function bandeira(c, x, y, cor, t, fase, esc, sel){ const H = 26 * esc, W = 17 * esc, Hf = 11 * esc, N = 10, top = y - H;
    c.save(); c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.ellipse(x + 2 * esc, y, 4 * esc, 1.6 * esc, 0, 0, 7); c.fill();
    const gp = c.createLinearGradient(x - 1, 0, x + 1.5, 0); gp.addColorStop(0, "#e9eef7"); gp.addColorStop(1, "#7d8799"); c.fillStyle = gp; c.fillRect(x - .9 * esc, top - 2 * esc, 1.8 * esc, H + 2 * esc);
    c.fillStyle = "#f4f6fb"; c.beginPath(); c.arc(x, top - 2.2 * esc, 1.7 * esc, 0, 7); c.fill();
    const onda = i => { const u = i / N; return Math.sin(t * 5.2 - u * 5.5 + fase) * 2.4 * esc * u + Math.sin(t * 8.3 - u * 9 + fase * 1.7) * .7 * esc * u; };
    const px = i => x + .9 * esc + (i / N) * W * (1 - .05 * Math.abs(Math.sin(t * 2 + fase)) * i / N);
    for (let i = 0; i < N; i++){ const y0 = onda(i), y1 = onda(i + 1), incl = (y1 - y0) / (W / N), luz = Math.max(-.32, Math.min(.32, -incl * .55));
      c.beginPath(); c.moveTo(px(i), top + y0); c.lineTo(px(i + 1), top + y1); c.lineTo(px(i + 1), top + Hf + y1); c.lineTo(px(i), top + Hf + y0); c.closePath();
      c.fillStyle = cor; c.fill(); c.fillStyle = luz > 0 ? `rgba(255,255,255,${luz})` : `rgba(0,0,0,${-luz})`; c.fill(); }
    c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = .6; c.beginPath(); for (let i = 0; i <= N; i++) c.lineTo(px(i), top + onda(i)); for (let i = N; i >= 0; i--) c.lineTo(px(i), top + Hf + onda(i)); c.closePath(); c.stroke();
    if (sel){ c.strokeStyle = "#ffffff"; c.lineWidth = 1.6; c.beginPath(); c.arc(x, y, 9 * esc, 0, 7); c.stroke(); }
    c.restore(); return {fx:x + W / 2, fy:top + Hf / 2}; }
  function desenhar(t0){ const {ctx:c, w, h, dpr} = G; if (!w) return; const t = t0 / 1000, R = Math.min(w, h) * .42 * G.k, cx = w / 2, cy = h / 2;
    G.proj.scale(R).translate([cx, cy]).rotate(G.rot); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bg = c.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h)); bg.addColorStop(0, "#03163a"); bg.addColorStop(1, "#000814"); c.fillStyle = bg; c.fillRect(0, 0, w, h);
    G.stars.forEach(s => { c.globalAlpha = s.a; c.fillStyle = "#cfe3ff"; c.fillRect(((s.x * w + G.rot[0] * .4) % w + w) % w, ((s.y * h - G.rot[1] * .4) % h + h) % h, s.r, s.r); }); c.globalAlpha = 1;
    if (R < Math.max(w, h) * 1.4){ const at = c.createRadialGradient(cx, cy, R * .92, cx, cy, R * 1.2); at.addColorStop(0, "rgba(56,182,255,.5)"); at.addColorStop(1, "rgba(4,115,195,0)"); c.fillStyle = at; c.beginPath(); c.arc(cx, cy, R * 1.2, 0, 7); c.fill(); }
    const oc = c.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R); oc.addColorStop(0, "#0b3d7e"); oc.addColorStop(.7, "#05224f"); oc.addColorStop(1, "#021433");
    c.beginPath(); G.path({type:"Sphere"}); c.fillStyle = oc; c.fill(); c.beginPath(); G.path(G.geo.grat); c.strokeStyle = "rgba(120,180,255,.10)"; c.lineWidth = .7; c.stroke();
    c.beginPath(); G.geo.C.forEach(f => { if (f !== G.geo.br) G.path(f); }); c.fillStyle = "#123f73"; c.fill(); c.strokeStyle = "rgba(160,200,255,.22)"; c.lineWidth = .6; c.stroke();
    c.save(); c.shadowColor = "rgba(56,182,255,.8)"; c.shadowBlur = 14; c.beginPath(); G.path(G.geo.br); c.fillStyle = "#16589c"; c.fill(); c.restore();
    c.beginPath(); G.path(G.geo.br); c.strokeStyle = "rgba(170,215,255,.85)"; c.lineWidth = 1.1; c.stroke();
    /* estados onde há empresas analisadas: cor do pior nível de impacto entre elas (os demais ficam como estão) */
    const dSel = G.sel && G.D.find(z => z.x.id === G.sel.split("|")[0]), US = dSel ? unidadesDe(dSel.x) : null, foco = !!(US && US.length > 1);
    { const PI = {red:3, aten:2, oport:1, neutro:0}, UFN = {}, put = (uf, n) => { if (uf && (UFN[uf] == null || PI[n] > PI[UFN[uf]])) UFN[uf] = n; };
      if (foco) US.forEach(({u, f, n}) => put(String(f ? f.uf : dSel.uf).toUpperCase(), n)); else G.D.filter(filtro()).forEach(d => put(d.uf, d.n));
      G.geo.est.forEach(f => { const uf = (f.id || "").split(".")[1] || f.properties?.sigla || ""; const n = UFN[uf]; if (!n) return; c.beginPath(); G.path(f); c.fillStyle = COR[n] + (n === "neutro" ? "26" : "40"); c.fill(); c.strokeStyle = COR[n] + "CC"; c.lineWidth = 1.2; c.stroke(); }); }
    if (G.k > 1.5){ c.beginPath(); G.path(G.geo.mesh); c.strokeStyle = `rgba(170,215,255,${Math.min(.5, (G.k - 1.5) * .3)})`; c.lineWidth = .7; c.stroke();
      if (G.k > 2.4){ c.font = "600 10px Montserrat, Arial, sans-serif"; c.textAlign = "center"; c.fillStyle = "rgba(200,225,255,.5)"; G.geo.est.forEach(f => { const ce = d3.geoCentroid(f); if (!visivel(ce[0], ce[1])) return; const p = G.proj(ce); c.fillText((f.id || "").split(".")[1] || "", p[0], p[1] + 14); }); } }
    /* ligação com as empresas do grupo no exterior: arco animado até o país (só da empresa escolhida) */
    { const d = G.sel && G.D.find(z => z.x.id === G.sel); if (d) ext(d.x).forEach(g => { const to = coord(g.pais); if (!to) return; c.save(); c.setLineDash([7, 6]); c.lineDashOffset = -t * 40; c.lineWidth = 2; c.strokeStyle = "rgba(143,208,255,.95)"; c.shadowColor = "#38B6FF"; c.shadowBlur = 8;
        c.beginPath(); G.path({type:"LineString", coordinates:[[d.lng, d.lat], to]}); c.stroke(); c.restore();
        if (visivel(to[0], to[1])){ const [px, py] = G.proj(to); c.fillStyle = "#8fd0ff"; c.beginPath(); c.arc(px, py, 5, 0, 7); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 1.2; c.stroke();
          const tx = `${g.pais} · ${String(g.nome || "").replace(/\s*\(exemplo\)/, "")}`; c.font = "600 10.5px Montserrat, Arial, sans-serif"; const lw = c.measureText(tx).width; let bx = px + 9; if (bx + lw > w - 6) bx = px - 9 - lw; c.fillStyle = "rgba(0,8,28,.65)"; c.fillRect(bx - 3, py - 11, lw + 6, 15); c.fillStyle = "#e6f2ff"; c.textAlign = "left"; c.fillText(tx, bx, py + 1); } }); }
    G.hits = []; const rot = []; const esc = Math.max(.55, Math.min(1, .5 + G.k * .06)), F = filtro();
    if (foco){ US.filter(z => z.f).forEach(({f, n}) => { const q = posFil(f, dSel.x.id); if (!q) return; c.save(); c.setLineDash([4, 5]); c.lineDashOffset = -t * 30; c.lineWidth = 1.6; c.strokeStyle = "rgba(230,240,255,.85)"; c.beginPath(); G.path({type:"LineString", coordinates:[[dSel.lng, dSel.lat], q]}); c.stroke(); c.restore();
        if (!visivel(q[0], q[1])) return; const [fx, fy] = G.proj(q), id = `${dSel.x.id}|${f.id}`, sl = G.sel === id, b = bandeira(c, fx, fy, COR[n], t, hash(f.id) * 6.28, (sl ? 1.15 : .85) * esc, sl); G.hits.push({id, x:fx, y:fy, ...b});
        const tx = `${f.nome} (${f.uf})`; c.font = `${sl ? 700 : 600} 10px Montserrat, Arial, sans-serif`; const lw = c.measureText(tx).width; let bx = fx + 16 * esc, by = fy - 20 * esc; if (bx + lw > w - 6) bx = Math.max(4, fx - 8 * esc - lw); if (!rot.some(r => bx < r[0] + r[2] + 6 && r[0] < bx + lw + 6 && Math.abs(r[1] - by) < 14)){ rot.push([bx, by, lw]); c.fillStyle = "rgba(0,8,28,.6)"; c.fillRect(bx - 3, by - 10, lw + 6, 14); c.fillStyle = "#e6f2ff"; c.textAlign = "left"; c.fillText(tx, bx, by + 1); } }); }
    G.D.filter(d => F(d) && visivel(d.lng, d.lat) && (!foco || d === dSel)).sort((a, b) => G.proj([a.lng, a.lat])[1] - G.proj([b.lng, b.lat])[1]).forEach(d => { const [x, y] = G.proj([d.lng, d.lat]), sel = G.sel === d.x.id || (foco && d === dSel);
      const f = bandeira(c, x, y, COR[d.n], t, hash(d.x.id) * 6.28, sel ? esc * 1.3 : esc, sel); G.hits.push({id:d.x.id, x, y, ...f});
      if (G.k > 3 || sel){ const tx = curto(d.x); c.font = `${sel ? 700 : 600} 10.5px Montserrat, Arial, sans-serif`; const lw = c.measureText(tx).width, by = y - 24 * esc; let bx = x + 20 * esc; if (bx + lw > w - 6) bx = Math.max(4, x - 8 * esc - lw);
        /* rótulo só se não encostar em outro (o da empresa escolhida sempre aparece) */
        if (sel || !rot.some(r => bx < r[0] + r[2] + 6 && r[0] < bx + lw + 6 && Math.abs(r[1] - by) < 14)){ rot.push([bx, by, lw]); c.fillStyle = "rgba(0,8,28,.55)"; c.fillRect(bx - 3, by - 10, lw + 6, 14); c.textAlign = "left"; c.fillStyle = sel ? "#fff" : "rgba(230,236,246,.92)"; c.fillText(tx, bx, by + 1); } } }); }
  /* ---------- tela ---------- */
  const filtro = () => { const f = S.rtOrbF || {}, q = nrm(f.q || ""); return d => (!f.n || d.n === f.n) && (!q || nrm(d.x.e.nome).includes(q)); };
  /* resumo com botão para voltar à lista (a busca e a lista continuam visíveis) */
  function pnHtml(D){ const sid = G?.sel || S.rtOrbSel || ""; return (sid ? `<div style="display:flex;justify-content:flex-end;margin:-4px -4px 4px"><button type="button" class="btn sm" data-rtorb-limpa title="Fechar o resumo e voltar à lista">× Fechar resumo</button></div>` : "") + painel(D); }
  function painel(D){ const sid = G?.sel || S.rtOrbSel || "";
    if (sid.includes("|")){ const [xid, fid] = sid.split("|"), d0 = D.find(z => z.x.id === xid), U = d0 ? unidadesDe(d0.x) : null, z = U && U.find(q => q.f && q.f.id === fid); if (z){ const {u, f, n} = z;
      return `<div style="display:flex;flex-direction:column;gap:8px"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span style="background:${COR[n]};color:${n === "aten" ? "#1b1300" : "#fff"};font-weight:800;font-size:11px;padding:3px 9px;border-radius:99px">${NOME[n]}</span><b style="font-size:14px">Filial ${esc(f.nome)}</b></div>
        <div class="sub" style="margin:0;font-size:11.5px">${esc([f.tipo, f.municipio, f.uf].filter(Boolean).join(" · "))} · de ${esc(curto(d0.x))}</div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;font-size:12px"><div><span class="sub" style="margin:0;font-size:10.5px">Carga hoje → 2033</span><div><b>${pcs(u.atual)} → ${pcs(u.fim.c)}</b></div></div><div><span class="sub" style="margin:0;font-size:10.5px">EBITDA 2033</span><div><b style="color:${u.de2033 < 0 ? "var(--bad)" : "var(--ok,#2fbf71)"}">${miP(u.de2033)}</b></div></div><div><span class="sub" style="margin:0;font-size:10.5px">Receita</span><div><b>${pcs(u.shareUn, 0)} da empresa</b></div></div></div>
        <ul style="margin:0;padding-left:18px;font-size:12px">${KT_RTFIL.notas(d0.x.e, f, u).slice(0, 3).map(t => `<li>${esc(t)}</li>`).join("")}</ul>
        <div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn sm primary" data-rtorb-fil="${esc(sid)}">Dossiê da filial</button><button type="button" class="btn sm" data-rtorb-sel2="${esc(xid)}">Voltar à empresa</button></div></div>`; } }
    const d = D.find(z => z.x.id === sid.split("|")[0]); if (!d) return `<div class="sub" style="margin:0;font-size:12.5px">Toque numa bandeira ou no nome de uma empresa para ver o resumo e o Plano B.</div>`;
    const I = d.I, x = d.x; let M = []; try{ M = KT_RTPB.planoB(x.e, x.R).M.slice(0, 3); }catch(er){}
    return `<div style="display:flex;flex-direction:column;gap:8px"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span style="background:${COR[d.n]};color:${d.n === "aten" ? "#1b1300" : "#fff"};font-weight:800;font-size:11px;padding:3px 9px;border-radius:99px">${NOME[d.n]}</span><b style="font-size:14px">${esc(x.e.nome || "")}</b></div>
      <div class="sub" style="margin:0;font-size:11.5px">${esc(d.onde)}${d.exato ? "" : " (posição aproximada)"} · ${esc(x.R?.p.seg?.n || "")}</div>
      ${I ? `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;font-size:12px"><div><span class="sub" style="margin:0;font-size:10.5px">Carga hoje → 2033</span><div><b>${pcs(I.R.atual)} → ${pcs(I.R.fim.c)}</b></div></div><div><span class="sub" style="margin:0;font-size:10.5px">EBITDA 2033</span><div><b style="color:${I.de < 0 ? "var(--bad)" : "var(--ok,#2fbf71)"}">${miP(I.de)}</b></div></div><div><span class="sub" style="margin:0;font-size:10.5px">Margem EBITDA hoje</span><div><b>${pcs(I.eb && I.rb ? I.eb / I.rb : 0)}</b></div></div></div>` : ""}
      ${(() => { const Z = window.KT_RTVAL ? KT_RTVAL.resumo(x.e, x.R) : null; if (!Z) return ""; const c = v => v < 0 ? "var(--bad)" : "var(--ok,#2fbf71)";
        return `<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;font-size:12px;border-top:1px solid var(--line);padding-top:6px"><div><span class="sub" style="margin:0;font-size:10.5px">Valor (FCD)</span><div><b>${Z.fm(Z.evFcd)}</b></div></div><div><span class="sub" style="margin:0;font-size:10.5px">Por múltiplos (mediana)</span><div><b>${Z.fm(Z.mult.med)}</b></div></div>
          <div><span class="sub" style="margin:0;font-size:10.5px">Impacto da reforma no valor</span><div><b style="color:${c(Z.imp.ev)}">${Z.fm(Z.imp.ev)} (${Z.fp(Z.imp.pct)})</b></div></div><div><span class="sub" style="margin:0;font-size:10.5px">Dívida total · tributária</span><div><b>${Z.fm(Z.divTot)}</b> · <b style="color:${Z.divTrib > 0 ? "var(--bad)" : "inherit"}">${Z.fm(Z.divTrib)}</b></div></div></div>`; })()}
      ${I?.mot?.length ? `<div style="font-size:12px"><b>Motivo:</b> ${esc(I.mot.join("; "))}</div>` : ""}
      ${(unidadesDe(x) || []).length > 1 ? `<div style="font-size:12px"><b>Filiais:</b> ${esc(unidadesDe(x).filter(z => z.f).map(z => `${z.f.nome} (${z.f.uf})`).join("; "))} · <span class="sub">toque numa filial no globo</span></div>` : ""}
      ${ext(x).length ? `<div style="font-size:12px"><b>Grupo no exterior:</b> ${esc(ext(x).map(g => `${String(g.nome || "").replace(/\s*\(exemplo\)/, "")} (${g.pais})`).join("; "))}</div>` : ""}
      ${M.length ? `<div style="font-size:12px"><b>${d.n === "oport" ? "Como preservar o ganho" : "Plano B"}:</b><ul style="margin:4px 0 0;padding-left:18px">${M.map(m => `<li>${esc(m.tema)}</li>`).join("")}</ul></div>` : ""}
      <button type="button" class="rtorb-ouro" data-rtorb-ler="${esc(x.id)}">Abra o dossiê completo</button><div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn sm" data-rtorb-diag="${esc(x.id)}">Abrir diagnóstico</button><button type="button" class="btn sm" data-rtorb-dos="${esc(x.id)}">Dossiê (PDF)</button></div></div>`; }
  /* ---------- tela: o globo ocupa toda a área de trabalho; filtros, empresas e zoom flutuam por cima ---------- */
  const CSS = `.rtorb-full{position:fixed;z-index:4;background:#000814;overflow:hidden}
    .rtorb-full #rtorb-cv{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab;display:block} .rtorb-full #rtorb-cv:active{cursor:grabbing}
    .rtorb-vid{background:rgba(6,21,46,.72);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid rgba(124,203,255,.22);border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.35)}
    .rtorb-top{position:absolute;top:14px;left:14px;right:370px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:10px 14px;pointer-events:auto}
    .rtorb-top h3{margin:0;font-size:18px;color:#fff} .rtorb-top .eyebrow{font-size:10.5px}
    .rtorb-lado{position:absolute;top:14px;right:14px;bottom:96px;width:340px;display:flex;flex-direction:column;gap:8px;padding:12px;transition:transform .25s}
    .rtorb-lado.fechado{transform:translateX(calc(100% + 20px))}
    .rtorb-ouro{display:block;width:100%;margin:2px 0 8px;padding:12px 14px;border:0;border-radius:12px;background:linear-gradient(180deg,#FFD45A,#E0A100);color:#1b1300;font-size:15px;font-weight:800;letter-spacing:.01em;cursor:pointer;box-shadow:0 4px 16px rgba(240,180,20,.35)} .rtorb-ouro:hover{filter:brightness(1.07)}
    .rtorb-lado #rtorb-pn{flex:none;max-height:52%;overflow:auto} .rtorb-lado #rtorb-q{flex:none}
    .rtorb-lado .rtorb-lista{flex:1;min-height:60px;display:flex;flex-direction:column;gap:4px;overflow:auto}
    .rtorb-abre{position:absolute;top:14px;right:14px;display:none;padding:9px 14px;color:#fff;font-weight:700;font-size:13px;cursor:pointer}
    .rtorb-lado.fechado ~ .rtorb-abre{display:block}
    .rtorb-zoom{position:absolute;left:14px;bottom:14px;display:flex;flex-direction:column;gap:6px;padding:8px}
    .rtorb-zoom button{width:44px;height:44px;border-radius:10px;border:1px solid rgba(124,203,255,.3);background:rgba(11,42,85,.85);color:#fff;font-size:22px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center}
    .rtorb-zoom button:hover{background:#0473c3} .rtorb-zoom button.txt{font-size:10.5px;letter-spacing:.03em}
    .rtorb-zoom .rtorb-k{color:#9fc4ee;font-size:11px;text-align:center;font-weight:700}
    .rtorb-leg{position:absolute;left:76px;bottom:14px;right:370px;padding:8px 12px;font-size:11.5px;color:#c9d6e8}
    body.rtorb-on #rtab > .head{display:none}
    @media (max-width:860px){.rtorb-top{right:14px}.rtorb-lado{top:auto;left:8px;right:8px;bottom:8px;width:auto;max-height:46%}.rtorb-lado.fechado{transform:translateY(calc(100% + 20px))}.rtorb-abre{top:auto;bottom:10px;right:auto;left:8px}.rtorb-leg{display:none}
      .rtorb-top{top:8px;left:8px;right:8px;padding:8px 10px;gap:6px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}.rtorb-top::-webkit-scrollbar{display:none}.rtorb-top .eyebrow{display:none}.rtorb-top h3{font-size:15px}.rtorb-top .btn{white-space:nowrap;flex:0 0 auto}
      .rtorb-zoom{top:auto;bottom:58px;left:8px;flex-direction:row;align-items:center;gap:5px;padding:5px}.rtorb-zoom button{width:38px;height:38px;font-size:19px}.rtorb-zoom button.txt{width:auto;padding:0 8px;font-size:10px}.rtorb-zoom .rtorb-k{min-width:30px}
      .rtorb-lado:not(.fechado) ~ .rtorb-zoom{display:none}.rtorb-lado{max-height:62%}.rtorb-lado #rtorb-pn{max-height:34vh}.rtorb-lado .rtorb-lista{min-height:96px}
      body.rtorb-on:has(.rtorb-lado:not(.fechado)) #kimr-bt{width:44px;height:44px;right:12px;bottom:calc(55vh + 16px)}}`;
  function view(){ const D = dados(), f = S.rtOrbF || {}, cnt = k => D.filter(d => d.n === k).length, fechado = S.rtOrbFech ?? (innerWidth < 860);
    return `<style>${CSS}</style><div class="rtorb-full" id="rtorb-full"><canvas id="rtorb-cv" aria-label="Globo com as empresas analisadas"></canvas>
      <div class="rtorb-top rtorb-vid"><div style="margin-right:6px"><div class="eyebrow">Órbita · impacto da reforma em cada empresa</div><h3>Órbita</h3></div>
        ${["red", "aten", "oport", "neutro"].map(k => `<button type="button" class="btn sm" data-rtorb-n="${k}" aria-pressed="${f.n === k}" style="${f.n === k ? `background:${COR[k]};color:${k === "aten" ? "#1b1300" : "#fff"};border-color:${COR[k]}` : `border-color:${COR[k]}`}"><span style="display:inline-block;width:9px;height:9px;border-radius:2px;background:${COR[k]};margin-right:5px"></span>${NOME[k]} · ${cnt(k)}</button>`).join("")}</div>
      <div class="rtorb-lado rtorb-vid${fechado ? " fechado" : ""}" id="rtorb-lado"><div style="display:flex;justify-content:space-between;align-items:center"><b style="color:#fff;font-size:13.5px">Empresas (${D.length})</b><button type="button" class="btn sm" id="rtorb-fecha" title="Esconder a lista">Esconder ›</button></div>
        <input id="rtorb-q" type="search" placeholder="Buscar empresa" value="${esc(f.q || "")}" autocomplete="off">
        <div id="rtorb-pn" style="padding:10px;border-radius:10px;background:rgba(0,8,20,.45)">${pnHtml(D)}</div>
        <div class="rtorb-lista">${D.filter(filtro()).sort((a, b) => (a.x.e.exemplo ? 1 : 0) - (b.x.e.exemplo ? 1 : 0) || ["red", "aten", "oport", "neutro"].indexOf(a.n) - ["red", "aten", "oport", "neutro"].indexOf(b.n)).map(d => `<button type="button" class="btn sm" data-rtorb-sel="${esc(d.x.id)}" style="justify-content:flex-start;text-align:left;gap:6px"><span style="width:9px;height:9px;border-radius:2px;flex:none;background:${COR[d.n]}"></span><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(curto(d.x))}${d.x.e.exemplo ? ` <span class="sub" style="font-size:10px">(exemplo)</span>` : ""}</span><span class="sub" style="margin:0 0 0 auto;font-size:10.5px">${esc(d.onde.split(" · ").pop())}</span></button>`).join("") || `<div class="empty">Nenhuma empresa no filtro.</div>`}</div></div>
      <button type="button" class="rtorb-abre rtorb-vid" id="rtorb-abre">‹ Empresas (${D.length})</button>
      <div class="rtorb-zoom rtorb-vid" role="group" aria-label="Zoom do globo"><button type="button" id="rtorb-zin" title="Aproximar (ou roda do mouse, pinça, duplo clique)" aria-label="Aproximar">+</button><div class="rtorb-k" id="rtorb-k">1,6×</div><button type="button" id="rtorb-zout" title="Afastar" aria-label="Afastar">−</button>
        <button type="button" class="txt" id="rtorb-casa" title="Centralizar no Brasil">BRASIL</button><button type="button" class="txt" id="rtorb-mundo" title="Ver o globo inteiro">MUNDO</button><button type="button" class="txt" id="rtorb-tela" title="Tela cheia" aria-label="Tela cheia"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div>
      <div class="rtorb-leg rtorb-vid">Vermelha: red flag · Amarela: atenção · Verde: economia · Cinza: neutro. Estados na cor do maior impacto. Arraste para girar; zoom pelos botões, roda do mouse, pinça ou duplo clique.</div></div>`; }
  /* posiciona o globo na área livre: abaixo do cabeçalho e da faixa de notícias, ao lado do menu */
  function encaixar(){ const el = $("#rtorb-full"); if (!el) return; const nav = $("nav.tabs"), bar = $("#rtn-bar"), hd = document.querySelector("header") || document.querySelector(".top");
    let top = 0, left = 0, bottom = 0; [hd, bar, $("#pricebar")].forEach(z => { if (z && !z.hidden && z.offsetParent !== null){ const r = z.getBoundingClientRect(); if (r.height && r.top < 160) top = Math.max(top, r.bottom); } });
    if (nav && nav.offsetParent !== null){ const r = nav.getBoundingClientRect(); if (r.height > innerHeight * .5 && r.left < 10) left = r.right; else if (r.top > innerHeight * .5) bottom = innerHeight - r.top; }
    if (document.fullscreenElement === el){ top = left = bottom = 0; }
    Object.assign(el.style, {top:top + "px", left:left + "px", right:"0", bottom:bottom + "px"}); }
  function zoomPara(k){ if (!G) return; const c = G.proj.invert([G.w / 2, G.h / 2]) || [-52, -14]; voar(c[0], c[1], Math.max(.8, Math.min(40, k))); }
  function escolher(id, voa){ S.rtOrbSel = id; if (G) G.sel = id; const D = G ? G.D : dados(), d = D.find(z => z.x.id === id), pn = $("#rtorb-pn"); if (pn){ pn.innerHTML = pnHtml(D); ligarPainel(pn); } if (voa && d){ const UF = (unidadesDe(d.x) || []).filter(z => z.f).map(z => posFil(z.f, d.x.id)).filter(Boolean); if (UF.length){ const pts = [[d.lng, d.lat], ...UF], lo = pts.reduce((a, q) => a + q[0], 0) / pts.length, la = pts.reduce((a, q) => a + q[1], 0) / pts.length, sp = Math.max(...pts.map(q => Math.hypot(q[0] - lo, q[1] - la))); voar(lo, la, Math.max(1.6, Math.min(7, 22 / Math.max(3, sp)))); return; } const E = ext(d.x).map(g => coord(g.pais)).filter(Boolean); if (E.length){ const m = d3.geoInterpolate([d.lng, d.lat], E[0])(.5); voar(m[0], m[1], 1.15); } else voar(d.lng, d.lat, 7); } }
  function ligarPainel(h){ $$("[data-rtorb-limpa]", h).forEach(b => b.onclick = () => escolher("")); $$("[data-rtorb-fil]", h).forEach(b => b.onclick = () => { const [xid, fid] = b.dataset.rtorbFil.split("|"); KT_RTFIL.abrirFilial(xid, fid); }); $$("[data-rtorb-sel2]", h).forEach(b => b.onclick = () => escolher(b.dataset.rtorbSel2, true)); $$("[data-rtorb-ler]", h).forEach(b => b.onclick = () => window.KT_RTLEITOR && KT_RTLEITOR.abrir(b.dataset.rtorbLer)); $$("[data-rtorb-diag]", h).forEach(b => b.onclick = () => { S.rtFT = "resumo"; KT_RTC.abrir(b.dataset.rtorbDiag); });
    $$("[data-rtorb-dos]", h).forEach(b => b.onclick = () => { const x = KT_RTC.empresas().find(y => y.id === b.dataset.rtorbDos); if (x && window.KT_RTD) Promise.resolve(KT_RTD.pdf(x)).catch(er => { console.error(er); toast("Não foi possível gerar o dossiê"); }); }); }
  function bind(h){ const cv = $("#rtorb-cv", h); if (cv) iniciar(cv, dados()); if (G && S.rtOrbSel) G.sel = S.rtOrbSel;
    $$("[data-rtorb-n]", h).forEach(b => b.onclick = () => { const f = S.rtOrbF || {}; S.rtOrbF = {...f, n:f.n === b.dataset.rtorbN ? "" : b.dataset.rtorbN}; renderView(); });
    const q = $("#rtorb-q", h); if (q){ const nr = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      q.oninput = () => { const v = nr(q.value); S.rtOrbF = {...(S.rtOrbF || {}), q:q.value}; $$(".rtorb-lista [data-rtorb-sel]", h).forEach(b => b.style.display = !v || nr(b.textContent).includes(v) ? "" : "none"); }; }
    $$("[data-rtorb-sel]", h).forEach(b => b.onclick = () => escolher(b.dataset.rtorbSel, true));
    const ca = $("#rtorb-casa", h); if (ca) ca.onclick = () => voar(-52, -14, 1.6); ligarPainel(h); enriquecer();
    document.body.classList.add("rtorb-on"); encaixar(); requestAnimationFrame(encaixar); setTimeout(encaixar, 300);
    if (!bind.ok){ bind.ok = true; addEventListener("resize", encaixar); addEventListener("scroll", encaixar, {passive:true}); document.addEventListener("fullscreenchange", encaixar); }
    const on = (id, fn) => { const b = $("#" + id, h); if (b) b.onclick = fn; };
    on("rtorb-zin", () => zoomPara((G?.k || 1.6) * 1.7)); on("rtorb-zout", () => zoomPara((G?.k || 1.6) / 1.7)); on("rtorb-mundo", () => voar(-30, -5, .9));
    on("rtorb-tela", () => { const el = $("#rtorb-full"); if (!el) return; if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen().catch(() => toast("Tela cheia indisponível neste navegador")); });
    on("rtorb-fecha", () => { S.rtOrbFech = true; $("#rtorb-lado", h).classList.add("fechado"); }); on("rtorb-abre", () => { S.rtOrbFech = false; $("#rtorb-lado", h).classList.remove("fechado"); });
    if (cv) cv.addEventListener("dblclick", e => { if (!G) return; const r = cv.getBoundingClientRect(), c = G.proj.invert([e.clientX - r.left, e.clientY - r.top]); if (c && isFinite(c[0])) voar(c[0], c[1], Math.min(40, G.k * 2)); }); }
  /* dados públicos automáticos: empresas com CNPJ e sem consulta à Receita são consultadas em segundo plano (até 8 por vez) */
  let enr = false; async function enriquecer(){ if (enr || !window.KT_RTLEITOR || typeof ORG === "undefined") return; enr = true; let n = 0;
    try{ for (const x of (KT_RTC.empresas() || []).filter(x => !x.e.exemplo && !(x.e.rf && (x.e.rf.razao || x.e.rf.cnae)) && String(x.e.doc || "").replace(/\D/g, "").length === 14).slice(0, 8)){ if (await KT_RTLEITOR.atualizarRF(x, true)) n++; await new Promise(r => setTimeout(r, 700)); } }finally{ enr = false; }
    if (n && S.rtTab === "orbita"){ toast(`${n} empresa(s) com dados públicos atualizados`); renderView(); } }
  /* aba própria no módulo da reforma */
  const _v = EXT_VIEWS.reforma; EXT_VIEWS.reforma = function(){ const tab = S.rtTab; _v.apply(this, arguments); const h = $("#rtab"); if (!h) return; const tb = $(".dd-tabs", h); if (!tb) return;
    if (!$("[data-rt-tab=orbita]", tb)){ const b = document.createElement("button"); b.type = "button"; b.className = "fbtn"; b.dataset.rtTab = "orbita"; b.textContent = "Órbita"; b.setAttribute("aria-pressed", String(tab === "orbita")); b.onclick = () => { S.rtTab = "orbita"; renderView(); }; const ref = $("[data-rt-tab=diagnostico]", tb); ref ? tb.insertBefore(b, ref) : tb.appendChild(b); }
    if (tab === "orbita"){ const c = tb.nextElementSibling; if (c){ c.innerHTML = view(); bind(c); } } else document.body.classList.remove("rtorb-on"); };
  window.KT_RTORB = {dados, local, view, EXEXT};
})();
