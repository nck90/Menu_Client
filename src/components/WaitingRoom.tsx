"use client";

import { motion } from "framer-motion";
import { Share, Play, Users, Crown, Copy, Check, Info } from "lucide-react";
import { useState } from "react";
import { useRoomStore } from "@/store/useRoomStore";
import { cn } from "@/lib/utils";

export default function WaitingRoom({ roomId }: { roomId: string }) {
  const { participants, setStatus } = useRoomStore();
  const [copied, setCopied] = useState(false);

  const handleStart = async () => {
    await setStatus('voting');
  };

  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col min-h-screen p-6 pb-12">
      {/* Header */}
      <div className="pt-12 pb-6 flex flex-col items-center gap-2">
        <h1 className="text-3xl font-black text-white">참여 대기중</h1>
        <p className="text-slate-400 text-sm font-medium">모두 모이면 게임을 시작하세요</p>
      </div>

      {/* Share Box */}
      <motion.div 
        className="glass-morphism rounded-3xl p-5 flex flex-col gap-4 mb-8"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-2 text-brand">
          <Share size={16} />
          <span className="text-xs font-bold uppercase tracking-widest">초대하기</span>
        </div>
        <div className="flex items-stretch gap-2">
          <div className="flex-1 bg-slate-950/50 rounded-xl px-4 py-3 border border-white/5 font-mono text-sm text-slate-300 truncate">
            {`menu.app/r/${roomId}`}
          </div>
          <button 
            onClick={handleCopy}
            className="w-12 bg-white/5 rounded-xl flex items-center justify-center text-slate-300 hover:text-white transition-all active:scale-90"
          >
            {copied ? <Check className="text-green-400" size={20} /> : <Copy size={20} />}
          </button>
        </div>
      </motion.div>

      {/* Participant List */}
      <div className="flex-1 flex flex-col gap-4">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <Users size={18} className="text-slate-400" />
            <span className="text-sm font-bold text-slate-300">참여자</span>
          </div>
          <span className="text-xs px-2 py-1 bg-white/5 text-slate-400 rounded-md border border-white/5">
            {participants.length}명 접속
          </span>
        </div>
        
        <div className="flex flex-col gap-3">
          {participants.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className={cn(
                "p-4 rounded-2xl flex items-center gap-4 border transition-all",
                p.isHost ? "bg-brand/10 border-brand/30 ring-1 ring-brand/10" : "bg-white/5 border-white/5 text-slate-400"
              )}
            >
              <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-xl shadow-inner shadow-black/50 overflow-hidden border border-white/10">
                {p.isHost ? "👑" : "🍔"}
              </div>
              <div className="flex flex-col">
                <span className={cn("font-bold text-slate-200", p.isHost && "text-white")}>
                  {p.nickname}
                </span>
                {p.isHost && (
                  <span className="text-[10px] uppercase tracking-tighter text-brand font-black">Host</span>
                )}
              </div>
              {p.isHost && (
                <div className="ml-auto w-2 h-2 rounded-full bg-brand animate-pulse" />
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Action Button */}
      <motion.div 
        className="pt-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <button
          onClick={handleStart}
          className="w-full relative group overflow-hidden py-5 rounded-2xl font-black text-lg shadow-2xl active:scale-95 transition-transform"
        >
          <div className="absolute inset-0 premium-gradient" />
          <div className="relative flex items-center justify-center gap-3 text-white">
            시작하기
            <Play size={20} className="fill-current" />
          </div>
        </button>
        <p className="text-center text-[11px] text-slate-500 mt-4 flex items-center justify-center gap-1.5">
          <Info size={12} />
          참여자가 2명 이상일 때 시작할 수 있습니다.
        </p>
      </motion.div>
    </div>
  );
}
