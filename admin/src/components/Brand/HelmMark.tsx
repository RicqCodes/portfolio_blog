const HANDLES: readonly [number, number][] = [[0, -45], [0, 45], [-45, 0], [45, 0], [-32, -32], [32, 32], [32, -32], [-32, 32]];

interface HelmMarkProps {
  className?: string;
}

/** The Will Ships helm, drawn the same way as on the site. */
export default function HelmMark({ className = '' }: HelmMarkProps) {
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden="true" className={`ws-helm shrink-0 overflow-visible ${className}`}>
      <g className="ws-helm-wheel" fill="none" stroke="currentColor">
        <circle r="30" strokeWidth="6" />
        <path
          strokeWidth="5"
          strokeLinecap="round"
          d="M0 -9 V-44 M0 9 V44 M-9 0 H-44 M9 0 H44 M-6.4 -6.4 L-31 -31 M6.4 6.4 L31 31 M6.4 -6.4 L31 -31 M-6.4 6.4 L-31 31"
        />
        {HANDLES.map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="4.6" fill="currentColor" stroke="none" />)}
        <circle r="11" strokeWidth="6" />
      </g>
      <circle r="5.6" className="fill-amber" />
    </svg>
  );
}
