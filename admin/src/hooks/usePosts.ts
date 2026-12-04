import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { createPost, deletePost, getPost, getPosts, updatePost } from '@/api/posts.api';
import { apiErrorMessage } from '@/lib/apiError';
import type { CreateBlogPostDto, PostFilter, UpdateBlogPostDto } from '@/types/post.types';

export const usePosts = (page: number, limit: number, filter: PostFilter = {}) =>
  useQuery({
    queryKey: ['posts', page, limit, filter],
    queryFn: () => getPosts(page, limit, filter),
  });

export const usePost = (id: number) =>
  useQuery({
    queryKey: ['post', id],
    queryFn: () => getPost(id),
    enabled: Number.isInteger(id) && id > 0,
  });

const useInvalidatePosts = () => {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ['posts'] });
    queryClient.invalidateQueries({ queryKey: ['post'] });
    queryClient.invalidateQueries({ queryKey: ['projects'] });
  };
};

export const useCreatePost = () => {
  const invalidate = useInvalidatePosts();
  return useMutation({
    mutationFn: (data: CreateBlogPostDto) => createPost(data),
    onSuccess: (post) => {
      invalidate();
      toast.success(post.status === 'published' ? 'Published' : 'Draft saved');
    },
    onError: (error) => toast.error(apiErrorMessage(error, 'Could not save the post')),
  });
};

export const useUpdatePost = () => {
  const invalidate = useInvalidatePosts();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateBlogPostDto }) => updatePost(id, data),
    onSuccess: (post) => {
      invalidate();
      toast.success(post.status === 'published' ? 'Saved and live' : 'Draft saved');
    },
    onError: (error) => toast.error(apiErrorMessage(error, 'Could not save the post')),
  });
};

export const useDeletePost = () => {
  const invalidate = useInvalidatePosts();
  return useMutation({
    mutationFn: (id: number) => deletePost(id),
    onSuccess: () => {
      invalidate();
      toast.success('Post deleted');
    },
    onError: (error) => toast.error(apiErrorMessage(error, 'Could not delete the post')),
  });
};
