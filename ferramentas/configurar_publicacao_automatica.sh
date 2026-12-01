#!/bin/bash
# Configuração única da publicação automática do KinseyTec (GitHub Actions -> Firebase).
# Rode no Cloud Shell (console.cloud.google.com, ícone >_ no topo), logado como dono dos projetos.
#   bash configurar_publicacao_automatica.sh kinseytec-reforma REPOSITORIO   (somente o sistema da Reforma Tributária)
#   ex.: bash configurar_publicacao_automatica.sh kinseytec-reforma Kinseytec/Kinseytec
# Não cria nem guarda chave: o GitHub entra no Google Cloud pela federação de identidade (Workload Identity),
# e só este repositório (branch main e as branches de desenvolvimento, com barra no nome) tem permissão de publicar.
set -e
PROJ=${1:-kinseytec-reforma}
REPO=${2:-Kinseytec/Kinseytec}  # exatamente como aparece no GitHub (maiusculas contam)
shift 2 2>/dev/null || shift $#
OUTROS=""                       # este repositório publica somente a Reforma Tributária
SA=publicador-github@$PROJ.iam.gserviceaccount.com
COND="assertion.repository=='$REPO' && (assertion.ref=='refs/heads/main' || assertion.ref.startsWith('refs/heads/'))"

gcloud config set project "$PROJ" >/dev/null
NUM=$(gcloud projects describe "$PROJ" --format='value(projectNumber)')
echo "Projeto $PROJ ($NUM) · repositório $REPO"

gcloud iam service-accounts describe "$SA" >/dev/null 2>&1 || \
  gcloud iam service-accounts create publicador-github --display-name="Publicação automática (GitHub)"

preparar() { local P=$1; echo "Preparando $P..."
gcloud services enable --project "$P" iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com \
  cloudresourcemanager.googleapis.com firebase.googleapis.com firebaseextensions.googleapis.com serviceusage.googleapis.com \
  cloudfunctions.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com run.googleapis.com \
  eventarc.googleapis.com pubsub.googleapis.com cloudscheduler.googleapis.com secretmanager.googleapis.com \
  firestore.googleapis.com firebasestorage.googleapis.com storage.googleapis.com >/dev/null
# papéis que as funções de 2ª geração exigem dos agentes de serviço do Google (a conta de publicação não pode concedê-los)
PN=$(gcloud projects describe "$P" --format='value(projectNumber)')
for B in "serviceAccount:$PN-compute@developer.gserviceaccount.com=roles/run.invoker" "serviceAccount:$PN-compute@developer.gserviceaccount.com=roles/eventarc.eventReceiver" "serviceAccount:service-$PN@gcp-sa-pubsub.iam.gserviceaccount.com=roles/iam.serviceAccountTokenCreator"; do
  gcloud projects add-iam-policy-binding "$P" --member="${B%%=*}" --role="${B#*=}" --condition=None >/dev/null || echo "Atenção: não foi possível conceder ${B#*=}"
done
# segredos das bases contratadas: existem com "nao configurado" até a Kinsey cadastrar a chave oficial (sem isso o deploy das funções para)
for S in ECONODATA_TOKEN RAMPER_TOKEN LEMITTI_TOKEN; do
  gcloud secrets describe "$S" --project "$P" >/dev/null 2>&1 || printf 'nao configurado' | gcloud secrets create "$S" --project "$P" --data-file=- >/dev/null
done

for R in roles/firebase.admin roles/cloudfunctions.admin roles/run.admin roles/artifactregistry.admin \
         roles/cloudbuild.builds.editor roles/iam.serviceAccountUser roles/storage.admin \
         roles/secretmanager.admin roles/serviceusage.serviceUsageConsumer \
         roles/datastore.owner roles/datastore.importExportAdmin roles/cloudscheduler.admin roles/eventarc.admin; do
  gcloud projects add-iam-policy-binding "$P" --member="serviceAccount:$SA" --role="$R" --condition=None -q >/dev/null
done

}
for P in $PROJ $OUTROS; do preparar "$P"; done

gcloud iam workload-identity-pools describe github --location=global >/dev/null 2>&1 || \
  gcloud iam workload-identity-pools create github --location=global --display-name="GitHub"
gcloud iam workload-identity-pools providers describe github --location=global --workload-identity-pool=github >/dev/null 2>&1 || \
  gcloud iam workload-identity-pools providers create-oidc github --location=global --workload-identity-pool=github \
    --display-name="GitHub Actions" --issuer-uri="https://token.actions.githubusercontent.com" \
    --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository,attribute.ref=assertion.ref" \
    --attribute-condition="$COND"
gcloud iam workload-identity-pools providers update-oidc github --location=global --workload-identity-pool=github \
  --attribute-condition="$COND" >/dev/null 2>&1 || true

gcloud iam service-accounts add-iam-policy-binding "$SA" --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/projects/$NUM/locations/global/workloadIdentityPools/github/attribute.repository/$REPO" >/dev/null

echo
echo "Pronto. No GitHub (Settings > Secrets and variables > Actions > Variables), crie:"
echo "  GCP_WIF_PROVIDER    = projects/$NUM/locations/global/workloadIdentityPools/github/providers/github"
echo "  GCP_SERVICE_ACCOUNT = $SA"
echo "Opcional: PROJETOS = reforma/tributario=$PROJ (só se o ID do Firebase for diferente de kinseytec-reforma)"
echo "Depois de criar as variáveis, avise na conversa: cada ordem de publicar passa a ir ao ar sozinha. Acompanhe em GitHub > Actions."
