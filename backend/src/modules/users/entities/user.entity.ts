import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '../../../common/enums/user-role.enum';

export class User {
  @ApiProperty({ example: 'a0b1c2d3-e4f5-6789-0123-456789abcdef' })
  id: string;

  @ApiProperty({ example: 'Admin User' })
  fullName: string;

  @ApiProperty({
    enum: UserRole,
    example: UserRole.ADMIN,
    default: UserRole.ADMIN,
  })
  role: UserRole | string;

  @ApiProperty({ example: 'admin@srisatya.org' })
  email: string;

  @ApiProperty({ example: '2026-10-24T10:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-10-24T10:00:00.000Z' })
  updatedAt: Date;

  @ApiPropertyOptional({ example: null })
  deletedAt?: Date | null;
}
