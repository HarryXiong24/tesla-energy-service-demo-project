#!/bin/bash

GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

# Resolve project root
ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
FRONTEND_DIR="$ROOT_DIR/frontend"
SERVER_DIR="$ROOT_DIR/server"

echo -e "${GREEN}🚀 Starting Tesla Energy Service Platform...${NC}"

# Pre checks
check_command() {
  if ! command -v "$1" &>/dev/null; then
    echo -e "${RED}✗ '$1' is not installed. Please install it first.${NC}"
    exit 1
  fi
}

check_command node
check_command npm
check_command go

# Install dependencies
echo -e "${BLUE}📦 Installing frontend dependencies...${NC}"
(cd "$FRONTEND_DIR" && npm install) || {
  echo -e "${RED}✗ Frontend dependency installation failed.${NC}"
  exit 1
}
echo -e "${GREEN}✓ Frontend dependencies ready.${NC}"

echo -e "${BLUE}📦 Installing backend dependencies...${NC}"
(cd "$SERVER_DIR" && go mod download) || {
  echo -e "${RED}✗ Backend dependency installation failed.${NC}"
  exit 1
}
echo -e "${GREEN}✓ Backend dependencies ready.${NC}"


# Cleanup on exit
cleanup() {
  echo -e "\n${BLUE}Shutting down services...${NC}"
  kill "$FRONTEND_PID" "$SERVER_PID" 2>/dev/null
  wait "$FRONTEND_PID" "$SERVER_PID" 2>/dev/null
  echo -e "${GREEN}✓ All services stopped.${NC}"
  exit 0
}

trap cleanup SIGINT SIGTERM

# Start services
echo -e "${BLUE}▶ Starting frontend (http://localhost:8000)...${NC}"
(cd "$FRONTEND_DIR" && npm run dev) &
FRONTEND_PID=$!

echo -e "${BLUE}▶ Starting backend  (http://localhost:8080)...${NC}"
(cd "$SERVER_DIR" && go run main.go) &
SERVER_PID=$!

echo ""
echo -e "${GREEN}✅ Both services started!${NC}"
echo -e "${BLUE}   Frontend: http://localhost:8000${NC}"
echo -e "${BLUE}   Backend:  http://localhost:8080${NC}"
echo -e "${BLUE}   Press Ctrl+C to stop all services${NC}"

# Wait for both processes
wait
