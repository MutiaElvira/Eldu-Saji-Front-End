-- ==========================================
-- ELDU SAJI POS - SUPABASE DATABASE SCHEMA
-- Jalankan skrip ini di SQL Editor Supabase Anda
-- ==========================================

-- 1. TABEL MENU ITEMS (Kelola Menu)
CREATE TABLE IF NOT EXISTS public.menu_items (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(50) NOT NULL, -- 'Makanan' | 'Minuman'
  price INTEGER NOT NULL,
  icon VARCHAR(50),
  description TEXT, -- Deskripsi menu
  image TEXT, -- Base64 atau URL gambar dari Supabase Storage
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Isi Data Awal Menu
INSERT INTO public.menu_items (name, category, price, icon, description)
VALUES 
  ('Nasi Goreng', 'Makanan', 15000, '🍳', 'Nasi goreng bumbu spesial dengan telur ceplok dan kerupuk renyah.'),
  ('Mie Goreng', 'Makanan', 17000, '🍜', 'Mie goreng gurih dengan bumbu racikan, sayuran segar, dan telur.'),
  ('Roti Bakar', 'Makanan', 14000, '🍞', 'Roti panggang empuk dengan lumeran selai cokelat dan keju parut.'),
  ('Es Teh', 'Minuman', 5000, '🧋', 'Teh melati wangi segar disajikan dingin manis melegakan.'),
  ('Kopi Susu', 'Minuman', 18000, '☕', 'Espresso robusta mantap berpadu susu kental manis creamy gurih.'),
  ('Jeruk Dingin', 'Minuman', 8000, '🍊', 'Perasan jeruk asli murni kaya vitamin C dengan es batu segar.')
ON CONFLICT DO NOTHING;


-- 2. TABEL TRANSACTIONS (Pesanan & Riwayat)
CREATE TABLE IF NOT EXISTS public.transactions (
  id VARCHAR(50) PRIMARY KEY, -- Contoh: 'TRX001'
  table_number INTEGER NOT NULL,
  status VARCHAR(50) DEFAULT 'Belum Lunas', -- 'Belum Lunas' | 'Lunas'
  cashier VARCHAR(100) DEFAULT 'Pegawai', -- Nama Kasir
  payment_method VARCHAR(50) DEFAULT 'Tunai (Cash)', -- 'Tunai (Cash)' | 'QRIS' | 'Transfer Bank'
  notes TEXT, -- Catatan dari pelanggan
  date VARCHAR(50), -- Tanggal transaksi
  time VARCHAR(50), -- Waktu transaksi
  items JSONB NOT NULL, -- Array item pesanan [{name, qty, price}]
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Isi Data Awal Transaksi
INSERT INTO public.transactions (id, table_number, status, cashier, payment_method, notes, date, time, items)
VALUES
  ('TRX001', 8, 'Lunas', 'Aisyah (Kasir)', 'Tunai (Cash)', 'Pedas sedang, kerupuk dipisah', '14 Nov 2026', '11:20', '[{"name": "Nasi Goreng", "qty": 2, "price": 15000}, {"name": "Es Teh", "qty": 2, "price": 5000}]'::jsonb),
  ('TRX002', 5, 'Belum Lunas', 'Budi (Kasir)', 'QRIS', 'Es teh tawar tanpa gula', '14 Nov 2026', '11:45', '[{"name": "Nasi Goreng", "qty": 1, "price": 15000}, {"name": "Es Teh", "qty": 2, "price": 5000}]'::jsonb),
  ('TRX003', 3, 'Lunas', 'Aisyah (Kasir)', 'Transfer Bank', 'Roti bakar coklat keju lumer', '14 Nov 2026', '12:05', '[{"name": "Mie Goreng", "qty": 1, "price": 17000}, {"name": "Kopi Susu", "qty": 1, "price": 18000}, {"name": "Roti Bakar", "qty": 1, "price": 14000}]'::jsonb)
ON CONFLICT DO NOTHING;


-- 3. ENABLE ROW LEVEL SECURITY (RLS) & PUBLIC ACCESS UNTUK PROJECT MAHASISWA
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Policy agar aplikasi frontend bisa read/insert/update/delete data menu
CREATE POLICY "Public read menu_items" ON public.menu_items FOR SELECT USING (true);
CREATE POLICY "Public insert menu_items" ON public.menu_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update menu_items" ON public.menu_items FOR UPDATE USING (true);
CREATE POLICY "Public delete menu_items" ON public.menu_items FOR DELETE USING (true);

-- Policy agar aplikasi frontend bisa read/insert/update data transaksi
CREATE POLICY "Public read transactions" ON public.transactions FOR SELECT USING (true);
CREATE POLICY "Public insert transactions" ON public.transactions FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update transactions" ON public.transactions FOR UPDATE USING (true);
