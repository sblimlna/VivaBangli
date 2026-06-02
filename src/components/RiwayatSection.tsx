import React, { useState, useEffect } from "react";
import { getOrders, updateOrderStatus, deleteOrder, OrderItem } from "../lib/orders";
import { formatRupiah, sanitizeWhatsApp } from "../lib/formatter";
import { 
  ClipboardList, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Compass, 
  Utensils, 
  Car, 
  MessageSquare, 
  QrCode, 
  Trash2, 
  CreditCard, 
  Wallet,
  Sparkles,
  HelpCircle,
  Eye
} from "lucide-react";

interface RiwayatSectionProps {
  whatsappNumber: string;
}

export default function RiwayatSection({ whatsappNumber }: RiwayatSectionProps) {
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [activeFilter, setActiveFilter] = useState<string>("Semua");
  const [selectedOrderDetail, setSelectedOrderDetail] = useState<OrderItem | null>(null);

  useEffect(() => {
    setOrders(getOrders());
  }, []);

  const handleRefresh = () => {
    setOrders(getOrders());
  };

  const handleSimulateStatus = (id: string, newStatus: OrderItem["status"]) => {
    updateOrderStatus(id, newStatus);
    handleRefresh();
  };

  const [activeConfirm, setActiveConfirm] = useState<{
    id: string;
    type: "batal" | "hapus";
    itemName: string;
  } | null>(null);

  const executeDelete = (id: string) => {
    deleteOrder(id);
    handleRefresh();
    setActiveConfirm(null);
  };

  const executeCancel = (id: string) => {
    updateOrderStatus(id, "Dibatalkan");
    handleRefresh();
    setActiveConfirm(null);
  };

  const filteredOrders = orders.filter((order) => {
    if (activeFilter === "Semua") return true;
    if (activeFilter === "Wisata") return order.type === "Wisata";
    if (activeFilter === "Kuliner") return order.type === "Kuliner";
    if (activeFilter === "Transport") return order.type === "Transport";
    return true;
  });

  const getStatusStyle = (status: OrderItem["status"]) => {
    switch (status) {
      case "Selesai":
        return "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30";
      case "Diproses":
        return "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border-blue-100 dark:border-blue-900/30";
      case "Dibatalkan":
        return "bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 border-red-100 dark:border-red-900/30";
      case "Menunggu Konfirmasi":
      default:
        return "bg-amber-50 dark:bg-amber-955/25 text-amber-700 dark:text-amber-400 border-amber-100 dark:border-amber-900/30";
    }
  };

  const getTypeIconAndStyle = (type: OrderItem["type"]) => {
    switch (type) {
      case "Wisata":
        return { icon: Compass, style: "text-purple-600 bg-purple-50 dark:bg-purple-900/40" };
      case "Kuliner":
        return { icon: Utensils, style: "text-amber-600 bg-amber-55/30 text-amber-600 dark:bg-amber-955/20" };
      case "Transport":
        return { icon: Car, style: "text-blue-600 bg-blue-50 dark:bg-blue-900/40" };
    }
  };

  const handleSendWAAgain = (order: OrderItem) => {
    const text = `Halo Admin VivaBangli,
Saya ingin melakukan konfirmasi pemesanan saya.

📋 *Rincian Pesanan:*
• ID Pesanan: ${order.id}
• Nama Pemesan: ${order.userName}
• Kategori: Layanan ${order.type}
• Pesanan: ${order.itemName}
• Jumlah / Porsi: ${order.quantity}
• Total Harga: ${formatRupiah(order.totalPrice)}
• Metode Pembayaran: ${order.paymentMethod}

📍 *Detail Tambahan:*
${order.details}

Mohon diproses, terima kasih!`;

    const encoded = encodeURIComponent(text);
    const cleanedPhone = sanitizeWhatsApp(whatsappNumber);
    const url = `https://wa.me/${cleanedPhone}?text=${encoded}`;
    window.open(url, "_blank");
  };

  return (
    <div id="riwayat-section" className="py-24 bg-gray-50 dark:bg-gray-950 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Title */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-xs uppercase font-extrabold tracking-widest text-blue-600 dark:text-blue-400 mb-2 font-display">Daftar Belanja Anda</h2>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 dark:text-white font-display">Riwayat Pemesanan</h1>
          <p className="mt-4 text-gray-500 dark:text-gray-400 leading-relaxed text-sm">
            Pantau seluruh paket perjalanan wisata, ojek antar jemput, dan pesanan kuliner khas Bangka Belitung yang sudah Anda buat dari perangkat ini.
          </p>
        </div>

        {/* Filters and Controls */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {["Semua", "Wisata", "Kuliner", "Transport"].map((filt) => (
              <button
                key={filt}
                type="button"
                onClick={() => setActiveFilter(filt)}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
                  activeFilter === filt
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-gray-50 text-gray-600 hover:bg-gray-100 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-gray-800"
                }`}
              >
                {filt === "Semua" ? "Semua Pesanan" : filt}
              </button>
            ))}
          </div>

          <div className="text-xs text-gray-400 dark:text-gray-500">
            Ditemukan <strong>{filteredOrders.length}</strong> Riwayat
          </div>
        </div>

        {/* Empty State */}
        {filteredOrders.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-gray-800 border border-dashed border-gray-200 dark:border-gray-700 rounded-3xl max-w-2xl mx-auto shadow-sm">
            <ClipboardList className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-gray-900 dark:text-white font-bold text-xl font-display">Belum ada Riwayat Pemesanan</h3>
            <p className="text-gray-500 dark:text-gray-500 text-xs mt-2 max-w-sm mx-auto leading-relaxed">
              Anda belum membuat transaksi apa pun. Silakan explore Paket Wisata, pesan Makanan Kuliner, atau pesan Ojek untuk melihat riwayatnya di panel ini.
            </p>
          </div>
        ) : (
          /* Order List */
          <div className="space-y-6 max-w-4xl mx-auto">
            {filteredOrders.map((order) => {
              const { icon: IconComp, style: typeStyle } = getTypeIconAndStyle(order.type);
              return (
                <div 
                  key={order.id}
                  className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-150/40 dark:border-gray-700 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col md:flex-row"
                >
                  {/* Left Color strip + Category Indicator */}
                  <div className="p-5 md:p-6 flex-1 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className={`p-2 rounded-xl shrink-0 ${typeStyle}`}>
                          <IconComp className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-[10px] text-gray-400 uppercase tracking-widest block font-bold leading-none">
                            {order.type}
                          </span>
                          <span className="text-sm font-black text-gray-900 dark:text-white font-mono mt-1 block">
                            {order.id}
                          </span>
                        </div>
                      </div>

                      {/* Status Badges */}
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusStyle(order.status)}`}>
                        {order.status}
                      </span>
                    </div>

                    {/* Order Information Body */}
                    <div className="border-t border-gray-100 dark:border-gray-700/60 pt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                      <div>
                        <span className="text-[10px] text-gray-400 uppercase block mb-1">Nama Layanan/Menu</span>
                        <p className="text-sm font-bold text-gray-850 dark:text-white leading-snug">{order.itemName}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{order.quantity} Porsi / Item</p>
                      </div>

                      <div>
                        <span className="text-[10px] text-gray-400 uppercase block mb-1">Identitas Pemesan</span>
                        <p className="text-sm font-semibold text-gray-850 dark:text-white">{order.userName}</p>
                        <p className="text-xs text-gray-400 font-mono mt-0.5">{order.timestamp}</p>
                      </div>

                      <div>
                        <span className="text-[10px] text-gray-400 uppercase block mb-1">Pembayaran</span>
                        <p className="text-sm font-bold text-blue-600 dark:text-blue-400 font-display">
                          {formatRupiah(order.totalPrice)}
                        </p>
                        <p className="inline-flex items-center gap-1 text-[10px] bg-gray-50 dark:bg-gray-905 px-2 py-0.5 rounded text-gray-500 font-medium border border-gray-200/50 dark:border-gray-700/30 mt-1">
                          {order.paymentMethod}
                        </p>
                      </div>
                    </div>

                    {/* Additional Details */}
                    {order.details && (
                      <div className="bg-gray-50 dark:bg-gray-900/60 p-3 rounded-xl border border-gray-150/30 dark:border-gray-750/30 text-xs text-gray-600 dark:text-gray-450 whitespace-pre-line leading-relaxed">
                        <span className="font-bold text-gray-500 dark:text-gray-400 block mb-1 uppercase text-[9px] tracking-wide">Rincian Form:</span>
                        {order.details}
                      </div>
                    )}
                  </div>

                  {/* Actions area right margin */}
                  <div className="bg-gray-50 dark:bg-gray-900/40 border-t md:border-t-0 md:border-l border-gray-150/40 dark:border-gray-705 p-5 md:p-6 flex flex-col gap-3 shrink-0 w-full md:w-56 justify-center">
                    
                    <div className="grid grid-cols-2 md:grid-cols-1 gap-2.5">
                      {/* View Details modal popup */}
                      <button
                        type="button"
                        onClick={() => setSelectedOrderDetail(order)}
                        className="p-2.5 bg-white hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-white rounded-xl text-xs font-bold border border-gray-200/50 dark:border-gray-705 flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                        title="Lihat Kredensial Pembayaran"
                      >
                        <Eye className="w-3.5 h-3.5 animate-pulse" />
                        <span>Detail Bayar</span>
                      </button>

                      {/* Contact admin button */}
                      <button
                        type="button"
                        onClick={() => handleSendWAAgain(order)}
                        className="p-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm hover:shadow-emerald-500/10"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Chat Admin</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-1 gap-2.5">
                      {/* Cancel order button */}
                      {order.status !== "Dibatalkan" && order.status !== "Selesai" ? (
                        <button
                          type="button"
                          onClick={() => setActiveConfirm({ id: order.id, type: "batal", itemName: order.itemName })}
                          className="p-2.5 bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer border border-red-100/50 dark:border-red-900/30 shadow-sm transition-colors"
                          title="Batalkan Pesanan Ini"
                        >
                          <XCircle className="w-3.5 h-3.5 text-red-500" />
                          <span>Batalkan</span>
                        </button>
                      ) : (
                        <div className="p-2.5 bg-gray-100 dark:bg-gray-800/40 text-gray-400 dark:text-gray-600 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 border border-dashed border-gray-200 dark:border-gray-750 select-none">
                          <XCircle className="w-3.5 h-3.5 opacity-50" />
                          <span>Selesai/Batal</span>
                        </div>
                      )}

                      {/* Trash delete */}
                      <button
                        type="button"
                        onClick={() => setActiveConfirm({ id: order.id, type: "hapus", itemName: order.itemName })}
                        className="p-2.5 bg-gray-50 hover:bg-gray-100 dark:bg-gray-900/60 dark:hover:bg-gray-900 text-gray-600 dark:text-gray-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer border border-gray-200/50 dark:border-gray-700 shadow-sm transition-colors"
                        title="Hapus Dari Perangkat"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-500" />
                        <span>Hapus</span>
                      </button>
                    </div>
                    
                    {/* Simulator badge */}
                    <div className="w-full border-t border-dashed border-gray-100 dark:border-gray-700 my-1"></div>
                    
                    {/* Simulated validation flow strictly for developers/users demo */}
                    <div className="flex flex-col gap-1 w-full text-center">
                      <span className="text-[9px] uppercase tracking-wider font-extrabold text-amber-500/80 mb-1 block">Simulasi Status (Demo)</span>
                      <div className="grid grid-cols-3 gap-1">
                        <button
                          type="button"
                          onClick={() => handleSimulateStatus(order.id, "Diproses")}
                          className="py-1 text-[9px] font-extrabold rounded bg-blue-100 dark:bg-blue-900/30 text-blue-700 hover:scale-105 active:scale-95 transition-transform"
                          title="Simulasi Status Diproses"
                        >
                          Proses
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSimulateStatus(order.id, "Selesai")}
                          className="py-1 text-[9px] font-extrabold rounded bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 hover:scale-105 active:scale-95 transition-transform"
                          title="Simulasi Status Selesai"
                        >
                          Selesai
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSimulateStatus(order.id, "Dibatalkan")}
                          className="py-1 text-[9px] font-extrabold rounded bg-red-100 dark:bg-red-900/30 text-red-700 hover:scale-105 active:scale-95 transition-transform"
                          title="Simulasi Status Dibatalkan"
                        >
                          Batal
                        </button>
                      </div>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ORDER DETAILS CREDENTIAL MODAL */}
        {selectedOrderDetail && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white dark:bg-gray-800 rounded-3xl max-w-sm w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-700 animate-scaleUp">
              <div className="p-5 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between bg-gray-50/50 dark:bg-gray-900/50 shrink-0">
                <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
                  <QrCode className="w-5 h-5 animate-pulse" />
                  <h4 className="font-bold text-md font-display dark:text-white">Instruksi Pembayaran</h4>
                </div>
                <button 
                  onClick={() => setSelectedOrderDetail(null)} 
                  className="px-2.5 py-1 text-xs bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:text-white font-bold rounded-lg"
                >
                  Tutup
                </button>
              </div>

              <div className="p-6 space-y-6 overflow-y-auto flex-1">
                {/* Summary */}
                <div className="p-3 bg-blue-50/50 dark:bg-blue-950/20 rounded-xl space-y-1">
                  <span className="text-[9px] font-extrabold uppercase text-blue-600 tracking-wider font-sans">Metode: {selectedOrderDetail.paymentMethod}</span>
                  <p className="text-sm font-bold text-gray-850 dark:text-white leading-normal">{selectedOrderDetail.itemName}</p>
                  <div className="flex justify-between items-center mt-1 pt-1.5 border-t border-blue-100 dark:border-blue-900/30 text-xs">
                    <span className="text-gray-500">Tagihan Belum Lunas:</span>
                    <span className="font-bold text-blue-600 dark:text-blue-400">{formatRupiah(selectedOrderDetail.totalPrice)}</span>
                  </div>
                </div>

                {/* Detail instructions relative to paymentMethod */}
                <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl text-center space-y-3 border border-gray-150/30 dark:border-gray-750/30">
                  {selectedOrderDetail.paymentMethod === "QRIS" && (
                    <div className="space-y-3">
                      <span className="text-[10px] uppercase font-bold text-purple-600 block">SCAN QRIS</span>
                      {/* Mock QR SVG */}
                      <div className="w-32 h-32 bg-white p-2 rounded-lg mx-auto border border-gray-200 flex items-center justify-center">
                        <div className="w-full h-full border-2 border-gray-950 p-1 flex items-center justify-center relative bg-white">
                          <div className="absolute top-0.5 left-0.5 w-6 h-6 border-2 border-gray-950" />
                          <div className="absolute top-0.5 right-0.5 w-6 h-6 border-2 border-gray-950" />
                          <div className="absolute bottom-0.5 left-0.5 w-6 h-6 border-2 border-gray-950" />
                          <span className="text-[6px] font-black uppercase text-center text-red-600">QRIS GPN</span>
                        </div>
                      </div>
                      <p className="text-[10px] text-gray-500 dark:text-gray-400">Pindai QRIS di atas, screenshot setelah bayar, dan kirim buktinya ke WhatsApp admin.</p>
                    </div>
                  )}

                  {selectedOrderDetail.paymentMethod === "DANA" && (
                    <div className="space-y-1 text-left">
                      <span className="text-[10px] uppercase font-bold text-blue-600 block">DANA Penerima</span>
                      <p className="text-sm font-bold font-mono text-gray-800 dark:text-white">{whatsappNumber}</p>
                      <p className="text-[10px] text-gray-500 leading-normal">Kirim sesuai total tagihan ke nomor DANA di atas (A.n CV VIVA BANGLI), kemudian lampirkan tangkapan layar bukti transfer ke WhatsApp admin.</p>
                    </div>
                  )}

                  {selectedOrderDetail.paymentMethod === "GoPay" && (
                    <div className="space-y-1 text-left">
                      <span className="text-[10px] uppercase font-bold text-emerald-600 block">GOPAY Penerima</span>
                      <p className="text-sm font-bold font-mono text-gray-800 dark:text-white">{whatsappNumber}</p>
                      <p className="text-[10px] text-gray-500 leading-normal">Kirim saldo sejumlah total tagihan ke rekening GoPay di atas (A.n VIVA BANGLI UTAMA), lalu teruskan bukti transfer ke WhatsApp admin.</p>
                    </div>
                  )}

                  {selectedOrderDetail.paymentMethod === "Transfer Bank" && (
                    <div className="space-y-3 text-left">
                      <span className="text-[10px] uppercase font-bold text-amber-600 block">Rekening Bank Kami:</span>
                      <div className="p-2 bg-white dark:bg-gray-800 rounded border border-gray-200">
                        <span className="text-[9px] font-bold text-blue-600 block">BANK BCA</span>
                        <span className="font-bold font-mono text-xs dark:text-white">0581442199</span>
                        <span className="text-[9px] text-gray-400 block">SABILLIMAULANA VIVA</span>
                      </div>
                      <div className="p-2 bg-white dark:bg-gray-800 rounded border border-gray-200">
                        <span className="text-[9px] font-bold text-yellow-600 block">BANK MANDIRI</span>
                        <span className="font-bold font-mono text-xs dark:text-white">169002241904</span>
                        <span className="text-[9px] text-gray-400 block">CV VIVA BANGLI INDO</span>
                      </div>
                    </div>
                  )}

                  {selectedOrderDetail.paymentMethod === "COD" && (
                    <div className="text-left font-sans text-xs text-gray-650 dark:text-gray-300">
                      <p className="font-black text-red-500">CASH ON DELIVERY</p>
                      <p className="mt-1">Siapkan pembayaran tunai sebesar <strong className="text-gray-900 dark:text-white">{formatRupiah(selectedOrderDetail.totalPrice)}</strong> saat kurir/driver tiba membawa pesanan Anda.</p>
                    </div>
                  )}
                </div>
                
                <button
                  type="button"
                  onClick={() => { handleSendWAAgain(selectedOrderDetail); setSelectedOrderDetail(null); }}
                  className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold"
                >
                  Kirim Konfirmasi Ulang ke WhatsApp
                </button>
              </div>
            </div>
          </div>
        )}

        {/* CUSTOM CONFIRMATION ACTION DIALOG (BYPASSING WINDOW.CONFIRM BLOCKS) */}
        {activeConfirm && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white dark:bg-gray-800 rounded-3xl max-w-sm w-full shadow-2xl p-6 space-y-6 border border-gray-100 dark:border-gray-700 animate-scaleUp text-center">
              <div>
                <div className={`mx-auto flex items-center justify-center h-12 w-12 rounded-full ${activeConfirm.type === 'hapus' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>
                  {activeConfirm.type === 'hapus' ? <Trash2 className="h-5 w-5 text-red-650" /> : <XCircle className="h-5 w-5 text-amber-650" />}
                </div>
                <h3 className="mt-4 text-lg font-bold text-gray-900 dark:text-white font-display">
                  {activeConfirm.type === 'hapus' ? 'Hapus Riwayat' : 'Batalkan Pesanan'}
                </h3>
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400 leading-relaxed font-sans">
                  {activeConfirm.type === 'hapus' 
                    ? `Apakah Anda yakin ingin menghapus data riwayat ini secara permanen dari perangkat Anda?`
                    : `Apakah Anda yakin ingin membatalkan pesanan "${activeConfirm.itemName}"?`
                  }
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setActiveConfirm(null)}
                  className="flex-1 py-2.5 bg-gray-50 hover:bg-gray-100 dark:bg-gray-700/50 dark:hover:bg-gray-700 text-gray-600 dark:text-white rounded-xl text-xs font-bold border border-gray-250/20"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (activeConfirm.type === 'hapus') {
                      executeDelete(activeConfirm.id);
                    } else {
                      executeCancel(activeConfirm.id);
                    }
                  }}
                  className={`flex-1 py-2.5 text-white rounded-xl text-xs font-bold ${activeConfirm.type === 'hapus' ? 'bg-red-500 hover:bg-red-600 shadow-sm shadow-red-500/10' : 'bg-amber-500 hover:bg-amber-600 shadow-sm shadow-amber-500/10'}`}
                >
                  Ya, Lakukan
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
