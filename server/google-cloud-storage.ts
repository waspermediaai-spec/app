import { Storage } from '@google-cloud/storage';
import { randomUUID } from 'crypto';
import { db } from './db';
import { storageUsage, storageRequests } from '@shared/schema';
import { eq, sum } from 'drizzle-orm';

// Google Cloud Storage configuration
const storage = new Storage({
  projectId: process.env.GOOGLE_CLOUD_PROJECT_ID || 'wasper-ai-production',
  credentials: {
    client_email: process.env.GOOGLE_CLOUD_CLIENT_EMAIL,
    private_key: process.env.GOOGLE_CLOUD_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  },
});

const BUCKET_NAME = process.env.GOOGLE_CLOUD_BUCKET || 'wasper-production-storage';
const bucket = storage.bucket(BUCKET_NAME);

// Storage limits per dashboard type (in bytes)
const STORAGE_LIMITS = {
  'Creative Design': 10 * 1024 * 1024 * 1024, // 10GB
  'Account Management': 10 * 1024 * 1024 * 1024, // 10GB
  'Social Media': 10 * 1024 * 1024 * 1024, // 10GB
  'Impact': 50 * 1024 * 1024 * 1024, // 50GB for Impact plan
  'Growth': 25 * 1024 * 1024 * 1024, // 25GB for Growth plan
  'Essential': 5 * 1024 * 1024 * 1024, // 5GB for Essential plan
};

export interface UploadResult {
  storageId: string;
  imageUrl: string;
  thumbnailUrl?: string;
  fileSize: number;
  fileType: string;
}

export class CloudStorageService {
  
  /**
   * Check storage usage for a department
   */
  async getStorageUsage(department: string): Promise<{ used: number; limit: number; percentage: number }> {
    try {
      const [usage] = await db
        .select({ totalBytes: sum(storageUsage.fileSize) })
        .from(storageUsage)
        .where(eq(storageUsage.department, department));

      const used = Number(usage?.totalBytes || 0);
      const limit = STORAGE_LIMITS[department as keyof typeof STORAGE_LIMITS] || STORAGE_LIMITS['Creative Design'];
      const percentage = Math.round((used / limit) * 100);

      return { used, limit, percentage };
    } catch (error) {
      console.error('Error getting storage usage:', error);
      return { used: 0, limit: STORAGE_LIMITS[department as keyof typeof STORAGE_LIMITS] || STORAGE_LIMITS['Creative Design'], percentage: 0 };
    }
  }

  /**
   * Check if upload would exceed storage limit
   */
  async canUpload(department: string, fileSize: number): Promise<{ canUpload: boolean; reason?: string }> {
    const { used, limit } = await this.getStorageUsage(department);
    
    if (used + fileSize > limit) {
      return {
        canUpload: false,
        reason: `Upload would exceed storage limit. Used: ${(used / 1024 / 1024 / 1024).toFixed(2)}GB, Limit: ${(limit / 1024 / 1024 / 1024).toFixed(0)}GB`
      };
    }
    
    return { canUpload: true };
  }

  /**
   * Upload an image file to Google Cloud Storage
   */
  async uploadIdea(
    file: Express.Multer.File,
    staffId: string,
    department: string
  ): Promise<UploadResult> {
    // Check storage limit before upload
    const { canUpload, reason } = await this.canUpload(department, file.size);
    if (!canUpload) {
      throw new Error(reason);
    }

    const storageId = randomUUID();
    const fileName = `ideas/${department}/${staffId}/${storageId}_${file.originalname}`;
    
    const fileUpload = bucket.file(fileName);
    
    // Upload the file to Google Cloud Storage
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

    // Track storage usage in database
    await db.insert(storageUsage).values({
      department,
      staffId,
      fileName,
      storageId,
      fileSize: file.size,
      fileType: file.mimetype,
      fileUrl: imageUrl,
    });

    return {
      storageId,
      imageUrl,
      fileSize: file.size,
      fileType: file.mimetype,
    };
  }

  /**
   * Request more storage for a department
   */
  async requestMoreStorage(
    department: string,
    staffId: string,
    staffName: string,
    requestedAmount: number,
    reason: string
  ): Promise<void> {
    await db.insert(storageRequests).values({
      department,
      staffId,
      staffName,
      currentUsage: (await this.getStorageUsage(department)).used,
      requestedAmount,
      reason,
      status: 'pending',
    });
  }

  /**
   * Delete an idea file from storage
   */
  async deleteIdea(storageId: string): Promise<void> {
    try {
      // Remove from database tracking first
      const [storageEntry] = await db
        .select()
        .from(storageUsage)
        .where(eq(storageUsage.storageId, storageId));

      if (storageEntry) {
        await db
          .delete(storageUsage)
          .where(eq(storageUsage.storageId, storageId));
      }

      // Find and delete the file from Google Cloud Storage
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