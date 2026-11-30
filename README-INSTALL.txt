IELTS QUEST v0.1 — PATCH FILES

Isi paket:
- app/page.tsx          Dashboard + adventure map
- app/reading/page.tsx  Reading Forest mini-game (5 questions)
- app/globals.css      Pixel-art retro theme
- lib/game-store.ts    XP + level + localStorage profile

PERSIAPAN:
1. Buka folder project Next.js Anda: ielts-quest
2. Pastikan project menggunakan App Router dan folder app/ di root.
3. Install font dan icon dependencies:

   npm install lucide-react @fontsource/press-start-2p @fontsource/nunito-sans

4. Salin file dari paket ini ke folder project dengan struktur yang sama.
   Jika app/page.tsx atau app/globals.css sudah ada, buat backup sebelum menimpa.
5. Pastikan app/layout.tsx masih mengimpor "./globals.css".
6. Jalankan:

   npm run dev

7. Buka:
   http://localhost:3000

   Dashboard: http://localhost:3000/
   Reading game: http://localhost:3000/reading

CATATAN:
- Progress XP disimpan di localStorage browser, belum tersinkron antar perangkat.
- First-clear Reading memberikan 10 XP per jawaban benar + 20 XP completion bonus. Streak bertambah ketika quest diselesaikan pada hari berbeda; hari yang sama tidak menambah streak.
- Quest tidak memberikan XP lagi setelah first clear, agar replay tidak menjadi cara farming XP.
- Reading passage dan soal di paket ini adalah materi latihan orisinal, bukan soal resmi IELTS.
- Belum ada akun, database cloud, AI scoring, audio, atau multiplayer.
- Tampilan memakai estetika pixel-art retro orisinal; tidak memakai aset resmi Super Mario.
