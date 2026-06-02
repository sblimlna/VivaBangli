import React, { useState, useEffect } from "react";
import { MessageCircle, ArrowUp, Loader2, Sparkles, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Types
import { AppDatabase } from "./types";

// Formatting
import { sanitizeWhatsApp } from "./lib/formatter";

// Components
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Hero from "./components/Hero";
import WisataSection from "./components/WisataSection";
import KulinerSection from "./components/KulinerSection";
import AntarJemputSection from "./components/AntarJemputSection";
import RiwayatSection from "./components/RiwayatSection";
import GameSection from "./components/GameSection";
import GaleriSection from "./components/GaleriSection";
import AboutSection from "./components/AboutSection";
import ContactSection from "./components/ContactSection";
import AdminSection from "./components/AdminSection";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("beranda");
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [showBackToTop, setShowBackToTop] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorStatus, setErrorStatus] = useState<string>("");
  const [currentUser, setCurrentUser] = useState<string | null>(() => localStorage.getItem("vivabangli_user") || null);

  // Central Database State
  const [database, setDatabase] = useState<AppDatabase>({
    admin: { username: "admin", id: "1" },
    settings: { whatsapp_number: "628123456789" },
    wisata: [],
    kuliner: [],
    kendaraan: [],
    galeri: [],
    testimoni: []
  });

  // Fetch Full Database from Server API
  const fetchDatabase = async () => {
    try {
      const response = await fetch("/api/db");
      if (response.ok) {
        const data = await response.json();
        // Since we filtered credentials on server, merge placeholder admin credentials safely
        setDatabase({
          admin: { username: "admin", id: "1" },
          settings: data.settings || { whatsapp_number: "628123456789" },
          wisata: data.wisata || [],
          kuliner: data.kuliner || [],
          kendaraan: data.kendaraan || [],
          galeri: data.galeri || [],
          testimoni: data.testimoni || []
        });
      } else {
        setErrorStatus("Gagal memuat basis data dari server.");
      }
    } catch (e) {
      setErrorStatus("Kesalahan koneksi ke Express API.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDatabase();
  }, []);

  // Theme Toggler Effect (Adds/Removes 'dark' class on HTML root element)
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [isDarkMode]);

  // Back to Top Scroll Event Listener
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 400) {
        setShowBackToTop(true);
      } else {
        setShowBackToTop(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const currentWhatsapp = database.settings.whatsapp_number;

  // Custom counts for Hero stat sheets
  const stats = {
    totalDestinasi: database.wisata.length,
    totalPelanggan: 1250, // default placeholder starter
    totalMitra: database.kuliner.length + database.kendaraan.length,
    totalTestimoni: database.testimoni.length
  };

  // Rendering Loader screen
  if (isLoading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-950 text-gray-800 dark:text-gray-250">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto" />
          <h2 className="text-xl font-bold font-display tracking-tight text-blue-600">VivaBangli</h2>
          <p className="text-xs text-gray-400 animate-pulse font-medium">Memuat pesona Bangka Belitung...</p>
        </div>
      </div>
    );
  }

  // Render error screen (rare, but good for defensive design)
  if (errorStatus) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-950 p-4 text-center">
        <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl max-w-sm border border-gray-100 dark:border-gray-700 shadow-xl space-y-4">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
          <h3 className="text-lg font-black text-gray-900 dark:text-white font-display">Gagal Menghubungkan Host</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{errorStatus}</p>
          <button 
            onClick={() => { setIsLoading(true); fetchDatabase(); }} 
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold"
          >
            Coba Segarkan Halaman
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen font-sans antialiased text-gray-800 dark:text-gray-200 dark:bg-gray-950 bg-gray-50 flex flex-col justify-between`}>
      {/* 1. Header Navigation */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isDarkMode={isDarkMode} 
        setIsDarkMode={setIsDarkMode} 
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
      />

      {/* 2. Main Workspace Layout with Page transitions */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
          >
            {activeTab === "beranda" && (
              <Hero 
                setActiveTab={setActiveTab} 
                testimoniList={database.testimoni} 
                onRefreshData={fetchDatabase}
              />
            )}
            {activeTab === "wisata" && (
              <WisataSection 
                wisataItems={database.wisata} 
                whatsappNumber={currentWhatsapp} 
              />
            )}
            {activeTab === "kuliner" && (
              <KulinerSection 
                kulinerItems={database.kuliner} 
                whatsappNumber={currentWhatsapp} 
              />
            )}
            {activeTab === "transport" && (
              <AntarJemputSection 
                kendaraanItems={database.kendaraan} 
                whatsappNumber={currentWhatsapp} 
              />
            )}
            {activeTab === "riwayat" && (
              <RiwayatSection 
                whatsappNumber={currentWhatsapp} 
              />
            )}
            {activeTab === "game" && (
              <GameSection />
            )}
            {activeTab === "galeri" && (
              <GaleriSection 
                galeriItems={database.galeri} 
                onRefreshData={fetchDatabase}
                currentUser={currentUser}
              />
            )}
            {activeTab === "tentang" && (
              <AboutSection />
            )}
            {activeTab === "kontak" && (
              <ContactSection 
                whatsappNumber={currentWhatsapp} 
              />
            )}
            {activeTab === "admin" && (
              <AdminSection 
                db={database} 
                whatsappNumber={currentWhatsapp}
                onRefreshData={fetchDatabase} 
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* 3. Footer Area */}
      <Footer 
        setActiveTab={setActiveTab} 
        whatsappNumber={currentWhatsapp} 
      />

      {/* --- FLOATING ACCENTS/WIDGETS --- */}

      {/* WhatsApp Floating Button Contact */}
      <a
        id="floating-wa-btn"
        href={`https://wa.me/${sanitizeWhatsApp(currentWhatsapp)}?text=Halo%20Admin%20VivaBangli%2C%20saya%20tertarik%20bertanya%20mengenai%20layanan%20wisata%2Fkuliner.`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-40 p-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full shadow-2xl flex items-center justify-center transition-all transform hover:scale-105 group"
        title="Chat Admin VivaBangli"
      >
        <MessageCircle className="w-6 h-6 animate-pulse" />
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 ease-out font-bold text-xs pl-0 group-hover:pl-2 whitespace-nowrap">
          Tanya Kami (WhatsApp)
        </span>
      </a>

      {/* Back to Top button */}
      {showBackToTop && (
        <button
          id="back-to-top-btn"
          onClick={handleScrollToTop}
          className="fixed bottom-24 right-7 z-40 p-3 bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 rounded-full shadow-lg hover:shadow-xl border border-gray-150/40 dark:border-gray-750 flex items-center justify-center transition-all transform hover:scale-110 cursor-pointer"
          title="Scroll Ke Atas"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}
