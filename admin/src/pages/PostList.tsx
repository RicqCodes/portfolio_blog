import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { usePosts, useDeletePost } from '@/hooks/usePosts';
import Layout from '@/components/Layout/Layout';
import Modal from '@/components/Common/Modal';
import LoadingSpinner from '@/components/Common/LoadingSpinner';
import StatusBadge from '@/components/Common/StatusBadge';
import type { PostFilter } from '@/types/post.types';
import { Eye, Edit, Trash2, Plus, ChevronLeft, ChevronRight } from 'lucide-react';

const VIEWS: { key: string; label: string; filter: PostFilter }[] = [
  { key: 'all', label: 'Everything', filter: {} },
  { key: 'post', label: 'Logbook', filter: { kind: 'post' } },
  { key: 'case-study', label: 'Case studies', filter: { kind: 'case-study' } },
  { key: 'draft', label: 'Drafts', filter: { status: 'draft' } },
];

export default function PostList() {
  const [params, setParams] = useSearchParams();
  const view = VIEWS.find((v) => v.key === (params.get('kind') ?? params.get('view'))) ?? VIEWS[0];
  const [page, setPage] = useState(1);
  const limit = 10;
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [postToDelete, setPostToDelete] = useState<number | null>(null);

  const { data, isLoading, error } = usePosts(page, limit, view.filter);
  const deleteMutation = useDeletePost();

  const handleDeleteClick = (id: number) => {
    setPostToDelete(id);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (postToDelete) {
      await deleteMutation.mutateAsync(postToDelete);
      setDeleteModalOpen(false);
      setPostToDelete(null);
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-20">
          <LoadingSpinner />
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="rounded-xl border border-port/40 bg-port/10 p-4 text-port">
          Could not load posts. Is the API running?
        </div>
      </Layout>
    );
  }

  const totalPages = data ? Math.ceil(data.total / limit) : 0;

  return (
    <Layout>
      {/* Header */}
      <div className="mb-6 sm:mb-8 flex flex-col gap-3 sm:gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="ws-kicker mb-2">The Logbook</p>
          <h1 className="ws-h1">Writing</h1>
          <p className="ws-lede">Logbook posts and project case studies, live and draft.</p>
        </div>
        <Link
          to="/posts/new"
          className="ws-btn ws-btn-primary self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          New post
        </Link>
      </div>

      <div role="tablist" aria-label="Filter posts" className="mb-5 flex w-fit max-w-full gap-1 overflow-x-auto rounded-full border border-line bg-night/70 p-1 [scrollbar-width:none]">
        {VIEWS.map((v) => (
          <button
            key={v.key}
            role="tab"
            aria-selected={v.key === view.key}
            onClick={() => {
              setPage(1);
              setParams(v.key === 'all' ? {} : { view: v.key });
            }}
            className="ws-tab shrink-0 whitespace-nowrap"
          >
            {v.label}
          </button>
        ))}
      </div>

      {/* Posts Table */}
      <div className="ws-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-line">
            <thead className="bg-night/60">
              <tr>
                <th className="px-3 sm:px-6 py-3 sm:py-4 text-left font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-paper/55">
                  Title
                </th>
                <th className="hidden md:table-cell px-6 py-4 text-left font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-paper/55">
                  Slug
                </th>
                <th className="hidden sm:table-cell px-4 sm:px-6 py-3 sm:py-4 text-left font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-paper/55">
                  Views
                </th>
                <th className="hidden lg:table-cell px-6 py-4 text-left font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-paper/55">
                  Tags
                </th>
                <th className="px-3 sm:px-6 py-3 sm:py-4 text-right font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-paper/55">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data?.items.map((post) => (
                <tr key={post.id} className="transition-colors hover:bg-paper/[0.03]">
                  <td className="px-3 sm:px-6 py-3 sm:py-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-paper sm:text-[15px]">{post.title}</span>
                      <StatusBadge status={post.status} />
                      {post.kind === 'case-study' && (
                        <span className="ws-pill">Case study</span>
                      )}
                    </div>
                    {/* Mobile: Show views and tags inline */}
                    <div className="mt-2 flex flex-wrap items-center gap-2 sm:hidden">
                      <span className="flex items-center gap-1 font-mono text-xs text-paper/55">
                        <Eye className="w-3 h-3" />
                        {post.views}
                      </span>
                      {post.tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag.name}
                          className="ws-tag"
                        >
                          {tag.name}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="hidden md:table-cell px-6 py-4">
                    <div className="ws-mono-chip">
                      {post.slug}
                    </div>
                  </td>
                  <td className="hidden sm:table-cell px-4 sm:px-6 py-3 sm:py-4">
                    <div className="flex items-center gap-1.5 font-mono text-sm text-paper/70">
                      <Eye className="w-3 h-3 sm:w-4 sm:h-4" />
                      {post.views}
                    </div>
                  </td>
                  <td className="hidden lg:table-cell px-6 py-4">
                    <div className="flex flex-wrap gap-1.5">
                      {post.tags.map((tag) => (
                        <span
                          key={tag.name}
                          className="ws-tag"
                        >
                          {tag.name}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4">
                    <div className="flex items-center justify-end gap-1 sm:gap-2">
                      <Link
                        to={`/posts/${post.id}`}
                        className="ws-icon-btn p-1.5 sm:p-2"
                        title="View"
                      >
                        <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </Link>
                      <Link
                        to={`/posts/${post.id}/edit`}
                        className="ws-icon-btn p-1.5 sm:p-2"
                        title="Edit"
                      >
                        <Edit className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </Link>
                      <button
                        onClick={() => handleDeleteClick(post.id)}
                        className="ws-icon-btn ws-icon-btn-danger p-1.5 sm:p-2"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {data?.items.length === 0 && (
          <div className="text-center py-8 sm:py-12 px-4">
            <p className="text-sm text-paper/55 sm:text-base">Nothing here yet.</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="mt-4 sm:mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-center font-mono text-xs text-paper/55 sm:text-left">
          Showing <span className="text-paper">{data?.items.length || 0}</span> of{' '}
          <span className="text-paper">{data?.total || 0}</span> posts
        </div>
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="ws-btn ws-btn-secondary ws-btn-sm"
          >
            <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">Previous</span>
            <span className="sm:hidden">Prev</span>
          </button>
          <span className="px-2 font-mono text-xs text-paper/70 sm:px-4">
            {page}/{Math.max(totalPages, 1)}
          </span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={page >= totalPages}
            className="ws-btn ws-btn-secondary ws-btn-sm"
          >
            Next
            <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete post"
      >
        <p className="mb-6 text-paper/70">Delete this post? This cannot be undone.</p>
        <div className="flex justify-end gap-3">
          <button
            onClick={() => setDeleteModalOpen(false)}
            className="ws-btn ws-btn-secondary"
          >
            Cancel
          </button>
          <button
            onClick={confirmDelete}
            className="ws-btn ws-btn-danger"
          >
            Delete post
          </button>
        </div>
      </Modal>
    </Layout>
  );
}
