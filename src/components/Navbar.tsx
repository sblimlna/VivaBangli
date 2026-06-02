import React, { useState } from "react";
import { 
  Menu, 
  X, 
  Sun, 
  Moon, 
  Compass, 
  Utensils, 
  Car, 
  Image, 
  Info, 
  Phone, 
  User, 
  Home,
  History,
  Gamepad2
} from "lucide-react";

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isDarkMode: boolean;
  setIsDarkMode: (mode: boolean) => void;
  currentUser?: string | null;
  setCurrentUser?: (user: string | null) => void;
}

export default function Navbar({ 
  activeTab, 
  setActiveTab, 
  isDarkMode, 
  setIsDarkMode
}: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { id: "beranda", name: "Beranda", icon: Home },
    { id: "wisata", name: "Paket Wisata", icon: Compass },
    { id: "kuliner", name: "Makanan & Minuman", icon: Utensils },
    { id: "transport", name: "Antar Jemput", icon: Car },
    { id: "riwayat", name: "Riwayat", icon: History },
    { id: "game", name: "Game", icon: Gamepad2 },
    { id: "galeri", name: "Galeri", icon: Image },
    { id: "tentang", name: "Tentang Kami", icon: Info },
    { id: "kontak", name: "Kontak", icon: Phone },
  ];

  const handleTabClick = (id: string) => {
    setActiveTab(id);
    setIsOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 transition-colors duration-300 glass-panel border-b border-gray-200/50 dark:border-gray-800/50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand ID */}
          <div className="flex items-center cursor-pointer" onClick={() => handleTabClick("beranda")}>
            <div className="flex items-center">
              <span className="text-2xl font-extrabold tracking-tight font-display text-blue-600 dark:text-blue-400">
                Viva<span className="text-amber-500">Bangli</span>
              </span>
            </div>
          </div>

          {/* Desktop Nav Items */}
          <div className="hidden md:flex items-center space-x-1 lg:space-x-3">
            {menuItems.map((item) => {
              const IconComp = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-${item.id}`}
                  onClick={() => handleTabClick(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive 
                      ? "bg-blue-600 text-white shadow-sm" 
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
                  }`}
                >
                  <IconComp className="w-4 h-4" />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>

          {/* Right utility buttons: Theme & Admin Panel */}
          <div className="hidden md:flex items-center space-x-2 relative">
            <button
              id="theme-toggle-desktop"
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 transition-colors"
              title={isDarkMode ? "Aktifkan Mode Terang" : "Aktifkan Mode Gelap"}
            >
              {isDarkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-gray-600" />}
            </button>

            <button
              id="admin-btn-desktop"
              onClick={() => handleTabClick("admin")}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                activeTab === "admin"
                  ? "bg-amber-500 border-amber-600 text-white"
                  : "border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
            >
              <User className="w-4 h-4" />
              <span>Admin</span>
            </button>
          </div>

          {/* Mobile responsive toggle */}
          <div className="flex md:hidden items-center space-x-1">
            <button
              id="theme-toggle-mobile"
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-1.5 rounded-lg text-gray-500 dark:text-gray-400"
            >
              {isDarkMode ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5" />}
            </button>
            <button
              id="mobile-menu-btn"
              onClick={() => setIsOpen(!isOpen)}
              className="p-1.5 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="md:hidden border-t border-gray-100 dark:border-gray-800 dark:bg-gray-950 bg-white shadow-lg animate-fadeIn">
          <div className="px-2 pt-2 pb-4 space-y-1">
            {menuItems.map((item) => {
              const IconComp = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-mob-${item.id}`}
                  onClick={() => handleTabClick(item.id)}
                  className={`flex items-center gap-3 w-full px-4 py-2 rounded-lg text-left text-sm font-medium transition-all ${
                    isActive 
                      ? "bg-blue-600 text-white" 
                      : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                  }`}
                >
                  <IconComp className="w-5 h-5" />
                  <span>{item.name}</span>
                </button>
              );
            })}

            {/* Mobile Admin Link */}
            <div className="pt-2 border-t border-gray-100 dark:border-gray-800 space-y-1">
              <button
                id="nav-mob-admin"
                onClick={() => handleTabClick("admin")}
                className={`flex items-center gap-3 w-full px-4 py-2 rounded-lg text-left text-sm font-medium transition-all ${
                  activeTab === "admin"
                    ? "bg-amber-500 text-white"
                    : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <User className="w-5 h-5" />
                <span>Dashboard Admin</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
