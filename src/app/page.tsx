"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Users, ChevronRight, UtensilsCrossed, Sparkles, Navigation, RefreshCw, Search, MapPin, Target, LocateFixed } from "lucide-react";
import { useRoomStore } from "@/store/useRoomStore";
import { cn, generateRoomId } from "@/lib/utils";

const RADIUS_OPTIONS = [
  { label: "걸어서 (500m)", value: 500, icon: "🚶" },
  { label: "조금 멀리 (1km)", value: 1000, icon: "🚲" },
  { label: "차타/택시 (3km)", value: 3000, icon: "🚗" },
];

export default function Home() {
  const router = useRouter();
  const [radius, setRadius] = useState(1000);
  const [isCreating, setIsCreating] = useState(false);
  const [location, setLocation] = useState<{ lat: number, lng: number } | null>(null);
  const [cityName, setCityName] = useState<string>("위치 찾는 중...");
  const [locSource, setLocSource] = useState<'gps' | 'ip' | 'manual' | 'none'>('none');
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const { createRoom } = useRoomStore();


  const fetchAddressName = useCallback(async (lat: number, lng: number) => {
    try {
      const resp = await fetch(`/api/geocode?lat=${lat}&lng=${lng}`);
      const data = await resp.json();
      if (data.documents && data.documents.length > 0) {
        const addr = data.documents.find((d: any) => d.region_type === 'H') || data.documents[0];
        setCityName(addr.address_name);
      }
    } catch (e) {
      console.error("Reverse geocoding failed:", e);
    }
  }, []);

  const fetchLocation = useCallback(async () => {
    setLocSource('none');
    setCityName("위치 찾는 중...");
    
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setLocation({ lat, lng });
          setLocSource('gps');
          fetchAddressName(lat, lng);
        },
        async (err) => {
          console.warn("GPS failed, falling back to IP:", err.message);
          await fetchIpLocation();
        },
        { timeout: 5000, enableHighAccuracy: true, maximumAge: 60000 }
      );
    } else {
      await fetchIpLocation();
    }
  }, [fetchAddressName]);

  const fetchIpLocation = async () => {
    try {
      const resp = await fetch('https://ipapi.co/json/');
      const data = await resp.json();
      if (data.latitude && data.longitude) {
        const lat = data.latitude;
        const lng = data.longitude;
        setLocation({ lat, lng });
        setLocSource('ip');
        fetchAddressName(lat, lng);
      } else {
        throw new Error("Invalid IP data");
      }
    } catch (e) {
      const lat = 37.5665;
      const lng = 126.9780;
      setLocation({ lat, lng });
      setLocSource('manual');
      setCityName("서울 (기본값)");
    }
  };

  useEffect(() => {
    fetchLocation();
  }, [fetchLocation]);

  const handleSearch = async () => {
    if (!searchQuery) return;
    setIsSearching(true);
    try {
        const resp = await fetch(`/api/search?query=${encodeURIComponent(searchQuery)}`);
        const data = await resp.json();
        if (data.documents && data.documents.length > 0) {
            const first = data.documents[0];
            const lat = parseFloat(first.y);
            const lng = parseFloat(first.x);
            setLocation({ lat, lng });
            setLocSource('manual');
            setCityName(first.place_name || searchQuery);
            setShowSearch(false);
        } else {
            alert("결과가 없습니다. 지역명이나 장소명을 정확히 입력해주세요.");
        }
    } catch (e) {
        alert("검색에 실패했습니다.");
    } finally {
        setIsSearching(false);
    }
  };

  const handleCreateRoom = async () => {
    const finalLoc = location || { lat: 37.5665, lng: 126.9780 };
    setIsCreating(true);
    try {
      const roomId = generateRoomId();
      await createRoom(radius, finalLoc.lat, finalLoc.lng, roomId);
      router.push(`/room/${roomId}`);
    } catch (e) {
      alert("방 생성에 실패했습니다.");
      setIsCreating(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen p-8 pt-16 pb-32">
      {/* Hero Section */}
      <motion.div 
        className="flex flex-col items-center mb-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="relative mb-6">
          <motion.div 
            className="absolute -inset-4 bg-brand/20 rounded-full blur-xl"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 4, repeat: Infinity }}
          />
          <div className="w-20 h-20 premium-gradient rounded-3xl flex items-center justify-center shadow-2xl relative z-10">
            <UtensilsCrossed size={40} className="text-white" />
          </div>
          <motion.div 
            className="absolute -top-2 -right-2 bg-slate-800 p-1.5 rounded-lg border border-white/10 shadow-lg"
            animate={{ rotate: [0, 15, -15, 0] }}
            transition={{ duration: 5, repeat: Infinity }}
          >
            <Sparkles size={16} className="text-yellow-400" />
          </motion.div>
        </div>
        
        <h1 className="text-4xl font-black tracking-tight mb-2 text-white text-center">
          Menu Decider
        </h1>
        <p className="text-slate-400 text-center text-[13px] leading-relaxed max-w-[240px]">
          가장 가까운 맛집부터<br/>함께 한입씩 골라보세요
        </p>
      </motion.div>

      {/* Configuration Card */}
      <div className="flex flex-col gap-6 max-w-sm mx-auto w-full">
        {/* Radius Card */}
        <div className="glass-morphism rounded-3xl p-6 border border-white/5 shadow-2xl">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-brand/10 rounded-xl">
                  <Navigation size={18} className="text-brand rotate-45" />
              </div>
              <h2 className="text-lg font-bold text-slate-100">탐색 범위</h2>
            </div>
            
            <button 
                onClick={() => setShowSearch(!showSearch)}
                className={cn(
                    "p-2 rounded-xl transition-all",
                    showSearch ? "bg-brand/20 text-brand" : "bg-white/5 text-slate-400 hover:bg-white/10"
                )}
            >
                <Search size={18} />
            </button>
          </div>
          
          <div className="flex flex-col gap-3">
            {RADIUS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setRadius(opt.value)}
                className={cn(
                  "group relative p-4 rounded-2xl border transition-all duration-300 flex items-center gap-4 overflow-hidden",
                  radius === opt.value 
                    ? "border-brand/40 bg-brand/10 ring-1 ring-brand/20" 
                    : "border-white/5 bg-white/5 hover:bg-white/10 text-slate-400"
                )}
              >
                <span className="text-xl">{opt.icon}</span>
                <span className={cn(
                  "font-bold transition-colors",
                  radius === opt.value ? "text-white" : "text-slate-400"
                )}>
                  {opt.label}
                </span>
                
                {radius === opt.value && (
                  <motion.div 
                    layoutId="selection-glow"
                    className="absolute inset-y-0 left-0 w-1 bg-brand"
                  />
                )}
              </button>
            ))}
          </div>

          <AnimatePresence>
            {showSearch && (
                <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="mt-6 pt-6 border-t border-white/5 overflow-hidden"
                >
                    <div className="relative">
                        <input 
                            type="text" 
                            placeholder="동네 이름이나 장소 입력 (예: 홍대입구)"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            className="w-full bg-slate-900 border border-white/10 rounded-2xl py-3.5 pl-4 pr-12 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-brand/50 transition-all shadow-inner"
                        />
                        <button 
                            onClick={handleSearch}
                            disabled={isSearching}
                            className="absolute right-2 top-2 p-1.5 bg-brand/10 hover:bg-brand/20 rounded-xl text-brand transition-colors disabled:opacity-50"
                        >
                            {isSearching ? <RefreshCw size={18} className="animate-spin" /> : <Search size={18} />}
                        </button>
                    </div>
                </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Location Verification Badge */}
        <div className="flex flex-col items-center gap-2">
            <motion.div 
                className={cn(
                    "flex items-center gap-2.5 px-4 py-2.5 rounded-full border transition-all shadow-lg",
                    locSource === 'gps' ? "bg-green-500/5 border-green-500/20" : "bg-white/5 border-white/5"
                )}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
            >
                {locSource === 'none' ? (
                    <RefreshCw size={14} className="text-slate-500 animate-spin" />
                ) : locSource === 'gps' ? (
                    <LocateFixed size={14} className="text-green-500" />
                ) : (
                    <MapPin size={14} className="text-brand/70" />
                )}
                
                <span className={cn(
                    "text-[11px] font-bold tracking-tight px-1",
                    locSource === 'gps' ? "text-green-400" : "text-slate-400"
                )}>
                    {cityName}
                </span>

                <button 
                    onClick={fetchLocation}
                    className="p-1 hover:bg-white/10 rounded-md transition-colors text-slate-500 hover:text-white"
                >
                    <RefreshCw size={12} />
                </button>
            </motion.div>
            
            <p className="text-[10px] font-medium text-slate-600 text-center max-w-[200px]">
                {locSource === 'gps' 
                    ? "내 기기의 실시간 GPS를 사용 중입니다" 
                    : "위치가 정확하지 않다면 돋보기 아이콘을 눌러 직접 입력해주세요"}
            </p>
        </div>
      </div>

      {/* CTA Section */}
      <div className="fixed bottom-0 left-0 right-0 p-8 pb-12 bg-gradient-to-t from-background via-background/95 to-transparent pointer-events-none pt-16">
        <div className="max-w-md mx-auto pointer-events-auto">
            <button
            onClick={handleCreateRoom}
            disabled={isCreating}
            className="w-full relative group overflow-hidden py-5 rounded-3xl font-black text-lg transition-all active:scale-95 disabled:opacity-50 shadow-2xl shadow-brand/30"
            >
            <div className="absolute inset-0 premium-gradient opacity-100 group-hover:opacity-90 transition-opacity" />
            <div className="relative flex items-center justify-center gap-2.5 text-white">
                {isCreating ? (
                <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                    className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full"
                />
                ) : (
                <>
                    <Users size={22} className="fill-white/10" />
                    <span>이 근처 맛집 찾기</span>
                    <ChevronRight size={22} className="group-hover:translate-x-1 transition-transform" />
                </>
                )}
            </div>
            </button>
        </div>
      </div>
    </div>
  );
}
