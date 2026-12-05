import { ApiProperty, PartialType } from '@nestjs/swagger';
import { CreateCertificationDto } from './create-certification.dto';

export class CreateCertificationMultipartDto extends CreateCertificationDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'Certificate image file (WebP, AVIF, JPEG, or PNG, max 5MB)',
  })
  file: unknown;
}

export class UpdateCertificationMultipartDto extends PartialType(
  CreateCertificationMultipartDto,
) {}
