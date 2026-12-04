import type { PublishStatus } from '@/types/post.types';

export default function StatusBadge({ status }: { status: PublishStatus }) {
  const isLive = status === 'published';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] ${
        isLive ? 'border-starboard/30 bg-starboard/10 text-starboard' : 'border-amber/30 bg-amber/10 text-amber'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${isLive ? 'bg-starboard shadow-[0_0_6px_#a6f05a]' : 'bg-amber'}`}
        aria-hidden="true"
      />
      {isLive ? 'Live' : 'Draft'}
    </span>
  );
}
