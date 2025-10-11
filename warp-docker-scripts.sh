#!/bin/bash
# Docker Management Scripts for Acquisition App

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Development commands
dev_start() {
    print_status "Starting development environment with Neon Local..."
    
    # Check if .env.development exists
    if [ ! -f .env.development ]; then
        print_error ".env.development file not found!"
        print_status "Please copy .env.development template and fill in your Neon credentials."
        exit 1
    fi
    
    # Load environment variables
    export $(grep -v '^#' .env.development | xargs)
    
    # Start services
    docker-compose -f docker-compose.dev.yml up --build -d
    
    print_success "Development environment started!"
    print_status "App: http://localhost:3000"
    print_status "Health check: http://localhost:3000/health"
    print_status "Logs: docker-compose -f docker-compose.dev.yml logs -f"
}

dev_stop() {
    print_status "Stopping development environment..."
    docker-compose -f docker-compose.dev.yml down
    print_success "Development environment stopped!"
}

dev_logs() {
    docker-compose -f docker-compose.dev.yml logs -f "${1:-app}"
}

dev_shell() {
    print_status "Opening shell in development container..."
    docker-compose -f docker-compose.dev.yml exec app sh
}

dev_studio() {
    print_status "Starting Drizzle Studio..."
    docker-compose -f docker-compose.dev.yml --profile tools up drizzle-studio -d
    print_success "Drizzle Studio started at http://localhost:4983"
}

# Production commands
prod_start() {
    print_status "Starting production environment..."
    
    # Check if .env.production exists
    if [ ! -f .env.production ]; then
        print_error ".env.production file not found!"
        print_status "Please copy .env.production template and fill in your production values."
        exit 1
    fi
    
    # Load environment variables
    export $(grep -v '^#' .env.production | xargs)
    
    # Start services
    docker-compose -f docker-compose.prod.yml up --build -d
    
    print_success "Production environment started!"
    print_status "App: http://localhost:3000"
    print_status "Health check: http://localhost:3000/health"
}

prod_stop() {
    print_status "Stopping production environment..."
    docker-compose -f docker-compose.prod.yml down
    print_success "Production environment stopped!"
}

prod_logs() {
    docker-compose -f docker-compose.prod.yml logs -f "${1:-app}"
}

prod_migrate() {
    print_status "Running database migrations in production..."
    export $(grep -v '^#' .env.production | xargs)
    docker-compose -f docker-compose.prod.yml --profile migrate up migrate --abort-on-container-exit
    print_success "Database migrations completed!"
}

# Utility commands
clean() {
    print_warning "This will remove all containers, images, and volumes related to this project."
    read -p "Are you sure? (y/N) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        print_status "Cleaning up Docker resources..."
        docker-compose -f docker-compose.dev.yml down -v --rmi all 2>/dev/null || true
        docker-compose -f docker-compose.prod.yml down -v --rmi all 2>/dev/null || true
        docker system prune -f
        print_success "Cleanup completed!"
    else
        print_status "Cleanup cancelled."
    fi
}

health_check() {
    print_status "Running health check..."
    if curl -f -s http://localhost:3000/health > /dev/null; then
        print_success "Application is healthy!"
    else
        print_error "Application is not responding to health check!"
        exit 1
    fi
}

# Help function
show_help() {
    echo "Docker Management Scripts for Acquisition App"
    echo ""
    echo "Development Commands:"
    echo "  ./docker-scripts.sh dev:start    - Start development environment with Neon Local"
    echo "  ./docker-scripts.sh dev:stop     - Stop development environment"
    echo "  ./docker-scripts.sh dev:logs     - View development logs"
    echo "  ./docker-scripts.sh dev:shell    - Open shell in development container"
    echo "  ./docker-scripts.sh dev:studio   - Start Drizzle Studio for database inspection"
    echo ""
    echo "Production Commands:"
    echo "  ./docker-scripts.sh prod:start   - Start production environment"
    echo "  ./docker-scripts.sh prod:stop    - Stop production environment"
    echo "  ./docker-scripts.sh prod:logs    - View production logs"
    echo "  ./docker-scripts.sh prod:migrate - Run database migrations"
    echo ""
    echo "Utility Commands:"
    echo "  ./docker-scripts.sh clean        - Clean up all Docker resources"
    echo "  ./docker-scripts.sh health       - Check application health"
    echo "  ./docker-scripts.sh help         - Show this help message"
}

# Main script logic
case "$1" in
    "dev:start")
        dev_start
        ;;
    "dev:stop")
        dev_stop
        ;;
    "dev:logs")
        dev_logs "$2"
        ;;
    "dev:shell")
        dev_shell
        ;;
    "dev:studio")
        dev_studio
        ;;
    "prod:start")
        prod_start
        ;;
    "prod:stop")
        prod_stop
        ;;
    "prod:logs")
        prod_logs "$2"
        ;;
    "prod:migrate")
        prod_migrate
        ;;
    "clean")
        clean
        ;;
    "health")
        health_check
        ;;
    "help"|*)
        show_help
        ;;
esac