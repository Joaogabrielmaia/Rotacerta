#!/usr/bin/env bash
source "$(dirname "$0")/lib.sh"
exigir DOCKERHUB_USER DOCKERHUB_TOKEN DOCKER_REPOSITORY

arquivo="${1:-rotacerta-image.tar.gz}"
origem="$(imagem_local)"
destino="docker.io/$DOCKER_REPOSITORY"

if [[ -f "$arquivo" ]]; then
  log "carregando imagem aprovada de $arquivo"
  gunzip -c "$arquivo" | docker load
fi

echo "$DOCKERHUB_TOKEN" | docker login -u "$DOCKERHUB_USER" --password-stdin docker.io
for tag in "$(versao)" latest; do
  log "publicando $destino:$tag"
  docker tag "$origem" "$destino:$tag"
  docker push "$destino:$tag"
done
docker logout docker.io >/dev/null
