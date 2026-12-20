import {
  FileText,
  Tag,
  Truck,
  ShieldCheck,
  Undo2,
  Headphones,
} from 'lucide-react';

const ITEMS = [
  { icon: FileText, label: 'GST invoice on request' },
  { icon: Tag, label: 'Bulk pricing, automatic' },
  { icon: Truck, label: 'Same-day delivery in Hyderabad' },
  { icon: ShieldCheck, label: 'Verified suppliers' },
  { icon: Undo2, label: 'Easy returns' },
  { icon: Headphones, label: '24×7 business support' },
];

export function TrustStrip() {
  return (
    <section aria-label="Why order on Qrevix" className="mx-auto max-w-[1280px] px-6 pb-10">
      <div className="grid grid-cols-2 gap-2 rounded-q-lg bg-white p-3 shadow-q-sm sm:grid-cols-3 xl:grid-cols-6">
        {ITEMS.map((it) => (
          <div key={it.label} className="flex items-center gap-3 p-3">
            <it.icon className="h-[22px] w-[22px] shrink-0 text-ink-900" strokeWidth={1.8} aria-hidden="true" />
            <p className="text-sm font-medium leading-[18px] text-foreground">{it.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
