
import React, { useState, useRef, useEffect } from 'react';
import { Send, Plus, Mic, Brain, Loader2 } from 'lucide-react';
import FilePreview from './FilePreview';
import { Progress } from './ui/progress';

interface ChatInputProps {
  onSendMessage: (message: string, attachments?: { file: File; preview?: string }[]) => void;
  disabled?: boolean;
  isSidebarExpanded?: boolean;
  thinkingModeEnabled?: boolean;
  onToggleThinkingMode?: () => void;
  isThinking?: boolean;
}

const ChatInput = ({ 
  onSendMessage, 
  disabled = false, 
  isSidebarExpanded = true,
  thinkingModeEnabled = false,
  onToggleThinkingMode,
  isThinking = false
}: ChatInputProps) => {
  const [message, setMessage] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [attachments, setAttachments] = useState<{ file: File; preview?: string }[]>([]);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (disabled || (!message.trim() && attachments.length === 0)) return;

    onSendMessage(message.trim(), attachments);
    setMessage('');
    setAttachments([]);
    setUploadProgress(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const createPreview = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.readAsDataURL(file);
    });
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setUploadProgress(0);
      
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev === null) return 0;
          if (prev >= 100) {
            clearInterval(progressInterval);
            return 100;
          }
          return prev + 20;
        });
      }, 100);

      const preview = file.type.startsWith('image/') ? await createPreview(file) : undefined;
      
      setTimeout(() => {
        setAttachments(prev => [...prev, { file, preview }]);
        setUploadProgress(null);
        clearInterval(progressInterval);
      }, 500);
    }
    event.target.value = '';
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [message]);

  const getPlaceholderText = () => {
    if (isThinking) return "AI is thinking...";
    return "Ask me anything...";
  };

  const hasContent = message.trim() || attachments.length > 0;

  return (
    <div className={`fixed bottom-0 right-0 z-30 transition-all duration-300 ${
      isSidebarExpanded ? 'lg:left-80' : 'lg:left-16'
    } left-0`}>
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.pdf,.doc,.docx,.txt,.csv,.xlsx,.xls,.ppt,.pptx"
        onChange={handleFileSelect}
        className="hidden"
        disabled={disabled}
      />

      <div className="w-full max-w-4xl mx-auto px-6 pb-8 pt-4">
        {/* Attachments Preview */}
        {attachments.length > 0 && (
          <div className="mb-3">
            <div className="flex flex-wrap gap-2">
              {attachments.map((attachment, index) => (
                <FilePreview
                  key={index}
                  file={attachment.file}
                  preview={attachment.preview}
                  onRemove={() => removeAttachment(index)}
                  className="w-16 h-16"
                />
              ))}
            </div>
          </div>
        )}

        {/* Upload Progress */}
        {uploadProgress !== null && (
          <div className="mb-3">
            <div className="flex items-center space-x-2">
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
              <div className="flex-1">
                <Progress value={uploadProgress} className="h-2" />
              </div>
              <span className="text-xs text-muted-foreground">{uploadProgress}%</span>
            </div>
          </div>
        )}

        {/* Main Input Card Container with transparent background and enhanced shadows */}
        <div className={`
          relative rounded-3xl backdrop-blur-md transition-all duration-300
          ${isFocused || hasContent
            ? 'bg-card/80 border-2 border-primary/50 shadow-2xl shadow-primary/20' 
            : 'bg-card/60 border border-border/50 hover:bg-card/70 hover:border-border/70 hover:shadow-xl hover:shadow-black/10'
          }
        `}>
          <form onSubmit={handleSubmit}>
            <div className="flex items-end gap-3 p-4">
              {/* Left Action Buttons */}
              <div className="flex items-center gap-1 pb-1">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2.5 rounded-full transition-all duration-200 hover:bg-accent/80 text-muted-foreground hover:text-foreground hover:shadow-md"
                  title="Attach file"
                  disabled={disabled}
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>

              {/* Text Input Area with enhanced shadow and border focus */}
              <div className="flex-1 min-w-0 relative">
                <div className={`
                  rounded-2xl transition-all duration-200 
                  ${isFocused 
                    ? 'bg-background/90 shadow-inner shadow-primary/10 ring-2 ring-primary/30' 
                    : 'bg-background/60 hover:bg-background/80'
                  }
                `}>
                  <textarea
                    ref={textareaRef}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    placeholder={getPlaceholderText()}
                    disabled={disabled}
                    className="w-full resize-none bg-transparent border-none outline-none text-foreground placeholder-muted-foreground text-base leading-6 min-h-[24px] max-h-[120px] overflow-y-auto py-3 px-4 rounded-2xl"
                    rows={1}
                  />
                </div>
              </div>

              {/* Right Action Buttons */}
              <div className="flex items-center gap-1 pb-1">
                {/* Thinking Mode Indicator - Shown when thinking is active */}
                {thinkingModeEnabled && isThinking && (
                  <div className="flex items-center space-x-1.5 text-xs text-purple-500 bg-purple-50/80 dark:bg-purple-900/30 backdrop-blur-sm px-3 py-2 rounded-full mr-1 shadow-lg">
                    <Brain className="w-3.5 h-3.5" />
                    <span className="font-medium">Thinking...</span>
                  </div>
                )}

                {/* Thinking Mode Toggle */}
                {onToggleThinkingMode && (
                  <button
                    type="button"
                    onClick={onToggleThinkingMode}
                    className={`p-2.5 rounded-full transition-all duration-200 shadow-sm hover:shadow-md ${
                      thinkingModeEnabled 
                        ? 'bg-purple-100/80 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400 hover:bg-purple-200/80 dark:hover:bg-purple-900/60 shadow-purple-200 dark:shadow-purple-900/50' 
                        : 'hover:bg-accent/80 text-muted-foreground hover:text-foreground'
                    }`}
                    title="Toggle thinking mode"
                    disabled={disabled}
                  >
                    <Brain className="w-5 h-5" />
                  </button>
                )}

                {/* Microphone Button */}
                <button
                  type="button"
                  className="p-2.5 rounded-full transition-all duration-200 hover:bg-accent/80 text-muted-foreground hover:text-foreground hover:shadow-md"
                  title="Voice input"
                  disabled={disabled}
                >
                  <Mic className="w-5 h-5" />
                </button>

                {/* Send Button with enhanced shadow */}
                <button
                  type="submit"
                  disabled={!hasContent || disabled}
                  className={`
                    p-2.5 rounded-full transition-all duration-200 ml-1
                    ${hasContent && !disabled
                      ? 'bg-primary hover:bg-primary/90 text-primary-foreground shadow-2xl shadow-primary/30 hover:shadow-primary/40 transform hover:scale-105'
                      : 'bg-muted/60 text-muted-foreground cursor-not-allowed shadow-sm'
                    }
                  `}
                >
                  <Send className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>
          </form>

          {/* Typing indicator with enhanced glow */}
          {disabled && (
            <div className="absolute inset-x-0 bottom-0 h-1 bg-primary/10 rounded-b-3xl overflow-hidden">
              <div className="h-full bg-primary rounded-b-3xl animate-pulse w-1/3 shadow-lg shadow-primary/50" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatInput;
