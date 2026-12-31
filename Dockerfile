FROM node:22-alpine AS build
WORKDIR /app
COPY package.json ./
COPY src ./src
COPY public ./public
RUN npm run build

FROM node:22-alpine
ENV NODE_ENV=production PORT=3000
WORKDIR /app
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build --chown=node:node /app/src/server.mjs ./src/server.mjs
USER node
EXPOSE 3000
CMD ["node", "src/server.mjs"]
