-- SQL Schema for Menu Decider

-- 1. Rooms Table
create table public.rooms (
  id text primary key,
  status text not null default 'waiting', -- waiting, voting, result
  radius integer not null default 1000,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Participants Table
create table public.participants (
  id uuid default gen_random_uuid() primary key,
  room_id text references public.rooms(id) on delete cascade,
  nickname text not null,
  is_host boolean default false,
  joined_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Candidates Table (fetched restaurants)
create table public.candidates (
  id text primary key, -- Use Kakao/Naver ID
  room_id text references public.rooms(id) on delete cascade,
  name text not null,
  category text,
  image_url text,
  rating numeric,
  distance integer,
  is_vetoed boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Enable Realtime
alter publication supabase_realtime add table public.rooms;
alter publication supabase_realtime add table public.participants;
alter publication supabase_realtime add table public.candidates;
