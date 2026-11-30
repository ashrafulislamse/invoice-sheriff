# Invoice Sheriff — Next.js frontend for Cloud Run.
# NEXT_PUBLIC_* vars are inlined into the bundle at build time, so the API URL
# is set here (replace it if you redeploy to a different backend URL).
FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
ENV NEXT_PUBLIC_API_URL=https://invoice-sheriff-api-462607222147.asia-southeast1.run.app
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8080
ENV HOSTNAME=0.0.0.0
COPY --from=builder /app/package.json ./
COPY --from=builder /app/package-lock.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/next.config.ts ./
EXPOSE 8080
CMD ["npx", "next", "start", "--port", "8080"]
