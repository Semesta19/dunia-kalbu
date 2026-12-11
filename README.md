# Dunia Kalbu — Tiny Builders & Tiny Farm

Aplikasi game edukatif interaktif bergaya buku cerita untuk balita (dioptimalkan untuk iPad Landscape & Portrait, *Add to Home Screen* / PWA).

## Struktur Folder
- `index.html`, `styles.css`, `game.js`, `manifest.json` — Aplikasi utama HTML5 Canvas
- `assets/` — Seluruh sprite karakter, kendaraan, hewan, ikon menu (`icons/`), medan cat air (`terrain/`), dan audio (`audio/`)
- `vercel.json` — Konfigurasi header caching untuk deployment statis di Vercel

## Cara Push ke GitHub & Deploy ke Vercel
1. Masuk ke folder ini di terminal, lalu inisialisasi Git dan push ke repository GitHub Anda:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Dunia Kalbu"
   git branch -M main
   git remote add origin https://github.com/<username>/<nama-repo>.git
   git push -u origin main
   ```
2. Buka [vercel.com](https://vercel.com), pilih **Add New Project**, lalu import repository GitHub tersebut.
3. Biarkan **Framework Preset** di `Other` (static site) dan **Output Directory** kosong/default, lalu klik **Deploy**.
4. Setelah URL Vercel aktif, buka di Safari iPad → tekan tombol **Share** → **Add to Home Screen** untuk memainkannya dalam mode layar penuh.
