"""Respostas fictícias (EXEMPLO) às exigências das normas, por caso de demonstração.
Cada modelo usa as variáveis do caso; os casos mais fracos deixam lacunas de propósito, para o relatório mostrar as omissões."""
M = {
 # ---- VSME (pequenas e médias) ----
 "b1": "Relatório individual da {emp}, módulo {modulo}, exercício 2025, com as mesmas unidades das demonstrações financeiras.",
 "b2": "Políticas de meio ambiente e de segurança publicadas no site; metas de reciclagem e de energia renovável; ainda sem política de direitos humanos e de integridade.",
 "b3": "Consumo de energia de {energia} MWh ({renov}% renovável); emissões dos escopos 1 e 2 calculadas na aba Clima e GEE.",
 "b4": "Licença de operação com monitoramento de efluentes e emissões atmosféricas entregue ao órgão ambiental; nenhuma ultrapassagem de limite em 2025.",
 "b5": "Nenhuma unidade em área protegida ou sensível; área total de {area} ha, sendo 70% impermeabilizada.",
 "b6": "Captação de {agua} m³ de água da rede pública; a unidade não fica em área de estresse hídrico.",
 "b8": "{empregados} empregados registrados (CLT); rotatividade de 14% ao ano.",
 "b9": "Taxa de frequência de acidentes de {acidentes} por milhão de horas trabalhadas; nenhum óbito.",
 "b10": "Todos recebem acima do piso da categoria; diferença salarial entre mulheres e homens de {dif}%; cobertura de convenção coletiva de 100%; {trein} horas de treinamento por empregado.",
 "c1": "Fabricação de embalagens de papelão e plástico para alimentos e cosméticos; a sustentabilidade entra na estratégia pelo conteúdo reciclado e pela redução de plástico virgem.",
 "c2": "A política ambiental é coordenada pela diretoria industrial; a de segurança, pelo técnico de segurança; não há área de conformidade.",
 "c3": "Meta de 60% de energia renovável até 2027; ainda sem meta de redução de emissões.",
 "c4": "Risco de transição: clientes exigindo conteúdo reciclado e inventário de emissões; risco físico baixo.",
 "c5": "22% de mulheres na gestão; 35 trabalhadores terceirizados (limpeza e segurança).",
 "c7": "Nenhum incidente confirmado de direitos humanos na operação; as cooperativas de aparas ainda não foram avaliadas.",
 "c8": "A empresa não tem receita de armas, tabaco ou combustíveis fósseis.",
 "c9": "Não há conselho; a diretoria tem 1 mulher entre 4 diretores.",
 # ---- obrigações brasileiras ----
 "br-igual": "Relatório de Transparência Salarial publicado nos dois semestres; diferença salarial de {dif}% com plano de ação aprovado.",
 "br-nr1": "PGR atualizado com o inventário de riscos psicossociais e plano de ação por área.",
 "br-lgpd": "Encarregado (DPO) nomeado, inventário de dados concluído e plano de resposta a incidentes testado.",
 "br-integ": "Programa de integridade com análise de riscos, código de conduta, treinamento anual e diligência de terceiros.",
 "br-lic": "Todas as unidades com licença de operação válida; condicionantes acompanhadas no sistema de gestão ambiental.",
 # ---- regime CVM ----
 "cvm-opcao": "A companhia optou pelo relatório CBPS 01 e 02 a partir do exercício de 2025 (compromisso de 3 exercícios), conforme ata do conselho.",
 "cvm-assegur": "Asseguração {nivel} por {auditor}, auditor independente registrado na CVM.",
 "cvm-data": "Relatório divulgado em 20/03/2026, junto com as demonstrações financeiras de 2025.",
 # ---- IFRS S1 (CBPS 01) ----
 "s1-base-ent": "O relatório cobre a {emp} e controladas, exercício de 2025, mesmo perímetro das demonstrações financeiras.",
 "s1-base-conf": "A administração declara conformidade com o CBPS 01 e 02, sem alívios de transição.",
 "s1-base-fontes": "Foram consideradas as normas SASB do setor ({sics}), o GRI, o ESRS e as evidências da cadeia de fornecimento.",
 "s1-base-horiz": "Curto prazo: até 1 ano (orçamento); médio: 1 a 5 anos (plano estratégico); longo: acima de 5 anos (vida útil dos ativos).",
 "s1-base-julg": "Os principais julgamentos são os fatores de emissão do escopo 3 por gasto e as estimativas de efeito financeiro dos riscos climáticos.",
 "s1-gov-orgao": "O Conselho de Administração supervisiona os riscos e oportunidades de sustentabilidade, com apoio do {comite}.",
 "s1-gov-comp": "Dois conselheiros têm formação em sustentabilidade; o conselho recebe capacitação anual em clima.",
 "s1-gov-freq": "O {comite} se reúne a cada trimestre e reporta ao conselho; clima e cadeia são pauta fixa.",
 "s1-gov-dec": "Os riscos de sustentabilidade entram na aprovação de investimentos acima de R$ 10 milhões e nas aquisições.",
 "s1-gov-metas": "{remESG}% da remuneração variável dos executivos está ligada a metas de sustentabilidade.",
 "s1-gov-adm": "A diretoria de sustentabilidade coordena a gestão, com metas por área e reporte mensal ao diretor-presidente.",
 "s1-est-ro": "Os riscos e oportunidades materiais estão na matriz de materialidade, por horizonte.",
 "s1-est-cadeia": "Os riscos se concentram na cadeia de fornecimento e nas operações mais intensivas em energia.",
 "s1-est-decisao": "A estratégia prevê diversificação de fornecedores, eficiência energética e produtos de menor impacto.",
 "s1-est-fin-at": "Em 2025, os efeitos financeiros identificados foram custos de remediação e de adequação de fornecedores, sem ajuste relevante nos valores contábeis.",
 "s1-est-fin-ant": "Os efeitos esperados estão estimados na aba Financeiro e valuation (cenários com preço de carbono e riscos climáticos), com faixa.",
 "s1-est-resil": "A estratégia se mostrou resiliente nos cenários avaliados, com redução de margem limitada no cenário de transição acelerada.",
 "s1-ris-proc": "Matriz de riscos corporativos com riscos ESG avaliados por probabilidade e impacto, revisada anualmente.",
 "s1-ris-op": "As oportunidades são priorizadas pelo valor presente líquido e pelo alinhamento à estratégia (aba Viabilidade econômica).",
 "s1-ris-int": "Os riscos ESG estão integrados ao mapa de riscos corporativo e ao apetite a risco aprovado pelo conselho.",
 "s1-met-set": "Métricas SASB do setor ({sics}) apresentadas nos capítulos de indicadores.",
 "s1-met-metas": "Metas de emissões, rastreabilidade, segurança e diversidade, com ano-base, prazo e progresso no capítulo de compromissos.",
 # ---- IFRS S2 (CBPS 02) ----
 "s2-gov": "O {comite} supervisiona o plano de transição e as metas climáticas.",
 "s2-est-ro": "Riscos físicos e de transição e oportunidades registrados na aba Clima e GEE, com horizonte, probabilidade e efeito estimado.",
 "s2-est-trans": "Plano de transição com eficiência energética, energia renovável e mudança de combustíveis; sem uso de créditos de carbono na meta.",
 "s2-est-cen": "Análise qualitativa com cenários de 1,5 °C e 3 °C para 2030 e 2050.",
 "s2-ris": "Os riscos climáticos entram no processo corporativo de riscos, com análise de cenários a cada dois anos.",
 "s2-met-trans": "35% dos ativos (por valor contábil) estão expostos a riscos de transição (preço de carbono e combustíveis).",
 "s2-met-fis": "20% das unidades estão em regiões de risco físico alto (seca ou enchente).",
 "s2-met-op": "25% da receita vem de produtos ou serviços alinhados a oportunidades climáticas.",
 "s2-met-capex": "R$ {capex} milhões investidos em projetos de clima em 2025.",
 "s2-met-preco": "Preço interno de carbono de R$ 80 por tCO2e (fictício) usado na avaliação de investimentos.",
 "s2-met-rem": "{remESG}% da remuneração variável ligada a metas climáticas.",
 "s2-met-set": "Métricas de clima do guia setorial apresentadas no capítulo de emissões.",
 "s2-met-metas": "Metas climáticas com ano-base, ano-alvo, escopos e progresso no capítulo de compromissos; sem créditos de carbono.",
 # ---- GRI ----
 "gri-2-1": "{emp}, com sede em {local}; relatório anual, exercício de 2025.",
 "gri-2-6": "Atua no setor de {setor}; a cadeia de valor está mapeada até a origem das matérias-primas.",
 "gri-2-22": "A declaração do diretor-presidente está na mensagem da administração.",
 "gri-2-25": "Canal de denúncias independente e mecanismo de queixas para comunidades, com prazo de resposta de 30 dias.",
 "gri-2-29": "Consulta às partes interessadas (investidores, colaboradores, clientes, fornecedores e comunidade) feita para a matriz de materialidade.",
 "gri-3-1": "Materialidade com as duas lentes (impacto e financeira), validada pela administração.",
 # ---- Formulário de Referência e B3 ----
 "fr-asg-rel": "Pratica: relatório anual de sustentabilidade publicado no site de relações com investidores.",
 "fr-asg-met": "Pratica: CBPS 01 e 02 (IFRS S1 e S2) e GRI 2021.",
 "fr-asg-aud": "Pratica: asseguração {nivel} por auditor independente.",
 "fr-asg-mat": "Pratica: matriz de dupla materialidade e indicadores-chave no relatório.",
 "fr-asg-ods": "Pratica: os temas materiais estão ligados aos ODS no índice do relatório.",
 "fr-asg-tcfd": "Pratica: as recomendações da TCFD estão incorporadas pela IFRS S2.",
 "fr-asg-gee": "Pratica: inventário de emissões dos escopos 1, 2 e 3 publicado no relatório.",
 "b3-div-pol": "Pratica: as políticas de indicação e de remuneração consideram diversidade e metas ASG.",
 "b3-ise": "Autoavaliação por dimensão do ISE B3 registrada na aba Governança e B3.",
 "b3-ico2": "Inventário verificado por terceira parte, elegível à carteira ICO2.",
 "gee-reg": "Inventário publicado no Registro Público de Emissões com selo ouro.",
 "br-sbce": "Escopos 1 e 2 calculados no inventário; a empresa acompanha a regulamentação do mercado regulado de carbono e o cronograma do SBCE.",
 "s2-met-ghg": "Emissões brutas dos escopos 1, 2 (por localização) e 3 no inventário (aba Clima e GEE), pela abordagem de controle operacional.",
 "gri-3-3": "Cada tema material tem política, metas, indicadores e responsável, descritos no capítulo de temas materiais.",
 "b3-div-cons": "Pratica: {divcons}.",
 # ---- gestão dos temas materiais (GRI 3-3) ----
 "tm": "A {emp} gerencia o tema com política aprovada, metas anuais, indicadores acompanhados pelo {comite} e plano de ação para os impactos identificados.",
}
CASO = {
 "alfa": {"vars": {"divcons": "3 mulheres e 1 membro de comunidade sub-representada no conselho de administração", "emp": "Alfa Alimentos S.A.", "comite": "Comitê de Sustentabilidade", "sics": "Alimentos e bebidas", "setor": "alimentos", "local": "São Paulo/SP", "remESG": "15", "nivel": "limitada", "auditor": "EXEMPLO Auditores Independentes", "capex": "66", "dif": "7"},
          "pula": ["s1-base-conf", "b3-ico2", "gee-reg"], "pula_tm": []},
 "delta": {"vars": {"divcons": "4 mulheres e 2 membros de comunidades sub-representadas no conselho de administração", "emp": "Delta Energia Renovável S.A.", "comite": "Comitê de Sustentabilidade e Riscos", "sics": "Energia renovável", "setor": "energia renovável", "local": "Fortaleza/CE", "remESG": "25", "nivel": "razoável", "auditor": "EXEMPLO Auditores Independentes", "capex": "319", "dif": "3"},
          "pula": [], "pula_tm": []},
 "beta": {"vars": {"emp": "Beta Embalagens Ltda.", "modulo": "básico e abrangente", "energia": "9.800", "renov": "35", "area": "4", "agua": "41.000", "empregados": "220", "acidentes": "3,1", "dif": "14", "trein": "12"},
          "pula": ["br-integ", "br-igual"], "pula_tm": []},
 "gama": {"vars": {"divcons": "1 mulher no conselho e nenhum membro de comunidade sub-representada (explica: processo de sucessão em 2026)", "emp": "Gama Mineração S.A.", "comite": "Comitê de Riscos", "sics": "Metais e mineração", "setor": "mineração", "local": "Itabira/MG", "remESG": "5", "nivel": "limitada", "auditor": "EXEMPLO Auditores Independentes", "capex": "12", "dif": "22"},
          "pula": ["cvm-opcao", "cvm-data", "s1-base-conf", "s1-est-fin-at", "s1-est-fin-ant", "s1-est-resil", "s1-ris-op", "s1-met-metas", "s2-est-trans", "s2-est-cen", "s2-met-preco", "s2-met-op", "s2-met-trans", "fr-asg-ods", "b3-div-pol", "b3-ise", "b3-ico2", "gee-reg", "br-integ", "br-lic", "br-igual"], "pula_tm": ["comun", "dhcad", "sst"]},
 "epsilon": {"vars": {"divcons": "sem conselho; diretoria com 2 mulheres", "emp": "Épsilon Varejo de Moda Ltda.", "comite": "Comitê de Ética", "sics": "Vestuário, acessórios e calçados", "setor": "varejo de moda", "local": "São Paulo/SP", "remESG": "0", "nivel": "", "auditor": "", "capex": "6", "dif": "11"},
          "pula": ["cvm-assegur", "s1-base-conf", "s1-gov-comp", "s1-gov-metas", "s1-est-fin-ant", "s1-est-resil", "s1-met-metas", "s2-est-trans", "s2-est-cen", "s2-met-ghg", "s2-met-preco", "s2-met-rem", "s2-met-capex", "s2-met-trans", "s2-met-fis", "s2-met-op", "s2-met-metas", "fr-asg-aud", "fr-asg-gee", "fr-asg-tcfd", "gee-reg", "br-integ", "br-sbce"], "pula_tm": ["dhcad"]},
}
def respostas(caso, porte, materiais, ja):
    c = CASO[caso]; out = {}
    for k, t in M.items():
        if k == "tm" or k in c["pula"] or k in ja: continue
        if porte == "pme" and not (k.startswith("b") and k[1:].isdigit() or k.startswith("c") and k[1:].isdigit() or k.startswith("br-") or k == "gee-reg"): continue
        if porte == "grande" and (k[0] in "bc" and k[1:].isdigit()): continue
        try: out[k] = {"st": "respondido", "resp": "EXEMPLO: " + t.format(**c["vars"]), "fonte": "empresa"}
        except KeyError: pass
    for tm in materiais:
        if tm in c["pula_tm"] or ("tm-" + tm) in ja: continue
        out["tm-" + tm] = {"st": "respondido", "resp": "EXEMPLO: " + M["tm"].format(**{**{"comite": "comitê responsável"}, **c["vars"]}), "fonte": "empresa"}
    return out
