#!/usr/bin/env bash
# Invoice Sheriff — one-shot Cloud Run deployment.
#
# Prereqs: gcloud CLI installed + authenticated, a GCP project with billing,
# and the Gemini API enabled (or a Vertex AI setup + USE_VERTEX_AI=true).
#
# Usage:
#   export PROJECT_ID=my-gcp-project
#   export GEMINI_API_KEY=AIza...            # from AI Studio (optional)
#   bash deploy.sh
set -euo pipefail

PROJECT_ID="${PROJECT_ID:?Set PROJECT_ID to your GCP project id}"
REGION="${REGION:-asia-southeast1}"
SERVICE="${SERVICE:-invoice-sheriff-api}"
BUCKET="${BUCKET:-invoice-sheriff-uploads}"
GEMINI_API_KEY="${GEMINI_API_KEY:-}"
GEMINI_MODEL="${GEMINI_MODEL:-gemini-3.5-flash}"

echo "==> enabling required APIs"
gcloud services enable run.googleapis.com firestore.googleapis.com \
  storage-component.googleapis.com aiplatform.googleapis.com \
  cloudbuild.googleapis.com artifactregistry.googleapis.com \
  --project="$PROJECT_ID"

echo "==> creating Firestore database (Native mode) if missing"
gcloud firestore databases create --database='(default)' --location="$REGION" \
  --project="$PROJECT_ID" 2>/dev/null \
  || echo "    (database already exists — continuing)"

echo "==> creating GCS bucket for invoice PDFs"
gsutil mb -l "$REGION" -p "$PROJECT_ID" "gs://$BUCKET" 2>/dev/null \
  || echo "    (bucket already exists — continuing)"

# No API key? Use Vertex AI with the service account instead (works on Cloud Run).
VERTEX_FLAG=""
if [ -z "$GEMINI_API_KEY" ]; then
  VERTEX_FLAG=",USE_VERTEX_AI=true"
fi

echo "==> creating dedicated service account for the service"
SA="invoice-sheriff-api@$PROJECT_ID.iam.gserviceaccount.com"
gcloud iam service-accounts create invoice-sheriff-api --project="$PROJECT_ID" \
  --display-name=InvoiceSheriffAPI 2>/dev/null \
  || echo "    (service account exists — continuing)"
for role in roles/datastore.user roles/storage.objectAdmin roles/aiplatform.user; do
  gcloud projects add-iam-policy-binding "$PROJECT_ID" \
    --member="serviceAccount:$SA" --role="$role" >/dev/null 2>&1 || true
done

echo "==> building + deploying to Cloud Run"
gcloud run deploy "$SERVICE" \
  --source . \
  --region="$REGION" \
  --project="$PROJECT_ID" \
  --allow-unauthenticated \
  --quiet \
  --min-instances=0 --max-instances=1 \
  --memory=1Gi --cpu=1 \
  --set-env-vars "GCP_PROJECT=$PROJECT_ID,GCP_LOCATION=$REGION,GCS_BUCKET=$BUCKET,GEMINI_MODEL=$GEMINI_MODEL,USE_FIRESTORE=true${VERTEX_FLAG}${GEMINI_API_KEY:+,GEMINI_API_KEY=$GEMINI_API_KEY}${GOOGLE_CLIENT_ID:+,GOOGLE_CLIENT_ID=$GOOGLE_CLIENT_ID}" \
  --service-account="$SA"

URL=$(gcloud run services describe "$SERVICE" --region="$REGION" --project="$PROJECT_ID" --format 'value(status.url)')
echo ""
echo "✅ Deployed: $URL"
echo "   Health check: $URL/api/health"
echo ""
echo "Next: point the frontend at it —"
echo "   echo \"NEXT_PUBLIC_API_URL=$URL\" > .env.local   (in the repo root)"
echo "Seed data (24 invoices, POs, audit history) loads automatically on first boot."
