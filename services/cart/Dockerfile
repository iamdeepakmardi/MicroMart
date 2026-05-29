FROM node:alpine

WORKDIR /app
COPY package.json .
COPY tsconfig.json .
COPY packages/common packages/common
COPY services/cart services/cart

RUN npm install -w services/cart --omit=dev

WORKDIR /app/services/cart
CMD ["npm", "start"]
