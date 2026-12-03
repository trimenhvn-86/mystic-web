import Link from 'next/link';
import { Sparkles, CircleDot, HelpCircle, Layers } from 'lucide-react';

const CHOICES = [
  { href: '/tarot-hom-nay', label: 'Hôm nay', note: 'Một lá cho ngày của bạn', Icon: Sparkles },
  { href: '/rut-la-tarot', label: 'Một lá', note: 'Cho một câu hỏi cụ thể', Icon: CircleDot },
  { href: '/trai-bai-3-la', label: 'Ba lá', note: 'Quá khứ, hiện tại, hướng tới', Icon: Layers },
  { href: '/tarot-yes-no', label: 'Yes / No', note: 'Câu trả lời nghiêng về hướng nào', Icon: HelpCircle }
];

/** Một nhóm duy nhất cho các cách rút bài; bộ bài 78 lá là liên kết phụ. */
export default function TarotToolGroups() {
  return (
    <div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {CHOICES.map(({ href, label, note, Icon }) => (
          <Link key={href} href={href} className="mystic-card p-4 sm:p-5 hover:border-lich transition-colors flex flex-col gap-2">
            <span className="w-10 h-10 rounded-full bg-ink-soft flex items-center justify-center"><Icon size={20} className="text-lich" aria-hidden="true" /></span>
            <span className="font-semibold text-parchment">{label}</span>
            <span className="text-sm text-moon">{note}</span>
          </Link>
        ))}
      </div>
      <p className="mt-4 text-sm"><Link href="/tarot/bo-bai" className="text-lich underline">Xem bộ bài 78 lá và ý nghĩa từng lá</Link></p>
    </div>
  );
}
