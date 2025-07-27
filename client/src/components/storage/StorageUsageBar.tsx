import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertTriangle, HardDrive, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface StorageUsageBarProps {
  department: string;
  staffId: string;
  staffName: string;
}

interface StorageUsage {
  used: number;
  limit: number;
  percentage: number;
}

export function StorageUsageBar({ department, staffId, staffName }: StorageUsageBarProps) {
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [requestReason, setRequestReason] = useState('');
  const [requestedAmount, setRequestedAmount] = useState('5'); // Default 5GB
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch storage usage
  const { data: storageUsage, isLoading } = useQuery<StorageUsage>({
    queryKey: ['/api/storage/usage', department],
    queryFn: () => fetch(`/api/storage/usage/${department}`).then(res => res.json()),
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Request more storage mutation
  const requestStorageMutation = useMutation({
    mutationFn: async (requestData: { requestedAmount: number; reason: string }) => {
      const response = await fetch('/api/storage/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          department,
          staffId,
          staffName,
          requestedAmount: requestData.requestedAmount,
          reason: requestData.reason,
        }),
      });
      if (!response.ok) throw new Error('Request failed');
      return response.json();
    },
    onSuccess: () => {
      toast({ 
        title: 'Storage Request Submitted', 
        description: 'Your request has been sent to Account Management for approval.' 
      });
      setIsRequestModalOpen(false);
      setRequestReason('');
      setRequestedAmount('5');
    },
    onError: () => {
      toast({ 
        title: 'Error', 
        description: 'Failed to submit storage request', 
        variant: 'destructive' 
      });
    },
  });

  const handleSubmitRequest = () => {
    if (!requestReason.trim()) {
      toast({ 
        title: 'Error', 
        description: 'Please provide a reason for requesting more storage', 
        variant: 'destructive' 
      });
      return;
    }

    const requestedBytes = parseFloat(requestedAmount) * 1024 * 1024 * 1024; // Convert GB to bytes
    requestStorageMutation.mutate({
      requestedAmount: requestedBytes,
      reason: requestReason,
    });
  };

  if (isLoading || !storageUsage) {
    return (
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <HardDrive className="w-5 h-5 text-gray-400" />
            <div className="flex-1">
              <div className="h-2 bg-gray-200 rounded animate-pulse" />
              <p className="text-sm text-gray-500 mt-1">Loading storage usage...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const { used, limit, percentage } = storageUsage;
  const usedGB = (used / 1024 / 1024 / 1024).toFixed(2);
  const limitGB = (limit / 1024 / 1024 / 1024).toFixed(0);
  const isNearLimit = percentage >= 80;
  const isFull = percentage >= 95;

  return (
    <Card className={`mb-6 ${isNearLimit ? 'border-orange-300' : ''} ${isFull ? 'border-red-300' : ''}`}>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <HardDrive className={`w-5 h-5 ${isFull ? 'text-red-500' : isNearLimit ? 'text-orange-500' : 'text-gray-500'}`} />
            {(isNearLimit || isFull) && <AlertTriangle className="w-4 h-4 text-orange-500" />}
          </div>
          
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Storage Usage</span>
              <span className="text-sm text-gray-600">
                {usedGB}GB / {limitGB}GB ({percentage}%)
              </span>
            </div>
            
            <Progress 
              value={percentage} 
              className={`h-2 ${isFull ? 'bg-red-100' : isNearLimit ? 'bg-orange-100' : 'bg-gray-100'}`}
            />
            
            {isNearLimit && (
              <p className={`text-xs mt-1 ${isFull ? 'text-red-600' : 'text-orange-600'}`}>
                {isFull ? 'Storage full! Request more space to continue uploading.' : 'Storage nearly full. Consider requesting more space.'}
              </p>
            )}
          </div>

          {(isNearLimit || isFull) && (
            <Dialog open={isRequestModalOpen} onOpenChange={setIsRequestModalOpen}>
              <DialogTrigger asChild>
                <Button 
                  size="sm" 
                  variant={isFull ? "destructive" : "outline"}
                  className={isFull ? "" : "border-orange-300 text-orange-700 hover:bg-orange-50"}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Request More
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Request More Storage</DialogTitle>
                </DialogHeader>
                
                <div className="space-y-4">
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-600">
                      Current usage: <span className="font-medium">{usedGB}GB / {limitGB}GB</span>
                    </p>
                    <p className="text-sm text-gray-600">
                      Department: <span className="font-medium">{department}</span>
                    </p>
                  </div>
                  
                  <div>
                    <Label htmlFor="requestedAmount">Additional Storage Needed</Label>
                    <Select value={requestedAmount} onValueChange={setRequestedAmount}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5 GB</SelectItem>
                        <SelectItem value="10">10 GB</SelectItem>
                        <SelectItem value="25">25 GB</SelectItem>
                        <SelectItem value="50">50 GB</SelectItem>
                        <SelectItem value="100">100 GB</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="requestReason">Reason for Request *</Label>
                    <Textarea
                      id="requestReason"
                      value={requestReason}
                      onChange={(e) => setRequestReason(e.target.value)}
                      placeholder="Explain why you need additional storage (e.g., upcoming project, increased client work, etc.)"
                      rows={3}
                      className="mt-1"
                    />
                  </div>
                  
                  <div className="flex gap-3 pt-4">
                    <Button 
                      onClick={handleSubmitRequest}
                      disabled={requestStorageMutation.isPending || !requestReason.trim()}
                      className="bg-[#F5C72E] hover:bg-[#E5B71E] text-black"
                    >
                      {requestStorageMutation.isPending ? 'Submitting...' : 'Submit Request'}
                    </Button>
                    <Button variant="outline" onClick={() => setIsRequestModalOpen(false)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </CardContent>
    </Card>
  );
}