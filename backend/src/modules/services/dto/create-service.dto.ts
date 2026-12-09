import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { plainToInstance, Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { ContentStatus } from '../../../common/enums/content-status.enum';

const trimValue = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

const emptyToUndefined = ({ value }: { value: unknown }) => {
  if (value === '' || value === null || value === undefined) return undefined;
  return typeof value === 'string' ? value.trim() || undefined : value;
};

export class ServiceScopeItemDto {
  @ApiProperty({ example: 'Factory and industrial buildings', maxLength: 255 })
  @Transform(trimValue)
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @ApiProperty({
    example: 'Civil construction for factory and industrial facilities.',
  })
  @Transform(trimValue)
  @IsString()
  @IsNotEmpty()
  description: string;
}

const isPlainObject = (val: unknown): val is Record<string, unknown> =>
  Boolean(val) && typeof val === 'object' && !Array.isArray(val);

const parseScopeItemEntry = (item: unknown): unknown => {
  let entry = item;
  if (typeof item === 'string') {
    const trimmed = item.trim();
    if (!trimmed) return item;
    try {
      entry = JSON.parse(trimmed);
    } catch {
      return item;
    }
  }

  return isPlainObject(entry)
    ? plainToInstance(ServiceScopeItemDto, entry)
    : entry;
};

const parseScopeItems = ({ value }: { value: unknown }) => {
  if (value === '' || value === null || value === undefined) return undefined;

  let parsed: unknown = value;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      if (trimmed.startsWith('{')) {
        try {
          parsed = JSON.parse(`[${trimmed}]`);
        } catch {
          return value;
        }
      } else {
        return value;
      }
    }
  }

  if (isPlainObject(parsed)) {
    parsed = [parsed];
  }

  if (!Array.isArray(parsed)) {
    return parsed;
  }

  return parsed.map(parseScopeItemEntry);
};

export class CreateServiceDto {
  @ApiProperty({
    example: 'Industrial Construction',
    description: 'Short service name (distinct from the page display title)',
    maxLength: 255,
  })
  @Transform(trimValue)
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  serviceName: string;

  @ApiProperty({
    example: 'Industrial & Factory Construction',
    maxLength: 255,
  })
  @Transform(trimValue)
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @ApiPropertyOptional({
    example: 'industrial-construction',
    description:
      'URL-friendly unique slug (auto-generated from serviceName if omitted, max 255 chars)',
    maxLength: 255,
  })
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsString()
  @MaxLength(255)
  slug?: string;

  @ApiPropertyOptional({
    example:
      'Industrial buildings, structural works and associated building services.',
  })
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsString()
  shortDescription?: string;

  @ApiPropertyOptional({
    example:
      'Industrial projects bring together large structures, building systems and the needs of daily operations.',
  })
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsString()
  content?: string;

  @ApiPropertyOptional({
    type: [ServiceScopeItemDto],
    description:
      'Service scope checklist items [{ title, description }] (JSON array or JSON string in multipart/form-data)',
    example: [
      {
        title: 'Factory and industrial buildings',
        description:
          'Civil construction for factory and industrial facilities.',
      },
    ],
  })
  @Transform(parseScopeItems)
  @IsOptional()
  @IsArray()
  @IsObject({ each: true })
  @ValidateNested({ each: true })
  scopeItems?: ServiceScopeItemDto[];

  @ApiPropertyOptional({
    default: 1,
    minimum: 1,
    description: 'Display order for sorting',
  })
  @Transform(emptyToUndefined)
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  displayOrder?: number;

  @ApiPropertyOptional({
    enum: ContentStatus,
    default: ContentStatus.DRAFT,
    description: 'Publication status (draft, published, archived)',
  })
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsEnum(ContentStatus, {
    message: 'status must be one of: draft, published, archived',
  })
  status?: ContentStatus;
}
