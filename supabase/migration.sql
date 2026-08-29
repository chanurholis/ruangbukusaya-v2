-- Supabase SQL: buat tabel reviews
-- Jalankan di Supabase Dashboard > SQL Editor

create table if not exists reviews (
  id uuid default gen_random_uuid() primary key,
  slug text unique not null,
  title text not null,
  date text not null,
  excerpt text not null,
  content text not null,
  author text not null default 'CN',
  book_title text,
  book_author text,
  rating smallint check (rating between 1 and 5),
  category text,
  created_at timestamptz default now()
);

-- RLS: publik bisa baca, hanya authenticated bisa tulis
-- ponytail: skip RLS dulu, tambah ketika auth diimplementasi
alter table reviews enable row level security;

create policy "Public read" on reviews for select using (true);
create policy "Public insert" on reviews for insert with check (true);

-- Seed data dari v1
insert into reviews (slug, title, date, excerpt, content, author, book_title, book_author, rating, category) values
(
  'bumi-manusia-gema-suara-pribumi-di-persimpangan-era-kolonial',
  'Bumi Manusia: Gema Suara Pribumi di Persimpangan Era Kolonial',
  '2025-08-03 23:55',
  'Sebuah epik sejarah yang menggugah jiwa. Kisah Minke melawan arus penindasan kolonial dengan senjata paling tajam: pengetahuan, cinta, dan tulisan.',
  '<p>Jarang sekali sebuah karya sastra mampu menangkap gejolak zaman dengan begitu kuat seperti <strong>Bumi Manusia</strong>. Pramoedya Ananta Toer tidak hanya menulis sebuah novel; ia melukis kanvas besar tentang Hindia Belanda di awal abad ke-20, di mana modernitas dan tradisi feodal bertabrakan di bawah cengkeraman kolonialisme.</p><p>Kita diajak menyelami kehidupan <strong>Minke</strong>, seorang pemuda pribumi dari keluarga priyayi yang memiliki kesempatan langka mengenyam pendidikan Eropa. Ia adalah anomali: seorang Jawa yang berpikir seperti orang Eropa, menulis dengan fasih dalam bahasa Belanda, namun hatinya tetap tertambat pada tanah airnya. Melalui mata Minke, kita menyaksikan ketidakadilan yang merajalela, di mana status sosial dan warna kulit menentukan takdir seseorang.</p><p>Namun, ini bukanlah sekadar kisah penindasan. Ini adalah kisah perlawanan. Perlawanan Minke bukanlah dengan senjata fisik, melainkan melalui pengetahuannya yang luas dan tulisannya yang tajam. Pertemuannya dengan keluarga Nyai Ontosoroh membuka matanya. <strong>Nyai Ontosoroh</strong> sendiri adalah karakter yang luar biasa; seorang ''gundik'' yang ditolak oleh masyarakatnya, namun memiliki kecerdasan, keteguhan, dan martabat yang melampaui para Tuan Eropa. Dialah mentor sejati Minke.</p><p>Kisah cintanya dengan <strong>Annelies Mellema</strong>, putri Nyai Ontosoroh yang berdarah campuran, menjadi inti emosional dari novel ini. Cinta mereka yang murni dan tulus harus berhadapan dengan tembok hukum kolonial yang kejam dan tidak berpihak pada pribumi.</p><p>Membaca <em>Bumi Manusia</em> adalah sebuah pengalaman yang mendalam. Pramoedya mengajak kita untuk bertanya: apa artinya menjadi manusia di tengah sistem yang merendahkan kemanusiaan itu sendiri? Ini adalah bacaan wajib bagi siapa saja yang ingin memahami akar sejarah bangsa Indonesia dan kekuatan sastra sebagai suara perlawanan.</p>',
  'CN',
  'Bumi Manusia',
  'Pramoedya Ananta Toer',
  5,
  'Sastra & Sejarah'
),
(
  'anak-semua-bangsa-patah-hati-dan-kekosongan',
  'Anak Semua Bangsa: Patah Hati dan Kekosongan',
  '2025-09-23 00:59',
  'Cinta sejati dari Surabaya sampai Belanda, tidak akan terlupakan, tidak akan tergantikan.',
  '<p><strong>Anak Semua Bangsa</strong> adalah buku kedua dari <strong>Tetralogi Buru</strong> karya Pramoedya Ananta Toer. Buku fiksi yang sangat relevan untuk dibaca kapan pun dan di situasi apa pun. Buku ini tiada habisnya—<strong>abadi</strong>.</p><p>Dikemas dengan cerita menarik dari sudut pandang seorang pribumi—Minke—yang pada masa itu <strong>dianaktirikan</strong> oleh para penguasa: pejabat, <strong>Indo</strong>, dan penjajah. Istri paling cantik dan berharga—Annelies Mellema—direbut paksa dari dekapannya tanpa perlawanan.</p><p><strong>Bunga Penutup Abad</strong>, hanya itu yang tersisa—lukisan paling indah ialah sosok perempuan cantik tak tergantikan. Semua itu menjadi titik balik bagi Minke demi melanjutkan kehidupannya agar bisa melawan ketidakadilan dan penindasan yang dialami pribumi.</p><p>Buku ini secara mendalam adalah perjalanan pencarian jati diri bangsa Indonesia. Minke, sebagai representasi pelajar pribumi, dengan pengetahuan dan peradaban Eropa, sadar bahwa itu tidak cukup untuk membebaskan bangsanya. Bukan hanya itu, <strong>Anak Semua Bangsa</strong> menekankan pentingnya kekuatan menulis sebagai alat perjuangan.</p>',
  'CN',
  'Anak Semua Bangsa',
  'Pramoedya Ananta Toer',
  5,
  'Sastra & Perjuangan'
);
