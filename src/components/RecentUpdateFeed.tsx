import React from 'react';
import { History, FileUp, RotateCcw, UserPlus, Sparkles } from 'lucide-react';
import { ActivityLog } from '../types';
import { formatRelativeTime } from '../utils/date';

interface RecentUpdateFeedProps {
  logs: ActivityLog[];
}

export const RecentUpdateFeed: React.FC<RecentUpdateFeedProps> = ({ logs }) => {
  return (
    <div className="mt-10">
      <div className="flex items-center gap-2 mb-4">
        <History className="w-5 h-5 text-teal-800" />
        <h3 className="text-lg font-bold text-slate-900 tracking-tight">
          Recent Update Feed
        </h3>
        <span className="text-xs text-slate-400 font-medium ml-1">
          실시간 파일 변경 및 작업 히스토리
        </span>
      </div>

      {logs.length === 0 ? (
        <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 text-sm">
          아직 기록된 활동 로그가 없습니다.
        </div>
      ) : (
        <div className="relative pl-6 border-l-2 border-slate-200/90 ml-3 space-y-4 py-1">
          {logs.map((log, index) => {
            const isFirst = index === 0;

            return (
              <div key={log.id} className="relative group">
                {/* Timeline node */}
                <div 
                  className={`absolute -left-[31px] top-4 w-3.5 h-3.5 rounded-full border-2 border-white shadow-xs transition-transform group-hover:scale-125 ${
                    isFirst ? 'bg-teal-600 ring-4 ring-teal-100' : 'bg-slate-300'
                  }`} 
                />

                {/* Feed Card */}
                <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-2xs hover:shadow-xs transition-shadow">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-bold text-[10px] flex items-center justify-center">
                        {log.actorName.slice(0, 1)}
                      </div>
                      <p className="text-xs text-slate-700">
                        <span className="font-bold text-slate-900">{log.actorName}</span>{' '}
                        {log.type === 'upload' && 'uploaded a new version'}
                        {log.type === 'rollback' && 'restored to previous version'}
                        {log.type === 'create_room' && 'created this workspace'}
                        {log.type === 'join_room' && 'joined the project team'}
                        {log.type === 'edit_deadline' && 'updated project details'}
                      </p>
                    </div>

                    <span className="text-[11px] text-slate-400 whitespace-nowrap">
                      {formatRelativeTime(log.timestamp)}
                    </span>
                  </div>

                  <div className="mt-1 pl-8 text-xs text-slate-600 leading-relaxed">
                    {log.fileName && (
                      <span className="font-semibold text-slate-800 break-all mr-1.5">
                        {log.fileName} {log.versionLabel && `(${log.versionLabel})`}
                      </span>
                    )}
                    {log.note && <span className="text-slate-500">{log.note}</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
