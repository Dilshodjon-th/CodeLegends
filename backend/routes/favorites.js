const express = require("express");
const db = require("../db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

router.get("/", (req, res) => {
  res.json(
    db.prepare(`SELECT a.* FROM apartments a
                JOIN favorites f ON f.apartment_id = a.id
                WHERE f.user_id = ? ORDER BY a.id DESC`).all(req.user.id)
  );
});

router.post("/:id", (req, res) => {
  const apt = db.prepare("SELECT id FROM apartments WHERE id = ?").get(req.params.id);
  if (!apt) return res.status(404).json({ error: "Kvartira topilmadi" });
  db.prepare("INSERT OR IGNORE INTO favorites (user_id, apartment_id) VALUES (?, ?)").run(req.user.id, apt.id);
  res.status(201).json({ ok: true });
});

router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM favorites WHERE user_id = ? AND apartment_id = ?").run(req.user.id, req.params.id);
  res.json({ ok: true });
});

module.exports = router;
