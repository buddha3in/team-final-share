import React from 'react';
import { 
  LayoutGrid, 
  Folder, 
  Users, 
  Settings, 
  HelpCircle, 
  Plus, 
  Layers,
  X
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
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentRoom,
  activeTab,
  onSelectTab,
  onOpenCreateRoomModal,
  onOpenHelpModal,
  isOpenMobile = false,
  onCloseMobile,
}) => {
  const dday = currentRoom ? calculateDDay(currentRoom.deadline) : null;

  const handleItemClick = (action: () => void) => {
    action();
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full p-4 select-none">
      {/* Top Section */}
      <div className="flex flex-col gap-5">
        {/* Brand & Project Info */}
        <div className="flex items-center justify-between px-1 pt-1">
          <div 
            className="flex items-center gap-3 cursor-pointer min-w-0 flex-1" 
            onClick={() => handleItemClick(() => onSelectTab('all-rooms'))}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-800 to-emerald-950 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-teal-900/10 shrink-0">
              {currentRoom ? (
                <span className="tracking-tight uppercase">
                  {currentRoom.title.slice(0, 2)}
                </span>
              ) : (
                <Layers className="w-5 h-5 text-teal-300" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="font-bold text-slate-900 text-sm truncate leading-tight">
                {currentRoom ? currentRoom.title : 'TeamFinalShare'}
              </h1>
              <p className="text-xs text-slate-500 font-medium truncate mt-0.5">
                {currentRoom ? (
                  dday?.isExpired ? (
                    <span className="text-rose-600 font-semibold">과제 마감됨</span>
                  ) : (
                    <span className="text-teal-700 font-semibold">{dday?.formattedBadge}: {dday?.daysRemaining}일 남음</span>
                  )
                ) : (
                  '조별과제 파일 아카이빙'
                )}
              </p>
            </div>
          </div>

          {/* Close button for mobile drawer */}
          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="md:hidden p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200/60 transition-colors ml-2 shrink-0"
              aria-label="메뉴 닫기"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Primary Action Button */}
        <button
          onClick={() => handleItemClick(onOpenCreateRoomModal)}
          className="w-full py-2.5 px-4 bg-[#065f46] hover:bg-[#044e3d] active:scale-[0.98] text-white font-bold text-[14px] leading-[20px] rounded-xl flex items-center justify-center gap-2 shadow-sm shadow-emerald-950/15 transition-all min-h-[44px]"
        >
          <Plus className="w-4 h-4 text-emerald-300" />
          <span>새 과제 방 만들기</span>
        </button>

        {/* Main Nav Items */}
        <nav className="flex flex-col gap-1">
          <button
            onClick={() => handleItemClick(() => onSelectTab('dashboard'))}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all min-h-[42px] ${
              activeTab === 'dashboard'
                ? 'bg-teal-100/90 text-teal-950 shadow-xs font-semibold'
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
            }`}
          >
            <LayoutGrid className={`w-4 h-4 ${activeTab === 'dashboard' ? 'text-teal-800' : 'text-slate-500'}`} />
            <span>대시보드 (Dashboard)</span>
          </button>

          <button
            onClick={() => handleItemClick(() => onSelectTab('files'))}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all min-h-[42px] ${
              activeTab === 'files'
                ? 'bg-teal-100/90 text-teal-950 shadow-xs font-semibold'
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
            }`}
          >
            <Folder className={`w-4 h-4 ${activeTab === 'files' ? 'text-teal-800' : 'text-slate-500'}`} />
            <span>파일 아카이브 (Files)</span>
          </button>

          <button
            onClick={() => handleItemClick(() => onSelectTab('team'))}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all min-h-[42px] ${
              activeTab === 'team'
                ? 'bg-teal-100/90 text-teal-950 shadow-xs font-semibold'
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
            }`}
          >
            <Users className={`w-4 h-4 ${activeTab === 'team' ? 'text-teal-800' : 'text-slate-500'}`} />
            <span>팀원 관리 (Team)</span>
            {currentRoom && (
              <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-slate-200/70 text-slate-700 font-semibold">
                {currentRoom.members.length}명
              </span>
            )}
          </button>

          <button
            onClick={() => handleItemClick(() => onSelectTab('settings'))}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all min-h-[42px] ${
              activeTab === 'settings'
                ? 'bg-teal-100/90 text-teal-950 shadow-xs font-semibold'
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
            }`}
          >
            <Settings className={`w-4 h-4 ${activeTab === 'settings' ? 'text-teal-800' : 'text-slate-500'}`} />
            <span>설정 (Settings)</span>
          </button>

          {/* Divider between Settings and 전체 과제 목록 */}
          <div className="my-1.5 border-t border-slate-200/80"></div>

          <button
            onClick={() => handleItemClick(() => onSelectTab('all-rooms'))}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all min-h-[42px] ${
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
      <div className="flex flex-col gap-1 border-t border-slate-200/80 pt-3 mt-auto">
        <button
          onClick={() => handleItemClick(onOpenHelpModal)}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 rounded-xl font-medium text-sm transition-colors min-h-[42px]"
        >
          <HelpCircle className="w-4 h-4 text-slate-500" />
          <span>사용 안내 (Help)</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden md:flex flex-col w-64 shrink-0 bg-[#f8fafc] border-r border-slate-200/80 h-screen sticky top-0 z-20">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-over Drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Backdrop overlay */}
          <div 
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          {/* Drawer panel */}
          <div className="relative w-4/5 max-w-xs bg-[#f8fafc] h-full shadow-2xl z-10 flex flex-col">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};

