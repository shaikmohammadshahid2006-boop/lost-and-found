# Multi-stage Dockerfile for Cloud Run (serves React build + Express API)
FROM node:20-alpine AS frontend-builder

WORKDIR /app
COPY lost-and-found-webapp/package.json lost-and-found-webapp/package-lock.json ./
RUN npm ci --legacy-peer-deps

COPY lost-and-found-webapp/public ./public
COPY lost-and-found-webapp/src ./src

ARG REACT_APP_SUPABASE_URL
ARG REACT_APP_SUPABASE_PUBLISHABLE_KEY
ENV REACT_APP_SUPABASE_URL=$REACT_APP_SUPABASE_URL
ENV REACT_APP_SUPABASE_PUBLISHABLE_KEY=$REACT_APP_SUPABASE_PUBLISHABLE_KEY
ENV REACT_APP_API_URL=""

RUN npm run build

FROM node:20-alpine AS runtime

WORKDIR /app
COPY lost-and-found-webapp/src/Server/package.json lost-and-found-webapp/src/Server/package-lock.json ./src/Server/
RUN npm --prefix ./src/Server ci --omit=dev

COPY lost-and-found-webapp/src/Server/*.js ./src/Server/
COPY lost-and-found-webapp/src/Server/routes ./src/Server/routes
COPY --from=frontend-builder /app/build ./build

ENV NODE_ENV=production
ENV PORT=8080
EXPOSE 8080

CMD ["node", "src/Server/server.js"]
