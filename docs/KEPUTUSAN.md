# Keputusan Proyek

Daftar keputusan yang sudah disetujui pemilik proyek, sebagai pelengkap `SPESIFIKASI.md`.

## Dari spesifikasi (bagian 11)

- Anggota tidak dapat melihat catatan khusus tentang dirinya.
- Admin dan Ketua Tim dapat membaca isi catatan khusus.
- Anggota otomatis ditandai tidak aktif setelah 3 bulan berturut-turut tidak hadir.
- Data anggota tidak aktif disimpan paling lama 1 tahun.

## Diputuskan saat Fase 1 (12 November 2026)

1. **Peran ganda boleh.** Satu orang boleh, misalnya, menjadi ketua tim sekaligus pemimpin kelompok. Haknya digabung.
2. **Pemimpin dan wakil.** Satu kelompok boleh punya pemimpin dan wakil, dengan **hak yang sama persis**. Kolom `jabatan` hanya untuk label tampilan.
3. **Aktif kembali otomatis.** Anggota tidak aktif yang ditandai hadir otomatis aktif lagi.
4. **Hapus total.** Setelah 1 tahun tidak aktif, data anggota dihapus total, termasuk riwayat kehadiran, catatan khusus, status proyek, dan foto.
5. **Zona waktu WIB** (Asia/Jakarta) untuk semua kelompok.

## Keputusan teknis (Fase 1)

- **Catatan khusus** hanya bisa diakses lewat fungsi (`tulis_catatan`, `ubah_catatan`, `hapus_catatan`, `baca_catatan`), supaya setiap pembacaan tercatat di log. **Tidak seorang pun** bisa membaca atau menulis catatan tentang dirinya sendiri, termasuk pemimpin yang juga terdaftar sebagai anggota.
- **Riwayat kehadiran anggota** dilihat lewat `riwayat_kehadiran_saya()`. Catatan alasan absen yang ditulis pemimpin tidak ditampilkan kepada anggota.
- **Persetujuan data (UU PDP).** Data pribadi baru bisa diisi setelah persetujuan tercatat. Siapa yang mencatat (anggota sendiri atau pemimpin) diisi otomatis. Anggota di bawah 18 tahun wajib memiliki nama wali.
- **QR pertemuan** berganti setiap 45 detik. Kode yang sedang tampil dan satu kode sebelumnya diterima, untuk memberi jeda bagi koneksi lambat. QR hanya berlaku untuk kelompok sendiri, pada hari pertemuan, selama pertemuan dibuka, dan sekali per anggota.
- **Penandaan tidak aktif** tidak berlaku bila kelompok sama sekali tidak mengadakan pertemuan dalam 3 bulan terakhir, dan tidak berlaku untuk anggota yang bergabung kurang dari 3 bulan.
- **Foto** disimpan di bucket privat `foto-anggota/<id anggota>/…` (maksimal 2 MB, jpeg/png/webp). Foto yang harus dihapus dicatat di `internal.antrean_hapus_foto`. Penghapusnya (Edge Function) belum dibuat.

## Diputuskan saat Fase 2 (12 November 2026)

6. **Login dengan email ATAU nomor HP, tanpa kode SMS (Cara B).**
   - Nomor HP diubah di belakang layar menjadi alamat pengganti `62xxxx@hp.invalid` (akhiran `.invalid` tidak pernah menerima email). Pengguna cukup mengetik nomor HP-nya.
   - Akun hanya dibuat lewat **tautan undangan** dari pemimpin (berlaku 7 hari, sekali pakai) atau oleh **Admin**.
   - **Lupa kata sandi:** pemimpin/wakil membuat **tautan atur ulang** (berlaku 24 jam, sekali pakai) untuk anggotanya, lalu mengirimkannya lewat WhatsApp. Admin bisa membuatnya untuk akun siapa saja. Pemimpin tidak bisa membuatnya untuk sesama staf, supaya tidak ada pengambilalihan akun pemimpin.
   - Verifikasi lewat SMS/WhatsApp (Cara A) bisa ditambahkan nanti.
   - Pemulihan mandiri lewat email belum diaktifkan, karena pengiriman email bawaan Supabase terbatas. Bila diperlukan, pasang layanan email sendiri (SMTP) terlebih dahulu.
7. **Kata sandi minimal 8 karakter.**

## Diputuskan saat Fase 3 (17 November 2026)

8. **Profil dianggap lengkap** bila semua isian terisi **kecuali nomor HP** (opsional): nama, gender, foto, tempat dan tanggal lahir, alamat, wilayah **sampai kelurahan**, status pernikahan, pendidikan, dan pekerjaan.
9. **Pemimpin bisa menambah anggota tanpa akun** (untuk yang tidak punya HP). Bila persetujuan belum dicatat saat itu, hanya nama yang disimpan; persetujuan bisa dicatat kemudian dari halaman profil anggota.

## Keputusan teknis (Fase 3)

- **Foto dikecilkan di HP** sebelum dikirim (sisi terpanjang 800 piksel, JPEG mutu 85%, biasanya 100–300 KB), lalu disimpan lewat server. Foto ditampilkan lewat tautan sementara yang berlaku 1 jam.
- Tombol **Ambil foto** membuka kamera depan untuk anggota (foto diri) dan kamera belakang untuk pemimpin (memotret anggota).
- **Ketua Tim dan Admin** melihat profil anggota dalam bentuk baca-saja.
- Daftar wilayah diambil per tingkat (provinsi → kota → kecamatan → kelurahan) hanya saat dibutuhkan, supaya ringan di koneksi lambat.

## Diputuskan saat Fase 4 (17 November 2026)

10. **Menutup absensi** menandai otomatis **tidak hadir** setiap anggota aktif yang belum ditandai hadir. Alasan boleh diisi belakangan. Anggota tidak aktif, dan anggota yang bergabung setelah tanggal pertemuan, tidak ikut ditandai.
11. **Tanggal pertemuan** boleh hari ini atau tanggal yang lalu (untuk mengejar catatan yang terlewat). Tanggal masa depan ditolak database.

## Keputusan teknis (Fase 4)

- Ketukan nama di mode pertemuan langsung tersimpan satu per satu, supaya tidak ada data hilang bila koneksi putus di tengah pertemuan.
- Absensi yang sudah ditutup bisa **dibuka kembali**. Menutup ulang tidak menggandakan data, dan alasan yang sudah diisi tetap tersimpan.
- Membatalkan tanda hadir saat absensi terbuka menghapus catatan kehadiran anggota itu; saat ditutup ia akan tercatat tidak hadir.
- Catatan alasan tidak hadir hanya terlihat oleh pengurus (bukan oleh anggota), sesuai aturan Fase 1.
- Halaman pertemuan saat ini khusus pemimpin/wakil. Tampilan untuk Ketua Tim menyusul di Fase 6.

## Diputuskan 17 November 2026 (setelah uji coba pertama)

12. **Admin mengelola semua kelompok.** Admin boleh melihat **dan mengubah** anggota, profil, foto, undangan, pertemuan, absensi, persembahan, dan proyek ketaatan di semua tim dan kelompok, tanpa harus diberi peran pemimpin. Ini mengubah tabel peran di spesifikasi bagian 2, yang sebelumnya hanya memberi Admin hak membuat tim, kelompok, akun, dan peran.
    - **Catatan khusus tidak berubah:** hanya pemimpin/wakil kelompoknya yang menulis. Admin dan Ketua Tim membaca saja.
    - **Ketua Tim tidak berubah:** hanya melihat kelompok di timnya.
    - Teknis: `bantu.kelompok_dipimpin()` kini juga mengembalikan semua kelompok bila pengguna Admin (migrasi `…0800`). Fungsi catatan memakai pemeriksa terpisah `bantu.boleh_tulis_catatan()`.
13. **Setiap salah input bisa dikoreksi** oleh Admin dan pemimpin/wakil (Ketua Tim tetap hanya melihat):
    - Admin: ubah nama/hapus **tim** (hapus hanya bila tidak punya kelompok); ubah nama/**pindah tim**/hapus **kelompok**; ubah **nama akun**; **pindah anggota** ke kelompok mana pun.
    - Admin dan pemimpin: **hapus anggota**, tandai **aktif/tidak aktif** secara manual, **ubah tanggal** dan hapus pertemuan.
14. **Hapus kelompok beserta isinya** (anggota, pertemuan, absensi, persembahan, proyek, catatan) hanya oleh Admin, setelah **mengetik nama kelompok persis**. Akun login anggota tidak ikut terhapus. Tercatat di log (`hapus_kelompok_total`).
15. **Catatan khusus yang salah tulis** boleh diubah/dihapus oleh pemimpin kelompoknya **dan Admin**. Menulis catatan baru tetap hanya pemimpin/wakil.
16. **Bukti transfer persembahan**: opsional (boleh menyusul); foto atau PDF, maksimal 5 berkas per pertemuan dan 5 MB per berkas; dilihat pemimpin/wakil, Ketua Tim terkait, dan Admin; diunggah/dihapus oleh pemimpin/wakil dan Admin; anggota tidak melihat. Disimpan di folder privat `bukti-persembahan/<id pertemuan>/`, dibuka lewat tautan sementara 1 jam. Foto dikecilkan di HP (sisi terpanjang 1600 piksel) dan berkas dikirim **langsung dari peramban ke Supabase Storage** (batas kiriman lewat server Vercel sekitar 4,5 MB); server hanya mencatat daftarnya. Daftar pertemuan menandai "Bukti belum ada" bila ada persembahan tanpa bukti.

## Diputuskan saat Fase 5 (17 November 2026)

17. **Tindak lanjut** (fungsi `tindak_lanjut`, migrasi `…1100`):
    - **Absen**: anggota aktif yang tidak hadir di **3 pertemuan berturut-turut**, dihitung dari pertemuan yang absensinya sudah ditutup. Batasnya bisa diubah (parameter `p_batas_absen`).
    - **Proyek**: masuk daftar **setelah tenggat lewat** bila belum "Selesai"; status "Tidak dikerjakan" langsung masuk daftar. Anggota yang bergabung setelah proyek diberikan hanya dihitung bila sudah diberi status.
    - Dilihat oleh pemimpin/wakil, Ketua Tim terkait, dan Admin (dipakai juga untuk dashboard Fase 6).
18. **Admin boleh menulis catatan khusus** di semua kelompok, tidak hanya membaca dan mengoreksi (mengubah keputusan 12 dan 15). Ketua Tim tetap hanya membaca; tidak seorang pun bisa menulis atau membaca catatan tentang dirinya sendiri. (Migrasi `…1200`.)
19. **Profil anggota menampilkan status semua proyek ketaatan** anggota itu, dan pengelola (pemimpin/wakil/Admin) bisa langsung mengubahnya di sana. Ketua Tim membaca saja. Tampilan per proyek tetap ada.

## Diputuskan saat Fase 6 (17 November 2026)

20. **Dashboard Ketua Tim** (`/tim/[id]`, fungsi `ringkasan_tim`, migrasi `…1300`): per kelompok ditampilkan anggota aktif, status lapor pekan ini, pertemuan terakhir, rata-rata kehadiran 4 pekan, persembahan bulan ini, dan jumlah tindak lanjut.
    - **"Sudah lapor"** = ada pertemuan pekan ini (Senin–Minggu WIB) yang absensinya **sudah ditutup**; pertemuan yang masih terbuka = "Sedang berlangsung".
    - **Kehadiran 4 pekan** = jumlah hadir ÷ jumlah tercatat, dari pertemuan yang ditutup dalam 28 hari terakhir.
    - **Persembahan bulan ini** = bulan kalender WIB.
    - Dibuka oleh Ketua Tim dari tim itu dan Admin.
21. **Ketua Tim membuka detail kelompok di timnya dalam mode baca saja**: anggota dan profil (termasuk catatan dan status proyek), pertemuan (hadir, tidak hadir dan alasannya, persembahan, bukti transfer), proyek, dan tindak lanjut. Semua tombol ubah disembunyikan; database tetap menolak perubahan dari Ketua Tim.

## Diputuskan saat Fase 7 (17 November 2026)

22. **QR kartu anggota**:
    - Kartu **seukuran KTP** (85,6 × 54 mm), **8 per lembar A4**, berisi nama, kelompok, dan QR. Dicetak dari `/kelompok/[id]/kartu` (semua anggota aktif) atau dari profil anggota (satu kartu).
    - Isi QR = `CSM-K:` + kode acak 32 karakter (tanpa data pribadi). Awalan membedakannya dari QR pertemuan (Fase 8).
    - Anggota yang punya akun melihat **Kartu saya** di Profil saya, untuk ditunjukkan dari HP.
    - Pemimpin/wakil dan Admin men-scan di mode pertemuan (**Scan kartu QR**). Kartu kelompok lain ditolak; pertemuan yang absensinya sudah ditutup ditolak (migrasi `…1400`).
    - **Kartu hilang**: pemimpin/wakil atau Admin membuat ulang kode (`buat_ulang_kode_kartu`, tercatat di log); kartu lama langsung tidak berlaku.
    - Pustaka: `qrcode` 1.5.4 (membuat QR, di server) dan `qr-scanner` 1.4.2 (membaca dari kamera, di peramban), keduanya MIT.

## Diputuskan saat Fase 8 (17 November 2026)

23. **QR pertemuan dan check-in mandiri**:
    - Pemimpin/wakil atau Admin menampilkan **QR pertemuan** (layar penuh) dari mode pertemuan **hari ini**. QR berganti tiap 45 detik (aturan Fase 1), dengan hitung mundur dan penghitung "Hadir X dari Y" yang diperbarui tiap 5 detik. Layar dijaga tetap menyala bila peramban mendukung.
    - QR berisi **alamat** `…/hadir?k=<kode>`, sehingga anggota cukup memindainya dengan **kamera HP biasa / Google Lens**. Tombol "Scan QR pertemuan" juga tersedia di aplikasi.
    - Pencatatan dijalankan dari HP **setelah halaman terbuka** (bukan saat alamat dimuat), supaya pratinjau tautan tidak ikut mencatat kehadiran.
    - Pengguna yang belum login diarahkan ke halaman masuk lalu **kembali ke halaman tujuan** (`?lanjut=`). Hanya jalur di dalam aplikasi yang diterima (pencegahan *open redirect*).
    - **Riwayat kehadiran** (12 pertemuan terakhir) tampil di Profil saya: hadir/tidak, cara, dan kategori alasan. Catatan pemimpin tidak ditampilkan.

## Diputuskan saat Fase 9 (17 November 2026)

24. **Laporan demografi** (`/admin/laporan`, khusus Admin):
    - Dimensi: gender, rentang usia, pendidikan, status pernikahan, pekerjaan, provinsi, kota, kecamatan, kelurahan. Cakupan: semua tim, satu tim, atau satu kelompok. Anggota aktif saja atau semua. Tampilan jumlah atau persen.
    - Angka dihitung di database (`laporan_demografi`, per kelompok); aplikasi hanya menjumlahkan. "Belum diisi" dipisah; persen dihitung dari yang sudah mengisi.
    - Tampilan: grafik batang horizontal satu warna (biru `#2a78d6`, gelap `#3987e5`, divalidasi kontras ≥ 3:1) dengan nilai di ujung batang dan tooltip; tabel silang kategori × kelompok dengan gradasi satu warna.
    - Ekspor **Excel (.xlsx)**: lembar Ringkasan, Tabel silang (jumlah), Tabel silang (persen). Dipilih .xlsx, bukan CSV, karena Excel berbahasa Indonesia sering salah membaca pemisah CSV. **PDF** lewat Cetak / Simpan PDF. Setiap pembuatan dan ekspor tercatat di log.
    - Pustaka `exceljs` 4.4.0 (MIT). Ketergantungannya `uuid` dipaksa ke 11.1.1 (`overrides` di package.json) untuk menutup GHSA-w5hq-g745-h8pq; exceljs hanya memakai `uuid.v4`, dan pembuatan/pembacaan xlsx sudah diuji dengan versi itu.

## Diputuskan 18 November 2026

25. **Masuk dengan nama pengguna, email, ATAU nomor HP** (memperluas keputusan 6; tetap tanpa SMS).
    - Satu akun boleh punya ketiganya; masuk cukup dengan salah satunya. **Minimal satu** harus ada. Nama pengguna **tidak wajib**.
    - Ketiganya **unik**. Huruf besar/kecil dianggap sama; nomor HP disimpan dalam bentuk baku `628…`, jadi `0812…`, `+62 812…`, dan `812…` dihitung sama.
    - Nama pengguna: 3–30 karakter, huruf kecil/angka/titik/garis bawah, **diawali huruf** (sehingga tidak tertukar dengan email atau nomor HP).
    - Diisi saat daftar lewat undangan, saat Admin membuat akun, dan bisa diubah sendiri di **Profil saya → Cara masuk** (staf tanpa profil: **Akun saya**). Admin bisa mengubahnya di Akun & peran.
    - **Nomor HP login = nomor HP di profil anggota** (disamakan). Mengubah salah satunya ikut mengubah yang lain. Nomor HP profil juga unik dan tidak boleh sama dengan nomor login akun orang lain.
        - Nomor HP yang dipakai masuk tidak bisa dihapus bila akun tidak punya email/nama pengguna.
        - Nomor HP login seorang **pemimpin/staf** hanya bisa diubah orangnya sendiri atau Admin.
        - Saat migrasi: nomor dobel di profil dikosongkan kecuali satu (yang terhubung ke akun, lalu yang paling lama) dan dicatat di log (`hp_ganda_dikosongkan`); bila nomor profil dan nomor login berbeda, nomor login yang dipakai.
    - Server mencari alamat login lewat `layanan_cari_login` (khusus server). Pesan gagal masuk sama untuk "tidak terdaftar" dan "kata sandi salah". Migrasi `…1500`.
26. **Kartu anggota memuat foto dan nomor HP** selain nama, kelompok, dan QR (mengubah keputusan 22), baik kartu cetak maupun Kartu saya di HP. Isi QR tetap kode acak tanpa data pribadi. Karena kartu kini memuat data pribadi, halaman cetak mengingatkan agar kartu disimpan dan dibagikan dengan hati-hati.
27. **Atur profil sendiri untuk semua peran** (halaman `/profil`, migrasi `…1600`).
    - Setiap akun mengubah sendiri: **kata sandi** (tanpa kata sandi lama), **nama**, **cara masuk** (keputusan 25), **foto**, dan **data pribadi**.
    - **Login pertama**: semua akun (termasuk akun lama) diarahkan ke Atur profil sampai menekan **Selesai**. Akun yang dibuat Admin memakai **kata sandi sementara** yang wajib diganti dulu. Data pribadi boleh dilengkapi nanti. Halaman check-in (`/hadir`) tetap bisa dibuka.
    - **Profil staf** (tabel `profil_staf`): Admin, Ketua Tim, dan Pemimpin yang bukan anggota kelompok punya foto dan data pribadi sendiri (isian sama dengan profil anggota, nomor HP ada di cara masuk). Diisi setelah menyetujui pencatatan data; hanya dibaca orangnya sendiri dan Admin; tidak ikut absensi atau laporan demografi. Foto di `foto-anggota/staf/<id akun>/`.
    - Anggota mengubah nama lewat Nama lengkap di profilnya; **nama akun mengikuti** nama lengkap itu.
28. **Masukan: keluhan, permasalahan, usulan perbaikan** (`/masukan`, `/masukan/masuk`, migrasi `…1700`).
    - Semua peran bisa mengirim. Pengirim memilih **jenis** (Keluhan, Permasalahan, Usulan perbaikan) dan **tujuan**:
        - **Pemimpin kelompok**: hanya anggota kelompok itu.
        - **Ketua tim** dari kelompoknya: anggota, atau pemimpin/wakil kelompok itu.
        - **Admin**: siapa saja.
    - Boleh **tanpa nama**: penerima tidak melihat nama pengirim, tetapi pengirim tetap membaca balasan. Database tetap mencatat pengirimnya; hanya Admin yang bisa melihatnya (untuk menangani penyalahgunaan).
    - Penerima memberi **status** (Baru, Sedang ditangani, Selesai) dan **balasan** yang dibaca pengirim. Pemimpin/wakil menerima masukan untuk kelompoknya, ketua tim untuk timnya. **Admin membaca dan menanggapi semua masukan.**
    - Tabel `masukan` tidak bisa dibaca langsung; semua lewat loket database, supaya pengirim anonim tidak bocor. Pengiriman dan tanggapan tercatat di log (tanpa isi).
    - Beranda: kotak **Masukan**, dengan jumlah masukan baru untuk penerima.
29. **Isian Baptis (Sudah/Belum)** di profil anggota dan profil staf, tanpa tanggal atau tempat (migrasi `…1800`).
    - Termasuk data pribadi: diisi setelah persetujuan. **Wajib** untuk label "Lengkap"; pilihan "Belum" dihitung sudah diisi.
    - Menjadi dimensi **Laporan demografi** (Sudah, Belum, Belum diisi).
    - Label pendidikan **D3 diganti "Diploma"** (nilai tersimpan tetap `d3`, jadi data lama tidak berubah). Pilihan status pernikahan tetap: Single, Menikah, Duda, Janda.
30. **Status jemaat dan data jemaat oleh Ketua Tim** (mengubah keputusan 21).
    - Isian baru **Status jemaat**: Tamu, Member, Pelayan, Leader. Juga menjadi dimensi Laporan demografi.
    - Kotak **Data jemaat** di profil anggota berisi **Status jemaat, Gender, dan Aktif/Tidak aktif**. Bisa diubah oleh **Pemimpin/Wakil** kelompok itu, **Ketua Tim** dari tim itu, dan **Admin** (loket `ubah_data_jemaat`, tercatat di log). Tombol "Tandai tidak aktif" yang lama dipindah ke kotak ini.
    - Ketua Tim tetap **hanya membaca** isian profil yang lain.
    - Anggota **tidak bisa** mengubah status jemaatnya sendiri. Gender tetap baru bisa diisi setelah persetujuan data.
31. **Laporan demografi: dimensi Generasi** menurut tahun lahir (migrasi `…1900`). Gen Beta 2025–, Gen Alpha 2013–2024, Gen Z 1997–2012, Gen Y/Milenial 1981–1996, Gen X 1965–1980, Baby Boomers 1946–1964, Silent Generation ≤1945 (Pew Research; Alpha dan Beta menurut McCrindle). Diurutkan dari yang termuda. Batas tahun cukup diubah di `internal.generasi`.
32. **Laporan demografi: tampilan Ringkasan** (bawaan saat laporan dibuka). Lima info sekaligus, masing-masing dengan grafik dan jumlah "sudah mengisi/belum diisi": **Baptis, Pendidikan terakhir, Status pernikahan, Status jemaat, Generasi**. Cakupan, anggota aktif/semua, dan jumlah/persen berlaku untuk kelimanya. Ekspor Excel berisi satu lembar per info (ringkasan + jumlah per kelompok). Dimensi lain tetap bisa dipilih satu per satu dengan tabel silang. Tidak ada perubahan database.
33. **Kembali otomatis setelah menyimpan.** Di halaman detail, setelah input/update berhasil, pesan "tersimpan" tampil sekitar 1 detik lalu layar kembali ke layar sebelumnya. Berlaku untuk: profil anggota (Data diri), Data jemaat, Atur profil (nama, cara masuk, data pribadi, kata sandi), catatan khusus (tulis/ubah), ubah proyek, kirim masukan, dan tanggapi masukan.
    - **Tetap di halaman**: pembuatan tautan undangan/atur ulang (tautannya harus dibagikan dulu), mode pertemuan, daftar Admin (tim, kelompok, akun, peran), persetujuan data (formulir profil baru muncul sesudahnya), dan Atur profil saat login pertama (harus menekan Selesai).
    - Bila halaman dibuka langsung dari tautan (tidak ada layar sebelumnya di aplikasi), tujuan cadangannya Beranda, halaman kelompok, atau daftar proyek.
34. **Atur ulang kata sandi per peran** (memperluas keputusan 6; migrasi `…2000`). Caranya tetap tautan 24 jam sekali pakai.
    - **Admin**: semua akun (untuk dirinya sendiri lewat Atur profil → Ganti kata sandi).
    - **Ketua Tim**: anggota **dan** Pemimpin/Wakil kelompok di timnya; lewat kotak **Atur ulang kata sandi** di halaman kelompok. Tidak untuk Admin, Ketua Tim mana pun, atau pengurus yang juga memegang peran di luar timnya.
    - **Pemimpin/Wakil**: anggota kelompoknya yang bukan pengurus (seperti sebelumnya); sesama pengurus kelompok tidak saling reset. Tombol hanya tampil untuk akun yang boleh di-reset.
35. **Memasukkan akun yang belum tergabung ke kelompok** (migrasi `…2100`). Akun belum tergabung = akun tanpa profil anggota (dibuat Admin, kelompoknya dihapus, atau profilnya terhapus otomatis); akun pengurus juga boleh dimasukkan sebagai anggota.
    - Tombol **"+ Masukkan akun yang sudah ada"** di halaman kelompok. **Pemimpin/Wakil**: ke kelompoknya; **Ketua Tim**: ke kelompok di timnya; **Admin**: ke kelompok mana pun.
    - Pemimpin dan Ketua Tim mencari dengan **nama pengguna, email, atau nomor HP yang persis** (data kontak tidak bisa dijelajah); **Admin** juga melihat daftar lengkap.
    - **Langsung masuk** tanpa konfirmasi pemilik akun; profil anggota dibuat dengan nama akunnya dan tercatat di log. Data pribadi tetap baru bisa diisi setelah persetujuan data. Akun yang sudah tergabung dipindah lewat *Pindah ke kelompok lain*.
36. **Anggota melaporkan sendiri proyek ketaatannya** (migrasi `…2200`). Pilihan: **Belum dijalankan** + alasan (wajib), **Sedang dijalankan**, atau **Sudah selesai** + hasil yang didapat (wajib).
    - Berlaku untuk setiap anggota, termasuk pemimpin yang terdaftar sebagai anggota kelompoknya (lewat *Masukkan akun yang sudah ada*, keputusan 35).
    - Anggota hanya membaca proyek kelompoknya dan laporan **miliknya sendiri**. Alasan/hasil dibaca pemimpin/wakil, Ketua Tim, dan Admin di halaman proyek dan profil anggota, dengan tanda "dilaporkan sendiri".
    - Pemimpin/Wakil dan Admin **tetap boleh mengubah** status (termasuk "Tidak dikerjakan"); yang terakhir mengubah tercatat. Alasan hanya disimpan untuk status Belum, hasil hanya untuk Selesai.
37. **Notifikasi proyek ketaatan di Beranda.** Proyek yang belum "Sudah selesai" tampil di Beranda setiap anggota; yang belum pernah dilaporkan ditandai **"Baru"**, dan laporannya bisa langsung diisi di sana. Ini notifikasi di dalam aplikasi; notifikasi ke HP (push/WhatsApp otomatis) belum ada.
38. **Laporan proyek ketaatan untuk Admin** (`/admin/laporan-proyek`, migrasi `…2300`). Cakupan: semua tim, satu tim, atau satu kelompok.
    - Isi: **Ringkasan** (jumlah dan persen penugasan: Sudah selesai, Sedang dijalankan, Belum dijalankan, Tidak dikerjakan, **Belum dilaporkan**), **Per kelompok** (persen selesai), dan **Per proyek** (setiap anggota dengan statusnya, hasil/alasan, catatan pemimpin, dan tanda "diisi pemimpin").
    - Penugasan = proyek × anggota aktif, ditambah anggota tidak aktif yang sudah punya status. "Belum dilaporkan" = belum ada status sama sekali.
    - **Cetak / simpan PDF** lewat dialog cetak. Pembuatan dan ekspor tercatat di log. Khusus Admin.
39. **Bahan diskusi PDF dari Admin untuk pengurus** (`/admin/bahan` untuk Admin, `/bahan` untuk pengurus; migrasi `…2400`).
    - **Admin** mengunggah, mengubah (judul, tanggal dipakai, keterangan, tujuan), dan menghapus. Berkas PDF maksimal **10 MB**, diunggah langsung dari peramban ke folder privat `bahan-diskusi`.
    - Tujuan per bahan: **semua tim** atau **satu tim**. Dibuka dan diunduh oleh **Ketua Tim** dan **Pemimpin/Wakil** kelompok di tim itu (tautan sementara 1 jam).
    - **Anggota biasa tidak punya akses**, baik daftar maupun berkasnya (diperiksa database dan aturan penyimpanan).
    - Unggah dan hapus tercatat di log; berkas yang dihapus ikut dibersihkan.
40. **Penghapus berkas otomatis** (migrasi `…2500`; melengkapi keputusan 3 dan 4 tentang foto yang belum punya penghapus).
    - Berkas di antrean `internal.antrean_hapus_foto` (foto, bukti transfer, bahan diskusi) dihapus dari penyimpanan **setiap malam pukul 02.00 WIB** oleh Vercel Cron (`vercel.json` → `/api/tugas/hapus-berkas`), setelah tugas tandai-tidak-aktif dan hapus-data-kedaluwarsa.
    - Alamat itu hanya menerima permintaan dengan kunci rahasia **`CRON_SECRET`** (pengaturan Vercel). Tanpa kunci → ditolak.
    - **Pengaman**: database hanya memberikan berkas yang sudah tidak dipakai data mana pun; berkas di folder yang tidak dikenal tidak pernah dihapus. Berkas yang gagal dihapus tetap di antrean dan dicoba lagi.
    - Halaman Admin → Tim & kelompok menampilkan jumlah berkas di antrean dan tombol **Hapus sekarang**. Tercatat di log.

## Diputuskan 19 November 2026

41. **Admin bisa menghapus akun** (Akun & peran → *Hapus akun*; loket `hapus_akun`, migrasi `…2600`).
    - Hanya Admin, setelah **mengetik nama akun persis**. Admin tidak bisa menghapus akunnya sendiri.
    - Akun login, semua perannya, profil staf, dan tautan atur ulangnya ikut terhapus; orangnya tidak bisa masuk lagi.
    - Admin **memilih** lewat kotak centang apakah **profil anggotanya ikut dihapus** (beserta riwayat hadir, proyek, dan catatan). Bila tidak dicentang, profilnya tetap ada sebagai **anggota tanpa akun**.
    - Tercatat di log (`hapus_akun`). "Siapa yang mencatat persetujuan data" di profil anggota dikosongkan bila akun pencatatnya dihapus (tanggal persetujuannya tetap).
42. **Pengurus bisa membuat akun baru langsung dengan tujuannya** (mengubah keputusan 8 dan bagian 2 spesifikasi, yang sebelumnya hanya mengizinkan undangan atau Admin; migrasi `…2600`).
    - **Pemimpin/Wakil**: akun anggota untuk **kelompoknya sendiri**.
    - **Ketua Tim**: akun **anggota, Pemimpin, atau Wakil** untuk kelompok di **timnya**.
    - **Admin**: semua di atas untuk kelompok mana pun, **Ketua Tim** untuk tim mana pun, **Admin**, atau **tanpa tujuan dulu**.
    - Tombol **"+ Buat akun baru"** di halaman kelompok; formulir Admin di Akun & peran. Isiannya: nama, cara masuk (minimal satu), dan **kata sandi sementara** yang wajib diganti saat login pertama (keputusan 27).
    - Akun anggota langsung mendapat profil anggota dengan nama akunnya. Data pribadinya tetap baru bisa diisi setelah persetujuan data.
    - Hak diperiksa database dua kali (`izin_buat_akun` sebelum akun dibuat, `pasang_akun_baru` sesudahnya). Kode izin berlaku 15 menit, sekali pakai, dan hanya untuk akun yang dibuat dengannya. Bila pemasangan gagal, akun yang baru dibuat dibatalkan. Tercatat di log (`buat_akun`) beserta pembuatnya.
    - Tautan undangan tetap bisa dipakai seperti sebelumnya.
43. **Laporan demografi: wilayah cukup sampai provinsi** (mengubah daftar dimensi di keputusan 24). Pilihan Kota/Kabupaten, Kecamatan, dan Kelurahan/Desa dihapus dari laporan dan ekspor Excel; tautan lama ke pilihan itu menampilkan laporan Gender. **Isian profil tidak berubah**: wilayah tetap diisi sampai kelurahan dan tetap menjadi syarat profil lengkap (keputusan 8). Database tidak diubah.

## Diputuskan 20 November 2026

44. **Nama aplikasi: "Absensi CSM".** Prototipe lama "Absensi Kelompok Kecil" (data hanya di peramban) dihapus; hanya ada satu aplikasi, yaitu absensi-csm.vercel.app.
45. **Pesan galat yang jelas dan bisa dilacak.**
    - Bila Supabase Auth menolak pembuatan akun (undangan atau dibuat pengurus), alasannya ditampilkan dengan bahasa sederhana (mis. kata sandi terlalu lemah, perlu mengisi email) dan alasan aslinya dicatat di Logs Vercel.
    - Formulir pendaftaran lewat undangan tidak dikosongkan bila gagal.
    - "Selesai, ke Beranda" dan pendaftaran lewat undangan membuka halaman tujuan dengan muat ulang penuh (bukan pengalihan di dalam aksi).
    - Halaman yang gagal dimuat menampilkan layar "Halaman belum bisa dibuka" berbahasa Indonesia dengan tombol Coba lagi, Ke Beranda, dan kode kesalahan untuk dicocokkan di Logs Vercel.
46. **Respons sentuhan lebih cepat terasa.** Tombol dan tautan-tombol langsung mengecil sedikit saat disentuh; jeda ketuk-ganda di HP dimatikan (`touch-action: manipulation`); saat pindah halaman langsung tampil "Memuat…" (`src/app/loading.tsx`); tombol Keluar menampilkan "Keluar…" selama diproses. Server aplikasi Vercel dipindah ke **Sydney (`syd1`)**, sama dengan database Supabase proyek **CSM** (`ap-southeast-2`, Sydney), lewat `regions` di `vercel.json`, supaya setiap bolak-balik ke database tidak menyeberang benua.
47. **Daftar lewat undangan untuk profil yang sudah punya nomor HP.** Bila pemimpin sudah membuat profil anggota beserta nomor HP-nya lalu mengirim undangan, dan anggota mendaftar dengan nomor yang sama, nomor itu **tidak** dikirim saat akun dibuat (`src/lib/buat-akun.ts`). Sebelumnya database menolaknya ("sudah terdaftar atas nama orang lain") karena akun belum tersambung ke profil, sehingga muncul "Akun gagal dibuat karena ada masalah di database". Setelah undangan dipakai, nomor HP akun terisi otomatis dari profil. Database tidak diubah; diuji di `supabase/tests/uji_akses.sql`.

## Diputuskan 23 November 2026

48. **Laporan demografi: grafik pie dan persen per kategori.**
    - Pilihan baru **Bentuk grafik**: Batang (bawaan) atau Pie (donat, jumlah yang sudah mengisi di tengah). Berlaku untuk Ringkasan dan satu dimensi, juga saat dicetak.
    - Setiap kategori selalu menampilkan **jumlah dan persen** (mis. "24 orang · 48%"), di batang maupun keterangan pie. Pilihan "Tampilkan" (jumlah/persen) kini hanya untuk tabel per kelompok dan diberi label **Tabel per kelompok**.
    - Pie paling banyak **6 potongan**: bila kategori lebih banyak, 5 terbesar tampil dan sisanya digabung menjadi **Lainnya**, dengan rinciannya tetap ditulis di keterangan.
    - Warna kategori: palet 6 warna yang lolos uji buta warna (alat dataviz) di mode terang dan gelap; "Lainnya" abu-abu. Untuk gender, status pernikahan, baptis, dan status jemaat, setiap kategori selalu berwarna sama di cakupan mana pun.
    - Ekspor Excel tidak berubah. Tidak ada perubahan database.
49. **Laporan proyek ketaatan: dikelompokkan per tim, dengan persen per kategori.**
    - Tabel **Per tim dan kelompok** menggantikan tabel Per kelompok: baris tebal berisi total tiap tim, lalu kelompok-kelompoknya di bawahnya, dan baris **Semua tim** di akhir (bila lebih dari satu tim). Cakupan satu kelompok tetap satu baris.
    - Setiap kategori (Selesai, Sedang, Belum, Tidak dikerjakan, Belum lapor) menampilkan **persen** dari jumlah penugasan di baris itu, dengan jumlahnya di bawah. Kolom **Penugasan** berisi jumlah penugasan dan jumlah proyek.
    - Bagian Per proyek diurutkan per tim, lalu per kelompok. Tidak ada perubahan database.

## Diputuskan 25 November 2026

50. **Mengurangi data sensitif di profil** (migrasi `…2700`; mengubah keputusan 8, 29, dan aturan wali Fase 1).
    - **Tahun lahir** menggantikan tempat dan tanggal lahir. Usia dihitung kira-kira: tahun ini − tahun lahir. Tahun lahir 1900 sampai tahun ini.
    - Wilayah cukup **Provinsi** dan **Kota/Kabupaten**. Alamat lengkap, kecamatan, dan kelurahan tidak diisi lagi.
    - Berlaku untuk profil anggota dan profil staf.
    - **Data lama dihapus permanen** saat migrasi dijalankan: tanggal lahir menjadi tahun saja; tempat lahir, alamat, kecamatan, dan kelurahan dikosongkan lalu kolomnya dihapus. Provinsi dan kota/kabupaten tetap. Tercatat di log (`hapus_data_sensitif`). Cadangan Supabase lama masih memuat data itu sampai kedaluwarsa.
    - **Profil lengkap** = nama, gender, foto, tahun lahir, provinsi + kota/kabupaten, status pernikahan, pendidikan, pekerjaan, baptis (nomor HP tetap tidak wajib).
    - **Nama orang tua/wali tidak wajib.** Isiannya tampil untuk anggota berusia 18 tahun ke bawah. Pengingat: menurut UU PDP Pasal 25, data anak diproses dengan persetujuan orang tua/wali; pemimpin tetap memastikan persetujuan itu walau namanya tidak dicatat.
    - Laporan demografi: rentang usia dan generasi dihitung dari tahun lahir; dimensi kecamatan/kelurahan dihapus dari database.
    - Catatan penomoran: komentar di migrasi `…2700` (sudah dijalankan, tidak diubah) menyebut "keputusan 46"; nomor yang benar adalah **50**. Keputusan 44–47 adalah keputusan 20 November.
51. **Akun & peran: daftar ringkas per tim/kelompok dengan pencarian** (tanpa perubahan database).
    - **Daftar akun** hanya berisi nama, cara masuk, label peran, dan tombol **Pilih**, dikelompokkan per **tim** lalu **kelompok** (A→Z). Ketua Tim tampil di "Pengurus tim". Akun yang terhubung ke beberapa tempat muncul di setiap tempat itu.
    - Akun **tanpa tim/kelompok** (termasuk Admin yang tidak memegang tim/kelompok) di kelompok **paling atas**.
    - **Kotak pencarian** menyaring langsung saat mengetik: nama, nama pengguna, email, nomor HP, tim, kelompok, atau peran.
    - **Pilih** membuka halaman detail akun (`/admin/akun/[id]`): peran (Cabut, Beri peran), tautan atur ulang kata sandi, ubah cara masuk, ubah nama akun, dan hapus akun. Setelah akun dihapus, kembali ke daftar.
    - Kotak **Buat akun baru** dan **Beri peran** di halaman daftar dilipat.
52. **Laporan proyek ketaatan: bagian "Per proyek" berupa list per tim → kelompok** (tanpa perubahan database).
    - Tampilan awal hanya list kelompok (dikelompokkan per tim, A→Z) dengan jumlah proyek dan persen selesai.
    - **Lihat** membuka rincian kelompok itu di tempat: setiap proyek (tanggal diberikan, tenggat, selesai X dari Y) dan pelaksanaannya per anggota (status, hasil/alasan, catatan pemimpin). **Tutup** menutupnya lagi.
    - Tombol **Buka semua / Tutup semua**; Cetak / simpan PDF mencetak rincian yang sedang terbuka.
53. **Galat baca data tidak lagi tersamar** (tanpa perubahan database).
    - Bila profil anggota atau data pribadi staf **gagal dibaca** (mis. migrasi database belum dijalankan), halaman menampilkan pesan galat beserta kode dan pesan asli database untuk dilaporkan ke Admin. Sebelumnya profil staf menampilkan kotak persetujuan lagi, dan profil anggota diam-diam kembali ke Beranda.
    - **Setuju dan isi profil** yang diketuk padahal persetujuan sudah tercatat dianggap berhasil dan langsung membuka isian (bukan "Data yang sama sudah ada").
    - Pelajaran 25 November: `susulan_migrasi.sql` harus selalu diambil dari cabang `main`; tautan ke cabang lain bisa memuat versi lama tanpa migrasi terbaru.

## Diputuskan 26 November 2026

54. **Bahan training (PDF atau video YouTube) dengan peruntukan per peran** (migrasi `…2800`).
    - **Admin** (Beranda → Bahan training) menambah bahan berupa **PDF** (maks 10 MB, folder privat `bahan-training`) atau **video YouTube** (tautan video "Tidak publik"; yang disimpan hanya kode videonya), lalu mengubah judul/keterangan/peruntukan atau menghapusnya. Berkas PDF yang dihapus ikut dibersihkan penghapus berkas malam.
    - **Peruntukan**: **Semua**, atau satu/lebih dari **Ketua Tim**, **Pemimpin/Wakil kelompok**, **Anggota** (akun yang punya profil anggota). Peran ganda = gabungan. Diperiksa database dan aturan penyimpanan.
    - **Pengguna** melihat kotak **Bahan training** di Beranda bila ada bahan untuknya; daftar dengan **pencarian**. Admin juga punya pencarian di daftar bahannya.
    - **Hanya dibaca di aplikasi**: PDF ditampilkan halaman demi halaman (pdf.js 4.10.38, Apache-2.0) tanpa tombol unduh/cetak, tautan berkas berlaku 5 menit; video diputar lewat pemutar YouTube (youtube-nocookie) di dalam aplikasi.
    - **Batas yang disadari**: tautan video YouTube "Tidak publik" tetap bisa dibagikan oleh siapa pun yang mengetahuinya (tombol bawaan pemutar YouTube); tangkapan/rekaman layar tidak bisa dicegah.
    - Unggah dan hapus tercatat di log.
55. **Aplikasi bisa dipasang di layar utama HP (PWA)**, tetap aplikasi web, tidak lewat App Store/Play Store.
    - Manifest (`src/app/manifest.ts`): nama "Absensi CSM", mulai di `/beranda`, layar penuh (`standalone`), warna tema biru `#1d5fbf`. Ikon 192/512 px dan ikon *maskable* di `public/ikon/`, ikon iPhone `src/app/apple-icon.png` (dibuat dengan PIL: centang putih + "CSM" di atas biru).
    - iPhone: `appleWebApp` (layar penuh, judul "Absensi CSM"). Manifest dikecualikan dari halaman login di `src/proxy.ts`.
    - **Tanpa service worker**: tidak ada mode offline dan tidak ada data yang di-cache di HP, supaya data pribadi dan sesi login tidak tertinggal. Diperiksa Chromium: tidak ada galat kelayakan pasang.
    - Cara memasang: Android (Chrome) menu ⋮ → Instal aplikasi; iPhone (Safari) Bagikan → Tambahkan ke Layar Utama.

## Diputuskan 27 November 2026

56. **Tombol Keluar di Atur profil saat login pertama.** Akun baru tetap wajib mengganti kata sandi sementara dan menekan Selesai sebelum memakai aplikasi (keputusan 27), tetapi kini bisa **Keluar** dari halaman itu dan melanjutkan saat masuk berikutnya. Tidak ada tombol "tunda": kata sandi sementara tidak bisa dipakai untuk membuka menu lain.
57. **Daftar anggota di halaman kelompok berupa list ringkas** (tanpa perubahan database).
    - Tampilan awal hanya nama anggota (urut A→Z) dengan label **Lengkap** / **Belum lengkap (n)** dan tanda **(tidak aktif)**. Ada **kotak pencarian nama** di atas daftar.
    - **Ketuk nama** untuk membuka rinciannya di tempat: isian yang belum diisi (atau "Persetujuan data belum dicatat"), status akun dengan tombol **Tautan atur ulang kata sandi** atau **Buat tautan undangan untuk orang ini**, dan **Buka profil →**. Ketuk lagi untuk menutup.
    - Ketua Tim (baca saja) memakai tampilan yang sama; rinciannya hanya kelengkapan dan Buka profil, karena atur ulang kata sandi Ketua Tim tetap di kotak tersendiri.
58. **Saat Teduh: catatan pribadi setiap akun, dibaca pengurus** (migrasi `…2900`). Tahap 1; ringkasan bulanan untuk pengurus menyusul (Tahap 2).
    - **Semua akun** (anggota, Pemimpin/Wakil, Ketua Tim, Admin): Beranda → **Saat Teduh** → **+ Catat saat teduh**. Isian: **tanggal** (bawaan hari ini WIB; boleh lampau, **tidak boleh** tanggal yang akan datang, diperiksa juga oleh database), **jam mulai**, **durasi (menit, 1–600)**, **bacaan Alkitab** (versi **TB** atau **AMD**, kitab, pasal, ayat dari–sampai; ayat boleh kosong = satu pasal), dan **tuntunan** (tidak wajib, maks 2.000 karakter). Satu hari boleh lebih dari satu catatan.
    - **Riwayat berupa list ringkas** (terbaru di atas: bacaan, tanggal, jam, durasi). Ketuk untuk detail; **Ubah** dan **Hapus** hanya untuk pemiliknya.
    - **Hak cipta**: teks TB (LAI) dan AMD (Yayasan SABDA) **tidak dimuat**. Aplikasi hanya menyimpan letak bacaan; pilihan pasal/ayat memakai struktur 66 kitab (1.189 pasal, 31.103 ayat, dari data versifikasi paket `bible-passage-reference-parser` 4.0.0, MIT) di `src/lib/alkitab.ts`. Tombol **Baca ayat ↗** membuka `alkitab.sabda.org/passage.php?passage=…&version=tb|amd`.
    - **Privasi**: hanya pemilik yang menambah/mengubah/menghapus. **Pemimpin/Wakil** (kelompoknya), **Ketua Tim** (kelompok di timnya), dan **Admin** (semua) **hanya membaca**: kotak **Saat Teduh** di profil anggota (lewat fungsi `saat_teduh_anggota`), dan untuk Admin juga di **Akun & peran → Pilih** (termasuk pengurus yang bukan anggota). Formulir memberi tahu hal ini kepada pemilik. Catatan ikut terhapus bila akunnya dihapus.
59. **Ringkasan saat teduh per bulan untuk pengurus** (migrasi `…3000`, Tahap 2 dari keputusan 58). Hanya baca.
    - **Cara menghitung**: yang dihitung adalah **anggota aktif yang punya akun** (hanya mereka yang bisa mencatat). **Bersaat teduh** = minimal 1 catatan di bulan itu. Anggota aktif tanpa akun ditampilkan terpisah ("tidak dihitung"). Dihitung menurut keanggotaan kelompok saat ini.
    - **Pemimpin/Wakil** (dan Ketua Tim/Admin): halaman kelompok → **Saat teduh anggota** → pilih **Bulan** (12 bulan terakhir). Ringkasan kelompok ("8 dari 12 anggota (67%) bersaat teduh · 95 catatan"), lalu list anggota aktif A→Z dengan label **x hari · y catatan**, **Belum ada**, atau **Belum punya akun**. Ketuk nama untuk melihat catatannya bulan itu.
    - **Ketua Tim**: dashboard tim → **Saat teduh per kelompok →**: ringkasan tim (jumlah dan %), lalu list kelompok dengan jumlah dan %; ketuk kelompok untuk rincian per anggota.
    - **Admin**: Beranda → **Laporan saat teduh**: semua tim, lalu per tim, lalu per kelompok.
    - Fungsi database `ringkasan_saat_teduh(bulan)` dan `saat_teduh_per_anggota(kelompok, bulan)` hanya mengembalikan kelompok di `bantu.kelompok_terbaca()`.
60. **Versi Alkitab Saat Teduh ditambah** (migrasi `…3100`): selain **TB** dan **AMD**, kini **TSI** (Terjemahan Sederhana Indonesia), **BIS** (Bahasa Indonesia Sehari-hari), **BIMK** (Bahasa Indonesia Masa Kini), **KJV**, **NKJV**, dan **NLT**.
    - **Baca ayat ↗**: versi Indonesia dibuka di `alkitab.sabda.org/passage.php?passage=…&version=<kode>`; versi Inggris di `biblegateway.com/passage/?search=<nama kitab Inggris>…&version=KJV|NKJV|NLT` (nama kitab Inggris ada di `src/lib/alkitab.ts`).
    - Teks ayat tetap tidak dimuat (hak cipta). Daftar pasal/ayat sama untuk semua versi. Catatan lama tidak berubah.
    - `buat_susulan.py` kini juga bisa memeriksa aturan isian (jenis `con`), dan tabel hasilnya memakai pemeriksaan yang sama dengan pemasangannya.
61. **Laporan saat teduh dengan pilihan cakupan dan grafik** (tanpa perubahan database; menggantikan tampilan ringkasan keputusan 59).
    - **Satu halaman `/laporan-saat-teduh`** untuk **Admin** (Beranda → Laporan saat teduh; cakupan **Semua tim**, satu tim, atau satu kelompok) dan **Ketua Tim** (Beranda → kotak tim → Laporan saat teduh, atau dashboard tim; cakupan **semua kelompok di timnya** (bawaan) atau satu kelompok). Alamat lama `/admin/laporan-saat-teduh` dan `/tim/[id]/saat-teduh` dialihkan ke sini.
    - **Pemimpin/Wakil**: halaman kelompok → **Saat teduh anggota**, langsung anggota kelompoknya.
    - **List ringkas** yang **hanya memuat yang melaksanakan** (tim/kelompok dengan pelaksana, atau anggota dengan catatan). Yang belum dihitung dalam satu baris kecil ("3 anggota belum ada catatan bulan ini"). Di atasnya **info pelaksana** sesuai cakupan ("11 dari 24 anggota (46%) · 115 catatan"). Ketuk tim/kelompok untuk masuk ke cakupan itu; ketuk anggota untuk catatannya.
    - **Grafik** (pilihan **Batang** (bawaan), **Pie**, **Tanpa grafik**): batang = persentase pelaksana per tim/kelompok, atau jumlah hari saat teduh per anggota (skala = jumlah hari di bulan itu); pie (donat) = Melaksanakan vs Belum. Warna `--kat-1` (biru) dan `--kat-lain` (abu-abu netral), lolos uji pemisahan warna (termasuk buta warna) di mode terang dan gelap; setiap bagian berlabel jumlah dan persen.
62. **Daftar Bahan diskusi dan Bahan training berupa list ringkas** (tanpa perubahan database).
    - Berlaku di Bahan diskusi (pengurus dan Admin) serta Bahan training (pengguna dan Admin). Tampilan awal hanya judul + satu baris kecil (bahan diskusi: tanggal dipakai dan tim; bahan training: PDF/Video, Admin juga peruntukannya).
    - **Ketuk judul** untuk rincian (keterangan, info berkas) dan tombol **Buka PDF**/**Unduh** atau **Buka**/**Putar**. Admin juga mendapat **Hapus** (dengan konfirmasi) dan lipatan **Ubah** di tempat. Ketuk lagi untuk menutup.
    - **Pencarian** kini juga ada di Bahan diskusi (judul, keterangan, tim). Kotak unggah Bahan diskusi (Admin) dilipat menjadi **+ Unggah bahan diskusi**.
63. **Masukan masuk: ringkasan per bulan dengan grafik, dan list per status** (tanpa perubahan database).
    - **Ringkasan** untuk bulan yang dipilih (12 bulan terakhir, bawaan bulan ini): **Diterima** (jumlah masukan yang dikirim di bulan itu), lalu **Baru**, **Sedang ditangani**, **Selesai** dalam angka dan persen menurut status sekarang. **Grafik** Batang (bawaan), Pie, atau Tanpa grafik. Warna mengikuti label status (Baru `--kat-4` jingga, Sedang ditangani `--kat-1` biru, Selesai `--kat-3` hijau); lolos uji pemisahan warna buta warna (semua pasangan) di mode terang dan gelap, dan setiap bagian berlabel.
    - **List** semua masukan (semua bulan, supaya masukan Baru dari bulan lalu tidak tersembunyi), dikelompokkan **Baru → Sedang ditangani → Selesai**, masing-masing terbaru dulu; kelompok Selesai terlipat. Baris ringkas (judul, jenis, tanggal); ketuk untuk isi, pengirim, balasan, dan **Tanggapi / Ubah tanggapan**. Saringan status lama dihapus.
    - Komponen donat kini umum (`GrafikDonat`), dipakai juga oleh grafik pie Saat Teduh.
64. **Masukan masuk: pilihan "Ditujukan ke"** (tanpa perubahan database): **Semua** (bawaan), **Admin**, **Ketua tim**, atau **Pemimpin kelompok**. Menyaring ringkasan bulan, grafik, dan list sekaligus; judul ringkasan menyebut pilihannya. Hanya tujuan yang ada di masukan yang boleh dilihat yang ditawarkan (pilihan disembunyikan bila hanya ada satu tujuan). Parameter alamat `untuk=admin|ketua_tim|pemimpin`.
65. **"Masukan masuk" diganti namanya menjadi "Laporan Masukan"** di tombol Beranda, judul halaman, dan tombol di halaman Kirim masukan. Alamat tetap `/masukan/masuk`.
66. **Ringkasan Saat Teduh pribadi per bulan atau per tahun** di halaman Saat Teduh (Riwayat saya), tanpa perubahan database.
    - Pilihan **Periode** (Per bulan: 12 bulan terakhir; Per tahun: sejak catatan pertama), dan **Grafik** (Batang, Pie, Tanpa grafik).
    - Dihitung dalam **hari** (dua catatan di hari yang sama = 1 hari): "18 dari 30 hari (60%) bersaat teduh", ditambah jumlah catatan, total menit, dan rata-rata menit per catatan. Untuk bulan/tahun berjalan juga "sampai hari ini: x dari y hari".
    - **Pie** = hari bersaat teduh vs belum (untuk periode berjalan, "belum" hanya sampai hari ini). **Batang** = per minggu (bulan) atau per bulan Jan–Des (tahun; ketuk bulan untuk ringkasannya).
    - Riwayat di bawahnya mengikuti periode yang dipilih.
67. **Laporan saat teduh: persentase hari per anggota.** Di rincian per anggota (cakupan satu kelompok dan halaman Saat teduh anggota), setiap anggota menampilkan **hari bersaat teduh dari jumlah hari di bulan itu** beserta persennya (mis. "12/30 hari (40%) · 15 catatan", persen juga di sisi kanan baris), dan batang per anggota menjadi "12/30 hari · 40%". Untuk bulan berjalan ada keterangan "hari ke-x dari y". Lipatan anggota dan lipatan catatan di dalamnya memakai nama grup sendiri supaya panahnya tidak saling memengaruhi.

## Diputuskan 7 Desember 2026

68. **Saat Teduh: waktu selesai tidak boleh melewati waktu sekarang** (migrasi `…3200`). Tanggal + jam mulai + durasi (WIB) harus sudah lewat; mis. pukul 06.00, mulai 05.50 selama 20 menit ditolak ("05.50 + 20 menit = 06.10 belum terjadi"). Tanggal lampau bebas, tanggal yang akan datang tetap ditolak. Diperiksa aplikasi dan database (trigger `internal.jaga_saat_teduh`), juga saat mengubah. Uji akses Saat Teduh lama memakai jam 00:00 untuk catatan hari ini.
69. **Masukan dua arah dan dikelompokkan per status** (migrasi `…3200`).
    - **Percakapan**: tabel `masukan_balasan` (hanya lewat loket `percakapan_masukan`, `balas_masukan`, `tanggapi_masukan`). Pengirim membalas dari halaman Masukan (**Balas**); penerima dari Laporan Masukan (**Tanggapi / balas**: Status + Pesan). Pesan terlama dulu, pesan sendiri rata kanan. Balasan pertama penerima pada masukan yang belum direspon otomatis menjadi **Sedang ditangani**. Waktu pesan memakai `clock_timestamp()` supaya urutan pasti.
    - **Selesai = percakapan ditutup** untuk kedua pihak; penerima membukanya lagi dengan mengubah status ke Sedang ditangani.
    - **Tanpa nama tetap tanpa nama**: pesan pengirim tampil "Pengirim (tanpa nama)" bagi penerima; nama hanya terlihat oleh pengirim sendiri dan Admin. Pengirim melihat nama penerima yang membalas.
    - Balasan lama (kolom `masukan.balasan`) dipindah menjadi pesan pertama; kolom itu tetap diisi pesan penerima terakhir untuk kecocokan.
    - **Status "baru" tampil sebagai "Belum direspon"**. Pengirim dan penerima sama-sama melihat daftar per status (Belum direspon, Sedang ditangani, Selesai terlipat), terbaru dulu, dengan baris **Masih pending**. Penanda: "Balasan baru dari pengirim" (penerima) dan "Ada balasan" (pengirim). Jumlah di tombol Beranda = belum direspon + sedang ditangani yang pesan terakhirnya dari pengirim ("n perlu ditanggapi").
70. **Laporan Saat Teduh bisa diunduh sebagai PDF** (tanpa perubahan database). Tombol **Unduh PDF** di Laporan saat teduh (Admin, Ketua Tim) dan di Saat teduh anggota (Pemimpin) membuka halaman cetak `/laporan-saat-teduh/cetak?bulan=…&cak=…&g=…` (A4), lalu **Simpan sebagai PDF** lewat dialog cetak peramban (pola yang sama dengan laporan demografi/proyek).
    - Mengikuti bulan, cakupan (semua tim / satu tim / satu kelompok), dan grafik yang dipilih; isinya **selalu dikelompokkan per tim lalu per kelompok**: ringkasan total, ringkasan tiap tim, tiap kelompok, lalu tabel anggota yang melaksanakan (Nama, Hari x/y, %, Catatan, Menit). Yang belum dan yang tanpa akun hanya dihitung.
    - **Tanpa isi catatan** (bacaan, tuntunan). Kepala laporan mencantumkan waktu cetak dan nama pencetak. Hak akses mengikuti `ringkasan_saat_teduh`/`saat_teduh_per_anggota`. Unduhan tidak dicatat di log.
71. **Tema tampilan "Segar"** (toska + jingga; tanpa perubahan database), dipilih dari tiga contoh (Segar, Hangat, Biru tenang).
    - **Token warna** di `globals.css`: utama `#0f766e` (gelap: `#2dd4bf` dengan teks `#042f2e`), aksen lencana `#c2410c`, latar gradasi toska → krem, pita judul gradasi toska; warna per fitur (`--f-biru`, `--f-hijau`, `--f-ungu`, `--f-oranye`, `--f-pink`, `--f-toska`, `--f-batu` + latarnya). Semua pasangan teks/latar ≥ 4,5:1 (WCAG AA), terang dan gelap.
    - **Komponen**: `Judul` = pita judul berwarna (nama aplikasi, judul, keterangan, ikon); `Kotak` bisa diberi `fitur` (garis atas) dan `ikon`; `Tombol`/`TautanTombol` utama toska penuh, biasa toska lembut atau warna fitur (`warna`); `Lencana` untuk angka; `Lipatan` toska lembut. Ikon dari **lucide-react 1.74.0** (ISC).
    - **Beranda**: kotak per fitur (Admin batu, Kelompok/Keanggotaan biru, Tim toska, Saat Teduh hijau, Proyek ungu, Bahan oranye, Masukan merah muda) dengan ikon; jumlah Laporan Masukan sebagai lencana; pita judul menyebut peran. 35 halaman mendapat ikon di pita judulnya.
    - **Tidak berubah**: warna grafik (divalidasi ulang terhadap latar kartu gelap baru `#15201f`, lolos), halaman cetak/PDF (pita tercetak polos), susunan dan isi halaman.
    - PWA: warna tema `#0f766e`, ikon aplikasi diwarnai ulang toska (pengguna yang sudah memasang mungkin perlu memasang ulang untuk melihat ikon baru).
72. **Halaman pasang aplikasi `/pasang`** (bisa dibuka tanpa login; tanpa perubahan database). Situs web tidak bisa membuat ikon di layar utama tanpa persetujuan pengguna, jadi caranya dibuat sesingkat mungkin:
    - **Android/Chrome (dan komputer Chrome/Edge)**: tombol **Pasang aplikasi CSM** memunculkan jendela pasang bawaan (`beforeinstallprompt`). Bila jendela itu tidak tersedia, tampil langkah manual (menu ⋮ → Instal aplikasi).
    - **iPhone/iPad di Safari**: panduan 3 langkah (Bagikan / Share → Tambahkan ke Layar Utama / Add to Home Screen → Tambah / Add). **Di aplikasi lain** (WhatsApp, Chrome, dsb.): diminta membuka di Safari, dengan tombol **Salin tautan**.
    - **Sudah terpasang** (layar penuh/`standalone`): "Aplikasi CSM sudah terpasang".
    - **Beranda**: pengingat kecil "Pasang aplikasi CSM di HP" (tombol pasang atau "Lihat caranya"), hilang setelah terpasang atau "Nanti saja" (disimpan di peramban).
73. **Nama di bawah ikon layar utama menjadi "CSM"**: `short_name` di manifest (Android) dan `appleWebApp.title` (iPhone, terisi otomatis di "Tambahkan ke Layar Utama"). Nama lengkap "Absensi CSM" tetap dipakai di jendela pasang, daftar aplikasi, dan judul tab. Ikon yang sudah terpasang perlu dipasang ulang (iPhone) atau menunggu pembaruan Chrome (Android).
74. **Aturan tetap untuk semua laporan (sekarang dan ke depan)**:
    - **PDF hanya memuat tim dan kelompok yang ada datanya.** Laporan Saat Teduh: hanya kelompok dengan minimal 1 pelaksana di bulan itu dan timnya; angka total tetap dari semua anggota di cakupan, dengan satu baris kecil "n kelompok tanpa pelaksana tidak ditampilkan (tetap dihitung dalam total)". Laporan Proyek Ketaatan dan Laporan Demografi sudah demikian karena datanya disusun dari penugasan proyek / anggota.
    - **Setiap laporan punya pilihan Grafik Batang / Pie / Tanpa grafik**, dan PDF-nya mengikuti pilihan itu. Laporan Proyek Ketaatan kini punya grafik komposisi pelaksanaan (jumlah dan persen penugasan per kategori) dengan warna tetap per kategori: Sudah selesai `--kat-3`, Sedang dijalankan `--kat-4`, Belum dijalankan `--kat-1`, Belum dilaporkan `--kat-lain`, Tidak dikerjakan `--kat-2` (urutan potongan ini lolos uji buta warna untuk semua pasangan bersebelahan, terang dan gelap).
75. **Tulisan di pita judul menjadi "CSM - COOL Support Ministry"** (sebelumnya "ABSENSI CSM"), ditampilkan persis tanpa huruf kapital paksa, di semua halaman. Keterangan "Absensi kelompok kecil" di halaman Masuk dihapus. Nama ikon (CSM) dan judul tab (Absensi CSM) tidak berubah.
