
import React, { useState, useEffect, useRef } from 'react';
import { X, AlertCircle } from 'lucide-react';
import serverManager from '../utils/serverManager';

const ServerStatusDialog = () => {
  const [serverStatus, setServerStatus] = useState<string>('connecting');
  const [showDialog, setShowDialog] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleStatusChange = (status: string) => {
      setServerStatus(status);
      
      // Show dialog only when there's an error
      if (status === 'error') {
        setShowDialog(true);
      } else {
        setShowDialog(false);
      }
    };

    serverManager.addStatusListener(handleStatusChange);

    return () => {
      serverManager.removeStatusListener(handleStatusChange);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dialogRef.current && !dialogRef.current.contains(event.target as Node)) {
        setShowDialog(false);
      }
    };

    if (showDialog) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDialog]);

  const handleDismiss = () => {
    setShowDialog(false);
  };

  if (!showDialog) return null;

  return (
    <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-[9999]">
      <div 
        ref={dialogRef}
        className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 max-w-md mx-auto shadow-lg backdrop-blur-sm"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <AlertCircle className="w-5 h-5 text-red-400" />
            <div>
              <p className="text-sm font-medium text-red-400">
                Server is not available, sorry for the inconvenience.
              </p>
              <p className="text-xs text-red-300 mt-1">
                Try again later
              </p>
            </div>
          </div>
          <button
            onClick={handleDismiss}
            className="p-1 rounded-lg hover:bg-red-500/20 transition-colors"
          >
            <X className="w-4 h-4 text-red-400" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ServerStatusDialog;
