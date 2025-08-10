import React from 'react';
import { Video as VideoIcon } from 'lucide-react';
import VideoCreator from '@/components/dashboard/video-creator';

export default function PictureToVideo() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-full flex items-center justify-center bg-gradient-to-r from-wasper-gold to-yellow-500">
            <VideoIcon className="w-4 h-4 text-wasper-dark" />
          </div>
          <h2 className="text-xl font-semibold">Wasper Picture to Video Creator</h2>
        </div>
        <p className="text-gray-600">Transform your images into engaging videos with AI</p>
      </div>

      <VideoCreator />
    </div>
  );
}