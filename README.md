# CodeLegends — Ijara e'lonlari (kvartira)

Funksiyalar: e'lon joylash, rasm yuklash, filtr (narx, tuman), sevimlilar, ikki rol — **ijarachi** va **uy egasi**.

## Ishga tushirish
```bash
cd backend
npm install
cp .env.example .env      # JWT_SECRET ni o'zgartiring
npm run seed              # demo ma'lumotlar (ixtiyoriy)
npm start                 # http://localhost:3000
```
Demo akkauntlar: `owner@demo.uz` (uy egasi), `tenant@demo.uz` (ijarachi), parol: `123456`

## Jamoa bo'linishi (4 kishi)

| Kim | Papka / fayllar | Vazifa |
|---|---|---|
| **Frontend dev 1** | `frontend/index.html`, `frontend/script.js`, `frontend/style.css` | Asosiy sahifa: kartalar, filtr, sevimlilar, e'lon modali, rasm preview |
| **Frontend dev 2** | `frontend/login.html`, `frontend/login.js` (+ yangi sahifalar) | Login/ro'yxatdan o'tish, "Mening e'lonlarim" sahifasi (`GET /api/apartments/mine`, `DELETE /api/apartments/:id`), batafsil sahifa (alert o'rniga) |
| **Backend dev** | `backend/server.js`, `backend/routes/*`, `backend/middleware/*` | REST API, JWT auth, rasm yuklash (multer), rol tekshiruvi, deploy |
| **Database dev** | `database/schema.sql`, `backend/db.js`, `backend/seed.js` | Jadvallar, indekslar, seed, backup, kerak bo'lsa PostgreSQL'ga o'tish |

## API
| Metod | Yo'l | Izoh |
|---|---|---|
| POST | `/api/auth/register` | `{name,email,password,role}` role: `tenant` / `landlord` |
| POST | `/api/auth/login` | `{email,password}` → `{token,user}` |
| GET | `/api/auth/me` | joriy foydalanuvchi |
| GET | `/api/apartments` | `?search=&district=&minPrice=&maxPrice=` |
| GET | `/api/apartments/:id` | batafsil + uy egasi |
| GET | `/api/apartments/mine` | uy egasining e'lonlari |
| POST | `/api/apartments` | uy egasi, `multipart/form-data` (title, price, district, description, image) |
| DELETE | `/api/apartments/:id` | faqat egasi |
| GET/POST/DELETE | `/api/favorites[/:id]` | sevimlilar (token kerak) |

## Git qoidalari
```bash
git clone <repo-url>
git checkout -b feature/<ism>-<vazifa>     # masalan feature/ali-login-page
git add .
git commit -m "login sahifasi qo'shildi"
git pull origin main --rebase
git push origin feature/<ism>-<vazifa>
```
Keyin GitHub'da **Pull Request** oching, jamoadan kimdir ko'rib chiqib `main`ga qo'shadi. `main`ga to'g'ridan-to'g'ri push qilmang.
`.env` va `*.db` fayllarni **push qilmang** (`.gitignore`da bor).
