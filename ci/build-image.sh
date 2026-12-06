#!/usr/bin/env bash
source "$(dirname "$0")/lib.sh"

imagem="$(imagem_local)"
log "construindo imagem $imagem"
docker build \
  --pull \
  --build-arg APP_VERSION="$(versao)" \
  --build-arg GIT_COMMIT="${GIT_COMMIT:-$(git rev-parse --short HEAD 2>/dev/null || echo local)}" \
  -t "$imagem" .
docker image inspect "$imagem" --format 'imagem {{.Id}} ({{.Size}} bytes)'
