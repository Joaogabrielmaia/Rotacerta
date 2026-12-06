#!/usr/bin/env bash
source "$(dirname "$0")/lib.sh"

url="${1:?uso: wait-for-health.sh <url> [timeout] [versao]}"
timeout="${2:-60}"
esperada="${3:-}"
inicio=$SECONDS

log "aguardando $url${esperada:+ (versão $esperada)}"
while (( SECONDS - inicio < timeout )); do
  if corpo=$(curl -fsS --max-time 5 "$url" 2>/dev/null); then
    if [[ -z "$esperada" ]] || grep -q "\"versao\":\"$esperada\"" <<<"$corpo"; then
      echo "$corpo"
      exit 0
    fi
  fi
  sleep 3
done
falhar "$url não ficou saudável em ${timeout}s"
