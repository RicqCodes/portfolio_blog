import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTags, useCreateTag, useDeleteTag } from '@/hooks/useTags';
import { tagSchema, type TagFormData } from '@/lib/validations';
import Layout from '@/components/Layout/Layout';
import Button from '@/components/Common/Button';
import Modal from '@/components/Common/Modal';
import LoadingSpinner from '@/components/Common/LoadingSpinner';
import { Trash2 } from 'lucide-react';

export default function TagManagement() {
  const { data: tags, isLoading } = useTags();
  const createMutation = useCreateTag();
  const deleteMutation = useDeleteTag();

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [tagToDelete, setTagToDelete] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TagFormData>({
    resolver: zodResolver(tagSchema),
  });

  const onSubmit = async (data: TagFormData) => {
    await createMutation.mutateAsync(data.name.trim());
    reset();
  };

  const handleDeleteClick = (tagName: string) => {
    setTagToDelete(tagName);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (tagToDelete) {
      await deleteMutation.mutateAsync(tagToDelete);
      setDeleteModalOpen(false);
      setTagToDelete(null);
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <LoadingSpinner />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-6 sm:mb-8">
        <p className="ws-kicker mb-2">Luggage tags</p>
        <h1 className="ws-h1">Tags</h1>
        <p className="ws-lede">The tags Logbook posts can carry.</p>
      </div>

      {/* Create Tag Form */}
      <div className="ws-panel mb-6 p-4 sm:p-6">
        <h2 className="ws-h2 mb-4">New tag</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1">
              <input
                type="text"
                {...register('name')}
                placeholder="Tag name"
                className={`ws-field ${errors.name ? 'ws-field-error' : ''}`}
                aria-invalid={errors.name ? 'true' : 'false'}
                aria-describedby={errors.name ? 'tag-name-error' : undefined}
              />
            </div>
            <Button type="submit" disabled={isSubmitting} className="whitespace-nowrap w-full sm:w-auto">
              {isSubmitting ? 'Adding…' : 'Add tag'}
            </Button>
          </div>
          {errors.name && (
            <p id="tag-name-error" className="text-sm text-port" role="alert">
              {errors.name.message}
            </p>
          )}
        </form>
      </div>

      {/* Tags List */}
      <div className="ws-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-line">
            <thead className="bg-night/60">
              <tr>
                <th className="px-4 py-3 text-left font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-paper/55 sm:px-6 sm:py-4">
                  Tag
                </th>
                <th className="px-4 py-3 text-right font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-paper/55 sm:px-6 sm:py-4">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {tags?.map((tag) => (
                <tr key={tag.name} className="transition-colors hover:bg-paper/[0.03]">
                  <td className="px-4 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                    <span className="ws-tag py-1 text-[13px]">
                      {tag.name}
                    </span>
                  </td>
                  <td className="px-4 sm:px-6 py-3 sm:py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => handleDeleteClick(tag.name)}
                      className="ws-icon-btn ws-icon-btn-danger gap-1.5 text-xs font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      <span className="hidden sm:inline">Delete</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {tags?.length === 0 && (
          <div className="py-8 text-center text-sm text-paper/55">
            No tags yet.
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete tag"
      >
        <p className="mb-6 text-paper/70">Delete this tag? This cannot be undone.</p>
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
          <Button variant="secondary" onClick={() => setDeleteModalOpen(false)} className="w-full sm:w-auto">
            Cancel
          </Button>
          <Button variant="danger" onClick={confirmDelete} className="w-full sm:w-auto">
            Delete
          </Button>
        </div>
      </Modal>
    </Layout>
  );
}
