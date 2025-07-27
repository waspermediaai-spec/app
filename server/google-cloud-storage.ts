import { Storage } from '@google-cloud/storage';
import { randomUUID } from 'crypto';

// Google Cloud Storage configuration
const storage = new Storage({
  projectId: process.env.GOOGLE_CLOUD_PROJECT_ID || 'wasper-ai-ideas', // Your project ID
  keyFilename: process.env.GOOGLE_CLOUD_KEY_FILE, // Path to service account key file
});

const BUCKET_NAME = process.env.GOOGLE_CLOUD_BUCKET || 'wasper-creative-ideas';
const bucket = storage.bucket(BUCKET_NAME);

export interface UploadResult {
  storageId: string;
  imageUrl: string;
  thumbnailUrl?: string;
  fileSize: number;
  fileType: string;
}

export class CloudStorageService {
  
  /**
   * Upload an image file to Google Cloud Storage
   */
  async uploadIdea(
    file: Express.Multer.File,
    staffId: string,
    department: string
  ): Promise<UploadResult> {
    const storageId = randomUUID();
    const fileName = `ideas/${department}/${staffId}/${storageId}_${file.originalname}`;
    
    const fileUpload = bucket.file(fileName);
    
    // Upload the file
    await fileUpload.save(file.buffer, {
      metadata: {
        contentType: file.mimetype,
        metadata: {
          staffId,
          department,
          originalName: file.originalname,
          uploadedAt: new Date().toISOString(),
        },
      },
    });

    // Make the file publicly accessible
    await fileUpload.makePublic();

    const imageUrl = `https://storage.googleapis.com/${BUCKET_NAME}/${fileName}`;

    return {
      storageId,
      imageUrl,
      fileSize: file.size,
      fileType: file.mimetype,
    };
  }

  /**
   * Delete an idea file from storage
   */
  async deleteIdea(storageId: string): Promise<void> {
    try {
      // Find the file by storageId in metadata
      const [files] = await bucket.getFiles({
        prefix: 'ideas/',
      });

      const fileToDelete = files.find(file => 
        file.name.includes(storageId)
      );

      if (fileToDelete) {
        await fileToDelete.delete();
      }
    } catch (error) {
      console.error('Error deleting file from storage:', error);
      throw error;
    }
  }

  /**
   * Set up lifecycle rules for automatic 3-month deletion
   */
  async setupLifecycleRules(): Promise<void> {
    try {
      await bucket.setMetadata({
        lifecycle: {
          rule: [
            {
              action: { type: 'Delete' },
              condition: { age: 90 }, // Delete after 90 days
            },
          ],
        },
      });
      console.log('Lifecycle rules set up for 3-month auto-deletion');
    } catch (error) {
      console.error('Error setting up lifecycle rules:', error);
    }
  }

  /**
   * Get signed URL for temporary access
   */
  async getSignedUrl(fileName: string): Promise<string> {
    const file = bucket.file(fileName);
    const [url] = await file.getSignedUrl({
      action: 'read',
      expires: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
    });
    return url;
  }

  /**
   * Check if bucket exists and create if needed
   */
  async initializeBucket(): Promise<void> {
    try {
      const [exists] = await bucket.exists();
      if (!exists) {
        await bucket.create({
          location: 'europe-west1', // Dublin region
          storageClass: 'STANDARD',
        });
        console.log(`Bucket ${BUCKET_NAME} created in Dublin region`);
        
        // Set up lifecycle rules immediately
        await this.setupLifecycleRules();
      }
    } catch (error) {
      console.error('Error initializing bucket:', error);
    }
  }
}

export const cloudStorage = new CloudStorageService();

// Initialize bucket on startup
cloudStorage.initializeBucket().catch(console.error);