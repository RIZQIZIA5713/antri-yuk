# Setup Supabase AntriYuk (versi gabungan)

**Penting:** kedua arsip tidak menyertakan schema database terbaru beserta RPC Admin/Super Admin. Folder supabase memuat schema versi lama untuk referensi saja. Jangan jalankan schema lama sebagai migrasi, terutama pada database yang berisi data. Versi lama memiliki kebijakan RLS yang terbuka dan role yang berbeda.

## Menghubungkan database yang sudah ada

1. Gunakan project Supabase AntriYuk yang sesuai dengan versi terbaru teman.
2. Buat file .env dari .env.example. Masukkan URL project dan anon/publishable key, bukan service_role atau secret key.
3. Aktifkan autentikasi email/password. Konfigurasi Google hanya bila fitur OAuth ingin dipakai, serta atur redirect URI sesuai platform. Nomor HP pada profil bukan metode login.
4. Jalankan npm ci dan npx expo start --clear.

## Kontrak database yang diperlukan source code

- profiles: id, name, email, phone, avatar_url, role, created_at; role user, admin, super_admin.
- places dan services: lihat pemetaan di src/services/antriyukApi.ts.
- queues: id, user_id, place_id, service_id, place_name, service_name, ticket_number, current_serving_number, position, estimated_time, status, note, created_at. Field user_name/user_email dibaca bila tersedia.
- audit_logs: id, actor_id, actor_name, actor_email, actor_role, action, target_type, target_id, description, old_values, new_values, ip_address, created_at.
- RPC take_queue_ticket(p_user_id, p_place_id, p_service_id, p_note).
- RPC super_admin_update_user_role(p_target_id, p_new_role, p_ip).
- RPC super_admin_delete_audit_log(p_log_id) dan super_admin_clear_audit_logs().

Kontrak di atas adalah hasil membaca aplikasi, bukan schema terverifikasi.

## Pemeriksaan keamanan sebelum pengumpulan

1. Backup database. Minta ekspor schema-only dari Fadlu/pengelola database, termasuk fungsi, trigger, RLS dan grants (bukan data pengguna atau key). Jangan menimpa database aktif.
2. Buka SQL Editor dan jalankan query read-only di supabase/audit-current-schema.sql. Simpan hasil untuk memeriksa permission.
3. Pastikan tabel publik memiliki RLS, anon tidak boleh membaca/menulis data pengguna atau antrean. Pengguna hanya membaca data sendiri dan tidak bisa mengubah role.
4. Batasi akses operasi Create/Update/Delete sesuai kepemilikan, role, dan transisi status. Delete pengguna hanya untuk tiket miliknya yang sudah selesai/dibatalkan.
5. RPC menggunakan auth.uid() sebagai identitas, periksa role di database, gunakan locking/atomic counter, batasi EXECUTE, gunakan search_path yang aman, dan jangan mengandalkan ID/role dari client.
6. Audit log sebaiknya berasal dari server/trigger dengan identitas autentik, bukan data actor dan IP dari client. Penghapusan log harus dibatasi; pertimbangkan menyimpan audit log tanpa fitur hapus.
7. Uji dua akun user berbeda dan akun admin pada data uji, termasuk request bersamaan. Route guard Expo bukan pengganti RLS.
8. Setelah schema terbaru tersedia, buat migrasi non-destruktif sesuai schema aktif. Jangan menggunakan schema lama sebagai baseline produksi.

Referensi: https://supabase.com/docs/guides/database/postgres/row-level-security
