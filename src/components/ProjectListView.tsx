import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Clock, 
  Users, 
  Shield, 
  ArrowRight, 
  Calendar, 
  Layers, 
  CheckCircle2, 
  AlertCircle,
  Trash2,
  FolderOpen
} from 'lucide-react';
import { Room } from '../types';
import { calculateDDay, formatKoreanDateTime } from '../utils/date';

interface ProjectListViewProps {
  rooms: Room[];
  currentClientId: string;
  onSelectRoom: (roomId: string) => void;
  onOpenCreateModal: () => void;
  onDeleteRoom: (roomId: string) => void;
}

export const ProjectListView: React.FC<ProjectListViewProps> = ({
  rooms,
  currentClientId,
  onSelectRoom,
  onOpenCreateModal,
  onDeleteRoom,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'expired'>('all');
  const [confirmDeleteRoomId, setConfirmDeleteRoomId] = useState<string | null>(null);

  const filteredRooms = rooms.filter((room) => {
    // Search query filter
    const matchesSearch = 
      room.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (room.description && room.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
      room.hostName.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    // Status filter
    const dday = calculateDDay(room.deadline);
    if (statusFilter === 'active' && dday.isExpired) return false;
    if (statusFilter === 'expired' && !dday.isExpired) return false;

    return true;
  });

  // Calculate quick stats
  const activeCount = rooms.filter((r) => !calculateDDay(r.deadline).isExpired).length;
  const expiredCount = rooms.length - activeCount;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            과제 방 관리 (My Projects)
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-1">
            참여 중인 모든 학교 조별과제 스페이스를 한눈에 관리하고 바로 이동하세요.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar (Matching Image 11) */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs">
        {/* Status Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100/90 rounded-xl w-full sm:w-auto">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              statusFilter === 'all'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            전체 ({rooms.length})
          </button>
          <button
            onClick={() => setStatusFilter('active')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              statusFilter === 'active'
                ? 'bg-white text-teal-900 shadow-2xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            진행중 ({activeCount})
          </button>
          <button
            onClick={() => setStatusFilter('expired')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              statusFilter === 'expired'
                ? 'bg-white text-rose-900 shadow-2xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            마감됨 ({expiredCount})
          </button>
        </div>

        {/* Search input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="과제명, 조장 검색..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600"
          />
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Create New Project Action Card */}
        <div
          onClick={onOpenCreateModal}
          className="border-2 border-dashed border-slate-300 hover:border-teal-600 bg-slate-50/50 hover:bg-teal-50/30 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all group min-h-[260px]"
        >
          <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 group-hover:border-teal-300 group-hover:scale-110 flex items-center justify-center text-teal-800 shadow-xs transition-all mb-3">
            <Plus className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-800 group-hover:text-teal-950 text-sm">
            새 과제 방 만들기
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-[200px]">
            새로운 조별과제 공간을 개설하고 팀원들을 초대하세요
          </p>
        </div>

        {/* Project Cards */}
        {filteredRooms.map((room) => {
          const dday = calculateDDay(room.deadline);
          const isHost = room.hostClientId === currentClientId;
          const totalFiles = (room.categories.meeting.versions.length > 0 ? 1 : 0) +
                             (room.categories.research.versions.length > 0 ? 1 : 0) +
                             (room.categories.report.versions.length > 0 ? 1 : 0);

          return (
            <div
              key={room.id}
              className="bg-white rounded-2xl border border-slate-200/90 hover:border-teal-600/50 shadow-xs hover:shadow-md transition-all p-6 flex flex-col justify-between"
            >
              <div>
                {/* Badges */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      dday.isExpired
                        ? 'bg-slate-100 text-slate-500'
                        : dday.daysRemaining <= 3
                        ? 'bg-rose-100 text-rose-800 font-extrabold'
                        : 'bg-teal-100 text-teal-900'
                    }`}
                  >
                    {dday.isExpired ? '마감됨' : dday.formattedBadge}
                  </span>

                  <div className="flex items-center gap-1">
                    {isHost ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                        <Shield className="w-3 h-3 text-amber-600" />
                        HOST
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                        MEMBER
                      </span>
                    )}

                    {isHost && (
                      confirmDeleteRoomId === room.id ? (
                        <div 
                          className="flex items-center gap-1 bg-rose-50 border border-rose-200 rounded-md p-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span className="text-[10px] font-bold text-rose-700">삭제?</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteRoom(room.id);
                              setConfirmDeleteRoomId(null);
                            }}
                            className="px-1.5 py-0.5 bg-rose-600 hover:bg-rose-700 text-white rounded text-[10px] font-bold"
                          >
                            확인
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmDeleteRoomId(null);
                            }}
                            className="px-1.5 py-0.5 bg-white border border-slate-200 text-slate-700 rounded text-[10px]"
                          >
                            취소
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmDeleteRoomId(room.id);
                          }}
                          title="과제 방 삭제"
                          className="p-1 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )
                    )}
                  </div>
                </div>

                {/* Title and Description */}
                <h3
                  onClick={() => onSelectRoom(room.id)}
                  className="text-base font-bold text-slate-900 leading-snug line-clamp-1 cursor-pointer hover:text-teal-700 transition-colors"
                  title={`${room.title} 과제 방 입장`}
                >
                  {room.title}
                </h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed min-h-[32px]">
                  {room.description || '학교 조별과제 파일 아카이빙 및 버전 관리 스페이스'}
                </p>

                {/* Category mini statuses */}
                <div className="grid grid-cols-3 gap-1.5 my-4 pt-3 border-t border-slate-100 text-[11px]">
                  <div className="bg-slate-50 rounded-lg p-2 text-center">
                    <span className="block text-slate-400 text-[10px]">회의록</span>
                    <span className="font-bold text-slate-800">
                      {room.categories.meeting.versions.length > 0
                        ? room.categories.meeting.versions[0].versionLabel
                        : '-'}
                    </span>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-2 text-center">
                    <span className="block text-slate-400 text-[10px]">자료조사</span>
                    <span className="font-bold text-slate-800">
                      {room.categories.research.versions.length > 0
                        ? room.categories.research.versions[0].versionLabel
                        : '-'}
                    </span>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-2 text-center">
                    <span className="block text-slate-400 text-[10px]">보고서</span>
                    <span className="font-bold text-slate-800">
                      {room.categories.report.versions.length > 0
                        ? room.categories.report.versions[0].versionLabel
                        : '-'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom Row */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                {/* Team Members */}
                <div className="flex items-center gap-1.5">
                  <div className="flex -space-x-1.5">
                    {room.members.slice(0, 3).map((m, idx) => (
                      <div
                        key={idx}
                        className="w-6 h-6 rounded-full bg-teal-800 text-white font-bold text-[9px] flex items-center justify-center border-2 border-white ring-1 ring-slate-100"
                        title={m.name}
                      >
                        {m.name.slice(0, 1)}
                      </div>
                    ))}
                  </div>
                  <span className="text-[11px] text-slate-500 font-medium">
                    {room.members.length}명
                  </span>
                </div>

                {/* Enter Button */}
                <button
                  onClick={() => onSelectRoom(room.id)}
                  className="px-3.5 py-1.5 bg-slate-900 hover:bg-teal-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-2xs"
                >
                  <span>입장</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
