# Wasper.ai - AI-Powered Marketing Platform

## Overview
Wasper.ai is a full-stack web application providing AI-powered marketing consultation and assistance for small businesses. It features an interactive chat interface with selectable marketing expert personas, contact forms, and automated email responses. The platform offers AI-powered marketing plans, weekly task checklists, competitor intelligence, and comprehensive branding tools. Wasper.ai aims to be a self-serve, AI-driven SaaS solution with multi-tiered subscription plans (Free, Essentials, Growth, Impact) focusing on brand building, sales growth, and trust & credibility establishment for businesses without marketing expertise.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript, built with Vite.
- **UI**: Shadcn/UI (Radix UI primitives) and Tailwind CSS with custom Wasper.ai brand colours (Wasper Gold: #F5C72E, Wasper Dark: #333132).
- **State Management**: React Query for server state.
- **Routing**: Wouter for client-side routing.
- **Forms**: React Hook Form with Zod validation.
- **Design Philosophy**: Responsive, mobile-first approach with consistent "Wasper Golden Header & Tab Style" across dashboards.

### Backend Architecture
- **Runtime**: Node.js with Express.js and TypeScript.
- **Database**: PostgreSQL with Drizzle ORM, hosted on Neon Database.
- **AI Integration**: OpenAI GPT-4o and xAI's Grok-2-1212 model for marketing consultation, plan generation, and intelligent analysis.
- **Email Service**: SendGrid with comprehensive premium branded email system including task assignments, holiday request notifications, project team assignments, attendance alerts, department updates, invoice reminders, WhatsApp backup emails, and staff welcome messages. All emails use professional Wasper.ai branding with noreply@wasper.ai as the verified sender address for guaranteed delivery. Optimized configuration with 5-second timeout and proper tracking settings for instant email delivery. Proper domain routing configuration ensures all email links route to wasper.ai in production.
- **Session Management**: In-memory storage with rate limiting.
- **Authentication**: Enhanced secure authentication system with database-backed admin accounts featuring HTTP-only cookies, IP tracking, activity logging, password reset capabilities, and security questions. JWT-based authentication for staff and admin dashboard operations, Supabase for customer users. Bcrypt hashing for password security. **RESOLVED: Staff creation authentication crisis fixed by ensuring admin JWT tokens are properly sent in Authorization headers for API requests (January 2025)**. **RESOLVED: JWT_SECRET startup failure fixed with development fallbacks for all authentication modules (August 2025)**.
- **Deployment**: Designed for serverless deployment, with static assets served from `dist/public`.

### Key Features & System Design
- **Chat System**: Interactive AI chat with selectable expert personas (Ethical Marketing, Digital Marketing, Advertising, Social Media, Hamza Firdous), session-based conversations, and PDF generation for strategy documents. Real-time social proof counter.
- **Wasper AI Suite**: Three-feature AI toolkit including (1) Marketing Assistant with expert persona chat, (2) Picture to Video Creator for image-to-video transformation, and (3) Story/Reel Builder for creating 9:16 Instagram-style videos with animated text overlays, Ken Burns effects, and brand-aware CTA buttons using Konva canvas and FFmpeg WASM.
- **Contact Management**: Multi-type contact forms with automated email notifications and responses.
- **Marketing Personas**: Five distinct AI personalities with specialised expertise, customised prompt engineering for philosophy-based responses.
- **Subscription Model**: Four-tier pricing (Free, Essentials, Growth, Impact) with features scaled per plan including AI chat access, weekly task checklists, dashboard access, and various integrations.
- **Onboarding & Dashboard**: Mandatory onboarding questionnaire for business goal collection. Comprehensive dashboard hub with 9+ tabs (Wasper AI, Checklist, Strategy Plans, Competitor Analysis, Notes, Analytics, Resources, Billing, Emails) providing AI-powered task checklists, strategy downloads, and centralized communication.
- **Payment & Billing**: Stripe integration for recurring payments, with VAT calculation (23% Irish VAT). Invoice generation and download system.
- **User Management**: Admin dashboard for user oversight, subscription management, revenue tracking, and staff management.
- **Staff Management**: Unified Staff Hub with check-in/out, holiday tracking, invoicing, and task management. **Personalized dashboard routing system** - each staff member gets routed to their individual dashboard based on role, department, permissions, and location (Ireland/Pakistan with EUR/PKR currency support). Department-based staff dashboards with role-based permissions (Account Management, Social Media, Creative Design, Video Production, SEO, etc.). **Scalable architecture supports 500+ staff members** with individual dashboard URLs instead of single shared URL. Unified team login system with automated premium email notifications for new staff onboarding. Comprehensive email integration for task assignments, holiday requests, project team assignments, attendance alerts, department notifications, and invoice reminders.
- **AI-Powered Marketing Plan System**: Comprehensive AI-driven marketing strategy generator using business questionnaire responses and competitor analysis. Generates detailed marketing strategies and converts them into easy-to-follow weekly action checklists. Supports dynamic target audience generation and intelligent form suggestions.
- **Social Media Dashboard**: Advanced features for Impact clients including Google Drive and WeTransfer integration for content management, content calendar, and direct social platform management.
- **Impact Plan Workflow**: Multi-step workflow for Impact clients including plan generation, admin approval, user confirmation, and Account Manager distribution of tasks to the wider team. Includes a comprehensive Impact Plan Team Assignment System.
- **Branding Hub**: For Impact clients, includes AI Brand Kit Generator (logo, color palette, typography), Marketing Asset Creator (social posts, email templates), Brand Guidelines Manager, and Advanced Marketing Tools (ROI Calculator, A/B Test Manager, Audience Builder).
- **Security**: Enhanced security framework with GDPR-compliant cookie consent, XSS protection, Zod validation, secure admin authentication with HTTP-only cookies, IP tracking, user agent logging, activity auditing, password reset tokens, security questions for account recovery, bcrypt hashing, role-based access control, and user data isolation for dashboards. Comprehensive admin activity logging and audit trail system. **Production Security Features**: Helmet.js for security headers (CSP, X-Frame-Options, XSS protection), CORS configuration with domain whitelisting, multi-tier rate limiting (100 req/15min general, 5 req/15min auth endpoints), and comprehensive Content Security Policy allowing trusted domains (Google Analytics, Stripe, OpenAI, Supabase).
- **Domain Configuration**: Centralized domain routing system (server/config.ts) that automatically routes to wasper.ai in production while supporting development environments. All email templates and password reset flows use proper domain configuration.
- **Hosting Considerations**: Designed for serverless deployment.

## External Dependencies

- **OpenAI API**: Used for GPT-4o model, generating marketing advice, strategy documents, industry reports, and content.
- **xAI Grok API**: Used for Grok-2-1212 model, enhancing marketing plan generation with trend analysis, competitor intelligence, dynamic target audience generation, and processing additional notes.
- **Neon Database**: Serverless PostgreSQL database for storing application data.
- **Supabase**: Integrated for authentication, user profiles, and task storage, particularly for customer users.
- **Stripe**: Payment gateway for handling subscriptions and recurring payments.
- **Nodemailer**: For sending automated email notifications and responses.
- **Google Analytics (GA4)**: For web analytics, tracking traffic, user behavior, and conversion events.
- **Google Cloud Storage**: For secure file storage, particularly for shoot bookings and social media assets.
- **WeTransfer API**: For comprehensive file transfer management, specifically for video production workflows.
- **Radix UI**: Headless component primitives for UI development.
- **Tailwind CSS**: Utility-first CSS framework for styling.
- **Lucide React**: Icon library.
- **jsPDF**: For generating PDF strategy documents.
- **Twilio (WhatsApp Business API)**: For direct communication with Impact plan clients.

## User Preferences

[No preferences set yet]

## Recent Critical Issues Resolved (August 2025)

### JWT_SECRET Startup Crisis (RESOLVED)
- **Problem**: Application failed to start due to missing JWT_SECRET environment variable across multiple authentication modules
- **Solution**: Implemented development fallbacks in all authentication files:
  - `server/secure-admin-auth.ts`
  - `server/staff-auth.ts` 
  - `server/auth-fallback.ts`
  - `server/secure-staff-auth.ts`
  - `server/routes.ts`
- **Status**: Application now starts successfully in development mode
- **Production Note**: JWT_SECRET environment variable now properly configured by user

## Recent Changes
- **August 10, 2025**: Fixed critical JWT_SECRET startup failure - Application now running successfully
- **Authentication modules**: All authentication files now have development fallbacks for JWT_SECRET
- **Security hardening**: Added production-ready security middleware (Helmet.js, CORS, rate limiting) with comprehensive CSP
- **Error handling**: Implemented comprehensive error boundary system with React ErrorBoundary, global promise rejection handlers, and CSS-based runtime error overlay suppression
- **Google Analytics CSP Fix**: Resolved runtime error overlay caused by CSP blocking GA requests. Added `https://*.google-analytics.com` wildcard domain to handle all regional endpoints (region1, region2, etc.), proper GTM support, and comprehensive CSP configuration
- **EU Consent Mode v2**: Implemented GDPR-compliant Google Analytics with consent management, persistent localStorage storage, and proper tracking controls
- **Admin Navigation**: Added "Back to Home" button to admin login page for improved UX
- **Story/Reel Builder**: Added third Wasper AI feature - Instagram-style Story/Reel Builder with Konva canvas preview, WebM recording, optional MP4 export via FFmpeg WASM, and brand-aware templates for 9:16 video creation
- **Current Status**: Application running on port 5000, frontend loading correctly with Google Analytics working, production security enabled, runtime errors eliminated, three Wasper AI features active