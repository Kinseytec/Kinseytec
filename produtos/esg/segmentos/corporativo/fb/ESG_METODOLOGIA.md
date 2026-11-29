# Metodologia ESG · cadeias, M&A e KinseyTec – ESG

## Temas (base ESRS e GRI 13)

| Id | Tema | Pilar | O que entra |
|---|---|---|---|
| bio | Clima e biodiversidade | E | desmatamento, satélite, embargos, CAR, áreas protegidas, Código Florestal |
| pol | Poluição e resíduos | E | licença ambiental, MTR, resíduos, agrotóxicos |
| trab | Trabalho na cadeia | S | Cadastro de Empregadores do MTE, trabalho infantil, eSocial, EPI, jornada |
| com | Comunidades e povos tradicionais | S | terra indígena, quilombolas, conflitos |
| cond | Conduta e integridade | G | CEIS, CNEP, PEP, sócios, processos, dívidas, Jurídico, pagamentos em espécie ou a terceiros |
| orig | Rastreabilidade da origem | G | notas fiscais (SEFAZ), balanço de volume, confirmações, preço, existência, listas de fornecedores |

## Nota por empresa (0 a 100)

1. Cada risco apurado tem pontos (1 a 6) e é classificado num tema.
2. Impacto do tema = pontos ÷ 2, arredondado, no máximo 5.
3. Nota do pilar = 100 − 18 × (maior impacto do pilar) − 2 × (soma dos impactos do pilar), mínimo 0.
4. Nota ESG = 0,35 × Ambiental + 0,35 × Social + 0,30 × Governança.
5. Faixas: 75 a 100 bom · 50 a 74 atenção · 0 a 49 crítico.
6. Empresa sem nenhum dado ainda ("em avaliação") não entra nas médias.

## Matriz de dupla materialidade (na cadeia)

- Impacto do tema = média dos impactos × 1,6 + risco típico do setor (0 a 2) + 2 × parcela de fornecedores com impacto 3+ (máximo 5).
- Relevância financeira = 5 × parcela do volume comprado de fornecedores com impacto 3+ + metade do risco do setor (máximo 5).
- Tema material: impacto ou relevância financeira a partir de 2,5.
- Quadrantes:
  - Prioridade máxima (ambos ≥ 2,5);
  - Impacto alto (só impacto);
  - Exposição financeira (só financeira);
  - Monitorar (nenhum).

## No KinseyTec – ESG (empresa avaliada)

| Item | Regra |
|---|---|
| Nota da cadeia | média das notas dos fornecedores N1, N2 e N3 com dados (método acima) |
| Nota da empresa | questionário de 19 práticas: sim = 1, parcial = 0,5, não = 0 (perguntas de risco invertidas: e7, s2, s5); média por pilar × 100; nota = 35% E + 35% S + 30% G sobre os pilares respondidos |
| Nota consolidada | 60% empresa + 40% cadeia; só uma delas quando falta a outra |
| Teto | com red flag alta, nota consolidada máxima de 59 |
| Materialidade da empresa | impacto = impacto do tema na cadeia + 2 × lacuna de prática do tema + 0,5 × risco do setor; financeira = relevância financeira na cadeia + 0,75 × risco do setor + lacuna de prática (máximo 5; material a partir de 2,5) |

### Red flags

| Red flag | Nível | Origem |
|---|---|---|
| Passivo ambiental, área contaminada ou autuação ambiental (e7 = sim) | alta | empresa |
| Unidades sem licença ambiental válida (e1 = não) | alta | empresa |
| Conflito com comunidades (s5 = sim) | alta | empresa |
| Processos trabalhistas ou autuações do MTE (s2 = sim) | média | empresa |
| Sem inventário de emissões (e2 = não) | média | empresa |
| Sem programa de integridade ou canal de denúncias | média | empresa |
| Fornecedores não avaliados em direitos humanos (s4 = não) | média | empresa |
| Origens com desmatamento após 31/12/2020 (EUDR) | alta | cadeia |
| Origens em terra indígena, quilombola ou UC | alta | cadeia |
| Origens não verificadas por satélite | média | cadeia |
| Rastreio N1 → N3 abaixo de 80% | média | cadeia |
| Fornecedores com nota < 50 | alta se ≥ 20% dos avaliados, senão média | cadeia |
| Tema material de prioridade máxima | alta | materialidade |

### Pacote para o M&A (`kinseytec-esg-cadeia`, versão 1)

Botão **Exportar para M&A** (exige o CNPJ da empresa em Usuários → Cliente contratante). Leva o resumo da cadeia
(nota, E, S, G, níveis, faixas, satélite/EUDR, rastreio e temas) e os fornecedores com CNPJ (pessoas físicas ficam
de fora), além do resumo da empresa (`resumo.empresa`). Importado na aba ESG do M&A, liga-se ao target pelo CNPJ.

Pré-análise automática: não substitui diligência ambiental de campo nem asseguração independente do relatório.
