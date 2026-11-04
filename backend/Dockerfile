# FROM golang:1.26 AS build
FROM golang:1.27-alpine AS build
WORKDIR /app

COPY ./go/catalog .
RUN go mod download

RUN go build -o catalog catalog/app

FROM alpine:3.19
USER root
RUN apk add --no-cache curl
COPY --from=build /app/catalog /ws/catalog
