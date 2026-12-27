-- ============================================================
-- Security hardening: batasi akses admin hanya untuk email tertentu
-- Jalankan di Supabase Dashboard -> SQL Editor
-- GANTI 'ganti-dengan-email-admin@gmail.com' dengan email akun admin Anda.
-- Aman: tidak menghapus data tamu/rsvp/ucapan.
-- ============================================================

-- 1) Daftar email admin
create table if not exists public.admin_emails (
  email text primary key
);
alter table public.admin_emails enable row level security;

insert into public.admin_emails (email)
values ('ganti-dengan-email-admin@gmail.com')
on conflict (email) do nothing;

-- 2) Fungsi is_admin(): true hanya jika email user login ada di admin_emails
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_emails
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- 3) Ganti semua policy authenticated dengan is_admin()
-- tamu
drop policy if exists "auth read tamu" on public.tamu;
create policy "auth read tamu" on public.tamu for select to authenticated using (public.is_admin());
drop policy if exists "auth insert tamu" on public.tamu;
create policy "auth insert tamu" on public.tamu for insert to authenticated with check (public.is_admin());
drop policy if exists "auth update tamu" on public.tamu;
create policy "auth update tamu" on public.tamu for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "auth delete tamu" on public.tamu;
create policy "auth delete tamu" on public.tamu for delete to authenticated using (public.is_admin());

-- rsvp
drop policy if exists "auth read rsvp" on public.rsvp;
create policy "auth read rsvp" on public.rsvp for select to authenticated using (public.is_admin());
drop policy if exists "auth delete rsvp" on public.rsvp;
create policy "auth delete rsvp" on public.rsvp for delete to authenticated using (public.is_admin());

-- ucapan
drop policy if exists "auth read ucapan" on public.ucapan;
create policy "auth read ucapan" on public.ucapan for select to authenticated using (public.is_admin());
drop policy if exists "auth delete ucapan" on public.ucapan;
create policy "auth delete ucapan" on public.ucapan for delete to authenticated using (public.is_admin());

-- pengaturan
drop policy if exists "auth read pengaturan" on public.pengaturan;
create policy "auth read pengaturan" on public.pengaturan for select to authenticated using (public.is_admin());
drop policy if exists "auth insert pengaturan" on public.pengaturan;
create policy "auth insert pengaturan" on public.pengaturan for insert to authenticated with check (public.is_admin());
drop policy if exists "auth update pengaturan" on public.pengaturan;
create policy "auth update pengaturan" on public.pengaturan for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Cek email admin terdaftar:
-- select * from public.admin_emails;
