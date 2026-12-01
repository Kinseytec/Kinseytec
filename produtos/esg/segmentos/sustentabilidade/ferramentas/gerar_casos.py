"""Gera app/esgs_casos.js: 5 casos de demonstração de ponta a ponta do KinseyTec – ESG e Sustentabilidade.
Todos os dados são FICTÍCIOS e marcados EXEMPLO (empresas, CNPJs, pessoas, números, fatores e parâmetros de mercado).
Uso: python3 produtos/esg/segmentos/sustentabilidade/ferramentas/gerar_casos.py
O balancete-base é o fictício da skill de valuation (2023-12 e 2024-12), escalado para o porte de cada caso."""
import json, os, copy
AQUI = os.path.dirname(os.path.abspath(__file__))
SAIDA = os.path.join(AQUI, '..', 'app', 'esgs_casos.js')
BASE = json.load(open(os.path.join(AQUI, 'balancete_base.json')))
T = "2026-11-20T12:00:00.000Z"

# ---------- fornecedores ----------
OK = {"N1": (["n1_01","n1_02","n1_05","n1_06","n1_07","n1_09","n1_10","n1_11","n1_12","n1_13","n1_16","n1_17","n1_18","n1_20"], ["n1_03","n1_04","n1_08","n1_14","n1_15","n1_19"]),
      "N2": (["n2_01","n2_02","n2_03","n2_04","n2_05","n2_06","n2_08","n2_09","n2_11"], ["n2_07","n2_10"]),
      "N3": (["n3_01","n3_02","n3_07","n3_09","n3_10","n3_11"], ["n3_03","n3_04","n3_05","n3_06","n3_08"])}
INV = ["divida","protestos","proc_trab","proc_crim","pep","prisao","midia","ceis","mte","ibama","licenca","contam","desmat","ti_uc"]
def sup(id_, nivel, pai, nome, cnpj, tipo, uf, mun, lat, lng, risco=None, resp=None, verificado=True, nda=True, volume=""):
    """risco: {campo_invest: nota}; resp: {pergunta: (valor, nota)} — sobrepõem as respostas boas."""
    sim, nao = OK[nivel]; a = {**{q: {"v": "sim"} for q in sim}, **{q: {"v": "nao"} for q in nao}}
    for q, x in (resp or {}).items(): a[q] = {"v": x[0], "n": x[1]} if isinstance(x, tuple) else {"v": x}
    inv = {"situacao": "Ativa", "rotat": {"v": "0"}, **{k: {"v": "nao"} for k in INV}}
    if not verificado: inv.pop("desmat")
    for k, n in (risco or {}).items(): inv[k] = {"v": "sim", "n": n}
    s = {"nivel": nivel, "tipo": tipo, "parentId": pai, "nome": "EXEMPLO " + nome, "doc": cnpj, "uf": uf, "municipio": mun, "lat": lat, "lng": lng, "answers": a, "invest": inv, "volume": volume, "criadoEm": T}
    if nda: s["nda"] = {"aceito": True, "nome": "Responsável EXEMPLO", "cargo": "Representante", "doc": "000.000.000-00", "em": T, "versao": "minuta v0.1 — para avaliação jurídica"}
    return [id_, s]

# ---------- financeiro (balancete fictício escalado) ----------
def fin(k, comp, efeitos=None, preco="80"):
    B = copy.deepcopy(BASE)
    # 3 exercícios coerentes: a base da skill traz 2023 de outra escala; 2023 = 2024 ÷ 1,08 e 2025 = 2024 × 1,07 (todas as contas, o balancete continua fechando)
    rec = lambda db: -sum(c[2] for c in BASE[db]["contas"] if c[3] == "recBruta")
    esc = {"2023-12": rec("2024-12") / 1.08 / rec("2023-12"), "2024-12": 1.0}
    B["2025-12"] = copy.deepcopy(BASE["2024-12"]); B["2025-12"]["dataBase"] = "2025-12"; esc["2025-12"] = 1.07
    for db, b in B.items():
        b["contas"] = [[c[0], c[1], round(c[2] * k * esc[db], 2), c[3]] for c in b["contas"]]; b["origem"] = {"arquivo": f"EXEMPLO balancete {db}.xlsx", "formato": "balancete"}
    ex = lambda v: {"v": v, "fonte": "EXEMPLO (substituir pela base oficial com data)", "data": "2026-01-01"}
    return {"bal": dict(sorted(B.items())), "uso": "2025-12", "P": {"rf": ex("4,5"), "erp": ex("5"), "crp": ex("2,8"), "infBR": ex("4"), "infUS": ex("2,3"), "selic": ex("12"), "spread": ex("3"), "ir": ex("34")},
            "val": {"beta": "0,9", "betaFonte": "EXEMPLO (tabela setorial)", "de": "0,4", "size": "0", "cresc": "3", "gReal": "1,5", "gFonte": "EXEMPLO (PIB setorial projetado)",
                    "comp": [{"nome": f"EXEMPLO Comparável {i + 1}", "ev": str(round(ev * k / 6.5, 1)).replace(".", ","), "ebitda": str(round(eb * k / 6.5, 1)).replace(".", ","), "receita": str(round(rc * k / 6.5, 1)).replace(".", ","), "fonte": "EXEMPLO (CVM/B3)", "data": "2025-12-31"} for i, (ev, eb, rc) in enumerate(comp)],
                    "efeitos": efeitos or {}},
            "carbono": {"preco": preco, "cob": "100", "fonte": "EXEMPLO (substituir por preço de carbono com fonte)", "data": "2026-01"}, "em": T}

def ghg(fontes, riscos, metas, mostra3=False):
    F = [{"id": "f1", "nome": "Óleo diesel (rodoviário)", "unidade": "L", "valor": "2,6", "fonte": "EXEMPLO fictício — carregar o fator oficial do Programa Brasileiro GHG Protocol", "ano": "2025", "versao": "exemplo"},
         {"id": "f2", "nome": "Eletricidade · fator médio anual do SIN", "unidade": "MWh", "valor": "60", "fonte": "EXEMPLO fictício — carregar o fator oficial do MCTI", "ano": "2025", "versao": "exemplo"},
         {"id": "f3", "nome": "Gás natural", "unidade": "m³", "valor": "2,0", "fonte": "EXEMPLO fictício — carregar o fator oficial do Programa Brasileiro GHG Protocol", "ano": "2025", "versao": "exemplo"}]
    return {"fatores": F, "fontes": [{"id": f"g{i}", **x} for i, x in enumerate(fontes)], "riscos": [{"id": f"r{i}", **x} for i, x in enumerate(riscos)], "metas": [{"id": f"m{i}", **x} for i, x in enumerate(metas)], "mostra3": mostra3, "em": T}

def Q(**kv): return {k: {"v": v} for k, v in kv.items()}
def M(**kv):  # materialidade: tema -> (tipo, esc, alc, irr, prob, {horizonte: (p, m)}, justificativa, partes)
    out = {}
    for t, x in kv.items():
        tipo, e, a, i, p, fin_, j = x[:7]
        o = {"tipo": tipo, "esc": e, "alc": a, "irr": i, "prob": p, "fin": {h: {"p": pm[0], "m": pm[1]} for h, pm in fin_.items()}, "just": j}
        if len(x) > 7: o["partes"] = x[7]
        out[t] = o
    return out
def MP(**kv): return {t: {"impSimples": a, "finSimples": b, "just": j} for t, (a, b, j) in kv.items()}
def D(rec=(), na=()): return {"d": {**{k: {"st": "rec", "nome": f"EXEMPLO_{k}.pdf", "arqs": [{"nome": f"EXEMPLO_{k}.pdf", "em": T}]} for k in rec}, **{k: {"st": "na"} for k in na}}, "em": T}
def R(**kv): return {"req": {k: ({"st": v[0], "resp": "EXEMPLO: " + v[1]}) for k, v in kv.items()}, "em": T}

CASOS = []
# =============================== 1. ALFA ALIMENTOS ===============================
CASOS.append({"id": "alfa", "nome": "EXEMPLO Alfa Alimentos S.A.", "resumo": "Grande e listada no Novo Mercado · alimentos · governança forte, mas cadeia de grãos e café com desmatamento e terra indígena (EUDR) · relatório CBPS 01/02",
  "cliente": {"nome": "EXEMPLO Alfa Alimentos S.A.", "doc": "00.000.501/0001-91", "local": "São Paulo/SP", "lat": -23.55, "lng": -46.63},
  "suppliers": [
    sup("a1", "N1", "", "Trading Cerrado Grãos S.A.", "00.000.511/0001-10", "Distribuidor / atacadista", "MT", "Sorriso", -12.545, -55.711, volume="180000"),
    sup("a2", "N2", "a1", "Armazém Vale do Araguaia Ltda.", "00.000.512/0001-20", "Intermediário / revenda", "MT", "Querência", -12.597, -52.182, resp={"n2_05": ("nao", "Lista de origens incompleta")}, volume="60000"),
    sup("a3", "N3", "a2", "Fazenda Boa Esperança", "00.000.513/0001-30", "Produtor rural", "MT", "Querência", -12.75, -52.30, risco={"desmat": "Alerta MapBiomas: 12 ha em 2023", "ibama": "Embargo por supressão sem autorização"}, resp={"n3_04": ("sim", "Abertura de 12 ha em 2023")}, volume="20000"),
    sup("a4", "N3", "a1", "Fazenda Santa Luzia", "00.000.514/0001-40", "Produtor rural", "GO", "Rio Verde", -17.798, -50.928, volume="45000"),
    sup("a5", "N1", "", "Café Sul de Minas Ltda.", "00.000.515/0001-50", "Indústria / fabricante", "MG", "Varginha", -21.551, -45.430, volume="8000"),
    sup("a6", "N3", "a5", "Cooperativa Rio Xingu", "00.000.516/0001-60", "Cooperativa de origem", "PA", "Altamira", -3.204, -52.206, risco={"ti_uc": "Sobreposição parcial com Terra Indígena"}, resp={"n3_05": ("sim", "Conflito com comunidade indígena vizinha")}, volume="3000"),
    sup("a7", "N2", "a5", "Beneficiadora Três Pontas Ltda.", "00.000.517/0001-70", "Beneficiador", "MG", "Três Pontas", -21.367, -45.512, volume="5000")],
  "config": {
    "esg_empresa": {"porte": "grande", "setor": "alim", "receita": "4200", "empregados": "6800", "listada": True, "segB3": "nm", "exercicio": "2025", "consolid": "operacional",
      "respostas": Q(e1="sim", e2="sim", e3="sim", e4="sim", e5="sim", e6="parcial", e7="nao", s1="sim", s2="nao", s3="sim", s4="sim", s5="nao", s6="sim", g1="sim", g2="sim", g3="sim", g4="sim", g5="sim", g6="sim"),
      "ind": {"ano": "2025", "energia": "410000", "energiaRenov": "58", "agua": "3200000", "residuos": "41000", "reciclados": "74", "empregados": "6800", "mulheresLid": "34", "difSalarial": "7", "acidentes": "2,4", "treinamento": "26"},
      "rel": {"padrao": "cbps", "auditor": "EXEMPLO Auditores Independentes (registrado na CVM)", "nivel": "limitada", "contato": "ri@exemplo-alfa.com.br (fictício)", "capitais": True, "incluirVal": True,
        "msg": "EXEMPLO de mensagem da administração: 2025 foi o ano em que ligamos as metas de clima à remuneração dos executivos e concluímos o mapeamento da cadeia de grãos até as fazendas de origem. Ainda temos origens com desmatamento recente e uma cooperativa em área sobreposta a terra indígena: estão suspensas até a regularização.",
        "destaques": "EXEMPLO: 100% das unidades com licença de operação válida\nEXEMPLO: 92% do volume de grãos rastreado até a fazenda de origem\nEXEMPLO: 15% da remuneração variável dos executivos ligada a metas ESG",
        "compromissos": "EXEMPLO: Cadeia de grãos e café livre de desmatamento e conversão | 2026 | 2 origens suspensas\nEXEMPLO: Reduzir 30% das emissões dos escopos 1 e 2 por tonelada produzida | 2030 | 11% em 2025\nEXEMPLO: 40% de mulheres na liderança | 2028 | 34% em 2025",
        "casos": "EXEMPLO Rastreio por satélite: as 1.200 fazendas fornecedoras foram cruzadas com PRODES e MapBiomas; 2 foram suspensas.\nEXEMPLO Biogás na fábrica de Rio Verde: resíduos orgânicos viram energia térmica e reduzem o uso de gás natural."}},
    "esg_mat": {"temas": M(
        clima=("neg_real", "4", "4", "3", "", {"curto": ("3", "3"), "medio": ("4", "4"), "longo": ("4", "5")}, "EXEMPLO: emissões de processo e da cadeia agrícola; exigência de clientes e investidores.", {"inv": "5", "col": "3", "cli": "4"}),
        biod=("neg_real", "5", "3", "5", "", {"curto": ("4", "4"), "medio": ("4", "5")}, "EXEMPLO: origens com desmatamento após 2020; risco de bloqueio de vendas à UE (EUDR).", {"inv": "5", "com": "5"}),
        dhcad=("neg_pot", "4", "3", "4", "2", {"medio": ("3", "3")}, "EXEMPLO: cadeia de café com risco de trabalho infantil.", {"inv": "4", "com": "4"}),
        comun=("neg_real", "4", "2", "4", "", {"medio": ("3", "3")}, "EXEMPLO: cooperativa em área sobreposta a terra indígena."),
        forn=("neg_pot", "4", "4", "3", "4", {"curto": ("4", "3"), "medio": ("4", "4")}, "EXEMPLO: rastreabilidade é condição de venda para clientes europeus."),
        agua=("neg_real", "3", "3", "2", "", {"medio": ("3", "3")}, "EXEMPLO: fábricas em região de estresse hídrico."),
        cons=("neg_pot", "3", "4", "2", "2", {"curto": ("3", "3")}, "EXEMPLO: segurança de alimentos e rotulagem."),
        divers=("pos", "3", "3", "", "4", {}, "EXEMPLO: programa de equidade com metas.")),
      "limiar": "2,5", "pesoPartes": "20", "validacao": {"em": T, "ata": "EXEMPLO Ata do Comitê de Sustentabilidade de 12/11/2025", "materiais": []},
      "anterior": {"ano": "2024", "em": T, "temas": [{"id": "clima", "material": True}, {"id": "biod", "material": True}, {"id": "forn", "material": False}]}, "em": T},
    "esg_coleta": {**R(**{"s1-base-ent": ("aprovado", "Relatório cobre a Alfa Alimentos S.A. e controladas, exercício de 2025, mesmo perímetro das demonstrações aprovadas em 20/02/2026."),
        "s1-gov-orgao": ("aprovado", "O Conselho de Administração supervisiona os riscos e oportunidades de sustentabilidade, com apoio do Comitê de Sustentabilidade (regimento art. 4º)."),
        "s1-gov-freq": ("revisado", "O comitê se reúne a cada trimestre e reporta ao conselho; clima e cadeia são pauta fixa."),
        "s1-gov-metas": ("aprovado", "15% da remuneração variável dos executivos está ligada a metas de emissões, rastreio e segurança."),
        "s1-ris-proc": ("revisado", "Matriz de riscos corporativos com riscos ESG avaliados por probabilidade e impacto, revisada anualmente."),
        "s1-ris-int": ("revisado", "Os riscos ESG entram na matriz corporativa e no apetite a risco aprovado pelo conselho."),
        "s2-est-trans": ("respondido", "Plano de transição com eficiência energética, biogás e energia renovável contratada; sem uso de créditos de carbono na meta."),
        "s2-est-cen": ("respondido", "Análise qualitativa com cenários de 1,5 °C e 3 °C (NGFS) para 2030 e 2050."),
        "fr-asg-rel": ("aprovado", "Pratica: relatório anual de sustentabilidade publicado no site de RI."),
        "b3-div-cons": ("aprovado", "Pratica: 3 mulheres e 1 membro de comunidade sub-representada no conselho.")}),
      "gov": {"cons": "9", "consM": "3", "consSub": "1", "indep": "5", "dir": "6", "dirM": "2", "dirSub": "1", "remESG": "15", "consent": True, "ise": {"Capital humano": "4", "Governança corporativa e alta gestão": "4", "Modelo de negócio e inovação": "3", "Capital social": "3", "Meio ambiente": "3", "Mudança do clima": "4"}}},
    "esg_ghg": ghg([{"escopo": 1, "cat": "Combustão estacionária (caldeiras, fornos, geradores)", "desc": "EXEMPLO caldeiras a gás natural", "qty": "", "qtd": "21000000", "fatorId": "f3"},
                    {"escopo": 1, "cat": "Combustão móvel (frota própria)", "desc": "EXEMPLO frota de distribuição", "qtd": "9500000", "fatorId": "f1"},
                    {"escopo": 2, "cat": "Eletricidade comprada · por localização (fator médio do SIN/MCTI)", "desc": "EXEMPLO 14 fábricas", "qtd": "360000", "fatorId": "f2"},
                    {"escopo": 3, "cat": "1. Bens e serviços comprados", "desc": "EXEMPLO grãos e café (dado dos fornecedores e médias)", "direto": "610000"}],
                   [{"tipo": "tr_merc", "desc": "EXEMPLO Bloqueio de exportação à UE por origem com desmatamento (EUDR)", "horiz": "curto", "prob": "3", "efeito": "R$ 40 a 90 mi/ano de receita", "resp": "Suspensão de origens e rastreio de 100% · diretoria de suprimentos"},
                    {"tipo": "fis_cronico", "desc": "EXEMPLO Quebra de safra por seca no Cerrado", "horiz": "medio", "prob": "3", "efeito": "R$ 20 a 50 mi/ano em custo de grãos", "resp": "Diversificação regional de compra"},
                    {"tipo": "tr_pol", "desc": "EXEMPLO Custo de cotas no mercado regulado de carbono", "horiz": "medio", "prob": "4", "efeito": "R$ 5 a 12 mi/ano", "resp": "Plano de eficiência e biogás"}],
                   [{"desc": "Reduzir emissões por tonelada produzida", "esc": "1 e 2", "base": "2023", "alvo": "2030", "red": "30", "tipo": "int", "cred": "não usa"}], True),
    "esg_fin": fin(175, [(9.0, 1.2, 7.0), (6.5, 0.9, 5.5), (12.0, 1.4, 9.0)], {"r2": "-0,6", "r2_j": "EXEMPLO: quebra de safra eleva o custo dos grãos", "r0": "-0,4", "r0_j": "EXEMPLO: perda de vendas à UE"}),
    "esg_viab": {"taxa": {"origem": "wacc"}, "projetos": [{"id": "p1", "nome": "EXEMPLO Biogás em Rio Verde", "pilar": "E", "capex": "38", "vida": "15", "economia": "7,5", "om": "1,2", "tco2": "18000", "carbono": True},
        {"id": "p2", "nome": "EXEMPLO Rastreio por satélite de 100% da cadeia", "pilar": "G", "capex": "6", "vida": "5", "economia": "0", "receita": "3,0", "om": "0,8"},
        {"id": "p3", "nome": "EXEMPLO Eficiência energética nas fábricas", "pilar": "E", "capex": "22", "vida": "10", "economia": "5,2", "om": "0,4", "tco2": "9000"}], "em": T},
    "esg_docs": D(rec=["cnpj", "unid", "org", "regim", "atas", "codigo", "integ", "denun", "remun", "riscos", "lgpd", "fre", "bal", "dfs", "ant", "ecd", "lic", "energia", "comb", "agua", "resid", "gee", "areas", "pessoal", "folha", "transp", "sst", "trein", "cct", "forn", "compras"])}})

# =============================== 2. BETA EMBALAGENS ===============================
CASOS.append({"id": "beta", "nome": "EXEMPLO Beta Embalagens Ltda.", "resumo": "Média empresa (VSME) · indústria de embalagens · bom desempenho ambiental (reciclagem), fragilidades de governança (sem integridade, sem conselho) · relatório VSME",
  "cliente": {"nome": "EXEMPLO Beta Embalagens Ltda.", "doc": "00.000.701/0001-55", "local": "Jundiaí/SP", "lat": -23.19, "lng": -46.88},
  "suppliers": [
    sup("b1", "N1", "", "Resinas Paulistas Distribuidora Ltda.", "00.000.711/0001-10", "Distribuidor / atacadista", "SP", "Campinas", -22.905, -47.061, volume="2400"),
    sup("b2", "N1", "", "Papelão Ondulado Sul Ltda.", "00.000.712/0001-20", "Indústria / fabricante", "PR", "Ponta Grossa", -25.095, -50.162, volume="3100"),
    sup("b3", "N2", "b2", "Cooperativa de Aparas Recicla Mais", "00.000.713/0001-30", "Cooperativa", "SP", "Sorocaba", -23.502, -47.458, resp={"n2_08": ("parcial", "Cooperados autônomos, sem EPI completo"), "n2_09": ("nao", "Sem registro de treinamento em NR")}, volume="900"),
    sup("b4", "N3", "b2", "Florestal Campos Gerais Ltda.", "00.000.714/0001-40", "Produtor rural", "PR", "Ponta Grossa", -25.20, -50.30, volume="1500")],
  "config": {
    "esg_empresa": {"porte": "pme", "setor": "ind", "receita": "180", "empregados": "220", "listada": False, "exercicio": "2025", "consolid": "operacional", "abrangente": True,
      "respostas": Q(e1="sim", e2="parcial", e3="nao", e4="sim", e5="sim", e6="nao", e7="nao", s1="sim", s2="nao", s3="parcial", s4="nao", s5="nao", s6="parcial", g1="nao", g2="nao", g3="nao", g4="sim", g5="nao", g6="parcial"),
      "ind": {"ano": "2025", "energia": "9800", "energiaRenov": "35", "agua": "41000", "residuos": "1900", "reciclados": "88", "empregados": "220", "mulheresLid": "22", "difSalarial": "14", "acidentes": "3,1", "treinamento": "12"},
      "rel": {"padrao": "vsme", "contato": "contato@exemplo-beta.com.br (fictício)",
        "msg": "EXEMPLO de mensagem da diretoria: somos uma empresa familiar que recicla 88% dos resíduos. Este é o nosso primeiro relatório e mostra onde ainda precisamos avançar: programa de integridade, canal de denúncias e avaliação dos fornecedores.",
        "destaques": "EXEMPLO: 88% dos resíduos reciclados ou reaproveitados\nEXEMPLO: 65% das aparas compradas de cooperativas de catadores",
        "compromissos": "EXEMPLO: Implantar código de conduta e canal de denúncias | 2026 | em elaboração\nEXEMPLO: Inventário de emissões completo (escopos 1 e 2) | 2026 | parcial",
        "casos": "EXEMPLO Parceria com cooperativas: compra de aparas com preço mínimo garantido para 3 cooperativas da região."}},
    "esg_mat": {"temas": MP(clima=("3", "2", "EXEMPLO: energia e frota própria."), resid=("4", "3", "EXEMPLO: aparas e resíduos plásticos; exigência de clientes."), sst=("3", "3", "EXEMPLO: prensas e máquinas de corte."),
        etica=("3", "2", "EXEMPLO: sem programa de integridade."), forn=("3", "3", "EXEMPLO: cooperativas de catadores na cadeia."), dhcad=("3", "2", "EXEMPLO: condições de trabalho nas cooperativas.")), "limiar": "2,5", "em": T},
    "esg_coleta": R(b1=("respondido", "Relatório individual da Beta Embalagens Ltda., módulo básico e abrangente, exercício 2025."),
        b7=("respondido", "1.900 t de resíduos, 88% reciclados; MTR e CDF arquivados."), b8=("respondido", "220 empregados (CLT), rotatividade de 14% ao ano."),
        b11=("respondido", "Nenhuma condenação ou multa por corrupção no período."), c6=("respondido", "Não há política de direitos humanos formalizada; previsão para 2026.")),
    "esg_ghg": ghg([{"escopo": 1, "cat": "Combustão móvel (frota própria)", "desc": "EXEMPLO caminhões de entrega", "qtd": "260000", "fatorId": "f1"},
                    {"escopo": 2, "cat": "Eletricidade comprada · por localização (fator médio do SIN/MCTI)", "desc": "EXEMPLO fábrica de Jundiaí", "qtd": "9800", "fatorId": "f2"}],
                   [{"tipo": "tr_merc", "desc": "EXEMPLO Clientes exigindo conteúdo reciclado e inventário de emissões", "horiz": "curto", "prob": "4", "efeito": "R$ 1 a 3 mi/ano de vendas", "resp": "Certificação de conteúdo reciclado"}], []),
    "esg_fin": fin(7.5, [(9.0, 1.2, 7.0), (6.5, 0.9, 5.5)], {"r0": "0,5", "r0_j": "EXEMPLO: oportunidade de prêmio por conteúdo reciclado"}),
    "esg_viab": {"taxa": {"origem": "wacc"}, "projetos": [{"id": "p1", "nome": "EXEMPLO Usina solar no telhado", "pilar": "E", "capex": "2,8", "vida": "25", "economia": "0,45", "om": "0,03", "tco2": "330"},
        {"id": "p2", "nome": "EXEMPLO Programa de integridade e canal de denúncias", "pilar": "G", "capex": "0,25", "vida": "5", "economia": "0", "om": "0,06"}], "em": T},
    "esg_docs": D(rec=["cnpj", "unid", "bal", "dfs", "lic", "energia", "comb", "resid", "pessoal", "sst", "forn"], na=["transp"])}})

# =============================== 3. GAMA MINERAÇÃO ===============================
CASOS.append({"id": "gama", "nome": "EXEMPLO Gama Mineração S.A.", "resumo": "Grande e listada (Nível 2) · mineração · área contaminada, conflito com comunidade, acidentes e cadeia crítica (brejo) · relatório GRI 2021",
  "cliente": {"nome": "EXEMPLO Gama Mineração S.A.", "doc": "00.000.801/0001-02", "local": "Itabira/MG", "lat": -19.619, "lng": -43.227},
  "suppliers": [
    sup("g1", "N1", "", "Transportes Ferro Norte Ltda.", "00.000.811/0001-10", "Transportadora / operador logístico", "MG", "Ipatinga", -19.468, -42.537, risco={"proc_trab": "Ações por acidentes fatais em 2024", "divida": "Dívida ativa federal"}, resp={"n1_17": ("nao", "Sem indicadores de acidentes"), "n1_14": ("sim", "Pagamentos a agregados em espécie")}, volume="0"),
    sup("g2", "N1", "", "Explosivos Serra Ltda.", "00.000.812/0001-20", "Indústria / fabricante", "MG", "Contagem", -19.932, -44.054, risco={"licenca": "Licença de operação vencida", "contam": "Área em investigação na FEAM"}, resp={"n1_05": ("nao", "Licença vencida"), "n1_08": ("sim", "Auto de infração em 2025")}),
    sup("g3", "N2", "g1", "Terceirizada Manutenção Pesada Ltda.", "00.000.813/0001-30", "Terceirizado", "MG", "Itabira", -19.65, -43.20, risco={"mte": "Inclusão no Cadastro de Empregadores em 2025"}, resp={"n2_08": ("nao", "Trabalhadores sem registro"), "n2_10": ("sim", "Autuação do MTE")}, nda=False),
    sup("g4", "N2", "g2", "Química Mineral Vale do Aço Ltda.", "00.000.814/0001-40", "Subfornecedor", "MG", "Ipatinga", -19.50, -42.60, risco={"ibama": "Embargo de área de disposição de rejeitos"}),
    sup("g5", "N3", "g4", "Pedreira Rio Doce Ltda.", "00.000.815/0001-50", "Extração / mineração", "MG", "Itabira", -19.70, -43.30, risco={"ti_uc": "Sobreposição com Unidade de Conservação"}, resp={"n3_05": ("sim", "Conflito com quilombolas do entorno"), "n3_02": ("nao", "Licença em renovação")}, verificado=True)],
  "config": {
    "esg_empresa": {"porte": "grande", "setor": "extr", "receita": "2600", "empregados": "3900", "listada": True, "segB3": "n2", "exercicio": "2025", "consolid": "participacao",
      "respostas": Q(e1="nao", e2="sim", e3="nao", e4="nao", e5="parcial", e6="nao", e7="sim", s1="parcial", s2="sim", s3="nao", s4="nao", s5="sim", s6="parcial", g1="parcial", g2="sim", g3="nao", g4="sim", g5="nao", g6="parcial"),
      "ind": {"ano": "2025", "energia": "620000", "energiaRenov": "22", "agua": "18500000", "residuos": "9800000", "reciclados": "6", "empregados": "3900", "mulheresLid": "9", "difSalarial": "22", "acidentes": "6,8", "treinamento": "31"},
      "rel": {"padrao": "gri", "auditor": "EXEMPLO Auditores Independentes", "nivel": "limitada", "contato": "sustentabilidade@exemplo-gama.com.br (fictício)",
        "msg": "EXEMPLO de mensagem da administração: 2025 foi um ano difícil. Registramos dois acidentes graves, temos uma área contaminada em remediação e um conflito aberto com a comunidade quilombola de Córrego Fundo. Este relatório mostra os fatos e o plano de correção.",
        "destaques": "EXEMPLO: Plano de remediação da área contaminada aprovado pelo órgão ambiental\nEXEMPLO: Mecanismo de queixas da comunidade implantado em 2025",
        "compromissos": "EXEMPLO: Zero fatalidades | 2026 | 2 acidentes graves em 2025\nEXEMPLO: Remediação da área contaminada da Mina Norte | 2028 | 20% concluído\nEXEMPLO: Acordo com a comunidade de Córrego Fundo | 2026 | mediação em curso",
        "casos": "EXEMPLO Reúso de água no beneficiamento: 62% da água do processo é recirculada."}},
    "esg_mat": {"temas": M(
        polu=("neg_real", "5", "3", "4", "", {"curto": ("4", "4"), "medio": ("4", "4")}, "EXEMPLO: área contaminada e efluentes da barragem.", {"com": "5", "gov": "4"}),
        comun=("neg_real", "4", "3", "4", "", {"curto": ("4", "3")}, "EXEMPLO: conflito com comunidade quilombola.", {"com": "5"}),
        sst=("neg_real", "5", "3", "5", "", {"curto": ("3", "4")}, "EXEMPLO: acidentes graves e terceirizadas sem controle.", {"col": "5"}),
        agua=("neg_real", "4", "4", "3", "", {"medio": ("3", "4")}, "EXEMPLO: grande captação em bacia com conflito de uso."),
        biod=("neg_real", "4", "3", "4", "", {"medio": ("3", "3")}, "EXEMPLO: supressão de vegetação e unidade de conservação vizinha."),
        clima=("neg_real", "3", "3", "3", "", {"medio": ("3", "3"), "longo": ("4", "4")}, "EXEMPLO: diesel na frota de mina."),
        dhcad=("neg_real", "4", "2", "4", "", {"curto": ("3", "3")}, "EXEMPLO: terceirizada na lista suja do MTE."),
        etica=("neg_pot", "3", "2", "2", "2", {"curto": ("2", "3")}, "EXEMPLO: licenças e relação com órgãos públicos.")),
      "limiar": "2,5", "em": T},
    "esg_coleta": {**R(**{"gri-2-1": ("respondido", "Gama Mineração S.A. e controladas, exercício 2025."), "gri-3-1": ("respondido", "Materialidade com comunidade, empregados e investidores; 7 temas materiais."),
        "gri-2-25": ("respondido", "Mecanismo de queixas da comunidade implantado em 2025; 48 queixas recebidas.")}),
      "gov": {"cons": "8", "consM": "1", "consSub": "0", "indep": "3", "dir": "5", "dirM": "0", "dirSub": "0", "remESG": "5", "consent": True}},
    "esg_ghg": ghg([{"escopo": 1, "cat": "Combustão móvel (frota própria)", "desc": "EXEMPLO caminhões fora de estrada", "qtd": "38000000", "fatorId": "f1"},
                    {"escopo": 2, "cat": "Eletricidade comprada · por localização (fator médio do SIN/MCTI)", "desc": "EXEMPLO usina de beneficiamento", "qtd": "620000", "fatorId": "f2"}],
                   [{"tipo": "fis_agudo", "desc": "EXEMPLO Chuvas extremas e estabilidade da barragem", "horiz": "curto", "prob": "3", "efeito": "R$ 50 a 300 mi", "resp": "Monitoramento contínuo e plano de emergência"},
                    {"tipo": "tr_pol", "desc": "EXEMPLO Preço de carbono sobre o diesel da frota", "horiz": "medio", "prob": "4", "efeito": "R$ 6 a 15 mi/ano", "resp": "Estudo de frota elétrica"}], []),
    "esg_fin": fin(108, [(9.0, 1.2, 7.0), (6.5, 0.9, 5.5), (12.0, 1.4, 9.0)], {"r0": "-1,5", "r0_j": "EXEMPLO: paradas e reforço da barragem"}),
    "esg_viab": {"taxa": {"origem": "wacc"}, "projetos": [{"id": "p1", "nome": "EXEMPLO Frota de mina elétrica", "pilar": "E", "capex": "180", "vida": "12", "economia": "14", "om": "3", "tco2": "60000", "carbono": True},
        {"id": "p2", "nome": "EXEMPLO Remediação da área contaminada", "pilar": "E", "capex": "45", "vida": "5", "economia": "0", "om": "2"}], "em": T},
    "esg_docs": D(rec=["cnpj", "unid", "org", "codigo", "integ", "bal", "dfs", "ant", "lic", "energia", "comb", "agua", "resid", "autos", "pessoal", "sst", "proctrab", "forn"])}})

# =============================== 4. DELTA ENERGIA ===============================
CASOS.append({"id": "delta", "nome": "EXEMPLO Delta Energia Renovável S.A.", "resumo": "Grande e listada no Novo Mercado · energia renovável · caso exemplar (floresta), metas e projetos viáveis · Relato Integrado",
  "cliente": {"nome": "EXEMPLO Delta Energia Renovável S.A.", "doc": "00.000.901/0001-80", "local": "Fortaleza/CE", "lat": -3.717, "lng": -38.543},
  "suppliers": [
    sup("d1", "N1", "", "Aerogeradores Nordeste S.A.", "00.000.911/0001-10", "Indústria / fabricante", "PE", "Ipojuca", -8.398, -35.063, volume="120"),
    sup("d2", "N1", "", "Painéis Solares do Brasil Ltda.", "00.000.912/0001-20", "Distribuidor / atacadista", "SP", "Campinas", -22.905, -47.061, volume="300"),
    sup("d3", "N2", "d1", "Torres Metálicas Camaçari Ltda.", "00.000.913/0001-30", "Subfornecedor", "BA", "Camaçari", -12.697, -38.324, volume="80"),
    sup("d4", "N2", "d1", "Montagem Eólica Potiguar Ltda.", "00.000.914/0001-40", "Terceirizado", "CE", "Fortaleza", -3.80, -38.60, volume="40")],
  "config": {
    "esg_empresa": {"porte": "grande", "setor": "ener", "receita": "1500", "empregados": "900", "listada": True, "segB3": "nm", "exercicio": "2025", "consolid": "operacional",
      "respostas": Q(e1="sim", e2="sim", e3="sim", e4="sim", e5="sim", e6="sim", e7="nao", s1="sim", s2="nao", s3="sim", s4="sim", s5="nao", s6="sim", g1="sim", g2="sim", g3="sim", g4="sim", g5="sim", g6="sim"),
      "ind": {"ano": "2025", "energia": "12000", "energiaRenov": "100", "agua": "60000", "residuos": "850", "reciclados": "92", "empregados": "900", "mulheresLid": "38", "difSalarial": "3", "acidentes": "0,8", "treinamento": "42"},
      "rel": {"padrao": "integrado", "auditor": "EXEMPLO Auditores Independentes (registrado na CVM)", "nivel": "razoável", "contato": "ri@exemplo-delta.com.br (fictício)", "capitais": True, "incluirVal": True,
        "msg": "EXEMPLO de mensagem da administração: geramos 4,1 TWh de energia renovável em 2025, evitando emissões equivalentes às de 600 mil carros. Mantivemos zero fatalidades e acordos de compartilhamento de benefícios com as comunidades dos parques.",
        "destaques": "EXEMPLO: 100% da energia consumida de fonte renovável\nEXEMPLO: Acordos de benefício com 14 comunidades vizinhas dos parques\nEXEMPLO: 38% de mulheres na liderança",
        "compromissos": "EXEMPLO: Emissões líquidas zero nos escopos 1 e 2 | 2030 | 82% de redução desde 2020\nEXEMPLO: 45% de mulheres na liderança | 2028 | 38% em 2025\nEXEMPLO: Reciclagem de 100% das pás eólicas descomissionadas | 2030 | piloto em 2025",
        "casos": "EXEMPLO Pás eólicas recicladas: piloto transformou 40 pás em material para construção civil.\nEXEMPLO Escola técnica comunitária: 320 jovens das comunidades vizinhas formados em manutenção eólica."}},
    "esg_mat": {"temas": M(
        clima=("pos", "5", "5", "", "5", {"curto": ("4", "4"), "longo": ("5", "5")}, "EXEMPLO: energia renovável evita emissões; oportunidade de mercado.", {"inv": "5", "cli": "4"}),
        comun=("neg_pot", "3", "3", "3", "2", {"medio": ("3", "3")}, "EXEMPLO: convivência com comunidades vizinhas dos parques.", {"com": "4"}),
        biod=("neg_pot", "3", "2", "3", "2", {"medio": ("2", "3")}, "EXEMPLO: aves e morcegos nos parques eólicos."),
        resid=("neg_pot", "3", "3", "3", "3", {"longo": ("3", "3")}, "EXEMPLO: descarte de pás e painéis no fim da vida."),
        sst=("neg_pot", "4", "2", "4", "1", {"curto": ("2", "3")}, "EXEMPLO: trabalho em altura.", {"col": "4"}),
        gov=("pos", "3", "3", "", "4", {"medio": ("3", "3")}, "EXEMPLO: governança reconhecida pelo mercado.")),
      "limiar": "2,5", "pesoPartes": "20", "validacao": {"em": T, "ata": "EXEMPLO Ata do Conselho de Administração de 05/12/2025", "materiais": []},
      "anterior": {"ano": "2024", "em": T, "temas": [{"id": "clima", "material": True}, {"id": "resid", "material": False}, {"id": "comun", "material": True}]}, "em": T},
    "esg_coleta": {**R(**{"s1-base-ent": ("aprovado", "Delta Energia Renovável S.A. e controladas, exercício 2025, mesmo perímetro das demonstrações."),
        "s1-base-conf": ("aprovado", "A administração declara conformidade com o CBPS 01 e 02, sem uso de alívios de transição."),
        "s1-gov-orgao": ("aprovado", "Conselho de Administração com Comitê de Sustentabilidade e Riscos."),
        "s1-ris-proc": ("aprovado", "Gestão de riscos integrada (COSO), com riscos climáticos físicos e de transição."),
        "s1-ris-int": ("aprovado", "Riscos ESG integrados ao mapa de riscos corporativo."),
        "s2-est-cen": ("aprovado", "Cenários NGFS 1,5 °C e 2,5 °C; resiliência confirmada até 2050."),
        "s2-est-trans": ("aprovado", "Plano de transição para emissões líquidas zero em 2030, sem créditos de carbono.")}),
      "gov": {"cons": "9", "consM": "4", "consSub": "2", "indep": "6", "dir": "5", "dirM": "2", "dirSub": "1", "remESG": "25", "consent": True, "ise": {"Capital humano": "5", "Governança corporativa e alta gestão": "5", "Modelo de negócio e inovação": "5", "Capital social": "4", "Meio ambiente": "4", "Mudança do clima": "5"}}},
    "esg_ghg": ghg([{"escopo": 1, "cat": "Combustão móvel (frota própria)", "desc": "EXEMPLO veículos de manutenção", "qtd": "180000", "fatorId": "f1"},
                    {"escopo": 1, "cat": "Emissões fugitivas (gases de refrigeração, extintores, SF6)", "desc": "EXEMPLO SF6 de subestações (dado do laudo)", "direto": "320"},
                    {"escopo": 3, "cat": "2. Bens de capital", "desc": "EXEMPLO aerogeradores e painéis (dado dos fornecedores)", "direto": "48000"}],
                   [{"tipo": "op", "desc": "EXEMPLO Venda de energia renovável certificada para indústria", "horiz": "curto", "prob": "5", "efeito": "R$ 30 a 60 mi/ano", "resp": "Contratos de longo prazo"},
                    {"tipo": "fis_cronico", "desc": "EXEMPLO Mudança no regime de ventos", "horiz": "longo", "prob": "2", "efeito": "R$ 10 a 40 mi/ano", "resp": "Diversificação solar e eólica"}],
                   [{"desc": "Emissões líquidas zero", "esc": "1 e 2", "base": "2020", "alvo": "2030", "red": "100", "tipo": "abs", "cred": "não usa"}], True),
    "esg_fin": fin(62, [(9.0, 1.2, 7.0), (6.5, 0.9, 5.5), (12.0, 1.4, 9.0)], {"r0": "1,2", "r0_j": "EXEMPLO: prêmio na venda de energia certificada", "r1": "-0,3", "r1_j": "EXEMPLO: menor fator de capacidade"}),
    "esg_viab": {"taxa": {"origem": "wacc"}, "projetos": [{"id": "p1", "nome": "EXEMPLO Repotenciação do parque eólico", "pilar": "E", "capex": "220", "vida": "20", "receita": "38", "om": "6", "tco2": "45000", "carbono": True},
        {"id": "p2", "nome": "EXEMPLO Baterias para armazenamento", "pilar": "E", "capex": "95", "vida": "12", "receita": "16", "om": "2"},
        {"id": "p3", "nome": "EXEMPLO Escola técnica comunitária", "pilar": "S", "capex": "4", "vida": "10", "economia": "0,6", "om": "0,4"}], "em": T},
    "esg_docs": D(rec=[x for x in ["cnpj", "unid", "org", "regim", "atas", "codigo", "integ", "denun", "remun", "riscos", "lgpd", "fre", "bal", "dfs", "ant", "ecd", "ecf", "dfc", "capex", "lic", "ctf", "energia", "comb", "refrig", "agua", "resid", "gee", "areas", "pessoal", "folha", "transp", "sst", "trein", "cct", "social", "forn", "compras", "avforn"]])}})

# =============================== 5. ÉPSILON VAREJO ===============================
CASOS.append({"id": "epsilon", "nome": "EXEMPLO Épsilon Varejo de Moda Ltda.", "resumo": "Grande e fechada · varejo de moda · trabalho análogo à escravidão e infantil na cadeia têxtil, incidente de dados e fragilidades sociais · relatório CBPS voluntário",
  "cliente": {"nome": "EXEMPLO Épsilon Varejo de Moda Ltda.", "doc": "00.000.601/0001-37", "local": "São Paulo/SP", "lat": -23.53, "lng": -46.64},
  "suppliers": [
    sup("e1", "N1", "", "Confecções Brás Ltda.", "00.000.611/0001-10", "Indústria / fabricante", "SP", "São Paulo", -23.54, -46.62, resp={"n1_10": ("nao", "Não entregou a lista de oficinas"), "n1_12": ("nao", "Sem homologação de oficinas")}, volume="420000"),
    sup("e2", "N2", "e1", "Oficina de Costura Bom Retiro", "00.000.612/0001-20", "Terceirizado", "SP", "São Paulo", -23.525, -46.64, risco={"mte": "Inclusão no Cadastro de Empregadores (trabalho análogo à escravidão) em 2025", "midia": "Reportagem sobre resgate de trabalhadores"}, resp={"n2_08": ("nao", "Trabalhadores sem registro, alojados no local"), "n2_10": ("sim", "Resgate pelo MTE"), "n2_07": ("sim", "Pagamento em espécie")}, nda=False, volume="60000"),
    sup("e3", "N1", "", "Têxtil Nordeste S.A.", "00.000.613/0001-30", "Indústria / fabricante", "CE", "Fortaleza", -3.73, -38.52, volume="300000"),
    sup("e4", "N3", "e3", "Algodoeira Oeste Baiano Ltda.", "00.000.614/0001-40", "Produtor rural", "BA", "Luís Eduardo Magalhães", -12.096, -45.786, risco={"desmat": "Alerta PRODES: 30 ha no Cerrado em 2022"}, volume="150000"),
    sup("e5", "N2", "e1", "Facção Familiar Americana", "00.000.615/0001-50", "Terceirizado", "SP", "Americana", -22.74, -47.33, resp={"n2_08": ("nao", "Familiares sem registro"), "n2_09": ("nao", "Sem EPI")}, risco={"proc_trab": "Ação por trabalho infantil (adolescente de 15 anos)"}, nda=False, volume="25000")],
  "config": {
    "esg_empresa": {"porte": "grande", "setor": "varejo", "receita": "950", "empregados": "3100", "listada": False, "exercicio": "2025", "consolid": "operacional",
      "respostas": Q(e1="sim", e2="nao", e3="nao", e4="parcial", e5="parcial", e6="nao", e7="nao", s1="sim", s2="sim", s3="parcial", s4="nao", s5="nao", s6="parcial", g1="nao", g2="sim", g3="parcial", g4="sim", g5="nao", g6="sim"),
      "ind": {"ano": "2025", "energia": "38000", "energiaRenov": "45", "agua": "120000", "residuos": "2600", "reciclados": "41", "empregados": "3100", "mulheresLid": "52", "difSalarial": "11", "acidentes": "1,2", "treinamento": "14"},
      "rel": {"padrao": "cbps", "contato": "esg@exemplo-epsilon.com.br (fictício)",
        "msg": "EXEMPLO de mensagem da diretoria: em 2025, uma oficina subcontratada por um fornecedor foi flagrada com trabalhadores em condição análoga à escravidão. Rompemos o contrato, indenizamos os trabalhadores com o fornecedor e criamos um programa de auditoria de 100% das oficinas.",
        "destaques": "EXEMPLO: 52% de mulheres na liderança\nEXEMPLO: Programa de auditoria de oficinas lançado em 2025",
        "compromissos": "EXEMPLO: Auditar 100% das oficinas de costura da cadeia | 2026 | 18% em 2025\nEXEMPLO: Inventário de emissões com escopo 3 | 2026 | não iniciado",
        "casos": "EXEMPLO Remediação: 23 trabalhadores resgatados receberam verbas e apoio de reinserção, custeados pelo fornecedor e pela empresa."}},
    "esg_mat": {"temas": M(
        dhcad=("neg_real", "5", "3", "5", "", {"curto": ("5", "4"), "medio": ("4", "4")}, "EXEMPLO: trabalho análogo à escravidão e infantil em oficinas da cadeia.", {"inv": "5", "cli": "5", "com": "5"}),
        forn=("neg_real", "4", "4", "3", "", {"curto": ("4", "4")}, "EXEMPLO: oficinas sem homologação; rastreio só até o N1."),
        dados=("neg_real", "3", "4", "2", "", {"curto": ("3", "3")}, "EXEMPLO: incidente de vazamento de dados de clientes em 2025."),
        divers=("pos", "4", "3", "", "4", {"medio": ("2", "3")}, "EXEMPLO: liderança majoritariamente feminina."),
        clima=("neg_pot", "2", "3", "2", "3", {"medio": ("2", "3")}, "EXEMPLO: sem inventário; pressão de investidores."),
        resid=("neg_pot", "3", "3", "2", "3", {"medio": ("3", "2")}, "EXEMPLO: descarte de roupas e embalagens.")),
      "limiar": "2,5", "em": T},
    "esg_coleta": {**R(**{"br-lgpd": ("respondido", "Incidente de vazamento de dados de 12 mil clientes em 2025, comunicado à ANPD; plano de correção em curso."),
        "s1-base-conf": ("respondido", "Primeiro relatório: ainda não atende a todos os requisitos; omissões no índice.")}),
      "gov": {"cons": "", "dir": "4", "dirM": "2", "dirSub": "0", "remESG": "0"}},
    "esg_ghg": ghg([{"escopo": 2, "cat": "Eletricidade comprada · por localização (fator médio do SIN/MCTI)", "desc": "EXEMPLO 120 lojas e centro de distribuição", "qtd": "38000", "fatorId": "f2"}],
                   [{"tipo": "tr_rep", "desc": "EXEMPLO Boicote e perda de clientes após o caso de trabalho escravo", "horiz": "curto", "prob": "4", "efeito": "R$ 15 a 40 mi/ano de vendas", "resp": "Programa de auditoria e transparência da cadeia"}], []),
    "esg_fin": fin(40, [(9.0, 1.2, 7.0), (6.5, 0.9, 5.5)], {"r0": "-2", "r0_j": "EXEMPLO: queda de vendas e custo do programa de auditoria"}),
    "esg_viab": {"taxa": {"origem": "wacc"}, "projetos": [{"id": "p1", "nome": "EXEMPLO Auditoria de 100% das oficinas", "pilar": "S", "capex": "3,5", "vida": "5", "economia": "0", "receita": "1,8", "om": "0,9"},
        {"id": "p2", "nome": "EXEMPLO Energia solar nas lojas de rua", "pilar": "E", "capex": "6", "vida": "20", "economia": "1,0", "om": "0,08", "tco2": "900"}], "em": T},
    "esg_docs": D(rec=["cnpj", "unid", "codigo", "lgpd", "bal", "dfs", "energia", "pessoal", "folha", "transp", "sst", "forn"])}})

# respostas às exigências das normas (fictícias), conforme a maturidade de cada caso
import sys; sys.path.insert(0, AQUI); from respostas_casos import respostas
MATERIAIS = {"alfa": ["clima", "biod", "forn", "dhcad", "comun", "agua", "cons"], "beta": [], "gama": ["polu", "sst", "clima", "agua", "comun", "resid", "biod", "dhcad", "forn"], "delta": ["clima", "comun", "sst", "forn"], "epsilon": ["dhcad", "biod", "forn", "dados", "divers"]}
# respostas às perguntas da Base inicial (níveis da B3: essenciais, Anexo ASG, Nível 2/Novo Mercado, ISE)
BASE_RESP = {
  "alfa": dict(e8="sim", e9="sim", s7="sim", s8="parcial", g7="sim", g8="nao", a1="sim", a2="sim", a3="sim", a4="sim", a5="sim", a6="sim", a7="sim",
               n1="sim", n2="sim", n3="sim", n4="sim", n5="sim", n6="parcial", n7="sim"),
  "beta": dict(e8="parcial", e9="sim", s7="nao", s8="nao", g7="nao", g8="nao"),
  "gama": dict(e8="parcial", e9="parcial", s7="sim", s8="nao", g7="parcial", g8="sim", a1="nao", a2="nao", a3="parcial", a4="nao", a5="nao", a6="nao", a7="parcial",
               n1="sim", n2="nao", n3="parcial", n4="parcial", n5="nao", n6="nao", n7="sim"),
  "delta": dict(e8="sim", e9="sim", s7="sim", s8="sim", g7="sim", g8="nao", a1="sim", a2="sim", a3="sim", a4="sim", a5="sim", a6="sim", a7="sim",
                n1="sim", n2="sim", n3="sim", n4="sim", n5="sim", n6="sim", n7="sim", i1="sim", i2="sim", i3="sim", i4="sim", i5="sim", i6="sim", i7="sim", i8="sim"),
  "epsilon": dict(e8="nao", e9="parcial", s7="parcial", s8="nao", g7="nao", g8="nao")}
ADMIN = {"alfa": ("EXEMPLO Marina Duarte", "Diretora de Sustentabilidade"), "beta": ("EXEMPLO Paulo Siqueira", "Gerente Administrativo"), "gama": ("EXEMPLO Roberto Lins", "Diretor de Relações com Investidores"),
         "delta": ("EXEMPLO Helena Prado", "Diretora de ESG e Relações com Investidores"), "epsilon": ("EXEMPLO Carla Mendes", "Gerente de Compras e Sustentabilidade")}
for c in CASOS:
    e = c["config"]["esg_empresa"]; e["respostas"].update(Q(**BASE_RESP[c["id"]]))
    if c["id"] == "delta": e["ise"] = True
    n, cg = ADMIN[c["id"]]
    e["cad"] = {"nome": c["nome"], "admin": n, "adminCargo": cg, "adminEmail": "contato@exemplo.com.br",
                "equipe": [{"nome": "EXEMPLO Equipe Ambiental", "area": "E"}, {"nome": "EXEMPLO Equipe de Pessoas", "area": "S"}, {"nome": "EXEMPLO Jurídico e RI", "area": "G"}]}
TODOS = ["clima", "polu", "agua", "biod", "resid", "sst", "trab", "divers", "capac", "dhcad", "comun", "cons", "dados", "etica", "gov", "forn", "econ", "inov"]
for c in CASOS:
    if c["id"] in ("alfa", "delta"):   # matriz validada de empresa madura: todos os temas avaliados (não materiais com justificativa)
        T = c["config"]["esg_mat"]["temas"]
        for t in TODOS:
            if t not in T: T[t] = {"val": "nao", "just": "EXEMPLO: avaliado pelo comitê como não material (impacto e efeito financeiro baixos para o negócio)."}
for c in CASOS:
    col = c["config"].setdefault("esg_coleta", {}); req = col.setdefault("req", {})
    req.update(respostas(c["id"], c["config"]["esg_empresa"]["porte"], MATERIAIS[c["id"]], set(req)))
# ---------- stakeholders: mapa, consulta (respostas por grupo) e registro de engajamento ----------
SH = {"alfa": [("inv", "EXEMPLO Fundos ESG e bancos financiadores", 5, 4), ("cli", "EXEMPLO Redes varejistas e importadores europeus", 5, 5), ("col", "EXEMPLO Empregados das fábricas", 3, 4), ("forn", "EXEMPLO Cooperativas de grãos e café", 3, 4), ("com", "EXEMPLO Comunidades vizinhas às origens no Cerrado", 2, 5), ("gov", "EXEMPLO Órgãos ambientais estaduais", 4, 3)],
      "beta": [("cli", "EXEMPLO Indústrias de alimentos (clientes)", 5, 4), ("col", "EXEMPLO Empregados", 3, 4), ("forn", "EXEMPLO Cooperativas de catadores", 2, 5), ("com", "EXEMPLO Associação de moradores do distrito industrial", 2, 3), ("gov", "EXEMPLO Prefeitura e CETESB", 4, 2)],
      "gama": [("inv", "EXEMPLO Acionistas e debenturistas", 5, 4), ("com", "EXEMPLO Comunidade quilombola do entorno da mina", 4, 5), ("com", "EXEMPLO Associação de pescadores do rio", 3, 5), ("col", "EXEMPLO Empregados e terceirizados", 3, 5), ("gov", "EXEMPLO Agência Nacional de Mineração e órgão ambiental", 5, 4), ("cli", "EXEMPLO Siderúrgicas compradoras", 4, 3)],
      "delta": [("inv", "EXEMPLO Investidores de títulos verdes", 5, 5), ("com", "EXEMPLO Comunidades dos parques eólicos", 3, 4), ("cli", "EXEMPLO Consumidores livres de energia", 4, 4), ("gov", "EXEMPLO ANEEL e órgãos ambientais", 5, 3), ("col", "EXEMPLO Empregados", 3, 4), ("forn", "EXEMPLO Fabricantes de aerogeradores", 3, 3)],
      "epsilon": [("cli", "EXEMPLO Consumidores e marcas parceiras", 4, 4), ("forn", "EXEMPLO Oficinas de costura terceirizadas", 2, 5), ("col", "EXEMPLO Empregados das lojas", 2, 4), ("com", "EXEMPLO ONGs de direitos trabalhistas", 3, 5), ("gov", "EXEMPLO Ministério do Trabalho", 4, 3)]}
ENG = {"alfa": [("2025-03-12", "pesquisa", "cli", "concluido", ["biod", "clima"], "EXEMPLO: questionário de clientes europeus sobre rastreabilidade e desmatamento (EUDR).", "EXEMPLO: plano de rastreio até a origem apresentado aos clientes."),
                ("2025-06-05", "oficina", "com", "concluido", ["biod", "comun"], "EXEMPLO: oficina com lideranças das comunidades das origens.", "EXEMPLO: canal de escuta e visitas semestrais."),
                ("2025-09-18", "reclamacao", "com", "respondido", ["agua"], "EXEMPLO: reclamação sobre uso de água de irrigação em fornecedor.", "EXEMPLO: vistoria feita e outorga do fornecedor conferida.")],
       "beta": [("2025-05-10", "reuniao", "forn", "concluido", ["resid"], "EXEMPLO: reunião com cooperativas sobre preço e segurança.", "EXEMPLO: contrato com preço mínimo e kit de EPI.")],
       "gama": [("2025-02-20", "audiencia", "com", "concluido", ["comun", "agua"], "EXEMPLO: audiência pública sobre ampliação da barragem.", "EXEMPLO: estudo de ruptura apresentado e plano de emergência discutido."),
                ("2025-08-02", "reclamacao", "com", "aberto", ["agua", "comun"], "EXEMPLO: comunidade quilombola relata turbidez no rio após chuvas.", ""),
                ("2025-10-14", "reuniao", "inv", "concluido", ["sst", "agua"], "EXEMPLO: reunião com investidores sobre segurança de barragens.", "EXEMPLO: cronograma de descaracterização divulgado.")],
       "delta": [("2025-04-08", "visita", "com", "concluido", ["comun", "biod"], "EXEMPLO: visita às comunidades dos parques eólicos.", "EXEMPLO: programa de arrendamento e investimento social mantido."),
                 ("2025-07-21", "pesquisa", "inv", "concluido", ["clima"], "EXEMPLO: consulta a investidores de títulos verdes.", "EXEMPLO: relatório de alocação publicado.")],
       "epsilon": [("2025-09-30", "denuncia", "forn", "andamento", ["dhcad", "trab"], "EXEMPLO: denúncia de jornada exaustiva em oficina terceirizada.", "EXEMPLO: auditoria contratada.")]}
import hashlib
def _h(*x): return int(hashlib.md5("|".join(map(str, x)).encode()).hexdigest()[:8], 16)
for c in CASOS:
    cid = c["id"]; L = [{"id": f"sh{i+1}", "nome": n, "grupo": g, "inf": str(inf), "int": str(it), "canal": ["reunião trimestral", "pesquisa anual", "canal de denúncias", "visitas semestrais"][i % 4]} for i, (g, n, inf, it) in enumerate(SH[cid])]
    E = [{"id": f"en{i+1}", "data": d_, "tipo": t, "grupo": g, "quem": next((x["id"] for x in L if x["grupo"] == g), ""), "st": st, "temas": tm, "resumo": r, "enc": e_, "em": d_ + "T12:00:00.000Z"} for i, (d_, t, g, st, tm, r, e_) in enumerate(ENG[cid])]
    c["config"]["esg_partes"] = {"lista": L, "eng": E}
    mat = c["config"]["esg_mat"]; T = mat.setdefault("temas", {}); grupos = [g for g in ["inv", "col", "cli", "forn", "com", "gov"] if any(x["grupo"] == g for x in L)][:4]
    for t in list(T):
        if T[t].get("inc") is False or (T[t].get("val") == "nao" and not T[t].get("tipo") and not T[t].get("impSimples")): continue
        P = dict(T[t].get("partes") or {}); R = {}
        for g in grupos:
            base = float(P.get(g) or (2 + _h(cid, t, g) % 7 / 2))   # 2 a 5
            n = 3 + _h(cid, g) % 6
            R[g] = [max(0, min(5, round(base + ((_h(cid, t, g, k) % 5) - 2) / 2, 1))) for k in range(n)]
            P[g] = str(round(sum(R[g]) / n, 1))
        T[t]["partes"] = P; T[t]["partesResp"] = R
    mat["pesoPartes"] = "20" if cid in ("alfa", "gama", "delta") else "10"

js = "/* ================= 5 CASOS DE DEMONSTRAÇÃO DE PONTA A PONTA (gerado por ferramentas/gerar_casos.py) =================\n" \
     "   Todos FICTÍCIOS e marcados EXEMPLO. Painel › Casos de exemplo troca a empresa avaliada no modo local. */\n"
js += "window.ESG_CASOS = " + json.dumps(CASOS, ensure_ascii=False).replace("</", "<\\/") + ";\n"
js += open(os.path.join(AQUI, 'casos_tela.js')).read()
open(SAIDA, 'w').write(js)
print("gerado", os.path.relpath(SAIDA), len(js) // 1024, "KB ·", ", ".join(c["id"] for c in CASOS))
