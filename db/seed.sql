-- Data contoh: 5 pembaca, masing-masing satu ulasan buku + rak bacaan & catatan membaca.
-- Jalankan setelah db/schema.sql: psql "$DATABASE_URL" -f db/seed.sql (atau tempel di Supabase SQL Editor).
-- Aman dijalankan ulang (on conflict do nothing). Akun ini tanpa kata sandi; masuk lewat lupa kata sandi bila perlu.
-- Catatan membaca buku yang sedang dibaca memakai current_date, jadi streak & heatmap selalu terlihat hidup.

begin;

insert into "user" (id, name, email, "emailVerified", username, avatar, status, status_updated_at, "createdAt", "updatedAt") values
  ('4RlwI3Zri1Tike0LbBNXXV4BqQOSXIyE', 'Nurul Aini Hasibuan', 'nurul.hasibuan@example.com', true, 'nurul-aini-hasibuan', '🌸',
   'Lagi baca Pulang. Kenapa sih Leila selalu bikin sesak', now() - interval '3 days', '2026-08-09 19:40+07', now()),
  ('DGY7CexRm8ThUYKts2dODVThk9BfL2yy', 'Gilang Ramadhan', 'gilang.rmdhn@example.com', true, 'gilang-ramadhan', '🦉',
   'skripsi dulu, novel belakangan. katanya.', now() - interval '12 days', '2026-06-02 23:11+07', now()),
  ('c7FAtN2t5lDtY1Xs4ily0eRgOjYMeFqU', 'Sekar Wulandari', 'sekarwulan@example.com', true, 'sekar-wulandari', '🌙',
   'Target tahun ini 12 buku. Baru 5, masih ada harapan', now() - interval '20 days', '2026-02-27 14:05+07', now()),
  ('eNQeCiyF2uKrwcGFfksX2TB7MDarkuDc', 'Fajar Hidayat', 'fajarhdyt@example.com', true, 'fajar-hidayat', '🎧',
   'KRL + buku = kombinasi terbaik', now() - interval '41 days', '2026-04-16 07:18+07', now()),
  ('oAHQbLZboGg7S1TMu0ylQt9los7AR5gk', 'Dimas Prasetyo', 'dimas.prasetyo@example.com', true, 'dimas-prasetyo', '☕',
   'HP di luar kamar, buku di dalam. Hari ke-40.', now() - interval '1 day', '2026-01-03 21:52+07', now())
on conflict do nothing;

insert into reviews (slug, title, date, excerpt, content, author, user_id, book_title, book_author, rating, category) values
(
  'butuh-seminggu-buat-pulih-setelah-baca-laut-bercerita',
  'Butuh Seminggu Buat Pulih Setelah Baca Laut Bercerita',
  '2026-08-30 20:06',
  'Saya baca ini karena ramai di TikTok. Nggak nyangka bakal nangis di angkot.',
  '<p>Jujur awalnya saya baca Laut Bercerita karena FOMO. Buku ini seliweran terus di beranda, semua orang bilang bikin nangis, dan saya pikir ya sudahlah, paling lebay. Ternyata saya yang lebay. Bab-bab terakhir saya selesaikan di angkot pulang sekolah dan terpaksa pura-pura kelilipan.</p><p>Ceritanya soal Biru Laut, mahasiswa di Jogja tahun 90-an yang ikut kelompok diskusi. Mereka baca buku-buku terlarang diam-diam, bikin aksi, lalu satu per satu diculik. Separuh pertama diceritakan Laut sendiri, bolak-balik antara masa kuliah dan masa dia disekap. Separuh kedua pindah ke adiknya, Asmara Jati, yang bertahun-tahun kemudian masih harus hidup dengan pertanyaan: abang saya di mana?</p><p>Yang paling bikin sesak buat saya justru bukan penyiksaannya (walaupun itu juga berat, beberapa halaman saya lewati cepat-cepat). Yang paling berat itu bagian keluarganya. Bapak dan ibunya tetap menyiapkan makan malam hari Minggu, tetap menata piring untuk Laut, seolah-olah dia cuma telat pulang. Asmara capek, marah, tapi nggak bisa bilang apa-apa ke orang tuanya. Saya punya adik laki-laki, dan waktu baca bagian itu saya langsung WA dia padahal nggak ada perlunya.</p><p>Leila nulisnya pelan dan detail. Laut itu suka masak, dan banyak adegan penting terjadi di dapur atau di meja makan. Awalnya saya pikir kok banyak banget bahas masakan, belakangan baru paham kenapa. Makanan itu yang bikin mereka masih terasa hidup.</p><p>Kekurangannya ada sih. Kawan-kawan Laut banyak banget, di awal saya sempat bingung siapa Sunu, siapa Alex, siapa Kinan. Sempat bolak-balik halaman. Tapi lama-lama nempel sendiri.</p><p>Sebagai guru, saya kepikiran anak-anak sekarang tahunya 98 itu cuma dari buku paket, satu dua paragraf. Buku ini bukan buku sejarah, tapi setidaknya bikin kita ingat bahwa di balik 13 orang yang sampai sekarang belum kembali, ada ibu yang masih masak buat anaknya.</p><p>Kalau kamu belum baca, siapin tisu. Serius.</p>',
  'Nurul Aini Hasibuan', '4RlwI3Zri1Tike0LbBNXXV4BqQOSXIyE', 'Laut Bercerita', 'Leila S. Chudori', 5, 'Fiksi Sejarah'
),
(
  'cantik-itu-luka-absurd-brutal-dan-susah-dilupain',
  'Cantik Itu Luka: Absurd, Brutal, dan Susah Dilupain',
  '2026-07-08 01:24',
  'Kalimat pembukanya aja udah gila. Tapi siap-siap, buku ini nggak ramah buat semua orang.',
  '<blockquote><p>Sore hari di akhir pekan bulan Maret, Dewi Ayu bangkit dari kuburan setelah dua puluh satu tahun kematian.</p></blockquote><p>Kalimat pembuka yang sekali masuk kepala nggak mau keluar. Saya pertama kali baca Cantik Itu Luka waktu semester tiga, disuruh dosen buat bahan diskusi realisme magis. Tahun ini baca ulang karena penasaran apakah masih sekuat dulu. Masih.</p><p>Dewi Ayu itu perempuan Indo, pelacur paling terkenal di Halimunda, punya empat anak perempuan. Tiga yang pertama cantik luar biasa dan hidupnya nggak ada yang bisa dibilang bahagia. Yang keempat dia doakan supaya buruk rupa, lalu anak itu dia namai Cantik. Dari situ ceritanya melebar ke mana-mana: zaman Belanda, pendudukan Jepang, revolusi, sampai 65. Hampir satu abad sejarah Indonesia dijejalkan ke satu kota kecil fiktif.</p><p>Yang bikin saya suka, Eka nggak pernah minta kita kasihan. Kekerasannya diceritakan datar, kadang malah lucu, dan justru itu yang bikin ngeri. Tokoh-tokohnya juga nggak ada yang bener-bener baik. Shodancho, Kliwon, Maman Gendeng, semua punya sisi yang bikin pengin nampar mereka.</p><p>Tapi saya ngerti kenapa banyak teman saya berhenti di tengah. Kekerasan seksualnya banyak dan eksplisit. Di pembacaan kedua ini saya lebih sadar, dan kadang saya mikir apakah semuanya perlu sedetail itu. Belum nemu jawaban yang memuaskan. Makanya bintangnya empat, bukan lima.</p><p>Satu lagi, alurnya lompat-lompat. Bab satu di masa sekarang, bab berikutnya mundur puluhan tahun, terus maju lagi. Buat saya itu seru, kayak nyusun puzzle, tapi kalau kamu tipe pembaca yang suka alur lurus mungkin bakal capek.</p><p>Buat yang mau mulai baca Eka Kurniawan, saya biasanya nyaranin Lelaki Harimau dulu karena lebih pendek. Tapi kalau sudah siap, Cantik Itu Luka itu wajib. Nggak heran buku ini diterjemahkan ke puluhan bahasa.</p>',
  'Gilang Ramadhan', 'DGY7CexRm8ThUYKts2dODVThk9BfL2yy', 'Cantik Itu Luka', 'Eka Kurniawan', 4, 'Sastra'
),
(
  'hujan-buku-yang-saya-baca-sambil-nungguin-anak-les',
  'Hujan, Buku yang Saya Baca Sambil Nungguin Anak Les',
  '2026-04-02 21:15',
  'Ringan, sedih, dan pas dibaca sepotong-sepotong. Walaupun endingnya bikin saya gemas.',
  '<p>Saya sudah lama nggak baca novel. Sejak punya anak kedua, paling mentok baca caption Instagram. Tahun ini saya coba mulai lagi, dan adik ipar saya nyodorin Hujan. Katanya, "Mbak, ini gampang, nggak bikin mikir berat." Dia benar separuh.</p><p>Ceritanya di masa depan, tahun 2040-an. Lail umur 13 tahun waktu gunung meletus dan gempa besar menghancurkan kota. Dia kehilangan ibunya hari itu, dan diselamatkan anak laki-laki bernama Esok. Mereka tumbuh bareng di pengungsian, lalu terpisah karena Esok diangkat anak oleh keluarga Wali Kota dan sekolah di tempat lain. Lail sendiri tinggal di panti sosial dan sahabatan sama Maryam, yang menurut saya tokoh paling menyenangkan di buku ini. Kocak, nekat, nggak ada takutnya.</p><p>Bingkainya unik. Lail datang ke semacam klinik karena mau menghapus ingatannya tentang hujan, tentang Esok. Jadi sepanjang buku kita tahu dia akan melupakan sesuatu, cuma belum tahu kenapa. Itu yang bikin saya terus baca, biarpun cuma dapat lima belas menit tiap nungguin si sulung les.</p><p>Soal perubahan iklim dan teknologinya, saya nggak terlalu peduli dan sebagian saya skip. Ada bagian yang rasanya kayak dengerin ceramah. Yang bikin betah ya hubungan Lail dan Esok, dan betapa seringnya mereka salah paham cuma karena nggak ngomong terus terang. Duh, gemas.</p><p>Endingnya... nggak mau spoiler. Saya cuma bilang saya sempat ngomel sendiri di mobil, suami nanya kenapa, terus saya malah cerita panjang lebar sampai dia ikut penasaran.</p><p>Buat yang baru mulai baca lagi kayak saya, buku ini pas. Bahasanya gampang, babnya pendek-pendek. Empat bintang, satu bintang saya tahan buat Esok yang kebanyakan diem.</p>',
  'Sekar Wulandari', 'c7FAtN2t5lDtY1Xs4ily0eRgOjYMeFqU', 'Hujan', 'Tere Liye', 4, 'Fiksi'
),
(
  'filosofi-teras-dan-macet-di-gatot-subroto',
  'Filosofi Teras dan Macet di Gatot Subroto',
  '2026-05-19 07:32',
  'Buku self-help yang ternyata nggak terlalu self-help. Dikotomi kendali itu kepake banget buat orang yang tiap hari lewat Gatsu.',
  '<p>Saya agak alergi sama buku self-help. Kebanyakan isinya motivasi yang habis dibaca bikin semangat dua hari, terus lupa. Filosofi Teras beda, mungkin karena penulisnya kelihatan nggak sedang jualan mimpi.</p><p>Henry Manampiring cerita di awal kalau dia sempat didiagnosis depresi, lalu ketemu Stoisisme dari buku-buku yang dia baca. Isinya ngenalin filsafat Yunani-Romawi ini dengan bahasa yang santai banget, contohnya macet, grup WhatsApp keluarga, atasan yang nyebelin, netizen. Nama-nama kayak Epictetus, Seneca, dan Marcus Aurelius muncul terus, tapi nggak kerasa kayak baca buku kuliah.</p><p>Konsep yang paling nempel buat saya itu dikotomi kendali. Ada hal yang di bawah kendali kita (pikiran, sikap, tindakan) dan ada yang nggak (cuaca, omongan orang, jalanan macet). Kedengarannya sepele. Tapi waktu saya terjebak di Gatsu satu setengah jam dan mulai ngedumel dalam hati, saya kepikiran: macetnya bukan urusan saya, yang urusan saya itu mau habisin waktu ini buat apa. Akhirnya dengerin podcast. Masih kesel sih, tapi nggak separah biasanya.</p><p>Ada juga latihan membayangkan skenario terburuk, premeditatio malorum. Awalnya kedengaran pesimis, ternyata lumayan berguna sebelum presentasi ke klien.</p><p>Minusnya, setelah setengah buku mulai terasa berulang. Poinnya itu-itu lagi, contohnya aja yang beda. Ilustrasinya juga kadang agak cringe buat selera saya, tapi mungkin itu yang bikin buku ini laku ke pembaca yang lebih muda. Kalau kamu sudah pernah baca Meditations atau buku Stoik lain, isinya mungkin terlalu dasar.</p><p>Tapi sebagai pintu masuk, ini salah satu yang terbaik dalam bahasa Indonesia. Saya sudah beliin satu buat adik yang baru masuk kerja. Semoga dibaca, bukan cuma dipajang.</p>',
  'Fajar Hidayat', 'eNQeCiyF2uKrwcGFfksX2TB7MDarkuDc', 'Filosofi Teras', 'Henry Manampiring', 4, 'Pengembangan Diri'
),
(
  'atomic-habits-bagus-tapi-nggak-sesakti-kata-orang',
  'Atomic Habits: Bagus, Tapi Nggak Sesakti Kata Orang',
  '2026-03-14 22:47',
  'Tiga bulan setelah baca, kebiasaan yang bertahan cuma satu. Tapi mungkin itu justru poinnya.',
  '<p>Buku ini kayaknya ada di rak semua orang yang saya kenal. Teman kantor, sepupu, mantan. Jadi akhirnya saya beli versi terjemahannya waktu ada diskon tanggal kembar, dan baru saya buka dua bulan kemudian. Ironis untuk buku tentang kebiasaan.</p><p>Isinya sebenarnya sederhana. James Clear bilang perubahan besar datang dari kebiasaan kecil yang diulang, 1% lebih baik tiap hari. Dia kasih empat "hukum" buat membangun kebiasaan: bikin jelas, bikin menarik, bikin mudah, bikin memuaskan. Kebalikannya dipakai buat menghentikan kebiasaan buruk. Ada juga habit stacking, nempelin kebiasaan baru ke kebiasaan lama, misalnya "habis nyeduh kopi pagi, baca dua halaman".</p><p>Bagian yang paling ngena justru soal identitas. Jangan fokus ke target "mau lari 5K", tapi ke "saya orang yang olahraga". Kedengarannya kayak kalimat motivator, tapi pas dicoba ada efeknya. Saya jadi lebih gampang bangun pagi kalau mikirnya bukan "harus jogging" tapi "ya memang begini saya".</p><p>Masalahnya, buku ini kepanjangan. Isi yang bisa dirangkum dalam satu artikel panjang dilebarkan dengan banyak cerita atlet, pengusaha, dan contoh dari luar negeri yang kurang nyambung sama hidup saya di Jogja. Saya nggak perlu tahu tim balap sepeda Inggris juara berapa kali buat percaya kalau konsisten itu penting.</p><p>Hasilnya buat saya? Dari lima kebiasaan yang saya coba, yang bertahan cuma satu: baca sebelum tidur, bukan scroll HP. Sisanya gugur di minggu ketiga. Tapi mungkin memang itu intinya. Satu kebiasaan yang nempel lebih baik daripada lima yang cuma wacana.</p><p>Tiga bintang. Layak dibaca kalau kamu belum pernah baca buku sejenis. Kalau sudah, skim aja, baca ringkasan di tiap akhir bab.</p>',
  'Dimas Prasetyo', 'oAHQbLZboGg7S1TMu0ylQt9los7AR5gk', 'Atomic Habits', 'James Clear', 3, 'Pengembangan Diri'
)
on conflict (slug) do nothing;

-- Rak bacaan: buku yang diulas (selesai) + buku yang sedang dibaca
insert into readings (id, user_id, title, author, total_pages, status, started_on, finished_on, cover) values
  ('e3031d5e-5ade-43a7-92fc-713e06c986c8', '4RlwI3Zri1Tike0LbBNXXV4BqQOSXIyE', 'Laut Bercerita', 'Leila S. Chudori', 379, 'finished', '2026-08-12', '2026-08-27', 'biru'),
  ('c90af5e6-3e69-49e3-8826-90394b1cdc5b', '4RlwI3Zri1Tike0LbBNXXV4BqQOSXIyE', 'Pulang', 'Leila S. Chudori', 461, 'reading', current_date - 16, null, 'merah'),
  ('04838104-b19d-47aa-8a54-2c2b5e68eb7f', 'DGY7CexRm8ThUYKts2dODVThk9BfL2yy', 'Cantik Itu Luka', 'Eka Kurniawan', 505, 'finished', '2026-06-10', '2026-07-05', 'ungu'),
  ('b24c6d89-d217-4de7-b95c-aa8bab40022c', 'DGY7CexRm8ThUYKts2dODVThk9BfL2yy', 'Orang-Orang Oetimu', 'Felix K. Nesi', 220, 'reading', current_date - 11, null, 'emas'),
  ('ddc69584-73e4-4b51-bdc7-80e5f7ac3532', 'c7FAtN2t5lDtY1Xs4ily0eRgOjYMeFqU', 'Hujan', 'Tere Liye', 320, 'finished', '2026-03-05', '2026-03-29', 'nila'),
  ('5d1bde28-d528-4cb9-a783-fc24bc227184', 'c7FAtN2t5lDtY1Xs4ily0eRgOjYMeFqU', 'Rindu', 'Tere Liye', 544, 'reading', current_date - 25, null, 'hijau'),
  ('c6c3a74a-b63a-46e0-829f-9bfe2307926c', 'eNQeCiyF2uKrwcGFfksX2TB7MDarkuDc', 'Filosofi Teras', 'Henry Manampiring', 346, 'finished', '2026-04-20', '2026-05-15', 'biru'),
  ('53a9b7f0-6eb0-4240-bdba-a167124d8c0b', 'eNQeCiyF2uKrwcGFfksX2TB7MDarkuDc', 'Sapiens: Riwayat Singkat Umat Manusia', 'Yuval Noah Harari', 518, 'reading', current_date - 20, null, 'arang'),
  ('7d7cfe2a-1973-4909-bf20-4f31d1b3cdc5', 'oAHQbLZboGg7S1TMu0ylQt9los7AR5gk', 'Atomic Habits', 'James Clear', 352, 'finished', '2026-01-05', '2026-02-20', 'emas'),
  ('c8bca172-7621-4f89-ac9a-cfd424e39e49', 'oAHQbLZboGg7S1TMu0ylQt9los7AR5gk', 'Sebuah Seni untuk Bersikap Bodo Amat', 'Mark Manson', 246, 'reading', current_date - 9, null, 'jingga')
on conflict do nothing;

-- Catatan membaca; tanggal pakai current_date - n untuk buku yang sedang dibaca
insert into reading_logs (reading_id, user_id, date, page, note)
select v.reading_id::uuid, r.user_id, v.date, v.page, v.note
  from (values
    ('e3031d5e-5ade-43a7-92fc-713e06c986c8', '2026-08-12'::date, 40, null),
    ('e3031d5e-5ade-43a7-92fc-713e06c986c8', '2026-08-16', 120, null),
    ('e3031d5e-5ade-43a7-92fc-713e06c986c8', '2026-08-20', 201, 'Bagian Blangguan bikin deg-degan'),
    ('e3031d5e-5ade-43a7-92fc-713e06c986c8', '2026-08-24', 300, null),
    ('e3031d5e-5ade-43a7-92fc-713e06c986c8', '2026-08-27', 379, 'selesai. di angkot. malu.'),
    ('c90af5e6-3e69-49e3-8826-90394b1cdc5b', current_date - 16, 24, null),
    ('c90af5e6-3e69-49e3-8826-90394b1cdc5b', current_date - 14, 58, null),
    ('c90af5e6-3e69-49e3-8826-90394b1cdc5b', current_date - 12, 97, 'Dimas Suryo ini nyebelin tapi kasihan'),
    ('c90af5e6-3e69-49e3-8826-90394b1cdc5b', current_date - 9, 140, null),
    ('c90af5e6-3e69-49e3-8826-90394b1cdc5b', current_date - 5, 210, null),
    ('c90af5e6-3e69-49e3-8826-90394b1cdc5b', current_date - 4, 236, null),
    ('c90af5e6-3e69-49e3-8826-90394b1cdc5b', current_date - 3, 251, null),
    ('c90af5e6-3e69-49e3-8826-90394b1cdc5b', current_date - 2, 268, null),
    ('c90af5e6-3e69-49e3-8826-90394b1cdc5b', current_date - 1, 290, 'Bagian Paris bikin pengin makan di Restoran Tanah Air'),
    ('c90af5e6-3e69-49e3-8826-90394b1cdc5b', current_date, 305, null),
    ('04838104-b19d-47aa-8a54-2c2b5e68eb7f', '2026-06-10', 50, 'baca ulang, dulu pinjem punya perpus'),
    ('04838104-b19d-47aa-8a54-2c2b5e68eb7f', '2026-06-18', 190, null),
    ('04838104-b19d-47aa-8a54-2c2b5e68eb7f', '2026-06-27', 350, null),
    ('04838104-b19d-47aa-8a54-2c2b5e68eb7f', '2026-07-05', 505, null),
    ('b24c6d89-d217-4de7-b95c-aa8bab40022c', current_date - 11, 30, null),
    ('b24c6d89-d217-4de7-b95c-aa8bab40022c', current_date - 8, 62, 'baca di perpus nungguin dosbing. dosbingnya nggak dateng.'),
    ('b24c6d89-d217-4de7-b95c-aa8bab40022c', current_date - 6, 88, null),
    ('b24c6d89-d217-4de7-b95c-aa8bab40022c', current_date - 2, 131, null),
    ('ddc69584-73e4-4b51-bdc7-80e5f7ac3532', '2026-03-05', 25, null),
    ('ddc69584-73e4-4b51-bdc7-80e5f7ac3532', '2026-03-12', 110, null),
    ('ddc69584-73e4-4b51-bdc7-80e5f7ac3532', '2026-03-20', 210, 'Maryam lucu banget'),
    ('ddc69584-73e4-4b51-bdc7-80e5f7ac3532', '2026-03-29', 320, 'ESOK KENAPA DIEM AJA'),
    ('5d1bde28-d528-4cb9-a783-fc24bc227184', current_date - 25, 20, null),
    ('5d1bde28-d528-4cb9-a783-fc24bc227184', current_date - 21, 48, null),
    ('5d1bde28-d528-4cb9-a783-fc24bc227184', current_date - 18, 75, null),
    ('5d1bde28-d528-4cb9-a783-fc24bc227184', current_date - 14, 102, null),
    ('5d1bde28-d528-4cb9-a783-fc24bc227184', current_date - 10, 130, 'Gurutta 🥹'),
    ('5d1bde28-d528-4cb9-a783-fc24bc227184', current_date - 6, 151, null),
    ('5d1bde28-d528-4cb9-a783-fc24bc227184', current_date - 3, 170, null),
    ('5d1bde28-d528-4cb9-a783-fc24bc227184', current_date - 1, 188, 'cuma dapet 18 halaman, si kecil demam'),
    ('c6c3a74a-b63a-46e0-829f-9bfe2307926c', '2026-04-20', 40, null),
    ('c6c3a74a-b63a-46e0-829f-9bfe2307926c', '2026-04-28', 130, 'dikotomi kendali. oke.'),
    ('c6c3a74a-b63a-46e0-829f-9bfe2307926c', '2026-05-06', 240, null),
    ('c6c3a74a-b63a-46e0-829f-9bfe2307926c', '2026-05-15', 346, null),
    ('53a9b7f0-6eb0-4240-bdba-a167124d8c0b', current_date - 20, 35, null),
    ('53a9b7f0-6eb0-4240-bdba-a167124d8c0b', current_date - 19, 61, null),
    ('53a9b7f0-6eb0-4240-bdba-a167124d8c0b', current_date - 17, 90, null),
    ('53a9b7f0-6eb0-4240-bdba-a167124d8c0b', current_date - 15, 112, null),
    ('53a9b7f0-6eb0-4240-bdba-a167124d8c0b', current_date - 12, 140, 'Revolusi pertanian = penipuan terbesar dalam sejarah. Oke, Pak Harari.'),
    ('53a9b7f0-6eb0-4240-bdba-a167124d8c0b', current_date - 10, 163, null),
    ('53a9b7f0-6eb0-4240-bdba-a167124d8c0b', current_date - 8, 190, null),
    ('53a9b7f0-6eb0-4240-bdba-a167124d8c0b', current_date - 5, 214, null),
    ('53a9b7f0-6eb0-4240-bdba-a167124d8c0b', current_date - 4, 230, null),
    ('53a9b7f0-6eb0-4240-bdba-a167124d8c0b', current_date - 2, 251, 'KRL penuh, baca sambil berdiri'),
    ('53a9b7f0-6eb0-4240-bdba-a167124d8c0b', current_date - 1, 266, null),
    ('7d7cfe2a-1973-4909-bf20-4f31d1b3cdc5', '2026-01-05', 30, null),
    ('7d7cfe2a-1973-4909-bf20-4f31d1b3cdc5', '2026-01-19', 95, null),
    ('7d7cfe2a-1973-4909-bf20-4f31d1b3cdc5', '2026-02-07', 210, 'habit stacking dicoba mulai besok'),
    ('7d7cfe2a-1973-4909-bf20-4f31d1b3cdc5', '2026-02-20', 352, null),
    ('c8bca172-7621-4f89-ac9a-cfd424e39e49', current_date - 9, 18, null),
    ('c8bca172-7621-4f89-ac9a-cfd424e39e49', current_date - 8, 31, null),
    ('c8bca172-7621-4f89-ac9a-cfd424e39e49', current_date - 7, 45, null),
    ('c8bca172-7621-4f89-ac9a-cfd424e39e49', current_date - 6, 52, null),
    ('c8bca172-7621-4f89-ac9a-cfd424e39e49', current_date - 5, 66, 'baca 20 menit sebelum tidur, HP ditaruh di luar kamar'),
    ('c8bca172-7621-4f89-ac9a-cfd424e39e49', current_date - 4, 80, null),
    ('c8bca172-7621-4f89-ac9a-cfd424e39e49', current_date - 3, 94, null),
    ('c8bca172-7621-4f89-ac9a-cfd424e39e49', current_date - 2, 103, null),
    ('c8bca172-7621-4f89-ac9a-cfd424e39e49', current_date - 1, 117, null)
  ) as v (reading_id, date, page, note)
  join readings r on r.id = v.reading_id::uuid
 where not exists (select 1 from reading_logs l where l.reading_id = v.reading_id::uuid);

commit;
