
import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare } from 'lucide-react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import ChatMessage from '../components/ChatMessage';
import ChatInput from '../components/ChatInput';
import ThinkingMode from '../components/ThinkingMode';
import SmartSuggestions from '../components/SmartSuggestions';
import WelcomeScreen from '../components/WelcomeScreen';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { useChatSessions, Message } from '../hooks/useChatSessions';
import { sendChatMessage } from '../config/api';
import { useToast } from '@/hooks/use-toast';

interface ExtendedMessage extends Message {
  attachments?: { file: File; preview?: string }[];
}

const Chat = () => {
  const { theme, setTheme } = useTheme();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const { 
    createSession, 
    saveMessage, 
    loadSessionMessages, 
    updateSessionTitleFromFirstMessage,
    currentMessages,
    setCurrentMessages
  } = useChatSessions();
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [thinkingModeEnabled, setThinkingModeEnabled] = useState(false);
  const [thinkingSteps, setThinkingSteps] = useState([]);
  const [lastResponse, setLastResponse] = useState<string>('');
  const [extendedMessages, setExtendedMessages] = useState<ExtendedMessage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sync extended messages with current messages
  useEffect(() => {
    setExtendedMessages(currentMessages.map(msg => ({ ...msg, attachments: undefined })));
  }, [currentMessages]);

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const toggleSidebarExpanded = () => setIsSidebarExpanded(!isSidebarExpanded);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [extendedMessages, isTyping, thinkingSteps]);

  const handleSendMessage = async (content: string, attachments?: { file: File; preview?: string }[]) => {
    // Always show the user message immediately
    const userMessage: ExtendedMessage = {
      id: Date.now().toString(),
      content,
      isUser: true,
      timestamp: new Date(),
      sessionId: currentSessionId || undefined,
    };

    setExtendedMessages(prev => [...prev, userMessage]);
    setIsTyping(true);
    setThinkingSteps([]);

    let sessionId = currentSessionId;

    // Handle session creation for authenticated users
    if (user && !currentSessionId) {
      try {
        sessionId = await createSession();
        setCurrentSessionId(sessionId);
        userMessage.sessionId = sessionId || undefined;
      } catch (error) {
        console.error('Session creation failed:', error);
        // Continue without session
      }
    }

    try {
      // Send message to backend
      const response = await sendChatMessage(
        content, 
        thinkingModeEnabled, 
        sessionId || undefined
      );
      
      // Handle thinking steps if provided
      if (response.thinking_steps) {
        setThinkingSteps(response.thinking_steps);
        await new Promise(resolve => setTimeout(resolve, 2000));
      }

      // Create AI response message
      const aiMessage: ExtendedMessage = {
        id: (Date.now() + 1).toString(),
        content: response.response || 'Response received',
        isUser: false,
        timestamp: new Date(),
        sessionId: sessionId || undefined,
      };
      
      setExtendedMessages(prev => [...prev, aiMessage]);
      setLastResponse(response.response || '');

      // Save messages for authenticated users
      if (user && sessionId) {
        try {
          const messageForStorage = { ...userMessage };
          delete messageForStorage.attachments;
          await saveMessage(sessionId, messageForStorage);
          
          const aiMessageForStorage = { ...aiMessage };
          delete aiMessageForStorage.attachments;
          await saveMessage(sessionId, aiMessageForStorage);
          
          // Update session title if first message
          if (currentMessages.length === 0) {
            await updateSessionTitleFromFirstMessage(sessionId, content);
          }
        } catch (saveError) {
          console.error('Message saving failed:', saveError);
        }
      }
      
    } catch (error) {
      console.error('Error getting AI response:', error);
      
      // Provide error response
      const errorResponse: ExtendedMessage = {
        id: (Date.now() + 1).toString(),
        content: `I apologize, but I encountered an error while processing your request. Please try again.`,
        isUser: false,
        timestamp: new Date(),
        sessionId: sessionId || undefined,
      };
      
      setExtendedMessages(prev => [...prev, errorResponse]);
      
      toast({
        title: "Connection Error",
        description: "Failed to connect to the AI service. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsTyping(false);
      setThinkingSteps([]);
    }
  };

  const handleNewChat = async () => {
    setCurrentMessages([]);
    setExtendedMessages([]);
    setIsTyping(false);
    setCurrentSessionId(null);
    setThinkingSteps([]);
    setLastResponse('');
    
    if (user) {
      try {
        const sessionId = await createSession();
        setCurrentSessionId(sessionId);
      } catch (error) {
        console.error('New chat creation failed:', error);
        // Continue without session
      }
    }
  };

  const handleLoadSession = async (sessionId: string) => {
    try {
      setCurrentSessionId(sessionId);
      await loadSessionMessages(sessionId);
      setIsTyping(false);
      setThinkingSteps([]);
      setLastResponse('');
    } catch (error) {
      console.error('Session loading failed:', error);
      toast({
        title: "Session Load Error",
        description: "Could not load session. Starting a new chat.",
        variant: "destructive"
      });
      handleNewChat();
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    handleSendMessage(suggestion);
  };

  const hasMessages = extendedMessages.length > 0;
  const showWelcome = !user && !hasMessages && !authLoading;

  return (
    <div className="min-h-screen flex w-full bg-gradient-to-br from-background via-background to-accent/5 overflow-hidden">
      <Header
        isSidebarOpen={isSidebarOpen}
        toggleSidebar={toggleSidebar}
        theme={theme}
        setTheme={setTheme}
      />
      
      <Sidebar
        isOpen={isSidebarOpen}
        isExpanded={isSidebarExpanded}
        toggleExpanded={toggleSidebarExpanded}
        onNewChat={handleNewChat}
        onLoadSession={handleLoadSession}
        currentSessionId={currentSessionId}
      />

      <div className={`flex-1 flex flex-col transition-all duration-300 ${
        isSidebarExpanded ? 'lg:ml-80' : 'lg:ml-20'
      }`}>
        <div className="flex-1 pb-32">
          {showWelcome ? (
            <div className="h-[calc(100vh-8rem)] pt-20">
              <WelcomeScreen 
                onStartChat={() => {}} 
                onSuggestionClick={handleSuggestionClick}
              />
            </div>
          ) : (
            <div className="h-[calc(100vh-8rem)] overflow-y-auto pt-20">
              <div className="max-w-4xl mx-auto p-6">
                <ThinkingMode steps={thinkingSteps} isVisible={thinkingModeEnabled && isTyping} />

                {extendedMessages.map((message) => (
                  <ChatMessage key={message.id} message={message} />
                ))}
                
                {isTyping && !thinkingModeEnabled && (
                  <ChatMessage
                    message={{
                      id: 'typing',
                      content: '',
                      isUser: false,
                      timestamp: new Date(),
                    }}
                    isTyping={true}
                  />
                )}

                {!isTyping && hasMessages && lastResponse && (
                  <SmartSuggestions 
                    onSuggestionClick={handleSuggestionClick} 
                    lastResponse={lastResponse}
                    hasMessages={true}
                  />
                )}
                
                <div ref={messagesEndRef} />
              </div>
            </div>
          )}
        </div>
      </div>

      <ChatInput 
        onSendMessage={handleSendMessage}
        disabled={false}
        isSidebarExpanded={isSidebarExpanded}
        thinkingModeEnabled={thinkingModeEnabled}
        onToggleThinkingMode={() => setThinkingModeEnabled(!thinkingModeEnabled)}
        isThinking={isTyping && thinkingModeEnabled}
      />
    </div>
  );
};

export default Chat;
