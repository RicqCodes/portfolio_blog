import type { ContentBlockDto } from '@/types/block.types';

const filled = (value?: string): value is string => typeof value === 'string' && value.trim().length > 0;

const isImageUrl = (value?: string): boolean => {
  if (!filled(value)) return false;
  if (value.startsWith('/uploads/')) return true;
  try {
    const { protocol } = new URL(value);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
};

const blockProblem = (block: ContentBlockDto): string | null => {
  switch (block.type) {
    case 'text':
      return filled(block.content) ? null : 'text is empty';
    case 'heading':
      return block.title?.type && filled(block.title.text) ? null : 'heading text is empty';
    case 'image':
      return isImageUrl(block.imageUrl) ? null : 'image URL is not valid';
    case 'code':
      if (!filled(block.content)) return 'code is empty';
      return filled(block.codeType) ? null : 'code language is missing';
    case 'list':
      if (!block.list?.content?.length) return 'list has no items';
      return block.list.content.some((item) => !item.trim()) ? 'list has an empty item' : null;
    case 'video':
      return filled(block.content) ? null : 'video URL is missing';
    default:
      return null;
  }
};

/** First problem found, as "Block 3: text is empty", or null when every block is complete. */
export function findBlockProblem(blocks: ContentBlockDto[]): string | null {
  for (const [index, block] of blocks.entries()) {
    const problem = blockProblem(block);
    if (problem) return `Block ${index + 1}: ${problem}`;
  }
  return null;
}

/** The editor's local ids and order are for drag and drop only; the API sets order itself. */
export function stripEditorFields(blocks: ContentBlockDto[]): ContentBlockDto[] {
  return blocks.map((block) => {
    const rest: ContentBlockDto & { order?: number } = { ...block };
    delete rest.id;
    delete rest.order;
    return rest;
  });
}
