import type { PublishStatus } from './post.types';

export type ContainerColor = 'rust' | 'teal' | 'cobalt' | 'mustard' | 'cream' | 'signal';
export type CargoArt = 'candles' | 'curve' | 'pools' | 'book';

export interface Annotation {
  x: number;
  y: number;
  text: string;
}

export interface CargoStat {
  value: string;
  label: string;
}

export interface ProjectInput {
  slug?: string;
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
  onShip: boolean;
  status: PublishStatus;
  caseStudyId?: number | null;
}

export interface CaseStudyRef {
  id: number;
  slug: string;
  title: string;
  status: PublishStatus;
}

export interface Project extends Omit<ProjectInput, 'caseStudyId' | 'slug'> {
  id: number;
  slug: string;
  position: number;
  caseStudy: CaseStudyRef | null;
  updatedAt: string;
}

/** Same paint as the containers on the site. */
export const CONTAINER_PAINT: Record<ContainerColor, { side: string; text: string }> = {
  cobalt: { side: '#2b4c86', text: '#f3ecdf' },
  signal: { side: '#4a6630', text: '#f3ecdf' },
  rust: { side: '#9c3f2c', text: '#f3ecdf' },
  teal: { side: '#2a6b64', text: '#f3ecdf' },
  mustard: { side: '#b48a32', text: '#1d2433' },
  cream: { side: '#c9c0ad', text: '#1d2433' },
};

export const CARGO_ART: { value: CargoArt; label: string }[] = [
  { value: 'candles', label: 'Candles' },
  { value: 'curve', label: 'Bonding curve' },
  { value: 'pools', label: 'Pools' },
  { value: 'book', label: 'Order book' },
];

export const toProjectInput = (project: Project): ProjectInput => ({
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
  onShip: project.onShip,
  status: project.status,
  caseStudyId: project.caseStudy?.id ?? null,
});
