import apiClient from './client';
import type {
  BlogPostResponseDto,
  CreateBlogPostDto,
  PaginatedBlogPostSummaryDto,
  PostFilter,
  UpdateBlogPostDto,
} from '@/types/post.types';

export const getPosts = async (
  page: number,
  limit: number,
  filter: PostFilter = {},
): Promise<PaginatedBlogPostSummaryDto> => {
  const { data } = await apiClient.get('/admin/posts', { params: { page, limit, ...filter } });
  return data;
};

export const getPost = async (id: number): Promise<BlogPostResponseDto> => {
  const { data } = await apiClient.get(`/admin/posts/${id}`);
  return data;
};

export const createPost = async (post: CreateBlogPostDto): Promise<BlogPostResponseDto> => {
  const { data } = await apiClient.post('/posts', post);
  return data;
};

export const updatePost = async (id: number, post: UpdateBlogPostDto): Promise<BlogPostResponseDto> => {
  const { data } = await apiClient.put(`/posts/${id}`, post);
  return data;
};

export const deletePost = async (id: number): Promise<void> => {
  await apiClient.delete(`/posts/${id}`);
};
