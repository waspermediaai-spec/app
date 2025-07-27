import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface GoogleDriveAuthProps {
  planType?: 'Essential' | 'Growth' | 'Impact';
  storageLimit?: string;
  companyName?: string;
}

export function GoogleDriveAuth({ 
  planType = 'Impact', 
  storageLimit = '10GB',
  companyName = 'Impact Enterprise Ltd'
}: GoogleDriveAuthProps) {
  const [authStatus, setAuthStatus] = useState<'checking' | 'authenticated' | 'not_authenticated' | 'setup_required'>('checking');

  useEffect(() => {
    // Check if user returned from OAuth flow
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('google_auth') === 'success') {
      setAuthStatus('authenticated');
      // Clean up URL
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (urlParams.get('google_auth') === 'error') {
      setAuthStatus('not_authenticated');
      window.history.replaceState({}, document.title, window.location.pathname);
    } else {
      // Check existing authentication status
      checkAuthStatus();
    }
  }, []);

  const checkAuthStatus = async () => {
    try {
      // Check for demo connection state first
      const demoConnected = localStorage.getItem('google_drive_demo_connected');
      if (demoConnected === 'true') {
        setAuthStatus('authenticated');
        return;
      }

      const response = await fetch('/api/google-drive/status');
      if (response.ok) {
        const data = await response.json();
        setAuthStatus(data.authenticated ? 'authenticated' : 'not_authenticated');
      } else {
        setAuthStatus('not_authenticated');
      }
    } catch (error) {
      console.error('Auth status check failed:', error);
      setAuthStatus('not_authenticated');
    }
  };

  const handleGoogleAuth = () => {
    // Simulate Wasper Drive activation
    setTimeout(() => {
      setAuthStatus('authenticated');
      // Store demo connection state
      localStorage.setItem('google_drive_demo_connected', 'true');
      alert(`Demo: Wasper Drive activated successfully!\n\n${storageLimit} storage space now available for your projects.\nAll files are managed and backed up by the Wasper team.`);
    }, 1000);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-green-500 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">G</span>
          </div>
          Wasper Drive Storage
        </CardTitle>
        <CardDescription>
          Access your allocated 10GB Wasper Drive storage space for client files and project management
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="font-medium">Status:</span>
          {authStatus === 'checking' && (
            <Badge variant="outline">Checking...</Badge>
          )}
          {authStatus === 'authenticated' && (
            <Badge className="bg-green-100 text-green-800 border-green-200">
              ✅ Connected
            </Badge>
          )}
          {authStatus === 'not_authenticated' && (
            <Badge variant="outline" className="text-orange-600 border-orange-200">
              Not Connected
            </Badge>
          )}
          {authStatus === 'setup_required' && (
            <Badge variant="outline" className="text-blue-600 border-blue-200">
              Setup Required
            </Badge>
          )}
        </div>

        {authStatus === 'not_authenticated' && (
          <div className="space-y-4">
            {/* Wasper Storage Allocation */}
            <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200">
              <h4 className="text-sm font-medium text-yellow-800 mb-2">Your Wasper Drive Allocation:</h4>
              <div className="flex items-center justify-between">
                <div className="text-xs text-yellow-700">
                  <span className="font-medium">{storageLimit}</span> dedicated storage space included with your plan
                </div>
                <div className="text-xs text-yellow-600 bg-yellow-100 px-2 py-1 rounded">
                  {planType} Plan
                </div>
              </div>
            </div>

            <p className="text-sm text-gray-600">
              Activate your allocated Wasper Drive storage to access these features:
            </p>
            <div className="grid grid-cols-1 gap-2 text-xs text-gray-600">
              <div className="flex items-center gap-2">
                <span>📁</span> Organized client project folders
              </div>
              <div className="flex items-center gap-2">
                <span>📤</span> Bulk file uploads up to {storageLimit} total
              </div>
              <div className="flex items-center gap-2">
                <span>🔗</span> Secure file sharing with clients
              </div>
              <div className="flex items-center gap-2">
                <span>🔄</span> Team collaboration workspace
              </div>
              <div className="flex items-center gap-2">
                <span>💾</span> Automatic backup and versioning
              </div>
              <div className="flex items-center gap-2">
                <span>📊</span> Storage usage monitoring
              </div>
            </div>
            <Button 
              onClick={handleGoogleAuth}
              className="w-full"
              style={{ backgroundColor: '#F5C72E', color: '#333132' }}
            >
              Activate Wasper Drive ({storageLimit})
            </Button>
          </div>
        )}

        {authStatus === 'authenticated' && (
          <div className="space-y-3">
            <div className="bg-green-50 p-3 rounded-lg border border-green-200 mb-3">
              <p className="text-sm text-green-800 font-medium">
                ✅ Wasper Drive Active: {companyName}
              </p>
              <p className="text-xs text-green-700 mt-1">
                Using your allocated {storageLimit} Wasper storage space. Managed by Wasper Media with full backup protection.
              </p>
            </div>
            <p className="text-sm text-gray-700">
              Available actions in your Wasper Drive:
            </p>
            
            <div className="grid grid-cols-2 gap-2">
              <Button 
                onClick={() => alert(`Demo: Creating project folders in your Wasper Drive\n• /${companyName}/Campaigns\n• /${companyName}/Assets\n• /${companyName}/Reports\n• Managed by Wasper team`)}
                className="bg-green-600 hover:bg-green-700 text-xs p-2 h-auto"
              >
                📁 Organize Project Folders
              </Button>
              
              <Button 
                onClick={() => alert(`Demo: Uploading to your Wasper Drive\n• Up to ${storageLimit} total storage\n• Campaign assets\n• Brand guidelines\n• Content calendar\n• All files backed up by Wasper`)}
                className="bg-blue-600 hover:bg-blue-700 text-xs p-2 h-auto"
              >
                📤 Upload to Wasper Drive
              </Button>
              
              <Button 
                onClick={() => alert('Demo: Generating shareable links...\n• View-only for clients\n• Edit access for team\n• Time-limited access\n• Password protection')}
                className="bg-purple-600 hover:bg-purple-700 text-xs p-2 h-auto"
              >
                🔗 Share Links
              </Button>
              
              <Button 
                onClick={() => alert('Demo: Setting permissions...\n• Client: View only\n• Account Manager: Full access\n• Creative Team: Edit access\n• External stakeholders: Comment only')}
                className="bg-orange-600 hover:bg-orange-700 text-xs p-2 h-auto"
              >
                🔒 Manage Permissions
              </Button>
              
              <Button 
                onClick={() => alert('Demo: Syncing with Google Workspace...\n• Auto-sync with Gmail attachments\n• Calendar integration\n• Google Docs collaboration\n• Sheets for reporting')}
                className="bg-indigo-600 hover:bg-indigo-700 text-xs p-2 h-auto"
              >
                🔄 Workspace Sync
              </Button>
              
              <Button 
                onClick={() => alert('Demo: Automated backup system...\n• Daily project backups\n• Version control\n• 30-day retention\n• Disaster recovery')}
                className="bg-red-600 hover:bg-red-700 text-xs p-2 h-auto"
              >
                💾 Auto Backup
              </Button>
            </div>
            
            <div className="border-t pt-3 space-y-2">
              <Button 
                onClick={() => alert('Demo: Wasper Drive Analytics\n\n📊 Storage Usage: 2.8 GB / 10 GB allocated\n📈 File Activity: 47 uploads this week\n👥 Team Access: Account Manager + Creative Team\n🔄 Backup Status: All files secure\n📱 Mobile Access: Available via Wasper app\n🔐 Security Score: Enterprise-grade protection')}
                variant="outline"
                className="w-full"
              >
                📊 Storage Analytics
              </Button>
              
              <Button 
                onClick={() => {
                  localStorage.removeItem('google_drive_demo_connected');
                  setAuthStatus('not_authenticated');
                }}
                variant="outline"
                className="w-full text-red-600 border-red-200 hover:bg-red-50"
              >
                Deactivate Storage
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}