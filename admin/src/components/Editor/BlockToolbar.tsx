import type { ContentBlockType } from '@/types/block.types';
import { useState } from 'react';
import { Code2, Heading, Image, List, Minus, Plus, Type, type LucideIcon } from 'lucide-react';

interface BlockToolbarProps {
  onAddBlock: (type: ContentBlockType) => void;
}

const BLOCK_TYPES: { type: ContentBlockType; label: string; icon: LucideIcon }[] = [
  { type: 'text', label: 'Text', icon: Type },
  { type: 'heading', label: 'Heading', icon: Heading },
  { type: 'image', label: 'Image', icon: Image },
  { type: 'code', label: 'Code', icon: Code2 },
  { type: 'list', label: 'List', icon: List },
  { type: 'divider', label: 'Divider', icon: Minus },
];

export default function BlockToolbar({ onAddBlock }: BlockToolbarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleAddBlock = (type: ContentBlockType) => {
    onAddBlock(type);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-paper/20 px-4 py-3 text-sm font-semibold text-paper/65 transition-colors hover:border-amber/60 hover:bg-amber/[0.05] hover:text-paper"
      >
        <Plus className="h-4 w-4 text-amber" aria-hidden="true" />
        Add block
      </button>

      {isOpen && (
        <div className="absolute top-full z-10 mt-2 w-full rounded-xl border border-line bg-night-2 p-2 shadow-[0_24px_40px_-20px_rgba(0,0,0,0.9)]">
          <div className="grid grid-cols-2 gap-1 sm:grid-cols-3">
            {BLOCK_TYPES.map(({ type, label, icon: Icon }) => (
              <button
                key={type}
                type="button"
                onClick={() => handleAddBlock(type)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-paper/85 transition-colors hover:bg-paper/[0.07] hover:text-paper"
              >
                <Icon className="h-4 w-4 text-amber" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
