#!/bin/bash
# KinseyTec – Reforma Tributária · liberação única das funções do Firebase (notícias automáticas, leitura de arquivos etc.).
# A publicação automática não consegue instalar as funções porque o Google Cloud exige 3 permissões de projeto que só o
# proprietário do projeto pode dar (erro "We failed to modify the IAM policy for the project" no log da publicação).
# Quem roda: o administrador do projeto kinseytec-reforma (papel Proprietário), uma vez só, no Cloud Shell do console
# do Google Cloud (console.cloud.google.com > ícone >_ no alto) ou em um computador com o gcloud logado como proprietário.
# Depois: GitHub > Actions > Publicar KinseyTec > Run workflow (sem marcar prévia) para publicar as funções.
set -e
P="${1:-kinseytec-reforma}"
N=$(gcloud projects describe "$P" --format='value(projectNumber)')
SA_PUB="${2:-}"   # conta de publicação do GitHub (variável GCP_SERVICE_ACCOUNT), se quiser já dar os papéis de publicar funções
echo "Projeto $P (número $N)"
gcloud projects add-iam-policy-binding "$P" --member="serviceAccount:service-$N@gcp-sa-pubsub.iam.gserviceaccount.com" --role=roles/iam.serviceAccountTokenCreator --condition=None >/dev/null
gcloud projects add-iam-policy-binding "$P" --member="serviceAccount:$N-compute@developer.gserviceaccount.com" --role=roles/run.invoker --condition=None >/dev/null
gcloud projects add-iam-policy-binding "$P" --member="serviceAccount:$N-compute@developer.gserviceaccount.com" --role=roles/eventarc.eventReceiver --condition=None >/dev/null
echo "✔ 3 permissões dos agentes de serviço concedidas"
if [ -n "$SA_PUB" ]; then
  for R in roles/cloudfunctions.developer roles/run.admin roles/cloudscheduler.admin roles/iam.serviceAccountUser roles/datastore.user; do
    gcloud projects add-iam-policy-binding "$P" --member="serviceAccount:$SA_PUB" --role="$R" --condition=None >/dev/null && echo "✔ $R para $SA_PUB"
  done
fi
echo "Pronto. Agora publique de novo pelo GitHub (Actions > Publicar KinseyTec > Run workflow)."
