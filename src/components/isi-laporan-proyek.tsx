import { TombolPdf } from "@/app/admin/laporan/tombol-pdf";
import { GrafikBatangTeduh, GrafikDonat } from "@/components/grafik-saat-teduh";
import { Kotak } from "@/components/ui";
import { TombolBukaSemua } from "@/components/tombol-buka-semua";
import {
  KATEGORI_PROYEK,
  kategori,
  persenBulat,
  type Hitungan,
  type KategoriProyek,
  type susunLaporanProyek,
} from "@/lib/laporan-proyek";
import { tanggalPanjang } from "@/lib/pertemuan";
import { hariIniWib } from "@/lib/profil";

const WARNA: Record<KategoriProyek, string> = {
  selesai: "text-green-800 dark:text-green-300",
  sedang: "text-amber-800 dark:text-amber-300",
  belum: "text-black/80 dark:text-white/80",
  tidak_dikerjakan: "text-red-800 dark:text-red-300",
  belum_dilaporkan: "opacity-60",
};

/**
 * Warna grafik per kategori (keputusan 74): urutan potongan selesai → sedang →
 * belum → belum dilaporkan → tidak dikerjakan; lolos uji buta warna untuk semua
 * pasangan yang bersebelahan (termasuk melingkar), terang dan gelap.
 */
const URUTAN_GRAFIK: KategoriProyek[] = ["selesai", "sedang", "belum", "belum_dilaporkan", "tidak_dikerjakan"];
const WARNA_GRAFIK: Record<KategoriProyek, string> = {
  selesai: "var(--kat-3)",
  sedang: "var(--kat-4)",
  belum: "var(--kat-1)",
  belum_dilaporkan: "var(--kat-lain)",
  tidak_dikerjakan: "var(--kat-2)",
};

export type GrafikProyek = "batang" | "pie" | "tanpa";

/** Grafik komposisi pelaksanaan (jumlah dan persen penugasan per kategori). */
function GrafikPelaksanaan({ h, grafik }: { h: Hitungan; grafik: GrafikProyek }) {
  if (grafik === "tanpa" || h.total === 0) return null;
  if (grafik === "pie") {
    return (
      <GrafikDonat
        satuan="penugasan"
        tengah={`${persenBulat(h.selesai, h.total)}%`}
        teksTengah="selesai"
        bagian={URUTAN_GRAFIK.map((k) => ({ kunci: k, label: KATEGORI_PROYEK[k], total: h[k], warna: WARNA_GRAFIK[k] }))}
      />
    );
  }
  return (
    <GrafikBatangTeduh
      skala={h.total}
      batang={URUTAN_GRAFIK.map((k) => ({
        kunci: k,
        label: KATEGORI_PROYEK[k],
        nilai: h[k],
        teks: `${h[k]} · ${persenBulat(h[k], h.total)}%`,
        warna: WARNA_GRAFIK[k],
      }))}
    />
  );
}

/** Isi laporan pelaksanaan proyek ketaatan (keputusan 38); juga yang tercetak ke PDF. */
export function IsiLaporanProyek({
  laporan,
  namaCakupan,
  cakupan,
  cakupanId,
  grafik = "batang",
}: {
  laporan: ReturnType<typeof susunLaporanProyek>;
  namaCakupan: string;
  cakupan: string;
  cakupanId: string | null;
  grafik?: GrafikProyek;
}) {
  return (
    <>
      <h2 className="mb-1 text-lg font-semibold">
        Pelaksanaan proyek ketaatan · {namaCakupan}
      </h2>
      <p className="mb-4 text-sm opacity-70">
        Dibuat {hariIniWib()}. {laporan.jumlahProyek} proyek,{" "}
        {laporan.total.total} penugasan (proyek × anggota). Persen dihitung dari
        seluruh penugasan.
      </p>

      {laporan.total.total === 0 ? (
        <Kotak>
          <p className="opacity-70">
            Belum ada proyek ketaatan dalam cakupan ini.
          </p>
        </Kotak>
      ) : (
        <>
          <Kotak judul="Ringkasan">
            <Ringkasan h={laporan.total} />
            {grafik !== "tanpa" ? (
              <div className="mt-4">
                <GrafikPelaksanaan h={laporan.total} grafik={grafik} />
              </div>
            ) : null}
          </Kotak>

          <Kotak judul={cakupan === "kelompok" ? "Per kelompok" : "Per tim dan kelompok"}>
            <TabelTimKelompok laporan={laporan} />
            <p className="mt-2 text-xs opacity-70">
              Persen dihitung dari jumlah penugasan di baris itu (proyek × anggota); angka kecil di bawah persen = jumlah penugasan.
            </p>
          </Kotak>

          <Kotak judul="Per proyek">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <p className="flex-1 text-sm opacity-70">
                Ketuk <strong>Lihat</strong> pada kelompok untuk melihat pelaksanaan setiap proyek per anggota.
              </p>
              <TombolBukaSemua />
            </div>
            <div className="space-y-4">
              {laporan.tim.map((t) => (
                <div key={t.nama}>
                  <h3 className="mb-1 border-b border-black/15 pb-1 font-semibold dark:border-white/15">Tim {t.nama}</h3>
                  {t.kelompok.map((k) => {
                    const daftar = laporan.proyek.filter((p) => p.kelompok_id === k.id);
                    return (
                      <details key={k.id} className="rincian-proyek group border-b border-black/10 dark:border-white/10">
                        <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 py-2 pl-3">
                          <span className="min-w-0 flex-1">
                            <span className="block font-medium">Kelompok {k.nama}</span>
                            <span className="block text-xs opacity-70">
                              {k.proyek} proyek · {persenBulat(k.hitungan.selesai, k.hitungan.total)}% selesai
                            </span>
                          </span>
                          <span className="inline-flex min-h-10 flex-none items-center rounded-lg border border-black/15 px-3 text-sm font-medium dark:border-white/20">
                            <span className="group-open:hidden">Lihat ▾</span>
                            <span className="hidden group-open:inline">Tutup ▴</span>
                          </span>
                        </summary>
                        <div className="space-y-4 pb-3 pl-3">
                          {daftar.map((p) => (
                            <div key={p.id} className="rounded-lg border border-black/10 p-3 dark:border-white/10">
                              <h4 className="font-semibold">{p.judul}</h4>
                        <p className="text-xs opacity-70">
                          Diberikan{" "}
                          {tanggalPanjang(p.diberikan_pada)}
                          {p.tenggat ? ` · tenggat ${tanggalPanjang(p.tenggat)}` : ""}
                        </p>
                        <p className="mb-2 text-sm">
                          Selesai <strong>{p.hitungan.selesai}</strong> dari{" "}
                          {p.hitungan.total} (
                          {persenBulat(p.hitungan.selesai, p.hitungan.total)}%)
                        </p>
                        <ul className="divide-y divide-black/10 text-sm dark:divide-white/10">
                          {p.anggota.map((a) => {
                            const k = kategori(a);
                            return (
                              <li key={a.anggota_id} className="py-1.5">
                                <span className="font-medium">{a.anggota_nama}</span>
                                {a.anggota_aktif ? (
                                  ""
                                ) : (
                                  <span className="text-xs opacity-60">
                                    {" "}
                                    (tidak aktif)
                                  </span>
                                )}
                                {" · "}
                                <span className={`font-semibold ${WARNA[k]}`}>
                                  {KATEGORI_PROYEK[k]}
                                </span>
                                {a.dilaporkan && !a.dilaporkan_sendiri ? (
                                  <span className="text-xs opacity-60">
                                    {" "}
                                    (diisi pemimpin)
                                  </span>
                                ) : null}
                                {a.hasil ? (
                                  <p className="mt-0.5 whitespace-pre-line opacity-90">
                                    Hasil: {a.hasil}
                                  </p>
                                ) : null}
                                {a.alasan ? (
                                  <p className="mt-0.5 whitespace-pre-line opacity-90">
                                    Alasan: {a.alasan}
                                  </p>
                                ) : null}
                                {a.keterangan ? (
                                  <p className="mt-0.5 text-xs opacity-70">
                                    Catatan pemimpin: {a.keterangan}
                                  </p>
                                ) : null}
                              </li>
                            );
                          })}
                        </ul>
                            </div>
                          ))}
                        </div>
                      </details>
                    );
                  })}
                </div>
              ))}
            </div>
          </Kotak>
        </>
      )}

      <div className="jangan-cetak mb-6 flex flex-wrap items-center gap-2">
        <TombolPdf
          parameter={{
            laporan: "proyek",
            cakupan,
            cakupan_id: cakupanId ?? "",
          }}
        />
        <span className="text-xs opacity-70">
          Pilih &ldquo;Simpan sebagai PDF&rdquo; di dialog cetak. Tercatat di
          log.
        </span>
      </div>
    </>
  );
}

const KOLOM: KategoriProyek[] = ["selesai", "sedang", "belum", "tidak_dikerjakan", "belum_dilaporkan"];
const JUDUL_KOLOM: Record<KategoriProyek, string> = {
  selesai: "Selesai",
  sedang: "Sedang",
  belum: "Belum",
  tidak_dikerjakan: "Tidak dikerjakan",
  belum_dilaporkan: "Belum lapor",
};

/** Satu baris tabel: nama, jumlah proyek, lalu persen + jumlah tiap kategori. */
function BarisHitungan({
  nama,
  keterangan,
  proyek,
  h,
  jenis,
}: {
  nama: string;
  keterangan?: string;
  proyek: number;
  h: Hitungan;
  jenis: "tim" | "kelompok";
}) {
  const tim = jenis === "tim";
  return (
    <tr
      className={
        tim
          ? "border-b border-black/20 bg-black/[0.04] font-semibold dark:border-white/20 dark:bg-white/[0.06]"
          : "border-b border-black/10 dark:border-white/10"
      }
    >
      <td className={`py-1.5 pr-2 ${tim ? "pl-1" : "pl-4"}`}>
        {nama}
        {keterangan ? <span className="block text-xs font-normal opacity-60">{keterangan}</span> : null}
      </td>
      <td className="py-1.5 pr-2 text-right tabular-nums">
        {h.total}
        <span className="block text-xs font-normal opacity-60">{proyek} proyek</span>
      </td>
      {KOLOM.map((k) => (
        <td key={k} className="py-1.5 pr-2 text-right tabular-nums last:pr-1">
          <span className={k === "selesai" ? WARNA.selesai : undefined}>{persenBulat(h[k], h.total)}%</span>
          <span className="block text-xs font-normal opacity-60">{h[k]}</span>
        </td>
      ))}
    </tr>
  );
}

/** Tabel dikelompokkan per tim: baris total tim, lalu kelompok-kelompoknya. */
function TabelTimKelompok({ laporan }: { laporan: ReturnType<typeof susunLaporanProyek> }) {
  const satuKelompok = laporan.kelompok.length === 1 && laporan.tim.length === 1;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[30rem] text-sm">
        <thead>
          <tr className="border-b border-black/20 text-left align-bottom text-xs dark:border-white/20">
            <th className="py-1 pr-2 pl-1">{satuKelompok ? "Kelompok" : "Tim / kelompok"}</th>
            <th className="py-1 pr-2 text-right">Penugasan</th>
            {KOLOM.map((k) => (
              <th key={k} className="py-1 pr-2 text-right leading-tight last:pr-1">
                {JUDUL_KOLOM[k]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {satuKelompok
            ? laporan.kelompok.map((k) => (
                <BarisHitungan key={k.id} nama={k.nama} keterangan={k.tim} proyek={k.proyek} h={k.hitungan} jenis="tim" />
              ))
            : laporan.tim.map((t) => [
                <BarisHitungan key={`tim-${t.nama}`} nama={`Tim ${t.nama}`} proyek={t.proyek} h={t.hitungan} jenis="tim" />,
                ...t.kelompok.map((k) => (
                  <BarisHitungan key={k.id} nama={k.nama} proyek={k.proyek} h={k.hitungan} jenis="kelompok" />
                )),
              ])}
          {laporan.tim.length > 1 ? (
            <BarisHitungan nama="Semua tim" proyek={laporan.jumlahProyek} h={laporan.total} jenis="tim" />
          ) : null}
        </tbody>
      </table>
    </div>
  );
}

function Ringkasan({ h }: { h: Hitungan }) {
  return (
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {(Object.keys(KATEGORI_PROYEK) as KategoriProyek[]).map((k) => (
        <div
          key={k}
          className="rounded-lg border border-black/10 p-2 dark:border-white/10"
        >
          <dt className="text-xs opacity-70">{KATEGORI_PROYEK[k]}</dt>
          <dd className={`text-xl font-bold tabular-nums ${WARNA[k]}`}>
            {h[k]}{" "}
            <span className="text-sm font-normal opacity-70">
              ({persenBulat(h[k], h.total)}%)
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
