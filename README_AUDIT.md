# Wasper.ai - AI-Powered Marketing Platform - Audit Documentation

## Project Overview
Wasper.ai is a comprehensive AI-powered marketing intelligence platform that generates business insights through adaptive workflows and staff management capabilities. The platform offers multi-tiered subscription plans (Free, Essentials €49, Growth €399, Impact €899+) with AI-driven marketing consultation and automated business processes.

## Architecture Summary

### Frontend
- **Framework**: React 18 + TypeScript with Vite
- **UI**: Shadcn/UI (Radix UI primitives) + Tailwind CSS
- **State**: React Query for server state management
- **Routing**: Wouter for client-side routing
- **Forms**: React Hook Form + Zod validation

### Backend
- **Runtime**: Node.js + Express.js + TypeScript
- **Database**: PostgreSQL (Neon) with Drizzle ORM
- **Authentication**: JWT-based admin/staff auth + Supabase for customers
- **AI Integration**: OpenAI GPT-4o + xAI Grok-2-1212
- **Email**: SendGrid with premium branded templates
- **Payments**: Stripe integration for subscriptions

### Key Features
- Interactive AI chat with expert personas
- Comprehensive staff management (500+ members)
- Multi-currency support (EUR/PKR)
- Advanced dashboard systems
- Automated email workflows
- Marketing plan generation
- Competitor intelligence

## Demo Credentials
**Admin Access:**
- Email: hamza.firdous@gmail.com
- Username: Hamza  
- Password: Hamza$2024
- Role: super_admin

**Staff Default:**
- Password: staff2025 (for all new staff members)

**Test Environments:**
- Development: Uses in-memory storage + real APIs
- Production: Full database integration

## Environment Variables Required

### Core Services
```
DATABASE_URL=postgresql://...
SENDGRID_API_KEY=SG.xxx
OPENAI_API_KEY=sk-xxx
XAI_API_KEY=xai-xxx
```

### Authentication & Session
```
SESSION_SECRET=xxx
FRONTEND_URL=https://wasper.ai
```

### Google Services
```
GOOGLE_OAUTH_CLIENT_ID=xxx
GOOGLE_OAUTH_CLIENT_SECRET=xxx
GOOGLE_API_KEY=xxx
GOOGLE_CLOUD_BUCKET=xxx
```

### Database Connection
```
PGHOST=xxx
PGUSER=xxx
PGPASSWORD=xxx
PGDATABASE=xxx
PGPORT=5432
```

## Key Business Logic

### Subscription Tiers
1. **Free (€0)**: Basic chat access
2. **Essentials (€49)**: Dashboard + weekly tasks
3. **Growth (€399)**: Advanced analytics + competitor intelligence  
4. **Impact (€899+)**: Full team management + custom pricing

### Staff Management System
- Individual dashboard routing per staff member
- Department-based permissions (Account Management, Creative, etc.)
- Automated welcome emails with temporary passwords
- Multi-location support (Ireland/Pakistan)
- Currency-specific workflows (EUR/PKR)

### AI Integration Points
- Chat system with 5 expert personas
- Marketing plan generation using business questionnaires
- Competitor analysis and trend insights
- Dynamic target audience generation
- Intelligent form suggestions

### Email Automation
- Staff onboarding workflows
- Holiday request notifications
- Task assignment alerts
- Invoice reminders
- Premium branded templates with wasper.ai domain routing

## Security Implementation
- HTTP-only cookies for admin sessions
- bcrypt password hashing
- IP tracking and user agent logging
- Activity audit trails
- Role-based access control
- GDPR-compliant cookie consent

## Database Schema Highlights
- Multi-tenant user isolation
- Staff hierarchy with role permissions
- Audit logging for admin activities
- Session storage with automatic cleanup
- Subscription and billing tracking

## Performance Considerations
- React Query for optimized data fetching
- Vite for fast development builds
- Serverless-ready architecture
- Database connection pooling
- Email delivery optimization (5-second timeout)

## Production Deployment
- Domain: wasper.ai
- Build target: Static assets + Node.js server
- Database: Neon PostgreSQL with connection pooling
- Email: SendGrid with verified sender domain
- File storage: Google Cloud Storage integration

## Recent Changes & Status
- Fixed TypeScript compilation errors for deployment
- Resolved staff management authentication issues
- Added missing database schema columns
- Verified email delivery system
- Confirmed all API endpoints operational
- System verified production-ready (January 2025)

## Known Technical Debt
- Duplicate case clause in onboarding.tsx (non-blocking warning)
- Some API response inconsistencies in client onboarding endpoints
- Admin audit logging schema recently updated

## Development Notes
- Uses comprehensive LSP diagnostics
- Extensive error handling and logging
- Real-time system health monitoring
- Multi-environment configuration support
- Automated testing capabilities built-in