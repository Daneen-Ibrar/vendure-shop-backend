#!/usr/bin/env bash
set -euo pipefail

# Enable Corepack (so pnpm/yarn work if you prefer)
corepack enable || true

# Install deps (use npm if you don't use pnpm)
if command -v pnpm >/dev/null 2>&1; then
  pnpm install
else
  npm install
fi

echo "Post-create completed. You can now run 'npm run dev' or 'npm run start' inside Codespaces."
