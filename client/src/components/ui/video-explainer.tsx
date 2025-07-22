import { Play, Clock, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trackEvent } from "@/lib/analytics";

interface VideoExplainerProps {
  onWatch: () => void;
}

export default function VideoExplainer({ onWatch }: VideoExplainerProps) {
  const handleWatchClick = () => {
    trackEvent('explainer_video_click', 'engagement', 'hero_section');
    onWatch();
  };

  return (
    <div data-video-section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="text-center mb-6">
        <div className="inline-flex items-center bg-wasper-gold/10 text-wasper-dark px-3 py-1 rounded-full text-sm font-medium mb-4">
          👋 First time here?
        </div>
        <h3 className="text-2xl font-bold text-wasper-dark mb-2">
          Watch this 1-min explainer video
        </h3>
        <p className="text-gray-600">
          See how Wasper AI transforms your marketing strategy with intelligent task-based assistance
        </p>
      </div>

      <Card className="relative overflow-hidden cursor-pointer group hover:shadow-xl transition-all duration-300" onClick={handleWatchClick}>
        {/* Video Thumbnail Background */}
        <div className="relative aspect-video bg-gradient-to-br from-wasper-dark via-gray-800 to-wasper-gold/20 flex items-center justify-center">
          {/* Overlay Pattern */}
          <div className="absolute inset-0 bg-black/20"></div>
          
          {/* Play Button */}
          <div className="relative z-10 flex items-center justify-center">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white/90 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
              <Play className="w-6 h-6 sm:w-8 sm:h-8 text-wasper-dark ml-1" fill="currentColor" />
            </div>
          </div>

          {/* Video Info Overlay */}
          <div className="absolute bottom-4 left-4 right-4">
            <div className="bg-black/60 backdrop-blur-sm rounded-lg p-3 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-1">
                    <Clock className="w-4 h-4" />
                    <span className="text-sm">1:30</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Eye className="w-4 h-4" />
                    <span className="text-sm">2.1k views</span>
                  </div>
                </div>
                <div className="text-xs text-gray-300">HD</div>
              </div>
            </div>
          </div>

          {/* Corner Badge */}
          <div className="absolute top-4 right-4 bg-wasper-gold text-wasper-dark px-2 py-1 rounded text-xs font-semibold">
            NEW
          </div>
        </div>

        {/* Video Title Bar */}
        <div className="p-4 bg-white border-t">
          <h4 className="font-semibold text-wasper-dark text-lg mb-1">
            How Wasper AI Works: Complete Platform Overview
          </h4>
          <p className="text-sm text-gray-600">
            From AI chat to weekly task lists - see the full journey of AI-powered marketing assistance
          </p>
        </div>
      </Card>

      <div className="text-center mt-6">
        <Button 
          onClick={handleWatchClick}
          className="bg-wasper-gold hover:bg-wasper-gold text-wasper-dark px-6 py-3 font-semibold"
        >
          <Play className="w-4 h-4 mr-2" />
          Watch Explainer Video
        </Button>
        <p className="text-xs text-gray-500 mt-2">
          Learn about our AI marketing assistant in just 90 seconds
        </p>
      </div>
    </div>
  );
}