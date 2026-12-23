import { ApiPropertyOptional } from '@nestjs/swagger';
import { OptionalNullableString } from './dto-transforms';

export class SeoMetaDto {
  @ApiPropertyOptional({
    example: 'Page Meta Title | Sri Satya Constructions',
    description:
      'Optional SEO meta title (pass null or empty string to clear on update)',
    maxLength: 255,
    nullable: true,
  })
  @OptionalNullableString(255)
  metaTitle?: string | null;

  @ApiPropertyOptional({
    example: 'Concise SEO meta description for search engines.',
    description:
      'Optional SEO meta description (pass null or empty string to clear on update)',
    nullable: true,
  })
  @OptionalNullableString()
  metaDescription?: string | null;
}
