
import React from 'react';
import { FileText, Image, X } from 'lucide-react';

interface FilePreviewProps {
  file: File;
  preview?: string;
  onRemove?: () => void;
  className?: string;
  showRemove?: boolean;
}

const FilePreview = ({ file, preview, onRemove, className = '', showRemove = true }: FilePreviewProps) => {
  const isImage = file.type.startsWith('image/');
  
  return (
    <div className={`relative bg-muted/20 rounded-lg overflow-hidden border border-border/20 ${className}`}>
      {isImage && preview ? (
        <div className="relative">
          <img 
            src={preview} 
            alt={file.name}
            className="w-full h-full object-cover"
          />
          {showRemove && onRemove && (
            <button
              onClick={onRemove}
              className="absolute top-1 right-1 p-1 bg-black/50 hover:bg-black/70 rounded-full text-white transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      ) : (
        <div className="flex items-center p-3 space-x-2">
          <FileText className="w-5 h-5 text-muted-foreground flex-shrink-0" />
          <span className="text-sm truncate flex-1">{file.name}</span>
          {showRemove && onRemove && (
            <button
              onClick={onRemove}
              className="p-1 hover:bg-muted rounded-full text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default FilePreview;
