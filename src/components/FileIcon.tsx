import React from 'react';
import { 
  FileText, 
  FileSpreadsheet, 
  Presentation, 
  FileArchive, 
  FileCheck, 
  File, 
  FileCode, 
  Image as ImageIcon 
} from 'lucide-react';

interface FileIconProps {
  fileName: string;
  className?: string;
  size?: number;
}

export const FileIcon: React.FC<FileIconProps> = ({ fileName, className = '', size = 20 }) => {
  const ext = fileName.slice((fileName.lastIndexOf('.') - 1 >>> 0) + 2).toLowerCase();

  if (ext === 'docx' || ext === 'doc' || ext === 'hwp' || ext === 'hwpx' || ext === 'txt') {
    return (
      <div className={`flex items-center justify-center rounded-lg bg-blue-50 text-blue-600 ${className}`}>
        <FileText size={size} />
      </div>
    );
  }

  if (ext === 'pptx' || ext === 'ppt') {
    return (
      <div className={`flex items-center justify-center rounded-lg bg-amber-50 text-orange-600 ${className}`}>
        <Presentation size={size} />
      </div>
    );
  }

  if (ext === 'xlsx' || ext === 'xls' || ext === 'csv') {
    return (
      <div className={`flex items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 ${className}`}>
        <FileSpreadsheet size={size} />
      </div>
    );
  }

  if (ext === 'pdf') {
    return (
      <div className={`flex items-center justify-center rounded-lg bg-rose-50 text-rose-600 ${className}`}>
        <FileCheck size={size} />
      </div>
    );
  }

  if (ext === 'zip' || ext === 'rar' || ext === '7z' || ext === 'tar') {
    return (
      <div className={`flex items-center justify-center rounded-lg bg-amber-50 text-amber-600 ${className}`}>
        <FileArchive size={size} />
      </div>
    );
  }

  if (ext === 'jpg' || ext === 'jpeg' || ext === 'png' || ext === 'gif' || ext === 'svg' || ext === 'webp') {
    return (
      <div className={`flex items-center justify-center rounded-lg bg-purple-50 text-purple-600 ${className}`}>
        <ImageIcon size={size} />
      </div>
    );
  }

  return (
    <div className={`flex items-center justify-center rounded-lg bg-slate-100 text-slate-600 ${className}`}>
      <File size={size} />
    </div>
  );
};
