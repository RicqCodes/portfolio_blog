import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/Layout/Layout';
import PostEditorForm from '@/components/Post/PostEditorForm';
import { useCreatePost } from '@/hooks/usePosts';

export default function PostCreate() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const createMutation = useCreatePost();
  const kind = params.get('kind') === 'case-study' ? 'case-study' : 'post';

  return (
    <Layout>
      <PostEditorForm
        isNew
        isSaving={createMutation.isPending}
        initial={{ title: '', slug: '', kind, status: 'draft', coverImage: '', tags: [], contentBlocks: [] }}
        onCancel={() => navigate('/posts')}
        onSave={async (post) => {
          const created = await createMutation.mutateAsync(post);
          navigate(`/posts/${created.id}/edit`, { replace: true });
        }}
      />
    </Layout>
  );
}
