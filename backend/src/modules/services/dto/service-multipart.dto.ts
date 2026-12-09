import { ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { CreateServiceDto } from './create-service.dto';

export class CreateServiceMultipartDto extends OmitType(CreateServiceDto, [
  'scopeItems',
] as const) {
  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Service image file (WebP, AVIF, JPEG, or PNG, max 5MB)',
  })
  file?: unknown;

  @ApiPropertyOptional({
    type: 'object',
    additionalProperties: true,
    description:
      'JSON array of scope items [{ "title": string, "description": string }]',
    example: [
      {
        title: 'Factory and industrial buildings',
        description:
          'Civil construction for factory and industrial facilities.',
      },
    ],
  })
  scopeItems?: unknown;
}

export class UpdateServiceMultipartDto extends PartialType(
  CreateServiceMultipartDto,
) {}
