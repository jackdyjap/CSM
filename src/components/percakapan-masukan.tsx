import { waktuWib } from "@/lib/format";
import type { PesanMasukan } from "@/lib/masukan";

/**
 * Percakapan satu masukan (keputusan 69), terlama dulu. Pesan saya rata kanan.
 * Pesan pengirim masukan tanpa nama tampil "Pengirim (tanpa nama)" bagi penerima.
 */
export function PercakapanMasukan({ pesan }: { pesan: PesanMasukan[] }) {
  if (pesan.length === 0) return <p className="text-xs opacity-70">Belum ada balasan.</p>;
  return (
    <ol className="space-y-2" aria-label="Percakapan">
      {pesan.map((p) => {
        const siapa = p.milik_saya
          ? "Anda"
          : p.dari_pengirim
            ? (p.penulis_nama ? `${p.penulis_nama} (pengirim)` : "Pengirim (tanpa nama)")
            : (p.penulis_nama ?? "Penerima");
        return (
          <li
            key={p.id}
            className={`max-w-[90%] rounded-lg px-3 py-2 text-sm ${
              p.milik_saya ? "ml-auto bg-utama/10" : "bg-black/5 dark:bg-white/10"
            }`}
          >
            <p className="text-xs font-semibold opacity-70">
              {siapa} · {waktuWib(p.dibuat_pada)}
            </p>
            <p className="whitespace-pre-line">{p.isi}</p>
          </li>
        );
      })}
    </ol>
  );
}

/** Ringkasan masih pending: belum direspon + sedang ditangani. */
export function InfoPending({ belum, ditangani }: { belum: number; ditangani: number }) {
  return (
    <p className="mb-3 rounded-lg border border-black/10 px-3 py-2 text-sm dark:border-white/10">
      <strong>Masih pending: {belum + ditangani}</strong>{" "}
      <span className="opacity-70">
        (Belum direspon {belum} · Sedang ditangani {ditangani})
      </span>
    </p>
  );
}
