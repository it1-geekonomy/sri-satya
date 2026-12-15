import { ApiProperty, PartialType } from '@nestjs/swagger';
import { CreateTeamDto } from './create-team.dto';

export class CreateTeamMultipartDto extends CreateTeamDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'Member photo (WebP, AVIF, JPEG, or PNG, max 5MB)',
  })
  file: unknown;
}

export class UpdateTeamMultipartDto extends PartialType(
  CreateTeamMultipartDto,
) {}
