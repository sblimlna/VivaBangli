import React, { useState, useMemo } from "react";
import { Search, Info, Plus, Minus, ShoppingCart, Send, X, Utensils, RefreshCw, MapPin, Sparkles } from "lucide-react";
import { formatRupiah, sanitizeWhatsApp } from "../lib/formatter";
import { Kuliner } from "../types";
import PaymentSelectionModal from "./PaymentSelectionModal";
import { addOrder } from "../lib/orders";

interface KulinerSectionProps {
  kulinerItems: Kuliner[];
  whatsappNumber: string;
}

// JIKA ANDA INGIN NOMOR WHATSAPP KHUSUS KULINER MENJADI BERBEDA DENGAN NOMOR DI DATABASE:
// Tulis nomor di sini (misal: "6283182267321"). Jika dikosongkan "", akan otomatis memakai nomor utama dari database.
const CUSTOM_WHATSAPP_KULINER = "";

export default function KulinerSection({ kulinerItems, whatsappNumber }: KulinerSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedKuliner, setSelectedKuliner] = useState<Kuliner | null>(null);
  
  // Custom Order Form States
  const [pesananBebas, setPesananBebas] = useState("");
  const [alamatWarung, setAlamatWarung] = useState("");
  const [alamatKirim, setAlamatKirim] = useState("");
  const [catatanBebas, setCatatanBebas] = useState("");
  
  // Basket count state for ordering dialog
  const [quantity, setQuantity] = useState(1);

  // Payment Selection Modal states
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [pendingOrder, setPendingOrder] = useState<{
    type: "Kuliner";
    itemName: string;
    price: number;
    quantity: number;
    details: string;
    userName: string;
    isCustomOrder: boolean;
  } | null>(null);

  const categories = ["Semua", "Makanan Berat", "Minuman", "Seafood", "Cemilan"];

  const handleCustomOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pesananBebas.trim()) return;

    // Grab a short preview for the order list title
    const previewName = `Ojek Kuliner: ${pesananBebas.slice(0, 30)}${pesananBebas.length > 30 ? "..." : ""}`;

    setPendingOrder({
      type: "Kuliner",
      itemName: previewName,
      price: 0, // Custom courier price is settled dynamically
      quantity: 1,
      userName: "Pelanggan Setia",
      details: `• Pesanan: ${pesananBebas}\n• Warung/Toko: ${alamatWarung || "Bebas cari warung terdekat"}\n• Alamat Pengantaran: ${alamatKirim || "Diantar ke lokasi saya"}\n• Catatan: ${catatanBebas || "-"}`,
      isCustomOrder: true,
    });
    
    setShowPaymentModal(true);
  };

  const filteredItems = useMemo(() => {
    return kulinerItems.filter(item => {
      const matchesCategory = selectedCategory === "Semua" || item.kategori === selectedCategory;
      const matchesSearch = item.nama_makanan.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            item.deskripsi.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [kulinerItems, selectedCategory, searchQuery]);

  const handleOpenOrder = (food: Kuliner) => {
    setSelectedKuliner(food);
    setQuantity(1);
  };

  const handleCloseOrder = () => {
    setSelectedKuliner(null);
  };

  const handleSendOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedKuliner) return;

    setPendingOrder({
      type: "Kuliner",
      itemName: selectedKuliner.nama_makanan,
      price: selectedKuliner.harga,
      quantity: quantity,
      userName: "Pelanggan Setia",
      details: `• Nama Makanan: ${selectedKuliner.nama_makanan}\n• Harga: ${formatRupiah(selectedKuliner.harga)}\n• Jumlah: ${quantity} Porsi`,
      isCustomOrder: false,
    });

    setShowPaymentModal(true);
  };

  const handleConfirmPayment = (paymentMethod: string) => {
    if (!pendingOrder) return;

    // 1. Log transaction into local storage order system
    addOrder({
      type: "Kuliner",
      itemName: pendingOrder.itemName,
      price: pendingOrder.price,
      quantity: pendingOrder.quantity,
      totalPrice: pendingOrder.price * pendingOrder.quantity,
      userName: pendingOrder.userName,
      details: pendingOrder.details,
      paymentMethod: paymentMethod,
    });

    // 2. Draft the beautiful WhatsApp message
    let message = "";
    if (pendingOrder.isCustomOrder) {
      message = `Halo Admin VivaBangli,

Saya ingin memesan Makanan & Minuman.

Pesanan:
${pesananBebas}

Alamat Tempat Makanan/Minuman:
${alamatWarung || "Bebas cari warung terdekat"}

Alamat Pengantaran:
${alamatKirim || "Diantar langsung ke lokasi saya"}

Catatan Tambahan:
${catatanBebas || "-"}

Metode Pembayaran: *${paymentMethod}*

Terima kasih.`;
    } else if (selectedKuliner) {
      message = `Halo Admin VivaBangli,

Saya ingin memesan makanan.

Nama Makanan: ${selectedKuliner.nama_makanan}
Harga: ${formatRupiah(selectedKuliner.harga)}
Jumlah: ${quantity} Porsi

Metode Pembayaran: *${paymentMethod}*

Terima kasih.`;
    }

    const encodedMessage = encodeURIComponent(message);
    const targetPhone = CUSTOM_WHATSAPP_KULINER || whatsappNumber;
    const cleanedPhone = sanitizeWhatsApp(targetPhone);
    const waUrl = `https://wa.me/${cleanedPhone}?text=${encodedMessage}`;
    
    // 3. Open WhatsApp trigger
    window.open(waUrl, "_blank");

    // Clear and reset modal states
    setShowPaymentModal(false);
    setPendingOrder(null);
    handleCloseOrder();
    
    // Clear custom form fields if it was custom
    setPesananBebas("");
    setAlamatWarung("");
    setAlamatKirim("");
    setCatatanBebas("");
  };

  return (
    <div id="kuliner-page" className="py-24 bg-gray-50 dark:bg-gray-950 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-xs uppercase font-extrabold tracking-widest text-blue-600 dark:text-blue-400 mb-2 font-display">Pilihan Kuliner</h2>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 dark:text-white font-display">Menu Makanan & Minuman</h1>
          <p className="mt-4 text-gray-500 dark:text-gray-400 leading-relaxed text-sm">
            Bebas memesan hidangan apa saja sesuai selera Anda! Cukup ketik pesanan Anda pada form di bawah ini beserta nama tempat restonya, kurir ojek terpercaya kami siap mengantar sampai depan pintu Anda.
          </p>
        </div>

        {/* Custom Order Form - "Bebas Pesan Apa Saja" */}
        <div className="max-w-2xl mx-auto mb-16 bg-white dark:bg-gray-800 rounded-3xl border border-gray-200/60 dark:border-gray-700 shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white text-center">
            <span className="text-[10px] uppercase font-extrabold tracking-widest text-amber-300">Format Ojek Delivery Bebas</span>
            <h3 className="text-xl font-bold font-display mt-0.5">Form Pemesanan Makanan & Minuman</h3>
            <p className="text-xs text-blue-100 mt-1">Sebutkan menu apa saja dan alamat restonya, kurir kami siap membelikan!</p>
          </div>

          <form onSubmit={handleCustomOrderSubmit} className="p-6 sm:p-8 space-y-5">
            <div>
              <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-1.5">
                1. Mau Pesan Makanan / Minuman Apa?
              </label>
              <textarea
                required
                rows={3}
                value={pesananBebas}
                onChange={(e) => setPesananBebas(e.target.value)}
                placeholder="Contoh: 2 Porsi Bakso Sapi Pak Somat, 1 Es Teh Manis..."
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm dark:text-white focus:ring-1 focus:ring-blue-500 focus:outline-none resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-1.5">
                  2. Alamat Tempat Makanan/Minuman (Nama Warung / Resto)
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                    <MapPin className="w-4 h-4 text-amber-500" />
                  </span>
                  <input
                    type="text"
                    required
                    value={alamatWarung}
                    onChange={(e) => setAlamatWarung(e.target.value)}
                    placeholder="Contoh: RM Padang Sederhana di Jl. Jend. Sudirman..."
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm dark:text-white focus:ring-1 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-1.5">
                  3. Alamat Tujuan Pengantaran Anda
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                    <MapPin className="w-4 h-4 text-emerald-500" />
                  </span>
                  <input
                    type="text"
                    required
                    value={alamatKirim}
                    onChange={(e) => setAlamatKirim(e.target.value)}
                    placeholder="Contoh: Hotel Grand Hatika Belitung, Kamar 205..."
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-250 dark:border-gray-700 rounded-xl text-sm dark:text-white focus:ring-1 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Catatan Tambahan */}
            <div>
              <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-1.5">
                4. Catatan Tambahan (Bebas / Opsional)
              </label>
              <input
                type="text"
                value={catatanBebas}
                onChange={(e) => setCatatanBebas(e.target.value)}
                placeholder="Contoh: Pedas dipisah, kuah banyak, jeruk nipis dobel..."
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm dark:text-white focus:ring-1 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-4 bg-amber-500 hover:bg-amber-600 text-gray-900 font-extrabold rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-amber-500/10 cursor-pointer text-sm tracking-wide transition-all border-b-2 border-amber-700"
              >
                <Send className="w-4 h-4" />
                <span>KIRIM PESANAN (WHATSAPP)</span>
              </button>
            </div>
          </form>
        </div>

        {/* Custom Separator */}
        <div className="relative my-12 text-center">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-gray-200 dark:border-gray-800"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase font-extrabold tracking-widest text-gray-400 dark:text-gray-500">
            <span className="bg-gray-50 dark:bg-gray-950 px-4 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-blue-500" />
              Saran Menu Populer Mitra Sekitar
            </span>
          </div>
        </div>

        {/* Controls: Search and Filter Tabs */}
        <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm mb-8 space-y-4 sm:space-y-0 sm:flex sm:items-center sm:justify-between sm:gap-6">
          
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 mb-0.5">
              <Search className="w-5 h-5" />
            </span>
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari masakan lezat..." 
              className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-700 dark:text-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                id={`cat-filter-${cat.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                  selectedCategory === cat 
                    ? "bg-blue-600 text-white shadow-sm" 
                    : "bg-gray-50 text-gray-600 hover:bg-gray-100 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-gray-800"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

        </div>

        {/* Food List Grid */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-gray-800 border border-dashed border-gray-200 dark:border-gray-700 rounded-2xl">
            <Utensils className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-gray-900 dark:text-white font-bold text-lg">Makanan Tidak Ditemukan</h3>
            <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">Coba gunakan kata kunci pencarian atau kategori lain</p>
            <button 
              onClick={() => { setSelectedCategory("Semua"); setSearchQuery(""); }} 
              className="mt-4 px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-lg"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredItems.map((food) => (
              <div 
                key={food.id} 
                className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow group"
              >
                {/* Photo Area */}
                <div className="relative h-48 overflow-hidden bg-gray-100 dark:bg-gray-900">
                  <img 
                    referrerPolicy="no-referrer"
                    src={food.foto || "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&q=80&w=400"} 
                    alt={food.nama_makanan} 
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3 bg-white/95 dark:bg-gray-950/95 dark:text-gray-300 shadow-sm text-[10px] font-extrabold uppercase px-2 py-1 rounded-md text-gray-700 tracking-wider">
                    {food.kategori}
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 font-display">
                      {food.nama_makanan}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed mb-4 line-clamp-3">
                      {food.deskripsi}
                    </p>
                  </div>

                  {/* Actions inside card */}
                  <div className="pt-4 border-t border-gray-50 dark:border-gray-700/60 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-gray-400 block mb-0.5 font-light">Harga Porsi</span>
                      <span className="text-lg font-black text-blue-600 dark:text-blue-400 font-display">
                        {formatRupiah(food.harga)}
                      </span>
                    </div>
                    <button
                      id={`pesan-kuliner-btn-${food.id}`}
                      onClick={() => handleOpenOrder(food)}
                      className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-gray-900 font-black rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>PESAN SEKARANG</span>
                    </button>
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}

        {/* ORDER MODAL */}
        {selectedKuliner && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white dark:bg-gray-800 rounded-3xl max-w-sm w-full shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-700">
              <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Utensils className="w-5 h-5 text-amber-500" />
                  <h3 className="font-bold text-md dark:text-white font-display">Konfirmasi Pesanan</h3>
                </div>
                <button onClick={handleCloseOrder} className="text-gray-400 hover:text-gray-700 dark:hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                <div className="flex gap-4">
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-gray-50 dark:bg-gray-900 shrink-0">
                    <img 
                      referrerPolicy="no-referrer"
                      src={selectedKuliner.foto} 
                      alt={selectedKuliner.nama_makanan} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-blue-600 dark:text-blue-400 block mb-0.5">
                      {selectedKuliner.kategori}
                    </span>
                    <h4 className="font-bold text-gray-900 dark:text-white text-base font-display">
                      {selectedKuliner.nama_makanan}
                    </h4>
                    <span className="text-gray-500 dark:text-gray-400 text-sm font-semibold block mt-1">
                      {formatRupiah(selectedKuliner.harga)}
                    </span>
                  </div>
                </div>

                {/* Counter selector */}
                <div className="flex items-center justify-between bg-gray-50 dark:bg-gray-900 p-4 rounded-2xl border border-gray-100 dark:border-gray-750">
                  <span className="text-xs font-bold text-gray-500 dark:text-gray-400">Tentukan Jumlah Porsi</span>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-8 h-8 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 flex items-center justify-center font-bold"
                    >
                      -
                    </button>
                    <span className="font-black text-base w-6 text-center dark:text-white font-display">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="w-8 h-8 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 flex items-center justify-center font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Subtotal summary */}
                <div className="flex justify-between items-center px-2 py-1">
                  <span className="text-xs text-gray-400">Subtotal Belanja</span>
                  <span className="text-xl font-black text-blue-600 dark:text-blue-400 font-display">
                    {formatRupiah(selectedKuliner.harga * quantity)}
                  </span>
                </div>

                <div className="flex gap-3 text-sm">
                  <button
                    onClick={handleCloseOrder}
                    className="flex-1 py-3 border border-gray-100 dark:border-gray-700 font-bold rounded-2xl text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleSendOrder}
                    className="flex-1 py-3 bg-amber-500 hover:bg-amber-600 text-gray-900 font-extrabold rounded-2xl flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/10 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Kirim Pesanan</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {showPaymentModal && pendingOrder && (
          <PaymentSelectionModal
            isOpen={showPaymentModal}
            onClose={() => { setShowPaymentModal(false); setPendingOrder(null); }}
            orderData={pendingOrder}
            whatsappNumber={whatsappNumber}
            onConfirmOrder={handleConfirmPayment}
          />
        )}

      </div>
    </div>
  );
}
