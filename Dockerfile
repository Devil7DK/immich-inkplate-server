FROM node:24-alpine AS base

WORKDIR /app

RUN corepack enable yarn
RUN corepack prepare yarn@stable --activate

FROM base AS build

COPY .yarn .yarnrc.yml package.json yarn.lock ./
RUN yarn install --immutable

COPY . .

RUN yarn build

FROM base AS final

COPY .yarn .yarnrc.yml package.json yarn.lock ./

RUN yarn workspaces focus --all --production

COPY --from=builder /app/dist ./

CMD [ "node", "server/index.js" ]
