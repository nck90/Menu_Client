"use client";

import { useEffect, useState } from "react";
import { useRoomStore } from "@/store/useRoomStore";
import WaitingRoom from "@/components/WaitingRoom";
import VotingRoom from "@/components/VotingRoom";
import ResultRoom from "@/components/ResultRoom";
import { use } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function RoomPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: roomId } = use(params);
  const { status, joinRoom, subscribeToRoom, isLoading, error } = useRoomStore();
  const [nicknameSet, setNicknameSet] = useState(false);
  const [nickname, setNickname] = useState("");

  useEffect(() => {
    if (nicknameSet) {
      joinRoom(roomId, nickname);
      subscribeToRoom(roomId);
    }
  }, [roomId, nicknameSet, joinRoom, subscribeToRoom, nickname]);

  if (!nicknameSet) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8 text-center bg-slate-950">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-morphism p-10 rounded-[2.5rem] w-full max-w-sm border border-white/10"
        >
          <div className="w-20 h-20 bg-brand rounded-2xl flex items-center justify-center text-4xl mb-6 mx-auto shadow-2xl">
            👋
          </div>
          <h1 className="text-3xl font-black text-white mb-2">반가워요!</h1>
          <p className="text-slate-400 mb-8 text-sm">방에 참여하기 위해 닉네임을 알려주세요.</p>
          
          <input 
            type="text" 
            placeholder="닉네임 입력 (예: 먹방왕)" 
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            className="w-full bg-slate-900 border border-white/5 rounded-2xl p-5 mb-6 text-white focus:outline-none focus:ring-2 focus:ring-brand/50 transition-all font-bold"
            onKeyDown={(e) => e.key === 'Enter' && nickname && setNicknameSet(true)}
          />
          
          <button 
            onClick={() => nickname && setNicknameSet(true)}
            disabled={!nickname}
            className="w-full py-5 premium-gradient rounded-2xl font-black text-white shadow-xl active:scale-95 transition-all disabled:opacity-50"
          >
            입장하기
          </button>
        </motion.div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-950">
        <div className="w-10 h-10 border-4 border-brand/20 border-t-brand rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8 text-center bg-slate-950">
        <h1 className="text-2xl font-bold text-red-500 mb-4">Error</h1>
        <p className="text-slate-400">{error}</p>
        <button onClick={() => window.location.reload()} className="mt-8 text-brand underline">Retry</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <AnimatePresence mode="wait">
        {status === "waiting" && (
          <motion.div key="waiting" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <WaitingRoom roomId={roomId} />
          </motion.div>
        )}
        {status === "voting" && (
          <motion.div key="voting" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <VotingRoom roomId={roomId} />
          </motion.div>
        )}
        {status === "result" && (
          <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <ResultRoom roomId={roomId} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
