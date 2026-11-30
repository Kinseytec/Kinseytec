# KinseyTec – Reforma Tributária · como publicar

Sistema próprio, separado do M&A: banco de dados, usuários e arquivos próprios.
Projeto Firebase: **kinseytec-reforma** · endereço: **https://kinseytec-reforma.web.app**
Administradores gerais: **ia@kinsey.com.br** e **newton.kao@kinsey.com.br**

Tempo: cerca de 30 minutos na primeira vez; depois, 5 minutos por atualização. Tudo no navegador.

## Parte A · Criar o projeto no Firebase (uma vez)
1. Acesse **console.firebase.google.com** com a conta da Kinsey → **Adicionar projeto** → nome **kinseytec-reforma**.
   Se o Firebase mostrar um ID diferente (ex.: `kinseytec-reforma-a1b2c`), anote: o endereço do sistema será `https://ESSE_ID.web.app`.
2. **Plano Blaze** (canto inferior esquerdo → Fazer upgrade): necessário para as funções (notícias da reforma da Kim, leitura de arquivos). O uso normal fica na franquia gratuita ou custa centavos. Recomendado: alerta de orçamento de R$ 50 por mês.
3. **Authentication → Vamos começar → Método de login:** ative **Google** (e-mail de suporte ia@kinsey.com.br) e **E-mail/senha**.
4. **Firestore Database → Criar banco de dados** → modo de produção → **southamerica-east1 (São Paulo)**.
5. **Storage → Vamos começar** → modo de produção → **southamerica-east1**.

## Parte B · Publicar (Cloud Shell)
1. **console.cloud.google.com** → selecione o projeto **kinseytec-reforma** no topo → **>_** (Ativar o Cloud Shell).
2. No terminal, **⋮ → Fazer upload** do arquivo **KinseyTec_Reforma_Tributaria_Firebase.zip**.
3. Comandos, um de cada vez (troque `kinseytec-reforma` pelo ID anotado, se for diferente):

```bash
rm -rf kinseytec-reforma && unzip -o KinseyTec_Reforma_Tributaria_Firebase.zip -d kinseytec-reforma && cd kinseytec-reforma/firebase
```
```bash
npx -y firebase-tools@13 login --no-localhost
```
```bash
npx -y firebase-tools@13 deploy --project kinseytec-reforma --only hosting,firestore,storage
```
```bash
npx -y firebase-tools@13 deploy --project kinseytec-reforma --only functions
```

- O primeiro comando de deploy coloca o site no ar. O segundo publica as funções (notícias da reforma às 7h10, leitura de arquivos). Na primeira vez ele ativa as APIs do Google e pode levar alguns minutos.
- Se as funções pedirem `ECONODATA_TOKEN`, `RAMPER_TOKEN` e `LEMITTI_TOKEN` (bases de prospecção herdadas do M&A), digite **nao configurado** em cada uma.
- Pronto quando aparecer **Deploy complete!** e **Hosting URL: https://kinseytec-reforma.web.app**.

## Parte C · Primeiro acesso
1. Abra **https://kinseytec-reforma.web.app** e entre com **ia@kinsey.com.br** (Google ou e-mail e senha).
2. Crie o cliente (Kinsey BR) e convide a equipe pelo próprio sistema.
3. Em **Authentication → Settings → Domínios autorizados**, confira se **kinseytec-reforma.web.app** está na lista.

## Atualizar no futuro
Envie o novo zip e repita a Parte B. Os dados não são apagados por uma atualização.

**Melhor:** configure a publicação automática uma vez (arquivo `PUBLICACAO_AUTOMATICA.md` na raiz do repositório). Depois disso, cada ordem de publicar vai ao ar sozinha pelo GitHub Actions, com backup antes.
