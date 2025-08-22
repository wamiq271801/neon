
import React, { useEffect, useRef } from 'react';
import { Plus, MessageSquare, Settings, HelpCircle, ChevronLeft, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useChatSessions } from '../hooks/useChatSessions';
import { useAuth } from '../contexts/AuthContext';

interface SidebarProps {
  isOpen: boolean;
  isExpanded: boolean;
  toggleExpanded: () => void;
  onNewChat: () => void;
  onLoadSession?: (sessionId: string) => void;
  currentSessionId?: string | null;
}

const Sidebar = ({ 
  isOpen, 
  isExpanded, 
  toggleExpanded, 
  onNewChat, 
  onLoadSession,
  currentSessionId 
}: SidebarProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { sessions, deleteSession } = useChatSessions();
  const sidebarRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number>(0);
  const touchEndX = useRef<number>(0);

  const handleDeleteSession = async (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteSession(sessionId);
  };

  const handleSessionClick = (sessionId: string) => {
    if (onLoadSession) {
      onLoadSession(sessionId);
    }
  };

  // Handle swipe gestures
  useEffect(() => {
    const handleTouchStart = (e: TouchEvent) => {
      touchStartX.current = e.changedTouches[0].screenX;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      touchEndX.current = e.changedTouches[0].screenX;
      handleSwipeGesture();
    };

    const handleSwipeGesture = () => {
      const swipeDistance = touchStartX.current - touchEndX.current;
      const minSwipeDistance = 50;

      // Swipe left to close sidebar (only on mobile)
      if (swipeDistance > minSwipeDistance && window.innerWidth < 1024) {
        // Close sidebar logic would go here
        // For now, we'll just close the expanded state
        if (isExpanded) {
          toggleExpanded();
        }
      }
    };

    const sidebarElement = sidebarRef.current;
    if (sidebarElement) {
      sidebarElement.addEventListener('touchstart', handleTouchStart);
      sidebarElement.addEventListener('touchend', handleTouchEnd);
    }

    return () => {
      if (sidebarElement) {
        sidebarElement.removeEventListener('touchstart', handleTouchStart);
        sidebarElement.removeEventListener('touchend', handleTouchEnd);
      }
    };
  }, [isExpanded, toggleExpanded]);

  const formatTimestamp = (timestamp: any) => {
    if (!timestamp) return 'Unknown';
    
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${Math.floor(diffInHours)} hours ago`;
    if (diffInHours < 48) return 'Yesterday';
    return `${Math.floor(diffInHours / 24)} days ago`;
  };

  return (
    <>
      {/* Mobile/Tablet Backdrop with tap-to-close */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden" 
          onClick={() => {
            // Close sidebar on backdrop click
            if (window.innerWidth < 1024) {
              // This would typically call a close function passed as prop
              console.log('Backdrop clicked - should close sidebar');
            }
          }}
        />
      )}
      
      {/* Sidebar */}
      <div 
        ref={sidebarRef}
        className={`
          fixed top-16 left-0 h-[calc(100vh-4rem)] z-40 bg-background/95 backdrop-blur-lg border-r border-border/50 transition-all duration-300
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
          ${isExpanded ? 'w-80' : 'w-20'}
        `}
      >
        <div className="flex flex-col h-full overflow-hidden">
          {/* Sidebar Header */}
          <div className="flex items-center justify-between p-4 border-b border-border/50 min-h-[72px]">
            {isExpanded && (
              <h2 className="font-semibold text-foreground">Conversations</h2>
            )}
            <button
              onClick={toggleExpanded}
              className={`p-3 rounded-lg hover:bg-accent/10 transition-colors hidden lg:flex ${!isExpanded ? 'mx-auto' : ''}`}
            >
              <ChevronLeft className={`w-5 h-5 transition-transform ${isExpanded ? '' : 'rotate-180'}`} />
            </button>
          </div>

          {/* New Chat Button */}
          <div className="p-4">
            <button
              onClick={onNewChat}
              className={`flex items-center justify-center w-full p-4 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 hover:from-cyan-500/30 hover:to-purple-500/30 rounded-lg border border-cyan-500/20 transition-all duration-200 group ${!isExpanded ? 'aspect-square' : ''}`}
            >
              <Plus className={`${isExpanded ? 'w-5 h-5' : 'w-6 h-6'} text-cyan-400 group-hover:scale-110 transition-transform`} />
              {isExpanded && (
                <span className="ml-3 font-medium text-cyan-400">New Chat</span>
              )}
            </button>
          </div>

          {/* Chat Sessions */}
          <div className="flex-1 px-4 space-y-2 overflow-hidden">
            <div className="h-full overflow-y-auto scrollbar-hide">
              {user ? (
                sessions.length > 0 ? (
                  sessions.map((session) => (
                    <div
                      key={session.id}
                      onClick={() => handleSessionClick(session.id)}
                      className={`group flex items-center justify-between p-3 rounded-lg hover:bg-accent/10 cursor-pointer transition-all duration-200 mb-2 ${
                        currentSessionId === session.id ? 'bg-accent/20 border border-cyan-500/30' : ''
                      } ${!isExpanded ? 'aspect-square justify-center' : ''}`}
                    >
                      <div className="flex items-center space-x-3 flex-1 min-w-0">
                        <MessageSquare className={`${isExpanded ? 'w-4 h-4' : 'w-5 h-5'} ${
                          currentSessionId === session.id ? 'text-cyan-400' : 'text-muted-foreground'
                        } flex-shrink-0`} />
                        {isExpanded && (
                          <div className="min-w-0 flex-1">
                            <p className={`text-sm font-medium truncate ${
                              currentSessionId === session.id ? 'text-cyan-400' : ''
                            }`}>
                              {session.title}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatTimestamp(session.updatedAt)}
                            </p>
                          </div>
                        )}
                      </div>
                      {isExpanded && (
                        <button 
                          onClick={(e) => handleDeleteSession(session.id, e)}
                          className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-accent/10 transition-all"
                        >
                          <Trash2 className="w-3 h-3 text-muted-foreground hover:text-red-400" />
                        </button>
                      )}
                    </div>
                  ))
                ) : (
                  isExpanded && (
                    <div className="text-center text-muted-foreground text-sm py-8">
                      No conversations yet
                    </div>
                  )
                )
              ) : (
                isExpanded && (
                  <div className="text-center text-muted-foreground text-sm py-8">
                    Sign in to save conversations
                  </div>
                )
              )}
            </div>
          </div>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-border/50 space-y-2">
            <button 
              onClick={() => navigate('/settings')}
              className={`flex items-center w-full p-4 rounded-lg hover:bg-accent/10 transition-colors ${!isExpanded ? 'aspect-square justify-center' : ''}`}
            >
              <Settings className={`${isExpanded ? 'w-4 h-4' : 'w-5 h-5'} text-muted-foreground`} />
              {isExpanded && (
                <span className="ml-3 text-sm">Settings</span>
              )}
            </button>
            <button className={`flex items-center w-full p-4 rounded-lg hover:bg-accent/10 transition-colors ${!isExpanded ? 'aspect-square justify-center' : ''}`}>
              <HelpCircle className={`${isExpanded ? 'w-4 h-4' : 'w-5 h-5'} text-muted-foreground`} />
              {isExpanded && (
                <span className="ml-3 text-sm">Help</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
