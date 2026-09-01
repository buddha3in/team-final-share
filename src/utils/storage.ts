import { 
  doc, 
  getDoc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  collection, 
  getDocs, 
  writeBatch 
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Room, ActivityLog, CategoryType, FileVersion, UserSession } from '../types';
import { formatBytes } from './date';

const STORAGE_KEY_SESSION = 'syncteam_user_session_v1';
const STORAGE_KEY_ACTIVE_ROOM = 'syncteam_active_room_id';

// Known localStorage keys that may contain legacy room data
const LEGACY_STORAGE_KEYS = [
  'syncteam_rooms_v1',
  'syncteam_rooms',
  'rooms',
  'saved_rooms',
  'syncteam_backup_rooms',
  'team_rooms',
  'syncteam_local_data',
];

/**
 * Migrates any legacy room data stored in LocalStorage into the new Firebase Firestore.
 * Automatically called on app initialization.
 */
export async function migrateLocalStorageToFirestore(): Promise<{ migratedCount: number }> {
  let migratedCount = 0;
  try {
    const discoveredRooms: Room[] = [];

    for (const key of LEGACY_STORAGE_KEYS) {
      const raw = localStorage.getItem(key);
      if (!raw) continue;

      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            if (item && item.id && item.title && !discoveredRooms.some((r) => r.id === item.id)) {
              discoveredRooms.push(item as Room);
            }
          }
        } else if (parsed && parsed.id && parsed.title) {
          if (!discoveredRooms.some((r) => r.id === parsed.id)) {
            discoveredRooms.push(parsed as Room);
          }
        }
      } catch (err) {
        console.warn(`[Migration] Failed to parse key ${key}:`, err);
      }
    }

    if (discoveredRooms.length > 0) {
      console.log(`[Migration] Discovered ${discoveredRooms.length} room(s) in LocalStorage. Uploading to Firestore...`);
      const batch = writeBatch(db);
      for (const room of discoveredRooms) {
        const roomRef = doc(db, 'rooms', room.id);
        batch.set(roomRef, room, { merge: true });
        migratedCount++;
      }
      await batch.commit();
      console.log(`[Migration] Successfully transferred ${migratedCount} room(s) to Firebase Firestore!`);

      // Clean up legacy keys after successful migration to prevent redundant uploads
      for (const key of LEGACY_STORAGE_KEYS) {
        try {
          localStorage.removeItem(key);
        } catch {
          // ignore
        }
      }
    }
  } catch (error) {
    console.error('[Migration] Error migrating LocalStorage data to Firestore:', error);
  }

  return { migratedCount };
}

// Max file size: 50MB
export const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024;

// Blocked dangerous executable extensions
export const BLOCKED_EXTENSIONS = [
  '.exe', '.bat', '.cmd', '.sh', '.com', '.app', '.apk', '.msi',
  '.jar', '.bin', '.vbs', '.scr', '.ps1', '.pif', '.hta', '.cpl'
];

export function generateUUID(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'usr-' + Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
}

// User session management (stores only client uuid & nickname mapping, NOT room data)
export function getUserSession(): UserSession {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SESSION);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.clientId) {
        if (!parsed.registeredRooms) {
          parsed.registeredRooms = {};
        }
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed to parse user session', e);
  }

  // Create new user session
  const newSession: UserSession = {
    clientId: generateUUID(),
    defaultNickname: '',
    registeredRooms: {},
    activeRoomId: null,
  };
  saveUserSession(newSession);
  return newSession;
}

export function saveUserSession(session: UserSession): void {
  try {
    localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(session));
  } catch (e) {
    console.error('Failed to save session', e);
  }
}

export function getNicknameForRoom(session: UserSession, roomId: string): string {
  return session.registeredRooms[roomId] || session.defaultNickname || '익명 조원';
}

export function setNicknameForRoom(roomId: string, nickname: string): UserSession {
  const session = getUserSession();
  session.registeredRooms[roomId] = nickname;
  if (!session.defaultNickname) {
    session.defaultNickname = nickname;
  }
  saveUserSession(session);
  return session;
}

export async function updateUserNickname(roomId: string, newNickname: string): Promise<void> {
  setNicknameForRoom(roomId, newNickname);
  const session = getUserSession();
  const room = await getRoomById(roomId);
  if (room) {
    const member = room.members.find(m => m.clientId === session.clientId);
    if (member) {
      member.name = newNickname;
    }
    if (room.hostClientId === session.clientId) {
      room.hostName = newNickname;
    }
    await saveRoom(room);
  }
}

// In-memory cache for fast UI rendering before snapshot updates
let inMemoryRooms: Room[] = [];

export function getCachedRooms(): Room[] {
  return inMemoryRooms;
}

export function setCachedRooms(rooms: Room[]): void {
  inMemoryRooms = rooms;
}

// Read all rooms directly from Firebase Firestore
export async function loadAllRooms(): Promise<Room[]> {
  try {
    const roomsCol = collection(db, 'rooms');
    const snapshot = await getDocs(roomsCol);
    const rooms: Room[] = [];
    snapshot.forEach((d) => {
      const data = d.data() as Room;
      if (data && data.id && data.title) {
        rooms.push(data);
      }
    });
    rooms.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    setCachedRooms(rooms);
    return rooms;
  } catch (err) {
    console.error('[Firestore] Failed to load rooms from Firestore:', err);
    return inMemoryRooms;
  }
}

// Read single room by ID directly from Firebase Firestore
export async function getRoomById(roomId: string): Promise<Room | null> {
  const cached = inMemoryRooms.find(r => r.id === roomId);
  if (cached) return cached;
  try {
    const roomRef = doc(db, 'rooms', roomId);
    const snap = await getDoc(roomRef);
    if (snap.exists()) {
      const data = snap.data() as Room;
      return data;
    }
  } catch (e) {
    console.error(`[Firestore] Failed to get room ${roomId}:`, e);
  }
  return null;
}

// Save or update room directly to Firebase Firestore
export async function saveRoom(updatedRoom: Room): Promise<void> {
  // Update in-memory cache
  const idx = inMemoryRooms.findIndex(r => r.id === updatedRoom.id);
  if (idx >= 0) {
    inMemoryRooms[idx] = updatedRoom;
  } else {
    inMemoryRooms.unshift(updatedRoom);
  }

  // Pure Firestore Write
  const roomRef = doc(db, 'rooms', updatedRoom.id);
  await setDoc(roomRef, updatedRoom, { merge: true });
}

// Update room metadata in Firebase Firestore
export async function updateRoom(
  roomId: string,
  updates: Partial<Pick<Room, 'title' | 'description' | 'deadline'>>
): Promise<Room | null> {
  const room = await getRoomById(roomId);
  if (!room) return null;

  if (updates.title !== undefined) room.title = updates.title;
  if (updates.description !== undefined) room.description = updates.description;
  if (updates.deadline !== undefined) room.deadline = updates.deadline;

  const session = getUserSession();
  room.activityLogs.unshift({
    id: 'log-' + generateUUID(),
    roomId,
    type: 'edit_deadline',
    actorName: getNicknameForRoom(session, roomId),
    actorClientId: session.clientId,
    note: '과제 방 설정 정보가 업데이트되었습니다.',
    timestamp: new Date().toISOString(),
  });

  await saveRoom(room);
  return room;
}

// Delete room directly from Firebase Firestore
export async function deleteRoom(roomId: string): Promise<boolean> {
  inMemoryRooms = inMemoryRooms.filter(r => r.id !== roomId);
  try {
    const roomRef = doc(db, 'rooms', roomId);
    await deleteDoc(roomRef);
    return true;
  } catch (e) {
    console.error(`[Firestore] Failed to delete room ${roomId}:`, e);
    return false;
  }
}

export function getActiveRoomId(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY_ACTIVE_ROOM);
  } catch {
    return null;
  }
}

export function setActiveRoomId(roomId: string | null): void {
  try {
    if (roomId) {
      localStorage.setItem(STORAGE_KEY_ACTIVE_ROOM, roomId);
    } else {
      localStorage.removeItem(STORAGE_KEY_ACTIVE_ROOM);
    }
  } catch (e) {
    console.error('Failed to set active room ID', e);
  }
}

// Initial seed rooms created only if Firestore collection is completely empty
export function createInitialSeedRooms(clientId: string): Room[] {
  const now = new Date();
  const threeDaysLater = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000 + 14 * 60 * 60 * 1000);
  const fourteenDaysLater = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

  const room1: Room = {
    id: 'room-algo-3',
    title: '알고리즘 3조 최종 발표',
    description: '기말 프로젝트 - 최단 경로 알고리즘 구현 및 분석 리포트',
    deadline: threeDaysLater.toISOString(),
    hostClientId: clientId,
    hostName: '김민수 (방장)',
    createdAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    members: [
      { clientId, name: '김민수 (방장)', role: 'host', joinedAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString() },
      { clientId: 'usr-2', name: '이영희', role: 'member', joinedAt: new Date(now.getTime() - 9 * 24 * 60 * 60 * 1000).toISOString() },
    ],
    categories: {
      meeting: {
        categoryType: 'meeting',
        title: '회의록',
        subtitle: '정기 회의 및 아이디어 브레인스토밍 기록',
        allowedExtensions: ['.hwp', '.docx', '.pdf', '.txt'],
        recommendedTypes: '.hwp, .docx, .pdf, .txt',
        versions: [
          {
            id: 'v-meet-3',
            versionNumber: 3,
            versionLabel: 'v3',
            fileName: '20241025_3차회의.docx',
            fileSize: 450000,
            fileSizeBytesFormatted: '450KB',
            mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            uploadedBy: '이영희',
            uploaderClientId: 'usr-2',
            editNote: '알고리즘 효율성 비교 및 역할 분담 확정',
            uploadedAt: new Date(now.getTime() - 60 * 60 * 1000).toISOString(),
          }
        ]
      },
      research: {
        categoryType: 'research',
        title: '자료조사',
        subtitle: '논문, 데이터셋, 레퍼런스 및 벤치마크 자료',
        allowedExtensions: ['.pdf', '.zip', '.xlsx', '.pptx', '.jpg', '.png'],
        recommendedTypes: '.pdf, .zip, .xlsx, .pptx, .jpg, .png',
        versions: [
          {
            id: 'v-res-8',
            versionNumber: 8,
            versionLabel: 'v8',
            fileName: '경쟁사_분석_데이터_취합.xlsx',
            fileSize: 1850000,
            fileSizeBytesFormatted: '1.8MB',
            mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            uploadedBy: '김철수',
            uploaderClientId: 'usr-3',
            editNote: '네비게이션 API 벤치마크 데이터 업데이트',
            uploadedAt: new Date(now.getTime() - 3 * 60 * 60 * 1000).toISOString(),
          }
        ]
      },
      report: {
        categoryType: 'report',
        title: '보고서/슬라이드',
        subtitle: '최종 제출 보고서 및 발표용 슬라이드 덱',
        allowedExtensions: ['.pptx', '.pdf', '.docx'],
        recommendedTypes: '.pptx, .pdf, .docx',
        versions: [
          {
            id: 'v-rep-3',
            versionNumber: 3,
            versionLabel: 'v3.0',
            fileName: '2024_마케팅_최종보고서.pdf',
            fileSize: 5200000,
            fileSizeBytesFormatted: '5.2MB',
            mimeType: 'application/pdf',
            uploadedBy: '김지윤',
            uploaderClientId: 'usr-5',
            editNote: '최종 오탈자 수정 및 결론 섹션 데이터 업데이트 완료.',
            uploadedAt: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
          }
        ]
      }
    },
    activityLogs: [
      {
        id: 'log-1',
        roomId: 'room-algo-3',
        type: 'upload',
        categoryType: 'meeting',
        categoryTitle: '회의록',
        actorName: '이영희',
        actorClientId: 'usr-2',
        fileName: '20241025_3차회의.docx',
        versionLabel: 'v3',
        note: '알고리즘 효율성 회의록 업로드',
        timestamp: new Date(now.getTime() - 60 * 60 * 1000).toISOString(),
      }
    ]
  };

  const room2: Room = {
    id: 'room-econ-2',
    title: '경제학 개론 과제',
    description: '미시경제학 시장 구조 분석 및 사례 조사',
    deadline: fourteenDaysLater.toISOString(),
    hostClientId: 'usr-prof',
    hostName: '이서연 (방장)',
    createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    members: [
      { clientId: 'usr-prof', name: '이서연 (방장)', role: 'host', joinedAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString() },
      { clientId, name: '김민수', role: 'member', joinedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString() },
    ],
    categories: {
      meeting: {
        categoryType: 'meeting',
        title: '회의록',
        subtitle: '정기 회의 및 브레인스토밍 기록',
        allowedExtensions: ['.hwp', '.docx', '.pdf', '.txt'],
        recommendedTypes: '.hwp, .docx, .pdf, .txt',
        versions: [
          {
            id: 'v-econ-meet-1',
            versionNumber: 1,
            versionLabel: 'v1',
            fileName: '경제학_1차모임_안건.docx',
            fileSize: 220000,
            fileSizeBytesFormatted: '220KB',
            mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            uploadedBy: '이서연 (방장)',
            uploaderClientId: 'usr-prof',
            editNote: '독과점 시장 사례 조사 파트 분배',
            uploadedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          }
        ]
      },
      research: {
        categoryType: 'research',
        title: '자료조사',
        subtitle: '논문, 시장 점유율 데이터 및 통계 자료',
        allowedExtensions: ['.pdf', '.zip', '.xlsx', '.pptx', '.jpg', '.png'],
        recommendedTypes: '.pdf, .zip, .xlsx, .pptx, .jpg, .png',
        versions: [
          {
            id: 'v-econ-res-4',
            versionNumber: 4,
            versionLabel: 'v4',
            fileName: '국내_통신사_점유율_추이_2024.xlsx',
            fileSize: 940000,
            fileSizeBytesFormatted: '940KB',
            mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            uploadedBy: '김민수',
            uploaderClientId: clientId,
            editNote: '과점 시장 가격 형성 메커니즘 데이터 취합',
            uploadedAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          }
        ]
      },
      report: {
        categoryType: 'report',
        title: '보고서/슬라이드',
        subtitle: '최종 제출 보고서 및 발표 슬라이드',
        allowedExtensions: ['.pptx', '.pdf', '.docx'],
        recommendedTypes: '.pptx, .pdf, .docx',
        versions: [
          {
            id: 'v-econ-rep-2',
            versionNumber: 2,
            versionLabel: 'v2',
            fileName: '경제학_중간과제_초안.docx',
            fileSize: 1200000,
            fileSizeBytesFormatted: '1.2MB',
            mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            uploadedBy: '이서연 (방장)',
            uploaderClientId: 'usr-prof',
            editNote: '서론 및 본론 1차 검토본',
            uploadedAt: new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString(),
          }
        ]
      }
    },
    activityLogs: [
      {
        id: 'log-econ-1',
        roomId: 'room-econ-2',
        type: 'upload',
        categoryType: 'report',
        categoryTitle: '보고서/슬라이드',
        actorName: '이서연 (방장)',
        actorClientId: 'usr-prof',
        fileName: '경제학_중간과제_초안.docx',
        versionLabel: 'v2',
        note: '서론 및 본론 1차 검토본',
        timestamp: new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString(),
      }
    ]
  };

  return [room1, room2];
}

// Create a new room directly in Firestore
export async function createNewRoom(
  titleOrParams: string | { title: string; description?: string; deadlineIso: string; creatorNickname: string },
  description?: string,
  deadlineIso?: string,
  creatorNickname?: string
): Promise<Room> {
  let title = '';
  let desc = '';
  let deadline = '';
  let nick = '';

  if (typeof titleOrParams === 'object') {
    title = titleOrParams.title;
    desc = titleOrParams.description || '';
    deadline = titleOrParams.deadlineIso;
    nick = titleOrParams.creatorNickname;
  } else {
    title = titleOrParams;
    desc = description || '';
    deadline = deadlineIso || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    nick = creatorNickname || '익명 조장';
  }

  if (new Date(deadline).getTime() <= Date.now()) {
    throw new Error('마감일은 현재 이후 시점으로 설정해야 합니다.');
  }

  const session = getUserSession();
  const newRoomId = 'room-' + Math.random().toString(36).substring(2, 9);
  const now = new Date().toISOString();

  // Save creator nickname for this room in session
  setNicknameForRoom(newRoomId, nick);

  const newRoom: Room = {
    id: newRoomId,
    title: title.trim(),
    description: desc.trim(),
    deadline,
    hostClientId: session.clientId,
    hostName: nick.trim(),
    createdAt: now,
    members: [
      {
        clientId: session.clientId,
        name: nick.trim(),
        role: 'host',
        joinedAt: now,
      }
    ],
    categories: {
      meeting: {
        categoryType: 'meeting',
        title: '회의록',
        subtitle: '정기 회의 및 아이디어 브레인스토밍 기록',
        allowedExtensions: ['.hwp', '.docx', '.pdf', '.txt'],
        recommendedTypes: '.hwp, .docx, .pdf, .txt',
        versions: []
      },
      research: {
        categoryType: 'research',
        title: '자료조사',
        subtitle: '논문, 데이터셋, 레퍼런스 및 벤치마크 자료',
        allowedExtensions: ['.pdf', '.zip', '.xlsx', '.pptx', '.jpg', '.png'],
        recommendedTypes: '.pdf, .zip, .xlsx, .pptx, .jpg, .png',
        versions: []
      },
      report: {
        categoryType: 'report',
        title: '보고서/슬라이드',
        subtitle: '최종 제출 보고서 및 발표용 슬라이드 덱',
        allowedExtensions: ['.pptx', '.pdf', '.docx'],
        recommendedTypes: '.pptx, .pdf, .docx',
        versions: []
      }
    },
    activityLogs: [
      {
        id: 'log-' + generateUUID(),
        roomId: newRoomId,
        type: 'create_room',
        actorName: nick.trim(),
        actorClientId: session.clientId,
        note: `'${title}' 과제 방을 개설했습니다.`,
        timestamp: now,
      }
    ]
  };

  // Direct Firestore create
  await saveRoom(newRoom);
  setActiveRoomId(newRoomId);
  return newRoom;
}

// Join an existing room directly in Firestore
export async function joinRoom(roomId: string, nickname: string): Promise<Room | null> {
  const room = await getRoomById(roomId);
  if (!room) return null;

  const session = getUserSession();
  setNicknameForRoom(roomId, nickname);

  const existingMemberIdx = room.members.findIndex(m => m.clientId === session.clientId);
  const now = new Date().toISOString();

  if (existingMemberIdx >= 0) {
    room.members[existingMemberIdx].name = nickname;
  } else {
    room.members.push({
      clientId: session.clientId,
      name: nickname,
      role: 'member',
      joinedAt: now,
    });
    room.activityLogs.unshift({
      id: 'log-' + generateUUID(),
      roomId,
      type: 'join_room',
      actorName: nickname,
      actorClientId: session.clientId,
      note: `${nickname} 님이 과제 방에 참여했습니다.`,
      timestamp: now,
    });
  }

  await saveRoom(room);
  setActiveRoomId(roomId);
  return room;
}

// Upload a new version to Firestore
export async function uploadNewFileVersion(
  roomIdOrParams: string | {
    roomId: string;
    categoryType: CategoryType;
    fileName: string;
    fileSize: number;
    mimeType: string;
    uploadedBy?: string;
    editNote: string;
    fileDataUrl?: string;
  },
  categoryTypeParam?: CategoryType,
  fileDataParam?: {
    fileName: string;
    fileSize: number;
    mimeType: string;
    uploadedBy?: string;
    editNote: string;
    fileDataUrl?: string;
  }
): Promise<{ success: boolean; error?: string; room?: Room; version?: FileVersion }> {
  let roomId = '';
  let categoryType: CategoryType = 'meeting';
  let fileName = '';
  let fileSize = 0;
  let mimeType = '';
  let editNote = '';
  let fileDataUrl: string | undefined = undefined;

  if (typeof roomIdOrParams === 'object') {
    roomId = roomIdOrParams.roomId;
    categoryType = roomIdOrParams.categoryType;
    fileName = roomIdOrParams.fileName;
    fileSize = roomIdOrParams.fileSize;
    mimeType = roomIdOrParams.mimeType;
    editNote = roomIdOrParams.editNote;
    fileDataUrl = roomIdOrParams.fileDataUrl;
  } else {
    roomId = roomIdOrParams;
    categoryType = categoryTypeParam || 'meeting';
    if (fileDataParam) {
      fileName = fileDataParam.fileName;
      fileSize = fileDataParam.fileSize;
      mimeType = fileDataParam.mimeType;
      editNote = fileDataParam.editNote;
      fileDataUrl = fileDataParam.fileDataUrl;
    }
  }

  const room = await getRoomById(roomId);
  if (!room) return { success: false, error: '과제 방을 찾을 수 없습니다.' };

  // Check deadline
  const isPastDeadline = new Date(room.deadline).getTime() < Date.now();
  if (isPastDeadline) {
    return { success: false, error: '마감된 과제 방에서는 새 버전을 업로드할 수 없습니다.' };
  }

  // Size validation
  if (fileSize > MAX_FILE_SIZE_BYTES) {
    return { success: false, error: '단일 파일 최대 용량(50MB)을 초과했습니다.' };
  }

  // Dangerous extension check
  const lowerName = fileName.toLowerCase();
  for (const ext of BLOCKED_EXTENSIONS) {
    if (lowerName.endsWith(ext)) {
      return { success: false, error: `보안상의 이유로 실행 파일(${ext})은 업로드할 수 없습니다.` };
    }
  }

  const session = getUserSession();
  const authorName = getNicknameForRoom(session, room.id);
  const category = room.categories[categoryType];

  const highestVersion = category.versions.length > 0 
    ? Math.max(...category.versions.map(v => v.versionNumber))
    : 0;

  const nextVersionNum = highestVersion + 1;
  const versionLabel = categoryType === 'report' ? `v${nextVersionNum}.0` : `v${nextVersionNum}`;
  const now = new Date().toISOString();

  const newVersion: FileVersion = {
    id: 'v-' + generateUUID(),
    versionNumber: nextVersionNum,
    versionLabel,
    fileName,
    fileSize,
    fileSizeBytesFormatted: formatBytes(fileSize),
    mimeType: mimeType || 'application/octet-stream',
    uploadedBy: authorName,
    uploaderClientId: session.clientId,
    editNote: editNote.trim() || '파일 최신본 업데이트',
    uploadedAt: now,
    fileDataUrl,
  };

  category.versions.unshift(newVersion);

  const logItem: ActivityLog = {
    id: 'log-' + generateUUID(),
    roomId: room.id,
    type: 'upload',
    categoryType,
    categoryTitle: category.title,
    actorName: authorName,
    actorClientId: session.clientId,
    fileName,
    versionLabel,
    note: editNote.trim() || 'Updated file version.',
    timestamp: now,
  };

  room.activityLogs.unshift(logItem);
  if (room.activityLogs.length > 30) {
    room.activityLogs = room.activityLogs.slice(0, 30);
  }

  await saveRoom(room);
  return { success: true, room, version: newVersion };
}

// Rollback to a previous version in Firestore
export async function rollbackToVersion(
  roomIdOrParams: string | {
    roomId: string;
    categoryType: CategoryType;
    targetVersionId: string;
  },
  categoryTypeParam?: CategoryType,
  targetVersionIdParam?: string,
  authorNicknameParam?: string
): Promise<{ success: boolean; error?: string; room?: Room; newVersion?: FileVersion }> {
  let roomId = '';
  let categoryType: CategoryType = 'meeting';
  let targetVersionId = '';

  if (typeof roomIdOrParams === 'object') {
    roomId = roomIdOrParams.roomId;
    categoryType = roomIdOrParams.categoryType;
    targetVersionId = roomIdOrParams.targetVersionId;
  } else {
    roomId = roomIdOrParams;
    categoryType = categoryTypeParam || 'meeting';
    targetVersionId = targetVersionIdParam || '';
  }

  const room = await getRoomById(roomId);
  if (!room) return { success: false, error: '과제 방을 찾을 수 없습니다.' };

  // Check deadline
  const isPastDeadline = new Date(room.deadline).getTime() < Date.now();
  if (isPastDeadline) {
    return { success: false, error: '마감된 과제 방에서는 롤백 기능을 사용할 수 없습니다.' };
  }

  const category = room.categories[categoryType];
  const targetVersion = category.versions.find(v => v.id === targetVersionId);
  if (!targetVersion) {
    return { success: false, error: '복구할 버전 정보를 찾을 수 없습니다.' };
  }

  const session = getUserSession();
  const authorName = authorNicknameParam || getNicknameForRoom(session, room.id);

  const highestVersion = category.versions.length > 0 
    ? Math.max(...category.versions.map(v => v.versionNumber))
    : 0;

  const nextVersionNum = highestVersion + 1;
  const versionLabel = categoryType === 'report' ? `v${nextVersionNum}.0` : `v${nextVersionNum}`;
  const now = new Date().toISOString();

  const rolledBackVersion: FileVersion = {
    id: 'v-' + generateUUID(),
    versionNumber: nextVersionNum,
    versionLabel,
    fileName: targetVersion.fileName,
    fileSize: targetVersion.fileSize,
    fileSizeBytesFormatted: targetVersion.fileSizeBytesFormatted,
    mimeType: targetVersion.mimeType,
    uploadedBy: authorName,
    uploaderClientId: session.clientId,
    editNote: `[롤백 복구] ${targetVersion.versionLabel} 버전으로 복구되었습니다 (${targetVersion.editNote})`,
    uploadedAt: now,
    fileDataUrl: targetVersion.fileDataUrl,
    isRollback: true,
    rollbackFromVersion: targetVersion.versionNumber,
  };

  category.versions.unshift(rolledBackVersion);

  const logItem: ActivityLog = {
    id: 'log-' + generateUUID(),
    roomId: room.id,
    type: 'rollback',
    categoryType,
    categoryTitle: category.title,
    actorName: authorName,
    actorClientId: session.clientId,
    fileName: targetVersion.fileName,
    versionLabel,
    note: `${targetVersion.versionLabel} 버전으로 롤백 복구함`,
    timestamp: now,
  };

  room.activityLogs.unshift(logItem);
  if (room.activityLogs.length > 30) {
    room.activityLogs = room.activityLogs.slice(0, 30);
  }

  await saveRoom(room);
  return { success: true, room, newVersion: rolledBackVersion };
}

// Client-side file downloader
export function downloadFileVersion(version: FileVersion, categoryTitle?: string): void {
  try {
    if (version.fileDataUrl) {
      const a = document.createElement('a');
      a.href = version.fileDataUrl;
      a.download = version.fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }

    // Generate real readable sample file blob
    const content = `[SyncTeam 과제 아카이브]\n\n과제 카테고리: ${categoryTitle || '과제 파일'}\n파일명: ${version.fileName}\n버전: ${version.versionLabel}\n작성자: ${version.uploadedBy}\n수정 메모: ${version.editNote}\n업로드 일시: ${version.uploadedAt}\n\nSyncTeam을 통해 Firebase Firestore에 안전하게 보관 및 실시간 동기화된 파일입니다.`;
    const blob = new Blob([content], { type: version.mimeType || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = version.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (e) {
    console.error('Download failed', e);
  }
}

// Real-time Firestore synchronization subscription
export function subscribeToRooms(onUpdate: (rooms: Room[]) => void): () => void {
  const roomsCol = collection(db, 'rooms');

  // Trigger migration of any existing LocalStorage data into the Firestore collection
  migrateLocalStorageToFirestore().catch((err) => {
    console.warn('[Firestore] LocalStorage migration caught an issue:', err);
  });

  const unsubscribe = onSnapshot(roomsCol, async (snapshot) => {
    if (snapshot.empty) {
      // If collection is empty, check if LocalStorage has any data to migrate first
      const migrationRes = await migrateLocalStorageToFirestore();
      if (migrationRes.migratedCount > 0) {
        // Migration will trigger snapshot update automatically
        return;
      }

      // Seed default initial rooms to Firestore only if DB is completely empty
      const session = getUserSession();
      const initialRooms = createInitialSeedRooms(session.clientId);
      try {
        const batch = writeBatch(db);
        initialRooms.forEach((r) => {
          const docRef = doc(db, 'rooms', r.id);
          batch.set(docRef, r, { merge: true });
        });
        await batch.commit();
        console.log('[Firestore] Seeded initial rooms to Firestore successfully');
      } catch (e) {
        console.warn('Failed to seed rooms to Firestore:', e);
      }
      setCachedRooms(initialRooms);
      onUpdate(initialRooms);
    } else {
      const firestoreRooms: Room[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as Room;
        if (data && data.id && data.title) {
          firestoreRooms.push(data);
        }
      });
      // Sort rooms by creation date descending
      firestoreRooms.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      
      setCachedRooms(firestoreRooms);
      onUpdate(firestoreRooms);
    }
  }, (err) => {
    console.error('[Firestore] snapshot subscription error:', err);
  });

  return unsubscribe;
}
