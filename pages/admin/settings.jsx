import { useEffect, useState } from 'react';
import { requireAdminPage } from '@/lib/auth';
import { useGetQuery, usePostQuery } from '@/lib/query';
import { AdminHead } from '@/components/admin/AdminLayout';
import { Card, Field, Input, SaveBar, Spinner, Switch, Textarea, useEditorGuards, useUi } from '@/components/admin/kit';

export const getServerSideProps = requireAdminPage.admin;

const PRESETS = [['#2747d4', '#e0393f'], ['#0f766e', '#f59e0b'], ['#7c3aed', '#ec4899'], ['#1f2937', '#ef4444'], ['#0369a1', '#16a34a']];

function ColorField({ label, value, onChange }) {
  return (
    <Field label={label}>
      <div className="flex gap-2 items-center">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="w-12 h-10 rounded-lg border border-line bg-paper cursor-pointer p-1" aria-label={label} />
        <Input value={value} onChange={(e) => onChange(e.target.value)} className="font-mono !w-32" />
      </div>
    </Field>
  );
}

export default function AdminSettings() {
  const { toast } = useUi();
  const { data, isLoading } = useGetQuery({ key: ['settings'], url: '/api/admin/settings' });
  const [f, setF] = useState(null);
  const [snap, setSnap] = useState('');
  const [goals, setGoals] = useState('');
  useEffect(() => { if (data) { setF(data); setSnap(JSON.stringify(data)); setGoals((data.goalOptions || []).join(', ')); } }, [data]);
  const dirty = !!f && JSON.stringify(f) !== snap;
  const save = usePostQuery({ invalidate: [['settings']] });
  const doSave = () => dirty && save.mutate({ url: '/api/admin/settings', method: 'PUT', body: f }, {
    onSuccess: (r) => { setSnap(JSON.stringify(r)); setF(r); toast('Sozlamalar saqlandi va saytda yangilandi'); }, onError: (e) => toast(e.message, 'err'),
  });
  useEditorGuards(dirty, doSave);
  if (isLoading || !f) return <Spinner />;
  const set = (patch) => setF({ ...f, ...patch });

  return (
    <div>
      <AdminHead title="Sozlamalar" sub="Sayt nomi, ranglar va bosh sahifa matnlari. O'zgarishlar barcha sahifalarda darhol ko'rinadi." />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid gap-5">
          <Card title="Sayt">
            <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
              <Field label="Sayt nomi"><Input value={f.siteName} onChange={(e) => set({ siteName: e.target.value })} /></Field>
              <Field label="Logotip matni" hint="2–3 belgi"><Input value={f.logoText} maxLength={3} onChange={(e) => set({ logoText: e.target.value })} /></Field>
            </div>
            <Field className="mt-4" label="Qisqa tavsif"><Input value={f.tagline} onChange={(e) => set({ tagline: e.target.value })} /></Field>
          </Card>
          <Card title="Bosh sahifa">
            <div className="grid gap-4">
              <Field label="Salomlashish (qo'lyozma shriftda)"><Input value={f.heroEyebrow} onChange={(e) => set({ heroEyebrow: e.target.value })} /></Field>
              <Field label="Kunlik maqsad variantlari" hint="Vergul bilan: 10, 20, 30, 50">
                <Input value={goals} onChange={(e) => { setGoals(e.target.value); set({ goalOptions: e.target.value.split(',').map((x) => parseInt(x, 10)).filter((n) => n > 0).slice(0, 6) }); }} />
              </Field>
              <Field label="Sahifa pastidagi izoh"><Textarea value={f.footerNote} onChange={(e) => set({ footerNote: e.target.value })} /></Field>
              <Switch checked={!!f.showBookPages} onChange={(v) => set({ showBookPages: v })} label="Darslarda kitob sahifasini ko'rsatish" />
            </div>
          </Card>
          <Card title="O'quvchi akkauntlari">
            <div className="grid gap-4">
              <Switch checked={!!f.requireLogin} onChange={(v) => set({ requireLogin: v })} label={f.requireLogin ? "Darslar uchun ro'yxatdan o'tish talab qilinadi" : 'Hamma narsa hammaga ochiq'} />
              {f.requireLogin && (
                <Field label="Hammaga ochiq darslar soni" hint="Shuncha birinchi dars kirmasdan ham ochiladi. Qolganlari, kartochkalar, fe'llar, testlar va matnlar uchun kirish kerak.">
                  <Input type="number" min={0} max={61} value={f.freeLessons ?? 2} onChange={(e) => set({ freeLessons: Math.max(0, parseInt(e.target.value, 10) || 0) })} className="max-w-[140px]" />
                </Field>
              )}
              <p className="text-sm text-mute">Ro'yxatdan o'tgan o'quvchining progressi bazada saqlanadi: telefonda boshlagan darsini kompyuterda davom ettiradi.</p>
            </div>
          </Card>
          <Card title="Ranglar">
            <div className="flex gap-6 flex-wrap">
              <ColorField label="Asosiy rang" value={f.primaryColor} onChange={(v) => set({ primaryColor: v })} />
              <ColorField label="Urg'u rangi (qizil hoshiya)" value={f.accentColor} onChange={(v) => set({ accentColor: v })} />
            </div>
            <div className="flex gap-2 mt-4 flex-wrap items-center">
              <span className="text-xs text-mute mr-1">Tayyor to'plamlar:</span>
              {PRESETS.map(([a, b]) => (
                <button key={a} onClick={() => set({ primaryColor: a, accentColor: b })} title={`${a} / ${b}`} className="flex rounded-lg overflow-hidden border border-line hover:ring-2 ring-blue/30">
                  <span className="w-7 h-7" style={{ background: a }} /><span className="w-7 h-7" style={{ background: b }} />
                </button>
              ))}
            </div>
          </Card>
        </div>
        <Card title="Ko'rinish" className="content-start h-fit lg:sticky lg:top-6">
          <div className="rounded-2xl border border-line overflow-hidden">
            <div className="flex items-center gap-2.5 px-3 py-2.5 border-b border-line bg-card">
              <span className="relative grid place-items-center w-9 h-9 rounded-[10px] text-white font-hand font-bold text-xl overflow-hidden" style={{ background: f.primaryColor }}>{f.logoText}<span className="absolute left-2 inset-y-0 w-0.5 bg-[#ff6b6f]" /></span>
              <b className="font-head truncate">{f.siteName}</b>
            </div>
            <div className="paper !p-5 !pl-10">
              <span className="font-hand font-bold text-xl" style={{ color: f.accentColor }}>{f.heroEyebrow}</span>
              <div className="font-head font-bold text-lg leading-tight mb-3">Bugun ham bir oz mashq qilamiz</div>
              <span className="inline-flex items-center rounded-xl text-white font-semibold px-4 min-h-[40px] text-sm" style={{ background: f.primaryColor }}>Darsni ochish</span>
            </div>
          </div>
        </Card>
      </div>
      <SaveBar dirty={dirty} saving={save.isPending} onSave={doSave} onReset={() => { const o = JSON.parse(snap); setF(o); setGoals((o.goalOptions || []).join(', ')); }} />
    </div>
  );
}
