
import React from 'react';
import { ImageIcon } from 'lucide-react';

interface ImageUploadProps {
  onImageAnalyzed: (analysis: any) => void;
  disabled?: boolean;
}

const ImageUpload = ({ onImageAnalyzed, disabled = false }: ImageUploadProps) => {
  return (
    <div className="p-4 border-2 border-dashed border-border/50 rounded-lg text-center">
      <ImageIcon className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
      <p className="text-sm text-muted-foreground">
        Image upload not available in this version
      </p>
    </div>
  );
};

export default ImageUpload;
