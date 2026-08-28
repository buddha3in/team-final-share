import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Share2, Copy, Check, ExternalLink, QrCode, MessageCircle } from 'lucide-react';
import { Room } from '../types';
import { calculateDDay } from '../utils/date';
import { getPublicShareUrl } from '../utils/url';

interface KakaoShareModalProps {
  room: Room;
  onClose: () => void;
  onCopySuccess: () => void;
}

export const KakaoShareModal: React.FC<KakaoShareModalProps> = ({
  room,
  onClose,
  onCopySuccess,
}) => {
  const [copied, setCopied] = useState(false);
  const shareUrl = getPublicShareUrl(room.id);
  const dday = calculateDDay(room.deadline);

  const inviteText = `[SyncTeam 과제방 초대]\n과제명: ${room.title}\n마감기한: ${dday.isExpired ? '마감됨' : dday.formattedBadge}\n방장: ${room.hostName}\n\n로그인 없이 아래 링크를 클릭해 참여하세요:\n${shareUrl}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    onCopySuccess();
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyFullInvite = () => {
    navigator.clipboard.writeText(inviteText);
    setCopied(true);
    onCopySuccess();
    setTimeout(() => setCopied(false), 2000);
  };

  const handleKakaoShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `[SyncTeam] ${room.title}`,
        text: inviteText,
        url: shareUrl,
      }).catch(() => {
        handleCopyFullInvite();
      });
    } else {
      handleCopyFullInvite();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#FEE500] text-[#3C1E1E] flex items-center justify-center font-black text-sm">
              <MessageCircle className="w-4 h-4 fill-current" />
            </div>
            <h2 className="text-base font-bold text-slate-900">
              팀원 초대 & 카카오톡 공유
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* KakaoTalk Card Preview */}
        <div className="my-3 p-4 rounded-xl bg-[#FEE500]/15 border border-[#FEE500]/40 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#3C1E1E]/80 bg-[#FEE500] px-2 py-0.5 rounded-full">
              SyncTeam 초대장
            </span>
            <span className="text-[11px] font-bold text-teal-800">
              {dday.formattedBadge}
            </span>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 text-sm">{room.title}</h3>
            <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">
              {room.description || '학교 조별과제 파일 아카이빙 & 최신 버전 동기화 스페이스'}
            </p>
          </div>

          <div className="pt-2 border-t border-[#FEE500]/30 text-[11px] text-slate-500 flex justify-between">
            <span>방장: {room.hostName}</span>
            <span>참여인원: {room.members.length}명</span>
          </div>
        </div>

        {/* URL Box */}
        <div className="mt-4 space-y-2">
          <label className="block text-xs font-bold text-slate-700">
            초대 링크
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-600 select-all font-mono"
            />
            <button
              onClick={handleCopyLink}
              className="shrink-0 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? '복사됨' : '복사'}</span>
            </button>
          </div>
          <p className="text-[11px] text-slate-400">
            * 회원가입 없이 링크 클릭만으로 이름을 입력하고 즉시 방에 참여할 수 있습니다.
          </p>
        </div>

        {/* Buttons */}
        <div className="mt-6 space-y-2">
          <button
            onClick={handleKakaoShare}
            className="w-full py-2.5 px-4 bg-[#FEE500] hover:bg-[#FDD835] text-[#3C1E1E] rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-all active:scale-[0.98]"
          >
            <Share2 className="w-4 h-4 text-[#3C1E1E]" />
            <span>카카오톡 메시지로 초대 복사/공유하기</span>
          </button>
          <button
            onClick={onClose}
            className="w-full py-2 rounded-xl text-slate-500 hover:bg-slate-100 text-xs font-medium transition-colors"
          >
            닫기
          </button>
        </div>
      </motion.div>
    </div>
  );
};
