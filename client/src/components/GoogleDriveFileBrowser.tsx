import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Folder, File, Download, Share2, Edit3, Trash2, Upload, Search, Filter } from 'lucide-react';

interface DriveFile {
  id: string;
  name: string;
  type: 'folder' | 'file';
  size?: string;
  modified: string;
  owner: string;
  shared: boolean;
}

interface GoogleDriveFileBrowserProps {
  planType?: 'Essential' | 'Growth' | 'Impact';
  storageLimit?: string;
  companyName?: string;
}

export function GoogleDriveFileBrowser({ 
  planType = 'Impact', 
  storageLimit = '10GB',
  companyName = 'Impact Enterprise Ltd'
}: GoogleDriveFileBrowserProps) {
  const [currentPath, setCurrentPath] = useState(`/Wasper Drive/${companyName}`);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);

  // Fetch real files from Google Cloud Storage
  const [realFiles, setRealFiles] = useState<DriveFile[]>([]);
  const [storageUsage, setStorageUsage] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchRealStorageData();
  }, []);

  const fetchRealStorageData = async () => {
    try {
      setIsLoading(true);
      
      // Fetch real files from department-specific Google Cloud Storage
      const filesResponse = await fetch(`/api/storage/files/${companyName}`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      });

      if (filesResponse.ok) {
        const filesData = await filesResponse.json();
        setRealFiles(filesData.files || []);
      }

      // Fetch department-specific storage usage
      const usageResponse = await fetch(`/api/storage/usage/${companyName}`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      });

      if (usageResponse.ok) {
        const usageData = await usageResponse.json();
        setStorageUsage(usageData);
      }

    } catch (error) {
      console.error('Failed to fetch real storage data:', error);
      setRealFiles([]);
      setStorageUsage(null);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredFiles = realFiles.filter(file => 
    file.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleFileSelect = (fileId: string) => {
    setSelectedFiles(prev => 
      prev.includes(fileId) 
        ? prev.filter(id => id !== fileId)
        : [...prev, fileId]
    );
  };

  const handleBulkAction = (action: string) => {
    const fileNames = selectedFiles.map(id => 
      demoFiles.find(f => f.id === id)?.name
    ).join(', ');
    
    alert(`Demo: ${action} action on files:\n${fileNames}`);
    setSelectedFiles([]);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-green-500 rounded-lg flex items-center justify-center">
            <Folder className="w-4 h-4 text-white" />
          </div>
          Wasper Drive File Browser
        </CardTitle>
        <CardDescription>
          Browse, manage, and organize files in your allocated {storageLimit} Wasper Drive storage space
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Navigation Bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span>📍</span>
            <span>{currentPath}</span>
          </div>
          <Badge variant="outline" className="text-xs">
            {filteredFiles.length} items
          </Badge>
        </div>

        {/* Search and Actions */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
            <Input
              placeholder="Search files and folders..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button variant="outline" size="sm">
            <Filter className="w-4 h-4" />
          </Button>
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
            <Upload className="w-4 h-4 mr-1" />
            Upload
          </Button>
        </div>

        {/* Bulk Actions */}
        {selectedFiles.length > 0 && (
          <div className="flex items-center gap-2 p-2 bg-blue-50 rounded-lg">
            <span className="text-sm text-blue-700">
              {selectedFiles.length} selected
            </span>
            <div className="flex gap-1 ml-auto">
              <Button size="sm" variant="outline" onClick={() => handleBulkAction('Download')}>
                <Download className="w-3 h-3" />
              </Button>
              <Button size="sm" variant="outline" onClick={() => handleBulkAction('Share')}>
                <Share2 className="w-3 h-3" />
              </Button>
              <Button size="sm" variant="outline" onClick={() => handleBulkAction('Delete')}>
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          </div>
        )}

        {/* File List */}
        {isLoading ? (
          <div className="text-center py-8 text-gray-500">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-600 mx-auto mb-3"></div>
            <p>Loading your Wasper Drive files...</p>
          </div>
        ) : filteredFiles.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Folder className="w-12 h-12 mx-auto mb-3 opacity-50 text-yellow-600" />
            <p className="font-medium">Your Wasper Drive is ready</p>
            <p className="text-sm mt-1 text-gray-400">
              Upload your marketing assets to get started
            </p>
            <Button 
              className="mt-4 bg-yellow-600 hover:bg-yellow-700 text-white"
              size="sm"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload Files
            </Button>
          </div>
        ) : (
          <div className="border rounded-lg overflow-hidden">
            <div className="bg-gray-50 px-4 py-2 text-xs font-medium text-gray-600 grid grid-cols-12 gap-2">
              <div className="col-span-5">Name</div>
              <div className="col-span-2">Owner</div>
              <div className="col-span-2">Modified</div>
              <div className="col-span-1">Size</div>
              <div className="col-span-2">Actions</div>
            </div>
            
              {filteredFiles.map((file) => (
                <div
                  key={file.id}
                  className={`px-4 py-3 border-t grid grid-cols-12 gap-2 items-center hover:bg-gray-50 cursor-pointer ${
                    selectedFiles.includes(file.id) ? 'bg-blue-50' : ''
                  }`}
                  onClick={() => handleFileSelect(file.id)}
                >
                  <div className="col-span-5 flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedFiles.includes(file.id)}
                      onChange={() => handleFileSelect(file.id)}
                      className="w-4 h-4"
                    />
                    {file.type === 'folder' ? (
                      <Folder className="w-4 h-4 text-blue-500" />
                    ) : (
                      <File className="w-4 h-4 text-gray-500" />
                    )}
                    <span className="text-sm truncate">{file.name}</span>
                    {file.shared && (
                      <Badge variant="outline" className="text-xs px-1 py-0">
                        Shared
                      </Badge>
                    )}
                  </div>
                  <div className="col-span-2 text-xs text-gray-600 truncate">
                    {file.owner}
                  </div>
                  <div className="col-span-2 text-xs text-gray-600">
                    {file.modified}
                  </div>
                  <div className="col-span-1 text-xs text-gray-600">
                    {file.size || '-'}
                  </div>
                  <div className="col-span-2 flex gap-1">
                    <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                      <Download className="w-3 h-3" />
                    </Button>
                    <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                      <Share2 className="w-3 h-3" />
                    </Button>
                    <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                      <Edit3 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )
        }

        {/* Real Wasper Drive Storage Usage */}
        <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium">Wasper Drive Usage</span>
            <span className="text-xs text-yellow-700">
              {storageUsage ? `${storageUsage.used} / ${storageLimit} allocated` : 'Loading...'}
            </span>
          </div>
          <div className="w-full bg-yellow-200 rounded-full h-2">
            <div 
              className="bg-yellow-600 h-2 rounded-full" 
              style={{ 
                width: storageUsage ? `${(storageUsage.usedBytes / storageUsage.limitBytes) * 100}%` : '0%' 
              }}
            ></div>
          </div>
          {storageUsage && (
            <div className="flex justify-between text-xs text-yellow-700 mt-1">
              <span>Files: {storageUsage.fileCount || 0}</span>
              <span>Folders: {storageUsage.folderCount || 0}</span>
              <span>Available: {storageUsage.available}</span>
            </div>
          )}
          <div className="text-xs text-yellow-600 mt-2">
            ✅ Managed by Wasper Media • Enterprise backup protection
          </div>
        </div>
      </CardContent>
    </Card>
  );
}