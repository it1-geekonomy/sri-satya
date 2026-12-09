import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { ContentStatus } from '../../../common/enums/content-status.enum';

export class QueryServicesDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    enum: ContentStatus,
    description: 'Filter services by publication status',
  })
  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsOptional()
  @IsEnum(ContentStatus, {
    message: 'status must be one of: draft, published, archived',
  })
  status?: ContentStatus;
}
