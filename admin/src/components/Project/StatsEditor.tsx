import { Plus, X } from 'lucide-react';
import type { CargoStat } from '@/types/project.types';

const MAX_STATS = 4;
const INPUT = 'h-10 rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100';

export default function StatsEditor({ stats, onChange }: { stats: CargoStat[]; onChange: (stats: CargoStat[]) => void }) {
  const edit = (index: number, change: Partial<CargoStat>) =>
    onChange(stats.map((s, i) => (i === index ? { ...s, ...change } : s)));

  return (
    <div className="space-y-2">
      {stats.map((stat, i) => (
        <div key={i} className="flex items-center gap-2">
          <input className={`${INPUT} w-28 font-semibold`} value={stat.value} maxLength={24} placeholder="$1.2B"
            aria-label={`Stat ${i + 1} figure`} onChange={(e) => edit(i, { value: e.target.value })} />
          <input className={`${INPUT} flex-1`} value={stat.label} maxLength={80} placeholder="lifetime trading volume"
            aria-label={`Stat ${i + 1} label`} onChange={(e) => edit(i, { label: e.target.value })} />
          <button type="button" aria-label={`Remove stat ${i + 1}`} onClick={() => onChange(stats.filter((_, j) => j !== i))}
            className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/30">
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
      {stats.length < MAX_STATS && (
        <button type="button" onClick={() => onChange([...stats, { value: '', label: '' }])}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700">
          <Plus className="h-4 w-4" /> Add a stat
        </button>
      )}
    </div>
  );
}
