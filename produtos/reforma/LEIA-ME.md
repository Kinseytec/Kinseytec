# KinseyTec – Reforma Tributária

Sistema próprio da reforma tributária (EC 132/2023, LC 214/2025): cadastro da empresa pelo CNPJ, importação e leitura
automática dos documentos (XML, SPED, ECD, ECF, planilhas, contratos), apuração comparada hoje × 2026–2033, créditos,
erros e oportunidades, contratos, dossiê completo em PDF, prospecção nos 20 segmentos, proposta de trabalho, Kim
(assistente e notícias) e o curso com vídeo para o YouTube.

O segmento `tributario` herda o código do M&A (`"base": "ma/capital"` no seg.json): os módulos da reforma
(`produtos/ma/segmentos/capital/app/reforma*.js`) são os mesmos nos dois sistemas. `app/reforma_app.js` deixa só a
reforma na tela. Projeto Firebase próprio: **kinseytec-reforma** (banco, usuários e arquivos separados do M&A).

```bash
python3 ferramentas/construir.py reforma tributario
```
