import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function GoogleDriveAuth() {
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
    // Simulate OAuth flow for demonstration
    setTimeout(() => {
      setAuthStatus('authenticated');
      // Store demo connection state
      localStorage.setItem('google_drive_demo_connected', 'true');
      alert('Demo: Google Drive connected successfully! In production, this would redirect to Google OAuth.');
    }, 1000);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-green-500 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">G</span>
          </div>
          Google Drive Integration
        </CardTitle>
        <CardDescription>
          Connect YOUR personal/business Google Drive account to manage files directly in your own storage space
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
            {/* Storage Options Explanation */}
            <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
              <h4 className="text-sm font-medium text-blue-800 mb-2">Choose Your Storage Option:</h4>
              <div className="space-y-2 text-xs">
                <div className="flex items-start gap-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full mt-1 flex-shrink-0"></span>
                  <div>
                    <span className="font-medium">Your Personal Google Drive:</span> Connect your own Google account, use your storage space, full control
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-2 h-2 bg-gray-400 rounded-full mt-1 flex-shrink-0"></span>
                  <div>
                    <span className="font-medium">Wasper Shared Drive:</span> Company-managed storage (Coming Soon)
                  </div>
                </div>
              </div>
            </div>

            <p className="text-sm text-gray-600">
              Connect YOUR Google Drive account to unlock these features in your own storage:
            </p>
            <div className="grid grid-cols-1 gap-2 text-xs text-gray-600">
              <div className="flex items-center gap-2">
                <span>📁</span> Auto client folder organization
              </div>
              <div className="flex items-center gap-2">
                <span>📤</span> Bulk file uploads & batch processing
              </div>
              <div className="flex items-center gap-2">
                <span>🔗</span> Smart sharing with permission controls
              </div>
              <div className="flex items-center gap-2">
                <span>🔄</span> Google Workspace integration
              </div>
              <div className="flex items-center gap-2">
                <span>💾</span> Automated backup & version control
              </div>
              <div className="flex items-center gap-2">
                <span>📊</span> Drive analytics & usage insights
              </div>
            </div>
            <Button 
              onClick={handleGoogleAuth}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              Connect My Google Drive (Demo)
            </Button>
          </div>
        )}

        {authStatus === 'authenticated' && (
          <div className="space-y-3">
            <div className="bg-green-50 p-3 rounded-lg border border-green-200 mb-3">
              <p className="text-sm text-green-800 font-medium">
                ✅ Connected to: your-email@domain.com
              </p>
              <p className="text-xs text-green-700 mt-1">
                Using your personal Google Drive storage space. Files created here will appear in your own Drive.
              </p>
            </div>
            <p className="text-sm text-gray-700">
              Available actions in your Google Drive:
            </p>
            
            <div className="grid grid-cols-2 gap-2">
              <Button 
                onClick={() => alert('Demo: Creating client folder "Impact Enterprise Ltd"\n• Organized by client name\n• Set proper permissions\n• Added to shared drive')}
                className="bg-green-600 hover:bg-green-700 text-xs p-2 h-auto"
              >
                📁 Create Client Folders
              </Button>
              
              <Button 
                onClick={() => alert('Demo: Bulk uploading files...\n• Campaign assets\n• Brand guidelines\n• Content calendar\n• Strategy documents')}
                className="bg-blue-600 hover:bg-blue-700 text-xs p-2 h-auto"
              >
                📤 Bulk File Upload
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
                onClick={() => alert('Demo: Advanced Drive Analytics\n\n📊 Storage Usage: 15.2 GB / 100 GB\n📈 File Activity: 247 interactions this week\n👥 Team Collaboration: 8 active users\n🔄 Sync Status: All files up to date\n📱 Mobile Access: 45% of activity\n🔐 Security Score: 98/100')}
                variant="outline"
                className="w-full"
              >
                📊 Drive Analytics
              </Button>
              
              <Button 
                onClick={() => {
                  localStorage.removeItem('google_drive_demo_connected');
                  setAuthStatus('not_authenticated');
                }}
                variant="outline"
                className="w-full text-red-600 border-red-200 hover:bg-red-50"
              >
                Disconnect Drive
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}