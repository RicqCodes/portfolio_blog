import type { PublishStatus } from '@/types/post.types';

export default function StatusBadge({ status }: { status: PublishStatus }) {
  const isLive = status === 'published';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-semibold ${
        isLive
          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
          : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${isLive ? 'bg-emerald-500' : 'bg-amber-500'}`} aria-hidden="true" />
      {isLive ? 'Live' : 'Draft'}
    </span>
  );
}
