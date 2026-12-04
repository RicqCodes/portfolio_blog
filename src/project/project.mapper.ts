import { Project } from '../entity/project.entity';
import type { PublishStatus } from '../types/publishing.types';
import type { Annotation, CargoArt, CargoStat, ContainerColor } from '../types/project.types';

export interface CaseStudyRef {
  id: number;
  slug: string;
  title: string;
  status: PublishStatus;
}

export interface ProjectResponse {
  id: number;
  slug: string;
  code: string;
  name: string;
  line: string;
  description: string;
  tags: string[];
  color: ContainerColor;
  url: string | null;
  image: string | null;
  focus: string | null;
  employer: string | null;
  voyage: string | null;
  chains: string | null;
  art: CargoArt | null;
  annotations: Annotation[];
  stats: CargoStat[];
  position: number;
  onShip: boolean;
  status: PublishStatus;
  caseStudy: CaseStudyRef | null;
  updatedAt: Date;
}

const caseStudyRef = (project: Project): CaseStudyRef | null => {
  const post = project.caseStudy;
  return post ? { id: post.id, slug: post.slug, title: post.title, status: post.status } : null;
};

export const mapProject = (project: Project): ProjectResponse => ({
  id: project.id,
  slug: project.slug,
  code: project.code,
  name: project.name,
  line: project.line,
  description: project.description,
  tags: project.tags,
  color: project.color,
  url: project.url,
  image: project.image,
  focus: project.focus,
  employer: project.employer,
  voyage: project.voyage,
  chains: project.chains,
  art: project.art,
  annotations: project.annotations,
  stats: project.stats,
  position: project.position,
  onShip: project.onShip,
  status: project.status,
  caseStudy: caseStudyRef(project),
  updatedAt: project.updatedAt,
});

/** Visitors only see a case study link once that post is published too. */
export const mapPublicProject = (project: Project): ProjectResponse => {
  const mapped = mapProject(project);
  return mapped.caseStudy?.status === 'published' ? mapped : { ...mapped, caseStudy: null };
};
