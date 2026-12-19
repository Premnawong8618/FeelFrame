# FeelFrame — Cinema Archive & Mood-Based AI Curator

เว็บไซต์แนะนำภาพยนตร์ทุกยุคสมัยตามอารมณ์ ขับเคลื่อนด้วยฐานข้อมูล **TMDB API** และผู้ช่วยคัดสรร **Google Gemini API** ผ่านระบบ Serverless Backend Proxy ที่ซ่อน API Key ปลอดภัย 100%

---

## 1. การรันในเครื่อง (Local Development)

1. คัดลอกไฟล์ `.env.example` เป็น `.env.local` แล้วใส่คีย์จริงลงใน `.env.local`
2. ติดตั้งแพ็กเกจและเปิดเซิร์ฟเวอร์:
   ```bash
   npm install
   npm run dev
   ```
   *(บน Windows PowerShell หากติด Execution Policy ให้ใช้ `npm.cmd install` และ `npm.cmd run dev`)*
3. เปิดเบราว์เซอร์ไปที่ `http://localhost:5173/` (ตรวจสถานะ API ได้ที่ `http://localhost:5173/api/health`)

---

## 2. การนำขึ้นโฮสต์จริง (รองรับทั้ง Vercel และ Netlify)

> **สำคัญ:** ห้ามโฮสต์บน GitHub Pages เพราะเป็น Static Hosting ที่รัน `/api/*` และซ่อน API Key ไม่ได้ ให้เลือกใช้ **Vercel** (แนะนำที่สุด) หรือ **Netlify**

### ตัวเลือก A: Deploy บน Vercel (แนะนำ)
1. อัปโหลดโปรเจกต์ขึ้น GitHub (ไฟล์ `.env.local` จะถูก `.gitignore` กันไว้อัตโนมัติ ไม่ถูกอัปโหลดขึ้นไป)
2. เข้า [Vercel](https://vercel.com) → **Add New Project** → เลือก Repository นี้
3. ค่า Build จะถูกอ่านจาก `vercel.json` อัตโนมัติ (`Framework: Vite`, `Output: dist`)
4. เปิดเมนู **Environment Variables** แล้วเพิ่มตัวแปรฝั่งเซิร์ฟเวอร์ดังนี้:
   - `TMDB_READ_ACCESS_TOKEN` = *(ใส่ TMDB Read Access Token)*
   - `TMDB_API_KEY` = *(ใส่ TMDB v3 API Key)*
   - `GEMINI_API_KEY` = *(ใส่ Gemini API Key)*
   - `GEMINI_MODEL` = `gemini-2.5-flash`
5. กด **Deploy** แล้วตรวจสอบที่ `https://<ชื่อเว็บของคุณ>.vercel.app/api/health`

### ตัวเลือก B: Deploy บน Netlify
1. อัปโหลดโปรเจกต์ขึ้น GitHub → เข้า [Netlify](https://app.netlify.com) → **Add new site → Import an existing project**
2. ค่า Build และ Functions จะถูกอ่านจาก `netlify.toml` อัตโนมัติ (Node 22 + `netlify/functions/api.ts`)
3. ไปที่ **Site configuration → Environment variables** แล้วเพิ่ม `TMDB_READ_ACCESS_TOKEN`, `TMDB_API_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL`
4. กด **Deploy site**

---

## 3. เครดิต
- ข้อมูลและสื่อภาพยนตร์จาก **The Movie Database (TMDB)** — *"This product uses the TMDB API but is not endorsed or certified by TMDB."*
- ข้อมูลช่องทางรับชมในประเทศไทยจาก **JustWatch** (ผ่าน TMDB API)
- ระบบวิเคราะห์อารมณ์คัดสรรภาพยนตร์โดย **Google Gemini API**
