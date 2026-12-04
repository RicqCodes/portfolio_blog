import type { ContentBlockDto } from './block.types';
import type { TagDto, TagResponseDto } from './tag.types';

export type PublishStatus = 'draft' | 'published';
export type PostKind = 'post' | 'case-study';

export interface CreateBlogPostDto {
  title: string;
  slug?: string;
  status: PublishStatus;
  kind: PostKind;
  coverImage?: string | null;
  contentBlocks: ContentBlockDto[];
  tags: TagDto[];
}

export type UpdateBlogPostDto = Partial<CreateBlogPostDto>;

export interface BlogPostSummaryDto {
  id: number;
  title: string;
  slug: string;
  coverImage: string;
  status: PublishStatus;
  kind: PostKind;
  publishedAt: string | null;
  readTime: number;
  views: number;
  tags: TagResponseDto[];
  createdAt: string;
  updatedAt: string;
}

export interface BlogPostResponseDto extends BlogPostSummaryDto {
  contentBlocks: ContentBlockDto[];
}

export interface PaginatedBlogPostSummaryDto {
  items: BlogPostSummaryDto[];
  total: number;
  page: number;
  limit: number;
}

export interface PostFilter {
  status?: PublishStatus;
  kind?: PostKind;
}
