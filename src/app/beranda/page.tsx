import { PengingatPasang } from "@/components/pasang-aplikasi";
import { TombolKirim } from "@/components/tombol-kirim";
import {
  BookOpen,
  FileText,
  GraduationCap,
  House,
  MessageCircle,
  QrCode,
  Shield,
  Users,
  UsersRound,
} from "lucide-react";
import { Judul, Kotak, Lencana, Pesan, TautanTombol } from "@/components/ui";
import { KotakProyekSaya } from "@/components/proyek-saya";
import { keluar } from "@/lib/aksi-umum";
import { wajibMasuk } from "@/lib/sesi";

export default async function HalamanBeranda() {
  const { supabase, peran } = await wajibMasuk();
  const penerimaMasukan = peran.admin || peran.ketua_tim.length > 0 || peran.pemimpin.length > 0;
  const [{ data: masukanBaru }, { count: jumlahTraining }] = await Promise.all([
    penerimaMasukan ? supabase.rpc("jumlah_masukan_baru") : Promise.resolve({ data: 0 }),
    // Aturan akses database hanya menghitung bahan training yang ditujukan untuk saya (keputusan 54).
    supabase.from("bahan_training").select("id", { count: "exact", head: true }),
  ]);
  // Ringkasan peran untuk pita judul, mis. "Pemimpin · Betel (HG 1)".
  const ringkasPeran = [
    peran.admin ? "Admin" : null,
    ...peran.ketua_tim.map((t) => `Ketua Tim ${t.nama}`),
    ...peran.pemimpin.map((k) => `${k.jabatan === "wakil" ? "Wakil" : "Pemimpin"} ${k.nama} (${k.tim_nama})`),
    peran.anggota && !peran.pemimpin.some((k) => k.kelompok_id === peran.anggota?.kelompok_id)
      ? `Anggota ${peran.anggota.kelompok_nama}`
      : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const tanpaPeran =
    !peran.admin && peran.ketua_tim.length === 0 && peran.pemimpin.length === 0 && !peran.anggota;

  return (
    <main>
      <Judul ikon={House} kecil={ringkasPeran || (peran.login ?? undefined)}>
        Halo, {peran.nama}
      </Judul>

      <PengingatPasang />

      {tanpaPeran ? (
        <Pesan jenis="info">
          Akun Anda belum diberi peran. Hubungi Admin atau pemimpin kelompok Anda.
        </Pesan>
      ) : null}

      {peran.admin ? (
        <Kotak judul="Admin" fitur="batu" ikon={Shield}>
          <div className="flex flex-wrap gap-2">
            <TautanTombol href="/admin">Tim &amp; kelompok</TautanTombol>
            <TautanTombol href="/admin/akun">Akun &amp; peran</TautanTombol>
            <TautanTombol href="/admin/laporan">Laporan demografi</TautanTombol>
            <TautanTombol href="/admin/laporan-proyek">Laporan proyek ketaatan</TautanTombol>
            <TautanTombol href="/laporan-saat-teduh">Laporan saat teduh</TautanTombol>
            <TautanTombol href="/admin/bahan">Bahan diskusi</TautanTombol>
            <TautanTombol href="/admin/training">Bahan training</TautanTombol>
          </div>
        </Kotak>
      ) : null}

      {peran.pemimpin.length > 0 ? (
        <Kotak judul="Kelompok yang saya pimpin" fitur="biru" ikon={Users}>
          <ul className="space-y-2">
            {peran.pemimpin.map((k) => (
              <li key={k.kelompok_id}>
                <TautanTombol href={`/kelompok/${k.kelompok_id}`} warna="biru" className="w-full justify-between">
                  <span>{k.nama}</span>
                  <span className="text-sm opacity-70">
                    {k.jabatan === "wakil" ? "Wakil" : "Pemimpin"} · {k.tim_nama}
                  </span>
                </TautanTombol>
              </li>
            ))}
          </ul>
        </Kotak>
      ) : null}

      {peran.ketua_tim.length > 0 ? (
        <Kotak judul="Tim yang saya ketuai" fitur="toska" ikon={UsersRound}>
          <ul className="space-y-2">
            {peran.ketua_tim.map((t) => (
              <li key={t.tim_id}>
                <TautanTombol href={`/tim/${t.tim_id}`} className="w-full justify-between">
                  <span>{t.nama}</span>
                  <span className="text-sm opacity-70">Dashboard →</span>
                </TautanTombol>
              </li>
            ))}
          </ul>
          {!peran.admin ? (
            <div className="mt-2">
              <TautanTombol href="/laporan-saat-teduh">Laporan saat teduh</TautanTombol>
            </div>
          ) : null}
        </Kotak>
      ) : null}

      {peran.anggota && !peran.perlu_atur_profil ? <KotakProyekSaya supabase={supabase} beranda /> : null}

      {peran.anggota ? (
        <Kotak judul="Keanggotaan saya" fitur="biru" ikon={QrCode}>
          <p>
            Anggota <strong>{peran.anggota.kelompok_nama}</strong>
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <TautanTombol href="/hadir" jenis="utama" className="justify-center">
              <QrCode aria-hidden className="h-5 w-5" />
              Check-in
            </TautanTombol>
            <TautanTombol href="/profil" warna="biru" className="justify-center">
              Profil &amp; kartu saya
            </TautanTombol>
          </div>
          <p className="mt-2 text-sm opacity-70">
            Saat pertemuan, scan QR di layar pemimpin dengan kamera HP. Riwayat kehadiran ada di Profil saya.
          </p>
        </Kotak>
      ) : null}

      <Kotak judul="Saat Teduh" fitur="hijau" ikon={BookOpen}>
        <p className="mb-3 text-sm opacity-70">Catat tanggal, waktu, bacaan Alkitab, dan tuntunan dari saat teduh Anda.</p>
        <div className="flex flex-wrap gap-2">
          <TautanTombol href="/saat-teduh/baru" jenis="utama">
            + Catat saat teduh
          </TautanTombol>
          <TautanTombol href="/saat-teduh" warna="hijau">
            Riwayat saya
          </TautanTombol>
        </div>
      </Kotak>

      {!peran.admin && (peran.ketua_tim.length > 0 || peran.pemimpin.length > 0) ? (
        <Kotak judul="Bahan diskusi" fitur="oranye" ikon={FileText}>
          <p className="mb-3 text-sm opacity-70">Bahan diskusi PDF dari Admin untuk pengurus.</p>
          <TautanTombol href="/bahan" warna="oranye">
            Buka bahan diskusi
          </TautanTombol>
        </Kotak>
      ) : null}

      {!peran.admin && (jumlahTraining ?? 0) > 0 ? (
        <Kotak judul="Bahan training" fitur="oranye" ikon={GraduationCap}>
          <p className="mb-3 text-sm opacity-70">
            {jumlahTraining} bahan training (PDF dan video) untuk Anda, dibuka di dalam aplikasi.
          </p>
          <TautanTombol href="/training" warna="oranye">
            Buka bahan training
          </TautanTombol>
        </Kotak>
      ) : null}

      <Kotak judul="Masukan" fitur="pink" ikon={MessageCircle}>
        <p className="mb-3 text-sm opacity-70">Keluhan, permasalahan, atau usulan perbaikan.</p>
        <div className="flex flex-wrap gap-2">
          <TautanTombol href="/masukan" warna="pink">
            Kirim masukan
          </TautanTombol>
          {penerimaMasukan ? (
            <TautanTombol
              href="/masukan/masuk"
              warna="pink"
              aria-label={masukanBaru ? `Laporan Masukan, ${masukanBaru} perlu ditanggapi` : undefined}
            >
              Laporan Masukan{masukanBaru ? <Lencana>{masukanBaru}</Lencana> : null}
            </TautanTombol>
          ) : null}
        </div>
      </Kotak>

      <div className="flex flex-wrap gap-2">
        {peran.anggota ? null : <TautanTombol href="/profil">Atur profil</TautanTombol>}
        <form action={keluar}>
          <TombolKirim jenis="biasa" teksProses="Keluar…">
            Keluar
          </TombolKirim>
        </form>
      </div>
    </main>
  );
}
