FROM node:24-slim AS build
WORKDIR /code
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run check

FROM node:24-slim
WORKDIR /code
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /code/.next/standalone ./
COPY --from=build --chown=node:node /code/.next/static ./.next/static
COPY --from=build --chown=node:node /code/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
