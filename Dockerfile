# syntax=docker/dockerfile:1
ARG NODE_IMAGE=node:22.24.0-bookworm-slim@sha256:c88745c2d38bc82ba20d2bdfdb18423b1d2b8968dbcfc6dbae140044ed14b31e
FROM ${NODE_IMAGE} AS build
WORKDIR /build
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY index.html vite.config.ts tsconfig*.json postcss.config.js tailwind.config.js ./
COPY src ./src
COPY public ./public
COPY backend ./backend
RUN --network=none npm run build

# The final image only needs Node and its shared libraries. Build tools and
# package managers are confined to earlier stages.
FROM node:22.24.0-alpine3.25@sha256:83d923b3c7447fd998cbada9d918d67f64efc7375a104f4ce681f0e8cd496400 AS nodebin
FROM alpine:3.25.1@sha256:deacde40308b959536d03736c06b3d40e090189155a25fe244ec5c606cf9dc2e AS runtime
RUN apk --no-cache upgrade && apk add --no-cache libstdc++ 'busybox>=1.38.0-r13'
COPY --from=nodebin /usr/local/bin/node /usr/local/bin/node
WORKDIR /app
ENV NODE_ENV=production BHUMI_PORT=8443 BHUMI_BIND=0.0.0.0 \
    BHUMI_DB_PATH=/var/lib/bhumisetu/staff.sqlite \
    BHUMI_KEY_FILE=/run/secrets/wrapping_key \
    BHUMI_CERT_FILE=/run/secrets/tls_chain \
    BHUMI_TLS_KEY_FILE=/run/secrets/tls_key
RUN --network=none mkdir -p /var/lib/bhumisetu && chmod 0700 /var/lib/bhumisetu && chown 1000:1000 /var/lib/bhumisetu
# Only the locked server-side OTP implementation and its runtime dependencies.
COPY --from=build /build/node_modules/otplib ./node_modules/otplib
COPY --from=build /build/node_modules/@otplib ./node_modules/@otplib
COPY --from=build /build/node_modules/@scure/base ./node_modules/@scure/base
COPY --from=build /build/node_modules/@noble/hashes ./node_modules/@noble/hashes
COPY --from=build /build/dist ./dist
COPY backend ./backend
COPY src/register/ring.mjs ./src/register/ring.mjs
COPY scripts/check-deployment.mjs ./scripts/check-deployment.mjs
COPY output/pdf/BHUMI-SETU-Proposal.pdf ./output/pdf/BHUMI-SETU-Proposal.pdf
USER 1000:1000
RUN --network=none node --input-type=module -e "import './backend/register/index.mjs'"
EXPOSE 8443
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD ["node","-e","const origin=new URL(process.env.BHUMI_ORIGIN);const r=require('node:https').get({hostname:'127.0.0.1',port:process.env.BHUMI_PORT,path:'/readyz',servername:origin.hostname,headers:{host:origin.host},timeout:3500},res=>{res.resume();res.on('end',()=>process.exit(res.statusCode===200?0:1))});r.on('timeout',()=>r.destroy());r.on('error',()=>process.exit(1))"]
CMD ["node","backend/server.mjs","--production"]
