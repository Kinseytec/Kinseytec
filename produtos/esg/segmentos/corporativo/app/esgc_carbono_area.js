/* ================= CRÉDITO DE CARBONO · MAPA DA ÁREA (análise automática e monitoramento) =================
   Para cada área ou projeto: importar o polígono (KML, KMZ do Google Earth ou GeoJSON; o CAR em shapefile pode ser
   convertido para KML no próprio SICAR ou no QGIS) → área geodésica em hectares e consulta às bases públicas do INPE
   (TerraBrasilis, WFS aberto) pelo polígono:
     · bioma (biomas_brasil);
     · Terras Indígenas e Unidades de Conservação do bioma (sobreposição);
     · desmatamento anual PRODES dentro da área (ano e área; marcos de 22/07/2008, Código Florestal, e 31/12/2020, EUDR);
     · alertas DETER (Amazônia e Cerrado) dentro da área: desmatamento, degradação e cicatriz de queimada.
   Mostra a área com os polígonos de desmatamento e alertas, sugere as respostas das perguntas de elegibilidade (q3 e
   q4) e preenche área e bioma do projeto. Monitoramento de permanência: botão "verificar alertas" compara com a última
   verificação (no sistema publicado, a função agendada monitorarAreas faz o mesmo todo dia).
   Embargos do IBAMA e situação do CAR não estão nessas camadas: ficam nas listas oficiais e nos documentos. */
const ESGC_AREA = (() => {
  if (!ESGC || typeof ESGC_CARB === "undefined" || !ESGC_CARB) return null;
  const WFS = "https://terrabrasilis.dpi.inpe.br/geoserver/ows";
  const BIO = {"Amazônia": "amaz", "Cerrado": "cerr", "Mata Atlântica": "mata", "Caatinga": "caat", "Pampa": "pamp", "Pantanal": "pant"};
  const NOMEBI = Object.fromEntries(Object.entries(BIO).map(([n, k]) => [k, n]));
  const WS = {amaz: ["prodes-amazon-nb", "amazon", "yearly_deforestation_biome", "deter-amz:deter_amz", "geom"], cerr: ["prodes-cerrado-nb", "cerrado", "yearly_deforestation", "deter-cerrado-nb:deter_cerrado", "st_multi"],
    mata: ["prodes-mata-atlantica-nb", "mata_atlantica", "yearly_deforestation"], caat: ["prodes-caatinga-nb", "caatinga", "yearly_deforestation"], pamp: ["prodes-pampa-nb", "pampa", "yearly_deforestation"], pant: ["prodes-pantanal-nb", "pantanal", "yearly_deforestation"]};
  const d = () => ESGC.doc("esg_carbono"), grava = p => ESGC.grava("esg_carbono", p), ro = () => ESGC.ro();

  /* ---------- leitura do polígono ---------- */
  function deKML(t){ const x = new DOMParser().parseFromString(t, "application/xml"), P = [];
    [...x.getElementsByTagName("Polygon")].forEach(pg => { const ob = pg.getElementsByTagName("outerBoundaryIs")[0] || pg, c = ob.getElementsByTagName("coordinates")[0]; if (!c) return;
      const anel = c.textContent.trim().split(/\s+/).map(s => s.split(",").map(Number)).filter(a => isFinite(a[0]) && isFinite(a[1])).map(([lng, lat]) => [lng, lat]); if (anel.length >= 4) P.push(anel); });
    return P; }
  function deGeoJSON(j){ const P = [], add = g => { if (!g) return; if (g.type === "Polygon") P.push(g.coordinates[0]); else if (g.type === "MultiPolygon") g.coordinates.forEach(c => P.push(c[0])); else if (g.type === "GeometryCollection") g.geometries.forEach(add); };
    (j.type === "FeatureCollection" ? j.features.map(f => f.geometry) : j.type === "Feature" ? [j.geometry] : [j]).forEach(add); return P.map(a => a.map(([lng, lat]) => [lng, lat])); }
  async function lerArquivo(f){ const n = f.name.toLowerCase(), buf = await f.arrayBuffer();
    if (n.endsWith(".kmz")){ const z = await IMP.unzip(buf), k = Object.keys(z).find(x => /\.kml$/i.test(x)); if (!k) throw new Error("KMZ sem KML"); return deKML(await z[k].get()); }
    const t = new TextDecoder().decode(buf); if (n.endsWith(".kml") || /<kml/i.test(t.slice(0, 500))) return deKML(t);
    if (n.endsWith(".geojson") || n.endsWith(".json")) return deGeoJSON(JSON.parse(t));
    throw new Error("Formato não suportado: use KML, KMZ ou GeoJSON (o shapefile do CAR pode ser exportado para KML)."); }
  /* área geodésica (esfera, fórmula de excesso esférico) e simplificação para a consulta */
  const R = 6371008.8, rad = x => x * Math.PI / 180;
  function areaHa(anel){ let s = 0; for (let i = 0; i < anel.length - 1; i++){ const [x1, y1] = anel[i], [x2, y2] = anel[i + 1]; s += rad(x2 - x1) * (2 + Math.sin(rad(y1)) + Math.sin(rad(y2))); } return Math.abs(s * R * R / 2) / 1e4; }
  function simplifica(anel, max = 120){ if (anel.length <= max) return anel; const passo = anel.length / max, o = []; for (let i = 0; i < max; i++) o.push(anel[Math.floor(i * passo)]); o.push(anel[0]); return o; }
  const fecha = a => { const b = a.map(p => [Math.round(p[0] * 1e5) / 1e5, Math.round(p[1] * 1e5) / 1e5]); const f = b[0], l = b[b.length - 1]; if (f[0] !== l[0] || f[1] !== l[1]) b.push(f); return b; };
  const wkt = P => P.length === 1 ? `POLYGON((${P[0].map(p => p.join(" ")).join(",")}))` : `MULTIPOLYGON(${P.map(a => `((${a.map(p => p.join(" ")).join(",")}))`).join(",")})`;

  /* ---------- consultas ao INPE (TerraBrasilis) ---------- */
  async function wfs(layer, P, {geom = "geom", props = "", count = 500, geometria = false, extra = ""} = {}){
    const q = new URLSearchParams({service: "WFS", version: "2.0.0", request: "GetFeature", typeNames: layer, outputFormat: "application/json", count: String(count), cql_filter: `INTERSECTS(${geom},SRID=4674;${wkt(P)})${extra}`});
    if (props) q.set("propertyName", geometria ? props + "," + geom : props);
    const r = await fetch(`${WFS}?${q}`); if (!r.ok) throw new Error("INPE " + r.status); const t = await r.text(); if (t.startsWith("<")) throw new Error("INPE: consulta recusada");
    return JSON.parse(t).features || []; }
  async function analisar(P){ const Q = P.map(a => fecha(simplifica(a))), out = {em: nowISO(), erros: []};
    try{ const b = await wfs("prodes-brasil-nb:biomas_brasil", Q, {props: "bioma", count: 10}); out.biomas = [...new Set(b.map(f => f.properties.bioma))]; out.bioma = out.biomas[0] || ""; }catch(e){ out.erros.push("bioma: " + e.message); }
    const k = BIO[out.bioma], w = WS[k]; if (!w){ out.erros.push("bioma fora das camadas do INPE"); return out; }
    const [ws, suf, prodes, deter, gdet] = w;
    await Promise.all([
      wfs(`${ws}:indigenous_area_${suf}_biome`, Q, {props: "terrai_nom,fase_ti", count: 20}).then(L => { out.ti = L.map(f => `${f.properties.terrai_nom} (${f.properties.fase_ti || "TI"})`); }).catch(e => out.erros.push("terras indígenas: " + e.message)),
      wfs(`${ws}:conservation_units_${suf}_biome`, Q, {props: "nome,categoria,grupo", count: 20}).then(L => { out.uc = L.map(f => `${f.properties.nome} (${f.properties.categoria}${f.properties.grupo === "PI" ? ", proteção integral" : ""})`); out.ucPI = L.some(f => f.properties.grupo === "PI"); }).catch(e => out.erros.push("unidades de conservação: " + e.message)),
      wfs(`${ws}:${prodes}`, Q, {props: "year,area_km", count: 500, geometria: true}).then(L => { const anos = {}; L.forEach(f => { const y = +f.properties.year; anos[y] = (anos[y] || 0) + (+f.properties.area_km || 0) * 100; });
        out.prodes = L.length; out.prodesAnos = anos; out.prodesPos2008 = L.filter(f => +f.properties.year >= 2009).length; out.prodesPos2020 = L.filter(f => +f.properties.year >= 2021).length;
        out.prodesHa = Object.values(anos).reduce((a, b) => a + b, 0); out.geoProdes = L.slice(0, 200).map(f => ({y: +f.properties.year, g: anel(f.geometry)})).filter(x => x.g); }).catch(e => out.erros.push("PRODES: " + e.message)),
      deter ? wfs(deter, Q, {geom: gdet, props: "classname,view_date", count: 300, geometria: true}).then(L => { out.deter = L.map(f => ({c: f.properties.classname, d: f.properties.view_date})).sort((a, b) => String(b.d).localeCompare(String(a.d))); out.geoDeter = L.slice(0, 150).map(f => anel(f.geometry)).filter(Boolean); out.deterUlt = out.deter[0]?.d || ""; }).catch(e => out.erros.push("DETER: " + e.message)) : Promise.resolve()]);
    return out; }
  const anel = g => { if (!g) return null; const c = g.type === "MultiPolygon" ? g.coordinates[0][0] : g.type === "Polygon" ? g.coordinates[0] : null; return c ? simplifica(c, 60).map(([x, y]) => [+x.toFixed(5), +y.toFixed(5)]) : null; };

  /* ---------- desenho (SVG) ---------- */
  function desenho(A){ const todos = [...A.poly.flat(), ...(A.geoProdes || []).flatMap(x => x.g), ...(A.geoDeter || []).flat()]; if (!todos.length) return "";
    const xs = A.poly.flat().map(p => p[0]), ys = A.poly.flat().map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), lat = (y0 + y1) / 2;
    const W = 520, H = 320, mx = (x1 - x0) * Math.cos(rad(lat)) || 1e-6, my = (y1 - y0) || 1e-6, s = Math.min((W - 30) / mx, (H - 30) / my), ox = (W - mx * s) / 2, oy = (H - my * s) / 2;
    const pt = ([x, y]) => `${(ox + (x - x0) * Math.cos(rad(lat)) * s).toFixed(1)},${(H - oy - (y - y0) * s).toFixed(1)}`, path = a => "M" + a.map(pt).join("L") + "Z";
    return `<svg viewBox="0 0 ${W} ${H}" class="ar-svg" role="img" aria-label="Área do projeto com desmatamento e alertas"><defs><clipPath id="ar-clip"><path d="${A.poly.map(path).join("")}"/></clipPath></defs>
      ${A.poly.map(a => `<path d="${path(a)}" fill="rgba(61,220,151,.18)" stroke="#3DDC97" stroke-width="2"/>`).join("")}
      <g clip-path="url(#ar-clip)">${(A.geoProdes || []).map(x => `<path d="${path(x.g)}" fill="${x.y >= 2021 ? "rgba(255,77,79,.85)" : x.y >= 2009 ? "rgba(255,140,66,.7)" : "rgba(212,167,44,.45)"}"><title>PRODES ${x.y}</title></path>`).join("")}${(A.geoDeter || []).map(g => `<path d="${path(g)}" fill="none" stroke="#FF4D4F" stroke-width="1.5" stroke-dasharray="3 2"/>`).join("")}</g>
      <text x="8" y="${H - 8}" class="ar-leg"><tspan fill="#3DDC97">■</tspan> área  <tspan fill="#D4A72C">■</tspan> desmatamento até 2008  <tspan fill="#FF8C42">■</tspan> 2009 a 2020  <tspan fill="#FF4D4F">■</tspan> após 2020  <tspan fill="#FF4D4F">┅</tspan> alerta DETER</text></svg>`; }

  /* ---------- sugestões para as perguntas e para o projeto ---------- */
  function sugestoes(A){ const S = [];
    if (A.ti || A.uc) S.push(["q4", (A.ti || []).length || (A.uc || []).length ? (A.ucPI || (A.ti || []).length ? "nao" : "sim") : "sim", (A.ti || []).length ? `Sobreposição com Terra Indígena: ${A.ti.slice(0, 2).join("; ")}` : (A.uc || []).length ? `Dentro de UC ${A.ucPI ? "de proteção integral" : "de uso sustentável"}: ${A.uc.slice(0, 2).join("; ")}` : "Sem sobreposição com Terra Indígena ou Unidade de Conservação no INPE (confirme o CAR)"]);
    if (A.prodes != null) S.push(["q3", A.prodesPos2008 ? "nao" : "sim", A.prodesPos2008 ? `${A.prodesPos2008} polígono(s) de desmatamento PRODES após 2008${A.prodesPos2020 ? ` (${A.prodesPos2020} após 2020: risco EUDR)` : ""}: verificar autorização de supressão` : "Sem desmatamento PRODES após 2008 na área (embargos: conferir nas listas do IBAMA)"]);
    if ((A.ti || []).length) S.push(["q6", "sim", "Terra Indígena na área: consulta prévia e repartição mínima da lei"]);
    return S; }

  /* ---------- tela ---------- */
  const fmtHa = v => v == null ? "—" : fmt(v, v < 100 ? 1 : 0) + " ha";
  function render(h){ const L = ESGC_CARB.resumo().R, AR = d().areas || {};
    h.innerHTML = `${ESGC.card("Mapa da área: análise automática", `<p style="margin:0">Importe o polígono de cada área (KML, KMZ do Google Earth ou GeoJSON). O sistema calcula a área e consulta as bases públicas do INPE (TerraBrasilis): bioma, Terras Indígenas, Unidades de Conservação, desmatamento por ano (PRODES) e alertas (DETER).</p>
        <p class="sub" style="margin:0">CAR: baixe o perímetro no SICAR e exporte para KML (QGIS ou Google Earth). Embargos do IBAMA e situação do CAR entram pelas listas oficiais e pelos documentos.</p>`)}
      ${L.map(({p}, i) => { const A = AR[i], S = A && A.an ? sugestoes(A.an) : [];
        return ESGC.card(`${esc(p.nome || `Área ${i + 1}`)}${A ? ` · ${fmtHa(A.ha)}` : ""}`, `${ro() ? "" : `<div style="display:flex;gap:8px;flex-wrap:wrap"><label class="btn sm primary" style="cursor:pointer">${A ? "Trocar polígono" : "Importar polígono"}<input type="file" data-arf="${i}" accept=".kml,.kmz,.geojson,.json" hidden></label>${A ? `<button type="button" class="btn sm" data-arq="${i}">Consultar o INPE de novo</button><button type="button" class="btn sm ghost" data-arm="${i}">Verificar alertas novos</button>` : ""}</div>`}
          ${A ? `<div class="ar-grid"><div>${desenho({...A, ...(A.an || {})})}</div><div class="ar-res">
              <div><b>Área</b><span>${fmtHa(A.ha)}${num(p.area) && Math.abs(num(p.area) - A.ha) / A.ha > .05 ? ` <em class="ar-al">cadastro diz ${fmt(num(p.area))} ha: conferir com matrícula e CAR</em>` : ""}</span></div>
              ${A.an ? `<div><b>Bioma</b><span>${esc(A.an.bioma || "—")}${(A.an.biomas || []).length > 1 ? ` (também ${A.an.biomas.slice(1).join(", ")})` : ""}</span></div>
              <div><b>Terras Indígenas</b><span class="${(A.an.ti || []).length ? "ar-al" : "ar-ok"}">${A.an.ti ? (A.an.ti.length ? A.an.ti.map(esc).join("; ") : "nenhuma sobreposição") : "—"}</span></div>
              <div><b>Unidades de Conservação</b><span class="${(A.an.uc || []).length ? (A.an.ucPI ? "ar-al" : "ar-at") : "ar-ok"}">${A.an.uc ? (A.an.uc.length ? A.an.uc.map(esc).join("; ") : "nenhuma sobreposição") : "—"}</span></div>
              <div><b>Desmatamento (PRODES)</b><span class="${A.an.prodesPos2020 ? "ar-al" : A.an.prodesPos2008 ? "ar-at" : "ar-ok"}">${A.an.prodes == null ? "—" : A.an.prodes ? `${A.an.prodes} polígono(s), ${fmtHa(A.an.prodesHa)}; após 2008: ${A.an.prodesPos2008}; após 2020: ${A.an.prodesPos2020}` : "nenhum na área"}</span></div>
              ${A.an.prodes ? `<div><b>Por ano</b><span>${Object.entries(A.an.prodesAnos).sort((a, b) => b[0] - a[0]).slice(0, 8).map(([y, v]) => `${y}: ${fmtHa(v)}`).join(" · ")}</span></div>` : ""}
              <div><b>Alertas DETER</b><span class="${(A.an.deter || []).length ? "ar-at" : "ar-ok"}">${A.an.deter == null ? (WS[BIO[A.an.bioma]] && WS[BIO[A.an.bioma]][3] ? "—" : "sem DETER neste bioma (só Amazônia e Cerrado)") : A.an.deter.length ? `${A.an.deter.length}; último ${esc(A.an.deterUlt)} (${esc(A.an.deter[0].c)})` : "nenhum"}</span></div>
              ${A.mon ? `<div><b>Monitoramento</b><span class="${A.mon.novos ? "ar-al" : "ar-ok"}">${A.mon.novos ? `${A.mon.novos} alerta(s) novo(s) desde ${esc(A.mon.desde)}` : "sem alertas novos"} · verificado em ${new Date(A.mon.em).toLocaleDateString("pt-BR")}</span></div>` : ""}
              ${A.an.erros.length ? `<div><b>Avisos</b><span class="ar-at">${A.an.erros.map(esc).join("; ")}</span></div>` : ""}
              <p class="sub" style="margin:0">Fonte: INPE, TerraBrasilis (PRODES e DETER), consultado em ${new Date(A.an.em).toLocaleString("pt-BR")}.</p>` : `<p class="sub" style="margin:0">Consulta ao INPE ainda não feita.</p>`}</div></div>
            ${S.length && !ro() ? `<div class="ar-sug"><b>Sugestões para as perguntas de elegibilidade</b>${S.map(([k, v, t]) => `<span>${esc(t)} → <b>${v === "sim" ? "Sim" : "Não"}</b></span>`).join("")}<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm primary" data-ara="${i}">Aplicar às perguntas</button>${A.an && (A.an.bioma || A.ha) ? `<button type="button" class="btn sm" data-arp="${i}">Usar área e bioma no projeto</button>` : ""}</div></div>` : ""}` : `<p class="sub" style="margin:0">Sem polígono ainda.</p>`}`); }).join("") || ESGC.card("Áreas", `<p class="sub" style="margin:0">Cadastre as áreas e projetos na aba Crédito de carbono.</p>`)}`;
    const salvaArea = async (i, patch) => { const AR2 = {...(d().areas || {})}; AR2[i] = {...(AR2[i] || {}), ...patch}; await grava({areas: AR2}); };
    $$("[data-arf]", h).forEach(inp => inp.onchange = async () => { const f = inp.files[0], i = inp.dataset.arf; if (!f) return;
      try{ const P = await lerArquivo(f); if (!P.length) throw new Error("Nenhum polígono no arquivo."); const ha = P.reduce((a, an) => a + areaHa(an), 0), poly = P.map(a => simplifica(a, 400));
        await salvaArea(i, {arq: f.name, ha, poly, an: null, mon: null}); toast(`Polígono importado: ${fmtHa(ha)}. Consultando o INPE…`); render(h); await consulta(i, h); }
      catch(e){ toast(e.message || "Não foi possível ler o arquivo"); } });
    $$("[data-arq]", h).forEach(b => b.onclick = () => consulta(b.dataset.arq, h));
    $$("[data-arm]", h).forEach(b => b.onclick = () => monitora(b.dataset.arm, h));
    $$("[data-ara]", h).forEach(b => b.onclick = async () => { const A = (d().areas || {})[b.dataset.ara]; const q = {...(d().q || {})}; sugestoes(A.an).forEach(([k, v]) => { q[k] = v; }); await grava({q}); toast("Respostas aplicadas (confira na aba Crédito de carbono)"); render(h); });
    $$("[data-arp]", h).forEach(b => b.onclick = async () => { const i = +b.dataset.arp, A = (d().areas || {})[i], L2 = [...(d().proj || [])]; L2[i] = {...L2[i], area: String(Math.round(A.ha * 10) / 10).replace(".", ","), ...(BIO[A.an?.bioma] ? {bioma: BIO[A.an.bioma]} : {})}; await grava({proj: L2}); toast("Área e bioma levados ao projeto"); render(h); }); }
  async function consulta(i, h){ const A = (d().areas || {})[i]; if (!A) return; const b = $(`[data-arq="${i}"]`, h); if (b){ b.disabled = true; b.textContent = "Consultando o INPE…"; }
    try{ const an = await analisar(A.poly); const AR2 = {...(d().areas || {})}; AR2[i] = {...A, an, mon: {em: nowISO(), desde: an.deterUlt || "", novos: 0, ult: an.deterUlt || ""}}; await grava({areas: AR2});
      toast(an.erros.length ? "Consulta feita com avisos" : "Consulta ao INPE concluída"); }
    catch(e){ toast("Não foi possível consultar o INPE agora (sem conexão ou página sem acesso à internet)"); }
    render(h); }
  async function monitora(i, h){ const A = (d().areas || {})[i]; if (!A || !A.an) return; const k = BIO[A.an.bioma], w = WS[k];
    if (!w || !w[3]){ toast("DETER só cobre Amazônia e Cerrado; nos demais biomas, o PRODES anual"); return; }
    try{ const ult = (A.mon && A.mon.ult) || A.an.deterUlt || "2000-01-01", Q = A.poly.map(a => fecha(simplifica(a)));
      const L = await wfs(w[3], Q, {geom: w[4], props: "classname,view_date", count: 200, extra: ` AND view_date > '${ult}'`});
      const novos = L.map(f => ({c: f.properties.classname, d: f.properties.view_date})).sort((a, b) => String(b.d).localeCompare(String(a.d)));
      const AR2 = {...(d().areas || {})}; AR2[i] = {...A, mon: {em: nowISO(), desde: ult, novos: novos.length, ult: novos[0]?.d || ult, lista: novos.slice(0, 20)}}; await grava({areas: AR2});
      toast(novos.length ? `${novos.length} alerta(s) novo(s) na área!` : "Sem alertas novos"); }
    catch(e){ toast("Não foi possível consultar o DETER agora"); }
    render(h); }
  const num = v => { const t = String(v ?? "").trim(); if (!t) return null; const n = parseFloat(t.replace(/\./g, "").replace(",", ".")); return isFinite(n) ? n : null; };

  /* red flags vindas do mapa e do monitoramento das áreas */
  (window.ESGC_FLAGS_EXT = window.ESGC_FLAGS_EXT || []).push(add => { const AR = d().areas || {}, P = d().proj || [];
    Object.entries(AR).forEach(([i, A]) => { const nome = (P[i] && P[i].nome) || `área ${+i + 1}`, an = A && A.an; if (!an) return;
      if ((an.ti || []).length) add("alto", "com", `Área de carbono "${nome}" sobreposta a Terra Indígena: ${an.ti[0]}`, "Consulta livre, prévia e informada e repartição mínima da Lei 15.042/2024; rever a viabilidade do projeto", "carbono");
      if (an.ucPI) add("alto", "bio", `Área de carbono "${nome}" dentro de Unidade de Conservação de proteção integral`, "Verificar com o órgão gestor se o projeto é admissível na UC", "carbono");
      if (an.prodesPos2020) add("alto", "bio", `${an.prodesPos2020} polígono(s) de desmatamento após 2020 na área "${nome}" (INPE/PRODES)`, "Verificar autorização de supressão; risco EUDR e de inelegibilidade do projeto", "carbono");
      else if (an.prodesPos2008) add("medio", "bio", `Desmatamento após 2008 na área "${nome}" (INPE/PRODES)`, "Comprovar autorização de supressão ou regularização (Código Florestal)", "carbono");
      if (A.mon && A.mon.novos) add("alto", "bio", `${A.mon.novos} alerta(s) DETER novo(s) na área "${nome}" desde ${A.mon.desde}`, "Vistoria em campo, boletim à certificadora e acionamento da reserva de não permanência", "carbono"); }); });
  ESGC.aba({id: "carb_area", nome: "Mapa da área", ordem: 5.82, render});
  { const F = ESGC.FLAGS.find(f => f[0] === "carb"); if (F && !F[3].includes("carb_area")) F[3].splice(Math.max(1, F[3].indexOf("carb_dossie")), 0, "carb_area"); }
  const st = document.createElement("style");
  st.textContent = `.ar-grid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:14px;align-items:start}.ar-svg{width:100%;background:radial-gradient(120% 100% at 80% 0%,#124a3a 0%,#08261E 70%);border-radius:12px;border:1px solid rgba(166,226,196,.25)}
    .ar-leg{font:10px Montserrat,Arial;fill:#A6C2B5}.ar-res{display:flex;flex-direction:column;gap:6px;font-size:13px}.ar-res>div{display:grid;grid-template-columns:150px 1fr;gap:8px}.ar-res b{color:var(--muted);font-weight:700;font-size:12px}
    .ar-ok{color:var(--ok)}.ar-at{color:var(--warn)}.ar-al{color:var(--bad);font-style:normal;font-weight:700}
    .ar-sug{display:flex;flex-direction:column;gap:5px;border:1px solid rgba(212,167,44,.5);border-radius:10px;padding:10px 12px;background:rgba(212,167,44,.07);font-size:13px}
    @media (max-width:760px){.ar-grid{grid-template-columns:1fr}.ar-res>div{grid-template-columns:1fr;gap:1px}}`;
  document.head.appendChild(st);
  return {lerArquivo, deKML, deGeoJSON, areaHa, analisar, sugestoes, WS, BIO};
})();
window.ESGC_AREA = ESGC_AREA;
