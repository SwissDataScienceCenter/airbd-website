FROM --platform=$BUILDPLATFORM golang:1.27.5-alpine AS build

ARG TARGETOS
ARG TARGETARCH

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .

RUN CGO_ENABLED=0 GOOS=$TARGETOS GOARCH=$TARGETARCH go build -o catalog ./cmd/app

FROM alpine:3.25

RUN apk add --no-cache tini curl \
 && addgroup -S -g 1000 app \
 && adduser -S -D -H -u 1000 -G app app

EXPOSE 8080/tcp

WORKDIR /app

COPY --from=build /app/catalog /app/catalog

# Numeric UID so Kubernetes runAsNonRoot can verify it.
USER 1000:1000

ENTRYPOINT ["/sbin/tini", "-g", "--"]
CMD ["./catalog"]
