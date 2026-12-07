import { Download } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PasangAplikasi } from "@/components/pasang-aplikasi";
import { Judul, Kotak } from "@/components/ui";

export const metadata: Metadata = { title: "Pasang aplikasi CSM" };

/**
 * Halaman yang dibagikan ke anggota untuk memasang aplikasi di layar utama HP
 * (keputusan 72). Bisa dibuka tanpa login.
 */
export default function HalamanPasang() {
  return (
    <main>
      <Judul ikon={Download} kecil="Untuk HP Android dan iPhone">
        Pasang aplikasi CSM
      </Judul>
      <Kotak>
        <div className="mb-4 flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ikon/ikon-192.png" alt="Ikon aplikasi CSM" width={56} height={56} className="rounded-2xl shadow" />
          <div>
            <p className="font-semibold">Absensi CSM</p>
            <p className="text-sm opacity-70">Ikon ini akan muncul di layar utama HP Anda.</p>
          </div>
        </div>
        <PasangAplikasi />
      </Kotak>
      <p className="text-center text-sm opacity-70">
        Sudah punya akun? <Link href="/masuk" className="text-utama underline">Masuk</Link>
      </p>
    </main>
  );
}
