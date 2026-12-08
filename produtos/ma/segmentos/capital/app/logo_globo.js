/* ================= KINSEY CAPITAL · GLOBO DO SÍMBOLO GIRANDO =================
   O globo do símbolo da KinseyTec no topo gira como a Terra: eixo em pé, de oeste para leste, uma volta a cada 30 s.
   Os anéis e os satélites da imagem ficam parados; só o globo (desenhado por cima, com os continentes) gira.
   Parado para quem pede menos movimento; sem os mapas, fica a imagem original. */
(() => {
  const css = document.createElement("style");
  css.textContent = ".kt-logo-gl{position:relative;display:inline-block;flex:none;line-height:0} .kt-logo-gl canvas{position:absolute;pointer-events:none}";
  document.head.appendChild(css);
  const globoLogo = () => { try{
    const img = document.querySelector(".brand .logo"); if (!img || img.dataset.gl || !window.d3 || !window.topojson) return;
    const w = JSON.parse((document.getElementById("geo-world") || {}).textContent || "null"); if (!w) return;
    const sz = img.getBoundingClientRect().width; if (!sz) return;
    img.dataset.gl = 1; const box = document.createElement("span"); box.className = "kt-logo-gl"; img.parentNode.insertBefore(box, img); box.appendChild(img);
    const R = sz * .262, c = document.createElement("canvas"), dpr = Math.min(3, window.devicePixelRatio || 1), L = R * 2 + 2;
    c.width = c.height = Math.round(L * dpr); Object.assign(c.style, {width:L + "px", height:L + "px", left:(sz * .496 - L / 2) + "px", top:(sz * .496 - L / 2) + "px"}); box.appendChild(c);
    const g = c.getContext("2d"); g.scale(dpr, dpr);
    const terra = topojson.feature(w, w.objects.land || w.objects.countries), pr = d3.geoOrthographic().scale(R).translate([L / 2, L / 2]).clipAngle(90), path = d3.geoPath(pr, g), grat = d3.geoGraticule10();
    const oceano = g.createRadialGradient(L / 2 - R * .35, L / 2 - R * .35, R * .1, L / 2, L / 2, R); oceano.addColorStop(0, "#1C7FD6"); oceano.addColorStop(1, "#063F86");
    const desenha = lon => { g.clearRect(0, 0, L, L); pr.rotate([lon, -12, 0]);
      g.beginPath(); g.arc(L / 2, L / 2, R, 0, 2 * Math.PI); g.fillStyle = oceano; g.fill();
      g.beginPath(); path(grat); g.strokeStyle = "rgba(170,215,250,.28)"; g.lineWidth = .45; g.stroke();
      g.beginPath(); path(terra); g.fillStyle = "#7CC6F4"; g.fill();
      g.beginPath(); g.arc(L / 2, L / 2, R - .3, 0, 2 * Math.PI); g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = .7; g.stroke(); };
    const parado = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches, T0 = performance.now(); let ult = 0;
    desenha(45); if (parado) return;
    const passo = t => { if (!document.hidden && t - ult > 50){ ult = t; desenha(45 + (t - T0) / 30000 * 360); } requestAnimationFrame(passo); }; requestAnimationFrame(passo);
  }catch(er){ console.warn(er); } };
  setTimeout(globoLogo, 300); setTimeout(globoLogo, 1500);
})();
