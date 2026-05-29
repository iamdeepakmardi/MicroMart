FROM node:alpine

WORKDIR /app
COPY package.json .
COPY tsconfig.json .
COPY services/gateway services/gateway

RUN npm install -w services/gateway --omit=dev

WORKDIR /app/services/gateway
CMD ["npm", "start"]
