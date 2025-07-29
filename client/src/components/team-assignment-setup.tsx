import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Users, Shield, User, Video, Palette, FileText, Building2 } from 'lucide-react';

interface TeamMember {
  id: string;
  name: string;
  department: string;
}

interface TeamMembers {
  accountManagers: TeamMember[];
  socialMediaManagers: TeamMember[];
  videoProductionManagers: TeamMember[];
  masterDashboardUsers: TeamMember[];
  creativeDesignManagers: TeamMember[];
  contentSpecialists: TeamMember[];
}

interface ImpactUserAssignment {
  id: number;
  userId: number;
  companyName: string;
  businessIndustry: string;
  contactEmail: string;
  contactPhone?: string;
  accountManagerId: string;
  socialMediaManagerId: string;
  videoProductionManagerId: string;
  masterDashboardUserId: string;
  creativeDesignManagerId?: string;
  contentSpecialistId?: string;
  assignedBy: string;
  notes?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface TeamAssignmentSetupProps {
  isOpen: boolean;
  onClose: () => void;
  userId: number;
  onAssignmentComplete: (assignment: ImpactUserAssignment) => void;
}

export function TeamAssignmentSetup({ isOpen, onClose, userId, onAssignmentComplete }: TeamAssignmentSetupProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [loadingTeamData, setLoadingTeamData] = useState(true);
  const [hasAssignment, setHasAssignment] = useState(false);
  const [existingAssignment, setExistingAssignment] = useState<ImpactUserAssignment | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMembers | null>(null);
  
  // Form state
  const [formData, setFormData] = useState({
    companyName: '',
    businessIndustry: '',
    contactEmail: '',
    contactPhone: '',
    accountManagerId: '',
    socialMediaManagerId: '',
    videoProductionManagerId: '',
    masterDashboardUserId: '',
    creativeDesignManagerId: '',
    contentSpecialistId: '',
    notes: ''
  });

  // Load team assignment data when modal opens
  useEffect(() => {
    if (isOpen && userId) {
      loadTeamAssignmentData();
    }
  }, [isOpen, userId]);

  const loadTeamAssignmentData = async () => {
    try {
      setLoadingTeamData(true);
      const response = await fetch(`/api/impact/team-assignment/${userId}`);
      
      if (response.ok) {
        const data = await response.json();
        setHasAssignment(data.hasAssignment);
        setTeamMembers(data.availableTeamMembers);
        
        if (data.hasAssignment && data.assignment) {
          setExistingAssignment(data.assignment);
          setFormData({
            companyName: data.assignment.companyName || '',
            businessIndustry: data.assignment.businessIndustry || '',
            contactEmail: data.assignment.contactEmail || '',
            contactPhone: data.assignment.contactPhone || '',
            accountManagerId: data.assignment.accountManagerId || '',
            socialMediaManagerId: data.assignment.socialMediaManagerId || '',
            videoProductionManagerId: data.assignment.videoProductionManagerId || '',
            masterDashboardUserId: data.assignment.masterDashboardUserId || '',
            creativeDesignManagerId: data.assignment.creativeDesignManagerId || '',
            contentSpecialistId: data.assignment.contentSpecialistId || '',
            notes: data.assignment.notes || ''
          });
        }
      }
    } catch (error) {
      console.error('Error loading team assignment data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load team assignment data',
        variant: 'destructive'
      });
    } finally {
      setLoadingTeamData(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.companyName || !formData.businessIndustry || !formData.contactEmail || 
        !formData.accountManagerId || !formData.socialMediaManagerId || 
        !formData.videoProductionManagerId || !formData.masterDashboardUserId) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all required fields',
        variant: 'destructive'
      });
      return;
    }

    try {
      setLoading(true);
      
      const response = await fetch('/api/impact/team-assignment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId,
          ...formData,
          assignedBy: 'setup_wizard' // Could be dynamic based on who's setting it up
        })
      });

      if (response.ok) {
        const result = await response.json();
        toast({
          title: 'Success',
          description: hasAssignment ? 'Team assignment updated successfully' : 'Team assignment created successfully'
        });
        
        onAssignmentComplete(result.assignment);
        onClose();
      } else {
        throw new Error('Failed to save team assignment');
      }
    } catch (error) {
      console.error('Error saving team assignment:', error);
      toast({
        title: 'Error',
        description: 'Failed to save team assignment',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const getDepartmentIcon = (department: string) => {
    switch (department.toLowerCase()) {
      case 'account management':
        return <User className="h-4 w-4" />;
      case 'social media':
        return <Users className="h-4 w-4" />;
      case 'video production':
        return <Video className="h-4 w-4" />;
      case 'administration':
        return <Shield className="h-4 w-4" />;
      case 'creative design':
        return <Palette className="h-4 w-4" />;
      case 'content creation':
        return <FileText className="h-4 w-4" />;
      default:
        return <Building2 className="h-4 w-4" />;
    }
  };

  if (loadingTeamData) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-[#F5C72E]" />
              Loading Team Assignment Data...
            </DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#F5C72E]"></div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[#F5C72E]" />
            {hasAssignment ? 'Update Team Assignment' : 'Setup Team Assignment'}
          </DialogTitle>
          <p className="text-sm text-gray-600">
            {hasAssignment 
              ? 'Update the team members assigned to handle this Impact dashboard user'
              : 'Assign team members to handle this Impact dashboard user. This ensures proper data isolation and workflow distribution.'
            }
          </p>
        </DialogHeader>

        {hasAssignment && existingAssignment && (
          <Card className="border-[#F5C72E] bg-yellow-50">
            <CardHeader>
              <CardTitle className="text-sm">Current Assignment</CardTitle>
              <CardDescription>
                Company: {existingAssignment.companyName} | Industry: {existingAssignment.businessIndustry} | 
                Assigned: {new Date(existingAssignment.createdAt).toLocaleDateString()}
              </CardDescription>
            </CardHeader>
          </Card>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Company Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                Company Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="companyName">Company Name *</Label>
                  <Input
                    id="companyName"
                    value={formData.companyName}
                    onChange={(e) => handleInputChange('companyName', e.target.value)}
                    placeholder="Enter company name"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="businessIndustry">Business Industry *</Label>
                  <Input
                    id="businessIndustry"
                    value={formData.businessIndustry}
                    onChange={(e) => handleInputChange('businessIndustry', e.target.value)}
                    placeholder="e.g., Technology, Healthcare, Finance"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="contactEmail">Contact Email *</Label>
                  <Input
                    id="contactEmail"
                    type="email"
                    value={formData.contactEmail}
                    onChange={(e) => handleInputChange('contactEmail', e.target.value)}
                    placeholder="contact@company.com"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="contactPhone">Contact Phone</Label>
                  <Input
                    id="contactPhone"
                    value={formData.contactPhone}
                    onChange={(e) => handleInputChange('contactPhone', e.target.value)}
                    placeholder="+353 1 234 5678"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Team Assignments */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Users className="h-4 w-4" />
                Team Assignments
              </CardTitle>
              <CardDescription>
                Assign specific team members to handle different aspects of this client's account
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Required Assignments */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="accountManagerId">Account Manager *</Label>
                  <Select value={formData.accountManagerId} onValueChange={(value) => handleInputChange('accountManagerId', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select account manager" />
                    </SelectTrigger>
                    <SelectContent>
                      {teamMembers?.accountManagers?.map((member) => (
                        <SelectItem key={member.id} value={member.id}>
                          <div className="flex items-center gap-2">
                            {getDepartmentIcon(member.department)}
                            {member.name}
                            <Badge variant="outline" className="text-xs">{member.department}</Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="socialMediaManagerId">Social Media Manager *</Label>
                  <Select value={formData.socialMediaManagerId} onValueChange={(value) => handleInputChange('socialMediaManagerId', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select social media manager" />
                    </SelectTrigger>
                    <SelectContent>
                      {teamMembers?.socialMediaManagers?.map((member) => (
                        <SelectItem key={member.id} value={member.id}>
                          <div className="flex items-center gap-2">
                            {getDepartmentIcon(member.department)}
                            {member.name}
                            <Badge variant="outline" className="text-xs">{member.department}</Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="videoProductionManagerId">Video Production Manager *</Label>
                  <Select value={formData.videoProductionManagerId} onValueChange={(value) => handleInputChange('videoProductionManagerId', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select video production manager" />
                    </SelectTrigger>
                    <SelectContent>
                      {teamMembers?.videoProductionManagers?.map((member) => (
                        <SelectItem key={member.id} value={member.id}>
                          <div className="flex items-center gap-2">
                            {getDepartmentIcon(member.department)}
                            {member.name}
                            <Badge variant="outline" className="text-xs">{member.department}</Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="masterDashboardUserId">Master Dashboard User *</Label>
                  <Select value={formData.masterDashboardUserId} onValueChange={(value) => handleInputChange('masterDashboardUserId', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select master dashboard user" />
                    </SelectTrigger>
                    <SelectContent>
                      {teamMembers?.masterDashboardUsers?.map((member) => (
                        <SelectItem key={member.id} value={member.id}>
                          <div className="flex items-center gap-2">
                            {getDepartmentIcon(member.department)}
                            {member.name}
                            <Badge variant="outline" className="text-xs">{member.department}</Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Optional Assignments */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="creativeDesignManagerId">Creative Design Manager</Label>
                  <Select value={formData.creativeDesignManagerId} onValueChange={(value) => handleInputChange('creativeDesignManagerId', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select creative design manager (optional)" />
                    </SelectTrigger>
                    <SelectContent>
                      {teamMembers?.creativeDesignManagers?.map((member) => (
                        <SelectItem key={member.id} value={member.id}>
                          <div className="flex items-center gap-2">
                            {getDepartmentIcon(member.department)}
                            {member.name}
                            <Badge variant="outline" className="text-xs">{member.department}</Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="contentSpecialistId">Content Specialist</Label>
                  <Select value={formData.contentSpecialistId} onValueChange={(value) => handleInputChange('contentSpecialistId', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select content specialist (optional)" />
                    </SelectTrigger>
                    <SelectContent>
                      {teamMembers?.contentSpecialists?.map((member) => (
                        <SelectItem key={member.id} value={member.id}>
                          <div className="flex items-center gap-2">
                            {getDepartmentIcon(member.department)}
                            {member.name}
                            <Badge variant="outline" className="text-xs">{member.department}</Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notes */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Additional Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={formData.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                placeholder="Any special instructions or notes for the assigned team members..."
                rows={3}
              />
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="bg-[#F5C72E] hover:bg-[#F5C72E]/90 text-black">
              {loading ? 'Saving...' : hasAssignment ? 'Update Assignment' : 'Create Assignment'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}