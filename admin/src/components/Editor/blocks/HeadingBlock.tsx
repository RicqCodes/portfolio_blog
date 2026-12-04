import type { ContentBlockDto } from '@/types/block.types';

interface HeadingBlockProps {
  block: ContentBlockDto;
  onChange: (block: ContentBlockDto) => void;
  onRemove: () => void;
}

export default function HeadingBlock({ block, onChange, onRemove }: HeadingBlockProps) {
  const headingType = block.title?.type || 'h2';
  const headingText = block.title?.text || '';

  return (
    <div className="ws-block">
      <div className="mb-3 flex items-center justify-between">
        <span className="ws-kicker">Heading</span>
        <button
          onClick={onRemove}
          className="ws-block-remove"
          type="button"
        >
          Remove
        </button>
      </div>
      <div className="space-y-2">
        <select
          value={headingType}
          onChange={(e) =>
            onChange({
              ...block,
              title: {
                type: e.target.value as any,
                text: headingText,
              },
            })
          }
          className="ws-field"
        >
          <option value="h1">H1</option>
          <option value="h2">H2</option>
          <option value="h3">H3</option>
          <option value="h4">H4</option>
          <option value="h5">H5</option>
          <option value="h6">H6</option>
          <option value="p">Paragraph</option>
        </select>
        <input
          type="text"
          value={headingText}
          onChange={(e) =>
            onChange({
              ...block,
              title: {
                type: headingType as any,
                text: e.target.value,
              },
            })
          }
          className="ws-field"
          placeholder="Heading"
        />
      </div>
    </div>
  );
}
