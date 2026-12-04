import {
  BeforeInsert,
  Column,
  Entity,
  Index,
  JoinTable,
  ManyToMany,
  OneToMany,
} from 'typeorm';
import { ContentBlock } from './block.entity';
import { Tag } from './tag.entity';
import { AbstractEntity } from './abstract.entity';
import { slugOrFallback } from '../slug';
import type { PostKind, PublishStatus } from '../types/publishing.types';

@Entity('blog_posts')
export class BlogPost extends AbstractEntity {
  @Column({ unique: true })
  title: string;

  @Index()
  @Column({ unique: true })
  slug: string;

  @Column({ default: 0 })
  readTime: number;

  @Column({ name: 'cover_image', type: 'varchar', nullable: true })
  coverImage: string | null;

  @Column({ type: 'varchar', default: 'published' })
  status: PublishStatus;

  @Column({ type: 'varchar', default: 'post' })
  kind: PostKind;

  @Column({ name: 'published_at', type: 'timestamptz', nullable: true })
  publishedAt: Date | null;

  @Column({ default: 0 })
  views: number;

  @OneToMany(() => ContentBlock, (block) => block.blogPost)
  contentBlocks: ContentBlock[];

  @ManyToMany(() => Tag, (tag) => tag.blogPosts)
  @JoinTable()
  tags: Tag[];

  /** Slugs are set once: renaming a post must not break links already shared. */
  @BeforeInsert()
  generateSlug() {
    if (!this.slug) this.slug = slugOrFallback(this.title, 'post');
  }
}
