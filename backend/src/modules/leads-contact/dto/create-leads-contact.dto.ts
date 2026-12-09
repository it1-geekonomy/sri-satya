import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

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
  })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  message!: string;
}
