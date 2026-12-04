interface DividerBlockProps {
  onRemove: () => void;
}

export default function DividerBlock({ onRemove }: DividerBlockProps) {
  return (
    <div className="ws-block">
      <div className="mb-3 flex items-center justify-between">
        <span className="ws-kicker">Divider</span>
        <button
          onClick={onRemove}
          className="ws-block-remove"
          type="button"
        >
          Remove
        </button>
      </div>
      <hr className="border-t border-dashed border-paper/30" />
    </div>
  );
}
