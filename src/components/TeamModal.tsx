import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Users, Shield, User, Check, Edit2 } from 'lucide-react';
import { Room } from '../types';
import { formatKoreanDateTime } from '../utils/date';

interface TeamModalProps {
  room: Room;
  currentNickname: string;
  currentClientId: string;
  onClose: () => void;
  onUpdateNickname: (newNickname: string) => void;
}

export const TeamModal: React.FC<TeamModalProps> = ({
  room,
  currentNickname,
  currentClientId,
  onClose,
  onUpdateNickname,
}) => {
  const [nicknameInput, setNicknameInput] = useState(currentNickname);
  const [isEditing, setIsEditing] = useState(false);

  const handleSaveNickname = (e: React.FormEvent) => {
    e.preventDefault();
    if (nicknameInput.trim()) {
      onUpdateNickname(nicknameInput.trim());
      setIsEditing(false);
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
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-800 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                조원 목록 & 내 프로필
              </h2>
              <p className="text-xs text-slate-500">
                총 {room.members.length}명의 팀원이 참여 중입니다.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* My Nickname Management */}
        <div className="my-4 p-4 rounded-xl bg-teal-50/70 border border-teal-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-teal-950">
              내 닉네임 (현재 방에서 사용 중)
            </span>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="text-xs text-teal-700 hover:text-teal-900 font-semibold flex items-center gap-1"
              >
                <Edit2 className="w-3 h-3" />
                <span>수정</span>
              </button>
            )}
          </div>

          {isEditing ? (
            <form onSubmit={handleSaveNickname} className="flex items-center gap-2 mt-1">
              <input
                type="text"
                maxLength={12}
                value={nicknameInput}
                onChange={(e) => setNicknameInput(e.target.value)}
                className="flex-1 bg-white border border-teal-300 rounded-lg px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                autoFocus
              />
              <button
                type="submit"
                className="px-3 py-1.5 bg-teal-800 text-white rounded-lg text-xs font-semibold hover:bg-teal-900"
              >
                저장
              </button>
              <button
                type="button"
                onClick={() => {
                  setNicknameInput(currentNickname);
                  setIsEditing(false);
                }}
                className="px-3 py-1.5 bg-slate-200 text-slate-700 rounded-lg text-xs hover:bg-slate-300"
              >
                취소
              </button>
            </form>
          ) : (
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-teal-800 text-white font-bold text-xs flex items-center justify-center">
                {currentNickname.slice(0, 1)}
              </div>
              <span className="text-sm font-bold text-slate-900">
                {currentNickname}
              </span>
              <span className="text-[11px] text-teal-700 font-medium">
                (브라우저 고유 ID로 자동 연동)
              </span>
            </div>
          )}
        </div>

        {/* Member List */}
        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
          <label className="block text-xs font-bold text-slate-700 mb-1">
            참여자 목록
          </label>

          {room.members.map((member) => {
            const isMe = member.clientId === currentClientId;
            const isHost = member.role === 'host' || member.clientId === room.hostClientId;

            return (
              <div
                key={member.clientId + member.name}
                className={`p-3 rounded-xl border flex items-center justify-between ${
                  isMe ? 'bg-slate-50 border-slate-300/80' : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  {member.avatarUrl ? (
                    <img
                      src={member.avatarUrl}
                      alt={member.name}
                      className="w-8 h-8 rounded-full object-cover border border-slate-200"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center">
                      {member.name.slice(0, 1)}
                    </div>
                  )}

                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-slate-900">
                        {member.name}
                      </span>
                      {isMe && (
                        <span className="text-[10px] bg-teal-100 text-teal-900 font-bold px-1.5 py-0.2 rounded">
                          나
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400">
                      참여일: {formatKoreanDateTime(member.joinedAt).split('오')[0]}
                    </span>
                  </div>
                </div>

                <div>
                  {isHost ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                      <Shield className="w-3 h-3 text-amber-600" />
                      HOST
                    </span>
                  ) : (
                    <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                      MEMBER
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-5 pt-3 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold"
          >
            확인
          </button>
        </div>
      </motion.div>
    </div>
  );
};
