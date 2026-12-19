#!/bin/bash
# Deploy a successful regional Cloud Build by ID.
set -euo pipefail
export CLOUDSDK_CORE_PROJECT=gg-ace-explorer-1335
project=$CLOUDSDK_CORE_PROJECT
region=europe-west6
image=$region-docker.pkg.dev/$project/explorer/ace
digest=$(gcloud builds describe "${1:?Cloud Build ID required}" --region="$region" --format='value(results.images[0].digest)')
[[ "$digest" =~ ^sha256:[0-9a-f]{64}$ ]]
gcloud run deploy ace-explorer --image="$image@$digest" --region="$region" \
  --service-account="explorer-runtime@$project.iam.gserviceaccount.com" \
  --execution-environment=gen2 --cpu=1 --memory=4Gi --concurrency=1 \
  --min=0 --max=3 --timeout=60s --cpu-boost --allow-unauthenticated \
  --set-env-vars="^|^ACE_ORIGINS=https://$project.web.app,https://$project.firebaseapp.com,https://ace-explorer-16265327536.$region.run.app" --quiet
