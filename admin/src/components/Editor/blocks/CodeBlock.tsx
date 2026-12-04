import type { ContentBlockDto } from '@/types/block.types';

interface CodeBlockProps {
  block: ContentBlockDto;
  onChange: (block: ContentBlockDto) => void;
  onRemove: () => void;
}

export default function CodeBlock({ block, onChange, onRemove }: CodeBlockProps) {
  return (
    <div className="ws-block">
      <div className="mb-3 flex items-center justify-between">
        <span className="ws-kicker">Code</span>
        <button
          onClick={onRemove}
          className="ws-block-remove"
          type="button"
        >
          Remove
        </button>
      </div>
      <div className="space-y-3">
        <select
          value={block.codeType || 'javascript'}
          onChange={(e) => onChange({ ...block, codeType: e.target.value })}
          className="ws-field"
        >
          <option value="javascript">JavaScript</option>
          <option value="typescript">TypeScript</option>
          <option value="python">Python</option>
          <option value="java">Java</option>
          <option value="cpp">C++</option>
          <option value="csharp">C#</option>
          <option value="html">HTML</option>
          <option value="css">CSS</option>
          <option value="bash">Bash</option>
          <option value="json">JSON</option>
        </select>
        <textarea
          value={block.content || ''}
          onChange={(e) => onChange({ ...block, content: e.target.value })}
          className="ws-field resize-y bg-ink font-mono text-[13px] leading-relaxed"
          rows={8}
          placeholder="Paste code"
        />
      </div>
    </div>
  );
}
