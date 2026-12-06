#!/usr/bin/env bash
# Mesmo cálculo usado no build da imagem, para conferir o rótulo dist-sha256.
set -euo pipefail
pasta="${1:-dist}"
find "$pasta" -type f -print0 | sort -z | xargs -0 sha256sum | sed "s# $pasta/# dist/#" | sha256sum | cut -c1-64
