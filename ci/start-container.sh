#!/usr/bin/env bash
source "$(dirname "$0")/lib.sh"

nome="${1:-rotacerta-aceitacao}"
porta="${2:-3100}"
imagem="$(imagem_local)"

docker rm -f "$nome" >/dev/null 2>&1 || true
log "subindo $imagem como $nome na porta $porta"
docker run -d --name "$nome" -p "$porta:3000" -e SEED_DATA=false "$imagem" >/dev/null
"$(dirname "$0")/wait-for-health.sh" "http://localhost:$porta/health" 60 "$(versao)"
