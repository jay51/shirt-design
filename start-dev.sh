#!/usr/bin/env bash
set -euo pipefail

podman start mongo
podman start mongo-express

npm --prefix client run dev &
npm --prefix backend-api run dev &

trap 'kill $(jobs -p)' INT TERM
wait