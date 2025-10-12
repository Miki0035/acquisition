# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Development Commands

**Development Server:**

```bash
npm run dev
```

Starts the server with Node.js watch mode for automatic restarts on file changes.

**Code Quality:**

```bash
npm run lint          # Check for ESLint errors
npm run lint:fix       # Fix ESLint errors automatically
npm run format         # Format code with Prettier
npm run format:check   # Check formatting without fixing
```

**Database Operations:**

```bash
npm run db:generate    # Generate Drizzle schema migrations
npm run db:migrate     # Apply database migrations
npm run db:studio      # Open Drizzle Studio for database inspection
```

**Health Check:**

```bash
curl http://localhost:3000/health
```

## Architecture Overview

This is a Node.js/Express REST API for user acquisition with authentication features, built using modern ES modules and a layered architecture.

### Technology Stack

- **Runtime:** Node.js with ES modules (`"type": "module"`)
- **Framework:** Express.js 5.x
- **Database:** PostgreSQL with Neon serverless, Drizzle ORM
- **Authentication:** JWT tokens with HTTP-only cookies
- **Validation:** Zod schemas
- **Security:** Helmet, CORS, bcrypt password hashing
- **Logging:** Winston with file and console outputs
- **Code Quality:** ESLint + Prettier

### Directory Structure & Import Patterns

The project uses Node.js import maps for clean internal imports:

```javascript
// Import patterns defined in package.json
import controller from "#controllers/auth.controller.js";
import { db } from "#config/database.js";
import { users } from "#models/user.model.js";
```

**Core Directories:**

- `src/config/` - Database connections and logger configuration
- `src/controllers/` - Request handlers and business logic coordination
- `src/models/` - Drizzle ORM database schema definitions
- `src/routes/` - Express route definitions and middleware
- `src/services/` - Business logic and data access layer
- `src/utils/` - Shared utilities (JWT, cookies, formatting)
- `src/validations/` - Zod validation schemas

### Key Architectural Patterns

**Layered Architecture:**

1. Routes → Controllers → Services → Models
2. Validation happens at controller level using Zod
3. Database operations isolated in services
4. Utilities shared across layers

**Authentication Flow:**

- JWT tokens stored in HTTP-only cookies
- Cookie security adapts to NODE_ENV (secure in production)
- Password hashing with bcrypt (10 rounds)
- Role-based access with "user" and "admin" roles

**Error Handling:**

- Winston logger for structured logging
- Validation errors formatted consistently
- Database errors caught and re-thrown with context
- Environment-aware logging (console in development, files in production)

**Database Pattern:**

- Drizzle ORM with PostgreSQL dialect
- Neon serverless database connection
- Schema-first approach with migrations in `drizzle/` directory
- Models export table definitions for reuse

## Environment Configuration

Required environment variables (see `.env.example`):

```bash
PORT=3000
NODE_ENV=development
LOG_LEVEL=info
DATABASE_URL=postgresql://...
JWT_SECRET=your-secret-key-please-change-in-production
```

## Code Style & Standards

**ESLint Configuration:**

- 2-space indentation with switch case indentation
- Double quotes for strings
- Unix line endings
- Prefer const over let/var
- Arrow functions preferred
- No unused variables (except those prefixed with `_`)

**File Naming:**

- Use `.js` extension for ES modules
- Descriptive names: `auth.controller.js`, `user.model.js`
- Import/export using full file paths with extensions

## Current Implementation Status

**Completed Features:**

- User registration (`POST /api/auth/sign-up`)
- Database schema for users table
- JWT authentication setup
- Input validation with Zod
- Structured logging
- Health check endpoint

**Placeholder Routes:**

- `POST /api/auth/sign-in` (returns placeholder response)
- `POST /api/auth/sign-out` (returns placeholder response)

## Database Schema

**Users Table:**

- `id` (serial, primary key)
- `name` (varchar 255, not null)
- `email` (varchar 255, unique, not null)
- `password` (varchar 255, hashed, not null)
- `role` (varchar 50, default "user")
- `created_at`, `updated_at` (timestamps)

## Development Notes

**Testing:** No test framework is currently configured, but ESLint includes Jest globals for future test setup.

**Logging:** Logs are written to `logs/error.lg` and `logs/combined.log` files (gitignored).

**Security Considerations:**

- Passwords are hashed before storage
- JWT secret should be changed in production
- CORS is enabled for all origins (may need restriction in production)
- Helmet provides basic security headers
