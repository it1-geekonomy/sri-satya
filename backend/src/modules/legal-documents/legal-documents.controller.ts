import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseEnumPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ApiTagsConst } from '../../common/constants/api-tags';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { LegalDocumentType } from '../../common/enums/legal-document-type.enum';
import { CreateLegalDocumentDto } from './dto/create-legal-document.dto';
import { QueryLegalDocumentsDto } from './dto/query-legal-documents.dto';
import { UpdateLegalDocumentDto } from './dto/update-legal-document.dto';
import { LegalDocumentsService } from './legal-documents.service';

@ApiTags(ApiTagsConst.LEGAL_DOCUMENTS)
@Roles(UserRole.ADMIN)
@Controller('legal-documents')
export class LegalDocumentsController {
  constructor(private readonly service: LegalDocumentsService) {}

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a terms or privacy document (admin)' })
  @ApiCreatedResponse({ description: 'Legal document created successfully' })
  @ApiUnauthorizedResponse({ description: 'Admin bearer token required' })
  async create(@Body() dto: CreateLegalDocumentDto) {
    const data = await this.service.create(dto);
    return { statusCode: HttpStatus.CREATED, data };
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List legal documents (admin)' })
  @ApiOkResponse({ description: 'Paginated legal documents' })
  findAll(@Query() query: QueryLegalDocumentsDto) {
    return this.service.findAll(query);
  }

  @Get('deleted')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List deleted legal documents (admin)' })
  findDeleted(@Query() query: QueryLegalDocumentsDto) {
    return this.service.findDeleted(query);
  }

  @Public()
  @Get('public/:type')
  @ApiOperation({ summary: 'Get the published document of a type (public)' })
  @ApiOkResponse({ description: 'Published legal document, or null' })
  findPublished(
    @Param('type', new ParseEnumPipe(LegalDocumentType))
    type: LegalDocumentType,
  ) {
    return this.service.findPublished(type);
  }

  @Get(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get legal document by id (admin)' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return { statusCode: HttpStatus.OK, data: await this.service.findOne(id) };
  }

  @Patch(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update legal document (admin)' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateLegalDocumentDto,
  ) {
    return {
      statusCode: HttpStatus.OK,
      data: await this.service.update(id, dto),
    };
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOkResponse({ description: 'Legal document soft-deleted successfully' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.service.remove(id);
    return { statusCode: HttpStatus.OK };
  }

  @Patch(':id/restore')
  @ApiBearerAuth()
  @ApiOkResponse({ description: 'Legal document restored successfully' })
  async restore(@Param('id', ParseUUIDPipe) id: string) {
    return { statusCode: HttpStatus.OK, data: await this.service.restore(id) };
  }
}
