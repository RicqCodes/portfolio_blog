import { useRef, useState } from 'react';
import { deleteImage, uploadImage } from '@/api/upload.api';
import { Upload, Loader2, Trash2, Image as ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';

interface ImageUploadProps {
  onUploadComplete: (url: string) => void;
  currentImageUrl?: string;
  label?: string;
  /** Set when the page shows the image itself, as the screenshot editor does. */
  hidePreview?: boolean;
}

export default function ImageUpload({
  onUploadComplete,
  currentImageUrl,
  label = 'Cover image',
  hidePreview = false,
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(currentImageUrl || '');
  const [uploadedUrl, setUploadedUrl] = useState(currentImageUrl || '');
  const inputIdRef = useRef(
    `image-upload-${Math.random().toString(36).slice(2)}`
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be less than 5MB');
      return;
    }

    try {
      setUploading(true);
      const { url } = await uploadImage(file);
      setPreview(url);
      setUploadedUrl(url);
      onUploadComplete(url);
      toast.success('Image uploaded successfully');
    } catch (error) {
      toast.error('Failed to upload image');
      console.error(error);
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    if (!uploadedUrl) {
      setPreview('');
      onUploadComplete('');
      return;
    }
    try {
      if (uploadedUrl.includes('/uploads/')) {
        await deleteImage(uploadedUrl);
      }
      setPreview('');
      setUploadedUrl('');
      onUploadComplete('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      toast.success('Image removed');
    } catch (error) {
      toast.error('Failed to remove image');
      console.error(error);
    }
  };

  return (
    <div>
      <label className="ws-label">
        {label}
      </label>

      <div className="relative">
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          disabled={uploading}
          id={inputIdRef.current}
          ref={fileInputRef}
          className="hidden"
        />
        {preview ? (
          <div className="rounded-xl border border-line bg-night p-3">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2 text-sm font-medium text-paper/75">
                <ImageIcon className="h-4 w-4 text-amber" />
                Current image
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="ws-btn ws-btn-secondary ws-btn-sm"
                >
                  Replace
                </button>
                <button
                  type="button"
                  onClick={handleRemove}
                  disabled={uploading}
                  className="ws-btn ws-btn-ghost ws-btn-sm text-port/90 hover:bg-port/10 hover:text-port"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            </div>
            {!hidePreview && (
              <img
                src={preview}
                alt="Preview"
                className="w-full max-w-md rounded-xl border border-line"
              />
            )}
          </div>
        ) : (
          <label
            htmlFor={inputIdRef.current}
            className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-4 transition-colors ${
              uploading
                ? 'cursor-not-allowed border-line bg-night'
                : 'border-paper/20 bg-paper/[0.02] hover:border-amber/60 hover:bg-amber/[0.05]'
            }`}
          >
            {uploading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin text-amber" />
                <span className="text-sm font-medium text-paper/75">Uploading…</span>
              </>
            ) : (
              <>
                <Upload className="h-5 w-5 text-amber" />
                <span className="text-sm font-medium text-paper/75">Choose an image</span>
              </>
            )}
          </label>
        )}
      </div>

      <p className="ws-hint mt-2">PNG or JPG, up to 5 MB</p>
    </div>
  );
}
