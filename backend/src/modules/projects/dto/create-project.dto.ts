import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import {
  emptyToUndefined,
  OptionalNullableString,
} from '../../../common/dto/dto-transforms';
import { SeoMetaDto } from '../../../common/dto/seo-meta.dto';
import { ContentStatus } from '../../../common/enums/content-status.enum';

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
  if (value === undefined) return undefined;
  if (value === null || value === '') return [];
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed || trimmed.toLowerCase() === 'null') return [];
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

export class CreateProjectDto extends SeoMetaDto {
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

  @ApiPropertyOptional({ example: 'NHAI', maxLength: 255, nullable: true })
  @OptionalNullableString(255)
  clientName?: string | null;

  @ApiPropertyOptional({
    example: 'Karnataka, India',
    maxLength: 255,
    nullable: true,
  })
  @OptionalNullableString(255)
  location?: string | null;

  @ApiPropertyOptional({
    example: 'Public Infrastructure',
    maxLength: 255,
    nullable: true,
  })
  @OptionalNullableString(255)
  sector?: string | null;

  @ApiPropertyOptional({ example: 'Completed', maxLength: 100, nullable: true })
  @OptionalNullableString(100)
  completionStatus?: string | null;

  @ApiPropertyOptional({
    example: 'EPC / Civil Infrastructure',
    maxLength: 255,
    nullable: true,
  })
  @OptionalNullableString(255)
  serviceScope?: string | null;

  @ApiPropertyOptional({
    example: 'Four-lane highway widening and flyover construction.',
    nullable: true,
  })
  @OptionalNullableString()
  shortDescription?: string | null;

  @ApiPropertyOptional({
    description:
      'Card image URL (optional if uploading cardImage file via multipart/form-data)',
  })
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsString()
  cardImageUrl?: string;

  @ApiPropertyOptional({
    description:
      'Banner image URL (optional if uploading bannerImage file via multipart/form-data; pass null or empty string to clear)',
    nullable: true,
  })
  @OptionalNullableString()
  bannerImageUrl?: string | null;

  @ApiPropertyOptional({
    type: [String],
    description:
      'Existing gallery image URLs (JSON array or comma-separated when updating; pass [], null, or empty string to clear)',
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
