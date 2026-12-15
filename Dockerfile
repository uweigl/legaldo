# LegalDO on Fly.io. Node 22.13+ is needed for the built-in SQLite (node:sqlite).
FROM node:22-slim
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY . .
EXPOSE 8080
CMD ["node", "--disable-warning=ExperimentalWarning", "server.js"]
