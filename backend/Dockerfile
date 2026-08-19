FROM node:22-alpine AS dependencies
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM dependencies AS builder
WORKDIR /app
COPY prisma ./prisma
RUN npx prisma generate
COPY src ./src

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/src ./src
RUN npm prune --omit=dev
EXPOSE 4000
USER node
CMD ["node", "src/server.js"]
