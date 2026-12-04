import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';
import { hashPassword } from './auth/password';

/** Runs only against a throwaway database whose name ends in _test; it wipes the content tables. */
const onTestDatabase = !process.env.DATABASE_URL && /_test$/.test(process.env.DATABASE_DB ?? '');
const describeDb = onTestDatabase ? describe : describe.skip;

const project = (overrides: Record<string, unknown> = {}) => ({
  code: 'KDK 850001',
  name: 'Kodiak Perps',
  line: 'Multichain perpetual futures',
  description: 'Led the build.',
  tags: ['DeFi', 'Perps'],
  color: 'cobalt',
  url: 'https://perps.kodiak.finance',
  image: '/img/kodiak-perps.jpg',
  focus: '30% 45%',
  annotations: [{ x: 79, y: 9.5, text: 'Index markets trade next to crypto.' }],
  stats: [{ value: '$1.2B', label: 'lifetime trading volume' }],
  onShip: true,
  status: 'draft',
  ...overrides,
});

const post = (overrides: Record<string, unknown> = {}) => ({
  title: 'Shipping a perps frontend',
  coverImage: 'https://example.com/cover.jpg',
  contentBlocks: [{ type: 'text', content: 'Hello there.' }],
  tags: [{ name: 'frontend' }],
  ...overrides,
});

describeDb('content API (database)', () => {
  let app: INestApplication;
  let auth: { Authorization: string };
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    process.env.ADMIN_USERNAME = 'captain';
    process.env.ADMIN_PASSWORD_HASH = hashPassword('right-pass');
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
    await app
      .get(DataSource)
      .query('TRUNCATE "projects", "content_blocks", "blog_posts_tags_tags", "blog_posts", "tags" RESTART IDENTITY CASCADE');
    const login = await http().post('/api/auth/login').send({ username: 'captain', password: 'right-pass' });
    auth = { Authorization: `Bearer ${login.body.access_token}` };
  });

  afterAll(async () => {
    await app?.close();
  });

  describe('projects', () => {
    it('keeps the admin routes behind login', async () => {
      await http().get('/api/admin/projects').expect(401);
      await http().post('/api/admin/projects').send(project()).expect(401);
    });

    it('rejects a colour the ship has no paint for', async () => {
      const res = await http().post('/api/admin/projects').set(auth).send(project({ color: 'pink' })).expect(400);
      expect(JSON.stringify(res.body.message)).toContain('color');
    });

    it('rejects a callout placed off the screenshot', async () => {
      await http()
        .post('/api/admin/projects')
        .set(auth)
        .send(project({ annotations: [{ x: 120, y: 5, text: 'off' }] }))
        .expect(400);
    });

    it('hides drafts from visitors until published', async () => {
      const created = await http().post('/api/admin/projects').set(auth).send(project()).expect(201);
      expect(created.body.slug).toBe('kodiak-perps');
      expect((await http().get('/api/projects').expect(200)).body).toEqual([]);

      await http()
        .put(`/api/admin/projects/${created.body.id}`)
        .set(auth)
        .send(project({ status: 'published', name: 'Kodiak Perps v2' }))
        .expect(200);
      const visible = (await http().get('/api/projects').expect(200)).body;
      expect(visible).toHaveLength(1);
      expect(visible[0]).toMatchObject({ name: 'Kodiak Perps v2', slug: 'kodiak-perps', color: 'cobalt' });
      expect(visible[0].annotations).toEqual([{ x: 79, y: 9.5, text: 'Index markets trade next to crypto.' }]);
    });

    it('answers a duplicate name with 409, not 500', async () => {
      const res = await http()
        .post('/api/admin/projects')
        .set(auth)
        .send(project({ name: 'Kodiak Perps v2', slug: 'other' }))
        .expect(409);
      expect(res.body.message).toContain('name');
    });

    it('reorders the ship', async () => {
      const second = await http()
        .post('/api/admin/projects')
        .set(auth)
        .send(project({ name: 'Panda Factory', code: 'PND 420069', status: 'published' }))
        .expect(201);
      const all = (await http().get('/api/admin/projects').set(auth)).body;
      expect(all.map((p: { name: string }) => p.name)).toEqual(['Kodiak Perps v2', 'Panda Factory']);

      await http().put('/api/admin/projects/order').set(auth).send({ ids: [second.body.id] }).expect(200);
      const visible = (await http().get('/api/projects')).body;
      expect(visible.map((p: { name: string }) => p.name)).toEqual(['Panda Factory', 'Kodiak Perps v2']);
    });

    it('starts a draft case study and links it only once published', async () => {
      const [first] = (await http().get('/api/admin/projects').set(auth)).body.filter(
        (p: { name: string }) => p.name === 'Kodiak Perps v2',
      );
      const started = await http().post(`/api/admin/projects/${first.id}/case-study`).set(auth).expect(201);
      expect(started.body.caseStudy).toMatchObject({ status: 'draft', slug: 'kodiak-perps-v2' });
      await http().post(`/api/admin/projects/${first.id}/case-study`).set(auth).expect(409);

      const publicBefore = (await http().get('/api/projects')).body.find((p: { id: number }) => p.id === first.id);
      expect(publicBefore.caseStudy).toBeNull();
      await http().get('/api/posts/kodiak-perps-v2').expect(404);

      await http()
        .put(`/api/posts/${started.body.caseStudy.id}`)
        .set(auth)
        .send({ status: 'published', contentBlocks: [{ type: 'text', content: 'The story.' }] })
        .expect(200);
      const publicAfter = (await http().get('/api/projects')).body.find((p: { id: number }) => p.id === first.id);
      expect(publicAfter.caseStudy.slug).toBe('kodiak-perps-v2');
      const study = (await http().get('/api/posts/kodiak-perps-v2?incrementViews=false').expect(200)).body;
      expect(study.kind).toBe('case-study');
    });

    it('unlinks a case study when sent null', async () => {
      const first = (await http().get('/api/admin/projects').set(auth)).body.find(
        (p: { name: string }) => p.name === 'Kodiak Perps v2',
      );
      expect(first.caseStudy).not.toBeNull();
      const { id, slug, position, caseStudy, updatedAt, ...rest } = first;
      const unlinked = await http()
        .put(`/api/admin/projects/${id}`)
        .set(auth)
        .send({ ...rest, slug, caseStudyId: null })
        .expect(200);
      expect(unlinked.body.caseStudy).toBeNull();
      const relinked = await http()
        .put(`/api/admin/projects/${id}`)
        .set(auth)
        .send({ ...rest, slug, caseStudyId: caseStudy.id })
        .expect(200);
      expect(relinked.body.caseStudy.id).toBe(caseStudy.id);
    });

    it('accepts only site image paths and http(s) URLs', async () => {
      for (const image of ['//evil.example/x.jpg', '/img/../secret.jpg', 'javascript:alert(1)']) {
        await http().post('/api/admin/projects').set(auth).send(project({ name: `Img ${image}`, image })).expect(400);
      }
    });

    it('refuses to link an ordinary post as a case study', async () => {
      const plain = await http().post('/api/posts').set(auth).send(post({ title: 'Plain post' })).expect(201);
      const [first] = (await http().get('/api/admin/projects').set(auth)).body;
      await http()
        .put(`/api/admin/projects/${first.id}`)
        .set(auth)
        .send(project({ name: first.name, code: first.code, caseStudyId: plain.body.id }))
        .expect(400);
    });
  });

  describe('posts', () => {
    it('keeps a slug when the title changes', async () => {
      const created = await http().post('/api/posts').set(auth).send(post()).expect(201);
      expect(created.body.slug).toBe('shipping-a-perps-frontend');
      const renamed = await http()
        .put(`/api/posts/${created.body.id}`)
        .set(auth)
        .send({ title: 'Shipping a perps frontend, revisited' })
        .expect(200);
      expect(renamed.body.slug).toBe('shipping-a-perps-frontend');
    });

    it('keeps drafts and case studies out of the Logbook', async () => {
      await http().post('/api/posts').set(auth).send(post({ title: 'Half written', status: 'draft' })).expect(201);
      const titles = (await http().get('/api/posts').expect(200)).body.items.map((p: { title: string }) => p.title);
      expect(titles).toContain('Shipping a perps frontend, revisited');
      expect(titles).not.toContain('Half written');
      expect(titles).not.toContain('Kodiak Perps v2');
      await http().get('/api/posts/half-written').expect(404);
      const byTag = (await http().get('/api/posts/byTag/frontend').expect(200)).body;
      expect(byTag.map((p: { title: string }) => p.title)).not.toContain('Half written');
    });

    it('lets the admin list and open drafts', async () => {
      await http().get('/api/admin/posts').expect(401);
      const drafts = (await http().get('/api/admin/posts?status=draft').set(auth).expect(200)).body;
      expect(drafts.items.map((p: { title: string }) => p.title)).toEqual(['Half written']);
      const opened = await http().get(`/api/admin/posts/${drafts.items[0].id}`).set(auth).expect(200);
      expect(opened.body).toMatchObject({ status: 'draft', publishedAt: null });
      await http().get('/api/admin/posts?status=hidden').set(auth).expect(400);
    });

    it('dates a post on first publish and keeps that date', async () => {
      const draft = (await http().get('/api/admin/posts?status=draft').set(auth)).body.items[0];
      const published = await http().put(`/api/posts/${draft.id}`).set(auth).send({ status: 'published' }).expect(200);
      expect(published.body.publishedAt).not.toBeNull();
      await http().put(`/api/posts/${draft.id}`).set(auth).send({ status: 'draft' }).expect(200);
      const again = await http().put(`/api/posts/${draft.id}`).set(auth).send({ status: 'published' }).expect(200);
      expect(again.body.publishedAt).toBe(published.body.publishedAt);
    });

    it('keeps a slug chosen on create', async () => {
      const created = await http().post('/api/posts').set(auth).send(post({ title: 'Chosen', slug: 'my-own-slug' })).expect(201);
      expect(created.body.slug).toBe('my-own-slug');
    });

    it('removes tags that were taken off, and clears them all', async () => {
      const created = await http().post('/api/posts').set(auth).send(post({ title: 'Tagged', tags: [{ name: 'a' }, { name: 'b' }] })).expect(201);
      const fewer = await http().put(`/api/posts/${created.body.id}`).set(auth).send({ tags: [{ name: 'a' }] }).expect(200);
      expect(fewer.body.tags.map((t: { name: string }) => t.name)).toEqual(['a']);
      const reread = await http().get(`/api/admin/posts/${created.body.id}`).set(auth).expect(200);
      expect(reread.body.tags.map((t: { name: string }) => t.name)).toEqual(['a']);
      const none = await http().put(`/api/posts/${created.body.id}`).set(auth).send({ tags: [] }).expect(200);
      expect(none.body.tags).toEqual([]);
    });

    it('gives a title with no latin letters a usable slug', async () => {
      const first = await http().post('/api/posts').set(auth).send(post({ title: '日本語のタイトル' })).expect(201);
      const second = await http().post('/api/posts').set(auth).send(post({ title: '別のタイトル' })).expect(201);
      expect(first.body.slug).toMatch(/^post-[a-z0-9]+$/);
      expect(second.body.slug).not.toBe(first.body.slug);
    });

    it('rejects a slug that is not URL-safe', async () => {
      await http().post('/api/posts').set(auth).send(post({ title: 'Bad slug', slug: 'Bad Slug!' })).expect(400);
    });
  });
});
