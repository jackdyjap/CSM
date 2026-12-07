"use client";

import { CircleCheck, Copy, Download, EllipsisVertical, Share, SquarePlus } from "lucide-react";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Tombol } from "./ui";

// Memasang aplikasi CSM di layar utama HP (keputusan 72). Situs web tidak bisa
// membuat ikon tanpa persetujuan pengguna: Android/Chrome memakai jendela pasang
// bawaan (beforeinstallprompt), iPhone hanya lewat Safari → Bagikan → Tambahkan
// ke Layar Utama, jadi untuk iPhone ditampilkan panduan langkah demi langkah.

type PromptPasang = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const KUNCI_TUTUP = "csm-pasang-ditutup";
let tundaan: PromptPasang | null = null;
let baruTerpasang = false;
let versi = 0;
const pendengar = new Set<() => void>();
const kabari = () => {
  versi++;
  pendengar.forEach((f) => f());
};

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); // tampilkan lewat tombol kita sendiri
    tundaan = e as PromptPasang;
    kabari();
  });
  window.addEventListener("appinstalled", () => {
    baruTerpasang = true;
    tundaan = null;
    kabari();
  });
}

function langganan(f: () => void) {
  pendengar.add(f);
  const mq = window.matchMedia("(display-mode: standalone)");
  mq.addEventListener("change", f);
  return () => {
    pendengar.delete(f);
    mq.removeEventListener("change", f);
  };
}

type Keadaan = {
  perangkat: "ios-safari" | "ios-lain" | "android" | "lain";
  terpasang: boolean;
  bisaPrompt: boolean;
  ditutup: boolean;
};

let simpanan: { kunci: string; nilai: Keadaan } | null = null;

function bacaKeadaan(): Keadaan {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const perangkat: Keadaan["perangkat"] = ios
    ? /CriOS|FxiOS|EdgiOS|OPiOS|FBAN|FBAV|Instagram|Line\/|WhatsApp|GSA\//.test(ua)
      ? "ios-lain"
      : "ios-safari"
    : /Android/.test(ua)
      ? "android"
      : "lain";
  const terpasang =
    baruTerpasang ||
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  let ditutup = false;
  try {
    ditutup = localStorage.getItem(KUNCI_TUTUP) === "1";
  } catch {
    // penyimpanan peramban tidak tersedia: anggap belum ditutup
  }
  const kunci = `${perangkat}|${terpasang}|${Boolean(tundaan)}|${ditutup}|${versi}`;
  if (simpanan?.kunci !== kunci) {
    simpanan = { kunci, nilai: { perangkat, terpasang, bisaPrompt: Boolean(tundaan), ditutup } };
  }
  return simpanan.nilai;
}

function useKeadaan() {
  return useSyncExternalStore(langganan, bacaKeadaan, () => null);
}

async function pasang(setPesan: (p: string) => void) {
  if (!tundaan) return;
  await tundaan.prompt();
  const { outcome } = await tundaan.userChoice;
  tundaan = null;
  kabari();
  setPesan(
    outcome === "accepted"
      ? "Aplikasi CSM sedang dipasang. Ikonnya akan muncul di layar utama HP Anda."
      : "Pemasangan dibatalkan. Anda bisa mencoba lagi kapan saja.",
  );
}

function Langkah({ no, children }: { no: number; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="inline-flex h-7 w-7 flex-none items-center justify-center rounded-full bg-utama text-sm font-bold text-di-utama">
        {no}
      </span>
      <span className="pt-0.5">{children}</span>
    </li>
  );
}

function PanduanIphone() {
  return (
    <ol className="space-y-3 text-sm">
      <Langkah no={1}>
        Ketuk tombol <strong>Bagikan</strong> <Share aria-label="ikon Bagikan" className="inline h-5 w-5 align-text-bottom text-utama" />{" "}
        (<em>Share</em>) di bawah layar Safari. Bila tidak terlihat, ketuk dulu{" "}
        <strong>•••</strong> lalu <strong>Bagikan</strong>.
      </Langkah>
      <Langkah no={2}>
        Gulir ke bawah, ketuk <strong>Tambahkan ke Layar Utama</strong>{" "}
        <SquarePlus aria-hidden className="inline h-5 w-5 align-text-bottom text-utama" /> (<em>Add to Home Screen</em>).
      </Langkah>
      <Langkah no={3}>
        Ketuk <strong>Tambah</strong> (<em>Add</em>) di kanan atas. Ikon <strong>CSM</strong> muncul di layar utama.
      </Langkah>
    </ol>
  );
}

function PanduanAndroid() {
  return (
    <ol className="space-y-3 text-sm">
      <Langkah no={1}>Buka tautan ini di aplikasi <strong>Chrome</strong>.</Langkah>
      <Langkah no={2}>
        Ketuk menu <EllipsisVertical aria-label="titik tiga" className="inline h-5 w-5 align-text-bottom text-utama" /> di
        kanan atas.
      </Langkah>
      <Langkah no={3}>
        Pilih <strong>Instal aplikasi</strong> atau <strong>Tambahkan ke layar utama</strong>, lalu <strong>Instal</strong>.
      </Langkah>
    </ol>
  );
}

function SalinTautan() {
  const [disalin, setDisalin] = useState(false);
  const alamat = typeof window === "undefined" ? "" : `${window.location.origin}/pasang`;
  return (
    <div className="space-y-2">
      <p className="rounded-lg bg-utama/10 px-3 py-2 font-mono text-sm break-all">{alamat}</p>
      <Tombol
        type="button"
        jenis="biasa"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(alamat);
            setDisalin(true);
          } catch {
            setDisalin(false);
          }
        }}
      >
        <Copy aria-hidden className="mr-1 inline h-4 w-4" />
        {disalin ? "Tautan disalin" : "Salin tautan"}
      </Tombol>
    </div>
  );
}

/** Isi lengkap halaman /pasang. */
export function PasangAplikasi() {
  const k = useKeadaan();
  const [pesan, setPesan] = useState<string | null>(null);

  if (!k) return <p className="text-sm opacity-70">Memeriksa HP Anda…</p>;

  if (k.terpasang) {
    return (
      <div className="space-y-3">
        <p className="flex items-center gap-2 font-semibold text-utama">
          <CircleCheck aria-hidden className="h-6 w-6" /> Aplikasi CSM sudah terpasang di HP ini.
        </p>
        <p className="text-sm opacity-80">Buka lewat ikon CSM di layar utama HP Anda.</p>
        <Link href="/beranda" className="inline-flex min-h-11 items-center rounded-xl bg-utama px-4 font-semibold text-di-utama">
          Ke Beranda
        </Link>
      </div>
    );
  }

  if (k.bisaPrompt || pesan) {
    return (
      <div className="space-y-3">
        <p className="text-sm">Cukup satu ketukan: ikon CSM akan ditambahkan ke layar utama HP Anda.</p>
        {k.bisaPrompt ? (
          <Tombol type="button" className="w-full" onClick={() => pasang(setPesan)}>
            <Download aria-hidden className="mr-2 inline h-5 w-5" />
            Pasang aplikasi CSM
          </Tombol>
        ) : null}
        {pesan ? <p className="text-sm font-medium">{pesan}</p> : null}
      </div>
    );
  }

  if (k.perangkat === "ios-safari") {
    return (
      <div className="space-y-3">
        <p className="text-sm">Di iPhone/iPad, pasang lewat Safari dalam 3 langkah:</p>
        <PanduanIphone />
      </div>
    );
  }

  if (k.perangkat === "ios-lain") {
    return (
      <div className="space-y-3">
        <p className="text-sm">
          Di iPhone/iPad, aplikasi hanya bisa dipasang lewat <strong>Safari</strong>. Salin tautan di bawah, buka{" "}
          <strong>Safari</strong>, tempel di kolom alamat, lalu ikuti langkahnya.
        </p>
        <SalinTautan />
        <details className="rounded-xl border border-utama/20 bg-utama/5 p-3 text-sm">
          <summary className="cursor-pointer font-medium">Langkah di Safari</summary>
          <div className="mt-3">
            <PanduanIphone />
          </div>
        </details>
      </div>
    );
  }

  if (k.perangkat === "android") {
    return (
      <div className="space-y-3">
        <p className="text-sm">Pasang lewat Chrome dalam 3 langkah:</p>
        <PanduanAndroid />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm">
        Halaman ini untuk HP. Buka tautan berikut di HP Android (Chrome) atau iPhone (Safari) untuk memasang aplikasi
        CSM di layar utama.
      </p>
      <SalinTautan />
    </div>
  );
}

/** Pengingat kecil di Beranda; hilang setelah terpasang atau "Nanti saja". */
export function PengingatPasang() {
  const k = useKeadaan();
  const [pesan, setPesan] = useState<string | null>(null);
  if (!k || k.terpasang || k.ditutup || (k.perangkat === "lain" && !k.bisaPrompt)) return null;

  const tutup = () => {
    try {
      localStorage.setItem(KUNCI_TUTUP, "1");
    } catch {
      // abaikan: pengingat muncul lagi saat halaman dibuka ulang
    }
    kabari();
  };

  return (
    <section
      className="mb-4 rounded-2xl border border-utama/25 bg-utama/10 p-4"
      aria-label="Pasang aplikasi di HP"
    >
      <p className="mb-1 flex items-center gap-2 font-semibold">
        <Download aria-hidden className="h-5 w-5 text-utama" /> Pasang aplikasi CSM di HP
      </p>
      <p className="mb-3 text-sm opacity-80">Supaya bisa dibuka langsung dari ikon CSM di layar utama.</p>
      {pesan ? <p className="mb-2 text-sm font-medium">{pesan}</p> : null}
      <div className="flex flex-wrap gap-2">
        {k.bisaPrompt ? (
          <Tombol type="button" onClick={() => pasang(setPesan)}>
            Pasang sekarang
          </Tombol>
        ) : (
          <Link href="/pasang" className="inline-flex min-h-11 items-center rounded-xl bg-utama px-4 font-semibold text-di-utama">
            Lihat caranya
          </Link>
        )}
        <Tombol type="button" jenis="biasa" onClick={tutup}>
          Nanti saja
        </Tombol>
      </div>
    </section>
  );
}
