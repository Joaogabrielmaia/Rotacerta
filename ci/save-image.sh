#!/usr/bin/env bash
source "$(dirname "$0")/lib.sh"

arquivo="${1:-rotacerta-image.tar.gz}"
log "exportando $(imagem_local) para $arquivo"
docker save "$(imagem_local)" | gzip > "$arquivo"
ls -lh "$arquivo"
