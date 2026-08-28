import React from 'react';
import { 
  LayoutGrid, 
  Folder, 
  Users, 
  Settings, 
  HelpCircle, 
  LogOut, 
  Plus, 
  BookOpen, 
  Sparkles,
  Layers
} from 'lucide-react';
import { Room } from '../types';
import { calculateDDay } from '../utils/date';

interface SidebarProps {
  currentRoom: Room | null;
  activeTab: 'dashboard' | 'files' | 'team' | 'settings' | 'all-rooms';
  onSelectTab: (tab: 'dashboard' | 'files' | 'team' | 'settings' | 'all-rooms') => void;
  onOpenCreateRoomModal: () => void;
  onOpenHelpModal: () => void;
  onLeaveRoom: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentRoom,
  activeTab,
  onSelectTab,
  onOpenCreateRoomModal,
  onOpenHelpModal,
  onLeaveRoom,
}) => {
  const dday = currentRoom ? calculateDDay(currentRoom.deadline) : null;

  return (
    <aside className="w-64 shrink-0 bg-[#f8fafc] border-r border-slate-200/80 flex flex-col justify-between h-screen sticky top-0 p-4 select-none z-20">
      {/* Top Section */}
      <div className="flex flex-col gap-6">
        {/* Brand & Project Info */}
        <div className="flex items-center gap-3 px-2 pt-1 cursor-pointer" onClick={() => onSelectTab('all-rooms')}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-800 to-emerald-950 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-teal-900/10">
            {currentRoom ? (
              <span className="tracking-tight uppercase">
                {currentRoom.title.slice(0, 2)}
              </span>
            ) : (
              <Layers className="w-5 h-5 text-teal-300" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="font-bold text-slate-900 text-sm truncate leading-tight flex items-center gap-1.5">
              {currentRoom ? currentRoom.title : 'SyncTeam'}
            </h1>
            <p className="text-xs text-slate-500 font-medium truncate mt-0.5">
              {currentRoom ? (
                dday?.isExpired ? (
                  <span className="text-rose-600 font-semibold">과제 마감됨</span>
                ) : (
                  <span className="text-teal-700 font-semibold">{dday?.formattedBadge}: {dday?.daysRemaining}일 남음</span>
                )
              ) : (
                'Academic Workspace'
              )}
            </p>
          </div>
        </div>

        {/* Primary Action Button */}
        <button
          onClick={onOpenCreateRoomModal}
          className="w-full py-2.5 px-4 bg-[#065f46] hover:bg-[#044e3d] active:scale-[0.98] text-white font-bold text-[16px] leading-[22px] rounded-xl flex items-center justify-center gap-2 shadow-sm shadow-emerald-950/15 transition-all"
        >
          <Plus className="w-4 h-4 text-emerald-300" />
          <span>새 과제 방 만들기</span>
        </button>

        {/* Main Nav Items */}
        <nav className="flex flex-col gap-1">
          <button
            onClick={() => onSelectTab('dashboard')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all ${
              activeTab === 'dashboard'
                ? 'bg-teal-100/90 text-teal-950 shadow-xs font-semibold'
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
            }`}
          >
            <LayoutGrid className={`w-4 h-4 ${activeTab === 'dashboard' ? 'text-teal-800' : 'text-slate-500'}`} />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => onSelectTab('files')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all ${
              activeTab === 'files'
                ? 'bg-teal-100/90 text-teal-950 shadow-xs font-semibold'
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
            }`}
          >
            <Folder className={`w-4 h-4 ${activeTab === 'files' ? 'text-teal-800' : 'text-slate-500'}`} />
            <span>Files</span>
          </button>

          <button
            onClick={() => onSelectTab('team')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all ${
              activeTab === 'team'
                ? 'bg-teal-100/90 text-teal-950 shadow-xs font-semibold'
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
            }`}
          >
            <Users className={`w-4 h-4 ${activeTab === 'team' ? 'text-teal-800' : 'text-slate-500'}`} />
            <span>Team</span>
            {currentRoom && (
              <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-slate-200/70 text-slate-700 font-semibold">
                {currentRoom.members.length}
              </span>
            )}
          </button>

          <button
            onClick={() => onSelectTab('settings')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all ${
              activeTab === 'settings'
                ? 'bg-teal-100/90 text-teal-950 shadow-xs font-semibold'
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
            }`}
          >
            <Settings className={`w-4 h-4 ${activeTab === 'settings' ? 'text-teal-800' : 'text-slate-500'}`} />
            <span>Settings</span>
          </button>

          {/* Divider between Settings and 전체 과제 목록 */}
          <div className="my-1.5 border-t border-slate-200/80"></div>

          <button
            onClick={() => onSelectTab('all-rooms')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all ${
              activeTab === 'all-rooms'
                ? 'bg-teal-100/90 text-teal-950 shadow-xs font-semibold'
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
            }`}
          >
            <Layers className={`w-4 h-4 ${activeTab === 'all-rooms' ? 'text-teal-800' : 'text-slate-500'}`} />
            <span>전체 과제 목록</span>
          </button>
        </nav>
      </div>

      {/* Bottom Section */}
      <div className="flex flex-col gap-1 border-t border-slate-200/80 pt-3">
        <button
          onClick={onOpenHelpModal}
          className="w-full flex items-center gap-3 px-3.5 py-2 text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 rounded-xl font-medium text-sm transition-colors"
        >
          <HelpCircle className="w-4 h-4 text-slate-500" />
          <span>사용 안내 (Help)</span>
        </button>
      </div>
    </aside>
  );
};
