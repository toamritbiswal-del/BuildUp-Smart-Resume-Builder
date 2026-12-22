#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "Starting BuildUp Backend (Spring Boot :8080)..."
(cd "$ROOT_DIR/resumeBuilder-BackEnd" && ./mvnw spring-boot:run) &
BACKEND_PID=$!

echo "Starting BuildUp Frontend (Vite :3000)..."
(cd "$ROOT_DIR/resumeBuilder-FrontEnd" && npm run dev:cloud) &
FRONTEND_PID=$!

trap 'echo "Stopping servers..."; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null || true' INT TERM EXIT
wait $BACKEND_PID $FRONTEND_PID
