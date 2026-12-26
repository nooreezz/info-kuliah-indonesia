# Backend CMS — Info Kuliah Indonesia

Fondasi CMS menggunakan Cloudflare Workers + D1.

## Database
- D1 database: `info-kuliah-indonesia`
- Database ID: `b937bb84-14ba-4edc-a319-14f55c39cd90`
- Lokasi utama: APAC
- Migration awal: `migrations/0001_cms_schema.sql`

## Struktur data
- `categories`: kategori artikel
- `articles`: artikel, slug, isi, SEO, dan status draft/review/published/archived
- `article_revisions`: riwayat perubahan konten
- `audit_logs`: jejak tindakan admin

## Keamanan
Dashboard pratinjau statis bukan CMS produksi dan tidak memiliki autentikasi.
Worker API belum dipasang ke website publik. Sebelum endpoint tulis diaktifkan, wajib pasang autentikasi admin yang fail-closed, validasi input, pembatasan percobaan login, dan audit log. Jangan menaruh password atau token di file frontend/repository.

## Tahap berikutnya
1. Tentukan metode login admin yang aman.
2. Pasang Worker API dan binding D1.
3. Bangun editor artikel yang menyimpan ke database.
4. Bangun alur review/publikasi dan render artikel publik.
5. Uji akses publik, admin, dan keamanan sebelum digunakan.
