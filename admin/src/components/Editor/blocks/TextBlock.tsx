import type { ContentBlockDto } from '@/types/block.types';

interface TextBlockProps {
  block: ContentBlockDto;
  onChange: (block: ContentBlockDto) => void;
  onRemove: () => void;
}

export default function TextBlock({ block, onChange, onRemove }: TextBlockProps) {
  return (
    <div className="ws-block">
      <div className="mb-3 flex items-center justify-between">
        <span className="ws-kicker">Text</span>
        <button
          onClick={onRemove}
          className="ws-block-remove"
          type="button"
        >
          Remove
        </button>
      </div>
      <textarea
        value={block.content || ''}
        onChange={(e) => onChange({ ...block, content: e.target.value })}
        className="ws-field resize-y leading-relaxed"
        rows={4}
        placeholder="Write a paragraph"
      />
    </div>
  );
}
