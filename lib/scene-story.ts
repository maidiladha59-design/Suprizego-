import type { MomentId } from "./moments";

/** Alur cerita tiap game adegan: judul, petunjuk, maskot, dan catatan bawaan. Tiap momen punya versinya sendiri. */
export type SceneKind = "loker" | "lorongbuku" | "teleskop" | "lampion" | "cincin" | "bendera" | "kunci" | "pinata" | "kelereng" | "siram" | "toga" | "labirin" | "tangkap" | "kembar" | "harta" | "bintang" | "balon" | "roket" | "buku" | "gerbang" | "ijazah" | "kado" | "lemari" | "kereta" | "toples" | "sorot" | "poles" | "rumah" | "bianglala" | "piknik" | "mangkuk" | "beruang" | "perahu" | "payung" | "halte" | "lentera" | "pesta" | "loteng" | "salju" | "taman" | "kapur" | "surat" | "awan" | "jembatan" | "jendela" | "mercusuar" | "kotakpos";
export type Pet = "cat" | "dog" | "bunny";

export type SceneStory = {
  title: [string, string];
  hint: string;
  pet: Pet;
  noteLabel: string;
  back: string;
  shelf: string;
  notes: string[];
};

export const SCENE_STORY: Record<SceneKind, SceneStory> = {
  kunci: {
    title: ["BRANKAS", "SURAT"],
    hint: "Geser atau ketuk roda angka sampai cocok dengan kode di kertas.",
    pet: "cat",
    noteLabel: "Catatan",
    back: "Simpan lagi ke brankas",
    shelf: "Tarik catatan keluar dari brankas.",
    notes: [
      "Hai {n}. Aku bikin halaman ini karena kalau ngomong langsung, lidahku kelu.",
      "Tiap kamu lewat, hariku mendadak punya warna.",
      "Kamu sering ketawa di hal receh, dan itu yang paling kuingat.",
      "Di brankas ini cuma ada satu hal berharga: rasa yang mau kukatakan.",
    ],
  },
  pinata: {
    title: ["PUKUL", "PIÑATA"],
    hint: "Pukul piñata 5 kali sampai pecah, lalu ketuk kado dan kartu ulang tahun yang jatuh.",
    pet: "dog",
    noteLabel: "Kartu",
    back: "Selipkan lagi",
    shelf: "Ketuk kartu yang jatuh dari piñata.",
    notes: [
      "Selamat ulang tahun, {n}! Semoga hari ini manisnya sampai ke mana-mana.",
      "Doaku: tawamu makin sering, capekmu makin jarang.",
      "Terima kasih sudah jadi orang yang bikin sekitarmu hangat.",
      "Tiup lilinnya, sebut satu harapan. Aku ikut mengaminkan.",
    ],
  },
  kelereng: {
    title: ["JENTIK", "KELERENG"],
    hint: "Tarik kelereng ke belakang lalu lepas. Masukkan 3 kelereng ke toples hati.",
    pet: "cat",
    noteLabel: "Kenangan",
    back: "Masukkan lagi ke toples",
    shelf: "Ambil gulungan kertas dari toples.",
    notes: [
      "Satu kelereng, satu kenangan kita. Toples ini hampir penuh, {n}.",
      "Aku masih ingat hari kita ngobrol lama sampai lupa waktu.",
      "Hal-hal kecil bersamamu selalu jadi yang paling kuingat.",
      "Semoga toples ini terus penuh sampai tahun-tahun berikutnya.",
    ],
  },
  siram: {
    title: ["BUNGA", "LAYU"],
    hint: "Tahan layar untuk menyiram, lepas saat air tepat di zona hijau. Hidupkan bunganya 3 kali.",
    pet: "bunny",
    noteLabel: "Kelopak",
    back: "Simpan di bunga",
    shelf: "Petik kelopak yang baru mekar.",
    notes: [
      "{n}, aku minta maaf. Aku tahu kata saja belum cukup.",
      "Aku salah, dan aku nggak mau berlindung di balik alasan.",
      "Yang paling kusesali: membuatmu merasa sendirian.",
      "Kalau kamu mau memberi kesempatan, aku mau memperbaikinya pelan-pelan.",
    ],
  },
  labirin: {
    title: ["LABIRIN", "SURAT"],
    hint: "Geser jari ke arah tujuan untuk menggerakkan tokoh sampai surat.",
    pet: "bunny",
    noteLabel: "Petunjuk",
    back: "Simpan petunjuk",
    shelf: "Ketuk petunjuk yang tersangkut di semak.",
    notes: [
      "{n}, kamu berhasil menemukan jalannya. Aku sudah menunggu di ujung.",
      "Jalan ke kamu memang berliku, tapi tiap belokannya kuingat.",
      "Apa pun tikungannya, aku senang tersesat bersamamu.",
      "Surat di ujung ini cuma ingin bilang: aku sayang kamu.",
    ],
  },
  tangkap: {
    title: ["HUJAN", "HATI"],
    hint: "Geser keranjang, tangkap 8 hati dan bintang yang jatuh.",
    pet: "cat",
    noteLabel: "Pesan",
    back: "Simpan di keranjang",
    shelf: "Ketuk pesan yang ikut tertangkap.",
    notes: [
      "Delapan hati sudah kamu tangkap, {n}. Satu lagi ada di aku.",
      "Setiap hati yang jatuh itu satu alasan aku senyum karena kamu.",
      "Kamu gesit menangkap hati, semoga juga mau menjaganya.",
      "Terima kasih sudah mau main sampai sini.",
    ],
  },
  kembar: {
    title: ["KARTU", "KEMBAR"],
    hint: "Ketuk kartu, temukan semua 6 pasangan gambar.",
    pet: "dog",
    noteLabel: "Pasangan",
    back: "Simpan pasangan",
    shelf: "Ketuk pasangan kartu yang sudah cocok.",
    notes: [
      "{n}, kamu menemukan semua pasangannya. Ingatanmu hebat.",
      "Dari seribu kartu, rasanya cuma kamu yang cocok denganku.",
      "Kita seperti kartu kembar: beda gambar, tapi saling melengkapi.",
      "Semoga kita pasangan yang cocok juga di dunia nyata.",
    ],
  },
  harta: {
    title: ["GALI", "HARTA"],
    hint: "Ketuk tanah untuk menggali. Angka = jarak ke harta terdekat. Temukan 3 harta.",
    pet: "dog",
    noteLabel: "Harta",
    back: "Kubur lagi",
    shelf: "Ketuk harta yang sudah kamu gali.",
    notes: [
      "Tiga harta ketemu, {n}! Tapi yang paling berharga itu kamu.",
      "Aku sengaja menaruhnya dekat-dekat supaya kamu mau menggali sabar.",
      "Harta terbesar yang kutemukan adalah hari-hari bersamamu.",
      "Peta ini berakhir di sini, perjalanan kita belum.",
    ],
  },
  toga: {
    title: ["HARI", "TOGA"],
    hint: "Tarik tali tirai, antar wisudawan ke tiap sorotan sampai meja hakim, lalu tarik layar proyektor.",
    pet: "dog",
    noteLabel: "Sorotan",
    back: "Lanjut jalan",
    shelf: "Ketuk sorotan untuk membaca pidato.",
    notes: [
      "{n}, hari ini kamu resmi menyandang gelar sarjana!",
      "Semua begadang dan revisi itu akhirnya terbayar.",
      "Bangga banget sama kamu. Ini baru awal.",
    ],
  },
  bintang: {
    title: ["RASI", "BINTANG"],
    hint: "Ketuk bintang 1 sampai 8 berurutan. Tiap bintang memunculkan satu kata.",
    pet: "cat",
    noteLabel: "Pesan",
    back: "Simpan di langit",
    shelf: "Ketuk pesan yang jatuh dari bintang.",
    notes: [
      "Delapan bintang tersambung, {n}. Hatinya sengaja kubentuk untukmu.",
      "Kalau malam terasa sepi, lihat ke atas: ada satu rasi yang menyebut namamu.",
      "Aku tidak pandai merangkai kata, jadi kurangkai bintang.",
      "Pesan terakhirnya ada di ujung rasi ini.",
    ],
  },
  balon: {
    title: ["BALON", "RAHASIA"],
    hint: "Pecahkan balon sesuai nomor. Tiap balon menyimpan satu kata rahasia.",
    pet: "dog",
    noteLabel: "Pesan",
    back: "Simpan di pita",
    shelf: "Ketuk pesan yang menyangkut di balon.",
    notes: [
      "Kamu berhasil memecahkan semua balonnya, {n}. Kata rahasianya sudah lengkap.",
      "Ada satu hal yang selama ini kusimpan rapat-rapat di balon-balon ini.",
      "Tiap balon pecah, rasa di dalamnya ikut berhamburan.",
      "Pesan terakhirnya menunggumu setelah ini.",
    ],
  },
  roket: {
    title: ["ROKET", "CITA-CITA"],
    hint: "Dorong tuas ke atas untuk meluncurkan roket. Lalu tahan layar untuk menyalakan mesin, geser jari untuk mengarahkan, dan daratkan pelan-pelan di landasan.",
    pet: "cat",
    noteLabel: "Pesan",
    back: "Simpan di roket",
    shelf: "Ketuk pesan yang jatuh dari langit.",
    notes: [
      "{n}, aku mau mendaratkan satu hal di hatimu: perasaan yang selama ini kutahan.",
      "Mendarat itu susah, harus pelan dan tepat. Begitu juga caraku bilang suka.",
      "Aku sengaja bikin game ini supaya kamu tahu aku serius, bukan asal terbang.",
      "Pesan terakhirnya menunggumu setelah ini.",
    ],
  },
  kado: {
    title: ["KADO", "BERTUMPUK"],
    hint: "Ketuk kado di tumpukan. Cari tiga yang berpita emas, tiap kado menyimpan satu kata.",
    pet: "bunny",
    noteLabel: "Pesan",
    back: "Simpan di meja",
    shelf: "Ketuk pesan yang terselip di kado.",
    notes: [
      "{n}, tiga kado berpita emasnya ketemu. Isinya kusiapkan dari jauh hari.",
      "Aku tidak tahu kado mana yang paling kamu suka, jadi kubungkus semua doaku.",
      "Semoga tahun ini penuh hal baik, sebanyak tumpukan kado ini.",
      "Pesan terakhirnya menunggumu setelah ini.",
    ],
  },
  halte: {
    title: ["HALTE", "SENJA"],
    hint: "Seret tiap balon berpesan ke tali di bangku halte. Tiap balon yang terikat membuka satu kata.",
    pet: "dog",
    noteLabel: "Pesan",
    back: "Simpan di bangku",
    shelf: "Ketuk pesan yang terselip di tali balon.",
    notes: [
      "Hai {n}. Aku menunggu bus di sini, tapi sebenarnya menunggu keberanian untuk bilang sesuatu.",
      "Tiap balon ini membawa satu hal yang belum sempat kuucapkan.",
      "Kalau kamu membaca ini, berarti balonnya sampai.",
      "Pesan terakhirnya menunggumu setelah ini.",
    ],
  },
  lentera: {
    title: ["LENTERA", "RINDU"],
    hint: "Ketuk lentera yang meredup agar apinya tetap menyala. Tiap sepertiga malam membuka satu kata.",
    pet: "cat",
    noteLabel: "Doa",
    back: "Simpan di langit malam",
    shelf: "Ketuk doa yang terselip di lentera.",
    notes: [
      "{n}, tiap lentera ini kunyalakan untuk satu rindu yang kutitipkan padamu.",
      "Jaga apinya tetap menyala, seperti doa yang kuselipkan di dalamnya.",
      "Semoga cahayanya sampai ke tempatmu, di mana pun kamu berada.",
      "Doa terakhirnya menunggumu setelah ini.",
    ],
  },
  loteng: {
    title: ["KOTAK DI", "LOTENG"],
    hint: "Geser jari di pita untuk mengelupasnya, lalu ketuk tiap kenangan yang melayang keluar dari kotak.",
    pet: "cat",
    noteLabel: "Kenangan",
    back: "Simpan lagi ke kotak",
    shelf: "Ketuk kenangan yang terselip di kardus.",
    notes: [
      "{n}, kotak tua ini kutemukan di loteng, dan isinya semua tentang kita.",
      "Fotonya agak pudar, tapi ingatannya masih terang benderang.",
      "Ada hal-hal yang tak pernah usang, walau disimpan bertahun-tahun.",
      "Kenangan terakhirnya menunggumu setelah ini.",
    ],
  },
  salju: {
    title: ["BOLA", "SALJU"],
    hint: "Geser jari kiri-kanan untuk mengocok bola salju, lalu ketuk bintang emas yang melayang sebelum mengendap.",
    pet: "dog",
    noteLabel: "Pesan",
    back: "Simpan di kotak musik",
    shelf: "Ketuk pesan yang terselip di bola salju.",
    notes: [
      "{n}, tiap butir salju di dalam sini kusimpan untuk satu hal yang ingin kuucapkan.",
      "Di luar boleh dingin, tapi ingatan tentangmu selalu hangat.",
      "Kocok sekali lagi, dan hangatnya akan kembali.",
      "Pesan terakhirnya menunggumu setelah ini.",
    ],
  },
  taman: {
    title: ["TAMAN", "IBU"],
    hint: "Tahan dan geser kaleng penyiram ke atas bunga layu. Tiap bunga yang mekar membuka satu kata.",
    pet: "cat",
    noteLabel: "Doa",
    back: "Simpan di taman",
    shelf: "Ketuk doa yang terselip di kelopak bunga.",
    notes: [
      "{n}, taman kecil ini kutanam dari semua yang pernah kamu ajarkan.",
      "Bunganya sempat layu, tapi sabarmu selalu membuatnya mekar lagi.",
      "Tiap kelopak adalah satu terima kasih yang belum sempat kuucapkan.",
      "Doa terakhirnya menunggumu setelah ini.",
    ],
  },
  kapur: {
    title: ["PAPAN TULIS", "GURU"],
    hint: "Seret kapur melewati titik-titik putih di papan tulis. Tiap gambar yang selesai membuka satu kata.",
    pet: "bunny",
    noteLabel: "Pesan",
    back: "Simpan di papan tulis",
    shelf: "Ketuk pesan yang terselip di kotak kapur.",
    notes: [
      "{n}, tulisan di papan itu sudah terhapus, tapi pelajarannya tidak pernah.",
      "Terima kasih sudah sabar menjelaskan sampai aku mengerti.",
      "Tiap garis kapur yang kau tarik dulu kini jadi arah langkahku.",
      "Pesan terakhirnya menunggumu setelah ini.",
    ],
  },
  surat: {
    title: ["KOTAK SURAT", "MERAH MUDA"],
    hint: "Tarik surat ke belakang lalu lepas untuk melemparnya ke kotak surat. Tiap surat yang masuk membuka satu kata.",
    pet: "bunny",
    noteLabel: "Surat",
    back: "Simpan di kotak surat",
    shelf: "Ketuk surat yang terselip di kotak.",
    notes: [
      "{n}, aku menulis surat ini berkali-kali, tapi baru kali ini berani mengirimnya.",
      "Kotak merah muda ini cuma punya satu alamat: kamu.",
      "Kalau suratnya sampai, berarti keberanianku juga sampai.",
      "Surat terakhirnya menunggumu setelah ini.",
    ],
  },
  loker: {
    title: ["LOKER", "RAHASIA"],
    hint: "Ketuk tiga loker untuk menemukan angka kode, lalu ketuk roda angka sampai cocok untuk membuka loker merah muda. Tiap angka dan loker terakhir membuka satu kata.",
    pet: "cat",
    noteLabel: "Surat",
    back: "Simpan di loker",
    shelf: "Ketuk surat yang terselip di loker.",
    notes: [
      "{n}, aku menyelipkan surat ini di loker yang paling kamu lewati tiap sore.",
      "Angkanya kusebar di tiga loker, supaya kamu mau mencari sedikit lebih lama.",
      "Kalau kamu membacanya, berarti kamu memang mau tahu isi hatiku.",
      "Surat terakhirnya menunggumu setelah ini.",
    ],
  },
  lorongbuku: {
    title: ["LORONG", "BUKU"],
    hint: "Ketuk untuk melompati tumpukan buku, ambil catatan kecil di sepanjang lorong sampai pintu di ujung rak. Tiap catatan membuka satu kata.",
    pet: "cat",
    noteLabel: "Catatan",
    back: "Simpan di rak",
    shelf: "Ketuk catatan yang terselip di rak.",
    notes: [
      "{n}, aku menyelipkan catatan kecil di antara buku-buku yang biasa kamu pinjam.",
      "Lorong ini sepi, tapi rasanya selalu ramai kalau ada kamu.",
      "Tiap halaman yang kubaca ujung-ujungnya kamu juga.",
      "Catatan terakhirnya menunggumu setelah ini.",
    ],
  },
  teleskop: {
    title: ["RASI", "KITA"],
    hint: "Geser lensa teleskop ke tiap bintang dan tahan sampai terkunci. Bintang tersambung jadi hati, tiap dua bintang membuka satu kata.",
    pet: "cat",
    noteLabel: "Bintang",
    back: "Simpan di teleskop",
    shelf: "Ketuk catatan yang terselip di teleskop.",
    notes: [
      "{n}, dari atap ini aku selalu mencari satu rasi: yang bentuknya seperti kita.",
      "Kalau bintangnya bisa disambung jadi hati, berarti aku tidak salah menyimpan perasaan ini.",
      "Setiap tahun bersamamu terasa seperti bintang baru di langit yang sama.",
      "Catatan terakhirnya menunggumu setelah ini.",
    ],
  },
  lampion: {
    title: ["LAMPION", "MALAM"],
    hint: "Tarik kelereng ke belakang lalu lepas untuk menjentiknya ke atas. Kenai lampion yang bergoyang sampai menyala, tiap lampion membuka satu kata.",
    pet: "cat",
    noteLabel: "Pesan",
    back: "Simpan di lampion",
    shelf: "Ketuk pesan yang tergantung di lampion.",
    notes: [
      "{n}, malam ini aku menyalakan lampion satu per satu supaya kamu bisa menemukan jalan ke arahku.",
      "Ada yang meleset berkali-kali, tapi aku tidak berhenti mencoba.",
      "Kalau semua lampion menyala, artinya kamu sudah membaca perasaanku.",
      "Pesan terakhirnya menunggumu setelah ini.",
    ],
  },
  cincin: {
    title: ["KOTAK", "CINCIN"],
    hint: "Putar jari mengitari kotak untuk melepas pita lapis demi lapis. Tiap lapis membuka satu kata, lalu cincin berkilau muncul.",
    pet: "bunny",
    noteLabel: "Pita",
    back: "Simpan di kotak cincin",
    shelf: "Ketuk catatan yang terselip di balik pita.",
    notes: [
      "{n}, kotak kecil ini kubungkus berlapis-lapis karena isinya paling berharga.",
      "Setiap lapis pita adalah satu hal yang ingin kukatakan sejak lama.",
      "Aku ingin hari-hari kita seterusnya dibuka pelan-pelan seperti ini.",
      "Catatan terakhirnya menunggumu setelah ini.",
    ],
  },
  bendera: {
    title: ["LARI", "MERAH PUTIH"],
    hint: "Ketuk layar cepat-cepat untuk berlari membawa bendera. Serahkan ke teman di tiap gapura sampai bendera berkibar di tiang terakhir.",
    pet: "dog",
    noteLabel: "Pesan",
    back: "Simpan di tiang bendera",
    shelf: "Ketuk pesan yang terselip di tiang bendera.",
    notes: [
      "{n}, perjalanan ini panjang, tapi bendera sampai karena kita berlari bergantian.",
      "Merdeka itu bukan cuma hari ini, tapi juga keberanian untuk terus melangkah bersama.",
      "Terima kasih sudah menjadi teman yang menerima tongkat estafetku.",
      "Pesan terakhirnya menunggumu setelah ini.",
    ],
  },
  kotakpos: {
    title: ["KOTAK POS", "TENGAH MALAM"],
    hint: "Ketuk surat saat ia lewat di bawah cahaya lampu jalan yang bergoyang. Tiap surat yang masuk kotak pos membuka satu kata.",
    pet: "cat",
    noteLabel: "Surat",
    back: "Simpan di kotak pos",
    shelf: "Ketuk surat yang tertinggal di kotak pos.",
    notes: [
      "{n}, surat ini kutulis tengah malam, saat cuma lampu jalan yang mau menemaniku.",
      "Aku tidak berani mengirimnya siang hari, jadi kutitipkan pada gelap.",
      "Kalau kamu menemukannya, berarti keberanianku sampai juga padamu.",
      "Surat terakhirnya menunggumu setelah ini.",
    ],
  },
  awan: {
    title: ["HUJAN", "REDA"],
    hint: "Tahan awan hujan sampai airnya habis dan awan memutih. Tiap awan yang reda menambah pelangi dan membuka satu kata.",
    pet: "cat",
    noteLabel: "Pesan",
    back: "Simpan di bawah pelangi",
    shelf: "Ketuk pesan yang terselip di halte.",
    notes: [
      "{n}, hujan boleh turun selama itu, tapi aku tidak mau marahnya ikut menetap.",
      "Aku salah, dan aku mau bilang itu sambil menunggu hujan reda bersamamu.",
      "Setelah hujan selalu ada pelangi, semoga kita juga begitu.",
      "Pesan terakhirnya menunggumu setelah ini.",
    ],
  },
  jembatan: {
    title: ["JEMBATAN", "DAMAI"],
    hint: "Tahan sisi kiri dan kanan layar agar dua tokoh berjalan. Nyalakan empat lampion sampai bertemu, dan lepas jari saat angin berembus.",
    pet: "dog",
    noteLabel: "Pesan",
    back: "Simpan di lampion",
    shelf: "Ketuk pesan yang tergantung di pagar jembatan.",
    notes: [
      "{n}, aku berjalan setengah jembatan ini, setengahnya lagi kuharap kamu yang berjalan.",
      "Aku tidak mau menang, aku cuma mau kita bertemu di tengah.",
      "Lampion ini kunyalakan supaya kamu tahu aku masih menunggu.",
      "Pesan terakhirnya menunggumu setelah ini.",
    ],
  },
  jendela: {
    title: ["JENDELA", "SEBERANG"],
    hint: "Ketuk jendela yang berdenyut hati sebelum redup. Tiap sinyal yang ditemukan membuka satu kata.",
    pet: "cat",
    noteLabel: "Pesan",
    back: "Simpan di jendela",
    shelf: "Ketuk pesan yang terselip di jendela.",
    notes: [
      "{n}, dari ratusan jendela di sini, cuma satu yang selalu kucari tiap malam.",
      "Lampu yang berkedip itu bukan salah sambung, itu aku yang lagi memberanikan diri.",
      "Aku tidak pandai bicara, jadi kunyalakan saja lampunya.",
      "Pesan terakhirnya menunggumu setelah ini.",
    ],
  },
  mercusuar: {
    title: ["MERCUSUAR", "SENJA"],
    hint: "Geser jari untuk mengarahkan cahaya mercusuar ke kapal sampai ia terpandu ke dermaga. Tiap kapal yang selamat membuka satu kata.",
    pet: "dog",
    noteLabel: "Pesan",
    back: "Simpan di mercusuar",
    shelf: "Ketuk pesan yang dititipkan pada kapal.",
    notes: [
      "{n}, kalau aku kapalnya, kamulah cahaya yang selalu kutuju.",
      "Seperti mercusuar yang tak pernah lelah, begitu juga aku menyayangimu.",
      "Senja boleh berganti malam, arahku pulang tetap sama.",
      "Pesan terakhirnya menunggumu setelah ini.",
    ],
  },
  pesta: {
    title: ["PESTA", "SAHABAT"],
    hint: "Perhatikan urutan sahabat yang tos, lalu ketuk mereka dengan urutan yang sama. Tiap putaran membuka satu kata.",
    pet: "dog",
    noteLabel: "Ucapan",
    back: "Simpan di pesta",
    shelf: "Ketuk ucapan yang terselip di balon pesta.",
    notes: [
      "{n}, kamu sahabat yang bikin hari-hari biasa terasa seperti pesta.",
      "Kita boleh beda urutan langkah, tapi selalu kompak di tos terakhir.",
      "Terima kasih sudah selalu ada, di tawa maupun di hari buruk.",
      "Ucapan terakhirnya menunggumu setelah ini.",
    ],
  },
  mangkuk: {
    title: ["MANGKUK", "EMAS"],
    hint: "Seret tiap kepingan mangkuk ke tempatnya. Tiap keping yang tersambung emas membuka satu kata.",
    pet: "cat",
    noteLabel: "Pesan",
    back: "Simpan di meja",
    shelf: "Ketuk pesan yang terselip di mangkuk.",
    notes: [
      "{n}, mangkuk ini pecah karena kesalahanku, dan aku menyesal sekali.",
      "Tapi di Jepang, retakan disambung emas, jadi tambah indah dari sebelumnya.",
      "Aku ingin kita begitu: utuh lagi, dan lebih kuat dari sebelumnya.",
      "Pesan terakhirnya menunggumu setelah ini.",
    ],
  },
  beruang: {
    title: ["BERUANG", "BERTAMBAL"],
    hint: "Seret tiap tambalan ke lubang yang bentuknya sama. Tiap tambalan membuka satu kata.",
    pet: "bunny",
    noteLabel: "Pesan",
    back: "Peluk lagi",
    shelf: "Ketuk pesan yang terselip di saku beruang.",
    notes: [
      "{n}, beruang ini robek karena aku ceroboh, maafkan aku.",
      "Tiap tambalan kujahit sambil mengingat semua hal baik tentang kamu.",
      "Sekarang dia utuh lagi, tinggal menunggu pelukanmu.",
      "Pesan terakhirnya menunggumu setelah ini.",
    ],
  },
  perahu: {
    title: ["PERAHU", "KERTAS"],
    hint: "Geser jari untuk mengarahkan perahu kertas dan hindari batu. Tiap sepertiga sungai membuka satu kata.",
    pet: "dog",
    noteLabel: "Surat",
    back: "Simpan di perahu",
    shelf: "Ketuk surat yang dibawa perahu.",
    notes: [
      "{n}, kulipat surat maaf ini jadi perahu supaya bisa sampai padamu.",
      "Banyak batu di sungai ini, tapi aku tidak mau berhenti mengayuh.",
      "Semoga arusnya membawa kita ke seberang yang sama.",
      "Pesan terakhirnya menunggumu setelah ini.",
    ],
  },
  payung: {
    title: ["PAYUNG", "BERSAMA"],
    hint: "Geser payung agar mereka tidak kehujanan di tengah angin. Tiap sepertiga hujan membuka satu kata.",
    pet: "cat",
    noteLabel: "Pesan",
    back: "Simpan di bawah payung",
    shelf: "Ketuk pesan yang terselip di payung.",
    notes: [
      "{n}, hujan ini deras, tapi aku mau berteduh di payung yang sama denganmu.",
      "Kalau kemarin aku membuatmu kehujanan, hari ini aku yang memegang payungnya.",
      "Maaf sudah membiarkanmu sendirian di tengah badai.",
      "Pesan terakhirnya menunggumu setelah ini.",
    ],
  },
  rumah: {
    title: ["RUMAH", "KITA"],
    hint: "Ketuk saat lantai di derek tepat di atas rumah. Tiap lantai yang rapi membuka satu kata, lantai terakhir diberi atap hati.",
    pet: "cat",
    noteLabel: "Pesan",
    back: "Simpan di dalam rumah",
    shelf: "Ketuk pesan yang terselip di jendela rumah.",
    notes: [
      "{n}, rumah kecil ini kubangun pelan-pelan, satu lantai untuk tiap kenangan kita.",
      "Tiap jendelanya kuisi dengan hal-hal kecil yang bikin kita betah satu sama lain.",
      "Atapnya berbentuk hati, supaya apa pun badainya kita tetap pulang ke sini.",
      "Pesan terakhirnya menunggumu setelah ini.",
    ],
  },
  bianglala: {
    title: ["BIANGLALA", "BERDUA"],
    hint: "Ketuk saat gondola merah muda tepat di peron bawah. Tiap pasangan yang naik membuka satu kata.",
    pet: "dog",
    noteLabel: "Pesan",
    back: "Simpan di gondola",
    shelf: "Ketuk pesan yang terselip di gondola.",
    notes: [
      "{n}, naik bianglala ini rasanya seperti hari-hari kita: pelan, lalu tiba-tiba di puncak.",
      "Dari atas, lampu kota kelihatan kecil, tapi kamu tetap yang paling terang.",
      "Kalau nanti kita turun, aku mau naik lagi, asal denganmu.",
      "Pesan terakhirnya menunggumu setelah ini.",
    ],
  },
  piknik: {
    title: ["PIKNIK", "SENJA"],
    hint: "Ketuk burung yang mengincar makanan di tikar sampai matahari terbenam. Tiap sepertiga senja membuka satu kata.",
    pet: "bunny",
    noteLabel: "Pesan",
    back: "Simpan di keranjang",
    shelf: "Ketuk pesan yang terselip di keranjang piknik.",
    notes: [
      "{n}, kujaga piknik kita dari burung-burung nakal supaya senja ini utuh untuk kita berdua.",
      "Makanannya sederhana, tapi bersamamu semuanya terasa istimewa.",
      "Semoga masih banyak senja yang kita habiskan di atas tikar yang sama.",
      "Pesan terakhirnya menunggumu setelah ini.",
    ],
  },
  sorot: {
    title: ["PANGGUNG", "SELAMAT"],
    hint: "Geser jari untuk menyorotkan lampu ke tiap huruf spanduk SELAMAT!. Tiap dua huruf menyala, satu kata muncul.",
    pet: "dog",
    noteLabel: "Ucapan",
    back: "Simpan di panggung",
    shelf: "Ketuk ucapan yang terselip di balik tirai.",
    notes: [
      "Selamat, {n}! Hari ini lampu panggung menyorot kamu seorang.",
      "Semua begadang, revisi, dan kopi dingin itu akhirnya sampai di panggung ini.",
      "Dari bangku penonton, aku tepuk tangan paling keras.",
      "Ucapan terakhirnya menunggumu setelah ini.",
    ],
  },
  poles: {
    title: ["PIALA", "JUARA"],
    hint: "Gosok piala berdebu dengan jarimu sampai berkilau. Tiap bagian yang bersih memunculkan satu kata.",
    pet: "cat",
    noteLabel: "Pesan",
    back: "Simpan di rak piala",
    shelf: "Ketuk pesan yang terselip di alas piala.",
    notes: [
      "{n}, piala ini sudah lama menunggu kamu menggosok debunya.",
      "Kerja kerasmu selama ini tidak pernah pudar, hanya butuh hari ini untuk berkilau.",
      "Kamu juara bagiku, dengan atau tanpa piala.",
      "Pesan terakhirnya menunggumu setelah ini.",
    ],
  },
  toples: {
    title: ["TOPLES", "PERMEN"],
    hint: "Ketuk saat permen tepat di atas toples. Tiap tiga permen masuk, satu kata muncul.",
    pet: "bunny",
    noteLabel: "Pesan",
    back: "Simpan di meja",
    shelf: "Ketuk pesan yang terselip di toples.",
    notes: [
      "{n}, toplesnya penuh. Tiap permen kutitipi satu harapan untukmu.",
      "Semoga hari-harimu semanis permen-permen ini, dan seceria warnanya.",
      "Ambil satu kalau mau, sisanya kusimpan buat kita berdua.",
      "Pesan terakhirnya menunggumu setelah ini.",
    ],
  },
  kereta: {
    title: ["KERETA", "PESTA"],
    hint: "Tahan layar untuk menjalankan kereta, lepas untuk berhenti tepat di peron. Ada tiga stasiun, tiap stasiun membawa satu kata.",
    pet: "dog",
    noteLabel: "Pesan",
    back: "Simpan di stasiun",
    shelf: "Ketuk pesan yang dibawa kereta.",
    notes: [
      "{n}, kereta pestanya sudah berhenti di tiga stasiun. Tiap peron kutitipi satu kata.",
      "Aku ingin perjalananmu tahun ini selancar rel yang lurus dan secerah balon di langit.",
      "Terima kasih sudah ikut naik kereta ini sampai stasiun terakhir.",
      "Pesan terakhirnya menunggumu setelah ini.",
    ],
  },
  lemari: {
    title: ["KUE TENGAH", "MALAM"],
    hint: "Ketuk lemari dapur. Cari lilin, kue, dan kartu doa. Hati-hati, lemari kosong berderit.",
    pet: "cat",
    noteLabel: "Pesan",
    back: "Simpan di meja",
    shelf: "Ketuk pesan yang terselip di lemari.",
    notes: [
      "{n}, kuenya ketemu sebelum jam dua belas. Semua kusiapkan diam-diam.",
      "Lilin, kue, dan doa, tiga hal kecil yang kusimpan khusus untukmu.",
      "Semoga tahun ini semanis kue yang kita keluarkan malam ini.",
      "Pesan terakhirnya menunggumu setelah ini.",
    ],
  },
  ijazah: {
    title: ["GULUNGAN", "IJAZAH"],
    hint: "Ketuk roda angka sampai cocok dengan kode di kertas. Lalu ketuk gulungan, topi, dan medali di dalam peti.",
    pet: "cat",
    noteLabel: "Pesan",
    back: "Simpan di peti",
    shelf: "Ketuk pesan yang terselip di peti.",
    notes: [
      "{n}, petinya terbuka. Isinya kusimpan khusus untukmu.",
      "Ada hal yang selama ini kukunci rapat, dan kamu yang memegang kodenya.",
      "Terima kasih sudah sabar memutar angkanya sampai sini.",
      "Pesan terakhirnya menunggumu setelah ini.",
    ],
  },
  gerbang: {
    title: ["GERBANG", "KAMPUS"],
    hint: "Tahan layar untuk berjalan. Di bangku dan air mancur berhenti sebentar, lalu lanjut sampai gerbang.",
    pet: "dog",
    noteLabel: "Pesan",
    back: "Simpan di meja",
    shelf: "Ketuk pesan yang terselip di taman.",
    notes: [
      "{n}, kamu sampai di gerbang. Aku menunggu di sini sejak tadi.",
      "Taman ini menyimpan banyak langkah kita yang tidak pernah kuceritakan.",
      "Apa pun yang ada di balik gerbang, aku mau tetap berjalan di sampingmu.",
      "Pesan terakhirnya menunggumu setelah ini.",
    ],
  },
  buku: {
    title: ["PERPUS", "TERAKHIR"],
    hint: "Ketuk buku berpita hati di rak. Tiap buku yang benar menyimpan satu kata kenangan.",
    pet: "dog",
    noteLabel: "Pesan",
    back: "Simpan di meja",
    shelf: "Ketuk pesan yang terselip di buku.",
    notes: [
      "{n}, kamu menemukan ketiga bukunya. Ada kenangan yang kusimpan di sana.",
      "Di rak ini aku pernah diam-diam melihatmu belajar sampai larut.",
      "Tiap halaman yang kamu baca bikin aku makin kagum.",
      "Pesan terakhirnya menunggumu setelah ini.",
    ],
  },
};

export const SCENE_KIND_IDS = Object.keys(SCENE_STORY) as SceneKind[];

export function isSceneKind(value: string): value is SceneKind {
  return value in SCENE_STORY;
}

/** Catatan di dalam game: pakai isi kolom Alasan pembuat, jika kosong pakai bawaan. */
export function storyNotes(kind: SceneKind, recipient: string, custom?: readonly string[]): string[] {
  const own = (custom ?? []).map((item) => item.trim()).filter(Boolean).slice(0, 4);
  if (own.length > 0) return own;
  return SCENE_STORY[kind].notes.map((line) => line.replace("{n}", recipient));
}

type Override = Partial<SceneStory>;

/** Versi cerita per momen untuk game yang dipakai beberapa momen. Pengakuan memakai cerita dasar di atas. */
const MOMENT_STORY: Partial<Record<SceneKind, Partial<Record<MomentId, Override>>>> = {
  toples: {
    "ulang-tahun": {
      title: ["TOPLES", "PERMEN"],
      hint: "Ketuk saat permen tepat di atas toples. Tiap tiga permen masuk, satu doa ulang tahun muncul.",
      pet: "bunny",
      noteLabel: "Doa",
      back: "Simpan di meja",
      shelf: "Ketuk doa yang terselip di toples.",
      notes: [
        "Selamat ulang tahun, {n}! Toples permennya sudah penuh untukmu.",
        "Semoga tahun ini semanis permen dan seceria warna-warninya.",
        "Sehat, bahagia, dan sukses menemanimu sepanjang tahun ini.",
        "Sekarang waktunya tiup lilin.",
      ],
    },
  },
  kereta: {
    "ulang-tahun": {
      title: ["KERETA", "PESTA"],
      hint: "Tahan layar untuk menjalankan kereta, lepas untuk berhenti tepat di peron. Tiga stasiun, tiga doa ulang tahun.",
      pet: "dog",
      noteLabel: "Doa",
      back: "Simpan di stasiun",
      shelf: "Ketuk doa yang dibawa kereta.",
      notes: [
        "Selamat ulang tahun, {n}! Kereta pestanya tiba tepat waktu di tiga stasiun.",
        "Semoga sehat, bahagia, dan sukses menemanimu sepanjang tahun ini.",
        "Kue dan kejutannya menunggu di stasiun berikutnya.",
        "Sekarang waktunya tiup lilin.",
      ],
    },
  },
  lemari: {
    "ulang-tahun": {
      title: ["KUE TENGAH", "MALAM"],
      hint: "Ketuk lemari dapur. Cari lilin, kue, dan kartu doa sebelum dia bangun.",
      pet: "cat",
      noteLabel: "Doa",
      back: "Simpan di meja",
      shelf: "Ketuk doa yang terselip di lemari.",
      notes: [
        "Selamat ulang tahun, {n}! Kuenya sudah keluar dari lemari tepat sebelum tengah malam.",
        "Semoga sehat, bahagia, dan sukses menemanimu sepanjang tahun ini.",
        "Lilinnya sudah siap, tinggal satu hal lagi.",
        "Sekarang waktunya tiup lilin.",
      ],
    },
  },
  kado: {
    "ulang-tahun": {
      title: ["KADO", "BERTUMPUK"],
      hint: "Ketuk kado di tumpukan. Cari tiga yang berpita emas, tiap kado menyimpan satu doa ulang tahun.",
      pet: "bunny",
      noteLabel: "Doa",
      back: "Simpan di meja",
      shelf: "Ketuk doa yang terselip di kado.",
      notes: [
        "Selamat ulang tahun, {n}! Tiga kado berpita emasnya sudah kamu buka.",
        "Semoga sehat, bahagia, dan sukses menemanimu sepanjang tahun ini.",
        "Kadonya belum habis, masih ada kejutan sesudah ini.",
        "Sekarang waktunya tiup lilin.",
      ],
    },
  },
  ijazah: {
    wisuda: {
      title: ["GULUNGAN", "IJAZAH"],
      hint: "Ketuk roda angka sampai cocok dengan kode angkatan di kertas. Lalu ketuk gulungan ijazah, topi toga, dan medali di dalam peti.",
      pet: "cat",
      noteLabel: "Kenangan",
      back: "Simpan di peti",
      shelf: "Ketuk kenangan yang terselip di peti.",
      notes: [
        "Selamat, {n}! Peti ijazahmu terbuka dan isinya semua hasil kerja kerasmu.",
        "Gulungan ini bukti tiap begadang, tiap revisi, dan tiap doa yang tidak putus.",
        "Topi dan medalinya kecil, tapi bangga kami besar sekali.",
        "Sekarang bab baru menunggu.",
      ],
    },
  },
  gerbang: {
    wisuda: {
      title: ["GERBANG", "KAMPUS"],
      hint: "Tahan layar untuk berjalan menyusuri taman kampus. Di bangku dan air mancur berhenti sebentar, lalu lanjut sampai gerbang terakhir.",
      pet: "dog",
      noteLabel: "Kenangan",
      back: "Simpan di meja",
      shelf: "Ketuk kenangan yang terselip di taman.",
      notes: [
        "Selamat, {n}! Kamu akhirnya melewati gerbang kampus untuk yang terakhir kali sebagai mahasiswa.",
        "Bangku, air mancur, dan lorong-lorong ini sudah jadi saksi perjuanganmu.",
        "Gerbangnya tertutup di belakang, tapi jalan di depanmu terbuka lebar.",
        "Sekarang bab baru menunggu.",
      ],
    },
  },
  buku: {
    wisuda: {
      title: ["PERPUS", "TERAKHIR"],
      hint: "Ketuk buku berpita hati di rak. Tiap buku yang benar menyimpan satu kata kenangan kuliah.",
      pet: "dog",
      noteLabel: "Kenangan",
      back: "Simpan di meja",
      shelf: "Ketuk kenangan yang terselip di buku.",
      notes: [
        "Selamat, {n}! Ketiga bukunya ketemu: begadang, revisi, dan akhirnya lulus.",
        "Di rak ini kamu pernah menghabiskan banyak malam. Semuanya terbayar hari ini.",
        "Perpustakaan ini boleh sepi, tapi ceritamu akan terus dibaca.",
        "Sekarang bab baru menunggu."
      ],
    },
  },
  roket: {
    wisuda: {
      title: ["ROKET", "CITA-CITA"],
      hint: "Dorong tuas ke atas untuk meluncurkan roket. Lalu tahan layar untuk menyalakan mesin, geser jari untuk mengarahkan, dan daratkan pelan-pelan di landasan.",
      pet: "cat",
      noteLabel: "Pesan",
      back: "Simpan di roket",
      shelf: "Ketuk pesan yang jatuh dari langit.",
      notes: [
        "Selamat, {n}! Roketmu akhirnya mendarat tepat di cita-cita yang kamu kejar.",
        "Tiap begadang dan tiap revisi adalah bahan bakar yang tidak sia-sia.",
        "Kamu sudah sampai di planet pertama, masih banyak bintang di depan.",
        "Langkah berikutnya, terbang lebih tinggi. Kami ikut menyalakan mesinnya.",
      ],
    },
  },
  labirin: {
    "ulang-tahun": {
      title: ["LABIRIN", "PESTA"],
      hint: "Geser jari ke arah tujuan untuk mengantar tokoh sampai ke kue ulang tahun.",
      pet: "dog",
      noteLabel: "Doa",
      back: "Simpan doanya",
      shelf: "Ketuk doa yang menyangkut di balon.",
      notes: [
        "{n}, kamu berhasil sampai ke kuenya! Pestanya baru mulai.",
        "Jalan menuju hari ulang tahun memang berkelok, tapi kamu selalu sampai.",
        "Semoga tiap tikungan tahun ini mempertemukanmu dengan hal-hal baik.",
        "Sekarang waktunya tiup lilin. Sebut satu harapan, aku ikut mengaminkan.",
      ],
    },
    anniversary: {
      title: ["JALAN", "BERDUA"],
      hint: "Geser jari ke arah tujuan. Temani tokoh kecil sampai ke cincin.",
      pet: "cat",
      noteLabel: "Kenangan",
      back: "Simpan kenangan",
      shelf: "Ketuk kenangan yang tersangkut di lampu taman.",
      notes: [
        "{n}, kita sampai di ujung jalan ini, dan aku masih mau jalan lagi bersamamu.",
        "Jalan kita memang berkelok, tapi tiap belokannya kuingat.",
        "Kita pernah tersesat, tapi selalu menemukan jalan pulang yang sama: satu sama lain.",
        "Di ujung jalan ini ada cincin kecil: janji bahwa aku belum selesai denganmu.",
      ],
    },
    "minta-maaf": {
      title: ["JALAN", "PULANG"],
      hint: "Geser jari ke arah tujuan. Antar tokoh pulang sampai ke surat maaf.",
      pet: "bunny",
      noteLabel: "Maaf",
      back: "Simpan maafnya",
      shelf: "Ketuk kertas maaf yang basah kena hujan.",
      notes: [
        "{n}, kamu mau berjalan sampai sini, aku berterima kasih untuk itu.",
        "Aku tersesat karena egoku sendiri, dan jalan pulang ke kamu terasa jauh.",
        "Hujan ini bukan alasan. Aku yang salah, dan aku mau memperbaikinya.",
        "Surat di ujung jalan ini isinya jujur. Bacalah pelan-pelan.",
      ],
    },
    wisuda: {
      title: ["JALAN", "MENUJU TOGA"],
      hint: "Geser jari ke arah tujuan. Antar wisudawan kecil sampai ke toga.",
      pet: "dog",
      noteLabel: "Pesan",
      back: "Simpan pesan",
      shelf: "Ketuk pesan yang terselip di rak buku.",
      notes: [
        "{n}, jalan menuju toga memang berliku: revisi, begadang, dosen yang susah ditemui.",
        "Tapi kamu tidak berhenti di satu pun tikungan.",
        "Hari ini kamu sampai, dan aku ikut bangga dari pinggir lapangan.",
        "Di ujung jalan ini bukan akhir, tapi pintu ke jalan yang lebih besar.",
      ],
    },
  },
  tangkap: {
    "ulang-tahun": {
      title: ["HUJAN", "BINTANG"],
      hint: "Geser keranjang, tangkap kado dan bintang harapan yang berjatuhan sampai penuh.",
      pet: "dog",
      noteLabel: "Harapan",
      back: "Simpan harapan",
      shelf: "Ketuk harapan yang ikut tertangkap.",
      notes: [
        "Harapanmu sudah kamu tangkap, {n}. Semoga semuanya jatuh ke tempat yang tepat.",
        "Satu bintang untuk sehat, satu untuk rezeki, satu untuk tawa.",
        "Kamu gesit menangkap kejutan, semoga setahun ke depan juga begitu.",
        "Selamat ulang tahun. Semoga hari ini manisnya awet sampai malam.",
      ],
    },
    anniversary: {
      title: ["HUJAN", "KENANGAN"],
      hint: "Geser keranjang, tangkap kenangan yang jatuh satu per satu.",
      pet: "cat",
      noteLabel: "Kenangan",
      back: "Simpan kenangan",
      shelf: "Ketuk kenangan yang ikut tertangkap.",
      notes: [
        "Kenangan kita jatuh satu-satu, {n}, dan kamu menangkapnya semua.",
        "Ada yang lucu, ada yang canggung, semuanya masih kusimpan rapi.",
        "Kita nggak sempurna, tapi tiap kenangan itu bikin aku mau lanjut.",
        "Semoga masih banyak kenangan yang akan jatuh untuk kita tangkap.",
      ],
    },
    "minta-maaf": {
      title: ["HUJAN", "BUNGA"],
      hint: "Geser keranjang, tangkap kelopak bunga yang jatuh bersama hujan.",
      pet: "bunny",
      noteLabel: "Kelopak",
      back: "Simpan kelopaknya",
      shelf: "Ketuk kelopak yang ikut tertangkap.",
      notes: [
        "Kelopak ini jatuh bersama hujan, {n}. Semoga bisa menenangkan sedikit.",
        "Aku tahu kata maaf saja tidak cukup, jadi kutambah bunga.",
        "Bukan untuk membeli maafmu, hanya untuk bilang aku menyesal.",
        "Terima kasih sudah mau menangkapnya sampai habis.",
      ],
    },
    wisuda: {
      title: ["HUJAN", "BUKU"],
      hint: "Geser topi toga, tangkap buku dan pensil yang berjatuhan.",
      pet: "dog",
      noteLabel: "Catatan",
      back: "Simpan catatan",
      shelf: "Ketuk catatan yang ikut tertangkap.",
      notes: [
        "Buku dan pensil kamu tangkap semuanya, {n}. Begitu juga empat tahun ini.",
        "Tiap halaman yang jatuh itu satu malam begadang yang akhirnya lunas.",
        "Kamu menangkap ilmu, teman, dan versi dirimu yang lebih kuat.",
        "Sekarang saatnya menangkap mimpi berikutnya.",
      ],
    },
  },
  kembar: {
    "ulang-tahun": {
      title: ["KARTU", "PESTA"],
      hint: "Ketuk kartu, temukan semua 6 pasangan gambar pesta.",
      pet: "dog",
      noteLabel: "Kado",
      back: "Bungkus lagi",
      shelf: "Ketuk kado yang muncul dari kartu.",
      notes: [
        "{n}, kamu menemukan semua pasangan kartunya. Ingatanmu hebat!",
        "Kita seperti kartu kembar: tiap tahun ada saja yang cocok dan bikin tertawa.",
        "Satu pasangan satu doa: sehat, rezeki, tawa, dan teman yang tulus.",
        "Kado paling kecil dariku: terima kasih sudah ada.",
      ],
    },
    anniversary: {
      title: ["PASANGAN", "SERASI"],
      hint: "Ketuk kartu, temukan 6 pasangan gambar seperti kita berdua.",
      pet: "dog",
      noteLabel: "Pasangan",
      back: "Simpan pasangan",
      shelf: "Ketuk pasangan kartu yang sudah cocok.",
      notes: [
        "{n}, enam pasangan ketemu. Kita juga begitu: beda gambar, tapi serasi.",
        "Ada kartu yang butuh dua kali tebakan. Kita juga pernah salah paham dulu.",
        "Yang kupelajari: cocok itu bukan kebetulan, tapi dirawat.",
        "Mau jadi pasangan yang cocok lagi tahun depan?",
      ],
    },
    "minta-maaf": {
      title: ["KARTU", "DAMAI"],
      hint: "Ketuk kartu, temukan semua 6 pasangan sampai semuanya berdamai.",
      pet: "bunny",
      noteLabel: "Pasangan",
      back: "Simpan pasangan",
      shelf: "Ketuk pasangan kartu yang sudah damai.",
      notes: [
        "{n}, semua pasangan ketemu. Semoga kita juga bisa ketemu di tengah lagi.",
        "Kadang kita salah tebak satu sama lain, dan itu bikin jarak.",
        "Aku mau belajar menebak dengan benar: dengar dulu, baru bicara.",
        "Mau kita mulai dari kartu pertama lagi, pelan-pelan?",
      ],
    },
    wisuda: {
      title: ["KARTU", "STUDI"],
      hint: "Ketuk kartu, temukan 6 pasangan gambar kampus dan perjuangan.",
      pet: "dog",
      noteLabel: "Nilai",
      back: "Simpan nilai",
      shelf: "Ketuk kartu nilai yang sudah cocok.",
      notes: [
        "{n}, semua pasangan ketemu. Seperti teori dan praktik yang akhirnya nyambung.",
        "Dulu rasanya semua kartu terbalik dan nggak ada yang cocok.",
        "Pelan-pelan kamu hafal polanya, dan sekarang kamu lulus.",
        "Selamat, sarjana. Boleh bangga sebentar.",
      ],
    },
  },
  harta: {
    "ulang-tahun": {
      title: ["GALI", "KADO"],
      hint: "Ketuk tanah untuk menggali. Angka = jarak ke kado terdekat. Temukan 3 kado.",
      pet: "dog",
      noteLabel: "Kado",
      back: "Kubur lagi",
      shelf: "Ketuk kado yang sudah kamu gali.",
      notes: [
        "Tiga kado ketemu, {n}! Tapi kamu sendiri hadiah terbaik tahun ini.",
        "Sengaja kuletakkan berjauhan supaya kamu sabar menggali. Seperti hidup, pelan-pelan juga sampai.",
        "Isi kadonya cuma satu: doa yang tulus, semoga tahun ini lebih ringan.",
        "Sudah, sekarang buka suratnya. Pestanya belum selesai.",
      ],
    },
    anniversary: {
      title: ["PETI", "KENANGAN"],
      hint: "Ketuk tanah untuk menggali. Angka = jarak ke kenangan terdekat. Temukan 3 kenangan.",
      pet: "cat",
      noteLabel: "Kenangan",
      back: "Kubur lagi",
      shelf: "Ketuk kenangan yang sudah kamu gali.",
      notes: [
        "Tiga kenangan tergali, {n}. Dan semuanya ada kamu di dalamnya.",
        "Peti ini kukubur supaya kita ingat: yang berharga itu bukan barangnya, tapi waktunya.",
        "Kalau kita gali lagi tahun depan, semoga isinya lebih banyak.",
        "Peta ini belum habis. Ayo tambah tahun-tahun berikutnya.",
      ],
    },
    "minta-maaf": {
      title: ["GALI", "MAAF"],
      hint: "Ketuk tanah untuk menggali. Angka = jarak ke bunga terdekat. Temukan 3 bunga maaf.",
      pet: "bunny",
      noteLabel: "Maaf",
      back: "Kubur lagi",
      shelf: "Ketuk bunga yang sudah kamu gali.",
      notes: [
        "Tiga bunga maaf ketemu, {n}. Tanahnya basah, tapi bunganya tetap mekar.",
        "Aku menanam ini sejak malam itu, dan kusiram dengan penyesalan.",
        "Aku tidak minta semuanya kembali seperti semula, cukup beri aku kesempatan memperbaikinya.",
        "Sudah, silakan buka suratnya.",
      ],
    },
    wisuda: {
      title: ["GALI", "IJAZAH"],
      hint: "Ketuk tanah untuk menggali. Angka = jarak ke toga terdekat. Temukan 3 toga.",
      pet: "dog",
      noteLabel: "Toga",
      back: "Kubur lagi",
      shelf: "Ketuk toga yang sudah kamu gali.",
      notes: [
        "Tiga toga tergali, {n}. Dan yang keempat akhirnya ada di kepalamu.",
        "Semua yang kamu kubur dengan sabar akhirnya tumbuh.",
        "Ijazah ini bukan akhir. Ia kunci untuk pintu-pintu yang belum kamu ketuk.",
        "Sudah, ayo ke bagian berikutnya. Ada ucapan buat kamu.",
      ],
    },
  },
  bintang: {
    "ulang-tahun": {
      title: ["RASI", "ULTAH"],
      hint: "Sambung 8 bintang jadi hati, tiap bintang memunculkan satu kata doa.",
      noteLabel: "Doa",
      back: "Simpan doanya",
      shelf: "Ketuk doa yang jatuh dari bintang.",
      notes: [
        "{n}, delapan bintang ini kuberi satu per satu doa untuk umur barumu.",
        "Semoga tahun ini selalu ada bintang yang menuntunmu pulang.",
        "Semoga kamu selalu dikelilingi orang yang tulus.",
        "Sekarang tiup lilinnya, dan sebut satu harapan.",
      ],
    },
    anniversary: {
      title: ["RASI", "KITA"],
      hint: "Sambung 8 bintang jadi hati, tiap bintang menyimpan satu kata tentang kita.",
      notes: [
        "Delapan bintang, {n}. Satu untuk tiap cerita yang kita lewati.",
        "Rasi ini tidak ada di buku astronomi, hanya ada di antara kita.",
        "Terima kasih sudah tinggal di langitku.",
        "Kita lanjutkan ceritanya, ya.",
      ],
    },
    "minta-maaf": {
      title: ["RASI", "MAAF"],
      hint: "Sambung 8 bintang, tiap bintang membawa satu kata maaf.",
      noteLabel: "Maaf",
      back: "Simpan permintaan maaf",
      shelf: "Ketuk pesan maaf yang jatuh.",
      notes: [
        "{n}, aku sambung bintangnya karena aku mau bilang maaf dengan benar.",
        "Aku sadar caraku kemarin melukai, dan aku menyesal.",
        "Aku mau belajar supaya tidak mengulanginya.",
        "Kalau kamu mau, beri aku kesempatan sekali lagi.",
      ],
    },
    wisuda: {
      title: ["RASI", "WISUDA"],
      hint: "Sambung 8 bintang, tiap bintang menyimpan satu kata selamat.",
      noteLabel: "Ucapan",
      back: "Simpan ucapannya",
      shelf: "Ketuk ucapan yang jatuh dari bintang.",
      notes: [
        "Selamat, {n}! Delapan bintang ini untuk perjuangan yang akhirnya sampai.",
        "Tiap begadang dan tiap revisi sekarang jadi bintang yang bersinar.",
        "Aku bangga bisa melihatmu sampai di titik ini.",
        "Langkah berikutnya, bintang yang lebih tinggi.",
      ],
    },
  },
  balon: {
    "ulang-tahun": {
      title: ["BALON", "PESTA"],
      hint: "Pecahkan balon sesuai nomor, tiap balon menyimpan satu kata kejutan.",
      noteLabel: "Doa",
      back: "Simpan doanya",
      shelf: "Ketuk doa yang menyangkut di balon.",
      notes: [
        "Selamat ulang tahun, {n}! Semua balonnya sudah kamu pecahkan.",
        "Tiap balon menyimpan satu doa untukmu, semoga semuanya terkabul.",
        "Pestanya belum selesai, masih ada kejutan sesudah ini.",
        "Sekarang waktunya tiup lilin.",
      ],
    },
    anniversary: {
      title: ["BALON", "KITA"],
      notes: [
        "{n}, tiap balon ini satu kenangan yang kusimpan buat kita.",
        "Terima kasih sudah bertahan dan tumbuh bersama sampai hari ini.",
        "Semoga kita masih terus saling memilih.",
        "Ada pesan terakhir di balik halaman ini.",
      ],
    },
    "minta-maaf": {
      title: ["BALON", "MAAF"],
      noteLabel: "Maaf",
      back: "Simpan permintaan maaf",
      shelf: "Ketuk pesan maaf di balon.",
      notes: [
        "{n}, aku titip maaf di tiap balon karena kata-kataku sering macet.",
        "Aku tahu aku salah, dan aku tidak mau membela diri.",
        "Aku mau memperbaikinya pelan-pelan.",
        "Terima kasih sudah mau mendengarkan.",
      ],
    },
    wisuda: {
      title: ["BALON", "WISUDA"],
      noteLabel: "Ucapan",
      back: "Simpan ucapannya",
      shelf: "Ketuk ucapan yang menyangkut di balon.",
      notes: [
        "Selamat wisuda, {n}! Balonnya melambung, begitu juga bangga kami.",
        "Tiap balon satu kata untuk kerja kerasmu.",
        "Semoga langkah berikutnya sama cerahnya.",
        "Sekali lagi, selamat!",
      ],
    },
  },
};

/** Tahap rahasia setelah semua catatan dibaca (gunting amplop, pita kado, gulungan ijazah, dst.). */
export type SceneSecret = { title: string; drag: string; pull: string; pullHint: string };

const SECRETS: Record<MomentId, SceneSecret> = {
  pengakuan: { title: "Amplop rahasia", drag: "Geser gunting di sepanjang lipatan", pull: "Tarik amplop", pullHint: "Tarik amplopnya ke bawah" },
  "ulang-tahun": { title: "Pita kado", drag: "Geser gunting untuk memotong pita", pull: "Tarik kado", pullHint: "Tarik kadonya ke bawah" },
  anniversary: { title: "Amplop kenangan", drag: "Geser gunting di sepanjang lipatan", pull: "Tarik amplop", pullHint: "Tarik amplopnya ke bawah" },
  "minta-maaf": { title: "Amplop maaf", drag: "Geser gunting pelan-pelan di lipatan", pull: "Tarik amplop", pullHint: "Tarik amplopnya pelan-pelan" },
  wisuda: { title: "Gulungan ijazah", drag: "Geser gunting untuk memotong pita gulungan", pull: "Tarik gulungan", pullHint: "Tarik gulungannya ke bawah" },
};

export function sceneSecret(moment: string): SceneSecret {
  return SECRETS[moment as MomentId] ?? SECRETS.pengakuan;
}

/** Catatan netral untuk halaman Hari Spesial (tidak bernada pernyataan cinta). */
const DAY_NOTES = [
  "Untukmu, {n}. Semoga hari spesial ini terasa hangat dan penuh doa baik.",
  "Aku sengaja menyiapkan game kecil ini supaya harimu terasa berbeda.",
  "Terima kasih sudah ada, dan terima kasih sudah mau memainkannya sampai sini.",
  "Selamat merayakan. Semoga harimu menyenangkan.",
];

/** Cerita game untuk momen tertentu; Hari Spesial memakai catatan netral. */
export function getSceneStory(kind: SceneKind, moment?: string | null, specialDay?: string | null): SceneStory {
  const base = SCENE_STORY[kind];
  const override = moment ? MOMENT_STORY[kind]?.[moment as MomentId] : undefined;
  const story: SceneStory = { ...base, ...override };
  if (specialDay && !override?.notes) story.notes = DAY_NOTES;
  return story;
}

/** Catatan di dalam game untuk momen tertentu: isi kolom Alasan pembuat, atau bawaan momen itu. */
export function storyNotesFor(story: SceneStory, recipient: string, custom?: readonly string[]): string[] {
  const own = (custom ?? []).map((item) => item.trim()).filter(Boolean).slice(0, 4);
  if (own.length > 0) return own;
  return story.notes.map((line) => line.replace("{n}", recipient));
}
