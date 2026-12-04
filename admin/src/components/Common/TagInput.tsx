import { useMemo, useState } from "react";
import { X, Plus } from "lucide-react";
import type { TagDto } from "@/types/tag.types";
import { useTags } from "@/hooks/useTags";

interface TagInputProps {
  tags: TagDto[];
  onChange: (tags: TagDto[]) => void;
}

export default function TagInput({ tags, onChange }: TagInputProps) {
  const [input, setInput] = useState('');
  const { data: existingTags = [] } = useTags();

  const normalizeTag = (value: string) => value.trim().toLowerCase();

  const suggestions = useMemo(() => {
    const query = normalizeTag(input);
    if (!query) return [];
    return existingTags
      .filter((tag) => normalizeTag(tag.name).includes(query))
      .filter(
        (tag) => !tags.some((selected) => normalizeTag(selected.name) === normalizeTag(tag.name))
      )
      .slice(0, 6);
  }, [existingTags, input, tags]);

  const addTag = () => {
    const normalized = normalizeTag(input);
    if (normalized && !tags.find((t) => normalizeTag(t.name) === normalized)) {
      const existing = existingTags.find((tag) => normalizeTag(tag.name) === normalized);
      onChange([...tags, { name: existing?.name || input.trim() }]);
      setInput('');
    }
  };

  const removeTag = (tagName: string) => {
    onChange(tags.filter((t) => t.name !== tagName));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };

  const addSuggestedTag = (tagName: string) => {
    const normalized = normalizeTag(tagName);
    if (!tags.find((t) => normalizeTag(t.name) === normalized)) {
      onChange([...tags, { name: tagName }]);
    }
    setInput('');
  };

  return (
    <div>
      <label className="ws-label">
        Tags
      </label>
      {tags.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag.name}
              className="ws-tag py-1 text-[13px]"
            >
              {tag.name}
              <button
                type="button"
                onClick={() => removeTag(tag.name)}
                className="ml-0.5 rounded-full p-0.5 text-ink/60 transition-colors hover:bg-ink/10 hover:text-ink"
                aria-label={`Remove ${tag.name}`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add a tag"
          className="ws-field flex-1"
        />
        <button
          type="button"
          onClick={addTag}
          className="ws-btn ws-btn-secondary h-11"
        >
          <Plus className="w-4 h-4" />
          Add
        </button>
      </div>
      {suggestions.length > 0 && (
        <div className="mt-2 overflow-hidden rounded-xl border border-line bg-night">
          {suggestions.map((tag) => (
            <button
              key={tag.name}
              type="button"
              onClick={() => addSuggestedTag(tag.name)}
              className="w-full px-4 py-2 text-left text-sm text-paper/80 transition-colors hover:bg-paper/[0.06] hover:text-paper"
            >
              {tag.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
