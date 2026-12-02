FROM node:22-alpine
WORKDIR /app
COPY backend/package*.json ./
RUN npm install --omit=dev
COPY backend/src ./src
COPY message.json ./message.json
ENV MESSAGE_FILE=/app/message.json
ENV NODE_ENV=production
CMD ["npm", "start"]
