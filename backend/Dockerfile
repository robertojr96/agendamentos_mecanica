FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
COPY nest-cli.json tsconfig*.json prisma7.config.ts ./
COPY prisma ./prisma
RUN npm ci
COPY src ./src
RUN export DATABASE_URL=postgresql://user:pass@localhost:5432/agendamentos \
    && npx prisma generate \
    && npm run build \
    && npm prune --omit=dev

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
COPY prisma ./prisma
COPY prisma7.config.ts ./
EXPOSE 3000
CMD ["node", "dist/src/main.js"]
