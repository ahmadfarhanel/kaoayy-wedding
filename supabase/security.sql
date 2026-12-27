-- ============================================================
-- Security hardening: batasi akses anon ke tabel tamu
-- Jalankan di Supabase Dashboard -> SQL Editor
-- Aman: tidak menghapus data apa pun.
-- ============================================================

-- 1) RPC aman: ambil nama tamu berdasarkan token (hanya kolom nama)
create or replace function public.get_guest_name(p_token text)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select nama from public.tamu where token = p_token limit 1;
$$;

revoke all on function public.get_guest_name(text) from public;
grant execute on function public.get_guest_name(text) to anon, authenticated;

-- 2) Tutup akses baca tabel tamu untuk anon (termasuk nomor WhatsApp)
drop policy if exists "anon read tamu" on public.tamu;

-- 3) Pastikan RLS aktif
alter table public.tamu enable row level security;

-- Cek policy tersisa:
-- select policyname, cmd, roles from pg_policies
-- where schemaname = 'public' and tablename = 'tamu';
