
import React from 'react';
import { Menu, X, User, Settings, LogOut, Sun, Moon, Zap } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface HeaderProps {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  theme: 'light' | 'dark' | 'neon';
  setTheme: (theme: 'light' | 'dark' | 'neon') => void;
  hideHamburger?: boolean;
}

const Header = ({ isSidebarOpen, toggleSidebar, theme, setTheme, hideHamburger = false }: HeaderProps) => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup';

  const themeIcons = {
    light: Sun,
    dark: Moon,
    neon: Zap
  };

  const getCurrentThemeIcon = () => {
    const Icon = themeIcons[theme];
    return <Icon className="w-4 h-4" />;
  };

  const cycleTheme = () => {
    const themes: ('light' | 'dark' | 'neon')[] = ['light', 'dark', 'neon'];
    const currentIndex = themes.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    setTheme(themes[nextIndex]);
  };

  const handleLogout = async () => {
    try {
      await logout();
      setIsUserMenuOpen(false);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleSignIn = () => {
    navigate('/login');
  };

  const handleSignUp = () => {
    navigate('/signup');
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border/50">
      <div className="flex items-center justify-between h-16 px-4">
        {/* Left side - Menu and Logo */}
        <div className="flex items-center space-x-4">
          {!hideHamburger && (
            <button
              onClick={toggleSidebar}
              className="p-2 rounded-lg hover:bg-accent/10 transition-colors lg:hidden"
            >
              {isSidebarOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          )}
          
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 p-0.5">
                <div className="w-full h-full rounded-lg bg-background flex items-center justify-center">
                  <Zap className="w-4 h-4 text-cyan-400" />
                </div>
              </div>
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 bg-clip-text text-transparent">
                NeonSpark AI
              </h1>
              <p className="text-xs text-muted-foreground hidden sm:block">
                Your Neon-Powered AI Companion
              </p>
            </div>
          </div>
        </div>

        {/* Right side - Theme toggle and User menu */}
        <div className="flex items-center space-x-2">
          <button
            onClick={cycleTheme}
            className="p-2 rounded-lg hover:bg-accent/10 transition-colors"
            title={`Switch to ${theme === 'light' ? 'dark' : theme === 'dark' ? 'neon' : 'light'} theme`}
          >
            {getCurrentThemeIcon()}
          </button>

          {!isAuthPage && (
            <>
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center space-x-2 p-2 rounded-lg hover:bg-accent/10 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-cyan-400 to-purple-500 flex items-center justify-center">
                      {user.photoURL ? (
                        <img src={user.photoURL} alt="Profile" className="w-8 h-8 rounded-full" />
                      ) : (
                        <User className="w-4 h-4 text-white" />
                      )}
                    </div>
                  </button>

                  {isUserMenuOpen && (
                    <div className="absolute right-0 top-12 w-48 bg-background/95 backdrop-blur-lg rounded-lg border border-border/50 shadow-lg py-1">
                      <div className="px-4 py-2 border-b border-border/50">
                        <p className="text-sm font-medium">{user.displayName}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                      <button 
                        onClick={() => {
                          navigate('/settings');
                          setIsUserMenuOpen(false);
                        }}
                        className="flex items-center space-x-2 w-full px-4 py-2 text-sm hover:bg-accent/10 transition-colors"
                      >
                        <Settings className="w-4 h-4" />
                        <span>Settings</span>
                      </button>
                      <hr className="my-1 border-border/50" />
                      <button 
                        onClick={handleLogout}
                        className="flex items-center space-x-2 w-full px-4 py-2 text-sm hover:bg-accent/10 transition-colors text-red-500"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleSignIn}
                    className="px-4 py-2 border border-border/50 rounded-lg hover:bg-accent/10 transition-colors text-sm"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={handleSignUp}
                    className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-purple-500 text-white rounded-lg hover:from-cyan-600 hover:to-purple-600 transition-all text-sm"
                  >
                    Sign Up
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
