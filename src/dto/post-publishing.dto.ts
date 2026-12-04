import { IsIn, IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import {
  POST_KINDS,
  PUBLISH_STATUSES,
  PostKind,
  PublishStatus,
  SLUG_PATTERN,
} from '../types/publishing.types';

export class PostPublishingDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  @Matches(SLUG_PATTERN, { message: 'slug must be lowercase words joined by hyphens' })
  slug?: string;

  @IsOptional()
  @IsIn(PUBLISH_STATUSES)
  status?: PublishStatus;

  @IsOptional()
  @IsIn(POST_KINDS)
  kind?: PostKind;

  @IsOptional()
  @IsString()
  coverImage?: string | null;
}
