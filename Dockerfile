# Browser demo: only hands out files; everything runs in the visitor's browser.
FROM node:22-alpine AS build
WORKDIR /src
ENV ELECTRON_SKIP_BINARY_DOWNLOAD=1 CI=1
RUN npm install -g pnpm@11.6.0
COPY . .
RUN pnpm install --frozen-lockfile && pnpm run build:demo

FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY --from=build /src/dist-demo /usr/share/nginx/html
EXPOSE 8080
