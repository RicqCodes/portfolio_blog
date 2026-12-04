import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { PUBLISH_STATUSES, PublishStatus, SLUG_PATTERN } from '../types/publishing.types';
import { CARGO_ART, CONTAINER_COLORS, CargoArt, ContainerColor } from '../types/project.types';

/** A site path such as /img/x.jpg (no // or ..), or an http(s) URL. */
const IMAGE_PATH = /^(\/(?!\/)(?!.*\.\.)[\w\-./]+|https?:\/\/\S+)$/;
const CSS_POSITION = /^\d{1,3}% \d{1,3}%$/;

export class AnnotationDto {
  @IsNumber()
  @Min(0)
  @Max(100)
  x: number;

  @IsNumber()
  @Min(0)
  @Max(100)
  y: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(160)
  text: string;
}

export class CargoStatDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(24)
  value: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  label: string;
}

/** The whole project is sent on create and on save, so one shape serves both. */
export class ProjectInputDto {
  @IsOptional()
  @IsString()
  @MaxLength(80)
  @Matches(SLUG_PATTERN, { message: 'slug must be lowercase words joined by hyphens' })
  slug?: string;

  @IsString()
  @Matches(/^[A-Z]{3} \d{6}$/, { message: 'code looks like a container number, e.g. KDK 850001' })
  code: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  name: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  line: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(400)
  description: string;

  @IsArray()
  @ArrayMaxSize(6)
  @ArrayUnique()
  @IsString({ each: true })
  @MaxLength(24, { each: true })
  tags: string[];

  @IsIn(CONTAINER_COLORS)
  color: ContainerColor;

  @IsOptional()
  @IsUrl({ protocols: ['https', 'http'], require_protocol: true })
  url?: string | null;

  @IsOptional()
  @Matches(IMAGE_PATH, { message: 'image must be a site path like /img/x.jpg or an http(s) URL' })
  image?: string | null;

  @IsOptional()
  @Matches(CSS_POSITION, { message: 'focus must look like "30% 45%"' })
  focus?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  employer?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  voyage?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  chains?: string | null;

  @IsOptional()
  @IsIn(CARGO_ART)
  art?: CargoArt | null;

  @IsArray()
  @ArrayMaxSize(6)
  @ValidateNested({ each: true })
  @Type(() => AnnotationDto)
  annotations: AnnotationDto[];

  @IsArray()
  @ArrayMaxSize(4)
  @ValidateNested({ each: true })
  @Type(() => CargoStatDto)
  stats: CargoStatDto[];

  @IsBoolean()
  onShip: boolean;

  @IsIn(PUBLISH_STATUSES)
  status: PublishStatus;

  @IsOptional()
  @IsInt()
  caseStudyId?: number | null;
}

export class ProjectOrderDto {
  @IsArray()
  @ArrayUnique()
  @IsInt({ each: true })
  ids: number[];
}
