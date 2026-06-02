import React, { useState } from "react";
import { X, QrCode, CreditCard, Wallet, Send, Clipboard, Check, DollarSign } from "lucide-react";
import { formatRupiah } from "../lib/formatter";

interface PaymentSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderData: {
    type: "Wisata" | "Kuliner" | "Transport";
    itemName: string;
    price: number;
    quantity: number;
    details: string;
    userName: string;
  };
  whatsappNumber: string;
  onConfirmOrder: (paymentMethod: string) => void;
}

export default function PaymentSelectionModal({
  isOpen,
  onClose,
  orderData,
  whatsappNumber,
  onConfirmOrder,
}: PaymentSelectionModalProps) {
  const [selectedMethod, setSelectedMethod] = useState<string>("QRIS");
  const [copiedText, setCopiedText] = useState<string>("");

  if (!isOpen) return null;

  const totalPay = orderData.price * orderData.quantity;

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(""), 2000);
  };

  const paymentMethods = [
    { id: "QRIS", name: "QRIS / E-Wallet", icon: QrCode, color: "text-purple-600 bg-purple-50 dark:bg-purple-900/30" },
    { id: "DANA", name: "DANA", icon: Wallet, color: "text-blue-500 bg-blue-50 dark:bg-blue-900/30" },
    { id: "GoPay", name: "GoPay", icon: Wallet, color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-900/30" },
    { id: "Transfer Bank", name: "Bank BCA / Mandiri", icon: CreditCard, color: "text-amber-500 bg-amber-50 dark:bg-amber-900/30" },
    ...(orderData.type === "Transport" || orderData.type === "Kuliner" 
      ? [{ id: "COD", name: "COD (Bayar di Tempat)", icon: DollarSign, color: "text-red-500 bg-red-50 dark:bg-red-900/30" }]
      : [])
  ];

  const handleConfirm = () => {
    onConfirmOrder(selectedMethod);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-gray-800 rounded-3xl max-w-lg w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-700 animate-scaleUp">
        {/* Modal Header */}
        <div className="p-5 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between bg-gray-50/50 dark:bg-gray-900/50 shrink-0">
          <div>
            <span className="text-[10px] uppercase font-bold text-blue-600 dark:text-blue-400 tracking-wider">Langkah Terakhir</span>
            <h3 className="font-bold text-gray-900 dark:text-white text-base font-display">Pilih Metode Pembayaran</h3>
          </div>
          <button 
            onClick={onClose} 
            className="p-1 px-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-xl text-gray-500 dark:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* Order Summary Summary Banner */}
          <div className="p-4 bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100/50 dark:border-blue-900/30 rounded-2xl">
            <h4 className="text-xs font-bold text-blue-800 dark:text-blue-400 font-display mb-1">Rincian Pembayaran Anda</h4>
            <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mb-2">
              <span>{orderData.itemName} ({orderData.quantity}x)</span>
              <span className="font-semibold">{formatRupiah(orderData.price * orderData.quantity)}</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-blue-200/40 dark:border-blue-800/40">
              <span className="text-xs font-semibold text-gray-800 dark:text-gray-300">Total Tagihan:</span>
              <span className="text-lg font-black text-blue-600 dark:text-blue-400 font-display">
                {formatRupiah(totalPay)}
              </span>
            </div>
          </div>

          {/* Grid of Options */}
          <div>
            <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-2.5">
              Pilih Opsi Pembayaran:
            </label>
            <div className="grid grid-cols-2 gap-3">
              {paymentMethods.map((method) => {
                const IconComp = method.icon;
                const isSelected = selectedMethod === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setSelectedMethod(method.id)}
                    className={`flex items-center gap-2.5 p-3 rounded-2xl border text-left transition-all relative ${
                      isSelected
                        ? "border-amber-500 ring-2 ring-amber-500/15 bg-amber-50/20 dark:bg-amber-950/20 shadow-sm"
                        : "border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-900"
                    }`}
                  >
                    <div className={`p-2 rounded-xl shrink-0 ${method.color}`}>
                      <IconComp className="w-4 h-4" />
                    </div>
                    <div className="truncate">
                      <span className="text-xs font-bold text-gray-800 dark:text-gray-200 block mb-0.5">
                        {method.name}
                      </span>
                      <span className="text-[10px] text-gray-400 block font-light">
                        {method.id === "QRIS" ? "Otomatis QR" : method.id === "COD" ? "Bayar saat tiba" : "Salin nomor"}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Payment Detail Details Box based on method */}
          <div className="p-5 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-150/40 dark:border-gray-750/50">
            {selectedMethod === "QRIS" && (
              <div className="text-center space-y-4">
                <h5 className="text-xs font-bold text-gray-700 dark:text-gray-300">Pindai Kode QRIS VivaBangli</h5>
                
                {/* SVG Mock QR Code */}
                <div className="w-44 h-44 bg-white p-3 rounded-xl mx-auto shadow-sm border border-gray-100 flex flex-col items-center justify-center relative">
                  {/* Styled simulated QR bars with concentric borders */}
                  <div className="w-full h-full border-4 border-gray-900 rounded-lg p-2 flex flex-wrap gap-1 relative overflow-hidden bg-white">
                    {/* QR Finder squares */}
                    <div className="absolute top-1 left-1 w-8 h-8 border-4 border-gray-900 bg-white flex items-center justify-center">
                      <div className="w-3 h-3 bg-gray-900" />
                    </div>
                    <div className="absolute top-1 right-1 w-8 h-8 border-4 border-gray-900 bg-white flex items-center justify-center">
                      <div className="w-3 h-3 bg-gray-900" />
                    </div>
                    <div className="absolute bottom-1 left-1 w-8 h-8 border-4 border-gray-900 bg-white flex items-center justify-center">
                      <div className="w-3 h-3 bg-gray-900" />
                    </div>
                    {/* Random patterns simulated path */}
                    <div className="absolute inset-4 flex flex-wrap gap-1 p-3">
                      <div className="w-3 h-3 bg-gray-900" />
                      <div className="w-2 h-2 bg-gray-900" />
                      <div className="w-4 h-2 bg-gray-900" />
                      <div className="w-1 h-3 bg-gray-900" />
                      <div className="w-3 h-4 bg-gray-900" />
                      <div className="w-2 h-1 bg-gray-900" />
                      <div className="w-2 h-2 bg-gray-900" />
                      <div className="w-4 h-4 bg-gray-900 opacity-20" />
                    </div>
                    {/* Center QRIS logo badge */}
                    <div className="absolute inset-0 m-auto w-12 h-6 bg-red-600 text-white font-extrabold rounded flex items-center justify-center text-[8px] tracking-tight shadow-md border border-white">
                      QRIS / GPN
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-gray-400 dark:text-gray-500 leading-relaxed max-w-xs mx-auto">
                  Silakan screenshot kode QR di atas, bayar menggunakan aplikasi E-Wallet (Gopay, OVO, Dana, LinkAja) atau m-Banking Anda, lalu <strong>upload bukti transfer ke WhatsApp</strong>.
                </p>
              </div>
            )}

            {selectedMethod === "DANA" && (
              <div className="space-y-3">
                <span className="text-[10px] uppercase font-bold text-blue-600 dark:text-blue-400 tracking-wider block">Transfer Akun DANA</span>
                <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                  <div>
                    <span className="text-[10px] text-gray-400 block">Nomor DANA</span>
                    <span className="text-sm font-black text-gray-850 dark:text-white font-mono">{whatsappNumber}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(whatsappNumber, "dana")}
                    className="p-2 text-xs font-bold text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-900/30 rounded-lg flex items-center gap-1.5"
                  >
                    {copiedText === "dana" ? <Check className="w-3.5 h-3.5" /> : <Clipboard className="w-3.5 h-3.5" />}
                    <span>{copiedText === "dana" ? "Tersalin" : "Salin"}</span>
                  </button>
                </div>
                <div className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed space-y-1">
                  <p>• Atas nama: <strong>VIVA BANGLI CV.</strong></p>
                  <p>• Buka aplikasi DANA Anda &gt; Kirim &gt; masukkan nomor di atas &gt; Kirim bukti transfer di WhatsApp.</p>
                </div>
              </div>
            )}

            {selectedMethod === "GoPay" && (
              <div className="space-y-3">
                <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 tracking-wider block">Transfer Akun GoPay</span>
                <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                  <div>
                    <span className="text-[10px] text-gray-400 block">Nomor GoPay</span>
                    <span className="text-sm font-black text-gray-850 dark:text-white font-mono">{whatsappNumber}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(whatsappNumber, "gopay")}
                    className="p-2 text-xs font-bold text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-900/30 rounded-lg flex items-center gap-1.5"
                  >
                    {copiedText === "gopay" ? <Check className="w-3.5 h-3.5" /> : <Clipboard className="w-3.5 h-3.5" />}
                    <span>{copiedText === "gopay" ? "Tersalin" : "Salin"}</span>
                  </button>
                </div>
                <div className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed space-y-1">
                  <p>• Atas nama: <strong>VIVA BANGLI UTAMA</strong></p>
                  <p>• Buka Gojek &gt; Pilih Bayar &gt; Kirim ke nomor di atas &gt; lampirkan resi transaksi di obrolan WA.</p>
                </div>
              </div>
            )}

            {selectedMethod === "Transfer Bank" && (
              <div className="space-y-4">
                <span className="text-[10px] uppercase font-bold text-amber-600 dark:text-amber-400 tracking-wider block">Daftar Rekening Bank Resmi</span>
                
                {/* Bank BCA */}
                <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                  <div>
                    <span className="text-[10px] font-bold text-blue-600 block">BANK BCA</span>
                    <span className="text-sm font-bold text-gray-850 dark:text-white font-mono">0581442199</span>
                    <span className="text-[10px] text-gray-400 block">A.N. SABILLIMAULANA VIVA</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyToClipboard("0581442199", "bca")}
                    className="p-2 text-xs font-bold text-gray-600 bg-gray-100 rounded-lg flex items-center gap-1"
                  >
                    {copiedText === "bca" ? <Check className="w-3.5 h-3.5" /> : <Clipboard className="w-3.5 h-3.5" />}
                    <span>{copiedText === "bca" ? "Tersalin" : "Salin"}</span>
                  </button>
                </div>

                {/* Bank MANDIRI */}
                <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                  <div>
                    <span className="text-[10px] font-bold text-yellow-600 block">BANK MANDIRI</span>
                    <span className="text-sm font-bold text-gray-850 dark:text-white font-mono">169002241904</span>
                    <span className="text-[10px] text-gray-400 block">A.N. CV VIVA BANGLI INDO</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyToClipboard("169002241904", "mandiri")}
                    className="p-2 text-xs font-bold text-gray-600 bg-gray-100 rounded-lg flex items-center gap-1"
                  >
                    {copiedText === "mandiri" ? <Check className="w-3.5 h-3.5" /> : <Clipboard className="w-3.5 h-3.5" />}
                    <span>{copiedText === "mandiri" ? "Tersalin" : "Salin"}</span>
                  </button>
                </div>
              </div>
            )}

            {selectedMethod === "COD" && (
              <div className="space-y-2">
                <span className="text-[10px] uppercase font-bold text-red-500 tracking-wider block">Cash on Delivery (COD)</span>
                <p className="text-xs text-gray-800 dark:text-gray-300 leading-relaxed font-semibold">
                  Anda akan menyelesaikan pembayaran secara tunai di lokasi.
                </p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed">
                  Bayar langsung dalam bentuk tunai kepada kurir ojek / driver kami yang bertugas saat pesanan kuliner atau armada ojek tiba menjemput Anda. Harap siapkan uang pas jika memungkinkan.
                </p>
              </div>
            )}
          </div>

          {/* Checkout Action CTA */}
          <button
            type="button"
            onClick={handleConfirm}
            className="w-full py-4 bg-amber-500 hover:bg-amber-600 text-gray-900 font-extrabold rounded-2xl flex items-center justify-center gap-2.5 shadow-lg shadow-amber-500/15 cursor-pointer text-sm tracking-wide transition-all border-b-2 border-amber-700 hover:scale-101"
          >
            <Send className="w-4 h-4" />
            <span>BAYAR & KONFIRMASI (WHATSAPP)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
