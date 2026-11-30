#!/bin/bash
# Configuração única da publicação automática do Kinsey Collections (GitHub Actions -> Firebase).
# Rode no Cloud Shell (console.cloud.google.com, ícone >_ no topo), logado como dono do projeto.
# Não cria nem guarda chave: o GitHub entra no Google Cloud pela federação de identidade (Workload Identity),
# e só o fluxo "Publicar Kinsey Collections" deste repositório tem permissão de publicar.
set -e
PROJ=${1:-kinsey-collections}
REPO=${2:-Kinseytec/Kinseytec}  # exatamente como aparece no GitHub (maiusculas contam)
SA=publicador-github@$PROJ.iam.gserviceaccount.com

gcloud config set project "$PROJ" >/dev/null
NUM=$(gcloud projects describe "$PROJ" --format='value(projectNumber)')
echo "Projeto $PROJ ($NUM) · repositório $REPO"

gcloud services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com \
  cloudresourcemanager.googleapis.com firebase.googleapis.com serviceusage.googleapis.com \
  cloudfunctions.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com run.googleapis.com \
  eventarc.googleapis.com pubsub.googleapis.com cloudscheduler.googleapis.com secretmanager.googleapis.com \
  firestore.googleapis.com firebasestorage.googleapis.com storage.googleapis.com >/dev/null
# segredos das bases contratadas: existem com "nao configurado" até a Kinsey cadastrar a chave oficial (sem isso o deploy das funções para)
# chave do aviso de Pix (aleatória; o banco a recebe no endereço do aviso)
gcloud secrets describe PIX_AVISO_CHAVE >/dev/null 2>&1 || openssl rand -hex 24 | tr -d '\n' | gcloud secrets create PIX_AVISO_CHAVE --data-file=- >/dev/null

gcloud iam service-accounts describe "$SA" >/dev/null 2>&1 || \
  gcloud iam service-accounts create publicador-github --display-name="Publicação automática (GitHub)"

for R in roles/firebase.admin roles/cloudfunctions.admin roles/run.admin roles/artifactregistry.admin \
         roles/cloudbuild.builds.editor roles/iam.serviceAccountUser roles/storage.admin \
         roles/secretmanager.admin roles/serviceusage.serviceUsageConsumer \
         roles/datastore.owner roles/datastore.importExportAdmin roles/cloudscheduler.admin roles/eventarc.admin; do
  gcloud projects add-iam-policy-binding "$PROJ" --member="serviceAccount:$SA" --role="$R" --condition=None -q >/dev/null
done

gcloud iam workload-identity-pools describe github --location=global >/dev/null 2>&1 || \
  gcloud iam workload-identity-pools create github --location=global --display-name="GitHub"
gcloud iam workload-identity-pools providers describe github --location=global --workload-identity-pool=github >/dev/null 2>&1 || \
  gcloud iam workload-identity-pools providers create-oidc github --location=global --workload-identity-pool=github \
    --display-name="GitHub Actions" --issuer-uri="https://token.actions.githubusercontent.com" \
    --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository,attribute.ref=assertion.ref,attribute.workflow=assertion.job_workflow_ref" \
    --attribute-condition="assertion.repository=='$REPO' && assertion.job_workflow_ref.startsWith('$REPO/.github/workflows/publicar_collections.yml@')"
gcloud iam workload-identity-pools providers update-oidc github --location=global --workload-identity-pool=github \
  --attribute-condition="assertion.repository=='$REPO' && assertion.job_workflow_ref.startsWith('$REPO/.github/workflows/publicar_collections.yml@')" >/dev/null 2>&1 || true

gcloud iam service-accounts add-iam-policy-binding "$SA" --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/projects/$NUM/locations/global/workloadIdentityPools/github/attribute.repository/$REPO" >/dev/null

echo
echo "Pronto. No GitHub (Settings > Secrets and variables > Actions > Variables), crie:"
echo "  GCP_WIF_PROVIDER_COLLECTIONS    = projects/$NUM/locations/global/workloadIdentityPools/github/providers/github"
echo "  GCP_SERVICE_ACCOUNT_COLLECTIONS = $SA"
echo "Depois de criar as duas variáveis, avise na conversa: cada versão aprovada passa a ser publicada sozinha. Acompanhe em GitHub > Actions."
