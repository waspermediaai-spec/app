import { apiRequest } from "@/lib/queryClient";

export interface DriveFolder {
  id: string;
  name: string;
  webViewLink: string;
}

export interface DriveFile {
  id: string;
  name: string;
  webViewLink: string;
  downloadLink?: string;
  mimeType?: string;
  createdTime?: string;
  size?: string;
}

export interface FolderInfo {
  id: string;
  name: string;
  webViewLink: string;
  createdTime: string;
}

// Create a new client folder in Google Drive
export async function createClientFolder(clientName: string, parentFolderId?: string): Promise<DriveFolder> {
  const response = await apiRequest('POST', '/api/google-drive/create-folder', {
    clientName,
    parentFolderId
  });

  if (!response.ok) {
    const errorData = await response.json();
    if (errorData.demo) {
      // Return mock data when API is not configured
      return errorData.mockData;
    }
    throw new Error(errorData.error || 'Failed to create folder');
  }

  return response.json();
}

// Upload a file to a specific Google Drive folder
export async function uploadFileToFolder(file: File, folderId: string): Promise<DriveFile> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folderId', folderId);

  // Use apiRequest but handle FormData properly
  const adminToken = localStorage.getItem('adminToken');
  const headers: Record<string, string> = {};
  
  // Include Authorization header for admin API calls
  if (adminToken && '/api/google-drive/upload-file'.includes('/api/admin/')) {
    headers["Authorization"] = `Bearer ${adminToken}`;
  }

  const response = await fetch('/api/google-drive/upload-file', {
    method: 'POST',
    headers,
    body: formData,
    credentials: "include",
  });

  if (!response.ok) {
    const errorData = await response.json();
    if (errorData.demo) {
      // Return mock data when API is not configured
      return errorData.mockData;
    }
    throw new Error(errorData.error || 'Failed to upload file');
  }

  return response.json();
}

// List all files in a Google Drive folder
export async function listFolderFiles(folderId: string): Promise<DriveFile[]> {
  const response = await apiRequest('GET', `/api/google-drive/folder/${folderId}/files`);

  if (!response.ok) {
    const errorData = await response.json();
    if (errorData.demo) {
      // Return mock data when API is not configured
      return errorData.mockData;
    }
    throw new Error(errorData.error || 'Failed to list folder files');
  }

  return response.json();
}

// Generate a shareable link for a file
export async function generateShareableLink(fileId: string): Promise<{ id: string; name: string; viewLink: string; downloadLink: string }> {
  const response = await apiRequest('POST', `/api/google-drive/generate-link/${fileId}`);

  if (!response.ok) {
    const errorData = await response.json();
    if (errorData.demo) {
      // Return mock data when API is not configured
      return errorData.mockData;
    }
    throw new Error(errorData.error || 'Failed to generate shareable link');
  }

  return response.json();
}

// Get folder information
export async function getFolderInfo(folderId: string): Promise<FolderInfo> {
  const response = await apiRequest('GET', `/api/google-drive/folder/${folderId}/info`);

  if (!response.ok) {
    const errorData = await response.json();
    if (errorData.demo) {
      // Return mock data when API is not configured
      return errorData.mockData;
    }
    throw new Error(errorData.error || 'Failed to get folder info');
  }

  return response.json();
}

// Helper function to format file size
export function formatFileSize(bytes: string | number): string {
  const size = typeof bytes === 'string' ? parseInt(bytes) : bytes;
  if (size === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(size) / Math.log(k));
  
  return parseFloat((size / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Helper function to get file type icon based on mime type
export function getFileTypeIcon(mimeType: string): string {
  if (mimeType.startsWith('image/')) return '🖼️';
  if (mimeType.startsWith('video/')) return '🎥';
  if (mimeType.includes('pdf')) return '📄';
  if (mimeType.includes('document')) return '📝';
  if (mimeType.includes('spreadsheet')) return '📊';
  if (mimeType.includes('presentation')) return '📈';
  return '📁';
}