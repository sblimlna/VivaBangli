import React from "react";
import { MapPin, Mail, MessageSquare, Globe, ArrowRight, Compass, Utensils, Car, Image, Info, Instagram, Facebook } from "lucide-react";

interface FooterProps {
  setActiveTab: (tab: string) => void;
  whatsappNumber: string;
}

export default function Footer({ setActiveTab, whatsappNumber }: FooterProps) {
  const currentYear = new Date().getFullYear();

  const handleLinkClick = (tab: string) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer id="main-footer" className="bg-gray-900 text-gray-300 pt-16 pb-8 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Brand Column */}
          <div className="md:col-span-1 space-y-4">
            <h3 className="text-2xl font-black tracking-tight font-display text-white">
              Viva<span className="text-amber-400">Bangli</span>
            </h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Platform pariwisata satu pintu terintegrasi untuk menjelajahi keindahan Bangka Belitung. Temukan destinasi hits, makanan & minuman lezat & layanan antar jemput handal dalam genggaman Anda.
            </p>
            <div className="space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider block">Owner: Sabilli Maulana</span>
              <div className="flex space-x-2">
                <a href="https://www.instagram.com/sblimlna?igsh=MWlsZzh5bG1vZTZ0" target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-lg bg-gray-800 text-white flex items-center justify-center hover:bg-gradient-to-tr hover:from-yellow-500 hover:to-pink-600 hover:scale-105 transition-all" title="Instagram Owner Sabilli Maulana">
                  <Instagram className="w-4 h-4" />
                </a>
                <a href="https://www.facebook.com/share/1Fr9ragSEN/" target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-lg bg-gray-800 text-white flex items-center justify-center hover:bg-blue-600 hover:scale-105 transition-all" title="Facebook Owner Sabilli Maulana">
                  <Facebook className="w-4 h-4" />
                </a>
                <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-lg bg-gray-800 text-white flex items-center justify-center hover:bg-emerald-600 hover:scale-105 transition-all" title="WhatsApp Owner Sabilli Maulana">
                  <MessageSquare className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-bold text-base mb-4 font-display">Tautan Cepat</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <button onClick={() => handleLinkClick("beranda")} className="hover:text-amber-400 flex items-center gap-1 transition-colors">
                  <ArrowRight className="w-3.5 h-3.5 text-blue-500" /> Beranda
                </button>
              </li>
              <li>
                <button onClick={() => handleLinkClick("wisata")} className="hover:text-amber-400 flex items-center gap-1 transition-colors">
                  <Compass className="w-3.5 h-3.5 text-blue-500" /> Paket Wisata
                </button>
              </li>
              <li>
                <button onClick={() => handleLinkClick("kuliner")} className="hover:text-amber-400 flex items-center gap-1 transition-colors">
                  <Utensils className="w-3.5 h-3.5 text-blue-500" /> Makanan & Minuman
                </button>
              </li>
              <li>
                <button onClick={() => handleLinkClick("transport")} className="hover:text-amber-400 flex items-center gap-1 transition-colors">
                  <Car className="w-3.5 h-3.5 text-blue-500" /> Antar Jemput
                </button>
              </li>
            </ul>
          </div>

          {/* Business Areas */}
          <div>
            <h4 className="text-white font-bold text-base mb-4 font-display">Layanan Kami</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <button onClick={() => handleLinkClick("wisata")} className="hover:text-amber-400 flex items-center gap-1 transition-colors">
                  Pemesanan Paket Wisata Keluarga
                </button>
              </li>
              <li>
                <button onClick={() => handleLinkClick("kuliner")} className="hover:text-amber-400 flex items-center gap-1 transition-colors">
                  Pemesanan Makanan & Minuman Bebas
                </button>
              </li>
              <li>
                <button onClick={() => handleLinkClick("transport")} className="hover:text-amber-400 flex items-center gap-1 transition-colors">
                  Layanan Antar Jemput (Ojek/Shuttle)
                </button>
              </li>
              <li>
                <button onClick={() => handleLinkClick("galeri")} className="hover:text-amber-400 flex items-center gap-1 transition-colors">
                  Koleksi Galeri Keindahan Bangka
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Address */}
          <div>
            <h4 className="text-white font-bold text-base mb-4 font-display">Kontak Kami</h4>
            <ul className="space-y-3.5 text-sm text-gray-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>Jl. Linkungan Sinar Baru, Suhngailiat, Bangka Belitung, Indonesia</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-amber-400" />
                <a href="mailto:info@vivabangli.com" className="hover:text-white transition-colors">sabillimaulana190405@gmail.com</a>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageSquare className="w-4 h-4 text-amber-400" />
                <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                  +{whatsappNumber}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500">
          <p>© {currentYear} VivaBangli. Hak Cipta Dilindungi. Jalani petualangan indah ke seantero Bangka bersama kami.</p>
          <div className="flex space-x-4 mt-4 sm:mt-0">
            <span className="hover:text-gray-400 cursor-pointer">Syarat & Ketentuan</span>
            <span className="hover:text-gray-400 cursor-pointer">Kebijakan Privasi</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
