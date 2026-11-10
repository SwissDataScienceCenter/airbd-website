# FROM golang:1.26 AS build
FROM golang:1.27-alpine AS build
WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .

RUN CGO_ENABLED=0 go build -o catalog ./cmd/app

RUN go install github.com/pressly/goose/v3/cmd/goose@v3.26.0

FROM alpine:3.19

USER root
RUN apk add --no-cache tini curl

EXPOSE 8080/tcp

WORKDIR /app

COPY --from=build /app/catalog /app/catalog
COPY --from=build /go/bin/goose /usr/local/bin/goose
COPY --chmod=755 ./goose.sh /app/goose.sh
COPY --chmod=755 ./internal/db/migrations /app/db/migrations

ENTRYPOINT ["/sbin/tini", "-g", "--"]
CMD ["./catalog"]
