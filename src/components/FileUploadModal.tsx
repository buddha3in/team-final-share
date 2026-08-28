import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  X, 
  Upload, 
  FileUp, 
  RefreshCw, 
  AlertCircle, 
  FileCheck, 
  FileText 
} from 'lucide-react';
import { CategoryType } from '../types';
import { BLOCKED_EXTENSIONS, MAX_FILE_SIZE_BYTES } from '../utils/storage';
import { formatBytes } from '../utils/date';
import { FileIcon } from './FileIcon';

interface FileUploadModalProps {
  categoryType: CategoryType;
  categoryTitle: string;
  allowedExtensions: string[];
  currentNickname: string;
  onClose: () => void;
  onUpload: (data: {
    fileName: string;
    fileSize: number;
    mimeType: string;
    editNote: string;
    fileDataUrl?: string;
  }) => void;
  onError: (msg: string) => void;
}

export const FileUploadModal: React.FC<FileUploadModalProps> = ({
  categoryType,
  categoryTitle,
  allowedExtensions,
  currentNickname,
  onClose,
  onUpload,
  onError,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileDataUrl, setFileDataUrl] = useState<string | undefined>(undefined);
  const [editNote, setEditNote] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleValidateAndSetFile = (file: File) => {
    setErrorMessage(null);

    // 1. File size check (50MB)
    if (file.size > MAX_FILE_SIZE_BYTES) {
      const err = `파일 용량(${formatBytes(file.size)})이 최대 허용 용량(50MB)을 초과했습니다.`;
      setErrorMessage(err);
      onError(err);
      return;
    }

    // 2. Dangerous file extension check
    const lowerName = file.name.toLowerCase();
    for (const ext of BLOCKED_EXTENSIONS) {
      if (lowerName.endsWith(ext)) {
        const err = `보안 정책에 따라 실행 파일(${ext})은 업로드할 수 없습니다.`;
        setErrorMessage(err);
        onError(err);
        return;
      }
    }

    setSelectedFile(file);

    // Read data URL if under 10MB to store persistently in localStorage
    if (file.size <= 10 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setFileDataUrl(e.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    } else {
      setFileDataUrl(undefined);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleValidateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleValidateAndSetFile(e.target.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMessage('업로드할 파일을 선택해주세요.');
      return;
    }

    onUpload({
      fileName: selectedFile.name,
      fileSize: selectedFile.size,
      mimeType: selectedFile.type,
      editNote: editNote.trim() || '파일 최신본 업데이트',
      fileDataUrl,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200"
      >
        {/* Header */}
        <div className="flex items-start justify-between pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-800">
              <FileUp className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                '{categoryTitle}' 새 버전 업로드
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                팀원들과 공유할 최신 파일을 업로드해주세요.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMessage && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* File attachment area */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              파일 첨부 <span className="text-slate-400 font-normal">(최대 50MB)</span>
            </label>

            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileChange}
              className="hidden"
            />

            {!selectedFile ? (
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                  isDragging
                    ? 'border-teal-600 bg-teal-50/50'
                    : 'border-slate-300 hover:border-teal-500 hover:bg-slate-50/60'
                }`}
              >
                <div className="w-10 h-10 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-slate-500 mb-2">
                  <Upload className="w-5 h-5 text-slate-600" />
                </div>
                <p className="text-xs font-bold text-slate-800">
                  클릭하여 파일 선택 또는 여기로 드래그
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  권장 형식: {allowedExtensions.join(', ')} (실행 파일 제외)
                </p>
              </div>
            ) : (
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <FileIcon fileName={selectedFile.name} size={24} className="w-10 h-10 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate" title={selectedFile.name}>
                      {selectedFile.name}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {formatBytes(selectedFile.size)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null);
                    setFileDataUrl(undefined);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Uploader display */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              업로더
            </label>
            <div className="p-3 bg-slate-100/80 rounded-xl border border-slate-200 flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-teal-200/80 text-teal-900 font-bold text-xs flex items-center justify-center">
                {currentNickname.slice(0, 2)}
              </div>
              <span className="text-xs font-semibold text-slate-800">
                {currentNickname}
              </span>
              <span className="text-[11px] text-slate-400 ml-auto">
                (자동 서명)
              </span>
            </div>
          </div>

          {/* Edit note input */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              변경 사항 메모 <span className="text-slate-400 font-normal">(최대 50자)</span>
            </label>
            <input
              type="text"
              maxLength={50}
              value={editNote}
              onChange={(e) => setEditNote(e.target.value)}
              placeholder="예: 3페이지 그래프 데이터 최신본으로 교체함"
              className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 transition-all"
            />
          </div>

          {/* Footer buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold text-xs transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={!selectedFile}
              className={`px-5 py-2.5 rounded-xl font-semibold text-xs flex items-center gap-2 transition-all shadow-xs ${
                selectedFile
                  ? 'bg-[#065f46] hover:bg-[#044e3d] text-white active:scale-[0.98]'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>최신본으로 업데이트하기</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
