# ========= Etapa 1: Build Angular =========
FROM node:22-slim AS build

# Subcarpeta donde está angular.json
ARG SUB_DIR=trello-dashboard-app
ENV SUB_DIR=${SUB_DIR}

WORKDIR /app

COPY ${SUB_DIR}/package*.json ./
RUN npm ci

COPY ${SUB_DIR}/ ./

# Cambia 17 por 16/15 si tu proyecto es más antiguo
RUN npx --yes @angular/cli@17 build --configuration production

# ========= Etapa 2: Servir con Nginx =========
FROM nginx:alpine

COPY --from=build /app/dist /tmp/dist

RUN set -eux; \
    rm -rf /usr/share/nginx/html/*; \
    if [ -d /tmp/dist ] && find /tmp/dist -maxdepth 2 -type d -name browser | grep -q .; then \
        cp -r /tmp/dist/*/browser/* /usr/share/nginx/html/; \
    elif [ -d /tmp/dist ] && find /tmp/dist -maxdepth 1 -type d -not -path /tmp/dist | grep -q .; then \
        cp -r /tmp/dist/*/* /usr/share/nginx/html/ 2>/dev/null || cp -r /tmp/dist/* /usr/share/nginx/html/; \
    else \
        echo "No se encontró carpeta 'dist' con archivos construidos" && exit 1; \
    fi

# (Opcional SPA) fallback a index.html
# COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx","-g","daemon off;"]
