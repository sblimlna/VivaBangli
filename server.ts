import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "data", "db.json");

// Ensure JSON parsing with high limit for Base64 image transfers
app.use(express.json({ limit: "20mb" }));

// Load Database
function loadDb() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const content = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(content);
    }
  } catch (error) {
    console.error("Error reading database file:", error);
  }
  
  // Minimal Fallback structure if db.json is missing or corrupt
  return {
    admin: { username: "admin", password: "admin" },
    settings: { whatsapp_number: "628123456789" },
    wisata: [],
    kuliner: [],
    kendaraan: [],
    galeri: [],
    testimoni: []
  };
}

// Save Database
function saveDb(data: any) {
  try {
    const dir = path.dirname(DB_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
    return true;
  } catch (error) {
    console.error("Error saving database file:", error);
    return false;
  }
}

// Authentication Middleware
function checkAdminAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || authHeader !== "Bearer vivabangli-admin-token") {
    res.status(401).json({ error: "Unauthorized. Admin token invalid or missing." });
    return;
  }
  next();
}

// ---- API ENDPOINTS ----

// Login Endpoint
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;
  const db = loadDb();
  
  if (db.admin.username === username && db.admin.password === password) {
    res.json({ token: "vivabangli-admin-token", username: db.admin.username });
  } else {
    res.status(401).json({ error: "Username atau password salah!" });
  }
});

// User Register Endpoint
app.post("/api/user/register", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    res.status(400).json({ error: "Username dan password wajib diisi!" });
    return;
  }
  const db = loadDb();
  db.users = db.users || [];
  const exists = db.users.some((u: any) => u.username.toLowerCase() === username.toLowerCase());
  if (exists) {
    res.status(400).json({ error: "Username sudah terdaftar! Pilih username lain." });
    return;
  }
  const newUser = {
    id: `user-${Date.now()}`,
    username,
    password
  };
  db.users.push(newUser);
  saveDb(db);
  res.json({ success: true, username: newUser.username });
});

// User Login Endpoint
app.post("/api/user/login", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    res.status(400).json({ error: "Username dan password wajib diisi!" });
    return;
  }
  const db = loadDb();
  db.users = db.users || [];
  const foundUser = db.users.find((u: any) => u.username.toLowerCase() === username.toLowerCase() && u.password === password);
  if (foundUser) {
    res.json({ success: true, username: foundUser.username });
  } else {
    res.status(401).json({ error: "Username atau password salah!" });
  }
});

// Settings Endpoint (WhatsApp Number)
app.get("/api/settings", (req, res) => {
  const db = loadDb();
  res.json(db.settings);
});

app.post("/api/settings", checkAdminAuth, (req, res) => {
  const { whatsapp_number } = req.body;
  if (!whatsapp_number) {
    res.status(400).json({ error: "Nomor WhatsApp diperlukan" });
    return;
  }
  const db = loadDb();
  db.settings.whatsapp_number = whatsapp_number.replace(/[^0-9]/g, ""); // Keep only digits
  saveDb(db);
  res.json({ success: true, settings: db.settings });
});

// All Database Content (for public initial loads or admin status)
app.get("/api/db", (req, res) => {
  const db = loadDb();
  // Filter out credentials to keep them secure
  const publicDb = {
    settings: db.settings,
    wisata: db.wisata,
    kuliner: db.kuliner,
    kendaraan: db.kendaraan,
    galeri: db.galeri,
    testimoni: db.testimoni
  };
  res.json(publicDb);
});

// CRUD - Wisata
app.get("/api/wisata", (req, res) => {
  const db = loadDb();
  res.json(db.wisata);
});

app.post("/api/wisata", checkAdminAuth, (req, res) => {
  const item = req.body;
  const db = loadDb();
  const newItem = {
    ...item,
    id: `wisata-${Date.now()}`,
    harga: Number(item.harga) || 0
  };
  db.wisata.push(newItem);
  saveDb(db);
  res.json(newItem);
});

app.put("/api/wisata/:id", checkAdminAuth, (req, res) => {
  const { id } = req.params;
  const updatedData = req.body;
  const db = loadDb();
  const index = db.wisata.findIndex((w: any) => w.id === id);
  if (index !== -1) {
    db.wisata[index] = {
      ...db.wisata[index],
      ...updatedData,
      id, // Keep the same ID
      harga: Number(updatedData.harga) || 0
    };
    saveDb(db);
    res.json(db.wisata[index]);
  } else {
    res.status(404).json({ error: "Item tidak ditemukan" });
  }
});

app.delete("/api/wisata/:id", checkAdminAuth, (req, res) => {
  const { id } = req.params;
  const db = loadDb();
  db.wisata = db.wisata.filter((w: any) => w.id !== id);
  saveDb(db);
  res.json({ success: true });
});

// CRUD - Kuliner
app.get("/api/kuliner", (req, res) => {
  const db = loadDb();
  res.json(db.kuliner);
});

app.post("/api/kuliner", checkAdminAuth, (req, res) => {
  const item = req.body;
  const db = loadDb();
  const newItem = {
    ...item,
    id: `kuliner-${Date.now()}`,
    harga: Number(item.harga) || 0
  };
  db.kuliner.push(newItem);
  saveDb(db);
  res.json(newItem);
});

app.put("/api/kuliner/:id", checkAdminAuth, (req, res) => {
  const { id } = req.params;
  const updatedData = req.body;
  const db = loadDb();
  const index = db.kuliner.findIndex((k: any) => k.id === id);
  if (index !== -1) {
    db.kuliner[index] = {
      ...db.kuliner[index],
      ...updatedData,
      id,
      harga: Number(updatedData.harga) || 0
    };
    saveDb(db);
    res.json(db.kuliner[index]);
  } else {
    res.status(404).json({ error: "Item tidak ditemukan" });
  }
});

app.delete("/api/kuliner/:id", checkAdminAuth, (req, res) => {
  const { id } = req.params;
  const db = loadDb();
  db.kuliner = db.kuliner.filter((k: any) => k.id !== id);
  saveDb(db);
  res.json({ success: true });
});

// CRUD - Kendaraan (Antar Jemput)
app.get("/api/kendaraan", (req, res) => {
  const db = loadDb();
  res.json(db.kendaraan);
});

app.post("/api/kendaraan", checkAdminAuth, (req, res) => {
  const item = req.body;
  const db = loadDb();
  const newItem = {
    ...item,
    id: `kendaraan-${Date.now()}`,
    tarif: Number(item.tarif) || 0
  };
  db.kendaraan.push(newItem);
  saveDb(db);
  res.json(newItem);
});

app.put("/api/kendaraan/:id", checkAdminAuth, (req, res) => {
  const { id } = req.params;
  const updatedData = req.body;
  const db = loadDb();
  const index = db.kendaraan.findIndex((k: any) => k.id === id);
  if (index !== -1) {
    db.kendaraan[index] = {
      ...db.kendaraan[index],
      ...updatedData,
      id,
      tarif: Number(updatedData.tarif) || 0
    };
    saveDb(db);
    res.json(db.kendaraan[index]);
  } else {
    res.status(404).json({ error: "Kendaraan tidak ditemukan" });
  }
});

app.delete("/api/kendaraan/:id", checkAdminAuth, (req, res) => {
  const { id } = req.params;
  const db = loadDb();
  db.kendaraan = db.kendaraan.filter((k: any) => k.id !== id);
  saveDb(db);
  res.json({ success: true });
});

// CRUD - Galeri
app.get("/api/galeri", (req, res) => {
  const db = loadDb();
  res.json(db.galeri);
});

app.post("/api/galeri", checkAdminAuth, (req, res) => {
  const item = req.body;
  const db = loadDb();
  const newItem = {
    ...item,
    id: `galeri-${Date.now()}`
  };
  db.galeri.push(newItem);
  saveDb(db);
  res.json(newItem);
});

app.put("/api/galeri/:id", checkAdminAuth, (req, res) => {
  const { id } = req.params;
  const updatedData = req.body;
  const db = loadDb();
  const index = db.galeri.findIndex((g: any) => g.id === id);
  if (index !== -1) {
    db.galeri[index] = {
      ...db.galeri[index],
      ...updatedData,
      id
    };
    saveDb(db);
    res.json(db.galeri[index]);
  } else {
    res.status(404).json({ error: "Item galeri tidak ditemukan" });
  }
});

app.delete("/api/galeri/:id", checkAdminAuth, (req, res) => {
  const { id } = req.params;
  const db = loadDb();
  db.galeri = db.galeri.filter((g: any) => g.id !== id);
  saveDb(db);
  res.json({ success: true });
});

app.post("/api/galeri/public", (req, res) => {
  const item = req.body;
  if (!item.foto) {
    res.status(400).json({ error: "Foto / Gambar wajib disertakan!" });
    return;
  }
  const db = loadDb();
  const newItem = {
    id: `galeri-${Date.now()}`,
    foto: item.foto,
    kategori: item.kategori || "Wisata",
    deskripsi: item.deskripsi || "Momen seru dibagikan oleh pengunjung.",
    uploader: item.uploader || "Anonim"
  };
  db.galeri.push(newItem);
  saveDb(db);
  res.json(newItem);
});

// CRUD - Testimoni
app.get("/api/testimoni", (req, res) => {
  const db = loadDb();
  res.json(db.testimoni);
});

app.post("/api/testimoni/public", (req, res) => {
  const item = req.body;
  const content = item.ulasan || item.komentar;
  if (!item.nama || !content) {
    res.status(400).json({ error: "Nama dan isi ulasan/komentar wajib diisi!" });
    return;
  }
  const db = loadDb();
  const newItem = {
    id: `testimoni-${Date.now()}`,
    nama: item.nama,
    ulasan: content,
    rating: Number(item.rating) || 5
  };
  db.testimoni.push(newItem);
  saveDb(db);
  res.json(newItem);
});

app.post("/api/testimoni", checkAdminAuth, (req, res) => {
  const item = req.body;
  const db = loadDb();
  const newItem = {
    ...item,
    id: `testimoni-${Date.now()}`,
    rating: Number(item.rating) || 5
  };
  db.testimoni.push(newItem);
  saveDb(db);
  res.json(newItem);
});

app.put("/api/testimoni/:id", checkAdminAuth, (req, res) => {
  const { id } = req.params;
  const updatedData = req.body;
  const db = loadDb();
  const index = db.testimoni.findIndex((t: any) => t.id === id);
  if (index !== -1) {
    db.testimoni[index] = {
      ...db.testimoni[index],
      ...updatedData,
      id,
      rating: Number(updatedData.rating) || 5
    };
    saveDb(db);
    res.json(db.testimoni[index]);
  } else {
    res.status(404).json({ error: "Testimoni tidak ditemukan" });
  }
});

app.delete("/api/testimoni/:id", checkAdminAuth, (req, res) => {
  const { id } = req.params;
  const db = loadDb();
  db.testimoni = db.testimoni.filter((t: any) => t.id !== id);
  saveDb(db);
  res.json({ success: true });
});

// Main Server Setup function with Vite middleware integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // SPA Fallback
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`VivaBangli Server running on http://0.0.0.0:${PORT}`);
  });
}

// Start executing
startServer();
