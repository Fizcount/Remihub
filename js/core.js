'use strict';

/* ============================================================
   UTIL
============================================================ */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const plain = s => s.replace(/\*\*(.+?)\*\*/g, '$1');
const wab = s => s.replace(/\*\*(.+?)\*\*/g, '*$1*');
const uid = () => 'p' + Math.random().toString(36).slice(2, 8);
const num = v => { v = parseInt(v, 10); return isNaN(v) ? 0 : v; };
const sg = n => n > 0 ? '+' + n : '' + n;
const fold = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const chip = (t, tone = '') => `<span class="chip ${tone}">${esc(t)}</span>`;

const mem = {}; let persistOK = true;
const store = {
  get(k) { try { const v = localStorage.getItem(k); if (v !== null) return v; } catch (e) { persistOK = false; } return mem[k] ?? null; },
  set(k, v) { mem[k] = v; try { localStorage.setItem(k, v); } catch (e) { persistOK = false; } },
  del(k) { delete mem[k]; try { localStorage.removeItem(k); } catch (e) {} }
};
try { localStorage.setItem('rd_t', '1'); localStorage.removeItem('rd_t'); } catch (e) { persistOK = false; }

/* ============================================================
   DATA — ATURAN (satu sumber untuk layar & teks WA)
   item = string | {t, sub:[...]}   — **tebal**
============================================================ */
const GAMES = [
{
  id:'rummy-500', emoji:'🃏', title:'Rummy 500', sub:'Set & run, serok discard, kejar 500 poin', cat:'Strategi',
  players:'3–8 pemain', sup:[3,4,5,6,7,8], decks:'1–2 dek', time:'30–45 mnt', level:'Sedang',
  goal:'Kumpulkan poin tertinggi dari kombinasi kartu yang turun sampai total menembus 500.',
  tags:['Set & Run','Serok Discard','Target 500'],
  sections:[{h:"Persiapan", items:["**Dek:** 1 dek (3–4 orang) atau 2 dek digabung (5–8 orang). Tanpa Joker.",
      "**Bagi Kartu:** Masing-masing dapat 7 kartu.",
      "**Tumpukan Meja:** Sisa kartu ditaruh tertutup (Stock). Buka 1 kartu di sebelahnya sebagai tumpukan buang (Discard).",
      "**PENTING:** Kartu di tumpukan buang harus diletakkan berjejer terbuka (melebar) agar semua kartu buangan terlihat jelas."]},
    {h:"Kombinasi Kartu (Minimal 3 Kartu)", items:["**Set (Kembar):** 3–4 kartu angka sama, kembang bebas (contoh: 7♠ 7♥ 7♦).",
      "**Run (Seri):** 3+ kartu berurutan dengan kembang yang sama (contoh: 4♣ 5♣ 6♣). Kartu As bisa di bawah (A-2-3) atau di atas (Q-K-A)."]},
    {h:"Alur Giliran", items:[{"t": "**1. Ambil Kartu (Pilih 1):**", "sub": ["Ambil 1 kartu teratas dari tumpukan tertutup (Stock), ATAU", "**Serok Tumpukan Buang:** Ambil kartu mana saja dari jejeran buangan yang terbuka. Syarat: Semua kartu di atasnya wajib ikut diambil ke tangan, dan kartu terbawah yang diserok wajib langsung diturunkan menjadi kombinasi di giliran itu juga."]},
      {"t": "**2. Turun & Tempel (Laying Off):**", "sub": ["Turunkan susunanmu di area depanmu sendiri (jangan dicampur dengan punya teman).", "Boleh menempelkan kartu ke susunan milik sendiri maupun lawan, tapi kartu tempelanmu tetap ditaruh di area milikmu sendiri biar masuk hitungan poinmu."]},
      "**3. Buang Kartu:** Akhiri giliran dengan membuang 1 kartu ke ujung jejeran tumpukan buang (kecuali kartumu langsung habis)."]},
    {h:"Nilai Kartu & Hitung Skor", items:["Ronde langsung berhenti begitu ada 1 pemain yang kartunya habis.",
      "**As (A):** 15 poin (di Q-K-A atau A-A-A) / 1 poin (di A-2-3)",
      "**J, Q, K:** 10 poin",
      "**Angka 2–10:** Sesuai angka kartu",
      {"t": "**Rumus Skor Ronde:**", "sub": ["(Total poin kartu yang turun di mejamu) – (Total poin sisa kartu di tangan)", "(Skor bisa minus kalau belum sempat turun banyak saat ronde selesai!)"]}]},
    {h:"Pemenang", items:["Main beberapa ronde sampai ada yang total akumulasi skornya tembus 500 poin (atau target bebas sesuai kesepakatan). Yang paling tinggi menang! 🏆"]}]
},
{
  id:'shithead-palace', emoji:'💩', title:'Shithead / Palace', sub:'3 lapis kartu, 2 reset & 10 bakar', cat:'Strategi',
  players:'2–6 pemain', sup:[2,3,4,5,6], decks:'1–2 dek', time:'15–25 mnt', level:'Sedang',
  goal:"Jangan sampai jadi orang terakhir yang masih pegang kartu!",
  tags:['2 = Reset','10 = Bakar','4 Kembar Bakar'],
  sections:[{h:"Persiapan (Bagi 9 Kartu per Orang)", items:["**Dek:** 1 dek remi standar (tanpa Joker). Kalau main >5 orang, gabungkan 2 dek.",
      {"t": "**Susun 3 Lapis Kartu di Depan Masing-Masing:**", "sub": ["1. Taruh 3 kartu tertutup berjejer di meja (DILARANG diintip siapa pun!).", "2. Taruh 3 kartu terbuka tepat di atas 3 kartu tertutup tadi.", "3. Pegang 3 kartu di tangan."]},
      "**Tukar Kartu Sebelum Mulai:** Sebelum jalan pertama, semua pemain boleh tukar-tukar posisi antara 3 kartu di tangan dengan 3 kartu terbuka di mejanya (Tips: Taruh kartu sakti 2/10 atau kartu gede di kartu terbuka biar aman di akhir!).",
      "**Meja Tengah:** Sisa kartu ditaruh tertutup di tengah sebagai tumpukan ambil (Stock)."]},
    {h:"Urutan Kartu & Kartu Sakti", items:["**Urutan Nilai** (Kembang ♠♥♦♣ bebas saat main): 3 (terkecil) – 4 – 5 – 6 – 7 – 8 – 9 – J – Q – K – A (terbesar)",
      {"t": "**Kartu 2 (RESET):**", "sub": ["Boleh turun di atas kartu apa pun (bahkan di atas As/King!).", "Tumpukan di meja tetap di meja, tapi nilainya di-reset jadi 2 (pemain berikutnya bebas naruh kartu apa aja). Giliran lanjut ke pemain berikutnya."]},
      {"t": "**Kartu 10 (BAKAR / BURN):**", "sub": ["Boleh turun di atas kartu apa pun.", "Membakar seluruh tumpukan kartu di tengah meja (singkirkan keluar game sampai meja kosong), lalu kamu dapat giliran JALAN LAGI!"]},
      {"t": "**4 Kartu Kembar Beruntun (BAKAR / BURN):**", "sub": ["Kalau terkumpul 4 kartu angka sama berturut-turut di atas meja (baik dikeluarkan 1 orang sekaligus maupun disambung berurutan oleh beberapa pemain, misal A taruh 777 lalu B taruh 7), seluruh tumpukan otomatis TERBAKAR keluar game & orang yang naruh kartu ke-4 dapat giliran JALAN LAGI!"]}]},
    {h:"Cara Main & Penentu Jalan Pertama", items:[{"t": "**Siapa yang Jalan Duluan? (Cek 3 Kartu di Tangan Saja!):**", "sub": ["Panggil mulai dari angka terkecil: \"Ada yang pegang 3 di tangan?\" (Kartu terbuka di meja & kartu sakti 2/10 tidak dihitung).", "Kalau nggak ada yang punya 3, naik tanya angka 4, lalu 5, dst. sampai ketemu yang pegang kartu terkecil pertama.", "Kalau yang punya angka terkecil ada 2 orang atau lebih (misal sama-sama punya 3):", "(1) Yang punya jumlah kartu kembar lebih banyak jalan duluan (misal yang pegang 33 menang lawan yang cuma pegang satu 3).", "(2) Kalau jumlahnya sama-sama 1 kartu, adu urutan kembang terkuat: Sekop (♠) > Hati (♥) > Keriting (♣) > Wajik (♦).", "(3) Orang yang menang lelang WAJIB langsung membuang kartu tersebut sebagai langkah pertamanya (jadi nggak bisa bohong!)."]},
      "(Opsi sat-set kalau males tanya-tanya: Ronde 1 hompimpa/suit aja, terus ronde-ronde berikutnya si Shithead yang kalah jalan duluan!).",
      {"t": "**Alur Giliran (Saling Timpa di Tengah Meja):**", "sub": ["Keluarkan 1 kartu (atau beberapa kartu kembar sekaligus, misal 88 atau JJJ) yang nilainya SAMA atau LEBIH TINGGI dari kartu teratas di meja. (Tidak ada combo seri/flush, cuma boleh combo angka kembar).", "**Isi Ulang Tangan (Wajib):** Selama tumpukan Stock masih ada, setiap habis buang kartu kamu wajib narik dari Stock biar kartu di tanganmu kembali minimal 3 lembar (kalau di tanganmu sudah ada >3 kartu, nggak usah narik).", "**Urutan Kalau Bakar Aktif:** Taruh kartu pembakar → Singkirkan tumpukan meja keluar game → Tarik kartu dari Stock sampai tangan isi 3 → Jalan lagi bebas angka!", "**NGGAK BISA JALAN?** Kalau nggak punya kartu yang sama/lebih tinggi & nggak punya kartu sakti (2 atau 10), kamu WAJIB ANGKAT SEMUA TUMPUKAN KARTU DI TENGAH MEJA masuk ke tanganmu! (Giliran pindah ke pemain berikutnya)."]}]},
    {h:"Urutan Menghabiskan \"3 Lapis Nyawa\"", items:["Tumpukan Stock yang sudah habis TIDAK dikocok ulang. Setiap pemain menghabiskan kartunya berurutan dari tahap 1 ke tahap 3:",
      "**1. Tahap 1 (Kartu Tangan):** Mainkan kartu di tangan sampai tumpukan Stock habis DAN kartu di tanganmu benar-benar 0 (habis).",
      "**2. Tahap 2 (3 Kartu Terbuka):** Begitu tanganmu kosong, giliran berikutnya langsung pakai 3 kartu terbuka di depan mejamu (pilih langsung ke tengah meja tanpa diambil ke tangan).",
      {"t": "**3. Tahap 3 (3 Kartu Tertutup - Adu Hoki!):** Begitu kartu terbuka habis, giliran berikutnya pilih 1 kartu tertutup secara acak lalu langsung balik ke tengah meja:", "sub": ["Kalau yang kebuka sah (angkanya sama/lebih tinggi atau kartu 2/10) = Aman! Lanjut buka kartu tertutup berikutnya di giliran selanjutnya.", "Kalau yang kebuka gagal nimpa (angkanya lebih kecil) = Apes! Angkat semua tumpukan di tengah meja (termasuk kartu tertutup yang barusan dibuka) masuk ke tanganmu."]},
      "**Aturan Mundur Tahap:** Kapan pun kamu apes dan harus mengangkat tumpukan meja di Tahap 2 atau Tahap 3, kamu wajib menghabiskan dulu semua kartu di tanganmu sebelum boleh menyentuh sisa kartu terbuka/tertutupmu lagi!"]},
    {h:"Pemenang & yang Kalah (\"SHITHEAD\")", items:["Pemain yang berhasil menghabiskan seluruh 3 lapis kartunya (0 kartu tersisa) langsung SELAMAT & KELUAR DARI GAME.",
      "Permainan terus lanjut sampai tersisa 1 orang terakhir yang masih punya kartu—dialah yang kalah menyandang gelar \"SHITHEAD\" & wajib kocok kartu di ronde berikutnya! 😂"]}]
},
{
  id:'cheat-bohong', emoji:'🤥', title:'Cheat / Bohong-bohongan', sub:'Urutan As–K berputar, akting & teriak "BOHONG!"', cat:'Party',
  players:'3–10 pemain', sup:[3,4,5,6,7,8,9,10], decks:'1–2 dek', time:'15–20 mnt', level:'Mudah',
  goal:"Habiskan semua kartu di tangan duluan lewat akting, memori & tipu-tipu!",
  tags:['Urutan As–K','Bebas Bohong','Teriak Bohong!'],
  sections:[{h:"Persiapan", items:["**Dek:** 1 dek remi standar (3–5 orang) atau 2 dek digabung (6–10 orang). Tanpa Joker.",
      "**Bagi Kartu:** Bagikan HABIS semua kartu secara merata ke seluruh pemain (nggak ada tumpukan sisa di tengah)."]},
    {h:"Cara Main (Wajib Urut Hitung Angka!)", items:["**Penentu Jalan & Arah:** Pemegang As Sekop (A♠) jalan duluan, lalu putaran berlanjut searah jarum jam (ke kiri).",
      {"t": "**Bukan Adu Gede-Gedean Kartu!** Di sini semua angka setara dan hanya dipakai sebagai urutan hitungan yang berputar terus:", "sub": ["Orang 1 wajib sebut \"As\" (misal: \"Dua As\" = naruh 2 lembar kartu As).", "Orang 2 wajib sebut \"2\" (misal: \"Satu kartu 2\").", "Orang 3 wajib sebut \"3\", lanjut 4 → 5 → 6 → 7 → 8 → 9 → 10 → J → Q → K, lalu muter balik ke As lagi! (Kembang ♠♥♦♣ bebas/nggak ngaruh)."]},
      {"t": "**Aturan Taruh Kartu:**", "sub": ["Taruh 1 s/d 4 lembar kartu (maksimal 8 lembar kalau pakai 2 dek) secara TERTUTUP di tengah meja.", "Dalam 1 giliran hanya boleh mengklaim 1 jenis angka sesuai giliran saat itu (nggak boleh campur angka berbeda).", "Nggak boleh skip/pass! Wajib naruh minimal 1 kartu di setiap giliran."]},
      "**BEBAS BOHONG:** Karena kartunya ditaruh tertutup, kalau kamu nggak punya angka yang diminta, kamu boleh naruh kartu sampah apa aja sambil akting seolah-olah jujur!"]},
    {h:"Aturan Teriak \"Bohong!\" / \"Cheat!\"", items:["**Siapa yang Boleh Nuduh?** SEMUA pemain di meja (bukan cuma pemain berikutnya) boleh teriak \"BOHONG!\" kalau curiga. Kalau barengan, yang paling cepat teriak dialah penuduhnya.",
      "**Batas Waktu Nuduh:** Hanya boleh menuduh kartu pemain terakhir sebelum pemain berikutnya meletakkan kartu ke meja. (Kasih jeda 2–3 detik biar sempat mikir/nuduh, dan batas maksimal mikir/jalan 10–15 detik biar nggak ngulur waktu!).",
      {"t": "**Konsekuensi Saat Dibuka (Hanya Kartu Teratas Pemain Terakhir yang Dibuka):**", "sub": ["Kalau terbukti BOHONG (ada minimal 1 lembar kartu yang angkanya beda dari ucapan): Pelaku bohong dihukum angkat SEMUA tumpukan kartu di tengah meja masuk ke tangannya!", "Kalau ternyata JUJUR (semua lembar sesuai ucapan): Si penuduh yang salah sangka dihukum angkat SEMUA tumpukan kartu di tengah meja!"]},
      "Setelah hukuman selesai, pemain berikutnya lanjut menyebut urutan angka selanjutnya di meja yang kosong. (Tips: Ingat baik-baik kartu apa aja yang kebuka/diangkat lawan biar gampang nebak kebohongan di putaran berikutnya!)."]},
    {h:"Pemenang", items:["Pemain pertama yang kartunya habis duluan (0 kartu) langsung MENANG! 🏆",
      {"t": "**Aturan Kartu Terakhir:** Kartu terakhirmu masih bisa dituduh \"Bohong!\" oleh lawan sebelum giliran lewat.", "sub": ["Kalau lolos nggak ada yang nuduh = Menang mutlak (meski kartu terakhirmu bohong!).", "Kalau ketahuan bohong = Batal menang & wajib angkat semua tumpukan di meja! 😂"]}]}]
},
{
  id:'hearts-hati', emoji:'♥️', title:'Hearts / Hati', sub:'Hindari ♥ & Q♠, oper 3 kartu, berani Shoot the Moon', cat:'Strategi',
  players:'4 pemain', sup:[4], decks:'1 dek', time:'20–30 mnt', level:'Sedang',
  goal:"Kumpulkan poin SEDIKIT mungkin! Hindari kartu Hati (♥) dan Si Janda Sekop (Q♠), atau berani Shoot the Moon!",
  tags:['Trik','Oper 3 Kartu','Shoot the Moon'],
  sections:[
    {h:"Persiapan", items:["**Pemain:** 4 orang, main sendiri-sendiri (tanpa tim).",
      "**Dek:** 1 dek remi standar 52 kartu, tanpa Joker.",
      "**Bagi Kartu:** Bagikan habis, masing-masing pemain 13 kartu.",
      "**Urutan Kartu:** 2 (terendah) → 3 → … → 10 → J → Q → K → **As (tertinggi)**. Tidak ada kartu truf."]},
    {h:"Oper 3 Kartu (Sebelum Main)", items:["Sebelum main, tiap pemain memilih **3 kartu** dari tangannya, menaruhnya tertutup, lalu semua dioper **serentak**. Kamu tidak boleh melihat kartu yang kamu terima sebelum memilih kartu yang kamu oper.",
      {"t":"**Arah oper berganti tiap ronde:**", "sub":["Ronde 1: oper ke **kiri**.","Ronde 2: oper ke **kanan**.","Ronde 3: oper ke **seberang**.","Ronde 4: **tahan** (tidak ada oper). Lalu urutan diulang dari awal."]},
      "💡 **Tips:** Kartu paling berbahaya untuk dipegang adalah Q♠, A♠, K♠ (kalau sekopmu sedikit), dan Hati tinggi."]},
    {h:"Cara Main (Per Trik)", items:["**Pembuka:** Pemegang **2♣** wajib membuka trik pertama dengan 2♣. Putaran berlanjut searah jarum jam (ke kiri).",
      "**Wajib Ikut Jenis:** Kalau masih punya kartu sejenis dengan kartu pembuka, kamu WAJIB menaruh kartu jenis itu.",
      "**Tidak Punya Jenisnya:** Boleh buang kartu apa saja, ini kesempatan membuang kartu poin ke lawan!",
      "**Pemenang Trik:** Kartu tertinggi dari jenis pembuka. Ia mengambil keempat kartu itu dan membuka trik berikutnya.",
      {"t":"**Aturan Khusus:**", "sub":["**Trik pertama:** dilarang menaruh Hati (♥) atau Q♠, kecuali tanganmu HANYA berisi kartu poin.","**Hati harus \"pecah\":** Tidak boleh membuka trik dengan ♥ sebelum ada ♥ yang sudah ditaruh di meja, kecuali tanganmu hanya berisi ♥.","**Keputusan di aplikasi ini:** Q♠ saja TIDAK memecahkan Hati. Yang memecahkan hanyalah kartu ♥."]}]},
    {h:"Poin (Makin Kecil Makin Bagus!)", items:["Setiap kartu **Hati (♥)** = **1 poin**.","**Q♠ (Si Janda Sekop)** = **13 poin**.","Kartu lainnya = 0 poin. Total semua kartu poin dalam 1 ronde = **26 poin**.","Poin dihitung dari kartu yang berhasil kamu ambil lewat trik yang kamu menangkan."]},
    {h:"Shoot the Moon 🌙", items:["Kalau satu pemain berhasil mengambil **semua 13 Hati + Q♠** (26 poin) dalam satu ronde, ia dapat **0 poin**, dan **ketiga lawannya masing-masing +26 poin**.",
      "Berisiko tinggi: gagal sedikit saja (ada 1 Hati yang lolos ke lawan), kamu justru menumpuk poin sendiri."]},
    {h:"Pemenang", items:["Game berakhir saat ada pemain yang totalnya mencapai **100 poin atau lebih** di akhir ronde. Pemain dengan **total TERENDAH menang**. 🏆",
      "**Keputusan di aplikasi ini:** Kalau skor terendah seri, game lanjut satu ronde lagi sampai ada pemenang tunggal."]}
  ]
},
{
  id:'capsa-banting', emoji:'♠️', title:'Capsa Banting / Big Two', sub:'Standar internasional: 2♠ tertinggi & kombinasi poker', cat:'Strategi',
  players:'4 pemain', sup:[4], decks:'1 dek', time:'20–30 mnt', level:'Sedang',
  goal:"Habiskan semua 13 kartu di tangan duluan dengan kombinasi Poker!",
  tags:['2♠ Tertinggi','Poker Hands','Penalti ×1–×4'],
  sections:[{h:"Persiapan & Urutan Kartu", items:["**Bagi Kartu:** 1 dek penuh (52 kartu, tanpa Joker) dibagi habis ke 4 orang (masing-masing 13 kartu).",
      "**Urutan Angka (Lemah → Kuat):** 3 < 4 < 5 < 6 < 7 < 8 < 9 < 10 < J < Q < K < A < 2 (Angka 2 paling tinggi!)",
      "**Urutan Kembang (Lemah → Kuat):** Wajik (♦) < Keriting (♣) < Hati (♥) < Sekop (♠) (2♠ adalah kartu tertinggi dan tidak bisa dibom!)"]},
    {h:"Kombinasi yang Sah", items:["Lawan wajib menimpa dengan jenis & jumlah kartu yang sama persis, tapi nilainya lebih tinggi:",
      "**Satuan** (1 kartu)",
      "**Pair** (2 kartu kembar)",
      "**Tris** (3 kartu kembar)",
      {"t": "**Kombinasi 5 Kartu (Poker Hands — Wajib 5 lembar, dari lemah ke kuat):**", "sub": ["1. **Straight:** 5 kartu berurutan beda kembang (A-2-3-4-5 terendah, 10-J-Q-K-A tertinggi — tidak bisa J-Q-K-A-2).", "2. **Flush:** 5 kartu acak dengan kembang yang sama semua (kalahkan Straight).", "3. **Full House:** 3 kartu kembar + 2 kartu kembar (adu angka Tris-nya — kalahkan Flush).", "4. **Four of a Kind:** 4 kartu kembar + 1 kartu bebas (kicker) biar genap 5 kartu (kalahkan Full House).", "5. **Straight Flush:** 5 kartu berurutan kembang sama semua (kombinasi terkuat!)."]}]},
    {h:"Cara Main", items:["**Langkah Pembuka:** Pemegang 3 Wajik (3♦) (atau 3 Sekop / 3♠ sesuai kesepakatan pembuka) wajib jalan duluan dan menyertakan kartu tersebut di langkah pertama (bisa satuan, pair, tris, atau combo 5 kartu).",
      "**Giliran:** Berputar searah jarum jam. Kalau nggak kuat atau mau nahan kartu, bilang \"PASS\".",
      "**Menang Putaran:** Kalau 3 orang berturut-turut Pass, pemain terakhir yang turun kartu bebas membuka kombinasi baru apa saja!"]},
    {h:"Pemenang & Skor Penalti", items:["Pemain yang 13 kartunya habis duluan = MENANG! 🏆",
      {"t": "**Hitung Poin Kalah (Sisa Kartu di Tangan):**", "sub": ["Sisa 1–7 kartu: 1 poin/kartu", "Sisa 8–9 kartu: dikali 2", "Sisa 10–12 kartu: dikali 3", "Sisa 13 kartu utuh: dikali 4 (52 poin)! 😂"]}]}]
},
{
  id:'rummy-klasik', emoji:'♦️', title:'Rummy Klasik', sub:'Set & run (A-2-3 saja), bonus Rummy 2×, target 100', cat:'Strategi',
  players:'2–6 pemain', sup:[2,3,4,5,6], decks:'1–2 dek', time:'20–30 mnt', level:'Mudah',
  goal:"Habiskan semua kartu di tangan duluan dengan menyusun Set & Run!",
  tags:['Run A-2-3 Saja','Bonus Rummy 2×','Target 100'],
  sections:[{h:"Persiapan", items:["**Dek:** 1 dek remi standar (52 kartu, tanpa Joker). Kalau main 5–6 orang, gabungkan 2 dek.",
      {"t": "**Bagi Kartu:**", "sub": ["Main 2 orang: Masing-masing dapat 10 kartu.", "Main 3–4 orang: Masing-masing dapat 7 kartu.", "Main 5–6 orang: Masing-masing dapat 6 kartu."]},
      "**Meja Tengah:** Sisa kartu ditaruh tertutup (Stock), buka 1 kartu teratas di sebelahnya (Discard)."]},
    {h:"Kombinasi yang Sah (Minimal 3 Kartu)", items:["**Set (Kembar):** 3–4 kartu dengan angka yang sama, kembang bebas (contoh: 7♠ 7♥ 7♦).",
      "**Run (Seri):** 3+ kartu berurutan dengan kembang yang sama (contoh: 4♣ 5♣ 6♣). Catatan: Kartu As (A) hanya dipakai untuk urutan rendah A-2-3 (tidak bisa Q-K-A)."]},
    {h:"Alur Giliran (Searah Jarum Jam)", items:["**1. Ambil 1 Kartu:** Ambil 1 kartu teratas dari tumpukan tertutup (Stock) ATAU 1 kartu teratas dari tumpukan buang (Discard). (Di Rummy Klasik hanya boleh ambil 1 kartu teratas saja, tidak bisa serok banyak!).",
      {"t": "**2. Turunkan Susunan (Meld) & Tempel (Laying Off):**", "sub": ["Kalau sudah punya Set atau Run di tangan, boleh langsung diturunkan terbuka di tengah meja (atau boleh disimpan dulu di tangan untuk strategi \"Rummy\" sekaligus!).", "Boleh menempelkan kartu ke susunan milik sendiri maupun milik lawan yang sudah terbuka di meja (contoh: di meja ada 4♣ 5♣ 6♣, kamu boleh tempel 7♣)."]},
      "**3. Buang 1 Kartu (Discard):** Akhiri giliran dengan membuang 1 kartu ke tumpukan buang (kecuali kartumu langsung habis)."]},
    {h:"Cara Menang & Hitung Poin", items:[{"t": "**Menang Ronde:** Pemain pertama yang berhasil menghabiskan seluruh kartu di tangannya langsung menang ronde!", "sub": ["**Bonus \"Rummy\":** Kalau kamu berhasil menurunkan SEMUA kartumu sekaligus dalam 1 giliran (tanpa pernah menurunkan kartu di giliran-giliran sebelumnya), poin kemenanganmu dikali 2x lipat!"]},
      {"t": "**Hitung Poin Pemenang (Dari Sisa Kartu di Tangan Lawan):**", "sub": ["K, Q, J: 10 poin per kartu", "Angka 2–10: Sesuai angka kartu", "As (A): 1 poin per kartu"]},
      "**Juara Utama:** Main beberapa ronde sampai ada yang total skornya tembus 100 poin (atau target bebas sesuai kesepakatan)! 🏆"]}]
},
{
  id:'mau-mau', emoji:'⚡', title:'Mau-Mau (Aturan Resmi)', sub:'1 kartu per giliran, 7 = +2, pantangan J, teriak "MAU!"', cat:'Party',
  players:'2–7 pemain', sup:[2,3,4,5,6,7], decks:'1–2 dek', time:'10–15 mnt', level:'Mudah',
  goal:"Habiskan semua kartu di tangan duluan!",
  tags:['7 = +2 Tumpuk','Pantangan J','Teriak MAU!'],
  sections:[{h:"Persiapan", items:["**Dek:** 1 dek remi standar (tanpa Joker). Kalau main >5 orang, gabungkan 2 dek.",
      "**Bagi Kartu:** Masing-masing dapat 5 kartu tertutup (kalau main berdua dapat 7 kartu).",
      "**Meja:** Sisa kartu taruh tertutup di tengah (Stock), buka 1 kartu teratas di sebelahnya (Discard)."]},
    {h:"Cara Main (1 Kartu per Giliran)", items:["Saat giliranmu, keluarkan hanya 1 lembar kartu yang angkanya sama ATAU kembangnya sama (♠, ♥, ♦, ♣) dengan kartu teratas di meja (tidak boleh membuang beberapa kartu sekaligus meski angka/kembangnya sama).",
      "Kalau tidak punya kartu yang cocok, wajib ambil 1 kartu dari tumpukan tertutup. Kalau kartu yang baru diambil cocok, boleh langsung dikeluarkan."]},
    {h:"Efek Kartu Spesial", items:["**7 (Serangan +2):** Pemain berikutnya wajib ambil 2 kartu & kehilangan giliran. (Bisa dibalas/ditumpuk di giliran berikutnya pakai kartu 7 lagi jadi +4, +6, dst. ke pemain selanjutnya).",
      "**As / A (Skip):** Pemain berikutnya dilewati (skip 1 giliran).",
      "**Queen / Q (Reverse):** Putar balik arah giliran permainan.",
      {"t": "**Jack / J (Wild Card / Bebas Ganti Kembang):**", "sub": ["Boleh turun kapan saja di atas kartu apa pun, KECUALI saat sedang terkena serangan kartu 7 (+2) (tidak bisa dipakai menangkis +2).", "Bebas pilih kembang baru yang wajib diikuti pemain berikutnya.", "**Pantangan J (1):** Tidak boleh ditumpuk langsung pakai J lagi (pemain berikutnya wajib cari kartu kembang yang diminta selain J, atau ambil kartu).", "**Pantangan J (2):** Tidak boleh jadi kartu penutup kemenangan: Jika kartu terakhir di tanganmu adalah J, kamu boleh membuangnya dan tetap bebas ganti kembang, TAPI kamu belum menang dan wajib menarik 1 kartu lagi dari tumpukan!"]}]},
    {h:"Aturan Emas & Pemenang", items:["**Sisa 1 Kartu:** Wajib teriak \"MAU!\" sebelum giliran selesai. Ketahuan lupa sama lawan = hukuman ambil 2 kartu!",
      "**Menang:** Yang kartunya habis duluan (selain ditutup pakai kartu J) teriak \"MAU-MAU!\" dan langsung menang! 🏆"]}]
},
{
  id:'president-daifugo', emoji:'👑', title:'President / Daifugo / Adu Kasta', sub:'Naik kasta, malak kartu & kudeta revolusi', cat:'Strategi',
  players:'3–8 pemain', sup:[3,4,5,6,7,8], decks:'1–2 dek', time:'20–30 mnt', level:'Sedang',
  goal:"Habiskan semua kartu di tangan duluan biar jadi Presiden & berhak \"malak\" kartu terbaik dari pemain yang kalah!",
  tags:['Malak Kartu','5 Kasta','Revolusi!'],
  sections:[{h:"Persiapan & Urutan Kartu", items:[{"t": "**Dek Kartu:**", "sub": ["Main 3–6 orang: Gunakan 1 dek remi standar (52 kartu, tanpa Joker).", "Main 7–8 orang: Gabungkan 2 dek remi standar (104 kartu)."]},
      "**Bagi Kartu:** Kocok kartu dan bagikan HABIS seluruh kartu secara merata ke semua pemain (tidak ada tumpukan sisa di tengah meja; selisih 1 kartu pada beberapa pemain tidak masalah).",
      "**Urutan Nilai Angka (Lemah → Kuat):** 3 < 4 < 5 < 6 < 7 < 8 < 9 < 10 < J < Q < K < A < 2 (Angka 3 paling lemah, sedangkan angka 2 adalah kartu terkuat!)",
      "**Kembang Tidak Berpengaruh:** Lambang kartu (♠, ♥, ♦, ♣) tidak diadu—hanya angkanya saja yang dihitung."]},
    {h:"Kombinasi yang Sah & Cara Main", items:[{"t": "**Kombinasi Sah (Hanya Kartu Kembar / Satuan — Tidak Ada Seri/Flush):**", "sub": ["1. **Satuan (Single):** 1 lembar kartu (contoh: 5 ditimpa 8 atau K).", "2. **Pair (Kembar 2):** 2 lembar kartu angka sama (contoh: 66 ditimpa 99).", "3. **Tris (Kembar 3):** 3 lembar kartu angka sama (contoh: 777 ditimpa JJJ).", "4. **Four of a Kind (Kembar 4):** 4 lembar kartu angka sama (contoh: 8888)."]},
      {"t": "**Penentu Jalan Duluan:**", "sub": ["**Ronde 1:** Pemegang 3 Sekop (3♠) (atau 3 Keriting / 3♣) jalan duluan dan wajib menyertakan kartu 3 tersebut di langkah pertama (boleh satuan, pair, tris, atau 4 kembar).", "**Ronde 2 dan seterusnya:** PRESIDENT (juara ronde sebelumnya) selalu berhak jalan duluan dengan kartu bebas apa saja!"]},
      {"t": "**Alur Menimpa (Searah Jarum Jam):**", "sub": ["Pemain berikutnya wajib mengeluarkan jumlah lembar kembar yang sama persis dengan nilai angka yang lebih tinggi dari kartu teratas di meja.", "Kalau tidak punya kartu lebih tinggi atau sengaja menyimpan kartu, ucapkan \"PASS\" (tetap boleh ikut jalan lagi di giliran berikutnya selama putaran belum tutup).", "**Menang Putaran (Clear):** Jika semua lawan berturut-turut bilang \"Pass\" (atau ada yang mengeluarkan kartu tertinggi yaitu angka 2 sesuai jumlah lembarnya), tumpukan di tengah meja ditutup/disingkirkan, dan pemain terakhir yang turun bebas membuka kombinasi baru apa saja!"]}]},
    {h:"Pembagian Kasta & Ritual \"Malak Kartu\"", items:["Begitu kartumu habis, kamu keluar dari ronde dan mendapat gelar kasta sesuai urutan selesainya:",
      {"t": "**Main ≥5 Orang:**", "sub": ["1. Juara 1: PRESIDENT 👑", "2. Juara 2: VICE PRESIDENT 🎖️", "3. Tengah-tengah: CITIZEN (Rakyat Biasa) 🧑", "4. Kedua Terakhir: VICE SCUM 🧹", "5. Paling Terakhir: SCUM (Rakyat Jelata) 💩"]},
      "**Main 4 Orang:** President (1), Vice President (2), Vice Scum (3), Scum (4).",
      "**Main 3 Orang:** President (1), Citizen (2), Scum (3).",
      {"t": "**Aturan Wajib Sebelum Ronde Baru Dimulai:**", "sub": ["**1. Tugas Si Scum:** Si Scum wajib mengumpulkan, mengocok, dan membagikan kartu untuk ronde berikutnya.", "**2. Ritual Tukar Kartu (\"Malak Kartu\"):** Setelah kartu ronde baru dibagikan:", "**Scum ↔ President:** Si Scum wajib menyerahkan 2 kartu terbaik di tangannya (1 kartu jika main 3 orang) kepada President, dan President membalas memberikan 2 kartu sampah miliknya kepada Scum!", "**Vice Scum ↔ Vice President (jika main ≥4 orang):** Si Vice Scum wajib menyerahkan 1 kartu terbaiknya kepada Vice President, dan Vice President membalas memberikan 1 kartu sampahnya!", "**Citizen:** Tidak perlu tukar kartu dengan siapa pun."]}]},
    {h:"Aturan Tambahan Opsional: \"Revolusi!\" 🔥", items:["Jika di tengah permainan ada pemain yang berhasil mengeluarkan 4 kartu kembar sekaligus (Four of a Kind) (dalam permainan 1 dek), ia berhak meneriakkan \"REVOLUSI!\".",
      "Efeknya: Urutan kekuatan kartu langsung terbalik 180 derajat sampai ronde tersebut berakhir—angka 3 menjadi kartu terkuat dan angka 2 menjadi kartu terlemah! 😂"]}]
},
{
  id:'spoons-rebutan', emoji:'🥄', title:'Spoons / Rebutan Benda', sub:'Estafet cepat 4 kembar, benda = pemain − 1', cat:'Party',
  players:'3–10 pemain', sup:[3,4,5,6,7,8,9,10], decks:'1–2 dek', time:'10–15 mnt', level:'Mudah',
  goal:"Kumpulkan 4 kartu kembar & jangan jadi orang terakhir yang tidak kebagian benda di tengah meja!",
  tags:['Estafet Tanpa Jeda','Benda = Pemain − 1','S-P-O-O-N-S'],
  sections:[{h:"Persiapan", items:["**Siapkan Benda:** Taruh benda aman (sendok plastik, korek api, spidol, dll.) di tengah meja sebanyak JUMLAH PEMAIN DIKURANGI 1 (contoh: main 5 orang = taruh 4 benda).",
      "**Dek Kartu:** 1 dek remi standar (52 kartu, tanpa Joker). (Jika main 9–13 orang, gabungkan 2 dek).",
      "**Bagi Kartu:** Tentukan Pemain 1 lewat suit/cabut kartu tertinggi. Pemain 1 mengocok kartu, membagikan 4 kartu tertutup ke tiap pemain, dan menaruh sisa kartu tertutup di sebelahnya sebagai tumpukan ambil (Stock)."]},
    {h:"Cara Main (Estafet Cepat Tanpa Jeda)", items:["**Target:** Kumpulkan 4 kartu angka yang sama persis (contoh: 7♠ 7♥ 7♦ 7♣).",
      {"t": "**Alur Operan:**", "sub": ["1. Pemain 1 ambil 1 kartu dari Stock, pilih 1 kartu buangan, lalu oper secara tertutup ke pemain di sebelahnya (searah jarum jam / ke kiri). (Pemain 1 baru boleh menarik kartu dari Stock lagi setelah operan sebelumnya diambil pemain berikutnya).", "2. Pemain berikutnya mengambil kartu operan tersebut, memilih 1 kartu buangan, lalu mengopernya lagi ke pemain berikutnya—terus mengalir cepat tanpa jeda!", "3. Pemain Terakhir membuang kartu tidak terpakainya ke tumpukan buang (Discard)."]},
      "**Jika Stock Habis:** Tumpukan Discard langsung dikocok ulang dan ditaruh kembali di sebelah Pemain 1 sebagai Stock baru."]},
    {h:"Rebutan Benda & Pembuktian ⚡", items:["**Memicu Rebutan:** Begitu ada 1 orang berhasil mengumpulkan 4 kartu kembar, ia berhak mengambil 1 benda di tengah meja (boleh disambar langsung ATAU diambil diam-diam sambil tetap berakting main agar lawan telat sadar!).",
      "**Ikut Rebutan:** Begitu 1 benda pertama sudah diambil, SEMUA PEMAIN langsung boleh rebutan mengambil sisa benda di tengah meja (walaupun kartunya belum kembar 4!).",
      {"t": "**Wajib Buka Bukti:** Setelah semua benda habis, orang pertama yang mengambil benda wajib membuka 4 kartu kembarnya sebagai bukti:", "sub": ["Jika sah (4 kembar): Pemain terakhir yang tidak kebagian benda dinyatakan KALAH ronde!", "Jika bohong / salah sambar (belum 4 kembar): Pelaku yang salah ambil duluan langsung dinyatakan KALAH (dan yang tidak kebagian benda selamat)."]}]},
    {h:"Sistem Penentuan Pemenang & Ronde Berikutnya", items:["**Pergantian Posisi:** Di ronde berikutnya, posisi Pemain 1 (penarik Stock) bergeser 1 kursi searah jarum jam agar semua pemain kebagian posisi secara adil.",
      {"t": "**Format Tamat Permainan (Pilih Salah Satu):**", "sub": ["**Sistem Eliminasi:** Yang kalah ronde langsung gugur keluar game, kurangi 1 benda di meja, lalu main terus sampai tersisa 1 pemenang terakhir! 🏆", "**Sistem Huruf Hukuman (\"S-P-O-O-N-S\"):** Semua tetap ikut main, tapi tiap kali kalah mendapat 1 huruf dari kata S - P - O - O - N - S. Yang hurufnya lengkap duluan dinyatakan kalah total! 😂"]}]}]
},
{
  id:'kemps-kent', emoji:'🕵️', title:'Kemps / Kent / Kode Rahasia', sub:'Tim 2v2 berhadapan: tukar serentak & counter-kemps', cat:'Tim',
  players:'4, 6, atau 8 (tim)', sup:[4,6,8], decks:'1 dek', time:'10–20 mnt', level:'Sedang',
  goal:"Kumpulin 4 kartu kembar & kasih kode rahasia ke rekan setimmu biar dia teriak \"KEMPS!\" tanpa ketahuan lawan!",
  tags:['Tim 2v2','Kemps +1 / Double +2','Counter ±1'],
  sections:[{h:"Persiapan", items:["**Bentuk Tim:** Bagi menjadi tim berpasangan 2 orang (4 orang = 2 tim; 6 orang = 3 tim; 8 orang = 4 tim). Rekan setim wajib duduk saling berhadapan (berseberangan).",
      "**Sepakati Kode Rahasia:** Sebelum mulai, tiap tim berdiskusi sebentar (1 menit) buat menentukan kode rahasia mereka (contoh: kedip mata kiri, pegang kuping, gigit bibir, taruh tangan di dagu, dll. — dilarang kode suara/ucapan!).",
      "**Bagi Kartu:** Gunakan 1 dek remi standar (52 kartu, tanpa Joker). Bagikan masing-masing 4 kartu tertutup ke setiap pemain, lalu buka 4 kartu terbuka di tengah meja. Sisa kartu taruh tertutup di pinggir meja (Stock)."]},
    {h:"Cara Main (Bebas Tukar Serentak — Tanpa Giliran!)", items:["Begitu aba-aba \"Mulai!\", semua pemain secara bersamaan bebas menukar 1 kartu dari tangannya dengan 1 kartu terbuka di tengah meja (kapan pun mau, nggak perlu nunggu giliran!).",
      "**Aturan Tangan:** Jumlah kartu di tanganmu harus selalu 4 lembar (taruh dulu 1 kartu buangan ke tengah meja, baru ambil 1 kartu yang kamu inginkan dari tengah).",
      "**Kalau Kartu di Tengah Macet (Nggak Ada yang Mau Tukar):** Semua sepakat membuang 4 kartu terbuka di tengah meja ke tumpukan sampah (Discard), lalu buka 4 kartu baru dari Stock!"]},
    {h:"Kasih Kode & Teriak \"KEMPS!\" (+1 Poin) 🎯", items:["Begitu kamu berhasil mengumpulkan 4 kartu angka kembar (contoh: Q♠ Q♥ Q♦ Q♣), kamu DILARANG TERIAK SENDIRI!",
      "Kamu harus mengirim kode rahasia ke rekan setimmu di seberang meja secara halus biar nggak ketahuan lawan!",
      "Begitu rekan setimmu menangkap kodemu, dialah yang berteriak \"KEMPS!\"—lalu kamu buka 4 kartu kembar itu sebagai bukti dan tim kalian dapat +1 Poin!",
      "(Catatan: Jika kamu dan rekan setimmu kebetulan sama-sama dapat 4 kartu kembar bersamaan, rekanmu teriak \"DOUBLE KEMPS!\" untuk dapat +2 Poin sekaligus!)"]},
    {h:"Potong Kode Lawan — Teriak \"COUNTER-KEMPS!\" (+1 Poin Curi) 🚨", items:["Kalau kamu curiga salah satu lawan sudah punya 4 kartu kembar dan lagi ngasih kode ke pasangannya, kamu boleh langsung menyela dengan berteriak \"COUNTER-KEMPS!\" sambil menunjuk pemain lawan tersebut!",
      {"t": "**Wajib Freeze & Buka Bukti:** Begitu \"Counter-Kemps!\" diteriakkan, semua tangan wajib berhenti bergerak dan pemain yang ditunjuk WAJIB langsung membuka ke-4 kartunya di meja (dilarang menukar kartu lagi — kalau ketahuan buru-buru nukar, poin otomatis milik penuduh!).", "sub": ["Jika tebakanmu BENAR (lawan yang ditunjuk memang pegang 4 kartu kembar): Timmu langsung mencuri +1 Poin!", "Jika tebakanmu SALAH (lawan belum pegang 4 kartu kembar): Timmu kena penalti -1 Poin! (Boleh banget pura-pura ngasih kode palsu buat mancing lawan salah teriak!) 😂"]}]},
    {h:"Pemenang", items:["Setelah 1 ronde selesai, tiap tim boleh mengganti kode rahasianya kalau sudah ketahuan lawan.",
      "Tim pertama yang berhasil mengumpulkan 5 Poin (atau target bebas sesuai kesepakatan) adalah PEMENANGNYA! 🏆"]}]
}
];


/* ============================================================
   CONTOH KARTU  (format baris: [kartu, keterangan, 1=sah | 0=salah | kosong=info])
   token: 7♠ 10♥ A♦  ·  ?? = tertutup  ·  | = pemisah  ·  teks lain = operator
============================================================ */
const SEQ = 'A♠ 2♠ 3♠ 4♠ 5♠ 6♠ 7♠ 8♠ 9♠ 10♠ J♠ Q♠ K♠';
const EX = {
'rummy-500': [
  {t:'Set (kembar)', rows:[['7♠ 7♥ 7♦','Sah: 3 kartu angka sama',1],['9♠ 9♥ 9♦ 9♣','Sah: 4 kembar',1],['7♠ 7♥','Belum sah: minimal 3 kartu',0],['7♠ 7♥ 8♦','Bukan set: angka berbeda',0]]},
  {t:'Run (seri)', rows:[['4♣ 5♣ 6♣','Sah: berurutan, kembang sama',1],['A♥ 2♥ 3♥','Sah: As rendah (As = 1 poin)',1],['Q♠ K♠ A♠','Sah: As tinggi (As = 15 poin)',1],['K♦ A♦ 2♦','Tidak sah: tidak boleh memutar',0],['4♣ 5♥ 6♣','Tidak sah: kembang beda',0]]},
  {t:'Serok tumpukan buang', rows:[['3♠ 9♥ K♦ 5♣','Jejeran buangan (kiri = paling lama)'],['9♥ K♦ 5♣','Serok 9♥ → ketiga kartu ini masuk ke tanganmu'],['9♥ 9♠ 9♦','9♥ wajib langsung diturunkan, mis. Set bersama 9♠ 9♦ di tangan',1]]},
  {t:'Hitung skor ronde', rows:[['7♠ 7♥ 7♦','Turun di meja: 7+7+7 = 21 poin'],['K♣ 4♦','Sisa di tangan: 10+4 = 14 poin'],['','Skor ronde = 21 − 14 = +7']]}
],
'shithead-palace': [
  {t:'Susunan 3 lapis (per pemain)', rows:[['?? ?? ??','3 kartu tertutup — dilarang diintip'],['K♠ 2♦ 10♥','3 kartu terbuka — tips: taruh kartu sakti di sini'],['4♣ 9♥ J♠','3 kartu di tangan']]},
  {t:'Kartu teratas di meja: 8♦', rows:[['8♠','Boleh: angka sama',1],['8♠ 8♥','Boleh: beberapa kembar sekaligus',1],['J♣','Boleh: lebih tinggi',1],['5♣','Tidak boleh: lebih kecil (kecuali 2 / 10)',0]]},
  {t:'Kartu sakti', rows:[['K♠ 2♦','2 = Reset: nilai tumpukan jadi 2, pemain berikutnya bebas'],['9♥ 10♠','10 = Bakar: tumpukan keluar game, kamu jalan lagi'],['7♠ 7♥ 7♦ 7♣','4 kembar beruntun = tumpukan terbakar, penaruh ke-4 jalan lagi']]}
],
'cheat-bohong': [
  {t:'Urutan hitungan berputar (bukan adu besar)', rows:[[SEQ,'Giliran 1 = As, giliran 2 = 2, … lalu balik ke As']]},
  {t:'Giliranmu: angka 7, taruh 2 kartu tertutup', rows:[['?? ??','Yang lain hanya melihat kartu tertutup'],['7♣ 7♦','Dibuka: jujur → si penuduh angkat seluruh tumpukan',1],['7♣ 9♠','Dibuka: ada yang beda → si pembohong angkat seluruh tumpukan',0]]}
],
'hearts-hati': [
  {t:'Nilai poin kartu', rows:[['A♥ 7♥ 2♥','Setiap Hati = 1 poin'],['Q♠','Si Janda Sekop = 13 poin'],['K♠ A♠ 10♣ 3♦','Kartu lain = 0 poin']]},
  {t:'Kartu pembuka trik: 5♦. Tanganmu: 9♦ 3♦ K♣ Q♠', rows:[['9♦','Boleh: ikut jenis ♦',1],['3♦','Boleh: ikut jenis ♦',1],['K♣','Tidak boleh: masih punya ♦ jadi wajib ikut',0],['Q♠','Tidak boleh: masih punya ♦',0]]},
  {t:'Kartu pembuka: 5♦. Kamu TIDAK punya ♦. Tangan: Q♠ A♥ 8♣', rows:[['Q♠','Boleh: buang bebas, 13 poin buat pemenang trik!',1],['A♥','Boleh: buang Hati',1],['8♣','Boleh: buang bebas',1]]},
  {t:'Membuka trik (Hati belum pecah)', rows:[['7♣','Boleh: bukan Hati',1],['4♥','Tidak boleh: Hati belum pecah (kecuali tanganmu hanya Hati)',0]]}
],
'capsa-banting': [
  {t:'Urutan kekuatan', rows:[['3♠ 4♠ 5♠ 6♠ 7♠ 8♠ 9♠ 10♠ J♠ Q♠ K♠ A♠ 2♠','Angka: lemah → kuat (2 tertinggi)'],['3♦ 3♣ 3♥ 3♠','Kembang: ♦ < ♣ < ♥ < ♠ (lemah → kuat)']]},
  {t:'Kombinasi 1–3 kartu', rows:[['9♥','Satuan'],['J♠ J♦','Pair'],['5♣ 5♦ 5♠','Tris']]},
  {t:'Kombinasi 5 kartu (lemah → kuat)', rows:[['6♣ 7♦ 8♠ 9♥ 10♣','1. Straight: berurutan, kembang campur'],['2♥ 5♥ 8♥ J♥ K♥','2. Flush: kembang sama semua'],['8♠ 8♥ 8♦ K♣ K♠','3. Full House: tris + pair'],['9♠ 9♥ 9♦ 9♣ 4♠','4. Four of a Kind: 4 kembar + 1 kartu bebas'],['5♠ 6♠ 7♠ 8♠ 9♠','5. Straight Flush: terkuat']]},
  {t:'Batas Straight', rows:[['A♠ 2♦ 3♣ 4♥ 5♠','Straight terendah',1],['10♦ J♣ Q♥ K♠ A♦','Straight tertinggi',1],['J♣ Q♥ K♠ A♦ 2♠','Tidak sah: tidak bisa lewat As ke 2',0]]}
],
'rummy-klasik': [
  {t:'Set & Run', rows:[['7♠ 7♥ 7♦','Set sah',1],['4♣ 5♣ 6♣','Run sah',1],['A♥ 2♥ 3♥','Run sah: As hanya rendah',1],['Q♠ K♠ A♠','Tidak sah di Rummy Klasik',0]]},
  {t:'Tempel (laying off)', rows:[['4♣ 5♣ 6♣','Susunan di meja'],['4♣ 5♣ 6♣ 7♣','Kamu tempel 7♣ dari tanganmu',1]]},
  {t:'Bonus Rummy ×2 (7 kartu turun sekaligus)', rows:[['7♠ 7♥ 7♦ | 4♣ 5♣ 6♣ 7♣','Seluruh tangan jadi Set + Run dalam 1 giliran, tanpa pernah turun sebelumnya → poin ×2',1]]}
],
'mau-mau': [
  {t:'Kartu teratas di meja: 8♥', rows:[['8♠','Boleh: angka sama',1],['K♥','Boleh: kembang sama',1],['5♣','Tidak boleh → ambil 1 dari Stock',0]]},
  {t:'Kartu spesial', rows:[['7♦','Serangan +2: pemain berikutnya ambil 2 & kehilangan giliran'],['A♣','Skip: pemain berikutnya dilewati'],['Q♠','Reverse: arah giliran berbalik'],['J♥','Wild: bebas pilih kembang baru (tidak boleh saat terkena 7)']]},
  {t:'Tumpuk serangan 7', rows:[['7♥ 7♠ 7♦','+2 → +4 → +6: pemain terakhir yang terkena mengambil 6 kartu']]}
],
'president-daifugo': [
  {t:'Urutan kekuatan', rows:[['3♠ 4♠ 5♠ 6♠ 7♠ 8♠ 9♠ 10♠ J♠ Q♠ K♠ A♠ 2♠','Lemah → kuat (3 terlemah, 2 terkuat). Kembang tidak diadu.']]},
  {t:'Menimpa harus jumlah lembar sama', rows:[['6♠ 6♦','Pair di meja'],['9♥ 9♣','Sah: pair lebih tinggi',1],['K♠','Tidak sah: jumlah lembar harus sama',0]]},
  {t:'Ritual malak kartu', rows:[['2♠ A♦','Scum menyerahkan 2 kartu terbaik ke President'],['3♣ 4♦','President membalas 2 kartu sampah ke Scum']]},
  {t:'Revolusi (opsional)', rows:[['9♠ 9♥ 9♦ 9♣','4 kembar sekaligus → "REVOLUSI!": 3 jadi terkuat, 2 jadi terlemah']]}
],
'spoons-rebutan': [
  {t:'Target: 4 kartu kembar', rows:[['7♠ 7♥ 7♦ 7♣','Siap rebut benda!',1]]},
  {t:'Estafet', rows:[['7♠ 7♥ 7♦ 9♣','Tanganmu butuh 1 kartu 7: kartu 9♣ yang dioper'],['??','Operan selalu tertutup ke pemain di kirimu']]}
],
'kemps-kent': [
  {t:'Tukar serentak', rows:[['Q♠ Q♥ Q♦ 5♣','Tanganmu (selalu 4 kartu)'],['Q♣ 2♦ 8♠ K♥','4 kartu terbuka di tengah meja'],['Q♠ Q♥ Q♦ Q♣','Tukar 5♣ dengan Q♣ → 4 kembar! Beri kode ke rekan',1]]},
  {t:'Poin', rows:[['Q♠ Q♥ Q♦ Q♣','Rekan teriak "KEMPS!" = +1'],['Q♠ Q♥ Q♦ Q♣ | 9♠ 9♥ 9♦ 9♣','Kalian berdua punya 4 kembar = "DOUBLE KEMPS!" +2']]}
]
};
/* ============================================================
   CONTOH JALANNYA RONDE  (langkah: [siapa, kartu, penjelasan, efek])
============================================================ */
const WALK = {
'rummy-500': {
  intro: 'Bertiga: **Ani, Budi, Citra**, masing-masing 7 kartu. Kartu buangan dijejer terbuka melebar, kartu paling lama di kiri. Kartu pembuka di Discard: 9♥. Ani jalan duluan.',
  steps: [
    ['Ani', '7♥', 'Mengambil 1 kartu teratas dari Stock. Di tangannya sudah ada 7♠ dan 7♦, jadi ia punya Set.', 'Tangan Ani: 7♠ 7♦ 7♥ + 4 kartu lain'],
    ['Ani', '7♠ 7♥ 7♦', 'Menurunkan Set di areanya sendiri. Nilainya 7+7+7 = 21 poin.', 'Turun Ani: 21'],
    ['Ani', 'K♣', 'Membuang 1 kartu ke ujung jejeran buangan.', 'Discard: 9♥ K♣'],
    ['Budi', '9♥ K♣', 'Ia **serok Discard**: mengambil 9♥, dan K♣ di atasnya ikut terambil. Kartu 9♥ wajib langsung diturunkan.', 'Discard kosong. Tangan Budi bertambah 2 kartu'],
    ['Budi', '9♥ 9♠ 9♦', 'Ia menurunkan Set 9 bersama 9♠ dan 9♦ dari tangannya. Nilainya 27 poin.', 'Turun Budi: 27'],
    ['Budi', '7♣', 'Ia menempel 7♣ ke Set 7 milik Ani. Boleh menempel ke susunan lawan, tapi kartu tempelan ditaruh di area Budi dan masuk poinnya.', 'Turun Budi: 27 + 7 = 34'],
    ['Budi', 'Q♦', 'Membuang 1 kartu.', 'Discard: Q♦'],
    ['Citra', 'Q♠ K♠ A♠', 'Beberapa giliran kemudian, Citra menurunkan kartu terakhirnya sebagai Run Q-K-A (As tinggi = 15 poin). Kartunya habis, **ronde berhenti**.', 'Turun Citra: 10+10+15 = 35, sisa 0'],
    ['Hitung skor ronde', 'K♦ 4♣ | 5♥', 'Misalnya sisa di tangan Ani: K♦ 4♣ (14 poin), sisa Budi: 5♥ (5 poin).', 'Papan skor, Turun / Sisa: Ani 21 / 14 = +7, Budi 34 / 5 = +29, Citra 35 / 0 = +35']
  ]
},
'hearts-hati': {
  intro: 'Berempat: **Ani, Budi, Citra, Dedi**. Ronde 1: oper 3 kartu ke kiri. Ani memegang 2♣, jadi ia membuka trik pertama.',
  steps: [
    ['Semua', '', 'Tiap pemain memilih 3 kartu terburuk (mis. Ani mengoper Q♠, K♠, A♥) dan semuanya dioper serentak ke kiri.', 'Tiap pemain sekarang punya 13 kartu lagi'],
    ['Ani', '2♣', 'Pemegang 2♣ wajib membuka trik pertama.', 'Jenis pembuka: ♣'],
    ['Budi', '9♣', 'Punya ♣, jadi wajib ikut ♣.', ''],
    ['Citra', '5♦', 'Tidak punya ♣ jadi boleh buang bebas, tapi di trik pertama dilarang buang Hati atau Q♠. Ia buang 5♦.', ''],
    ['Dedi', 'K♣', 'Ikut ♣ dengan kartu tertinggi.', 'Dedi menang trik (K♣ tertinggi di ♣), 0 poin. Dedi membuka trik berikutnya'],
    ['Dedi', '7♦', 'Membuka dengan 7♦.', ''],
    ['Ani', 'Q♠', 'Tidak punya ♦, jadi Ani membuang Q♠ ke lawan!', 'Trik ini bernilai 13 poin untuk siapa pun yang menang'],
    ['Budi', '3♦', 'Ikut ♦ rendah, aman.', ''],
    ['Citra', 'J♦', 'Ikut ♦ dan menang trik, tapi mengambil Q♠.', 'Citra +13 poin. Papan skor: isi poin tiap pemain di akhir ronde (total 26)']
  ]
},
'cheat-bohong': {
  intro: 'Bertiga: **Ani, Budi, Citra**. Kartu dibagi habis. Ani memegang A♠, jadi ia jalan duluan. Hitungan berputar: As, 2, 3, … K, lalu kembali ke As.',
  steps: [
    ['Ani', '?? ??', 'Menyebut "Dua As" dan menaruh 2 kartu tertutup. Ia memang memegang A♠ dan A♥, jadi jujur.', 'Tengah: 2 kartu tertutup. Giliran berikutnya: angka 2'],
    ['Budi', '??', 'Giliran angka 2, tapi Budi tidak punya 2. Ia wajib menaruh minimal 1 kartu, jadi ia menaruh 1 kartu tertutup sambil bilang "Satu 2". Aslinya 9♦.', 'Tengah: 3 kartu tertutup'],
    ['Citra', '9♦', 'Curiga lalu berteriak **"BOHONG!"** sebelum pemain berikutnya menaruh kartu. Hanya taruhan terakhir (kartu Budi) yang dibuka. Ternyata 9♦, bukan 2.', 'Budi bohong, jadi ia angkat seluruh tumpukan (3 kartu). Papan skor: tekan **+1 Kena angkat** untuk Budi'],
    ['Citra', '??', 'Hitungan lanjut ke angka 3 di meja kosong. Citra menaruh 1 kartu tertutup, "Satu 3". Ia jujur.', 'Tengah: 1 kartu'],
    ['Ani', '?? ??', 'Giliran angka 4. Ia menaruh 2 kartu tertutup dan bilang "Dua 4".', 'Tengah: 3 kartu'],
    ['Budi', '4♦ 4♣', 'Budi menuduh **"BOHONG!"**. Kartu Ani dibuka: 4♦ 4♣, ternyata jujur.', 'Penuduh yang salah angkat seluruh tumpukan (3 kartu). Papan skor: tekan **+1 Kena angkat** untuk Budi'],
    ['Citra', '??', 'Beberapa giliran kemudian, Citra menaruh kartu terakhirnya sambil bilang "Satu Q". Aslinya 5♠, bukan Q, tapi tak ada yang berani menuduh.', 'Kartu terakhir lolos, Citra **menang mutlak** meski bohong. Papan skor: tekan **+1 Menang** untuk Citra']
  ]
},
'capsa-banting': {
  intro: 'Empat pemain: **Ani, Budi, Citra, Dedi**, masing-masing 13 kartu. Ani memegang 3♦, jadi ia membuka dan wajib menyertakan 3♦. Urutan angka: 3 terlemah sampai 2 terkuat. Urutan kembang: ♦ < ♣ < ♥ < ♠.',
  steps: [
    ['Ani', '3♦ 3♣', 'Membuka dengan pair 3 yang menyertakan 3♦.', 'Meja: pair 3. Semua lawan harus menaruh pair'],
    ['Budi', '5♦ 5♠', 'Pair 5 lebih tinggi dari pair 3. Sah.', 'Meja: pair 5 (kembang tertinggi ♠)'],
    ['Citra', '5♥ 5♣', 'Pair 5 juga, tapi kembang tertingginya ♥, lebih lemah dari ♠ milik Budi. Tidak sah, jadi ia berkata **"PASS"**.', 'Giliran pindah ke Dedi'],
    ['Dedi', 'J♦ J♣', 'Pair J lebih tinggi dari pair 5.', 'Meja: pair J'],
    ['Ani', 'Q♥ Q♠', 'Pair Q mengalahkan pair J.', 'Meja: pair Q'],
    ['Budi, Citra, Dedi', '', 'Ketiganya pass berturut-turut.', 'Ani **menang putaran** dan boleh membuka kombinasi baru apa saja'],
    ['Ani', '6♣ 7♦ 8♠ 9♥ 10♣', 'Membuka dengan Straight (5 kartu berurutan, kembang campur). Lawan harus menaruh 5 kartu juga.', 'Meja: Straight sampai 10'],
    ['Budi', '2♥ 5♥ 8♥ J♥ K♥', 'Flush (kembang sama semua) lebih kuat dari Straight.', 'Meja: Flush'],
    ['Akhir ronde', '', 'Beberapa giliran kemudian, Ani menghabiskan 13 kartunya lebih dulu. Sisa kartu: Budi 4 (×1 = 4), Citra 9 (×2 = 18), Dedi 13 (×4 = 52).', 'Papan skor, isi sisa kartu: Ani 0, Budi 4, Citra 9, Dedi 13. Penalti terendah unggul']
  ]
},
'rummy-klasik': {
  intro: 'Bertiga: **Ani, Budi, Citra**, masing-masing 7 kartu. Kartu pembuka di Discard: 5♣. Ingat: di Rummy Klasik, As hanya boleh dipakai di urutan A-2-3.',
  steps: [
    ['Ani', '5♣', 'Mengambil kartu teratas Discard (hanya 1 lembar, tidak bisa serok banyak). Di tangannya sudah ada 4♣ dan 6♣.', 'Tangan Ani: 4♣ 5♣ 6♣ + 4 kartu lain'],
    ['Ani', '4♣ 5♣ 6♣', 'Menurunkan Run (berurutan, kembang sama).', 'Meja: Run 4♣ 5♣ 6♣'],
    ['Ani', 'K♦', 'Membuang 1 kartu ke Discard.', 'Discard: K♦'],
    ['Budi', '??', 'Menarik dari Stock lalu membuang 1 kartu tanpa menurunkan apa pun. Ia menyimpan kartunya untuk bonus Rummy.', 'Budi belum pernah menurunkan kartu'],
    ['Citra', '7♣', 'Menarik dari Stock, lalu menempel 7♣ miliknya ke Run Ani. Boleh menempel ke susunan lawan.', 'Meja: Run 4♣ 5♣ 6♣ 7♣'],
    ['Citra', 'Q♠ K♠ A♠', 'Ia mencoba menurunkan Q-K-A, tapi **tidak sah** di Rummy Klasik. Kartu ini tetap di tangannya, lalu ia membuang 1 kartu.', 'Q-K-A ditolak, As hanya untuk A-2-3'],
    ['Budi', '8♠ 8♥ 8♦ | 3♠ 4♠ 5♠ 6♠ 7♠', 'Beberapa giliran kemudian, Budi menarik 1 kartu dan **menurunkan seluruh tangannya** dalam 1 giliran: Set 8 dan Run 3 sampai 7. Ia belum pernah menurunkan sebelumnya, jadi dapat **bonus Rummy ×2**.', 'Kartu Budi habis, ronde selesai'],
    ['Hitung skor ronde', 'K♣ 4♦ 2♠', 'Misalnya sisa di tangan Ani: K♣ 4♦ 2♠ (10+4+2 = 16 poin), sisa Citra 14 poin.', 'Papan skor: pemenang Budi, total sisa lawan 30, centang Rummy ×2 = **+60 poin**']
  ]
},
'mau-mau': {
  intro: 'Bertiga: **Ani, Budi, Citra**, masing-masing 5 kartu. Urutan giliran: Ani, Budi, Citra. Kartu pembuka di Discard: 8♥ (bukan kartu spesial, jadi efeknya aman).',
  steps: [
    ['Ani', 'K♥', 'Kembangnya sama dengan 8♥, jadi boleh. Hanya 1 lembar per giliran.', 'Teratas: K♥'],
    ['Budi', '7♥', 'Kembang sama. Ini kartu **7 (+2)**: pemain berikutnya, Citra, harus ambil 2 kartu dan kehilangan giliran.', 'Teratas: 7♥. Serangan +2 menuju Citra'],
    ['Citra', '7♣', 'Citra punya 7, jadi ia **menumpuk** serangan. Serangan jadi +4 dan pindah ke Ani.', 'Teratas: 7♣. Serangan +4 menuju Ani'],
    ['Ani', '', 'Ani tidak punya 7, jadi ia mengambil 4 kartu dari Stock dan kehilangan giliran.', 'Giliran pindah ke Budi'],
    ['Budi', 'Q♣', 'Kembang sama dengan 7♣. Queen = **Reverse**: arah giliran berbalik.', 'Urutan sekarang: Budi, Ani, Citra'],
    ['Ani', 'J♠', 'Jack (**Wild**) boleh turun di atas kartu apa pun karena Ani tidak sedang diserang. Ia memilih kembang baru: ♦.', 'Kembang yang wajib diikuti: ♦'],
    ['Citra', '?? → 3♦', 'Citra tidak punya ♦ maupun J, jadi ia ambil 1 kartu dari Stock. Ternyata 3♦, cocok, jadi langsung dikeluarkan.', 'Kartu Citra tinggal 4'],
    ['Citra', '', 'Beberapa giliran kemudian Citra tinggal 1 kartu, tapi lupa teriak **"MAU!"**, dan ada yang menyadari.', 'Citra ambil 2 kartu. Papan skor: tekan **Lupa MAU (+2 kartu)** untuk Citra'],
    ['Budi', '9♦', 'Beberapa giliran kemudian, Budi mengeluarkan kartu terakhirnya (bukan J) sambil berteriak **"MAU-MAU!"**.', 'Budi menang. Papan skor: tekan **MAU-MAU! Menang** untuk Budi'],
    ['Seandainya...', 'J♥', 'Kalau kartu terakhir Budi adalah J, ia boleh membuangnya dan memilih kembang baru, tapi **belum menang**. Ia harus menarik 1 kartu lagi.', 'Pantangan J: Jack tidak boleh jadi penutup kemenangan']
  ]
},
'spoons-rebutan': {
  intro: 'Empat pemain: **Ani** (Pemain 1), **Budi, Citra, Dedi**, duduk searah jarum jam. Benda di tengah meja: 3 (pemain − 1). Target: 4 kartu angka sama. Tangan awal Ani: 7♠ 7♥ 7♦ 9♣.',
  steps: [
    ['Ani', '?? → ??', 'Menarik 1 kartu dari Stock (K♦), lalu mengoper 1 kartu tertutup (9♣) ke Budi di kirinya.', 'Tangan Ani: 7♠ 7♥ 7♦ K♦'],
    ['Budi', '?? → ??', 'Mengambil operan, memilih 1 kartu yang tidak ia perlukan, lalu mengoper tertutup ke Citra. Operan terus mengalir tanpa jeda.', 'Citra lalu Dedi mengoper dengan cara yang sama'],
    ['Dedi', '', 'Sebagai pemain terakhir, ia membuang kartu yang tak terpakai ke Discard.', 'Kartu tak terpakai masuk Discard'],
    ['Ani', '7♠ 7♥ 7♦ 7♣', 'Beberapa putaran kemudian, Ani menarik 7♣ dari Stock dan mengoper K♦. Sekarang ia punya 4 kembar!', 'Target tercapai'],
    ['Ani', '', 'Ia mengambil 1 benda dengan diam-diam sambil terus berakting santai.', 'Tersisa 2 benda di tengah'],
    ['Budi, Citra, Dedi', '', 'Budi melihat Ani mengambil benda lalu menyambar benda. Semua pemain boleh berebut sisanya, walau belum punya 4 kembar. Citra juga dapat, Dedi terlambat.', 'Benda habis, Dedi tidak kebagian'],
    ['Ani', '7♠ 7♥ 7♦ 7♣', 'Setelah benda habis, pengambil pertama **wajib membuka bukti**: 4 kembar, jadi sah.', 'Dedi **KALAH** ronde ini. Papan skor: tekan **Kalah ronde ini** untuk Dedi (mode huruf: dapat huruf S)'],
    ['Seandainya...', '7♠ 7♥ 7♦ 9♣', 'Kalau yang dibuka ternyata bukan 4 kembar, pengambil pertama yang **KALAH** dan Dedi selamat.', 'Bohong atau salah sambar dihukum'],
    ['Ronde berikutnya', '', 'Posisi Pemain 1 bergeser 1 kursi searah jarum jam, jadi Budi yang jadi Pemain 1. Mode huruf: benda tetap 3. Mode eliminasi: Dedi gugur, benda jadi 2.', 'Papan skor menampilkan jumlah benda yang perlu ditaruh']
  ]
},
'shithead-palace': {
  intro: 'Bertiga: **Ani, Budi, Citra**. Tukar kartu sudah selesai dan Ani jalan duluan karena memegang 3♣. Stock masih ada, jadi setelah jalan, pemain menarik kartu sampai tangannya 3 lembar.',
  steps: [
    ['Ani', '3♣', 'Membuka dengan kartu terkecilnya, lalu menarik 1 kartu dari Stock.', 'Meja: 3♣'],
    ['Budi', '8♠ 8♥', 'Dua kartu kembar sekaligus, nilainya lebih tinggi dari 3. Sah. Budi menarik 2 kartu dari Stock.', 'Meja: 3♣ 8♠ 8♥ (teratas 8)'],
    ['Citra', '3♣ 8♠ 8♥', 'Tangannya 4♠ 6♦ 7♥: semuanya lebih kecil dari 8 dan ia tidak punya 2 atau 10. Ia wajib mengangkat seluruh tumpukan ke tangannya.', 'Meja kosong, giliran pindah ke Ani'],
    ['Ani', '9♦', 'Meja kosong, jadi kartu apa pun boleh.', 'Meja: 9♦'],
    ['Budi', '2♦', 'Angka 2 boleh turun di atas kartu apa pun. Ini **Reset**: nilai tumpukan dianggap 2.', 'Meja: 9♦ 2♦ (nilai 2, Citra bebas menaruh apa saja)'],
    ['Citra', '3♣', 'Berkat reset, ia membuang kartu terkecilnya. Tips: pakai reset untuk melepas kartu sampah.', 'Meja: 9♦ 2♦ 3♣ (teratas 3)'],
    ['Ani', '10♠', 'Angka 10 juga boleh di atas kartu apa pun. Ini **Bakar**: seluruh tumpukan keluar dari game. Ani menarik kartu sampai 3, lalu **jalan lagi**.', 'Meja kosong (9♦ 2♦ 3♣ terbakar)'],
    ['Ani', '7♠ 7♥ 7♦', 'Jalan lagi di meja kosong: tris 7 sekaligus.', 'Meja: 7♠ 7♥ 7♦'],
    ['Budi', '7♣', 'Angka sama dengan kartu teratas, jadi sah. Ini kartu ke-4 berangka 7 berturut-turut, yaitu **4 kembar Bakar**. Tumpukan terbakar, Budi menarik kartu lalu jalan lagi.', 'Meja kosong, Budi jalan bebas'],
    ['Nanti: kartu tertutup', '?? → 6♦', 'Saat Stock habis, tangan kosong, dan 3 kartu terbuka sudah habis, pemain memilih 1 kartu tertutup lalu membaliknya langsung ke tengah. Misalnya teratas Q♠ dan yang terbalik 6♦: lebih kecil, jadi **gagal**.', 'Pemain itu mengangkat seluruh tumpukan, termasuk 6♦']
  ]
},
'president-daifugo': {
  intro: 'Ronde ke-2 dengan 4 pemain: **Ani** (👑 President), **Budi** (🎖️ Vice President), **Citra** (🧹 Vice Scum), **Dedi** (💩 Scum). Urutan kekuatan: 3 terlemah sampai 2 terkuat, kembang tidak diadu.',
  steps: [
    ['Dedi (Scum)', '2♠ A♦', 'Mengocok dan membagi kartu, lalu menyerahkan 2 kartu terbaiknya ke Ani.', 'Ritual malak dimulai'],
    ['Ani (President)', '3♣ 4♦', 'Membalas dengan 2 kartu sampah ke Dedi.', 'Tukar President dan Scum selesai'],
    ['Citra ↔ Budi', 'K♥ → 5♠', 'Karena main 4 orang atau lebih, Vice Scum menyerahkan 1 kartu terbaik ke Vice President dan menerima 1 kartu sampah.', 'Ritual selesai, ronde dimulai'],
    ['Ani', '6♠ 6♦', 'Ronde 2+: President membuka dengan kartu bebas. Ia memilih pair 6, jadi semua lawan juga harus menaruh pair.', 'Meja: pair 6'],
    ['Budi', '9♥ 9♣', 'Pair yang lebih tinggi. Sah, kembang tidak dihitung.', 'Meja: pair 9'],
    ['Citra', 'Q♦ Q♠', 'Pair Q mengalahkan pair 9.', 'Meja: pair Q'],
    ['Dedi', '', 'Tidak punya pair yang lebih tinggi dari Q. Satu kartu K pun tidak boleh karena jumlah lembarnya harus sama. Ia berkata **"PASS"**.', 'Giliran pindah ke Ani'],
    ['Ani', '2♠ 2♦', 'Pair 2 adalah pair tertinggi. Karena 2 dikeluarkan sesuai jumlah lembarnya, tumpukan langsung **clear**.', 'Meja dibersihkan, Ani membuka bebas'],
    ['Ani', '4♦', 'Membuka dengan satuan 4♦.', 'Meja: 4♦'],
    ['Budi', '10♠', 'Satuan yang lebih tinggi.', 'Meja: 4♦ 10♠'],
    ['Citra, Dedi, Ani', '', 'Ketiganya pass berturut-turut.', 'Clear. Budi, pemain terakhir yang turun, membuka bebas'],
    ['Opsional: Revolusi', '9♠ 9♥ 9♦ 9♣', 'Jika aturan Revolusi dipakai dan seseorang membuka dengan 4 kembar sekaligus, ia berteriak **"REVOLUSI!"**. Urutan terbalik sampai ronde berakhir: 3 terkuat, 2 terlemah.', 'Berlaku sampai ronde selesai'],
    ['Akhir ronde', '', 'Misalnya urutan selesai: Ani, Citra, Budi, Dedi. Maka Ani jadi 👑 President, Citra 🎖️ Vice President, Budi 🧹 Vice Scum, Dedi 💩 Scum. Catat urutannya di papan skor.', 'Skor ronde: +2, +1, −1, −2']
  ]
},
'kemps-kent': {
  intro: 'Dua tim: **Tim A** (Ani & Citra) dan **Tim B** (Budi & Dedi), duduk selang-seling sehingga rekan setim berhadapan. Kode rahasia Tim A: **tarik kuping**. Target 5 poin.',
  steps: [
    ['Persiapan', 'Q♠ Q♥ 5♣ 9♦ | Q♣ 2♦ 8♠ K♥', 'Tiap pemain mendapat 4 kartu tertutup. Di kiri: tangan Ani. Di kanan: 4 kartu terbuka di tengah meja.', 'Stock disimpan di pinggir meja'],
    ['Semua pemain', '', 'Aba-aba **"Mulai!"**. Tidak ada giliran: siapa pun boleh menukar kapan saja.', ''],
    ['Ani', '9♦ → Q♣', 'Ia menaruh 9♦ ke tengah dulu, baru mengambil Q♣, sehingga tangannya tetap 4 kartu.', 'Tangan Ani: Q♠ Q♥ Q♣ 5♣'],
    ['Budi & Dedi', '9♦ 2♦ 4♣ Q♦', 'Pada saat yang sama mereka juga menukar kartu. Tengah meja berubah dan muncul Q♦.', 'Kartu tengah berubah, Q♦ kini bisa diambil'],
    ['Ani', 'Q♠ Q♥ Q♣ Q♦', 'Ia menukar 5♣ dengan Q♦ dan sekarang memegang 4 kembar.', 'Tangan Ani: 4 kembar Q'],
    ['Ani', '', '**Dilarang teriak sendiri.** Ia diam-diam memberi kode ke Citra: tarik kuping.', ''],
    ['Citra', 'Q♠ Q♥ Q♣ Q♦', 'Menangkap kode dan berteriak **"KEMPS!"**. Ani membuka 4 kartunya sebagai bukti.', 'Tim A +1. Papan skor: tekan **+1 Kemps** (Tim A = 1)'],
    ['Ronde berikutnya: Ani menuduh Dedi', 'K♠ K♥ K♦ 5♣', 'Dedi menggaruk hidung dan terlihat seperti memberi kode. Ani curiga lalu berteriak **"COUNTER-KEMPS!"** sambil menunjuk Dedi. Semua tangan berhenti dan Dedi membuka kartunya (gambar di atas): hanya 3 kembar.', 'Tebakan salah: papan skor tekan **−1 Salah tuduh** (Tim A = 0)'],
    ['Ronde berikutnya: Citra menuduh Dedi', '9♠ 9♥ 9♦ 9♣', 'Kali ini Dedi benar-benar punya 4 kembar dan memberi kode ke Budi. Citra menangkapnya dan berteriak **"COUNTER-KEMPS!"** sambil menunjuk Dedi, sebelum Budi sempat teriak "KEMPS!". Dedi membuka kartunya.', 'Tebakan benar: tim penuduh mencuri poin, tekan **+1 Counter** (Tim A = 1)'],
    ['Kalau macet', '', 'Tidak ada yang mau tukar? Semua sepakat membuang 4 kartu tengah ke Discard, lalu membuka 4 kartu baru dari Stock.', 'Tim pertama yang mencapai 5 poin menang']
  ]
}
};
GAMES.forEach(g => { g.ex = EX[g.id] || []; g.walk = WALK[g.id] || null; });

/* ============================================================
   STATE
============================================================ */
const KEY = 'remideck3_';
let S = null, cur = null, route = { n: 'home' }, stack = [], tt = false, histOpen = false, chartOpen = true, arcOpen = false, archArm = false, editId = null, sheetKind = null, draft = null, timers = [];
const F = { q: '', pl: 'all', cat: 'all', mode: 'all', sort: 'bot' };

const P = id => S.players.find(p => p.id === id);
const nm = id => P(id) ? P(id).name : '(dihapus)';
const cnt = (pid, k) => S.rounds.filter(r => r.p === pid && r.k === k).length;
const last = () => S.rounds[S.rounds.length - 1];
function rankRows(rows, cmp) {
  rows.sort(cmp);
  rows.forEach((r, i) => { r.rank = i > 0 && cmp(rows[i - 1], r) === 0 ? rows[i - 1].rank : i + 1; });
  return rows;
}
const stp = (name, val, step = 1, min = 0, max = 9999) =>
  `<div class="stp"><button type="button" data-step="${-step}" aria-label="Kurangi">−</button><input type="number" inputmode="numeric" name="${name}" value="${val}" min="${min}" max="${max}"><button type="button" data-step="${step}" aria-label="Tambah">＋</button></div>`;
const names = (ent, n) => ent === 'Tim' ? ['Tim A', 'Tim B', 'Tim C', 'Tim D'].slice(0, n) : Array.from({ length: n }, (_, i) => 'Pemain ' + (i + 1));

function fresh(g) {
  return { v: 3, players: names(g.ent, g.def).map(n => ({ id: uid(), name: n })), settings: { ...g.settings }, rounds: [] };
}
function load(g) {
  try {
    const raw = store.get(KEY + g.id);
    if (raw) {
      const d = JSON.parse(raw);
      if (d && Array.isArray(d.players) && Array.isArray(d.rounds) && d.players.every(p => p && p.id && typeof p.name === 'string'))
        return { v: 3, players: d.players, rounds: d.rounds, settings: { ...g.settings, ...(d.settings || {}) } };
    }
  } catch (e) {}
  return fresh(g);
}
const save = () => store.set(KEY + cur.id, JSON.stringify(S));
function hasProgress(g) {
  try { const d = JSON.parse(store.get(KEY + g.id) || 'null'); return !!(d && d.rounds && d.rounds.length); } catch (e) { return false; }
}
function mutate(label, fn, opts = {}) {
  stack.push(JSON.stringify(S)); if (stack.length > 30) stack.shift();
  fn(S); save(); renderView(); if (sheetKind === 'settings' && !opts.keepSheet) fillSettings();
  if (label) toast(label, true);
}
function undo() {
  const p = stack.pop(); if (!p) return;
  const la = S.lastArch;
  S = JSON.parse(p);
  if (la && S.lastArch !== la) archSet(archGet().filter(e => e.id !== la));
  save(); renderView(); if (sheetKind === 'settings') fillSettings(); toast('Dibatalkan');
}

/* ============================================================
   ENGINE PER PERMAINAN
============================================================ */
const hist = (arr) => arr.join('');
const capsaPts = n => n === 0 ? 0 : n <= 7 ? n : n <= 9 ? n * 2 : n <= 12 ? n * 3 : 52;
const capsaMul = n => n === 0 ? 'MENANG' : n <= 7 ? '×1' : n <= 9 ? '×2' : n <= 12 ? '×3' : '×4';
const R = { P: { l: '👑 President', pts: 2 }, VP: { l: '🎖️ Vice President', pts: 1 }, C: { l: '🧑 Citizen', pts: 0 }, VS: { l: '🧹 Vice Scum', pts: -1 }, S: { l: '💩 Scum', pts: -2 } };
const presRank = (pos, n) => pos === 0 ? R.P : (n >= 4 && pos === 1) ? R.VP : pos === n - 1 ? R.S : (n >= 4 && pos === n - 2) ? R.VS : R.C;
const roundTitle = g => g.kind === 'sheet' ? 'Ronde ' + (S.rounds.length + 1) : '';

function evRows(g, valFn, cmp, decorate) {
  const rows = S.players.map(p => { const r = { p, v: valFn(p) }; decorate(r, p); return r; });
  return rankRows(rows, cmp);
}
const evAct = (k, label, tone) => `<button class="btn ${tone}" data-act="ev" data-kind="${k}">${label}</button>`;

Object.assign(GAMES.find(g => g.id === 'rummy-500'), {
  kind: 'sheet', ent: 'Pemain', min: 3, max: 8, def: 3, settings: { target: 500 }, tgt: { label: 'Target poin', min: 50, step: 50 },
  total(pid) { return S.rounds.reduce((a, r) => a + (r.e[pid] ? r.e[pid].d - r.e[pid].h : 0), 0); },
  rows() {
    const rows = rankRows(S.players.map(p => { const s = this.total(p.id); return { p, s, valueText: s, unit: 'poin', tone: s < 0 ? 'neg' : '', progress: s / S.settings.target }; }), (a, b) => b.s - a.s);
    rows.forEach(r => r.lead = r.rank === 1 && S.rounds.length > 0 && r.s > 0); return rows;
  },
  winner() { if (!S.rounds.length) return null; const t = this.rows()[0]; return t.s >= S.settings.target ? t.p.name : null; },
  form() { return S.players.map(p => `<div class="frow" data-pid="${p.id}"><div class="frow-h"><b>${esc(p.name)}</b><span class="net" data-net>0</span></div><div class="two"><div><span class="lbl pos">Turun (+)</span>${stp('d_' + p.id, 0, 5)}</div><div><span class="lbl neg">Sisa (−)</span>${stp('h_' + p.id, 0, 5)}</div></div></div>`).join(''); },
  preview(f) { S.players.forEach(p => { const n = num(f.elements['d_' + p.id].value) - num(f.elements['h_' + p.id].value); const el = f.querySelector(`[data-pid="${p.id}"] [data-net]`); el.textContent = sg(n); el.className = 'net ' + (n > 0 ? 'pos' : n < 0 ? 'neg' : ''); }); },
  read(f) { const e = {}; S.players.forEach(p => e[p.id] = { d: num(f.elements['d_' + p.id].value), h: num(f.elements['h_' + p.id].value) }); return { round: { id: uid(), e } }; },
  hist(r) { return hist(Object.entries(r.e).map(([id, e]) => chip(nm(id) + ' ' + sg(e.d - e.h), e.d - e.h >= 0 ? 'pos' : 'neg'))); }
});

Object.assign(GAMES.find(g => g.id === 'rummy-klasik'), {
  kind: 'sheet', ent: 'Pemain', min: 2, max: 6, def: 3, settings: { target: 100 }, tgt: { label: 'Target poin', min: 20, step: 10 },
  total(pid) { return S.rounds.reduce((a, r) => a + (r.w === pid ? r.aw : 0), 0); },
  rows() {
    const rows = rankRows(S.players.map(p => { const s = this.total(p.id); return { p, s, valueText: s, unit: 'poin', progress: s / S.settings.target }; }), (a, b) => b.s - a.s);
    rows.forEach(r => r.lead = r.rank === 1 && r.s > 0); return rows;
  },
  winner() { if (!S.rounds.length) return null; const t = this.rows()[0]; return t.s >= S.settings.target ? t.p.name : null; },
  form() {
    return `<span class="lbl">Pemenang ronde</span><div class="pick">${S.players.map(p => `<label><input type="radio" name="w" value="${p.id}"><span>${esc(p.name)}</span></label>`).join('')}</div>
    <span class="lbl">Total nilai sisa kartu lawan</span>${stp('base', 0, 5)}
    <label class="check"><input type="checkbox" name="dbl"><div>⚡ Bonus "Rummy" ×2<small>Semua kartu turun sekaligus dalam 1 giliran</small></div></label>
    <div class="pvbox" id="pv">+0 poin</div>`;
  },
  preview(f) { const b = num(f.elements.base.value) * (f.elements.dbl.checked ? 2 : 1); $('#pv').textContent = '+' + b + ' poin'; },
  read(f) { const w = f.elements.w.value; if (!w) return { err: 'Pilih pemenang ronde dulu' }; const base = num(f.elements.base.value), dbl = f.elements.dbl.checked; return { round: { id: uid(), w, base, dbl, aw: dbl ? base * 2 : base } }; },
  hist(r) { return chip(nm(r.w) + ' +' + r.aw, 'pos') + (r.dbl ? chip('Rummy ×2', 'gold') : ''); }
});

Object.assign(GAMES.find(g => g.id === 'capsa-banting'), {
  kind: 'sheet', ent: 'Pemain', min: 4, max: 4, def: 4, fixed: true, settings: {},
  pen(pid) { return S.rounds.reduce((a, r) => a + capsaPts(r.c[pid] ?? 0) * (pid in r.c ? 1 : 0), 0); },
  wins(pid) { return S.rounds.filter(r => r.c[pid] === 0).length; },
  rows() {
    const rows = rankRows(S.players.map(p => { const s = this.pen(p.id), w = this.wins(p.id); return { p, s, w, valueText: s, unit: 'penalti', tone: s === 0 ? 'pos' : '', chips: chip('Menang ' + w + '×', 'pos') }; }), (a, b) => a.s - b.s || b.w - a.w);
    rows.forEach(r => r.lead = r.rank === 1 && S.rounds.length > 0); return rows;
  },
  form() { return S.players.map(p => `<div class="frow" data-pid="${p.id}"><div class="frow-h"><b>${esc(p.name)}</b><span class="net pos" data-net>MENANG</span></div><span class="lbl">Sisa kartu (0–13)</span>${stp('c_' + p.id, 0, 1, 0, 13)}</div>`).join('') + `<p style="font-size:12.5px;color:var(--muted)">1–7 = ×1 · 8–9 = ×2 · 10–12 = ×3 · 13 = ×4 (52 poin)</p>`; },
  preview(f) { S.players.forEach(p => { const n = Math.min(13, num(f.elements['c_' + p.id].value)); const el = f.querySelector(`[data-pid="${p.id}"] [data-net]`); el.textContent = n === 0 ? 'MENANG' : capsaMul(n) + ' = +' + capsaPts(n); el.className = 'net ' + (n === 0 ? 'pos' : 'neg'); }); },
  read(f) { const c = {}; let z = 0; S.players.forEach(p => { const n = Math.min(13, num(f.elements['c_' + p.id].value)); c[p.id] = n; if (n === 0) z++; }); if (z !== 1) return { err: 'Harus tepat satu pemain dengan 0 kartu (pemenang)' }; return { round: { id: uid(), c } }; },
  hist(r) { return hist(Object.entries(r.c).map(([id, n]) => n === 0 ? chip(nm(id) + ' 🏆', 'pos') : chip(nm(id) + ' +' + capsaPts(n) + ' (' + n + ' krt)', 'neg'))); }
});

Object.assign(GAMES.find(g => g.id === 'president-daifugo'), {
  kind: 'sheet', ent: 'Pemain', min: 3, max: 8, def: 4, settings: {},
  total(pid) { return S.rounds.reduce((a, r) => { const i = r.o.indexOf(pid); return i < 0 ? a : a + presRank(i, r.o.length).pts; }, 0); },
  rows() {
    const lo = last() ? last().o : [];
    const rows = rankRows(S.players.map(p => { const s = this.total(p.id), i = lo.indexOf(p.id); return { p, s, valueText: sg(s), unit: 'poin', tone: s > 0 ? 'pos' : s < 0 ? 'neg' : '', chips: i >= 0 ? chip(presRank(i, lo.length).l, i === 0 ? 'gold' : '') : '' }; }), (a, b) => b.s - a.s);
    rows.forEach(r => r.lead = r.rank === 1 && S.rounds.length > 0 && r.s > 0); return rows;
  },
  hint() {
    const o = (last() ? last().o : []).filter(id => P(id)); const n = o.length; if (n < 3) return '';
    const l = [`🔄 **Ritual ronde berikutnya**`, `💩 ${P(o[n - 1]).name} kocok dek & setor ${n <= 3 ? 1 : 2} kartu terbaik ➔ 👑 ${P(o[0]).name}`];
    if (n >= 4) l.push(`🧹 ${P(o[n - 2]).name} setor 1 kartu terbaik ➔ 🎖️ ${P(o[1]).name}`);
    l.push(`▶️ ${P(o[0]).name} (President) jalan duluan`); return l.join('\n');
  },
  openRound() { draft = []; sheetKind = 'pres'; openSheet('Urutan selesai · Ronde ' + (S.rounds.length + 1), '', '', true); drawOrder(); },
  hist(r) { const n = r.o.length; return hist(r.o.map((id, i) => chip(nm(id) + ' ' + presRank(i, n).l.split(' ')[0] + ' ' + sg(presRank(i, n).pts), presRank(i, n).pts > 0 ? 'pos' : presRank(i, n).pts < 0 ? 'neg' : ''))); }
});

Object.assign(GAMES.find(g => g.id === 'shithead-palace'), {
  kind: 'ev', ent: 'Pemain', min: 2, max: 6, def: 3, settings: {},
  rows() {
    const max = Math.max(0, ...S.players.map(p => cnt(p.id, 'lose')));
    return evRows(this, p => cnt(p.id, 'lose'), (a, b) => a.v - b.v, (r, p) => { r.valueText = r.v; r.unit = 'shithead'; if (max > 0 && r.v === max) { r.sym = '💩'; r.tone = 'neg'; } });
  },
  hint() { const l = last(); return l && P(l.p) ? `🃏 Pengocok ronde berikutnya: **${P(l.p).name}** (si Shithead).` : ''; },
  acts() { return evAct('lose', '💩 Jadi Shithead', 'bad'); },
  label: { lose: 'jadi Shithead 💩' },
  hist(r) { return chip(nm(r.p) + ' — Shithead', 'neg'); }
});

Object.assign(GAMES.find(g => g.id === 'hearts-hati'), {
  kind: 'sheet', ent: 'Pemain', min: 4, max: 4, def: 4, fixed: true, settings: { target: 100 }, tgt: { label: 'Target poin (game selesai)', min: 50, step: 10 },
  total(pid) { return S.rounds.reduce((a, r) => a + (r.c[pid] ?? 0), 0); },
  rows() {
    const rows = rankRows(S.players.map(p => { const s = this.total(p.id); return { p, s, valueText: s, unit: 'poin', progress: s / S.settings.target, tone: s >= S.settings.target ? 'neg' : '' }; }), (a, b) => a.s - b.s);
    rows.forEach(r => r.lead = r.rank === 1 && S.rounds.length > 0); return rows;
  },
  winner() { if (!S.rounds.length) return null; const r = this.rows(), mx = Math.max(...r.map(x => x.s)); if (mx < S.settings.target) return null; return r.filter(x => x.rank === 1).length === 1 ? r[0].p.name : null; },
  form() { return S.players.map(p => `<div class="frow"><div class="frow-h"><b>${esc(p.name)}</b></div><span class="lbl">Poin ronde ini (0–26)</span>${stp('c_' + p.id, 0, 1, 0, 26)}</div>`).join('') + `<div class="pvbox" id="pv">Total 0 / 26</div><p style="font-size:12.5px;color:var(--muted)">♥ = 1 poin · Q♠ = 13 poin · total 26. Shoot the Moon: satu pemain 0, tiga lain masing-masing 26.</p>`; },
  preview(f) { const v = S.players.map(p => Math.min(26, num(f.elements['c_' + p.id].value))), t = v.reduce((a, b) => a + b, 0), moon = v.slice().sort((a, b) => a - b).join() === '0,26,26,26'; $('#pv').textContent = moon ? '🌙 Shoot the Moon!' : 'Total ' + t + ' / 26' + (t === 26 ? ' ✓' : ''); },
  read(f) { const c = {}; let t = 0; const v = []; S.players.forEach(p => { const n = Math.min(26, num(f.elements['c_' + p.id].value)); c[p.id] = n; t += n; v.push(n); }); if (v.includes(26) && v.slice().sort((a, b) => a - b).join() === '0,0,0,26') return { err: 'Satu pemain ambil semua (26)? Itu Shoot the Moon: isi 0 untuk dia dan 26 untuk tiga lawannya' }; if (t !== 26 && v.slice().sort((a, b) => a - b).join() !== '0,26,26,26') return { err: 'Total poin harus 26 (atau Shoot the Moon: 0, 26, 26, 26)' }; return { round: { id: uid(), c } }; },
  hist(r) { return hist(Object.entries(r.c).map(([id, n]) => chip(nm(id) + ' +' + n, n === 0 ? 'pos' : n >= 13 ? 'neg' : ''))); }
});

Object.assign(GAMES.find(g => g.id === 'cheat-bohong'), {
  kind: 'ev', ent: 'Pemain', min: 3, max: 10, def: 4, settings: {},
  rows() {
    return evRows(this, p => cnt(p.id, 'win'), (a, b) => b.v - a.v || a.x - b.x, (r, p) => { r.x = cnt(p.id, 'pick'); r.valueText = r.v; r.unit = 'menang'; r.chips = chip('😂 ' + r.x + '× kena angkat', r.x ? 'gold' : ''); r.lead = false; }).map(r => (r.lead = r.rank === 1 && r.v > 0, r));
  },
  hint() { return S.rounds.length ? '' : '▶️ Pemegang A♠ jalan duluan.'; },
  acts() { return evAct('win', '🏆 +1 Menang', 'good') + evAct('pick', '😂 +1 Kena angkat', 'warn'); },
  label: { win: 'menang ronde 🏆', pick: 'kena angkat tumpukan' },
  hist(r) { return chip(nm(r.p) + ' — ' + this.label[r.k], r.k === 'win' ? 'pos' : 'gold'); }
});

Object.assign(GAMES.find(g => g.id === 'mau-mau'), {
  kind: 'ev', ent: 'Pemain', min: 2, max: 7, def: 3, settings: {},
  rows() {
    return evRows(this, p => cnt(p.id, 'win'), (a, b) => b.v - a.v || a.x - b.x, (r, p) => { r.x = cnt(p.id, 'forgot'); r.valueText = r.v; r.unit = 'menang'; r.chips = chip('⚠️ ' + r.x + '× lupa MAU', r.x ? 'neg' : ''); }).map(r => (r.lead = r.rank === 1 && r.v > 0, r));
  },
  acts() { return evAct('win', '🏆 MAU-MAU! Menang', 'good') + evAct('forgot', '⚠️ Lupa MAU (+2 kartu)', 'bad'); },
  label: { win: 'teriak MAU-MAU & menang 🏆', forgot: 'lupa teriak MAU (+2 kartu)' },
  hist(r) { return chip(nm(r.p) + ' — ' + this.label[r.k], r.k === 'win' ? 'pos' : 'neg'); }
});

const KK = { k1: ['+1 Kemps 🎯', 1, 'good'], k2: ['+2 Double 🔥', 2, 'warn'], c1: ['+1 Counter 🚨', 1, 'good'], cm: ['−1 Salah tuduh', -1, 'bad'] };
Object.assign(GAMES.find(g => g.id === 'kemps-kent'), {
  kind: 'ev', ent: 'Tim', min: 2, max: 4, def: 2, settings: { target: 5 }, tgt: { label: 'Target poin', min: 1, step: 1 },
  total(pid) { return S.rounds.reduce((a, r) => a + (r.p === pid ? KK[r.k][1] : 0), 0); },
  rows() {
    const rows = rankRows(S.players.map(p => { const s = this.total(p.id); return { p, s, valueText: s, unit: 'poin', sym: '🕵️', tone: s < 0 ? 'neg' : '', progress: s / S.settings.target }; }), (a, b) => b.s - a.s);
    rows.forEach(r => { r.lead = r.rank === 1 && r.s > 0; if (r.lead) r.sym = null; }); return rows;
  },
  winner() { if (!S.rounds.length) return null; const t = this.rows()[0]; return t.s >= S.settings.target ? t.p.name : null; },
  acts() { return Object.entries(KK).map(([k, v]) => evAct(k, v[0], v[2])).join(''); },
  hist(r) { const v = KK[r.k]; return chip(nm(r.p) + ' — ' + v[0], v[1] > 0 ? 'pos' : 'neg'); }
});

const sp = GAMES.find(g => g.id === 'spoons-rebutan');
Object.assign(sp, {
  kind: 'ev', ent: 'Pemain', min: 3, max: 10, def: 4, settings: { mode: 'letters' },
  info() { const L = S.settings.mode === 'letters'; const dead = p => L ? cnt(p.id, 'lose') >= 6 : cnt(p.id, 'lose') >= 1; const alive = S.players.filter(p => !dead(p)); return { L, dead, alive }; },
  rows() {
    const { L, dead } = this.info(); const T = 'SPOONS';
    return S.players.map((p, i) => {
      const l = cnt(p.id, 'lose'), d = dead(p);
      return { p, rank: i + 1, sym: d ? '💀' : '🥄', dim: d, valueText: L ? (d ? '💀' : l + '/6') : (d ? 'Gugur' : 'Aman'), unit: '', tone: d ? 'neg' : '',
        extra: L ? `<div class="tokens">${[...T].map((c, k) => `<span class="${k < l ? 'on' : ''}">${c}</span>`).join('')}</div>` : '', disabled: d };
    });
  },
  winner() { const { alive } = this.info(); return S.rounds.length && alive.length === 1 && S.players.length > 1 ? alive[0].name : null; },
  top() {
    const { alive } = this.info(); const L = S.settings.mode === 'letters';
    return `<div class="seg sm"><button data-act="spmode" data-m="letters" class="${L ? 'on' : ''}">🔤 Huruf S-P-O-O-N-S</button><button data-act="spmode" data-m="elim" class="${!L ? 'on' : ''}">⚡ Eliminasi</button></div>
    <div class="hint" style="font-weight:700;text-align:center">🥄 Taruh <span class="num">${Math.max(1, alive.length - 1)}</span> benda di tengah meja</div>`;
  },
  acts(p) { return `<button class="btn bad" data-act="ev" data-kind="lose" ${this.rows().find(r => r.p.id === p.id).disabled ? 'disabled' : ''}>Kalah ronde ini</button>`; },
  hist(r) { return chip(nm(r.p) + ' — kalah ronde', 'neg'); }
});

/* ============================================================
   VIEW
============================================================ */
/* ============================================================
   GRAFIK SKOR PER RONDE  (Rummy 500 & Rummy Klasik)
============================================================ */
Object.assign(GAMES.find(g => g.id === 'rummy-500'), { delta(r, pid) { return r.e[pid] ? r.e[pid].d - r.e[pid].h : 0; } });
Object.assign(GAMES.find(g => g.id === 'rummy-klasik'), { delta(r, pid) { return r.w === pid ? r.aw : 0; } });
GAMES.forEach(g => {
  if (!g.delta) return;
  g.series = function () {
    return S.players.map((p, i) => {
      let a = 0; const pts = [0];
      S.rounds.forEach(r => { a += this.delta(r, p.id); pts.push(a); });
      return { p, pts, color: 'var(--c' + (i % 8 + 1) + ')', dash: i >= 4 };
    });
  };
});

function chartHtml(g) {
  const n = S.rounds.length;
  if (n < 2) return `<details class="card sec" id="chartd" ${chartOpen ? 'open' : ''}><summary><span class="n">📈</span>Grafik skor<span class="chev">⌄</span></summary><div class="sec-b"><p style="color:var(--muted)">Grafik muncul setelah 2 ronde tercatat.</p></div></details>`;
  const ser = g.series(), W = 420, H = 270, L = 38, Rr = 12, T = 14, B = 28;
  const all = ser.flatMap(s => s.pts), tg = S.settings.target || 0;
  const mx = Math.max(...all), showTg = tg && mx >= tg * 0.4;
  let lo = Math.min(0, ...all), hi = Math.max(showTg ? tg : 0, mx); if (hi === lo) hi = lo + 1;
  const raw = (hi - lo) / 4, mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const st = Math.max(1, [1, 2, 5, 10].find(m => m * mag >= raw) * mag);
  const y0 = Math.floor(lo / st) * st, y1 = Math.ceil(hi / st) * st;
  const X = i => L + i * (W - L - Rr) / n, Y = v => T + (1 - (v - y0) / (y1 - y0)) * (H - T - B);
  let grid = '';
  for (let v = y0; v <= y1 + 1e-9; v += st) grid += `<line class="${v === 0 ? 'z' : 'ax'}" x1="${L}" x2="${W - Rr}" y1="${Y(v)}" y2="${Y(v)}"/><text class="tx" x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${Math.round(v)}</text>`;
  const every = Math.ceil(n / 10);
  for (let i = 0; i <= n; i += every) grid += `<text class="tx" x="${X(i)}" y="${H - 8}" text-anchor="middle">${i === 0 ? 'Mulai' : 'R' + i}</text>`;
  if (showTg) grid += `<line class="tg" x1="${L}" x2="${W - Rr}" y1="${Y(tg)}" y2="${Y(tg)}"/><text class="tgt" x="${W - Rr - 2}" y="${Y(tg) - 5}" text-anchor="end">Target ${tg}</text>`;
  const lines = ser.map(s => {
    const pts = s.pts.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
    const dots = n <= 20 ? s.pts.map((v, i) => i < n ? `<circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="3" fill="${s.color}"/>` : '').join('') : '';
    return `<polyline points="${pts}" fill="none" stroke="${s.color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" ${s.dash ? 'stroke-dasharray="7 4"' : ''}/>${dots}<circle cx="${X(n).toFixed(1)}" cy="${Y(s.pts[n]).toFixed(1)}" r="5" fill="${s.color}" stroke="var(--surface)" stroke-width="2"/>`;
  }).join('');
  const rows = g.rows(), byId = Object.fromEntries(ser.map(s => [s.p.id, s]));
  const legend = rows.map(r => `<span class="k"><i style="background:${byId[r.p.id].color}"></i>${esc(r.p.name)} <b class="num">${r.s}</b></span>`).join('');
  // tren ronde terakhir
  const d = ser.map(s => ({ n: s.p.name, v: s.pts[n] - s.pts[n - 1] }));
  const up = d.reduce((a, b) => b.v > a.v ? b : a), dn = d.reduce((a, b) => b.v < a.v ? b : a);
  const tr = [];
  if (up.v > 0) tr.push(`🚀 Naik terbanyak ronde terakhir: <b>${esc(up.n)}</b> (${sg(up.v)})`);
  if (dn.v < 0) tr.push(`📉 Jatuh: <b>${esc(dn.n)}</b> (${sg(dn.v)})`);
  else if (dn.n !== up.n && dn.v < up.v) tr.push(`🐢 Paling seret: <b>${esc(dn.n)}</b> (${sg(dn.v)})`);
  if (rows.length > 1) tr.push(`👑 Selisih ${esc(rows[0].p.name)} dengan peringkat 2: <b>${rows[0].s - rows[1].s}</b> poin`);
  return `<details class="card sec" id="chartd" ${chartOpen ? 'open' : ''}><summary><span class="n">📈</span>Grafik skor<span class="chev">⌄</span></summary><div class="sec-b chart">
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik skor kumulatif per ronde"><title>Grafik skor kumulatif per ronde</title>${grid}${lines}</svg>
    <div class="legend">${legend}</div>${tg && !showTg ? `<p style="margin-top:8px;font-size:12px;color:var(--muted)">Garis target ${tg} muncul setelah skor tertinggi mencapai ${Math.round(tg * 0.4)}.</p>` : ''}${tr.length ? `<div class="trend">${tr.map(t => `<div>${t}</div>`).join('')}</div>` : ''}</div></details>`;
}

/* ============================================================
   ARSIP GAME SELESAI
============================================================ */
const ARK = 'rd_arch';
function archGet() { try { const a = JSON.parse(store.get(ARK) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function archSet(a) { store.set(ARK, JSON.stringify(a.slice(0, 200))); }
function archMake(g) {
  const rows = g.rows(), win = g.winner ? g.winner() : null;
  let champ = win ? [win] : rows.filter(r => r.lead).map(r => r.p.name);
  if (!champ.length && g.id === 'shithead-palace' && rows.some(r => r.v > 0)) {
    const top = rows.filter(r => r.rank === 1); if (top.length < rows.length) champ = top.map(r => r.p.name);
  }
  return { id: uid(), t: Date.now(), g: g.id, n: S.rounds.length, fin: !!win, champ,
    rows: rows.map(r => ({ n: r.p.name, r: r.rank, v: plain(String(r.valueText)), u: r.unit || '' })) };
}
function archItem(e) {
  const g = GAMES.find(x => x.id === e.g), when = new Date(e.t).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const champ = e.champ.length ? (e.fin ? '🏆 Juara: ' : '👑 Unggul saat selesai: ') + esc(e.champ.join(' & ')) : 'Tanpa pemenang tunggal';
  return `<div class="ar"><div class="ar-h"><span style="font-size:22px">${g ? g.emoji : '🃏'}</span><div><b>${esc(g ? g.title.split(' / ')[0] : e.g)}</b><small>${esc(when)} · ${e.n} catatan</small></div><button class="x" data-act="arch-del" data-id="${e.id}" aria-label="Hapus arsip">✕</button></div>
    <div class="ar-c">${champ}</div><div class="chips">${e.rows.map(r => chip(r.r + '. ' + r.n + ' ' + r.v + (r.u ? ' ' + r.u : ''), e.champ.includes(r.n) ? 'gold' : '')).join('')}</div></div>`;
}
function archSheetHtml() {
  const a = archGet();
  if (!a.length) return `<div class="empty">📚<b>Belum ada arsip</b>Tekan "Game baru" di papan skor. Hasil game lama akan tersimpan di sini.</div>`;
  const tally = {};
  a.forEach(e => e.champ.forEach(nm_ => { const k = fold(nm_.trim()); (tally[k] = tally[k] || { n: nm_, c: 0 }).c++; }));
  const top = Object.values(tally).sort((x, y) => y.c - x.c).slice(0, 6);
  return `<div class="ar-sum"><b>Paling sering juara / unggul</b><div class="chips">${top.map(t => chip(t.n + ' ×' + t.c, 'gold')).join('')}</div></div>
  ${a.map(archItem).join('')}
  <button class="btn danger" style="width:100%" data-act="arch-clear">${archArm ? 'Yakin? Ketuk lagi untuk hapus semua' : '🗑 Hapus semua arsip'}</button>`;
}
function archBoardHtml(g) {
  const a = archGet().filter(e => e.g === g.id);
  if (!a.length) return '';
  return `<details class="card hist" id="arcd" ${arcOpen ? 'open' : ''}><summary>📚 Game selesai (${a.length})</summary><div class="ar-box">${a.map(archItem).join('')}</div></details>`;
}

/* ============================================================
   VIEW: contoh jalannya ronde
============================================================ */
function walkHtml(g) {
  const w = g.walk; if (!w) return '';
  return `<details class="card sec"><summary><span class="n">🎬</span>Contoh jalannya satu ronde<span class="chev">⌄</span></summary><div class="sec-b"><p class="wk-i">${md(w.intro)}</p><div class="wk">${w.steps.map(([who, c, t, fx], i) => `<div class="wk-s"><span class="wk-n">${i + 1}</span><div class="wk-b"><div class="wk-w">${esc(who)}</div>${c ? cardsHtml(c) : ''}<p>${md(t)}</p>${fx ? `<div class="wk-fx">${md(fx)}</div>` : ''}</div></div>`).join('')}</div></div></details>`;
}

/* ============================================================
   UBAH RIWAYAT
============================================================ */
Object.assign(GAMES.find(g => g.id === 'rummy-500'), { fill(f, r) { S.players.forEach(p => { const e = r.e[p.id] || { d: 0, h: 0 }; f.elements['d_' + p.id].value = e.d; f.elements['h_' + p.id].value = e.h; }); } });
Object.assign(GAMES.find(g => g.id === 'rummy-klasik'), { fill(f, r) { f.querySelectorAll('input[name=w]').forEach(x => { x.checked = x.value === r.w; }); f.elements.base.value = r.base; f.elements.dbl.checked = !!r.dbl; } });
Object.assign(GAMES.find(g => g.id === 'capsa-banting'), { fill(f, r) { S.players.forEach(p => { f.elements['c_' + p.id].value = r.c[p.id] ?? 0; }); } });
Object.assign(GAMES.find(g => g.id === 'hearts-hati'), { fill(f, r) { S.players.forEach(p => { f.elements['c_' + p.id].value = r.c[p.id] ?? 0; }); } });
function evKinds(g) {
  if (g.id === 'kemps-kent') return Object.fromEntries(Object.entries(KK).map(([k, v]) => [k, v[0]]));
  return g.label || { lose: 'Kalah ronde ini' };
}
function editRound(id) {
  const g = cur, i = S.rounds.findIndex(r => r.id === id); if (i < 0) return;
  const r = S.rounds[i]; editId = id;
  const ttl = g.kind === 'sheet' ? 'Ubah ronde ' + (i + 1) : 'Ubah catatan #' + (i + 1);
  const foot = `<button class="btn" data-act="sheet-close">Batal</button><button class="btn primary" data-act="round-save">✓ Simpan perubahan</button>`;
  if (g.openRound) { draft = r.o.filter(x => P(x)); sheetKind = 'pres'; openSheet(ttl, '', '', true); drawOrder(); return; }
  if (g.kind === 'sheet') {
    sheetKind = 'round'; openSheet(ttl, `<form id="rf" onsubmit="return false">${g.form()}</form>`, foot, true);
    const f = $('#rf'); g.fill(f, r); g.preview(f); return;
  }
  sheetKind = 'evedit'; const kinds = evKinds(g);
  openSheet(ttl, `<form id="rf" onsubmit="return false"><span class="lbl">${g.ent === 'Tim' ? 'Tim' : 'Pemain'}</span><div class="pick">${S.players.map(p => `<label><input type="radio" name="p" value="${p.id}" ${p.id === r.p ? 'checked' : ''}><span>${esc(p.name)}</span></label>`).join('')}</div>
    <span class="lbl">Kejadian</span><div class="pick">${Object.entries(kinds).map(([k, l]) => `<label><input type="radio" name="k" value="${k}" ${k === r.k ? 'checked' : ''}><span>${esc(l)}</span></label>`).join('')}</div></form>`, foot, true);
}

const app = $('#app');

/* ===== data pengguna: favorit, statistik, profil ===== */
const jget = (k, d) => { try { const v = JSON.parse(store.get(k)); return v == null ? d : v; } catch (e) { return d; } };
const jset = (k, v) => store.set(k, JSON.stringify(v));
const favs = () => jget('rd_fav', []);
const stats = () => { const s = jget('rd_stats', null); return s && s.g ? s : { r: 0, w: 0, g: {} }; };
const pname = () => (store.get('rd_name') || 'Pemain').slice(0, 20);
function recent(id) { const a = jget('rd_recent', []).filter(e => e.id !== id); a.unshift({ id, t: Date.now() }); jset('rd_recent', a.slice(0, 20)); }
function statRound(id, won) { const s = stats(), x = s.g[id] = s.g[id] || { r: 0, w: 0 }; s.r++; x.r++; if (won) { s.w++; x.w++; } jset('rd_stats', s); recent(id); }
const xpInfo = () => { const s = stats(), xp = s.r * 10 + s.w * 20; return { xp, lv: 1 + Math.floor(xp / 100), pct: xp % 100 }; };
const GRAD = [['#c1272d', '#6e1021'], ['#6a3fb5', '#2e1a63'], ['#2b6fd6', '#183a80'], ['#1f8f78', '#0f4a4a'], ['#c0702a', '#5c2a14'], ['#3c4fb0', '#1a2260'], ['#b0286b', '#5a1038'], ['#4a8a1f', '#1f4a14'], ['#8a6a1f', '#3d2c0a']];
const gradOf = g => { const c = GRAD[GAMES.indexOf(g) % GRAD.length]; return `--g1:${c[0]};--g2:${c[1]}`; };
const shortT = g => g.title.split(' / ')[0];
const miniCard = (r, s, st) => `<span class="pc ${s === '♥' || s === '♦' ? 'red' : ''}" style="${st}"><b class="cv">${r}<i>${s}</i></b><span class="st">${s}</span></span>`;
const ago = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'baru saja' : m < 60 ? m + ' menit lalu' : m < 1440 ? Math.round(m / 60) + ' jam lalu' : Math.round(m / 1440) + ' hari lalu'; };

const themeIcon = () => document.documentElement.dataset.theme === 'dark' ? '☀️' : '🌙';

function matches(g) {
  const pl = { all: () => true, '9-10': x => x.sup.includes(9) || x.sup.includes(10) }[F.pl] || (x => x.sup.includes(+F.pl));
  if (!pl(g)) return false;
  if (F.cat === 'bot') { if (!g.play) return false; } else if (F.cat !== 'all' && g.cat !== F.cat) return false;
  if (F.mode === 'bot' && !g.play) return false;
  if (F.mode === 'plain' && g.play) return false;
  if (F.q.trim()) {
    const txt = [g.title, g.sub, g.goal, g.cat, g.players, ...g.tags, ...g.ex.flatMap(b => [b.t, ...b.rows.map(r => r[1])]), ...(g.walk ? g.walk.steps.flatMap(s => [s[0], s[2]]) : []), ...g.sections.flatMap(s => [s.h, ...s.items.flatMap(i => typeof i === 'string' ? [i] : [i.t, ...i.sub])])].map(plain).join(' ');
    return fold(txt).includes(fold(F.q.trim()));
  }
  return true;
}
const LV = { Mudah: 0, Sedang: 1, Sulit: 2 };
function sortList(list) {
  const a = list.slice(), mins = g => parseInt(g.time) || 0;
  if (F.sort === 'az') a.sort((x, y) => shortT(x).localeCompare(shortT(y), 'id'));
  else if (F.sort === 'time') a.sort((x, y) => mins(x) - mins(y));
  else if (F.sort === 'level') a.sort((x, y) => (LV[x.level] ?? 1) - (LV[y.level] ?? 1));
  else a.sort((x, y) => (y.play ? 1 : 0) - (x.play ? 1 : 0));
  return a;
}
function tileHtml(g) {
  const fv = favs().includes(g.id), fan = [['K', '♥', 'left:calc(50% - 56px);transform:rotate(-14deg)'], ['A', '♠', 'left:calc(50% + 14px);transform:rotate(12deg)']].map(c => miniCard(...c)).join('');
  return `<article class="tile" style="${gradOf(g)}" data-act="open" data-id="${g.id}" data-tab="rules" tabindex="0" role="button" aria-label="Buka ${esc(g.title)}">
    <button class="t-fav ${fv ? 'on' : ''}" data-act="fav" data-id="${g.id}" aria-label="${fv ? 'Hapus dari favorit' : 'Tambah ke favorit'}">${fv ? '♥' : '♡'}</button>${g.play ? '<span class="t-bot">🎮 Bot</span>' : ''}
    <div class="t-art">${fan}<span class="em2">${g.emoji}</span></div>
    <div class="t-info"><b>${esc(shortT(g))}</b><small>${esc(g.players)} · ${esc(g.level)}</small></div><span class="t-go">›</span></article>`;
}
function catSideHtml() {
  const cats = [['all', '🎴', 'Semua'], ['bot', '🎮', 'Bisa dimainkan'], ['Strategi', '♠️', 'Strategi'], ['Party', '🎉', 'Party / Bluffing'], ['Tim', '👥', 'Tim']];
  return cats.map(([v, ic, l]) => `<button class="${F.cat === v ? 'on' : ''}" data-act="fcat" data-v="${v}"><span>${ic}</span>${l}</button>`).join('');
}
function updateList() {
  const list = sortList(GAMES.filter(matches));
  const c = $('#count'); if (c) c.textContent = `${list.length} dari ${GAMES.length} permainan`;
  const l = $('#list'); if (l) l.innerHTML = list.length ? list.map(tileHtml).join('') : `<div class="empty" style="grid-column:1/-1">🃏<b>Tidak ada yang cocok</b>Ubah filter atau kata kunci pencarian.<br><br><button class="btn" data-act="freset">Reset filter</button></div>`;
  const cs = $('#catside'); if (cs) cs.innerHTML = catSideHtml();
  if (sheetKind === 'filter') { const b = $('#sheetBody'); if (b) b.innerHTML = filterHtml(); }
}
function filterHtml() {
  const pls = [['all', 'Semua'], ...[2, 3, 4, 5, 6, 7, 8].map(n => [String(n), String(n)]), ['9-10', '9–10']];
  const ch = (act, cur_, arr) => `<div class="chips-row" style="flex-wrap:wrap;padding-top:6px">${arr.map(([v, l]) => `<button class="fchip ${cur_ === v ? 'on' : ''}" data-act="${act}" data-v="${v}">${l}</button>`).join('')}</div>`;
  return `<div class="set"><span class="lbl">Mode permainan</span>${ch('fmode', F.mode, [['all', 'Semua'], ['bot', 'Bisa lawan Bot'], ['plain', 'Aturan & skor saja']])}</div>
  <div class="set"><span class="lbl">Jumlah pemain</span>${ch('fpl', F.pl, pls)}</div>
  <div class="set"><span class="lbl">Urutkan</span>${ch('fsort', F.sort, [['bot', 'Bisa dimainkan dulu'], ['az', 'Nama A–Z'], ['time', 'Durasi tercepat'], ['level', 'Level termudah']])}</div>`;
}
function startGame(g) { go({ n: 'game', id: g.id, tab: g.play ? 'play' : 'board' }); }
function homeView() {
  app.className = 'wrap wide';
  const act = GAMES.filter(hasProgress), bots = GAMES.filter(g => g.play), st = stats(), rc = jget('rd_recent', []).map(e => GAMES.find(g => g.id === e.id)).filter(Boolean), last = rc[0];
  app.innerHTML = `<section class="bh"><div class="bh-top"><span class="bh-logo">♠</span><b>RemiDeck</b><button class="ib" data-act="theme" aria-label="Ganti tema">${themeIcon()}</button><button class="ib av" data-act="nav" data-n="set" aria-label="Profil">🧑‍💼</button></div>
    <h1>Selamat Datang,<br>${esc(pname())}!</h1><p>Ayo main kartu, nikmati keseruannya!</p>
    <button class="bsearch" data-act="nav" data-n="cat"><i>🔍</i>Cari permainan…</button></section>
  <section class="promo"><div><h2>Rasakan Serunya Permainan Remi!</h2><p>${GAMES.length} permainan dalam satu aplikasi: aturan resmi, skor, dan lawan Bot.</p><button class="btn" data-act="nav" data-n="cat">Jelajahi Sekarang →</button></div>
    <div class="p-art">${miniCard('A', '♠', 'left:2%;top:26px;transform:rotate(-16deg)')}${miniCard('K', '♥', 'left:30%;top:8px;transform:rotate(-3deg)')}${miniCard('Q', '♣', 'left:56%;top:24px;transform:rotate(12deg)')}</div></section>
  ${act.length ? `<div class="resume"><b>Lanjutkan skor:</b>${act.map(g => `<button data-act="open" data-id="${g.id}" data-tab="board">${g.emoji} ${esc(shortT(g))}</button>`).join('')}</div>` : ''}
  ${last ? `<div class="sec-h"><h2>Lanjutkan Permainan</h2><button data-act="nav" data-n="lib" data-lt="recent">Lihat Semua ›</button></div><div class="cont" style="${gradOf(last)}"><span class="th">${last.emoji}</span><div class="rb"><b>${esc(shortT(last))}</b><small>${last.play ? 'Lawan Bot' : 'Papan skor'} · ${esc(last.level)}</small></div><button class="btn primary" data-act="start" data-id="${last.id}">Lanjutkan</button></div>` : ''}
  <div class="sec-h"><h2>Game Populer</h2><button data-act="nav" data-n="cat">Lihat Semua ›</button></div><div class="hs">${bots.map(tileHtml).join('')}</div>
  <div class="stats-r"><div class="st-b"><b>${st.r}</b><span>Ronde dimainkan</span></div><div class="st-b"><b>${st.w}</b><span>Ronde dimenangkan</span></div><div class="st-b"><b>${favs().length}</b><span>Game favorit</span></div></div>
  <footer class="f">Data tersimpan di perangkat ini · ${persistOK ? 'penyimpanan otomatis aktif' : 'penyimpanan permanen tidak tersedia di sini'}</footer>`;
}
function catView() {
  app.className = 'wrap wide';
  app.innerHTML = `<header class="pgt"><button class="icon" data-act="nav" data-n="home" aria-label="Kembali">←</button><h1>Jelajahi Permainan</h1><div class="search"><input id="q" type="search" placeholder="Cari permainan atau aturan…" autocomplete="off" value="${esc(F.q)}"></div><button class="icon" data-act="filter" aria-label="Filter & urutkan">⚙️</button></header>
  <div class="cat-wrap"><div class="cat-side" id="catside"></div><div><div class="count" id="count" style="margin-top:0"></div><div class="tiles" id="list"></div></div></div>`;
  updateList();
}
let libTab = 'fav';
function libView() {
  app.className = 'wrap wide';
  const tabs = [['fav', '♥ Game Favorit'], ['recent', 'Riwayat Main'], ['arch', 'Arsip Skor']];
  let body = '';
  if (libTab === 'fav') { const f = favs().map(id => GAMES.find(g => g.id === id)).filter(Boolean); body = f.map(g => `<div class="favrow" style="${gradOf(g)}" data-act="open" data-id="${g.id}" data-tab="rules"><span class="th">${g.emoji}</span><div class="rb"><b>${esc(shortT(g))}</b><small>${esc(g.players)} · ${esc(g.level)}</small></div><button class="btn primary" data-act="start" data-id="${g.id}">Main</button></div>`).join('') + (f.length ? '' : '<div class="favhint"><i>♡</i><b>Belum ada game favorit</b>Tambahkan game ke favorit agar mudah diakses nanti.</div>') + `<button class="btn" style="width:100%;margin-top:6px" data-act="nav" data-n="cat">＋ Jelajahi Game</button>`; }
  else if (libTab === 'recent') { const r = jget('rd_recent', []).filter(e => GAMES.find(g => g.id === e.id)); const st = stats(); body = r.length ? r.map(e => { const g = GAMES.find(x => x.id === e.id), gs = st.g[g.id] || { r: 0, w: 0 }; return `<div class="rrow"><span class="em">${g.emoji}</span><div class="rb"><b>${esc(shortT(g))}</b><small>${ago(e.t)} · ${gs.r} ronde · ${gs.w} menang</small></div><button class="btn primary" data-act="start" data-id="${g.id}">Main</button></div>`; }).join('') : `<div class="empty">🕒<b>Belum ada riwayat</b>Main satu ronde lawan Bot, nanti muncul di sini.</div>`; }
  else { const a = archGet(); body = a.length ? a.slice(0, 6).map(archItem).join('') + `<button class="btn" style="width:100%;margin-top:8px" data-act="arch">📚 Kelola semua arsip (${a.length})</button>` : `<div class="empty">📚<b>Belum ada arsip</b>Tekan "Game baru" di papan skor, hasil game lama tersimpan di sini.</div>`; }
  app.innerHTML = `<header class="pgt"><h1>Favorit Saya</h1></header><div class="sub-tabs">${tabs.map(([v, l]) => `<button class="${libTab === v ? 'on' : ''}" data-act="libtab" data-v="${v}">${l}</button>`).join('')}</div>${body}`;
}
const BADGES = () => [
  { ic: '🎯', t: 'Langkah Pertama', d: 'Selesaikan 1 ronde lawan Bot', v: s => s.r, max: 1 },
  { ic: '🏅', t: 'Menang Perdana', d: 'Menangkan 1 ronde', v: s => s.w, max: 1 },
  { ic: '🔥', t: 'Jago Kandang', d: 'Menangkan 10 ronde', v: s => s.w, max: 10 },
  { ic: '⏳', t: 'Maraton', d: 'Mainkan 25 ronde', v: s => s.r, max: 25 },
  { ic: '🧭', t: 'Petualang', d: 'Coba 3 permainan berbeda', v: s => Object.keys(s.g).length, max: 3 },
  { ic: '🌍', t: 'Kolektor', d: `Coba semua ${GAMES.filter(g => g.play).length} permainan yang bisa dimainkan`, v: s => Object.keys(s.g).length, max: GAMES.filter(g => g.play).length },
  { ic: '❤️', t: 'Penggemar', d: 'Favoritkan 3 permainan', v: () => favs().length, max: 3 },
  { ic: '👑', t: 'Ahli', d: 'Menang 5 kali di satu permainan', v: s => Math.max(0, ...Object.values(s.g).map(x => x.w)), max: 5 }
];
function achView() {
  app.className = 'wrap wide';
  const st = stats(), x = xpInfo(), bd = BADGES(), got = bd.filter(b => b.v(st) >= b.max).length, rate = st.r ? Math.round(st.w / st.r * 100) : 0;
  const per = Object.entries(st.g).map(([id, v]) => [GAMES.find(g => g.id === id), v]).filter(a => a[0]).sort((a, b) => b[1].r - a[1].r);
  app.innerHTML = `<header class="pgt"><button class="icon" data-act="nav" data-n="set" aria-label="Kembali">←</button><h1>Prestasi</h1></header>
  <div class="card setc"><div class="setrow"><div style="display:flex;gap:12px;align-items:center"><span class="av2" style="width:52px;height:52px;font-size:26px">🧑‍💼</span><div><b style="font-size:17px">${esc(pname())}</b><small>Level ${x.lv} · ${x.pct}/100 XP menuju level ${x.lv + 1}</small></div></div><span class="pill gold">🏆 ${got}/${bd.length} lencana</span></div><div class="xp"><i style="width:${x.pct}%"></i></div><small style="color:var(--muted)">XP: 10 per ronde dimainkan, +20 per ronde dimenangkan, hanya dari permainan lawan Bot.</small></div>
  <div class="stats-r"><div class="st-b"><b>${st.r}</b><span>Ronde</span></div><div class="st-b"><b>${st.w}</b><span>Menang</span></div><div class="st-b"><b>${rate}%</b><span>Persentase menang</span></div></div>
  <div class="sec-h"><h2>Lencana</h2></div><div class="badges">${bd.map(b => { const v = Math.min(b.max, b.v(st)), ok = v >= b.max; return `<div class="bd ${ok ? 'got' : 'lock'}"><i>${b.ic}</i><b>${b.t}</b><small>${b.d}</small><div class="xp"><i style="width:${Math.round(v / b.max * 100)}%"></i></div><small>${v}/${b.max}</small></div>`; }).join('')}</div>
  ${per.length ? `<div class="sec-h"><h2>Per permainan</h2></div>${per.map(([g, v]) => `<div class="rrow"><span class="em">${g.emoji}</span><div class="rb"><b>${esc(shortT(g))}</b><small>${v.r} ronde · ${v.w} menang (${Math.round(v.w / v.r * 100)}%)</small><div class="xp"><i style="width:${Math.round(v.w / v.r * 100)}%"></i></div></div></div>`).join('')}` : ''}`;
}
let statArm = false;
function setView() {
  app.className = 'wrap wide';
  const dark = document.documentElement.dataset.theme === 'dark', lite = store.get('rd_lite') === '1', x = xpInfo();
  const sx = stats(), rt = sx.r ? Math.round(sx.w / sx.r * 100) : 0;
  app.innerHTML = `<section class="ph"><span class="av2">🧑‍💼</span><div style="flex:1;min-width:0"><b>${esc(pname())}</b><small>Level ${x.lv} · ${x.pct}/100 XP</small><div class="xp"><i style="width:${x.pct}%"></i></div></div></section>
  <div class="pstats"><div><i>🎮</i><b>${sx.r}</b><span>Total Main</span></div><div><i>🏆</i><b>${sx.w}</b><span>Menang</span></div><div><i>⭐</i><b>${rt}%</b><span>Persen Menang</span></div></div>
  <div class="menu"><button data-act="nav" data-n="lib"><i>♥</i>Permainan Favorit<em>›</em></button><button data-act="nav" data-n="ach"><i>🏆</i>Prestasi & Lencana<em>›</em></button><button data-act="arch"><i>📚</i>Arsip Skor<em>›</em></button></div>
  <h2 style="font-size:18px;margin:6px 0 10px">Pengaturan</h2>
  <div class="card setc"><h3>Akun</h3><div style="display:flex;gap:12px;align-items:center"><span class="av2" style="width:52px;height:52px;font-size:26px">🧑‍💼</span><div style="flex:1"><input class="nm" id="pname" maxlength="20" value="${esc(pname())}" aria-label="Nama profil"><div class="xp"><i style="width:${x.pct}%"></i></div><small style="color:var(--muted)">Level ${x.lv}</small></div></div></div>
  <div class="card setc"><h3>Tampilan</h3><div class="seg" style="margin:0"><button class="${dark ? 'on' : ''}" data-act="theme-set" data-v="dark">🌙 Gelap</button><button class="${dark ? '' : 'on'}" data-act="theme-set" data-v="light">☀️ Terang</button></div>
    <div class="setrow"><div><b>Mode hemat animasi</b><small>Matikan kartu terbang dan efek gerak di meja</small></div><button class="tg ${lite ? 'on' : ''}" data-act="lite" role="switch" aria-checked="${lite}" aria-label="Mode hemat animasi"></button></div></div>
  <div class="card setc"><h3>Data</h3><div class="setrow"><div><b>Penyimpanan</b><small>${persistOK ? 'Tersimpan otomatis di perangkat ini' : 'Hanya untuk sesi ini (penyimpanan tidak tersedia)'}</small></div></div>
    <button class="btn danger" data-act="stat-reset">${statArm ? 'Yakin? Ketuk lagi untuk hapus statistik & riwayat' : '🗑 Reset statistik, riwayat & favorit'}</button><button class="btn" data-act="arch">📚 Arsip skor</button></div>
  <div class="card setc"><h3>Tentang</h3><p style="font-size:13.5px;color:var(--muted)">RemiDeck · ${GAMES.length} permainan, ${GAMES.filter(g => g.play).length} bisa dimainkan lawan Bot. Aturan mengikuti teks resmi yang kamu berikan.</p></div>`;
}
const navHtml = () => {
  const on = route.n === 'game' ? 'cat' : route.n === 'ach' ? 'set' : route.n, x = xpInfo();
  return `<div class="nv-brand"><b>♠</b>RemiDeck</div>` + [['home', '🏠', 'Beranda'], ['cat', '🎴', 'Games'], ['lib', '♡', 'Favorit'], ['set', '👤', 'Profil']].map(([n, ic, l]) => `<button class="nv ${on === n ? 'on' : ''}" data-act="nav" data-n="${n}"><i>${ic}</i>${l}</button>`).join('') + `<div class="nv-prof"><span class="av2">🧑‍💼</span><div style="flex:1"><b>${esc(pname())}</b><small>Lv. ${x.lv}</small><div class="xp"><i style="width:${x.pct}%"></i></div></div></div>`;
};

function listHtml(items) {
  return '<ul>' + items.map(i => typeof i === 'string' ? `<li>${md(i)}</li>` : `<li>${md(i.t)}<ul>${i.sub.map(s => `<li>${md(s)}</li>`).join('')}</ul></li>`).join('') + '</ul>';
}
function cardsHtml(str) {
  return '<div class="cards">' + str.split(/\s+/).filter(Boolean).map(t => {
    if (t === '|') return '<i class="gp"></i>';
    if (t === '??') return '<span class="pc back" role="img" aria-label="kartu tertutup"></span>';
    const m = t.match(/^(10|[2-9AJQK])([♠♥♦♣])$/);
    if (!m) return `<span class="op">${esc(t)}</span>`;
    const red = m[2] === '♥' || m[2] === '♦';
    return `<span class="pc ${red ? 'red' : ''}" role="img" aria-label="${m[1]} ${m[2]}"><b class="cv">${m[1]}<i>${m[2]}</i></b><span class="st">${m[2]}</span></span>`;
  }).join('') + '</div>';
}
function exHtml(g) {
  if (!g.ex || !g.ex.length) return '';
  return `<details class="card sec" open><summary><span class="n">🎴</span>Contoh kartu<span class="chev">⌄</span></summary><div class="sec-b ex">${g.ex.map(b => `<div><h4>${esc(b.t)}</h4>${b.rows.map(([c, l, ok]) => `<div class="exr">${c ? cardsHtml(c) : ''}<div class="exl ${ok === 1 ? 'ok' : ok === 0 ? 'no' : ''}">${ok === 1 ? '✓ ' : ok === 0 ? '✗ ' : ''}${esc(l)}</div></div>`).join('')}</div>`).join('')}</div></details>`;
}
function rulesView(g) {
  const fv = favs().includes(g.id), gs = stats().g[g.id];
  return `<section class="dt" style="${gradOf(g)}"><div class="dt-art">${miniCard('K', '♥', 'left:calc(50% - 82px);transform:rotate(-15deg)')}${miniCard('Q', '♣', 'left:calc(50% + 20px);transform:rotate(13deg)')}<span class="em2">${g.emoji}</span></div>
    <div class="dt-body"><h2>${esc(shortT(g))}</h2><div class="dstats"><div><i>👥</i><b>${g.players}</b>Pemain</div><div><i>📶</i><b>${g.level}</b>Level</div><div><i>⏱</i><b>${g.time}</b>Durasi</div></div><div class="pillrow"><span>👥 ${g.players}</span><span>${esc(g.cat)}</span><span class="lvl">${g.level}</span><span>⏱ ${g.time}</span><span>🃏 ${g.decks}</span></div>
    <p class="goal">${esc(g.goal)}</p>${gs ? `<p style="font-size:13px;color:var(--muted)">Catatanmu: ${gs.r} ronde dimainkan · ${gs.w} menang</p>` : ''}
    <div class="dt-act"><button class="btn primary" data-act="start" data-id="${g.id}">▶ Mulai Permainan</button><button class="icon fv ${fv ? 'on' : ''}" data-act="fav" data-id="${g.id}" aria-label="Favorit">${fv ? '♥' : '♡'}</button><button class="icon" data-act="copy-wa" aria-label="Salin format WA">📤</button></div>
    <div class="feat"><span>Aturan resmi</span>${g.play ? '<span>Main lawan Bot</span>' : ''}<span>Papan skor</span></div>
    <div class="tags" style="margin-top:0">${g.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div></div></section>
  ${g.sections.map((s, i) => `<details class="card sec" ${i < 1 ? 'open' : ''}><summary><span class="n">${i + 1}</span>${esc(s.h)}<span class="chev">⌄</span></summary><div class="sec-b">${listHtml(s.items)}</div></details>`).join('')}
  ${exHtml(g)}
  ${walkHtml(g)}
  <div class="rules-act"><button class="btn" data-act="copy-wa">📋 Salin format WA</button><button class="btn primary" data-act="tab" data-tab="board">🏆 Buka skor</button></div>`;
}

function rowHtml(g, r, i) {
  const sym = r.sym || (r.lead ? '👑' : r.rank);
  const acts = g.kind === 'ev' && g.acts ? g.acts(r.p) : '';
  return `<article class="row ${r.lead ? 'lead' : ''} ${r.dim ? 'dim' : ''}" data-pid="${r.p.id}">
    <div class="row-main"><span class="rk">${sym}</span><div class="who"><b>${esc(r.p.name)}</b>${r.chips ? `<div class="chips">${r.chips}</div>` : ''}</div>
    <div class="val ${r.tone || ''}"><span class="v num">${r.valueText}</span>${r.unit ? `<span class="u">${r.unit}</span>` : ''}</div></div>
    ${r.progress != null ? `<div class="bar"><i style="width:${Math.max(0, Math.min(100, Math.round(r.progress * 100)))}%"></i></div>` : ''}
    ${r.extra || ''}${acts ? `<div class="acts">${acts}</div>` : ''}</article>`;
}
function boardView(g) {
  const rows = g.rows(), win = g.winner ? g.winner() : null, n = S.rounds.length;
  const hint = g.hint ? g.hint() : '';
  return `<div class="strip"><span class="pill">${g.kind === 'sheet' ? 'Ronde ' + (n + 1) : 'Catatan: ' + n}</span>${S.settings.target ? `<span class="pill gold">🎯 Target ${S.settings.target}</span>` : ''}<span class="pill ${persistOK ? 'ok' : 'warn'}">${persistOK ? '● Tersimpan otomatis' : 'Hanya sesi ini'}</span></div>
  <div class="tb"><button class="btn" data-act="undo" ${stack.length ? '' : 'disabled'}><span>↩</span>Urungkan</button><button class="btn" data-act="tools"><span>🎲</span>Alat</button><button class="btn" data-act="table"><span>📺</span>Mode Meja</button><button class="btn" data-act="settings"><span>⚙️</span>Atur</button></div>
  ${win ? `<div class="banner"><span>🏆 ${esc(win)} juara!</span><button class="btn primary" data-act="newgame">Game baru</button></div>` : ''}
  ${g.top ? g.top() : ''}
  ${hint ? `<div class="hint">${hint.split('\n').map(l => `<div>${md(l)}</div>`).join('')}</div>` : ''}
  <section class="lb">${rows.map((r, i) => rowHtml(g, r, i)).join('')}</section>
  ${g.series ? chartHtml(g) : ''}
  ${g.kind === 'sheet' ? `<div class="dock"><button class="btn primary lg" data-act="round-open">＋ Catat Ronde ${n + 1}</button></div>` : ''}
  ${n ? `<details class="card hist" id="hist" ${histOpen ? 'open' : ''}><summary>📜 Riwayat (${n})</summary>${S.rounds.slice().reverse().map((r, i) => `<div class="h-i"><div><b>${g.kind === 'sheet' ? 'Ronde ' + (n - i) : '#' + (n - i)}</b><div class="chips">${g.hist(r)}</div></div><button class="x" data-act="rd-edit" data-id="${r.id}" aria-label="Ubah catatan">✏️</button><button class="x" data-act="rd-del" data-id="${r.id}" aria-label="Hapus catatan">✕</button></div>`).join('')}</details>` : ''}
  ${archBoardHtml(g)}`;
}
function gameView() {
  const g = cur, tab = route.tab;
  app.className = 'wrap';
  app.innerHTML = `<header class="gh" id="gh"><div class="gh-row"><button class="icon" data-act="nav" data-n="cat" aria-label="Kembali">←</button><div class="gh-t"><h1>${g.emoji} ${esc(g.title)}</h1><p>${g.players} · ${g.decks} · ${g.time}</p></div><button class="icon" data-act="theme" aria-label="Ganti tema">${themeIcon()}</button></div>
  <div class="seg ${g.play ? 's3' : ''}"><button data-act="tab" data-tab="rules" class="${tab === 'rules' ? 'on' : ''}">📖 Aturan</button>${g.play ? `<button data-act="tab" data-tab="play" class="${tab === 'play' ? 'on' : ''}">🎮 Main${playDot(g) ? ' ●' : ''}</button>` : ''}<button data-act="tab" data-tab="board" class="${tab === 'board' ? 'on' : ''}">🏆 Skor${S.rounds.length ? ' ●' : ''}</button></div></header>
  <div id="body">${tab === 'play' && g.play ? playView() : tab === 'rules' ? rulesView(g) : boardView(g)}</div>`;
  updateStuck();
  if (tab === 'play') { plTick(); rmTick(); mmTick(); shTick(); cbTick(); spTick(); klTick(); chTick(); htTick(); }
}
function renderView() {
  const y = window.scrollY;
  ({ home: homeView, cat: catView, lib: libView, ach: achView, set: setView }[route.n] || gameView)();
  document.body.classList.toggle('ingame', route.n === 'game');
  const nv = $('#nav'); if (nv) nv.innerHTML = navHtml();
  window.scrollTo(0, y);
  renderTT();
}
function renderTT() {
  const el = $('#tt');
  if (!(tt && route.n === 'game' && route.tab === 'board')) { el.hidden = true; document.body.classList.remove('noscroll'); return; }
  const g = cur, rows = g.rows(), win = g.winner ? g.winner() : null;
  el.hidden = false; document.body.classList.add('noscroll');
  el.innerHTML = `<div class="tt-in"><div class="tt-h"><h2>${g.emoji} ${esc(g.title)}${S.settings.target ? ' · 🎯 ' + S.settings.target : ''}</h2><button class="btn" data-act="ttclose">✕ Tutup</button></div>
  ${win ? `<div class="banner"><span>🏆 ${esc(win)} juara!</span></div>` : ''}
  ${rows.map(r => `<div class="tt-r ${r.lead ? 'lead' : ''}"><span class="rk" style="width:44px;height:44px;font-size:18px">${r.sym || (r.lead ? '👑' : r.rank)}</span><span class="nm">${esc(r.p.name)}</span><span class="v num ${r.tone === 'neg' ? 'neg' : ''}">${r.valueText}</span></div>`).join('')}</div>`;
}
function updateStuck() { const h = $('#gh'); if (h) h.classList.toggle('stuck', window.scrollY > 4); }


/* ============================================================
   MAIN LAWAN BOT — PRESIDENT
============================================================ */
/*PLENGINE*/
const PR = ['3','4','5','6','7','8','9','10','J','Q','K','A','2'], SUITS = ['♠','♥','♦','♣'], BOTN = ['Andi','Budi','Citra','Dedi','Eka','Fani','Gita'];
let PL = null, plTimer = null, plArm = false, plCfg = { n: 4, rev: false };
GAMES.find(g => g.id === 'president-daifugo').play = true;
const plClear = () => { clearTimeout(plTimer); plTimer = null; };
const pwn = r => PR.indexOf(r);
const pw = r => PL && PL.rev ? 12 - pwn(r) : pwn(r);
const isRed = s => s === '♥' || s === '♦';
const plLbl = cs => cs.map(c => c.r + c.s).join(' ');
const plName = i => PL.names[i];
const plSort = h => h.sort((a, b) => pw(a.r) - pw(b.r) || SUITS.indexOf(a.s) - SUITS.indexOf(b.s));
const plLog = m => { casinoLog(PL.names, m); PL.log.push(m); if (PL.log.length > 40) PL.log.shift(); };
const plActive = () => PL.hands.map((h, i) => h.length ? i : -1).filter(i => i >= 0);
const plNext = p => { for (let k = 1; k <= PL.n; k++) { const i = (p + k) % PL.n; if (PL.hands[i].length) return i; } return p; };
function plDeck(n) {
  const dk = n >= 7 ? 2 : 1, d = []; let id = 0; const RID = typeof rid === 'function' ? rid : () => id++;
  for (let k = 0; k < dk; k++) for (const s of SUITS) for (const r of PR) d.push({ id: RID(), r, s });
  for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}
function plNew(n, rev) {
  PL = { n, revOpt: !!rev && n < 7, names: ['Kamu', ...BOTN.slice(0, n - 1).map(x => 'Bot ' + x)], score: Array(n).fill(0), round: 0, prev: null, order: [], phase: 'play', log: [], rev: false, sel: [], hands: [], top: null, turn: 0, last: -1, pass: 0, must: null, pend: null };
  plDeal(); plStart();
}
function plDeal() {
  PL.rev = false; PL.round++; PL.top = null; PL.last = -1; PL.pass = 0; PL.order = []; PL.sel = []; PL.must = null; PL.pend = null; PL.phase = 'play';
  const d = plDeck(PL.n); PL.hands = Array.from({ length: PL.n }, () => []);
  d.forEach((c, i) => PL.hands[i % PL.n].push(c)); PL.hands.forEach(plSort);
}
function plStart() {
  PL.phase = 'play';
  if (!PL.prev) {
    for (let p = 0; p < PL.n; p++) { const c = PL.hands[p].find(x => x.r === '3' && x.s === '♠'); if (c) { PL.turn = p; PL.must = c.id; break; } }
    plLog(`▶️ ${plName(PL.turn)} pegang 3♠ dan jalan duluan.`);
  } else { PL.turn = PL.prev[0]; plLog(`👑 ${plName(PL.turn)} (President) jalan duluan.`); }
  if (PL.turn === 0 && PL.must != null) PL.sel = [PL.must];
}
function plMove(from, to, cards) {
  cards.forEach(c => { const i = PL.hands[from].findIndex(x => x.id === c.id); if (i >= 0) PL.hands[from].splice(i, 1); PL.hands[to].push(c); });
  plSort(PL.hands[from]); plSort(PL.hands[to]);
}
function plRitual() {
  const n = PL.n, o = PL.prev, k = n === 3 ? 1 : 2, pairs = [[o[n - 1], o[0], k]];
  if (n >= 4) pairs.push([o[n - 2], o[1], 1]);
  pairs.forEach(([g, r, kk]) => { const best = PL.hands[g].slice().sort((a, b) => pwn(b.r) - pwn(a.r)).slice(0, kk); plMove(g, r, best); plLog(`💩 ${plName(g)} menyerahkan ${plLbl(best)} ke ${plName(r)}.`); });
  pairs.forEach(([g, r, kk]) => {
    if (r === 0) { PL.pend = { to: g, k: kk }; return; }
    const worst = PL.hands[r].slice().sort((a, b) => pwn(a.r) - pwn(b.r)).slice(0, kk); plMove(r, g, worst); plLog(`👑 ${plName(r)} membalas ${plLbl(worst)} ke ${plName(g)}.`);
  });
  if (PL.pend) PL.phase = 'ritual'; else plStart();
}
function plOptions(p) {
  const g = {}; PL.hands[p].forEach(c => (g[c.r] = g[c.r] || []).push(c));
  if (!PL.top) return PL.must != null ? ['3'] : Object.keys(g);
  const c = PL.top.cards.length, tp = pw(PL.top.cards[0].r);
  return Object.keys(g).filter(r => g[r].length >= c && pw(r) > tp);
}
function plValid(cards) {
  if (!cards.length) return 'Pilih kartu dulu';
  if (cards.length > 4) return 'Maksimal 4 kartu kembar';
  if (!cards.every(c => c.r === cards[0].r)) return 'Semua kartu harus angka sama';
  if (PL.must != null && !cards.some(c => c.id === PL.must)) return 'Langkah pertama wajib menyertakan 3♠';
  if (PL.top) {
    if (cards.length !== PL.top.cards.length) return 'Harus ' + PL.top.cards.length + ' lembar, sama dengan meja';
    if (pw(cards[0].r) <= pw(PL.top.cards[0].r)) return 'Angkanya harus lebih tinggi dari meja';
  }
  return null;
}
function plClearTable(p, why) {
  PL.top = null; PL.pass = 0; PL.turn = PL.hands[p].length ? p : plNext(p);
  plLog(`🧹 Meja dibersihkan (${why}). ${plName(PL.turn)} membuka bebas.`);
}
function plPlay(p, cards) {
  const h = PL.hands[p]; cards.forEach(c => h.splice(h.findIndex(x => x.id === c.id), 1));
  PL.top = { by: p, cards }; PL.last = p; PL.pass = 0; PL.must = null; if (p === 0) PL.sel = [];
  plLog(`${plName(p)} main ${plLbl(cards)}`);
  if (PL.revOpt && !PL.rev && cards.length === 4) { PL.rev = true; PL.hands.forEach(plSort); plLog('🔥 REVOLUSI! 3 jadi terkuat, 2 jadi terlemah sampai ronde berakhir.'); }
  if (!h.length) { PL.order.push(p); plLog(`🏁 ${plName(p)} habis kartu (peringkat ${PL.order.length}).`); }
  const act = plActive();
  if (act.length <= 1) { if (act.length === 1) PL.order.push(act[0]); return plEnd(); }
  if (pw(cards[0].r) === 12) plClearTable(p, 'kartu tertinggi'); else PL.turn = plNext(p);
}
function plPass(p) {
  PL.pass++; plLog(`${plName(p)} pass`);
  const need = plActive().length - (PL.hands[PL.last].length ? 1 : 0);
  if (PL.pass >= need) plClearTable(PL.last, 'semua pass'); else PL.turn = plNext(p);
}
function plEnd() {
  PL.phase = 'roundend'; PL.top = null;
  PL.order.forEach((p, i) => { PL.score[p] += presRank(i, PL.n).pts; });
  statRound('president-daifugo', PL.order[0] === 0);
  plLog(`🏁 Ronde ${PL.round} selesai.`);
}
function plBot(p) {
  const h = PL.hands[p], g = {};
  h.forEach(c => (g[c.r] = g[c.r] || []).push(c));
  const ranks = Object.keys(g).sort((a, b) => pw(a) - pw(b));
  const minOpp = Math.min(...plActive().filter(x => x !== p).map(x => PL.hands[x].length));
  if (!PL.top) {
    if (PL.must != null) { const r = h.find(c => c.id === PL.must).r; return g[r].slice().sort((a, b) => (b.id === PL.must) - (a.id === PL.must)).slice(0, 4); }
    if (PL.revOpt && !PL.rev) {
      const q = ranks.find(r => g[r].length >= 4), strong = h.filter(c => pwn(c.r) >= 9).length;
      if (q && strong <= 2 && h.length >= 8) return g[q].slice(0, 4);
    }
    const r = ranks[0]; let k = Math.min(g[r].length, 4); if (k >= 4 && PL.revOpt && !PL.rev) k = 3;
    return g[r].slice(0, k);
  }
  const c = PL.top.cards.length, tp = pw(PL.top.cards[0].r);
  const cand = ranks.filter(r => g[r].length >= c && pw(r) > tp);
  if (!cand.length) return null;
  const r = cand[0];
  if (h.length > c) {
    if (pw(r) === 12 && h.length > c + 2 && minOpp > 2 && Math.random() < 0.6) return null;
    if (pw(r) >= 10 && tp <= 3 && minOpp > 3 && Math.random() < 0.35) return null;
  }
  return g[r].slice(0, c);
}
/*ENDPLENGINE*/

/* ---- tampilan & alur interaktif ---- */
function plTick() {
  plClear();
  if (!PL || cur.id !== 'president-daifugo' || PL.phase !== 'play' || route.n !== 'game' || route.tab !== 'play') return;
  const p = PL.turn;
  if (p === 0) { if (PL.top && !plOptions(0).length) plTimer = setTimeout(() => { if (PL && PL.phase === 'play' && PL.turn === 0) { plPass(0); plRefresh(); } }, 1200); return; }
  plTimer = setTimeout(() => {
    if (!PL || PL.phase !== 'play' || PL.turn !== p) return;
    const mv = plBot(p); if (mv) plPlay(p, mv); else plPass(p); plRefresh();
  }, 800 + Math.random() * 500);
}

const RK = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];

/* ===== efek casino: kartu terbang, balon ucapan, ticker ===== */
// id kartu diacak (bukan urutan dek) supaya atribut data-id di halaman tidak membocorkan nilai kartu tertutup
const _rids = new Set();
function rid() { let x; do { x = 1 + Math.floor(Math.random() * 2e9); } while (_rids.has(x)); _rids.add(x); return x; }
let _wl = null;
function wakeOn() { try { if (navigator.wakeLock && !_wl) navigator.wakeLock.request('screen').then(l => { _wl = l; l.addEventListener('release', () => { _wl = null; }); }, () => {}); } catch (e) {} }
function wakeOff() { try { _wl && _wl.release(); } catch (e) {} _wl = null; }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && (NET.role === 'host' || NET.role === 'client')) wakeOn(); });
const NET = { toks: {}, lost: {}, gid: null, g: null, n: 4, role: null, peer: null, code: '', conns: {}, names: {}, status: '', evq: [], lobby: false, busy: false, seat: 0, conn: null };
const CASINO = { q: [], prev: new Set(), last: '' };
function casinoLog(names, m) {
  let who = -1, best = 1e9;
  names.forEach((nm, i) => { const k = m.indexOf(nm); if (k >= 0 && k < best) { best = k; who = i; } });
  if (m.startsWith('🃏')) { CASINO.last = ''; who = -1; }
  const ev = { who, text: m, name: who >= 0 ? names[who] : '', cards: m.match(/(?:10|[2-9AJQK])[♠♥♦♣]/g) || [] };
  CASINO.q.push(ev); if (NET.role === 'host' && !NET.lobby) { NET.evq.push(ev); if (NET.evq.length > 30) NET.evq.shift(); }
  if (CASINO.q.length > 12) CASINO.q.shift();
}
const AVS = ['🧑‍💼', '🤖', '🦊', '🐼', '🐯', '🦉', '🐸', '🐙'];
function casinoDress(b) {
  const seats = b.querySelector('.seats'); if (!seats) return;
  const end = b.querySelector('.tbl') || b.querySelector('.dsc'); if (!end) return;
  const felt = document.createElement('div'); felt.className = 'felt'; seats.parentNode.insertBefore(felt, seats);
  let n = seats; while (n) { const nx = n.nextElementSibling, last = n === end; felt.appendChild(n); if (last) break; n = nx; }
  [...seats.children].forEach((el, k) => { el.dataset.seat = k + 1; const a = document.createElement('i'); a.className = 'av'; a.textContent = AVS[(k + 1) % AVS.length]; el.insertBefore(a, el.firstChild); });
  if (CASINO.last) { const t = document.createElement('div'); t.className = 'tkr'; t.textContent = '🗣 ' + CASINO.last; felt.appendChild(t); }
  return felt;
}
function casinoFx(b, evs) {
  const hands = [...b.querySelectorAll('.hand .pc[data-id], .row3 .pc[data-id]')], ids = new Set(hands.map(e => e.dataset.id));
  let i = 0; hands.forEach(e => { if (!CASINO.prev.has(e.dataset.id)) { e.style.setProperty('--i', i++); e.classList.add('deal'); } }); CASINO.prev = ids;
  if (!evs.length || document.body.classList.contains('lite') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  const tbl = b.querySelector('.tbl') || b.querySelector('.dsc'); if (!tbl) return;
  const tr = tbl.getBoundingClientRect(); let d = 0;
  evs.filter(e => e.who >= 0).slice(-3).forEach(e => {
    const seat = b.querySelector(`.seat[data-seat="${e.who}"]`);
    if (seat) { const sy = document.createElement('span'); sy.className = 'say'; sy.textContent = e.text.replace(e.name, '').replace(/^[\s:,.-]+/, '').trim() || e.text; seat.appendChild(sy); setTimeout(() => sy.remove(), 2900); }
    if (!e.cards.length) return;
    const src = e.who === 0 ? (b.querySelector('.hand') || b.querySelector('.row3') || tbl) : seat; if (!src) return;
    const sr = src.getBoundingClientRect(), fl = document.createElement('div'); fl.className = 'fly'; fl.innerHTML = cardsHtml(e.cards.slice(0, 5).join(' ')); document.body.appendChild(fl);
    const fw = fl.offsetWidth, fh = fl.offsetHeight, sx = sr.left + sr.width / 2 - fw / 2, sy2 = sr.top + sr.height / 2 - fh / 2, tx = tr.left + tr.width / 2 - fw / 2, ty = tr.top + tr.height / 2 - fh / 2;
    tbl.classList.add('landing');
    const a = fl.animate([{ transform: `translate(${sx}px,${sy2}px) scale(.5) rotate(-10deg)`, opacity: .2 }, { transform: `translate(${sx + (tx - sx) * .8}px,${sy2 + (ty - sy2) * .8}px) scale(1.15) rotate(3deg)`, opacity: 1, offset: .75 }, { transform: `translate(${tx}px,${ty}px) scale(1) rotate(0)`, opacity: 1 }], { duration: 650, delay: d, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' });
    a.onfinish = () => { fl.remove(); tbl.classList.remove('landing'); }; d += 350;
  });
}
function renderPlay() {
  if (NET.busy) return; // sedang memproses aksi teman: jangan gambar layar host dari sudut pandang kursi teman
  const b = $('#body'); if (!b) return; const y = window.scrollY, evs = CASINO.q.splice(0);
  const lastE = evs.filter(e => e.who >= 0).pop(); if (lastE) CASINO.last = lastE.text;
  b.innerHTML = playView(); casinoDress(b); window.scrollTo(0, y); casinoFx(b, evs);
}
function plRefresh() { if (route.n === 'game' && route.tab === 'play' && cur.id === 'president-daifugo') { renderPlay(); plTick(); } }
const plCard = (c, o = {}) => `<button type="button" class="pc ${isRed(c.s) ? 'red' : ''}${o.sel ? ' sel' : ''}${o.dim ? ' dim' : ''}" data-act="pl-card" data-id="${c.id}" aria-label="${c.r} ${c.s}" aria-pressed="${!!o.sel}"><b class="cv">${c.r}<i>${c.s}</i></b><span class="st">${c.s}</span></button>`;
const plRole = i => PL.prev && PL.prev.indexOf(i) >= 0 ? presRank(PL.prev.indexOf(i), PL.n).l.split(' ')[0] + ' ' : '';
const plResetBtn = () => `<button class="btn" style="width:100%;margin-top:14px" data-act="pl-reset">${plArm ? 'Yakin? Ketuk lagi untuk mulai ulang' : '⚙️ Ganti pengaturan / mulai ulang'}</button>`;

function playView() {
  if (cur.id === 'rummy-500') return rmView();
  if (cur.id === 'mau-mau') return mmView();
  if (cur.id === 'shithead-palace') return shView();
  if (cur.id === 'capsa-banting') return cbView();
  if (cur.id === 'spoons-rebutan') return spView();
  if (cur.id === 'cheat-bohong') return chView();
  if (cur.id === 'hearts-hati') return htView();
  if (cur.id === 'rummy-klasik') return klView();
  if (!PL) return plSetupView();
  if (PL.phase === 'roundend') return plEndView();
  return plTableView();
}
function plSetupView() {
  const n = plCfg.n, rv = n < 7;
  return `<div class="card hero"><p class="goal">Main President lawan Bot dengan aturan resmi yang sama persis dengan tab Aturan. Kamu duduk di kursi pertama dan Bot mengisi sisanya.</p>
    <span class="lbl" style="margin-top:16px">Jumlah pemain (kamu + Bot)</span>
    <div class="chips-row" style="padding-top:0">${[3, 4, 5, 6, 7, 8].map(v => `<button class="fchip ${v === n ? 'on' : ''}" data-act="pl-n" data-v="${v}">${v}</button>`).join('')}</div>
    <p style="margin-top:8px;font-size:13px;color:var(--muted)">${n <= 6 ? '1 dek (52 kartu)' : '2 dek (104 kartu)'} · kamu lawan ${n - 1} Bot</p>
    <button class="btn ${rv && plCfg.rev ? 'soft' : ''}" style="width:100%;margin-top:14px" data-act="pl-rev" ${rv ? '' : 'disabled'}>🔥 Aturan tambahan opsional "Revolusi": ${rv && plCfg.rev ? 'ON' : 'OFF (aturan resmi)'}</button>
    <p style="margin-top:6px;font-size:12.5px;color:var(--muted)">Revolusi hanya untuk 1 dek (3–6 pemain). Empat kartu kembar membalik urutan kekuatan sampai ronde berakhir.</p></div>
    <div class="dock"><button class="btn primary lg" data-act="pl-go">🎮 Mulai Game</button></div>`;
}
function plHint(myTurn, opts) {
  if (PL.phase === 'ritual') return `🔄 **Ritual malak kartu:** pilih **${PL.pend.k}** kartu paling sampah untuk dibalas ke ${plName(PL.pend.to)}.`;
  if (!PL.hands[0].length) return `🏁 Kamu sudah habis kartu (peringkat ${PL.order.indexOf(0) + 1}). Menunggu pemain lain…`;
  if (!myTurn) return `⏳ Giliran **${plName(PL.turn)}**…`;
  if (PL.top) return opts.length ? `🎯 **Giliranmu:** timpa ${PL.top.cards.length} lembar dengan angka lebih tinggi, atau Pass.` : `😅 Tidak ada kartu yang bisa menimpa. Otomatis Pass…`;
  return PL.must != null ? `▶️ **Kamu jalan duluan.** Langkah pertama wajib menyertakan 3♠.` : `▶️ **Giliranmu membuka bebas:** pilih 1–4 kartu angka sama.`;
}
function plTableView() {
  const my = PL.hands[0], ritual = PL.phase === 'ritual', myTurn = PL.phase === 'play' && PL.turn === 0 && my.length > 0;
  const opts = myTurn ? plOptions(0) : [];
  const seats = PL.names.map((x, i) => i).slice(1).map(i => `<div class="seat ${PL.phase === 'play' && PL.turn === i ? 'turn' : ''} ${PL.hands[i].length ? '' : 'done'}"><b>${plRole(i)}${esc(plName(i))}</b><span class="num">${PL.hands[i].length ? '🂠 × ' + PL.hands[i].length : '🏁 #' + (PL.order.indexOf(i) + 1)}</span></div>`).join('');
  const table = ritual ? '<p>Kartu baru sudah dibagikan. Selesaikan tukar kartu dulu.</p>' : PL.top
    ? `${cardsHtml(plLbl(PL.top.cards))}<p>${esc(plName(PL.top.by))} · ${PL.top.cards.length} lembar</p>`
    : '<p>Meja kosong. Pemain yang giliran boleh membuka kombinasi apa saja.</p>';
  const selCards = PL.sel.map(id => my.find(c => c.id === id)).filter(Boolean);
  const canPlay = myTurn && selCards.length && !plValid(selCards);
  const acts = ritual
    ? `<div class="dock"><button class="btn primary lg" data-act="pl-give" ${PL.sel.length === PL.pend.k ? '' : 'disabled'}>🔄 Serahkan ${PL.sel.length}/${PL.pend.k} kartu</button></div>`
    : `<div class="dock"><div class="pl-act"><button class="btn" data-act="pl-pass" ${myTurn && PL.top ? '' : 'disabled'}>Pass</button><button class="btn primary lg" style="box-shadow:none" data-act="pl-play" ${canPlay ? '' : 'disabled'}>▶ Mainkan${selCards.length ? ' ' + selCards.length + ' kartu' : ''}</button></div></div>`;
  return `<div class="strip"><span class="pill">Ronde ${PL.round}</span><span class="pill">${PL.n} pemain</span>${PL.rev ? '<span class="pill gold">🔥 Revolusi aktif: 3 terkuat, 2 terlemah</span>' : ''}</div>
  <div class="seats">${seats}</div>
  <div class="card tbl"><div class="tbl-h">Meja</div>${table}</div>
  <div class="hint">${plHint(myTurn, opts).split('\n').map(l => `<div>${md(l)}</div>`).join('')}</div>
  <div class="hand-h"><span>${plRole(0)}Kartumu (${my.length})</span><span class="num" style="color:var(--muted);font-weight:600">${PL.score[0] >= 0 ? '+' : ''}${PL.score[0]} poin</span></div>
  <div class="hand">${my.map(c => plCard(c, { sel: PL.sel.includes(c.id), dim: myTurn && !opts.includes(c.r) })).join('')}</div>
  <div class="plog">${PL.log.slice(-5).map(l => `<div>${esc(l)}</div>`).join('')}</div>
  ${acts}${plResetBtn()}`;
}
function plEndView() {
  const n = PL.n;
  return `<div class="banner"><span>🏁 Ronde ${PL.round} selesai</span></div>
  <section class="lb">${PL.order.map((p, i) => { const rk = presRank(i, n); return `<article class="row ${i === 0 ? 'lead' : ''}"><div class="row-main"><span class="rk">${i === 0 ? '👑' : i + 1}</span><div class="who"><b>${esc(plName(p))}</b><div class="chips">${chip(rk.l, i === 0 ? 'gold' : '')}</div></div><div class="val ${rk.pts > 0 ? 'pos' : rk.pts < 0 ? 'neg' : ''}"><span class="v num">${sg(rk.pts)}</span><span class="u">total ${PL.score[p]}</span></div></div></article>`; }).join('')}</section>
  <div class="hint" style="margin-top:12px"><div>${md(`🔄 **Ronde berikutnya:** 💩 ${plName(PL.order[n - 1])} kocok & setor ${n === 3 ? 1 : 2} kartu terbaik ke 👑 ${plName(PL.order[0])}${n >= 4 ? `; 🧹 ${plName(PL.order[n - 2])} setor 1 kartu ke 🎖️ ${plName(PL.order[1])}` : ''}.`)}</div></div>
  <div class="dock"><button class="btn primary lg" data-act="pl-next">▶ Mulai Ronde ${PL.round + 1}</button></div>${plResetBtn()}`;
}

/* ============================================================
   MAIN LAWAN BOT — MAU-MAU
============================================================ */
/*MMENGINE*/
let MM = null, mmTimer = null, mmMauT = null, mmCatchT = null, mmArm = false, mmCfg = { n: 3 };
GAMES.find(g => g.id === 'mau-mau').play = true;
const mmClear = () => { clearTimeout(mmTimer); clearTimeout(mmMauT); clearTimeout(mmCatchT); mmTimer = mmMauT = mmCatchT = null; if (MM) { MM.catch = null; if (MM.phase === 'mau') MM.phase = 'play'; } };
const mmName = i => MM.names[i];
const mmLog = m => { casinoLog(MM.names, m); MM.log.push(m); if (MM.log.length > 40) MM.log.shift(); };
const mmStep = (p, k = 1) => (((p + MM.dir * k) % MM.n) + MM.n) % MM.n;
const mmTop = () => MM.disc[MM.disc.length - 1];
function mmShuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function mmNew(n) { MM = { n, names: ['Kamu', ...BOTN.slice(0, n - 1).map(x => 'Bot ' + x)], wins: Array(n).fill(0), forgot: Array(n).fill(0), round: 0, log: [], res: null }; mmDeal(); }
function mmDeal() {
  MM.round++; const dk = MM.n > 5 ? 2 : 1, d = []; let id = 0; const RID = typeof rid === 'function' ? rid : () => id++;
  for (let k = 0; k < dk; k++) for (const s of SUITS) for (const r of RK) d.push({ id: RID(), r, s });
  mmShuffle(d); const k = MM.n === 2 ? 7 : 5;
  MM.hands = Array.from({ length: MM.n }, () => d.splice(0, k)); MM.stock = d;
  let top; for (;;) { top = MM.stock.pop(); if (['7', 'A', 'Q', 'J'].includes(top.r)) MM.stock.unshift(top); else break; }
  MM.disc = [top]; MM.suit = top.s; MM.dir = 1; MM.attack = 0; MM.turn = (MM.round - 1) % MM.n; MM.phase = 'play';
  MM.drew = null; MM.pickJ = null; MM.catch = null; MM.res = null;
  mmLog(`🃏 Ronde ${MM.round}: ${mmName(MM.turn)} jalan duluan. Kartu pembuka ${top.r}${top.s}.`);
}
function mmDrawN(p, k) {
  const out = [];
  for (let i = 0; i < k; i++) {
    if (!MM.stock.length && MM.disc.length > 1) { const top = MM.disc.pop(); MM.stock = mmShuffle(MM.disc); MM.disc = [top]; mmLog('♻️ Stock habis: tumpukan buang dikocok ulang.'); }
    if (!MM.stock.length) break;
    const c = MM.stock.pop(); MM.hands[p].push(c); out.push(c);
  }
  return out;
}
function mmPlayable(c) {
  const top = mmTop();
  if (MM.attack > 0) return c.r === '7';
  if (c.r === 'J') return top.r !== 'J';
  return c.r === top.r || c.s === MM.suit;
}
function mmWin(p) { statRound('mau-mau', p === 0); MM.wins[p]++; MM.phase = 'roundend'; MM.res = { w: p }; mmLog(`🏆 ${mmName(p)} habis kartu dan teriak "MAU-MAU!"`); return 'win'; }
function mmPlay(p, c, suit) {
  const h = MM.hands[p]; h.splice(h.indexOf(c), 1); MM.disc.push(c); MM.drew = null;
  mmLog(`${mmName(p)} main ${c.r}${c.s}`);
  if (c.r === 'J') { MM.suit = suit; mmLog(`${mmName(p)} pilih kembang ${suit}.`); } else MM.suit = c.s;
  if (!h.length) {
    if (c.r !== 'J') return mmWin(p);
    mmLog(`${mmName(p)} menutup dengan J, belum menang dan wajib tarik 1 kartu.`); mmDrawN(p, 1);
  }
  if (c.r === '7') { MM.attack += 2; mmLog(`⚠️ Serangan +${MM.attack} menuju ${mmName(mmStep(p))}.`); }
  if (c.r === 'Q') { MM.dir *= -1; mmLog('🔄 Arah giliran berbalik.'); }
  if (c.r === 'A') mmLog(`⏭️ ${mmName(mmStep(p))} dilewati.`);
  MM.turn = mmStep(p, c.r === 'A' ? 2 : 1);
  return h.length === 1 ? 'mau' : null;
}
function mmBotChoose(p, cands) {
  const h = MM.hands[p], next = MM.hands[mmStep(p)].length;
  return cands.map(c => {
    let s = 1;
    if (c.r === '7') s = next <= 3 ? 5 : 3; else if (c.r === 'A') s = next <= 2 ? 3.5 : 2; else if (c.r === 'Q') s = 1.5; else if (c.r === 'J') s = -1;
    s += h.filter(x => x !== c && x.s === c.s).length * 0.2;
    if (h.length === 1 && c.r !== 'J') s += 100;
    return { c, s };
  }).sort((a, b) => b.s - a.s)[0].c;
}
function mmBotPlay(p, c) {
  const h = MM.hands[p]; let suit = null;
  if (c.r === 'J') { const cnt = {}; h.forEach(x => { if (x !== c) cnt[x.s] = (cnt[x.s] || 0) + 1; }); suit = SUITS.slice().sort((a, b) => (cnt[b] || 0) - (cnt[a] || 0))[0]; }
  if (mmPlay(p, c, suit) === 'mau') {
    if (Math.random() < 0.9) mmLog(`${mmName(p)}: "MAU!"`);
    else { MM.catch = { p }; clearTimeout(mmCatchT); mmCatchT = setTimeout(() => { if (MM && MM.catch && MM.catch.p === p) { MM.catch = null; mmRefresh(); } }, 3000); }
  }
}
function mmBotTurn(p) {
  const cands = MM.hands[p].filter(mmPlayable);
  if (cands.length) return mmBotPlay(p, mmBotChoose(p, cands));
  if (MM.attack > 0) { const got = mmDrawN(p, MM.attack); mmLog(`${mmName(p)} tidak punya 7, ambil ${got.length} kartu dan kehilangan giliran.`); MM.attack = 0; MM.turn = mmStep(p); return; }
  const got = mmDrawN(p, 1);
  if (!got.length) { MM.turn = mmStep(p); return; }
  mmLog(`${mmName(p)} tidak punya kartu cocok, ambil 1 kartu.`);
  if (mmPlayable(got[0])) return mmBotPlay(p, got[0]);
  MM.turn = mmStep(p);
}
/*ENDMMENGINE*/

/* ---- tampilan & alur interaktif Mau-Mau ---- */
const playDot = g => (g.id === 'president-daifugo' && PL && PL.phase !== 'roundend') || (g.id === 'rummy-500' && RM && RM.phase !== 'roundend' && RM.phase !== 'over') || (g.id === 'mau-mau' && MM && MM.phase !== 'roundend') || (g.id === 'shithead-palace' && SH && SH.phase !== 'roundend') || (g.id === 'capsa-banting' && CB && CB.phase !== 'roundend') || (g.id === 'spoons-rebutan' && SP && SP.phase !== 'result' && SP.phase !== 'over') || (g.id === 'rummy-klasik' && KL && KL.phase !== 'roundend' && KL.phase !== 'over') || (g.id === 'cheat-bohong' && CH && CH.phase !== 'over') || (g.id === 'hearts-hati' && HT && HT.phase !== 'over');
function mmTick() {
  clearTimeout(mmTimer); mmTimer = null;
  if (!MM || cur.id !== 'mau-mau' || route.n !== 'game' || route.tab !== 'play' || MM.phase !== 'play' || MM.turn === 0) return;
  const p = MM.turn;
  mmTimer = setTimeout(() => { if (MM && MM.phase === 'play' && MM.turn === p) { mmBotTurn(p); mmRefresh(); } }, MM.catch ? 2600 : 1000 + Math.random() * 500);
}
function mmRefresh() { if (route.n === 'game' && route.tab === 'play' && cur.id === 'mau-mau') { renderPlay(); mmTick(); } }
const mmCard = (c, o = {}) => `<button type="button" class="pc${isRed(c.s) ? ' red' : ''}${o.sel ? ' sel' : ''}${o.dim ? ' dim' : ''}" data-act="mm-card" data-id="${c.id}" aria-label="${c.r} ${c.s}"><b class="cv">${c.r}<i>${c.s}</i></b><span class="st">${c.s}</span></button>`;
const mmResetBtn = () => `<button class="btn" style="width:100%;margin-top:14px" data-act="mm-reset">${mmArm ? 'Yakin? Ketuk lagi untuk mulai ulang' : '⚙️ Ganti pengaturan / mulai ulang'}</button>`;
function mmView() {
  if (!MM) return mmSetupView();
  if (MM.phase === 'roundend') return mmEndView();
  return mmTableView();
}
function mmSetupView() {
  const n = mmCfg.n;
  return `<div class="card hero"><p class="goal">Main Mau-Mau lawan Bot dengan aturan resmi yang sama dengan tab Aturan. Kamu duduk di kursi pertama.</p>
    <span class="lbl" style="margin-top:16px">Jumlah pemain (kamu + Bot)</span>
    <div class="chips-row" style="padding-top:0">${[2, 3, 4, 5, 6, 7].map(v => `<button class="fchip ${v === n ? 'on' : ''}" data-act="mm-n" data-v="${v}">${v}</button>`).join('')}</div>
    <p style="margin-top:8px;font-size:13px;color:var(--muted)">${n > 5 ? '2 dek (104 kartu)' : '1 dek (52 kartu)'} · ${n === 2 ? '7' : '5'} kartu per pemain · tanpa Joker</p></div>
    <div class="dock"><button class="btn primary lg" data-act="mm-go">🎮 Mulai Game</button></div>`;
}
function mmHint(myTurn, can) {
  if (MM.phase === 'mau') return `📣 Tinggal 1 kartu! Tekan **MAU!** sebelum waktu habis.`;
  if (!myTurn) return `⏳ Giliran **${mmName(MM.turn)}**…`;
  if (MM.pickJ != null) return `🃏 Jack (Wild): pilih kembang baru yang wajib diikuti pemain berikutnya.`;
  if (MM.drew != null) return `✅ Kartu yang baru kamu ambil cocok. Mainkan, atau Lewati.`;
  if (MM.attack > 0) return can ? `⚠️ Kena serangan **+${MM.attack}**! Tumpuk dengan kartu 7, atau ambil ${MM.attack} kartu dan lewati giliran.` : `⚠️ Kena serangan **+${MM.attack}** dan kamu tidak punya 7. Ambil ${MM.attack} kartu.`;
  return can ? `🎯 **Giliranmu:** keluarkan 1 kartu yang angka atau kembangnya (**${MM.suit}**) sama.` : `😅 Tidak ada kartu yang cocok. Ambil 1 kartu dari Stock.`;
}
function mmTableView() {
  const my = MM.hands[0], myTurn = MM.phase === 'play' && MM.turn === 0, top = mmTop();
  const ok = c => MM.drew != null ? c.id === MM.drew && mmPlayable(c) : mmPlayable(c);
  const can = myTurn && my.some(ok);
  const seats = MM.names.map((x, i) => i).slice(1).map(i => `<div class="seat ${MM.phase === 'play' && MM.turn === i ? 'turn' : ''}"><b>${esc(mmName(i))}</b><span class="num">🂠 × ${MM.hands[i].length}</span><span class="num" style="color:var(--muted)">menang ${MM.wins[i]}</span></div>`).join('');
  const hs = my.slice().sort((a, b) => SUITS.indexOf(a.s) - SUITS.indexOf(b.s) || rkv(a.r) - rkv(b.r));
  let dock = '';
  if (MM.phase === 'mau') dock = `<div class="dock"><button class="btn danger big" data-act="mm-mau">📣 MAU!</button><div class="mau-bar"><i></i></div></div>`;
  else if (myTurn && MM.pickJ != null) dock = `<div class="dock"><div class="mm-suits">${SUITS.map(s => `<button class="btn ${isRed(s) ? 'red' : ''}" data-act="mm-suit" data-s="${s}">${s}</button>`).join('')}</div></div>`;
  else if (myTurn) dock = `<div class="dock"><div class="rm-act2"><button class="btn" data-act="mm-draw" ${MM.drew == null && !can ? '' : 'disabled'}>${MM.attack > 0 ? 'Ambil ' + MM.attack + ' kartu' : '🂠 Ambil kartu'}</button><button class="btn primary" style="box-shadow:none" data-act="mm-skip" ${MM.drew != null ? '' : 'disabled'}>Lewati</button></div></div>`;
  return `<div class="strip"><span class="pill">Ronde ${MM.round}</span><span class="pill">${MM.dir === 1 ? '↻ searah jarum jam' : '↺ berlawanan'}</span><span class="pill">Stock ${MM.stock.length}</span></div>
  <div class="seats">${seats}</div>
  ${MM.catch ? `<div class="catch"><button class="btn danger" style="width:100%" data-act="mm-catch">👀 ${esc(mmName(MM.catch.p))} tinggal 1 kartu tapi tidak teriak MAU! Tuduh sekarang</button></div>` : ''}
  <div class="card tbl"><div class="tbl-h">Meja${MM.attack > 0 ? '<span class="pill warn">⚠️ Serangan +' + MM.attack + '</span>' : ''}<span class="pill gold">Kembang wajib ${MM.suit}</span></div>${cardsHtml(top.r + top.s)}</div>
  <div class="hint"><div>${md(mmHint(myTurn, can))}</div></div>
  <div class="hand-h"><span>Kartumu (${my.length})</span><span class="num" style="color:var(--muted);font-weight:600">menang ${MM.wins[0]}×</span></div>
  <div class="hand">${hs.map(c => mmCard(c, { dim: myTurn && MM.pickJ == null && !ok(c), sel: MM.pickJ === c.id })).join('')}</div>
  <div class="plog">${MM.log.slice(-5).map(l => `<div>${esc(l)}</div>`).join('')}</div>
  ${dock}${mmResetBtn()}`;
}
function mmEndView() {
  const w = MM.res.w;
  return `<div class="banner"><span>🏆 ${esc(mmName(w))} menang ronde ${MM.round}!</span></div>
  <section class="lb">${MM.names.map((x, i) => i).sort((a, b) => MM.wins[b] - MM.wins[a]).map((i, k) => `<article class="row ${i === w ? 'lead' : ''}"><div class="row-main"><span class="rk">${k + 1}</span><div class="who"><b>${esc(mmName(i))}</b><div class="chips">${chip('⚠️ ' + MM.forgot[i] + '× lupa MAU', MM.forgot[i] ? 'neg' : '')}${chip('sisa ' + MM.hands[i].length + ' kartu')}</div></div><div class="val"><span class="v num">${MM.wins[i]}</span><span class="u">menang</span></div></div></article>`).join('')}</section>
  <div class="dock"><button class="btn primary lg" data-act="mm-next">▶ Mulai Ronde ${MM.round + 1}</button></div>${mmResetBtn()}`;
}

/* ============================================================
   MULTIPLAYER (WebRTC via PeerJS) — tuan rumah memegang game, teman menerima tampilan
============================================================ */
const MPG = {
  'capsa-banting': { st: () => CB, name: 'Capsa Banting', min: 4, max: 4, prefix: 'cb-', hostActs: ['cb-go', 'cb-reset', 'cb-reset2', 'cb-next'], active: () => !!CB, view: s => cbAs(s), refresh: () => cbRefresh(), tick: () => cbTick(), clear: () => { cbClear(); CB = null; },
    start: (n, nm) => { cbNew(); CB.humans = new Set(Object.keys(nm).map(Number)); Object.entries(nm).forEach(([k, v]) => { CB.names[+k] = v; }); cbLog(`🃏 Ronde 1: ${cbName(CB.turn)} memegang 3♦ dan wajib membuka dengan menyertakannya.`); },
    drop: seat => { CB.humans.delete(seat); const nm = CB.names[seat]; CB.names[seat] = nm + ' (bot)'; cbLog(`🔌 ${nm} terputus, kursinya dimainkan Bot.`); } },
  'rummy-klasik': { st: () => KL, name: 'Rummy Klasik', min: 2, max: 6, prefix: 'kl-', hostActs: ['kl-go', 'kl-reset', 'kl-reset2', 'kl-next', 'kl-n', 'kl-t'], active: () => !!KL, view: s => klAs(s), refresh: () => klRefresh(), tick: () => klTick(), clear: () => { klClear(); KL = null; },
    start: (n, nm) => { klNew(n, klCfg.target); KL.humans = new Set(Object.keys(nm).map(Number)); Object.entries(nm).forEach(([k, v]) => { KL.names[+k] = v; }); },
    drop: seat => { KL.humans.delete(seat); const nm = KL.names[seat]; KL.names[seat] = nm + ' (bot)'; klLog(`🔌 ${nm} terputus, kursinya dimainkan Bot.`); if (KL.turn === seat && KL.phase === 'meld' && KL.snap) { const d = JSON.parse(KL.snap); KL.hands = d.hands; KL.stock = d.stock; KL.disc = d.disc; KL.melds = d.melds; KL.phase = 'draw'; KL.snap = null; KL.tl = false; } klTick(); } },
  'rummy-500': { st: () => RM, name: 'Rummy 500', min: 3, max: 8, prefix: 'rm-', hostActs: ['rm-go', 'rm-reset', 'rm-reset2', 'rm-next', 'rm-n', 'rm-t'], active: () => !!RM, view: s => rmAs(s), refresh: () => rmRefresh(), tick: () => rmTick(), clear: () => { rmClear(); RM = null; },
    start: (n, nm) => { rmNew(n, rmCfg.target); RM.humans = new Set(Object.keys(nm).map(Number)); Object.entries(nm).forEach(([k, v]) => { RM.names[+k] = v; }); },
    drop: seat => { RM.humans.delete(seat); const nm = RM.names[seat]; RM.names[seat] = nm + ' (bot)'; rmLog(`🔌 ${nm} terputus, kursinya dimainkan Bot.`); if (RM.turn === seat && RM.phase === 'meld' && RM.snap) { const d = JSON.parse(RM.snap); RM.hands = d.hands; RM.stock = d.stock; RM.discard = d.discard; RM.melds = d.melds; RM.phase = 'draw'; RM.req = null; RM.snap = null; } rmTick(); } },
  'cheat-bohong': { st: () => CH, name: 'Bohong (Cheat)', min: 3, max: 10, prefix: 'ch-', hostActs: ['ch-go', 'ch-reset', 'ch-reset2', 'ch-again', 'ch-n'], active: () => !!CH, view: s => chAs(s), refresh: () => chRefresh(), tick: () => chTick(), clear: () => { chClear(); CH = null; },
    start: (n, nm) => { chNew(n, new Set(Object.keys(nm).map(Number)), nm); },
    drop: seat => { CH.humans.delete(seat); const nm = CH.names[seat]; CH.names[seat] = nm + ' (bot)'; chLog(`🔌 ${nm} terputus, kursinya dimainkan Bot.`); if (CH.phase === 'play' && CH.turn === seat) CH.wake = Date.now() + 1000; } },
  'hearts-hati': { st: () => HT, name: 'Hearts (Hati)', min: 4, max: 4, prefix: 'ht-', hostActs: ['ht-go', 'ht-reset', 'ht-reset2', 'ht-again', 'ht-next', 'ht-t'], active: () => !!HT, view: s => htAs(s), refresh: () => htRefresh(), tick: () => htTick(), clear: () => { htClear(); HT = null; },
    start: (n, nm) => { htNew(new Set(Object.keys(nm).map(Number)), nm, htCfg.target); },
    drop: seat => { HT.humans.delete(seat); const nm = HT.names[seat]; HT.names[seat] = nm + ' (bot)'; htLog(`🔌 ${nm} terputus, kursinya dimainkan Bot.`); const now = Date.now(); if (HT.phase === 'pass' && !HT.ready[seat]) { HT.sels[seat] = []; HT.passAt[seat] = now + 1000; } if (HT.phase === 'play' && HT.turn === seat) HT.wake = now + 1000; htTick(); } },
  'spoons-rebutan': { st: () => SP, name: 'Spoons', min: 3, max: 10, prefix: 'sp-', hostActs: ['sp-go', 'sp-reset', 'sp-reset2', 'sp-next', 'sp-n', 'sp-fmt'], active: () => !!SP, view: s => spAs(s), refresh: () => spRefresh(), tick: () => spTick(), clear: () => { spClear(); SP = null; },
    start: (n, nm) => { spNew(n, spCfg.fmt, new Set(Object.keys(nm).map(Number)), nm); },
    drop: seat => { SP.humans.delete(seat); const nm = SP.names[seat]; SP.names[seat] = nm + ' (bot)'; spLog(`🔌 ${nm} terputus, kursinya dimainkan Bot.`); const now = Date.now(); if (SP.phase === 'play') { SP.wait[seat] = now + 1000; if (spKind(SP.hands[seat])) spPlan(seat, now); } else if (SP.phase === 'grab' && !SP.taken.includes(seat) && SP.alive.includes(seat)) SP.grabAt[seat] = now + spRnd(500, 2600); } },
  'shithead-palace': { st: () => SH, name: 'Shithead', min: 2, max: 6, prefix: 'sh-', hostActs: ['sh-go', 'sh-reset', 'sh-next', 'sh-n'], active: () => !!SH, view: s => shAs(s), refresh: () => shRefresh(), tick: () => shTick(), clear: () => { shClear(); SH = null; },
    start: (n, nm) => { shNew(n, new Set(Object.keys(nm).map(Number))); Object.entries(nm).forEach(([k, v]) => { SH.names[+k] = v; }); },
    drop: seat => { SH.humans.delete(seat); const nm = SH.names[seat]; SH.names[seat] = nm + ' (bot)'; shLog(`🔌 ${nm} terputus, kursinya dimainkan Bot.`); if (SH.phase === 'swap') shMaybeStart(); } }
};
const mpHere = gid => NET.role === 'host' && NET.gid === gid;
const NETLIB = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
const netLoad = () => new Promise((res, rej) => { if (window.Peer) return res(); const sc = document.createElement('script'); sc.src = NETLIB; sc.onload = res; sc.onerror = () => rej(new Error('lib')); document.head.appendChild(sc); });
const netCode = () => Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
const netLink = () => location.href.split('#')[0] + '#join=' + NET.code;
const mpCard = gid => `<div class="card" style="padding:16px;margin-top:12px"><b>👥 Main bareng teman (online)</b><p style="font-size:13px;color:var(--muted);margin:4px 0 10px">Buat ruangan lalu kirim linknya. Kursi yang tidak diisi teman dimainkan Bot.</p><button class="btn" data-act="mp-host" data-g="${gid}" style="width:100%">Buat ruangan</button>
  <div style="display:flex;gap:8px;margin-top:10px"><input id="mpcode" style="flex:1;height:44px;border-radius:12px;border:1px solid var(--line);background:var(--bg);padding:0 12px;text-transform:uppercase;color:var(--ink)" maxlength="8" placeholder="Kode ruangan"><button class="btn" data-act="mp-join">Gabung</button></div></div>`;
function mpLobbyHtml(seat) {
  const G = NET.g, n = NET.n, rows = Array.from({ length: n }, (_, i) => { const nm = NET.names[i]; return `<div class="rrow"><span class="em">${nm ? '🧑' : '🤖'}</span><div class="rb"><b>${nm ? esc(nm) : 'Kursi kosong → dimainkan Bot'}</b><small>Kursi ${i + 1}${i === 0 ? ' · tuan rumah' : ''}${i === seat ? ' · kamu' : ''}</small></div></div>`; }).join('');
  if (seat !== 0) return `<div class="card hero"><p class="goal">👥 Ruangan <b style="font-size:22px;letter-spacing:.15em">${NET.code}</b> · ${esc(G.name)}</p><p style="font-size:13px;color:var(--muted);margin-top:6px">Menunggu tuan rumah memulai game…</p></div><div style="margin-top:12px">${rows}</div>`;
  const joined = Object.keys(NET.names).length, maxJ = Math.max(...Object.keys(NET.names).map(Number)) + 1;
  const msg = encodeURIComponent(`Ayo main ${G.name} bareng! Buka link ini: ` + netLink());
  const nsel = G.min < G.max ? `<span class="lbl" style="margin-top:14px">Jumlah kursi</span><div class="chips-row" style="padding-top:0;flex-wrap:wrap">${Array.from({ length: G.max - G.min + 1 }, (_, k) => k + G.min).map(v => `<button class="fchip ${v === n ? 'on' : ''}" data-act="mp-n" data-v="${v}" ${v < maxJ ? 'disabled' : ''}>${v}</button>`).join('')}</div>` : '';
  return `<div class="card hero"><p class="goal">👥 Ruangan <b style="font-size:24px;letter-spacing:.15em">${NET.code}</b> · ${esc(G.name)}</p>
    <p style="font-size:13px;color:var(--muted);margin-top:6px">${NET.status === 'ok' ? 'Siap. Kirim link ini ke temanmu, mereka tinggal membukanya.' : esc(NET.status)}</p>
    <div style="display:flex;gap:8px;margin-top:12px"><button class="btn" data-act="mp-copy" style="flex:1">📋 Salin link</button><a class="btn primary" style="flex:1;text-decoration:none;display:grid;place-items:center" href="https://wa.me/?text=${msg}" target="_blank" rel="noopener">📤 WhatsApp</a></div>${nsel}</div>
    <div style="margin-top:12px">${rows}</div>
    <p style="font-size:12.5px;color:var(--muted);margin:8px 0">Tuan rumah harus tetap membuka halaman ini selama bermain. Jika teman terputus, kursinya diganti Bot.</p>
    <div class="dock"><button class="btn primary lg" data-act="mp-start" ${NET.status === 'ok' ? '' : 'disabled'}>▶ Mulai (${joined} pemain + ${n - joined} Bot)</button></div><button class="btn" style="width:100%;margin-top:12px" data-act="mp-close">Tutup ruangan</button>`;
}
function netPush() {
  if (NET.role !== 'host' || NET.busy || !NET.g) return;
  const evs = NET.evq.splice(0), on = NET.g.active();
  Object.entries(NET.conns).forEach(([k, c]) => {
    const seat = +k; if (!c.open) return;
    try { c.send({ t: 'view', html: on ? NET.g.view(seat) : mpLobbyHtml(seat), evs: on ? evs.map(e => ({ ...e, who: e.who < 0 ? -1 : (e.who - seat + NET.n) % NET.n })) : [] }); } catch (e) {}
  });
}
async function netHost(gid) {
  const G = MPG[gid]; if (!G) return;
  try { await netLoad(); } catch (e) { return toast('Gagal memuat pustaka koneksi. Perlu internet.'); }
  NET.role = 'host'; NET.gid = gid; NET.g = G; NET.n = Math.min(Math.max(4, G.min), G.max); NET.lobby = true; NET.conns = {}; NET.names = { 0: pname() }; NET.toks = {}; NET.lost = {}; NET.status = 'Menyambungkan ke server…'; NET.evq = []; wakeOn();
  const mk = () => {
    NET.code = netCode(); const peer = new Peer('rmdk-' + NET.code); NET.peer = peer;
    peer.on('open', () => { NET.status = 'ok'; G.refresh(); });
    peer.on('error', er => { if (er.type === 'unavailable-id') { try { peer.destroy(); } catch (e) {} mk(); } else { NET.status = 'Gagal tersambung (' + er.type + ')'; G.refresh(); } });
    peer.on('connection', conn => { conn.on('data', d => netHostMsg(conn, d)); conn.on('close', () => netDrop(conn)); });
    peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) {} });
  };
  mk(); G.refresh();
}
function netHostMsg(conn, d) {
  if (!d || typeof d !== 'object' || !NET.g) return;
  if (d.t === 'join' && conn.seat == null) {
    const tok = String(d.tok || '').slice(0, 40), back = tok && Object.keys(NET.lost).find(k => NET.lost[k].tok === tok);
    if (back != null && !NET.lobby && NET.g.active()) {
      const seat = +back, S = NET.g.st(), nm = NET.lost[back].name; delete NET.lost[back];
      conn.seat = seat; NET.conns[seat] = conn; NET.names[seat] = nm; S.humans.add(seat); S.names[seat] = nm;
      try { conn.send({ t: 'seat', seat }); } catch (e) {} NET.g.refresh(); return;
    }
    const free = Array.from({ length: NET.n - 1 }, (_, i) => i + 1).find(i => !(i in NET.names));
    if (!NET.lobby || free == null) { try { conn.send({ t: 'full' }); } catch (e) {} return; }
    let nm = String(d.name || 'Teman').slice(0, 14).trim() || 'Teman'; if (Object.values(NET.names).includes(nm) || nm === 'Kamu' || nm.startsWith('Bot ')) nm += ' ' + (free + 1);
    conn.seat = free; NET.conns[free] = conn; NET.names[free] = nm; NET.toks[free] = tok; try { conn.send({ t: 'seat', seat: free }); } catch (e) {}
    NET.g.refresh(); return;
  }
  if (d.t === 'act' && conn.seat != null && !NET.lobby && NET.g.active()) netExec(conn.seat, d);
}
function netExec(seat, d) {
  const G = NET.g, act = String(d.act || ''); if (act.indexOf(G.prefix) !== 0 || G.hostActs.includes(act) || !ACT[act]) return;
  const c = NET.conns[seat]; NET.busy = true; toastHook = m => { try { c.send({ t: 'toast', m }); } catch (e) {} };
  const old = netSetMe(seat);
  try { ACT[act]({ dataset: d.ds || {} }); } finally { netSetMe(old); toastHook = null; NET.busy = false; }
  if (route.n === 'game' && route.tab === 'play' && cur.id === NET.gid) renderPlay();
  G.tick(); netPush();
}
function netSetMe(v) { if (NET.gid === 'hearts-hati') { const o = HTME; HTME = v; return o; } if (NET.gid === 'capsa-banting') { const o = CBME; CBME = v; return o; } if (NET.gid === 'rummy-klasik') { const o = KLME; KLME = v; return o; } if (NET.gid === 'rummy-500') { const o = RMME; RMME = v; return o; } if (NET.gid === 'spoons-rebutan') { const o = SPME; SPME = v; return o; } if (NET.gid === 'cheat-bohong') { const o = CHME; CHME = v; return o; } const o = SHME; SHME = v; return o; }
function netDrop(conn) {
  const seat = conn.seat; if (seat == null || !NET.g || NET.conns[seat] !== conn) return; delete NET.conns[seat];
  if (NET.lobby || !NET.g.active()) delete NET.names[seat]; else { NET.lost[seat] = { tok: NET.toks[seat], name: NET.names[seat] }; NET.g.drop(seat); }
  NET.g.refresh();
}
function netStart() {
  if (NET.role !== 'host' || !NET.lobby) return;
  NET.g.start(NET.n, NET.names); NET.lobby = false; NET.evq = []; NET.g.refresh();
}
function mpBackToLobby(gid) { if (NET.role === 'host' && NET.gid === gid) { NET.lobby = true; Object.keys(NET.names).forEach(k => { if (+k && !NET.conns[k]) delete NET.names[k]; }); } }
function netClose() {
  if (NET.role === 'host') Object.values(NET.conns).forEach(c => { try { c.send({ t: 'end' }); } catch (e) {} });
  const G = NET.g; try { NET.peer && NET.peer.destroy(); } catch (e) {}
  NET.role = null; NET.conns = {}; NET.names = {}; NET.toks = {}; NET.lost = {}; NET.lobby = false; NET.peer = null; NET.conn = null; NET.g = null; NET.gid = null; wakeOff();
  if (G) G.clear(); if (route.n === 'game' && route.tab === 'play') renderPlay();
}
function mpOverlay() {
  let o = $('#mp'); if (!o) { o = document.createElement('div'); o.id = 'mp'; document.body.appendChild(o); }
  if (!$('#mpbody')) o.innerHTML = `<div class="mp-h"><b>👥 Ruangan <span id="mpcodeh"></span></b><button class="btn" data-act="mp-leave">Keluar</button></div><div id="mpbody" class="wrap"></div>`;
  $('#mpcodeh').textContent = NET.code; return $('#mpbody');
}
function mpRender(html, evs) {
  const b = mpOverlay(), o = $('#mp'), y = o.scrollTop; b.innerHTML = html;
  const last = (evs || []).filter(e => e.who >= 0).pop(); if (last) CASINO.last = last.text;
  casinoDress(b); o.scrollTop = y; casinoFx(b, evs || []);
}
function netEnded(msg) { try { NET.peer && NET.peer.destroy(); } catch (e) {} NET.conn = null; NET.peer = null; const b = mpOverlay(); b.innerHTML = `<div class="empty">🔌<b>${esc(msg)}</b>Tekan Keluar untuk kembali.</div>`; NET.role = 'ended'; }
const netTok = () => { try { let t = sessionStorage.getItem('rmdk_tok'); if (!t) { t = Math.random().toString(36).slice(2) + Date.now().toString(36); sessionStorage.setItem('rmdk_tok', t); } return t; } catch (e) { return 'x' + Math.random().toString(36).slice(2); } };
async function netJoin(code, retry) {
  code = String(code || '').trim().toUpperCase(); if (!code) return toast('Masukkan kode ruangan');
  try { await netLoad(); } catch (e) { return toast('Gagal memuat pustaka koneksi. Perlu internet.'); }
  try { NET.peer && NET.peer.destroy(); } catch (e) {}
  NET.role = 'client'; NET.code = code; if (!retry) { NET.seat = null; NET.tries = 0; } wakeOn();
  mpRender('<div class="empty">⏳<b>' + (retry ? 'Menyambung ulang ke ruangan ' : 'Menyambung ke ruangan ') + esc(code) + '…</b></div>', []);
  const peer = new Peer(); NET.peer = peer; let got = false;
  const lost = why => { if (NET.peer !== peer || NET.role !== 'client') return; if (got && NET.tries++ < 8) { setTimeout(() => { if (NET.role === 'client' && NET.peer === peer) netJoin(code, true); }, 2000); mpRender('<div class="empty">⏳<b>Koneksi terputus, mencoba menyambung ulang…</b></div>', []); } else netEnded(why); };
  const to = setTimeout(() => { if (!got && NET.role === 'client' && NET.peer === peer) netEnded('Tidak bisa tersambung. Cek kode atau jaringanmu.'); }, 15000);
  peer.on('open', () => {
    const c = peer.connect('rmdk-' + code, { serialization: 'json', reliable: true }); NET.conn = c;
    c.on('open', () => c.send({ t: 'join', name: pname(), tok: netTok() }));
    c.on('data', d => {
      if (!d) return;
      if (d.t === 'seat') { NET.seat = d.seat; got = true; NET.tries = 0; clearTimeout(to); }
      else if (d.t === 'view') mpRender(d.html, d.evs);
      else if (d.t === 'toast') toast(d.m);
      else if (d.t === 'full') { got = false; netEnded('Ruangan penuh atau game sudah dimulai.'); }
      else if (d.t === 'end') { got = false; netEnded('Tuan rumah menutup ruangan.'); }
    });
    c.on('close', () => lost('Koneksi terputus.'));
  });
  peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) {} });
  peer.on('error', er => { if (NET.role === 'client' && NET.peer === peer) { if (got) lost('Koneksi terputus.'); else netEnded(er.type === 'peer-unavailable' ? 'Ruangan tidak ditemukan. Cek kodenya.' : 'Gagal tersambung (' + er.type + ')'); } });
}
function netLeave() { try { NET.peer && NET.peer.destroy(); } catch (e) {} NET.role = null; NET.conn = null; NET.peer = null; const o = $('#mp'); if (o) o.remove(); }
function netClick(e) {
  if (!e.target.closest || !e.target.closest('#mp')) return false;
  const t = e.target.closest('[data-act]'); if (t) { if (t.dataset.act === 'mp-leave') netLeave(); else if (NET.conn && NET.seat != null) { try { NET.conn.send({ t: 'act', act: t.dataset.act, ds: { ...t.dataset } }); } catch (er) {} } }
  return true;
}

/* ============================================================
   ROUTING
============================================================ */
function parseHash() {
  try { const h = location.hash || '', m = h.match(/^#g-([a-z0-9-]+)-(rules|board|play)$/); if (m) return { n: 'game', id: m[1], tab: m[2] }; const k = h.match(/^#(cat|lib|ach|set)$/); if (k) return { n: k[1] }; } catch (e) {}
  return { n: 'home' };
}
function go(r, fromHash) {
  plClear(); rmClear(); mmClear(); shClear(); cbClear(); spClear(); klClear(); chClear(); htClear(); closeSheet(true); tt = false; histOpen = false;
  if (r.n === 'game') {
    const g = GAMES.find(x => x.id === r.id); if (!g) { r = { n: 'home' }; } else if (!cur || cur.id !== g.id) { cur = g; S = load(g); stack = []; }
  }
  route = r;
  if (r.n === 'game' && r.tab === 'play') recent(r.id);
  if (!fromHash) { try { location.hash = r.n === 'game' ? `g-${r.id}-${r.tab}` : r.n === 'home' ? '' : r.n; } catch (e) {} }
  renderView(); window.scrollTo(0, 0);
}
window.addEventListener('hashchange', () => {
  const r = parseHash();
  if (r.n !== route.n || r.id !== route.id || r.tab !== route.tab) go(r, true);
});
window.addEventListener('scroll', updateStuck, { passive: true });

/* ============================================================
   SHEET / TOAST / CLIPBOARD
============================================================ */
let toastT = null, toastHook = null;
function toast(msg, withUndo) {
  if (toastHook) return toastHook(msg);
  const t = $('#toast');
  t.innerHTML = `<span>${esc(msg)}</span>${withUndo && stack.length ? '<button data-act="undo">Urungkan</button>' : ''}`;
  t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 4500);
}
function openSheet(title, body, foot, persistent) {
  $('#sheetTitle').textContent = title; $('#sheetBody').innerHTML = body; $('#sheetFoot').innerHTML = foot || '';
  const sw = $('#sheet'); sw.hidden = false; sw.dataset.persist = persistent ? '1' : ''; document.body.classList.add('noscroll');
  $('#sheetBody').scrollTop = 0;
}
function closeSheet(silent) {
  timers.forEach(clearInterval); timers = [];
  $('#sheet').hidden = true; sheetKind = null; draft = null; editId = null;
  if (!tt) document.body.classList.remove('noscroll');
}
async function copyText(t) {
  try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(t); return true; } } catch (e) {}
  try { const ta = document.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;top:-999px'; document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); if (ok) return true; } catch (e) {}
  return false;
}
async function copyOrShow(t, okMsg) {
  if (await copyText(t)) return toast(okMsg);
  sheetKind = 'text'; openSheet('Salin manual', `<div class="set"><p style="font-size:13px;color:var(--muted);margin-bottom:8px">Salin otomatis tidak tersedia. Tekan lama / pilih semua, lalu salin:</p><textarea readonly style="height:260px" onfocus="this.select()">${esc(t)}</textarea></div>`, '');
}
function waText(g) {
  return `${g.emoji} *CARA MAIN ${g.title.toUpperCase()} (${g.players.toUpperCase()})* ${g.emoji}\n_Tujuan: ${g.goal}_\n\n` +
    g.sections.map((s, i) => `*${i + 1}. ${s.h.toUpperCase()}*\n` + s.items.map(it => typeof it === 'string' ? '• ' + wab(it) : '• ' + wab(it.t) + '\n' + it.sub.map(x => '   – ' + wab(x)).join('\n')).join('\n')).join('\n\n') + (g.ex.length ? '\n\n*CONTOH KARTU*\n' + g.ex.map(b => `_${b.t}_\n` + b.rows.map(([c, l, ok]) => `• ${c.replace(/\?\?/g, '🂠')} ${c ? (ok === 1 ? '✓' : ok === 0 ? '✗' : '=') + ' ' : ''}${l}`).join('\n')).join('\n\n') : '') + '\n\n_via RemiDeck_';
}
function scoreText() {
  return `${cur.emoji} *Skor ${cur.title}*\n` + cur.rows().map(r => `${r.rank}. ${r.p.name} — ${plain(String(r.valueText))}${r.unit ? ' ' + r.unit : ''}`).join('\n') + `\n\n_RemiDeck_`;
}

/* ---- Sheets ---- */
function openRoundSheet() {
  const g = cur;
  if (g.openRound) return g.openRound();
  sheetKind = 'round';
  openSheet('Catat ronde ' + (S.rounds.length + 1), `<form id="rf" onsubmit="return false">${g.form()}</form>`,
    `<button class="btn" data-act="sheet-close">Batal</button><button class="btn primary" data-act="round-save">✓ Simpan ronde</button>`, true);
  g.preview($('#rf'));
}
function drawOrder() {
  const rem = S.players.filter(p => !draft.includes(p.id)); const n = S.players.length;
  if (rem.length === 1) { draft.push(rem[0].id); rem.length = 0; }
  $('#sheetBody').innerHTML = `<p style="font-size:13.5px;color:var(--muted);margin:0 0 12px">Ketuk pemain sesuai urutan <b>selesai</b> (yang kartunya habis duluan). Pemain terakhir terisi otomatis.</p>
  <div class="ord">${draft.map((id, i) => `<div class="ord-i"><span class="no">${i + 1}</span>${esc(nm(id))}<small>${presRank(i, n).l} · ${sg(presRank(i, n).pts)}</small></div>`).join('')}</div>
  ${rem.length ? `<span class="lbl">Belum selesai</span><div class="pick">${rem.map(p => `<button type="button" class="btn" data-act="ord-add" data-pid="${p.id}">${esc(p.name)}</button>`).join('')}</div>` : ''}
  ${draft.length ? `<button class="btn" data-act="ord-undo">↩ Hapus urutan terakhir</button>` : ''}`;
  $('#sheetFoot').innerHTML = `<button class="btn" data-act="sheet-close">Batal</button><button class="btn primary" data-act="round-save" ${draft.length === n ? '' : 'disabled'}>✓ Simpan ronde</button>`;
}
function settingsHtml() {
  const g = cur, ent = g.ent === 'Tim' ? 'tim' : 'pemain';
  return `${g.tgt ? `<div class="set"><span class="lbl">${g.tgt.label}</span>${stp('target', S.settings.target, g.tgt.step, g.tgt.min).replace('<input', '<input data-set="target"')}</div>` : ''}
  <div class="set"><span class="lbl">${g.ent === 'Tim' ? 'Tim' : 'Pemain'} (${S.players.length}/${g.max})</span>
    ${S.players.map(p => `<div class="rn"><input data-rn="${p.id}" value="${esc(p.name)}" maxlength="24" aria-label="Nama">${!g.fixed && S.players.length > g.min ? `<button class="x" data-act="pl-del" data-id="${p.id}" aria-label="Hapus ${esc(p.name)}">🗑</button>` : ''}</div>`).join('')}
    ${!g.fixed && S.players.length < g.max ? `<form id="addf" class="rn"><input id="addn" maxlength="24" placeholder="Nama ${ent} baru"><button class="btn soft">＋ Tambah</button></form>` : ''}</div>
  <div class="set"><span class="lbl">Permainan</span><div class="two"><button class="btn soft" data-act="newgame">🔄 Game baru<br><small>hasil masuk arsip, skor 0</small></button><button class="btn danger" data-act="reset">🗑 Reset total<br><small>tanpa arsip, nama ikut direset</small></button></div></div>
  <div class="set"><span class="lbl">Bagikan & cadangan</span><div class="two"><button class="btn" data-act="share">📤 Bagikan skor</button><button class="btn" data-act="exp-copy">💾 Salin data</button></div>
    <textarea id="impTa" placeholder="Tempel data cadangan di sini untuk memulihkan…" style="margin-top:8px"></textarea><button class="btn" style="margin-top:8px;width:100%" data-act="imp-go">⬇ Pulihkan dari data</button></div>`;
}
function fillSettings() { $('#sheetBody').innerHTML = settingsHtml(); }

/* ============================================================
   EVENTS
============================================================ */
const ACT = {
  home: () => go({ n: 'home' }),
  nav: t => { if (t.dataset.lt) libTab = t.dataset.lt; go({ n: t.dataset.n }); },
  playnow: () => { const r = jget('rd_recent', []).find(e => GAMES.find(g => g.id === e.id && g.play)); startGame(GAMES.find(g => g.id === (r ? r.id : 'president-daifugo'))); },
  start: t => startGame(GAMES.find(g => g.id === t.dataset.id)),
  fav: t => { const id = t.dataset.id, a = favs(), i = a.indexOf(id); if (i >= 0) a.splice(i, 1); else a.push(id); jset('rd_fav', a); renderView(); toast(i >= 0 ? 'Dihapus dari favorit' : '♥ Ditambahkan ke favorit'); },
  libtab: t => { libTab = t.dataset.v; renderView(); },
  filter: () => { sheetKind = 'filter'; openSheet('Filter & Urutkan', filterHtml(), `<button class="btn" data-act="freset">Reset</button><button class="btn primary" data-act="sheet-close">✓ Terapkan</button>`); },
  fmode: t => { F.mode = t.dataset.v; updateList(); },
  fsort: t => { F.sort = t.dataset.v; updateList(); },
  'theme-set': t => { document.documentElement.dataset.theme = t.dataset.v; store.set('rd_theme', t.dataset.v); renderView(); },
  lite: () => { const on = store.get('rd_lite') !== '1'; store.set('rd_lite', on ? '1' : '0'); document.body.classList.toggle('lite', on); renderView(); },
  'stat-reset': () => { if (!statArm) { statArm = true; renderView(); return; } statArm = false; ['rd_stats', 'rd_recent', 'rd_fav'].forEach(k => store.del(k)); renderView(); toast('Statistik, riwayat & favorit direset'); },
  open: t => go({ n: 'game', id: t.dataset.id, tab: t.dataset.tab || 'rules' }),
  tab: t => go({ n: 'game', id: cur.id, tab: t.dataset.tab }),
  theme: () => { const d = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = d; store.set('rd_theme', d); renderView(); },
  fpl: t => { F.pl = t.dataset.v; updateList(); },
  fcat: t => { F.cat = t.dataset.v; updateList(); },
  freset: () => { F.q = ''; F.pl = 'all'; F.cat = 'all'; F.mode = 'all'; F.sort = 'bot'; const q = $('#q'); if (q) q.value = ''; updateList(); },
  undo: undo,
  scrim: () => { if (!$('#sheet').dataset.persist) closeSheet(); },
  'sheet-close': () => closeSheet(),
  'copy-wa': () => copyOrShow(waText(cur), 'Aturan disalin, siap tempel ke WhatsApp'),
  table: () => { tt = true; renderTT(); },
  ttclose: () => { tt = false; renderTT(); },
  settings: () => { sheetKind = 'settings'; openSheet('Pengaturan', settingsHtml(), ''); },
  tools: () => {
    sheetKind = 'tools';
    openSheet('Alat bantu', `<div class="set"><span class="lbl">Siapa jalan duluan?</span><div class="out" id="pickOut">—</div><button class="btn primary" style="width:100%" data-act="pick-first">🎲 Acak pemain</button></div>
    <div class="set"><span class="lbl">Timer</span><div class="big num" id="tmOut">--</div><div class="trio"><button class="btn" data-act="timer" data-s="10">10 dtk</button><button class="btn" data-act="timer" data-s="15">15 dtk</button><button class="btn" data-act="timer" data-s="30">30 dtk</button></div></div>`, '');
  },
  'pick-first': () => {
    const out = $('#pickOut'); const ns = S.players.map(p => p.name); let i = 0; timers.forEach(clearInterval);
    const id = setInterval(() => { out.textContent = ns[Math.floor(Math.random() * ns.length)]; if (++i > 14) { clearInterval(id); out.textContent = '▶ ' + ns[Math.floor(Math.random() * ns.length)]; } }, 70); timers.push(id);
  },
  timer: t => {
    timers.forEach(clearInterval); let s = +t.dataset.s; const out = $('#tmOut'); out.textContent = s; out.style.color = '';
    const id = setInterval(() => { s--; if (s <= 0) { clearInterval(id); out.textContent = '⏰ Habis!'; out.style.color = 'var(--danger)'; try { navigator.vibrate && navigator.vibrate(300); } catch (e) {} } else out.textContent = s; }, 1000); timers.push(id);
  },
  'round-open': () => { editId = null; openRoundSheet(); },
  'rd-edit': t => editRound(t.dataset.id),
  'round-save': () => {
    const g = cur, eid = editId; let round;
    if (sheetKind === 'pres') { round = { id: eid || uid(), o: draft.slice() }; }
    else if (sheetKind === 'evedit') {
      const f = $('#rf'), pv = f.elements.p.value, kv = f.elements.k.value;
      if (!pv || !kv) return toast('Pilih pemain dan kejadiannya dulu');
      round = { id: eid, p: pv, k: kv };
    }
    else { const res = g.read($('#rf')); if (res.err) return toast(res.err); round = res.round; if (eid) round.id = eid; }
    const label = eid ? 'Perubahan tersimpan' : 'Ronde ' + (S.rounds.length + 1) + ' tersimpan';
    closeSheet();
    mutate(label, S => {
      const i = eid ? S.rounds.findIndex(r => r.id === eid) : -1;
      if (i >= 0) S.rounds[i] = round; else S.rounds.push(round);
    });
  },
  'ord-add': t => { draft.push(t.dataset.pid); drawOrder(); },
  'ord-undo': () => { draft.pop(); if (draft.length === S.players.length - 1) draft.pop(); drawOrder(); },
  ev: t => {
    const pid = t.closest('[data-pid]').dataset.pid, k = t.dataset.kind;
    const g = cur; const txt = g.label && g.label[k] ? `${nm(pid)} ${g.label[k]}` : KK[k] ? `${nm(pid)} ${KK[k][0]}` : `${nm(pid)} kalah ronde`;
    mutate(txt, S => S.rounds.push({ id: uid(), p: pid, k }));
  },
  'rd-del': t => mutate('Catatan dihapus', S => { S.rounds = S.rounds.filter(r => r.id !== t.dataset.id); }),
  spmode: t => mutate(null, S => { S.settings.mode = t.dataset.m; }),
  newgame: () => {
    const had = S.rounds.length > 0; let ent = null;
    if (had) { ent = archMake(cur); const a = archGet(); a.unshift(ent); archSet(a); }
    closeSheet();
    mutate(had ? 'Game disimpan ke arsip. Game baru dimulai' : 'Game baru dimulai', S => { S.rounds = []; if (ent) S.lastArch = ent.id; else delete S.lastArch; });
  },
  arch: () => { archArm = false; sheetKind = 'arch'; openSheet('Arsip game', archSheetHtml(), ''); },
  'arch-del': t => {
    archSet(archGet().filter(e => e.id !== t.dataset.id));
    if (sheetKind === 'arch') $('#sheetBody').innerHTML = archSheetHtml();
    renderView(); toast('Arsip dihapus');
  },
  'arch-clear': () => {
    if (!archArm) { archArm = true; $('#sheetBody').innerHTML = archSheetHtml(); return; }
    archArm = false; archSet([]); $('#sheetBody').innerHTML = archSheetHtml(); renderView(); toast('Semua arsip dihapus');
  },
  reset: () => { const f = fresh(cur); closeSheet(); mutate('Data direset', S => { S.players = f.players; S.settings = f.settings; S.rounds = []; }); },
  'pl-del': t => { const n = nm(t.dataset.id); mutate(n + ' dihapus', S => { S.players = S.players.filter(p => p.id !== t.dataset.id); }); },
  share: async () => {
    const text = scoreText();
    if (navigator.share) { try { await navigator.share({ text }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    copyOrShow(text, 'Skor disalin, tinggal tempel ke WhatsApp');
  },
  'exp-copy': () => copyOrShow(JSON.stringify(S), 'Data cadangan disalin'),
  'imp-go': () => {
    try {
      const d = JSON.parse($('#impTa').value);
      if (!d || !Array.isArray(d.players) || !Array.isArray(d.rounds) || !d.players.every(p => p && p.id && typeof p.name === 'string')) throw 0;
      closeSheet(); mutate('Data dipulihkan', S => { S.players = d.players; S.rounds = d.rounds; S.settings = { ...cur.settings, ...(d.settings || {}) }; });
    } catch (e) { toast('Data tidak valid'); }
  }
};

Object.assign(ACT, {
  'pl-n': t => { plCfg.n = +t.dataset.v; renderPlay(); },
  'pl-rev': () => { plCfg.rev = !plCfg.rev; renderPlay(); },
  'pl-go': () => { plNew(plCfg.n, plCfg.rev); plArm = false; plRefresh(); },
  'pl-reset': () => { if (!plArm) { plArm = true; renderPlay(); return; } plArm = false; plClear(); PL = null; renderPlay(); },
  'pl-next': () => { PL.prev = PL.order.slice(); plDeal(); plRitual(); plRefresh(); },
  'pl-card': t => {
    if (!PL) return; const id = +t.dataset.id, h = PL.hands[0], c = h.find(x => x.id === id); if (!c) return;
    if (PL.phase === 'ritual') {
      const i = PL.sel.indexOf(id); if (i >= 0) PL.sel.splice(i, 1); else if (PL.sel.length < PL.pend.k) PL.sel.push(id);
      return renderPlay();
    }
    if (PL.phase !== 'play' || PL.turn !== 0) return;
    if (PL.top) {
      const need = PL.top.cards.length, same = h.filter(x => x.r === c.r);
      if (same.length < need || pw(c.r) <= pw(PL.top.cards[0].r)) return toast('Kartu ini tidak bisa menimpa meja');
      PL.sel = PL.sel.includes(id) ? [] : [id, ...same.filter(x => x.id !== id).slice(0, need - 1).map(x => x.id)];
    } else {
      const first = PL.sel.length ? h.find(x => x.id === PL.sel[0]) : null;
      if (first && first.r !== c.r) PL.sel = [id];
      else if (PL.sel.includes(id)) PL.sel = PL.sel.filter(x => x !== id);
      else if (PL.sel.length < 4) PL.sel.push(id);
    }
    renderPlay();
  },
  'pl-play': () => {
    if (!PL || PL.phase !== 'play' || PL.turn !== 0) return;
    const cards = PL.sel.map(id => PL.hands[0].find(c => c.id === id)).filter(Boolean), err = plValid(cards);
    if (err) return toast(err);
    plPlay(0, cards); plRefresh();
  },
  'pl-pass': () => {
    if (!PL || PL.phase !== 'play' || PL.turn !== 0) return;
    if (!PL.top) return toast('Kamu yang membuka, tidak boleh Pass');
    PL.sel = []; plPass(0); plRefresh();
  },
  'pl-give': () => {
    if (!PL || PL.phase !== 'ritual' || PL.sel.length !== PL.pend.k) return;
    const cards = PL.sel.map(id => PL.hands[0].find(c => c.id === id));
    plMove(0, PL.pend.to, cards); plLog(`Kamu membalas ${plLbl(cards)} ke ${plName(PL.pend.to)}.`);
    PL.sel = []; PL.pend = null; plStart(); plRefresh();
  }
});
Object.assign(ACT, {
  'mm-n': t => { mmCfg.n = +t.dataset.v; renderPlay(); },
  'mm-go': () => { mmNew(mmCfg.n); mmArm = false; mmRefresh(); },
  'mm-reset': () => { if (!mmArm) { mmArm = true; renderPlay(); return; } mmArm = false; mmClear(); MM = null; renderPlay(); },
  'mm-next': () => { mmClear(); mmDeal(); mmRefresh(); },
  'mm-card': t => {
    if (!MM || MM.phase !== 'play' || MM.turn !== 0) return;
    const c = MM.hands[0].find(x => x.id === +t.dataset.id); if (!c) return;
    if (MM.drew != null && c.id !== MM.drew) return toast('Hanya kartu yang baru kamu ambil yang boleh dimainkan');
    if (!mmPlayable(c)) return toast(MM.attack > 0 ? 'Sedang diserang: hanya kartu 7 yang bisa menumpuk' : c.r === 'J' ? 'Jack tidak boleh ditumpuk di atas Jack' : 'Angka atau kembang harus sama dengan kartu di meja');
    if (c.r === 'J') { MM.pickJ = MM.pickJ === c.id ? null : c.id; return renderPlay(); }
    mmUserPlay(c, null);
  },
  'mm-suit': t => { const c = MM.hands[0].find(x => x.id === MM.pickJ); if (!c) return; MM.pickJ = null; mmUserPlay(c, t.dataset.s); },
  'mm-draw': () => {
    if (!MM || MM.phase !== 'play' || MM.turn !== 0 || MM.drew != null) return;
    if (MM.hands[0].some(mmPlayable)) return toast('Kamu masih punya kartu yang cocok, jadi belum boleh ambil kartu');
    if (MM.attack > 0) { const got = mmDrawN(0, MM.attack); mmLog(`Kamu ambil ${got.length} kartu dan kehilangan giliran.`); MM.attack = 0; MM.turn = mmStep(0); return mmRefresh(); }
    const got = mmDrawN(0, 1); if (!got.length) { MM.turn = mmStep(0); return mmRefresh(); }
    mmLog(`Kamu ambil ${got[0].r}${got[0].s} dari Stock.`);
    if (mmPlayable(got[0])) { MM.drew = got[0].id; return renderPlay(); }
    MM.turn = mmStep(0); mmRefresh();
  },
  'mm-skip': () => { if (!MM || MM.drew == null) return; MM.drew = null; MM.turn = mmStep(0); mmLog('Kamu tidak mengeluarkan kartu yang baru diambil.'); mmRefresh(); },
  'mm-mau': () => { if (!MM || MM.phase !== 'mau') return; clearTimeout(mmMauT); MM.phase = 'play'; mmLog('Kamu: "MAU!"'); mmRefresh(); },
  'mm-catch': () => {
    if (!MM || !MM.catch) return; const p = MM.catch.p; MM.catch = null; clearTimeout(mmCatchT);
    mmDrawN(p, 2); MM.forgot[p]++; mmLog(`👀 Kamu menangkap ${mmName(p)} lupa teriak MAU! Dia ambil 2 kartu.`); renderPlay();
  }
});
function mmUserPlay(c, suit) {
  const r = mmPlay(0, c, suit);
  if (r === 'mau') {
    MM.phase = 'mau'; clearTimeout(mmMauT);
    mmMauT = setTimeout(() => { if (MM && MM.phase === 'mau') { mmDrawN(0, 2); MM.forgot[0]++; MM.phase = 'play'; mmLog('Ketahuan lupa teriak MAU! Kamu ambil 2 kartu.'); mmRefresh(); } }, 3000);
  }
  mmRefresh();
}

Object.assign(ACT, {
  'mp-host': t => netHost(t.dataset.g),
  'mp-join': () => netJoin(($('#mpcode') || {}).value),
  'mp-start': () => netStart(),
  'mp-close': () => netClose(),
  'mp-n': t => { NET.n = +t.dataset.v; NET.g.refresh(); },
  'mp-copy': () => { const l = netLink(); try { navigator.clipboard.writeText(l).then(() => toast('Link disalin'), () => toast(l)); } catch (e) { toast(l); } }
});

document.addEventListener('click', e => {
  if (netClick(e)) return;
  const st = e.target.closest('[data-step]');
  if (st) {
    const inp = st.parentElement.querySelector('input'); const min = inp.min !== '' ? +inp.min : -Infinity, max = inp.max !== '' ? +inp.max : Infinity;
    inp.value = Math.min(max, Math.max(min, num(inp.value) + +st.dataset.step));
    inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); return;
  }
  const t = e.target.closest('[data-act]'); if (!t) return;
  const h = ACT[t.dataset.act]; if (h) { e.stopPropagation(); h(t, e); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('#sheet').hidden) closeSheet(); else if (tt) { tt = false; renderTT(); } }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.gcard,.tile')) { e.preventDefault(); e.target.click(); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') { F.q = t.value; updateList(); }
  if (t.closest && t.closest('#rf') && cur && cur.preview) cur.preview($('#rf'));
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset && t.dataset.set === 'target') { S.settings.target = Math.max(cur.tgt.min, num(t.value) || cur.settings.target); save(); renderView(); }
  if (t.id === 'pname') { store.set('rd_name', t.value.trim().slice(0, 20) || 'Pemain'); renderView(); }
  if (t.dataset && t.dataset.rn) { const p = P(t.dataset.rn), v = t.value.trim(); if (p && v) { p.name = v; save(); renderView(); } else if (p) t.value = p.name; }
  if (t.closest && t.closest('#rf') && cur && cur.preview) cur.preview($('#rf'));
});
document.addEventListener('submit', e => {
  if (e.target.id === 'addf') {
    e.preventDefault(); const v = $('#addn').value.trim() || `${cur.ent} ${S.players.length + 1}`;
    mutate(null, S => S.players.push({ id: uid(), name: v }));
    const a = $('#addn'); if (a) a.focus();
  }
});
document.addEventListener('toggle', e => { const i = e.target.id; if (i === 'hist') histOpen = e.target.open; else if (i === 'chartd') chartOpen = e.target.open; else if (i === 'arcd') arcOpen = e.target.open; }, true);

/* ============================================================
   SKIN — lapisan tampilan: emoji → ikon SVG, kartu dengan pip & wajah, tanpa mengubah logika
============================================================ */
const SKIN = (() => {
  const L = (d, x = '') => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${x}>${d}</svg>`;
  const F = (d) => `<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${d}</svg>`;
  const E = d => `<svg class="ic em" viewBox="0 0 32 32" aria-hidden="true">${d}</svg>`;
  const SP = 'M12 2C9 6.5 3 9.5 3 14.2a4.6 4.6 0 0 0 8 3.1c-.1 1.9-.8 3.6-2.2 4.7h6.4c-1.4-1.1-2.1-2.8-2.2-4.7a4.6 4.6 0 0 0 8-3.1C21 9.5 15 6.5 12 2z';
  const HT = 'M12 21.5C5 16 2 12.4 2 8.6A5 5 0 0 1 12 6.6 5 5 0 0 1 22 8.6c0 3.8-3 7.4-10 12.9z';
  const DM = 'M12 1.5 21 12l-9 10.5L3 12z';
  const CL = 'M12 2.5a4.6 4.6 0 0 0-3.6 7.4 4.6 4.6 0 1 0 2.4 8.3c-.1 1.6-.7 2.9-1.9 3.8h6.2c-1.2-.9-1.8-2.2-1.9-3.8a4.6 4.6 0 1 0 2.4-8.3A4.6 4.6 0 0 0 12 2.5z';
  const SU = { '♠': [SP, 0], '♥': [HT, 1], '♦': [DM, 1], '♣': [CL, 0] };
  const suit = (s, cls = '') => `<svg class="su${SU[s][1] ? ' r' : ''} ${cls}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${SU[s][0]}"/></svg>`;
  const av = c => E(`<circle cx="16" cy="16" r="16" fill="${c}"/><circle cx="16" cy="12.5" r="5.2" fill="#fff" fill-opacity=".93"/><path d="M5.5 27c1.5-5.500 6-8 10.500-8s9 2.500 10.500 8a16 16 0 0 1-21 0z" fill="#fff" fill-opacity=".93"/>`);
  const CROWN = 'M3 24 5 9l7 8 4-10 4 10 7-8 2 15z';
  const I = {
    trophy: L('<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4v1a3 3 0 0 0 4 2.800M16 6h4v1a3 3 0 0 1-4 2.800"/><path d="M12 13v4M8 20h8M10 17h4"/>'),
    target: L('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.500" fill="currentColor"/>'),
    hourglass: L('<path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/>'),
    flag: L('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'),
    pad: L('<rect x="2.500" y="7" width="19" height="11" rx="5"/><path d="M7 10v5M4.500 12.500h5"/><circle cx="16" cy="11.500" r=".9" fill="currentColor"/><circle cx="18.500" cy="13.500" r=".9" fill="currentColor"/>'),
    smile: L('<circle cx="12" cy="12" r="9"/><path d="M8.500 14.500c1 1.600 6 1.600 7 0"/><circle cx="9" cy="9.500" r=".8" fill="currentColor"/><circle cx="15" cy="9.500" r=".8" fill="currentColor"/>'),
    user: L('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.400 3.600-7 8-7s8 2.600 8 7"/>'),
    users: L('<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-3.800 2.900-6 6.500-6s6.500 2.200 6.500 6"/><path d="M16 4.500a3.500 3.500 0 0 1 0 7M18 14.300c2.200.7 3.500 2.500 3.500 5.700"/>'),
    flame: L('<path d="M12 22c4 0 7-2.800 7-7 0-3-2-5-3-7-1 2-2 3-3.500 3 0-4-1.500-6-3.500-8C8.500 6 5 9 5 15c0 4.200 3 7 7 7z"/>'),
    spoon: L('<ellipse cx="12" cy="7" rx="4" ry="5.500"/><path d="M12 12.500V22"/>'),
    refresh: L('<path d="M20 11a8 8 0 0 0-14-4M4 4v4h4M4 13a8 8 0 0 0 14 4M20 20v-4h-4"/>'),
    gear: L('<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6.500"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.900 4.900l2.100 2.100M17 17l2.100 2.100M19.100 4.900 17 7M7 17l-2.100 2.100"/>'),
    warn: L('<path d="M12 3 2 20h20z"/><path d="M12 10v4.500M12 17.200v.3"/>'),
    broom: L('<path d="M15 3l-5 8"/><path d="M6 11h9l3 10H4z"/><path d="M9 15l-1 6M13 15l1 6"/>'),
    medal: L('<circle cx="12" cy="15" r="5.500"/><path d="M8 3l4 6 4-6M9.500 15l1.800 1.800 3.200-3.500"/>'),
    books: L('<rect x="4" y="3" width="5" height="18" rx="1"/><rect x="10" y="3" width="5" height="18" rx="1"/><path d="M16.500 5.500l4 .9-3.200 14.600-4-.9z"/>'),
    trash: L('<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>'),
    bag: L('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3M3 13h18"/>'),
    bolt: F('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
    plug: L('<path d="M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0zM12 17v5"/>'),
    ban: L('<circle cx="12" cy="12" r="9"/><path d="M5.600 5.600l12.800 12.800"/>'),
    heart: L(`<path d="${HT}"/>`),
    hearts: F(`<path d="${HT}"/>`),
    cards: L('<rect x="3" y="6" width="11" height="15" rx="2" transform="rotate(-12 8.500 13.500)"/><rect x="10" y="3" width="11" height="15" rx="2" transform="rotate(10 15.500 10.500)"/>'),
    share: L('<path d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6"/>'),
    dice: L('<rect x="3.500" y="3.500" width="17" height="17" rx="4"/><circle cx="8.500" cy="8.500" r="1.100" fill="currentColor"/><circle cx="15.500" cy="8.500" r="1.100" fill="currentColor"/><circle cx="12" cy="12" r="1.100" fill="currentColor"/><circle cx="8.500" cy="15.500" r="1.100" fill="currentColor"/><circle cx="15.500" cy="15.500" r="1.100" fill="currentColor"/>'),
    down: L('<path d="M12 4v16M6 14l6 6 6-6"/>'),
    okc: L('<circle cx="12" cy="12" r="9"/><path d="M7.500 12.500l3 3 6-6.500"/>'),
    spark: L('<path d="M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800z"/><path d="M19 17l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>'),
    burst: L('<path d="M12 2l2.500 6 6.500-.5-5 4.500 1.500 7.500L12 16.500 6.500 19.500 8 12 3 7.500 9.500 8z"/>'),
    siren: L('<path d="M6 18v-6a6 6 0 0 1 12 0v6M4 21h16M12 3V1M3.500 6.500 2 5.500M20.500 6.500 22 5.500"/>'),
    arrow: L('<path d="M4 12h16M14 6l6 6-6 6"/>'),
    skull: L('<path d="M12 3a8 8 0 0 0-5 14v3h10v-3a8 8 0 0 0-5-14z"/><circle cx="9" cy="12" r="1.500"/><circle cx="15" cy="12" r="1.500"/>'),
    up: L('<path d="M3 17l6-6 4 4 8-9M15 6h6v6"/>'),
    dn: L('<path d="M3 7l6 6 4-4 8 9M15 18h6v-6"/>'),
    sun: L('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M19.100 4.900l-1.400 1.400M6.300 17.700l-1.400 1.400"/>'),
    moon: L('<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z"/>'),
    clock: L('<circle cx="12" cy="13" r="8"/><path d="M12 8.500V13l3 2M9 2h6"/>'),
    clip: L('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.500h6V4M8.500 10h7M8.500 14h7M8.500 17.500h4"/>'),
    bot: L('<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M9 3.500h6"/><circle cx="9" cy="14" r="1.200" fill="currentColor"/><circle cx="15" cy="14" r="1.200" fill="currentColor"/>'),
    mega: L('<path d="M3 10v4h3l8 4V6L6 10zM18 9a4 4 0 0 1 0 6"/>'),
    eye: L('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    shuffle: L('<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/>'),
    x: L('<path d="M6 6l12 12M18 6 6 18"/>'),
    abc: L('<text x="2" y="17" font-size="13" font-weight="800" fill="currentColor" stroke="none" font-family="system-ui,sans-serif">Aa</text>'),
    rocket: L('<path d="M12 2c4 2 6 6 6 10l-3 3H9l-3-3c0-4 2-8 6-10zM9 15l-3 4 4-1M15 15l3 4-4-1"/><circle cx="12" cy="9.500" r="1.500"/>'),
    play: L('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.500v5l4.500-2.500z" fill="currentColor"/>'),
    search: L('<circle cx="11" cy="11" r="7"/><path d="M16.500 16.500 21 21"/>'),
    compass: L('<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>'),
    globe: L('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'),
    star: F('<path d="M12 2.500l2.900 6 6.600.9-4.800 4.600 1.200 6.500L12 17.400 6.100 20.500l1.200-6.500L2.500 9.400l6.600-.9z"/>'),
    home: L('<path d="M3 11l9-8 9 8M5 10v10h14V10"/>'),
    sig: L('<path d="M5 20v-4M10 20v-8M15 20V8M20 20V4"/>'),
    tv: L('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'),
    scroll: L('<path d="M7 3h11a2 2 0 0 1 2 2v13a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-2h4V5a2 2 0 0 1 0-2zM11 8h6M11 12h6"/>'),
    pen: L('<path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4"/>'),
    book: L('<path d="M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2 2-1.500 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14"/>'),
    chat: L('<path d="M4 5h16v11H9l-5 4z"/>'),
    inbox: L('<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>'),
    save: L('<path d="M5 3h12l3 3v15H5zM8 3v6h8V3M8 21v-7h8v7"/>'),
    // lambang game
    joker: E('<rect x="6.500" y="2.500" width="19" height="27" rx="3.500" fill="#fff" stroke="url(#gBlue)" stroke-width="2.300"/><path d="M16 8l2.200 4.800 5.200.6-3.900 3.500 1.100 5.100L16 19.500l-4.600 2.500 1.100-5.100-3.900-3.500 5.200-.6z" fill="url(#gGold)" stroke="#c98a10" stroke-width=".8" stroke-linejoin="round"/>'),
    shit: E(`<g transform="translate(0 32) scale(1 -1)"><path d="${CROWN}" fill="url(#gPurple)"/><rect x="3" y="25" width="26" height="4" rx="1.500" fill="url(#gPurple)"/></g><path d="M16 9v10M11.500 15.500 16 20l4.500-4.500" stroke="#fff" stroke-width="2.200" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
    mask: E('<path d="M2 11c5-3 9-3 14-1 5-2 9-2 14 1 0 7-5 12-10 12-3 0-4-3-4-3s-1 3-4 3C7 23 2 18 2 11z" fill="url(#gDark)" stroke="#e0a21b" stroke-width="1.300"/><ellipse cx="9.500" cy="13.500" rx="3.200" ry="2" fill="#ffe08a"/><ellipse cx="22.500" cy="13.500" rx="3.200" ry="2" fill="#ffe08a"/>'),
    spade: E(`<g transform="scale(1.333)"><path d="${SP}" fill="url(#gDark)"/></g><path d="M16 7c-2.500 3.500-6.500 5.500-6.500 9" stroke="#fff" stroke-opacity=".35" stroke-width="1.500" fill="none" stroke-linecap="round"/>`),
    diam: E('<path d="M16 2 28 16 16 30 4 16z" fill="url(#gRed)"/><path d="M16 2l5 14-5 14M16 2l-5 14 5 14M4 16h24" stroke="#fff" stroke-opacity=".55" fill="none" stroke-width="1"/>'),
    heartE: E('<path d="M16 29C5 20 2 14 2 9.500 2 5.500 5 3 8.500 3c3 0 5.500 1.800 7.500 5C18 4.800 20.500 3 23.500 3 27 3 30 5.500 30 9.500 30 14 27 20 16 29z" fill="url(#gRed)"/><path d="M8 8c1-1.500 3-2 4.500-1" stroke="#fff" stroke-opacity=".6" stroke-width="1.800" fill="none" stroke-linecap="round"/>'),
    boltE: E('<path d="M18.500 1.500 6 18h8l-2 12.500L26 13h-8.500z" fill="url(#gGold)" stroke="#d98a0b" stroke-width="1.200" stroke-linejoin="round"/>'),
    crownE: E(`<path d="${CROWN}" fill="url(#gGold)" stroke="#c98a10" stroke-width="1" stroke-linejoin="round"/><rect x="3" y="25" width="26" height="4" rx="1.500" fill="url(#gGold)" stroke="#c98a10"/><circle cx="16" cy="6.500" r="2" fill="#ff5a6e"/><circle cx="5" cy="8" r="1.600" fill="#ff5a6e"/><circle cx="27" cy="8" r="1.600" fill="#ff5a6e"/>`),
    spoonE: E('<g transform="rotate(40 16 16)"><ellipse cx="16" cy="8.500" rx="5.500" ry="7" fill="url(#gSilver)" stroke="#6c82b3" stroke-width="1.500"/><path d="M16 15v14" stroke="#6c82b3" stroke-width="3" stroke-linecap="round"/></g>'),
    lens: E('<circle cx="13" cy="13" r="8.500" fill="#e8f0ff" stroke="url(#gBlue)" stroke-width="3"/><path d="M19.500 19.500 28 28" stroke="#143fb8" stroke-width="4" stroke-linecap="round"/><path d="M13 7l4 6-4 6-4-6z" fill="url(#gRed)"/>'),
    a1: av('#f2994a'), a2: av('#6b7280'), a3: av('#e0a21b'), a4: av('#8b5e3c'), a5: av('#3aa76d'), a6: av('#8b5cf6'), me: av('#1e55e3')
  };
  const M = {
    '🏆': 'trophy', '🎯': 'target', '👑': 'crownE', '💩': 'shit', '⏳': 'hourglass', '🏁': 'flag', '🎮': 'pad', '😂': 'smile', '😅': 'smile', '😵': 'smile',
    '🧑‍💼': 'me', '🧑': 'me', '👤': 'user', '🔥': 'flame', '🥄': 'spoonE', '🔄': 'refresh', '♻': 'refresh', '⚙': 'gear', '⚠': 'warn', '🧹': 'broom', '👥': 'users',
    '🎖': 'medal', '🏅': 'medal', '📚': 'books', '🗑': 'trash', '💼': 'bag', '⚡': 'boltE', '🔌': 'plug', '⛔': 'ban', '♡': 'heart', '❤': 'hearts', '🎴': 'cards',
    '📤': 'share', '🎲': 'dice', '⬇': 'down', '✅': 'okc', '✨': 'spark', '🎉': 'spark', '💥': 'burst', '🕵': 'lens', '🚨': 'siren', '➔': 'arrow', '💀': 'skull',
    '📈': 'up', '📉': 'dn', '☀': 'sun', '🌙': 'moon', '⏱': 'clock', '🕒': 'clock', '⏰': 'clock', '📋': 'clip', '🤖': 'bot', '📣': 'mega', '👀': 'eye',
    '🔁': 'shuffle', '🔀': 'shuffle', '❌': 'x', '🤥': 'mask', '🔤': 'abc', '🚀': 'rocket', '🐢': 'hourglass', '🎬': 'play', '🔍': 'search', '🔎': 'search',
    '🧭': 'compass', '🌍': 'globe', '⭐': 'star', '🏠': 'home', '📶': 'sig', '📺': 'tv', '📜': 'scroll', '✏': 'pen', '📖': 'book', '🗣': 'chat', '📥': 'inbox', '💾': 'save',
    '🃏': 'joker', '🦊': 'a1', '🐼': 'a2', '🐯': 'a3', '🦉': 'a4', '🐸': 'a5', '🐙': 'a6'
  };
  // lambang per game dipilih lewat emoji katalog: ♠ ♦ di katalog adalah emoji ♠️ ♦️ (sama dengan simbol kartu) → ditangani lewat konteks
  const GAMEEM = new Set(['spade', 'diam']);
  const esc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const keys = Object.keys(M).sort((a, b) => b.length - a.length);
  const RX = new RegExp('(?:' + keys.map(esc).join('|') + '|[♠♥♦♣])\\uFE0F?', 'gu');
  const SKIPT = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'OPTION', 'SVG', 'TITLE']);
  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <linearGradient id="gGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#e0a21b"/></linearGradient>
    <linearGradient id="gBlue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6ea2ff"/><stop offset="1" stop-color="#1e55e3"/></linearGradient>
    <linearGradient id="gRed" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7a8a"/><stop offset="1" stop-color="#d3182e"/></linearGradient>
    <linearGradient id="gPurple" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b58cff"/><stop offset="1" stop-color="#6a35c9"/></linearGradient>
    <linearGradient id="gDark" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a4a73"/><stop offset="1" stop-color="#0f1d3d"/></linearGradient>
    <linearGradient id="gSilver" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f7ff"/><stop offset="1" stop-color="#9db0d8"/></linearGradient></defs></svg>`;
  function emoji(m, ctx) {
    const base = m.replace(/️/g, '');
    if (SU[base]) {
      // simbol kartu (♠ ♦ di dalam katalog game dipakai sebagai lambang game)
      if (ctx && ctx.closest && ctx.closest('.t-art,.cont,.favrow,.gh,.dt-art,.bd,.sec-h') && (base === '♠' || base === '♦' || base === '♥') && /️$/.test(m)) return I[base === '♠' ? 'spade' : base === '♦' ? 'diam' : 'heartE'];
      return suit(base);
    }
    if (base === '🃏' && !(ctx && ctx.closest && ctx.closest('.t-art,.cont,.favrow,.gh,.dt-art'))) return I.cards;
    return I[M[base]] || m;
  }
  function textNode(n) {
    const t = n.nodeValue; RX.lastIndex = 0; if (!RX.test(t)) return; RX.lastIndex = 0;
    const p = n.parentNode; if (!p || SKIPT.has((p.nodeName || '').toUpperCase()) || (p.closest && p.closest('[data-noskin]'))) return;
    let h = '', last = 0, m; const ex = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    while ((m = RX.exec(t))) { h += ex(t.slice(last, m.index)) + emoji(m[0], p); last = m.index + m[0].length; }
    h += ex(t.slice(last));
    const tpl = document.createElement('template'); tpl.innerHTML = h; p.replaceChild(tpl.content, n);
  }
  // pip kartu
  const PIPX = [18, 42], PIPY = [11, 30, 45, 60, 79];
  const PIPS = {
    2: [[30, 11], [30, 79, 1]], 3: [[30, 11], [30, 45], [30, 79, 1]],
    4: [[18, 11], [42, 11], [18, 79, 1], [42, 79, 1]], 5: [[18, 11], [42, 11], [30, 45], [18, 79, 1], [42, 79, 1]],
    6: [[18, 11], [42, 11], [18, 45], [42, 45], [18, 79, 1], [42, 79, 1]], 7: [[18, 11], [42, 11], [30, 28], [18, 45], [42, 45], [18, 79, 1], [42, 79, 1]],
    8: [[18, 11], [42, 11], [30, 28], [18, 45], [42, 45], [30, 62, 1], [18, 79, 1], [42, 79, 1]],
    9: [[18, 11], [42, 11], [18, 30], [42, 30], [30, 45], [18, 60, 1], [42, 60, 1], [18, 79, 1], [42, 79, 1]],
    10: [[18, 11], [42, 11], [30, 20], [18, 33], [42, 33], [18, 57, 1], [42, 57, 1], [30, 70, 1], [18, 79, 1], [42, 79, 1]]
  };
  const pip = (s, x, y, k, flip) => `<g transform="translate(${x} ${y})${flip ? ' rotate(180)' : ''} scale(${k}) translate(-12 -12)"><path d="${SU[s][0]}"/></g>`;
  function faceArt(r, s) {
    if (r === 'A') return `<svg class="face" viewBox="0 0 60 90" fill="currentColor"><g transform="translate(30 45) scale(2.100) translate(-12 -12)"><path d="${SU[s][0]}"/></g></svg>`;
    if (PIPS[r]) return `<svg class="face" viewBox="0 0 60 90" fill="currentColor">${PIPS[r].map(p => pip(s, p[0], p[1], .78, p[2])).join('')}</svg>`;
    const fig = {
      K: `<path d="M13 58V34l10 12 7-16 7 16 10-12v24z" fill="#e8b23a" stroke="currentColor" stroke-width="1.800" stroke-linejoin="round"/><rect x="12" y="59" width="36" height="7" rx="2" fill="#e8b23a" stroke="currentColor" stroke-width="1.800"/><circle cx="13" cy="33" r="2.300"/><circle cx="30" cy="29" r="2.300"/><circle cx="47" cy="33" r="2.300"/>`,
      Q: `<path d="M14 58 11 36l11 10 8-18 8 18 11-10-3 22z" fill="#e8b23a" stroke="currentColor" stroke-width="1.800" stroke-linejoin="round"/><path d="M13 60q17 9 34 0v6q-17 8-34 0z" fill="#e8b23a" stroke="currentColor" stroke-width="1.800"/><circle cx="30" cy="25" r="3.500"/><circle cx="11" cy="34" r="2"/><circle cx="49" cy="34" r="2"/>`,
      J: `<path d="M30 27c11 0 17 7 17 17v13L30 67 13 57V44c0-10 6-17 17-17z" fill="#e8b23a" stroke="currentColor" stroke-width="1.800" stroke-linejoin="round"/><path d="M19 46h22M30 46v18" stroke="currentColor" stroke-width="1.800" fill="none"/><path d="M36 27c6-8 12-8 14-4-4 0-6 2-8 8" fill="currentColor"/>`
    }[r];
    if (!fig) return '';
    return `<svg class="face fc" viewBox="0 0 60 90" fill="currentColor"><rect x="3" y="4" width="54" height="82" rx="6" fill="none" stroke="currentColor" stroke-opacity=".45" stroke-width="1.400"/><path d="M3 45 57 45" stroke="currentColor" stroke-opacity=".25"/>${fig}<g transform="translate(9 8) scale(.55)"><path d="${SU[s][0]}"/></g><g transform="translate(51 82) rotate(180) scale(.55)"><path d="${SU[s][0]}"/></g></svg>`;
  }
  function card(el) {
    if (el.dataset.sk || el.classList.contains('back')) return;
    const cv = el.querySelector('.cv'); if (!cv) return;
    const r = (cv.firstChild && cv.firstChild.nodeType === 3 ? cv.firstChild.nodeValue : '').trim();
    const i = cv.querySelector('i'); const sm = i && (i.textContent || '').trim(); const sEl = i && i.querySelector('svg.su');
    let s = sm && SU[sm] ? sm : null;
    if (!s && sEl) s = sEl.classList.contains('r') ? ('♥') : null;
    if (!r) return;
    if (!s) { const st = el.querySelector('.st'); const t = st && st.textContent.trim(); if (t && SU[t]) s = t; }
    if (!s) { const lab = el.getAttribute('aria-label') || ''; const m = lab.match(/[♠♥♦♣]/); if (m) s = m[0]; }
    if (!s) return;
    el.dataset.sk = '1'; el.dataset.r = r; el.dataset.s = s;
    if (!el.querySelector('.face')) { const tpl = document.createElement('template'); tpl.innerHTML = faceArt(r, s); if (tpl.content.firstChild) el.insertBefore(tpl.content, el.firstChild); }
  }
  function dress(root) {
    if (root.nodeType === 3) { textNode(root); return; }
    if (root.nodeType !== 1) return;
    if (SKIPT.has(root.nodeName.toUpperCase())) return;
    // kartu dulu: baca simbol asli sebelum teks diganti SVG
    if (root.matches && root.matches('.pc')) card(root);
    root.querySelectorAll && root.querySelectorAll('.pc:not([data-sk])').forEach(card);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = []; let n;
    while ((n = w.nextNode())) list.push(n);
    list.forEach(textNode);
  }
  let q = new Set(), raf = 0;
  function flush() { raf = 0; const a = [...q]; q = new Set(); a.forEach(n => { if (n.isConnected) dress(n); }); }
  function start() {
    document.body.insertAdjacentHTML('afterbegin', DEFS);
    dress(document.body);
    new MutationObserver(ms => {
      for (const m of ms) { if (m.type === 'characterData') q.add(m.target); else m.addedNodes.forEach(n => q.add(n)); }
      if (!raf) raf = requestAnimationFrame(flush);
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  return { start, dress };
})();

/* ============================================================
   REGISTRY GLOBAL (window.RD)
============================================================ */
window.RD = (() => {
  const games = {};
  return {
    register(id, api) { games[id] = api; },
    get: id => games[id] ? games[id].get() : undefined,
    set: (id, v) => { if (games[id]) games[id].set(v); },
    setMe: (id, s) => { if (games[id]) games[id].setMe(s); },
    refresh: id => {
      if (games[id]) games[id].refresh();
      else if (typeof renderPlay === 'function') renderPlay();
    },
    start: (id, n, humans, names) => { if (games[id]) games[id].start(n, humans, names); },
    act: (name, el) => { if (ACT[name]) ACT[name](el); }
  };
})();

/* ============================================================
   INIT
============================================================ */
function init() {
  SKIN.start();
  const saved = store.get('rd_theme');
  let dark = false; try { dark = saved ? saved === 'dark' : false; } catch (e) {}
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  if (store.get('rd_lite') === '1') document.body.classList.add('lite');
  go(parseHash(), true);
  const jm = (location.hash || '').match(/^#join=([A-Za-z0-9]{3,8})$/);
  if (jm) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} netJoin(jm[1]); }
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
