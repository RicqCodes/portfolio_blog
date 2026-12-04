import { useNavigate, useParams } from 'react-router-dom';
import Layout from '@/components/Layout/Layout';
import LoadingSpinner from '@/components/Common/LoadingSpinner';
import PostEditorForm from '@/components/Post/PostEditorForm';
import { usePost, useUpdatePost } from '@/hooks/usePosts';

export default function PostEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: post, isLoading } = usePost(Number(id));
  const updateMutation = useUpdatePost();

  if (isLoading) {
    return <Layout><LoadingSpinner /></Layout>;
  }
  if (!post) {
    return <Layout><p className="text-red-600 dark:text-red-400">That post does not exist. It may have been deleted.</p></Layout>;
  }

  return (
    <Layout>
      <PostEditorForm
        key={`${post.id}-${post.updatedAt}`}
        isNew={false}
        isSaving={updateMutation.isPending}
        initial={{
          title: post.title,
          slug: post.slug,
          kind: post.kind,
          status: post.status,
          coverImage: post.coverImage,
          tags: post.tags.map((tag) => ({ name: tag.name })),
          contentBlocks: post.contentBlocks ?? [],
        }}
        onCancel={() => navigate(post.kind === 'case-study' ? '/posts?kind=case-study' : '/posts')}
        onSave={async (data) => {
          await updateMutation.mutateAsync({ id: post.id, data });
        }}
      />
    </Layout>
  );
}
