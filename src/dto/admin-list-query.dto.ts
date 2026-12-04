import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';
import { POST_KINDS, PUBLISH_STATUSES, PostKind, PublishStatus } from '../types/publishing.types';

export class AdminPostQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 20;

  @IsOptional()
  @IsIn(PUBLISH_STATUSES)
  status?: PublishStatus;

  @IsOptional()
  @IsIn(POST_KINDS)
  kind?: PostKind;
}
