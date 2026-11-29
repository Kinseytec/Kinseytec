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
| Materialidade da empresa | ver "Dupla materialidade da empresa" abaixo |

### Dupla materialidade da empresa (esgc_mat.js)

| Lente | Base | Cálculo (0 a 5) |
|---|---|---|
| Impacto | GRI 3, ESRS 1 | severidade = média de escala, alcance e irremediabilidade; real = severidade; potencial = severidade × probabilidade ÷ 5; temas sociais (direitos humanos): a severidade prevalece; positivo = média de escala e alcance × probabilidade ÷ 5 |
| Financeira | IFRS S1 / CBPS 01 | por horizonte (curto, médio, longo): probabilidade × magnitude ÷ 5; vale o maior |
| Partes interessadas | GRI 2-29, 3-1 | média ponderada (investidores 1,5; colaboradores, clientes e comunidade 1; fornecedores e governo 0,8); peso na nota definido pela empresa (padrão 0%) |
| Sugestão (tema não avaliado) | cadeia, SASB, práticas, IFRS S2 | impacto = impacto da cadeia × peso do tema na cadeia (1 nos temas da cadeia, 0,25 nos da operação) + 0,9 × relevância SASB do setor (0 a 2) + 1,2 × lacuna de prática; financeira = idem com a relevância financeira da cadeia, 0,6 × lacuna e +0,8 para clima no modo Grandes |

Material: impacto ou financeira ≥ limiar (padrão 2,5, configurável). Lente informada no relatório (dupla, impacto ou
financeira). Clima nunca sai da avaliação; não material exige justificativa. Validação com data e ata; período
anterior guardado para mostrar mudanças. Pequenas e médias: 12 temas e uma nota por lente.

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

### Viabilidade econômica de projetos ESG (esgc_viab.js)

| Item | Regra |
|---|---|
| Fluxos | ano 0: − investimento; anos 1 a vida útil: economia + receita − O&M (+ tCO2e evitadas × preço de carbono, se marcado e com fonte); último ano + valor residual. R$ mi, termos reais |
| Taxa | WACC do valuation ou taxa real informada com fonte |
| Indicadores | VPL, TIR (bisseção), payback simples e descontado, índice de lucratividade = (VPL + investimento) ÷ investimento |
| Custo de abatimento | − VPL sem receita de carbono ÷ (tCO2e evitadas por ano × vida útil), em R$/tCO2e; negativo = gera valor |
| Sensibilidade | VPL com fluxos −20% e +20% e com taxa ±2 p.p. |
| MACC | projetos ordenados pelo custo de abatimento; largura = tCO2e evitadas por ano |

