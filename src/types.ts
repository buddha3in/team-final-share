export type CategoryType = 'meeting' | 'research' | 'report';

export interface FileVersion {
  id: string;
  versionNumber: number; // 1, 2, 3...
  versionLabel: string; // "v1.0", "v2.0", "v3.0" or "v1", "v2", "v3"
  fileName: string;
  fileSize: number; // bytes
  fileSizeBytesFormatted: string; // e.g. "2.4MB"
  mimeType: string;
  uploadedBy: string;
  uploaderClientId: string;
  uploaderAvatar?: string;
  editNote: string;
  uploadedAt: string; // ISO string
  fileDataUrl?: string; // base64 or text content for download
  isRollback?: boolean;
  rollbackFromVersion?: number;
}

export interface CategoryData {
  categoryType: CategoryType;
  title: string;
  subtitle: string;
  allowedExtensions: string[];
  recommendedTypes: string;
  versions: FileVersion[]; // sorted descending by versionNumber
}

export interface RoomMember {
  clientId: string;
  name: string;
  avatarUrl?: string;
  role: 'host' | 'member';
  joinedAt: string;
}

export interface ActivityLog {
  id: string;
  roomId: string;
  type: 'upload' | 'rollback' | 'create_room' | 'join_room' | 'edit_deadline';
  categoryType?: CategoryType;
  categoryTitle?: string;
  actorName: string;
  actorClientId: string;
  actorAvatar?: string;
  fileName?: string;
  versionLabel?: string;
  note?: string;
  timestamp: string; // ISO string
}

export interface Room {
  id: string;
  title: string;
  description: string;
  deadline: string; // ISO string e.g. "2026-11-20T23:59:00"
  hostClientId: string;
  hostName: string;
  createdAt: string;
  members: RoomMember[];
  categories: {
    meeting: CategoryData;
    research: CategoryData;
    report: CategoryData;
  };
  activityLogs: ActivityLog[];
}

export interface UserSession {
  clientId: string;
  defaultNickname: string;
  registeredRooms: Record<string, string>; // roomId -> nickname
  activeRoomId?: string;
}

export type RoomFilterStatus = 'all' | 'active' | 'expired';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  description?: string;
}
