# KinseyTec – ESG

Um sistema KinseyTec, empresa do grupo KinseyBR. Avaliação ESG de uma empresa **e** da cadeia de suprimentos dela,
sobre o núcleo comum da plataforma (órbita N1–N2–N3, diligência dos fornecedores, consultas públicas, satélite,
Portal do Fornecedor, Jurídico, relatórios em PDF, vários clientes com isolamento de dados).

- N0 · **Empresa avaliada** (o cliente contratante): práticas ESG próprias, indicadores e relatório de sustentabilidade
- N1 · **Fornecedores diretos** (indústria, distribuidor, prestador de serviço, transportadora)
- N2 · **Subfornecedores** (terceirizados, intermediários, beneficiadores, cooperativas)
- N3 · **Origens** das matérias-primas (produtor rural, extração/mineração, fabricante de insumo, reciclagem)

Segmento: `segmentos/corporativo/` (seg.json, data.js, seed.js, app/esg.js e app/esg_corp.js).
Construção: `python3 ferramentas/construir.py esg corporativo` → `dist/KinseyTec_ESG_Firebase.zip`.
Projeto Firebase: `kinseytec-esg` (criar no console antes da primeira publicação, como nos demais sistemas).

## O que a aba ESG faz

| Bloco | Conteúdo |
|---|---|
| Notas | consolidada = 60% empresa + 40% cadeia (máximo 59 com red flag alta); E, S e G da empresa e da cadeia |
| Red flags e plano de ação | da empresa (passivo ambiental, licença, conflito com comunidades, integridade…) e da cadeia (EUDR, terra indígena, rastreio, fornecedores críticos, temas de prioridade máxima), com a ação recomendada |
| Materialidade | matriz de dupla materialidade da empresa: a da cadeia + lacunas de prática + risco típico do setor |
| Práticas da empresa | 19 perguntas ligadas aos 6 temas (sim, parcial, não, não se aplica) e o setor da empresa |
| Indicadores | emissões escopos 1, 2 e 3, energia renovável, água, resíduos, empregados, mulheres na liderança, acidentes, treinamento |
| Aderência | IFRS S1 e S2 (CVM 193/2023), GRI, mercado regulado de carbono (Lei 15.042/2024), EUDR, CSDDD, Lei Anticorrupção |
| Saídas | relatório de sustentabilidade (PDF), notas da cadeia (.csv), matriz da cadeia e pacote **kinseytec-esg-cadeia** para a aba ESG do M&A |

Metodologia: [segmentos/corporativo/fb/ESG_METODOLOGIA.md](segmentos/corporativo/fb/ESG_METODOLOGIA.md).

## Observações

- `app/esg.js` é cópia fiel do método ESG usado no M&A (`produtos/ma/segmentos/capital/app/esg.js`): ao mudar o
  método, mudar nos dois.
- A tela ESG ainda está só em português (o resto do sistema segue o PT/EN do núcleo).
- O risco típico do setor da cadeia (esg.js) usa o padrão multissetor; o setor escolhido na aba ESG entra na
  materialidade da empresa.
