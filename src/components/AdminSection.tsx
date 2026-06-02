import React, { useState, useEffect } from "react";
import { 
  Lock, 
  Settings as SettingIcon, 
  Map, 
  Utensils, 
  Car, 
  Image as ImageIcon, 
  MessageSquare, 
  Plus, 
  Trash2, 
  Edit3, 
  TrendingUp, 
  LogOut, 
  Sliders, 
  PhoneCall, 
  Upload, 
  X, 
  Save,
  CheckCircle,
  Hash
} from "lucide-react";
import { formatRupiah } from "../lib/formatter";
import { AppDatabase, Wisata, Kuliner, Kendaraan, Galeri, Testimoni } from "../types";

interface AdminSectionProps {
  db: AppDatabase;
  onRefreshData: () => void;
  whatsappNumber: string;
}

export default function AdminSection({ db, onRefreshData, whatsappNumber }: AdminSectionProps) {
  // Login State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  // Sub Tab Navigation inside Dashboard
  const [adminActiveSubTab, setAdminActiveSubTab] = useState<"ringkasan" | "wisata" | "kuliner" | "kendaraan" | "galeri" | "testimoni">("ringkasan");

  // Config Settings States
  const [waInput, setWaInput] = useState(whatsappNumber);
  const [waSaveStatus, setWaSaveStatus] = useState("");

  // Form states (Multi-purpose Add/Edit forms)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showFormModal, setShowFormModal] = useState(false);

  // Wisata Form
  const [wisataForm, setWisataForm] = useState({
    nama_wisata: "",
    harga: 0,
    deskripsi: "",
    fasilitas: "",
    maps_link: "",
    foto: ""
  });

  // Kuliner Form
  const [kulinerForm, setKulinerForm] = useState({
    nama_makanan: "",
    harga: 0,
    kategori: "Makanan Berat",
    deskripsi: "",
    foto: ""
  });

  // Kendaraan Form
  const [kendaraanForm, setKendaraanForm] = useState({
    nama_kendaraan: "",
    tarif: 0,
    deskripsi: "",
    foto: ""
  });

  // Galeri Form
  const [galeriForm, setGaleriForm] = useState({
    foto: "",
    kategori: "Wisata"
  });

  // Testimoni Form
  const [testimoniForm, setTestimoniForm] = useState({
    nama: "",
    ulasan: "",
    rating: 5
  });

  // Check login token from localStorage on mount
  useEffect(() => {
    const savedToken = localStorage.getItem("vivabangli_admin_token");
    if (savedToken === "vivabangli-admin-token") {
      setIsLoggedIn(true);
    }
  }, []);

  // Update WA input in sync with props
  useEffect(() => {
    setWaInput(whatsappNumber);
  }, [whatsappNumber]);

  // Handle Login submission
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (res.ok && data.token) {
        localStorage.setItem("vivabangli_admin_token", data.token);
        setIsLoggedIn(true);
        onRefreshData();
      } else {
        setAuthError(data.error || "Gagal masuk.");
      }
    } catch {
      setAuthError("Kesalahan jaringan server.");
    }
  };

  // Handle Logout
  const handleLogout = () => {
    localStorage.removeItem("vivabangli_admin_token");
    setIsLoggedIn(false);
    setUsername("");
    setPassword("");
  };

  // Handle Save WhatsApp Settings
  const handleSaveWASetting = async () => {
    setWaSaveStatus("Menyimpan...");
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer vivabangli-admin-token"
        },
        body: JSON.stringify({ whatsapp_number: waInput })
      });
      if (res.ok) {
        setWaSaveStatus("Berhasil disimpan!");
        onRefreshData();
        setTimeout(() => setWaSaveStatus(""), 3000);
      } else {
        setWaSaveStatus("Gagal menyimpan.");
      }
    } catch {
      setWaSaveStatus("Error koneksi.");
    }
  };

  // Utility to read uploaded file to Base64 String representation
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, callback: (base64: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Quick validation
    if (file.size > 2 * 1024 * 1024) {
      alert("Ukuran gambar max 2MB!");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        callback(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // --- CRUD API ACTIONS ---

  const handleCreateOrUpdate = async (module: string, bodyData: any) => {
    const isEdit = !!editingId;
    const url = isEdit ? `/api/${module}/${editingId}` : `/api/${module}`;
    const method = isEdit ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer vivabangli-admin-token"
        },
        body: JSON.stringify(bodyData)
      });
      if (res.ok) {
        setShowFormModal(false);
        setEditingId(null);
        onRefreshData();
      } else {
        const err = await res.json();
        alert(`Error: ${err.error || "Operasi gagal"}`);
      }
    } catch {
      alert("Kesalahan jaringan server.");
    }
  };

  const handleDeleteItem = async (module: string, id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus item ini?")) return;
    try {
      const res = await fetch(`/api/${module}/${id}`, {
        method: "DELETE",
        headers: {
          "Authorization": "Bearer vivabangli-admin-token"
        }
      });
      if (res.ok) {
        onRefreshData();
      } else {
        alert("Gagal menghapus.");
      }
    } catch {
      alert("Kesalahan jaringan.");
    }
  };

  // Open forms for editing or adding
  const handleOpenForm = (tabType: string, itemToEdit?: any) => {
    setEditingId(itemToEdit ? itemToEdit.id : null);
    
    if (tabType === "wisata") {
      setWisataForm(itemToEdit ? { ...itemToEdit } : {
        nama_wisata: "",
        harga: 100000,
        deskripsi: "",
        fasilitas: "Gazebo, Spot Foto",
        maps_link: "https://maps.google.com/?q=",
        foto: ""
      });
    } else if (tabType === "kuliner") {
      setKulinerForm(itemToEdit ? { ...itemToEdit } : {
        nama_makanan: "",
        harga: 15000,
        kategori: "Makanan Berat",
        deskripsi: "",
        foto: ""
      });
    } else if (tabType === "kendaraan") {
      setKendaraanForm(itemToEdit ? { ...itemToEdit } : {
        nama_kendaraan: "",
        tarif: 350000,
        deskripsi: "",
        foto: ""
      });
    } else if (tabType === "galeri") {
      setGaleriForm(itemToEdit ? { ...itemToEdit } : {
        foto: "",
        kategori: "Wisata"
      });
    } else if (tabType === "testimoni") {
      setTestimoniForm(itemToEdit ? { ...itemToEdit } : {
        nama: "",
        ulasan: "",
        rating: 5
      });
    }

    setShowFormModal(true);
  };

  // Rendering Functions
  if (!isLoggedIn) {
    return (
      <div id="admin-login-layout" className="py-24 bg-gray-50 dark:bg-gray-950 flex items-center justify-center min-h-screen">
        <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl max-w-sm w-full shadow-2xl border border-gray-150/40 dark:border-gray-750">
          <div className="text-center mb-8">
            <div className="w-12 h-12 bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Lock className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-black font-display text-gray-900 dark:text-white">Admin Login</h2>
            <p className="text-gray-400 text-xs mt-1">Gunakan akses administrator VivaBangli</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400 block mb-1">Username</label>
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                required
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 dark:text-white rounded-xl text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400 block mb-1">Password</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 dark:text-white rounded-xl text-sm focus:outline-none"
              />
            </div>

            {authError && (
              <p className="text-xs text-red-500 bg-red-500/10 p-2.5 rounded-lg text-center font-semibold">
                {authError}
              </p>
            )}

            <button 
              type="submit"
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition-colors cursor-pointer mt-2"
            >
              Masuk Dashboard
            </button>
          </form>

          {/* Prompt friendly reminder helper */}
          <div className="mt-6 border-t border-gray-100 dark:border-gray-700/60 pt-4 text-center">
            <span className="text-[10px] text-gray-400">Default: username: <b>admin</b> / password: <b>admin</b></span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="admin-dashboard-page" className="py-24 bg-gray-50 dark:bg-gray-950 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Dashboard Top Row Header with actions */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-6 mb-8 gap-4">
          <div>
            <span className="text-[10px] uppercase font-extrabold tracking-widest text-blue-600 dark:text-blue-400">VivaBangli Admin Workspace</span>
            <h1 className="text-3xl font-black text-gray-900 dark:text-white font-display">Dashboard Kelola</h1>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/30 dark:text-red-300 dark:hover:bg-red-950/50 rounded-xl text-sm font-semibold border border-red-200/45 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar Sesi</span>
          </button>
        </div>

        {/* Inner Tabs navigation bar */}
        <div className="flex flex-wrap items-center gap-1.5 mb-8 border-b border-gray-200 dark:border-gray-800 pb-2">
          <button 
            id="subtab-ringkasan"
            onClick={() => setAdminActiveSubTab("ringkasan")}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${adminActiveSubTab === "ringkasan" ? "bg-blue-600 text-white shadow-sm" : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"}`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Ringkasan & WA</span>
          </button>
          
          <button 
            id="subtab-wisata"
            onClick={() => setAdminActiveSubTab("wisata")}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${adminActiveSubTab === "wisata" ? "bg-blue-600 text-white shadow-sm" : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"}`}
          >
            <Map className="w-3.5 h-3.5" />
            <span>Kelola Wisata</span>
          </button>

          <button 
            id="subtab-kuliner"
            onClick={() => setAdminActiveSubTab("kuliner")}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${adminActiveSubTab === "kuliner" ? "bg-blue-600 text-white shadow-sm" : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"}`}
          >
            <Utensils className="w-3.5 h-3.5" />
            <span>Kelola Kuliner</span>
          </button>

          <button 
            id="subtab-kendaraan"
            onClick={() => setAdminActiveSubTab("kendaraan")}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${adminActiveSubTab === "kendaraan" ? "bg-blue-600 text-white shadow-sm" : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"}`}
          >
            <Car className="w-3.5 h-3.5" />
            <span>Antar Jemput</span>
          </button>

          <button 
            id="subtab-galeri"
            onClick={() => setAdminActiveSubTab("galeri")}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${adminActiveSubTab === "galeri" ? "bg-blue-600 text-white shadow-sm" : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"}`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Kelola Galeri</span>
          </button>

          <button 
            id="subtab-testimoni"
            onClick={() => setAdminActiveSubTab("testimoni")}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${adminActiveSubTab === "testimoni" ? "bg-blue-600 text-white shadow-sm" : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"}`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Kelola Testimoni</span>
          </button>
        </div>

        {/* DYNAMIC SUBTAB WORKSPACE */}

        {/* 1. TAB RINGKASAN */}
        {adminActiveSubTab === "ringkasan" && (
          <div className="space-y-8 animate-fadeIn">
            {/* Quick Summary Numbers */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <span className="text-[10px] text-gray-400 font-extrabold uppercase">Total Wisata</span>
                <p className="text-2xl font-black text-gray-900 dark:text-white mt-1">{db.wisata.length}</p>
              </div>

              <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <span className="text-[10px] text-gray-400 font-extrabold uppercase">Menu Kuliner</span>
                <p className="text-2xl font-black text-gray-900 dark:text-white mt-1">{db.kuliner.length}</p>
              </div>

              <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <span className="text-[10px] text-gray-400 font-extrabold uppercase">Antar Jemput</span>
                <p className="text-2xl font-black text-gray-900 dark:text-white mt-1">{db.kendaraan.length}</p>
              </div>

              <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <span className="text-[10px] text-gray-400 font-extrabold uppercase">Foto Galeri</span>
                <p className="text-2xl font-black text-gray-900 dark:text-white mt-1">{db.galeri.length}</p>
              </div>

              <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm col-span-2 md:col-span-1">
                <span className="text-[10px] text-gray-400 font-extrabold uppercase">Testimoni</span>
                <p className="text-2xl font-black text-gray-900 dark:text-white mt-1">{db.testimoni.length}</p>
              </div>
            </div>

            {/* Config WhatsApp Panel */}
            <div className="bg-white dark:bg-gray-800 p-6 sm:p-8 rounded-3xl border border-gray-150/40 dark:border-gray-750 shadow-md">
              <div className="flex gap-4 items-start mb-6">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <PhoneCall className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-lg text-gray-900 dark:text-white font-display">Pengaturan Nomor WhatsApp Penerima</h3>
                  <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                    Ubah nomor WhatsApp admin di sini. Semua klik tombol booking di web akan otomatis merujuk ke nomor yang tersimpan di database ini.
                  </p>
                </div>
              </div>

              <div className="max-w-md flex flex-col sm:flex-row items-center gap-3">
                <div className="w-full">
                  <label className="text-[9px] uppercase font-bold text-gray-400 blog mb-1.5 block">Nomor WhatsApp (Menggunakan kode negara, tanpa '+' / '0')</label>
                  <input 
                    type="text" 
                    value={waInput}
                    onChange={(e) => setWaInput(e.target.value)}
                    placeholder="628123456789"
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 dark:text-white rounded-xl text-sm"
                  />
                </div>
                <button
                  id="save-whatsapp-setting"
                  onClick={handleSaveWASetting}
                  className="w-full sm:w-auto px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs uppercase flex items-center justify-center gap-1.5 shrink-0 self-end cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan Pengaturan</span>
                </button>
              </div>

              {waSaveStatus && (
                <p className="text-xs text-emerald-600 font-bold bg-emerald-500/15 max-w-max px-3.5 py-1.5 rounded-lg mt-4 animate-scaleIn">
                  {waSaveStatus}
                </p>
              )}
            </div>
          </div>
        )}

        {/* 2. TAB KELOLA WISATA */}
        {adminActiveSubTab === "wisata" && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-lg text-gray-900 dark:text-white font-display">Kelola Paket Wisata</h3>
              <button 
                id="add-wisata-btn"
                onClick={() => handleOpenForm("wisata")}
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-sm shadow-blue-500/10"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Wisata</span>
              </button>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-100 dark:border-gray-700 text-[10px] font-bold uppercase text-gray-400">
                      <th className="p-4 w-28">Foto</th>
                      <th className="p-4">Nama Wisata</th>
                      <th className="p-4">Harga Paket</th>
                      <th className="p-4">Fasilitas</th>
                      <th className="p-4 text-center w-28">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-150/40 dark:divide-gray-700/60 text-sm">
                    {db.wisata.map((w) => (
                      <tr key={w.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-850/50">
                        <td className="p-4">
                          <img 
                            referrerPolicy="no-referrer"
                            src={w.foto} 
                            alt={w.nama_wisata} 
                            className="w-16 h-12 object-cover rounded-lg border border-gray-100 dark:border-gray-700"
                          />
                        </td>
                        <td className="p-4 font-bold text-gray-900 dark:text-white">{w.nama_wisata}</td>
                        <td className="p-4 font-black text-blue-600 dark:text-blue-400">{formatRupiah(w.harga)}</td>
                        <td className="p-4 text-xs text-gray-500 max-w-xs truncate">{w.fasilitas}</td>
                        <td className="p-4">
                          <div className="flex items-center justify-center gap-2">
                            <button 
                              onClick={() => handleOpenForm("wisata", w)}
                              className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50 rounded-lg cursor-pointer"
                              title="Edit item"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteItem("wisata", w.id)}
                              className="p-1.5 bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/30 dark:text-red-400 dark:hover:bg-red-950/50 rounded-lg cursor-pointer"
                              title="Hapus"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 3. TAB KELOLA KULINER */}
        {adminActiveSubTab === "kuliner" && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-lg text-gray-900 dark:text-white font-display">Kelola Menu Kuliner</h3>
              <button 
                id="add-kuliner-btn"
                onClick={() => handleOpenForm("kuliner")}
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Makanan</span>
              </button>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-100 dark:border-gray-700 text-[10px] font-bold uppercase text-gray-400">
                      <th className="p-4 w-28">Foto</th>
                      <th className="p-4">Nama Makanan</th>
                      <th className="p-4">Harga</th>
                      <th className="p-4">Kategori</th>
                      <th className="p-4 text-center w-28">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-150/40 dark:divide-gray-700/60 text-sm">
                    {db.kuliner.map((k) => (
                      <tr key={k.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-850/50">
                        <td className="p-4">
                          <img 
                            referrerPolicy="no-referrer"
                            src={k.foto} 
                            alt={k.nama_makanan} 
                            className="w-16 h-12 object-cover rounded-lg border border-gray-100 dark:border-gray-700"
                          />
                        </td>
                        <td className="p-4 font-bold text-gray-900 dark:text-white">{k.nama_makanan}</td>
                        <td className="p-4 font-black text-blue-600 dark:text-blue-400">{formatRupiah(k.harga)}</td>
                        <td className="p-4 text-xs font-bold text-gray-500">{k.kategori}</td>
                        <td className="p-4">
                          <div className="flex items-center justify-center gap-2">
                            <button 
                              onClick={() => handleOpenForm("kuliner", k)}
                              className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50 rounded-lg cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteItem("kuliner", k.id)}
                              className="p-1.5 bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/30 dark:text-red-400 dark:hover:bg-red-950/50 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 4. TAB KELOLA KENDARAAN */}
        {adminActiveSubTab === "kendaraan" && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-lg text-gray-900 dark:text-white font-display">Kelola Armada Kendaraan</h3>
              <button 
                id="add-kendaraan-btn"
                onClick={() => handleOpenForm("kendaraan")}
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Kendaraan</span>
              </button>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-100 dark:border-gray-700 text-[10px] font-bold uppercase text-gray-400">
                      <th className="p-4 w-28">Mobil</th>
                      <th className="p-4">Nama Armada</th>
                      <th className="p-4">Tarif Sewa</th>
                      <th className="p-4">Deskripsi</th>
                      <th className="p-4 text-center w-28">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-150/40 dark:divide-gray-700/60 text-sm">
                    {db.kendaraan.map((v) => (
                      <tr key={v.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-850/50">
                        <td className="p-4">
                          <img 
                            referrerPolicy="no-referrer"
                            src={v.foto} 
                            alt={v.nama_kendaraan} 
                            className="w-16 h-12 object-cover rounded-lg border"
                          />
                        </td>
                        <td className="p-4 font-bold text-gray-900 dark:text-white">{v.nama_kendaraan}</td>
                        <td className="p-4 font-black text-blue-600 dark:text-blue-400">{formatRupiah(v.tarif)}</td>
                        <td className="p-4 text-xs text-gray-400 max-w-xs truncate">{v.deskripsi}</td>
                        <td className="p-4">
                          <div className="flex items-center justify-center gap-2">
                            <button 
                              onClick={() => handleOpenForm("kendaraan", v)}
                              className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50 rounded-lg cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteItem("kendaraan", v.id)}
                              className="p-1.5 bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/30 dark:text-red-400 dark:hover:bg-red-950/50 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 5. TAB KELOLA GALERI */}
        {adminActiveSubTab === "galeri" && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-lg text-gray-900 dark:text-white font-display">Kelola Galeri Foto</h3>
              <button 
                id="add-galeri-btn"
                onClick={() => handleOpenForm("galeri")}
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Upload Foto Galeri</span>
              </button>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-100 dark:border-gray-700 text-[10px] font-bold uppercase text-gray-400">
                      <th className="p-4 w-28">Preview</th>
                      <th className="p-4">Kategori Galeri</th>
                      <th className="p-4">URL / Base64 Data</th>
                      <th className="p-4 text-center w-28">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-150/40 dark:divide-gray-700/60 text-sm">
                    {db.galeri.map((g) => (
                      <tr key={g.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-850/50">
                        <td className="p-4">
                          <img 
                            referrerPolicy="no-referrer"
                            src={g.foto} 
                            alt="Preview" 
                            className="w-16 h-12 object-cover rounded-lg border border-gray-100 dark:border-gray-700"
                          />
                        </td>
                        <td className="p-4 font-bold text-gray-900 dark:text-white">{g.kategori}</td>
                        <td className="p-4 text-xs font-mono text-gray-400 max-w-md truncate">{g.foto}</td>
                        <td className="p-4">
                          <div className="flex items-center justify-center gap-2">
                            <button 
                              onClick={() => handleOpenForm("galeri", g)}
                              className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50 rounded-lg cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteItem("galeri", g.id)}
                              className="p-1.5 bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/30 dark:text-red-400 dark:hover:bg-red-950/50 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 6. TAB KELOLA TESTIMONI */}
        {adminActiveSubTab === "testimoni" && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-lg text-gray-900 dark:text-white font-display">Kelola Testimoni</h3>
              <button 
                id="add-testimoni-btn"
                onClick={() => handleOpenForm("testimoni")}
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Testimoni</span>
              </button>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-100 dark:border-gray-700 text-[10px] font-bold uppercase text-gray-400">
                      <th className="p-4">Nama Pelanggan</th>
                      <th className="p-4">Ulasan Pengunjung</th>
                      <th className="p-4 w-32">Rating</th>
                      <th className="p-4 text-center w-28">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-150/40 dark:divide-gray-700/60 text-sm">
                    {db.testimoni.map((t) => (
                      <tr key={t.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-850/50">
                        <td className="p-4 font-bold text-gray-900 dark:text-white">{t.nama}</td>
                        <td className="p-4 text-xs text-gray-500 max-w-sm leading-relaxed">{t.ulasan}</td>
                        <td className="p-4">
                          <span className="text-amber-500 font-bold text-sm">{"★".repeat(t.rating)}</span>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center justify-center gap-2">
                            <button 
                              onClick={() => handleOpenForm("testimoni", t)}
                              className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50 rounded-lg cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteItem("testimoni", t.id)}
                              className="p-1.5 bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/30 dark:text-red-400 dark:hover:bg-red-950/50 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* DYNAMIC FORM MODAL WINDOW */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-gray-800 rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-700">
            <div className="bg-blue-600 p-5 text-white flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-amber-300">Editor Database</span>
                <h3 className="font-bold font-display text-base">
                  {editingId ? "Ubah/Edit Item Data" : "Tambah Item Data Baru"}
                </h3>
              </div>
              <button onClick={() => setShowFormModal(false)} className="text-white hover:opacity-80">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 max-h-[75vh] overflow-y-auto">
              {/* WISATA EDITOR */}
              {adminActiveSubTab === "wisata" && (
                <form onSubmit={(e) => { e.preventDefault(); handleCreateOrUpdate("wisata", wisataForm); }} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Nama Wisata</label>
                    <input 
                      type="text" 
                      value={wisataForm.nama_wisata}
                      onChange={(e) => setWisataForm({ ...wisataForm, nama_wisata: e.target.value })}
                      required
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 dark:text-white rounded-xl text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Harga Paket (IDR)</label>
                      <input 
                        type="number" 
                        value={wisataForm.harga}
                        onChange={(e) => setWisataForm({ ...wisataForm, harga: Number(e.target.value) })}
                        required
                        className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 dark:text-white rounded-xl text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Gmap Link</label>
                      <input 
                        type="text" 
                        value={wisataForm.maps_link}
                        onChange={(e) => setWisataForm({ ...wisataForm, maps_link: e.target.value })}
                        placeholder="https://maps.google.com..."
                        className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 dark:text-white rounded-xl text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Deskripsi Ringkas</label>
                    <textarea 
                      value={wisataForm.deskripsi}
                      onChange={(e) => setWisataForm({ ...wisataForm, deskripsi: e.target.value })}
                      rows={3}
                      required
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 dark:text-white rounded-xl text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Fasilitas (Pisahkan dengan koma)</label>
                    <input 
                      type="text" 
                      value={wisataForm.fasilitas}
                      onChange={(e) => setWisataForm({ ...wisataForm, fasilitas: e.target.value })}
                      placeholder="Gazebo, Spot Foto, Area Parkir"
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 dark:text-white rounded-xl text-sm"
                    />
                  </div>

                  {/* Foto Image File Base64 */}
                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Upload Foto / Banner Pantai</label>
                    <div className="flex items-center gap-3">
                      {wisataForm.foto && (
                        <div className="w-14 h-10 rounded border overflow-hidden shrink-0">
                          <img referrerPolicy="no-referrer" src={wisataForm.foto} alt="Preview" className="w-full h-full object-cover" />
                        </div>
                      )}
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, (b64) => setWisataForm({ ...wisataForm, foto: b64 }))}
                        className="text-xs block w-full text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                      />
                    </div>
                    <div className="mt-2">
                      <span className="text-[10px] text-gray-400 block mb-1">Atau tempel URL gambar langsung:</span>
                      <input 
                        type="text" 
                        value={wisataForm.foto}
                        onChange={(e) => setWisataForm({ ...wisataForm, foto: e.target.value })}
                        placeholder="https://images.unsplash.com/..."
                        className="w-full px-3 py-1.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 dark:text-white rounded-lg text-xs"
                      />
                    </div>
                  </div>

                  <div className="pt-4 flex gap-2 text-sm font-semibold">
                    <button type="button" onClick={() => setShowFormModal(false)} className="flex-1 py-3 border border-gray-150 rounded-xl dark:border-gray-700 dark:text-white">Batal</button>
                    <button type="submit" className="flex-1 py-3 bg-blue-600 text-white rounded-xl">Simpan Data</button>
                  </div>
                </form>
              )}

              {/* KULINER EDITOR */}
              {adminActiveSubTab === "kuliner" && (
                <form onSubmit={(e) => { e.preventDefault(); handleCreateOrUpdate("kuliner", kulinerForm); }} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Nama Makanan</label>
                    <input 
                      type="text" 
                      value={kulinerForm.nama_makanan}
                      onChange={(e) => setKulinerForm({ ...kulinerForm, nama_makanan: e.target.value })}
                      required
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 dark:text-white rounded-xl text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Harga (IDR)</label>
                      <input 
                        type="number" 
                        value={kulinerForm.harga}
                        onChange={(e) => setKulinerForm({ ...kulinerForm, harga: Number(e.target.value) })}
                        required
                        className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 dark:text-white rounded-xl text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Kategori</label>
                      <select
                        value={kulinerForm.kategori}
                        onChange={(e) => setKulinerForm({ ...kulinerForm, kategori: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 dark:text-white rounded-xl text-sm"
                      >
                        <option value="Makanan Berat">Makanan Berat</option>
                        <option value="Minuman">Minuman</option>
                        <option value="Seafood">Seafood</option>
                        <option value="Cemilan">Cemilan</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Deskripsi Hidangan</label>
                    <textarea 
                      value={kulinerForm.deskripsi}
                      onChange={(e) => setKulinerForm({ ...kulinerForm, deskripsi: e.target.value })}
                      rows={3}
                      required
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 dark:text-white rounded-xl text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Foto Masakan</label>
                    <div className="flex items-center gap-3">
                      {kulinerForm.foto && (
                        <div className="w-14 h-10 rounded border overflow-hidden shrink-0">
                          <img referrerPolicy="no-referrer" src={kulinerForm.foto} alt="Preview" className="w-full h-full object-cover" />
                        </div>
                      )}
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, (b64) => setKulinerForm({ ...kulinerForm, foto: b64 }))}
                        className="text-xs block w-full text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700"
                      />
                    </div>
                    <div className="mt-2">
                      <span className="text-[10px] text-gray-400 block mb-1">Atau tempel URL gambar:</span>
                      <input 
                        type="text" 
                        value={kulinerForm.foto}
                        onChange={(e) => setKulinerForm({ ...kulinerForm, foto: e.target.value })}
                        placeholder="https://images.unsplash.com/..."
                        className="w-full px-3 py-1.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 dark:text-white rounded-lg text-xs"
                      />
                    </div>
                  </div>

                  <div className="pt-4 flex gap-2 text-sm font-semibold">
                    <button type="button" onClick={() => setShowFormModal(false)} className="flex-1 py-3 border border-gray-150 rounded-xl dark:border-gray-700 dark:text-white">Batal</button>
                    <button type="submit" className="flex-1 py-3 bg-blue-600 text-white rounded-xl">Simpan Data</button>
                  </div>
                </form>
              )}

              {/* KENDARAAN EDITOR */}
              {adminActiveSubTab === "kendaraan" && (
                <form onSubmit={(e) => { e.preventDefault(); handleCreateOrUpdate("kendaraan", kendaraanForm); }} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Nama Armada / Kendaraan</label>
                    <input 
                      type="text" 
                      value={kendaraanForm.nama_kendaraan}
                      onChange={(e) => setKendaraanForm({ ...kendaraanForm, nama_kendaraan: e.target.value })}
                      required
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 dark:text-white rounded-xl text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Tarif Sewa Harian (IDR)</label>
                    <input 
                      type="number" 
                      value={kendaraanForm.tarif}
                      onChange={(e) => setKendaraanForm({ ...kendaraanForm, tarif: Number(e.target.value) })}
                      required
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 dark:text-white rounded-xl text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Deskripsi Fasilitas Mobil (Kapasitas, Sopir, BBM)</label>
                    <textarea 
                      value={kendaraanForm.deskripsi}
                      onChange={(e) => setKendaraanForm({ ...kendaraanForm, deskripsi: e.target.value })}
                      rows={3}
                      required
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 dark:text-white rounded-xl text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Foto Mobil</label>
                    <div className="flex items-center gap-3">
                      {kendaraanForm.foto && (
                        <div className="w-14 h-10 rounded border overflow-hidden shrink-0">
                          <img referrerPolicy="no-referrer" src={kendaraanForm.foto} alt="Preview" className="w-full h-full object-cover" />
                        </div>
                      )}
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, (b64) => setKendaraanForm({ ...kendaraanForm, foto: b64 }))}
                        className="text-xs block w-full text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700"
                      />
                    </div>
                    <div className="mt-2">
                      <span className="text-[10px] text-gray-400 block mb-1">Atau tempel URL gambar:</span>
                      <input 
                        type="text" 
                        value={kendaraanForm.foto}
                        onChange={(e) => setKendaraanForm({ ...kendaraanForm, foto: e.target.value })}
                        placeholder="https://images.unsplash.com/..."
                        className="w-full px-3 py-1.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 dark:text-white rounded-lg text-xs"
                      />
                    </div>
                  </div>

                  <div className="pt-4 flex gap-2 text-sm font-semibold">
                    <button type="button" onClick={() => setShowFormModal(false)} className="flex-1 py-3 border border-gray-150 rounded-xl dark:border-gray-700 dark:text-white">Batal</button>
                    <button type="submit" className="flex-1 py-3 bg-blue-600 text-white rounded-xl">Simpan Data</button>
                  </div>
                </form>
              )}

              {/* GALERI EDITOR */}
              {adminActiveSubTab === "galeri" && (
                <form onSubmit={(e) => { e.preventDefault(); handleCreateOrUpdate("galeri", galeriForm); }} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Kategori Galeri</label>
                    <select
                      value={galeriForm.kategori}
                      onChange={(e) => setGaleriForm({ ...galeriForm, kategori: e.target.value })}
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 dark:text-white rounded-xl text-sm"
                    >
                      <option value="Wisata">Wisata</option>
                      <option value="Kuliner">Kuliner</option>
                      <option value="Transportasi">Transportasi</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Foto Galeri</label>
                    <div className="flex items-center gap-3">
                      {galeriForm.foto && (
                        <div className="w-14 h-10 rounded border overflow-hidden shrink-0">
                          <img referrerPolicy="no-referrer" src={galeriForm.foto} alt="Preview" className="w-full h-full object-cover" />
                        </div>
                      )}
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, (b64) => setGaleriForm({ ...galeriForm, foto: b64 }))}
                        className="text-xs block w-full text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700"
                      />
                    </div>
                    <div className="mt-2">
                      <span className="text-[10px] text-gray-400 block mb-1">Atau tempel URL gambar:</span>
                      <input 
                        type="text" 
                        value={galeriForm.foto}
                        onChange={(e) => setGaleriForm({ ...galeriForm, foto: e.target.value })}
                        placeholder="https://images.unsplash.com/..."
                        className="w-full px-3 py-1.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 dark:text-white rounded-lg text-xs"
                      />
                    </div>
                  </div>

                  <div className="pt-4 flex gap-2 text-sm font-semibold">
                    <button type="button" onClick={() => setShowFormModal(false)} className="flex-1 py-3 border border-gray-150 rounded-xl dark:border-gray-700 dark:text-white">Batal</button>
                    <button type="submit" className="flex-1 py-3 bg-blue-600 text-white rounded-xl">Simpan Data</button>
                  </div>
                </form>
              )}

              {/* TESTIMONI EDITOR */}
              {adminActiveSubTab === "testimoni" && (
                <form onSubmit={(e) => { e.preventDefault(); handleCreateOrUpdate("testimoni", testimoniForm); }} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Nama Customer</label>
                    <input 
                      type="text" 
                      value={testimoniForm.nama}
                      onChange={(e) => setTestimoniForm({ ...testimoniForm, nama: e.target.value })}
                      required
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 dark:text-white rounded-xl text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Rating</label>
                    <select
                      value={testimoniForm.rating}
                      onChange={(e) => setTestimoniForm({ ...testimoniForm, rating: Number(e.target.value) })}
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 dark:text-white rounded-xl text-sm"
                    >
                      <option value={5}>⭐⭐⭐⭐⭐ (5 Bintang)</option>
                      <option value={4}>⭐⭐⭐⭐ (4 Bintang)</option>
                      <option value={3}>⭐⭐⭐ (3 Bintang)</option>
                      <option value={2}>⭐⭐ (2 Bintang)</option>
                      <option value={1}>⭐ (1 Bintang)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1 font-display">Ulasan Testimoni</label>
                    <textarea 
                      value={testimoniForm.ulasan}
                      onChange={(e) => setTestimoniForm({ ...testimoniForm, ulasan: e.target.value })}
                      rows={4}
                      required
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 dark:text-white rounded-xl text-sm"
                    />
                  </div>

                  <div className="pt-4 flex gap-2 text-sm font-semibold">
                    <button type="button" onClick={() => setShowFormModal(false)} className="flex-1 py-3 border border-gray-150 rounded-xl dark:border-gray-700 dark:text-white">Batal</button>
                    <button type="submit" className="flex-1 py-3 bg-blue-600 text-white rounded-xl">Simpan Data</button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
