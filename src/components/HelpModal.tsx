import React from 'react';
import { motion } from 'motion/react';
import { X, HelpCircle, Shield, RotateCcw, Clock, Share2, Layers } from 'lucide-react';

interface HelpModalProps {
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="bg-white rounded-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto p-6 shadow-2xl border border-slate-200"
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-800 flex items-center justify-center">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                SyncTeam 사용 가이드
              </h2>
              <p className="text-xs text-slate-500">
                학교 조별과제 파일 아카이빙 & 실시간 버전 동기화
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

        <div className="space-y-4 my-4 text-xs text-slate-700 leading-relaxed">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
            <p className="font-bold text-slate-900 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-teal-800 text-white font-bold text-[10px] flex items-center justify-center">1</span>
              무로그인 즉시 참여 & 카톡 공유
            </p>
            <p className="text-slate-600 pl-6">
              별도의 회원가입 없이 브라우저 고유 식별자(UUID)로 세션이 유지됩니다. 상단의 '카카오톡 공유' 또는 '링크 복사'로 팀원들을 단톡방에서 바로 초대할 수 있습니다.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
            <p className="font-bold text-slate-900 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-teal-800 text-white font-bold text-[10px] flex items-center justify-center">2</span>
              3종 핵심 파일 분류 (회의록 / 자료조사 / 보고서)
            </p>
            <p className="text-slate-600 pl-6">
              카카오톡 단톡방의 파일 만료 걱정 없이 언제든지 최신 파일을 원클릭으로 다운로드받을 수 있습니다.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
            <p className="font-bold text-slate-900 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-teal-800 text-white font-bold text-[10px] flex items-center justify-center">3</span>
              버전 자동 관리 (v1 → v2) 및 원클릭 롤백
            </p>
            <p className="text-slate-600 pl-6">
              새 버전을 올릴 때마다 버전이 자동 증가하며 수정 메모가 기록됩니다. 과거 버전을 열람하거나 이전 파일로 즉시 롤백할 수 있습니다.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
            <p className="font-bold text-slate-900 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-teal-800 text-white font-bold text-[10px] flex items-center justify-center">4</span>
              용량 제한 및 마감일 D-Day 처리
            </p>
            <p className="text-slate-600 pl-6">
              단일 파일 최대 50MB까지 지원하며 실행 파일(.exe 등)은 자동 차단됩니다. 마감 기한이 지난 과제 방은 안전하게 다운로드 전용(읽기 모드)으로 보관됩니다.
            </p>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold"
          >
            확인했습니다
          </button>
        </div>
      </motion.div>
    </div>
  );
};
