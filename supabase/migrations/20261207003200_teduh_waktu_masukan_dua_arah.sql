-- =====================================================================
-- 32 · SAAT TEDUH TIDAK MELEWATI WAKTU SEKARANG; MASUKAN DUA ARAH
--      (keputusan 68 dan 69)
--
-- 1. Saat Teduh: tanggal + jam mulai + durasi (= waktu selesai, WIB) tidak
--    boleh melewati waktu sekarang. Tanggal lampau tetap bebas.
-- 2. Masukan: percakapan dua arah (tabel masukan_balasan).
--    * Pengirim membalas lewat balas_masukan; penerima lewat tanggapi_masukan
--      (status + pesan). Balasan pertama penerima pada masukan "baru"
--      otomatis menjadi "ditangani".
--    * Status "selesai" = percakapan ditutup (tidak bisa dibalas); penerima
--      membukanya lagi dengan mengubah status.
--    * Masukan tanpa nama: nama pengirim pada balasannya hanya terlihat oleh
--      pengirim sendiri dan Admin.
--    * Tabel hanya lewat loket (seperti tabel masukan).
--    * Balasan lama (kolom masukan.balasan) dipindah menjadi pesan pertama.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Saat Teduh: waktu selesai tidak boleh di masa depan
-- ---------------------------------------------------------------------
create or replace function internal.jaga_saat_teduh()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  v_selesai timestamp;
  v_kini    timestamp := (now() at time zone 'Asia/Jakarta');
begin
  if tg_op = 'INSERT' then
    new.akun_id := coalesce(auth.uid(), new.akun_id);
  else
    new.akun_id := old.akun_id;
  end if;
  if new.tanggal > bantu.hari_ini_wib() then
    raise exception 'Tanggal saat teduh tidak boleh tanggal yang akan datang.' using errcode = '23514';
  end if;
  v_selesai := new.tanggal + new.jam_mulai + make_interval(mins => new.durasi_menit);
  if v_selesai > v_kini then
    raise exception 'Waktu selesai saat teduh (% + % menit = %) belum terjadi. Periksa jam mulai dan durasinya.',
      to_char(new.jam_mulai, 'HH24.MI'), new.durasi_menit, to_char(v_selesai, 'HH24.MI')
      using errcode = '23514';
  end if;
  return new;
end;
$$;


-- ---------------------------------------------------------------------
-- 2. Percakapan masukan
-- ---------------------------------------------------------------------
create table public.masukan_balasan (
  id            uuid primary key default gen_random_uuid(),
  masukan_id    uuid not null references public.masukan(id) on delete cascade,
  penulis_id    uuid references public.akun(id) on delete set null,
  dari_pengirim boolean not null,
  isi           text not null check (length(trim(isi)) between 1 and 2000),
  dibuat_pada   timestamptz not null default clock_timestamp()  -- urutan pesan pasti, juga dalam satu transaksi
);
create index masukan_balasan_masukan on public.masukan_balasan (masukan_id, dibuat_pada);
comment on table public.masukan_balasan is
  'Percakapan masukan (keputusan 69). Hanya lewat loket: percakapan_masukan, balas_masukan, tanggapi_masukan.';

alter table public.masukan_balasan enable row level security;
-- Tidak ada aturan akses = tidak ada yang bisa membaca/menulis langsung.
revoke all on public.masukan_balasan from anon, authenticated;

-- Balasan lama menjadi pesan pertama percakapan.
insert into public.masukan_balasan (masukan_id, penulis_id, dari_pengirim, isi, dibuat_pada)
select m.id, m.dibalas_oleh, false, m.balasan, coalesce(m.dibalas_pada, m.diubah_pada)
from public.masukan m
where m.balasan is not null and length(trim(m.balasan)) > 0
  and not exists (select 1 from public.masukan_balasan b where b.masukan_id = m.id);


-- Percakapan beberapa masukan sekaligus (terlama dulu). Hanya masukan yang
-- saya kirim atau yang boleh saya tanggapi.
create function public.percakapan_masukan(p_ids uuid[])
returns table (
  id uuid, masukan_id uuid, dari_pengirim boolean, penulis_nama text, milik_saya boolean,
  isi text, dibuat_pada timestamptz)
language sql stable security definer set search_path = ''
as $$
  select b.id, b.masukan_id, b.dari_pengirim,
         case
           when b.dari_pengirim and m.anonim and not bantu.saya_admin()
                and m.pengirim_id is distinct from auth.uid() then null
           else a.nama_tampilan
         end,
         b.penulis_id is not distinct from auth.uid(),
         b.isi, b.dibuat_pada
  from public.masukan_balasan b
  join public.masukan m on m.id = b.masukan_id
  left join public.akun a on a.id = b.penulis_id
  where auth.uid() is not null
    and b.masukan_id = any (p_ids)
    and (m.pengirim_id = auth.uid() or internal.boleh_tanggapi_masukan(m))
  order by b.masukan_id, b.dibuat_pada, b.id;
$$;

-- Pengirim membalas masukannya sendiri (selama belum selesai).
create function public.balas_masukan(p_id uuid, p_isi text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v public.masukan;
  v_isi text := nullif(trim(coalesce(p_isi, '')), '');
begin
  select * into v from public.masukan where id = p_id for update;
  if v.id is null or auth.uid() is null or v.pengirim_id is distinct from auth.uid() then
    raise exception 'Anda hanya bisa membalas masukan yang Anda kirim.' using errcode = '42501';
  end if;
  if v.status = 'selesai' then
    raise exception 'Masukan ini sudah selesai, jadi percakapannya ditutup.' using errcode = '22023';
  end if;
  if v_isi is null then
    raise exception 'Tulis pesan balasan.' using errcode = '22023';
  end if;
  if length(v_isi) > 2000 then
    raise exception 'Pesan maksimal 2000 karakter.' using errcode = '22023';
  end if;

  insert into public.masukan_balasan (masukan_id, penulis_id, dari_pengirim, isi)
  values (p_id, auth.uid(), true, v_isi);
  update public.masukan set diubah_pada = now() where id = p_id;
  perform internal.catat_log('balas_masukan', jsonb_build_object('masukan_id', p_id));
end;
$$;

-- Penerima menanggapi: status + pesan (boleh kosong). Pengganti versi lama:
-- pesan kini ditambahkan ke percakapan, bukan menimpa satu kolom balasan.
create or replace function public.tanggapi_masukan(p_id uuid, p_status public.status_masukan, p_balasan text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v public.masukan;
  v_isi    text := nullif(trim(coalesce(p_balasan, '')), '');
  v_status public.status_masukan := p_status;
begin
  select * into v from public.masukan where id = p_id for update;
  if v.id is null or auth.uid() is null or not internal.boleh_tanggapi_masukan(v) then
    raise exception 'Anda tidak berhak menanggapi masukan ini.' using errcode = '42501';
  end if;
  if p_status is null then
    raise exception 'Pilih status masukan.' using errcode = '22023';
  end if;
  if length(v_isi) > 2000 then
    raise exception 'Pesan maksimal 2000 karakter.' using errcode = '22023';
  end if;
  if v_isi is not null and v.status = 'selesai' and p_status = 'selesai' then
    raise exception 'Masukan ini sudah selesai. Ubah status ke Sedang ditangani untuk membalas lagi.'
      using errcode = '22023';
  end if;
  -- Balasan pertama pada masukan yang belum direspon: otomatis "sedang ditangani".
  if v_isi is not null and v_status = 'baru' then
    v_status := 'ditangani';
  end if;

  if v_isi is not null then
    insert into public.masukan_balasan (masukan_id, penulis_id, dari_pengirim, isi)
    values (p_id, auth.uid(), false, v_isi);
  end if;
  update public.masukan
     set status       = v_status,
         -- Kolom lama tetap berisi pesan penerima terakhir (dipakai masukan_saya versi lama).
         balasan      = coalesce(v_isi, balasan),
         dibalas_oleh = case when v_isi is not null then auth.uid() else dibalas_oleh end,
         dibalas_pada = case when v_isi is not null then now() else dibalas_pada end
   where id = p_id;

  perform internal.catat_log('tanggapi_masukan', jsonb_build_object('masukan_id', p_id, 'status', v_status));
end;
$$;

-- Untuk Beranda penerima: belum direspon, ATAU sedang ditangani dengan pesan
-- terakhir dari pengirim (menunggu jawaban penerima).
create or replace function public.jumlah_masukan_baru()
returns integer
language sql stable security definer set search_path = ''
as $$
  select count(*)::integer from public.masukan m
  where auth.uid() is not null and internal.boleh_tanggapi_masukan(m)
    and (m.status = 'baru'
         or (m.status = 'ditangani'
             and (select b.dari_pengirim from public.masukan_balasan b
                  where b.masukan_id = m.id order by b.dibuat_pada desc, b.id desc limit 1)));
$$;

revoke all on function public.percakapan_masukan(uuid[])  from public, anon;
revoke all on function public.balas_masukan(uuid, text)   from public, anon;
grant execute on function public.percakapan_masukan(uuid[]) to authenticated;
grant execute on function public.balas_masukan(uuid, text)  to authenticated;

revoke all on all functions in schema internal from public, anon, authenticated;
