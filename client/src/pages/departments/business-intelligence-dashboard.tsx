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
  BarChart3, 
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Target,
  Calendar, 
  MessageSquare, 
  Settings, 
  Clock,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Eye,
  PieChart,
  LineChart,
  Activity,
  Globe,
  Plus,
  Download,
  RefreshCw
} from 'lucide-react';

// Mock business intelligence data
const mockKPIs = [
  { 
    name: 'Monthly Revenue', 
    value: '€124,500', 
    change: '+12.5%', 
    trend: 'up',
    target: '€120,000',
    status: 'above_target'
  },
  { 
    name: 'Client Acquisition', 
    value: '23', 
    change: '+8.2%', 
    trend: 'up',
    target: '20',
    status: 'above_target'
  },
  { 
    name: 'Client Retention', 
    value: '94.2%', 
    change: '+2.1%', 
    trend: 'up',
    target: '90%',
    status: 'above_target'
  },
  { 
    name: 'Avg Project Value', 
    value: '€5,413', 
    change: '-3.2%', 
    trend: 'down',
    target: '€5,500',
    status: 'below_target'
  },
  { 
    name: 'Team Utilization', 
    value: '87%', 
    change: '+5.4%', 
    trend: 'up',
    target: '85%',
    status: 'above_target'
  },
  { 
    name: 'Client Satisfaction', 
    value: '9.1/10', 
    change: '+0.3', 
    trend: 'up',
    target: '8.5/10',
    status: 'above_target'
  }
];

const mockReports = [
  { 
    id: 1, 
    name: 'Monthly Performance Report', 
    type: 'Performance', 
    date: '2025-07-25',
    status: 'Ready',
    department: 'All Departments',
    frequency: 'Monthly'
  },
  { 
    id: 2, 
    name: 'Client Acquisition Analysis', 
    type: 'Analysis', 
    date: '2025-07-24',
    status: 'In Progress',
    department: 'Sales & Marketing',
    frequency: 'Weekly'
  },
  { 
    id: 3, 
    name: 'Revenue Forecasting Q3', 
    type: 'Forecast', 
    date: '2025-07-26',
    status: 'Scheduled',
    department: 'Finance',
    frequency: 'Quarterly'
  },
  { 
    id: 4, 
    name: 'Team Productivity Dashboard', 
    type: 'Dashboard', 
    date: '2025-07-25',
    status: 'Ready',
    department: 'Operations',
    frequency: 'Daily'
  }
];

const mockInsights = [
  {
    type: 'opportunity',
    title: 'Video Production Demand Surge',
    description: 'Video production requests have increased 40% this month. Consider expanding the video team.',
    impact: 'High',
    department: 'Video Production'
  },
  {
    type: 'alert',
    title: 'Client Retention Risk - Cork Manufacturing',
    description: 'Cork Manufacturing Ltd hasn\'t engaged in 45 days. Recommend immediate outreach.',
    impact: 'Medium',
    department: 'Account Management'
  },
  {
    type: 'trend',
    title: 'Social Media ROI Improvement',
    description: 'Social media campaigns showing 25% better ROI compared to last quarter.',
    impact: 'High',
    department: 'Social Media'
  },
  {
    type: 'efficiency',
    title: 'Content Creation Bottleneck',
    description: 'Content approval process averaging 3.2 days. Opportunity to streamline workflow.',
    impact: 'Medium',
    department: 'Content Creation'
  }
];

const mockDepartmentMetrics = [
  { name: 'Account Management', revenue: '€45,200', utilization: '92%', satisfaction: '9.3', projects: 12 },
  { name: 'Social Media', revenue: '€23,800', utilization: '88%', satisfaction: '8.9', projects: 18 },
  { name: 'Creative Design', revenue: '€19,600', utilization: '85%', satisfaction: '9.1', projects: 15 },
  { name: 'Video Production', revenue: '€18,900', utilization: '94%', satisfaction: '9.4', projects: 8 },
  { name: 'SEO', revenue: '€17,000', utilization: '79%', satisfaction: '8.7', projects: 22 }
];

export default function BusinessIntelligenceDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [showNewReport, setShowNewReport] = useState(false);
  const [newReport, setNewReport] = useState({
    name: '',
    type: '',
    department: '',
    frequency: '',
    description: ''
  });
  const { toast } = useToast();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Ready': return 'bg-green-100 text-green-800';
      case 'In Progress': return 'bg-blue-100 text-blue-800';
      case 'Scheduled': return 'bg-yellow-100 text-yellow-800';
      case 'above_target': return 'text-green-600';
      case 'below_target': return 'text-red-600';
      case 'on_target': return 'text-yellow-600';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'opportunity': return <TrendingUp className="w-5 h-5 text-green-600" />;
      case 'alert': return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case 'trend': return <LineChart className="w-5 h-5 text-blue-600" />;
      case 'efficiency': return <Zap className="w-5 h-5 text-yellow-600" />;
      default: return <Activity className="w-5 h-5 text-gray-600" />;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'opportunity': return 'bg-green-50 border-green-200';
      case 'alert': return 'bg-red-50 border-red-200';
      case 'trend': return 'bg-blue-50 border-blue-200';
      case 'efficiency': return 'bg-yellow-50 border-yellow-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  const getTrendIcon = (trend: string) => {
    return trend === 'up' ? 
      <TrendingUp className="w-4 h-4 text-green-600" /> : 
      <TrendingDown className="w-4 h-4 text-red-600" />;
  };

  const handleCreateReport = () => {
    toast({
      title: "Report Scheduled",
      description: "New business intelligence report has been scheduled for generation.",
    });
    setShowNewReport(false);
    setNewReport({ name: '', type: '', department: '', frequency: '', description: '' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Business Intelligence Dashboard</h1>
            <p className="text-gray-600">Data analytics, insights, and performance monitoring</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
              Business Intelligence Team
            </Badge>
            <Button 
              onClick={() => setShowNewReport(true)}
              style={{ backgroundColor: '#F5C72E', color: '#333132' }}
            >
              <Plus className="w-4 h-4 mr-2" />
              New Report
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="kpis">KPIs</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
            <TabsTrigger value="departments">Departments</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Key Business Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">€124,500</div>
                  <p className="text-xs text-green-600 flex items-center">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    +12.5% from last month
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Clients</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">47</div>
                  <p className="text-xs text-green-600 flex items-center">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    +3 new this month
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Team Efficiency</CardTitle>
                  <Target className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">87%</div>
                  <p className="text-xs text-green-600 flex items-center">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    +5.4% improvement
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* AI-Powered Insights */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>AI-Powered Business Insights</CardTitle>
                  <Button variant="outline" size="sm">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockInsights.slice(0, 3).map((insight, index) => (
                    <div key={index} className={`p-4 rounded-lg border ${getInsightColor(insight.type)}`}>
                      <div className="flex items-start space-x-3">
                        {getInsightIcon(insight.type)}
                        <div className="flex-1">
                          <h3 className="font-medium text-sm">{insight.title}</h3>
                          <p className="text-sm text-gray-600 mt-1">{insight.description}</p>
                          <div className="flex items-center justify-between mt-2">
                            <span className="text-xs text-gray-500">{insight.department}</span>
                            <Badge variant="outline" className="text-xs">
                              {insight.impact} Impact
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Reports */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Reports</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockReports.slice(0, 3).map((report) => (
                    <div key={report.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded bg-blue-100 flex items-center justify-center">
                          <BarChart3 className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{report.name}</p>
                          <p className="text-xs text-gray-600">{report.department} • {report.type}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="text-right text-xs">
                          <p className="font-medium">{report.date}</p>
                          <p className="text-gray-500">{report.frequency}</p>
                        </div>
                        <Badge className={getStatusColor(report.status)}>
                          {report.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Department Performance */}
            <Card>
              <CardHeader>
                <CardTitle>Top Department Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockDepartmentMetrics.slice(0, 3).map((dept, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center" 
                             style={{ backgroundColor: '#F5C72E' }}>
                          <span className="font-bold text-xs" style={{ color: '#333132' }}>
                            {index + 1}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-sm">{dept.name}</p>
                          <p className="text-xs text-gray-600">{dept.projects} active projects</p>
                        </div>
                      </div>
                      <div className="text-right text-sm">
                        <p className="font-bold">{dept.revenue}</p>
                        <p className="text-xs text-gray-500">{dept.utilization} utilization</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* KPIs Tab */}
          <TabsContent value="kpis" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Key Performance Indicators</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {mockKPIs.map((kpi, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-medium">{kpi.name}</h3>
                        {getTrendIcon(kpi.trend)}
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-2xl font-bold">{kpi.value}</span>
                          <span className={`text-sm font-medium ${getStatusColor(kpi.status)}`}>
                            {kpi.change}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-sm text-gray-600">
                          <span>Target: {kpi.target}</span>
                          <Badge variant="outline" className={getStatusColor(kpi.status)}>
                            {kpi.status === 'above_target' ? 'Above Target' : 
                             kpi.status === 'below_target' ? 'Below Target' : 'On Target'}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Insights Tab */}
          <TabsContent value="insights" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Business Intelligence Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockInsights.map((insight, index) => (
                    <div key={index} className={`p-4 rounded-lg border ${getInsightColor(insight.type)}`}>
                      <div className="flex items-start space-x-4">
                        {getInsightIcon(insight.type)}
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="font-medium">{insight.title}</h3>
                            <Badge variant="outline" className="text-xs">
                              {insight.impact} Impact
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-700 mb-2">{insight.description}</p>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500">Department: {insight.department}</span>
                            <Button variant="outline" size="sm">
                              View Details
                            </Button>
                          </div>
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
                <CardTitle>Business Intelligence Reports</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockReports.map((report) => (
                    <div key={report.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 rounded bg-blue-100 flex items-center justify-center">
                          <BarChart3 className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium">{report.name}</p>
                          <p className="text-sm text-gray-600">{report.department} • {report.type}</p>
                          <p className="text-xs text-gray-500">Generated: {report.date} • {report.frequency}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Badge className={getStatusColor(report.status)}>
                          {report.status}
                        </Badge>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Download className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Departments Tab */}
          <TabsContent value="departments" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Department Performance Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockDepartmentMetrics.map((dept, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-medium">{dept.name}</h3>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline">{dept.projects} projects</Badge>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500">Revenue</p>
                          <p className="text-lg font-bold">{dept.revenue}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Utilization</p>
                          <p className="text-lg font-bold">{dept.utilization}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Satisfaction</p>
                          <p className="text-lg font-bold">{dept.satisfaction}/10</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Business Intelligence Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="reportFrequency">Default Report Frequency</Label>
                  <Select defaultValue="monthly">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="kpiThresholds">KPI Alert Thresholds</Label>
                  <Select defaultValue="medium">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low Sensitivity</SelectItem>
                      <SelectItem value="medium">Medium Sensitivity</SelectItem>
                      <SelectItem value="high">High Sensitivity</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="dataRetention">Data Retention Period</Label>
                  <Select defaultValue="2years">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1year">1 Year</SelectItem>
                      <SelectItem value="2years">2 Years</SelectItem>
                      <SelectItem value="3years">3 Years</SelectItem>
                      <SelectItem value="unlimited">Unlimited</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="aiInsights">AI-Powered Insights</Label>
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

      {/* Create Report Modal */}
      <Dialog open={showNewReport} onOpenChange={setShowNewReport}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Create New Business Intelligence Report</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="reportName">Report Name</Label>
              <Input
                id="reportName"
                value={newReport.name}
                onChange={(e) => setNewReport({...newReport, name: e.target.value})}
                placeholder="Enter report name"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="reportType">Report Type</Label>
                <Select value={newReport.type} onValueChange={(value) => setNewReport({...newReport, type: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Performance">Performance Report</SelectItem>
                    <SelectItem value="Analysis">Analysis Report</SelectItem>
                    <SelectItem value="Forecast">Forecast Report</SelectItem>
                    <SelectItem value="Dashboard">Dashboard Report</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="reportDepartment">Department</Label>
                <Select value={newReport.department} onValueChange={(value) => setNewReport({...newReport, department: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All Departments">All Departments</SelectItem>
                    <SelectItem value="Account Management">Account Management</SelectItem>
                    <SelectItem value="Social Media">Social Media</SelectItem>
                    <SelectItem value="Creative Design">Creative Design</SelectItem>
                    <SelectItem value="Video Production">Video Production</SelectItem>
                    <SelectItem value="SEO">SEO</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="reportFrequency">Frequency</Label>
              <Select value={newReport.frequency} onValueChange={(value) => setNewReport({...newReport, frequency: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Daily">Daily</SelectItem>
                  <SelectItem value="Weekly">Weekly</SelectItem>
                  <SelectItem value="Monthly">Monthly</SelectItem>
                  <SelectItem value="Quarterly">Quarterly</SelectItem>
                  <SelectItem value="One-time">One-time</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="reportDescription">Description</Label>
              <Textarea
                id="reportDescription"
                value={newReport.description}
                onChange={(e) => setNewReport({...newReport, description: e.target.value})}
                placeholder="Describe the report objectives and key metrics..."
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowNewReport(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateReport} style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                Create Report
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}