import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Layers, ArrowRight, Shield, Sparkles, Users, CheckCircle, Clock } from 'lucide-react';
import { Room } from '../types';
import { calculateDDay } from '../utils/date';

interface LandingJoinViewProps {
  targetRoom: Room | null;
  defaultNickname: string;
  onJoinRoom: (roomId: string, nickname: string) => void;
  onGoToProjects: () => void;
  onOpenCreateModal: () => void;
}

export const LandingJoinView: React.FC<LandingJoinViewProps> = ({
  targetRoom,
  defaultNickname,
  onJoinRoom,
  onGoToProjects,
  onOpenCreateModal,
}) => {
  const [nickname, setNickname] = useState(defaultNickname || '');
  const [error, setError] = useState<string | null>(null);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim()) {
      setError('이름(닉네임)을 입력해주세요.');
      return;
    }
    if (targetRoom) {
      onJoinRoom(targetRoom.id, nickname.trim());
    }
  };

  const dday = targetRoom ? calculateDDay(targetRoom.deadline) : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-teal-50/30 to-slate-100 flex flex-col justify-between p-6">
      {/* Brand Header */}
      <header className="max-w-6xl mx-auto w-full flex items-center justify-between py-3 sm:py-4">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-teal-900 text-white flex items-center justify-center font-bold shadow-md shadow-teal-950/20 shrink-0">
            <Layers className="w-4 h-4 sm:w-5 sm:h-5 text-teal-300" />
          </div>
          <div>
            <span className="font-extrabold text-slate-900 text-base sm:text-lg tracking-tight block">
              TeamFinalShare
            </span>
            <span className="text-[10px] sm:text-[11px] block text-teal-800 font-bold -mt-0.5 tracking-wider uppercase">
              Academic Workspace
            </span>
          </div>
        </div>

        <button
          onClick={onGoToProjects}
          className="text-xs font-semibold text-slate-600 hover:text-teal-900 px-3 py-1.5 rounded-lg border border-slate-200 bg-white/80 hover:bg-white transition-all shadow-2xs min-h-[36px] flex items-center"
        >
          내 과제 방 목록 →
        </button>
      </header>

      {/* Center Content */}
      <main className="max-w-md w-full mx-auto my-auto py-4 sm:py-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xl shadow-slate-200/50"
        >
          {targetRoom ? (
            /* Case A: Invited to a specific room */
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="px-2.5 py-1 rounded-full bg-teal-100 text-teal-900 text-xs font-bold">
                  {dday?.isExpired ? '과제 마감됨' : `${dday?.formattedBadge} 진행중`}
                </span>
                <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
                  <Users className="w-3 h-3 text-slate-400" />
                  {targetRoom.members.length}명 참여중
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mb-1 break-words">
                {targetRoom.title}
              </h2>
              <p className="text-xs text-slate-600 mb-5 leading-relaxed break-words">
                {targetRoom.description || '학교 조별과제 파일 아카이빙 & 실시간 버전 동기화 스페이스'}
              </p>

              <div className="p-3.5 sm:p-4 rounded-2xl bg-teal-50/70 border border-teal-100 mb-5">
                <p className="text-xs font-bold text-teal-950 mb-1">
                  '{targetRoom.title}'에 참여합니다.
                </p>
                <p className="text-[11px] text-teal-800 leading-relaxed">
                  회원가입 없이 사용할 이름(닉네임)만 입력하면 즉시 입장할 수 있습니다.
                </p>
              </div>

              {error && (
                <div className="mb-4 p-3 rounded-xl bg-rose-50 text-rose-700 text-xs border border-rose-200">
                  {error}
                </div>
              )}

              <form onSubmit={handleJoin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    참여자 이름 (닉네임)
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={10}
                    value={nickname}
                    onChange={(e) => {
                      setNickname(e.target.value);
                      setError(null);
                    }}
                    placeholder="예: 홍길동 (최대 10자)"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 transition-all min-h-[44px]"
                    autoFocus
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 px-4 bg-[#065f46] hover:bg-[#044e3d] active:scale-[0.98] text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-md shadow-emerald-950/20 transition-all min-h-[48px]"
                >
                  <span>과제 방 입장하기</span>
                  <ArrowRight className="w-4 h-4 text-emerald-300" />
                </button>
              </form>
            </div>
          ) : (
            /* General Welcome / Hub */
            <div className="text-center">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-teal-800 text-white flex items-center justify-center font-bold text-xl shadow-lg shadow-teal-950/20 mb-4">
                <Layers className="w-7 h-7 text-teal-300" />
              </div>

              <h2 className="text-2xl font-black text-slate-900 tracking-tight mb-2">
                TeamFinalShare
              </h2>
              <p className="text-xs text-slate-600 mb-6 leading-relaxed">
                단톡방 파일 만료 걱정 없는 학교 조별과제 아카이빙 & 협업 스페이스
              </p>

              <div className="space-y-3">
                <button
                  onClick={onOpenCreateModal}
                  className="w-full py-3.5 px-4 bg-[#065f46] hover:bg-[#044e3d] text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-md shadow-emerald-950/20 transition-all active:scale-[0.98] min-h-[48px]"
                >
                  <span>+ 새 과제 방 만들기</span>
                </button>

                <button
                  onClick={onGoToProjects}
                  className="w-full py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs rounded-xl transition-all min-h-[44px]"
                >
                  내 과제 목록 바로가기
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </main>

      {/* Footer Features Info */}
      <footer className="max-w-4xl mx-auto w-full text-center py-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-500 font-medium">
          <div className="flex items-center justify-center gap-1.5">
            <CheckCircle className="w-4 h-4 text-teal-700" />
            <span>무로그인 UUID 즉시 세션 유지</span>
          </div>
          <div className="flex items-center justify-center gap-1.5">
            <CheckCircle className="w-4 h-4 text-teal-700" />
            <span>3종 핵심 파일 버전 관리 & 롤백</span>
          </div>
          <div className="flex items-center justify-center gap-1.5">
            <CheckCircle className="w-4 h-4 text-teal-700" />
            <span>실시간 D-Day 타이머 & 카톡 공유</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
