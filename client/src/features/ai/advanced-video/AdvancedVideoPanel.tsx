import React from 'react';
import { Sparkles } from 'lucide-react';
import AdvancedVideoCard from './AdvancedVideoCard';

export default function AdvancedVideoPanel() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-full flex items-center justify-center bg-gradient-to-r from-indigo-500 to-purple-600">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <h2 className="text-xl font-semibold">Advanced Video (Runway)</h2>
          <span className="px-2 py-1 text-xs bg-purple-100 text-purple-800 rounded-full font-medium">Beta</span>
        </div>
        <p className="text-gray-600">Generate short, cinematic clips from text prompts using AI</p>
      </div>

      <AdvancedVideoCard />
    </div>
  );
}