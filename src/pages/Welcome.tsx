
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, MessageSquare, Palette, Save, ArrowRight, Sparkles, Bot, Shield } from 'lucide-react';
import Header from '../components/Header';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';

const Welcome = () => {
  const { theme, setTheme } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Redirect logged-in users to chat
  useEffect(() => {
    if (user) {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const features = [
    {
      icon: MessageSquare,
      title: 'Multimodal AI',
      description: 'Chat with text, images, and files seamlessly'
    },
    {
      icon: Save,
      title: 'Save & Resume',
      description: 'Never lose your conversation context (with account)'
    },
    {
      icon: Palette,
      title: 'Dynamic Themes',
      description: 'Switch between light, dark, and neon modes'
    },
    {
      icon: Bot,
      title: 'Advanced AI',
      description: 'Powered by cutting-edge language models'
    },
    {
      icon: Shield,
      title: 'Secure & Private',
      description: 'Your conversations are protected and encrypted'
    },
    {
      icon: Sparkles,
      title: 'Smart Assistant',
      description: 'Get help with coding, writing, and creative tasks'
    }
  ];

  const handleGetStarted = () => {
    navigate('/');
  };

  // Don't render if user is logged in (will redirect)
  if (user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5">
      <Header
        isSidebarOpen={false}
        toggleSidebar={() => {}}
        theme={theme}
        setTheme={setTheme}
        hideHamburger={true}
      />
      
      <main className="pt-20">
        {/* Hero Section */}
        <section className="relative overflow-hidden py-20 px-4">
          <div className="max-w-6xl mx-auto text-center">
            {/* Animated Logo */}
            <div className="relative mb-8">
              <div className="w-32 h-32 mx-auto rounded-3xl bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 p-2 animate-pulse">
                <div className="w-full h-full rounded-2xl bg-background flex items-center justify-center">
                  <Zap className="w-16 h-16 text-cyan-400" />
                </div>
              </div>
              
              {/* Glow effect */}
              <div className="absolute inset-0 w-32 h-32 mx-auto rounded-3xl bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 blur-2xl opacity-30 animate-pulse"></div>
            </div>

            {/* Hero Text */}
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 bg-clip-text text-transparent">
                NeonSpark AI
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto">
              Your intelligent companion powered by cutting-edge AI. Experience the future of conversational AI with style.
            </p>

            {/* CTA Button */}
            <div className="flex justify-center mb-16">
              <button
                onClick={handleGetStarted}
                className="inline-flex items-center space-x-2 px-8 py-4 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 rounded-xl text-white font-medium transition-all duration-200 transform hover:scale-105 group"
              >
                <span>Try Without Signing Up</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Powerful Features
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Discover what makes NeonSpark AI the perfect companion for your creative and productive needs.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <div
                  key={feature.title}
                  className="group p-8 rounded-2xl bg-card/50 backdrop-blur-sm border border-border/50 hover:border-border transition-all duration-300 hover:transform hover:scale-105"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="w-16 h-16 mx-auto mb-6 rounded-xl bg-gradient-to-r from-cyan-400/20 to-purple-500/20 flex items-center justify-center group-hover:from-cyan-400/30 group-hover:to-purple-500/30 transition-colors">
                    <feature.icon className="w-8 h-8 text-cyan-400" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3 text-center">{feature.title}</h3>
                  <p className="text-muted-foreground text-center leading-relaxed">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="p-12 rounded-3xl bg-gradient-to-r from-cyan-500/10 via-purple-500/10 to-pink-500/10 border border-border/30">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Ready to get started?
              </h2>
              <p className="text-xl text-muted-foreground mb-8">
                Try NeonSpark AI now - no signup required! Create an account to save your conversations.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={handleGetStarted}
                  className="inline-flex items-center space-x-2 px-8 py-4 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 rounded-xl text-white font-medium transition-all duration-200 transform hover:scale-105 group"
                >
                  <span>Try Now</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={() => navigate('/login')}
                  className="inline-flex items-center space-x-2 px-8 py-4 bg-card hover:bg-card/80 border border-border rounded-xl font-medium transition-all duration-200 transform hover:scale-105"
                >
                  <span>Sign In</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Welcome;
