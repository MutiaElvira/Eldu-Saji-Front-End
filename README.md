# ELDU-SAJI POS - Point of Sale System

Proyek POS (Point of Sale) untuk UMKM **ELDU-SAJI Coffee & Eatery** (Jl. Bangau Sakti, Pekanbaru).
Dibuat dengan **React (Vite)**, terintegrasi siap pakai dengan **Supabase**, icon **Lucide React**, dan grafik **Chart.js**.

---

## 🚀 Cara Menjalankan Proyek

1. **Jalankan Development Server**:
   ```bash
   npm run dev
   ```
   Aplikasi akan otomatis terbuka di browser pada alamat `http://localhost:3000`.

2. **Build untuk Produksi**:
   ```bash
   npm run build
   ```

---

## 🔑 Akun Login Bawaan

| Role | Username / Email | Password / PIN | Hak Akses |
| :--- | :--- | :--- | :--- |
| **Pegawai** | `pegawai` | `12345` | Buat Pesanan, Update Pembayaran, Riwayat Kasir |
| **Owner** | `owner` atau `owner@eldusaji.com` | `12345` | Rekapitulasi Pendapatan & Grafik, Kelola Menu + Upload Foto, Riwayat Lengkap |

---

## 🗄️ Menghubungkan ke Supabase (Database Backend)

Aplikasi ini sudah dirancang **Hybrid**:
* **Tanpa .env**: Berjalan otomatis dengan *Local Mock Data* (sangat aman untuk demo cepat & testing tanpa internet).
* **Dengan .env**: Otomatis tersinkronisasi ke tabel Supabase secara realtime!

### Langkah Menghubungkan Supabase:
1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka menu **SQL Editor** di Supabase, lalu salin dan jalankan isi file `supabase-schema.sql`.
3. Buat file `.env` di folder utama proyek (bisa salin dari `.env.example`):
   ```env
   VITE_SUPABASE_URL=https://xxxxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI...
   ```
4. Restart server dengan `npm run dev`. Data menu dan transaksi sekarang tersimpan langsung di Supabase cloud!

---

## 📁 Struktur Komponen
* `src/components/Login.jsx`: Halaman autentikasi Pegawai & Owner.
* `src/components/Navbar.jsx`: Navigasi atas untuk Pegawai.
* `src/components/Sidebar.jsx`: Navigasi samping modern dengan logo prominent untuk Owner.
* `src/components/PesananPage.jsx`: Kasir pemesanan meja dan menu.
* `src/components/PembayaranPage.jsx`: Rincian pembayaran dan status Lunas/Belum Lunas.
* `src/components/RekapitulasiPage.jsx`: Dashboard pendapatan & grafik penjualan 7 hari terakhir.
* `src/components/KelolaMenuPage.jsx`: Tambah/ubah menu makanan & minuman lengkap dengan **Upload Foto**.
* `src/lib/supabase.js`: Client konfigurasi Supabase.
* `supabase-schema.sql`: Skrip SQL untuk membuat tabel database.
* `index.vanilla.html`: Salinan versi HTML/JS murni sebelumnya (tersimpan aman).
