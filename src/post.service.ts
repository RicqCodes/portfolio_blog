import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateBlogPostDto } from './dto/post.dto';
import { UpdateBlogPostDto } from './dto/post-update.dto';
import { BlogPost } from './entity/post.entity';
import { ContentBlock } from './entity/block.entity';
import { Tag } from './entity/tag.entity';
import { EntityManager, In, Repository } from 'typeorm';
import { Helper } from './helperClass';
import { ContentBlockDto } from './dto/content.dto';
import { PostKind, PublishStatus } from './types/publishing.types';

export interface PostFilter {
  status?: PublishStatus;
  kind?: PostKind;
}

/** The first publish sets the date; going back to draft and out again keeps it. */
export function publishedAtFor(status: PublishStatus, current: Date | null): Date | null {
  if (current) return current;
  return status === 'published' ? new Date() : null;
}

@Injectable()
export class PostService {
  constructor(
    @InjectRepository(BlogPost)
    private readonly blogPostRepository: Repository<BlogPost>,
  ) {}

  private createContentBlock(
    blockDto: ContentBlockDto,
    order: number,
    blogPost: BlogPost,
  ): ContentBlock {
    const contentBlock = new ContentBlock();
    contentBlock.type = blockDto.type;
    contentBlock.order = order;

    switch (blockDto.type) {
      case 'text':
        contentBlock.content = blockDto.content;
        if (blockDto.links) {
          contentBlock.links = blockDto.links;
        }
        break;
      case 'heading':
        contentBlock.title = blockDto.title;
        break;
      case 'divider':
        contentBlock.content = blockDto.content;
        break;
      case 'image':
        contentBlock.imageUrl = blockDto.imageUrl;
        contentBlock.content = blockDto.content;
        break;
      case 'video':
        contentBlock.content = blockDto.content;
        break;
      case 'code':
        contentBlock.codeType = blockDto.codeType;
        contentBlock.content = blockDto.content;
        break;
      case 'list':
        contentBlock.list = blockDto.list;
        if (blockDto.links) {
          contentBlock.links = blockDto.links;
        }
        break;
      default:
        throw new BadRequestException(
          `Unknown content block type: ${blockDto.type}`,
        );
    }

    contentBlock.blogPost = blogPost;
    return contentBlock;
  }
  /** Tags are matched by name; missing ones are created. The post side owns the join table. */
  private async resolveTags(manager: EntityManager, names: string[]): Promise<Tag[]> {
    const unique = [...new Set(names.map((name) => name.trim()).filter(Boolean))];
    if (!unique.length) return [];
    const tagRepository = manager.getRepository(Tag);
    const existing = await tagRepository.find({ where: { name: In(unique) } });
    const known = new Set(existing.map((tag) => tag.name));
    const created = await tagRepository.save(
      unique.filter((name) => !known.has(name)).map((name) => tagRepository.create({ name })),
    );
    return [...existing, ...created];
  }

  private async replaceBlocks(
    manager: EntityManager,
    post: BlogPost,
    blocks: ContentBlockDto[],
  ): Promise<ContentBlock[]> {
    const contentBlockRepository = manager.getRepository(ContentBlock);
    await contentBlockRepository
      .createQueryBuilder()
      .delete()
      .where('"blogPostId" = :postId', { postId: post.id })
      .execute();
    return contentBlockRepository.save(
      blocks.map((blockDto, index) => this.createContentBlock(blockDto, index + 1, post)),
    );
  }

  private async findWithRelations(manager: EntityManager, id: number): Promise<BlogPost> {
    const post = await manager.getRepository(BlogPost).findOne({
      where: { id },
      relations: { tags: true, contentBlocks: true },
      order: { contentBlocks: { order: 'ASC' } },
    });
    if (!post) throw new NotFoundException(`Blog post with ID ${id} not found`);
    return post;
  }

  async createBlogPost(dto: CreateBlogPostDto): Promise<BlogPost> {
    return this.blogPostRepository.manager.transaction(async (manager) => {
      const repository = manager.getRepository(BlogPost);
      const status = dto.status ?? 'published';
      const saved = await repository.save(
        repository.create({
          title: dto.title,
          slug: dto.slug,
          coverImage: dto.coverImage || null,
          status,
          kind: dto.kind ?? 'post',
          publishedAt: publishedAtFor(status, null),
          readTime: Helper.calculateReadingTime(dto.contentBlocks),
          tags: await this.resolveTags(manager, dto.tags.map((tag) => tag.name)),
        }),
      );
      await this.replaceBlocks(manager, saved, dto.contentBlocks);
      return this.findWithRelations(manager, saved.id);
    });
  }

  async getAllBlogPosts(
    page: number,
    limit: number,
    filter: PostFilter = {},
  ): Promise<{ items: BlogPost[]; total: number }> {
    const [items, total] = await this.blogPostRepository.findAndCount({
      where: {
        ...(filter.status && { status: filter.status }),
        ...(filter.kind && { kind: filter.kind }),
      },
      relations: { tags: true },
      order: { publishedAt: { direction: 'DESC', nulls: 'LAST' }, createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { items, total };
  }

  async getPublishedBySlug(slug: string, incrementViews = true): Promise<BlogPost> {
    const blogPost = await this.blogPostRepository.findOne({
      where: { slug, status: 'published' },
      relations: { tags: true, contentBlocks: true },
      order: { contentBlocks: { order: 'ASC' } },
    });

    if (!blogPost) throw new NotFoundException(`Blog post, ${slug} not found`);

    if (incrementViews) {
      await this.blogPostRepository.increment({ id: blogPost.id }, 'views', 1);
      return { ...blogPost, views: blogPost.views + 1 } as BlogPost;
    }

    return blogPost;
  }

  async getBlogPostById(id: number): Promise<BlogPost> {
    return this.findWithRelations(this.blogPostRepository.manager, id);
  }

  async updateBlogPost(id: number, dto: UpdateBlogPostDto): Promise<BlogPost> {
    return this.blogPostRepository.manager.transaction(async (manager) => {
      const repository = manager.getRepository(BlogPost);
      const existing = await this.findWithRelations(manager, id);
      const status = dto.status ?? existing.status;

      const changes: Partial<BlogPost> = {
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.slug !== undefined && { slug: dto.slug }),
        ...(dto.coverImage !== undefined && { coverImage: dto.coverImage || null }),
        ...(dto.kind !== undefined && { kind: dto.kind }),
        status,
        publishedAt: publishedAtFor(status, existing.publishedAt),
        ...(dto.contentBlocks && {
          readTime: Helper.calculateReadingTime(dto.contentBlocks),
        }),
      };
      const tags = dto.tags
        ? await this.resolveTags(manager, dto.tags.map((tag) => tag.name))
        : existing.tags;

      // merge() only adds to loaded relation arrays, so removed tags would survive; set them outright.
      await repository.save({ ...repository.merge(existing, changes), tags, contentBlocks: undefined });
      if (dto.contentBlocks) await this.replaceBlocks(manager, existing, dto.contentBlocks);
      return this.findWithRelations(manager, id);
    });
  }

  async getBlogPostsByTag(tagName: string): Promise<BlogPost[]> {
    return this.blogPostRepository
      .createQueryBuilder('blogPost')
      .innerJoinAndSelect('blogPost.tags', 'tag')
      .leftJoinAndSelect('blogPost.contentBlocks', 'contentBlock')
      .where('tag.name = :tagName', { tagName })
      .andWhere('blogPost.status = :status', { status: 'published' })
      .andWhere('blogPost.kind = :kind', { kind: 'post' })
      .orderBy('blogPost.id', 'ASC')
      .addOrderBy('contentBlock.order', 'ASC')
      .getMany();
  }

  async deleteBlogPost(
    id: number,
  ): Promise<{ status: string; message: string }> {
    const blogPostToDelete = await this.blogPostRepository.findOne({
      where: { id },
    });

    if (!blogPostToDelete)
      throw new NotFoundException(`Blog post with ID ${id} not found`);

    await this.blogPostRepository.remove(blogPostToDelete);

    return {
      status: 'success',
      message: `Blog post with ID ${id} has been successfully deleted.`,
    };
  }
}
