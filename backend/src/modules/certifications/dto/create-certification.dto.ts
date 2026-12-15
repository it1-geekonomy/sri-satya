import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Min, ValidateIf } from 'class-validator';
import { ContentStatus } from '../../../common/enums/content-status.enum';

export class CreateCertificationDto {
  @ApiPropertyOptional({
    default: 1,
    minimum: 1,
    description: 'Display order for sorting',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  displayOrder?: number;

  @ApiPropertyOptional({
    enum: ContentStatus,
    default: ContentStatus.DRAFT,
    description: 'Publication status',
  })
  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(ContentStatus)
  status?: ContentStatus;
}
