# Cross-Border Tax Platform

## Overview

A compliance-first cross-border tax platform for immigrants in the U.S. The core value proposition is helping users identify exactly which US tax forms they need to file, understand key deadlines, and avoid heavy penalties. The platform provides a personalized forms checklist, deadline tracking, and penalty risk assessment based on the user's country of origin, visa status, and financial situation.

The application follows a multi-step wizard flow: Home → Use Case Selection → Country Selection → Personalization → Results Dashboard, with an AI-powered tax copilot chat assistant.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: React Context for session state, TanStack React Query for server state
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens (CSS variables for theming)
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript with ESM modules
- **Build Tool**: Vite for frontend, esbuild for server bundling
- **API Design**: RESTful endpoints under `/api/*` prefix

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` contains all table definitions
- **Migrations**: Drizzle Kit for schema migrations (`drizzle-kit push`)

### Key Design Patterns
- **Shared Types**: The `shared/` directory contains schema and types used by both frontend and backend
- **Session Tracking**: Client-side session management with server-side persistence for analytics
- **Event Analytics**: Custom event tracking system for user behavior analysis

### Project Structure
```
client/src/          # React frontend
  components/        # Reusable UI components
  components/ui/     # shadcn/ui components
  pages/             # Route page components
  lib/               # Utilities and context providers
server/              # Express backend
  routes.ts          # API route definitions
  storage.ts         # Database access layer
  db.ts              # Database connection
shared/              # Shared types and schema
```

## External Dependencies

### AI Integration
- **Anthropic Claude SDK**: Powers the TaxCopilot AI chat assistant for answering tax-related questions

### Database
- **PostgreSQL**: Primary database (connection via `DATABASE_URL` environment variable)
- **Drizzle ORM**: Type-safe database queries and schema management
- **connect-pg-simple**: PostgreSQL session store

### UI Libraries
- **shadcn/ui**: Pre-built accessible components based on Radix UI
- **react-select**: Searchable dropdown for country selection
- **Lucide React**: Icon library

### Environment Variables Required
- `DATABASE_URL`: PostgreSQL connection string (auto-configured)
- `SESSION_SECRET`: Express session secret (auto-configured)
- `ADMIN_PASSWORD`: Admin analytics page password (defaults to "admin123" if not set)
- `ANTHROPIC_API_KEY`: API key for Claude AI (optional - chat uses stubbed responses without it)

## Recent Changes (January 2026)
- Added mobile Tax Copilot: floating chat button opens fullscreen copilot overlay on mobile devices
- Added beta signup email collection: stores emails in `beta_signups` table with source tracking
- Fixed event propagation bug on country selection cards causing double-toggle
- Moved admin authentication from client-side to backend with Bearer token authorization
- Fixed button sizing to use shadcn size variants instead of manual padding classes
- All end-to-end tests passing for full user journey

## Admin Analytics
The admin analytics page is accessible at `/admin/analytics` and requires password authentication.
- Password is set via `ADMIN_PASSWORD` environment variable
- Authentication tokens are stored in localStorage for session persistence
- Backend validates Bearer token against the admin password