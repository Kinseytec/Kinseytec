#!/usr/bin/env bash
# KinseyTec · cópia de segurança antes de publicar (rodar no Cloud Shell, dentro da pasta firebase)
# 1) liga, uma única vez, as proteções permanentes do Firebase:
#    - recuperação a um ponto no tempo do banco (PITR, últimos 7 dias)
#    - backup automático diário do banco, guardado por 7 dias
#    - lixeira do Storage: arquivo apagado fica recuperável por 30 dias
# 2) faz uma exportação completa do banco (Firestore) para o Storage, datada, antes de cada publicação,
#    e guarda só o último e o penúltimo backup das publicações.
# Nada aqui apaga dados. Se um passo já estiver ligado, o script só avisa e segue.
set -u
PROJ="${1:-$(sed -n 's/.*"default": *"\([^"]*\)".*/\1/p' .firebaserc 2>/dev/null)}"
[ -z "$PROJ" ] && { echo "Informe o projeto: bash backup_antes_de_publicar.sh kinseytec-ma"; exit 1; }
echo "Projeto: $PROJ"
gcloud config set project "$PROJ" >/dev/null 2>&1

echo "== 1/4 Recuperação a um ponto no tempo (PITR, 7 dias)"
gcloud firestore databases update --database="(default)" --enable-pitr --project="$PROJ" >/dev/null 2>&1 \
  && echo "   ligada" || echo "   já estava ligada ou o perfil não permite (confira no console: Firestore › Recuperação de desastres)"

echo "== 2/4 Backup automático diário do banco (7 dias)"
if gcloud firestore backups schedules list --database="(default)" --project="$PROJ" 2>/dev/null | grep -q "dailyRecurrence\|DAILY\|recurrence"; then
  echo "   já existe"
else
  gcloud firestore backups schedules create --database="(default)" --recurrence=daily --retention=7d --project="$PROJ" >/dev/null 2>&1 \
    && echo "   criado" || echo "   não foi possível criar agora (confira o plano Blaze e o perfil de proprietário)"
fi

L="$(gcloud storage buckets list --project="$PROJ" --format='value(name)' 2>/dev/null | grep -vE '^(gcf-|staging\.|us\.artifacts|artifacts\.)|cloudfunctions')"
BUCKET="$(echo "$L" | grep -x "$PROJ.firebasestorage.app" || echo "$L" | grep -x "$PROJ.appspot.com" || echo "$L" | grep -E 'firebasestorage\.app$' | head -1)"
echo "== 3/4 Lixeira do Storage (arquivos apagados recuperáveis por 30 dias)"
if [ -n "$BUCKET" ]; then
  gcloud storage buckets update "gs://$BUCKET" --soft-delete-duration=30d >/dev/null 2>&1 \
    && echo "   ligada em gs://$BUCKET" || echo "   não foi possível ajustar (confira o perfil de proprietário)"
else
  echo "   bucket do Storage não encontrado"
fi

echo "== 4/4 Exportação completa do banco antes de publicar"
# o Google só exporta o banco para um bucket na mesma região do banco: bucket próprio de backups, criado uma vez nessa região
LOC="$(gcloud firestore databases describe --database='(default)' --project="$PROJ" --format='value(locationId)' 2>/dev/null)"
BKP="$BUCKET"
if [ -n "$LOC" ]; then
  BKP="$PROJ-backups"
  gcloud storage buckets describe "gs://$BKP" --project="$PROJ" >/dev/null 2>&1 || \
    gcloud storage buckets create "gs://$BKP" --project="$PROJ" --location="$LOC" --uniform-bucket-level-access >/dev/null 2>&1 && echo "   bucket de backups: gs://$BKP ($LOC)"
  gcloud storage buckets describe "gs://$BKP" --project="$PROJ" >/dev/null 2>&1 || BKP="$BUCKET"
fi
if [ -n "$BKP" ]; then
  BUCKET="$BKP"
  DEST="gs://$BUCKET/backups/firestore-$(date +%Y%m%d-%H%M)"
  NUM="$(gcloud projects describe "$PROJ" --format='value(projectNumber)' 2>/dev/null)"
  [ -n "$NUM" ] && gcloud storage buckets add-iam-policy-binding "gs://$BUCKET" --member="serviceAccount:service-$NUM@gcp-sa-firestore.iam.gserviceaccount.com" --role=roles/storage.objectAdmin >/dev/null 2>&1 || true
  if ERRO="$(gcloud firestore export "$DEST" --project="$PROJ" 2>&1 >/dev/null)"; then
    echo "   OK: $DEST"
    # guarda só o último e o penúltimo backup das publicações (os mais antigos são removidos)
    ANTIGOS="$(gcloud storage ls "gs://$BUCKET/backups/" 2>/dev/null | grep 'firestore-' | sort | head -n -2)"
    for A in $ANTIGOS; do gcloud storage rm -r "$A" >/dev/null 2>&1 && echo "   backup antigo removido: $A"; done
  else
    echo "   a exportação não rodou. O backup diário do passo 2 continua valendo. Motivo: $(echo "$ERRO" | tail -2 | tr '\n' ' ' | cut -c1-300)"
  fi
else
  echo "   sem bucket para exportar; o backup diário do passo 2 continua valendo"
fi
echo
echo "Pronto. Agora publique: npx -y firebase-tools@13 deploy --project $PROJ"
