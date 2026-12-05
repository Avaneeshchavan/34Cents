# UC07 False Positive Investigator: backend (Fastify, port 4000) + frontend (Next.js, port 3000).
# Build from the repo root:  docker build -t uc07 .
# Run:                        docker run --rm -p 3000:3000 -p 4000:4000 uc07
# Tests (offline):            docker run --rm --network=none uc07 npm test
FROM node:22-slim

ENV NODE_ENV=development \
    NEXT_TELEMETRY_DISABLED=1 \
    LLM_PROVIDER=off
WORKDIR /app/code

# Install dependencies first (cached layer). Dev dependencies are needed: vitest runs inside the image.
COPY code/package.json code/package-lock.json ./
COPY code/shared/package.json ./shared/
COPY code/backend/package.json ./backend/
COPY code/frontend/package.json ./frontend/
RUN npm ci --no-audit --no-fund

# Source, synthetic data and docs (supplied data lives under docs/ in the official repo, data/ in the team repo)
COPY code/ ./
COPY data/ /app/data/
COPY docs/ /app/docs/

# Frontend build. Non-fatal: if it fails, the backend and the tests still work and start.sh serves the API only.
RUN (npm run build && touch /app/.frontend-built) || echo "WARNING: frontend build failed; image will serve the API only"

COPY docker/start.sh /app/start.sh
RUN chmod +x /app/start.sh && chown -R node:node /app
USER node

EXPOSE 3000 4000
HEALTHCHECK --interval=15s --timeout=3s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:4000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["/app/start.sh"]
