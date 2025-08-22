
import React, { useState, useEffect } from 'react';
import { MessageSquare, Lightbulb, Code, FileText, Image, Sparkles, Send } from 'lucide-react';

interface SmartSuggestionsProps {
  onSuggestionClick: (suggestion: string) => void;
  lastResponse?: string;
  hasMessages?: boolean;
  disabled?: boolean;
}

const SmartSuggestions = ({ onSuggestionClick, lastResponse, hasMessages = false, disabled = false }: SmartSuggestionsProps) => {
  const [suggestions, setSuggestions] = useState<Array<{text: string, icon: any}>>([]);
  const [loadingSuggestion, setLoadingSuggestion] = useState<string | null>(null);

  const welcomeSuggestions = [
    { text: "Explain quantum computing in simple terms", icon: Lightbulb },
    { text: "Help me write a Python function", icon: Code },
    { text: "Analyze this image for me", icon: Image },
    { text: "Create a business plan outline", icon: FileText },
    { text: "Generate creative writing ideas", icon: Sparkles },
    { text: "Debug my code", icon: Code }
  ];

  const getContextualSuggestions = (response: string) => {
    const suggestions = [];
    
    if (response.toLowerCase().includes('code') || response.toLowerCase().includes('function')) {
      suggestions.push(
        { text: "Explain this code step by step", icon: Code },
        { text: "Optimize this code for performance", icon: Code },
        { text: "Add error handling to this code", icon: Code }
      );
    }
    
    if (response.toLowerCase().includes('data') || response.toLowerCase().includes('analysis')) {
      suggestions.push(
        { text: "Create a visualization for this data", icon: FileText },
        { text: "Export this analysis to Excel", icon: FileText }
      );
    }
    
    if (response.toLowerCase().includes('image') || response.toLowerCase().includes('photo')) {
      suggestions.push(
        { text: "Analyze another image", icon: Image },
        { text: "Extract text from this image", icon: Image }
      );
    }
    
    // Always add these general follow-ups
    suggestions.push(
      { text: "Can you elaborate on this?", icon: MessageSquare },
      { text: "Give me a different perspective", icon: Lightbulb },
      { text: "Summarize the key points", icon: Sparkles }
    );
    
    return suggestions.slice(0, 6); // Limit to 6 suggestions
  };

  useEffect(() => {
    if (!hasMessages) {
      // Show welcome suggestions
      setSuggestions(welcomeSuggestions.slice(0, 6));
    } else if (lastResponse) {
      // Show contextual suggestions based on last response
      const contextual = getContextualSuggestions(lastResponse);
      setSuggestions(contextual);
    }
  }, [lastResponse, hasMessages]);

  const handleSuggestionClick = async (suggestion: string) => {
    if (disabled || loadingSuggestion) return;
    
    setLoadingSuggestion(suggestion);
    
    // Add a small delay to show the loading state
    setTimeout(() => {
      onSuggestionClick(suggestion);
      setLoadingSuggestion(null);
    }, 300);
  };

  if (suggestions.length === 0) return null;

  return (
    <div className="w-full max-w-4xl mx-auto px-4 mb-6">
      <div className={`${!hasMessages ? 'text-center' : ''}`}>
        {!hasMessages && (
          <div className="mb-4">
            <h3 className="text-lg font-semibold mb-2 text-foreground">Try asking about:</h3>
          </div>
        )}
        
        <div className={`grid gap-3 ${!hasMessages ? 'md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
          {suggestions.map((suggestion, index) => {
            const IconComponent = suggestion.icon;
            const isLoading = loadingSuggestion === suggestion.text;
            const isDisabled = disabled || loadingSuggestion !== null;
            
            return (
              <button
                key={index}
                onClick={() => handleSuggestionClick(suggestion.text)}
                disabled={isDisabled}
                className={`group flex items-center justify-between space-x-3 p-4 bg-card/50 hover:bg-card border border-border/50 hover:border-border rounded-lg transition-all duration-200 text-left hover:transform hover:scale-[1.02] ${
                  isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                } ${isLoading ? 'ring-2 ring-cyan-400/50' : ''}`}
              >
                <div className="flex items-center space-x-3 flex-1 min-w-0">
                  <div className={`flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-to-r from-cyan-400/20 to-purple-500/20 flex items-center justify-center group-hover:from-cyan-400/30 group-hover:to-purple-500/30 transition-colors ${
                    isLoading ? 'animate-pulse' : ''
                  }`}>
                    <IconComponent className="w-4 h-4 text-cyan-400" />
                  </div>
                  <span className={`text-sm font-medium text-foreground group-hover:text-cyan-400 transition-colors flex-1 truncate ${
                    isLoading ? 'text-cyan-400' : ''
                  }`}>
                    {suggestion.text}
                  </span>
                </div>
                
                <div className={`flex-shrink-0 w-6 h-6 rounded-full bg-gradient-to-r from-cyan-400/20 to-purple-500/20 flex items-center justify-center group-hover:from-cyan-400/30 group-hover:to-purple-500/30 transition-all duration-200 ${
                  isLoading ? 'animate-spin bg-gradient-to-r from-cyan-400 to-purple-500' : 'group-hover:scale-110'
                }`}>
                  <Send className={`w-3 h-3 ${isLoading ? 'text-white' : 'text-cyan-400 group-hover:text-cyan-300'}`} />
                </div>
              </button>
            );
          })}
        </div>
        
        {!hasMessages && (
          <div className="mt-6 text-sm text-muted-foreground">
            Click any suggestion to start chatting instantly!
          </div>
        )}
      </div>
    </div>
  );
};

export default SmartSuggestions;
