# syntax=docker/dockerfile:1
# A imagem não recompila o código: recebe o dist/ gerado e testado na etapa de commit.
FROM node:25-alpine
ARG APP_VERSION=dev
ARG GIT_COMMIT=local
ARG DIST_SHA256=local
LABEL org.opencontainers.image.title="rotacerta" \
      org.opencontainers.image.description="RotaCerta - gestão de pedidos e entregas" \
      org.opencontainers.image.version="${APP_VERSION}" \
      org.opencontainers.image.revision="${GIT_COMMIT}" \
      org.opencontainers.image.source="https://github.com/Joaogabrielmaia/Rotacerta" \
      br.pucminas.rotacerta.dist-sha256="${DIST_SHA256}"
ENV NODE_ENV=production \
    PORT=3000 \
    APP_VERSION=${APP_VERSION} \
    GIT_COMMIT=${GIT_COMMIT}
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force
COPY dist ./dist
COPY public ./public
USER 1000:1000
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s \
  CMD ["sh", "-c", "wget -qO- http://127.0.0.1:${PORT}/health > /dev/null || exit 1"]
CMD ["node", "dist/server.js"]
