const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/apartments", require("./routes/apartments"));
app.use("/api/favorites", require("./routes/favorites"));

// Frontend'ni ham shu server beradi (bitta joyga deploy qilish uchun)
app.use(express.static(path.join(__dirname, "..", "frontend")));

// Xatolar (masalan, noto'g'ri rasm formati)
app.use((err, req, res, next) => {
  res.status(400).json({ error: err.message || "Xatolik" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`CodeLegends: http://localhost:${PORT}`));
