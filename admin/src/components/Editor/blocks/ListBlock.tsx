import { useState } from 'react';
import { X, Plus } from 'lucide-react';
import type { ContentBlockDto } from '@/types/block.types';

interface ListBlockProps {
  block: ContentBlockDto;
  onChange: (block: ContentBlockDto) => void;
  onRemove: () => void;
}

export default function ListBlock({ block, onChange, onRemove }: ListBlockProps) {
  const [newItem, setNewItem] = useState('');
  const listType = block.list?.type || 'unordered';
  const items = block.list?.content || [];

  const addItem = () => {
    if (newItem.trim()) {
      onChange({
        ...block,
        list: {
          type: listType,
          content: [...items, newItem.trim()],
        },
      });
      setNewItem('');
    }
  };

  const removeItem = (index: number) => {
    onChange({
      ...block,
      list: {
        type: listType,
        content: items.filter((_, i) => i !== index),
      },
    });
  };

  return (
    <div className="ws-block">
      <div className="mb-3 flex items-center justify-between">
        <span className="ws-kicker">List</span>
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
          value={listType}
          onChange={(e) =>
            onChange({
              ...block,
              list: {
                type: e.target.value as 'ordered' | 'unordered',
                content: items,
              },
            })
          }
          className="ws-field"
        >
          <option value="unordered">Unordered (bullets)</option>
          <option value="ordered">Ordered (numbers)</option>
        </select>

        {items.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <span className="w-6 text-center font-mono text-sm text-amber">
              {listType === 'ordered' ? `${index + 1}.` : '•'}
            </span>
            <input
              type="text"
              value={item}
              onChange={(e) => {
                const newItems = [...items];
                newItems[index] = e.target.value;
                onChange({
                  ...block,
                  list: { type: listType, content: newItems },
                });
              }}
              className="ws-field h-10 flex-1"
            />
            <button
              onClick={() => removeItem(index)}
              className="ws-icon-btn ws-icon-btn-danger p-1.5"
              type="button"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}

        <div className="flex gap-2 pt-2">
          <input
            type="text"
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addItem())}
            placeholder="Add an item"
            className="ws-field flex-1"
          />
          <button
            onClick={addItem}
            type="button"
            className="ws-btn ws-btn-secondary h-11"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </div>
      </div>
    </div>
  );
}
