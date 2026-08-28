import React from 'react';
import { LayoutGrid, Folder, Users, Layers, Menu, Plus } from 'lucide-react';
import { Room } from '../types';

interface MobileBottomNavProps {
  currentRoom: Room | null;
  activeTab: 'dashboard' | 'files' | 'team' | 'settings' | 'all-rooms';
  onSelectTab: (tab: 'dashboard' | 'files' | 'team' | 'settings' | 'all-rooms') => void;
  onOpenMobileMenu: () => void;
  onOpenCreateRoomModal: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentRoom,
  activeTab,
  onSelectTab,
  onOpenMobileMenu,
  onOpenCreateRoomModal,
}) => {
  return (
    <nav 
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-2 py-1 flex items-center justify-around shadow-lg safe-area-bottom"
      aria-label="모바일 하단 탭 내비게이션"
    >
      {/* Dashboard */}
      <button
        type="button"
        onClick={() => onSelectTab('dashboard')}
        className={`flex flex-col items-center justify-center flex-1 py-1.5 px-1 rounded-xl transition-colors min-h-[48px] ${
          activeTab === 'dashboard'
            ? 'text-teal-800 font-bold'
            : 'text-slate-500 hover:text-slate-800 font-medium'
        }`}
      >
        <div className={`p-1 rounded-lg ${activeTab === 'dashboard' ? 'bg-teal-50 text-teal-800' : ''}`}>
          <LayoutGrid className="w-5 h-5" />
        </div>
        <span className="text-[11px] leading-tight mt-0.5">대시보드</span>
      </button>

      {/* Files */}
      <button
        type="button"
        onClick={() => onSelectTab('files')}
        className={`flex flex-col items-center justify-center flex-1 py-1.5 px-1 rounded-xl transition-colors min-h-[48px] ${
          activeTab === 'files'
            ? 'text-teal-800 font-bold'
            : 'text-slate-500 hover:text-slate-800 font-medium'
        }`}
      >
        <div className={`p-1 rounded-lg ${activeTab === 'files' ? 'bg-teal-50 text-teal-800' : ''}`}>
          <Folder className="w-5 h-5" />
        </div>
        <span className="text-[11px] leading-tight mt-0.5">파일</span>
      </button>

      {/* Center Quick Create Room Action */}
      <button
        type="button"
        onClick={onOpenCreateRoomModal}
        className="flex flex-col items-center justify-center py-1 px-1 rounded-xl text-white transition-transform active:scale-95 -mt-4"
        title="새 과제 방 만들기"
        aria-label="새 과제 방 만들기"
      >
        <div className="w-11 h-11 rounded-full bg-[#065f46] hover:bg-[#044e3d] shadow-md shadow-emerald-950/20 flex items-center justify-center text-white border-2 border-white">
          <Plus className="w-5 h-5 text-emerald-100" />
        </div>
        <span className="text-[10px] font-bold text-teal-900 mt-0.5">새 과제</span>
      </button>

      {/* Team */}
      <button
        type="button"
        onClick={() => onSelectTab('team')}
        className={`flex flex-col items-center justify-center flex-1 py-1.5 px-1 rounded-xl transition-colors min-h-[48px] relative ${
          activeTab === 'team'
            ? 'text-teal-800 font-bold'
            : 'text-slate-500 hover:text-slate-800 font-medium'
        }`}
      >
        <div className={`p-1 rounded-lg relative ${activeTab === 'team' ? 'bg-teal-50 text-teal-800' : ''}`}>
          <Users className="w-5 h-5" />
          {currentRoom && currentRoom.members.length > 0 && (
            <span className="absolute -top-1 -right-1.5 bg-teal-700 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center">
              {currentRoom.members.length}
            </span>
          )}
        </div>
        <span className="text-[11px] leading-tight mt-0.5">팀원</span>
      </button>

      {/* More / Menu Drawer */}
      <button
        type="button"
        onClick={onOpenMobileMenu}
        className="flex flex-col items-center justify-center flex-1 py-1.5 px-1 rounded-xl text-slate-500 hover:text-slate-800 font-medium transition-colors min-h-[48px]"
      >
        <div className="p-1 rounded-lg">
          <Menu className="w-5 h-5" />
        </div>
        <span className="text-[11px] leading-tight mt-0.5">메뉴</span>
      </button>
    </nav>
  );
};
