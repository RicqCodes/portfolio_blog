import { IsString, IsNotEmpty, IsArray, ValidateNested, MaxLength } from 'class-validator';
import { Type } from 'class-transformer';
import { ContentBlockDto } from './content.dto';
import { TagDto } from './tag.dto';
import { PostPublishingDto } from './post-publishing.dto';

export class CreateBlogPostDto extends PostPublishingDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ContentBlockDto)
  contentBlocks: ContentBlockDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TagDto)
  tags: TagDto[];
}
