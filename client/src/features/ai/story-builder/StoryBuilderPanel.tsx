import React from 'react';
import { Play } from 'lucide-react';
import StoryBuilderEntryCard from './EntryCard';

export default function StoryBuilderPanel() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-full flex items-center justify-center bg-gradient-to-r from-purple-500 to-pink-500">
            <Play className="w-4 h-4 text-white" />
          </div>
          <h2 className="text-xl font-semibold">Wasper Story/Reel Builder</h2>
        </div>
        <p className="text-gray-600">Create on-brand 9:16 videos from images with animated text & CTA</p>
      </div>

      <StoryBuilderEntryCard />
    </div>
  );
}