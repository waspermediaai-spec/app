import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  Home,
  Users,
  CheckCircle,
  Clock,
  Mail,
  Phone,
  Building,
  Euro,
  LogOut,
  UserCheck,
  FileText
} from 'lucide-react';

export default function AccountManagerDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [activeTab, setActiveTab] = useState('pending');
  const [loading, setLoading] = useState(true);
  
  interface PendingClient {
    id: number;
    business_name: string;
    contact_person: string;
    email: string;
    phone: string;
    industry: string;
    business_size: string;
    monthly_budget: number;
    subscription_tier: string;
    onboarding_status: string;
    created_at: string;
    business_goals: string[];
    current_marketing_challenges: string[];
  }

  const [pendingClients, setPendingClients] = useState<PendingClient[]>([]);
  const [approvedClients, setApprovedClients] = useState<PendingClient[]>([]);

  useEffect(() => {
    loadPendingClients();
    loadApprovedClients();
  }, []);

  const loadPendingClients = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      if (!token) {
        setLocation('/admin-login');
        return;
      }

      const response = await fetch('/api/client-onboarding/pending', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setPendingClients(data.clients || []);
      } else if (response.status === 401) {
        setLocation('/admin-login');
      }
    } catch (error) {
      console.error('Error loading pending clients:', error);
      toast({
        title: 'Error',
        description: 'Failed to load pending clients',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const loadApprovedClients = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch('/api/client-onboarding/approved', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setApprovedClients(data.clients || []);
      }
    } catch (error) {
      console.error('Error loading approved clients:', error);
    }
  };

  const approveClient = async (clientId: number) => {
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`/api/client-onboarding/${clientId}/approve`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          accountManagerId: 1 // Admin ID
        })
      });

      if (response.ok) {
        toast({
          title: 'Client Approved',
          description: 'Client has been approved and can now access services',
        });
        
        // Reload data
        loadPendingClients();
        loadApprovedClients();
      } else {
        throw new Error('Approval failed');
      }
    } catch (error) {
      toast({
        title: 'Approval Failed',
        description: 'Failed to approve client',
        variant: 'destructive'
      });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    toast({
      title: 'Logged Out',
      description: 'You have been logged out successfully',
    });
    setLocation('/admin-login');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IE', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount / 100);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const tabs = [
    { id: 'pending', label: 'Pending Approvals', icon: Clock },
    { id: 'approved', label: 'Approved Clients', icon: CheckCircle },
    { id: 'overview', label: 'Overview', icon: Home }
  ];

  const getTabContent = () => {
    switch (activeTab) {
      case 'pending':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>
              Pending Client Approvals ({pendingClients.length})
            </h3>
            
            {pendingClients.length === 0 ? (
              <Card>
                <CardContent className="p-6 text-center">
                  <CheckCircle className="w-12 h-12 mx-auto text-green-600 mb-4" />
                  <h4 className="text-lg font-medium text-gray-900 mb-2">All Caught Up!</h4>
                  <p className="text-gray-600">No pending client approvals at the moment.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {pendingClients.map((client) => (
                  <Card key={client.id} className="border-l-4 border-orange-400">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="flex items-center gap-2" style={{ color: '#333132' }}>
                            <Building className="w-5 h-5" />
                            {client.business_name}
                          </CardTitle>
                          <p className="text-sm text-gray-600 mt-1">
                            Submitted {formatDate(client.created_at)}
                          </p>
                        </div>
                        <Badge variant="outline" className="text-orange-600 border-orange-300">
                          {client.subscription_tier.toUpperCase()} Plan
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Contact Information */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-sm">
                            <UserCheck className="w-4 h-4 text-gray-400" />
                            <span className="font-medium">Contact:</span>
                            <span>{client.contact_person}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Mail className="w-4 h-4 text-gray-400" />
                            <span className="font-medium">Email:</span>
                            <span>{client.email}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Phone className="w-4 h-4 text-gray-400" />
                            <span className="font-medium">Phone:</span>
                            <span>{client.phone || 'Not provided'}</span>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-sm">
                            <Building className="w-4 h-4 text-gray-400" />
                            <span className="font-medium">Industry:</span>
                            <span>{client.industry}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Users className="w-4 h-4 text-gray-400" />
                            <span className="font-medium">Size:</span>
                            <span className="capitalize">{client.business_size}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Euro className="w-4 h-4 text-gray-400" />
                            <span className="font-medium">Budget:</span>
                            <span className="font-semibold text-green-700">
                              {formatCurrency(client.monthly_budget)}/month
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Business Goals */}
                      {client.business_goals && client.business_goals.length > 0 && (
                        <div>
                          <h5 className="font-medium text-sm mb-2" style={{ color: '#333132' }}>Business Goals:</h5>
                          <div className="flex flex-wrap gap-2">
                            {client.business_goals.map((goal, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {goal}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Marketing Challenges */}
                      {client.current_marketing_challenges && client.current_marketing_challenges.length > 0 && (
                        <div>
                          <h5 className="font-medium text-sm mb-2" style={{ color: '#333132' }}>Current Challenges:</h5>
                          <div className="flex flex-wrap gap-2">
                            {client.current_marketing_challenges.map((challenge, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {challenge}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex gap-3 pt-4 border-t">
                        <Button
                          onClick={() => approveClient(client.id)}
                          className="flex-1"
                          style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Approve Client
                        </Button>
                        <Button variant="outline" className="flex-1">
                          <FileText className="w-4 h-4 mr-2" />
                          View Full Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        );

      case 'approved':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>
              Approved Clients ({approvedClients.length})
            </h3>
            
            <div className="grid gap-4">
              {approvedClients.map((client) => (
                <Card key={client.id} className="border-l-4 border-green-400">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="flex items-center gap-2" style={{ color: '#333132' }}>
                          <Building className="w-5 h-5" />
                          {client.business_name}
                        </CardTitle>
                        <p className="text-sm text-gray-600">
                          Approved • {client.industry} • {formatCurrency(client.monthly_budget)}/month
                        </p>
                      </div>
                      <Badge variant="default" className="bg-green-100 text-green-800">
                        Active
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span>{client.contact_person}</span>
                        <span>{client.email}</span>
                        <Badge variant="outline">
                          {client.subscription_tier.toUpperCase()}
                        </Badge>
                      </div>
                      <Button variant="outline" size="sm">
                        View Dashboard
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );

      case 'overview':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>Account Manager Overview</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium" style={{ color: '#333132' }}>Pending Approvals</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-600">{pendingClients.length}</div>
                  <p className="text-xs text-gray-600 mt-1">Awaiting review</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium" style={{ color: '#333132' }}>Active Clients</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">{approvedClients.length}</div>
                  <p className="text-xs text-gray-600 mt-1">Approved & active</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium" style={{ color: '#333132' }}>Monthly Revenue</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" style={{ color: '#F5C72E' }}>
                    {formatCurrency(approvedClients.reduce((sum, client) => sum + client.monthlyBudget, 0))}
                  </div>
                  <p className="text-xs text-gray-600 mt-1">From approved clients</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium" style={{ color: '#333132' }}>Conversion Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">
                    {pendingClients.length + approvedClients.length > 0 
                      ? Math.round((approvedClients.length / (pendingClients.length + approvedClients.length)) * 100)
                      : 0}%
                  </div>
                  <p className="text-xs text-gray-600 mt-1">Approval rate</p>
                </CardContent>
              </Card>
            </div>
          </div>
        );

      default:
        return <div>Loading...</div>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold" style={{ color: '#333132' }}>
                Account Manager Dashboard
              </h1>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${
                    isActive
                      ? 'border-yellow-400 text-yellow-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                  style={isActive ? { borderColor: '#F5C72E', color: '#F5C72E' } : {}}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {getTabContent()}
        </div>
      </main>
    </div>
  );
}