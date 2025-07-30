import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Save, Edit2, History, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface PlanEditorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  planData: any;
  onSave: (editedPlan: any, summary: string) => Promise<void>;
  editorType: 'impact_user' | 'master_admin' | 'marketing_manager';
  editorName: string;
}

export function PlanEditor({ 
  open, 
  onOpenChange, 
  planData, 
  onSave, 
  editorType, 
  editorName 
}: PlanEditorProps) {
  const [editedPlan, setEditedPlan] = useState(planData?.plan || {});
  const [editSummary, setEditSummary] = useState('');
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const handleSave = async () => {
    if (!editSummary.trim()) {
      toast({
        title: "Edit Summary Required",
        description: "Please provide a brief summary of your changes",
        variant: "destructive"
      });
      return;
    }

    setSaving(true);
    try {
      await onSave(editedPlan, editSummary);
      setEditSummary('');
      onOpenChange(false);
      toast({
        title: "Plan Updated",
        description: "Your changes have been saved successfully",
      });
    } catch (error) {
      toast({
        title: "Save Failed",
        description: "Failed to save changes. Please try again.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const updateField = (field: string, value: string) => {
    setEditedPlan((prev: any) => ({
      ...prev,
      [field]: value
    }));
  };

  const updateObjectiveField = (index: number, value: string) => {
    setEditedPlan((prev: any) => ({
      ...prev,
      strategicObjectives: prev.strategicObjectives?.map((obj: string, i: number) => 
        i === index ? value : obj
      ) || []
    }));
  };

  const addObjective = () => {
    setEditedPlan((prev: any) => ({
      ...prev,
      strategicObjectives: [...(prev.strategicObjectives || []), '']
    }));
  };

  const removeObjective = (index: number) => {
    setEditedPlan((prev: any) => ({
      ...prev,
      strategicObjectives: prev.strategicObjectives?.filter((_: string, i: number) => i !== index) || []
    }));
  };

  const getEditorBadgeColor = () => {
    switch (editorType) {
      case 'master_admin': return 'bg-red-100 text-red-800';
      case 'marketing_manager': return 'bg-blue-100 text-blue-800';
      case 'impact_user': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getEditorTitle = () => {
    switch (editorType) {
      case 'master_admin': return 'Master Admin';
      case 'marketing_manager': return 'Marketing Manager';
      case 'impact_user': return 'Impact User';
      default: return 'Editor';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Edit2 className="h-5 w-5" />
            Collaborative Plan Editor
            <div className="ml-auto flex items-center gap-2">
              <Badge className={getEditorBadgeColor()}>
                {getEditorTitle()}
              </Badge>
              <Badge variant="outline">
                {editorName}
              </Badge>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Edit Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <History className="h-4 w-4" />
                Edit Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="edit-summary">Describe your changes</Label>
                <Input
                  id="edit-summary"
                  placeholder="e.g., Updated target audience and strategic objectives"
                  value={editSummary}
                  onChange={(e) => setEditSummary(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Executive Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Executive Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={editedPlan.executiveSummary || ''}
                onChange={(e) => updateField('executiveSummary', e.target.value)}
                rows={4}
                placeholder="Enter executive summary..."
              />
            </CardContent>
          </Card>

          {/* Strategic Objectives */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Strategic Objectives
                <Button 
                  size="sm" 
                  onClick={addObjective}
                  style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                >
                  Add Objective
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {(editedPlan.strategicObjectives || []).map((objective: string, index: number) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input
                      value={objective}
                      onChange={(e) => updateObjectiveField(index, e.target.value)}
                      placeholder={`Strategic objective ${index + 1}`}
                    />
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => removeObjective(index)}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Target Audience Analysis */}
          <Card>
            <CardHeader>
              <CardTitle>Target Audience Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label>Primary Persona</Label>
                  <Textarea
                    value={editedPlan.targetAudienceAnalysis?.primaryPersona || ''}
                    onChange={(e) => updateField('targetAudienceAnalysis', {
                      ...editedPlan.targetAudienceAnalysis,
                      primaryPersona: e.target.value
                    })}
                    rows={3}
                    placeholder="Describe primary target persona..."
                  />
                </div>
                <div>
                  <Label>Demographics</Label>
                  <Textarea
                    value={editedPlan.targetAudienceAnalysis?.demographics || ''}
                    onChange={(e) => updateField('targetAudienceAnalysis', {
                      ...editedPlan.targetAudienceAnalysis,
                      demographics: e.target.value
                    })}
                    rows={2}
                    placeholder="Target demographics..."
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Marketing Mix Strategy */}
          <Card>
            <CardHeader>
              <CardTitle>Marketing Mix Strategy (4Ps)</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={editedPlan.marketingMixStrategy || ''}
                onChange={(e) => updateField('marketingMixStrategy', e.target.value)}
                rows={6}
                placeholder="Product, Price, Place, Promotion strategies..."
              />
            </CardContent>
          </Card>

          {/* Save Actions */}
          <div className="flex items-center gap-3 pt-4">
            <Button 
              onClick={handleSave}
              disabled={saving || !editSummary.trim()}
              className="flex-1"
              style={{ backgroundColor: '#F5C72E', color: '#333132' }}
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2" />
                  Saving Changes...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </>
              )}
            </Button>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
          </div>

          {/* Editor Info */}
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 text-blue-800">
                <Users className="h-4 w-4" />
                <span className="text-sm">
                  Editing as <strong>{editorName}</strong> ({getEditorTitle()})
                </span>
              </div>
              <p className="text-xs text-blue-600 mt-1">
                Your changes will be tracked and visible to all collaborators in the workflow.
              </p>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}