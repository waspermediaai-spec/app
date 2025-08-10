import React from 'react';
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { User, Calendar } from 'lucide-react';
import EmbeddedChat from '@/components/dashboard/embedded-chat';

// Persona image placeholders
const personaImages = {
  'human-centric-strategy': '/api/placeholder/100/100?text=EM',
  'growth-marketing': '/api/placeholder/100/100?text=GM',
  'advertising-marketing': '/api/placeholder/100/100?text=AM',
  'social-media': '/api/placeholder/100/100?text=SM',
  'hamza-firdous': '/api/placeholder/100/100?text=HF'
};

export default function AssistantPanel() {
  const [selectedPersona, setSelectedPersona] = useState<string>('human-centric-strategy');
  const [showStrategyModal, setShowStrategyModal] = useState(false);

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
            <User className="w-4 h-4" style={{ color: '#333132' }} />
          </div>
          <h2 className="text-xl font-semibold">Wasper AI Marketing Assistant</h2>
        </div>
        <p className="text-gray-600">Get personalized marketing advice from our AI experts</p>
      </div>

      {/* Avatar Selection */}
      <div>
        <p className="text-sm font-medium mb-3">Choose your marketing expert:</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          <Card
            onClick={() => setSelectedPersona('human-centric-strategy')}
            className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
              selectedPersona === 'human-centric-strategy' 
                ? 'ring-2 ring-wasper-gold bg-wasper-gold/5' 
                : 'hover:bg-gray-50'
            }`}
          >
            <CardContent className="p-3 text-center">
              <Avatar className="w-12 h-12 mx-auto mb-2">
                <AvatarFallback className="bg-blue-100 text-blue-800">EM</AvatarFallback>
              </Avatar>
              <p className="text-xs font-medium text-gray-700">Ethical Marketing</p>
            </CardContent>
          </Card>

          <Card
            onClick={() => setSelectedPersona('growth-marketing')}
            className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
              selectedPersona === 'growth-marketing' 
                ? 'ring-2 ring-wasper-gold bg-wasper-gold/5' 
                : 'hover:bg-gray-50'
            }`}
          >
            <CardContent className="p-3 text-center">
              <Avatar className="w-12 h-12 mx-auto mb-2">
                <AvatarFallback className="bg-green-100 text-green-800">GM</AvatarFallback>
              </Avatar>
              <p className="text-xs font-medium text-gray-700">Growth Marketing</p>
            </CardContent>
          </Card>

          <Card
            onClick={() => setSelectedPersona('advertising-marketing')}
            className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
              selectedPersona === 'advertising-marketing' 
                ? 'ring-2 ring-wasper-gold bg-wasper-gold/5' 
                : 'hover:bg-gray-50'
            }`}
          >
            <CardContent className="p-3 text-center">
              <Avatar className="w-12 h-12 mx-auto mb-2">
                <AvatarFallback className="bg-purple-100 text-purple-800">AM</AvatarFallback>
              </Avatar>
              <p className="text-xs font-medium text-gray-700">Advertising</p>
            </CardContent>
          </Card>

          <Card
            onClick={() => setSelectedPersona('social-media')}
            className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
              selectedPersona === 'social-media' 
                ? 'ring-2 ring-wasper-gold bg-wasper-gold/5' 
                : 'hover:bg-gray-50'
            }`}
          >
            <CardContent className="p-3 text-center">
              <Avatar className="w-12 h-12 mx-auto mb-2">
                <AvatarFallback className="bg-pink-100 text-pink-800">SM</AvatarFallback>
              </Avatar>
              <p className="text-xs font-medium text-gray-700">Social Media</p>
            </CardContent>
          </Card>

          <Card
            onClick={() => setSelectedPersona('hamza-firdous')}
            className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
              selectedPersona === 'hamza-firdous' 
                ? 'ring-2 ring-wasper-gold bg-wasper-gold/5' 
                : 'hover:bg-gray-50'
            }`}
          >
            <CardContent className="p-3 text-center">
              <Avatar className="w-12 h-12 mx-auto mb-2">
                <AvatarFallback className="bg-orange-100 text-orange-800">HF</AvatarFallback>
              </Avatar>
              <p className="text-xs font-medium text-gray-700">Hamza Firdous</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Strategy Call Button */}
      <div>
        <Button 
          onClick={() => setShowStrategyModal(true)}
          className="w-full bg-wasper-gold hover:bg-wasper-gold/80 text-wasper-dark font-semibold"
        >
          <Calendar className="w-4 h-4 mr-2" />
          Book 30-Minute Strategy Call
        </Button>
      </div>

      {/* Embedded Chat */}
      <EmbeddedChat selectedPersona={selectedPersona} />
    </div>
  );
}