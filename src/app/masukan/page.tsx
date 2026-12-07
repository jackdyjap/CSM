import { MessageCircle } from "lucide-react";
import { FormAksi } from "@/components/form-aksi";
import { LabelStatus } from "@/components/masukan";
import { InfoPending, PercakapanMasukan } from "@/components/percakapan-masukan";
import { Isian, IsianPanjang, Judul, Kotak, Lipatan, Pilihan, TautanTombol } from "@/components/ui";
import { balasMasukan, kirimMasukan } from "@/lib/aksi-masukan";
import { waktuWib } from "@/lib/format";
import {
  JENIS_MASUKAN,
  PANJANG_ISI_MAKS,
  PANJANG_JUDUL_MAKS,
  pesanPerMasukan,
  pilihanTujuan,
  STATUS_MASUKAN,
  TUJUAN_MASUKAN,
  URUTAN_STATUS,
  type PesanMasukan,
  type JenisMasukan,
  type StatusMasukan,
  type TujuanMasukan,
} from "@/lib/masukan";
import { wajibMasuk } from "@/lib/sesi";

type MasukanSaya = {
  id: string;
  tujuan: TujuanMasukan;
  kelompok_nama: string | null;
  tim_nama: string | null;
  jenis: JenisMasukan;
  judul: string;
  isi: string;
  anonim: boolean;
  status: StatusMasukan;
  balasan: string | null;
  dibalas_pada: string | null;
  dibuat_pada: string;
};

/**
 * Kirim masukan (keluhan, permasalahan, usulan) dan ikuti tanggapannya (keputusan 28).
 * Daftar per status, terbaru dulu; percakapan dua arah dan Balas (keputusan 69).
 */
export default async function HalamanMasukan() {
  const { supabase, peran } = await wajibMasuk();
  const { data } = await supabase.rpc("masukan_saya");
  const daftar = ((data ?? []) as MasukanSaya[]).sort((x, y) => y.dibuat_pada.localeCompare(x.dibuat_pada));
  const { data: dataPesan } = daftar.length
    ? await supabase.rpc("percakapan_masukan", { p_ids: daftar.map((m) => m.id) })
    : { data: [] };
  const perMasukan = pesanPerMasukan((dataPesan ?? []) as PesanMasukan[]);
  const tujuan = pilihanTujuan(peran);
  const bisaMenerima = peran.admin || peran.ketua_tim.length > 0 || peran.pemimpin.length > 0;

  return (
    <main>
      <Judul ikon={MessageCircle}>Masukan</Judul>
      <div className="mb-4 flex flex-wrap gap-2">
        <TautanTombol href="/beranda">← Beranda</TautanTombol>
        {bisaMenerima ? <TautanTombol href="/masukan/masuk">Laporan Masukan →</TautanTombol> : null}
      </div>

      <Kotak judul="Kirim masukan">
        <p className="mb-3 text-sm opacity-70">
          Sampaikan keluhan, permasalahan, atau usulan perbaikan. Anda bisa melihat status dan balasannya di
          halaman ini.
        </p>
        <FormAksi aksi={kirimMasukan} tombol="Kirim masukan" kembali="/beranda">
          <Pilihan label="Ditujukan kepada" name="tujuan" required defaultValue="">
            <option value="" disabled>
              Pilih…
            </option>
            {tujuan.map((t) => (
              <option key={t.nilai} value={t.nilai}>
                {t.label}
              </option>
            ))}
          </Pilihan>
          <Pilihan label="Jenis" name="jenis" required defaultValue="">
            <option value="" disabled>
              Pilih…
            </option>
            {Object.entries(JENIS_MASUKAN).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Pilihan>
          <Isian label="Judul singkat" name="judul" maxLength={PANJANG_JUDUL_MAKS} required />
          <IsianPanjang label="Isi masukan" name="isi" rows={5} maxLength={PANJANG_ISI_MAKS} required />
          <label className="mb-3 flex items-start gap-3">
            <input type="checkbox" name="anonim" value="ya" className="mt-1 h-5 w-5 flex-none" />
            <span className="text-sm">
              <strong>Kirim tanpa nama.</strong> Penerima tidak melihat nama Anda, tetapi Anda tetap bisa
              membaca balasannya. Nama pengirim hanya bisa dilihat Admin bila ada penyalahgunaan.
            </span>
          </label>
        </FormAksi>
      </Kotak>

      <h2 className="mb-2 mt-6 text-lg font-semibold">Masukan yang saya kirim ({daftar.length})</h2>
      {daftar.length === 0 ? (
        <Kotak>
          <p className="opacity-70">Belum ada.</p>
        </Kotak>
      ) : (
        <>
          <InfoPending
            belum={daftar.filter((m) => m.status === "baru").length}
            ditangani={daftar.filter((m) => m.status === "ditangani").length}
          />
          <p className="mb-2 text-sm opacity-70">Terbaru dulu. Ketuk judul untuk isi, percakapan, dan Balas.</p>
          {URUTAN_STATUS.map((st) => {
            const isi = daftar.filter((m) => m.status === st);
            return (
              <details
                key={st}
                open={st !== "selesai"}
                className="group/kel mb-4 rounded-2xl border border-black/5 bg-kartu p-4 shadow-[0_2px_10px_rgba(15,23,42,0.07)] dark:border-white/10"
              >
                <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                  <span className="flex-1">
                    {STATUS_MASUKAN[st]} ({isi.length})
                  </span>
                  <span className="text-sm font-normal opacity-60" aria-hidden>
                    <span className="group-open/kel:hidden">▾</span>
                    <span className="hidden group-open/kel:inline">▴</span>
                  </span>
                </summary>
                {isi.length === 0 ? (
                  <p className="mt-2 text-sm opacity-70">Tidak ada.</p>
                ) : (
                  <ul className="mt-2 divide-y divide-black/10 dark:divide-white/10">
                    {isi.map((m) => {
                      const pesan = perMasukan.get(m.id) ?? [];
                      const adaBalasan = pesan.length > 0 && !pesan[pesan.length - 1].dari_pengirim;
                      return (
                        <li key={m.id}>
                          <details className="group/butir">
                            <summary className="-mx-2 flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg px-2 py-1 hover:bg-black/5 dark:hover:bg-white/10 [&::-webkit-details-marker]:hidden">
                              <span className="min-w-0 flex-1">
                                <span className="block font-medium">{m.judul}</span>
                                <span className="block text-xs opacity-70">
                                  {JENIS_MASUKAN[m.jenis]} · {waktuWib(m.dibuat_pada)}
                                </span>
                              </span>
                              {adaBalasan && m.status !== "selesai" ? (
                                <span className="rounded-md border border-blue-700/50 px-2 py-0.5 text-xs font-semibold text-blue-800 dark:text-blue-300">
                                  Ada balasan
                                </span>
                              ) : null}
                              <span className="text-sm opacity-60" aria-hidden>
                                <span className="group-open/butir:hidden">▾</span>
                                <span className="hidden group-open/butir:inline">▴</span>
                              </span>
                            </summary>
                            <div className="mb-3 ml-1 mt-1 space-y-2 border-l-2 border-black/10 pl-3 dark:border-white/15">
                              <div className="flex flex-wrap items-center gap-2">
                                <LabelStatus status={m.status} />
                                <span className="text-xs opacity-70">
                                  untuk {TUJUAN_MASUKAN[m.tujuan]}
                                  {m.tujuan === "pemimpin" && m.kelompok_nama ? ` ${m.kelompok_nama}` : ""}
                                  {m.tujuan === "ketua_tim" && m.tim_nama ? ` ${m.tim_nama}` : ""}
                                  {m.anonim ? " · tanpa nama" : ""}
                                </span>
                              </div>
                              <p className="text-sm whitespace-pre-line">{m.isi}</p>
                              <PercakapanMasukan pesan={pesan} />
                              {m.status === "selesai" ? (
                                <p className="text-xs opacity-70">Masukan ini sudah selesai; percakapan ditutup.</p>
                              ) : (
                                <Lipatan judul="Balas">
                                  <FormAksi aksi={balasMasukan.bind(null, m.id)} tombol="Kirim balasan">
                                    <IsianPanjang label="Pesan" name="isi" rows={3} maxLength={PANJANG_ISI_MAKS} required />
                                  </FormAksi>
                                </Lipatan>
                              )}
                            </div>
                          </details>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </details>
            );
          })}
        </>
      )}
    </main>
  );
}
