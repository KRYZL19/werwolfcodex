FROM node:20-alpine AS base
WORKDIR /app

COPY package.json ./
COPY apps/server/package.json ./apps/server/package.json
COPY apps/client/package.json ./apps/client/package.json
RUN npm install --include=dev

FROM node:20-alpine AS build
WORKDIR /app
COPY --from=base /app/node_modules ./node_modules
COPY . .
RUN npm --workspace @werwolfcodex/server run build

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production

COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/apps/server/dist ./apps/server/dist
COPY --from=build /app/apps/server/package.json ./apps/server/package.json
COPY prisma ./prisma

VOLUME ["/data"]
EXPOSE 4000
CMD ["node", "apps/server/dist/index.js"]
