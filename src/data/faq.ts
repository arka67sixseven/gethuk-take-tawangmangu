export interface FaqItem {
  readonly id: string;
  readonly question: string;
  readonly answer: string;
}

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'daya-tahan',
    question: 'Berapa lama daya tahan Gethuk Take jika dibawa untuk perjalanan jauh?',
    answer:
      'Untuk varian Gethuk Klasik dalam kondisi suhu ruang sejuk bertahan sekitar 1–2 hari (dan 4–5 hari di dalam kulkas). Bila perjalanan Anda panjang atau ingin mengirim ke luar kota, kami sangat menyarankan memilih kemasan vakum Frozen yang dapat bertahan hingga 30 hari di dalam freezer.',
  },
  {
    id: 'cara-saji-frozen',
    question: 'Bagaimana cara menyajikan Gethuk Frozen atau Gethuk Crispy di rumah?',
    answer:
      'Keluarkan kemasan frozen dan diamkan di suhu ruang sekitar 10–15 menit agar tidak terlalu beku. Untuk varian Crispy/Lumer (Keju Melt, Cokelat Lumer, Cothot), goreng dalam minyak panas api sedang 3–4 menit hingga kuning keemasan, atau gunakan air fryer 180°C selama 8–10 menit. Untuk varian Klasik, cukup dikukus 5–7 menit hingga hangat dan pulen kembali.',
  },
  {
    id: 'kirim-luar-kota',
    question: 'Apakah Gethuk Take melayani pengiriman ke luar kota atau luar provinsi?',
    answer:
      'Ya, kami melayani pemesanan kemasan frozen untuk dikirim ke berbagai kota di Indonesia (bahkan produk kami pernah dibawa hingga Hong Kong). Anda dapat menyusun pesanan di Keranjang Oleh-Oleh, pilih opsi "Kirim Frozen Luar Kota", lalu kirim rincian ke WhatsApp kami untuk konfirmasi ekspedisi dan ongkos kirim terbaik.',
  },
  {
    id: 'wisata-edukasi',
    question: 'Berapa jumlah minimal peserta untuk Wisata Edukasi / Outing Class sekolah?',
    answer:
      'Reservasi rombongan Wisata Edukasi melalui formulir di halaman ini melayani rombongan mulai dari 10 hingga 300 peserta (TK/PAUD, SD/MI, SMP/SMA, maupun komunitas). Silakan kirim rencana tanggal kunjungan dan jumlah peserta melalui formulir reservasi agar tim kami dapat menyiapkan jadwal, pemandu, dan paket kegiatan yang sesuai.',
  },
  {
    id: 'legalitas',
    question: 'Apakah Gethuk Take sudah memiliki izin edar pangan resmi?',
    answer:
      'Ya, produk retail Gethuk Take Tawangmangu dikemas secara higienis dalam dus resmi yang dilengkapi pendaftaran BPOM RI MD dan P-IRT sebagai komitmen kami terhadap keamanan pangan bagi seluruh keluarga.',
  },
  {
    id: 'jam-buka',
    question: 'Kapan jam operasional gerai di Tawangmangu dan apakah bisa ambil langsung?',
    answer:
      'Gerai kami di Ngunut RT 04/06, Tawangmangu buka setiap hari pukul 07.00 – 19.00 WIB. Anda bisa datang langsung atau memesan terlebih dahulu lewat Keranjang Oleh-Oleh dengan opsi "Ambil di Gerai Tawangmangu" agar pesanan Anda siap saat tiba.',
  },
] as const;
