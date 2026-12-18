import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { ContentStatus } from '../../../common/enums/content-status.enum';

const emptyToUndefined = ({ value }: { value: unknown }) =>
  value === '' || value === null || value === undefined ? undefined : value;

const parseJsonArray = ({ value }: { value: unknown }) => {
  if (value === '' || value === null || value === undefined) return undefined;
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    try {
      const parsed = JSON.parse(trimmed);
      return Array.isArray(parsed) ? parsed : value;
    } catch {
      return value;
    }
  }
  return value;
};

const parseStringArray = ({ value }: { value: unknown }) => {
  if (value === '' || value === null || value === undefined) return undefined;
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((item) => String(item).trim()).filter(Boolean);
        }
      } catch {
        // Fall through to single/comma-separated handling
      }
    }
    return trimmed
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return value;
};

export class CreateProjectDto {
  @ApiProperty({ example: 'National Highway Corridor Upgrade', maxLength: 255 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @ApiPropertyOptional({
    example: 'national-highway-corridor-upgrade',
    description:
      'URL-friendly unique slug (auto-generated from title if omitted)',
    maxLength: 255,
  })
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsString()
  @MaxLength(255)
  slug?: string;

  @ApiProperty({ example: 'Highways & Bridges', maxLength: 100 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  category: string;

  @ApiPropertyOptional({ example: 'NHAI', maxLength: 255 })
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsString()
  @MaxLength(255)
  clientName?: string;

  @ApiPropertyOptional({ example: 'Karnataka, India', maxLength: 255 })
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsString()
  @MaxLength(255)
  location?: string;

  @ApiPropertyOptional({ example: 'Public Infrastructure', maxLength: 255 })
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsString()
  @MaxLength(255)
  sector?: string;

  @ApiPropertyOptional({ example: 'Completed', maxLength: 100 })
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsString()
  @MaxLength(100)
  completionStatus?: string;

  @ApiPropertyOptional({
    example: 'EPC / Civil Infrastructure',
    maxLength: 255,
  })
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsString()
  @MaxLength(255)
  serviceScope?: string;

  @ApiPropertyOptional({
    example: 'Four-lane highway widening and flyover construction.',
  })
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsString()
  shortDescription?: string;

  @ApiPropertyOptional({
    example: 'Project overview before the content image...',
  })
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsString()
  contentBeforeImage?: string;

  @ApiPropertyOptional({
    example: 'Engineering milestones after the content image...',
  })
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsString()
  contentAfterImage?: string;

  @ApiPropertyOptional({
    description:
      'Content image URL (optional if uploading contentImage file via multipart/form-data)',
  })
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsString()
  contentImageUrl?: string;

  @ApiPropertyOptional({
    description:
      'Banner image URL (optional if uploading bannerImage file via multipart/form-data)',
  })
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsString()
  bannerImageUrl?: string;

  @ApiPropertyOptional({
    type: [String],
    description:
      'Existing gallery image URLs (JSON array or comma-separated when updating)',
  })
  @Transform(parseStringArray)
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  galleryImages?: string[];

  @ApiPropertyOptional({
    description:
      'Ordered dynamic project sections (text, table, highlights) as JSON array',
  })
  @Transform(parseJsonArray)
  @IsOptional()
  @IsArray()
  sections?: Record<string, unknown>[];

  @ApiPropertyOptional({ enum: ContentStatus, default: ContentStatus.DRAFT })
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;
}
