
import React from 'react';
import { Zap, MessageSquare, Palette, Save, User, LogIn } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import SmartSuggestions from './SmartSuggestions';

interface WelcomeScreenProps {
  onStartChat: () => void;
  onSuggestionClick: (suggestion: string) => void;
}

const WelcomeScreen = ({ onStartChat, onSuggestionClick }: WelcomeScreenProps) => {
  const navigate = useNavigate();
  
  const features = [
    {
      icon: MessageSquare,
      title: 'AI Chat Interface',
      description: 'Interactive chat interface with simulated responses'
    },
    {
      icon: Save,
      title: 'Save & Resume',
      description: 'Sign up to save your conversation history'
    },
    {
      icon: Palette,
      title: 'Dynamic Themes',
      description: 'Switch between light, dark, and neon modes'
    }
  ];

  return (
    <div className="h-full overflow-y-auto pt-6 pb-32">
      <div className="max-w-2xl mx-auto text-center px-8">
        {/* Animated Logo */}
        <div className="relative mb-8">
          <div className="w-24 h-24 mx-auto rounded-2xl bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 p-1 animate-pulse">
            <div className="w-full h-full rounded-xl bg-background flex items-center justify-center">
              <Zap className="w-12 h-12 text-cyan-400" />
            </div>
          </div>
          
          {/* Glow effect */}
          <div className="absolute inset-0 w-24 h-24 mx-auto rounded-2xl bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 blur-xl opacity-30 animate-pulse"></div>
        </div>

        {/* Welcome Text */}
        <h1 className="text-4xl md:text-6xl font-bold mb-4">
          <span className="bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            NeonSpark AI
          </span>
        </h1>
        
        <p className="text-xl text-muted-foreground mb-8 max-w-lg mx-auto">
          Experience intelligent conversations with our AI chat interface.
        </p>

        {/* Auth Notice */}
        <div className="mb-8 p-4 rounded-lg bg-card/50 border border-border/50">
          <p className="text-sm text-muted-foreground mb-3">
            You're using NeonSpark AI as a guest. Your conversations won't be saved.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate('/login')}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 rounded-lg text-white font-medium transition-all duration-200 text-sm"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In</span>
            </button>
            <button
              onClick={() => navigate('/signup')}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-card hover:bg-card/80 border border-border rounded-lg font-medium transition-all duration-200 text-sm"
            >
              <User className="w-4 h-4" />
              <span>Sign Up</span>
            </button>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="p-6 rounded-xl bg-card/50 backdrop-blur-sm border border-border/50 hover:border-border transition-all duration-200"
            >
              <div className="w-12 h-12 mx-auto mb-4 rounded-lg bg-gradient-to-r from-cyan-400/20 to-purple-500/20 flex items-center justify-center">
                <feature.icon className="w-6 h-6 text-cyan-400" />
              </div>
              <h3 className="font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Smart Suggestions */}
      <div className="px-4">
        <SmartSuggestions onSuggestionClick={onSuggestionClick} hasMessages={false} />
      </div>
    </div>
  );
};

export default WelcomeScreen;
