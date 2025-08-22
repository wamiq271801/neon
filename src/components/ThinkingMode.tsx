
import React from 'react';
import { Brain, CheckCircle, Loader2 } from 'lucide-react';

interface ThinkingStep {
  step: number;
  title: string;
  content: string;
  status: 'processing' | 'completed';
}

interface ThinkingModeProps {
  steps: ThinkingStep[];
  isVisible: boolean;
}

const ThinkingMode = ({ steps, isVisible }: ThinkingModeProps) => {
  if (!isVisible || steps.length === 0) return null;

  return (
    <div className="mb-6 bg-gradient-to-r from-purple-500/10 to-cyan-500/10 border border-purple-500/20 rounded-lg p-4">
      <div className="flex items-center space-x-2 mb-4">
        <Brain className="w-5 h-5 text-purple-400" />
        <span className="font-semibold text-purple-400">NeonSpark AI is thinking...</span>
      </div>
      
      <div className="space-y-3">
        {steps.map((step) => (
          <div key={step.step} className="flex items-start space-x-3">
            <div className="flex-shrink-0 mt-1">
              {step.status === 'completed' ? (
                <CheckCircle className="w-4 h-4 text-green-400" />
              ) : (
                <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-foreground">
                  Step {step.step}: {step.title}
                </span>
                {step.status === 'processing' && (
                  <div className="flex space-x-1">
                    <div className="w-1 h-1 bg-cyan-400 rounded-full animate-pulse"></div>
                    <div className="w-1 h-1 bg-purple-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                    <div className="w-1 h-1 bg-pink-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1">{step.content}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ThinkingMode;
