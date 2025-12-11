FROM node:24-alpine AS base

WORKDIR /app

RUN corepack enable yarn

FROM base AS build

COPY .yarn .yarnrc.yml package.json yarn.lock ./
RUN yarn install --immutable

COPY tsconfig.json ./
COPY src ./src

RUN yarn build

FROM base AS final

COPY .yarn .yarnrc.yml package.json yarn.lock ./

RUN yarn workspaces focus --all --production

COPY --from=build /app/dist ./dist

CMD ["node", "dist/index.js"]