import { ApiPropertyOptional } from '@nestjs/swagger';
import { CreateBlogDto } from './create-blog.dto';
import { UpdateBlogDto } from './update-blog.dto';

export class CreateBlogMultipartDto extends CreateBlogDto {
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
