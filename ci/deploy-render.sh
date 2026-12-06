#!/usr/bin/env bash
source "$(dirname "$0")/lib.sh"
exigir RENDER_DEPLOY_HOOK_URL DOCKER_REPOSITORY

imagem="docker.io/$DOCKER_REPOSITORY:$(versao)"
img_url=$(node -p "encodeURIComponent(process.argv[1])" "$imagem")
separador="&"
[[ "$RENDER_DEPLOY_HOOK_URL" == *\?* ]] || separador="?"

log "solicitando deploy de $imagem no Render"
resposta=$(curl -fsS -X POST "${RENDER_DEPLOY_HOOK_URL}${separador}imgURL=${img_url}")
echo "$resposta"
