/* ================= REFORMA TRIBUTÁRIA · DADOS FISCAIS E APURAÇÃO COMPARADA =================
   Lê os arquivos fiscais da empresa e monta a apuração comparada entre o modelo atual e o novo, de 2026 a 2033:
   - XML de NF-e/NFC-e (modelo 55/65), CT-e e NFS-e (padrão nacional e ABRASF), soltos ou dentro de .zip;
   - SPED EFD ICMS/IPI (0000, 0150, 0200, C100, C170, C190, D190, E110, E111, G110);
   - SPED EFD Contribuições (M200, M600, M100, M500, 1100, 1500, C170 de entradas com CST de crédito).
   Os arquivos são lidos no navegador; ficam guardados só os totais agregados (por NCM, CFOP, UF, tipo de compra e
   fornecedor), nunca as notas inteiras. Os arquivos vêm do cliente: download no portal da SEFAZ/Ambiente Nacional com o
   certificado dele, exportação do ERP ou os SPED transmitidos.
   Modelo novo: CBS + IBS por fora, alíquota de referência menos a redução do tratamento do NCM, débito sobre o valor das
   vendas sem os tributos atuais (preço neutro) e crédito amplo sobre as compras: insumos, revenda, uso e consumo, ativo,
   energia, frete, comunicação e serviços; crédito limitado nas compras de optantes do Simples; importação com crédito;
   exportação desonerada. Zona Franca de Manaus: créditos presumidos dos arts. 447 e 450 e alíquota zero do art. 445.
   Erros e oportunidades do cálculo atual: ICMS na base do PIS/Cofins (Tema 69 do STF), compras de insumo sem crédito de
   PIS/Cofins, crédito de ICMS em uso e consumo, ICMS destacado diferente de base × alíquota, NCM ausente, alíquota
   interestadual incoerente, NF-e de 2026 sem os campos de IBS/CBS de teste, benefício fiscal na apuração (E111),
   ativo sem CIAP e fornecedores do Simples. Pré-diagnóstico: a conclusão é sempre da equipe técnica. */
if (window.RT_BASE && window.KT_DD) (() => {
  const B = RT_BASE, dg = v => String(v || "").replace(/\D/g, ""), n = v => { const x = parseFloat(String(v ?? "").replace(",", ".")); return isFinite(x) ? x : 0; };
  const ns = v => { const s = String(v ?? "").trim(); if (!s) return 0; const x = parseFloat(/,/.test(s) ? s.replace(/\./g, "").replace(",", ".") : s); return isFinite(x) ? x : 0; }; /* SPED: vírgula decimal */
  const r2 = v => Math.round(v * 100) / 100, cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const SE = ["SP", "RJ", "MG", "ES", "PR", "SC", "RS"]; /* Sul e Sudeste (ZFM, art. 447) */
  const ALC = ["AC", "AP", "RO", "RR"]; /* municípios de Áreas de Livre Comércio (aproximação por UF) */

  /* ---------- classificação ---------- */
  function natSaida(cfop){ const c = +cfop, d = c % 1000; if (!c) return "outra";
    if (c >= 7000) return d >= 100 && d < 200 || d === 501 ? "exportacao" : "outra";
    if (d >= 101 && d <= 125 || d >= 401 && d <= 405 || d >= 651 && d <= 667 || d >= 301 && d <= 307 || d >= 351 && d <= 360 || d >= 251 && d <= 258 || d === 933) return "venda";
    if (d === 151 || d === 152 || d === 155 || d === 156 || d === 408 || d === 409 || d === 552 || d === 557 || d === 658 || d === 659) return "transferencia";
    if (d >= 201 && d <= 210 || d >= 410 && d <= 413 || d === 553 || d === 556 || d === 660 || d === 661 || d === 662) return "devolucao";
    if (d === 501 || d === 502) return "exportacao"; return "outra"; }
  function tipoCompra(cfop){ const c = +cfop, d = c % 1000; if (!c) return "outras";
    if (d >= 551 && d <= 555 || d === 406) return "ativo";
    if (d === 556 || d === 557 || d === 407) return "uso";
    if (d >= 251 && d <= 257) return "energia";
    if (d >= 301 && d <= 306) return "comunicacao";
    if (d >= 351 && d <= 360 || d === 932) return "frete";
    if (d >= 201 && d <= 213 || d >= 410 && d <= 411 || d === 503 || d === 553 || d === 660 || d === 661 || d === 662) return "devolucao";
    if (d === 151 || d === 152 || d === 408 || d === 409 || d === 552 || d === 557 || d === 658 || d === 659) return "transferencia";
    if (d >= 101 && d <= 129 || d === 401 || d === 403 || d >= 651 && d <= 653) return c >= 3000 ? "importacao" : "insumo";
    if (d >= 900 && d <= 949) return "outras"; return "outras"; }
  const TIPOS = {insumo:"Insumos e mercadorias para revenda", importacao:"Importação de insumos e mercadorias", ativo:"Ativo imobilizado", uso:"Uso e consumo", energia:"Energia elétrica", comunicacao:"Comunicação", frete:"Frete e transporte", servico:"Serviços tomados", outras:"Outras entradas (remessas e retornos)", transferencia:"Transferências entre estabelecimentos", devolucao:"Devoluções"};
  const COMPRA = ["insumo", "importacao", "ativo", "uso", "energia", "comunicacao", "frete", "servico"];
  /* tratamento sugerido pelo NCM (conferir nos anexos da LC 214/2025) */
  const ZERO4 = ["0201", "0202", "0203", "0207", "0302", "0303", "0304", "0401", "0405", "0407", "0901", "0903", "1006", "1101", "1104", "1106", "1507", "1701", "1902", "2501", "4901", "4902", "4903"];
  function tratNcm(ncm, ov){ const s = dg(ncm).padEnd(8, "0"), c2 = s.slice(0, 2), c4 = s.slice(0, 4), o = ov && (ov[s] || ov[c4]);
    const is = c2 === "24" || ["2203", "2204", "2205", "2206", "2208"].includes(c4) || c4 === "2202" || c4 === "8703" || c4 === "8903" || c4 === "8802" || +c2 >= 25 && +c2 <= 26 || c4 === "2709" || c4 === "2711";
    if (o) return {trat:o, is, sug:false};
    if (ZERO4.includes(c4) || c4 === "0406" || +c4 >= 701 && +c4 <= 714 || +c4 >= 803 && +c4 <= 810 || c4 === "0713") return {trat:"zero", is, sug:true};
    if (+c2 >= 1 && +c2 <= 23 && !is || c2 === "31" || c4 === "3808" || c4 === "1209" || c2 === "30" || +c4 >= 9018 && +c4 <= 9022) return {trat:"r60", is, sug:true};
    if (c4 === "2710" || c4 === "2207") return {trat:"comb", is, sug:true};
    return {trat:"geral", is, sug:true}; }

  /* ---------- agregados ---------- */
  const vazio = () => ({arquivos:[], meses:{}, docs:0, chaves:0, cnpj:"",
    vend:{rb:0, desc:0, icms:0, st:0, ipi:0, pis:0, cof:0, bcPis:0, iss:0, exp:0, transf:0, transfV:0, dev:0, ibsTeste:0, cbsTeste:0, nfe26:0, nfe26sem:0, zfmFora:0, zfmIbsDeb:0, zfmCbs6:0, zfmCbs2:0, aZfm:0},
    ncm:{}, ncmC:{}, uf:{}, cfop:{}, comp:{}, forn:{}, apur:{}, chk:{}});
  const add = (o, k, v) => { o[k] = (o[k] || 0) + v; };
  /* conferência das notas: grupo de CBS e IBS de cada item vendido (NT 2025.002), agrupado por NCM, CST, cClassTrib e alíquotas */
  function confAdd(A, o){ A.conf = A.conf || {}; const k = [o.ncm || "?", o.cst, o.cc, o.pCBS, o.pIBS].join("|"), x = A.conf[k] = A.conf[k] || {ncm:o.ncm || "", d:"", cst:o.cst, cc:o.cc, pCBS:o.pCBS, pIBS:o.pIBS, n:0, v:0, bc:0, vCBS:0, vIBS:0, icms:0, pc:0, calc:0, ex:""};
    if (!x.d && o.d) x.d = String(o.d).slice(0, 60); x.n++; x.v += o.v; x.bc += o.bc; x.vCBS += o.vCBS; x.vIBS += o.vIBS; x.icms += o.icms; x.pc += o.pc; if (o.erroCalc) x.calc++; if (!x.ex && o.ref) x.ex = o.ref; }
  function chk(A, id, v, ex){ const c = A.chk[id] = A.chk[id] || {n:0, v:0, ex:[]}; c.n++; c.v += v || 0; if (ex && c.ex.length < 4) c.ex.push(String(ex).slice(0, 90)); }
  function ncmAdd(A, ncm, desc, o){ const k = dg(ncm) || "sem NCM", x = A.ncm[k] = A.ncm[k] || {d:"", v:0, base:0, icms:0, ipi:0, pc:0, pIPI:0, n:0}; if (!x.d && desc) x.d = String(desc).slice(0, 60);
    x.v += o.v; x.base += o.base; x.icms += o.icms; x.ipi += o.ipi; x.pc += o.pc; x.n++; if (o.pIPI) x.pIPI = Math.max(x.pIPI, o.pIPI);
    if (o.st) x.st = (x.st || 0) + o.st; if (o.stAnt) x.stAnt = (x.stAnt || 0) + o.v; if (o.cstPc) x.cstPc = {...(x.cstPc || {}), [o.cstPc]:((x.cstPc || {})[o.cstPc] || 0) + o.v}; }
  /* compras de mercadoria e insumo por NCM (base da análise de monofásicos, alíquota zero e ICMS-ST na aba Recuperação) */
  function ncmCAdd(A, ncm, o){ const k = dg(ncm); if (k.length !== 8) return; A.ncmC = A.ncmC || {}; const x = A.ncmC[k] = A.ncmC[k] || {d:"", v:0, pc:0, st:0, n:0};
    if (!x.d && o.d) x.d = String(o.d).slice(0, 60); x.v += o.v; x.pc += o.pc || 0; x.st += o.st || 0; x.n++; }
  function compAdd(A, tipo, o){ const x = A.comp[tipo] = A.comp[tipo] || {v:0, base:0, icms:0, ipi:0, pc:0, simples:0, simplesV:0, n:0, rIbsZfm:0, ncm:{}};
    x.v += o.v; x.base += o.base; x.icms += o.icms; x.ipi += o.ipi; x.pc += o.pc; x.n++; if (o.simples){ x.simples++; x.simplesV += o.v; }
    if (o.ncm && (tipo === "insumo" || tipo === "importacao")) ncmCAdd(A, o.ncm, o);
    if (o.ncm){ const t = tratNcm(o.ncm).trat; x.ncm[t] = (x.ncm[t] || 0) + o.base; } else x.ncm.geral = (x.ncm.geral || 0) + o.base;
    if (o.ufForn) x["uf_" + (SE.includes(o.ufForn) ? "se" : "nne")] = (x["uf_" + (SE.includes(o.ufForn) ? "se" : "nne")] || 0) + o.base; }
  function fornAdd(A, cnpj, nome, uf, v, simples){ const k = dg(cnpj) || nome || "?", x = A.forn[k] = A.forn[k] || {nome:String(nome || "").slice(0, 60), uf:uf || "", v:0, simples:false}; x.v += v; if (simples) x.simples = true; }

  /* ---------- XML ---------- */
  const T = (el, tag) => el ? [...el.getElementsByTagNameNS("*", tag)] : [];
  const t1 = (el, tag) => { const x = T(el, tag)[0]; return x ? x.textContent.trim() : ""; };
  function lerNFe(doc, A, raiz){ const inf = T(doc, "infNFe")[0]; if (!inf) return false; const ide = T(inf, "ide")[0], emit = T(inf, "emit")[0], dest = T(inf, "dest")[0];
    const cE = dg(t1(emit, "CNPJ")), cD = dg(t1(dest, "CNPJ")), ufE = t1(T(emit, "enderEmit")[0], "UF"), ufD = t1(T(dest, "enderDest")[0], "UF"), crt = t1(emit, "CRT"), tp = t1(ide, "tpNF"), dt = (t1(ide, "dhEmi") || t1(ide, "dEmi")).slice(0, 7);
    const saida = raiz ? cE.slice(0, 8) === raiz && tp === "1" : tp === "1", entrada = raiz ? (cD.slice(0, 8) === raiz && tp === "1") || (cE.slice(0, 8) === raiz && tp === "0") : tp === "0";
    if (!saida && !entrada) return false; if (dt) A.meses[dt] = 1; A.docs++;
    const temIbs = T(inf, "IBSCBS").length || T(inf, "gIBSCBS").length;
    if (saida && dt >= "2026-08" && dt < "2027-01"){ A.vend.nfe26++; if (!temIbs) A.vend.nfe26sem++; }
    T(inf, "det").forEach(det => { const pr = T(det, "prod")[0], im = T(det, "imposto")[0], ncm = t1(pr, "NCM"), cfop = t1(pr, "CFOP"), desc = t1(pr, "xProd");
      const v = n(t1(pr, "vProd")) - n(t1(pr, "vDesc")), ic = T(im, "ICMS")[0], icx = ic && ic.firstElementChild, cst = t1(icx, "CST") || t1(icx, "CSOSN");
      const vICMS = n(t1(icx, "vICMS")), bc = n(t1(icx, "vBC")), pI = n(t1(icx, "pICMS")), st = n(t1(icx, "vICMSST")), ipi = n(t1(T(im, "IPI")[0], "vIPI")), pIPI = n(t1(T(im, "IPI")[0], "pIPI"));
      const pis = n(t1(T(im, "PIS")[0], "vPIS")), cof = n(t1(T(im, "COFINS")[0], "vCOFINS")), bcPis = n(t1(T(im, "PIS")[0], "vBC")), base = Math.max(0, v - vICMS - pis - cof);
      if (saida){ const nat = natSaida(cfop); add(A.cfop, cfop, v);
        if (nat === "venda" || nat === "exportacao"){ const V = A.vend; V.rb += v; V.icms += vICMS; V.st += st; V.ipi += ipi; V.pis += pis; V.cof += cof; V.bcPis += bcPis;
          if (nat === "exportacao") V.exp += v; else { ncmAdd(A, ncm, desc, {v, base, icms:vICMS, ipi, pc:pis + cof, pIPI, st, stAnt:["60", "500"].includes(cst), cstPc:t1(T(im, "PIS")[0], "CST")}); add(A.uf, ufD || "?", v); }
          V.ibsTeste += n(t1(det, "vIBS")); V.cbsTeste += n(t1(det, "vCBS"));
          if (nat === "venda" && dt >= "2026-01"){ const g = T(det, "IBSCBS")[0], nf = t1(ide, "nNF");
            if (g){ const bcI = n(t1(g, "vBC")), pC = n(t1(g, "pCBS")), pB = n(t1(g, "pIBSUF")) + n(t1(g, "pIBSMun")), vC = n(t1(g, "vCBS")), vB = n(t1(g, "vIBS")) || n(t1(g, "vIBSUF")) + n(t1(g, "vIBSMun"));
              confAdd(A, {ncm:dg(ncm), d:desc, cst:t1(g, "CST") || "?", cc:t1(g, "cClassTrib") || "", pCBS:pC, pIBS:+pB.toFixed(4), v, bc:bcI, vCBS:vC, vIBS:vB, icms:vICMS, pc:pis + cof, erroCalc:bcI > 0 && pC > 0 && Math.abs(bcI * pC / 100 - vC) > Math.max(.02, vC * .01), ref:nf ? `NF ${nf} (${dt})` : dt}); }
            else if (dt >= "2026-08") confAdd(A, {ncm:dg(ncm), d:desc, cst:"sem grupo", cc:"", pCBS:0, pIBS:0, v, bc:0, vCBS:0, vIBS:0, icms:vICMS, pc:pis + cof, ref:nf ? `NF ${nf} (${dt})` : dt}); }
          if (bcPis > 0 && vICMS > 0 && bcPis > v - vICMS + 1) chk(A, "tema69", vICMS, `${ncm} · ${desc}`);
          if (!dg(ncm) || dg(ncm).length !== 8) chk(A, "ncm", v, desc);
          if (bc > 0 && pI > 0 && Math.abs(bc * pI / 100 - vICMS) > Math.max(1, vICMS * .01)) chk(A, "icmsCalc", Math.abs(bc * pI / 100 - vICMS), `NCM ${ncm} · BC ${r2(bc)} × ${pI}% ≠ ${r2(vICMS)}`);
          if (+cfop >= 6000 && +cfop < 7000 && pI > 12.5 && t1(dest, "indIEDest") === "1") chk(A, "interest", v, `CFOP ${cfop} · ${pI}% para ${ufD}`);
          if (ufE === "AM" && nat === "venda" && ufD && ufD !== "AM" && !ALC.includes(ufD)){ V.zfmFora += base; if (pIPI >= 6.5) V.zfmCbs2 += base; else V.zfmCbs6 += base; }
          if (ufE !== "AM" && (ufD === "AM" || ALC.includes(ufD))) V.aZfm += v;
        } else if (nat === "transferencia"){ A.vend.transf++; A.vend.transfV += v; } else if (nat === "devolucao") A.vend.dev += v; }
      else { const cfE = cE.slice(0, 8) !== raiz && /^[567]/.test(cfop) ? String(+cfop[0] - 4) + cfop.slice(1) : cfop; /* XML do fornecedor traz o CFOP de saída dele: vira o de entrada (5→1, 6→2, 7→3) */
        const tipo = tipoCompra(cfE), simples = crt === "1" || crt === "4" || /^[1-9]0[0-9]$/.test(cst) && cst.length === 3; add(A.cfop, cfop, v);
        if (((!cE && dg(t1(emit, "CPF"))) || (raiz && cE.slice(0, 8) === raiz && tp === "0" && dg(t1(dest, "CPF")))) && COMPRA.includes(tipo)) A.apur.compraPF = (A.apur.compraPF || 0) + v;
        compAdd(A, tipo, {v, base, icms:vICMS, ipi, pc:pis + cof, simples, ncm, ufForn:ufE, d:desc, st}); if (COMPRA.includes(tipo)) fornAdd(A, cE, t1(emit, "xNome"), ufE, v, simples); add(A.cfop, cfE, 0);
        if (tipo === "uso" && vICMS > 0) chk(A, "usoIcms", vICMS, `${desc} · ICMS ${r2(vICMS)}`);
        if (tipo === "ativo" && vICMS > 0) A.apur.ativoIcmsXml = (A.apur.ativoIcmsXml || 0) + vICMS; } });
    return true; }
  function lerCTe(doc, A, raiz){ const inf = T(doc, "infCte")[0]; if (!inf) return false; const emit = T(inf, "emit")[0], cE = dg(t1(emit, "CNPJ")), v = n(t1(T(inf, "vPrest")[0], "vTPrest")), ic = n(t1(T(inf, "ICMS")[0], "vICMS")), dt = t1(T(inf, "ide")[0], "dhEmi").slice(0, 7);
    if (dt) A.meses[dt] = 1; A.docs++;
    if (raiz && cE.slice(0, 8) === raiz){ const V = A.vend; V.rb += v; V.icms += ic; ncmAdd(A, "frete", "Prestação de serviço de transporte", {v, base:v - ic, icms:ic, ipi:0, pc:0}); add(A.uf, t1(T(inf, "ide")[0], "UFFim") || "?", v); }
    else { compAdd(A, "frete", {v, base:v - ic, icms:ic, ipi:0, pc:0, simples:t1(emit, "CRT") === "1"}); fornAdd(A, cE, t1(emit, "xNome"), t1(T(emit, "enderEmit")[0], "UF"), v, t1(emit, "CRT") === "1"); }
    return true; }
  function lerNFSe(doc, A, raiz){ const ok = T(doc, "infNFSe").length || T(doc, "InfNfse").length || T(doc, "CompNfse").length || T(doc, "infDPS").length; if (!ok) return false;
    const prest = T(doc, "prest")[0] || T(doc, "PrestadorServico")[0] || T(doc, "emit")[0] || T(doc, "Prestador")[0], cP = dg(t1(prest, "CNPJ") || t1(prest, "Cnpj"));
    const v = n(t1(doc, "vServ") || t1(doc, "ValorServicos")), iss = n(t1(doc, "vISSQN") || t1(doc, "ValorIss")), dt = (t1(doc, "dhEmi") || t1(doc, "DataEmissao") || t1(doc, "dCompet")).slice(0, 7);
    if (!v) return false; if (dt) A.meses[dt] = 1; A.docs++;
    const simples = t1(doc, "OptanteSimplesNacional") === "1" || ["2", "3"].includes(t1(doc, "opSimpNac"));
    if (raiz && cP.slice(0, 8) === raiz){ const V = A.vend; V.rb += v; V.iss += iss; ncmAdd(A, "servico", "Prestação de serviços (NFS-e)", {v, base:v - iss, icms:0, ipi:0, pc:0}); }
    else { compAdd(A, "servico", {v, base:v, icms:0, ipi:0, pc:0, simples}); fornAdd(A, cP, t1(prest, "xNome") || t1(prest, "RazaoSocial"), "", v, simples); }
    return true; }

  /* ---------- SPED ---------- */
  function lerSped(txt, A, ja){ const L = txt.split(/\r?\n/), h = (L[0] || "").replace(/^﻿/, "").split("|");
    if (h[1] !== "0000") return null; const contrib = /\|M200\||\|0110\|/.test(txt.slice(0, 2e6)) || /\|M200\|/.test(txt); const tipo = contrib ? "EFD Contribuições" : "EFD ICMS/IPI";
    const cnpj = contrib ? dg(h[9]) : dg(h[7]), ini = contrib ? h[6] : h[4], ufEmp = contrib ? h[10] : h[9]; if (cnpj && !A.cnpj) A.cnpj = cnpj;
    const mes = String(ini || "").replace(/^(\d{2})(\d{2})(\d{4})$/, "$3-$2"); if (/^\d{4}-\d{2}$/.test(mes)) A.meses[mes] = 1;
    const part = {}, item = {}; let doc = null, nDocs = 0;
    for (const ln of L){ const f = ln.split("|"), r = f[1]; if (!r) continue;
      if (r === "0150") part[f[2]] = {cnpj:dg(f[5]), nome:f[3], uf:""};
      else if (r === "0200") item[f[2]] = {ncm:f[8], d:f[3], tp:f[7]};
      else if (!contrib && r === "H005"){ A.apur.estH = {dt:String(f[2] || "").replace(/^(\d{2})(\d{2})(\d{4})$/, "$3-$2-$1"), tot:ns(f[3]), por:{}}; }
      else if (!contrib && r === "H010" && A.apur.estH && f[7] !== "2"){ const tp = (item[f[2]] || {}).tp || "99"; add(A.apur.estH.por, tp, ns(f[6])); }
      else if (!contrib && r === "E520"){ A.apur.ipiSaldo = ns(f[7]); if (/^\d{4}-\d{2}$/.test(mes)){ A.apur.ipiMes = A.apur.ipiMes || {}; A.apur.ipiMes[mes] = ns(f[7]); } }
      else if (contrib && (r === "M100" || r === "M500") && f[2]){ A.apur.credCod = A.apur.credCod || {}; add(A.apur.credCod, String(f[2]).slice(-2), ns(f[8])); }
      else if (!contrib && r === "C100"){ const ch = dg(f[9]); doc = ja && ch && ja.has(ch) ? null : {ent:f[2] === "0", part:part[f[4]] || {}, sit:f[6]}; if (doc) nDocs++; }
      else if (!contrib && r === "C170" && doc && doc.ent){ const it = item[f[3]] || {}, v = ns(f[7]) - ns(f[8]), cfop = f[11], tipo = tipoCompra(cfop), ic = ns(f[15]), cst = f[10] || "", simples = cst.length === 3 && /^[1-9]0[0-9]$/.test(cst);
        compAdd(A, tipo, {v, base:Math.max(0, v - ic - ns(f[30]) - ns(f[36])), icms:ic, ipi:ns(f[24]), pc:ns(f[30]) + ns(f[36]), simples, ncm:it.ncm, d:it.d, st:ns(f[18])}); if (COMPRA.includes(tipo)) fornAdd(A, doc.part.cnpj, doc.part.nome, doc.part.uf, v, simples);
        if (tipo === "uso" && ic > 0) chk(A, "usoIcms", ic, `${it.d || f[3]} · ICMS ${r2(ic)}`); if (tipo === "ativo" && ic > 0) A.apur.ativoIcmsXml = (A.apur.ativoIcmsXml || 0) + ic; }
      else if (!contrib && r === "C190" && doc && !doc.ent){ const cfop = f[3], v = ns(f[5]), nat = natSaida(cfop); add(A.cfop, cfop, v);
        if (nat === "venda" || nat === "exportacao"){ const V = A.vend, ic = ns(f[7]), ipi = ns(f[11]); V.rb += v - ipi; V.icms += ic; V.st += ns(f[9]); V.ipi += ipi; if (nat === "exportacao") V.exp += v; else ncmAdd(A, "CFOP " + cfop, "Saídas pelo resumo do SPED (C190)", {v:v - ipi, base:v - ipi - ic, icms:ic, ipi, pc:0}); A.apur.spedVend = 1; }
        else if (nat === "transferencia"){ A.vend.transf++; A.vend.transfV += v; } }
      else if (!contrib && r === "D190"){ /* CT-e de entrada (frete contratado) */ const v = ns(f[5]), cfop = f[3]; if (+cfop < 5000) compAdd(A, "frete", {v, base:v - ns(f[7]), icms:ns(f[7]), ipi:0, pc:0}); }
      else if (!contrib && r === "E110"){ add(A.apur, "icmsDeb", ns(f[2])); add(A.apur, "icmsCred", ns(f[6])); add(A.apur, "icmsRec", ns(f[13])); A.apur.icmsSaldo = ns(f[14]); A.apur.temE110 = 1; if (/^\d{4}-\d{2}$/.test(mes)){ A.apur.icmsMes = A.apur.icmsMes || {}; A.apur.icmsMes[mes] = ns(f[14]); } }
      else if (!contrib && r === "E111"){ const c = f[2] || "", tp = c.charAt(3); if (c.charAt(2) === "0" && (tp === "2" || tp === "4")){ add(A.apur, "benef", ns(f[4])); chk(A, "benef", ns(f[4]), `${c} ${f[3] || ""}`); } }
      else if (!contrib && r === "G110") add(A.apur, "ciap", ns(f[9]));
      else if (contrib && r === "M200"){ add(A.apur, "pisRec", ns(f[13])); add(A.apur, "pisCred", ns(f[3])); A.apur.temM = 1; }
      else if (contrib && r === "M600"){ add(A.apur, "cofRec", ns(f[13])); add(A.apur, "cofCred", ns(f[3])); }
      else if (contrib && r === "1100"){ A.apur.pisSaldo = (A.apur.pisSaldoTmp = (A.apur.pisSaldoTmp || 0) + ns(f[18])); if (ns(f[18]) > 0) (A.apur.sldTmp = A.apur.sldTmp || []).push({t:"PIS", per:f[2], cod:f[5], v:ns(f[18]), ref:mes}); }
      else if (contrib && r === "1500"){ A.apur.cofSaldo = (A.apur.cofSaldoTmp = (A.apur.cofSaldoTmp || 0) + ns(f[18])); if (ns(f[18]) > 0) (A.apur.sldTmp = A.apur.sldTmp || []).push({t:"Cofins", per:f[2], cod:f[5], v:ns(f[18]), ref:mes}); }
      else if (contrib && r === "C170"){ const cfop = f[11], tipo = tipoCompra(cfop), cst = +f[25]; if (+cfop < 5000 && ["insumo", "energia", "frete"].includes(tipo) && cst >= 70 && cst <= 75) chk(A, "semCredPc", ns(f[7]), `CFOP ${cfop} · CST ${f[25]} · ${(item[f[3]] || {}).d || f[3]}`); } }
    if (A.apur.sldTmp){ A.apur.sldPc = A.apur.sldTmp.slice(0, 80); delete A.apur.sldTmp; } delete A.apur.pisSaldoTmp; delete A.apur.cofSaldoTmp; A.docs += nDocs;
    return {tipo, periodo:mes, cnpj, uf:ufEmp}; }

  /* ---------- importação ---------- */
  async function importar(files, e, onProg){ const A = JSON.parse(JSON.stringify(getF(e) || vazio())), vistos = new Set(), raizDe = () => dg(e.doc || A.cnpj).slice(0, 8) || null;
    let ok = 0, ign = 0, nXml = 0; const lista = [], xmls = [], speds = [];
    const dec = buf => { try{ return new TextDecoder("utf-8", {fatal:true}).decode(buf); }catch(x){ return new TextDecoder("windows-1252").decode(buf); } };
    /* 1ª passada: separa XML e SPED (inclusive dentro de .zip); o SPED informa o CNPJ da empresa */
    for (const f of files){ onProg && onProg(`Abrindo ${f.name}…`); const buf = await f.arrayBuffer();
      if (/\.zip$/i.test(f.name)){ const z = await IMP.unzip(buf), nomes = Object.keys(z).filter(k => /\.(xml|txt)$/i.test(k)); lista.push({nome:f.name, tipo:`ZIP (${nomes.length} arquivos)`});
        for (const k of nomes){ const t = await z[k].get(); (/\.txt$/i.test(k) ? speds : xmls).push([k, t]); } continue; }
      const t = dec(buf); if (/^﻿?\|0000\|/.test(t)) speds.push([f.name, t]); else if (/<\?xml|<nfeProc|<NFe|<cteProc|<CTe|<Nfse|<NFSe|<CompNfse|<DPS/i.test(t.slice(0, 2000))) xmls.push([f.name, t]); else ign++; }
    speds.forEach(([, t]) => { const h = t.replace(/^﻿/, "").split(/\r?\n/, 1)[0].split("|"), c = /\|M200\|/.test(t) ? dg(h[9]) : dg(h[7]); if (c && !A.cnpj) A.cnpj = c; });
    if (xmls.length && !raizDe()) throw new Error("Informe o CNPJ da empresa (cadastro) ou importe o SPED junto com os XML");
    /* 2ª passada: XML (detalhe por item e NCM) */
    const raiz = raizDe();
    xmls.forEach(([k, t], i) => { const d = new DOMParser().parseFromString(t, "application/xml"), ch = (t1(d, "chNFe") || t1(d, "chCTe") || (T(d, "infNFe")[0]?.getAttribute("Id") || "")).replace(/\D/g, "");
      if (ch && vistos.has(ch)){ ign++; return; } if (ch) vistos.add(ch);
      if (lerNFe(d, A, raiz) || lerCTe(d, A, raiz) || lerNFSe(d, A, raiz)){ ok++; nXml++; } else ign++; if (i % 200 === 0) onProg && onProg(`XML ${i}/${xmls.length}`); });
    /* 3ª passada: SPED, sem as notas já lidas pelo XML (mesma chave) para não contar em dobro */
    speds.forEach(([k, t]) => { onProg && onProg(`SPED ${k}…`); const r = lerSped(t, A, vistos); if (r){ lista.push({nome:k, ...r}); ok++; } else ign++; });
    A.chaves += vistos.size; A.arquivos = [...A.arquivos, ...lista, ...(nXml ? [{nome:`${nXml} XML`, tipo:"XML", em:new Date().toISOString().slice(0, 10)}] : [])].slice(-60);
    compactar(A); return {A, ok, ign}; }
  /* relatório de compras ou de vendas em planilha (Excel/CSV do ERP ou livro de entradas/saídas): reconhece as colunas pelo título */
  function planilha(e, rows, nome){ const A = JSON.parse(JSON.stringify(getF(e) || vazio())), H = (rows[0] || []).map(h => String(h).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""));
    const col = re => H.findIndex(h => re.test(h)), cV = col(/valor (total|contabil|da nota|do item|produto)|vl_?(doc|item|total)|^valor$|total/), cCf = col(/cfop/), cNcm = col(/ncm/), cIc = col(/^icms|vl_?icms|valor (do )?icms/), cIpi = col(/ipi/), cPis = col(/pis/), cCof = col(/cofins/), cDoc = col(/cnpj/), cNome = col(/fornecedor|cliente|razao|participante|nome/), cUf = col(/^uf$|estado/), cDt = col(/data|emissao|competencia/), cSn = col(/simples|crt|regime/);
    if (cV < 0) return null; const saidaNome = /venda|saida|faturamento/i.test(nome); let n = 0;
    rows.slice(1).forEach(r => { const v = ns(r[cV]); if (!v) return; const cf = cCf >= 0 ? dg(r[cCf]) : (saidaNome ? "5102" : "1102"), ic = cIc >= 0 ? ns(r[cIc]) : 0, ipi = cIpi >= 0 ? ns(r[cIpi]) : 0, pis = cPis >= 0 ? ns(r[cPis]) : 0, cof = cCof >= 0 ? ns(r[cCof]) : 0, ncm = cNcm >= 0 ? r[cNcm] : "", base = Math.max(0, v - ic - pis - cof);
      const dt = cDt >= 0 ? String(r[cDt]) : "", m = dt.match(/(\d{4})-(\d{2})|(\d{2})\/(\d{2})\/(\d{4})/); if (m) A.meses[m[1] ? `${m[1]}-${m[2]}` : `${m[5]}-${m[4]}`] = 1; n++;
      if (+cf >= 5000){ const nat = natSaida(cf); if (nat !== "venda" && nat !== "exportacao") return; A.vend.rb += v; A.vend.icms += ic; A.vend.ipi += ipi; A.vend.pis += pis; A.vend.cof += cof; if (nat === "exportacao") A.vend.exp += v; else { ncmAdd(A, ncm || "planilha", "", {v, base, icms:ic, ipi, pc:pis + cof}); if (cUf >= 0) add(A.uf, String(r[cUf]).toUpperCase(), v); } }
      else { const tipo = tipoCompra(cf), sn = cSn >= 0 && /sim|simples|^1$|^4$/i.test(String(r[cSn])); compAdd(A, tipo, {v, base, icms:ic, ipi, pc:pis + cof, simples:sn, ncm, ufForn:cUf >= 0 ? String(r[cUf]).toUpperCase() : ""}); if (COMPRA.includes(tipo)) fornAdd(A, cDoc >= 0 ? r[cDoc] : "", cNome >= 0 ? r[cNome] : "", cUf >= 0 ? r[cUf] : "", v, sn); } });
    if (!n) return null; A.docs += n; A.arquivos = [...A.arquivos, {nome, tipo:`Planilha (${n} linhas)`, em:new Date().toISOString().slice(0, 10)}].slice(-60); compactar(A); return {A, n}; }
  /* dados fiscais de exemplo (empresas-modelo): monta os agregados como se viessem dos documentos
     spec = {meses, regime, vendas:[{ncm, d, v, icms, ipi, iss, uf, exp}], compras:[{tipo, ncm, v, icms, simples, uf}], apur:{...}, chk:{id:[n, v, ex]}} */
  function montar(spec){ const A = vazio(), real = spec.regime !== "Lucro presumido", pcV = real ? .0925 : .0365;
    for (let m = 1; m <= (spec.meses || 12); m++) A.meses[`2026-${String(m).padStart(2, "0")}`] = 1;
    (spec.vendas || []).forEach(x => { const v = x.v, ic = v * (x.icms || 0), ipi = v * (x.ipi || 0), iss = v * (x.iss || 0), pc = x.exp ? 0 : v * pcV, V = A.vend;
      V.rb += v; V.icms += ic; V.ipi += ipi; V.iss += iss; V.pis += pc * .178; V.cof += pc * .822; V.bcPis += x.exp ? 0 : v;
      if (x.exp) V.exp += v; else { ncmAdd(A, x.ncm, x.d, {v, base:Math.max(0, v - ic - pc - iss), icms:ic, ipi, pc}); add(A.uf, x.uf || "SP", v);
        if (x.zfmFora){ V.zfmFora += v - ic - pc; if ((x.pIPI || 0) >= 6.5) V.zfmCbs2 += v - ic - pc; else V.zfmCbs6 += v - ic - pc; } } });
    (spec.compras || []).forEach(x => { const v = x.v, ic = v * (x.icms || 0), pc = v * (x.pc ?? .0925); compAdd(A, x.tipo, {v, base:Math.max(0, v - ic - pc), icms:ic, ipi:0, pc, simples:!!x.simples, ncm:x.ncm, ufForn:x.uf || "SP"});
      if (COMPRA.includes(x.tipo)) fornAdd(A, x.cnpj || "", x.forn || TIPOS[x.tipo], x.uf || "SP", v, !!x.simples); });
    A.apur = {...(spec.apur || {})}; Object.entries(spec.chk || {}).forEach(([id, [n, v, ex]]) => { A.chk[id] = {n, v, ex:ex || []}; });
    A.docs = spec.docs || 0; A.arquivos = [{nome:"Dados de exemplo (fictícios)", tipo:"Exemplo", periodo:"2026"}]; return A; }
  /* limita o tamanho guardado (registro do Firestore até 1 MiB) */
  function compactar(A){ const top = (o, k) => Object.fromEntries(Object.entries(o).sort((a, b) => (b[1].v ?? b[1]) - (a[1].v ?? a[1])).slice(0, k));
    A.ncm = top(A.ncm, 250); if (A.ncmC) A.ncmC = top(A.ncmC, 250); if (A.conf) A.conf = top(A.conf, 400); A.forn = top(A.forn, 150); A.cfop = top(A.cfop, 120); A.uf = top(A.uf, 30); return A; }
  const getF = e => e.fiscal || e.rt?.fiscal;
  const temDados = e => { const F = getF(e); return !!(F && (F.vend?.rb > 0 || F.apur?.temE110)); };

  /* ---------- apuração comparada ---------- */
  function apuracao(e, P){ const F = getF(e); if (!temDados(e)) return null; P = P || {}; const A = window.KT_RT ? KT_RT.aliq() : {...B.ALIQ, ...((S.config?.reforma_tributaria || {}).aliq || {})}, V = F.vend, ap = F.apur || {}, ov = P.ncmTrat || {};
    const meses = Math.max(1, Object.keys(F.meses || {}).length), fa = 12 / meses, reg = KT_RT.regimeDe(e), real = reg === "Lucro real", simplesCred = (P.simplesCred ?? 3) / 100;
    const rT = t => (A.cbsRef + A.ibsRef) / 100 * (1 - ((B.TRAT[t] || B.TRAT.geral).red / 100)), rC = t => A.cbsRef / 100 * (1 - ((B.TRAT[t] || B.TRAT.geral).red / 100));
    const rb = V.rb, zfm = P.zfmModo ? ["total", "misto"].includes(P.zfmModo) : ((e.uf || e.receita?.uf || "").toUpperCase() === "AM" || P.zfm === "sim");
    /* atual: apuração do SPED quando existe; senão, pelos documentos */
    const C = F.comp || {}, cc = k => C[k] || {v:0, base:0, icms:0, ipi:0, pc:0, simplesV:0};
    const ind = /ind/i.test(String(B.segDe(e).perfil)) || ["ind", "alim", "ener"].includes(B.segDe(e).id);
    const icmsCredDoc = ["insumo", "importacao", "frete"].reduce((a, k) => a + cc(k).icms, 0) + cc("ativo").icms / 4 + (ind ? cc("energia").icms : 0); /* ativo: 1/48 ao mês, ~1/4 do total no ano */
    const icmsAt = ap.temE110 ? Math.max(0, ap.icmsRec || 0) : Math.max(0, V.icms - icmsCredDoc);
    const pcBaseCred = ["insumo", "importacao", "energia", "frete", "servico"].reduce((a, k) => a + cc(k).base, 0) + cc("ativo").base / 10;
    const pcAt = ap.temM ? (ap.pisRec || 0) + (ap.cofRec || 0) : reg === "Lucro presumido" ? rb * A.pisCofinsPres / 100 : real ? Math.max(0, V.pis + V.cof - pcBaseCred * A.pisCofinsReal / 100) : 0;
    const ipiAt = Math.max(0, V.ipi - ["insumo", "importacao"].reduce((a, k) => a + cc(k).ipi, 0)), issAt = V.iss;
    const atual = {icms:icmsAt, pc:pcAt, ipi:ipiAt, iss:issAt, st:V.st, total:icmsAt + pcAt + ipiAt + issAt};
    /* novo: débitos por tratamento do NCM */
    const deb = {}, porT = {}; let debCbs = 0, debTot = 0, isBase = 0;
    Object.entries(F.ncm || {}).forEach(([k, x]) => { const t = /^\d/.test(k) ? tratNcm(k, ov) : {trat:P.trat || (B.SEG.find(x => x.id === P.seg) || B.segDe(e)).trat || "geral", is:false}, r = rT(t.trat); const d = x.base * r; debTot += d; debCbs += x.base * rC(t.trat); deb[k] = d; porT[t.trat] = (porT[t.trat] || 0) + x.base; if (t.is) isBase += x.base; });
    /* créditos por tipo de compra */
    const cred = {}; let credTot = 0;
    COMPRA.forEach(k => { const x = cc(k); if (!x.v) return; const fs = x.v ? x.simplesV / x.v : 0, baseR = x.base * (1 - fs), mix = x.ncm && Object.keys(x.ncm).length ? Object.entries(x.ncm).reduce((a, [t, b]) => a + b * rT(t), 0) / Object.values(x.ncm).reduce((a, b) => a + b, 0) : rT("geral");
      const novo = baseR * mix + x.simplesV * simplesCred, hojeIcms = k === "uso" || k === "comunicacao" || (k === "energia" && !ind) ? 0 : k === "ativo" ? x.icms / 4 : x.icms;
      const hojePc = !real ? 0 : k === "uso" || k === "comunicacao" ? 0 : k === "ativo" ? x.base * A.pisCofinsReal / 100 / 10 : x.base * A.pisCofinsReal / 100;
      cred[k] = {v:x.v, novo, hoje:hojeIcms + hojePc, hojeIcms, hojePc, simplesV:x.simplesV, n:x.n}; credTot += novo; });
    /* Zona Franca de Manaus */
    let zfmCredIbs = 0, zfmCredCbs = 0, zfmCompra = 0; const pIbs = (P.zfmPct ?? 55) / 100;
    if (zfm){ const ibsFora = V.zfmFora * A.ibsRef / 100; zfmCredIbs = Math.max(0, ibsFora - credTot * A.ibsRef / (A.cbsRef + A.ibsRef) * (V.zfmFora / Math.max(1, rb - V.exp))) * pIbs; zfmCredCbs = V.zfmCbs6 * .06 + V.zfmCbs2 * .02;
      const ci = cc("insumo"); zfmCompra = (ci.uf_se || 0) * .075 + (ci.uf_nne || 0) * .135; }
    const exp = V.exp; /* exportação: sem débito, créditos mantidos */
    const isVal = isBase * ((P.isAliq ?? 0) / 100);
    const novoLiq = debTot - credTot - zfmCredIbs - zfmCredCbs - zfmCompra + isVal, cbsLiq = debCbs - credTot * A.cbsRef / (A.cbsRef + A.ibsRef) - zfmCredCbs, ibsLiq = novoLiq - cbsLiq - isVal;
    /* ano a ano: tributos atuais pela fração que ainda existe + CBS/IBS pela fração já vigente */
    const anos = B.ANOS.map(y => { const t = B.TRANS[y], c = atual.pc * t.pc + atual.ipi * t.ipi + (atual.icms + atual.iss) * t.ii + Math.max(0, cbsLiq) * t.cbs + Math.max(0, ibsLiq) * t.ibs + (y >= 2027 ? isVal : 0); return {y, v:c * fa, c:rb ? c / rb : 0}; });
    /* split payment: o tributo das vendas deixa de ficar no caixa até o recolhimento (≈ dia 20 a 25 do mês seguinte) */
    const diasFloat = P.diasFloat ?? 40, giro = debTot * fa / 365 * diasFloat;
    /* erros e oportunidades */
    const ops = [];
    const ch = F.chk || {}, o = (id, nivel, t, v, rec, ex) => ops.push({id, nivel, t, v, rec, ex:(ch[id]?.ex) || ex || []});
    if (ch.tema69?.n) o("tema69", "oportunidade", `ICMS incluído na base do PIS/Cofins nas vendas (${ch.tema69.n} itens)`, ch.tema69.v * .0925 * fa * 5, "Excluir o ICMS da base (Tema 69 do STF) e avaliar a recuperação dos últimos 5 anos antes da extinção de PIS e Cofins em 2027");
    if (ch.semCredPc?.n) o("semCredPc", "oportunidade", `Compras de insumo, energia ou frete sem crédito de PIS/Cofins (${ch.semCredPc.n} itens)`, ch.semCredPc.v * .0925 * fa * 5, "Revisar o conceito de insumo (essencialidade e relevância) e recuperar créditos não aproveitados antes de 2027");
    if (ch.usoIcms?.n) o("usoIcms", "risco", `Crédito de ICMS em compras de uso e consumo (${ch.usoIcms.n} itens)`, ch.usoIcms.v * fa, "Risco de glosa com multa: revisar a classificação (CFOP 1556/2556) e estornar se indevido");
    if (ch.icmsCalc?.n) o("icmsCalc", "erro", `ICMS destacado diferente de base × alíquota (${ch.icmsCalc.n} itens)`, ch.icmsCalc.v * fa, "Corrigir o cadastro fiscal no ERP; no novo modelo o cálculo errado vira débito ou crédito indevido de CBS/IBS");
    if (ch.ncm?.n) o("ncm", "erro", `Vendas sem NCM válido (${ch.ncm.n} itens)`, ch.ncm.v * fa, "Sem NCM não há como aplicar cClassTrib, redução ou alíquota zero: sanear o cadastro de produtos em 2026");
    if (ch.interest?.n) o("interest", "erro", `Alíquota interestadual acima de 12% para contribuinte (${ch.interest.n} itens)`, ch.interest.v * fa * .05, "Conferir alíquota interestadual (4%, 7% ou 12%): ICMS a maior é custo para o cliente e risco comercial");
    if (V.nfe26sem) o("ibs26", "erro", `NF-e de 2026 (a partir de agosto) sem os campos de IBS/CBS de teste: ${V.nfe26sem} de ${V.nfe26}`, 0, "Ajustar o ERP para destacar as alíquotas de teste: 2026 é o ano para testar sem sanção");
    if (ap.benef) o("benef", "risco", "Benefício fiscal de ICMS na apuração (crédito presumido ou dedução, E111)", ap.benef * fa, "Benefício extinto de forma escalonada entre 2029 e 2032: medir o efeito na margem e avaliar a compensação de benefícios onerosos");
    if (ap.ativoIcmsXml && !ap.ciap && F.arquivos.some(a => /ICMS\/IPI/.test(a.tipo || ""))) o("ciap", "oportunidade", "Compras de ativo com ICMS sem controle de CIAP (G110)", ap.ativoIcmsXml * fa, "Apropriar o crédito de ICMS do ativo em 1/48 avos (CIAP) até a extinção do ICMS");
    if (ap.icmsSaldo > 0) o("saldoIcms", "risco", `Saldo credor de ICMS a transportar de ${KT_DD.mi(ap.icmsSaldo)}`, ap.icmsSaldo, "Inventariar, homologar e planejar o uso ou o ressarcimento antes de 2033");
    if ((ap.pisSaldo || 0) + (ap.cofSaldo || 0) > 0) o("saldoPc", "oportunidade", `Saldo de créditos de PIS/Cofins de ${KT_DD.mi((ap.pisSaldo || 0) + (ap.cofSaldo || 0))}`, (ap.pisSaldo || 0) + (ap.cofSaldo || 0), "Usar contra a CBS a partir de 2027 ou pedir ressarcimento; inventariar por origem");
    const simpV = COMPRA.reduce((a, k) => a + cc(k).simplesV, 0), compV = COMPRA.reduce((a, k) => a + cc(k).v, 0);
    if (compV && simpV / compV > .1) o("simples", "risco", `${fmt(simpV / compV * 100, 0)}% das compras vêm de optantes do Simples`, (simpV * (rT("geral") - simplesCred)) * fa, "Crédito limitado ao valor pago no Simples: renegociar preço ou trocar de fornecedor; conferir o regime na Receita");
    if (V.transf) o("transf", "risco", `${V.transf} transferências entre estabelecimentos (${KT_DD.mi(V.transfV * fa)} no ano)`, 0, "Passam a ser operações tributadas, com crédito ao estabelecimento que recebe: revisar a logística e o fluxo de caixa");
    if (V.aZfm) o("aZfm", "oportunidade", `Vendas para a ZFM ou Áreas de Livre Comércio (${KT_DD.mi(V.aZfm * fa)} no ano)`, 0, "Alíquota zero de IBS/CBS na remessa para habilitado (art. 445), com controle de internamento");
    return {fa, meses, rb, rbAno:rb * fa, exp, atual, novo:{deb:debTot, cred:credTot, zfmCredIbs, zfmCredCbs, zfmCompra, is:isVal, liq:novoLiq, cbs:cbsLiq, ibs:ibsLiq}, porT, cred, anos,
      cargaAt:rb ? atual.total / rb : 0, cargaNova:rb ? novoLiq / rb : 0, giro, diasFloat, ops, zfm, simplesCred, reg}; }
  /* componentes para o motor de simulação (KT_RT.simular): substituem os parâmetros médios */
  function componentes(e, P){ const X = apuracao(e, P); if (!X || !X.rb) return null; const rb = X.rb;
    return {rbAno:X.rbAno, pc:X.atual.pc / rb, icms:X.atual.icms / rb, iss:X.atual.iss / rb, ipi:X.atual.ipi / rb, cbs:Math.max(0, X.novo.cbs) / rb, ibs:Math.max(0, X.novo.ibs) / rb, is:X.novo.is / rb, fonte:`documentos fiscais (${X.meses} ${X.meses > 1 ? "meses" : "mês"})`}; }

  /* ---------- Receita Federal: regime e situação dos maiores fornecedores ---------- */
  async function conferirFornecedores(e, salvar, onProg, lim = 20){ const F = getF(e); if (!F || typeof ORG === "undefined") return 0; const L = Object.entries(F.forn || {}).filter(([k]) => k.length === 14).sort((a, b) => b[1].v - a[1].v).slice(0, lim); let n = 0;
    for (const [k, x] of L){ onProg && onProg(`Receita Federal: ${++n}/${L.length} · ${x.nome}`); try{ const r = await ORG.receita(k); x.rf = {simples:!!r.simples, mei:!!r.mei, situacao:r.situacao, uf:r.uf, em:new Date().toISOString().slice(0, 10)}; if (r.simples) x.simples = true; if (r.uf) x.uf = r.uf; }catch(err){ x.rf = {erro:true}; } await new Promise(ok => setTimeout(ok, 700)); }
    await salvar({fiscal:F}); return n; }

  window.KT_RTF = {importar, planilha, montar, apuracao, componentes, temDados, tratNcm, tipoCompra, natSaida, TIPOS, COMPRA, vazio, conferirFornecedores, compactar};
})();
