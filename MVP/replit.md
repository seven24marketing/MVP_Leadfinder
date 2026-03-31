# Overview

LeadPro is a B2B lead generation and contact analysis platform built with React, Express, and PostgreSQL. The application helps sales professionals discover and analyze potential business leads by providing company search capabilities, contact information management, and AI-powered contact analysis features. Users can search for companies based on various criteria, view detailed company information, access contact lists, and leverage OpenAI integration to get insights about decision-makers and optimal contact strategies.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Framework**: Shadcn/UI components built on Radix UI primitives with Tailwind CSS
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Styling**: Tailwind CSS with CSS variables for theming support
- **Component Structure**: Modular component architecture with separate UI components, page components, and business logic components

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API structure with endpoints for company search, contact management, and AI analysis
- **Error Handling**: Centralized error handling middleware with proper HTTP status codes
- **Logging**: Custom logging middleware for API requests with performance tracking

## Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Schema Management**: Drizzle migrations with shared schema definitions
- **In-Memory Storage**: MemStorage class for development/testing with seeded data
- **Connection Management**: Connection pooling through @neondatabase/serverless

## Database Schema Design
- **Companies Table**: Stores company information including name, industry, location, employee count, lead scores, and metadata
- **Contacts Table**: Manages contact details with foreign key relationships to companies, includes AI analysis fields
- **Users Table**: User management with credit system for AI analysis features
- **Relationships**: One-to-many relationship between companies and contacts

## Authentication and Authorization
- **Session Management**: Express sessions with PostgreSQL session storage using connect-pg-simple
- **Security**: CORS handling and request validation using Zod schemas
- **API Protection**: Middleware-based route protection with error handling

## External Dependencies

### AI Integration
- **OpenAI GPT-4o**: Used for contact analysis, decision-maker identification, and sales strategy recommendations
- **Analysis Features**: Contact scoring, engagement recommendations, optimal timing suggestions, and role-based insights

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Drizzle ORM**: Type-safe database operations with automatic migration support

### UI and Styling
- **Radix UI**: Accessible component primitives for complex UI patterns
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **Lucide React**: Icon library for consistent iconography

### Development Tools
- **Vite**: Fast build tool with hot module replacement and development server
- **TypeScript**: Static type checking with strict configuration
- **Replit Integration**: Development environment optimizations with error overlay and cartographer plugins

### Form and Validation
- **React Hook Form**: Form state management with performance optimization
- **Zod**: Schema validation for both client and server-side data validation
- **Hookform Resolvers**: Integration between React Hook Form and Zod validation

### State Management
- **TanStack Query**: Server state management with caching, background updates, and optimistic updates
- **React Context**: Local state management for UI components and user preferences