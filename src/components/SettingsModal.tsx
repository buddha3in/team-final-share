import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Settings, Shield, Trash2, Calendar, Clock, AlertTriangle, LogOut } from 'lucide-react';
import { Room } from '../types';

interface SettingsModalProps {
  room: Room;
  isHost: boolean;
  onClose: () => void;
  onUpdateRoom: (updatedData: { title: string; description: string; deadlineIso: string }) => void;
  onDeleteRoom: () => void;
  onLeaveRoom: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  room,
  isHost,
  onClose,
  onUpdateRoom,
  onDeleteRoom,
  onLeaveRoom,
}) => {
  const deadlineDate = new Date(room.deadline);
  const year = deadlineDate.getFullYear();
  const month = (deadlineDate.getMonth() + 1).toString().padStart(2, '0');
  const day = deadlineDate.getDate().toString().padStart(2, '0');
  const hours = deadlineDate.getHours().toString().padStart(2, '0');
  const minutes = deadlineDate.getMinutes().toString().padStart(2, '0');

  const [title, setTitle] = useState(room.title);
  const [description, setDescription] = useState(room.description || '');
  const [dateStr, setDateStr] = useState(`${year}-${month}-${day}`);
  const [timeStr, setTimeStr] = useState(`${hours}:${minutes}`);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const deadlineIso = new Date(`${dateStr}T${timeStr || '23:59'}:00`).toISOString();
    onUpdateRoom({
      title: title.trim(),
      description: description.trim(),
      deadlineIso,
    });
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
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                과제 방 설정
              </h2>
              <p className="text-xs text-slate-500">
                {isHost ? '방장 권한으로 과제 정보를 관리합니다.' : '과제 방 세부 정보 조회'}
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

        {isHost ? (
          <form onSubmit={handleSave} className="space-y-4 my-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                과제명
              </label>
              <input
                type="text"
                required
                maxLength={30}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                과제 설명
              </label>
              <input
                type="text"
                maxLength={50}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                마감 일시
              </label>
              <div className="grid grid-cols-2 gap-2">
                <div className="relative">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="date"
                    required
                    value={dateStr}
                    onChange={(e) => setDateStr(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl pl-8 pr-2 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
                <div className="relative">
                  <Clock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="time"
                    required
                    value={timeStr}
                    onChange={(e) => setTimeStr(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl pl-8 pr-2 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50"
              >
                취소
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-teal-800 hover:bg-teal-900 text-white rounded-xl text-xs font-semibold"
              >
                변경사항 저장
              </button>
            </div>

            {/* Danger Zone */}
            <div className="mt-6 pt-4 border-t border-rose-100">
              <p className="text-xs font-bold text-rose-900 mb-2">위험 구역</p>
              {!showDeleteConfirm ? (
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="w-full py-2 px-3 border border-rose-200 text-rose-700 hover:bg-rose-50 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>과제 방 삭제하기</span>
                </button>
              ) : (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 space-y-2">
                  <div className="flex items-start gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>정말 이 과제 방을 삭제하시겠습니까? 업로드된 파일과 기록이 모두 제거됩니다.</span>
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowDeleteConfirm(false)}
                      className="px-3 py-1 bg-white border border-slate-200 rounded-lg text-slate-700 text-xs font-medium"
                    >
                      취소
                    </button>
                    <button
                      type="button"
                      onClick={onDeleteRoom}
                      className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold"
                    >
                      삭제 확인
                    </button>
                  </div>
                </div>
              )}
            </div>
          </form>
        ) : (
          <div className="py-4 space-y-4">
            <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1.5 text-slate-700">
              <p><span className="font-bold text-slate-900">과제명:</span> {room.title}</p>
              <p><span className="font-bold text-slate-900">방장:</span> {room.hostName}</p>
              <p><span className="font-bold text-slate-900">마감일:</span> {dateStr} {timeStr}</p>
              <p className="text-slate-400 text-[11px] mt-2">
                * 방 제목 및 마감일 수정은 방장(HOST)만 가능합니다.
              </p>
            </div>

            <button
              onClick={onLeaveRoom}
              className="w-full py-2.5 px-4 border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>과제 목록으로 나가기</span>
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};
