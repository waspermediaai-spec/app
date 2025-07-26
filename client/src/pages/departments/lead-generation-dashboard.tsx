import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { 
  Target, 
  TrendingUp, 
  Phone,
  Mail,
  User,
  Calendar, 
  MessageSquare, 
  Settings, 
  Clock,
  CheckCircle2,
  AlertTriangle,
  Star,
  Filter,
  Plus,
  Edit,
  Eye,
  UserCheck,
  Zap,
  DollarSign
} from 'lucide-react';

// Mock lead data
const mockLeads = [
  { 
    id: 1, 
    name: 'Sarah Johnson', 
    company: 'Tech Innovations Ltd', 
    email: 'sarah@techinnovations.ie', 
    phone: '+353 1 234 5678',
    source: 'Website Form', 
    status: 'Hot', 
    score: 85, 
    value: 2500,
    lastContact: '2025-07-25',
    assignedTo: 'Rachel Green'
  },
  { 
    id: 2, 
    name: 'Michael O\'Connor', 
    company: 'Dublin StartUp Co', 
    email: 'michael@dublinstartup.ie', 
    phone: '+353 87 123 4567',
    source: 'LinkedIn', 
    status: 'Warm', 
    score: 65, 
    value: 1200,
    lastContact: '2025-07-24',
    assignedTo: 'Lead Generation Specialist'
  },
  { 
    id: 3, 
    name: 'Emma Walsh', 
    company: 'Cork Design Studio', 
    email: 'emma@corkdesign.ie', 
    phone: '+353 21 456 7890',
    source: 'Google Ads', 
    status: 'Cold', 
    score: 35, 
    value: 800,
    lastContact: '2025-07-22',
    assignedTo: 'Sales Representative'
  },
  { 
    id: 4, 
    name: 'James Murphy', 
    company: 'Galway Consulting', 
    email: 'james@galwayconsulting.ie', 
    phone: '+353 91 234 5678',
    source: 'Referral', 
    status: 'Qualified', 
    score: 92, 
    value: 4500,
    lastContact: '2025-07-26',
    assignedTo: 'Rachel Green'
  }
];

const mockCampaigns = [
  { id: 1, name: 'Summer Lead Drive', source: 'Google Ads', leads: 127, cost: 890, cpl: 7.01, status: 'Active' },
  { id: 2, name: 'LinkedIn Outreach', source: 'LinkedIn', leads: 89, cost: 456, cpl: 5.12, status: 'Active' },
  { id: 3, name: 'Content Marketing', source: 'Blog/SEO', leads: 156, cost: 234, cpl: 1.50, status: 'Completed' },
  { id: 4, name: 'Email Campaign', source: 'Email', leads: 203, cost: 123, cpl: 0.61, status: 'Planning' }
];

const mockMetrics = {
  totalLeads: 1247,
  qualifiedLeads: 289,
  conversionRate: 23.2,
  avgLeadValue: 1850,
  totalRevenue: 534500,
  pipeline: [
    { stage: 'New Leads', count: 145, value: 268250 },
    { stage: 'Qualified', count: 89, value: 164650 },
    { stage: 'Proposal', count: 34, value: 153000 },
    { stage: 'Negotiation', count: 21, value: 94500 }
  ]
};

export default function LeadGenerationDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [showNewLead, setShowNewLead] = useState(false);
  const [newLead, setNewLead] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    source: '',
    notes: ''
  });
  const { toast } = useToast();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Hot': return 'bg-red-100 text-red-800';
      case 'Warm': return 'bg-orange-100 text-orange-800';
      case 'Cold': return 'bg-blue-100 text-blue-800';
      case 'Qualified': return 'bg-green-100 text-green-800';
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Completed': return 'bg-blue-100 text-blue-800';
      case 'Planning': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const handleCreateLead = () => {
    toast({
      title: "Lead Created",
      description: "New lead has been added to your pipeline.",
    });
    setShowNewLead(false);
    setNewLead({ name: '', company: '', email: '', phone: '', source: '', notes: '' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Lead Generation Dashboard</h1>
            <p className="text-gray-600">Manage leads, campaigns, and sales pipeline</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
              Lead Generation Team
            </Badge>
            <Button 
              onClick={() => setShowNewLead(true)}
              style={{ backgroundColor: '#F5C72E', color: '#333132' }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Lead
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="leads">Leads</TabsTrigger>
            <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
            <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
                  <User className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.totalLeads.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">+15% from last month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Qualified Leads</CardTitle>
                  <UserCheck className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.qualifiedLeads}</div>
                  <p className="text-xs text-muted-foreground">+8% from last month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
                  <Target className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.conversionRate}%</div>
                  <p className="text-xs text-muted-foreground">+2.1% improvement</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg Lead Value</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">€{mockMetrics.avgLeadValue.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">+12% from last month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pipeline Value</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">€{mockMetrics.totalRevenue.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">+28% from last month</p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Hot Leads */}
            <Card>
              <CardHeader>
                <CardTitle>Hot Leads Requiring Attention</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockLeads.filter(lead => lead.status === 'Hot' || lead.status === 'Qualified').map((lead) => (
                    <div key={lead.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 rounded-full flex items-center justify-center" 
                             style={{ backgroundColor: '#F5C72E' }}>
                          <span className="font-medium text-sm" style={{ color: '#333132' }}>
                            {lead.name.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{lead.name}</p>
                          <p className="text-sm text-gray-600">{lead.company}</p>
                          <p className="text-xs text-gray-500">{lead.email} • {lead.source}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className="font-medium">€{lead.value.toLocaleString()}</p>
                          <p className={`text-sm font-medium ${getScoreColor(lead.score)}`}>Score: {lead.score}</p>
                        </div>
                        <Badge className={getStatusColor(lead.status)}>
                          {lead.status}
                        </Badge>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <Phone className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Mail className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Campaign Performance */}
            <Card>
              <CardHeader>
                <CardTitle>Active Campaigns</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {mockCampaigns.filter(c => c.status === 'Active').map((campaign) => (
                    <div key={campaign.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-medium">{campaign.name}</h3>
                        <Badge className={getStatusColor(campaign.status)}>
                          {campaign.status}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-sm">
                        <div>
                          <p className="text-gray-500">Leads</p>
                          <p className="font-medium">{campaign.leads}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Cost</p>
                          <p className="font-medium">€{campaign.cost}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">CPL</p>
                          <p className="font-medium">€{campaign.cpl}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Leads Tab */}
          <TabsContent value="leads" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>All Leads</CardTitle>
                  <Button variant="outline">
                    <Filter className="w-4 h-4 mr-2" />
                    Filter
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockLeads.map((lead) => (
                    <div key={lead.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 rounded-full flex items-center justify-center" 
                             style={{ backgroundColor: '#F5C72E' }}>
                          <span className="font-medium text-sm" style={{ color: '#333132' }}>
                            {lead.name.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{lead.name}</p>
                          <p className="text-sm text-gray-600">{lead.company}</p>
                          <p className="text-xs text-gray-500">{lead.email} • {lead.phone}</p>
                          <p className="text-xs text-gray-500">Source: {lead.source} • Assigned: {lead.assignedTo}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className="font-medium">€{lead.value.toLocaleString()}</p>
                          <p className={`text-sm font-medium ${getScoreColor(lead.score)}`}>Score: {lead.score}</p>
                          <p className="text-xs text-gray-500">Last: {lead.lastContact}</p>
                        </div>
                        <Badge className={getStatusColor(lead.status)}>
                          {lead.status}
                        </Badge>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Phone className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Pipeline Tab */}
          <TabsContent value="pipeline" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Sales Pipeline</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {mockMetrics.pipeline.map((stage, index) => (
                    <div key={index} className="p-4 bg-gray-50 rounded-lg">
                      <h3 className="font-medium text-sm mb-2">{stage.stage}</h3>
                      <p className="text-2xl font-bold mb-1">{stage.count}</p>
                      <p className="text-sm text-gray-600">€{stage.value.toLocaleString()}</p>
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                        <div 
                          className="h-2 rounded-full" 
                          style={{ 
                            width: `${(stage.count / mockMetrics.pipeline[0].count) * 100}%`, 
                            backgroundColor: '#F5C72E' 
                          }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Campaigns Tab */}
          <TabsContent value="campaigns" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Lead Generation Campaigns</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockCampaigns.map((campaign) => (
                    <div key={campaign.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="font-medium">{campaign.name}</h3>
                          <p className="text-sm text-gray-600">{campaign.source}</p>
                        </div>
                        <Badge className={getStatusColor(campaign.status)}>
                          {campaign.status}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500">Leads Generated</p>
                          <p className="font-medium">{campaign.leads}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Total Cost</p>
                          <p className="font-medium">€{campaign.cost}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Cost Per Lead</p>
                          <p className="font-medium">€{campaign.cpl}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">ROI</p>
                          <p className="font-medium text-green-600">+{Math.round((campaign.leads * 100) / campaign.cost)}%</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Lead Generation Reports</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Target className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500">Advanced reporting coming soon</p>
                  <p className="text-sm text-gray-400">Lead performance and conversion analytics</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Lead Generation Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="leadScoring">Lead Scoring Method</Label>
                  <Select defaultValue="comprehensive">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="comprehensive">Comprehensive Scoring</SelectItem>
                      <SelectItem value="simple">Simple Scoring</SelectItem>
                      <SelectItem value="custom">Custom Scoring</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="autoAssignment">Auto Lead Assignment</Label>
                  <Select defaultValue="round-robin">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="round-robin">Round Robin</SelectItem>
                      <SelectItem value="territory">Territory Based</SelectItem>
                      <SelectItem value="manual">Manual Assignment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="followUpReminders">Follow-up Reminders</Label>
                  <Select defaultValue="enabled">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="enabled">Enabled</SelectItem>
                      <SelectItem value="disabled">Disabled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Create Lead Modal */}
      <Dialog open={showNewLead} onOpenChange={setShowNewLead}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add New Lead</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="leadName">Full Name</Label>
                <Input
                  id="leadName"
                  value={newLead.name}
                  onChange={(e) => setNewLead({...newLead, name: e.target.value})}
                  placeholder="John Smith"
                />
              </div>
              <div>
                <Label htmlFor="leadCompany">Company</Label>
                <Input
                  id="leadCompany"
                  value={newLead.company}
                  onChange={(e) => setNewLead({...newLead, company: e.target.value})}
                  placeholder="Company Name Ltd"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="leadEmail">Email</Label>
                <Input
                  id="leadEmail"
                  type="email"
                  value={newLead.email}
                  onChange={(e) => setNewLead({...newLead, email: e.target.value})}
                  placeholder="john@company.ie"
                />
              </div>
              <div>
                <Label htmlFor="leadPhone">Phone</Label>
                <Input
                  id="leadPhone"
                  value={newLead.phone}
                  onChange={(e) => setNewLead({...newLead, phone: e.target.value})}
                  placeholder="+353 1 234 5678"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="leadSource">Lead Source</Label>
              <Select value={newLead.source} onValueChange={(value) => setNewLead({...newLead, source: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select source" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Website Form">Website Form</SelectItem>
                  <SelectItem value="Google Ads">Google Ads</SelectItem>
                  <SelectItem value="LinkedIn">LinkedIn</SelectItem>
                  <SelectItem value="Referral">Referral</SelectItem>
                  <SelectItem value="Cold Outreach">Cold Outreach</SelectItem>
                  <SelectItem value="Event">Event</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="leadNotes">Notes</Label>
              <Textarea
                id="leadNotes"
                value={newLead.notes}
                onChange={(e) => setNewLead({...newLead, notes: e.target.value})}
                placeholder="Additional notes about the lead..."
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowNewLead(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateLead} style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                Add Lead
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}