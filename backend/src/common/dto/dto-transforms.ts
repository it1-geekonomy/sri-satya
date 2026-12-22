import { applyDecorators } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength, ValidateIf } from 'class-validator';

export const emptyToUndefined = ({ value }: { value: unknown }) => {
  if (value === '' || value === null || value === undefined) return undefined;
  return typeof value === 'string' ? value.trim() || undefined : value;
};

export const emptyToNull = ({ value }: { value: unknown }) => {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed || trimmed.toLowerCase() === 'null') return null;
    return trimmed;
  }
  return value;
};

export const nullableTrim = (
  value?: string | null,
): string | null | undefined => {
  if (value === undefined) return undefined;
  if (value === null) return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.toLowerCase() === 'null') return null;
  return trimmed;
};

export function OptionalNullableString(maxLength?: number) {
  const decorators: PropertyDecorator[] = [
    Transform(emptyToNull),
    IsOptional(),
    ValidateIf((_, value) => value !== null && value !== undefined),
    IsString(),
  ];
  if (maxLength !== undefined) {
    decorators.push(MaxLength(maxLength));
  }
  return applyDecorators(...decorators);
}
