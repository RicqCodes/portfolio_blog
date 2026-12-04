import { useParams, useNavigate } from 'react-router-dom';
import { usePost } from '@/hooks/usePosts';
import Layout from '@/components/Layout/Layout';
import Button from '@/components/Common/Button';
import PostPreview from '@/components/Preview/PostPreview';
import LoadingSpinner from '@/components/Common/LoadingSpinner';

export default function PostView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: post, isLoading, error } = usePost(Number(id));

  if (isLoading) {
    return (
      <Layout>
        <LoadingSpinner />
      </Layout>
    );
  }

  if (error || !post) {
    return (
      <Layout>
        <p className="text-port">That post does not exist. It may have been deleted.</p>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-6 sm:mb-8 flex flex-col gap-3 sm:gap-4">
        <div>
          <p className="ws-kicker">Preview</p>
          <h1 className="ws-h1 mt-2">View post</h1>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <Button onClick={() => navigate(`/posts/${post.id}/edit`)} className="w-full sm:w-auto">
            Edit post
          </Button>
          <Button variant="secondary" onClick={() => navigate('/posts')} className="w-full sm:w-auto">
            Back to list
          </Button>
        </div>
      </div>

      <div className="ws-panel mx-auto mb-6 max-w-4xl p-4 sm:p-5">
        <div className="grid grid-cols-2 gap-4 text-sm text-paper/80 sm:grid-cols-4">
          <div>
            <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-paper/50">Slug</span>
            <span className="break-all font-mono text-xs">{post.slug}</span>
          </div>
          <div>
            <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-paper/50">Views</span>
            {post.views}
          </div>
          <div>
            <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-paper/50">Read time</span>
            {post.readTime} min
          </div>
          <div>
            <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-paper/50">Created</span>
            {new Date(post.createdAt).toLocaleDateString()}
          </div>
        </div>
      </div>

      <PostPreview post={post} />
    </Layout>
  );
}
