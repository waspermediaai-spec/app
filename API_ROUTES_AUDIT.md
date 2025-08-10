# API Routes Documentation - Audit Export

## Authentication Routes

### Admin Authentication
- `POST /api/admin/login` - Admin login with JWT token generation
- `POST /api/admin/logout` - Admin logout and token invalidation
- `POST /api/admin/forgot-password` - Password reset request
- `POST /api/admin/reset-password` - Password reset with token
- `GET /api/admin/verify-token` - JWT token verification

### Staff Authentication  
- `POST /api/staff/login` - Staff login with credentials
- `POST /api/staff/forgot-password` - Staff password reset
- `GET /api/staff/profile` - Staff profile information

## Admin Management Routes

### Dashboard & Analytics
- `GET /api/admin/secure/dashboard-simple` - Admin dashboard overview
- `GET /api/admin/stats` - Platform statistics (users, revenue, etc.)
- `GET /api/admin/revenue-data` - Revenue analytics and trends
- `GET /api/admin/system-health` - System health monitoring

### User Management
- `GET /api/admin/users` - List all platform users
- `GET /api/admin/users/:id` - Get specific user details
- `PUT /api/admin/users/:id` - Update user information
- `DELETE /api/admin/users/:id` - Delete user account

### Staff Management
- `POST /api/admin/create-staff` - Create new staff member
- `GET /api/admin/staff-members` - List all staff members
- `PUT /api/admin/staff/:id` - Update staff member
- `DELETE /api/admin/staff/:id` - Remove staff member

### Financial Management
- `GET /api/admin/bank-payments` - Bank payment records
- `POST /api/admin/bank-payments` - Add bank payment
- `PUT /api/admin/bank-payments/:id` - Update payment record
- `GET /api/admin/revenue-summary` - Revenue summaries

## Client Onboarding Routes

### Questionnaire Management
- `GET /api/client-onboarding/pending` - Pending submissions
- `GET /api/client-onboarding/approved` - Approved submissions
- `POST /api/client-onboarding/submit` - Submit questionnaire
- `PUT /api/client-onboarding/:id/approve` - Admin approval
- `PUT /api/client-onboarding/:id/confirm` - User confirmation

### AI Marketing Plans
- `POST /api/generate-marketing-plan` - Generate AI marketing plan
- `GET /api/marketing-plan/:id` - Get marketing plan
- `POST /api/marketing-plan/:id/download` - Download PDF

## Chat System Routes

### AI Chat Interface
- `POST /api/chat` - Send message to AI persona
- `GET /api/chat/interactions-count` - Total chat interactions
- `GET /api/chat/history/:sessionId` - Chat history
- `DELETE /api/chat/session/:sessionId` - Clear chat session

### Persona Management
- `GET /api/chat/personas` - Available AI personas
- `POST /api/chat/persona/:name` - Chat with specific persona

## Task Management Routes

### Weekly Checklists
- `GET /api/tasks/user/:userId` - User's tasks
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/:id` - Update task status
- `DELETE /api/tasks/:id` - Delete task

### Assignment System
- `POST /api/tasks/assign` - Assign task to staff
- `GET /api/tasks/assigned/:staffId` - Staff assigned tasks

## Contact & Communication Routes

### Contact Forms
- `POST /api/contact` - Submit contact form
- `GET /api/admin/contacts` - Admin view contacts
- `PUT /api/admin/contacts/:id` - Update contact status

### Email System
- `POST /api/send-email` - Send custom email
- `GET /api/email/templates` - Available email templates
- `POST /api/email/bulk` - Send bulk emails

## File Management Routes

### Upload System
- `POST /api/upload` - File upload endpoint
- `GET /api/files/:id` - Download file
- `DELETE /api/files/:id` - Delete file

### Google Drive Integration
- `POST /api/google-drive/upload` - Upload to Google Drive
- `GET /api/google-drive/files` - List Drive files

## Subscription & Billing Routes

### Stripe Integration
- `POST /api/create-payment-intent` - Create payment
- `POST /api/create-subscription` - Create subscription
- `POST /api/webhook/stripe` - Stripe webhook handler

### Subscription Management
- `GET /api/subscriptions/:userId` - User subscription
- `PUT /api/subscriptions/:userId` - Update subscription
- `POST /api/subscriptions/cancel` - Cancel subscription

## Analytics & Reporting Routes

### Platform Analytics
- `GET /api/analytics/users` - User analytics
- `GET /api/analytics/revenue` - Revenue analytics  
- `GET /api/analytics/engagement` - User engagement metrics

### Export Functions
- `GET /api/export/users` - Export user data
- `GET /api/export/revenue` - Export revenue data
- `GET /api/export/analytics` - Export analytics

## Security & Audit Routes

### Activity Logging
- `GET /api/audit/admin-activity` - Admin activity logs
- `GET /api/audit/user-activity` - User activity logs
- `GET /api/audit/system-events` - System events

### Security Monitoring
- `GET /api/security/failed-logins` - Failed login attempts
- `GET /api/security/active-sessions` - Active user sessions
- `POST /api/security/force-logout` - Force user logout

## Data Validation & Error Handling

All routes implement:
- Zod schema validation for request bodies
- JWT authentication where required
- Rate limiting on sensitive endpoints
- Comprehensive error responses with status codes
- Activity logging for admin actions
- IP address and user agent tracking

## Response Formats

Standard success response:
```json
{
  "success": true,
  "data": {...},
  "message": "Operation completed successfully"
}
```

Standard error response:
```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": {...}
}
```

## Authentication Headers

Admin routes require:
```
Authorization: Bearer <jwt_token>
```

All API routes log requests and include CORS headers for cross-origin requests.