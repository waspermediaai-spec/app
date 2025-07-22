import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { debugGA, trackEvent } from '@/lib/analytics';

export default function AnalyticsDebugPanel() {
  const [isVisible, setIsVisible] = useState(false);
  
  const testEvents = [
    { name: 'Test Page View', action: 'page_view', category: 'debug' },
    { name: 'Test Button Click', action: 'button_click', category: 'debug' },
    { name: 'Test Form Submit', action: 'form_submit', category: 'debug' },
    { name: 'Test Chat Start', action: 'chat_start', category: 'debug' },
  ];

  if (!import.meta.env.DEV) {
    return null; // Only show in development
  }

  return (
    <>
      {/* Debug Toggle Button */}
      <div className="fixed bottom-4 right-4 z-50">
        <Button
          onClick={() => setIsVisible(!isVisible)}
          className="bg-purple-600 hover:bg-purple-700 text-white"
          size="sm"
        >
          🔍 GA Debug
        </Button>
      </div>

      {/* Debug Panel */}
      {isVisible && (
        <div className="fixed bottom-16 right-4 z-50">
          <Card className="w-80 max-h-96 overflow-y-auto p-4">
            <h3 className="text-sm font-semibold mb-3">Google Analytics Debug</h3>
            <div className="space-y-2">
              <Button
                onClick={debugGA}
                className="w-full text-xs"
                variant="outline"
              >
                Run Debug Report
              </Button>
              
              <div className="text-xs space-y-1">
                <strong>Test Events:</strong>
                {testEvents.map((event, index) => (
                  <Button
                    key={index}
                    onClick={() => trackEvent(event.action, event.category, 'debug_panel')}
                    className="w-full text-xs h-8"
                    variant="secondary"
                  >
                    {event.name}
                  </Button>
                ))}
              </div>
              
              <div className="text-xs text-gray-600 space-y-1">
                <p><strong>GA ID:</strong> {import.meta.env.VITE_GA_MEASUREMENT_ID}</p>
                <p><strong>DataLayer:</strong> {typeof window !== 'undefined' && window.dataLayer ? window.dataLayer.length : 'N/A'} events</p>
                <p><strong>gtag:</strong> {typeof window !== 'undefined' && window.gtag ? '✅' : '❌'}</p>
              </div>
            </div>
          </Card>
        </div>
      )}
    </>
  );
}