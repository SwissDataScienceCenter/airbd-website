# FROM golang:1.26 AS build
FROM golang:1.27-alpine AS build
WORKDIR /app

COPY ./go/catalog .
RUN go mod download

RUN go build -o catalog catalog/app

FROM alpine:3.19

USER root
RUN apk add --no-cache tini curl

WORKDIR /app

COPY --from=build /app/catalog /app/catalog

ENTRYPOINT ["/sbin/tini", "-g", "--"]
CMD ["./catalog"]
