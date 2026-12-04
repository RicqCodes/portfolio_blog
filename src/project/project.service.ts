import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, In, Repository } from 'typeorm';
import { BlogPost } from '../entity/post.entity';
import { Project } from '../entity/project.entity';
import { ProjectInputDto } from './project.dto';

const WITH_CASE_STUDY = { caseStudy: true } as const;
const IN_ORDER = { position: 'ASC', id: 'ASC' } as const;

@Injectable()
export class ProjectService {
  constructor(
    @InjectRepository(Project)
    private readonly projects: Repository<Project>,
  ) {}

  listPublished(): Promise<Project[]> {
    return this.projects.find({
      where: { status: 'published' },
      relations: WITH_CASE_STUDY,
      order: IN_ORDER,
    });
  }

  listAll(): Promise<Project[]> {
    return this.projects.find({ relations: WITH_CASE_STUDY, order: IN_ORDER });
  }

  async getById(id: number, manager: EntityManager = this.projects.manager): Promise<Project> {
    const project = await manager
      .getRepository(Project)
      .findOne({ where: { id }, relations: WITH_CASE_STUDY });
    if (!project) throw new NotFoundException(`Project ${id} not found`);
    return project;
  }

  private async resolveCaseStudy(
    manager: EntityManager,
    caseStudyId: number | null | undefined,
    projectId?: number,
  ): Promise<BlogPost | null> {
    if (caseStudyId == null) return null;
    const post = await manager.getRepository(BlogPost).findOne({ where: { id: caseStudyId } });
    if (!post) throw new BadRequestException(`Post ${caseStudyId} does not exist`);
    if (post.kind !== 'case-study') {
      throw new BadRequestException('Only case-study posts can be linked to a project');
    }
    const owner = await manager
      .getRepository(Project)
      .findOne({ where: { caseStudy: { id: caseStudyId } } });
    if (owner && owner.id !== projectId) {
      throw new ConflictException(`That case study already belongs to ${owner.name}`);
    }
    return post;
  }

  private fields(dto: ProjectInputDto): Partial<Project> {
    return {
      ...(dto.slug && { slug: dto.slug }),
      code: dto.code,
      name: dto.name,
      line: dto.line,
      description: dto.description,
      tags: dto.tags,
      color: dto.color,
      url: dto.url || null,
      image: dto.image || null,
      focus: dto.focus || null,
      employer: dto.employer || null,
      voyage: dto.voyage || null,
      chains: dto.chains || null,
      art: dto.art || null,
      annotations: dto.annotations.map(({ x, y, text }) => ({ x, y, text })),
      stats: dto.stats.map(({ value, label }) => ({ value, label })),
      onShip: dto.onShip,
      status: dto.status,
    };
  }

  async create(dto: ProjectInputDto): Promise<Project> {
    return this.projects.manager.transaction(async (manager) => {
      const repository = manager.getRepository(Project);
      const last = await repository.findOne({ where: {}, order: { position: 'DESC' } });
      const saved = await repository.save(
        repository.create({
          ...this.fields(dto),
          position: last ? last.position + 1 : 0,
          caseStudy: await this.resolveCaseStudy(manager, dto.caseStudyId),
        }),
      );
      return this.getById(saved.id, manager);
    });
  }

  async update(id: number, dto: ProjectInputDto): Promise<Project> {
    return this.projects.manager.transaction(async (manager) => {
      const repository = manager.getRepository(Project);
      const existing = await this.getById(id, manager);
      const caseStudy =
        dto.caseStudyId === undefined
          ? existing.caseStudy
          : await this.resolveCaseStudy(manager, dto.caseStudyId, id);
      // merge() skips null over a loaded relation, which would make unlinking impossible; set it outright.
      await repository.save({ ...repository.merge(existing, this.fields(dto)), caseStudy });
      return this.getById(id, manager);
    });
  }

  async remove(id: number): Promise<void> {
    const project = await this.getById(id);
    await this.projects.remove(project);
  }

  /** Positions follow the order of ids given; projects left out keep theirs, after the listed ones. */
  async reorder(ids: number[]): Promise<Project[]> {
    await this.projects.manager.transaction(async (manager) => {
      const repository = manager.getRepository(Project);
      const found = await repository.find({ where: { id: In(ids) }, select: { id: true } });
      if (found.length !== ids.length) throw new BadRequestException('Unknown project id in order');
      const rest = await repository.find({ order: IN_ORDER, select: { id: true } });
      const ordered = [...ids, ...rest.map((p) => p.id).filter((id) => !ids.includes(id))];
      await Promise.all(ordered.map((id, position) => repository.update(id, { position })));
    });
    return this.listAll();
  }

  /** Starts an empty draft case study for the project and links it, ready for the block editor. */
  async startCaseStudy(id: number): Promise<Project> {
    return this.projects.manager.transaction(async (manager) => {
      const project = await this.getById(id, manager);
      if (project.caseStudy) {
        throw new ConflictException(`${project.name} already has a case study`);
      }
      const posts = manager.getRepository(BlogPost);
      const post = await posts.save(
        posts.create({
          title: project.name,
          kind: 'case-study',
          status: 'draft',
          publishedAt: null,
          coverImage: null,
          readTime: 0,
          tags: [],
        }),
      );
      await manager.getRepository(Project).update(id, { caseStudy: { id: post.id } });
      return this.getById(id, manager);
    });
  }
}
