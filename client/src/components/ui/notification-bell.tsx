import React, { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Notification {
  id: number;
  type: 'info' | 'success' | 'warning' | 'update';
  title: string;
  message: string;
  isRead: boolean;
  timestamp: string;
}

interface NotificationBellProps {
  dashboardType: 'essential' | 'growth' | 'impact' | 'account-manager';
}

export default function NotificationBell({ dashboardType }: NotificationBellProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    loadNotifications();
  }, [dashboardType]);

  const loadNotifications = () => {
    // Dashboard-specific notifications
    const notificationsByType = {
      essential: [
        {
          id: 1,
          type: 'info' as const,
          title: 'Welcome to Essential Plan',
          message: 'Your plan includes weekly AI-generated marketing checklists and basic analytics.',
          isRead: false,
          timestamp: '2 hours ago'
        },
        {
          id: 2,
          type: 'update' as const,
          title: 'New Feature Available',
          message: 'Integration add-on now available for €79/month. Connect your social platforms!',
          isRead: false,
          timestamp: '1 day ago'
        }
      ],
      growth: [
        {
          id: 1,
          type: 'success' as const,
          title: 'Growth Plan Active',
          message: 'All integrations included! Your social media accounts are now connected.',
          isRead: false,
          timestamp: '3 hours ago'
        },
        {
          id: 2,
          type: 'info' as const,
          title: 'Calendar Booking Confirmed',
          message: 'Your consultation is scheduled for next week. Check your email for details.',
          isRead: true,
          timestamp: '2 days ago'
        }
      ],
      impact: [
        {
          id: 1,
          type: 'update' as const,
          title: 'Video Team Available',
          message: 'Our video production team is ready for your shoot booking. Schedule anytime!',
          isRead: false,
          timestamp: '1 hour ago'
        },
        {
          id: 2,
          type: 'success' as const,
          title: 'WhatsApp Support Active',
          message: 'Direct WhatsApp access now available for Impact clients. 2-hour response guaranteed.',
          isRead: false,
          timestamp: '4 hours ago'
        }
      ],
      'account-manager': [
        {
          id: 1,
          type: 'warning' as const,
          title: 'Pending Client Approvals',
          message: '3 new client onboarding submissions require your review and approval.',
          isRead: false,
          timestamp: '30 minutes ago'
        },
        {
          id: 2,
          type: 'info' as const,
          title: 'Staff Leave Request',
          message: 'john.smith has requested leave for next Friday. Please review in Staff Management.',
          isRead: false,
          timestamp: '2 hours ago'
        },
        {
          id: 3,
          type: 'update' as const,
          title: 'Monthly Invoice Review',
          message: 'July invoice checklist is 80% complete. VAT returns still pending.',
          isRead: true,
          timestamp: '1 day ago'
        }
      ]
    };

    setNotifications(notificationsByType[dashboardType] || []);
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markAsRead = (notificationId: number) => {
    setNotifications(prev => 
      prev.map(n => 
        n.id === notificationId ? { ...n, isRead: true } : n
      )
    );
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'success': return 'text-green-600';
      case 'warning': return 'text-orange-600';
      case 'update': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'success': return '✅';
      case 'warning': return '⚠️';
      case 'update': return '🔄';
      default: return 'ℹ️';
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className="relative">
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <Badge 
              className="absolute -top-2 -right-2 w-5 h-5 flex items-center justify-center p-0 text-xs"
              style={{ backgroundColor: '#F5C72E', color: '#333132' }}
            >
              {unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      
      <PopoverContent className="w-80 p-0" align="end">
        <Card className="shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center justify-between">
              Notifications
              {unreadCount > 0 && (
                <Badge variant="secondary" className="text-xs">
                  {unreadCount} new
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          
          <CardContent className="p-0">
            {notifications.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                No notifications
              </div>
            ) : (
              <div className="max-h-80 overflow-y-auto">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-4 border-b last:border-b-0 cursor-pointer hover:bg-gray-50 ${
                      !notification.isRead ? 'bg-blue-50' : ''
                    }`}
                    onClick={() => markAsRead(notification.id)}
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-lg">
                        {getTypeIcon(notification.type)}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <p className={`font-medium text-sm ${getTypeColor(notification.type)}`}>
                            {notification.title}
                          </p>
                          {!notification.isRead && (
                            <div 
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: '#F5C72E' }}
                            />
                          )}
                        </div>
                        <p className="text-sm text-gray-600 leading-relaxed">
                          {notification.message}
                        </p>
                        <p className="text-xs text-gray-400 mt-2">
                          {notification.timestamp}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </PopoverContent>
    </Popover>
  );
}