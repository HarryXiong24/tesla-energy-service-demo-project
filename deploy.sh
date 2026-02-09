#!/bin/bash

GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
SERVER_DIR="$ROOT_DIR/server"
FRONTEND_DIR="$ROOT_DIR/frontend"

REGION="northamerica-northeast1"
SERVER_SERVICE="tesla-energy-service-platform"

usage() {
  echo -e "${BLUE}Usage: ./deploy.sh [server|frontend|electron|all]${NC}"
  echo ""
  echo "  server    Deploy backend to Cloud Run"
  echo "  frontend  Build and deploy frontend to Firebase Hosting"
  echo "  electron  Build and package Electron app"
  echo "  all       Deploy server + frontend (excludes Electron)"
  exit 1
}

deploy_server() {
  echo -e "${BLUE}▶ Deploying server to Cloud Run...${NC}"
  (cd "$SERVER_DIR" && gcloud run deploy "$SERVER_SERVICE" \
    --source . \
    --region "$REGION" \
    --allow-unauthenticated) || {
    echo -e "${RED}✗ Server deployment failed.${NC}"
    return 1
  }
  echo -e "${GREEN}✓ Server deployed successfully.${NC}"
}

deploy_frontend() {
  echo -e "${BLUE}▶ Building frontend...${NC}"
  (cd "$FRONTEND_DIR" && pnpm run build) || {
    echo -e "${RED}✗ Frontend build failed.${NC}"
    return 1
  }
  echo -e "${GREEN}✓ Frontend built successfully.${NC}"

  echo -e "${BLUE}▶ Deploying frontend to Firebase Hosting...${NC}"
  (cd "$FRONTEND_DIR" && firebase deploy --only hosting) || {
    echo -e "${RED}✗ Frontend deployment failed.${NC}"
    return 1
  }
  echo -e "${GREEN}✓ Frontend deployed successfully.${NC}"
}

build_electron() {
  echo -e "${BLUE}▶ Building Electron app...${NC}"
  (cd "$FRONTEND_DIR" && pnpm run build:electron) || {
    echo -e "${RED}✗ Electron build failed.${NC}"
    return 1
  }
  echo -e "${GREEN}✓ Electron built successfully.${NC}"

  echo -e "${BLUE}▶ Packaging Electron app...${NC}"
  (cd "$FRONTEND_DIR" && pnpm run package) || {
    echo -e "${RED}✗ Electron packaging failed.${NC}"
    return 1
  }
  echo -e "${GREEN}✓ Electron packaged successfully. Output: release/${NC}"
}

case "${1:-}" in
  server)
    deploy_server
    ;;
  frontend)
    deploy_frontend
    ;;
  electron)
    build_electron
    ;;
  all)
    deploy_server
    deploy_frontend
    ;;
  *)
    usage
    ;;
esac
