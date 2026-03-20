#!/bin/bash
# =============================================================================
# OmniLogistics Core - Local Setup Script
# =============================================================================
# Usage: ./scripts/setup-local.sh
# 
# This script sets up the complete local development environment:
# - Docker services (PostgreSQL, MongoDB, Redis)
# - Environment variables
# - Prisma client
# - Dependencies
# =============================================================================

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

log_info() { echo -e "${BLUE}[INFO]${NC} $1"; }
log_success() { echo -e "${GREEN}[SUCCESS]${NC} $1"; }
log_warn() { echo -e "${YELLOW}[WARN]${NC} $1"; }
log_error() { echo -e "${RED}[ERROR]${NC} $1"; }

# Get script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

cd "$PROJECT_ROOT"

echo ""
echo "========================================"
echo "  OmniLogistics Core - Local Setup"
echo "========================================"
echo ""

# =============================================================================
# Step 1: Check Prerequisites
# =============================================================================
log_info "Checking prerequisites..."

if ! command -v docker &> /dev/null; then
    log_error "Docker is not installed. Please install Docker first."
    exit 1
fi

if ! command -v docker compose &> /dev/null; then
    log_error "Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

if ! command -v node &> /dev/null; then
    log_error "Node.js is not installed. Please install Node.js 20+ first."
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 20 ]; then
    log_error "Node.js 20+ is required. Current version: $(node -v)"
    exit 1
fi

log_success "Prerequisites check passed"
echo ""

# =============================================================================
# Step 2: Start Docker Services
# =============================================================================
log_info "Starting Docker services (PostgreSQL, MongoDB, Redis)..."

docker compose up -d db mongo redis

# Wait for PostgreSQL to be ready
log_info "Waiting for PostgreSQL to be ready..."
for i in {1..30}; do
    if docker compose exec -T db pg_isready -U postgres &> /dev/null; then
        log_success "PostgreSQL is ready"
        break
    fi
    if [ $i -eq 30 ]; then
        log_error "PostgreSQL failed to start within 30 seconds"
        exit 1
    fi
    sleep 1
done

# Wait for MongoDB to be ready
log_info "Waiting for MongoDB to be ready..."
for i in {1..30}; do
    if docker compose exec -T mongo mongosh --eval "db.adminCommand('ping')" &> /dev/null; then
        log_success "MongoDB is ready"
        break
    fi
    if [ $i -eq 30 ]; then
        log_warn "MongoDB may not be ready yet, continuing anyway..."
    fi
    sleep 1
done

echo ""

# =============================================================================
# Step 3: Environment Variables
# =============================================================================
log_info "Setting up environment variables..."

# Root .env
if [ ! -f .env ]; then
    if [ -f .env.example ]; then
        cp .env.example .env
        log_success "Created .env from .env.example"
    else
        cat > .env << 'EOF'
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/omnilogistics?schema=public"
REDIS_URL="redis://localhost:6379"
MONGO_URL="mongodb://mongo:mongo@localhost:27017/omnilogistics_geo?authSource=admin"
JWT_SECRET="omnilogistics-dev-secret-key-2026"
JWT_EXPIRES_IN="7d"
PORT=3000
NODE_ENV=development
EOF
        log_success "Created .env with default values"
    fi
else
    log_info ".env already exists, skipping"
fi

# packages/db/.env
if [ ! -f packages/db/.env ]; then
    cat > packages/db/.env << 'EOF'
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/omnilogistics?schema=public"
EOF
    log_success "Created packages/db/.env"
fi

# apps/api/.env
if [ ! -f apps/api/.env ]; then
    cat > apps/api/.env << 'EOF'
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/omnilogistics
MONGO_URL=mongodb://mongo:mongo@localhost:27017/omnilogistics_geo?authSource=admin
REDIS_URL=redis://localhost:6379
JWT_SECRET=omnilogistics-dev-secret-key-2026
JWT_EXPIRES_IN=7d
PORT=3000
NODE_ENV=development
EOF
    log_success "Created apps/api/.env"
fi

echo ""

# =============================================================================
# Step 4: Install Dependencies
# =============================================================================
log_info "Installing dependencies..."

if [ ! -f package-lock.json ]; then
    npm install
fi

# Install all workspace dependencies
npm install

log_success "Dependencies installed"
echo ""

# =============================================================================
# Step 5: Setup Prisma
# =============================================================================
log_info "Setting up Prisma..."

cd packages/db
npx prisma generate
npx prisma migrate deploy

cd "$PROJECT_ROOT"

log_success "Prisma client generated and migrations applied"
echo ""

# =============================================================================
# Step 6: Verify Setup
# =============================================================================
log_info "Verifying setup..."

ERRORS=0

# Check PostgreSQL
if docker compose exec -T db pg_isready -U postgres &> /dev/null; then
    log_success "PostgreSQL: Running on localhost:5432"
else
    log_error "PostgreSQL: Not responding"
    ERRORS=$((ERRORS + 1))
fi

# Check MongoDB
if docker compose exec -T mongo mongosh --eval "db.adminCommand('ping')" &> /dev/null; then
    log_success "MongoDB: Running on localhost:27017"
else
    log_warn "MongoDB: May not be running"
fi

# Check Redis
if docker compose exec -T redis redis-cli ping &> /dev/null; then
    log_success "Redis: Running on localhost:6379"
else
    log_warn "Redis: May not be running"
fi

# Check .env
if [ -f .env ] && grep -q "DATABASE_URL" .env; then
    log_success ".env: Configured"
else
    log_error ".env: Not configured"
    ERRORS=$((ERRORS + 1))
fi

echo ""

# =============================================================================
# Final Summary
# =============================================================================
echo "========================================"
echo "  Setup Complete!"
echo "========================================"
echo ""
echo "Services running:"
echo "  - PostgreSQL: localhost:5432"
echo "  - MongoDB:    localhost:27017"
echo "  - Redis:      localhost:6379"
echo ""
echo "Database credentials:"
echo "  User:     postgres"
echo "  Password: postgres"
echo "  Database: omnilogistics"
echo ""
echo "To start development:"
echo "  npm run dev              # All apps"
echo "  npm run dev --filter=api      # API only"
echo "  npm run dev --filter=admin    # Admin only"
echo ""
echo "To run tests:"
echo "  npm run test             # All apps"
echo "  npm run test --filter=api     # API tests only"
echo ""

if [ $ERRORS -gt 0 ]; then
    log_error "Setup completed with $ERRORS error(s). Please review."
    exit 1
fi

log_success "Everything is ready! 🎉"
