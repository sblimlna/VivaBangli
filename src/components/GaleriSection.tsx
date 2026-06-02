import React, { useState, useMemo } from "react";
import { Image as ImageIcon, X, ZoomIn, Eye, ChevronLeft, ChevronRight, Upload, Plus, Sparkles, Check, Camera } from "lucide-react";
import { Galeri } from "../types";

interface GaleriSectionProps {
  galeriItems: Galeri[];
  onRefreshData?: () => void;
  currentUser: string | null;
}

export default function GaleriSection({ galeriItems, onRefreshData, currentUser }: GaleriSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [activeLightboxIndex, setActiveLightboxIndex] = useState<number | null>(null);

  // Upload Form States
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [fotoBase64, setFotoBase64] = useState("");
  const [kategoriUpload, setKategoriUpload] = useState("Wisata");
  const [deskripsiUpload, setDeskripsiUpload] = useState("");
  const [uploaderName, setUploaderName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const categories = ["Semua", "Wisata", "Kuliner", "Transportasi"];

  const filteredItems = useMemo(() => {
    return galeriItems.filter(item => {
      return selectedCategory === "Semua" || item.kategori === selectedCategory;
    });
  }, [galeriItems, selectedCategory]);

  const openLightbox = (index: number) => {
    setActiveLightboxIndex(index);
  };

  const closeLightbox = () => {
    setActiveLightboxIndex(null);
  };

  const nextPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeLightboxIndex === null) return;
    const nextIndex = (activeLightboxIndex + 1) % filteredItems.length;
    setActiveLightboxIndex(nextIndex);
  };

  const prevPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeLightboxIndex === null) return;
    const prevIndex = (activeLightboxIndex - 1 + filteredItems.length) % filteredItems.length;
    setActiveLightboxIndex(prevIndex);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      setErrorMsg("Ukuran foto melebihi batas maksimal 8MB!");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFotoBase64(reader.result as string);
      setErrorMsg("");
    };
    reader.onerror = () => {
      setErrorMsg("Gagal memuat file foto.");
    };
    reader.readAsDataURL(file);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fotoBase64) {
      setErrorMsg("Pilihlah foto/gambar terlebih dahulu!");
      return;
    }

    setIsSubmitting(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      const response = await fetch("/api/galeri/public", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          foto: fotoBase64,
          kategori: kategoriUpload,
          deskripsi: deskripsiUpload || "Momen seru dibagikan oleh pengunjung.",
          uploader: uploaderName.trim() || "Anonim"
        })
      });

      if (response.ok) {
        setSuccessMsg("Momen indah Anda berhasil dipublikasikan di galeri!");
        setFotoBase64("");
        setDeskripsiUpload("");
        setUploaderName("");
        if (onRefreshData) {
          onRefreshData();
        }
        setTimeout(() => {
          setShowUploadForm(false);
          setSuccessMsg("");
        }, 3000);
      } else {
        const errData = await response.json();
        setErrorMsg(errData.error || "Gagal mengunggah foto.");
      }
    } catch (err) {
      setErrorMsg("Gangguan koneksi internet.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="galeri-page" className="py-24 bg-gray-50 dark:bg-gray-950 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-8">
          <h2 className="text-xs uppercase font-extrabold tracking-widest text-blue-600 dark:text-blue-400 mb-2 font-display">Lensa Perjalanan</h2>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 dark:text-white font-display">Galeri Dokumentasi</h1>
          <p className="mt-4 text-gray-500 dark:text-gray-400 leading-relaxed text-sm">
            Eksplorasi panorama keindahan pariwisata, lezatnya sajian makanan kudapan, serta keseruan perjalanan kami melalui dokumentasi autentik.
          </p>

          <div className="mt-6">
            <button
              onClick={() => setShowUploadForm(!showUploadForm)}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold rounded-full shadow-lg shadow-indigo-500/10 hover:shadow-xl transition-all cursor-pointer flex items-center justify-center gap-2 mx-auto uppercase tracking-wider"
            >
              <Camera className="w-4 h-4" />
              <span>{showUploadForm ? "Tutup Form Upload" : "Bagikan Momen Foto Anda"}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Image Upload Form Drawer */}
        {showUploadForm && (
          <div className="max-w-xl mx-auto mb-14 bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-xl overflow-hidden animate-slideUp">
            <div className="bg-gradient-to-r from-indigo-600 to-blue-600 p-5 text-white text-center">
              <span className="text-[10px] uppercase font-extrabold tracking-widest text-amber-300">Bagikan Pengalaman</span>
              <h3 className="text-lg font-bold font-display mt-0.5">Unggah Foto Liburan Anda</h3>
              <p className="text-xs text-indigo-100 mt-1">Unggah foto Anda agar tampil di halaman galeri bersama petualang lainnya!</p>
            </div>

            <form onSubmit={handleUploadSubmit} className="p-6 sm:p-8 space-y-4">
              {/* Photo Input Stream */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
                  1. Pilih Foto Anda (Maks. 8MB)
                </label>
                {!fotoBase64 ? (
                  <div className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl p-8 text-center hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors relative">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      required
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-xs text-gray-500 font-semibold">Klik atau seret file gambar ke sini</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">Format pendukung: JPG, PNG, WEBP, GIF</p>
                  </div>
                ) : (
                  <div className="relative rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-700 h-48 bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                    <img
                      src={fotoBase64}
                      alt="Pratinjau Unggahan"
                      className="h-full object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => setFotoBase64("")}
                      className="absolute top-2 right-2 p-1.5 bg-red-650 hover:bg-red-700 text-white rounded-full text-xs shadow-md"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <div className="absolute bottom-2 left-2 bg-emerald-500 text-white font-extrabold px-2.5 py-0.5 text-[10px] rounded uppercase flex items-center gap-1 shadow">
                      <Check className="w-3 h-3" /> Foto Siap
                    </div>
                  </div>
                )}
              </div>

              {/* Grid 2-columns */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Uploader Name */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                    2. Nama Pengunggah (Uploader)
                  </label>
                  <input
                    type="text"
                    value={uploaderName}
                    onChange={(e) => setUploaderName(e.target.value)}
                    placeholder="Contoh: Sabilli Maulana"
                    required
                    className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm dark:text-white focus:outline-none"
                  />
                </div>

                {/* Category Selector */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                    3. Kategori Foto
                  </label>
                  <select
                    value={kategoriUpload}
                    onChange={(e) => setKategoriUpload(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm dark:text-white focus:outline-none"
                  >
                    <option value="Wisata">🏞️ Destinasi Wisata</option>
                    <option value="Kuliner">🍕 Kuliner / Resto</option>
                    <option value="Transportasi">🚗 Transportasi / Perjalanan</option>
                  </select>
                </div>
              </div>

              {/* Caption / Description */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                  4. Keterangan Foto / Cerita Singkat
                </label>
                <input
                  type="text"
                  value={deskripsiUpload}
                  onChange={(e) => setDeskripsiUpload(e.target.value)}
                  placeholder="Contoh: Sunset yang indah di Pantai ..."
                  className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm dark:text-white focus:outline-none"
                />
              </div>

              {successMsg && (
                <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 text-xs rounded-xl font-bold border border-emerald-100 dark:border-emerald-900/40">
                  {successMsg}
                </div>
              )}

              {errorMsg && (
                <div className="p-3.5 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 text-xs rounded-xl font-bold border border-red-100 dark:border-red-905">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white border-b-2 border-indigo-800 disabled:opacity-50 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow"
              >
                <span>{isSubmitting ? "Sedang Mengunggah..." : "Unggah Foto Sekarang"}</span>
              </button>
            </form>
          </div>
        )}

        {/* Filter Controls */}
        <div className="flex flex-wrap justify-center items-center gap-2 mb-10">
          {categories.map((cat) => (
            <button
              key={cat}
              id={`gal-tab-${cat.toLowerCase()}`}
              onClick={() => setSelectedCategory(cat)}
              className={`px-5 py-2.5 text-xs font-bold rounded-full transition-all cursor-pointer ${
                selectedCategory === cat 
                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/10" 
                  : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-150 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 dark:border-gray-700"
              }`}
            >
              {cat === "Semua" ? "Tampilkan Semua" : cat}
            </button>
          ))}
        </div>

        {/* Responsive Photo Grid with Hover Animation */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-gray-800 border border-dashed border-gray-200 dark:border-gray-700 rounded-2xl">
            <ImageIcon className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-gray-900 dark:text-white font-bold text-lg">Foto Kosong</h3>
            <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">Belum ada foto dalam galeri untuk kategori ini.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((photo, index) => (
              <div 
                key={photo.id}
                onClick={() => openLightbox(index)}
                className="relative h-64 overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-900 border border-gray-200/45 dark:border-gray-800 shadow-sm cursor-pointer group"
              >
                {/* Photo Element */}
                <img 
                  referrerPolicy="no-referrer"
                  src={photo.foto} 
                  alt={`Galeri ${photo.kategori}`} 
                  className="w-full h-full object-cover transform duration-500 group-hover:scale-106"
                />

                {/* Hover Mask Panel with Blur and zoom button */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5 text-white">
                  <div className="absolute top-4 right-4 p-2 bg-white/20 backdrop-blur-md rounded-full text-white">
                    <ZoomIn className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[9px] uppercase tracking-wider font-extrabold text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded backdrop-blur-sm self-start inline-block mb-1">
                      {photo.kategori}
                    </span>
                    <p className="text-[10px] text-amber-305 flex items-center gap-1 font-semibold mt-0.5 mb-1.5">
                      👤 Oleh: {photo.uploader || "Anonim"}
                    </p>
                    <p className="text-xs text-white/95 leading-relaxed font-semibold mb-2 truncate">
                      {photo.deskripsi || "Momen seru bersama VivaBangli."}
                    </p>
                    <p className="text-[10px] text-white/70 flex items-center gap-1 font-medium">
                      <Eye className="w-3.5 h-3.5" />
                      <span>Klik untuk meperbesar</span>
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* LIGHTBOX LAYOUT */}
        {activeLightboxIndex !== null && filteredItems[activeLightboxIndex] && (
          <div 
            className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 bg-black/95 select-none animate-fadeIn"
            onClick={closeLightbox}
          >
            {/* Close Button Top */}
            <button 
              onClick={closeLightbox}
              className="absolute top-6 right-6 text-white/70 hover:text-white p-2.5 bg-white/10 dark:bg-black/40 hover:bg-white/20 rounded-full transition-colors z-50 cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Slider Wrap Area */}
            <div className="relative max-w-5xl w-full h-[70vh] flex items-center justify-center">
              {/* Prev Arrow */}
              <button 
                onClick={prevPhoto}
                className="absolute left-2 sm:left-4 p-2 sm:p-4 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-all z-10 cursor-pointer animate-fadeIn"
              >
                <ChevronLeft className="w-6 h-6 sm:w-8 sm:h-8" />
              </button>

              {/* Main Photo */}
              <div className="max-w-full max-h-full flex items-center justify-center p-2">
                <img 
                  referrerPolicy="no-referrer"
                  src={filteredItems[activeLightboxIndex].foto} 
                  alt="Lightbox Besar"
                  className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-2xl animate-scaleIn"
                  onClick={(e) => e.stopPropagation()} // Stop closing
                />
              </div>

              {/* Next Arrow */}
              <button 
                onClick={nextPhoto}
                className="absolute right-2 sm:right-4 p-2 sm:p-4 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-all z-10 cursor-pointer animate-fadeIn"
              >
                <ChevronRight className="w-6 h-6 sm:w-8 sm:h-8" />
              </button>
            </div>

            {/* Caption Footer of Lightbox */}
            <div className="mt-4 text-center max-w-2xl px-6" onClick={(e) => e.stopPropagation()}>
              <span className="text-[10px] uppercase font-bold tracking-widest text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-full border border-blue-500/25">
                {filteredItems[activeLightboxIndex].kategori}
              </span>
              <p className="text-[11px] text-amber-400 font-bold mt-2">
                👤 Pengunggah: {filteredItems[activeLightboxIndex].uploader || "Anonim"}
              </p>
              <p className="text-white text-sm font-semibold mt-1 leading-relaxed">
                {filteredItems[activeLightboxIndex].deskripsi || "Momen seru dibagikan oleh pengunjung."}
              </p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
