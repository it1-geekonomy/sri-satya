import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';

const trimValue = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

const emptyToUndefined = ({ value }: { value: unknown }) => {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed === '' ? undefined : trimmed;
  }
  return value === null || value === undefined ? undefined : value;
};

export class CreateCategoryDto {
  @ApiProperty({ example: 'Industrial Construction', maxLength: 100 })
  @Transform(trimValue)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;
}

export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {}

export class QueryCategoryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Search by category name' })
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsString()
  search?: string;
}
