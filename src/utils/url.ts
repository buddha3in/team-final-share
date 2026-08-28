/**
 * Generates a shareable URL for joining a room based on the current window location.
 */
export function getPublicShareUrl(roomId: string): string {
  if (typeof window === 'undefined') return `?roomId=${roomId}`;

  const origin = window.location.origin;
  const pathname = window.location.pathname || '';
  return `${origin}${pathname}?roomId=${encodeURIComponent(roomId)}`;
}
