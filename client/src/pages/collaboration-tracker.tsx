import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Target } from 'lucide-react';
import GamifiedTracker from '@/components/gamified-tracker';

const CollaborationTrackerPage = () => {
  const [, setLocation] = useLocation();
  
  useEffect(() => {
    // Check if user is authenticated as admin
    const token = localStorage.getItem('adminToken');
    if (!token) {
      setLocation('/admin-login');
      return;
    }
  }, [setLocation]);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button 
                  variant="outline" 
                  onClick={() => setLocation('/admin-dashboard')}
                  className="flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Dashboard
                </Button>
                <div className="flex items-center gap-3">
                  <Target className="w-8 h-8 text-yellow-600" />
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">Department Collaboration Tracker</h1>
                    <p className="text-gray-600">Gamified department progress and collaboration management</p>
                  </div>
                </div>
              </div>
              
              {/* Wasper Branding */}
              <div className="text-right">
                <div className="text-lg font-bold" style={{ color: '#F5C72E' }}>Wasper Media</div>
                <div className="text-sm text-gray-600">Dublin Operations Center</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Collaboration Tracker */}
        <Card>
          <CardContent className="p-6">
            <GamifiedTracker userRole="Admin" userDepartment="Business Intelligence" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CollaborationTrackerPage;