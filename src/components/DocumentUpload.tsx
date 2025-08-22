
import React from 'react';
import { Upload } from 'lucide-react';

interface DocumentUploadProps {
  onImageAnalyzed: (analysis: any) => void;
  disabled?: boolean;
}

const DocumentUpload = ({ onImageAnalyzed, disabled = false }: DocumentUploadProps) => {
  return (
    <div className="p-4 border-2 border-dashed border-border/50 rounded-lg text-center">
      <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
      <p className="text-sm text-muted-foreground">
        Document upload not available in this version
      </p>
    </div>
  );
};

export default DocumentUpload;
