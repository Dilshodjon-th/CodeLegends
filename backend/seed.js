// DATABASE DEV: demo ma'lumotlar. Ishga tushirish: npm run seed
const bcrypt = require("bcryptjs");
const db = require("./db");

let owner = db.prepare("SELECT id FROM users WHERE email = ?").get("owner@demo.uz");
if (!owner) {
  const info = db.prepare("INSERT INTO users (name, email, password_hash, role) VALUES (?,?,?,?)")
    .run("Demo Uy egasi", "owner@demo.uz", bcrypt.hashSync("123456", 10), "landlord");
  owner = { id: Number(info.lastInsertRowid) };
}

if (!db.prepare("SELECT 1 FROM users WHERE email = ?").get("tenant@demo.uz"))
  db.prepare("INSERT INTO users (name, email, password_hash, role) VALUES (?,?,?,?)")
    .run("Demo Ijarachi", "tenant@demo.uz", bcrypt.hashSync("123456", 10), "tenant");

const list = [
  ["2 xonali zamonaviy kvartira", "Chilonzor", 3500000, "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800"],
  ["Shinam 3 xonali kvartira", "Yunusobod", 5000000, "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800"],
  ["Yangi remont qilingan uy", "Sergeli", 2800000, "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800"],
  ["Shahar markazidagi kvartira", "Yakkasaroy", 6000000, "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800"],
  ["Keng va yorug' kvartira", "Mirzo Ulugbek", 4500000, "https://images.unsplash.com/photo-1600210492493-0946911123ea?w=800"],
  ["Arzon ijara kvartira", "Chilonzor", 2500000, "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800"],
];

if (db.prepare("SELECT COUNT(*) c FROM apartments").get().c === 0) {
  const ins = db.prepare("INSERT INTO apartments (owner_id, title, district, price, image) VALUES (?,?,?,?,?)");
  list.forEach(([t, d, p, i]) => ins.run(owner.id, t, d, p, i));
}
console.log("Seed tayyor. Demo: owner@demo.uz / tenant@demo.uz, parol: 123456");
