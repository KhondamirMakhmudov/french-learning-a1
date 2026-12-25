// Boshlang'ich ma'lumotlarni bazaga yozadi: npx prisma db seed
// Qayta ishga tushirsangiz ham xavfsiz: mavjud yozuvlarni yangilaydi (upsert).
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const read = (f) => JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data', f), 'utf8'));

const PARTS = [
  [1, "être, sifatlar, -er fe'llar"], [2, 'Otlar, artikllar, avoir'], [3, "Joy, il y a, c'est"],
  [4, 'Sonlar, vaqt, miqdor, solishtirish'], [5, "-ir, -re, -oir fe'llar, faire, aller"],
  [6, 'Zamonlar'], [7, 'Vaqt predloglari, savol, inkor'], [8, 'Olmoshlar'],
];

const NAV = [
  ['/', 'Bosh sahifa', 'home', true], ['/lessons/', 'Darslar', 'book', true], ['/cards/', 'Kartochkalar', 'cards', true],
  ['/verbs/', "Fe'llar", 'edit', true], ['/tests/', 'Testlar', 'test', true], ['/reading/', 'Matn tinglash', 'hearing', false],
  ['/numbers/', 'Sonlar', 'tag', false], ['/mistakes/', 'Xatolar', 'error', false],
];

export const DEFAULT_SETTINGS = {
  siteName: 'Fransuz daftari',
  logoText: 'A1',
  tagline: "Fransuz tili A1 grammatikasi: o'zbekcha qoidalar, ovozli lug'at va mashqlar",
  heroEyebrow: 'Bonjour !',
  primaryColor: '#2747d4',
  accentColor: '#e0393f',
  goalOptions: [10, 20, 30, 50],
  showBookPages: true,
  footerNote: "Mashqlar va izohlar kitob mavzulari asosida yangidan tuzilgan. Ovozni qurilmangizdagi fransuzcha ovoz o'qiydi.",
};

async function main() {
  // Vercel build: faqat baza bo'sh bo'lsa to'ldiradi, admin o'zgarishlarini ustidan yozmaydi.
  if (process.argv.includes('--if-empty') && (await prisma.part.count()) > 0) {
    console.log('✓ Baza allaqachon to\'ldirilgan, seed o\'tkazib yuborildi.');
    return;
  }
  for (const [id, title] of PARTS) {
    await prisma.part.upsert({ where: { id }, update: { title, order: id }, create: { id, title, order: id } });
  }

  let n = 0;
  for (const [pn] of PARTS) {
    const lessons = read(`p${pn}.json`);
    for (const [i, l] of lessons.entries()) {
      const data = {
        partId: pn,
        order: i,
        title: l.t,
        topic: l.s,
        description: l.d || '',
        en: l.en || '',
        page: l.p ?? null,
        rule: (l.rule || []).map(({ _pre, ...b }) => (_pre ? { ...b, pre: true } : b)),
        vocab: l.v || [],
        // Barqaror id: avvalgi progress (masalan "17-3") saqlanib qoladi
        exercises: (l.x || []).map((x, k) => ({ id: `${l.id}-${k}`, ...x })),
        published: true,
      };
      await prisma.lesson.upsert({ where: { id: l.id }, update: data, create: { id: l.id, ...data } });
      n++;
    }
  }

  for (const [i, t] of read('texts.json').entries()) {
    const slug = t.title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const data = { title: t.title, lead: t.lead || '', note: t.note || '', qhint: t.qhint || '', parts: t.parts, questions: t.qs, vocab: t.v, order: i };
    await prisma.readingText.upsert({ where: { slug }, update: data, create: { slug, ...data } });
  }

  for (const [i, v] of read('verbs.json').entries()) {
    const data = { uz: v.uz, group: v.g, tenses: v.t, alt: v.alt || null, order: i };
    await prisma.verb.upsert({ where: { infinitive: v.v }, update: data, create: { infinitive: v.v, ...data } });
  }

  if ((await prisma.navItem.count()) === 0) {
    await prisma.navItem.createMany({ data: NAV.map(([href, label, icon, mobile], order) => ({ href, label, icon, mobile, order })) });
  }
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    await prisma.setting.upsert({ where: { key }, update: {}, create: { key, value } });
  }

  console.log(`✓ ${PARTS.length} qism, ${n} dars, matnlar, fe'llar, menyu va sozlamalar yozildi`);
}

main().finally(() => prisma.$disconnect());
