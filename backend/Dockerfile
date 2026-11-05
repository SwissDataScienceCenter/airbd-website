# FROM golang:1.26 AS build
FROM golang:1.27-alpine AS build
WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN go build -o catalog ./cmd/app

FROM alpine:3.19

USER root
RUN apk add --no-cache tini curl

EXPOSE 8080/tcp

WORKDIR /app

COPY --from=build /app/catalog /app/catalog

ENTRYPOINT ["/sbin/tini", "-g", "--"]
CMD ["./catalog"]
