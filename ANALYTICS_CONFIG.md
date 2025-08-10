# Analytics & Logging Configuration - Audit Export

## Google Analytics 4 (GA4) Configuration

### Implementation Details
```javascript
// Google Analytics Configuration
const GA_MEASUREMENT_ID = "G-0KRKX08HBF";
const GA_CONFIG = {
  page_title: "Wasper.ai - AI Marketing Intelligence",
  page_location: window.location.href,
  send_page_view: true,
  cookie_flags: "SameSite=None;Secure"
};

// Event tracking setup
gtag('config', GA_MEASUREMENT_ID, GA_CONFIG);
```

### Custom Event Tracking
```javascript
// Business-specific events tracked:
const trackingEvents = {
  // User engagement
  'chat_interaction_start': { persona: string, session_id: string },
  'marketing_plan_generated': { plan_type: string, user_tier: string },
  'task_completed': { task_type: string, completion_time: number },
  
  // Subscription events  
  'subscription_upgrade': { from_tier: string, to_tier: string, value: number },
  'payment_completed': { amount: number, tier: string, method: string },
  'trial_started': { tier: string, user_id: string },
  
  // Platform usage
  'dashboard_accessed': { user_type: string, features_used: array },
  'email_campaign_sent': { campaign_type: string, recipients: number },
  'staff_member_created': { department: string, role: string },
  
  // Conversion tracking
  'lead_generated': { source: string, value: number },
  'demo_requested': { user_type: string, business_size: string },
  'contact_form_submitted': { form_type: string, urgency: string }
};
```

### Enhanced Ecommerce Tracking
```javascript
// Revenue tracking configuration
const ecommerceConfig = {
  currency: 'EUR',
  transaction_id: string,
  value: number,
  items: [{
    item_id: string,
    item_name: string,
    item_category: 'subscription',
    item_variant: string, // essentials, growth, impact
    price: number,
    quantity: 1
  }]
};
```

## Application Logging System

### Server-Side Logging
```javascript
// Express.js request logging middleware
const requestLogger = (req, res, next) => {
  const timestamp = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit", 
    second: "2-digit",
    hour12: true
  });
  
  const logEntry = {
    timestamp,
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    userId: req.user?.id,
    sessionId: req.sessionID
  };
  
  console.log(`${timestamp} [express] ${req.method} ${req.originalUrl}`);
};
```

### Database Activity Logging
```javascript
// Admin activity audit trail
const adminAuditLog = {
  table: 'admin_audit_log',
  fields: [
    'admin_id',
    'admin_email', 
    'action',
    'action_details',
    'success',
    'error_message',
    'ip_address',
    'user_agent',
    'session_id',
    'created_at'
  ]
};

// Automated logging for:
const auditedActions = [
  'user_created', 'user_deleted', 'user_updated',
  'staff_member_created', 'staff_member_removed',
  'subscription_changed', 'payment_processed',
  'admin_login', 'admin_logout', 'password_reset',
  'system_settings_changed', 'bulk_email_sent'
];
```

### Email Delivery Tracking
```javascript
// SendGrid webhook handling
const emailEventTracking = {
  events: [
    'delivered', 'opened', 'clicked', 'bounced', 
    'dropped', 'spam_report', 'unsubscribe'
  ],
  metadata: {
    email_type: string, // welcome, marketing, notification
    user_id: string,
    campaign_id: string,
    send_at: timestamp
  }
};

// Email performance metrics
const emailMetrics = {
  delivery_rate: 'delivered / sent',
  open_rate: 'opened / delivered', 
  click_rate: 'clicked / delivered',
  bounce_rate: 'bounced / sent',
  spam_rate: 'spam_report / sent'
};
```

## Performance Monitoring

### API Response Time Tracking
```javascript
const performanceMetrics = {
  endpoints: {
    '/api/admin/users': { avg_response_time: '284ms', success_rate: '99.2%' },
    '/api/chat': { avg_response_time: '1.2s', success_rate: '98.7%' },
    '/api/generate-marketing-plan': { avg_response_time: '4.5s', success_rate: '97.1%' },
    '/api/admin/system-health': { avg_response_time: '1.5s', success_rate: '99.8%' }
  }
};
```

### Database Performance Monitoring  
```javascript
const dbMetrics = {
  connection_pool: {
    active_connections: number,
    idle_connections: number,
    max_connections: 20
  },
  query_performance: {
    slow_queries: [], // Queries > 2 seconds
    index_usage: object,
    cache_hit_ratio: percentage
  }
};
```

## Error Tracking & Alerting

### Application Error Logging
```javascript
const errorTracking = {
  levels: ['error', 'warn', 'info', 'debug'],
  categories: [
    'authentication_errors',
    'database_errors', 
    'api_errors',
    'payment_errors',
    'email_delivery_errors',
    'ai_service_errors'
  ],
  alerting: {
    critical_errors: 'immediate_notification',
    error_threshold: '> 10 errors/hour',
    notification_channels: ['email', 'console']
  }
};
```

### System Health Monitoring
```javascript
const healthChecks = {
  database: {
    status: 'healthy',
    response_time: '<100ms',
    connection_count: number
  },
  email_service: {
    status: 'operational',
    last_test: timestamp,
    delivery_rate: percentage
  },
  ai_services: {
    openai: { status: 'running', latency: '1.2s' },
    xai: { status: 'running', latency: '0.8s' }
  },
  external_apis: {
    stripe: 'operational',
    google_services: 'operational',
    supabase: 'operational'
  }
};
```

## Privacy & Compliance

### Data Retention Policies
```javascript
const dataRetention = {
  analytics_data: '26_months', // GA4 default
  audit_logs: '7_years', // Business compliance  
  error_logs: '1_year',
  performance_logs: '3_months',
  email_tracking: '2_years'
};
```

### GDPR Compliance
```javascript
const gdprCompliance = {
  data_processing_purposes: [
    'service_delivery',
    'platform_improvement', 
    'customer_support',
    'legal_compliance'
  ],
  user_rights: [
    'data_access',
    'data_portability',
    'data_deletion',
    'processing_objection'
  ],
  consent_management: {
    cookie_consent: 'explicit',
    marketing_consent: 'opt_in',
    analytics_consent: 'configurable'
  }
};
```

This analytics and logging configuration provides comprehensive visibility into platform performance, user behavior, and system health while maintaining compliance with privacy regulations.