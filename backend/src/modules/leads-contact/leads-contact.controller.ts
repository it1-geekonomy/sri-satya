import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import type { CdnFile } from '../../common/storage/cdn.service';
import { ApiTagsConst } from '../../common/constants/api-tags';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { UserRole } from '../../common/enums/user-role.enum';
import { LeadsContactService } from './leads-contact.service';
import { CreateLeadsContactDto } from './dto/create-leads-contact.dto';
import { CreateLeadsContactMultipartDto } from './dto/create-leads-contact-multipart.dto';
import { UpdateLeadsContactDto } from './dto/update-leads-contact.dto';

@ApiTags(ApiTagsConst.LEADS_CONTACT)
@Controller('leads-contact')
export class LeadsContactController {
  constructor(private readonly leadsContactService: LeadsContactService) {}

  @Public()
  @Post()
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiBody({ type: CreateLeadsContactMultipartDto })
  @UseInterceptors(
    FileInterceptor('cv', {
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  @ApiOperation({
    summary:
      'Create a Contact Us enquiry or Careers job application (public). For jobs, send multipart with field `cv` (PDF/DOC/DOCX).',
  })
  async create(
    @Body() dto: CreateLeadsContactDto,
    @UploadedFile() cvFile?: CdnFile,
  ) {
    const data = await this.leadsContactService.create(dto, cvFile);
    return { statusCode: HttpStatus.CREATED, data };
  }

  @Get()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'List all lead contacts with pagination & search (admin)',
  })
  async findAll(@Query() query: PaginationQueryDto) {
    const result = await this.leadsContactService.findAll(query);
    return { statusCode: HttpStatus.OK, ...result };
  }

  @Get('deleted')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List recently deleted lead contacts (CMS trash)' })
  async findDeleted(@Query() query: PaginationQueryDto) {
    const result = await this.leadsContactService.findDeleted(query);
    return { statusCode: HttpStatus.OK, ...result };
  }

  @Get(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get lead contact by id (admin)' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.leadsContactService.findOne(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update lead contact (admin)' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateLeadsContactDto,
  ) {
    const data = await this.leadsContactService.update(id, dto);
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id/restore')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Restore soft-deleted lead contact (admin)' })
  async restore(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.leadsContactService.restore(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Soft-delete lead contact (admin)' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.leadsContactService.remove(id);
    return { statusCode: HttpStatus.OK };
  }
}
