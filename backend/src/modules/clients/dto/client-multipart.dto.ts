import { PartialType, ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsString, MaxLength, Min } from 'class-validator';
import { ContentStatus } from '../../../common/enums/content-status.enum';

export class CreateClientMultipartDto {
  @ApiProperty({ example: 'Acme Corp' })
  @IsString()
  @MaxLength(255)
  name: string;

  @ApiProperty({ example: 1, minimum: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  displayOrder: number;

  @ApiProperty({ enum: ContentStatus })
  @IsEnum(ContentStatus)
  status: ContentStatus;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'Client logo image file',
  })
  logo?: Express.Multer.File;
}

export class UpdateClientMultipartDto extends PartialType(
  CreateClientMultipartDto,
) {}
