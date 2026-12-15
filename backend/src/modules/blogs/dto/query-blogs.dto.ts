import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { ContentStatus } from '../../../common/enums/content-status.enum';

export class QueryBlogsDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    enum: ContentStatus,
    description: 'Filter blogs by publication status',
  })
  @IsOptional()
  @IsEnum(ContentStatus, {
    message: 'status must be one of: draft, published, archived',
  })
  status?: ContentStatus;

  @ApiPropertyOptional({
    description: 'Filter blogs by category (case-insensitive)',
    maxLength: 100,
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsOptional()
  @IsString()
  @MaxLength(100)
  category?: string;
}
