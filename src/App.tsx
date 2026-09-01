import React, { useState, useEffect, useCallback } from 'react';
import { 
  Room, 
  CategoryType, 
  FileVersion, 
  ToastMessage, 
  UserSession 
} from './types';
import { 
  loadAllRooms, 
  getUserSession, 
  saveUserSession, 
  createNewRoom, 
  joinRoom, 
  uploadNewFileVersion, 
  rollbackToVersion, 
  downloadFileVersion, 
  updateRoom, 
  deleteRoom,
  updateUserNickname,
  subscribeToRooms
} from './utils/storage';
import { getPublicShareUrl } from './utils/url';
import { copyToClipboard } from './utils/clipboard';
import { calculateDDay } from './utils/date';
import { Sidebar } from './components/Sidebar';
import { TopNavbar } from './components/TopNavbar';
import { RoomDashboardView } from './components/RoomDashboardView';
import { ProjectListView } from './components/ProjectListView';
import { LandingJoinView } from './components/LandingJoinView';
import { FileUploadModal } from './components/FileUploadModal';
import { VersionHistoryModal } from './components/VersionHistoryModal';
import { CreateRoomModal } from './components/CreateRoomModal';
import { KakaoShareModal } from './components/KakaoShareModal';
import { TeamModal } from './components/TeamModal';
import { SettingsModal } from './components/SettingsModal';
import { HelpModal } from './components/HelpModal';
import { ToastContainer } from './components/Toast';
import { MobileBottomNav } from './components/MobileBottomNav';

export default function App() {
  // State
  const [rooms, setRooms] = useState<Room[]>([]);
  const [session, setSession] = useState<UserSession>(() => getUserSession());
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'files' | 'team' | 'settings' | 'all-rooms'>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [landingTargetRoom, setLandingTargetRoom] = useState<Room | null>(null);
  const [showLandingJoin, setShowLandingJoin] = useState(false);

  // Modals state
  const [uploadCategory, setUploadCategory] = useState<CategoryType | null>(null);
  const [historyCategory, setHistoryCategory] = useState<CategoryType | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showKakaoModal, setShowKakaoModal] = useState(false);
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);

  // Toast notifications
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((title: string, description?: string, type: ToastMessage['type'] = 'info') => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
    const newToast: ToastMessage = { id, title, description, type };
    setToasts((prev) => [...prev, newToast]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Initial load and Real-time Firestore Sync
  useEffect(() => {
    const userSess = getUserSession();
    setSession(userSess);

    const handleRoomData = (allRooms: Room[]) => {
      setRooms(allRooms);

      // Check URL query parameters for ?roomId=...
      const urlParams = new URLSearchParams(window.location.search);
      const urlRoomId = urlParams.get('roomId');

      if (urlRoomId) {
        const matched = allRooms.find((r) => r.id === urlRoomId);
        if (matched) {
          if (userSess.registeredRooms[urlRoomId]) {
            setActiveRoomId((prev) => prev || urlRoomId);
            setActiveTab('dashboard');
            setShowLandingJoin(false);
          } else {
            setLandingTargetRoom(matched);
            setShowLandingJoin(true);
          }
          return;
        }
      }

      // Case D & Default entry routing when accessing base URL:
      // Check if user is a host of rooms
      const hostRooms = allRooms.filter((r) => r.hostClientId === userSess.clientId);
      const isHost = hostRooms.length > 0;
      const activeHostRooms = hostRooms.filter((r) => !calculateDDay(r.deadline).isExpired);

      if (isHost && activeHostRooms.length === 0) {
        // [Case D] 방장인데 진행 중인 방이 없을 때 (생성한 모든 방이 마감됨) -> [과제 방 관리] 화면으로 자동 분기
        setActiveTab('all-rooms');
        if (hostRooms.length > 0) {
          setActiveRoomId(hostRooms[0].id);
        }
        return;
      }

      // Default selection if none active
      setActiveRoomId((prev) => {
        if (prev && allRooms.some((r) => r.id === prev)) return prev;
        if (activeHostRooms.length > 0) {
          const matchedActive = activeHostRooms.find((r) => r.id === userSess.activeRoomId);
          if (matchedActive) return matchedActive.id;
          return activeHostRooms[0].id;
        }
        if (userSess.activeRoomId && allRooms.some((r) => r.id === userSess.activeRoomId)) {
          return userSess.activeRoomId;
        }
        return allRooms.length > 0 ? allRooms[0].id : null;
      });
    };

    // Subscribe to Firebase real-time updates
    const unsubscribe = subscribeToRooms(handleRoomData);
    return () => unsubscribe();
  }, []);

  // Current active room object
  const currentRoom = rooms.find((r) => r.id === activeRoomId) || null;
  const isCurrentRoomHost = currentRoom ? currentRoom.hostClientId === session.clientId : false;
  const currentNickname = currentRoom
    ? (session.registeredRooms[currentRoom.id] || session.defaultNickname)
    : session.defaultNickname;

  // Handle Tab Selection
  const handleSelectTab = (tab: 'dashboard' | 'files' | 'team' | 'settings' | 'all-rooms') => {
    if (tab === 'team') {
      setShowTeamModal(true);
      return;
    }
    if (tab === 'settings') {
      setShowSettingsModal(true);
      return;
    }
    setActiveTab(tab);
  };

  // Handlers
  const handleCreateRoom = async (data: {
    title: string;
    description: string;
    deadlineIso: string;
    creatorNickname: string;
  }) => {
    try {
      const newRoom = await createNewRoom(
        data.title,
        data.description,
        data.deadlineIso,
        data.creatorNickname
      );
      
      // Update local rooms state immediately so currentRoom is immediately available
      setRooms((prev) => {
        const existingIdx = prev.findIndex((r) => r.id === newRoom.id);
        if (existingIdx >= 0) {
          const updated = [...prev];
          updated[existingIdx] = newRoom;
          return updated;
        }
        return [newRoom, ...prev];
      });

      const updatedSess = getUserSession();
      updatedSess.activeRoomId = newRoom.id;
      saveUserSession(updatedSess);
      setSession(updatedSess);

      setActiveRoomId(newRoom.id);
      setActiveTab('dashboard');
      setShowCreateModal(false);
      setShowLandingJoin(false);
      setIsMobileMenuOpen(false);
      
      addToast('과제 방 개설 완료', `'${newRoom.title}' 과제 방이 생성되었습니다. 대시보드로 이동합니다.`, 'success');
    } catch (err: any) {
      addToast('방 개설 실패', err.message || '과제 방 생성 중 오류가 발생했습니다.', 'error');
      throw err;
    }
  };

  const handleJoinRoom = async (roomId: string, nickname: string) => {
    try {
      const joined = await joinRoom(roomId, nickname);
      if (joined) {
        setSession(getUserSession());
        setActiveRoomId(roomId);
        setActiveTab('dashboard');
        setShowLandingJoin(false);
        // Clean query parameter from URL
        window.history.replaceState({}, document.title, window.location.pathname);
        addToast('과제 방 입장', `${nickname}님, '${joined.title}'에 오신 것을 환영합니다!`, 'success');
      } else {
        addToast('입장 실패', '과제 방을 찾을 수 없습니다.', 'error');
      }
    } catch (err: any) {
      addToast('입장 실패', err.message || '과제 방 입장 중 오류가 발생했습니다.', 'error');
    }
  };

  const handleUploadVersion = async (data: {
    fileName: string;
    fileSize: number;
    mimeType: string;
    editNote: string;
    fileDataUrl?: string;
  }) => {
    if (!currentRoom || !uploadCategory) return;

    try {
      const result = await uploadNewFileVersion(currentRoom.id, uploadCategory, {
        fileName: data.fileName,
        fileSize: data.fileSize,
        mimeType: data.mimeType,
        uploadedBy: currentNickname,
        editNote: data.editNote,
        fileDataUrl: data.fileDataUrl,
      });

      if (result.success) {
        setUploadCategory(null);
        addToast(
          '새 버전 업로드 완료',
          `${data.fileName} (${result.version?.versionLabel})이 Firestore에 등록되었습니다.`,
          'success'
        );
      } else {
        addToast('업로드 실패', result.error, 'error');
      }
    } catch (err: any) {
      addToast('업로드 오류', err.message || '파일 업로드 중 오류가 발생했습니다.', 'error');
    }
  };

  const handleRollback = async (targetVersion: FileVersion) => {
    if (!currentRoom || !historyCategory) return;

    try {
      const result = await rollbackToVersion(currentRoom.id, historyCategory, targetVersion.id, currentNickname);
      if (result.success) {
        setHistoryCategory(null);
        addToast(
          '버전 롤백 완료',
          `${targetVersion.versionLabel} 버전이 새로운 최신본(${result.newVersion?.versionLabel})으로 복구되었습니다.`,
          'success'
        );
      } else {
        addToast('롤백 실패', result.error, 'error');
      }
    } catch (err: any) {
      addToast('롤백 오류', err.message, 'error');
    }
  };

  const handleDownload = (version: FileVersion, categoryTitle: string) => {
    downloadFileVersion(version, categoryTitle);
    addToast(
      '다운로드 시작',
      `[${categoryTitle}] ${version.fileName} (${version.versionLabel})을 내려받습니다.`,
      'info'
    );
  };

  const handleCopyRoomLink = async () => {
    if (!currentRoom) return;
    const url = getPublicShareUrl(currentRoom.id);
    await copyToClipboard(url);
    addToast('초대 링크 복사 완료', '클립보드에 과제 방 접속 링크가 복사되었습니다.', 'success');
  };

  const handleUpdateNickname = async (newNick: string) => {
    if (currentRoom) {
      await updateUserNickname(currentRoom.id, newNick);
      setSession(getUserSession());
      addToast('닉네임 변경', `닉네임이 '${newNick}'(으)로 변경되었습니다.`, 'success');
    }
  };

  const handleUpdateRoomSettings = async (updated: { title: string; description: string; deadlineIso: string }) => {
    if (!currentRoom) return;
    await updateRoom(currentRoom.id, {
      title: updated.title,
      description: updated.description,
      deadline: updated.deadlineIso,
    });
    setShowSettingsModal(false);
    addToast('방 설정 저장', '과제 정보가 Firestore에 저장되었습니다.', 'success');
  };

  const handleDeleteRoom = async (roomId?: string) => {
    const targetId = roomId || (currentRoom ? currentRoom.id : null);
    if (!targetId) return;

    const targetRoom = rooms.find((r) => r.id === targetId);
    const targetTitle = targetRoom?.title || '과제 방';

    await deleteRoom(targetId);
    const updated = await loadAllRooms();
    setRooms(updated);
    if (updated.length > 0) {
      setActiveRoomId(updated[0].id);
    } else {
      setActiveRoomId(null);
    }
    setActiveTab('all-rooms');
    setShowLandingJoin(false);
    setShowSettingsModal(false);
    addToast('과제 방 삭제 완료', `'${targetTitle}' 과제 방이 Firestore에서 완전히 삭제되었습니다.`, 'info');
  };

  // If in Landing / Join Mode
  if (showLandingJoin) {
    return (
      <div className="min-h-screen bg-slate-50 font-sans antialiased text-slate-900">
        <LandingJoinView
          targetRoom={landingTargetRoom}
          defaultNickname={session.defaultNickname}
          onJoinRoom={handleJoinRoom}
          onGoToProjects={() => {
            setShowLandingJoin(false);
            setActiveTab('all-rooms');
          }}
          onOpenCreateModal={() => setShowCreateModal(true)}
        />

        {showCreateModal && (
          <CreateRoomModal
            initialNickname={session.defaultNickname}
            onClose={() => setShowCreateModal(false)}
            onCreate={handleCreateRoom}
          />
        )}

        <ToastContainer toasts={toasts} onDismiss={removeToast} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-row font-sans antialiased text-slate-900 selection:bg-teal-200 selection:text-teal-950">
      {/* Sidebar (Desktop fixed + Mobile slide-over drawer) */}
      <Sidebar
        currentRoom={currentRoom}
        activeTab={activeTab}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        onSelectTab={(tab) => {
          handleSelectTab(tab);
          setIsMobileMenuOpen(false);
        }}
        onOpenCreateRoomModal={() => {
          setIsMobileMenuOpen(false);
          setShowCreateModal(true);
        }}
        onOpenHelpModal={() => {
          setIsMobileMenuOpen(false);
          setShowHelpModal(true);
        }}
        onLeaveRoom={() => {
          setIsMobileMenuOpen(false);
          setActiveTab('all-rooms');
        }}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <TopNavbar
          currentRoom={currentRoom}
          currentNickname={currentNickname}
          isHost={isCurrentRoomHost}
          rooms={rooms}
          currentClientId={session.clientId}
          registeredRooms={session.registeredRooms}
          onSelectRoom={(roomId) => {
            setActiveRoomId(roomId);
            setActiveTab('dashboard');
            const sess = getUserSession();
            sess.activeRoomId = roomId;
            saveUserSession(sess);
          }}
          onNavigateToProjects={() => setActiveTab('all-rooms')}
          onOpenCreateRoomModal={() => setShowCreateModal(true)}
          onOpenKakaoShareModal={() => setShowKakaoModal(true)}
          onCopyRoomLink={handleCopyRoomLink}
          onOpenTeamModal={() => setShowTeamModal(true)}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          showSearchBar={true}
        />

        {/* Dynamic View Body (with bottom padding on mobile for MobileBottomNav) */}
        <main className="flex-1 overflow-y-auto pb-24 md:pb-8">
          {activeTab === 'all-rooms' || !currentRoom ? (
            /* [화면 4] 과제 방 관리 목록 */
            <ProjectListView
              rooms={rooms}
              currentClientId={session.clientId}
              onSelectRoom={(roomId) => {
                setActiveRoomId(roomId);
                setActiveTab('dashboard');
                const sess = getUserSession();
                sess.activeRoomId = roomId;
                saveUserSession(sess);
              }}
              onOpenCreateModal={() => setShowCreateModal(true)}
              onDeleteRoom={handleDeleteRoom}
            />
          ) : (
            /* [화면 2] & [화면 3] 메인 대시보드 및 파일 뷰 */
            <RoomDashboardView
              room={currentRoom}
              currentClientId={session.clientId}
              activeTab={activeTab}
              onDownloadVersion={handleDownload}
              onOpenUploadModal={(catType) => setUploadCategory(catType)}
              onOpenHistoryModal={(catType) => setHistoryCategory(catType)}
              onOpenKakaoShareModal={() => setShowKakaoModal(true)}
              onCopyRoomLink={handleCopyRoomLink}
              onOpenSettingsModal={() => setShowSettingsModal(true)}
              onOpenTeamModal={() => setShowTeamModal(true)}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <MobileBottomNav
        currentRoom={currentRoom}
        activeTab={activeTab}
        onSelectTab={(tab) => {
          handleSelectTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        onOpenCreateRoomModal={() => setShowCreateModal(true)}
      />

      {/* Upload Modal (Matching Image 3) */}
      {uploadCategory && currentRoom && (
        <FileUploadModal
          categoryType={uploadCategory}
          categoryTitle={currentRoom.categories[uploadCategory].title}
          allowedExtensions={currentRoom.categories[uploadCategory].allowedExtensions}
          currentNickname={currentNickname}
          onClose={() => setUploadCategory(null)}
          onUpload={handleUploadVersion}
          onError={(msg) => addToast('업로드 오류', msg, 'error')}
        />
      )}

      {/* Version History Modal (Matching Image 1) */}
      {historyCategory && currentRoom && (
        <VersionHistoryModal
          category={currentRoom.categories[historyCategory]}
          isExpired={new Date() > new Date(currentRoom.deadline)}
          onClose={() => setHistoryCategory(null)}
          onDownload={handleDownload}
          onRollback={handleRollback}
        />
      )}

      {/* Create Room Modal (Matching Image 7) */}
      {showCreateModal && (
        <CreateRoomModal
          initialNickname={currentNickname}
          onClose={() => setShowCreateModal(false)}
          onCreate={handleCreateRoom}
        />
      )}

      {/* KakaoTalk Share Modal */}
      {showKakaoModal && currentRoom && (
        <KakaoShareModal
          room={currentRoom}
          onClose={() => setShowKakaoModal(false)}
          onCopySuccess={() => addToast('초대장 복사 완료', '카카오톡에 붙여넣어 팀원들을 초대하세요.', 'success')}
        />
      )}

      {/* Team / Nickname Modal */}
      {showTeamModal && currentRoom && (
        <TeamModal
          room={currentRoom}
          currentNickname={currentNickname}
          currentClientId={session.clientId}
          onClose={() => setShowTeamModal(false)}
          onUpdateNickname={handleUpdateNickname}
        />
      )}

      {/* Settings Modal */}
      {showSettingsModal && currentRoom && (
        <SettingsModal
          room={currentRoom}
          isHost={isCurrentRoomHost}
          onClose={() => setShowSettingsModal(false)}
          onUpdateRoom={handleUpdateRoomSettings}
          onDeleteRoom={() => handleDeleteRoom(currentRoom.id)}
          onLeaveRoom={() => {
            setShowSettingsModal(false);
            setActiveTab('all-rooms');
          }}
        />
      )}

      {/* Help Guide Modal */}
      {showHelpModal && (
        <HelpModal onClose={() => setShowHelpModal(false)} />
      )}

      {/* Toast Notification Container */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}
