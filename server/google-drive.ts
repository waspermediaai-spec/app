import { google } from 'googleapis';

// Initialize Google Drive API with service account credentials
const initializeDriveAPI = () => {
  // Check for OAuth2 credentials first (preferred)
  if (process.env.GOOGLE_OAUTH_CLIENT_ID && process.env.GOOGLE_OAUTH_CLIENT_SECRET) {
    console.log('Google Drive API ready for OAuth2 authentication');
    return 'oauth2_ready';
  }

  // Fallback to service account
  if (!process.env.GOOGLE_CLOUD_CLIENT_EMAIL || !process.env.GOOGLE_CLOUD_PRIVATE_KEY || !process.env.GOOGLE_CLOUD_PROJECT_ID) {
    console.warn('Google Drive API credentials not configured. Using demo mode.');
    return null;
  }

  try {
    const auth = new google.auth.JWT(
      process.env.GOOGLE_CLOUD_CLIENT_EMAIL,
      undefined,
      process.env.GOOGLE_CLOUD_PRIVATE_KEY.replace(/\\n/g, '\n'),
      [
        'https://www.googleapis.com/auth/drive',
        'https://www.googleapis.com/auth/drive.file'
      ]
    );

    console.log('Google Drive API initialized with service account:', process.env.GOOGLE_CLOUD_CLIENT_EMAIL);
    return google.drive({ version: 'v3', auth });
  } catch (error) {
    console.error('Failed to initialize Google Drive API:', error);
    return null;
  }
};

export const drive = initializeDriveAPI();

// Create a shared folder for a client
export async function createClientFolder(clientName: string, parentFolderId?: string) {
  if (!drive) {
    throw new Error('Google Drive API not configured');
  }

  try {
    const folderMetadata = {
      name: `${clientName} - Social Media Assets`,
      mimeType: 'application/vnd.google-apps.folder',
      parents: parentFolderId ? [parentFolderId] : undefined,
    };

    const folder = await drive.files.create({
      requestBody: folderMetadata,
      fields: 'id, name, webViewLink',
    });

    // Make folder accessible to anyone with the link
    await drive.permissions.create({
      fileId: folder.data.id!,
      requestBody: {
        role: 'reader',
        type: 'anyone',
      },
    });

    return {
      id: folder.data.id!,
      name: folder.data.name!,
      webViewLink: folder.data.webViewLink!,
    };
  } catch (error) {
    console.error('Error creating client folder:', error);
    throw error;
  }
}

// Upload a file to a specific folder
export async function uploadFileToFolder(
  fileName: string,
  fileBuffer: Buffer,
  mimeType: string,
  folderId: string
) {
  if (!drive) {
    throw new Error('Google Drive API not configured');
  }

  try {
    const fileMetadata = {
      name: fileName,
      parents: [folderId],
    };

    const media = {
      mimeType,
      body: Buffer.from(fileBuffer),
    };

    const file = await drive.files.create({
      requestBody: fileMetadata,
      media,
      fields: 'id, name, webViewLink, webContentLink',
    });

    // Make file accessible to anyone with the link
    await drive.permissions.create({
      fileId: file.data.id!,
      requestBody: {
        role: 'reader',
        type: 'anyone',
      },
    });

    return {
      id: file.data.id!,
      name: file.data.name!,
      webViewLink: file.data.webViewLink!,
      downloadLink: file.data.webContentLink!,
    };
  } catch (error) {
    console.error('Error uploading file:', error);
    throw error;
  }
}

// Generate a shareable link for an existing file
export async function generateShareableLink(fileId: string) {
  if (!drive) {
    throw new Error('Google Drive API not configured');
  }

  try {
    // Ensure file is accessible to anyone with the link
    await drive.permissions.create({
      fileId,
      requestBody: {
        role: 'reader',
        type: 'anyone',
      },
    });

    const file = await drive.files.get({
      fileId,
      fields: 'id, name, webViewLink, webContentLink',
    });

    return {
      id: file.data.id!,
      name: file.data.name!,
      viewLink: file.data.webViewLink!,
      downloadLink: file.data.webContentLink!,
    };
  } catch (error) {
    console.error('Error generating shareable link:', error);
    throw error;
  }
}

// List files in a folder
export async function listFolderFiles(folderId: string) {
  if (!drive) {
    throw new Error('Google Drive API not configured');
  }

  try {
    const response = await drive.files.list({
      q: `'${folderId}' in parents and trashed=false`,
      fields: 'files(id, name, mimeType, createdTime, webViewLink, webContentLink, size)',
      orderBy: 'createdTime desc',
    });

    return response.data.files || [];
  } catch (error) {
    console.error('Error listing folder files:', error);
    throw error;
  }
}

// Get folder information
export async function getFolderInfo(folderId: string) {
  if (!drive) {
    throw new Error('Google Drive API not configured');
  }

  try {
    const folder = await drive.files.get({
      fileId: folderId,
      fields: 'id, name, webViewLink, createdTime',
    });

    return {
      id: folder.data.id!,
      name: folder.data.name!,
      webViewLink: folder.data.webViewLink!,
      createdTime: folder.data.createdTime!,
    };
  } catch (error) {
    console.error('Error getting folder info:', error);
    throw error;
  }
}