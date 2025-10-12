# Acquisition App - Dockerized Node.js API

A Node.js/Express REST API for user acquisition with JWT authentication, built with modern ES modules and containerized with Docker. Features seamless integration with Neon Database using Neon Local for development and Neon Cloud for production.

## 📋 Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Development Setup](#development-setup)
- [Production Setup](#production-setup)
- [Docker Commands Reference](#docker-commands-reference)
- [Environment Configuration](#environment-configuration)
- [Database Management](#database-management)
- [Troubleshooting](#troubleshooting)

## ✨ Features

- **JWT Authentication** with HTTP-only cookies
- **Neon Database Integration** with local development proxy
- **Docker Containerization** with multi-stage builds
- **Auto-reloading** in development with Node.js watch mode
- **Health Checks** for container monitoring
- **Structured Logging** with Winston
- **Input Validation** with Zod schemas
- **Security Middleware** with Helmet and CORS
- **Database Migrations** with Drizzle ORM

## 🛠 Technology Stack

- **Runtime:** Node.js 20 with ES modules
- **Framework:** Express.js 5.x
- **Database:** PostgreSQL with Neon (serverless)
- **ORM:** Drizzle ORM with migrations
- **Authentication:** JWT with bcrypt password hashing
- **Validation:** Zod schemas
- **Logging:** Winston
- **Containerization:** Docker & Docker Compose
- **Development:** Neon Local proxy for ephemeral branches

## 📋 Prerequisites

Before you begin, ensure you have:

1. **Docker & Docker Compose** installed

    ```bash
    # Verify installation
    docker --version
    docker-compose --version
    ```

2. **Neon Database Account** ([Sign up here](https://neon.tech))
    - Neon Project created
    - Neon API Key generated
    - Project ID noted

3. **Git** for cloning the repository

## 🚀 Quick Start

### 1. Clone and Setup

```bash
# Clone the repository
git clone <your-repo-url>
cd acquisition

# Make Docker scripts executable
chmod +x docker-scripts.sh
```

### 2. Configure Environment

```bash
# Copy and configure development environment
cp .env.development .env.development.local
# Edit .env.development.local with your Neon credentials

# Copy and configure production environment (if needed)
cp .env.production .env.production.local
# Edit .env.production.local with your production values
```

### 3. Start Development Environment

```bash
# Start development with Neon Local
./docker-scripts.sh dev:start

# Or manually
docker-compose -f docker-compose.dev.yml up --build -d
```

### 4. Verify Installation

```bash
# Check health
curl http://localhost:3000/health

# View logs
./docker-scripts.sh dev:logs
```

## 🔧 Development Setup

### Environment Configuration

Edit `.env.development` with your Neon credentials:

```bash
# NEON CONFIGURATION
NEON_API_KEY=your_neon_api_key_here
NEON_PROJECT_ID=your_neon_project_id_here
PARENT_BRANCH_ID=main

# SECURITY
JWT_SECRET=your-development-jwt-secret-here
```

### Start Development Environment

The development setup uses **Neon Local**, which creates ephemeral database branches that are automatically created when containers start and deleted when they stop.

```bash
# Start all services (app + Neon Local + optional Drizzle Studio)
./docker-scripts.sh dev:start

# View logs
./docker-scripts.sh dev:logs

# Access container shell
./docker-scripts.sh dev:shell

# Start Drizzle Studio for database inspection
./docker-scripts.sh dev:studio
```

### Development Features

- **Hot Reloading:** Code changes automatically restart the server
- **Ephemeral Database Branches:** Fresh database branch for each session
- **Drizzle Studio:** Database inspection at `http://localhost:4983`
- **Health Monitoring:** Built-in health checks
- **Volume Mounts:** Source code mounted for real-time updates

### Development URLs

- **Application:** http://localhost:3000
- **Health Check:** http://localhost:3000/health
- **Drizzle Studio:** http://localhost:4983 (when enabled)

## 🚀 Production Setup

### Environment Configuration

Edit `.env.production` with your production values:

```bash
# DATABASE CONFIG - Neon Cloud Database
DATABASE_URL=postgres://username:password@hostname.neon.tech/database?sslmode=require

# SECURITY - Use a strong, randomly generated JWT secret
JWT_SECRET=your-secure-production-jwt-secret

# CORS CONFIGURATION - Restrict to your domain
CORS_ORIGIN=https://yourdomain.com
```

### Deploy Production Environment

```bash
# Start production environment
./docker-scripts.sh prod:start

# Run database migrations
./docker-scripts.sh prod:migrate

# View production logs
./docker-scripts.sh prod:logs
```

### Production Features

- **Optimized Docker Images:** Multi-stage builds for smaller production images
- **Resource Limits:** CPU and memory constraints
- **Health Checks:** Container health monitoring
- **Restart Policies:** Automatic restart on failure
- **Security:** Non-root user, minimal attack surface

## 📖 Docker Commands Reference

### Development Commands

| Command                                  | Description                   |
| ---------------------------------------- | ----------------------------- |
| `./docker-scripts.sh dev:start`          | Start development environment |
| `./docker-scripts.sh dev:stop`           | Stop development environment  |
| `./docker-scripts.sh dev:logs [service]` | View logs (default: app)      |
| `./docker-scripts.sh dev:shell`          | Open shell in app container   |
| `./docker-scripts.sh dev:studio`         | Start Drizzle Studio          |

### Production Commands

| Command                                   | Description                  |
| ----------------------------------------- | ---------------------------- |
| `./docker-scripts.sh prod:start`          | Start production environment |
| `./docker-scripts.sh prod:stop`           | Stop production environment  |
| `./docker-scripts.sh prod:logs [service]` | View production logs         |
| `./docker-scripts.sh prod:migrate`        | Run database migrations      |

### Utility Commands

| Command                      | Description                      |
| ---------------------------- | -------------------------------- |
| `./docker-scripts.sh clean`  | Remove all containers and images |
| `./docker-scripts.sh health` | Check application health         |
| `./docker-scripts.sh help`   | Show help message                |

### Manual Docker Compose Commands

```bash
# Development
docker-compose -f docker-compose.dev.yml up --build -d
docker-compose -f docker-compose.dev.yml logs -f
docker-compose -f docker-compose.dev.yml down

# Production
docker-compose -f docker-compose.prod.yml up --build -d
docker-compose -f docker-compose.prod.yml logs -f
docker-compose -f docker-compose.prod.yml down

# With profiles
docker-compose -f docker-compose.dev.yml --profile tools up drizzle-studio -d
docker-compose -f docker-compose.prod.yml --profile migrate up migrate
```

## ⚙️ Environment Configuration

### Development (.env.development)

```bash
# Server
PORT=3000
NODE_ENV=development
LOG_LEVEL=debug

# Database (Neon Local)
DATABASE_URL=postgres://neon:npg@neon-local:5432/neondb?sslmode=require

# Neon Configuration
NEON_API_KEY=your_neon_api_key_here
NEON_PROJECT_ID=your_neon_project_id_here
PARENT_BRANCH_ID=main

# Security
JWT_SECRET=dev-secret-change-in-production
```

### Production (.env.production)

```bash
# Server
PORT=3000
NODE_ENV=production
LOG_LEVEL=info

# Database (Neon Cloud)
DATABASE_URL=postgres://user:pass@hostname.neon.tech/db?sslmode=require

# Security
JWT_SECRET=super-secure-random-secret-for-production
CORS_ORIGIN=https://yourdomain.com
```

## 🗄️ Database Management

### Development Database

- **Neon Local** creates ephemeral branches automatically
- Each container startup gets a fresh database branch
- No manual cleanup required - branches are deleted when containers stop
- Perfect for testing without affecting production data

### Production Database

- Uses **Neon Cloud** serverless PostgreSQL
- Persistent data with automatic scaling
- Connection pooling handled by Neon
- Run migrations with: `./docker-scripts.sh prod:migrate`

### Database Operations

```bash
# Generate migrations (development)
docker-compose -f docker-compose.dev.yml exec app npm run db:generate

# Apply migrations (development)
docker-compose -f docker-compose.dev.yml exec app npm run db:migrate

# Open Drizzle Studio
./docker-scripts.sh dev:studio

# Production migrations
./docker-scripts.sh prod:migrate
```

## 🔍 Troubleshooting

### Common Issues

#### 1. Neon Local Connection Issues

```bash
# Check Neon Local logs
docker-compose -f docker-compose.dev.yml logs neon-local

# Verify environment variables
docker-compose -f docker-compose.dev.yml exec app env | grep NEON
```

#### 2. Database Connection Errors

```bash
# Test database connection
docker-compose -f docker-compose.dev.yml exec app node -e "
import { db } from '#config/database.js';
console.log('Testing connection...');
try {
  const result = await db.execute('SELECT 1 as test');
  console.log('Connection successful:', result);
} catch (error) {
  console.error('Connection failed:', error);
}
"
```

#### 3. Container Build Issues

```bash
# Clean and rebuild
./docker-scripts.sh clean
docker system prune -a
./docker-scripts.sh dev:start
```

#### 4. Permission Issues

```bash
# Fix log permissions
sudo chown -R $USER:$USER logs/
chmod -R 755 logs/
```

### Health Checks

```bash
# Application health
curl -f http://localhost:3000/health

# Container health
docker-compose -f docker-compose.dev.yml ps

# Service logs
./docker-scripts.sh dev:logs [service-name]
```

### Environment Debugging

```bash
# Check loaded environment
docker-compose -f docker-compose.dev.yml exec app env

# Test environment file loading
grep -v '^#' .env.development | xargs -I {} echo {}
```

## 📝 API Endpoints

| Method | Endpoint             | Description               |
| ------ | -------------------- | ------------------------- |
| `GET`  | `/health`            | Health check endpoint     |
| `POST` | `/api/auth/sign-up`  | User registration         |
| `POST` | `/api/auth/sign-in`  | User login (placeholder)  |
| `POST` | `/api/auth/sign-out` | User logout (placeholder) |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test with Docker: `./docker-scripts.sh dev:start`
5. Run linting: `docker-compose -f docker-compose.dev.yml exec app npm run lint`
6. Submit a pull request

## 📄 License

This project is licensed under the ISC License - see the package.json file for details.

---

**Need Help?**

- Check the [troubleshooting section](#troubleshooting)
- Review Docker logs: `./docker-scripts.sh dev:logs`
- Open an issue in the repository
