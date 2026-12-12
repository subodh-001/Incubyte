FROM node:22-alpine AS builder
WORKDIR /app

RUN apk add --no-cache openssl

COPY package*.json ./
RUN npm ci

COPY prisma ./prisma
RUN cp prisma/schema.postgresql.prisma prisma/schema.prisma
RUN npx prisma generate

COPY tsconfig.json tsconfig.build.json ./
COPY src ./src
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

RUN apk add --no-cache openssl

COPY package*.json ./
RUN npm ci --omit=dev && npm install --no-save prisma@5.22.0

COPY prisma ./prisma
RUN cp prisma/schema.postgresql.prisma prisma/schema.prisma
RUN ./node_modules/.bin/prisma generate

COPY --from=builder /app/dist ./dist

EXPOSE 4000
CMD ["sh", "-c", "./node_modules/.bin/prisma db push --skip-generate && node dist/server.js"]
