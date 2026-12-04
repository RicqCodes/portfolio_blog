import type { ContentBlockDto } from '@/types/block.types';
import ImageUpload from '@/components/Common/ImageUpload';
import { deleteImage } from '@/api/upload.api';
import toast from 'react-hot-toast';

interface ImageBlockProps {
  block: ContentBlockDto;
  onChange: (block: ContentBlockDto) => void;
  onRemove: () => void;
}

export default function ImageBlock({ block, onChange, onRemove }: ImageBlockProps) {
  const handleRemove = async () => {
    if (block.imageUrl?.includes('/uploads/')) {
      try {
        await deleteImage(block.imageUrl);
      } catch (error) {
        toast.error('Failed to remove image');
        console.error(error);
        return;
      }
    }
    onRemove();
  };

  return (
    <div className="ws-block">
      <div className="mb-3 flex items-center justify-between">
        <span className="ws-kicker">Image</span>
        <button
          onClick={handleRemove}
          className="ws-block-remove"
          type="button"
        >
          Remove
        </button>
      </div>
      <div className="space-y-4">
        <ImageUpload
          onUploadComplete={(url) => onChange({ ...block, imageUrl: url })}
          currentImageUrl={block.imageUrl}
          label="Image"
        />
        <input
          type="text"
          value={block.content || ''}
          onChange={(e) => onChange({ ...block, content: e.target.value })}
          placeholder="Caption (optional)"
          className="ws-field"
        />
      </div>
    </div>
  );
}
