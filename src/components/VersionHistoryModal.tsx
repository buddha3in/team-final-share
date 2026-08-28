import React from 'react';
import { motion } from 'motion/react';
import { 
  X, 
  Download, 
  RotateCcw, 
  CheckCircle2, 
  Clock, 
  FileText, 
  Sparkles,
  User,
  History
} from 'lucide-react';
import { CategoryData, FileVersion } from '../types';
import { formatKoreanDateTime, formatRelativeTime } from '../utils/date';
import { FileIcon } from './FileIcon';

interface VersionHistoryModalProps {
  category: CategoryData;
  isExpired: boolean;
  onClose: () => void;
  onDownload: (version: FileVersion, categoryTitle: string) => void;
  onRollback: (version: FileVersion) => void;
}

export const VersionHistoryModal: React.FC<VersionHistoryModalProps> = ({
  category,
  isExpired,
  onClose,
  onDownload,
  onRollback,
}) => {
  const latestVersion = category.versions.length > 0 ? category.versions[0] : null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden"
      >
        {/* Header (Matching Image 1) */}
        <div className="p-6 pb-4 border-b border-slate-100 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-800 shrink-0">
              <FileIcon fileName={latestVersion?.fileName || 'document.pdf'} size={24} />
            </div>
            <div>
              <span className="inline-block text-[11px] font-semibold text-teal-900 bg-teal-50 px-2.5 py-0.5 rounded-md mb-1.5 border border-teal-100/80">
                {category.title}
              </span>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight break-all">
                {latestVersion?.fileName || `${category.title} 파일`}
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                버전 기록 (Version History) · 총 {category.versions.length}개 이력
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Timeline Body (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {category.versions.length === 0 ? (
            <div className="p-10 text-center text-slate-400">
              <History className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm font-medium">아직 등록된 파일 버전이 없습니다.</p>
            </div>
          ) : (
            <div className="relative pl-8 border-l-2 border-slate-200/90 ml-3 space-y-6 py-2">
              {category.versions.map((v, index) => {
                const isLatest = index === 0;
                const isFirstCreated = index === category.versions.length - 1;

                return (
                  <div key={v.id} className="relative group">
                    {/* Node Dot */}
                    <div
                      className={`absolute -left-[39px] top-6 w-4 h-4 rounded-full border-2 border-white shadow-xs transition-transform group-hover:scale-125 ${
                        isLatest ? 'bg-teal-700 ring-4 ring-teal-100' : 'bg-slate-300'
                      }`}
                    />

                    {/* Version Card */}
                    <div
                      className={`rounded-2xl p-5 border transition-all ${
                        isLatest
                          ? 'border-teal-700 bg-white shadow-sm ring-1 ring-teal-700/20'
                          : 'border-slate-200 bg-white hover:border-slate-300 shadow-2xs'
                      }`}
                    >
                      {/* Top Row: Version label, Date, Download & Rollback Actions */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-base font-bold text-slate-900">
                              {v.versionLabel}
                            </span>
                            {isLatest && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-teal-100 text-teal-900">
                                <span>★</span> 최신 버전 (Latest)
                              </span>
                            )}
                            {isFirstCreated && !isLatest && (
                              <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                                최초 생성
                              </span>
                            )}
                            {v.isRollback && (
                              <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-amber-100 text-amber-900">
                                롤백 복구본
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400 font-medium mt-1 flex items-center gap-1.5">
                            <Clock className="w-3 h-3" />
                            <span>{formatKoreanDateTime(v.uploadedAt)}</span>
                            <span>·</span>
                            <span>{v.fileSizeBytesFormatted}</span>
                          </p>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-2">
                          {isLatest ? (
                            <button
                              onClick={() => onDownload(v, category.title)}
                              className="px-4 py-2 bg-[#065f46] hover:bg-[#044e3d] text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-all active:scale-[0.98]"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>다운로드</span>
                            </button>
                          ) : (
                            <>
                              <button
                                onClick={() => onDownload(v, category.title)}
                                className="p-2 border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl transition-colors"
                                title="이 버전 다운로드"
                              >
                                <Download className="w-4 h-4" />
                              </button>

                              <button
                                onClick={() => onRollback(v)}
                                disabled={isExpired}
                                className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                                  isExpired
                                    ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                                    : 'border-slate-200 bg-white hover:bg-teal-50 hover:border-teal-300 text-slate-800 hover:text-teal-900 shadow-2xs'
                                }`}
                                title={isExpired ? '마감된 과제는 롤백할 수 없습니다' : '이 버전을 새로운 최신본으로 복구'}
                              >
                                <RotateCcw className="w-3.5 h-3.5 text-teal-700" />
                                <span>이 버전으로 복구</span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Edit Note Box (Matching Image 1) */}
                      <div className="bg-slate-50/80 rounded-xl p-3 border border-slate-100 text-xs text-slate-700 my-3">
                        <p className="text-[10px] font-bold text-slate-400 tracking-wider uppercase mb-1">
                          편집 노트 (EDIT NOTE)
                        </p>
                        <p className="italic text-slate-800 leading-relaxed">
                          "{v.editNote || '수정 내역 메모 없음'}"
                        </p>
                      </div>

                      {/* Author Info */}
                      <div className="flex items-center gap-2 pt-1 text-xs text-slate-700">
                        {v.uploaderAvatar ? (
                          <img
                            src={v.uploaderAvatar}
                            alt={v.uploadedBy}
                            className="w-6 h-6 rounded-full object-cover border border-slate-200"
                          />
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 font-bold text-[10px] flex items-center justify-center">
                            {v.uploadedBy.slice(0, 1)}
                          </div>
                        )}
                        <span className="font-semibold text-slate-900">{v.uploadedBy}</span>
                        <span className="text-slate-400 text-[11px]">({formatRelativeTime(v.uploadedAt)})</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-end bg-slate-50/50">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-semibold text-xs transition-colors"
          >
            닫기 (Close)
          </button>
        </div>
      </motion.div>
    </div>
  );
};
