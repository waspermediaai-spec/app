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
          Connect your Google Drive to enable file management and sharing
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
          <div className="space-y-3">
            <p className="text-sm text-gray-600">
              Connect your Google Drive to enable:
            </p>
            <ul className="text-sm text-gray-600 list-disc list-inside space-y-1 ml-4">
              <li>Automatic client folder creation</li>
              <li>File upload and sharing</li>
              <li>Collaborative document management</li>
            </ul>
            <Button 
              onClick={handleGoogleAuth}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              Connect Google Drive (Demo)
            </Button>
          </div>
        )}

        {authStatus === 'authenticated' && (
          <div className="space-y-3">
            <p className="text-sm text-green-700">
              Google Drive is successfully connected! You can now create client folders and manage files.
            </p>
            <div className="space-y-2">
              <Button 
                onClick={() => alert('Demo: Creating client folder "Impact Enterprise Ltd"')}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                Create Client Folder
              </Button>
              <Button 
                onClick={() => {
                  localStorage.removeItem('google_drive_demo_connected');
                  setAuthStatus('not_authenticated');
                }}
                variant="outline"
                className="w-full"
              >
                Disconnect
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}