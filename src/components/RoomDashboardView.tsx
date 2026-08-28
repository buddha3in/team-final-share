import React from 'react';
import { 
  Clock, 
  Calendar, 
  Share2, 
  Copy, 
  AlertTriangle, 
  CheckCircle2, 
  Download, 
  History, 
  Folder, 
  Layers, 
  Users,
  Shield,
  FileCheck
} from 'lucide-react';
import { CategoryData, CategoryType, FileVersion, Room } from '../types';
import { calculateDDay, formatKoreanDateTime } from '../utils/date';
import { CategoryCard } from './CategoryCard';
import { RecentUpdateFeed } from './RecentUpdateFeed';
import { FileIcon } from './FileIcon';

interface RoomDashboardViewProps {
  room: Room;
  currentClientId: string;
  activeTab: 'dashboard' | 'files' | 'team' | 'settings' | 'all-rooms';
  onDownloadVersion: (version: FileVersion, categoryTitle: string) => void;
  onOpenUploadModal: (categoryType: CategoryType) => void;
  onOpenHistoryModal: (categoryType: CategoryType) => void;
  onOpenKakaoShareModal: () => void;
  onCopyRoomLink: () => void;
  onOpenSettingsModal: () => void;
  onOpenTeamModal: () => void;
}

export const RoomDashboardView: React.FC<RoomDashboardViewProps> = ({
  room,
  currentClientId,
  activeTab,
  onDownloadVersion,
  onOpenUploadModal,
  onOpenHistoryModal,
  onOpenKakaoShareModal,
  onCopyRoomLink,
  onOpenSettingsModal,
  onOpenTeamModal,
}) => {
  const dday = calculateDDay(room.deadline);
  const isHost = room.hostClientId === currentClientId;

  // Flatten all files for the "Files" tab
  const allFileVersions: { version: FileVersion; categoryTitle: string }[] = [];
  const categoriesList: CategoryData[] = [
    room.categories.meeting,
    room.categories.research,
    room.categories.report,
  ];
  categoriesList.forEach((cat) => {
    cat.versions.forEach((v) => {
      allFileVersions.push({ version: v, categoryTitle: cat.title });
    });
  });
  allFileVersions.sort(
    (a, b) => new Date(b.version.uploadedAt).getTime() - new Date(a.version.uploadedAt).getTime()
  );

  return (
    <div className="p-3.5 sm:p-6 md:p-8 max-w-7xl mx-auto space-y-5 sm:space-y-8">
      {/* Expired Room Alert Banner (Case C) */}
      {dday.isExpired && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 shrink-0 mt-0.5 sm:mt-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold">마감 기한이 종료된 과제 방입니다</p>
              <p className="text-[11px] text-amber-800 mt-0.5 leading-relaxed">
                과제가 마감되어 파일 업로드 및 롤백이 제한되며, 기존 파일 다운로드 및 버전 기록 조회만 가능합니다.
              </p>
            </div>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-amber-200/80 text-amber-900 whitespace-nowrap self-start sm:self-center">
            읽기 전용 모드
          </span>
        </div>
      )}

      {/* Top Project Banner (Matching Image 5) */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 md:p-8 border border-slate-200/90 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span
              className={`text-xs font-black px-3 py-1 rounded-full ${
                dday.isExpired
                  ? 'bg-rose-100 text-rose-800'
                  : dday.daysRemaining <= 3
                  ? 'bg-amber-100 text-amber-900 font-black ring-1 ring-amber-300'
                  : 'bg-teal-100 text-teal-900 font-bold'
              }`}
            >
              {dday.isExpired ? '과제 마감됨' : `${dday.formattedBadge} (${dday.daysRemaining}일 남음)`}
            </span>

            {isHost && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                <Shield className="w-3.5 h-3.5 text-amber-600" />
                방장 (HOST)
              </span>
            )}

            <button
              onClick={onOpenTeamModal}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 px-2.5 py-0.5 rounded-full transition-colors min-h-[28px]"
            >
              <Users className="w-3.5 h-3.5 text-slate-400" />
              <span>조원 {room.members.length}명 참여중</span>
            </button>
          </div>

          <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 tracking-tight break-words">
            {room.title}
          </h1>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed break-words">
            {room.description || '학교 조별과제 파일 아카이빙 & 최신 버전 동기화 스페이스'}
          </p>

          <div className="flex items-center gap-4 text-xs text-slate-400 font-medium pt-0.5">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              마감일: {formatKoreanDateTime(room.deadline)}
            </span>
          </div>
        </div>

        {/* Quick Share Actions */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0 self-stretch lg:self-center">
          <button
            onClick={onCopyRoomLink}
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200/90 text-slate-800 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-xs active:scale-[0.98] min-h-[44px]"
            title="과제 방 초대 링크 복사"
          >
            <Copy className="w-4 h-4 text-slate-600" />
            <span>초대 링크 복사</span>
          </button>

          <button
            onClick={onOpenKakaoShareModal}
            className="px-4 py-2.5 bg-[#FEE500] hover:bg-[#FDD835] text-[#3C1E1E] rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-2xs transition-all active:scale-[0.98] min-h-[44px]"
            title="카카오톡으로 팀원 초대하기"
          >
            <Share2 className="w-4 h-4 text-[#3C1E1E]" />
            <span>카카오톡 공유</span>
          </button>
        </div>
      </div>

      {/* Main View Switcher based on Sidebar Tabs */}
      {activeTab === 'files' ? (
        /* Files Archive Table View */
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/90 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Folder className="w-5 h-5 text-teal-800" />
              <h2 className="text-xl font-bold text-slate-900">
                전체 파일 아카이브 ({allFileVersions.length}개 버전)
              </h2>
            </div>
          </div>

          {allFileVersions.length === 0 ? (
            <div className="p-12 text-center text-slate-400 border border-dashed rounded-2xl">
              업로드된 파일이 없습니다.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3.5 pl-4">카테고리</th>
                    <th className="p-3.5">파일명</th>
                    <th className="p-3.5">버전</th>
                    <th className="p-3.5">업로더</th>
                    <th className="p-3.5">용량</th>
                    <th className="p-3.5">업로드 일시</th>
                    <th className="p-3.5">변경 메모</th>
                    <th className="p-3.5 pr-4 text-right">다운로드</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {allFileVersions.map(({ version, categoryTitle }) => (
                    <tr key={version.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-3.5 pl-4 font-bold text-teal-900">
                        {categoryTitle}
                      </td>
                      <td className="p-3.5 font-bold text-slate-900 flex items-center gap-2">
                        <FileIcon fileName={version.fileName} size={18} />
                        <span className="truncate max-w-[200px]">{version.fileName}</span>
                      </td>
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-semibold">
                          {version.versionLabel}
                        </span>
                      </td>
                      <td className="p-3.5 text-slate-800">{version.uploadedBy}</td>
                      <td className="p-3.5 text-slate-500">{version.fileSizeBytesFormatted}</td>
                      <td className="p-3.5 text-slate-500">{formatKoreanDateTime(version.uploadedAt)}</td>
                      <td className="p-3.5 text-slate-600 max-w-[180px] truncate italic">
                        {version.editNote || '-'}
                      </td>
                      <td className="p-3.5 pr-4 text-right">
                        <button
                          onClick={() => onDownloadVersion(version, categoryTitle)}
                          className="px-3 py-1.5 bg-[#065f46] hover:bg-[#044e3d] text-white rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shadow-2xs"
                        >
                          <Download className="w-3 h-3" />
                          <span>다운로드</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        /* Default: Dashboard 3-Column Core Category Grid + Feed (Matching Image 5) */
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <CategoryCard
              category={room.categories.meeting}
              isExpired={dday.isExpired}
              onDownloadLatest={onDownloadVersion}
              onOpenUploadModal={onOpenUploadModal}
              onOpenHistoryModal={onOpenHistoryModal}
            />

            <CategoryCard
              category={room.categories.research}
              isExpired={dday.isExpired}
              onDownloadLatest={onDownloadVersion}
              onOpenUploadModal={onOpenUploadModal}
              onOpenHistoryModal={onOpenHistoryModal}
            />

            <CategoryCard
              category={room.categories.report}
              isExpired={dday.isExpired}
              onDownloadLatest={onDownloadVersion}
              onOpenUploadModal={onOpenUploadModal}
              onOpenHistoryModal={onOpenHistoryModal}
            />
          </div>

          {/* Activity Feed Section */}
          <RecentUpdateFeed logs={room.activityLogs} />
        </>
      )}
    </div>
  );
};
