import { useState } from 'react';
import toast from 'react-hot-toast';
import Button from '@/components/Common/Button';
import ImageUpload from '@/components/Common/ImageUpload';
import TagInput from '@/components/Common/TagInput';
import BlockEditor from '@/components/Editor/BlockEditor';
import PostPreview from '@/components/Preview/PostPreview';
import StatusBadge from '@/components/Common/StatusBadge';
import { findBlockProblem, stripEditorFields } from '@/lib/postBlocks';
import type { ContentBlockDto } from '@/types/block.types';
import type { CreateBlogPostDto, PostKind, PublishStatus } from '@/types/post.types';
import type { TagDto } from '@/types/tag.types';

export interface PostDraft {
  title: string;
  slug: string;
  kind: PostKind;
  status: PublishStatus;
  coverImage: string;
  tags: TagDto[];
  contentBlocks: ContentBlockDto[];
}

interface PostEditorFormProps {
  initial: PostDraft;
  isNew: boolean;
  isSaving: boolean;
  onSave: (post: CreateBlogPostDto) => Promise<void>;
  onCancel: () => void;
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const FIELD = 'ws-field';
const LABEL = 'ws-label';

/** Drafts only need a title. Publishing a Logbook post also needs a cover and a tag, like before. */
function publishProblem(post: PostDraft): string | null {
  if (!post.contentBlocks.length) return 'Add at least one block before publishing';
  if (post.kind === 'post' && !post.coverImage) return 'A Logbook post needs a cover image';
  if (post.kind === 'post' && !post.tags.length) return 'A Logbook post needs at least one tag';
  return null;
}

export default function PostEditorForm({ initial, isNew, isSaving, onSave, onCancel }: PostEditorFormProps) {
  const [post, setPost] = useState<PostDraft>(initial);
  const [showPreview, setShowPreview] = useState(false);
  const set = <K extends keyof PostDraft>(key: K, value: PostDraft[K]) =>
    setPost((current) => ({ ...current, [key]: value }));

  const save = async (status: PublishStatus) => {
    const title = post.title.trim();
    if (!title) return void toast.error('Give it a title first');
    if (post.slug && !SLUG.test(post.slug)) {
      return void toast.error('Slug: lowercase words joined by hyphens, like my-first-post');
    }
    const blockProblem = findBlockProblem(post.contentBlocks);
    if (blockProblem) return void toast.error(blockProblem);
    if (status === 'published') {
      const problem = publishProblem(post);
      if (problem) return void toast.error(problem);
    }
    await onSave({
      title,
      ...(post.slug && { slug: post.slug }),
      kind: post.kind,
      status,
      coverImage: post.coverImage || null,
      tags: post.tags,
      contentBlocks: stripEditorFields(post.contentBlocks),
    });
  };

  const isLive = initial.status === 'published';

  return (
    <>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="ws-kicker mb-2">{post.kind === 'case-study' ? 'Case study' : 'Logbook'}</p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="ws-h1">
              {isNew ? (post.kind === 'case-study' ? 'New case study' : 'New post') : 'Edit'}
            </h1>
            {!isNew && <StatusBadge status={initial.status} />}
          </div>
          <p className="ws-lede">
            {post.kind === 'case-study'
              ? 'Case studies show on a project page, not in the Logbook.'
              : 'Logbook posts show on the blog once published.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" type="button" onClick={() => setShowPreview((v) => !v)}>
            {showPreview ? 'Hide preview' : 'Preview'}
          </Button>
          <Button variant="secondary" type="button" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </div>

      <div className={`grid gap-6 ${showPreview ? 'lg:grid-cols-2' : 'grid-cols-1'}`}>
        <form
          className="ws-panel space-y-6 p-4 sm:p-6"
          onSubmit={(event) => {
            event.preventDefault();
            void save(isLive ? 'published' : 'draft');
          }}
        >
          <div>
            <label htmlFor="title" className={LABEL}>Title</label>
            <input id="title" className={FIELD} value={post.title} maxLength={200}
              onChange={(e) => set('title', e.target.value)} placeholder="What is this about?" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="slug" className={LABEL}>Web address</label>
              <input id="slug" className={`${FIELD} font-mono`} value={post.slug} maxLength={120}
                onChange={(e) => set('slug', e.target.value.toLowerCase())}
                placeholder={isNew ? 'made from the title' : ''} />
              <p className="ws-hint">
                {isNew ? 'Leave empty to use the title. ' : ''}Changing it breaks links already shared.
              </p>
            </div>
            <fieldset>
              <legend className={LABEL}>Shows as</legend>
              <div className="flex gap-1 rounded-full border border-line bg-night p-1">
                {(['post', 'case-study'] as const).map((kind) => (
                  <button key={kind} type="button" aria-pressed={post.kind === kind} onClick={() => set('kind', kind)}
                    className="ws-tab flex-1 py-2">
                    {kind === 'post' ? 'Logbook post' : 'Case study'}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>

          <ImageUpload onUploadComplete={(url) => set('coverImage', url)} currentImageUrl={post.coverImage} />
          <TagInput tags={post.tags} onChange={(tags) => set('tags', tags)} />

          <div>
            <span className={LABEL}>Content</span>
            <BlockEditor blocks={post.contentBlocks} onChange={(blocks) => set('contentBlocks', blocks)} />
          </div>

          <div className="flex flex-wrap gap-2 border-t border-line pt-5">
            {isLive ? (
              <>
                <Button type="submit" disabled={isSaving}>{isSaving ? 'Saving…' : 'Save'}</Button>
                <Button type="button" variant="secondary" disabled={isSaving} onClick={() => void save('draft')}>
                  Move to drafts
                </Button>
              </>
            ) : (
              <>
                <Button type="button" disabled={isSaving} onClick={() => void save('published')}>
                  {isSaving ? 'Saving…' : 'Publish'}
                </Button>
                <Button type="submit" variant="secondary" disabled={isSaving}>Save draft</Button>
              </>
            )}
          </div>
        </form>

        {showPreview && (
          <div className="h-fit lg:sticky lg:top-24">
            <PostPreview post={{ title: post.title, coverImage: post.coverImage, contentBlocks: post.contentBlocks, tags: post.tags }} />
          </div>
        )}
      </div>
    </>
  );
}
