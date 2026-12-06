const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../db");
const { sign, requireAuth } = require("../middleware/auth");

const router = express.Router();

router.post("/register", (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password || password.length < 6)
    return res.status(400).json({ error: "Barcha maydonlarni to'ldiring (parol kamida 6 belgi)" });
  if (!["tenant", "landlord"].includes(role))
    return res.status(400).json({ error: "Rol noto'g'ri" });

  const exists = db.prepare("SELECT id FROM users WHERE email = ?").get(email.toLowerCase());
  if (exists) return res.status(409).json({ error: "Bu email band" });

  const hash = bcrypt.hashSync(password, 10);
  const info = db
    .prepare("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)")
    .run(name.trim(), email.toLowerCase(), hash, role);

  const user = { id: Number(info.lastInsertRowid), name: name.trim(), email: email.toLowerCase(), role };
  res.status(201).json({ token: sign(user), user });
});

router.post("/login", (req, res) => {
  const { email, password } = req.body;
  const row = db.prepare("SELECT * FROM users WHERE email = ?").get((email || "").toLowerCase());
  if (!row || !bcrypt.compareSync(password || "", row.password_hash))
    return res.status(401).json({ error: "Email yoki parol noto'g'ri" });

  const user = { id: row.id, name: row.name, email: row.email, role: row.role };
  res.json({ token: sign(user), user });
});

router.get("/me", requireAuth, (req, res) => {
  const user = db.prepare("SELECT id, name, email, role FROM users WHERE id = ?").get(req.user.id);
  if (!user) return res.status(404).json({ error: "Foydalanuvchi topilmadi" });
  res.json(user);
});

module.exports = router;
