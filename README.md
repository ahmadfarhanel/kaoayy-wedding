# 💍 Undangan Pernikahan — React + Vite + Tailwind + Framer Motion + Supabase

Website undangan pernikahan **Rahayu Siti Karmila & Ahmad Farhan El Ramdhani**.
Undangan pribadi per tamu + panel admin untuk import daftar tamu (CSV) dan export status RSVP.

## Stack
- React 19 + Vite 8
- Tailwind CSS 4
- Framer Motion (animasi)
- Supabase (database — tabel `tamu` & `rsvp`)
- PapaParse (impor/ekspor CSV)

## Jalankan lokal
```bash
npm install
npm run dev
# buka http://localhost:5173
```
Route:
- `/` — website undangan publik
- `/?to=TOKEN` — undangan pribadi untuk tamu tertentu
- `/kaoayy` — panel panitia (upload CSV, export link & RSVP)

## Setup Database (Supabase)
1. Buat akun gratis di https://supabase.com → Create project.
2. Buka **SQL Editor** → New query → jalankan script ini:

```sql
-- tabel daftar tamu
create table if not exists public.tamu (
  id bigint generated always as identity primary key,
  nama text not null,
  wa text,
  token text unique,
  created_at timestamptz default now()
);

-- tabel rsvp
create table if not exists public.rsvp (
  id bigint generated always as identity primary key,
  nama text,
  status text,          -- 'hadir' | 'tidak'
  jumlah_orang int,
  ucapan text,
  guest_token text,
  created_at timestamptz default now()
);

-- pengaturan panel admin
create table if not exists public.pengaturan (
  key text primary key,
  value text not null,
  updated_at timestamptz default now()
);

-- tabel ucapan & doa (tamu menulis di halaman undangan)
create table if not exists public.ucapan (
  id bigint generated always as identity primary key,
  nama text,
  pesan text,
  status text,
  created_at timestamptz default now()
);

-- Untuk project yang sudah memiliki tabel ucapan
alter table public.ucapan add column if not exists status text;

-- izinkan anon (tanpa login) menambah RSVP & ucapan; nama tamu diambil lewat RPC aman.
alter table public.tamu enable row level security;
alter table public.rsvp enable row level security;
alter table public.ucapan enable row level security;
alter table public.pengaturan enable row level security;

-- RPC aman: anon hanya bisa mengambil NAMA tamu dari token tertentu (bukan nomor WA / seluruh tabel)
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

-- CATATAN: tidak ada policy anon SELECT pada tabel tamu (data tamu & no WA tertutup dari publik).
create policy "anon insert rsvp" on public.rsvp for insert to anon with check (true);
create policy "anon insert ucapan" on public.ucapan for insert to anon with check (true);
create policy "anon read ucapan" on public.ucapan for select to anon using (true);

-- Semua aksi tulis/lanjut (import tamu, hapus, baca RSVP) hanya untuk admin login.
-- CATATAN: role `authenticated` TIDAK mewarisi policy `anon`.
-- Jadi admin login WAJIB punya policy sendiri untuk baca tamu juga.
create policy "auth read tamu" on public.tamu for select to authenticated using (true);
create policy "auth insert tamu" on public.tamu for insert to authenticated with check (true);
create policy "auth update tamu" on public.tamu for update to authenticated using (true) with check (true);
create policy "auth delete tamu" on public.tamu for delete to authenticated using (true);
create policy "auth read rsvp" on public.rsvp for select to authenticated using (true);
create policy "auth delete rsvp" on public.rsvp for delete to authenticated using (true);
create policy "auth read ucapan" on public.ucapan for select to authenticated using (true);
create policy "auth delete ucapan" on public.ucapan for delete to authenticated using (true);
create policy "auth read pengaturan" on public.pengaturan for select to authenticated using (true);
create policy "auth insert pengaturan" on public.pengaturan for insert to authenticated with check (true);
create policy "auth update pengaturan" on public.pengaturan for update to authenticated using (true) with check (true);
```

3. Isi `.env` (copy dari `.env.example`):
```
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```
> Dapat URL & anon key dari **Project Settings → API**.

## Setup Admin Login (Supabase Auth)
Panel `/kaoayy` butuh login (email+password). Set up sekali:

1. **Dashboard Supabase → Authentication → Providers → Email** — pastikan Email di-enable, dan **matikan "Allow new users to sign up"** (agar tidak ada yang bisa mendaftar sendiri menjadi admin).
2. **Authentication → Users → Add user** → buat akun admin (email + password). Simpan email/password ini — dipakai login ke `/kaoayy`.
3. Kalau mau buka `/kaoayy` langsung dari portal tamu, buka `Authentication → URL Configuration` → set **Site URL** ke domain sendiri (default Vercel/Netlify), **Redirect URLs** boleh dikanan.
4. Jalankan ulang SQL editor pakai script **terbaru** di atas (tabel + policy auth). Jika policy lama sudah ada, hapus dulu (lihat catatan di bawah).

> **Gerbang password `/kaoayy`:** halaman `/kaoayy` butuh password dulu sebelum login email. Ubah password-nya di `src/components/AdminGate.jsx` (konstanta `ADMIN_PASSWORD`). Default sementara: `admin2027`.

> ⚠️ **Migrasi keamanan (tutup akses anon ke `tamu`)**: jalankan `supabase/security.sql` di SQL Editor, atau minimal:
> ```sql
> drop policy if exists "anon read tamu" on public.tamu;
> ```
> (setelah itu nama tamu di undangan diambil lewat RPC `get_guest_name(token)`).

> ⚠️ **Migrasi dari policy anon lama**: kalau sudah menjalankan SQL versi lama, jalan-kan ini dulu di SQL editor untuk hapus policy lama, lalu jalankan script baru:
> ```sql
> drop policy if exists "anon insert rsvp" on public.rsvp;
> drop policy if exists "anon read rsvp" on public.rsvp;
> drop policy if exists "anon insert tamu" on public.tamu;
> drop policy if exists "anon delete tamu" on public.tamu;
> drop policy if exists "anon delete rsvp" on public.rsvp;
> ```

## Import daftar tamu (bulk)
Di `/kaoayy` (login admin dulu):
1. Klik **Pilih file CSV** — format: kolom `nama` & `no_wa`.
2. App otomatis buat token unik + link pribadi per tamu.
3. Klik **Export Link** → dapat CSV berisi nama, no WA, dan link `?to=TOKEN`.
4. Bagikan tiap link ke tamu masing-masing (WA/undangan).
5. Tamu yang buka link dan isi RSVP → otomatis tercatat di tabel.
6. Klik **Export RSVP** → hasil siapa hadir/berhalangan + jumlah orang + ucapan.

> ⚠️ **Tanpa Supabase**: website & RSVP tetap jalan tapi pakai fallback WhatsApp (tidak tersimpan di server). Setup Supabase untuk simpan ke database & panel admin penuh.

## Kustomisasi data
Edit `src/lib/config.js`:
- Nama mempelai, tanggal, lokasi, maps link, tema (`pink | gold | navy | sage`)
- `musicUrl` → taruh URL mp3 (opsional)
- `gallery` → array URL foto

## Edit konten
- Info parents bisa diedit di `config.js` (`groomParents`, `brideParents`).

## Deploy gratis
1. **Vercel**: `npx vercel` → ikuti langkah, pilih framework Vite.
2. Pastikan `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` di-set di dashboard Vercel (Environment Variables).
