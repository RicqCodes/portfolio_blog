import { CONTAINER_PAINT, type ContainerColor } from '@/types/project.types';

/** A small container side in the project's paint, with its number stencilled on. */
export default function ContainerChip({ color, code }: { color: ContainerColor; code: string }) {
  const paint = CONTAINER_PAINT[color];
  return (
    <span
      className="inline-flex h-9 w-24 shrink-0 items-center justify-center rounded-[3px] font-mono text-[11px] font-bold tracking-wider"
      style={{
        background: `repeating-linear-gradient(90deg, ${paint.side} 0 7px, rgba(0,0,0,0.18) 7px 8px)`,
        color: paint.text,
      }}
    >
      {code || '— ——'}
    </span>
  );
}
