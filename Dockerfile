# Build on the machine's own processor type, even when the image is for another one.
FROM --platform=$BUILDPLATFORM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build \
  && find dist -type f \( -name '*.js' -o -name '*.css' -o -name '*.html' -o -name '*.svg' \) \
     -exec gzip -9 -k {} +

# Only the built files and a small web server. There is no RUN here, so the image can
# be made for other processor types without emulation.
FROM nginx:stable-alpine-slim
COPY docker/nginx.conf /etc/nginx/nginx.conf
COPY --from=build /app/dist /srv
USER nginx
EXPOSE 8080
ENTRYPOINT ["nginx"]
CMD []
