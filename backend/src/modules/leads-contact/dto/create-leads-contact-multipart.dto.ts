import { ApiPropertyOptional } from '@nestjs/swagger';
import { CreateLeadsContactDto } from './create-leads-contact.dto';

export class CreateLeadsContactMultipartDto extends CreateLeadsContactDto {
  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description:
      'Resume file for job applications (PDF or DOC/DOCX, max 5MB). Field name must be `cv`. Required when inquiryType is job.',
  })
  cv?: unknown;
}
