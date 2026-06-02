import React, { useState } from "react";
import { Car, Bike, Smartphone, MapPin, Calendar, Clock, Send, Users, Check } from "lucide-react";
import { sanitizeWhatsApp } from "../lib/formatter";
import { Kendaraan } from "../types";
import PaymentSelectionModal from "./PaymentSelectionModal";
import { addOrder } from "../lib/orders";

interface AntarJemputSectionProps {
  kendaraanItems: Kendaraan[];
  whatsappNumber: string;
}

// JIKA ANDA INGIN NOMOR WHATSAPP KHUSUS ANTAR JEMPUT / OJEK MENJADI BERBEDA DENGAN NOMOR DI DATABASE:
// Tulis nomor di sini (misal: "6283182267321"). Jika dikosongkan "", akan otomatis memakai nomor utama dari database.
const CUSTOM_WHATSAPP_ANTARJEMPUT = "";

export default function AntarJemputSection({ kendaraanItems, whatsappNumber }: AntarJemputSectionProps) {
  // Form States
  const [nama, setNama] = useState("");
  const [phone, setPhone] = useState("");
  const [lokasiJemput, setLokasiJemput] = useState("");
  const [tujuan, setTujuan] = useState("");
  const [tanggal, setTanggal] = useState("");
  const [jam, setJam] = useState("");
  const [catatan, setCatatan] = useState("");
  
  // Custom States requested
  const [tipeArmada, setTipeArmada] = useState<"Mobil" | "Motor" >("Mobil");
  const [jumlahOrang, setJumlahOrang] = useState<number>(1);

  // General checkout modal configurations
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [pendingOrder, setPendingOrder] = useState<{
    type: "Transport";
    itemName: string;
    price: number;
    quantity: number;
    details: string;
    userName: string;
  } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama || !phone || !lokasiJemput || !tujuan || !tanggal || !jam) return;

    // We can assume a base booking rate of 150K IDR for cars and 40K IDR for motors for user's preview reference, or 0 / variable
    const baseRate = tipeArmada === "Mobil" ? 150000 : 40000;

    setPendingOrder({
      type: "Transport",
      itemName: `Shuttle ${tipeArmada} (Antar-Jemput)`,
      price: baseRate,
      quantity: 1, // 1 Booking session
      userName: nama,
      details: `• Nomor WA: ${phone}\n• Penumpang: ${jumlahOrang} Orang\n• Jemput: ${lokasiJemput}\n• Antar Ke: ${tujuan}\n• Waktu: ${tanggal} s.d ${jam}\n• Catatan: ${catatan || "-"}`,
    });

    setShowPaymentModal(true);
  };

  const handleConfirmPayment = (paymentMethod: string) => {
    if (!pendingOrder) return;

    // 1. Log transaction into browser localStorage Order History
    addOrder({
      type: "Transport",
      itemName: pendingOrder.itemName,
      price: pendingOrder.price,
      quantity: pendingOrder.quantity,
      totalPrice: pendingOrder.price * pendingOrder.quantity,
      userName: pendingOrder.userName,
      details: pendingOrder.details,
      paymentMethod: paymentMethod,
    });

    // 2. Draft the beautiful WhatsApp message
    const message = `Halo Admin VivaBangli,

Saya ingin memesan layanan antar jemput (ojek/shuttle).

Nama: ${nama}
Nomor HP / WA: ${phone}
Tipe Armada: ${tipeArmada === "Mobil" ? "🚗 Mobil (Shuttle)" : "🏍️ Motor (Ojek)"}
Jumlah Penumpang: ${jumlahOrang} Orang
Lokasi Jemput: ${lokasiJemput}
Tujuan Lokasi: ${tujuan}
Tanggal: ${tanggal}
Jam: ${jam}
Catatan Tambahan: ${catatan || "-"}

Metode Pembayaran: *${paymentMethod}*

Terima kasih.`;

    const encodedMessage = encodeURIComponent(message);
    const targetPhone = CUSTOM_WHATSAPP_ANTARJEMPUT || whatsappNumber;
    const cleanedPhone = sanitizeWhatsApp(targetPhone);
    const waUrl = `https://wa.me/${cleanedPhone}?text=${encodedMessage}`;
    
    // 3. Open WhatsApp link in new tab
    window.open(waUrl, "_blank");

    // Close all modal states and reset the form
    setShowPaymentModal(false);
    setPendingOrder(null);
    setNama("");
    setPhone("");
    setLokasiJemput("");
    setTujuan("");
    setTanggal("");
    setJam("");
    setCatatan("");
  };

  const selectArmadaType = (type: "Mobil" | "Motor") => {
    setTipeArmada(type);
    const formElem = document.getElementById("antar-jemput-form-block");
    if (formElem) {
      formElem.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div id="antar-jemput-page" className="py-24 bg-gray-50 dark:bg-gray-950 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-xs uppercase font-extrabold tracking-widest text-blue-600 dark:text-blue-400 mb-2 font-display">Layanan Transportasi</h2>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 dark:text-white font-display">Antar Jemput & Ojek</h1>
          <p className="mt-4 text-gray-500 dark:text-gray-400 leading-relaxed text-sm">
            Tentukan jadwal penjemputan dan pengantaran Anda langsung dari Bandara Depati Amir Pangkalpinang, pelabuhan, stasiun, hotel, atau lokasi pariwisata hits seantero pulau Bangka.
          </p>
        </div>

        {/* 2 Interactive Visual Options cards */}
        <div className="mb-14">
          <h3 className="text-xs font-extrabold uppercase text-gray-400 dark:text-gray-500 tracking-widest text-center mb-8">PILIH OPSI LAYANAN ANTAR JEMPUT</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            
            {/* MOBIL Card */}
            <div 
              onClick={() => selectArmadaType("Mobil")}
              className={`bg-white dark:bg-gray-800 rounded-3xl overflow-hidden border transition-all duration-300 flex flex-col justify-between cursor-pointer group p-6 sm:p-8 ${
                tipeArmada === "Mobil" 
                  ? "border-blue-500 ring-2 ring-blue-500/20 shadow-xl scale-102" 
                  : "border-gray-200/60 dark:border-gray-700 shadow-sm hover:border-gray-300 dark:hover:border-gray-600 hover:shadow-md"
              }`}
            >
              <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 ${
                  tipeArmada === "Mobil" ? "bg-blue-600 text-white" : "bg-blue-50 dark:bg-blue-950/50 text-blue-500"
                }`}>
                  <Car className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-1.5 font-display flex items-center gap-2">
                    <span>Layanan Mobil (Shuttle)</span>
                    {tipeArmada === "Mobil" && (
                      <span className="bg-blue-100 text-blue-700 text-[10px] uppercase font-bold px-2 py-0.5 rounded-md">Terpilih</span>
                    )}
                  </h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                    Sangat cocok untuk perjalanan keluarga, sejuk full AC, nyaman dengan muatan bagasi luas untuk koper-koper Anda.
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-gray-150/50 dark:border-gray-700/50 flex justify-between items-center">
                <span className="text-xs text-gray-400">Pilihan Ideal Keluarga</span>
                <button
                  type="button"
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    tipeArmada === "Mobil" 
                      ? "bg-blue-600 text-white" 
                      : "bg-gray-100 hover:bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                  }`}
                >
                  Pilih Mobil
                </button>
              </div>
            </div>

            {/* MOTOR Card */}
            <div 
              onClick={() => selectArmadaType("Motor")}
              className={`bg-white dark:bg-gray-800 rounded-3xl overflow-hidden border transition-all duration-300 flex flex-col justify-between cursor-pointer group p-6 sm:p-8 ${
                tipeArmada === "Motor" 
                  ? "border-amber-500 ring-2 ring-amber-500/20 shadow-xl scale-102" 
                  : "border-gray-200/60 dark:border-gray-700 shadow-sm hover:border-gray-300 dark:hover:border-gray-600 hover:shadow-md"
              }`}
            >
              <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 ${
                  tipeArmada === "Motor" ? "bg-amber-500 text-gray-900" : "bg-amber-50 dark:bg-amber-955/20 text-amber-500"
                }`}>
                  <Bike className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-1.5 font-display flex items-center gap-2">
                    <span>Layanan Motor (Ojek)</span>
                    {tipeArmada === "Motor" && (
                      <span className="bg-amber-100 text-amber-800 text-[10px] uppercase font-bold px-2 py-0.5 rounded-md">Terpilih</span>
                    )}
                  </h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                    Sangat praktis untuk berkendara sendirian secara cepat, bebas kemacetan, hemat biaya, dan fleksibel menyusuri rute.
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-gray-150/50 dark:border-gray-700/50 flex justify-between items-center">
                <span className="text-xs text-gray-400">Solusi Cepat & Hemat</span>
                <button
                  type="button"
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    tipeArmada === "Motor" 
                      ? "bg-amber-500 text-gray-900" 
                      : "bg-gray-100 hover:bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                  }`}
                >
                  Pilih Motor
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* Form Pemesanan Block */}
        <div id="antar-jemput-form-block" className="max-w-2xl mx-auto scroll-mt-20 animate-fadeIn">
          <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-150 dark:border-gray-700 shadow-xl overflow-hidden">
            <div className="bg-blue-600 p-6 text-white text-center">
              <span className="text-[10px] uppercase font-extrabold tracking-widest text-amber-300">Bayar di Tempat / Cash on Delivery</span>
              <h3 className="text-xl font-bold font-display mt-0.5">Form Jadwal Penjemputan</h3>
              <p className="text-xs text-blue-100 mt-1">LENGKAPI DATA PENJEMPUTAN ANDA DENGAN BENAR</p>
            </div>

            <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Nama Pelanggan */}
                <div>
                  <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-1">
                    Nama Pemesan
                  </label>
                  <input 
                    type="text" 
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Nama Lengkap Anda"
                    required
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm dark:text-white"
                  />
                </div>

                {/* Nomor HP */}
                <div>
                  <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-1">
                    Nomor WhatsApp / HP
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400 text-xs">
                      <Smartphone className="w-4 h-4" />
                    </span>
                    <input 
                      type="tel" 
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Contoh: 08123456789"
                      required
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Tipe Armada & Jumlah Orang */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-1">
                    Opsi Kendaraan
                  </label>
                  <select
                    value={tipeArmada}
                    onChange={(e) => setTipeArmada(e.target.value as "Mobil" | "Motor")}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm dark:text-white focus:outline-none"
                  >
                    <option value="Mobil">🚕 Mobil (Shuttle)</option>
                    <option value="Motor">🏍️ Motor (Ojek)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-1">
                    Jumlah Penumpang (Orang)
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                      <Users className="w-4 h-4" />
                    </span>
                    <input 
                      type="number" 
                      min="1"
                      max="20"
                      value={jumlahOrang}
                      onChange={(e) => setJumlahOrang(Math.max(1, Number(e.target.value)))}
                      required
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Lokasi Jemput */}
                <div>
                  <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-1">
                    Lokasi Penjemputan
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                      <MapPin className="w-4 h-4 text-emerald-500" />
                    </span>
                    <input 
                      type="text" 
                      value={lokasiJemput}
                      onChange={(e) => setLokasiJemput(e.target.value)}
                      placeholder="Contoh: Bandara Depati Amir / Hotel"
                      required
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm dark:text-white"
                    />
                  </div>
                </div>

                {/* Tujuan */}
                <div>
                  <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-1">
                    Tujuan Lokasi
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                      <MapPin className="w-4 h-4 text-blue-500" />
                    </span>
                    <input 
                      type="text" 
                      value={tujuan}
                      onChange={(e) => setTujuan(e.target.value)}
                      placeholder="Contoh: Pantai Rambak Sungailiat"
                      required
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Tanggal */}
                <div>
                  <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-1">
                    Tanggal Jemput
                  </label>
                  <input 
                    type="date" 
                    value={tanggal}
                    onChange={(e) => setTanggal(e.target.value)}
                    required
                    className="w-full px-3 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm dark:text-white"
                  />
                </div>

                {/* Jam */}
                <div>
                  <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-1">
                    Waktu/Jam Jemput
                  </label>
                  <input 
                    type="time" 
                    value={jam}
                    onChange={(e) => setJam(e.target.value)}
                    required
                    className="w-full px-3 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm dark:text-white"
                  />
                </div>
              </div>

              {/* Catatan Tambahan */}
              <div>
                <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-1">
                  Catatan Tambahan / Nomor Penerbangan Flight
                </label>
                <textarea 
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  placeholder="Tulis detail koper, nomor penerbangan pesawat, atau rute khusus destinasi di sini..."
                  rows={3}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm dark:text-white resize-none"
                />
              </div>

              {/* Submit CTA */}
              <div className="pt-4">
                <button
                  type="submit"
                  id="submit-antar-jemput-btn"
                  className="w-full py-4 bg-amber-500 hover:bg-amber-600 text-gray-900 font-extrabold rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-amber-500/10 cursor-pointer text-sm tracking-wide border-b-2 border-amber-700"
                >
                  <Send className="w-4 h-4" />
                  <span>AYO DIANTAR ATAU DIJEMPUT</span>
                </button>
              </div>

            </form>
          </div>
        </div>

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
