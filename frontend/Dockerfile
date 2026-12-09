FROM nginx:1.27-alpine
COPY frontend/index.html /usr/share/nginx/html/index.html
COPY frontend/app.js /usr/share/nginx/html/app.js
COPY frontend/styles.css /usr/share/nginx/html/styles.css
COPY frontend/public/assets /usr/share/nginx/html/assets
COPY frontend/public/manuales /usr/share/nginx/html/manuales
COPY frontend/config.js.template /etc/nginx/templates/config.js.template
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
ENV NGINX_ENVSUBST_OUTPUT_DIR=/usr/share/nginx/html
EXPOSE 80
