import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { OptionalNullableString } from '../../../common/dto/dto-transforms';
import { SeoMetaDto } from '../../../common/dto/seo-meta.dto';
import { ContentStatus } from '../../../common/enums/content-status.enum';

const trimValue = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateBlogDto extends SeoMetaDto {
  @ApiProperty({
    example: 'Annual Community Health Camp 2026',
    maxLength: 255,
  })
  @Transform(trimValue)
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @ApiPropertyOptional({
    example: 'annual-community-health-camp-2026',
    description:
      'Unique URL slug (auto-generated from title if omitted, max 255 chars)',
    maxLength: 255,
  })
  @Transform(trimValue)
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  slug?: string;

  @ApiProperty({
    example: 'Healthcare',
    maxLength: 100,
  })
  @Transform(trimValue)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  category: string;

  @ApiProperty({
    example: '2026-12-04',
    description: 'Publication date (YYYY-MM-DD or ISO 8601 date)',
  })
  @IsDateString()
  blogDate: string;

  @ApiPropertyOptional({
    example: 'Highlights from our free annual health checkup drive.',
    nullable: true,
  })
  @OptionalNullableString()
  shortDescription?: string | null;

  @ApiPropertyOptional({
    example: '<p>Article body before the content image...</p>',
    nullable: true,
  })
  @OptionalNullableString()
  contentBeforeImage?: string | null;

  @ApiPropertyOptional({
    example: '<p>Article body after the content image...</p>',
    nullable: true,
  })
  @OptionalNullableString()
  contentAfterImage?: string | null;

  @ApiPropertyOptional({
    enum: ContentStatus,
    default: ContentStatus.DRAFT,
    description: 'Publication status (draft, published, archived)',
  })
  @IsOptional()
  @IsEnum(ContentStatus, {
    message: 'status must be one of: draft, published, archived',
  })
  status?: ContentStatus;
}
