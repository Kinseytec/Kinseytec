# KinseyTec – Reforma Tributária · Publicação automática no Firebase (passo a passo para a equipe de tecnologia)

> Este repositório publica **somente o KinseyTec – Reforma Tributária** (https://kinseytec-reforma.web.app). Outros sistemas da Kinsey têm repositório e publicação próprios.

**Objetivo:** acabar com a publicação manual (subir o zip no Cloud Shell a cada versão). Depois desta configuração única,
cada alteração feita na conversa de desenvolvimento vai para o GitHub, é montada e testada sozinha e, **quando a Kinsey der a ordem
de publicar**, substitui o sistema que está no ar no Firebase Hosting — com cópia de segurança do banco antes.

Tempo da configuração: **cerca de 20 minutos, uma vez só.** Depois, cada publicação leva de 3 a 8 minutos, sem ninguém mexer em nada.

---

## Como fica o dia a dia

```
Alteração pedida na conversa ──► versão enviada ao GitHub ──► GitHub Actions monta e testa (não vai ao ar)
                                                                       │
                          ordem "publicar" na conversa ou botão "Run workflow"
                                                                       ▼
          backup do banco ──► publica site, regras e funções no Firebase ──► confere se está no ar ──► resumo no GitHub
```

Há três formas de dar a ordem de publicar:

| Forma | Quem faz | O que publica |
|---|---|---|
| Dizer **"publique"** na conversa de desenvolvimento | Kinsey (usuário do sistema) | A versão é enviada com a marca `[publicar]` e vai ao ar sozinha |
| GitHub → **Actions → Publicar KinseyTec → Run workflow** | Tecnologia | Publica a Reforma Tributária; se quiser, informe uma versão (ex.: `v3.60`) |
| Juntar a versão na branch **main** | Tecnologia | Publica a versão da main |

Marcas aceitas na mensagem da versão: `[publicar]` ou `[publicar reforma]`.

**Voltar a uma versão anterior:** Actions → Publicar KinseyTec → Run workflow → informe a versão (ex.: `v3.59`). Dados, usuários e arquivos não são apagados.

---

## Antes de começar (pré-requisitos)

1. O projeto Firebase **kinseytec-reforma** já criado conforme a *Parte A* do `COMO_PUBLICAR.md` (plano Blaze, Authentication com Google e e-mail/senha, Firestore e Storage em `southamerica-east1`).
   - Se o Firebase gerou um ID diferente (ex.: `kinseytec-reforma-a1b2c`), anote: ele entra no passo 2.
2. Quem for fazer precisa ser **Proprietário (Owner)** do projeto no Google Cloud e **administrador** do repositório `Kinseytec/Kinseytec` no GitHub.
3. Não é preciso criar nem guardar chave ou senha: o GitHub entra no Google Cloud pela **federação de identidade (Workload Identity Federation)**.

---

## Passo 1 · Google Cloud: autorizar o GitHub a publicar (Cloud Shell)

1. No GitHub, abra o arquivo **`ferramentas/configurar_publicacao_automatica.sh`** (na branch mais recente) → botão **Download raw file**.
2. Acesse **console.cloud.google.com**, selecione o projeto **kinseytec-reforma** no topo e clique em **>_ (Ativar o Cloud Shell)**.
3. No terminal: **⋮ → Fazer upload** → envie o arquivo baixado.
4. Rode (um comando só):

```bash
bash configurar_publicacao_automatica.sh kinseytec-reforma Kinseytec/Kinseytec
```

- O primeiro nome é o projeto principal (troque pelo ID real, se for diferente).
- `Kinseytec/Kinseytec` é o repositório, exatamente como aparece no GitHub.

O script, que pode ser rodado de novo sem problema:
- ativa as APIs necessárias (Firebase, Firestore, Storage, Functions, Cloud Run, Cloud Build, Secret Manager etc.);
- cria a conta de serviço **publicador-github** com os papéis de publicação e de backup;
- cria o pool de identidade **github**, que aceita **somente** este repositório e **somente** a branch `main` e as branches de desenvolvimento;
- no final, **mostra os dois valores** que vão para o GitHub no passo 2. Copie-os.

> Se aparecer erro de **política da organização** (ex.: `iam.workloadIdentityPoolProviders` ou `iam.allowedPolicyMemberDomains`), o administrador da organização no Google Cloud precisa liberar o provedor `https://token.actions.githubusercontent.com` para o projeto. Depois, rode o script de novo.

---

## Passo 2 · GitHub: cadastrar as variáveis

GitHub → repositório **Kinseytec/Kinseytec** → **Settings → Secrets and variables → Actions → aba Variables → New repository variable**.

| Nome | Valor | Obrigatória |
|---|---|---|
| `GCP_WIF_PROVIDER` | `projects/NÚMERO/locations/global/workloadIdentityPools/github/providers/github` (mostrado pelo script) | Sim |
| `GCP_SERVICE_ACCOUNT` | `publicador-github@kinseytec-reforma.iam.gserviceaccount.com` (mostrado pelo script) | Sim |
| `PROJETOS` | `reforma/tributario=ID_REAL` (só se o ID do Firebase for diferente de `kinseytec-reforma`) | Não |

São **variáveis**, não segredos: nenhum desses valores dá acesso sozinho.

---

## Passo 3 · GitHub: liberar o fluxo e (opcional) exigir aprovação

1. **Settings → Actions → General → Actions permissions:** permita *actions* do GitHub e de `google-github-actions/*` (ou "Allow all actions").
2. **Settings → Actions → General → Workflow permissions:** pode ficar em "Read repository contents".
3. **Opcional, recomendado:** **Settings → Environments → producao** (o ambiente aparece depois da primeira execução; pode ser criado antes com esse nome) → marque **Required reviewers** e escolha quem aprova. Assim, toda publicação para e espera um clique de **Approve** no GitHub antes de ir ao ar.
4. **Settings → General → Default branch:** deixe como padrão a branch com a versão mais recente (ou crie a `main` a partir dela). O botão **Run workflow** só aparece para o fluxo que está na branch padrão.

---

## Passo 4 · Primeiro teste

1. GitHub → **Actions → Publicar KinseyTec → Run workflow** → **Run** (publica a Reforma Tributária).
2. Acompanhe os dois blocos: **testar** (monta o sistema) e **publicar** (backup, deploy e conferência).
3. Ao final, o **resumo** mostra uma tabela com: endereço, publicação, site no ar, banco de dados e função de leitura de arquivos, cada um com ✔ ou ✘.
4. Abra **https://kinseytec-reforma.web.app** (ou o endereço do resumo) e confira a versão nova.
5. Avise na conversa de desenvolvimento: a partir daí, basta pedir "publique".

---

## O que cada publicação faz

1. Monta o sistema a partir do repositório (`python3 ferramentas/construir.py reforma tributario`).
2. Faz **cópia de segurança do banco** (exportação do Firestore) antes de publicar.
3. Publica no Firebase: **Hosting** (site), **regras do Firestore e do Storage** e **Functions** (notícias da Kim, leitura de arquivos). Se as funções falharem (ex.: plano Blaze inativo), publica o site e as regras assim mesmo e avisa.
4. Ajusta o CORS do Storage para os endereços do site e libera as funções chamadas pelo sistema (cada função confere login e perfil).
5. Confere se o site responde, se o banco existe e se as funções estão ativas, e registra o resultado no resumo.

A publicação **não apaga** dados, usuários nem arquivos.

---

## Problemas comuns

| Mensagem no GitHub | Causa | O que fazer |
|---|---|---|
| "Publicação aguardando a configuração única" | Faltam `GCP_WIF_PROVIDER` / `GCP_SERVICE_ACCOUNT` | Passo 2 |
| `Permission denied` / `unauthorized_client` no login do Google | Repositório ou branch fora da regra, ou valor da variável errado | Confira o nome do repositório (maiúsculas contam) e rode o script de novo |
| `Permissions denied enabling firebaseextensions.googleapis.com` | Firebase Extensions API desativada (exigida para publicar as funções) | Dono do projeto: `gcloud services enable firebaseextensions.googleapis.com --project=kinseytec-reforma` ou ative em APIs e serviços |
| `We failed to modify the IAM policy for the project` | Agentes de serviço sem os papéis exigidos pelas funções | Dono do projeto: rodar de novo `configurar_publicacao_automatica.sh` (concede os papéis) ou os três comandos `gcloud projects add-iam-policy-binding` indicados no log |
| `Runtime Node.js 20 was decommissioned` | Versão antiga do Node.js nas funções | Já corrigido na v3.78 (Node.js 22) |
| `404` ou "projeto não encontrado" | ID do Firebase diferente de `kinseytec-reforma` | Variável `PROJETOS` (passo 2) |
| "Funções não publicadas: confira o plano Blaze" | Projeto sem faturamento | Ative o plano Blaze no Firebase |
| "banco não criado" | Firestore não foi criado | Firebase → Firestore Database → Criar (São Paulo) |
| "função …: acesso público bloqueado" | Política `iam.allowedPolicyMemberDomains` da organização | O administrador libera `allUsers` como invocador nas funções do projeto |
| Publicação parada em "Waiting" | Aprovação exigida no ambiente `producao` | Quem aprova clica em **Review deployments → Approve** |

---

## Segurança

- Nenhuma chave é criada nem guardada: o acesso vale só durante a execução, para este repositório e para a branch `main` e as branches de desenvolvimento.
- Para **cortar o acesso** a qualquer momento: Google Cloud → IAM → Workload Identity Federation → pool **github** → desativar o provedor (ou apagar as variáveis no GitHub).
- Com o ambiente `producao` protegido (passo 3), nada vai ao ar sem aprovação de uma pessoa da Kinsey.
- Antes de cada publicação há backup do banco; o backup diário e a recuperação a um ponto no tempo (PITR) continuam valendo.

Arquivos envolvidos no repositório: `.github/workflows/publicar.yml` (o fluxo), `ferramentas/publicar_ci.sh` (monta, faz backup, publica e confere) e `ferramentas/configurar_publicacao_automatica.sh` (configuração única).

---

## Notícias da reforma on-line (agendamento e regularização das funções)

- **Hoje:** o agendamento **Notícias da reforma** (`.github/workflows/noticias.yml`, no ramo principal) roda às 7h10, 13h10 e 19h10 (Brasília) e aciona o **Publicar KinseyTec** no ramo do sistema com a opção `noticias`: busca o Google Notícias e grava em `cotacoes/rt_noticias`, **sem publicar o sistema**. O ramo do sistema pode ser trocado pela variável `RAMO_SISTEMA`.
- **Buscar na hora:** Actions → Notícias da reforma → Run workflow.
- **Forma definitiva (função `rtNoticias` no Firebase):** o Proprietário do projeto roda uma vez no Cloud Shell `bash ferramentas/liberar_funcoes.sh kinseytec-reforma <GCP_SERVICE_ACCOUNT>` (3 permissões dos agentes de serviço + papéis da conta de publicação) e publica de novo. Requer plano Blaze.
- O acesso ao Google Cloud é aceito só para a rotina **Publicar KinseyTec**; outra rotina recebe "rejected by the attribute condition".
- Se o repositório ficar 60 dias sem atividade, o GitHub desliga o agendamento: Actions → Notícias da reforma → Enable workflow.
