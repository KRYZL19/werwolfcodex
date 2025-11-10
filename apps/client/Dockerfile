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
RUN npm --workspace @werwolfcodex/client run build

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production

COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/apps/client/dist ./apps/client/dist
COPY apps/client/package.json ./apps/client/package.json

EXPOSE 4173
CMD ["npm", "--workspace", "@werwolfcodex/client", "run", "preview", "--", "--host", "0.0.0.0", "--port", "4173"]
