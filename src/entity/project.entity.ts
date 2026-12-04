import { BeforeInsert, Column, Entity, Index, JoinColumn, OneToOne } from 'typeorm';
import { AbstractEntity } from './abstract.entity';
import { BlogPost } from './post.entity';
import { slugOrFallback } from '../slug';
import type { PublishStatus } from '../types/publishing.types';
import type { Annotation, CargoArt, CargoStat, ContainerColor } from '../types/project.types';

@Entity('projects')
export class Project extends AbstractEntity {
  @Index()
  @Column({ unique: true })
  slug: string;

  @Column()
  code: string;

  @Column({ unique: true })
  name: string;

  @Column()
  line: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  tags: string[];

  @Column({ type: 'varchar' })
  color: ContainerColor;

  @Column({ type: 'varchar', nullable: true })
  url: string | null;

  @Column({ type: 'varchar', nullable: true })
  image: string | null;

  @Column({ type: 'varchar', nullable: true })
  focus: string | null;

  @Column({ type: 'varchar', nullable: true })
  employer: string | null;

  @Column({ type: 'varchar', nullable: true })
  voyage: string | null;

  @Column({ type: 'varchar', nullable: true })
  chains: string | null;

  @Column({ type: 'varchar', nullable: true })
  art: CargoArt | null;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  annotations: Annotation[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  stats: CargoStat[];

  @Column({ default: 0 })
  position: number;

  /** Whether the project rides as a container on the hero ship, not just in the cargo list. */
  @Column({ name: 'on_ship', default: true })
  onShip: boolean;

  @Column({ type: 'varchar', default: 'draft' })
  status: PublishStatus;

  @OneToOne(() => BlogPost, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'case_study_id' })
  caseStudy: BlogPost | null;

  @BeforeInsert()
  generateSlug() {
    if (!this.slug) this.slug = slugOrFallback(this.name, 'project');
  }
}
