import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { ContentStatus } from '../../../common/enums/content-status.enum';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';

export class ClientQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: ContentStatus })
  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;
}
