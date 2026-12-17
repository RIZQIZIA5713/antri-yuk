# Catatan penggabungan AntriYuk

## Sumber
- antri-yuk-rizqi.zip: dokumentasi, .gitignore, .env.example, perbaikan expo-font dan theme.
- antri-yuk-teman.zip: source code terbaru, fitur Delete, Google OAuth, Admin dan Super Admin, Audit Log, serta layout responsif.

Aset yang sama dipertahankan. Tidak ada file dari kedua arsip asli yang ditimpa.

## Perubahan versi gabungan
- Menggabungkan dependency dan lockfile, memasang kembali expo-font, memperbarui Expo dan Expo Router ke patch versi SDK 58 yang direkomendasikan Expo Doctor.
- Menggabungkan token theme yang hilang tanpa menghapus pengaturan maxWidth 640 dari versi teman.
- Memperbarui README dengan pembagian tugas Daris (Figma dan video) dan konfigurasi environment kosong.
- Menghapus jalur login nomor HP simulasi dan fungsi login lokal; email/password menggunakan Supabase. Google OAuth sungguhan dipertahankan, tetapi harus diuji dan dikonfigurasi. Menghapus halaman Google simulasi.
- Menggunakan Stack.Protected untuk melindungi tabs, detail, booking, tiket, serta Admin/Super Admin berdasarkan sesi dan role. Menghapus route lama yang hanya berisi simulasi dan tidak digunakan alur aktif: staff-dashboard, (tabs)/staff, place/[id], take-queue.
- Memuat daftar dan detail tempat dari Supabase, menghapus fallback tempat/tiket yang menyesatkan, serta menghindari tampilan rating fiktif. Booking tidak dapat dikonfirmasi jika tempat tutup atau tidak memiliki layanan.
- Membatasi query detail tiket, pembatalan, dan Delete pengguna berdasarkan userId, status dan ID tiket; memastikan operasi perubahan/hapus mengembalikan baris yang terpengaruh. Admin menggunakan fungsi berbeda untuk operasi pengelolaan. Pembatasan client ini tetap bukan pengganti RLS.
- Profil menunggu hasil perubahan database sebelum menampilkan pesan sukses; email autentikasi ditampilkan read-only.
- Memperbaiki penggunaan state dan animasi agar sesuai lint, tanpa perubahan tema utama.
- Menyimpan schema SQL lama sebagai teks referensi yang tidak siap dijalankan. Menambahkan query audit read-only dan panduan database. Schema RLS/RPC terbaru belum tersedia; tidak ada migrasi yang dijalankan.

## Hal yang masih harus diketahui

- Role di frontend bergantung pada profil Supabase. RLS, grants, RPC dan keamanan role database aktual belum terverifikasi. Jangan gunakan repo/app sebagai produksi sebelum verifikasi.
- Audit log masih memakai mekanisme yang berasal dari client (termasuk permintaan IP ke layanan eksternal); audit yang benar-benar terpercaya perlu dilakukan oleh server. Perlu ditinjau apakah pengumpulan IP/penghapusan log memang dibutuhkan.
- RPC p_user_id harus divalidasi dengan auth.uid() oleh database. Counter penerbitan tiket dan operasi pemanggilan/penambahan tempat + layanan harus diuji dan dibuat atomik di server.
- Refresh data beranda dan daftar antrean terjadi saat halaman dibuka kembali; jangan mengklaim realtime penuh tanpa subscription atau pengujian.
- Google OAuth dikembalikan dari versi teman, bukan dinyatakan sudah berjalan; uji redirect web dan mobile atau hapus tombol jika tidak dibutuhkan.
- Data akun/antrean nyata tidak digunakan untuk pemeriksaan bundling. Supabase, login dan CRUD belum diuji secara end-to-end.
- Pengaturan notifikasi/favorit lainnya yang masih sebatas UI tidak dianggap fitur backend aktif.

## Pengujian manual sebelum push
- [ ] Salin .env.example ke .env dan masukkan URL + anon/publishable key database terbaru.
- [ ] Jalankan npm ci, npx tsc --noEmit, npm run lint, npx expo-doctor.
- [ ] Register/login email valid; login salah ditolak; nomor HP tidak dapat bypass.
- [ ] Coba akses langsung /booking, /ticket, /super-admin tanpa sesi.
- [ ] Logout; akses halaman privat lewat tombol back/URL ditolak.
- [ ] Login dua akun user berbeda; masing-masing hanya dapat melihat, membatalkan, dan menghapus tiket miliknya.
- [ ] Ambil antrean, lihat tiket, batalkan, buka riwayat, hapus riwayat.
- [ ] Admin/Super Admin: perubahan status, pengelolaan tempat dan role; user biasa ditolak. Pastikan tidak ada data fiktif.
- [ ] Uji RLS dan RPC langsung menggunakan akun uji. Pastikan nomor antrean unik pada permintaan bersamaan.
- [ ] Uji web dan Android di perangkat sesungguhnya, termasuk Google OAuth bila dipertahankan.
- [ ] Periksa git status dan riwayat Git, jangan commit .env atau node_modules.

## Hasil pemeriksaan di lingkungan penggabungan
- npm ci pada lockfile gabungan: berhasil (install awal dan instal ulang offline dari cache pada paket final; script lifecycle tidak dijalankan).
- npx tsc --noEmit: berhasil, 0 error.
- npx expo lint: berhasil, 0 error dan 0 warning lint.
- npx expo-doctor: 20/20 checks passed.
- expo export --platform web: berhasil.
- expo export --platform android: berhasil.

Export Web/Android memakai konfigurasi Supabase placeholder dan tidak disertakan dalam ZIP. Hasil ini hanya membuktikan pemeriksaan statis dan bundling, bukan keberhasilan login, CRUD, atau RLS pada project Supabase aktif.
