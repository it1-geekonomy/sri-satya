import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { ContentStatus } from '../../../common/enums/content-status.enum';

export class CreateHomeBannerDto {
  @ApiPropertyOptional({
    description:
      'Public image URL. Optional if uploading an image file via the `file` field.',
    example: 'https://cdn.example.com/home-banners/hero-1.webp',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  bannerImageUrl?: string;

  @ApiPropertyOptional({
    description: 'Display order in the hero slider (1-based)',
    default: 1,
    minimum: 1,
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  displayOrder?: number;

  @ApiPropertyOptional({
    enum: ContentStatus,
    default: ContentStatus.DRAFT,
    description: 'Publication status',
  })
  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;
}
