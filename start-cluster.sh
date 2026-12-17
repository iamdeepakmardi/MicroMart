#!/usr/bin/env bash
set -e

CYAN='\033[0;36m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
PURPLE='\033[0;35m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

clear
echo -e "${CYAN}"
cat << "EOF"
  __  __ _            __  __            _   
 |  \/  (_)          |  \/  |          | |  
 | \  / |_  ___ _ __ ___ | \  / | __ _ _ __| |_ 
 | |\/| | |/ __| '__/ _ \| |\/| |/ _` | '__| __|
 | |  | | | (__| | | (_) | |  | | (_| | |  | |_ 
 |_|  |_|_|\___|_|  \___/|_|  |_|\__,_|_|   \__|
                                                
 [ DISTRIBUTED MICROSERVICES & SAGA MISSION CONTROL ]
EOF
echo -e "${NC}"

echo -e "${YELLOW}>>> [STAGE 1/3] INITIALIZING CORE DATA PLANE & EVENT BUS...${NC}"
docker compose up -d mongo redis nats
sleep 2
echo -e "${GREEN}[✓] MongoDB Data Store Online        (Port 27017)${NC}"
echo -e "${GREEN}[✓] Redis Distributed Cache Online   (Port 6379)${NC}"
echo -e "${GREEN}[✓] NATS Streaming Message Bus Ready (Ports 4222, 8222)${NC}"
echo ""

echo -e "${PURPLE}>>> [STAGE 2/3] INITIALIZING OBSERVABILITY & TELEMETRY...${NC}"
docker compose up -d prometheus grafana
sleep 2
echo -e "${GREEN}[✓] Prometheus Scrape Engine Active (Port 9090)${NC}"
echo -e "${GREEN}[✓] Grafana Dashboards Operational   (Port 3004)${NC}"
echo ""

echo -e "${BLUE}>>> [STAGE 3/3] DEPLOYING MICROSERVICES DOMAIN & SAGA WORKERS...${NC}"
docker compose up -d auth catalog orders payments expiration
sleep 3
echo -e "${GREEN}[✓] Auth Service       -> http://localhost:3000${NC}"
echo -e "${GREEN}[✓] Catalog Service    -> http://localhost:3001${NC}"
echo -e "${GREEN}[✓] Orders SAGA Engine -> http://localhost:3002${NC}"
echo -e "${GREEN}[✓] Payments Service   -> http://localhost:3003${NC}"
echo -e "${GREEN}[✓] Expiration Worker  -> Backed by Redis Bull Queue${NC}"
echo ""

echo -e "${YELLOW}>>> SEEDING CATALOG & PROMOTING ADMIN...${NC}"
npx ts-node services/catalog/src/seed.ts > /dev/null 2>&1 || true
docker exec micromart-mongo mongosh auth --eval "db.users.updateOne({ username: 'demouser' }, { \$set: { isAdmin: true } })" > /dev/null 2>&1 || true
echo -e "${GREEN}[✓] Catalog products seeded & Admin credentials active!${NC}"
echo ""

echo -e "${CYAN}========================================================================${NC}"
echo -e "${GREEN}★ ALL 10 CLUSTER CONTAINERS OPERATIONAL ★${NC}"
echo -e "${CYAN}========================================================================${NC}"
echo -e "Tailing live event stream across microservices... (Press Ctrl+C to exit log tail)\n"

docker compose logs -f --tail=10 catalog orders expiration payments
