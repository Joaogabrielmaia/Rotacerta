#!/usr/bin/env bash
source "$(dirname "$0")/lib.sh"

nome="${1:-rotacerta-aceitacao}"
if docker ps -a --format '{{.Names}}' | grep -qx "$nome"; then
  log "logs de $nome"
  docker logs --tail 50 "$nome" || true
  docker rm -f "$nome" >/dev/null
fi
