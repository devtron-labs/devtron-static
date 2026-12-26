FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG PUBLIC_SITE_ENV=staging
ARG PUBLIC_HUBSPOT_PORTAL_ID=6866519
ARG PUBLIC_HUBSPOT_FORM_DEMO=
ARG PUBLIC_HUBSPOT_FORM_CONTACT=
ARG PUBLIC_HUBSPOT_FORM_CAREERS=
ARG PUBLIC_FORM_ENDPOINT=
ARG PUBLIC_GTM_ID=GTM-NCWTWQ97
ARG PUBLIC_LINKEDIN_PARTNER_ID=8592980
ARG PUBLIC_CLARITY_ID=q5cdkfs685
ARG PUBLIC_AHREFS_KEY=zRQfiGfgA62WbD8KHfcskQ
RUN npm run build && npm run check:links

FROM nginxinc/nginx-unprivileged:1.27-alpine
# On staging these can stay as they are: pages the new site doesn't have are read from the live one.
ENV LEGACY_ORIGIN=https://devtron.ai BLOG_ORIGIN=https://devtron.ai LEGACY_HOST=devtron.ai NGINX_RESOLVER=1.1.1.1
COPY deploy/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY deploy/proxy_legacy.conf /etc/nginx/templates/proxy_legacy.inc.template
ENV NGINX_ENVSUBST_FILTER="LEGACY_|BLOG_|NGINX_RESOLVER"
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
