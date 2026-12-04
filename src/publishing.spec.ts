import { publishedAtFor } from './post.service';
import { mapPublicProject } from './project/project.mapper';
import { Project } from './entity/project.entity';
import { BlogPost } from './entity/post.entity';
import { toSlug } from './slug';

describe('publishedAtFor', () => {
  it('stamps the first publish', () => {
    const before = Date.now();
    const at = publishedAtFor('published', null);
    expect(at!.getTime()).toBeGreaterThanOrEqual(before);
  });

  it('leaves drafts undated', () => {
    expect(publishedAtFor('draft', null)).toBeNull();
  });

  it('keeps the original date through unpublish and republish', () => {
    const first = new Date('2025-01-02T03:04:05Z');
    expect(publishedAtFor('draft', first)).toBe(first);
    expect(publishedAtFor('published', first)).toBe(first);
  });
});

describe('toSlug', () => {
  it('drops punctuation that would break a URL', () => {
    expect(toSlug('Kodiak Perps: $1.2B & counting!')).toBe('kodiak-perps-dollar12b-and-counting');
  });
});

describe('mapPublicProject', () => {
  const project = (status: 'draft' | 'published') =>
    Object.assign(new Project(), {
      id: 1,
      slug: 'perps',
      annotations: [],
      stats: [],
      tags: [],
      caseStudy: Object.assign(new BlogPost(), { id: 9, slug: 'kodiak-perps', title: 'Perps', status }),
    });

  it('hides a case study link while the case study is a draft', () => {
    expect(mapPublicProject(project('draft')).caseStudy).toBeNull();
  });

  it('shows it once published', () => {
    expect(mapPublicProject(project('published')).caseStudy?.slug).toBe('kodiak-perps');
  });
});
