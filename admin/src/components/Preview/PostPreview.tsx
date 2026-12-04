import type { ElementType } from 'react';
import type { BlogPostResponseDto } from '@/types/post.types';
import type { ContentBlockDto } from '@/types/block.types';

interface PostPreviewProps {
  post: Partial<BlogPostResponseDto> & { contentBlocks: ContentBlockDto[] };
}

export default function PostPreview({ post }: PostPreviewProps) {
  const escapeHtml = (value: string) =>
    value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const renderInlineCode = (value?: string) => {
    if (!value) return "";
    const escaped = escapeHtml(value);
    return escaped.replace(/`([^`]+)`/g, (_match, code) => {
      return `<code>${code}</code>`;
    });
  };

  const renderBlock = (block: ContentBlockDto, index: number) => {
    switch (block.type) {
      case 'text':
        return (
          <p
            key={index}
            className="leading-relaxed text-paper/80 [&_code]:rounded [&_code]:bg-ink [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.9em] [&_code]:text-amber"
            dangerouslySetInnerHTML={{ __html: renderInlineCode(block.content) }}
          />
        );

      case 'heading':
        const HeadingTag: ElementType = (block.title?.type || 'h2') as ElementType;
        const headingClasses = {
          h1: 'ws-h1 pt-2',
          h2: 'ws-h2 pt-2 text-2xl',
          h3: 'ws-h2 pt-1 text-xl',
          h4: 'ws-h2 text-lg',
          h5: 'text-base font-bold text-paper',
          h6: 'text-sm font-bold uppercase tracking-wide text-paper/80',
          p: 'text-base text-paper',
        };
        return (
          <HeadingTag
            key={index}
            className={headingClasses[block.title?.type || 'h2']}
          >
            {block.title?.text}
          </HeadingTag>
        );

      case 'image':
        return (
          <div key={index} className="my-6">
            {block.imageUrl && (
              <img
                src={block.imageUrl}
                alt={block.content || 'Post image'}
                className="w-full rounded-xl border border-line"
              />
            )}
            {block.content && (
              <p className="mt-2 text-center text-sm text-paper/55">
                {block.content}
              </p>
            )}
          </div>
        );

      case 'code':
        return (
          <pre key={index} className="overflow-x-auto rounded-xl border border-line bg-ink p-4 font-mono text-[13px] leading-relaxed text-paper/90">
            <code>{block.content}</code>
          </pre>
        );

      case 'list':
        const ListTag = block.list?.type === 'ordered' ? 'ol' : 'ul';
        const listClass = block.list?.type === 'ordered' ? 'list-decimal' : 'list-disc';
        return (
          <ListTag key={index} className={`${listClass} space-y-1 pl-6 text-paper/80 marker:text-amber`}>
            {block.list?.content.map((item, i) => (
              <li
                key={i}
                className="[&_code]:rounded [&_code]:bg-ink [&_code]:px-1.5 [&_code]:font-mono [&_code]:text-[0.9em] [&_code]:text-amber"
                dangerouslySetInnerHTML={{ __html: renderInlineCode(item) }}
              />
            ))}
          </ListTag>
        );

      case 'divider':
        return <hr key={index} className="my-6 border-t border-dashed border-paper/25" />;

      default:
        return null;
    }
  };

  return (
    <article className="ws-panel mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
      <p className="ws-kicker mb-3">Logbook preview</p>
      {post.coverImage && (
        <img
          src={post.coverImage}
          alt={post.title}
          className="mb-5 h-48 w-full rounded-xl border border-line object-cover sm:mb-6 sm:h-64"
        />
      )}

      <h1 className="ws-h1 mb-4 lg:text-[40px]">
        {post.title || 'Untitled'}
      </h1>

      {post.tags && post.tags.length > 0 && (
        <div className="mb-5 flex flex-wrap gap-2 sm:mb-6">
          {post.tags.map((tag) => (
            <span
              key={tag.name}
              className="ws-tag"
            >
              {tag.name}
            </span>
          ))}
        </div>
      )}

      <div className="max-w-none space-y-4">
        {post.contentBlocks?.map((block, index) => renderBlock(block, index))}
      </div>
    </article>
  );
}
