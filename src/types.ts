export interface Admin {
  id: string;
  username: string;
}

export interface Settings {
  whatsapp_number: string;
}

export interface Wisata {
  id: string;
  nama_wisata: string;
  harga: number;
  deskripsi: string;
  fasilitas: string; // Comma separated or plain text
  maps_link: string;
  foto: string; // Base64 or URL
}

export interface Kuliner {
  id: string;
  nama_makanan: string;
  harga: number;
  kategori: 'Makanan Berat' | 'Minuman' | 'Seafood' | 'Cemilan' | string;
  deskripsi: string;
  foto: string; // Base64 or URL
}

export interface Kendaraan {
  id: string;
  nama_kendaraan: string;
  tarif: number;
  deskripsi: string;
  foto: string; // Base64 or URL
}

export interface Galeri {
  id: string;
  foto: string; // Base64 or URL
  kategori: 'Wisata' | 'Kuliner' | 'Transportasi' | string;
  deskripsi?: string;
  uploader?: string;
}

export interface Testimoni {
  id: string;
  nama: string;
  ulasan: string;
  rating: number; // 1 to 5
}

export interface AppDatabase {
  admin: Admin;
  settings: Settings;
  wisata: Wisata[];
  kuliner: Kuliner[];
  kendaraan: Kendaraan[];
  galeri: Galeri[];
  testimoni: Testimoni[];
}
