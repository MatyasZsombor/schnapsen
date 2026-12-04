# Build
FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY server/package.json server/
COPY client/package.json client/
RUN npm ci
COPY . .
# Path the site is served under behind a reverse proxy, e.g. /schnapsen
# (the proxy strips it). Empty: the root of the domain.
ARG BASE_PATH=""
RUN BASE_PATH="$BASE_PATH" npm run build && npm prune --omit=dev

# Run
FROM node:24-slim
ENV NODE_ENV=production \
    DATA_DIR=/data \
    PORT=2567
WORKDIR /app
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/server/package.json ./server/
COPY --from=build /app/server/build ./server/build
COPY --from=build /app/client/dist ./client/dist
RUN mkdir -p /data && chown node:node /data
USER node
VOLUME /data
EXPOSE 2567
HEALTHCHECK --interval=30s --timeout=3s CMD node -e "fetch('http://127.0.0.1:2567/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server/build/index.js"]
