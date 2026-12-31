#!/usr/bin/env bash
# Execute na pasta Portifolio.
set -euo pipefail
[[ -f index.html && -f px-live.json && -f px-build.sh && -d videos ]] || { echo "Entre na pasta do site.";exit 1; }
if [[ ${1:-publicar} == github ]]; then
  [[ ${2:-} =~ ^[0-9]{5,20}$ ]] || { echo "Informe o número do projeto exibido no Cloud Shell.";exit 1; }
  [[ $(git branch --show-current) == main && $(git remote get-url origin) =~ ^(https://github.com/|git@github.com:)TORIrpmV/PX-Edits(\.git)?$ ]] || { echo "Confira o repositório e a branch main.";exit 1; }
  mkdir -p .github/workflows
  file=.github/workflows/px-hosting.yml
  if [[ -e "$file" ]];then cp "$file" "$(mktemp "$HOME/px-workflow-backup.XXXXXX")";fi
  cat >"$file" <<YAML
name: PX Edits Hosting
on:
  push:
    branches: [main]
permissions:
  contents: read
  id-token: write
concurrency:
  group: px-hosting-live
  cancel-in-progress: false
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          lfs: true
          persist-credentials: false
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
      - run: |
          sudo apt-get update -qq
          sudo apt-get install -y ffmpeg
          npm install --global firebase-tools@16.0.1
          test ! -e px-release
          bash px-build.sh
      - uses: google-github-actions/auth@v3
        with:
          workload_identity_provider: projects/$2/locations/global/workloadIdentityPools/px-edits-gh-1519213742/providers/github
          service_account: px-hosting-main@px-edits.iam.gserviceaccount.com
      - run: firebase deploy --only hosting --config px-live.json --project px-edits --non-interactive
YAML
  files=(index.html site.js style.css contato.js hls.light.min.js HLS-LICENSE.txt px-build.sh px-publicar.sh px-live.json "$file")
  git add -- "${files[@]}"
  echo 'Confira os arquivos com git status e depois faça o commit e o push.'
  exit 0
fi
[[ ${1:-publicar} == publicar ]] || exit 1
command -v firebase >/dev/null || { echo 'Firebase CLI ausente.';exit 1; }
if [[ $(stat -Lc %s videos/1.mp4) -lt 1024 ]]; then git lfs pull;fi
stage=$(mktemp -d .px-temp.XXXXXXXX)
trap 'rm -rf -- "$stage"' EXIT
cp px-live.json "$stage/firebase.json"
bash px-build.sh "$stage/px-release"
(cd "$stage" && firebase deploy --only hosting --project px-edits --config firebase.json)
