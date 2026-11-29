# Metodologia ESG · cadeias e M&A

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

## No M&A

| Item | Regra |
|---|---|
| Nota própria do target | nota ESG do dossiê do target. Se ele é fornecedor numa cadeia exportada, 70% dossiê + 30% pior nota dele nas cadeias |
| Nota da cadeia | nota média do pacote cujo CNPJ do cliente é o CNPJ do target |
| Nota consolidada | 60% própria + 40% cadeia; só uma delas quando falta a outra |
| Teto | com red flag alta, nota consolidada máxima de 59 |

### Red flags vindas da cadeia

| Red flag | Nível | Tema | Recomendação para o contrato |
|---|---|---|---|
| Produtores com desmatamento após 31/12/2020 (EUDR) | alta | bio | condição precedente de exclusão e geolocalização de 100% da origem; garantia de cadeia livre de desmatamento |
| Terra indígena ou UC de proteção integral | alta | com | garantia sobre áreas protegidas; exclusão antes do fechamento |
| Tema material de prioridade máxima | alta | do tema | conforme o tema |
| Fornecedores com nota < 50 | alta se ≥ 20% da cadeia, senão média | cond | ajuste de preço ou escrow; programa de integridade pós-fechamento |
| Produtores não verificados por satélite | média | orig | completar o rastreio (condição precedente ou pós-fechamento) |
| Rastreio N1 → N3 abaixo de 80% | média | orig | completar o rastreio e confirmar volumes com notas fiscais |
| Nota média da cadeia < 50 | média | cond | ajuste de preço ou escrow |
| Target com nota < 50 como fornecedor em cadeia monitorada | média | cond | ajuste de preço ou escrow |

### Tese ESG do investidor (`teseEsg`)

- `notaMin`: nota consolidada mínima. Abaixo dela, o target fica "fora da tese".
- `exclusoes`: `desmatamento` (bio), `trabalho` (trab), `comunidades` (com), `corrupcao` (cond), `poluicao` (pol). Uma red flag **alta** no tema exclui.
- `exigeCadeiaMonitorada`: o target precisa ter pacote de cadeia importado.

Pré-análise automática: não substitui diligência ambiental de campo nem verificação de terceira parte.
