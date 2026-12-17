FROM node:alpine

WORKDIR /app
COPY package.json .
COPY package-lock.json .
COPY tsconfig.json .
COPY packages/common packages/common
COPY services/payments services/payments

RUN npm install -w services/payments --omit=dev --ignore-scripts

ENV PATH="/app/node_modules/.bin:${PATH}"
WORKDIR /app/services/payments
CMD ["npm", "start"]
