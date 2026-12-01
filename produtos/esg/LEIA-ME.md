# KinseyTec – ESG

Dois sistemas no mesmo produto:

| Segmento | Sistema | Foco |
|---|---|---|
| `corporativo` | KinseyTec – ESG (`kinseytec-esg`) | ESG da empresa com a diligência completa da cadeia (auditoria, Jurídico) |
| `sustentabilidade` | KinseyTec – ESG e Sustentabilidade (`kinseytec-esg-sustentabilidade`) | somente ESG: relatórios completos de sustentabilidade, globo natureza, painel ESG por empresa |

O segmento `sustentabilidade` herda tudo do `corporativo` (`"base": "esg/corporativo"` no seg.json) e acrescenta
`app/esgs_natureza.js` (globo natureza, paleta ouro e verdes, painel ESG ao tocar na empresa, sem as abas de
auditoria e Jurídico). Construção: `python3 ferramentas/construir.py esg todos`.

Padrão do relatório, documentos e perguntas: [MODELO_RELATORIO.md](MODELO_RELATORIO.md).

Um sistema KinseyTec, empresa do grupo KinseyBR. Avaliação ESG de uma empresa **e** da cadeia de suprimentos dela,
sobre o núcleo comum da plataforma (órbita N1–N2–N3, diligência dos fornecedores, consultas públicas, satélite,
Portal do Fornecedor, Jurídico, relatórios em PDF, vários clientes com isolamento de dados).

- N0 · **Empresa avaliada** (o cliente contratante): práticas ESG próprias, indicadores e relatório de sustentabilidade
- N1 · **Fornecedores diretos** (indústria, distribuidor, prestador de serviço, transportadora)
- N2 · **Subfornecedores** (terceirizados, intermediários, beneficiadores, cooperativas)
- N3 · **Origens** das matérias-primas (produtor rural, extração/mineração, fabricante de insumo, reciclagem)

Segmento: `segmentos/corporativo/` (seg.json, data.js, seed.js e app/: esg.js, esgc_catalogo.js, esg_corp.js, esgc_mat.js, esgc_coleta.js, esgc_ghg.js, esgc_rel.js).
Construção: `python3 ferramentas/construir.py esg corporativo` → `dist/KinseyTec_ESG_Firebase.zip`.
Projeto Firebase: `kinseytec-esg` (criar no console antes da primeira publicação, como nos demais sistemas).

## Dois modos (escolha na aba ESG › Empresa, com sugestão automática)

| | Pequenas e médias | Grandes e listadas na B3 |
|---|---|---|
| Base | VSME (EFRAG) módulo básico B1–B11 e, se quiser, abrangente C1–C9, adaptado ao Brasil | CBPS 01 e 02 (IFRS S1 e S2), regime CVM (Res. 193, 217–219 e 244), FR item 1.9, Anexo ASG e ISE B3, GRI, ESRS, SASB |
| Materialidade | 12 temas, uma nota de 0 a 5 por lente | 18 temas, impacto por escala, alcance, irremediabilidade e probabilidade; financeira por horizonte; partes interessadas |
| GEE | escopos 1 e 2 (escopo 3 opcional) | escopos 1, 2 (localização e escolha de compra) e 3 (15 categorias), 7 métricas transversais |
| Relatório | relatório VSME enxuto | relatório CBPS 01/02 + GRI com declaração de conformidade, índices e asseguração |

Sugestão automática: listada, receita bruta acima de R$ 300 milhões ou 250 empregados ou mais → Grandes e listadas.

## Flags da tela ESG

| Flag | Conteúdo |
|---|---|
| Base inicial | ponto de partida: cadastro (empresa, administrador, equipe), perguntas E/S/G por nível da B3 (essenciais, Anexo ASG e FR 1.9, Nível 2 e Novo Mercado, ISE), importação de vários documentos com identificação automática e matriz de pontuação e de risco que alimenta as outras flags |
| Painel | notas, próximos passos, red flags, cadeia; Monitoramento, Plano de ação, Campanha de fornecedores, Benchmark |
| Valuation | Resumo e relatório (PDF e PowerPoint), Financeiro e valuation, Comparáveis da B3 (CVM), Viabilidade econômica, Financiamento verde |
| Carbono | Crédito de carbono (Lei 15.042/2024), Neutralização e viabilidade, Mapa da área (INPE), Dossiê e contrato, Registro de créditos, Mercado regulado (SBCE) |
| E · Ambiental | visão ambiental (notas, red flags, temas, perguntas, indicadores, requisitos, documentos, cadeia, normas, PDF) e Clima e GEE |
| S · Social | visão social (o mesmo, para o pilar social) |
| G · Governança | visão de governança, Governança e B3 (grandes), Financeiro e valuation, Viabilidade econômica (VPL, TIR, payback, custo de abatimento, MACC) |
| Materialidade | dupla materialidade com todas as bases |
| Stakeholders | mapa de influência × interesse, consulta por grupo, resultado (empresa × stakeholders) e registro de engajamento e reclamações |
| Relatórios | relatório de sustentabilidade pela norma escolhida (CBPS 01/02, GRI 2021, VSME, Relato Integrado), índices, Frameworks (cobertura e aderência a TNFD, TCFD, Taxonomia Sustentável Brasileira, CDP, SBTi, Pacto Global e Princípios do Equador), versão congelada e pacote do auditor |
| Dados da empresa | perfil e modo, documentos, coleta de requisitos, links e respostas |

Base normativa, situação regulatória e fontes: [NORMAS.md](NORMAS.md).

Metodologia: [segmentos/corporativo/fb/ESG_METODOLOGIA.md](segmentos/corporativo/fb/ESG_METODOLOGIA.md).

## Observações

- `app/esg.js` é cópia fiel do método ESG usado no M&A (`produtos/ma/segmentos/capital/app/esg.js`): ao mudar o
  método, mudar nos dois.
- A tela ESG ainda está só em português (o resto do sistema segue o PT/EN do núcleo).
- O risco típico do setor da cadeia (esg.js) usa o padrão multissetor; o setor SASB escolhido na aba ESG entra na
  materialidade da empresa.
- Fatores de emissão nunca ficam no código: são carregados na tabela de fatores, com fonte, ano e versão.

## Skill "KinseyTec ESG e Sustentabilidade" (versão com a etapa 1)

A skill recomenda criar o ESG num repositório próprio (`kinseytec-esg`), separado dos sistemas de commodities, a
partir do roteiro de 10 etapas. Neste repositório único da plataforma, o ESG está em `produtos/esg/` e já cobre o
roteiro: identidade e abas, perfil e perímetro, catálogo e coleta, materialidade, GEE, riscos climáticos, governança e
B3, métricas e metas, índices e relatório com versão congelada. Diferenças em relação ao roteiro da skill: o relatório
sai em PDF (sem PowerPoint), as unidades do perímetro ficam no cadastro da cadeia e há uma empresa por cliente.
Lições da etapa 1 aplicadas: chave própria do modo local, rótulos curtos no celular, `#b-jur` preservado ao esconder
abas, ids únicos nos estilos injetados.

