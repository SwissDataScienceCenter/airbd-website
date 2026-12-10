# AIR.BD Website

This contains the backend and frontend code for the website.

It also includes several ways to deploy the website:
- Helm
- Docker compose
- Docker swarm

## Developing

Instructions for each component can be found in the [frontend README.md](frontend/README.md)
and the [backend README.md](backend/README.md).

## Deploying

Instructions can be found in the [deployment README.md](deployment/README.md).

## Releasing

Simply make a Github release with a tag like `X.X.X` and this will
trigger the pipeline to build and release Docker images and publish
the Helm chart. The images and Helm chart are stored in the Github
container registry.
