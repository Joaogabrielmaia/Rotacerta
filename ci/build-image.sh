#!/usr/bin/env bash
# Empacota na imagem o mesmo dist/ que passou pela etapa de commit.
source "$(dirname "$0")/lib.sh"

pacote="${1:-}"
if [[ -n "$pacote" ]]; then
  [[ -f "$pacote" ]] || falhar "artefato $pacote não encontrado"
  if [[ -f "$pacote.sha256" ]]; then
    log "conferindo integridade de $pacote"
    sha256sum -c "$pacote.sha256"
  fi
  rm -rf dist
  tar -xzf "$pacote" dist public package.json package-lock.json
fi
[[ -f dist/server.js ]] || falhar "dist/ ausente: rode npm run build ou informe o artefato da etapa de commit"

hash_dist=$("$(dirname "$0")/hash-dist.sh" dist)
imagem="$(imagem_local)"
log "construindo $imagem (dist sha256 $hash_dist)"
docker build \
  --pull \
  --build-arg APP_VERSION="$(versao)" \
  --build-arg GIT_COMMIT="${GIT_COMMIT:-$(git rev-parse --short HEAD 2>/dev/null || echo local)}" \
  --build-arg DIST_SHA256="$hash_dist" \
  -t "$imagem" .
docker image inspect "$imagem" --format 'imagem {{.Id}} dist={{index .Config.Labels "br.pucminas.rotacerta.dist-sha256"}}'
