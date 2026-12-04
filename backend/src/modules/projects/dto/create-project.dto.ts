import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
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

  @ApiPropertyOptional({
    example: 'EPC / Civil Infrastructure',
    maxLength: 255,
  })
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsString()
  @MaxLength(255)
  serviceScope?: string;

  @ApiPropertyOptional({ example: 245.5, minimum: 0 })
  @Transform(emptyToUndefined)
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  projectCostCrore?: number;

  @ApiPropertyOptional({
    example: 'Four-lane highway widening and flyover construction.',
  })
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsString()
  shortDescription?: string;

  @ApiPropertyOptional({
    example: 'Detailed project overview and engineering milestones...',
  })
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsString()
  content?: string;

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

  @ApiPropertyOptional({ default: false, description: 'Show on home page' })
  @Transform(({ value }) => {
    if (value === '' || value === null || value === undefined) return undefined;
    return value === true || value === 'true';
  })
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @ApiPropertyOptional({ default: 1, minimum: 0 })
  @Transform(emptyToUndefined)
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  displayOrder?: number;

  @ApiPropertyOptional({ enum: ContentStatus, default: ContentStatus.DRAFT })
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;
}
