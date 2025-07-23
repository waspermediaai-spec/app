import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Video, Upload, Download, Clock, CheckCircle, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { trackEvent } from "@/lib/analytics";

interface VideoTask {
  taskId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  videoUrl?: string;
  prompt?: string;
  imageUrl?: string;
}

export default function VideoCreator() {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [videoTasks, setVideoTasks] = useState<VideoTask[]>([]);
  const [creditsUsed, setCreditsUsed] = useState(1);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Invalid File",
          description: "Please upload an image file (JPG, PNG, etc.)",
          variant: "destructive"
        });
        return;
      }

      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadImageToCloudinary = async (file: File): Promise<string> => {
    // For demo purposes, create a data URL
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        resolve(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    });
  };

  const generateVideo = async () => {
    if (!selectedImage || !prompt.trim()) {
      toast({
        title: "Missing Requirements",
        description: "Please upload an image and provide a prompt",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);

    try {
      // Track video generation attempt
      trackEvent('video_generation_started', 'engagement', 'kling_ai');

      // Upload image first (in real implementation, use proper image hosting)
      const imageUrl = await uploadImageToCloudinary(selectedImage);

      const response = await fetch("/api/generate-video", {
        method: "POST",
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          imageUrl,
          prompt,
          duration: 5,
          aspectRatio: "16:9"
        })
      });

      const result = await response.json();

      if (result.demo) {
        // Demo mode - show simulated task
        const demoTask: VideoTask = {
          taskId: `demo_${Date.now()}`,
          status: 'processing',
          prompt,
          imageUrl: imagePreview
        };

        setVideoTasks(prev => [demoTask, ...prev]);
        setCreditsUsed(prev => prev + 1);

        // Simulate completion after 3 seconds
        setTimeout(() => {
          setVideoTasks(prev => prev.map(task => 
            task.taskId === demoTask.taskId 
              ? { ...task, status: 'completed', videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4' }
              : task
          ));
        }, 3000);

        toast({
          title: "Demo Mode",
          description: "Video generation started (demo mode). Add KLING_AI_API_KEY for real generation.",
        });
      } else if (result.error) {
        toast({
          title: "Generation Failed",
          description: result.error,
          variant: "destructive"
        });
      } else {
        // Real generation
        const newTask: VideoTask = {
          taskId: result.taskId,
          status: result.status,
          prompt,
          imageUrl: imagePreview,
          videoUrl: result.videoUrl
        };

        setVideoTasks(prev => [newTask, ...prev]);
        setCreditsUsed(prev => prev + 1);

        toast({
          title: "Video Generation Started",
          description: "Your video is being generated. This usually takes 2-3 minutes.",
        });

        // Start polling for status if not completed
        if (result.status !== 'completed') {
          pollVideoStatus(result.taskId);
        }
      }

      // Reset form
      setPrompt("");
      setSelectedImage(null);
      setImagePreview("");

    } catch (error: any) {
      console.error("Video generation error:", error);
      toast({
        title: "Generation Failed",
        description: "Failed to start video generation. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const pollVideoStatus = async (taskId: string) => {
    const maxAttempts = 60; // 5 minutes max
    let attempts = 0;

    const checkStatus = async () => {
      try {
        const response = await fetch(`/api/video-status/${taskId}`);
        const result = await response.json();

        setVideoTasks(prev => prev.map(task => 
          task.taskId === taskId ? { ...task, ...result } : task
        ));

        if (result.status === 'completed') {
          toast({
            title: "Video Ready!",
            description: "Your video has been generated successfully.",
          });
          trackEvent('video_generation_completed', 'conversion', 'kling_ai');
        } else if (result.status === 'failed') {
          toast({
            title: "Generation Failed",
            description: "Video generation failed. Please try again.",
            variant: "destructive"
          });
        } else if (attempts < maxAttempts) {
          attempts++;
          setTimeout(checkStatus, 5000); // Check every 5 seconds
        }
      } catch (error) {
        console.error("Status check error:", error);
      }
    };

    checkStatus();
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'processing':
        return <div className="w-4 h-4 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <Card className="w-full h-[450px] flex flex-col">
      <CardHeader className="flex-shrink-0">
        <CardTitle className="flex items-center gap-2">
          <Video className="w-5 h-5" style={{ color: '#F5C72E' }} />
          Picture to Video Creator
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 space-y-4 overflow-y-auto">
        {/* Credits Display */}
        <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
          <span className="text-sm font-medium">Credits Used</span>
          <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
            {creditsUsed} out of 10
          </Badge>
        </div>

        {/* Image Upload */}
        <div className="space-y-3">
          <label className="text-sm font-medium">Upload Image</label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            {imagePreview ? (
              <div className="space-y-3">
                <img 
                  src={imagePreview} 
                  alt="Preview" 
                  className="mx-auto max-h-40 rounded-lg"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Change Image
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <Upload className="w-12 h-12 text-gray-400 mx-auto" />
                <div>
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Select Image
                  </Button>
                  <p className="text-sm text-gray-500 mt-2">
                    Upload JPG, PNG, or other image formats
                  </p>
                </div>
              </div>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
        </div>

        {/* Prompt Input */}
        <div className="space-y-3">
          <label className="text-sm font-medium">Video Prompt</label>
          <Textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe how you want the image to animate (e.g., 'The person slowly turns their head and smiles while the camera pans slightly to the right')"
            rows={3}
          />
        </div>

        {/* Generate Button */}
        <Button
          onClick={generateVideo}
          disabled={isGenerating || !selectedImage || !prompt.trim()}
          className="w-full"
          style={{ background: 'linear-gradient(135deg, #F5C72E 0%, #FFD700 100%)', color: '#333132' }}
        >
          {isGenerating ? (
            <>
              <div className="w-4 h-4 border-2 border-[#333132] border-t-transparent rounded-full animate-spin mr-2" />
              Generating Video...
            </>
          ) : (
            <>
              <Video className="w-4 h-4 mr-2" />
              Create Video with Kling AI
            </>
          )}
        </Button>

        {/* Video Gallery */}
        {videoTasks.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-medium">Your Videos</h4>
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {videoTasks.map((task) => (
                <div key={task.taskId} className="border rounded-lg p-3">
                  <div className="flex items-center gap-3">
                    {task.imageUrl && (
                      <img 
                        src={task.imageUrl} 
                        alt="Source" 
                        className="w-16 h-12 object-cover rounded"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{task.prompt}</p>
                      <div className="flex items-center gap-2 mt-1">
                        {getStatusIcon(task.status)}
                        <span className="text-xs text-gray-500 capitalize">{task.status}</span>
                      </div>
                    </div>
                    {task.status === 'completed' && task.videoUrl && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const a = document.createElement('a');
                          a.href = task.videoUrl!;
                          a.download = `video_${task.taskId}.mp4`;
                          a.click();
                        }}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="text-xs text-gray-500 text-center">
          Powered by Kling AI - Convert your images to professional videos
        </div>
      </CardContent>
    </Card>
  );
}