import type { ServiceItem } from "@/types/service";

export const services: ServiceItem[] = [
  {
    slug: "makalah-dokumen",
    title: "Makalah & Dokumen",
    category: "dokumen",
    categoryLabel: "Dokumen & Riset",
    shortDescription:
      "Penyusunan makalah, esai, laporan bisnis, dan olah dokumen terstruktur dengan sitasi rapi.",
    description:
      "Layanan penyusunan dan pendampingan makalah, esai, review jurnal, proposal, hingga laporan bisnis profesional dengan format terstandar dan bebas plagiarisme.",
    answerSummary:
      "Layanan Makalah & Dokumen bikin.in membantu mahasiswa, peneliti, dan tim bisnis menyelesaikan dokumen tertulis secara cepat dan terstruktur. Klien menerima file siap pakai (DOCX/PDF) beserta daftar pustaka terformat melalui alur kirim brief, estimasi PM, pengerjaan, hingga revisi.",
    targetAudience:
      "Mahasiswa, peneliti, dan tim bisnis yang membutuhkan dokumen terstruktur.",
    painPoints: [
      "Deadline mepet sementara referensi jurnal kredibel sulit dicari dan dirangkum dengan cepat.",
      "Format penulisan, penomoran halaman, daftar isi, dan sitasi (APA/IEEE/Chicago) sering berantakan.",
      "Kesulitan menyusun proposal atau laporan bisnis agar argumen dan datanya terlihat meyakinkan.",
    ],
    useCases: [
      {
        track: "Tugas & Riset",
        title: "Makalah Kuliah, Esai & Review Literatur",
        problem:
          "Menumpuknya tugas makalah atau review jurnal di tengah jadwal padat dengan aturan sitasi ketat.",
        solution:
          "Riset referensi terpercaya, penyusunan argumen terstruktur, format sitasi otomatis, dan dokumen DOCX/PDF bebas plagiarisme yang siap dikumpulkan.",
      },
      {
        track: "Implementasi Bisnis",
        title: "Proposal Penawaran, SOP & Laporan Proyek",
        problem:
          "Tim bisnis perlu dokumen proposal, studi kelayakan, atau laporan evaluasi yang rapi untuk klien maupun manajemen.",
        solution:
          "Penulisan dokumen profesional lengkap dengan ringkasan eksekutif, tabel data terstruktur, dan tata letak bersih siap presentasi.",
      },
    ],
    workflowSteps: [
      "Kirim topik, panduan format/rubrik, dan deadline",
      "Riset referensi kredibel & penyusunan kerangka isi",
      "Penulisan lengkap, perapihan sitasi, & pengecekan QA",
      "Serah terima file DOCX/PDF beserta sesi revisi",
    ],
    deliverables: [
      "Dokumen lengkap format DOCX & PDF siap pakai",
      "Daftar pustaka dan sitasi terstandar (APA / IEEE / Chicago)",
      "Revisi sesuai kesepakatan brief awal",
    ],
    estimatedDays: "Estimasi sesuai brief",
    faqs: [
      {
        question: "Apa saja jenis dokumen yang dapat dikerjakan di bikin.in?",
        answer:
          "Kami menangani penyusunan makalah, esai, review literatur, proposal, laporan bisnis/proyek, serta perapihan format dan sitasi dokumen.",
      },
      {
        question: "Bagaimana sistem revisi untuk layanan Makalah & Dokumen?",
        answer:
          "Setiap pesanan mencakup revisi sesuai ruang lingkup brief awal yang disepakati bersama Project Manager.",
      },
      {
        question: "Apakah kerahasiaan dokumen klien dijamin?",
        answer:
          "Ya, seluruh file brief, data referensi, dan identitas klien dijaga kerahasiaannya dan tidak dipublikasikan.",
      },
    ],
  },
  {
    slug: "web-development",
    title: "Web Development",
    category: "teknologi",
    categoryLabel: "Teknologi & Digital",
    shortDescription:
      "Pembuatan website profil bisnis, landing page, hingga web app custom yang responsif.",
    description:
      "Jasa pembuatan website modern, sistem informasi bisnis, web application custom, integrasi API, dan optimasi performa menggunakan stack teknologi terkini.",
    answerSummary:
      "Layanan Web Development bikin.in ditujukan bagi bisnis, UMKM, startup, maupun proyek tugas akhir yang membutuhkan website cepat, responsif, dan terstruktur. Deliverable mencakup source code bersih, deployment siap pakai, serta dokumentasi singkat dengan alur konsultasi hingga serah terima.",
    targetAudience: "UMKM, startup, perusahaan, dan mahasiswa proyek akhir.",
    painPoints: [
      "Butuh website atau sistem informasi cepat, tetapi tidak punya waktu atau tim teknis untuk membangun dari nol.",
      "Proyek web tugas akhir mentok di integrasi database, login multi-role, atau error saat deployment.",
      "Website bisnis lama terasa lambat, kurang rapi di tampilan mobile, dan sulit memperbarui konten.",
    ],
    useCases: [
      {
        track: "Tugas & Riset",
        title: "Sistem Informasi & Web App Tugas Akhir",
        problem:
          "Mahasiswa butuh aplikasi web fungsional (CRUD, autentikasi, ekspor laporan) dengan kode yang mudah dipahami saat sidang.",
        solution:
          "Pengembangan web app dengan struktur kode bersih, database relasional rapi, dan sesi penjelasan alur sistem sebelum demo.",
      },
      {
        track: "Implementasi Bisnis",
        title: "Company Profile, Landing Page & Dashboard Operasional",
        problem:
          "Bisnis kehilangan calon pelanggan karena belum memiliki web profesional atau masih mencatat pesanan dan stok secara manual.",
        solution:
          "Website cepat dan SEO-friendly yang terintegrasi form/WhatsApp atau dashboard admin custom sesuai alur operasional bisnis.",
      },
    ],
    workflowSteps: [
      "Diskusi fitur, referensi tampilan, & target rilis",
      "Perancangan skema database & arsitektur halaman",
      "Development frontend, backend, & integrasi API",
      "Uji coba lintas perangkat, deployment, & serah terima repo",
    ],
    deliverables: [
      "Source code terstruktur dan mudah dipelihara",
      "Tampilan responsif desktop dan mobile",
      "Panduan penggunaan dan serah terima repository",
    ],
    estimatedDays: "Estimasi sesuai kompleksitas",
    faqs: [
      {
        question: "Teknologi apa yang digunakan untuk pembuatan website?",
        answer:
          "Pemilihan stack disesuaikan kebutuhan proyek, seperti Next.js, TypeScript, Tailwind CSS, serta backend REST API atau database relasional.",
      },
      {
        question: "Apakah klien mendapatkan source code penuh?",
        answer:
          "Ya, setelah tahap pelunasan dan serah terima selesai, seluruh source code dan aset proyek diserahkan kepada klien.",
      },
      {
        question: "Bagaimana alur konsultasi sebelum memulai proyek web?",
        answer:
          "Klien cukup mengirimkan kebutuhan fitur dan referensi tampilan melalui WhatsApp resmi atau form brief untuk mendapatkan estimasi timeline dan biaya.",
      },
    ],
  },
  {
    slug: "ui-ux-design",
    title: "UI/UX Design",
    category: "desain",
    categoryLabel: "Desain Produk",
    shortDescription:
      "Perancangan wireframe, desain antarmuka modern, dan prototype interaktif di Figma.",
    description:
      "Jasa perancangan pengalaman pengguna (UX) dan antarmuka visual (UI) untuk aplikasi web maupun mobile bisnis lengkap dengan design system.",
    answerSummary:
      "Layanan UI/UX Design bikin.in membantu pendiri produk, tim bisnis, dan developer merancang alur pengguna serta tampilan antarmuka yang jelas sebelum tahap coding. Klien mendapatkan file Figma terorganisir, komponen UI reusable, dan prototype interaktif.",
    targetAudience: "Startup, tim produk digital, bisnis, dan proyek desain.",
    painPoints: [
      "Punya ide produk digital, tetapi bingung menyusun alur layar agar mudah dipahami pengguna baru.",
      "Developer sulit mulai membangun aplikasi karena belum ada patokan desain dan komponen UI yang konsisten.",
      "Tampilan website atau aplikasi saat ini terasa kaku sehingga pengguna sering berhenti di tengah proses.",
    ],
    useCases: [
      {
        track: "Tugas & Riset",
        title: "Prototype Lomba UI/UX & Tugas Perancangan Sistem",
        problem:
          "Peserta lomba atau mahasiswa perlu desain antarmuka modern beserta user flow dan prototype yang bisa diklik saat presentasi.",
        solution:
          "Penyusunan wireframe, desain high-fidelity di Figma, dan prototype interaktif dengan alur yang jelas untuk diuji atau dipresentasikan.",
      },
      {
        track: "Implementasi Bisnis",
        title: "Redesign Produk & Design System Siap Development",
        problem:
          "Tim produk butuh pembaruan tampilan aplikasi/web agar lebih modern dan siap langsung di-inspect oleh developer.",
        solution:
          "Audit alur UX, perancangan ulang UI dengan komponen reusable, style warna, dan tipografi terstruktur di Figma.",
      },
    ],
    workflowSteps: [
      "Pemahaman tujuan produk & profil pengguna",
      "Penyusunan user flow & wireframe tiap layar",
      "Desain visual high-fidelity & komponen UI",
      "Prototype interaktif & handoff file Figma",
    ],
    deliverables: [
      "Wireframe alur pengguna (user flow)",
      "Desain antarmuka high-fidelity di Figma",
      "Prototype interaktif siap uji atau handoff ke developer",
    ],
    estimatedDays: "Estimasi sesuai jumlah layar",
    faqs: [
      {
        question: "Apakah file desain yang diberikan bisa langsung dipakai developer?",
        answer:
          "Ya, file Figma disusun dengan komponen, style warna, dan tipografi terstruktur agar mudah di-inspect saat proses development.",
      },
      {
        question: "Bisakah memesan desain ulang (redesign) website atau aplikasi yang sudah ada?",
        answer:
          "Bisa. Tim kami akan mengevaluasi alur dan tampilan saat ini lalu menyusun rancangan UI/UX baru sesuai target pengguna Anda.",
      },
    ],
  },
  {
    slug: "mobile-apps",
    title: "Mobile Apps",
    category: "teknologi",
    categoryLabel: "Aplikasi Mobile",
    shortDescription:
      "Pengembangan aplikasi Android & iOS (Flutter / React Native) untuk bisnis maupun proyek.",
    description:
      "Jasa pembuatan aplikasi mobile lintas platform (Android & iOS) menggunakan Flutter atau React Native yang terintegrasi dengan backend dan API bisnis Anda.",
    answerSummary:
      "Layanan Mobile Apps bikin.in membantu bisnis dan pembuat proyek membangun aplikasi Android/iOS yang cepat dan siap digunakan. Klien menerima source code, file build (APK/AAB), serta panduan integrasi API melalui alur scoping, UI/UX, development, dan QA.",
    targetAudience: "Bisnis, startup, UMKM, dan proyek tugas akhir berbasis mobile.",
    painPoints: [
      "Ingin aplikasi berjalan di Android dan iOS sekaligus tanpa membengkakkan biaya pengerjaan dua kali lipat.",
      "Pengembangan tugas akhir mobile sering terhambat error build Gradle, state management, atau koneksi API.",
      "Tim lapangan atau pelanggan kesulitan mengakses sistem lewat browser dan butuh aplikasi mobile yang praktis.",
    ],
    useCases: [
      {
        track: "Tugas & Riset",
        title: "Aplikasi Android Skripsi & Prototipe Mobile",
        problem:
          "Mahasiswa perlu aplikasi mobile berbasis Flutter/React Native yang terhubung ke database/API atau perangkat IoT sebelum jadwal sidang.",
        solution:
          "Pengembangan aplikasi fungsional lengkap dengan APK siap uji di HP dan panduan struktur kode.",
      },
      {
        track: "Implementasi Bisnis",
        title: "Aplikasi Operasional Lapangan, Absensi & Layanan Pelanggan",
        problem:
          "Bisnis membutuhkan aplikasi khusus untuk pencatatan order, tracking tim lapangan, atau pemesanan pelanggan secara langsung.",
        solution:
          "Aplikasi cross-platform responsif yang terhubung ke backend/REST API bisnis Anda dan siap diuji di perangkat nyata.",
      },
    ],
    workflowSteps: [
      "Scoping fitur aplikasi & kebutuhan integrasi API",
      "Perancangan alur layar & arsitektur Flutter/React Native",
      "Implementasi fitur, integrasi backend, & uji perangkat",
      "Build APK/test build & serah terima source code",
    ],
    deliverables: [
      "Source code aplikasi Flutter / React Native siap build",
      "File APK/test build untuk pengujian di perangkat",
      "Integrasi REST API & dokumentasi struktur proyek",
    ],
    estimatedDays: "Estimasi sesuai fitur",
    faqs: [
      {
        question: "Framework apa yang digunakan untuk pembuatan Mobile Apps?",
        answer:
          "Kami mendukung pengembangan cross-platform dengan Flutter maupun React Native agar efisien untuk Android dan iOS.",
      },
      {
        question: "Apakah bisa sekaligus dibuatkan backend dan desain UI-nya?",
        answer:
          "Bisa. Anda dapat menggabungkan paket UI/UX Design, API Backend, dan Mobile Apps dalam satu proyek terpadu.",
      },
    ],
  },
  {
    slug: "machine-learning",
    title: "Machine Learning",
    category: "teknologi",
    categoryLabel: "AI & Otomasi",
    shortDescription:
      "Pembuatan model prediksi, klasifikasi, NLP, hingga computer vision sesuai dataset Anda.",
    description:
      "Layanan konsultasi dan pengembangan model Machine Learning & Deep Learning (Python, Scikit-Learn, PyTorch/TensorFlow) lengkap dengan evaluasi metrik dan integrasi.",
    answerSummary:
      "Layanan Machine Learning bikin.in membantu kebutuhan bisnis dan riset dalam membangun model prediktif, klasifikasi, NLP, atau computer vision. Klien memperoleh notebook/script terstruktur, hasil evaluasi akurasi model, serta opsi integrasi API.",
    targetAudience: "Tim bisnis, peneliti, dan mahasiswa proyek akhir AI/ML.",
    painPoints: [
      "Dataset mentah masih berantakan, tidak seimbang (imbalanced), atau bingung menentukan algoritma terbaik.",
      "Model sudah dilatih tetapi akurasi rendah, overfitting, dan hasil evaluasinya sulit dijelaskan.",
      "Kesulitan menghubungkan model Python ke website atau aplikasi agar bisa digunakan secara nyata.",
    ],
    useCases: [
      {
        track: "Tugas & Riset",
        title: "Model Klasifikasi, Prediksi, NLP & Computer Vision",
        problem:
          "Peneliti atau mahasiswa kesulitan melakukan preprocessing, tuning model, hingga membaca confusion matrix dan metrik akurasi.",
        solution:
          "Notebook/script training yang bersih, perbandingan metrik evaluasi yang jelas, dan opsi sesi konsultasi pembahasan algoritma.",
      },
      {
        track: "Implementasi Bisnis",
        title: "Prediksi Permintaan, Klasifikasi Teks & Otomasi AI",
        problem:
          "Bisnis masih memperkirakan stok secara manual atau butuh sistem otomatis untuk mengelompokkan ulasan/gambar.",
        solution:
          "Pelatihan model AI menggunakan data historis bisnis serta opsi export model atau integrasi ke endpoint API.",
      },
    ],
    workflowSteps: [
      "Audit dataset, target output, & penentuan metrik",
      "Data preprocessing & eksperimen beberapa algoritma",
      "Evaluasi performa & tuning akurasi model",
      "Serah terima notebook/API & pembahasan hasil",
    ],
    deliverables: [
      "Script/Notebook training & preprocessing yang bersih",
      "Laporan evaluasi metrik model (Accuracy, F1, RMSE, dll.)",
      "Opsional export model / integrasi endpoint API",
    ],
    estimatedDays: "Estimasi sesuai dataset",
    faqs: [
      {
        question: "Apakah klien harus sudah memiliki dataset sendiri?",
        answer:
          "Jika sudah ada, tim kami langsung mengolah dataset Anda. Jika belum, kami dapat membantu konsultasi pencarian atau penyusunan dataset yang relevan.",
      },
      {
        question: "Apakah kode model dijelaskan agar mudah dipahami saat presentasi/sidang?",
        answer:
          "Ya, setiap kode disertai komentar jelas dan opsi sesi konsultasi untuk membahas alur algoritma serta hasil evaluasinya.",
      },
    ],
  },
  {
    slug: "data-science",
    title: "Data Science",
    category: "dokumen",
    categoryLabel: "Analisis & Data",
    shortDescription:
      "Olah data, pembersihan dataset, visualisasi dashboard, dan insight strategis bisnis.",
    description:
      "Layanan pengolahan data, eksplorasi statistik (EDA), perancangan dashboard analitik, dan penyusunan laporan insight untuk pengambilan keputusan bisnis maupun riset.",
    answerSummary:
      "Layanan Data Science bikin.in mengubah data mentah menjadi insight yang mudah dibaca dan siap dipakai untuk keputusan bisnis atau laporan penelitian. Deliverable mencakup dataset bersih, grafik visualisasi, dan rangkuman temuan utama.",
    targetAudience: "Pemilik bisnis, analis, peneliti, dan mahasiswa olah data.",
    painPoints: [
      "Data tersebar di banyak file Excel/CSV dengan format tidak seragam, nilai kosong, dan duplikat.",
      "Memiliki ribuan baris data transaksi atau survei, tetapi bingung menarik kesimpulan yang akurat.",
      "Butuh grafik dan dashboard yang mudah dipahami penguji maupun manajemen, bukan sekadar tabel angka.",
    ],
    useCases: [
      {
        track: "Tugas & Riset",
        title: "Olah Data Penelitian, Survei & Eksplorasi Statistik",
        problem:
          "Data kuesioner atau eksperimen perlu dibersihkan, diuji secara statistik, dan divisualisasikan untuk bab hasil penelitian.",
        solution:
          "Dataset bersih, skrip analisis (Python/R), grafik informatif, dan interpretasi statistik terstruktur siap masuk laporan.",
      },
      {
        track: "Implementasi Bisnis",
        title: "Dashboard Penjualan, Performa Cabang & Insight Strategis",
        problem:
          "Pemilik usaha sulit memantau tren omzet, produk terlaris, atau kebocoran operasional karena rekap masih manual.",
        solution:
          "Dashboard interaktif (Looker Studio / Power BI / Python) lengkap dengan ringkasan insight bisnis untuk pengambilan keputusan.",
      },
    ],
    workflowSteps: [
      "Pengumpulan & audit kualitas data mentah",
      "Data cleaning, normalisasi, & transformasi",
      "Analisis statistik atau perancangan dashboard visual",
      "Penyusunan laporan insight & serah terima file",
    ],
    deliverables: [
      "Dataset bersih dan skrip pengolahan (Python / R / Excel)",
      "Visualisasi grafik atau dashboard interaktif",
      "Ringkasan insight & interpretasi statistik terstruktur",
    ],
    estimatedDays: "Estimasi sesuai volume data",
    faqs: [
      {
        question: "Tools apa saja yang digunakan untuk pengolahan Data Science?",
        answer:
          "Kami menggunakan Python (Pandas, NumPy, Matplotlib/Plotly), R, SQL, hingga Looker Studio / Power BI sesuai kebutuhan klien.",
      },
      {
        question: "Apakah data perusahaan atau riset dijaga kerahasiaannya?",
        answer:
          "Tentu. Seluruh data mentah dan hasil analisis dijaga kerahasiaannya dan hanya digunakan untuk pengerjaan proyek Anda.",
      },
    ],
  },
  {
    slug: "iot-project",
    title: "IoT Project",
    category: "teknologi",
    categoryLabel: "Hardware & IoT",
    shortDescription:
      "Konsultasi dan eksekusi proyek mikrokontroler, sensor, dan integrasi sistem IoT.",
    description:
      "Layanan konsultasi teknis dan pengerjaan proyek Internet of Things (ESP32, Arduino, sensor, aktuator, dan integrasi dashboard/API) sesuai spesifikasi klien.",
    answerSummary:
      "Layanan IoT Project bikin.in adalah jasa konsultasi dan eksekusi proyek berbasis mikrokontroler serta sensor untuk kebutuhan prototipe, riset, maupun implementasi lapangan seperti peternakan, pertanian, atau gudang. Klien memperoleh skematik rangkaian, firmware teruji, serta panduan integrasi data.",
    targetAudience:
      "Mahasiswa teknik, peneliti, pelaku usaha (peternakan/pertanian/UMKM), dan pembuat prototipe perangkat pintar.",
    painPoints: [
      "Pembacaan sensor tidak stabil, rangkaian sering gagal konek Wi-Fi/MQTT, atau kode mikrokontroler mengalami crash.",
      "Punya kebutuhan otomasi di lapangan (seperti kandang peternakan, kolam, atau rumah kaca), tetapi bingung memilih sensor dan arsitektur sistemnya.",
      "Kesulitan menghubungkan data hardware (ESP32/Arduino) ke dashboard web, aplikasi mobile, atau notifikasi real-time.",
    ],
    useCases: [
      {
        track: "Tugas & Riset",
        title: "Prototipe Tugas Akhir & Riset Mikrokontroler",
        problem:
          "Mahasiswa teknik butuh prototipe IoT yang benar-benar berjalan (baca sensor, kontrol relay/servo, kirim data ke cloud) beserta skematiknya.",
        solution:
          "Perancangan skematik rangkaian, firmware ESP32/Arduino teruji, integrasi monitoring, dan dokumentasi alur kerja sistem.",
      },
      {
        track: "Implementasi Bisnis",
        title: "Sistem Monitoring & Otomasi Peternakan, Pertanian, atau Gudang",
        problem:
          "Peternak atau pelaku usaha kesulitan memantau suhu kandang, kelembapan, kualitas air, atau jadwal pakan/pompa secara real-time.",
        solution:
          "Sistem sensor & aktuator otomatis berbasis IoT dengan pemantauan jarak jauh ke dashboard atau notifikasi saat kondisi melewati batas aman.",
      },
    ],
    workflowSteps: [
      "Konsultasi spesifikasi lokasi, sensor, & aktuator",
      "Perancangan skematik rangkaian & daftar komponen",
      "Pengembangan firmware & integrasi komunikasi data (HTTP/MQTT)",
      "Uji fungsi, kalibrasi sensor, & serah terima dokumentasi",
    ],
    deliverables: [
      "Kode firmware mikrokontroler (ESP32 / Arduino / sejenisnya)",
      "Skematik rangkaian dan daftar komponen",
      "Dokumentasi pengujian dan alur kerja sistem",
    ],
    estimatedDays: "Estimasi sesuai spesifikasi",
    faqs: [
      {
        question: "Apakah sistem IoT dijalankan langsung di dalam website bikin.in?",
        answer:
          "Tidak. IoT Project adalah layanan jasa konsultasi dan pembuatan proyek IoT untuk klien, bukan platform telemetri perangkat di dalam website bikin.in.",
      },
      {
        question: "Platform mikrokontroler apa saja yang didukung?",
        answer:
          "Kami mendukung berbagai papan populer seperti ESP32, ESP8266, Arduino, serta integrasi protokol komunikasi seperti HTTP/REST atau MQTT.",
      },
    ],
  },
];
