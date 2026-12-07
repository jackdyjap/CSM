import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

// Komponen tampilan sederhana yang dipakai di semua halaman.

/** Warna per fitur (tema Segar, keputusan 71): teks/ikon dan latar lembut. */
export const WARNA_FITUR = {
  biru: { teks: "var(--f-biru)", bg: "var(--f-biru-bg)" },
  hijau: { teks: "var(--f-hijau)", bg: "var(--f-hijau-bg)" },
  ungu: { teks: "var(--f-ungu)", bg: "var(--f-ungu-bg)" },
  oranye: { teks: "var(--f-oranye)", bg: "var(--f-oranye-bg)" },
  pink: { teks: "var(--f-pink)", bg: "var(--f-pink-bg)" },
  toska: { teks: "var(--f-toska)", bg: "var(--f-toska-bg)" },
  batu: { teks: "var(--f-batu)", bg: "var(--f-batu-bg)" },
} as const;
export type Fitur = keyof typeof WARNA_FITUR;

/** Pita judul berwarna di atas halaman: nama aplikasi, judul, keterangan kecil. */
export function Judul({ children, kecil, ikon: Ikon }: { children: ReactNode; kecil?: ReactNode; ikon?: LucideIcon }) {
  return (
    <header
      className="pita -mx-4 -mt-6 mb-5 rounded-b-3xl px-5 pb-6 pt-5 text-white shadow-md"
      style={{ background: "var(--pita)" }}
    >
      <p className="text-xs font-medium tracking-wide opacity-90">CSM - COOL Support Ministry</p>
      <h1 className="mt-1 flex items-center gap-2 text-2xl font-bold">
        {Ikon ? <Ikon aria-hidden className="h-6 w-6 flex-none opacity-90" /> : null}
        <span>{children}</span>
      </h1>
      {kecil ? <p className="mt-1 text-sm opacity-90">{kecil}</p> : null}
    </header>
  );
}

/** Ikon dalam kotak kecil berwarna fitur. */
export function IkonFitur({ ikon: Ikon, fitur }: { ikon: LucideIcon; fitur: Fitur }) {
  const w = WARNA_FITUR[fitur];
  return (
    <span
      aria-hidden
      className="inline-flex h-9 w-9 flex-none items-center justify-center rounded-xl"
      style={{ background: w.bg, color: w.teks }}
    >
      <Ikon className="h-5 w-5" />
    </span>
  );
}

export function Kotak({
  children,
  judul,
  fitur,
  ikon,
}: {
  children: ReactNode;
  judul?: ReactNode;
  /** Warna fitur: garis atas dan ikon judul. */
  fitur?: Fitur;
  ikon?: LucideIcon;
}) {
  return (
    <section
      className="mb-4 rounded-2xl border border-black/5 bg-kartu p-4 shadow-[0_2px_10px_rgba(15,23,42,0.07)] dark:border-white/10"
      style={fitur ? { borderTop: `4px solid ${WARNA_FITUR[fitur].teks}` } : undefined}
    >
      {judul ? (
        <h2 className="mb-3 flex items-center gap-2.5 text-lg font-semibold">
          {ikon ? <IkonFitur ikon={ikon} fitur={fitur ?? "toska"} /> : null}
          <span>{judul}</span>
        </h2>
      ) : null}
      {children}
    </section>
  );
}

/** Lencana angka (mis. jumlah yang perlu ditanggapi). */
export function Lencana({ children }: { children: ReactNode }) {
  return (
    <span className="ml-1.5 inline-flex min-w-6 items-center justify-center rounded-full bg-aksen px-2 text-xs font-bold text-white">
      {children}
    </span>
  );
}

const gayaTombol = {
  utama: "bg-utama text-di-utama shadow-sm shadow-utama/30 hover:brightness-110",
  biasa: "border border-utama/25 bg-utama/10 text-utama hover:bg-utama/15",
  bahaya: "border border-red-600/40 text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950",
};

/** Gaya tombol lembut berwarna fitur (pengganti warna toska tombol "biasa"). */
function gayaFitur(warna?: Fitur) {
  if (!warna) return undefined;
  const w = WARNA_FITUR[warna];
  return { background: w.bg, color: w.teks, borderColor: `color-mix(in srgb, ${w.teks} 30%, transparent)` };
}

export function Tombol({
  jenis = "utama",
  className = "",
  warna,
  style,
  ...props
}: ComponentProps<"button"> & { jenis?: keyof typeof gayaTombol; warna?: Fitur }) {
  return (
    <button
      style={jenis === "biasa" ? { ...gayaFitur(warna), ...style } : style}
      className={`min-h-11 rounded-xl px-4 py-2 font-semibold transition-transform duration-75 active:scale-[0.97] active:opacity-80 disabled:opacity-50 disabled:active:scale-100 ${gayaTombol[jenis]} ${className}`}
      {...props}
    />
  );
}

export function TautanTombol({
  jenis = "biasa",
  className = "",
  warna,
  style,
  ...props
}: ComponentProps<typeof Link> & { jenis?: keyof typeof gayaTombol; warna?: Fitur }) {
  return (
    <Link
      style={jenis === "biasa" ? { ...gayaFitur(warna), ...style } : style}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl px-4 py-2 font-semibold transition-transform duration-75 active:scale-[0.97] active:opacity-80 ${gayaTombol[jenis]} ${className}`}
      {...props}
    />
  );
}

export function Isian({
  label,
  keterangan,
  ...props
}: ComponentProps<"input"> & { label: string; keterangan?: string }) {
  return (
    <label className="mb-3 block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      <input
        className="min-h-11 w-full rounded-lg border border-black/20 bg-white px-3 py-2 text-base dark:border-white/20 dark:bg-black/30"
        {...props}
      />
      {keterangan ? <span className="mt-1 block text-xs opacity-70">{keterangan}</span> : null}
    </label>
  );
}

export function IsianPanjang({
  label,
  ...props
}: ComponentProps<"textarea"> & { label: string }) {
  return (
    <label className="mb-3 block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      <textarea
        rows={3}
        className="w-full rounded-lg border border-black/20 bg-white px-3 py-2 text-base dark:border-white/20 dark:bg-black/30"
        {...props}
      />
    </label>
  );
}

export function Pilihan({
  label,
  children,
  ...props
}: ComponentProps<"select"> & { label: string }) {
  return (
    <label className="mb-3 block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      <select
        className="min-h-11 w-full rounded-lg border border-black/20 bg-white px-3 py-2 text-base dark:border-white/20 dark:bg-black/30"
        {...props}
      >
        {children}
      </select>
    </label>
  );
}

export function Pesan({ jenis, children }: { jenis: "galat" | "sukses" | "info"; children: ReactNode }) {
  const gaya = {
    galat: "border-red-600/30 bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-200",
    sukses: "border-green-600/30 bg-green-50 text-green-800 dark:bg-green-950 dark:text-green-200",
    info: "border-blue-600/30 bg-blue-50 text-blue-900 dark:bg-blue-950 dark:text-blue-100",
  }[jenis];
  return (
    <p role={jenis === "galat" ? "alert" : "status"} className={`mb-3 rounded-lg border px-3 py-2 text-sm ${gaya}`}>
      {children}
    </p>
  );
}

/** Lipatan berisi alat koreksi data, tertutup secara bawaan supaya layar tetap rapi. */
export function Lipatan({ judul, children }: { judul: string; children: ReactNode }) {
  return (
    <details className="group mt-3 rounded-xl border border-utama/20 bg-utama/5">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between px-3 text-sm font-medium">
        {judul}
        <span aria-hidden className="opacity-60 transition-transform group-open:rotate-180">
          ▾
        </span>
      </summary>
      <div className="space-y-4 border-t border-utama/20 p-3">{children}</div>
    </details>
  );
}
