import React from 'react';
import { 
  FileText, 
  Search, 
  Presentation, 
  Download, 
  History, 
  Upload, 
  Clock, 
  User, 
  Tag, 
  HardDrive,
  FileQuestion
} from 'lucide-react';
import { CategoryData, CategoryType, FileVersion } from '../types';
import { formatRelativeTime } from '../utils/date';
import { FileIcon } from './FileIcon';

interface CategoryCardProps {
  category: CategoryData;
  isExpired: boolean;
  onDownloadLatest: (version: FileVersion, categoryTitle: string) => void;
  onOpenUploadModal: (categoryType: CategoryType) => void;
  onOpenHistoryModal: (categoryType: CategoryType) => void;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
  category,
  isExpired,
  onDownloadLatest,
  onOpenUploadModal,
  onOpenHistoryModal,
}) => {
  const latestVersion = category.versions.length > 0 ? category.versions[0] : null;

  // Icon mapping
  const renderCategoryIcon = () => {
    switch (category.categoryType) {
      case 'meeting':
        return (
          <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-700 shadow-xs">
            <FileText className="w-5 h-5" />
          </div>
        );
      case 'research':
        return (
          <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-700 shadow-xs">
            <Search className="w-5 h-5" />
          </div>
        );
      case 'report':
        return (
          <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-700 shadow-xs">
            <Presentation className="w-5 h-5" />
          </div>
        );
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition-shadow">
      {/* Top Header */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          {renderCategoryIcon()}
          <div>
            <h3 className="font-bold text-slate-900 text-lg tracking-tight">
              {category.title}
            </h3>
            <p className="text-[11px] text-slate-400 font-medium">
              {category.recommendedTypes}
            </p>
          </div>
        </div>

        <div className="h-[1px] bg-slate-100 my-4" />

        {/* Current File Content */}
        {latestVersion ? (
          <div className="space-y-3 min-h-[96px]">
            <div className="flex items-start gap-2.5">
              <FileIcon fileName={latestVersion.fileName} size={22} className="w-9 h-9 shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <p 
                  className="font-bold text-slate-900 text-sm leading-snug break-all line-clamp-2"
                  title={latestVersion.fileName}
                >
                  {latestVersion.fileName}
                </p>
                <div className="flex items-center gap-1.5 mt-1 text-slate-500 text-xs">
                  <span>{latestVersion.fileSizeBytesFormatted}</span>
                  {latestVersion.isRollback && (
                    <span className="text-[10px] bg-amber-100 text-amber-800 font-medium px-1.5 py-0.2 rounded">
                      롤백 복구됨
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Metadata Pills */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-semibold">
                {latestVersion.versionLabel}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-medium">
                <User className="w-3 h-3 text-slate-400" />
                <span className="truncate max-w-[80px]">{latestVersion.uploadedBy}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-xs font-medium">
                <Clock className="w-3 h-3 text-slate-400" />
                <span>{formatRelativeTime(latestVersion.uploadedAt)}</span>
              </span>
            </div>

            {/* Edit Note */}
            {latestVersion.editNote && (
              <p className="text-xs text-slate-500 line-clamp-1 italic bg-slate-50 px-2 py-1 rounded border border-slate-100">
                "{latestVersion.editNote}"
              </p>
            )}
          </div>
        ) : (
          <div className="min-h-[96px] flex flex-col items-center justify-center text-center p-3 rounded-xl border border-dashed border-slate-200 bg-slate-50/50">
            <FileQuestion className="w-6 h-6 text-slate-300 mb-1" />
            <p className="text-xs font-medium text-slate-600">등록된 파일이 없습니다</p>
            <p className="text-[11px] text-slate-400 mt-0.5">새 버전을 업로드해주세요</p>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="mt-6 flex flex-col gap-2">
        {/* Main Download CTA */}
        <button
          onClick={() => latestVersion && onDownloadLatest(latestVersion, category.title)}
          disabled={!latestVersion}
          className={`w-full py-2.5 px-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-xs ${
            latestVersion
              ? 'bg-[#065f46] hover:bg-[#044e3d] text-white active:scale-[0.99]'
              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
          }`}
        >
          <Download className="w-4 h-4" />
          <span>다운로드</span>
        </button>

        {/* Secondary Actions */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onOpenUploadModal(category.categoryType)}
            disabled={isExpired}
            className={`py-2 px-3 rounded-xl font-medium text-xs flex items-center justify-center gap-1.5 transition-colors ${
              isExpired
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-teal-100/80 hover:bg-teal-200 text-teal-950 font-semibold'
            }`}
            title={isExpired ? '마감된 과제는 수정할 수 없습니다' : '새 버전 파일 올리기'}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>새 버전</span>
          </button>

          <button
            onClick={() => onOpenHistoryModal(category.categoryType)}
            className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-medium text-xs flex items-center justify-center gap-1.5 transition-colors"
          >
            <History className="w-3.5 h-3.5 text-slate-500" />
            <span>버전 기록 ({category.versions.length})</span>
          </button>
        </div>
      </div>
    </div>
  );
};
