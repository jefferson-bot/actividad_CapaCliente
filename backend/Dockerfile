FROM node:22-alpine
WORKDIR /app
COPY backend/package*.json ./
RUN npm install --omit=dev
COPY backend/src ./src
COPY backend/data/message.json ./data/message.json
ENV MESSAGE_FILE=/app/data/message.json
ENV NODE_ENV=production
CMD ["npm", "start"]
