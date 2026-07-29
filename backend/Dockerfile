FROM node:22-alpine AS base
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM node:22-alpine AS runtime
WORKDIR /app
COPY --from=base /app/dist /app/dist
COPY --from=base /app/package*.json ./
COPY --from=base /app/node_modules /app/node_modules
EXPOSE 3001
CMD ["npm", "run", "start:prod"]
