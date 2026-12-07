import { redirect } from "next/navigation";
import { GrafikBatangTeduh, GrafikPelaksana, type BatangTeduh } from "@/components/grafik-saat-teduh";
import { bacaGrafik, jumlahkan, type Jumlah } from "@/components/laporan-saat-teduh";
import { TombolCetak } from "@/components/tombol-cetak";
import { Judul, Pesan, TautanTombol } from "@/components/ui";
import { waktuWib } from "@/lib/format";
import { pesanBacaGagal } from "@/lib/galat";
import { bacaBulan, hariDalamBulan, labelBulan, persen, type BarisRingkasanTeduh } from "@/lib/saat-teduh";
import { wajibMasuk } from "@/lib/sesi";

type BarisAnggota = {
  anggota_id: string;
  nama_lengkap: string;
  akun_id: string | null;
  jumlah_hari: number;
  jumlah_catatan: number;
  total_menit: number;
};

/**
 * Laporan Saat Teduh siap cetak / simpan PDF (keputusan 70): mengikuti bulan dan
 * cakupan yang dipilih, selalu dikelompokkan per tim lalu per kelompok. Hanya
 * angka (tanpa isi catatan); anggota yang belum melaksanakan hanya dihitung.
 * Hanya tim/kelompok yang ada pelaksananya yang ditampilkan (keputusan 74).
 * Hak akses mengikuti ringkasan_saat_teduh (kelompok yang boleh saya lihat).
 */
export default async function HalamanCetakSaatTeduh({ searchParams }: PageProps<"/laporan-saat-teduh/cetak">) {
  const sp = await searchParams;
  const { supabase, peran } = await wajibMasuk();
  if (!peran.admin && peran.ketua_tim.length === 0 && peran.pemimpin.length === 0) redirect("/beranda");

  const bulan = bacaBulan(sp.bulan);
  const grafik = bacaGrafik(sp.g);
  const cak = typeof sp.cak === "string" ? sp.cak : "semua";
  const [jenis, idCak] = cak.split(":");

  const { data, error } = await supabase.rpc("ringkasan_saat_teduh", { p_bulan: `${bulan}-01` });
  const semuaBaris = (data ?? []) as BarisRingkasanTeduh[];
  const baris =
    jenis === "kelompok"
      ? semuaBaris.filter((b) => b.kelompok_id === idCak)
      : jenis === "tim"
        ? semuaBaris.filter((b) => b.tim_id === idCak)
        : semuaBaris;
  if (!error && jenis !== "semua" && baris.length === 0) redirect("/beranda");
  // Hanya tim/kelompok yang ada datanya yang ditampilkan (keputusan 74); total tetap dari semua.
  const tampil = baris.filter((b) => b.bersaat_teduh > 0);
  const tersembunyi = baris.length - tampil.length;

  // Rincian anggota setiap kelompok dalam cakupan (aturan akses diperiksa database).
  const rincian = new Map<string, BarisAnggota[]>();
  await Promise.all(
    tampil.map(async (b) => {
      const { data: d } = await supabase.rpc("saat_teduh_per_anggota", {
        p_kelompok: b.kelompok_id,
        p_bulan: `${bulan}-01`,
      });
      rincian.set(b.kelompok_id, (d ?? []) as BarisAnggota[]);
    }),
  );

  const perTim = new Map<string, { nama: string; kelompok: BarisRingkasanTeduh[] }>();
  for (const b of tampil) {
    const t = perTim.get(b.tim_id) ?? { nama: b.tim_nama, kelompok: [] };
    t.kelompok.push(b);
    perTim.set(b.tim_id, t);
  }
  const total = jumlahkan(baris);
  const hariBulan = hariDalamBulan(bulan);
  const namaCakupan =
    jenis === "kelompok" && baris[0]
      ? `${baris[0].kelompok_nama} (Tim ${baris[0].tim_nama})`
      : jenis === "tim" && baris[0]
        ? `Tim ${baris[0].tim_nama}`
        : "Semua tim";

  // Grafik ringkasan: per tim (semua), per kelompok (satu tim), per anggota (satu kelompok).
  let batang: BatangTeduh[] = [];
  let skala = 100;
  if (jenis === "kelompok") {
    skala = hariBulan;
    batang = (rincian.get(idCak) ?? [])
      .filter((a) => a.akun_id && a.jumlah_catatan > 0)
      .map((a) => ({
        kunci: a.anggota_id,
        label: a.nama_lengkap,
        nilai: a.jumlah_hari,
        teks: `${a.jumlah_hari}/${hariBulan} hari · ${persen(a.jumlah_hari, hariBulan)}`,
      }));
  } else if (jenis === "tim") {
    batang = tampil.map((k) => ({
      kunci: k.kelompok_id,
      label: k.kelompok_nama,
      nilai: (k.bersaat_teduh / Math.max(1, k.punya_akun)) * 100,
      teks: `${k.bersaat_teduh}/${k.punya_akun} · ${persen(k.bersaat_teduh, k.punya_akun)}`,
    }));
  } else {
    batang = [...perTim.entries()].map(([id, t]) => {
      const j = jumlahkan(baris.filter((b) => b.tim_id === id));
      return {
        kunci: id,
        label: `Tim ${t.nama}`,
        nilai: (j.bersaat_teduh / Math.max(1, j.punya_akun)) * 100,
        teks: `${j.bersaat_teduh}/${j.punya_akun} · ${persen(j.bersaat_teduh, j.punya_akun)}`,
      };
    });
  }

  const kembali = `/laporan-saat-teduh?bulan=${bulan}&g=${grafik}&cak=${encodeURIComponent(cak)}`;

  return (
    <main className="laporan print:text-black">
      <div className="jangan-cetak">
        <Judul kecil="Siap dicetak atau disimpan sebagai PDF">Unduh laporan saat teduh</Judul>
        <div className="mb-3 flex flex-wrap gap-2">
          <TautanTombol href={jenis === "kelompok" && !peran.admin && peran.ketua_tim.length === 0 ? `/kelompok/${idCak}/saat-teduh?bulan=${bulan}&g=${grafik}` : kembali}>
            ← Kembali
          </TautanTombol>
          <TombolCetak teks="Simpan sebagai PDF" />
        </div>
        <Pesan jenis="info">
          Ketuk <strong>Simpan sebagai PDF</strong>, lalu pilih tujuan <strong>Simpan sebagai PDF</strong> (Android /
          komputer) atau <strong>Bagikan → Simpan ke File</strong> (iPhone). Laporan hanya berisi angka, tanpa isi
          catatan saat teduh.
        </Pesan>
      </div>

      {error ? (
        <Pesan jenis="galat">{pesanBacaGagal(error, "Laporan saat teduh")}</Pesan>
      ) : (
        <article className="rounded-xl border border-black/10 bg-white p-4 text-black print:border-0 print:p-0">
          <header className="mb-4 border-b border-black/20 pb-2">
            <h1 className="text-xl font-bold">Laporan Saat Teduh · {labelBulan(bulan)}</h1>
            <p className="text-sm">Cakupan: {namaCakupan}</p>
            <p className="text-xs opacity-70">
              Dicetak {waktuWib(new Date())} oleh {peran.nama}. Dihitung dari anggota aktif yang punya akun; pelaksana =
              minimal 1 catatan di bulan itu; persen per anggota = hari dari {hariBulan} hari.
            </p>
          </header>

          <section className="mb-4">
            <KalimatJumlah j={total} besar />
            {grafik === "pie" ? (
              <div className="mt-3 max-w-md">
                <GrafikPelaksana pelaksana={total.bersaat_teduh} dari={total.punya_akun} />
              </div>
            ) : grafik === "batang" && batang.length > 0 ? (
              <div className="mt-3">
                <GrafikBatangTeduh batang={batang} skala={skala} />
              </div>
            ) : null}
          </section>

          {tampil.length === 0 ? <p>Belum ada pelaksana saat teduh di bulan ini.</p> : null}
          {[...perTim.entries()].map(([timId, t]) => (
            <section key={timId} className="mb-5">
              <h2 className="border-b-2 border-black/30 pb-1 text-lg font-bold">Tim {t.nama}</h2>
              <div className="mb-2 mt-1">
                <KalimatJumlah j={jumlahkan(baris.filter((b) => b.tim_id === timId))} />
              </div>
              {t.kelompok.map((k) => {
                const anggota = rincian.get(k.kelompok_id) ?? [];
                const pelaksana = anggota.filter((a) => a.akun_id && a.jumlah_catatan > 0);
                const belum = anggota.filter((a) => a.akun_id && a.jumlah_catatan === 0).length;
                const tanpaAkun = anggota.filter((a) => !a.akun_id).length;
                return (
                  <div key={k.kelompok_id} className="mb-3 break-inside-avoid pl-3">
                    <h3 className="font-semibold">Kelompok {k.kelompok_nama}</h3>
                    <KalimatJumlah j={k} />
                    {pelaksana.length > 0 ? (
                      <table className="mt-1 w-full border-collapse text-sm">
                        <thead>
                          <tr className="border-b border-black/30 text-left">
                            <th className="py-1 pr-2 font-semibold">Nama</th>
                            <th className="py-1 pr-2 text-right font-semibold">Hari</th>
                            <th className="py-1 pr-2 text-right font-semibold">%</th>
                            <th className="py-1 pr-2 text-right font-semibold">Catatan</th>
                            <th className="py-1 text-right font-semibold">Menit</th>
                          </tr>
                        </thead>
                        <tbody>
                          {pelaksana.map((a) => (
                            <tr key={a.anggota_id} className="border-b border-black/10">
                              <td className="py-1 pr-2">{a.nama_lengkap}</td>
                              <td className="py-1 pr-2 text-right tabular-nums">
                                {a.jumlah_hari}/{hariBulan}
                              </td>
                              <td className="py-1 pr-2 text-right tabular-nums">{persen(a.jumlah_hari, hariBulan)}</td>
                              <td className="py-1 pr-2 text-right tabular-nums">{a.jumlah_catatan}</td>
                              <td className="py-1 text-right tabular-nums">{a.total_menit}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : null}
                    <p className="mt-1 text-xs opacity-70">
                      {belum} anggota belum ada catatan{tanpaAkun ? ` · ${tanpaAkun} anggota tanpa akun` : ""}.
                    </p>
                  </div>
                );
              })}
            </section>
          ))}
          {tersembunyi > 0 ? (
            <p className="mt-2 text-xs opacity-70">
              {tersembunyi} kelompok tanpa pelaksana tidak ditampilkan (tetap dihitung dalam total).
            </p>
          ) : null}
        </article>
      )}
    </main>
  );
}

function KalimatJumlah({ j, besar = false }: { j: Jumlah; besar?: boolean }) {
  return (
    <p className={besar ? "text-base" : "text-sm"}>
      <strong>
        {j.bersaat_teduh} dari {j.punya_akun}
      </strong>{" "}
      anggota ({persen(j.bersaat_teduh, j.punya_akun)}) bersaat teduh · {j.jumlah_catatan} catatan
    </p>
  );
}
