import { ApiProperty, PartialType } from '@nestjs/swagger';
import { CreateHomeBannerDto } from './create-home-banner.dto';

export class CreateHomeBannerMultipartDto extends CreateHomeBannerDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'Banner image file (WebP, AVIF, JPEG, or PNG, max 5MB)',
  })
  file: unknown;
}

export class UpdateHomeBannerMultipartDto extends PartialType(
  CreateHomeBannerMultipartDto,
) {}
