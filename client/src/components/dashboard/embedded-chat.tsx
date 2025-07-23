import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Brain, Send, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { trackEvent } from "@/lib/analytics";

interface Message {
  content: string;
  isUser: boolean;
  persona?: string;
}

interface EmbeddedChatProps {
  selectedPersona?: string;
  businessName?: string;
  onPersonaSelect?: (persona: string) => void;
}

const getPersonaLoadingMessage = (persona?: string) => {
  switch (persona) {
    case 'human-centric-strategy':
      return 'Ethical Marketing Expert is analyzing your trust-building strategy...';
    case 'growth-marketing':
      return 'Digital Marketing Expert is analyzing growth optimization tactics...';
    case 'creative-that-sells':
      return 'Advertising Expert is crafting compelling creative strategies...';
    case 'hustle-brand-voice':
      return 'Social Media Expert is building authentic engagement tactics...';
    case 'hamza-firdous':
      return 'Hamza Firdous is applying creative marketing insights...';
    default:
      return 'Wasper AI Marketing Assistant is thinking...';
  }
};

export default function EmbeddedChat({ selectedPersona, businessName, onPersonaSelect }: EmbeddedChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      content: `Hello! I'm your Wasper AI Marketing Assistant. I can help you with marketing strategies, content creation, competitor analysis, and more. What would you like to work on today for ${businessName || 'your business'}?`,
      isUser: false
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId] = useState(() => `dashboard_${Date.now()}_${Math.random()}`);
  const [conversation, setConversation] = useState<Array<{ message: string; response: string }>>([]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const scrollChatToBottom = () => {
    if (chatContainerRef.current) {
      console.log('Scrolling chat to bottom');
      const container = chatContainerRef.current;
      container.scrollTop = container.scrollHeight;
      console.log(`Scroll set to: ${container.scrollTop} / ${container.scrollHeight}`);
    }
  };

  const scrollToShowUserQuestion = () => {
    if (chatContainerRef.current && messages.length >= 2) {
      // Find the position to show the last user question at the top
      const chatContainer = chatContainerRef.current;
      const messageElements = chatContainer.children;
      
      // Find the last user message (second to last message since AI response is last)
      let lastUserMessageIndex = -1;
      for (let i = messages.length - 1; i >= 0; i--) {
        if (messages[i].isUser) {
          lastUserMessageIndex = i;
          break;
        }
      }
      
      if (lastUserMessageIndex >= 0 && messageElements[lastUserMessageIndex]) {
        // Scroll to position the user's question near the top
        const userMessageElement = messageElements[lastUserMessageIndex] as HTMLElement;
        const offsetTop = userMessageElement.offsetTop;
        
        // Scroll to show the question with a small top margin
        chatContainer.scrollTop = Math.max(0, offsetTop - 20);
      }
    }
  };

  // Scroll to show context when AI finishes responding
  useEffect(() => {
    if (!isLoading && messages.length > 1) {
      // Only scroll after AI response (when loading stops)
      setTimeout(() => scrollToShowUserQuestion(), 500);
    }
  }, [isLoading, messages.length]);

  const handleInputFocus = () => {
    console.log('Input focused - scrolling to bottom');
    setTimeout(() => {
      console.log('Executing scroll to bottom');
      scrollChatToBottom();
    }, 100);
  };

  const handleSendMessage = async () => {
    const messageToSend = inputValue.trim();
    if (!messageToSend || isLoading) return;

    setInputValue("");
    setIsLoading(true);

    // Add user message
    setMessages(prev => [...prev, { content: messageToSend, isUser: true }]);

    try {
      // Track chat message event
      trackEvent('dashboard_chat_message', 'engagement', selectedPersona || 'general');
      
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: messageToSend,
          persona: selectedPersona,
          sessionId,
          context: `Business: ${businessName || 'User business'}`
        })
      });

      const data = await response.json();
      
      if (data.error) {
        toast({
          title: "Error",
          description: data.error,
          variant: "destructive"
        });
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
      trackEvent('dashboard_pdf_download', 'conversion', selectedPersona || 'general');
      
      // For now, create a simple strategy document
      const strategyContent = `
        # Marketing Strategy for ${businessName || 'Your Business'}
        
        ## Conversation Summary
        ${conversation.map((item, index) => `
        **Question ${index + 1}:** ${item.message}
        **AI Response:** ${item.response}
        `).join('\n')}
        
        ## Next Steps
        - Review the recommendations above
        - Implement suggested strategies
        - Monitor performance and adjust as needed
        
        Generated by Wasper AI Marketing Assistant
      `;
      
      const blob = new Blob([strategyContent], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${businessName || 'Business'}_Marketing_Strategy.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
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

  return (
    <div className="h-full flex flex-col">
      {/* Chat Messages */}
      <div ref={chatContainerRef} className="flex-1 overflow-y-auto space-y-2">
        {messages.map((message, index) => (
          <div key={index} className={`flex items-start gap-3 ${message.isUser ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
              message.isUser 
                ? 'bg-gray-300' 
                : 'bg-[#F5C72E]'
            }`}>
              {message.isUser ? (
                <span className="text-xs font-bold text-gray-600">U</span>
              ) : (
                <Brain className="w-4 h-4 text-[#333132]" />
              )}
            </div>
            <div className={`rounded-lg p-3 max-w-[80%] ${
              message.isUser 
                ? 'bg-[#F5C72E] text-[#333132]' 
                : 'bg-white shadow-sm border'
            }`}>
              {message.isUser ? (
                <p className="text-sm">{message.content}</p>
              ) : (
                <div 
                  className="text-sm prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{ __html: message.content }}
                />
              )}
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-[#F5C72E] flex items-center justify-center flex-shrink-0">
              <Brain className="w-4 h-4 text-[#333132] animate-pulse" />
            </div>
            <div className="bg-white rounded-lg p-3 shadow-sm border">
              <div className="flex items-center space-x-2">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-[#F5C72E] rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-[#F5C72E] rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                  <div className="w-2 h-2 bg-[#F5C72E] rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                </div>
                <p className="text-gray-600 text-sm">
                  {getPersonaLoadingMessage(selectedPersona)}
                </p>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>
      
      {/* Chat Input */}
      <div className="pt-1">
        <div>
          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onFocus={handleInputFocus}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                if (inputValue.trim() && !isLoading) {
                  handleSendMessage();
                }
              }
            }}
            placeholder="Ask your marketing question..."
            disabled={isLoading}
            className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-sm"
            rows={4}
          />
          <div className="flex justify-between items-center mt-2">
            {conversation.length > 0 && (
              <Button
                onClick={handleDownloadStrategy}
                variant="outline"
                size="sm"
                className="mr-2"
              >
                <Download className="w-4 h-4 mr-2" />
                Download Strategy
              </Button>
            )}
            <Button
              onClick={handleSendMessage}
              disabled={isLoading || !inputValue.trim()}
              style={{ backgroundColor: '#F5C72E', color: '#333132' }}
              className={conversation.length === 0 ? 'ml-auto' : ''}
            >
              <Send className="w-4 h-4 mr-2" />
              Send Message
            </Button>
          </div>

          <p className="text-xs text-gray-500 text-center mt-2">
            Powered by OpenAI • Chats aren't stored
          </p>
        </div>
      </div>
    </div>
  );
}