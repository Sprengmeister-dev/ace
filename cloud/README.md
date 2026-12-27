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

## First verified release

- Cloud Build `3b7c8086-3d46-48f2-b5e0-51a67605f6ce`, GG 1335 working copy
- Image `sha256:5518df8b92e1fd07b99df5a0217b181a14ae6a8206518e563f992e3e16bcaf9c`
- Cloud Run `ace-explorer-00001-rvh`, Firebase release `1797719869882000`
- Anonymous HTTPS checks and Chrome syntax-tree rendering passed.

## GG 1336

- ACE commit `e7d7a5f`, GG commit `2b38bf5`
- Cloud Build `0725ba07-9340-4a26-b077-acdf4925f571`
- Image `sha256:71f84ec5d5b7a0fa280a5abbe62bc7fb687bacbabea59fbff4b0b413288839dd`
- Cloud Run `ace-explorer-00002-d4m`, same Firebase site
- HTTPS, Chrome rendering and the semantic roles in “Das Warten der Kinder auf den Bus ist gut.” passed.
