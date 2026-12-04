import type { ProjectInput } from '@/types/project.types';

const CODE = /^[A-Z]{3} \d{6}$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const EMPTY_PROJECT: ProjectInput = {
  code: '',
  name: '',
  line: '',
  description: '',
  tags: [],
  color: 'cobalt',
  url: null,
  image: null,
  focus: null,
  employer: null,
  voyage: null,
  chains: null,
  art: null,
  annotations: [],
  stats: [],
  onShip: true,
  status: 'draft',
};

/** A container number in the site's style: three letters from the name and six digits. */
export function suggestCode(name: string): string {
  const letters = name.toUpperCase().replace(/[^A-Z]/g, '').padEnd(3, 'X').slice(0, 3);
  const digits = String(Math.floor(Math.random() * 1_000_000)).padStart(6, '0');
  return `${letters} ${digits}`;
}

export function projectProblem(project: ProjectInput): string | null {
  if (!project.name.trim()) return 'Give the project a name';
  if (!CODE.test(project.code)) return 'Container number looks like KDK 850001';
  if (project.slug && !SLUG.test(project.slug)) return 'Web address: lowercase words joined by hyphens';
  if (!project.line.trim()) return 'Add the one-line summary';
  if (!project.description.trim()) return 'Add a short description';
  if (project.annotations.some((a) => !a.text.trim())) return 'Every callout needs text, or remove it';
  if (project.stats.some((s) => !s.value.trim() || !s.label.trim())) return 'Every stat needs a figure and a label';
  return null;
}

/** Empty optional text goes to the API as null, so clearing a field really clears it. */
export function cleanProject(project: ProjectInput): ProjectInput {
  const orNull = (value: string | null) => (value?.trim() ? value.trim() : null);
  const slug = project.slug?.trim();
  return {
    ...project,
    slug: slug || undefined,
    name: project.name.trim(),
    line: project.line.trim(),
    description: project.description.trim(),
    tags: project.tags.map((t) => t.trim()).filter(Boolean),
    url: orNull(project.url),
    image: orNull(project.image),
    focus: orNull(project.focus),
    employer: orNull(project.employer),
    voyage: orNull(project.voyage),
    chains: orNull(project.chains),
    annotations: project.image ? project.annotations : [],
  };
}
