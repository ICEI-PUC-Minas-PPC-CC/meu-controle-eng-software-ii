FROM node:22-alpine

WORKDIR /app
COPY package.json package-lock.json ./
COPY backend/package.json backend/package.json
COPY frontend/package.json frontend/package.json
RUN npm ci --workspace @meu-controle/backend --include-workspace-root

COPY backend backend
WORKDIR /app/backend
EXPOSE 3000
CMD ["npm", "run", "dev"]
