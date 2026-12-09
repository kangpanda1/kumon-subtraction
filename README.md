# Latihan Pengurangan ala Kumon (Kelas 1 SD)

Aplikasi web belajar pengurangan untuk anak kelas 1 SD (usia 6-7), mengikuti pola lembar kerja (worksheet) bertahap ala Kumon: mulai dari yang termudah, satu konsep baru per lembar, banyak repetisi, dan kesulitan naik bertahap.

**Fitur:**
- 7 stage kurikulum (A-G): memahami pengurangan (visual) → dalam 5 → dalam 10 → campuran & angka hilang → dalam 20 → dua digit tanpa meminjam → soal cerita
- Lembar kerja bernomor (A-01, A-02, ...) dengan 3 format: Terbimbing (gambar + contoh), Mandiri, Kuasi (fluency)
- Mesin kesulitan adaptif: <70% ulang lebih mudah, 70-89% latihan sama, ≥90% masuk kuasi; kuasi butuh lembar lulus beruntun sebelum stage berikutnya terbuka
- Penilaian di akhir lembar (bukan per soal), salah dicatat beserta penjelasan konsep
- Lembar perbaikan otomatis dari soal yang sering salah
- Dashboard anak (target harian, streak, progres stage) & dashboard orang tua (riwayat, akurasi per stage, konsep sulit, pengaturan, buka/reset stage)
- Progres tersimpan di localStorage

**Teknologi:** React 18 + TypeScript + Tailwind CSS + Vite. Build output di `docs/` untuk GitHub Pages.

```bash
npm install
npm run dev     # pengembangan
npm run build   # hasil ke docs/
```
