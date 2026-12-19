# ACE Explorer on Google Cloud

The HTTPS site https://gg-ace-explorer-1335.web.app forwards to the public
Cloud Run service `ace-explorer` in Zurich. The service accepts anonymous
requests. Sentences are processed in the cloud. The app has no database.
Google Cloud collects request metadata. The runtime service account needs
no project roles. Keep the local desktop launcher separate.

Run from the ACE checkout with an authenticated Google Cloud CLI. Check the
working tree in both this repository and the adjacent gg-public directory.
Staging uses the current files, including uncommitted changes. It requires
the verified REPP archive and local model files listed in stage.sh.
Only upload the staged directory. The Linux build compiles its own GG image
and parses a sample sentence before publication.

```sh
export CLOUDSDK_CORE_PROJECT=gg-ace-explorer-1335
stage=$(bash cloud/stage.sh)
gcloud builds submit "$stage" --region=europe-west6 --machine-type=e2-highcpu-8 --timeout=720s \
  --default-buckets-behavior=regional-user-owned-bucket \
  --tag=europe-west6-docker.pkg.dev/gg-ace-explorer-1335/explorer/ace:gg1336
bash cloud/deploy.sh BUILD_ID
python3 cloud/smoke.py
```

Use the successful build ID in place of BUILD_ID. The deploy script pins the
image digest. To roll back, redeploy the prior successful build ID.
The Firebase rewrite only needs provisioning once with `python3 cloud/hosting.py`.
Do not rerun it if the site has acquired other routes.

The container build applies scratch.patch to its private copy of dag.c.
Only compilation sets ACE_BUILD_SCRATCH. The temporary file backs the
compiler's 1 MiB slabs and is closed automatically on exit. It is absent
from the runtime image. The parser uses anonymous memory as usual.
