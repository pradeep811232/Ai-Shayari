-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Users table
create table users (
  id uuid references auth.users primary key,
  phone_number varchar unique,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Messages table
create table messages (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references users(id),
  content text not null,
  message_type varchar check (message_type in ('text', 'voice', 'timer', 'shayari')) not null,
  voice_url text,
  timer_duration integer,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Chat sessions table
create table chat_sessions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references users(id),
  started_at timestamp with time zone default timezone('utc'::text, now()) not null,
  ended_at timestamp with time zone
);

-- Timers table
create table timers (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references users(id),
  duration integer not null,
  status varchar check (status in ('active', 'completed', 'cancelled')) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  completed_at timestamp with time zone
);

-- Shayaris table
create table shayaris (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references users(id),
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Set up row level security (RLS)
alter table users enable row level security;
alter table messages enable row level security;
alter table chat_sessions enable row level security;
alter table timers enable row level security;

-- Create policies
create policy "Users can view own data" on users
  for select using (auth.uid() = id);

create policy "Users can insert own messages" on messages
  for insert with check (auth.uid() = user_id);

create policy "Users can view own messages" on messages
  for select using (auth.uid() = user_id);

create policy "Users can manage own chat sessions" on chat_sessions
  for all using (auth.uid() = user_id);

create policy "Users can manage own timers" on timers
  for all using (auth.uid() = user_id);