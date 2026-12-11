# Image de PROD du frontend (multi-stage) : Node sert uniquement à
# compiler, l'image finale est un nginx qui sert les fichiers statiques.

# 1) Build Angular
FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# 2) Image finale
FROM nginx:1.29-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/frontend/browser /usr/share/nginx/html
EXPOSE 80
