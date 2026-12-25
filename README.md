# Fransuz daftari — A1 grammatika

Fransuz tili A1 grammatikasi uchun o'quv ilovasi va uning admin paneli.

**Sayt:** o'zbekcha qoidalar, ovozli lug'at, avtomatik tekshiriladigan mashqlar, kartochkalar, fe'l trenajyori, nazorat testlari, matn tinglash, sonlar, qidiruv, kunlik maqsad. Offlayn ishlaydi, telefonga o'rnatish mumkin.

**O'quvchi akkauntlari:** kirmagan mehmon bosh sahifada tanishtiruv (landing) ko'radi. Birinchi 2 ta dars hammaga ochiq, qolganlari uchun bepul ro'yxatdan o'tish (ism, login, parol) kerak. Progress bazada saqlanadi va telefon/kompyuter o'rtasida avtomatik sinxronlanadi. Ochiq darslar soni va login talabini **Sozlamalar** dan o'zgartirish mumkin.

**Admin panel (`/admin`):** darslar (qoida bloklari, lug'at, mashqlar, jonli ko'rinish), o'quvchilar (progress, bloklash, parolni tiklash), matnlar, fe'llar (avto-tuslash), menyu, sozlamalar (nom, ranglar) va statistika. Saqlangan o'zgarish saytda darhol ko'rinadi.

**Stek:** Next.js 14 (Pages Router), JavaScript (JSX), Tailwind CSS, MUI ikonkalar, PostgreSQL + Prisma 7, NextAuth (login + parol), React Query.

---

## Qanday ishlaydi

- Ochiq sahifalar **statik** (ISR): tez ochiladi, har birini serverda qayta hisoblash shart emas.
- Admin "Saqlash" ni bosganda API bazaga yozadi va tegishli sahifalarni darhol qayta yaratadi (`res.revalidate`).
- Admin panelga login + parol bilan kiriladi. Parollar bcrypt bilan saqlanadi, 5 ta noto'g'ri urinishdan keyin akkaunt 15 daqiqaga qulflanadi.
- **Adminlar** sahifasida foydalanuvchi qo'shasiz, rol berasiz (*Admin*: hammasi; *Muharrir*: faqat kontent), bloklaysiz, parolini tiklaysiz. Bloklangan yoki paroli o'zgargan foydalanuvchining sessiyasi darhol yopiladi.
- Foydalanuvchi progressi brauzerda (`localStorage`) saqlanadi. Statistika uchun faqat anonim id va javoblar yoziladi.

---

## Joylashtirish (bir martalik sozlash, ~15 daqiqa)

### 1. Bepul PostgreSQL baza

Eng osoni: **Vercel → loyihangiz → Storage → Create Database → Neon (Postgres)**. Vercel `DATABASE_URL` ni o'zi qo'shadi.

Yoki [neon.tech](https://neon.tech) da baza yarating va ulanish satrini (`postgresql://...?sslmode=require`) nusxa oling.

### 2. Bazani tayyorlash

Hech narsa qilish shart emas: har bir Vercel build'ida `prisma db push` jadvallarni yaratadi, baza bo'sh bo'lsa `seed` 61 dars, matnlar, fe'llar, menyu va sozlamalarni yozadi. Baza to'lgan bo'lsa seed o'tkazib yuboriladi, admin o'zgarishlari saqlanib qoladi.

### 3. Vercel'dagi muhit o'zgaruvchilari

**Project → Settings → Environments → Production → Environment Variables:**

| Nomi | Qiymati |
|---|---|
| `DATABASE_URL` | 1-qadamdagi ulanish satri (Neon integratsiyasida o'zi qo'shiladi) |
| `NEXTAUTH_SECRET` | `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` natijasi |
| `NEXTAUTH_URL` | `https://sizning-domen.vercel.app` |

### 4. Deploy va birinchi admin

**Deployments → Redeploy** (yoki shunchaki `git push`). Keyin `https://sizning-domen.vercel.app/admin` ni oching: hali admin yo'q bo'lgani uchun **Bosh admin yaratish** sahifasi chiqadi. "Sozlash kaliti" maydoniga `NEXTAUTH_SECRET` qiymatini, keyin ismingiz, login va parolni kiriting. Bu sahifa faqat bir marta ishlaydi.

---

## Lokal ishlab chiqish

```bash
npm run dev          # http://localhost:3000, admin: /admin
npm run db:studio    # bazani brauzerda ko'rish (Prisma Studio)
```

Lokal bazada birinchi marta `/admin` ni ochsangiz, bosh admin yaratish sahifasi chiqadi (kalit: `.env` dagi `NEXTAUTH_SECRET`).

## Tuzilishi

```
pages/
  index, lessons/[id], tests/[part], cards, verbs, reading, numbers, search, mistakes, mix   ochiq sayt
  admin/            admin panel sahifalari (login, setup, dashboard, lessons, texts, verbs, menu, settings, users, profile)
  api/admin/*       admin API (faqat admin uchun)
  api/track         anonim statistika
components/
  Layout, ui, icons                ochiq sayt
  admin/AdminLayout, kit, AdminShell   admin panel
lib/
  data.js        bazadan o'qish (getStaticProps uchun)
  auth.js        NextAuth (login + parol), qulflash, rollar va admin tekshiruvi
  revalidate.js  saqlangandan keyin sahifalarni yangilash
  query.js       useGetQuery / usePostQuery
  store.js       foydalanuvchi progressi (localStorage)
  conjugate.js   to'g'ri fe'llarni avto-tuslash
prisma/
  schema.prisma  ma'lumotlar modeli
  seed.js        boshlang'ich ma'lumotlar (data/*.json dan)
```

## Eslatma

Mashqlar va izohlar *Grammaire progressive du français A1* mavzulari asosida yangidan yozilgan. Saytni hammaga ochiq qilsangiz, **Sozlamalar → "Darslarda kitob sahifasini ko'rsatish"** ni o'chiring va `Matnlar` bo'limidagi ikki matnni (boshqa varaqlardan olingan) o'zingiznikiga almashtiring.
