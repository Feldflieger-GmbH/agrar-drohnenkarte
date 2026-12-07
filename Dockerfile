FROM node:26-alpine AS builder
WORKDIR /app

# Abhängigkeiten zuerst installieren (besseres Layer-Caching)
COPY package.json package-lock.json .npmrc ./
RUN npm ci

COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy entrypoint script and template
# The dist/index.html already contains runtime config placeholders injected by build script
COPY --from=builder /app/dist/index.html /usr/share/nginx/html/index.html.template
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

# Copy nginx config if you have one
# COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80

ENTRYPOINT ["/entrypoint.sh"]
CMD ["nginx", "-g", "daemon off;"]
