import HelmMark from '@/components/Brand/HelmMark';

export default function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-paper/70" role="status">
      <HelmMark className="h-10 w-10 animate-[spin_2.4s_linear_infinite]" />
      <span className="font-mono text-xs uppercase tracking-[0.18em]">Loading</span>
    </div>
  );
}
