
import React from 'react';

interface SystemStatusProps {
  onStatusChange?: (isHealthy: boolean) => void;
}

const SystemStatus = ({ onStatusChange }: SystemStatusProps) => {
  return (
    <div className="flex items-center space-x-2 text-sm">
      <div className="w-2 h-2 rounded-full bg-green-400"></div>
      <span className="text-green-400">
        Frontend Ready
      </span>
    </div>
  );
};

export default SystemStatus;
