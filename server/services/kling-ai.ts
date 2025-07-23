interface KlingVideoRequest {
  imageUrl: string;
  prompt: string;
  duration?: number;
  aspectRatio?: '16:9' | '9:16' | '1:1';
}

interface KlingVideoResponse {
  taskId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  videoUrl?: string;
  error?: string;
}

class KlingAIService {
  private apiKey: string;
  private baseUrl = 'https://api.aimlapi.com/v2/generate/video/kling/generation';

  constructor() {
    this.apiKey = process.env.KLING_AI_API_KEY || '';
    if (!this.apiKey) {
      console.warn('KLING_AI_API_KEY not provided. Kling AI features will be disabled.');
    }
  }

  async generateVideoFromImage(request: KlingVideoRequest): Promise<KlingVideoResponse> {
    if (!this.apiKey) {
      throw new Error('Kling AI API key not configured');
    }

    try {
      const payload = {
        model: "kling-video/v1/pro/image-to-video",
        prompt: request.prompt,
        ratio: request.aspectRatio || "16:9",
        image_url: request.imageUrl,
        duration: request.duration?.toString() || "5"
      };

      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`Kling AI API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      return {
        taskId: data.id || data.task_id,
        status: this.mapStatus(data.status),
        videoUrl: data.video_url || data.output,
        error: data.error
      };

    } catch (error: any) {
      console.error('Kling AI service error:', error);
      throw new Error(`Failed to generate video: ${error.message}`);
    }
  }

  async checkTaskStatus(taskId: string): Promise<KlingVideoResponse> {
    if (!this.apiKey) {
      throw new Error('Kling AI API key not configured');
    }

    try {
      const response = await fetch(`${this.baseUrl}/${taskId}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Kling AI API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      return {
        taskId,
        status: this.mapStatus(data.status),
        videoUrl: data.video_url || data.output,
        error: data.error
      };

    } catch (error: any) {
      console.error('Kling AI status check error:', error);
      throw new Error(`Failed to check task status: ${error.message}`);
    }
  }

  private mapStatus(apiStatus: string): 'pending' | 'processing' | 'completed' | 'failed' {
    switch (apiStatus?.toLowerCase()) {
      case 'pending':
      case 'queued':
        return 'pending';
      case 'processing':
      case 'running':
        return 'processing';
      case 'completed':
      case 'succeeded':
      case 'success':
        return 'completed';
      case 'failed':
      case 'error':
        return 'failed';
      default:
        return 'pending';
    }
  }

  isConfigured(): boolean {
    return !!this.apiKey;
  }
}

export const klingAI = new KlingAIService();
export type { KlingVideoRequest, KlingVideoResponse };