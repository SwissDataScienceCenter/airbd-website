# AIR.BD frontend

## Develop

```sh
npm install
npm run dev
```

## Build & run

```sh
npm run build
npm run start
```

The app calls the API at `/api/v1` on its own origin (Traefik routes it to the backend). For a local build against another API, set `VITE_API_URL` (e.g. `https://example.com/api/v1`) at build time.

Docker build

```sh
docker build -t frontend .
```

## Checks

```sh
npm run typecheck
npm run lint
npm run format
```
