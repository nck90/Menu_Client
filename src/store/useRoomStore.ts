"use client";

import { create } from 'zustand';
import { supabase } from '@/lib/supabase';

export interface Restaurant {
  id: string;
  name: string;
  category: string;
  imageUrl: string;
  rating: number;
  distance: number;
}

export interface Participant {
  id: string;
  nickname: string;
  isHost: boolean;
}

interface RoomState {
  roomId: string | null;
  status: 'waiting' | 'voting' | 'result';
  participants: Participant[];
  restaurants: Restaurant[];
  currentRestaurantId: string | null;
  isLoading: boolean;
  error: string | null;
  location: { lat: number; lng: number } | null;

  // Actions
  joinRoom: (roomId: string, nickname: string) => Promise<void>;
  createRoom: (radius: number, lat: number, lng: number, customRoomId?: string) => Promise<string>;
  setStatus: (status: 'waiting' | 'voting' | 'result') => Promise<void>;
  swipeRestaurant: (direction: 'left' | 'right' | 'down', restaurantId: string) => Promise<void>;
  subscribeToRoom: (roomId: string) => void;
}

export const useRoomStore = create<RoomState>((set, get) => ({
  roomId: null,
  status: 'waiting',
  participants: [],
  restaurants: [],
  currentRestaurantId: null,
  isLoading: false,
  error: null,
  location: null,

  createRoom: async (radius: number, lat: number, lng: number, customRoomId?: string) => {
    const roomId = customRoomId || Math.random().toString(36).substring(2, 9);
    set({ isLoading: true, location: { lat, lng } });

    const { error } = await supabase.from('rooms').insert({
      id: roomId,
      status: 'waiting',
      radius: radius
    });

    if (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }

    set({ roomId, status: 'waiting', isLoading: false });
    return roomId;
  },

  joinRoom: async (roomId: string, nickname: string) => {
    set({ isLoading: true, roomId });

    const { data: room, error: roomError } = await supabase
      .from('rooms')
      .select('*')
      .eq('id', roomId)
      .single();

    if (roomError || !room) {
      set({ error: 'Room not found', isLoading: false });
      return;
    }

    const { data: participant, error: participantError } = await supabase
      .from('participants')
      .insert({
        room_id: roomId,
        nickname: nickname,
        is_host: false
      })
      .select()
      .single();

    if (participantError) {
      set({ error: participantError.message, isLoading: false });
      return;
    }

    set({ status: room.status, isLoading: false });
  },

  setStatus: async (status: 'waiting' | 'voting' | 'result') => {
    const { roomId, location } = get();
    if (!roomId) return;

    await supabase.from('rooms').update({ status }).eq('id', roomId);

    if (status === 'voting') {
      const lat = location?.lat || 37.5665;
      const lng = location?.lng || 126.9780;
      const resp = await fetch(`/api/restaurants?lat=${lat}&lng=${lng}&radius=1000`);
      const data = await resp.json();
      
      const candidates = data.map((r: any) => ({
        id: r.id,
        room_id: roomId,
        name: r.name,
        category: r.category,
        image_url: r.imageUrl,
        rating: r.rating,
        distance: r.distance
      }));

      await supabase.from('candidates').insert(candidates);
    }
  },

  swipeRestaurant: async (direction: 'left' | 'right' | 'down', restaurantId: string) => {
    const { roomId } = get();
    if (!roomId) return;

    if (direction === 'down') {
      await supabase
        .from('candidates')
        .update({ is_vetoed: true })
        .eq('id', restaurantId)
        .eq('room_id', roomId);
    }
  },

  subscribeToRoom: (roomId: string) => {
    supabase
      .channel(`room-${roomId}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'rooms', filter: `id=eq.${roomId}` }, 
        (payload) => set({ status: payload.new.status })
      )
      .subscribe();

    supabase
      .channel(`participants-${roomId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'participants', filter: `room_id=eq.${roomId}` }, 
        async () => {
          const { data } = await supabase.from('participants').select('*').eq('room_id', roomId);
          if (data) set({ participants: data.map(p => ({ id: p.id, nickname: p.nickname, isHost: p.is_host })) });
        }
      )
      .subscribe();

    supabase
      .channel(`candidates-${roomId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'candidates', filter: `room_id=eq.${roomId}` }, 
        async () => {
          const { data } = await supabase.from('candidates').select('*').eq('room_id', roomId).eq('is_vetoed', false);
          if (data) set({ restaurants: data.map(r => ({
            id: r.id,
            name: r.name,
            category: r.category,
            imageUrl: r.image_url,
            rating: r.rating,
            distance: r.distance
          })) });
        }
      )
      .subscribe();
  }
}));
