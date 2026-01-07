# StockView - Stock Tracking Application

## Overview

StockView is a stock market tracking web application that allows users to search for stocks, view price quotes with historical charts, and manage a personal watchlist. The application uses real-time data from Yahoo Finance API and provides a clean, responsive interface for monitoring stock performance.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state caching and synchronization
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **Charts**: Recharts library for stock price visualization
- **Build Tool**: Vite with hot module replacement

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints defined in `shared/routes.ts` with Zod schemas for validation
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Authentication**: Replit Auth integration using OpenID Connect with Passport.js
- **Session Management**: express-session with PostgreSQL session store (connect-pg-simple)

### Data Storage
- **Database**: PostgreSQL (provisioned via Replit)
- **Schema Location**: `shared/schema.ts` defines users and watchlist tables
- **Auth Schema**: `shared/models/auth.ts` defines sessions and users tables for Replit Auth
- **Migrations**: Drizzle Kit for schema migrations (`drizzle.config.ts`)

### Project Structure
```
├── client/src/          # React frontend
│   ├── components/ui/   # shadcn/ui components
│   ├── hooks/           # Custom React hooks
│   ├── lib/             # Utilities and query client
│   └── pages/           # Route components
├── server/              # Express backend
│   ├── routes.ts        # API route handlers
│   ├── storage.ts       # Database access layer
│   └── replit_integrations/auth/  # Replit Auth integration
├── shared/              # Shared types and schemas
│   ├── schema.ts        # Drizzle database schema
│   ├── routes.ts        # API route definitions
│   └── models/          # Data models
└── migrations/          # Database migrations
```

### Key Design Patterns
- **Storage Interface Pattern**: `IStorage` interface in `server/storage.ts` abstracts database operations
- **Shared Schema**: Database schemas and API types shared between frontend and backend via `@shared` path alias
- **Type-Safe API**: Zod schemas define API request/response types in `shared/routes.ts`

## External Dependencies

### Third-Party APIs
- **Yahoo Finance**: `yahoo-finance2` npm package for real-time stock quotes, search, and historical data

### Authentication
- **Replit Auth**: OpenID Connect authentication via Replit's identity provider
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple

### Database
- **PostgreSQL**: Primary database accessed via `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe database queries and schema management

### Required Environment Variables
- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Secret for session encryption
- `ISSUER_URL`: Replit OIDC issuer (defaults to https://replit.com/oidc)
- `REPL_ID`: Replit environment identifier (auto-injected)