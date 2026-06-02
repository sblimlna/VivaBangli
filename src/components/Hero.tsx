import React, { useState } from "react";
import { Compass, Sparkles, Utensils, ShieldCheck, HeartHandshake, Map, Award, Send, Star, CheckSquare } from "lucide-react";
import { motion } from "motion/react";

interface HeroProps {
  setActiveTab: (tab: string) => void;
  testimoniList: Array<{ id: string; nama: string; ulasan: string; rating: number }>;
  onRefreshData?: () => void;
}

export default function Hero({ setActiveTab, testimoniList, onRefreshData }: HeroProps) {
  const [nama, setNama] = useState("");
  const [ulasan, setUlasan] = useState("");
  const [rating, setRating] = useState(5);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim() || !ulasan.trim()) {
      setErrorMsg("Nama dan komentar wajib diisi!");
      return;
    }
    setErrorMsg("");
    setSuccessMsg("");
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/testimoni/public", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nama, ulasan, rating })
      });
      if (response.ok) {
        setSuccessMsg("Komentar Anda berhasil dipublikasikan!");
        setNama("");
        setUlasan("");
        setRating(5);
        if (onRefreshData) {
          onRefreshData();
        }
      } else {
        const errData = await response.json();
        setErrorMsg(errData.error || "Gagal mengirim komentar.");
      }
    } catch (err) {
      setErrorMsg("Kesalahan koneksi internet.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full relative overflow-hidden">
      {/* Immersive Fullscreen Hero Section */}
      <div className="relative h-screen flex flex-col items-center justify-center bg-gray-900 border-b border-gray-100 dark:border-gray-950">
        {/* Background beach overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center brightness-60 transition-transform duration-1000 transform scale-102"
          style={{ 
            backgroundImage: `url('https://asset.kompas.com/crops/qIqe77W2J4Vjb2NtLjl0Cy8ydrI=/0x0:739x493/1200x800/data/photo/2020/03/10/5e671df80273c.jpg')` 
          }}
        />

        {/* Dynamic Dark Gradient covering bottom and top for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-900/30 to-black/50" />

        {/* Content Box */}
        <div className="relative z-10 text-center max-w-4xl mx-auto px-4 sm:px-6 flex flex-col items-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-500/90 text-white font-medium text-xs sm:text-sm tracking-wider uppercase mb-6 shadow-md backdrop-blur-sm animate-pulse"
          >
            <Sparkles className="w-4 h-4 text-white" />
            <span>Pariwisata Satu Pintu #1 Bangka Belitung</span>
          </motion.div>

          {/* Large Title */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight font-display text-white"
          >
            Viva<span className="text-amber-400">Bangli</span>
          </motion.h1>

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mt-6 text-lg sm:text-2xl text-gray-200 font-medium tracking-wide max-w-2xl drop-shadow-md"
          >
            "Jelajahi Keindahan Bangka dengan Mudah"
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-2 text-sm sm:text-base text-gray-300 max-w-xl hidden sm:block font-light"
          >
            Satu klik untuk memesan makanan dan minuman lezat pilihan, mengagendakan layanan antar jemput (ojek/shuttle) tepercaya, dan memesan tur paket wisata eksklusif di pulau Bangka.
          </motion.p>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mt-10 flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
          >
            <button
              id="cta-jelajah-wisata"
              onClick={() => setActiveTab("wisata")}
              className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg hover:shadow-blue-500/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Compass className="w-5 h-5 animate-spin-pulse" />
              <span>Jelajahi Wisata</span>
            </button>
            <button
              id="cta-pesan-kuliner"
              onClick={() => setActiveTab("kuliner")}
              className="px-8 py-4 bg-amber-500 hover:bg-amber-600 text-gray-900 font-extrabold rounded-xl shadow-lg hover:shadow-amber-500/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Utensils className="w-5 h-5" />
              <span>Pesan Makanan & Minuman</span>
            </button>
          </motion.div>
        </div>

        {/* Scroll down indicator absolute */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center text-white/50 text-xs gap-1.5 animate-bounce">
          <span>Scroll ke bawah</span>
          <div className="w-1.5 h-6 rounded-full bg-white/40 flex justify-center pt-1">
            <div className="w-1 h-2 rounded-full bg-amber-400" />
          </div>
        </div>
      </div>

      {/* SECTION: Layanan Kami */}
      <section id="layanan-kami" className="py-24 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs uppercase font-extrabold tracking-widest text-blue-600 dark:text-blue-400 mb-2 font-display">Layanan Unggulan</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white font-display">Solusi Perjalanan Terbaik di Bangka</h3>
            <p className="mt-4 text-gray-500 dark:text-gray-400 leading-relaxed">
              VivaBangli menghadirkan ekosistem pariwisata modern yang menjawab semua kebutuhan perjalanan Anda selama berlibur maupun bertransaksi di Bangka.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Culinary Card */}
            <div className="bg-gray-50 dark:bg-gray-800 p-8 rounded-2xl border border-gray-100 dark:border-gray-700/50 hover:shadow-xl hover:-translate-y-2 transition-all group flex flex-col justify-between h-[360px]">
              <div>
                <div className="w-12 h-12 rounded-xl bg-orange-100 dark:bg-orange-950/50 flex items-center justify-center text-orange-600 dark:text-orange-400 mb-6 group-hover:scale-110 transition-transform">
                  <Utensils className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-3 font-display">Makanan & Minuman</h4>
                <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
                  Bebas pesan menu apa saja! Mulai dari hidangan harian, jajanan pasar santai, kopi, teh segar, hingga sajian spesial pilihan Anda tanpa batasan kuliner khusus.
                </p>
              </div>
              <button
                id="layanan-nav-kuliner"
                onClick={() => setActiveTab("kuliner")}
                className="mt-6 flex items-center gap-1.5 text-sm font-bold text-orange-600 dark:text-orange-400 hover:gap-2.5 transition-all text-left"
              >
                <span>Menu Makanan & Minuman</span>
                <span>→</span>
              </button>
            </div>

            {/* Shuttle Cards */}
            <div className="bg-gray-50 dark:bg-gray-800 p-8 rounded-2xl border border-gray-100 dark:border-gray-700/50 hover:shadow-xl hover:-translate-y-2 transition-all group flex flex-col justify-between h-[360px]">
              <div>
                <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-950/50 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-6 group-hover:scale-110 transition-transform">
                  <Compass className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-3 font-display">Antar Jemput Nyaman</h4>
                <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
                  Layanan antar jemput terpercaya. Siap sedia membawa Anda ke bandara,  penginapan, spot wisata dan tempat lainnya sesuai yang anda maudengan nyaman.
                </p>
              </div>
              <button
                id="layanan-nav-transport"
                onClick={() => setActiveTab("transport")}
                className="mt-6 flex items-center gap-1.5 text-sm font-bold text-blue-600 dark:text-blue-400 hover:gap-2.5 transition-all text-left"
              >
                <span>Ayo Diantar atau Dijemput</span>
                <span>→</span>
              </button>
            </div>

            {/* Travel Packages */}
            <div className="bg-gray-50 dark:bg-gray-800 p-8 rounded-2xl border border-gray-100 dark:border-gray-700/50 hover:shadow-xl hover:-translate-y-2 transition-all group flex flex-col justify-between h-[360px]">
              <div>
                <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-950/50 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-6 group-hover:scale-110 transition-transform">
                  <Map className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-3 font-display">Paket Wisata </h4>
                <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
                  Pemesanan tiket masuk serta paket panduan wisata ke destinasi andalan laut biru seperti Pantai Rambak, Tuing Indah, dan Pantai Teluk Karang.
                </p>
              </div>
              <button
                id="layanan-nav-wisata"
                onClick={() => setActiveTab("wisata")}
                className="mt-6 flex items-center gap-1.5 text-sm font-bold text-amber-600 dark:text-amber-400 hover:gap-2.5 transition-all text-left"
              >
                <span>Telusuri Spot Wisata</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION: Mengapa Memilih Kami */}
      <section id="mengapa-kami" className="py-24 bg-gray-50 dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 space-y-4">
              <h2 className="text-xs uppercase font-extrabold tracking-widest text-blue-600 dark:text-blue-400 font-display">Mengapa Kami?</h2>
              <h3 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white font-display leading-tight">Keunggulan Layanan Menjelajah Bangka Bersama VivaBangli</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
                Kami berkomitmen mempertemukan keindahan alam tropis pulau Bangka Belitung dengan standard kemudahan teknologi digital. Nikmati keuntungan melimpah:
              </p>
              <div className="pt-4">
                <button 
                  id="why-choose-btn-wisata"
                  onClick={() => setActiveTab("wisata")} 
                  className="px-6 py-3 bg-gray-900 dark:bg-blue-600 hover:bg-gray-800 text-white font-bold rounded-xl text-sm transition-colors cursor-pointer"
                >
                  Pesan Petualangan Anda Sekarang
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="p-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm flex gap-4 items-start">
                <div className="p-3 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-lg shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white mb-1.5 text-base font-display">Sangat Mudah</h4>
                  <p className="text-gray-500 dark:text-gray-400 text-xs leading-relaxed">Tampilan UI/UX modern yang gampang dinavigasikan kapan pun dari ponsel Anda.</p>
                </div>
              </div>

              <div className="p-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm flex gap-4 items-start">
                <div className="p-3 bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 rounded-lg shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white mb-1.5 text-base font-display">Cepat & Responsif</h4>
                  <p className="text-gray-500 dark:text-gray-400 text-xs leading-relaxed">Pesan otomatis terformat dalam WhatsApp tanpa bot berbelit. Terhubung langsung ke admin.</p>
                </div>
              </div>

              <div className="p-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm flex gap-4 items-start">
                <div className="p-3 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 rounded-lg shrink-0">
                  <HeartHandshake className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white mb-1.5 text-base font-display">Mitra Terpercaya</h4>
                  <p className="text-gray-500 dark:text-gray-400 text-xs leading-relaxed">Semua katering kuliner dan armada supir adalah mitra lokal profesional terpercaya.</p>
                </div>
              </div>

              <div className="p-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm flex gap-4 items-start">
                <div className="p-3 bg-pink-100 dark:bg-pink-900/40 text-pink-600 dark:text-pink-400 rounded-lg shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white mb-1.5 text-base font-display">Tarif Terjangkau</h4>
                  <p className="text-gray-500 dark:text-gray-400 text-xs leading-relaxed">Tanpa biaya admin siluman tersembunyi. Transparan dan menguntungkan kantong wisatawan.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION: Testimoni Pelanggan */}
      <section id="testimoni" className="py-24 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs uppercase font-extrabold tracking-widest text-blue-600 dark:text-blue-400 mb-2 font-display">Hubungan & Interaksi</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white font-display">Apa Kata Pelanggan Kami?</h3>
            <p className="mt-4 text-gray-500 dark:text-gray-400 leading-relaxed text-sm">
              Bagikan pengalaman berkesan Anda selama perjalanan bersama kami. Komentar Anda akan langsung tampil pada daftar ulasan di bawah ini.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Comment Form Card (Left/Top) */}
            <div className="lg:col-span-4 bg-gray-50 dark:bg-gray-800/60 p-6 sm:p-8 rounded-3xl border border-gray-200/60 dark:border-gray-700 shadow-sm space-y-5">
              <div className="border-b border-gray-200/50 dark:border-gray-700/50 pb-4">
                <h4 className="text-lg font-bold text-gray-900 dark:text-white font-display">Tulis Komentar</h4>
                <p className="text-xs text-gray-400 mt-1">Berikan masukan jujur Anda untuk kami</p>
              </div>

              <form onSubmit={handleSubmitComment} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                    Nama Anda
                  </label>
                  <input
                    type="text"
                    required
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Masukkan nama lengkap..."
                    className="w-full px-4 py-2.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white transition-all shadow-inner"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                    Penilaian Anda (Rating)
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="transition-transform duration-100 hover:scale-125 focus:outline-none"
                      >
                        <Star
                          className={`w-7 h-7 stroke-amber-500 ${
                            star <= rating ? "fill-amber-400 text-amber-500" : "text-gray-300 dark:text-gray-600"
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-xs font-bold text-gray-400 dark:text-gray-500 ml-2">
                      ({rating} Bintang)
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                    Isi Ulasan / Komentar
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={ulasan}
                    onChange={(e) => setUlasan(e.target.value)}
                    placeholder="Bagikan pengalaman mengesankan atau saran Anda..."
                    className="w-full px-4 py-2.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white transition-all shadow-inner resize-none"
                  />
                </div>

                {successMsg && (
                  <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 text-xs rounded-xl font-medium border border-emerald-100 dark:border-emerald-900/55">
                    {successMsg}
                  </div>
                )}

                {errorMsg && (
                  <div className="p-3.5 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 text-xs rounded-xl font-medium border border-red-150 dark:border-red-900/55">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white border-b-2 border-blue-800 disabled:opacity-50 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? "Mengirim..." : "Kirim Komentar"}</span>
                </button>
              </form>
            </div>

            {/* Testimonials List (Right/Bottom) */}
            <div className="lg:col-span-8 space-y-6 max-h-[640px] overflow-y-auto pr-2 custom-scrollbar">
              {testimoniList.length === 0 ? (
                <div className="p-12 text-center bg-gray-50 dark:bg-gray-800/40 rounded-3xl border border-dashed border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-400 font-medium">Belum ada komentar dari pengunjung. Jadilah yang pertama memberikan masukan!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[...testimoniList].reverse().map((test) => (
                    <div 
                      key={test.id} 
                      className="p-6 sm:p-8 bg-gray-50 dark:bg-gray-800 rounded-3xl border border-gray-150 dark:border-gray-700/60 flex flex-col justify-between transition-all hover:bg-gray-100/50 dark:hover:bg-gray-800 shadow-sm"
                    >
                      <div>
                        {/* Star Rating display */}
                        <div className="flex gap-1 text-amber-500 mb-4 items-center">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < test.rating ? "fill-amber-400 text-amber-500" : "text-gray-300 dark:text-gray-600"
                              }`}
                            />
                          ))}
                          <span className="text-xs text-gray-400 font-semibold ml-1.5">
                            {test.rating}.0
                          </span>
                        </div>
                        <p className="text-gray-600 dark:text-gray-300 text-xs sm:text-sm leading-relaxed mb-6 whitespace-pre-wrap break-words">
                          "{test.ulasan}"
                        </p>
                      </div>
                      <div className="flex items-center gap-3 border-t border-gray-150/40 dark:border-gray-700/40 pt-4">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 text-white flex items-center justify-center font-black text-sm shadow">
                          {test.nama[0]?.toUpperCase() || "P"}
                        </div>
                        <div className="min-w-0">
                          <h5 className="font-extrabold text-sm text-gray-900 dark:text-white truncate">{test.nama}</h5>
                          <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Pengunjung</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
