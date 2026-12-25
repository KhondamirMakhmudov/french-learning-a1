import { useEffect, useState } from 'react';
import AddRounded from '@mui/icons-material/AddRounded';
import PhoneIphone from '@mui/icons-material/PhoneIphoneRounded';
import { requireAdminPage } from '@/lib/auth';
import { useGetQuery, usePostQuery } from '@/lib/query';
import { AdminHead } from '@/components/admin/AdminLayout';
import { ICONS, Icon } from '@/components/icons';
import { Btn, Card, Grip, IconBtn, Input, Modal, SaveBar, Select, Spinner, Switch, removeAt, setAt, useDragSort, useEditorGuards, useUi } from '@/components/admin/kit';

export const getServerSideProps = requireAdminPage.admin;

const ROUTES = [
  ['/', 'Bosh sahifa'], ['/lessons/', 'Darslar'], ['/cards/', 'Kartochkalar'], ['/verbs/', "Fe'llar"], ['/tests/', 'Testlar'],
  ['/reading/', 'Matn tinglash'], ['/numbers/', 'Sonlar'], ['/mistakes/', 'Xatolar'], ['/mix/', 'Aralash takrorlash'], ['/search/', 'Qidirish'],
];

function IconPicker({ value, onPick, onClose }) {
  return (
    <Modal title="Ikonka tanlang" onClose={onClose} width={440}>
      <div className="grid grid-cols-6 gap-2">
        {Object.keys(ICONS).map((k) => (
          <button key={k} title={k} onClick={() => { onPick(k); onClose(); }} className={`aspect-square rounded-xl grid place-items-center border-2 ${value === k ? 'border-blue bg-soft text-blue' : 'border-line hover:bg-soft'}`}><Icon name={k} /></button>
        ))}
      </div>
    </Modal>
  );
}

// Telefon ko'rinishidagi pastki tablar va kompyuterdagi menyuning jonli ko'rinishi
function Preview({ items }) {
  const vis = items.filter((n) => n.visible);
  const tabs = vis.filter((n) => n.mobile).slice(0, 5);
  return (
    <div className="grid gap-5">
      <Card title="Kompyuter menyusi">
        <div className="grid gap-1">
          {vis.map((n, i) => <div key={i} className={`flex items-center gap-3 px-3 min-h-[40px] rounded-xl font-semibold text-[15px] ${i === 0 ? 'bg-soft text-blue' : 'text-mute'}`}><Icon name={n.icon} fontSize="small" />{n.label}</div>)}
        </div>
      </Card>
      <Card title="Telefon: pastki tablar">
        <div className="rounded-2xl border border-line overflow-hidden">
          <div className="h-24 bg-paper" />
          <div className="grid border-t border-line bg-card" style={{ gridTemplateColumns: `repeat(${Math.max(1, tabs.length)}, minmax(0,1fr))` }}>
            {tabs.map((n, i) => <div key={i} className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${i === 0 ? 'text-blue' : 'text-mute'}`}><Icon name={n.icon} fontSize="small" /><span className="truncate max-w-full px-1">{n.label}</span></div>)}
          </div>
        </div>
        {items.filter((n) => n.visible && n.mobile).length > 5 && <p className="text-xs text-warn mt-2">Telefonda faqat dastlabki 5 tasi ko'rinadi.</p>}
      </Card>
    </div>
  );
}

export default function AdminMenu() {
  const { toast } = useUi();
  const { data, isLoading } = useGetQuery({ key: ['nav'], url: '/api/admin/nav' });
  const [items, setItems] = useState(null);
  const [snap, setSnap] = useState('');
  const [picker, setPicker] = useState(null);
  useEffect(() => { if (data) { const v = data.map(({ href, label, icon, visible, mobile }) => ({ href, label, icon, visible, mobile })); setItems(v); setSnap(JSON.stringify(v)); } }, [data]);
  const dirty = !!items && JSON.stringify(items) !== snap;
  const save = usePostQuery({ invalidate: [['nav']] });
  const doSave = () => dirty && save.mutate({ url: '/api/admin/nav', method: 'PUT', body: { items } }, { onSuccess: () => toast('Menyu saqlandi va saytda yangilandi'), onError: (e) => toast(e.message, 'err') });
  useEditorGuards(dirty, doSave);
  const drag = useDragSort(items || [], setItems);
  if (isLoading || !items) return <Spinner />;
  const upd = (i, patch) => setItems(setAt(items, i, { ...items[i], ...patch }));

  return (
    <div>
      <AdminHead title="Menyu" sub="Saytdagi chap menyu va telefondagi pastki tablar. Tartibni sudrab o'zgartiring.">
        <Btn variant="ghost" onClick={() => setItems([...items, { href: '/', label: "Yangi bo'lim", icon: 'link', visible: true, mobile: false }])}><AddRounded fontSize="small" />Band qo'shish</Btn>
      </AdminHead>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card>
          <div className="grid gap-2">
            {items.map((n, i) => (
              <div key={i} {...drag(i)} className={`grid grid-cols-[20px_44px_minmax(0,1fr)_minmax(0,1fr)_auto] gap-2 items-center p-2 rounded-xl border border-line bg-card ${!n.visible ? 'opacity-60' : ''}`}>
                <Grip />
                <button onClick={() => setPicker(i)} title="Ikonkani almashtirish" className="w-11 h-11 rounded-xl bg-soft text-blue grid place-items-center hover:ring-2 ring-blue/30"><Icon name={n.icon} /></button>
                <Input value={n.label} onChange={(e) => upd(i, { label: e.target.value })} aria-label="Nomi" className="font-semibold" />
                <Select value={ROUTES.some((r) => r[0] === n.href) ? n.href : '__custom'} onChange={(e) => upd(i, { href: e.target.value === '__custom' ? '/' : e.target.value })} aria-label="Sahifa">
                  {ROUTES.map(([h, l]) => <option key={h} value={h}>{l} ({h})</option>)}
                  <option value="__custom">Boshqa havola…</option>
                </Select>
                <div className="flex items-center gap-1">
                  <Switch checked={n.visible} onChange={(v) => upd(i, { visible: v })} />
                  <IconBtn title={n.mobile ? 'Telefondagi tablarda bor' : "Telefondagi tablarga qo'shish"} onClick={() => upd(i, { mobile: !n.mobile })} className={n.mobile ? '!text-blue bg-soft' : ''}><PhoneIphone fontSize="small" /></IconBtn>
                  <IconBtn title="O'chirish" className="hover:!text-bad" onClick={() => setItems(removeAt(items, i))}>×</IconBtn>
                </div>
                {!ROUTES.some((r) => r[0] === n.href) && <Input className="col-span-full" value={n.href} onChange={(e) => upd(i, { href: e.target.value })} placeholder="/sahifa/ yoki https://…" aria-label="Havola" />}
              </div>
            ))}
          </div>
          <p className="text-xs text-mute mt-3">Kalit: ko'rinish tugmasi bandni yashiradi, telefon tugmasi uni pastki tablarga qo'shadi (5 tagacha).</p>
        </Card>
        <Preview items={items} />
      </div>
      <SaveBar dirty={dirty} saving={save.isPending} onSave={doSave} onReset={() => setItems(JSON.parse(snap))} />
      {picker != null && <IconPicker value={items[picker].icon} onPick={(k) => upd(picker, { icon: k })} onClose={() => setPicker(null)} />}
    </div>
  );
}
