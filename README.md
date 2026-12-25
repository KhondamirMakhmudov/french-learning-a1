# Fransuz daftari — A1 grammatika

Fransuz tili A1 grammatikasi uchun o'quv ilovasi: o'zbekcha qoidalar, ovozli lug'at, avtomatik tekshiriladigan mashqlar, kartochkalar, fe'l trenajyori, nazorat testlari, matn tinglash va sonlar.

**Stek:** Next.js 14 (Pages Router), JavaScript (JSX), Tailwind CSS, MUI ikonkalar. Sayt to'liq statik (`output: 'export'`) yig'iladi, server kerak emas.

## Ishga tushirish

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # tayyor sayt "out/" papkasida
```

## Vercel'ga joylash

1. Loyihani GitHub'ga push qiling.
2. [vercel.com/new](https://vercel.com/new) → repozitoriyni tanlang → **Deploy**. Hech qanday sozlama kerak emas.
3. Sayt `loyiha-nomi.vercel.app` manzilida ochiladi. Har bir `git push` dan keyin avtomatik yangilanadi.

## Tuzilishi

```
pages/            sahifalar (har bir dars va test alohida statik sahifa bo'lib yig'iladi)
  lessons/[id]    dars: qoida, lug'at, mashqlar
  tests/[part]    qism bo'yicha nazorat testi
  cards, verbs, reading, numbers, search, mistakes, mix
components/       Layout (menyu) va ui (mashq kartochkasi, ovoz tugmasi, qoida bloklari)
lib/
  data.js         build paytida JSON'larni o'qiydi (faqat serverda)
  store.js        progress: localStorage + React context
  utils.js        javob tekshirish, ovoz, sonlarni so'zga aylantirish
data/
  p1.json … p8.json   8 qism, 61 dars
  verbs.json          51 fe'l, 5 zamon
  texts.json          tinglash uchun matnlar
public/           manifest, ikonkalar, service worker (offlayn rejim)
```

## Yangi dars yoki matn qo'shish

- Dars: `data/pN.json` ga yangi obyekt qo'shing (mavjud darslar namuna sifatida).
- Matn: `data/texts.json` ga qo'shing. Savol turlari: `names` (ism), `c` + `a` (tanlov), `keys` (kalit so'zli to'liq gap).

## Eslatma

- Progress brauzerning `localStorage`ida saqlanadi, har bir qurilmada alohida.
- Ovozni brauzerning fransuzcha ovozi (Web Speech API) o'qiydi. Telefon sozlamalarida fransuzcha ovoz o'rnatilgan bo'lsa, talaffuz yaxshiroq bo'ladi.
- Mashqlar va izohlar *Grammaire progressive du français A1* mavzulari asosida yangidan yozilgan. Saytni hammaga ochiq qilsangiz, dars sarlavhalaridagi kitob sahifalariga havolalarni va `data/texts.json` dagi ikki matnni (boshqa varaqlardan olingan) o'zingiznikiga almashtirishni tavsiya qilaman.
