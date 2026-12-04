import { PartialType } from '@nestjs/swagger';
import { CreateHomeStatDto } from './create-home-stat.dto';

export class UpdateHomeStatDto extends PartialType(CreateHomeStatDto) {}
