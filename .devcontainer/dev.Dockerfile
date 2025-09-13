# Dev container for the app
FROM mcr.microsoft.com/devcontainers/base:jammy

# Node will come from the devcontainer feature; keep build clean
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates curl git build-essential python3 \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /workspaces
