import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, X, FolderKanban, Shield, Users, Clock, Check, ChevronRight, Menu, Layers } from 'lucide-react';
import { Room, CategoryData } from '../types';
import { calculateDDay } from '../utils/date';

interface TopNavbarProps {
  currentRoom: Room | null;
  currentNickname: string;
  isHost: boolean;
  onNavigateToProjects: () => void;
  onOpenCreateRoomModal?: () => void;
  onOpenKakaoShareModal?: () => void;
  onCopyRoomLink?: () => void;
  onOpenTeamModal: () => void;
  onOpenMobileMenu?: () => void;
  rooms?: Room[];
  currentClientId?: string;
  registeredRooms?: Record<string, string>;
  onSelectRoom?: (roomId: string) => void;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  showSearchBar?: boolean;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  currentRoom,
  currentNickname,
  isHost,
  onNavigateToProjects,
  onOpenTeamModal,
  onOpenMobileMenu,
  rooms = [],
  currentClientId = '',
  registeredRooms = {},
  onSelectRoom,
  searchQuery = '',
  onSearchChange,
  showSearchBar = true,
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileSearchActive, setIsMobileSearchActive] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Filter rooms that the user created or joined
  const myRooms = useMemo(() => {
    if (!rooms || rooms.length === 0) return [];
    const filtered = rooms.filter((r) => {
      const isRoomHost = currentClientId ? r.hostClientId === currentClientId : false;
      const isRoomMember = currentClientId ? r.members?.some((m) => m.clientId === currentClientId) : false;
      const isRoomRegistered = Boolean(registeredRooms && registeredRooms[r.id]);
      return isRoomHost || isRoomMember || isRoomRegistered;
    });
    return filtered.length > 0 ? filtered : rooms;
  }, [rooms, currentClientId, registeredRooms]);

  // Filter up to 10 matching rooms based on search query
  const searchResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return [];

    return myRooms
      .filter((r) => {
        const matchTitle = r.title.toLowerCase().includes(query);
        const matchDesc = r.description ? r.description.toLowerCase().includes(query) : false;
        const matchHost = r.hostName ? r.hostName.toLowerCase().includes(query) : false;
        const matchMembers = r.members ? r.members.some((m) => m.name.toLowerCase().includes(query)) : false;
        const matchFiles = r.categories
          ? (Object.values(r.categories) as CategoryData[]).some((cat) =>
              cat.versions?.some((v) => v.fileName.toLowerCase().includes(query))
            )
          : false;
        return matchTitle || matchDesc || matchHost || matchMembers || matchFiles;
      })
      .slice(0, 10);
  }, [myRooms, searchQuery]);

  // Handle clicking outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSelectRoom = (roomId: string) => {
    if (onSelectRoom) {
      onSelectRoom(roomId);
    }
    setIsDropdownOpen(false);
    setIsMobileSearchActive(false);
    if (onSearchChange) {
      onSearchChange('');
    }
  };

  return (
    <header className="h-16 border-b border-slate-200/80 bg-white/90 backdrop-blur-md px-3 sm:px-6 flex items-center justify-between sticky top-0 z-30">
      {/* Left section: Hamburger (Mobile) + Breadcrumb & Search */}
      <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0 mr-2">
        {/* Mobile Hamburger Menu button */}
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="md:hidden p-2 -ml-1 text-slate-700 hover:text-teal-900 rounded-xl hover:bg-slate-100 min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors"
            aria-label="전체 메뉴 열기"
          >
            <Menu className="w-6 h-6 text-slate-800" />
          </button>
        )}

        {/* Brand / Room title on mobile */}
        <div className="md:hidden flex items-center gap-2 min-w-0">
          <button
            onClick={onNavigateToProjects}
            className="font-bold text-slate-900 text-sm truncate max-w-[130px] sm:max-w-[200px] text-left"
          >
            {currentRoom ? currentRoom.title : 'TeamFinalShare'}
          </button>
        </div>

        {/* Desktop Breadcrumb button */}
        <button
          onClick={onNavigateToProjects}
          className="hidden md:inline-flex items-center gap-1 text-sm font-semibold text-slate-700 hover:text-teal-800 transition-colors pb-0.5 border-b-2 border-transparent hover:border-teal-700 shrink-0"
        >
          <Layers className="w-4 h-4 text-teal-700" />
          <span>My Projects</span>
        </button>

        {/* Search Bar (Responsive) */}
        {showSearchBar && onSearchChange && (
          <div ref={searchContainerRef} className="relative flex-1 max-w-xs md:max-w-sm ml-auto md:ml-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                setIsDropdownOpen(true);
              }}
              onFocus={() => {
                if (searchQuery.trim()) {
                  setIsDropdownOpen(true);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setIsDropdownOpen(false);
                }
              }}
              placeholder="과제 방 검색..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-8 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 transition-all min-h-[38px]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  setIsDropdownOpen(false);
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200 transition-colors min-h-[28px] min-w-[28px] flex items-center justify-center"
                title="검색어 지우기"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Search Results Dropdown (Max 10 Items) */}
            {isDropdownOpen && searchQuery.trim() !== '' && (
              <div className="absolute top-full left-0 right-0 sm:right-auto mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden text-left w-full sm:min-w-[340px] md:min-w-[380px] max-w-lg">
                <div className="px-3.5 py-2 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between text-[11px] font-semibold text-slate-500">
                  <span>과제 방 검색 결과</span>
                  <span className="text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded font-bold">
                    {searchResults.length}개 / 최대 10개
                  </span>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                  {searchResults.length > 0 ? (
                    searchResults.map((room) => {
                      const dday = calculateDDay(room.deadline);
                      const isCurrent = currentRoom?.id === room.id;
                      const isHostOfRoom = currentClientId ? room.hostClientId === currentClientId : false;

                      return (
                        <button
                          key={room.id}
                          type="button"
                          onClick={() => handleSelectRoom(room.id)}
                          className={`w-full text-left p-3 flex items-start gap-2.5 transition-colors group ${
                            isCurrent
                              ? 'bg-teal-50/70 hover:bg-teal-50'
                              : 'hover:bg-slate-50'
                          }`}
                        >
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                              isCurrent
                                ? 'bg-teal-600 text-white font-bold text-xs'
                                : 'bg-slate-100 text-slate-600 group-hover:bg-teal-100 group-hover:text-teal-800'
                            }`}
                          >
                            <FolderKanban className="w-4 h-4" />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 mb-1">
                              <span className="text-xs font-bold text-slate-900 truncate group-hover:text-teal-900">
                                {room.title}
                              </span>
                              {isCurrent && (
                                <span className="text-[10px] bg-teal-600 text-white px-1.5 py-0.2 rounded-full font-medium shrink-0 flex items-center gap-0.5">
                                  <Check className="w-2.5 h-2.5" /> 현재 방
                                </span>
                              )}
                            </div>

                            {room.description && (
                              <p className="text-[11px] text-slate-500 line-clamp-1 mb-1.5">
                                {room.description}
                              </p>
                            )}

                            <div className="flex items-center gap-1.5 text-[10px] text-slate-500 flex-wrap">
                              {/* Role badge */}
                              {isHostOfRoom ? (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-amber-50 text-amber-800 border border-amber-200/60 rounded font-semibold">
                                  <Shield className="w-2.5 h-2.5" /> 방장
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded">
                                  조원
                                </span>
                              )}

                              {/* D-Day badge */}
                              <span
                                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-semibold ${
                                  dday.isExpired
                                    ? 'bg-rose-50 text-rose-700'
                                    : dday.daysRemaining <= 2
                                    ? 'bg-amber-50 text-amber-700'
                                    : 'bg-teal-50 text-teal-700'
                                }`}
                              >
                                <Clock className="w-2.5 h-2.5" />
                                {dday.formattedBadge}
                              </span>

                              {/* Members count */}
                              <span className="inline-flex items-center gap-0.5 text-slate-400">
                                <Users className="w-2.5 h-2.5" />
                                {room.members?.length || 1}명
                              </span>
                            </div>
                          </div>

                          <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-teal-600 shrink-0 self-center transition-transform group-hover:translate-x-0.5" />
                        </button>
                      );
                    })
                  ) : (
                    <div className="py-8 px-4 text-center">
                      <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-2">
                        <Search className="w-4 h-4" />
                      </div>
                      <p className="text-xs font-semibold text-slate-700">일치하는 과제 방이 없습니다</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        과제명, 설명 또는 팀원 이름을 다시 확인해보세요.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right section: User Profile */}
      <div className="flex items-center gap-2 shrink-0">
        {/* User Identity Chip */}
        <button
          onClick={onOpenTeamModal}
          className="flex items-center gap-2 p-1.5 sm:pr-2.5 rounded-xl hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200 text-left min-h-[44px]"
          title="내 프로필 및 닉네임 수정"
          aria-label="내 닉네임 및 팀원 보기"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-teal-700 to-emerald-500 text-white font-bold text-xs flex items-center justify-center shadow-xs shrink-0">
            {currentNickname ? currentNickname.slice(0, 1) : '나'}
          </div>
          <div className="hidden sm:flex flex-col min-w-0">
            <div className="flex items-center gap-1">
              <span className="text-xs font-bold text-slate-800 truncate max-w-[80px] md:max-w-[100px]">
                {currentNickname || '닉네임 미설정'}
              </span>
              {isHost && (
                <span className="text-[10px] px-1 py-0.2 bg-teal-800 text-white font-bold rounded">
                  HOST
                </span>
              )}
            </div>
            <span className="text-[10px] text-slate-500">닉네임 수정</span>
          </div>
        </button>
      </div>
    </header>
  );
};


