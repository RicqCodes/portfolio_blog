import { useState, type MouseEvent } from 'react';
import { Crosshair, MessageSquarePlus, X } from 'lucide-react';
import type { Annotation } from '@/types/project.types';

interface ScreenshotEditorProps {
  image: string;
  focus: string | null;
  annotations: Annotation[];
  onFocusChange: (focus: string) => void;
  onAnnotationsChange: (annotations: Annotation[]) => void;
}

type Mode = 'callout' | 'focus';
const MAX_CALLOUTS = 6;

const round1 = (n: number) => Math.round(n * 10) / 10;

const parseFocus = (focus: string | null): { x: number; y: number } => {
  const match = /^(\d+)% (\d+)%$/.exec(focus ?? '');
  return match ? { x: Number(match[1]), y: Number(match[2]) } : { x: 50, y: 50 };
};

/** Click the screenshot to drop a numbered callout, or switch to set where the card crop centres. */
export default function ScreenshotEditor({ image, focus, annotations, onFocusChange, onAnnotationsChange }: ScreenshotEditorProps) {
  const [mode, setMode] = useState<Mode>('callout');
  const point = parseFocus(focus);

  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 100;
    const y = ((event.clientY - box.top) / box.height) * 100;
    if (mode === 'focus') return onFocusChange(`${Math.round(x)}% ${Math.round(y)}%`);
    if (annotations.length >= MAX_CALLOUTS) return;
    onAnnotationsChange([...annotations, { x: round1(x), y: round1(y), text: '' }]);
  };

  const editText = (index: number, text: string) =>
    onAnnotationsChange(annotations.map((a, i) => (i === index ? { ...a, text } : a)));
  const removeAt = (index: number) => onAnnotationsChange(annotations.filter((_, i) => i !== index));

  const modeButton = (value: Mode, label: string, Icon: typeof Crosshair) => (
    <button
      type="button"
      aria-pressed={mode === value}
      onClick={() => setMode(value)}
      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold ${
        mode === value ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
      }`}
    >
      <Icon className="h-4 w-4" /> {label}
    </button>
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1">
        {modeButton('callout', 'Add callout', MessageSquarePlus)}
        {modeButton('focus', 'Set crop focus', Crosshair)}
        <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">
          {mode === 'callout'
            ? `Click the screenshot where a note should point (${annotations.length}/${MAX_CALLOUTS}).`
            : 'Click the part that must stay in view when the card crops the image.'}
        </span>
      </div>

      <div
        role="button"
        tabIndex={-1}
        aria-label={mode === 'callout' ? 'Screenshot: click to add a callout' : 'Screenshot: click to set crop focus'}
        onClick={onClick}
        className={`relative select-none overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 ${mode === 'focus' ? 'cursor-crosshair' : 'cursor-copy'}`}
      >
        <img src={image} alt="" className="block w-full" draggable={false} />
        {annotations.map((a, i) => (
          <span
            key={i}
            className="absolute flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-amber-400 text-xs font-bold text-gray-900 shadow ring-2 ring-white"
            style={{ left: `${a.x}%`, top: `${a.y}%` }}
          >
            {i + 1}
          </span>
        ))}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-white shadow-[0_0_0_1px_rgba(0,0,0,0.5)]"
          style={{ left: `${point.x}%`, top: `${point.y}%` }}
        />
      </div>

      {annotations.length > 0 && (
        <ol className="space-y-2">
          {annotations.map((a, i) => (
            <li key={i} className="flex items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-400 text-xs font-bold text-gray-900">{i + 1}</span>
              <input
                value={a.text}
                maxLength={160}
                onChange={(e) => editText(i, e.target.value)}
                placeholder="What should a visitor notice here?"
                aria-label={`Callout ${i + 1} text`}
                className="h-10 flex-1 rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
              />
              <button type="button" onClick={() => removeAt(i)} aria-label={`Remove callout ${i + 1}`} className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/30">
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
