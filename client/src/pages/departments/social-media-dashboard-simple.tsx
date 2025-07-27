import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  Home,
  Calendar, 
  BarChart3,
  FileImage,
  Upload,
  FolderOpen,
  Plus,
  LogOut
} from 'lucide-react';

const SocialMediaDashboard: React.FC = () => {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [impactClients, setImpactClients] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const token = localStorage.getItem('staff_token');
        const headers = {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        };

        const clientsResponse = await fetch('/api/social-media/impact-clients', { headers });
        if (clientsResponse.ok) {
          const clientsData = await clientsResponse.json();
          setImpactClients(clientsData.clients || []);
        }

        setLoading(false);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('staff_token');
    localStorage.removeItem('staff_user');
    toast({
      title: 'Logged Out',
      description: 'You have been logged out successfully',
    });
    setLocation('/admin-login');
  };

  const getTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium" style={{ color: '#333132' }}>Active Clients</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" style={{ color: '#F5C72E' }}>{impactClients.length}</div>
                  <p className="text-xs text-gray-600 mt-1">Impact plan clients</p>
                </CardContent>
              </Card>
            </div>
          </div>
        );
      default:
        return <div>Tab content</div>;
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#FEFCF7' }}>
      {/* Header */}
      <div className="border-b-2 px-6 py-6" style={{ 
        backgroundColor: '#333132',
        borderBottomColor: '#F5C72E' 
      }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Social Media Dashboard</h1>
            <p className="text-gray-300 mt-1">Manage content, campaigns, and social engagement</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge style={{ 
              backgroundColor: '#F5C72E', 
              color: '#333132',
              fontSize: '14px',
              padding: '8px 16px',
              fontWeight: '600'
            }}>
              Social Media Team
            </Badge>
            <Button 
              onClick={handleLogout}
              className="hover:opacity-90 transition-all duration-200 font-semibold px-6 py-3 border-2"
              style={{ 
                backgroundColor: 'transparent', 
                color: '#F5C72E',
                borderColor: '#F5C72E'
              }}
            >
              <LogOut className="w-5 h-5 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex space-x-8">
          {[
            { id: 'overview', label: 'Overview', icon: <Home className="w-4 h-4" /> },
            { id: 'calendar', label: 'Content Calendar', icon: <Calendar className="w-4 h-4" /> },
            { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
            { id: 'content', label: 'Content Library', icon: <FileImage className="w-4 h-4" /> },
            { id: 'files', label: 'File Transfers', icon: <Upload className="w-4 h-4" /> },
            { id: 'drive', label: 'Google Drive', icon: <FolderOpen className="w-4 h-4" /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 border-b-2 font-medium transition-colors duration-200 ${
                activeTab === tab.id
                  ? 'border-b-2 font-semibold'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
              style={activeTab === tab.id ? {
                borderBottomColor: '#F5C72E',
                color: '#333132'
              } : {}}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        {getTabContent()}
      </div>
    </div>
  );
};

export default SocialMediaDashboard;