import React, { useState } from "react";
import { Compass, MapPin, ListChecks, Calendar, Users, Send, CheckCircle2, Navigation } from "lucide-react";
import { formatRupiah, sanitizeWhatsApp } from "../lib/formatter";
import { Wisata } from "../types";
import PaymentSelectionModal from "./PaymentSelectionModal";
import { addOrder } from "../lib/orders";

interface WisataSectionProps {
  wisataItems: Wisata[];
  whatsappNumber: string;
}

// JIKA ANDA INGIN NOMOR WHATSAPP KHUSUS BOOKING WISATA MENJADI BERBEDA DENGAN NOMOR DI DATABASE:
// Tulis nomor di sini (misal: "6283182267321"). Jika dikosongkan "", akan otomatis memakai nomor utama dari database.
const CUSTOM_WHATSAPP_WISATA = "";

export default function WisataSection({ wisataItems, whatsappNumber }: WisataSectionProps) {
  const [selectedWisata, setSelectedWisata] = useState<Wisata | null>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  
  // Form States
  const [userName, setUserName] = useState("");
  const [participantsCount, setParticipantsCount] = useState(1);
  const [departureDate, setDepartureDate] = useState("");

  // Payment Selection Modal states
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [pendingOrder, setPendingOrder] = useState<{
    type: "Wisata";
    itemName: string;
    price: number;
    quantity: number;
    details: string;
    userName: string;
  } | null>(null);

  const handleOpenBooking = (wisata: Wisata) => {
    setSelectedWisata(wisata);
    setShowBookingModal(true);
  };

  const handleCloseBooking = () => {
    setSelectedWisata(null);
    setShowBookingModal(false);
    setUserName("");
    setParticipantsCount(1);
    setDepartureDate("");
  };

  const handleSubmitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName || !departureDate || !selectedWisata) return;

    setPendingOrder({
      type: "Wisata",
      itemName: selectedWisata.nama_wisata,
      price: selectedWisata.harga,
      quantity: participantsCount,
      userName: userName,
      details: `• Tanggal Keberangkatan: ${departureDate}\n• Jumlah Peserta: ${participantsCount} Orang`,
    });
    
    // Switch from standard booking form to checkout options pop-up
    setShowPaymentModal(true);
  };

  const handleConfirmPayment = (paymentMethod: string) => {
    if (!pendingOrder || !selectedWisata) return;

    // 1. Log transaction into browser localStorage Order History
    addOrder({
      type: "Wisata",
      itemName: pendingOrder.itemName,
      price: pendingOrder.price,
      quantity: pendingOrder.quantity,
      totalPrice: pendingOrder.price * pendingOrder.quantity,
      userName: pendingOrder.userName,
      details: pendingOrder.details,
      paymentMethod: paymentMethod,
    });

    // 2. Draft the beautiful WhatsApp message with chosen billing type
    const message = `Halo Admin VivaBangli,

Saya ingin melakukan booking wisata.

Nama: ${userName}
Paket Wisata: ${selectedWisata.nama_wisata}
Jumlah Peserta: ${participantsCount} Orang
Tanggal Keberangkatan: ${departureDate}

Metode Pembayaran: *${paymentMethod}*

(Bukti transfer / konfirmasi pembayaran akan dilampirkan setelah pesan ini terkirim).

Terima kasih.`;

    const encodedMessage = encodeURIComponent(message);
    const targetPhone = CUSTOM_WHATSAPP_WISATA || whatsappNumber;
    const cleanedPhone = sanitizeWhatsApp(targetPhone);
    const waUrl = `https://wa.me/${cleanedPhone}?text=${encodedMessage}`;
    
    // 3. Open WhatsApp bridge
    window.open(waUrl, "_blank");

    // Close all modal states
    setShowPaymentModal(false);
    setPendingOrder(null);
    handleCloseBooking();
  };

  return (
    <div id="wisata-section" className="py-24 bg-gray-50 dark:bg-gray-950 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-xs uppercase font-extrabold tracking-widest text-blue-600 dark:text-blue-400 mb-2 font-display">Destinasi Populer</h2>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 dark:text-white font-display">Paket Wisata Bangka</h1>
          <p className="mt-4 text-gray-500 dark:text-gray-400 leading-relaxed text-sm">
            Datangi pantai pasir putih eksotis, jelajahi bebatuan granit raksasa berumur jutaan tahun, serta rasakan kesucian destinasi religi terbaik di Bangka Belitung.
          </p>
        </div>

        {/* Wisata Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {wisataItems.map((item) => (
            <div 
              key={item.id} 
              className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              {/* Photo Area */}
              <div className="relative h-56 overflow-hidden bg-gray-100 dark:bg-gray-900">
                <img 
                  referrerPolicy="no-referrer"
                  src={item.foto || "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&q=80&w=600"} 
                  alt={item.nama_wisata} 
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-4 right-4 bg-blue-600/90 text-white font-black px-3.5 py-1.5 rounded-lg text-sm shadow-md backdrop-blur-sm">
                  {formatRupiah(item.harga)} <span className="text-xs font-normal">/pax</span>
                </div>
              </div>

              {/* Main Info */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 font-display">
                    {item.nama_wisata}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed mb-4 line-clamp-3">
                    {item.deskripsi}
                  </p>

                  {/* Facilities list */}
                  <div className="mb-6">
                    <span className="text-xs font-extrabold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-2">
                      Fasilitas yang Didapat:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {item.fasilitas ? (
                        item.fasilitas.split(",").map((fac, idx) => (
                          <div 
                            key={idx} 
                            className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-medium"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-blue-500" />
                            <span>{fac.trim()}</span>
                          </div>
                        ))
                      ) : (
                        <span className="text-xs text-gray-400 italic">Sudah termasuk tiket masuk</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer Action items inside card */}
                <div className="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-gray-700/60">
                  <a 
                    href={item.maps_link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-semibold rounded-xl text-xs hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Petunjuk Peta</span>
                  </a>
                  <button 
                    id={`booking-btn-${item.id}`}
                    onClick={() => handleOpenBooking(item)}
                    className="flex-1 bg-amber-500 hover:bg-amber-600 text-gray-900 font-extrabold py-2.5 px-3.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-sm hover:shadow-amber-500/20"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Booking Paket</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* BOOKING MODAL */}
        {showBookingModal && selectedWisata && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white dark:bg-gray-800 rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-700 scale-100 transition-transform">
              <div className="relative h-36 bg-blue-600 flex items-center px-6">
                {/* Visual Accent */}
                <div className="absolute inset-0 bg-cover bg-center mix-blend-multiply opacity-25" style={{ backgroundImage: `url('${selectedWisata.foto}')` }} />
                <div className="relative z-10 text-white">
                  <span className="text-xs uppercase font-extrabold tracking-widest text-amber-300">Booking Form</span>
                  <h3 className="text-xl font-bold font-display">{selectedWisata.nama_wisata}</h3>
                  <p className="text-xs text-blue-100 mt-1">Grup Tarif: {formatRupiah(selectedWisata.harga)} /pax</p>
                </div>
              </div>

              <form onSubmit={handleSubmitBooking} className="p-6 space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-1">
                    Nama Pemesan
                  </label>
                  <input 
                    type="text" 
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="Nama Lengkap Anda" 
                    required
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-1">
                      Jumlah Peserta
                    </label>
                    <div className="flex items-center bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-2">
                      <button 
                        type="button"
                        onClick={() => setParticipantsCount(Math.max(1, participantsCount - 1))}
                        className="p-2 text-gray-500 hover:text-gray-700"
                      >
                        -
                      </button>
                      <span className="flex-1 text-center font-bold text-sm dark:text-white">
                        {participantsCount}
                      </span>
                      <button 
                        type="button"
                        onClick={() => setParticipantsCount(participantsCount + 1)}
                        className="p-2 text-gray-500 hover:text-gray-700"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-1">
                      Tanggal Keberangkatan
                    </label>
                    <input 
                      type="date" 
                      value={departureDate}
                      onChange={(e) => setDepartureDate(e.target.value)}
                      required
                      className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                    />
                  </div>
                </div>

                <div className="pt-4 flex gap-3 text-sm">
                  <button 
                    type="button"
                    onClick={handleCloseBooking}
                    className="flex-1 py-3 px-4 text-center border border-gray-200 dark:border-gray-700 rounded-xl font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit"
                    id="submit-booking-order"
                    className="flex-1 py-3 px-4 bg-amber-500 hover:bg-amber-600 text-gray-900 font-extrabold rounded-xl flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/10 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Booking Sekarang</span>
                  </button>
                </div>
              </form>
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
