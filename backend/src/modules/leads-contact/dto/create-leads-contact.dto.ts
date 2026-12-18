import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateIf,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export const LEAD_INQUIRY_TYPES = ['enquiry', 'job'] as const;
export type LeadInquiryType = (typeof LEAD_INQUIRY_TYPES)[number];

export class CreateLeadsContactDto {
  @ApiProperty({
    example: 'John Doe',
    maxLength: 255,
  })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  fullName!: string;

  @ApiProperty({
    example: 'john.doe@example.com',
    maxLength: 255,
  })
  @Transform(trim)
  @IsEmail()
  @IsNotEmpty()
  @MaxLength(255)
  email!: string;

  @ApiPropertyOptional({
    example: '+1234567890',
    maxLength: 20,
  })
  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @ApiProperty({
    example: 'I am interested in your services. Please contact me.',
    description:
      'Contact message, or “Tell us about yourself” for job applications.',
  })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  message!: string;

  @ApiPropertyOptional({
    example: 'enquiry',
    enum: LEAD_INQUIRY_TYPES,
    description: 'enquiry (Contact Us) or job (Careers apply)',
    default: 'enquiry',
  })
  @Transform(({ value }) => {
    if (typeof value !== 'string') return value;
    const normalized = value.trim().toLowerCase();
    return normalized || 'enquiry';
  })
  @IsOptional()
  @IsIn(LEAD_INQUIRY_TYPES)
  inquiryType?: LeadInquiryType;

  @ApiPropertyOptional({
    example: 'Site Engineer',
    maxLength: 255,
    description: 'Required when inquiryType is job',
  })
  @Transform(trim)
  @ValidateIf((o: CreateLeadsContactDto) => o.inquiryType === 'job')
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  position?: string;
}
