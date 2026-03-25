"use client";

import { motion } from "framer-motion";
import { useRoomStore, Restaurant } from "@/store/useRoomStore";
import { Map, Share, RotateCcw, Utensils, Star, MapPin, Award } from "lucide-react";
import { useState, useEffect } from "react";

export default function ResultRoom({ roomId }: { roomId: string }) {
  const { restaurants, setStatus } = useRoomStore();
  const [winner, setWinner] = useState<Restaurant | null>(null);

  useEffect(() => {
    if (restaurants.length > 0) {
      const randomIdx = Math.floor(Math.random() * restaurants.length);
      setWinner(restaurants[randomIdx]);
    }
  }, [restaurants]);

  if (!winner) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8 text-center gap-6">
        <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center text-slate-700">
            <Utensils size={48} />
        </div>
        <div>
            <h2 className="text-2xl font-black text-white mb-2">후보가 없습니다</h2>
            <p className="text-slate-500 text-sm">모든 식당이 Veto 당했거나 설정에 오류가 있습니다.</p>
        </div>
        <button 
          onClick={() => setStatus('waiting')}
          className="px-8 py-4 bg-brand rounded-2xl text-white font-black flex items-center gap-2 shadow-xl shadow-brand/20 active:scale-95"
        >
          <RotateCcw size={18} />
          재시작하기
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen p-6 pt-16">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-brand/10 rounded-full border border-brand/20 text-brand font-black text-xs uppercase tracking-widest mb-4">
            <Award size={14} />
            Today's Match
        </div>
        <h1 className="text-4xl font-black text-white leading-tight">
          완벽한 선택입니다!
        </h1>
      </motion.div>

      {/* Winner Card */}
      <motion.div 
        className="glass-morphism rounded-[2.5rem] overflow-hidden border border-white/10 shadow-3xl mb-12"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <div className="h-64 relative">
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${winner.imageUrl})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent" />
        </div>
        
        <div className="p-8 pt-0 relative -mt-12">
            <div className="flex justify-between items-end mb-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-brand block mb-1">{winner.category}</span>
                <h2 className="text-3xl font-black text-white drop-shadow-lg">{winner.name}</h2>
              </div>
            </div>
            
            <div className="flex gap-4 p-4 bg-black/30 backdrop-blur-md rounded-2xl border border-white/5 mb-8">
              <div className="flex flex-col items-center flex-1 border-r border-white/10">
                <span className="text-[10px] font-bold text-slate-500 uppercase mb-1">Rating</span>
                <div className="flex items-center gap-1">
                    <Star className="text-yellow-400 fill-yellow-400" size={14} />
                    <span className="text-lg font-black text-white">{winner.rating}</span>
                </div>
              </div>
              <div className="flex flex-col items-center flex-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase mb-1">Distance</span>
                <div className="flex items-center gap-1">
                    <MapPin className="text-brand" size={14} />
                    <span className="text-lg font-black text-white">{winner.distance}m</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <a 
                href={`https://map.naver.com/v5/search/${encodeURIComponent(winner.name)}`}
                target="_blank"
                rel="noreferrer"
                className="w-full py-4 bg-[#03C75A] hover:bg-[#03C75A]/90 text-white rounded-2xl font-black transition-all flex justify-center items-center gap-3 active:scale-95"
              >
                <Map size={20} />
                네이버맵으로 길찾기
              </a>
              <button className="w-full py-4 bg-white/5 hover:bg-white/10 text-slate-300 rounded-2xl font-bold transition-all flex justify-center items-center gap-3 border border-white/10 active:scale-95">
                <Share size={20} />
                결과 공유하기
              </button>
            </div>
        </div>
      </motion.div>

      <div className="mt-auto mb-8 text-center">
        <button 
          onClick={() => setStatus('waiting')}
          className="text-slate-500 hover:text-slate-300 transition-colors text-sm font-bold flex items-center justify-center gap-2 mx-auto"
        >
          <RotateCcw size={16} />
          다시 결정하기
        </button>
      </div>
    </div>
  );
}
