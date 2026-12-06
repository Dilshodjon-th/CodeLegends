const jwt = require("jsonwebtoken");
const SECRET = process.env.JWT_SECRET || "dev_secret_change_me";

function sign(user) {
  return jwt.sign({ id: user.id, role: user.role }, SECRET, { expiresIn: "7d" });
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Avval tizimga kiring" });
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Token yaroqsiz" });
  }
}

function requireLandlord(req, res, next) {
  if (req.user.role !== "landlord")
    return res.status(403).json({ error: "Faqat uy egasi e'lon joylay oladi" });
  next();
}

module.exports = { sign, requireAuth, requireLandlord };
