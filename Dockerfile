FROM node:26-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG PUBLIC_SITE_ENV=staging
ARG PUBLIC_HUBSPOT_PORTAL_ID=6866519
ARG PUBLIC_HUBSPOT_FORM_DEMO=
ARG PUBLIC_HUBSPOT_FORM_CONTACT=
ARG PUBLIC_HUBSPOT_FORM_CAREERS=
ARG PUBLIC_HUBSPOT_FORM_EBOOK=
ARG PUBLIC_HUBSPOT_FORM_AWS=
ARG PUBLIC_FORM_ENDPOINT=
ARG PUBLIC_GTM_ID=GTM-NCWTWQ97
ARG PUBLIC_LINKEDIN_PARTNER_ID=8592980
ARG PUBLIC_CLARITY_ID=q5cdkfs685
ARG PUBLIC_AHREFS_KEY=zRQfiGfgA62WbD8KHfcskQ
RUN npm run build && npm run check:links

FROM nginxinc/nginx-unprivileged:1.30-alpine
# On staging the blog can come from the live site. In production, set the blog server's own address.
ENV BLOG_ORIGIN=https://devtron.ai NGINX_RESOLVER=1.1.1.1
COPY deploy/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY deploy/proxy_blog.conf /etc/nginx/conf.d/proxy_blog.inc
ENV NGINX_ENVSUBST_FILTER="BLOG_|NGINX_RESOLVER"
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
