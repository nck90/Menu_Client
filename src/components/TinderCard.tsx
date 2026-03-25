"use client";

import { motion, useMotionValue, useTransform, useAnimation, PanInfo } from "framer-motion";
import { Star, MapPin, Search } from "lucide-react";
import { Restaurant } from "@/store/useRoomStore";

interface TinderCardProps {
  restaurant: Restaurant;
  isActive: boolean;
  onSwipe: (direction: "left" | "right" | "down", id: string) => void;
  index: number;
}

export default function TinderCard({ restaurant, isActive, onSwipe, index }: TinderCardProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const controls = useAnimation();

  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  const opacity = useTransform(x, [-200, -150, 0, 150, 200], [0, 1, 1, 1, 0]);
  const opacityY = useTransform(y, [0, 150, 200], [1, 1, 0]);

  const likeOpacity = useTransform(x, [50, 150], [0, 1]);
  const passOpacity = useTransform(x, [-50, -150], [0, 1]);
  const vetoOpacity = useTransform(y, [50, 150], [0, 1]);

  const handleDragEnd = async (event: any, info: PanInfo) => {
    const threshold = 120;
    
    if (info.offset.y > threshold && Math.abs(info.offset.x) < threshold) {
      await controls.start({ y: 800, opacity: 0, transition: { duration: 0.3 } });
      onSwipe("down", restaurant.id);
      return;
    }

    if (info.offset.x > threshold) {
      await controls.start({ x: 800, opacity: 0, transition: { duration: 0.3 } });
      onSwipe("right", restaurant.id);
      return;
    }

    if (info.offset.x < -threshold) {
      await controls.start({ x: -800, opacity: 0, transition: { duration: 0.3 } });
      onSwipe("left", restaurant.id);
      return;
    }

    controls.start({ x: 0, y: 0, transition: { type: "spring", stiffness: 400, damping: 25 } });
  };

  return (
    <motion.div
      className="absolute top-0 left-0 w-full h-full origin-bottom cursor-grab active:cursor-grabbing"
      style={{
        x,
        y: isActive ? y : 0,
        rotate,
        zIndex: 50 - index,
        scale: 1 - index * 0.04,
        translateY: index * 12,
        opacity: isActive ? Math.min(opacity.get(), opacityY.get()) : 0.4 + (1 - index * 0.2)
      }}
      drag={isActive ? true : false}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      onDragEnd={handleDragEnd}
      animate={controls}
    >
      <div className="relative w-full h-full bg-slate-900 rounded-[2.5rem] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.6)] border border-white/10">
        {/* Image Background */}
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${restaurant.imageUrl})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
        </div>

        {/* Labels Overlay */}
        <div className="absolute inset-0 pointer-events-none p-12 flex items-start justify-center">
            <motion.div className="border-4 border-green-500 text-green-500 px-6 py-2 rounded-2xl rotate-[-20deg] absolute top-12 left-8 bg-black/20 backdrop-blur-sm" style={{ opacity: likeOpacity }}>
                <span className="text-4xl font-black uppercase tracking-tighter">LIKE</span>
            </motion.div>
            <motion.div className="border-4 border-brand text-brand px-6 py-2 rounded-2xl rotate-[20deg] absolute top-12 right-8 bg-black/20 backdrop-blur-sm" style={{ opacity: passOpacity }}>
                <span className="text-4xl font-black uppercase tracking-tighter">PASS</span>
            </motion.div>
            <motion.div className="border-4 border-white text-white px-6 py-2 rounded-2xl absolute bottom-40 bg-black/40 backdrop-blur-md shadow-2xl" style={{ opacity: vetoOpacity }}>
                <span className="text-4xl font-black uppercase tracking-tighter">VETO</span>
            </motion.div>
        </div>

        {/* Info Content */}
        <div className="absolute bottom-0 left-0 right-0 p-8 pt-12">
            <div className="flex flex-col gap-1 mb-4">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-brand">{restaurant.category}</span>
                <h2 className="text-4xl font-black text-white leading-tight drop-shadow-lg">{restaurant.name}</h2>
            </div>
            
            <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10">
                    <Star className="text-yellow-400 fill-yellow-400" size={16} />
                    <span className="text-sm font-black text-white">{restaurant.rating}</span>
                </div>
                <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10">
                    <MapPin className="text-brand" size={16} />
                    <span className="text-sm font-black text-white">{restaurant.distance}m</span>
                </div>
                <div className="ml-auto w-10 h-10 rounded-full bg-brand/20 backdrop-blur-md flex items-center justify-center text-brand border border-brand/30">
                    <Search size={18} />
                </div>
            </div>
        </div>
      </div>
    </motion.div>
  );
}
