import React from "react";
import { Compass, BookOpen, Target, Sparkles, Server, Rocket, ShieldAlert } from "lucide-react";

export default function AboutSection() {
  return (
    <div id="about-page" className="py-24 bg-gray-50 dark:bg-gray-950 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-xs uppercase font-extrabold tracking-widest text-blue-600 dark:text-blue-400 mb-2 font-display">Tentang Kami</h2>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 dark:text-white font-display">Mengenal VivaBangli</h1>
          <p className="mt-4 text-gray-500 dark:text-gray-400 leading-relaxed text-sm">
            Portal interaktif pariwisata terpercaya yang menghubungkan eksplorasi keindahan tropis pulau Bangka dengan standard kenyamanan modern.
          </p>
        </div>

        {/* Feature block: story & images */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-20">
          
          {/* Visual card Left */}
          <div className="lg:col-span-5 relative h-96 overflow-hidden rounded-3xl bg-gray-100 dark:bg-gray-900 shadow-md">
            <img 
              referrerPolicy="no-referrer"
              src="https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&q=80&w=800" 
              alt="Bangka Travel story image" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-white">
              <span className="text-[10px] font-extrabold tracking-wide text-amber-300 uppercase block mb-1">STORY BOARD</span>
              <p className="text-sm font-medium leading-relaxed">"Ikut berpartisipasi membangkitkan dan mendongkrak pariwisata Bangka Belitung pasca pandemi."</p>
            </div>
          </div>

          {/* Profile story Right */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-extrabold text-xs">
              <Sparkles className="w-4.5 h-4.5" />
              <span>DIGITAL PARIWISATA SATU PINTU</span>
            </div>
            
            <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white font-display">
              Membangun Kemudahan Perjalanan yang Transparan & Responsif
            </h3>
            
            <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
              **VivaBangli** didirikan atas dasar kepedulian terhadap kemudahan berwisata di pulau Bangka. Seringkali, wisatawan mengalami kendala dalam memesan katering kuliner lokal lezat, mengagendakan penjemputan bandara yang on-time, atau mencari pemandu wisata terpercaya tanpa terbebani harga tinggi.
            </p>

            <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
              Melalui platform digital VivaBangli, kami memangkas seluruh birokrasi tersebut. Pengunjung dapat mengecek harga, isi fasilitas, memesan, dan langsung terkoneksi dengan admin profesional di WhatsApp sesuai isi data pesanan tanpa biaya perantara tambahan.
            </p>
          </div>

        </div>

        {/* Visi Misi grid sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          
          {/* Card Visi */}
          <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl border border-gray-150/40 dark:border-gray-750 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-950/50 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-6">
              <Compass className="w-6 h-6 animate-pulse" />
            </div>
            <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-3 font-display">Visi Kami</h4>
            <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
              Menjadi platform digital pariwisata dan gaya hidup pariwisata nomor satu di Bangka Belitung yang mengedepankan standard pelayanan premium, transparansi tarif harga, serta melestarikan keaslian kuliner tradisional lokal.
            </p>
          </div>

          {/* Card Misi */}
          <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl border border-gray-150/40 dark:border-gray-750 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-950/50 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-6">
              <Target className="w-6 h-6" />
            </div>
            <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-3 font-display">Misi Kami</h4>
            <ul className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed space-y-3.5">
              <li className="flex gap-2.5 items-start">
                <span className="text-amber-500 font-bold shrink-0">✓</span>
                <span>Membuka akses promosi bagi katering UMKM setempat dan pengemudi wisata lokal yang handal.</span>
              </li>
              <li className="flex gap-2.5 items-start">
                <span className="text-amber-500 font-bold shrink-0">✓</span>
                <span>Menyediakan ulasan destinasi, foto dokumentasi, dan letak Google Maps terlengkap.</span>
              </li>
              <li className="flex gap-2.5 items-start">
                <span className="text-amber-500 font-bold shrink-0">✓</span>
                <span>Menjaga kemudahan dan integritas pemesanan cepat lewat sinkronisasi WhatsApp instan.</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Tujuan Platform Subsection */}
        <div className="bg-blue-600 rounded-3xl p-8 sm:p-10 text-white text-center shadow-lg relative overflow-hidden">
          {/* Subtle decoration absolute circles */}
          <div className="absolute -top-12 -left-12 w-32 h-32 rounded-full bg-blue-500/30" />
          <div className="absolute -bottom-10 -right-10 w-44 h-44 rounded-full bg-blue-700/40" />

          <div className="relative z-10 max-w-2xl mx-auto space-y-4">
            <h4 className="text-xs uppercase font-extrabold tracking-widest text-amber-300 font-display">Tujuan Platform</h4>
            <h3 className="text-2xl sm:text-3xl font-black font-display">Menghidupkan Wisata & Ekonomi Kreatif Bangka</h3>
            <p className="text-xs sm:text-sm text-blue-100 leading-relaxed font-light">
              Kami bercita-cita mengoptimalkan potensi kelautan pariwisata Bangka agar dapat dikenal luas oleh pelancong domestik maupun kancah mancanegara secara mandiri, aman, dan mendalam.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
