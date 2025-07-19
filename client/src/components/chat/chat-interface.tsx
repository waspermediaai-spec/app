import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Brain, Send, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import PersonaSelector from "./persona-selector";
import { generatePDF } from "@/lib/pdf-generator";
import { trackEvent } from "@/lib/analytics";
import type { PersonaKey } from "@shared/schema";

interface Message {
  content: string;
  isUser: boolean;
  persona?: PersonaKey | null;
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([
    {
      content: "👋 Hey there! I'm Wasper AI, your intelligent (and totally free) marketing partner.\n\nNeed help with brand strategy, content ideas, campaign planning — or something else entirely?\n\nJust ask. I'm here to help you move faster, think smarter, and grow stronger.\n\n<small>🔒 <strong>Privacy Notice:</strong> Your chats aren't saved. Powered by OpenAI. 100% GDPR compliant.</small>",
      isUser: false
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPersona, setSelectedPersona] = useState<PersonaKey | null>(null);
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random()}`);
  const [conversation, setConversation] = useState<Array<{ message: string; response: string }>>([]);
  const [showPersonaRecommendation, setShowPersonaRecommendation] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Only scroll on initial load, not after every message
  useEffect(() => {
    // Only scroll to bottom on initial load when there's just the welcome message
    if (messages.length === 1) {
      const timeoutId = setTimeout(() => {
        scrollToBottom();
      }, 100);
      return () => clearTimeout(timeoutId);
    }
  }, [messages.length]); // Only depend on length, not the entire messages array

  const handleSendMessage = async (message?: string) => {
    const messageToSend = message || inputValue.trim();
    if (!messageToSend || isLoading) return;

    setInputValue("");
    setIsLoading(true);

    // Add user message
    setMessages(prev => [...prev, { content: messageToSend, isUser: true }]);

    // Check if we should recommend a persona based on the message
    if (!selectedPersona && !showPersonaRecommendation && conversation.length === 0) {
      const shouldRecommend = messageToSend.toLowerCase().includes('strategy') || 
                              messageToSend.toLowerCase().includes('brand') ||
                              messageToSend.toLowerCase().includes('social media') ||
                              messageToSend.toLowerCase().includes('advertising') ||
                              messageToSend.toLowerCase().includes('content');
      
      if (shouldRecommend) {
        setShowPersonaRecommendation(true);
      }
    }

    try {
      // Track chat message event
      trackEvent('chat_message', 'engagement', selectedPersona || 'general');
      
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: messageToSend,
          persona: selectedPersona,
          sessionId
        })
      });

      const data = await response.json();
      
      // Check if response contains an error (rate limit)
      if (data.error) {
        if (data.remainingTime) {
          toast({
            title: "Rate Limited",
            description: `Please wait ${data.remainingTime} minute(s) before sending another message.`,
            variant: "destructive"
          });
        } else {
          toast({
            title: "Error",
            description: data.error,
            variant: "destructive"
          });
        }
        return;
      }
      
      // Add AI response
      setMessages(prev => [...prev, { 
        content: data.response, 
        isUser: false, 
        persona: data.persona 
      }]);

      // Update conversation for strategy generation
      setConversation(prev => [...prev, { 
        message: messageToSend, 
        response: data.response 
      }]);

    } catch (error: any) {
      console.error("Chat error:", error);
      
      toast({
        title: "Error",
        description: "Failed to get response. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePersonaSelect = (persona: PersonaKey) => {
    setSelectedPersona(persona);
    setShowPersonaRecommendation(false);
    // Track persona selection
    trackEvent('persona_selected', 'engagement', persona);
    const greeting = `Hi! I'd like to speak with you about my marketing strategy.`;
    handleSendMessage(greeting);
  };

  const handleDownloadStrategy = async () => {
    if (conversation.length === 0) {
      toast({
        title: "No Conversation",
        description: "Start a conversation first to generate a strategy document.",
        variant: "destructive"
      });
      return;
    }

    try {
      // Track PDF download event
      trackEvent('pdf_download', 'conversion', selectedPersona || 'general');
      
      const response = await apiRequest("POST", "/api/generate-strategy", {
        conversation,
        persona: selectedPersona
      });

      const strategy = await response.json();
      generatePDF(strategy, selectedPersona);
      
      toast({
        title: "Strategy Downloaded",
        description: "Your personalized marketing strategy has been downloaded.",
      });
    } catch (error) {
      console.error("Strategy generation error:", error);
      toast({
        title: "Error",
        description: "Failed to generate strategy document. Please try again.",
        variant: "destructive"
      });
    }
  };

  const suggestions = [
    "How can I improve my social media engagement?",
    "What's a good email marketing strategy?", 
    "Help me create a content calendar",
    "How do I identify my target audience?",
    "Create a brand strategy for my business",
    "Help with Facebook ads campaign"
  ];

  return (
    <div className="max-w-4xl mx-auto" data-chat-section>
      {/* Chat Interface */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
        {/* Chat Header */}
        <div className="bg-wasper-light border-b border-gray-200 p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-wasper-gold rounded-full flex items-center justify-center mr-3">
                <Brain className="text-white w-4 h-4" />
              </div>
              <div>
                <h3 className="font-semibold text-wasper-dark">
                  {selectedPersona ? `${selectedPersona.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')} via Wasper AI` : 'Wasper AI Assistant'}
                </h3>
                <span className="text-sm text-green-600 flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  Live AI
                </span>
              </div>
            </div>
            
            {conversation.length > 0 && (
              <Button
                onClick={handleDownloadStrategy}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Strategy PDF
              </Button>
            )}
          </div>
        </div>
        
        {/* Chat Messages */}
        <div className="h-80 sm:h-96 md:h-[28rem] overflow-y-auto p-4 md:p-6 space-y-4">
          {messages.map((message, index) => (
            <div key={index} className={`flex items-start chat-message ${message.isUser ? 'justify-end' : ''}`}>
              {!message.isUser && (
                <div className="w-8 h-8 bg-wasper-gold rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                  <Brain className="text-white w-3 h-3" />
                </div>
              )}
              <div className={`rounded-lg p-3 md:p-4 max-w-[85%] sm:max-w-sm md:max-w-2xl lg:max-w-3xl ${
                message.isUser 
                  ? 'bg-wasper-gold text-wasper-dark ml-2 md:ml-8' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {!message.isUser && (
                  <div className="text-sm font-medium text-wasper-gold mb-2">
                    {message.persona 
                      ? `${message.persona.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')} via Wasper AI`
                      : 'Wasper AI'
                    }
                  </div>
                )}
                <p dangerouslySetInnerHTML={{ __html: message.content }} />
              </div>
              {message.isUser && (
                <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center ml-3 flex-shrink-0">
                  <span className="text-gray-600 text-xs font-medium">U</span>
                </div>
              )}
            </div>
          ))}
          
          {isLoading && (
            <div className="flex items-start chat-message">
              <div className="w-8 h-8 bg-wasper-gold rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                <Brain className="text-white w-3 h-3 animate-pulse" />
              </div>
              <div className="bg-gray-100 rounded-lg p-4">
                <div className="flex items-center space-x-2">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-wasper-gold rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-wasper-gold rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                    <div className="w-2 h-2 bg-wasper-gold rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                  </div>
                  <p className="text-gray-600">
                    {selectedPersona ? `${selectedPersona.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')} is thinking...` : 'Wasper AI is thinking...'}
                  </p>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
        
        {/* Chat Input */}
        <div className="border-t border-gray-200 p-3 md:p-4">
          <div className="flex space-x-2 md:space-x-3">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Ask about marketing strategies, branding, content creation..."
              disabled={isLoading}
              className="flex-1"
            />
            <Button
              onClick={() => handleSendMessage()}
              disabled={isLoading || !inputValue.trim()}
              className="bg-wasper-gold hover:bg-yellow-500 active:bg-yellow-600 text-wasper-dark transition-all duration-200 active:scale-95"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="flex flex-wrap gap-1 md:gap-2 mt-3">
            {suggestions.map((suggestion, index) => (
              <Button
                key={index}
                onClick={() => handleSendMessage(suggestion)}
                variant="ghost"
                size="sm"
                className="bg-gray-100 hover:bg-gray-200 active:bg-gray-300 text-gray-700 text-xs md:text-sm h-auto py-1.5 md:py-2 px-2 md:px-3 rounded-full flex-shrink-0 transition-all duration-200 active:scale-95"
                disabled={isLoading}
              >
                "{suggestion}"
              </Button>
            ))}
          </div>
        </div>
      </div>
      
      {/* Persona Selection */}
      {showPersonaRecommendation && !selectedPersona && (
        <div className="mt-6 p-4 bg-wasper-light rounded-lg border border-wasper-gold">
          <h4 className="font-semibold text-wasper-dark mb-2">💡 Get Expert Advice</h4>
          <p className="text-sm text-gray-600 mb-3">
            For more specialized insights, choose a marketing expert below who matches your needs:
          </p>
        </div>
      )}
      <PersonaSelector onPersonaSelect={handlePersonaSelect} selectedPersona={selectedPersona} />
    </div>
  );
}
