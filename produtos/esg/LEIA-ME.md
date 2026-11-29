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

## Abas internas da tela ESG

Painel (notas, próximos passos, red flags) · Empresa (perfil, modo, setor SASB, diagnóstico de práticas, indicadores) ·
Materialidade (dupla, todas as bases, validação com ata e período anterior) · Coleta (requisitos por norma, com
situação, resposta, evidência, responsável, prazo, histórico e preenchimento com os dados do sistema; planilha .csv) ·
Clima e GEE (fatores com fonte, escopos, riscos climáticos, métricas e metas) · Governança e B3 (só grandes:
pratique ou explique, diversidade, ISE B3) · Índices (IFRS/CBPS ou VSME, GRI, ESRS, SASB, ODS, FR/B3) ·
Relatório (prontidão, PDF por modo no padrão dos relatórios de referência, versão congelada com SHA-256, pacote do auditor) ·
Documentos (o que a empresa envia, com upload ou link) · Links e respostas (link automático, questionário em arquivo,
caixa de respostas) · Financeiro e valuation (balancetes, demonstrações, ECD/ECF, GRI 201-1, intensidades, FCD,
múltiplos, ponte EV → equity e efeito financeiro de riscos climáticos, com os núcleos KT_FIN e KT_VALN do M&A).

Base normativa, situação regulatória e fontes: [NORMAS.md](NORMAS.md).

Metodologia: [segmentos/corporativo/fb/ESG_METODOLOGIA.md](segmentos/corporativo/fb/ESG_METODOLOGIA.md).

## Observações

- `app/esg.js` é cópia fiel do método ESG usado no M&A (`produtos/ma/segmentos/capital/app/esg.js`): ao mudar o
  método, mudar nos dois.
- A tela ESG ainda está só em português (o resto do sistema segue o PT/EN do núcleo).
- O risco típico do setor da cadeia (esg.js) usa o padrão multissetor; o setor SASB escolhido na aba ESG entra na
  materialidade da empresa.
- Fatores de emissão nunca ficam no código: são carregados na tabela de fatores, com fonte, ano e versão.
