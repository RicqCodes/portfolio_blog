import HelmMark from './HelmMark';

interface WordmarkProps {
  size?: 'sm' | 'lg';
  showTag?: boolean;
}

const SIZES = {
  sm: { mark: 'h-8 w-8', word: 'text-[19px]', gap: 'gap-2.5' },
  lg: { mark: 'h-14 w-14', word: 'text-[34px] sm:text-[40px]', gap: 'gap-4' },
};

export default function Wordmark({ size = 'sm', showTag = true }: WordmarkProps) {
  const s = SIZES[size];
  return (
    <span className={`ws-helm-hover inline-flex items-center ${s.gap} text-paper`}>
      <HelmMark className={s.mark} />
      <span className={`ws-wordmark ${s.word}`}>will ships</span>
      {showTag && (
        <span className="rounded-full border border-amber/40 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-amber">
          admin
        </span>
      )}
    </span>
  );
}
