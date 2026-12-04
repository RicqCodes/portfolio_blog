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
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 text-red-700 dark:text-red-400">
          Error loading posts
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
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Writing</h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-1">Logbook posts and project case studies, live and draft</p>
        </div>
        <Link
          to="/posts/new"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white rounded-lg font-semibold text-sm shadow-lg hover:shadow-xl transition-all"
        >
          <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="whitespace-nowrap">New post</span>
        </Link>
      </div>

      <div role="tablist" aria-label="Filter posts" className="mb-4 flex flex-wrap gap-1">
        {VIEWS.map((v) => (
          <button
            key={v.key}
            role="tab"
            aria-selected={v.key === view.key}
            onClick={() => {
              setPage(1);
              setParams(v.key === 'all' ? {} : { view: v.key });
            }}
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
              v.key === view.key
                ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900'
                : 'text-gray-600 dark:text-gray-300 hover:bg-white/70 dark:hover:bg-gray-800'
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>

      {/* Posts Table */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-xl sm:rounded-2xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50/50 dark:bg-gray-900/50">
              <tr>
                <th className="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  Title
                </th>
                <th className="hidden md:table-cell px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  Slug
                </th>
                <th className="hidden sm:table-cell px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  Views
                </th>
                <th className="hidden lg:table-cell px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  Tags
                </th>
                <th className="px-3 sm:px-6 py-3 sm:py-4 text-right text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white/50 dark:bg-gray-800/50 divide-y divide-gray-200 dark:divide-gray-700">
              {data?.items.map((post) => (
                <tr key={post.id} className="hover:bg-violet-50/30 dark:hover:bg-violet-900/20 transition-colors">
                  <td className="px-3 sm:px-6 py-3 sm:py-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-gray-100">{post.title}</span>
                      <StatusBadge status={post.status} />
                      {post.kind === 'case-study' && (
                        <span className="rounded-full border border-gray-300 dark:border-gray-600 px-2 py-0.5 text-xs text-gray-600 dark:text-gray-300">
                          Case study
                        </span>
                      )}
                    </div>
                    {/* Mobile: Show views and tags inline */}
                    <div className="sm:hidden flex flex-wrap gap-1 mt-1">
                      <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {post.views}
                      </span>
                      {post.tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag.name}
                          className="px-1.5 py-0.5 bg-violet-100 dark:bg-violet-900/50 text-violet-700 dark:text-violet-300 rounded text-xs font-medium"
                        >
                          {tag.name}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="hidden md:table-cell px-6 py-4">
                    <div className="text-xs text-gray-600 dark:text-gray-400 font-mono bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded inline-block">
                      {post.slug}
                    </div>
                  </td>
                  <td className="hidden sm:table-cell px-4 sm:px-6 py-3 sm:py-4">
                    <div className="flex items-center gap-1.5 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                      <Eye className="w-3 h-3 sm:w-4 sm:h-4" />
                      {post.views}
                    </div>
                  </td>
                  <td className="hidden lg:table-cell px-6 py-4">
                    <div className="flex flex-wrap gap-1.5">
                      {post.tags.map((tag) => (
                        <span
                          key={tag.name}
                          className="px-2 py-1 bg-violet-100 dark:bg-violet-900/50 text-violet-700 dark:text-violet-300 rounded-md text-xs font-medium"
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
                        className="p-1.5 sm:p-2 text-gray-600 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-900/30 rounded-lg transition-all"
                        title="View"
                      >
                        <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </Link>
                      <Link
                        to={`/posts/${post.id}/edit`}
                        className="p-1.5 sm:p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-all"
                        title="Edit"
                      >
                        <Edit className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </Link>
                      <button
                        onClick={() => handleDeleteClick(post.id)}
                        className="p-1.5 sm:p-2 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-all"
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
            <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400">Nothing here yet.</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="mt-4 sm:mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 text-center sm:text-left">
          Showing <span className="font-semibold">{data?.items.length || 0}</span> of{' '}
          <span className="font-semibold">{data?.total || 0}</span> posts
        </div>
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="inline-flex items-center gap-1 px-3 sm:px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 font-medium text-xs sm:text-sm hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">Previous</span>
            <span className="sm:hidden">Prev</span>
          </button>
          <span className="px-2 sm:px-4 py-2 text-xs sm:text-sm text-gray-700 dark:text-gray-300 font-medium">
            {page}/{Math.max(totalPages, 1)}
          </span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={page >= totalPages}
            className="inline-flex items-center gap-1 px-3 sm:px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 font-medium text-xs sm:text-sm hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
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
        title="Delete Post"
      >
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Are you sure you want to delete this post? This action cannot be undone.
        </p>
        <div className="flex justify-end gap-3">
          <button
            onClick={() => setDeleteModalOpen(false)}
            className="px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-semibold transition-all"
          >
            Cancel
          </button>
          <button
            onClick={confirmDelete}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-all"
          >
            Delete Post
          </button>
        </div>
      </Modal>
    </Layout>
  );
}
