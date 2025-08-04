import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

interface StaffUser {
  id: string;
  username: string;
  name: string;
  role: string;
  department: string;
  email: string;
  permissions?: string;
  location: 'ireland' | 'pakistan';
  currency: 'EUR' | 'PKR';
}

export default function StaffDashboard() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [staffUser, setStaffUser] = useState<StaffUser | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('staff_token');
    
    if (!token) {
      console.log('No staff token found, redirecting to login');
      toast({
        title: 'Authentication Required',
        description: 'Please log in to access your dashboard',
        variant: 'destructive'
      });
      navigate('/staff-login');
      return;
    }

    // Fetch staff user data from token
    const fetchStaffData = async () => {
      try {
        const response = await fetch('/api/staff/profile', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          throw new Error('Failed to fetch staff profile');
        }

        const userData = await response.json();
        setStaffUser(userData);
        
        // Route staff to their personalized dashboard based on role/department
        routeStaffToDashboard(userData);
        
      } catch (error) {
        console.error('Error fetching staff data:', error);
        toast({
          title: 'Authentication Error',
          description: 'Failed to load your profile. Please log in again.',
          variant: 'destructive'
        });
        localStorage.removeItem('staff_token');
        navigate('/staff-login');
      } finally {
        setIsLoading(false);
      }
    };

    fetchStaffData();
  }, [navigate, toast]);

  const routeStaffToDashboard = (user: StaffUser) => {
    console.log(`Routing staff ${user.name} (${user.role}) from ${user.department} to personalized dashboard`);
    
    // Route based on primary role/department
    switch (user.role.toLowerCase()) {
      case 'social media manager':
      case 'social media specialist':
      case 'content creator':
        navigate('/staff-dashboard/social-media');
        break;
        
      case 'account manager':
      case 'client relations manager':
      case 'business development':
        navigate('/staff-dashboard/account-manager');
        break;
        
      case 'creative designer':
      case 'graphic designer':
      case 'ui/ux designer':
      case 'brand designer':
        navigate('/staff-dashboard/creative-design');
        break;
        
      case 'video producer':
      case 'video editor':
      case 'motion graphics':
      case 'videographer':
        navigate('/staff-dashboard/video-production');
        break;
        
      default:
        // Default fallback - check department if role doesn't match
        switch (user.department.toLowerCase()) {
          case 'social media':
          case 'marketing':
            navigate('/staff-dashboard/social-media');
            break;
          case 'account management':
          case 'client services':
            navigate('/staff-dashboard/account-manager');
            break;
          case 'creative':
          case 'design':
            navigate('/staff-dashboard/creative-design');
            break;
          case 'video production':
          case 'media':
            navigate('/staff-dashboard/video-production');
            break;
          default:
            // Ultimate fallback - use social media dashboard
            console.warn(`Unknown role/department: ${user.role}/${user.department}, using default dashboard`);
            navigate('/staff-dashboard/social-media');
        }
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-[#F5C72E]" />
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Loading Your Dashboard</h2>
          <p className="text-gray-600">Authenticating and personalizing your workspace...</p>
        </div>
      </div>
    );
  }

  // This component should not render - it's just a router
  return null;
}