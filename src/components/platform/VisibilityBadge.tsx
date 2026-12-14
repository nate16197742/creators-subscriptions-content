import { Globe, Users, Crown, Coins } from 'lucide-react';
import { VISIBILITY_META, type PostVisibility } from '@/data/platform';

const ICONS = { PUBLIC: Globe, FOLLOWERS: Users, SUBSCRIBERS: Crown, PAY_PER_VIEW: Coins };

export default function VisibilityBadge({ visibility, price }: { visibility: PostVisibility; price?: number }) {
  const meta = VISIBILITY_META[visibility];
  const Icon = ICONS[visibility];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold backdrop-blur ${meta.className}`}>
      <Icon className="h-3 w-3" />
      {meta.short}
      {visibility === 'PAY_PER_VIEW' && price ? ` · $${price.toFixed(2)}` : ''}
    </span>
  );
}
