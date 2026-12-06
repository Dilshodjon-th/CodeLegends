const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const db = require("../db");
const { requireAuth, requireLandlord } = require("../middleware/auth");

const router = express.Router();
const uploadDir = path.join(__dirname, "..", "uploads");

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (req, file, cb) =>
      cb(null, Date.now() + "-" + Math.round(Math.random() * 1e6) + path.extname(file.originalname).toLowerCase()),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    /^image\/(jpeg|png|webp)$/.test(file.mimetype) ? cb(null, true) : cb(new Error("Faqat JPG, PNG yoki WEBP rasm")),
});

// GET /api/apartments?search=&district=&maxPrice=&minPrice=
router.get("/", (req, res) => {
  const { search = "", district = "", maxPrice, minPrice } = req.query;
  let sql = "SELECT * FROM apartments WHERE 1=1";
  const params = [];

  if (search) { sql += " AND title LIKE ?"; params.push(`%${search}%`); }
  if (district) { sql += " AND district = ?"; params.push(district); }
  if (maxPrice) { sql += " AND price <= ?"; params.push(Number(maxPrice)); }
  if (minPrice) { sql += " AND price >= ?"; params.push(Number(minPrice)); }
  sql += " ORDER BY created_at DESC, id DESC";

  res.json(db.prepare(sql).all(...params));
});

router.get("/mine", requireAuth, requireLandlord, (req, res) => {
  res.json(db.prepare("SELECT * FROM apartments WHERE owner_id = ? ORDER BY id DESC").all(req.user.id));
});

router.get("/:id", (req, res) => {
  const row = db
    .prepare(`SELECT a.*, u.name AS owner_name, u.email AS owner_email
              FROM apartments a JOIN users u ON u.id = a.owner_id WHERE a.id = ?`)
    .get(req.params.id);
  if (!row) return res.status(404).json({ error: "Kvartira topilmadi" });
  res.json(row);
});

// Rasm yuklash: multipart/form-data, maydon nomi "image"
router.post("/", requireAuth, requireLandlord, upload.single("image"), (req, res) => {
  const { title, description = "", district } = req.body;
  const price = Number(req.body.price);

  if (!title || !district || !price || price <= 0 || !req.file)
    return res.status(400).json({ error: "Barcha maydonlarni to'g'ri to'ldiring va rasm yuklang" });

  const info = db
    .prepare("INSERT INTO apartments (owner_id, title, description, district, price, image) VALUES (?, ?, ?, ?, ?, ?)")
    .run(req.user.id, title.trim(), description.trim(), district, price, "/uploads/" + req.file.filename);

  res.status(201).json(db.prepare("SELECT * FROM apartments WHERE id = ?").get(info.lastInsertRowid));
});

router.delete("/:id", requireAuth, (req, res) => {
  const row = db.prepare("SELECT * FROM apartments WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Topilmadi" });
  if (row.owner_id !== req.user.id) return res.status(403).json({ error: "Bu e'lon sizniki emas" });

  db.prepare("DELETE FROM apartments WHERE id = ?").run(row.id);
  if (row.image.startsWith("/uploads/")) fs.unlink(path.join(uploadDir, path.basename(row.image)), () => {});
  res.json({ ok: true });
});

module.exports = router;
