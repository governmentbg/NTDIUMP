# Declare build arguments
ARG VERSION=22

# Use the argument in the FROM instruction for each stage
FROM node:${VERSION} AS deps

WORKDIR /app

# Install dependencies based on the preferred package manager
COPY package.json yarn.lock* package-lock.json* pnpm-lock.yaml* ./
RUN \
  if [ -f yarn.lock ]; then yarn; \
  elif [ -f package-lock.json ]; then npm ci; \
  elif [ -f pnpm-lock.yaml ]; then yarn global add pnpm && pnpm i; \
  else echo "Lockfile not found." && exit 1; \
  fi

FROM node:${VERSION} AS builder

# =============================================================================
# Single Docker image for all environments
# All runtime configuration is injected via ConfigMap
# =============================================================================

# --- Build-time settings (same for all environments) ---
ENV NEXT_PUBLIC_VEHICLE_POLL_INTERVAL_MS="5000"

WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NODE_OPTIONS="--max-old-space-size=4096"
RUN yarn build

FROM node:${VERSION}-slim AS runner
WORKDIR /app

RUN groupadd --gid 1001 nodejs
RUN useradd --uid 1001 --gid nodejs --shell /bin/bash --create-home nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000
CMD ["node", "server.js"]