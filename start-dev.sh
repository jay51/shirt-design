#!/usr/bin/env bash
set -euo pipefail

npm --prefix client run dev &
npm --prefix backend-api run dev &

trap 'kill $(jobs -p)' INT TERM
wait