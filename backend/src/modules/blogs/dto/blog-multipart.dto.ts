import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CreateBlogDto } from './create-blog.dto';
import { UpdateBlogDto } from './update-blog.dto';

export class CreateBlogMultipartDto extends CreateBlogDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'Card thumbnail image (WebP, AVIF, JPEG, PNG, max 5MB).',
  })
  cardImage: unknown;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Optional banner image (WebP, AVIF, JPEG, PNG, max 5MB).',
  })
  bannerImage?: unknown;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Optional content image (WebP, AVIF, JPEG, PNG, max 5MB).',
  })
  contentImage?: unknown;
}

export class UpdateBlogMultipartDto extends UpdateBlogDto {
  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description:
      'Optional new card thumbnail image (WebP, AVIF, JPEG, PNG, max 5MB).',
  })
  cardImage?: unknown;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Optional new banner image (WebP, AVIF, JPEG, PNG, max 5MB).',
  })
  bannerImage?: unknown;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Optional new content image (WebP, AVIF, JPEG, PNG, max 5MB).',
  })
  contentImage?: unknown;
}
