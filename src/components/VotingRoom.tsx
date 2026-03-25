"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRoomStore } from "@/store/useRoomStore";
import TinderCard from "./TinderCard";
import { X, Heart, Ban, ChevronLeft } from "lucide-react";

export default function VotingRoom({ roomId }: { roomId: string }) {
  const { participants, restaurants, swipeRestaurant, setStatus } = useRoomStore();
  const [currentIndex, setCurrentIndex] = useState(0); 

  const activeRestaurants = restaurants.slice(currentIndex, currentIndex + 5);

  const handleSwipe = (direction: "left" | "right" | "down", id: string) => {
    setCurrentIndex((prev) => prev + 1);
    swipeRestaurant(direction, id); // real-time veto sync
    
    if (currentIndex + 1 >= restaurants.length) {
      setTimeout(() => setStatus("result"), 800);
    }
  };

  const triggerSwipe = (direction: "left" | "right" | "down") => {
    if (activeRestaurants.length === 0) return;
    const currentId = activeRestaurants[0].id;
    handleSwipe(direction, currentId);
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden p-6 relative">
      {/* Dynamic Header */}
      <div className="flex items-center justify-between pb-4 pt-4 z-20">
        <button onClick={() => setStatus('waiting')} className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center text-slate-400">
            <ChevronLeft size={20} />
        </button>
        <div className="flex gap-2">
            <div className="bg-slate-900 border border-white/10 px-3 py-1.5 rounded-full flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-brand animate-pulse" />
                <span className="text-xs font-bold text-slate-200">{restaurants.length - currentIndex}개 남음</span>
            </div>
        </div>
        <div className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center text-slate-400">
            <span className="text-[10px] font-black">{participants.length}P</span>
        </div>
      </div>

      {/* Card Stack Area - Increased priority and safe spacing */}
      <div className="flex-1 relative w-full mb-8 mt-4 flex items-center justify-center">
        <AnimatePresence mode="popLayout">
          {restaurants.length - currentIndex > 0 ? (
            activeRestaurants.map((restaurant, i) => (
               <TinderCard
                 key={restaurant.id}
                 restaurant={restaurant}
                 isActive={i === 0}
                 index={i}
                 onSwipe={handleSwipe}
               />
             ))
          ) : (
            <motion.div 
               initial={{ opacity: 0, scale: 0.9 }}
               animate={{ opacity: 1, scale: 1 }}
               className="flex flex-col items-center gap-4 text-center"
            >
                <div className="w-16 h-16 border-4 border-brand/20 border-t-brand rounded-full animate-spin" />
                <p className="text-slate-400 font-bold tracking-tight">모두의 선택을 기다리는 중...</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Premium Action Controls */}
      <div className="pb-10 pt-4 flex justify-center items-center gap-6 z-20">
        <button 
          onClick={() => triggerSwipe("left")}
          className="w-16 h-16 bg-white/5 backdrop-blur-xl rounded-full flex items-center justify-center text-slate-400 border border-white/10 shadow-xl transition-all active:scale-90 hover:text-white"
        >
          <X size={28} strokeWidth={2.5} />
        </button>
        
        <button 
          onClick={() => triggerSwipe("down")}
          className="group relative w-20 h-20 flex items-center justify-center active:scale-95 transition-transform"
        >
          <div className="absolute inset-0 bg-slate-900 rounded-full border-2 border-slate-700 shadow-2xl transition-all group-hover:bg-black group-hover:border-brand/40" />
          <div className="relative flex flex-col items-center">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 group-hover:text-brand mb-1">Veto</span>
            <Ban size={24} strokeWidth={2.5} className="text-slate-400 group-hover:text-brand" />
          </div>
        </button>
        
        <button 
          onClick={() => triggerSwipe("right")}
          className="w-16 h-16 bg-white/5 backdrop-blur-xl rounded-full flex items-center justify-center text-brand border border-brand/20 shadow-xl transition-all active:scale-90 hover:bg-brand/10"
        >
          <Heart size={28} strokeWidth={2.5} className="fill-brand" />
        </button>
      </div>
    </div>
  );
}
