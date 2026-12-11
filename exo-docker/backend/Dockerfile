# Image de PROD du backend (multi-stage) : seuls le code compilé et les
# dépendances de production se retrouvent dans l'image finale.

# 1) Compilation TypeScript -> dist/
FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# 2) Dépendances de production uniquement
FROM node:24-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

# 3) Image finale
FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
# package.json est nécessaire à l'exécution ("type": "module").
COPY package.json ./

# Ne pas tourner en root.
USER node
EXPOSE 3000
CMD ["node", "dist/main.js"]
