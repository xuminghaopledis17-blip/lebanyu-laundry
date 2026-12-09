# Le'Banyu Laundry — Aplikasi Kasir & Operasional UMKM

Aplikasi manajemen operasional dan kasir UMKM **Le'Banyu Laundry** berbasis **React + TypeScript + Vite + Tailwind CSS**, mendukung:
- **PWA (Mobile-First)**: Bisa dipasang langsung ke layar utama HP Android/iOS melalui browser (`Tambahkan ke Layar Utama / Install App`).
- **Dual Storage (Supabase + Auto-Fallback localStorage)**: Langsung berjalan tanpa error meski kredensial Supabase belum diisi.
- **Siap Deploy Web (Vercel / Netlify)**: Lengkap dengan `vercel.json` dan `netlify.toml` untuk SPA routing.
- **Desktop Windows (`.exe`) via Tauri v2**: Konfigurasi lengkap di folder `src-tauri/`.

---

## 1. Menjalankan di Komputer Lokal

Pastikan **Node.js (v18+)** sudah terpasang, lalu jalankan di folder proyek:

```bash
npm install
npm run dev
```

Buka browser ke `http://localhost:5173`. Untuk membuka dari HP di jaringan Wi-Fi yang sama, lihat alamat `Network` yang tampil di terminal Vite (karena `server.host: true` sudah diaktifkan).

### Mengaktifkan Supabase (Opsional)
1. Buat proyek gratis di [supabase.com](https://supabase.com).
2. Jalankan isi file `supabase/schema.sql` di **Supabase SQL Editor**.
3. Salin `.env.example` menjadi `.env` lalu isi:
   ```env
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```
4. Restart `npm run dev`. Indikator di header akan berubah dari **Penyimpanan Lokal (Demo)** menjadi **Cloud Supabase**.

---

## 2. Deploy ke Vercel / Netlify (Agar Dapat Link Web untuk HP)

### Opsi A — Vercel (Paling Cepat)
1. Push folder proyek ini ke GitHub (atau install Vercel CLI: `npm i -g vercel`).
2. Jika lewat CLI, jalankan:
   ```bash
   vercel
   ```
   atau lewat dashboard [vercel.com](https://vercel.com) → **Add New Project** → pilih repo → klik **Deploy**.
3. File `vercel.json` sudah otomatis menangani routing SPA & header PWA.
4. Buka link `https://nama-proyek.vercel.app` di Chrome HP Anda → ketuk menu browser → **Tambahkan ke Layar Utama / Install App**.

### Opsi B — Netlify
1. Jalankan `npm run build` (menghasilkan folder `dist/`) atau hubungkan repo di [app.netlify.com](https://app.netlify.com).
2. File `netlify.toml` sudah mengatur `command = "npm run build"`, `publish = "dist"`, dan redirect `/* -> /index.html`.

*(Opsional: jika memakai Supabase, masukkan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` di Environment Variables dashboard Vercel/Netlify).*

---

## 3. Build File Desktop Windows (`.exe`) dengan Tauri

### Prasyarat di Windows
1. **Rust** (install via [rustup.rs](https://rustup.rs/)).
2. **Microsoft C++ Build Tools** (Visual Studio Build Tools dengan workload *Desktop development with C++*).
3. **WebView2** (sudah terpasang bawaan di Windows 10/11).

### Perintah Jalankan & Build `.exe`
1. Install dependensi npm terlebih dahulu:
   ```bash
   npm install
   ```
2. Mode pengembangan desktop (opsional untuk tes):
   ```bash
   npm run tauri:dev
   ```
3. Compile menjadi installer & executable `.exe`:
   ```bash
   npm run tauri:build
   ```
4. Hasil file Windows `.exe` berada di:
   - Installer NSIS: `src-tauri/target/release/bundle/nsis/Le'Banyu Laundry_1.0.0_x64-setup.exe`
   - Executable langsung: `src-tauri/target/release/lebanyu-laundry.exe`
