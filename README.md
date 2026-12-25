# Fransuz daftari — A1 grammatika

Fransuz tili A1 grammatikasi uchun o'quv ilovasi va uning admin paneli.

**Sayt:** o'zbekcha qoidalar, ovozli lug'at, avtomatik tekshiriladigan mashqlar, kartochkalar, fe'l trenajyori, nazorat testlari, matn tinglash, sonlar, qidiruv, kunlik maqsad. Offlayn ishlaydi, telefonga o'rnatish mumkin.

**Admin panel (`/admin`):** darslar (qoida bloklari, lug'at, mashqlar, jonli ko'rinish), matnlar, fe'llar (avto-tuslash), menyu, sozlamalar (nom, ranglar) va statistika. Saqlangan o'zgarish saytda darhol ko'rinadi.

**Stek:** Next.js 14 (Pages Router), JavaScript (JSX), Tailwind CSS, MUI ikonkalar, PostgreSQL + Prisma 7, NextAuth (GitHub), React Query.

---

## Qanday ishlaydi

- Ochiq sahifalar **statik** (ISR): tez ochiladi, har birini serverda qayta hisoblash shart emas.
- Admin "Saqlash" ni bosganda API bazaga yozadi va tegishli sahifalarni darhol qayta yaratadi (`res.revalidate`).
- Admin panelga faqat `ADMIN_GITHUB_LOGINS` dagi GitHub akkauntlar kira oladi.
- Foydalanuvchi progressi brauzerda (`localStorage`) saqlanadi. Statistika uchun faqat anonim id va javoblar yoziladi.

---

## Joylashtirish (bir martalik sozlash, ~15 daqiqa)

### 1. Bepul PostgreSQL baza

Eng osoni: **Vercel → loyihangiz → Storage → Create Database → Neon (Postgres)**. Vercel `DATABASE_URL` ni o'zi qo'shadi.

Yoki [neon.tech](https://neon.tech) da baza yarating va ulanish satrini (`postgresql://...?sslmode=require`) nusxa oling.

### 2. Bazani tayyorlash (o'z kompyuteringizda)

```bash
git clone https://github.com/KhondamirMakhmudov/french-learning-a1.git
cd french-learning-a1
cp .env.example .env        # DATABASE_URL ni to'ldiring
npm install
npm run db:push             # jadvallarni yaratadi
npm run db:seed             # 61 dars, matnlar, fe'llar, menyu va sozlamalarni yozadi
```

### 3. GitHub OAuth App (admin kirishi uchun)

1. [github.com/settings/developers](https://github.com/settings/developers) → **New OAuth App**
2. **Homepage URL:** `https://sizning-domen.vercel.app`
3. **Authorization callback URL:** `https://sizning-domen.vercel.app/api/auth/callback/github`
4. **Client ID** va yangi **Client secret** ni nusxa oling.

> Lokal ishlatish uchun alohida OAuth App yarating: callback `http://localhost:3000/api/auth/callback/github`.

### 4. Vercel'dagi muhit o'zgaruvchilari

**Project → Settings → Environment Variables:**

| Nomi | Qiymati |
|---|---|
| `DATABASE_URL` | 1-qadamdagi ulanish satri (Neon integratsiyasida o'zi qo'shiladi) |
| `NEXTAUTH_SECRET` | `openssl rand -base64 32` natijasi |
| `NEXTAUTH_URL` | `https://sizning-domen.vercel.app` |
| `GITHUB_ID` | OAuth App Client ID |
| `GITHUB_SECRET` | OAuth App Client secret |
| `ADMIN_GITHUB_LOGINS` | `KhondamirMakhmudov` |

`ADMIN_DEV_PASSWORD` ni production'da **qo'ymang**.

### 5. Deploy

**Deployments → Redeploy** (yoki shunchaki `git push`). Keyin `https://sizning-domen.vercel.app/admin` ga kiring.

---

## Lokal ishlab chiqish

```bash
npm run dev          # http://localhost:3000, admin: /admin
npm run db:studio    # bazani brauzerda ko'rish (Prisma Studio)
```

GitHub OAuth sozlamasdan admin panelni lokal sinash uchun `.env` ga `ADMIN_DEV_PASSWORD="biror-parol"` qo'shing. Bu kirish usuli faqat `npm run dev` da ishlaydi.

## Tuzilishi

```
pages/
  index, lessons/[id], tests/[part], cards, verbs, reading, numbers, search, mistakes, mix   ochiq sayt
  admin/            admin panel sahifalari (login, dashboard, lessons, texts, verbs, menu, settings)
  api/admin/*       admin API (faqat admin uchun)
  api/track         anonim statistika
components/
  Layout, ui, icons                ochiq sayt
  admin/AdminLayout, kit, AdminShell   admin panel
lib/
  data.js        bazadan o'qish (getStaticProps uchun)
  auth.js        NextAuth sozlamalari va admin tekshiruvi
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
