import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { 
  Mail, 
  Send, 
  Settings, 
  CheckCircle2, 
  XCircle, 
  RefreshCw,
  AlertTriangle,
  Clock,
  Users,
  Monitor,
  Megaphone,
  TrendingUp,
  Eye,
  Edit,
  Trash2,
  Calendar
} from 'lucide-react';

const SendGridEmailSystem = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [testEmail, setTestEmail] = useState('');
  const [campaignSubject, setCampaignSubject] = useState('');
  const [campaignContent, setCampaignContent] = useState('');
  const [targetAudience, setTargetAudience] = useState('all');
  
  // Fetch SendGrid status
  const { data: sendGridStatus, isLoading: statusLoading, refetch: refetchStatus } = useQuery({
    queryKey: ['/api/sendgrid/status'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/sendgrid/status');
      if (!response.ok) throw new Error('Failed to fetch SendGrid status');
      return response.json();
    },
    refetchInterval: 30000 // Check every 30 seconds
  });

  // Fetch campaigns
  const { data: campaignsData, isLoading: campaignsLoading } = useQuery({
    queryKey: ['/api/sendgrid/campaigns'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/sendgrid/campaigns');
      if (!response.ok) throw new Error('Failed to fetch campaigns');
      return response.json();
    }
  });

  // Test email mutation
  const testEmailMutation = useMutation({
    mutationFn: async (data: { email: string; type?: string }) => {
      const response = await apiRequest('POST', '/api/sendgrid/test-email', data);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to send test email');
      }
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Test Email Sent!",
        description: `Test email successfully sent to ${testEmail}. Check your inbox.`,
      });
      setTestEmail('');
      queryClient.invalidateQueries({ queryKey: ['/api/sendgrid/status'] });
    },
    onError: (error: any) => {
      toast({
        title: "Test Email Failed",
        description: error.message || "Failed to send test email. Check SendGrid configuration.",
        variant: "destructive"
      });
    }
  });

  // Campaign email mutation
  const campaignMutation = useMutation({
    mutationFn: async (data: { subject: string; content: string; targetAudience: string }) => {
      const response = await apiRequest('POST', '/api/sendgrid/campaign', data);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to send campaign');
      }
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Campaign Sent Successfully!",
        description: `Campaign sent to ${data.statistics.sent} recipients`,
      });
      setCampaignSubject('');
      setCampaignContent('');
      setTargetAudience('all');
      queryClient.invalidateQueries({ queryKey: ['/api/sendgrid/campaigns'] });
    },
    onError: (error: any) => {
      toast({
        title: "Campaign Failed",
        description: error.message || "Failed to send campaign. Check configuration.",
        variant: "destructive"
      });
    }
  });

  const handleTestEmail = () => {
    if (!testEmail) {
      toast({
        title: "Email Required",
        description: "Please enter an email address to test.",
        variant: "destructive"
      });
      return;
    }

    testEmailMutation.mutate({ email: testEmail, type: 'test' });
  };

  const handleSendCampaign = () => {
    if (!campaignSubject || !campaignContent) {
      toast({
        title: "Campaign Details Required",
        description: "Please enter both subject and content for the campaign.",
        variant: "destructive"
      });
      return;
    }

    campaignMutation.mutate({
      subject: campaignSubject,
      content: campaignContent,
      targetAudience
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#333132]">SendGrid Email System</h2>
          <p className="text-gray-600">Comprehensive email management and campaign delivery</p>
        </div>
        <Button
          onClick={() => refetchStatus()}
          variant="outline"
          size="sm"
          disabled={statusLoading}
        >
          {statusLoading ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <RefreshCw className="w-4 h-4" />
          )}
          Refresh Status
        </Button>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">System Overview</TabsTrigger>
          <TabsTrigger value="campaigns">Email Campaigns</TabsTrigger>
          <TabsTrigger value="testing">Email Testing</TabsTrigger>
          <TabsTrigger value="analytics">Campaign Analytics</TabsTrigger>
        </TabsList>

        {/* System Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* SendGrid Configuration Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Configuration Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                {statusLoading ? (
                  <div className="text-center py-8">
                    <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-gray-400" />
                    <p className="text-gray-600">Checking SendGrid configuration...</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">API Key Status</span>
                      <div className="flex items-center gap-2">
                        {sendGridStatus?.configured ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-green-500" />
                            <Badge className="bg-green-100 text-green-700">Configured</Badge>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4 text-red-500" />
                            <Badge variant="destructive">Not Configured</Badge>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Service Status</span>
                      <div className="flex items-center gap-2">
                        {sendGridStatus?.status === 'ready' ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-green-500" />
                            <Badge className="bg-green-100 text-green-700">Ready</Badge>
                          </>
                        ) : (
                          <>
                            <Clock className="w-4 h-4 text-yellow-500" />
                            <Badge className="bg-yellow-100 text-yellow-700">Awaiting API Key</Badge>
                          </>
                        )}
                      </div>
                    </div>

                    {sendGridStatus && (
                      <div className="pt-4 border-t space-y-2">
                        <h4 className="font-medium text-sm">Email Configuration</h4>
                        <div className="text-sm text-gray-600 space-y-1">
                          <div className="flex justify-between">
                            <span>Marketing Email:</span>
                            <span className="font-mono text-xs">{sendGridStatus.fromEmail}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>System Email:</span>
                            <span className="font-mono text-xs">{sendGridStatus.systemEmail}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Support Email:</span>
                            <span className="font-mono text-xs">{sendGridStatus.supportEmail}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Email System Features */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="w-5 h-5" />
                  Email System Features
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-[#F5C72E]">
                      <Megaphone className="w-4 h-4" />
                      <h4 className="font-medium text-sm">Marketing Campaigns</h4>
                    </div>
                    <ul className="text-xs text-gray-600 space-y-1 ml-6">
                      <li>• Targeted audience segmentation</li>
                      <li>• Weekly marketing newsletters</li>
                      <li>• Product announcements</li>
                      <li>• Feature updates & tips</li>
                    </ul>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-[#F5C72E]">
                      <Settings className="w-4 h-4" />
                      <h4 className="font-medium text-sm">System Notifications</h4>
                    </div>
                    <ul className="text-xs text-gray-600 space-y-1 ml-6">
                      <li>• Password reset emails</li>
                      <li>• Welcome & onboarding sequences</li>
                      <li>• Payment confirmations</li>
                      <li>• Account verification</li>
                    </ul>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-[#F5C72E]">
                      <TrendingUp className="w-4 h-4" />
                      <h4 className="font-medium text-sm">Analytics & Tracking</h4>
                    </div>
                    <ul className="text-xs text-gray-600 space-y-1 ml-6">
                      <li>• Email open rate tracking</li>
                      <li>• Click-through rate monitoring</li>
                      <li>• Delivery & bounce management</li>
                      <li>• Professional branded templates</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {!sendGridStatus?.configured && (
            <Card className="border-yellow-200 bg-yellow-50">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <AlertTriangle className="w-6 h-6 text-yellow-600" />
                  <div>
                    <h3 className="font-semibold text-yellow-800">SendGrid Setup Required</h3>
                    <p className="text-sm text-yellow-700">Add your SendGrid API key to enable email functionality</p>
                  </div>
                </div>
                <div className="text-sm text-yellow-700 bg-yellow-100 p-3 rounded border">
                  <strong>Setup Instructions:</strong>
                  <ol className="list-decimal list-inside mt-2 space-y-1">
                    <li>Get your SendGrid API key (starts with "SG.")</li>
                    <li>Add SENDGRID_API_KEY to your environment variables</li>
                    <li>Restart the application to apply changes</li>
                    <li>Use the Email Testing tab to verify setup</li>
                  </ol>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Email Campaigns Tab */}
        <TabsContent value="campaigns" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Create New Campaign */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Megaphone className="w-5 h-5" />
                  Create Campaign
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="campaign-subject">Email Subject</Label>
                  <Input
                    id="campaign-subject"
                    placeholder="Weekly Marketing Tips from Wasper.ai"
                    value={campaignSubject}
                    onChange={(e) => setCampaignSubject(e.target.value)}
                    disabled={!sendGridStatus?.configured}
                  />
                </div>

                <div>
                  <Label htmlFor="target-audience">Target Audience</Label>
                  <Select value={targetAudience} onValueChange={setTargetAudience}>
                    <SelectTrigger disabled={!sendGridStatus?.configured}>
                      <SelectValue placeholder="Select target audience" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Users</SelectItem>
                      <SelectItem value="free">Free Plan Users</SelectItem>
                      <SelectItem value="essential">Essential Plan Users</SelectItem>
                      <SelectItem value="growth">Growth Plan Users</SelectItem>
                      <SelectItem value="impact">Impact Plan Users</SelectItem>
                      <SelectItem value="growth,impact">Growth + Impact Users</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="campaign-content">Email Content</Label>
                  <Textarea
                    id="campaign-content"
                    placeholder="Dear [Name],

We're excited to share this week's marketing insights with you...

Best regards,
The Wasper.ai Team"
                    value={campaignContent}
                    onChange={(e) => setCampaignContent(e.target.value)}
                    rows={8}
                    disabled={!sendGridStatus?.configured}
                  />
                </div>

                <Button
                  onClick={handleSendCampaign}
                  disabled={!sendGridStatus?.configured || campaignMutation.isPending || !campaignSubject || !campaignContent}
                  className="w-full"
                  style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                >
                  {campaignMutation.isPending ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Sending Campaign...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Send Campaign
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Recent Campaigns */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Recent Campaigns
                </CardTitle>
              </CardHeader>
              <CardContent>
                {campaignsLoading ? (
                  <div className="text-center py-8">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-3 text-gray-400" />
                    <p className="text-sm text-gray-600">Loading campaigns...</p>
                  </div>
                ) : campaignsData?.campaigns?.length > 0 ? (
                  <div className="space-y-3">
                    {campaignsData.campaigns.slice(0, 3).map((campaign: any) => (
                      <div key={campaign.id} className="p-3 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium text-sm truncate">{campaign.subject}</h4>
                          <Badge className={
                            campaign.status === 'sent' ? 'bg-green-100 text-green-700' :
                            campaign.status === 'draft' ? 'bg-gray-100 text-gray-700' :
                            'bg-blue-100 text-blue-700'
                          }>
                            {campaign.status}
                          </Badge>
                        </div>
                        <div className="text-xs text-gray-600 space-y-1">
                          {campaign.status === 'sent' && (
                            <>
                              <div className="flex justify-between">
                                <span>Recipients:</span>
                                <span>{campaign.recipients}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Open Rate:</span>
                                <span>{campaign.openRate}%</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Sent:</span>
                                <span>{new Date(campaign.sentAt).toLocaleDateString()}</span>
                              </div>
                            </>
                          )}
                          {campaign.status === 'draft' && (
                            <div className="flex justify-between">
                              <span>Target:</span>
                              <span>{campaign.targetAudience}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Mail className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                    <p className="text-sm text-gray-600">No campaigns yet</p>
                    <p className="text-xs text-gray-500">Create your first email campaign</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Email Testing Tab */}
        <TabsContent value="testing" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Basic Email Testing */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Send className="w-5 h-5" />
                  Basic Email Testing
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="test-email">Test Email Address</Label>
                  <Input
                    id="test-email"
                    type="email"
                    placeholder="your-email@example.com"
                    value={testEmail}
                    onChange={(e) => setTestEmail(e.target.value)}
                    disabled={!sendGridStatus?.configured}
                  />
                </div>

                <Button
                  onClick={handleTestEmail}
                  disabled={!sendGridStatus?.configured || testEmailMutation.isPending || !testEmail}
                  className="w-full"
                  style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                >
                  {testEmailMutation.isPending ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Sending Test Email...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Send Test Email
                    </>
                  )}
                </Button>

                {!sendGridStatus?.configured && (
                  <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="w-4 h-4 text-yellow-600" />
                      <span className="text-sm font-medium text-yellow-800">Setup Required</span>
                    </div>
                    <p className="text-xs text-yellow-700">
                      SendGrid API key is required to send emails. Please add SENDGRID_API_KEY to your environment variables.
                    </p>
                  </div>
                )}

                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="font-medium text-sm text-blue-800 mb-2">Test Email Contains:</h4>
                  <ul className="text-xs text-blue-700 space-y-1">
                    <li>• Wasper.ai branded template</li>
                    <li>• Professional styling with golden colors</li>
                    <li>• System functionality verification</li>
                    <li>• Mobile-responsive design</li>
                    <li>• Call-to-action button</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* Staff Email Testing */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Staff Email Testing
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="staff-test-email">Staff Email Address</Label>
                  <Input
                    id="staff-test-email"
                    type="email"
                    placeholder="staff@wasper.ai"
                    value={testEmail}
                    onChange={(e) => setTestEmail(e.target.value)}
                    disabled={!sendGridStatus?.configured}
                  />
                </div>

                <div>
                  <Label htmlFor="email-type">Email Type</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select email type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="task_assignment">Task Assignment</SelectItem>
                      <SelectItem value="holiday_approved">Holiday Request Approved</SelectItem>
                      <SelectItem value="holiday_denied">Holiday Request Denied</SelectItem>
                      <SelectItem value="project_assignment">Project Team Assignment</SelectItem>
                      <SelectItem value="attendance_alert">Attendance Alert</SelectItem>
                      <SelectItem value="department_update">Department Update</SelectItem>
                      <SelectItem value="invoice_reminder">Invoice Reminder</SelectItem>
                      <SelectItem value="whatsapp_backup">WhatsApp Backup Email</SelectItem>
                      <SelectItem value="staff_creation">Staff Account Creation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  onClick={handleTestEmail}
                  disabled={!sendGridStatus?.configured || testEmailMutation.isPending || !testEmail}
                  className="w-full"
                  style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                >
                  {testEmailMutation.isPending ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Sending Staff Email...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Send Staff Email Test
                    </>
                  )}
                </Button>

                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <h4 className="font-medium text-sm text-green-800 mb-2">Staff Email System Features:</h4>
                  <ul className="text-xs text-green-700 space-y-1">
                    <li>✅ Task assignment notifications</li>
                    <li>✅ Holiday request status updates</li>
                    <li>✅ Project team assignments</li>
                    <li>✅ Attendance alerts for managers</li>
                    <li>✅ Department update broadcasts</li>
                    <li>✅ Invoice reminders</li>
                    <li>✅ WhatsApp backup delivery</li>
                    <li>✅ New staff account welcome emails</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Email Template Preview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="w-5 h-5" />
                Email Template Preview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-50 border rounded-lg p-6 space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-[#F5C72E] rounded-full flex items-center justify-center">
                      <Mail className="w-4 h-4 text-[#333132]" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-[#333132]">Wasper.ai</h3>
                      <p className="text-xs text-gray-600">team@wasper.ai</p>
                    </div>
                  </div>
                  <Badge className="bg-[#F5C72E] text-[#333132]">Premium Template</Badge>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold text-lg text-[#333132]">Welcome to Your Staff Account</h4>
                  <p className="text-gray-700 text-sm leading-relaxed">
                    Your staff account has been successfully created with access to the Wasper.ai platform. 
                    This email includes your login credentials and important information about your department and role.
                  </p>

                  <div className="bg-white border rounded-lg p-4 space-y-2">
                    <h5 className="font-medium text-[#333132]">Account Details</h5>
                    <div className="text-sm text-gray-600 space-y-1">
                      <div className="flex justify-between">
                        <span>Department:</span>
                        <span className="font-medium">Creative Design</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Role:</span>
                        <span className="font-medium">Senior Designer</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Location:</span>
                        <span className="font-medium">Dublin Office</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-center">
                    <div className="inline-block bg-[#F5C72E] text-[#333132] px-6 py-3 rounded-full font-semibold text-sm">
                      Access Staff Dashboard →
                    </div>
                  </div>

                  <div className="text-center text-xs text-gray-500 pt-4 border-t">
                    © 2025 Wasper Media. All rights reserved.
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Campaign Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Total Campaigns
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-[#F5C72E]">
                  {campaignsData?.campaigns?.length || 0}
                </div>
                <p className="text-xs text-gray-600 mt-1">Email campaigns sent</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  Average Open Rate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {campaignsData?.campaigns ? 
                    Math.round(campaignsData.campaigns
                      .filter((c: any) => c.openRate)
                      .reduce((acc: number, c: any) => acc + c.openRate, 0) / 
                      campaignsData.campaigns.filter((c: any) => c.openRate).length || 0
                    ) : 0}%
                </div>
                <p className="text-xs text-gray-600 mt-1">Email open rate</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Total Recipients
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">
                  {campaignsData?.campaigns ? 
                    campaignsData.campaigns
                      .filter((c: any) => c.recipients)
                      .reduce((acc: number, c: any) => acc + c.recipients, 0) : 0}
                </div>
                <p className="text-xs text-gray-600 mt-1">Total email recipients</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Campaign Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              {campaignsLoading ? (
                <div className="text-center py-12">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-600">Loading campaign analytics...</p>
                </div>
              ) : campaignsData?.campaigns?.filter((c: any) => c.status === 'sent').length > 0 ? (
                <div className="space-y-4">
                  {campaignsData.campaigns
                    .filter((c: any) => c.status === 'sent')
                    .map((campaign: any) => (
                      <div key={campaign.id} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-sm">{campaign.subject}</h4>
                          <span className="text-xs text-gray-500">
                            {new Date(campaign.sentAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-4 text-center">
                          <div>
                            <div className="text-lg font-semibold text-blue-600">{campaign.recipients}</div>
                            <div className="text-xs text-gray-600">Recipients</div>
                          </div>
                          <div>
                            <div className="text-lg font-semibold text-green-600">{campaign.openRate}%</div>
                            <div className="text-xs text-gray-600">Open Rate</div>
                          </div>
                          <div>
                            <div className="text-lg font-semibold text-purple-600">{campaign.clickRate}%</div>
                            <div className="text-xs text-gray-600">Click Rate</div>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <TrendingUp className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No Campaign Data</h3>
                  <p className="text-gray-600 max-w-md mx-auto">
                    Send your first email campaign to start tracking performance metrics and analytics.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SendGridEmailSystem;