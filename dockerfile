# Stage 1: Build the React (Vite) frontend
FROM node:22-alpine AS client-builder
WORKDIR /app/client

COPY client/package*.json ./
RUN npm ci

COPY client/ ./
RUN npm run build

# Stage 2: Production Express server
FROM node:22-alpine
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY package*.json ./
RUN npm ci --omit=dev

COPY index.js connection.js ./
COPY middleware/ ./middleware/
COPY models/ ./models/
COPY routes/ ./routes/
COPY services/ ./services/
COPY public/ ./public/
COPY --from=client-builder /app/client/dist ./client/dist

RUN mkdir -p /app/public/uploads

EXPOSE 3000

CMD ["node", "index.js"]

