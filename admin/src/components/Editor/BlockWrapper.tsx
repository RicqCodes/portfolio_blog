import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { ReactNode } from 'react';

interface BlockWrapperProps {
  id: string;
  children: ReactNode;
}

export default function BlockWrapper({ id, children }: BlockWrapperProps) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} className="relative group">
      <div
        {...attributes}
        {...listeners}
        className="absolute bottom-0 left-0 top-0 flex w-8 cursor-move items-center justify-center opacity-40 transition-opacity group-hover:opacity-100"
      >
        <div className="text-paper/60 hover:text-amber">
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 8h16M4 16h16"
            />
          </svg>
        </div>
      </div>
      <div className="ml-10">{children}</div>
    </div>
  );
}
