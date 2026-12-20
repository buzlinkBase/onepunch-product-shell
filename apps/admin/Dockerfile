# One Punch Admin. Build from the platform repo root, so the workspace packages are in the context:
#   docker build -f apps/admin/Dockerfile -t onepunch-admin .
FROM node:26-alpine AS builder

WORKDIR /app

ARG VITE_API_URL=http://localhost:1442/
ARG VITE_API_VERSION=v1
ARG VITE_APP_NAME="One Punch Admin"
ARG VITE_GOOGLE_CLIENT_ID
ARG VITE_PREFIX_AUTH=auth
ARG VITE_PREFIX_TENANTS=tenants
ARG VITE_PREFIX_NOTIFICATIONS=notifications
ARG VITE_PREFIX_HRMS=hrms
ARG VITE_PRODUCT_URL_ADMIN=https://app.onepunch.site
ARG VITE_PRODUCT_URL_HRIS=https://hris.onepunch.site
ARG VITE_PRODUCT_URL_WATERWORKS=https://waterworks.onepunch.site
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_API_VERSION=$VITE_API_VERSION
ENV VITE_APP_NAME=$VITE_APP_NAME
ENV VITE_GOOGLE_CLIENT_ID=$VITE_GOOGLE_CLIENT_ID
ENV VITE_PREFIX_AUTH=$VITE_PREFIX_AUTH
ENV VITE_PREFIX_TENANTS=$VITE_PREFIX_TENANTS
ENV VITE_PREFIX_NOTIFICATIONS=$VITE_PREFIX_NOTIFICATIONS
ENV VITE_PREFIX_HRMS=$VITE_PREFIX_HRMS
ENV VITE_PRODUCT_URL_ADMIN=$VITE_PRODUCT_URL_ADMIN
ENV VITE_PRODUCT_URL_HRIS=$VITE_PRODUCT_URL_HRIS
ENV VITE_PRODUCT_URL_WATERWORKS=$VITE_PRODUCT_URL_WATERWORKS

RUN npm install -g pnpm@12.28.0

# Workspace manifests first, so the install layer is cached until a dependency changes.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY packages/core/package.json packages/core/
COPY packages/ui/package.json packages/ui/
COPY apps/admin/package.json apps/admin/
RUN pnpm install --frozen-lockfile --filter admin...

COPY tsconfig.base.json ./
COPY packages ./packages
COPY apps/admin ./apps/admin
RUN pnpm --filter admin build

FROM nginx:alpine

RUN apk add --no-cache dumb-init
RUN rm /etc/nginx/conf.d/default.conf
COPY apps/admin/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/apps/admin/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --quiet --tries=1 --spider http://localhost/health || exit 1

ENTRYPOINT ["/usr/bin/dumb-init", "--"]
CMD ["nginx", "-g", "daemon off;"]
