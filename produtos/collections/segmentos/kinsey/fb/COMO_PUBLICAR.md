# Kinsey Collections · como publicar (Firebase)

Projeto: **kinsey-collections** · Administradores: **ia@kinsey.com.br** e **newton.kao@kinsey.com.br** · Direito de uso: KinseyTec Inovação Tecnológica (grupo Kinsey BR)

Tudo é feito no navegador, sem instalar nada no computador. Primeira publicação: cerca de 30 minutos. Republicar depois: cerca de 10 minutos, ou automático (Parte D).

Arquivo a enviar: **KinseyTec_Collections_Firebase.zip** (dentro do pacote de publicação; envie só este arquivo).

---

## Parte A · Preparar o projeto (só na primeira vez)
1. Acesse **console.firebase.google.com** com a conta da Kinsey → **Adicionar projeto** → nome **kinsey-collections** (se já existir, abra-o).
2. Ative o plano **Blaze** (canto inferior esquerdo → *Fazer upgrade*). Ele é necessário para as funções do servidor: rotina diária, link de negociação do devedor, aceite on-line da proposta, aviso de Pix, consulta de processos e fontes de mercado. O uso de teste fica na franquia gratuita ou em centavos. Recomendado: no Google Cloud, *Faturamento → Orçamentos e alertas* → alerta de R$ 50 por mês.
3. Anote o **ID do projeto** (engrenagem ⚙ → *Configurações do projeto*). Pode ser `kinsey-collections` ou ter um final, como `kinsey-collections-a1b2c`.
4. **Login:** *Criação → Authentication → Vamos começar → Método de login* → ative **Google** (e-mail de suporte: ia@kinsey.com.br) e **E-mail/senha**.
5. **Banco de dados:** *Criação → Firestore Database → Criar banco de dados* → **modo de produção** → local **southamerica-east1 (São Paulo)**.
6. **Arquivos:** *Criação → Storage → Vamos começar* → **modo de produção** → **southamerica-east1 (São Paulo)**.

## Parte B · Publicar (Cloud Shell)
1. Acesse **console.cloud.google.com** com a conta da Kinsey e escolha o projeto **kinsey-collections** no topo.
2. Clique no ícone **>_** (*Ativar o Cloud Shell*), no canto superior direito.
3. No terminal, clique em **⋮ → Fazer upload** e envie o **KinseyTec_Collections_Firebase.zip**.
4. Copie e cole um comando de cada vez, apertando Enter. Troque `SEU_ID` pelo ID anotado na Parte A.

```bash
rm -rf kinsey-collections && unzip -o KinseyTec_Collections_Firebase.zip -d kinsey-collections && cd kinsey-collections/firebase
```
```bash
npx -y firebase-tools@13 login --no-localhost
```
(Abra o link, entre com a conta da Kinsey, copie o código e cole no terminal. Se disser que já está logado, siga.)

**Chave do aviso de Pix** (só na primeira vez; cria a chave secreta que o banco usa para avisar os pagamentos):
```bash
gcloud services enable secretmanager.googleapis.com --project SEU_ID && (gcloud secrets describe PIX_AVISO_CHAVE --project SEU_ID >/dev/null 2>&1 || openssl rand -hex 24 | tr -d '\n' | gcloud secrets create PIX_AVISO_CHAVE --data-file=- --project SEU_ID)
```

**Backup antes de publicar** (na primeira vez também liga as proteções permanentes do banco; 1 a 3 minutos):
```bash
bash backup_antes_de_publicar.sh SEU_ID
```

**Publicar:**
```bash
npx -y firebase-tools@13 deploy --project SEU_ID
```

Pronto quando aparecer **Deploy complete!** e **Hosting URL: https://SEU_ID.web.app**. Na primeira vez o Google ativa sozinho as APIs das funções; pode levar alguns minutos. Se der erro só nas funções, publique o restante e me envie a mensagem do erro:
```bash
npx -y firebase-tools@13 deploy --project SEU_ID --only hosting,firestore,storage
```

## O que vai ao ar nas funções do servidor
| Função | Quando roda | O que faz |
|---|---|---|
| colRotina | todo dia às 6h20 | Quebra os acordos em atraso além do prazo, cria a carteira das propostas aceitas, calcula a prescrição (até 180 dias), as parcelas vencendo e a fila da régua do dia |
| colRotinaAgora | botão em Recuperação · Hoje | Roda a rotina na hora (só administrador) |
| colNegocia | link enviado ao devedor | Página de negociação: débito atualizado, opções autorizadas e Pix na hora |
| colAceite | link enviado ao cliente | Aceite on-line da proposta (nome, CPF e cargo) |
| colPixAviso | chamada pelo banco | Recebe o aviso de Pix pago e baixa a cobrança |
| colMercado · colFidc | todo dia às 7h10 · segundas às 6h | Indicadores (BCB) e lista de fundos e administradoras (CVM) para a prospecção |
| colProcesso · colAtualizar | botões no sistema | Consulta de processos (DataJud) e atualização das fontes na hora |

**Aviso de Pix no banco (BTG ou C6):** para ver a chave criada, rode `gcloud secrets versions access latest --secret PIX_AVISO_CHAVE --project SEU_ID`. O endereço a cadastrar no banco é `https://southamerica-east1-SEU_ID.cloudfunctions.net/colPixAviso?k=CHAVE`. Nunca envie a chave por e-mail ou mensagem.

## Parte C · Primeiro acesso
1. Abra `https://SEU_ID.web.app` no Chrome.
2. Entre com **ia@kinsey.com.br** ou **newton.kao@kinsey.com.br**: **Entrar com Google** ou **Primeiro acesso: criar senha** e confirme pelo link que chega por e-mail. A confirmação do e-mail é obrigatória para as funções de administrador.
3. Para conhecer o sistema, em **Usuários**, toque em **Carregar dados de exemplo** (5 empresas fictícias marcadas EXEMPLO; apague antes de usar com clientes reais).
4. Convide a equipe em **Cadastro · Equipe** (Camilla, Jade e os demais), por e-mail ou WhatsApp.
5. Celular: abra `https://SEU_ID.web.app/instalar` no Safari (iPhone) ou no Chrome (Android) e siga os passos. No app instalado, entre com **e-mail e senha**.

## Republicar uma versão nova
O sistema já publicado é **substituído**; **nenhum dado é apagado**:
| O que | Na publicação |
|---|---|
| Telas, cálculos e funções do servidor | substituídos pela versão nova |
| Regras de acesso (Firestore e Storage) | atualizadas (não apagam nada) |
| Clientes, carteiras, títulos, acordos, propostas, cobranças, documentos e usuários | **não são tocados** |

Envie o zip novo e repita, no Cloud Shell, o primeiro comando, o backup e o deploy da Parte B. Depois, atualize a página; no celular, feche e abra o app.

Proteções do banco (ligadas pelo backup na primeira vez): recuperação a qualquer minuto dos últimos 7 dias, backup diário guardado por 7 dias, cópia antes de cada publicação (o último e o penúltimo) e lixeira de 30 dias para os arquivos.

## Parte D · Publicação automática (configuração única)
Depois disso, cada versão aprovada vai ao ar sozinha pelo GitHub, sem Cloud Shell. Não é criada nem guardada nenhuma senha ou chave: o GitHub entra no Google Cloud pela federação de identidade, e só o repositório da Kinsey tem permissão.

1. No Cloud Shell do projeto **kinsey-collections**, envie (⋮ → Fazer upload) o arquivo **configurar_publicacao_collections.sh**, que está no pacote de publicação, e rode:
```bash
bash configurar_publicacao_collections.sh SEU_ID
```
Só o fluxo "Publicar Kinsey Collections" do repositório da Kinsey recebe a permissão de publicar.
2. No fim aparecem dois valores. No GitHub, abra o repositório → **Settings → Secrets and variables → Actions → Variables** → **New repository variable** e crie:
   - `GCP_WIF_PROVIDER_COLLECTIONS` = o primeiro valor (começa com `projects/…/providers/github`);
   - `GCP_SERVICE_ACCOUNT_COLLECTIONS` = o segundo valor (`publicador-github@SEU_ID.iam.gserviceaccount.com`).
   - Se o ID do projeto tiver um final, crie também `COLLECTIONS_PROJETO` = `SEU_ID`.
3. Avise na conversa. A partir daí:
   - cada versão com **[publicar]** na mensagem, ou aprovada pelo botão **Actions → Publicar Kinsey Collections → Run workflow**, é montada, testada, tem o backup feito e vai ao ar;
   - para voltar a uma versão anterior: **Run workflow** informando o número (ex.: v4.10). O banco e os arquivos não mudam.
   - o resultado (endereço, site, banco e funções) aparece no resumo da execução, em **GitHub → Actions**.
