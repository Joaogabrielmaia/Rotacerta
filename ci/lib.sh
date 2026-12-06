#!/usr/bin/env bash
set -euo pipefail

log() { printf '\n==> %s\n' "$*"; }

falhar() { printf 'ERRO: %s\n' "$*" >&2; exit 1; }

exigir() {
  for var in "$@"; do
    [[ -n "${!var:-}" ]] || falhar "variável $var não definida"
  done
}

versao() {
  if [[ -n "${APP_VERSION:-}" ]]; then
    echo "$APP_VERSION"
  else
    echo "$(sed -n 's/^ *"version": *"\([^"]*\)".*/\1/p' package.json | head -1)-local"
  fi
}

urlencode() {
  local texto="$1" saida="" c i
  for (( i = 0; i < ${#texto}; i++ )); do
    c="${texto:i:1}"
    case "$c" in
      [a-zA-Z0-9.~_-]) saida+="$c" ;;
      *) saida+=$(printf '%%%02X' "'$c") ;;
    esac
  done
  echo "$saida"
}

imagem_local() { echo "rotacerta:$(versao)"; }
