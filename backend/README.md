# Backend CMS — Info Kuliah Indonesia

CMS menggunakan Cloudflare Pages Functions dan D1.

## Infrastruktur
- Pages project: `info-kuliah-indonesia`
- GitHub: `nooreezz/info-kuliah-indonesia`
- D1 database: `info-kuliah-indonesia`
- Database ID: `b937bb84-14ba-4edc-a319-14f55c39cd90`
- Binding yang digunakan Functions: `IK_DB`

## API admin
Semua endpoint berada di `/api/admin/*` dan dilindungi oleh `functions/api/admin/_middleware.js`.
- `GET /api/admin/articles` — daftar artikel dan kategori
- `POST /api/admin/articles` — membuat draft atau artikel untuk review
- `GET /api/admin/articles/:id` — detail dan daftar revisi
- `PATCH /api/admin/articles/:id` — mengubah artikel dan status

Penghapusan permanen tidak disediakan; gunakan status `archived`.
Akun admin yang diizinkan: `nurdinsuginooo@gmail.com`.

## Konfigurasi keamanan wajib
Aktifkan Cloudflare Access terlebih dahulu, buat aplikasi Access untuk jalur admin/API dan policy Allow dengan email admin di atas. Setelah aplikasi dibuat, simpan dua nilai berikut sebagai environment variables pada Pages project (Production dan Preview):
- `CF_ACCESS_TEAM_DOMAIN`: URL team Cloudflare Access, misalnya `https://nama-team.cloudflareaccess.com`
- `CF_ACCESS_AUD`: AUD tag aplikasi Access.

Middleware memverifikasi tanda tangan RS256 dari JWKS Cloudflare, issuer, audience, masa berlaku token, dan email. Jika konfigurasi belum ada, token tidak valid, atau email berbeda, API menolak permintaan. Jangan menghapus pemeriksaan ini atau menaruh password/token di frontend/repository.

## Status
Database dan lima kategori awal telah diverifikasi langsung di D1. API sudah ditambahkan ke repository. API belum dapat digunakan sampai binding D1 dan konfigurasi Access aktif. Dashboard pratinjau lama masih menyimpan draft di browser dan belum menjadi CMS produksi.
