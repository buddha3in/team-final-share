import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Calendar, Clock, Plus, Shield } from 'lucide-react';

interface CreateRoomModalProps {
  initialNickname: string;
  onClose: () => void;
  onCreate: (data: {
    title: string;
    description: string;
    deadlineIso: string;
    creatorNickname: string;
  }) => Promise<void> | void;
}

export const CreateRoomModal: React.FC<CreateRoomModalProps> = ({
  initialNickname,
  onClose,
  onCreate,
}) => {
  // Default deadline 7 days later at 23:59
  const defaultDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const year = defaultDate.getFullYear();
  const month = (defaultDate.getMonth() + 1).toString().padStart(2, '0');
  const day = defaultDate.getDate().toString().padStart(2, '0');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dateStr, setDateStr] = useState(`${year}-${month}-${day}`);
  const [timeStr, setTimeStr] = useState('23:59');
  const [nickname, setNickname] = useState(
    initialNickname.includes('(방장)') ? initialNickname : `${initialNickname} (방장)`
  );
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!title.trim()) {
      setError('과제명을 입력해주세요.');
      return;
    }
    if (!dateStr) {
      setError('마감 날짜를 선택해주세요.');
      return;
    }
    if (!nickname.trim()) {
      setError('사용할 닉네임을 입력해주세요.');
      return;
    }

    const deadlineDate = new Date(`${dateStr}T${timeStr || '23:59'}:00`);
    if (isNaN(deadlineDate.getTime())) {
      setError('올바른 마감 일시를 선택해주세요.');
      return;
    }
    if (deadlineDate.getTime() <= Date.now()) {
      setError('마감일은 현재 이후 시점으로 설정해야 합니다.');
      return;
    }

    const deadlineIso = deadlineDate.toISOString();

    try {
      setIsSubmitting(true);
      setError(null);
      await onCreate({
        title: title.trim(),
        description: description.trim(),
        deadlineIso,
        creatorNickname: nickname.trim(),
      });
      // Close modal on success
      onClose();
    } catch (err: any) {
      setError(err?.message || '과제 방 생성 중 오류가 발생했습니다.');
      setIsSubmitting(false);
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
          <h2 className="text-lg font-bold text-slate-900">
            새 과제 방 만들기
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 text-rose-700 text-xs border border-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 과제명 */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              과제명 <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              maxLength={30}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError(null);
              }}
              placeholder="예: 2학년 3반 1조 과학탐구 보고서"
              className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 transition-all"
            />
          </div>

          {/* 과제 설명 (선택) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              과제 요약 / 부제목 <span className="text-slate-400 font-normal">(선택)</span>
            </label>
            <input
              type="text"
              maxLength={50}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="예: 기말 프로젝트 - 시장 구조 분석 및 설문 리포트"
              className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 transition-all"
            />
          </div>

          {/* 마감 일시 (Date & Time Picker) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              마감 일시 <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="date"
                  required
                  value={dateStr}
                  onChange={(e) => setDateStr(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 transition-all"
                />
              </div>

              <div className="relative">
                <Clock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="time"
                  required
                  value={timeStr}
                  onChange={(e) => setTimeStr(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 transition-all"
                />
              </div>
            </div>
          </div>

          {/* 내 닉네임 */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              내 닉네임 <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              maxLength={15}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="이름 또는 닉네임"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 transition-all"
            />
            <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
              <Shield className="w-3 h-3 text-teal-700" />
              <span>방장 권한으로 기본 설정됩니다.</span>
            </p>
          </div>

          {/* Footer CTA */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold text-xs transition-colors disabled:opacity-50"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 bg-[#065f46] hover:bg-[#044e3d] text-white rounded-xl font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-all active:scale-[0.98] disabled:opacity-75 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  <span>생성 중...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 text-emerald-300" />
                  <span>과제 방 만들기</span>
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
