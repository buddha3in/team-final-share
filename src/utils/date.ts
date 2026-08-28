/**
 * Date and D-Day formatting utilities in Korean
 */

export interface DDayStatus {
  isExpired: boolean;
  daysRemaining: number;
  hoursRemaining: number;
  minutesRemaining: number;
  secondsRemaining: number;
  formattedBadge: string; // e.g. "D-3", "D-Day", "D-14", "마감됨"
  fullCountdownText: string; // e.g. "3일 14시간 25분 남음"
}

export function calculateDDay(deadlineIso: string): DDayStatus {
  const deadline = new Date(deadlineIso).getTime();
  const now = new Date().getTime();
  const diffMs = deadline - now;

  if (isNaN(deadline) || diffMs <= 0) {
    return {
      isExpired: true,
      daysRemaining: 0,
      hoursRemaining: 0,
      minutesRemaining: 0,
      secondsRemaining: 0,
      formattedBadge: '마감됨',
      fullCountdownText: '과제가 마감되었습니다',
    };
  }

  const seconds = Math.floor((diffMs / 1000) % 60);
  const minutes = Math.floor((diffMs / (1000 * 60)) % 60);
  const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  let formattedBadge = `D-${days}`;
  if (days === 0) {
    formattedBadge = 'D-Day';
  }

  let fullCountdownText = '';
  if (days > 0) {
    fullCountdownText = `${days}일 ${hours}시간 ${minutes}분 남음`;
  } else if (hours > 0) {
    fullCountdownText = `${hours}시간 ${minutes}분 ${seconds}초 남음`;
  } else {
    fullCountdownText = `${minutes}분 ${seconds}초 남음`;
  }

  return {
    isExpired: false,
    daysRemaining: days,
    hoursRemaining: hours,
    minutesRemaining: minutes,
    secondsRemaining: seconds,
    formattedBadge,
    fullCountdownText,
  };
}

export function formatKoreanDateTime(dateIso: string): string {
  try {
    const d = new Date(dateIso);
    if (isNaN(d.getTime())) return dateIso;

    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const day = d.getDate();
    const hours = d.getHours();
    const minutes = d.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? '오후' : '오전';
    const hour12 = hours % 12 === 0 ? 12 : hours % 12;

    return `${year}. ${month}. ${day}. ${ampm} ${hour12}:${minutes}`;
  } catch {
    return dateIso;
  }
}

export function formatRelativeTime(dateIso: string): string {
  try {
    const d = new Date(dateIso).getTime();
    const now = new Date().getTime();
    const diffSec = Math.max(0, Math.floor((now - d) / 1000));

    if (diffSec < 60) {
      return '방금 전';
    }
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) {
      return `${diffMin}분 전`;
    }
    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) {
      return `${diffHour}시간 전`;
    }
    const diffDay = Math.floor(diffHour / 24);
    if (diffDay < 7) {
      return `${diffDay}일 전`;
    }
    return formatKoreanDateTime(dateIso).split('오')[0].trim();
  } catch {
    return dateIso;
  }
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + sizes[i];
}
