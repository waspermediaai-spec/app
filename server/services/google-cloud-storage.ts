import { Storage } from '@google-cloud/storage';

// Initialize Google Cloud Storage with service account credentials
const storage = new Storage({
  projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
  keyFilename: undefined, // We'll use environment variables instead
  credentials: {
    client_email: process.env.GOOGLE_CLOUD_CLIENT_EMAIL,
    private_key: process.env.GOOGLE_CLOUD_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  },
});

const BUCKET_NAME = 'wasper-shoot-bookings';

export interface UploadedFile {
  originalName: string;
  fileName: string;
  url: string;
  size: number;
  mimeType: string;
}

export class GoogleCloudStorageService {
  private bucket;

  constructor() {
    this.bucket = storage.bucket(BUCKET_NAME);
  }

  /**
   * Upload a file to Google Cloud Storage
   */
  async uploadFile(
    buffer: Buffer,
    originalName: string,
    mimeType: string,
    userId: number,
    bookingId: string
  ): Promise<UploadedFile> {
    try {
      // Create unique filename with path structure
      const timestamp = Date.now();
      const sanitizedName = originalName.replace(/[^a-zA-Z0-9.-]/g, '_');
      const fileName = `shoot-bookings/${userId}/${bookingId}/${timestamp}_${sanitizedName}`;

      // Create file reference in bucket
      const file = this.bucket.file(fileName);

      // Upload the buffer
      await file.save(buffer, {
        metadata: {
          contentType: mimeType,
          metadata: {
            originalName,
            userId: userId.toString(),
            bookingId,
            uploadedAt: new Date().toISOString(),
          },
        },
      });

      // Make file publicly readable (optional - adjust based on security needs)
      await file.makePublic();

      // Get public URL
      const publicUrl = `https://storage.googleapis.com/${BUCKET_NAME}/${fileName}`;

      console.log(`📁 File uploaded to Google Cloud Storage: ${fileName}`);

      return {
        originalName,
        fileName,
        url: publicUrl,
        size: buffer.length,
        mimeType,
      };
    } catch (error) {
      console.error('Google Cloud Storage upload error:', error);
      throw new Error(`Failed to upload file: ${error.message}`);
    }
  }

  /**
   * Upload multiple files
   */
  async uploadMultipleFiles(
    files: Array<{ buffer: Buffer; originalName: string; mimeType: string }>,
    userId: number,
    bookingId: string
  ): Promise<UploadedFile[]> {
    const uploadPromises = files.map(file =>
      this.uploadFile(file.buffer, file.originalName, file.mimeType, userId, bookingId)
    );

    return Promise.all(uploadPromises);
  }

  /**
   * Delete a file from storage
   */
  async deleteFile(fileName: string): Promise<void> {
    try {
      await this.bucket.file(fileName).delete();
      console.log(`🗑️ File deleted from Google Cloud Storage: ${fileName}`);
    } catch (error) {
      console.error('File deletion error:', error);
      throw new Error(`Failed to delete file: ${error.message}`);
    }
  }

  /**
   * Get a signed URL for secure file access
   */
  async getSignedUrl(fileName: string, expiresInMinutes: number = 60): Promise<string> {
    try {
      const [url] = await this.bucket.file(fileName).getSignedUrl({
        action: 'read',
        expires: Date.now() + expiresInMinutes * 60 * 1000,
      });

      return url;
    } catch (error) {
      console.error('Signed URL generation error:', error);
      throw new Error(`Failed to generate signed URL: ${error.message}`);
    }
  }

  /**
   * Test the connection to Google Cloud Storage
   */
  async testConnection(): Promise<{ success: boolean; error?: string }> {
    try {
      // Try to access bucket metadata
      const [metadata] = await this.bucket.getMetadata();
      console.log('✅ Google Cloud Storage connection successful');
      return { success: true };
    } catch (error) {
      console.error('❌ Google Cloud Storage connection failed:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Create bucket if it doesn't exist
   */
  async initializeBucket(): Promise<void> {
    try {
      const [exists] = await this.bucket.exists();
      
      if (!exists) {
        console.log(`Creating bucket: ${BUCKET_NAME}`);
        await this.bucket.create({
          location: 'EUROPE-WEST1', // Dublin region for Irish business
          storageClass: 'STANDARD',
        });
        console.log(`✅ Bucket ${BUCKET_NAME} created successfully`);
      } else {
        console.log(`✅ Bucket ${BUCKET_NAME} already exists`);
      }
    } catch (error) {
      console.error('Bucket initialization error:', error);
      throw new Error(`Failed to initialize bucket: ${error.message}`);
    }
  }
}

// Export singleton instance
export const googleCloudStorage = new GoogleCloudStorageService();