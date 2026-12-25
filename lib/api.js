// API yordamchilari: metod tekshirish va xatolarni ushlash
export function handler(methods) {
  return async (req, res) => {
    const fn = methods[req.method];
    if (!fn) return res.status(405).json({ error: 'Metod ruxsat etilmagan' });
    try {
      await fn(req, res);
    } catch (e) {
      console.error(e);
      if (e.code === 'P2002') return res.status(409).json({ error: 'Bunday yozuv allaqachon mavjud' });
      if (e.code === 'P2025') return res.status(404).json({ error: 'Yozuv topilmadi' });
      res.status(500).json({ error: e.message || 'Server xatosi' });
    }
  };
}
export const arr = (v) => (Array.isArray(v) ? v : []);
export const str = (v, d = '') => (typeof v === 'string' ? v : d);
