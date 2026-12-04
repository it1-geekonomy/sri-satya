import { ApiPropertyOptional, OmitType } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { ContentStatus } from '../../../common/enums/content-status.enum';

export class DeletedHomeBannerQueryDto extends OmitType(PaginationQueryDto, [
  'search',
  'includeDeleted',
  'onlyDeleted',
] as const) {}

export class QueryHomeBannerDto extends OmitType(PaginationQueryDto, [
  'search',
] as const) {
  @ApiPropertyOptional({
    enum: ContentStatus,
    description: 'Filter banners by publication status',
  })
  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;
}
