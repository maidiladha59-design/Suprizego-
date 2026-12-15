import type { SpecialDayId } from "./special-days";

export type SpecialDayGuide = {
  /** Judul besar halaman panduan. */
  judul: string;
  /** Pengantar singkat di bawah judul. */
  intro: string;
  /** Enam contoh kata-kata siap kirim. */
  ucapan: readonly string[];
};

export const SPECIAL_DAY_GUIDES: Record<SpecialDayId, SpecialDayGuide> = {
  "hari-ibu": {
    judul: "Ucapan Hari Ibu & kado digital untuk Ibu",
    intro:
      "Kalau kata \"terima kasih, Bu\" susah keluar langsung, tulis di sini. Pilih kalimat di bawah, ubah sesukamu, tambah foto lama dan surat, lalu kirim satu link ke Ibu.",
    ucapan: [
      "Bu, terima kasih sudah jadi tempat pulang yang paling aman. Selamat Hari Ibu, aku sayang Ibu.",
      "Doa Ibu yang diam-diam selalu menemaniku. Hari ini aku mau bilang: terima kasih, Bu.",
      "Maaf ya, Bu, kadang aku lupa kabarin. Padahal Ibu yang paling sering menunggu. Selamat Hari Ibu.",
      "Kalau suatu hari aku berhasil, itu karena ada Ibu yang tidak pernah berhenti percaya. Selamat Hari Ibu.",
      "Masakan Ibu masih juara satu di hatiku. Selamat Hari Ibu, sehat terus ya, Bu.",
      "Jarak boleh jauh, tapi rinduku ke Ibu selalu dekat. Selamat Hari Ibu, aku pulang secepatnya.",
    ],
  },
  "hari-ayah": {
    judul: "Ucapan Hari Ayah untuk sosok yang jarang bilang sayang",
    intro:
      "Ayah mungkin jarang bicara soal perasaan, tapi kerja kerasnya terasa setiap hari. Kirim ucapan yang bisa dia baca pelan-pelan, tanpa canggung.",
    ucapan: [
      "Yah, terima kasih sudah bekerja keras tanpa banyak mengeluh. Selamat Hari Ayah.",
      "Aku baru paham betapa beratnya jadi Ayah setelah dewasa. Terima kasih, Yah.",
      "Maaf kalau aku sering membantah. Ayah tetap pahlawan pertamaku. Selamat Hari Ayah.",
      "Dari Ayah aku belajar bertanggung jawab dan bertahan. Selamat Hari Ayah.",
      "Jarang bilang, tapi hari ini aku mau bilang: aku sayang Ayah.",
      "Ayah, semoga sehat selalu. Aku akan terus berusaha membuat Ayah bangga.",
    ],
  },
  "hari-guru": {
    judul: "Ucapan Hari Guru untuk guru yang tak pernah lupa kita",
    intro:
      "Tulis terima kasih untuk guru, wali kelas, atau dosen yang pernah mengubah cara kamu melihat dunia. Satu link cukup, tanpa perlu menunggu reuni.",
    ucapan: [
      "Terima kasih, Pak/Bu, sudah sabar mengulang penjelasan sampai kami paham. Selamat Hari Guru.",
      "Ilmu dari Bapak/Ibu masih kupakai sampai sekarang. Terima kasih, selamat Hari Guru.",
      "Maaf dulu sering ribut di kelas. Ternyata kesabaran Bapak/Ibu yang paling kuingat. Selamat Hari Guru.",
      "Guru terbaik bukan yang paling pintar, tapi yang percaya muridnya bisa. Terima kasih sudah percaya padaku.",
      "Dulu aku belum bisa apa-apa, sekarang aku bisa menulis ucapan ini. Terima kasih, Guruku.",
      "Selamat Hari Guru! Jasa Bapak/Ibu tidak tertulis di ijazah, tapi tertulis di hidupku.",
    ],
  },
  valentine: {
    judul: "Ucapan Valentine yang tulus, bukan sekadar template",
    intro:
      "Untuk pasangan, gebetan, atau sahabat yang kamu sayang. Pilih kalimat yang paling mirip kamu, lalu bungkus jadi kejutan yang dibuka pelan-pelan.",
    ucapan: [
      "Aku tidak butuh hari khusus untuk sayang sama kamu, tapi hari ini aku mau bilang lebih keras. Selamat Valentine.",
      "Terima kasih sudah jadi orang yang paling nyaman diajak cerita apa saja.",
      "Kalau cinta itu pilihan, aku masih memilih kamu setiap pagi. Selamat Valentine.",
      "Maaf kalau aku sering lupa bilang sayang. Hari ini kubayar lunas: aku sayang kamu.",
      "Kamu bikin hal biasa terasa spesial. Selamat Hari Kasih Sayang.",
      "Untuk sahabatku: kamu juga cinta dalam hidupku, dalam arti yang paling tulus. Selamat Valentine.",
    ],
  },
  imlek: {
    judul: "Ucapan Imlek: harapan baik untuk keluarga dan sahabat",
    intro:
      "Tanggal Imlek berubah tiap tahun mengikuti kalender lunar, jadi siapkan ucapannya lebih awal. Kirim harapan baikmu lewat satu link yang rapi.",
    ucapan: [
      "Gong Xi Fa Cai! Semoga tahun ini penuh rezeki, sehat, dan kebahagiaan untuk keluarga.",
      "Selamat Tahun Baru Imlek. Semoga langkahmu dimudahkan dan usahamu semakin lancar.",
      "Xin Nian Kuai Le! Semoga kebersamaan kita makin erat di tahun yang baru.",
      "Terima kasih untuk tahun yang sudah kita lewati bersama. Semoga Imlek membawa berkah berlimpah.",
      "Semoga tahun ini membawa kesehatan, ketenangan, dan banyak alasan untuk tersenyum. Gong Xi Fa Cai.",
      "Maaf kalau tahun lalu ada salah kata. Di Imlek ini aku ingin memulai dengan hati yang bersih.",
    ],
  },
  lebaran: {
    judul: "Ucapan Lebaran: mohon maaf lahir dan batin",
    intro:
      "Tanggal Idul Fitri mengikuti kalender Hijriah, jadi bergeser tiap tahun. Selain ucapan, ini saat yang pas untuk meminta maaf dengan cara yang lebih personal.",
    ucapan: [
      "Selamat Idul Fitri. Mohon maaf lahir dan batin atas segala salah dan khilafku.",
      "Taqabbalallahu minna wa minkum. Semoga amal ibadah kita diterima dan kita kembali fitri.",
      "Maaf kalau ada kata yang menyakitkan, janji yang terlambat, atau kabar yang jarang. Selamat Lebaran.",
      "Terima kasih sudah jadi bagian dari tahun-tahunku. Semoga Lebaran membawa kebahagiaan di rumahmu.",
      "Bu, Pak, maafkan anakmu yang sering merepotkan. Selamat Idul Fitri, doakan aku terus ya.",
      "Semoga silaturahmi kita tidak terputus oleh jarak. Minal aidin wal faizin.",
    ],
  },
  halloween: {
    judul: "Ucapan Halloween yang seram tapi lucu",
    intro:
      "Cocok untuk teman atau pasangan yang suka kejutan. Bikin ucapanmu terasa misterius, lalu biarkan dia membuka sendiri satu per satu.",
    ucapan: [
      "Happy Halloween! Hati-hati, ada kejutan manis yang bersembunyi di balik link ini.",
      "Kostummu boleh seram, tapi senyummu tetap yang paling manis. Selamat Halloween.",
      "Tahun ini aku nggak minta permen, cukup ditemani kamu keliling cari hantu. Happy Halloween!",
      "Trick or treat? Pilih treat: aku traktir kamu makan malam ini.",
      "Semoga malam ini penuh tawa, bukan teriakan ketakutan. Happy Halloween, teman!",
      "Kalau ada yang mengikutimu malam ini, mungkin itu aku yang kangen. Happy Halloween.",
    ],
  },
  natal: {
    judul: "Ucapan Natal yang hangat untuk keluarga dan sahabat",
    intro:
      "Untuk keluarga, teman, atau rekan yang merayakan. Tulis ucapan yang hangat dan sopan, lalu kirim sebagai satu halaman yang enak dibuka.",
    ucapan: [
      "Selamat Natal. Semoga damai dan kasih Tuhan memenuhi rumah serta hatimu.",
      "Natal selalu mengingatkanku bahwa kehangatan keluarga adalah hadiah terbaik. Selamat Natal.",
      "Terima kasih untuk persahabatan sepanjang tahun ini. Selamat Natal dan tahun baru.",
      "Semoga sukacita Natal menyertaimu dan keluarga di setiap langkah. Selamat Natal.",
      "Maaf belum bisa hadir di perayaanmu, tapi doaku menyertai. Selamat Natal.",
      "Selamat Natal, Ma, Pa. Terima kasih sudah jadi alasan rumah selalu terasa hangat.",
    ],
  },
  "tahun-baru": {
    judul: "Ucapan Tahun Baru: harapan baru, cerita baru",
    intro:
      "Tutup tahun dengan terima kasih, buka tahun dengan harapan. Kirim ke keluarga, pasangan, atau sahabat yang menemanimu sepanjang tahun.",
    ucapan: [
      "Selamat Tahun Baru! Terima kasih sudah menemani tahun yang panjang ini.",
      "Semoga tahun ini lebih ramah padamu: lebih sehat, lebih tenang, lebih banyak tawa.",
      "Resolusiku sederhana: lebih sering kabarin kamu. Selamat Tahun Baru.",
      "Untuk yang sudah kita lewati: terima kasih. Untuk yang akan datang: ayo hadapi bareng.",
      "Maaf untuk salahku tahun lalu. Mari mulai lembaran baru dengan hati yang ringan.",
      "Selamat Tahun Baru, Keluargaku. Semoga kita tetap lengkap dan selalu bersama.",
    ],
  },
  "hari-anak": {
    judul: "Ucapan Hari Anak Nasional untuk si kecil kesayangan",
    intro:
      "Untuk anak, keponakan, atau adik kecil. Tulis dengan bahasa yang hangat, tambahkan foto lucunya, dan biarkan dia bermain di halamannya.",
    ucapan: [
      "Selamat Hari Anak Nasional, Sayang! Tumbuhlah ceria dan jangan berhenti penasaran.",
      "Kamu adalah hadiah terbaik untuk keluarga kita. Selamat Hari Anak.",
      "Hari ini bebas main sepuasnya! Selamat Hari Anak Nasional, jagoan kecil.",
      "Semoga kamu selalu berani mencoba hal baru dan tahu bahwa kami selalu ada.",
      "Maaf kalau Ayah dan Bunda kadang sibuk. Kamu tetap prioritas utama kami.",
      "Untuk adik kecilku: semoga mimpi-mimpimu tumbuh setinggi langit. Selamat Hari Anak.",
    ],
  },
  kartini: {
    judul: "Ucapan Hari Kartini untuk perempuan hebat di sekitarmu",
    intro:
      "Untuk ibu, guru, kakak, atau sahabat perempuan yang menginspirasi. Ucapkan terima kasihmu dengan kata-kata yang tulus.",
    ucapan: [
      "Selamat Hari Kartini. Terima kasih sudah jadi bukti bahwa perempuan bisa menjadi apa saja.",
      "Ibu, kamu Kartini pertamaku. Terima kasih sudah mengajarkanku berani bermimpi.",
      "Untuk sahabatku yang tangguh: terus bersinar, dunia butuh versi terbaikmu.",
      "Habis gelap terbitlah terang. Semoga langkahmu selalu diterangi. Selamat Hari Kartini.",
      "Terima kasih sudah memperjuangkan hal-hal yang membuat kami bisa belajar dan bekerja. Selamat Hari Kartini.",
      "Perempuan hebat tidak harus sempurna, cukup berani mencoba. Selamat Hari Kartini.",
    ],
  },
  hardiknas: {
    judul: "Ucapan Hari Pendidikan Nasional untuk guru dan pejuang ilmu",
    intro:
      "Untuk guru, dosen, teman seperjuangan, atau dirimu sendiri yang masih belajar. Pendidikan tidak pernah berhenti di bangku sekolah.",
    ucapan: [
      "Selamat Hari Pendidikan Nasional. Belajar tidak pernah berhenti di bangku sekolah.",
      "Terima kasih untuk semua yang sabar mengajar. Pendidikan terbaik dimulai dari kalian.",
      "Semoga pendidikan makin merata dan setiap anak punya kesempatan bermimpi.",
      "Teruslah belajar, karena ilmu tidak pernah terasa berat bagi yang mau bertumbuh.",
      "Untuk teman seperjuangan: semangat, kita pasti sampai garis akhir. Selamat Hardiknas.",
      "Terima kasih, guru-guruku. Kalian ada di balik setiap hal baik yang kulakukan hari ini.",
    ],
  },
  kemerdekaan: {
    judul: "Ucapan Hari Kemerdekaan yang penuh semangat",
    intro:
      "Rayakan 17 Agustus bersama keluarga, tetangga, atau tim kerja. Kirim ucapan yang membangkitkan semangat dan rasa bangga.",
    ucapan: [
      "Dirgahayu Republik Indonesia! Merdeka!",
      "Semoga kita bisa mengisi kemerdekaan dengan karya dan kebaikan setiap hari.",
      "Terima kasih kepada para pejuang yang mengorbankan segalanya. Kami akan menjaga warisannya.",
      "Merdeka itu bebas bermimpi dan berusaha. Selamat Hari Kemerdekaan!",
      "Selamat 17 Agustus! Mari rayakan dengan lomba, tawa, dan persatuan.",
      "Dirgahayu Indonesia. Bangga jadi bagian dari bangsa yang beragam dan saling menguatkan.",
    ],
  },
  batik: {
    judul: "Ucapan Hari Batik untuk bangga memakai warisan sendiri",
    intro:
      "Ajak teman dan keluarga berbatik bersama. Kirim ucapan singkat yang ringan, cocok untuk grup kantor, kelas, atau komunitas.",
    ucapan: [
      "Selamat Hari Batik Nasional! Bangga memakai warisan budaya Indonesia.",
      "Setiap motif batik punya cerita. Semoga kita ikut menjaga cerita itu.",
      "Hari ini kita kompak berbatik. Selamat Hari Batik, tim!",
      "Batik bukan sekadar kain, tapi jati diri. Selamat Hari Batik Nasional.",
      "Terima kasih para pengrajin batik yang menjaga tradisi dengan sabar.",
      "Yuk, pakai batik terbaikmu hari ini dan banggakan Indonesia.",
    ],
  },
  "sumpah-pemuda": {
    judul: "Ucapan Hari Sumpah Pemuda untuk semangat generasi muda",
    intro:
      "Untuk teman, organisasi, atau komunitas yang bergerak bersama. Kirim ucapan yang menyalakan semangat persatuan.",
    ucapan: [
      "Selamat Hari Sumpah Pemuda! Satu nusa, satu bangsa, satu bahasa: Indonesia.",
      "Pemuda hari ini adalah penjaga masa depan. Teruslah berkarya dan bersatu.",
      "Semangat 1928 masih relevan: bersatu dan bergerak untuk Indonesia.",
      "Untuk sahabat muda yang gigih berkarya: Indonesia butuh kamu. Selamat Hari Sumpah Pemuda.",
      "Persatuan dimulai dari saling menghargai perbedaan. Selamat Hari Sumpah Pemuda.",
      "Bangga jadi pemuda Indonesia. Mari wujudkan mimpi bersama.",
    ],
  },
  pahlawan: {
    judul: "Ucapan Hari Pahlawan untuk mengenang dan meneladani",
    intro:
      "Hari Pahlawan bisa jadi momen berterima kasih pada pejuang bangsa, juga pada pahlawan sehari-hari di sekitarmu.",
    ucapan: [
      "Selamat Hari Pahlawan. Terima kasih para pejuang yang telah memberikan segalanya untuk bangsa.",
      "Pahlawan juga ada di sekitar kita: orang tua, guru, tenaga kesehatan, dan petugas lapangan. Terima kasih.",
      "Kita meneladani mereka dengan berbuat baik dan jujur setiap hari.",
      "Pahlawan sejati tidak menunggu tepuk tangan. Terima kasih sudah selalu ada.",
      "Semoga semangat juang para pahlawan menyala di langkah kita. Selamat Hari Pahlawan.",
      "Ayah, kamu pahlawan dalam hidupku. Terima kasih sudah berjuang untuk kami.",
    ],
  },
  persahabatan: {
    judul: "Ucapan Hari Persahabatan untuk sahabat yang selalu ada",
    intro:
      "Sahabat sering jadi orang yang paling jarang kita beri ucapan. Hari ini, bikin dia tersenyum dengan satu link kecil.",
    ucapan: [
      "Terima kasih sudah jadi teman yang bisa kuajak tertawa dan menangis. Selamat Hari Persahabatan.",
      "Sahabat sejati bukan yang selalu di dekat, tapi yang tetap ada meski jauh. Kamu salah satunya.",
      "Maaf kalau aku sering telat balas pesan. Kamu tetap sahabat yang paling kuingat.",
      "Dari curhat tengah malam sampai tertawa tanpa alasan, kamu tetap rumah keduaku.",
      "Semoga persahabatan kita awet sampai tua. Selamat Hari Persahabatan!",
      "Hari ini aku traktir. Kamu pilih tempatnya, aku yang bayar. Selamat Hari Persahabatan.",
    ],
  },
  "ramadan": {
    judul: "Ucapan Selamat Berpuasa & menyambut Ramadan untuk keluarga dan sahabat",
    intro:
      "Ramadan adalah waktu yang pas untuk saling mengingatkan kebaikan dan meminta maaf. Pilih kalimat di bawah, ubah sesukamu, tambah foto kenangan, lalu kirim satu link.",
    ucapan: [
      "Marhaban ya Ramadan. Selamat menunaikan ibadah puasa, semoga setiap hari dipenuhi kesabaran dan keberkahan.",
      "Menjelang Ramadan, aku mohon maaf lahir dan batin kalau ada salah kata dan sikap. Selamat berpuasa.",
      "Semoga puasamu lancar dari sahur sampai berbuka, dan setiap lelah berganti pahala. Selamat berpuasa.",
      "Ramadan kali ini, semoga hati kita lebih lapang dan doa-doa baik kita saling bertemu. Selamat berpuasa.",
      "Tetap semangat sahurnya, ya. Semoga Ramadan membuat kita semakin dekat dengan keluarga dan sahabat.",
      "Terima kasih sudah jadi teman berbuka dan teman cerita. Selamat menjalankan ibadah puasa.",
    ],
  },
  "idul-adha": {
    judul: "Ucapan Idul Adha tentang ikhlas dan berbagi",
    intro:
      "Idul Adha mengingatkan kita pada pengorbanan dan kepedulian. Kirim ucapan hangat untuk keluarga, tetangga, dan sahabat.",
    ucapan: [
      "Selamat Hari Raya Idul Adha. Semoga keikhlasan dan kepedulian kita terus tumbuh sepanjang tahun.",
      "Idul Adha mengajarkan bahwa berbagi itu menenangkan. Semoga ibadah kurbanmu diterima. Selamat Idul Adha.",
      "Mohon maaf lahir dan batin ya. Semoga hari raya ini membawa kita pulang pada hati yang lebih lapang.",
      "Semoga rezekimu cukup dan berkah, dan setiap kebaikan yang kamu bagi kembali berlipat. Selamat Idul Adha.",
      "Walau jauh, doaku tetap sampai ke rumah. Selamat Idul Adha untuk keluarga tercinta.",
      "Terima kasih sudah selalu jadi orang yang mau berbagi. Selamat Hari Raya Idul Adha.",
    ],
  },
  "tahun-baru-islam": {
    judul: "Ucapan 1 Muharram untuk awal tahun hijriah yang baru",
    intro:
      "Awal tahun hijriah adalah waktu yang tenang untuk bersyukur dan memulai niat baik. Tulis harapan sederhanamu di sini.",
    ucapan: [
      "Selamat Tahun Baru Islam 1 Muharram. Semoga tahun ini penuh hijrah ke arah yang lebih baik.",
      "Semoga lembaran baru ini membawa lebih banyak syukur, sabar, dan kebaikan untuk kita. Selamat Tahun Baru Hijriah.",
      "Hijrah itu bukan soal tempat, tapi soal berani berubah jadi lebih baik. Selamat 1 Muharram.",
      "Doaku di awal tahun ini: hatimu tenang, langkahmu dimudahkan, dan keluargamu sehat selalu.",
      "Terima kasih sudah menemaniku di tahun yang lalu. Semoga tahun hijriah ini lebih hangat untuk kita.",
      "Mari mulai tahun ini dengan niat baik dan saling memaafkan. Selamat Tahun Baru Islam.",
    ],
  },
  "maulid-nabi": {
    judul: "Ucapan Maulid Nabi Muhammad SAW untuk meneladani akhlak mulia",
    intro:
      "Maulid adalah momen mengingat kelembutan dan kejujuran Rasulullah. Kirim ucapan yang menenangkan untuk orang-orang tersayang.",
    ucapan: [
      "Selamat memperingati Maulid Nabi Muhammad SAW. Semoga kita makin mudah meneladani akhlaknya.",
      "Semoga shalawat dan kebaikan menyertai langkahmu hari ini. Selamat Maulid Nabi.",
      "Dari beliau kita belajar sabar, jujur, dan menyayangi sesama. Selamat Maulid Nabi Muhammad SAW.",
      "Semoga peringatan Maulid ini menambah cinta kita pada kebaikan dan keluarga. Aamiin.",
      "Di hari yang penuh berkah ini, semoga hatimu dilembutkan dan rezekimu dilapangkan.",
      "Terima kasih sudah jadi teman yang saling mengingatkan pada kebaikan. Selamat Maulid Nabi.",
    ],
  },
  "kebangkitan-nasional": {
    judul: "Ucapan Hari Kebangkitan Nasional untuk semangat yang menyala",
    intro:
      "Semangat bangkit bisa dimulai dari hal kecil di sekitar kita. Kirim ucapan yang menyemangati teman, rekan, atau komunitasmu.",
    ucapan: [
      "Selamat Hari Kebangkitan Nasional. Semoga semangat bangkit dan belajar terus menyala dalam diri kita.",
      "Bangsa yang besar tumbuh dari orang-orang yang mau belajar dan bekerja sama. Mari bangkit bersama.",
      "Hari ini aku mengingatkan diri sendiri: kebangkitan dimulai dari kebiasaan kecil yang konsisten.",
      "Untuk teman seperjuanganku, terus melangkah ya. Setiap usaha kecil kita ikut membangun hal besar.",
      "Semoga kita terus menjadi generasi yang berani bermimpi dan berani bekerja.",
      "Selamat Harkitnas. Terima kasih sudah ikut menjaga semangat untuk maju.",
    ],
  },
  "pancasila": {
    judul: "Ucapan Hari Lahir Pancasila tentang persatuan dan kemanusiaan",
    intro:
      "Nilai-nilai Pancasila terasa paling nyata dalam sikap sehari-hari. Kirim ucapan yang mengajak saling menghargai.",
    ucapan: [
      "Selamat Hari Lahir Pancasila. Semoga kita terus merawat persatuan dalam keberagaman.",
      "Nilai terbaik itu dijalankan, bukan hanya dihafal. Mari mulai dari menghargai orang di sekitar kita.",
      "Semoga rasa gotong royong tidak pernah pudar di lingkungan kita. Selamat Hari Lahir Pancasila.",
      "Berbeda boleh, bermusuhan jangan. Mari saling menjaga. Selamat Hari Lahir Pancasila.",
      "Pancasila mengajarkan kita adil dan beradab. Semoga kita bisa memulainya dari hari ini.",
      "Terima kasih sudah jadi teman yang menghargai perbedaan. Selamat Hari Lahir Pancasila.",
    ],
  },
  "hari-santri": {
    judul: "Ucapan Hari Santri untuk para penuntut ilmu dan penjaga akhlak",
    intro:
      "Untuk santri, ustaz, ustazah, dan keluarga pesantren. Ucapkan terima kasih atas ilmu dan keteladanan yang dijaga.",
    ucapan: [
      "Selamat Hari Santri. Semoga ilmu yang dipelajari menjadi cahaya bagi diri sendiri dan banyak orang.",
      "Terima kasih para santri yang sabar belajar dan menjaga akhlak. Semangat terus.",
      "Untuk ustaz dan ustazah: terima kasih sudah membimbing dengan sabar. Selamat Hari Santri.",
      "Menuntut ilmu itu perjalanan panjang. Semoga langkahmu selalu dimudahkan. Selamat Hari Santri.",
      "Bangga punya sahabat yang tekun mengaji dan belajar. Selamat Hari Santri.",
      "Semoga para santri tumbuh menjadi pribadi yang berilmu, rendah hati, dan bermanfaat. Aamiin.",
    ],
  },
};
