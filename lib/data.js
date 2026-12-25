// Faqat serverda ishlaydi (getStaticProps va API ichida).
// Bazadagi yozuvlarni sahifalar kutgan qisqa shaklga o'tkazadi.
import { prisma } from './prisma';
import { plain } from './utils';

export const DEFAULT_SETTINGS = {
  siteName: 'Fransuz daftari',
  logoText: 'A1',
  tagline: "Fransuz tili A1 grammatikasi: o'zbekcha qoidalar, ovozli lug'at va mashqlar",
  heroEyebrow: 'Bonjour !',
  primaryColor: '#2747d4',
  accentColor: '#e0393f',
  goalOptions: [10, 20, 30, 50],
  showBookPages: true,
  requireLogin: true, // darslarning ko'pi uchun o'quvchi akkaunti talab qilinadi
  freeLessons: 2, // shuncha birinchi dars hammaga ochiq
  footerNote: "Mashqlar va izohlar kitob mavzulari asosida yangidan tuzilgan. Ovozni qurilmangizdagi fransuzcha ovoz o'qiydi.",
};

// ISR: sahifa eng ko'pi bilan shuncha soniyada yangilanadi (admin saqlaganda esa darhol)
export const REVALIDATE = 3600;

const toLesson = (l) => ({
  id: l.id, part: l.partId, order: l.order, t: l.title, s: l.topic, d: l.description, en: l.en, p: l.page,
  rule: l.rule || [], v: l.vocab || [], x: l.exercises || [], published: l.published,
});

export async function getParts() {
  const parts = await prisma.part.findMany({ orderBy: [{ order: 'asc' }, { id: 'asc' }] });
  return parts.map((p) => ({ n: p.id, t: p.title }));
}

export async function allLessons({ includeHidden = false } = {}) {
  const rows = await prisma.lesson.findMany({
    where: includeHidden ? {} : { published: true },
    orderBy: [{ part: { order: 'asc' } }, { partId: 'asc' }, { order: 'asc' }],
  });
  return rows.map(toLesson);
}

// Darslar ro'yxati uchun yengil ma'lumot: mashq id'lari bilan, matnlarisiz
export async function lessonMeta() {
  return (await allLessons()).map((l) => ({ id: l.id, s: l.s, t: l.t, d: l.d || '', part: l.part, ids: l.x.map((x) => x.id) }));
}

export async function allExercises(filter) {
  return (await allLessons())
    .filter((l) => !filter || filter(l))
    .flatMap((l) => l.x.map((x) => ({ id: x.id, x, lid: l.id, ls: l.s })));
}

export async function vocab() {
  const seen = new Set();
  const out = [];
  (await allLessons()).forEach((l) =>
    l.v.forEach((v) => {
      if (!v[0] || seen.has(v[0])) return;
      seen.add(v[0]);
      out.push({ k: v[0], fr: v[0], pr: v[1] || '', uz: v[2] || '', lid: l.id, part: l.part });
    })
  );
  return out;
}

export async function verbs() {
  const rows = await prisma.verb.findMany({ orderBy: [{ order: 'asc' }, { infinitive: 'asc' }] });
  return rows.map((v) => ({ v: v.infinitive, uz: v.uz, g: v.group, t: v.tenses, ...(v.alt ? { alt: v.alt } : {}) }));
}

export async function texts() {
  const rows = await prisma.readingText.findMany({ where: { published: true }, orderBy: { order: 'asc' } });
  return rows.map((t) => ({ slug: t.slug, title: t.title, lead: t.lead, note: t.note, qhint: t.qhint, parts: t.parts, qs: t.questions, v: t.vocab }));
}

export async function searchIndex() {
  const ls = (await allLessons()).map((l) => {
    const ruleTxt = l.rule
      .map((b) => b.h || b.p || b.w || (b.t || []).flat().join(' ') || (b.e || []).flat().join(' '))
      .join(' ');
    const idx = plain([l.s, l.t, l.d, l.en, ruleTxt, l.v.map((v) => v.join(' ')).join(' ')].join(' ').replace(/\*\*/g, ''));
    return { id: l.id, s: l.s, t: l.t, idx };
  });
  return { lessons: ls, words: await vocab(), verbs: (await verbs()).map((v) => ({ v: v.v, uz: v.uz })) };
}

export async function getSettings() {
  const rows = await prisma.setting.findMany();
  const s = { ...DEFAULT_SETTINGS };
  rows.forEach((r) => (s[r.key] = r.value));
  return s;
}

// Har bir sahifaga beriladigan umumiy ma'lumot: sozlamalar va menyu
export async function getSite() {
  const [settings, nav] = await Promise.all([
    getSettings(),
    prisma.navItem.findMany({ where: { visible: true }, orderBy: { order: 'asc' } }),
  ]);
  return { settings, nav: nav.map((n) => ({ href: n.href, label: n.label, icon: n.icon, mobile: n.mobile })) };
}

// getStaticProps uchun yordamchi: sahifa props'iga site qo'shadi va revalidate beradi
export async function withSite(props) {
  return { props: { ...props, site: await getSite() }, revalidate: REVALIDATE };
}
