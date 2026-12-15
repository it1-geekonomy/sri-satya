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
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { ApiTagsConst } from '../../common/constants/api-tags';
import { UserRole } from '../../common/enums/user-role.enum';
import {
  ClientFiles,
  ClientUploadedFiles,
  ClientsService,
} from './clients.service';

import { ClientQueryDto } from './dto/client-query.dto';
import {
  CreateClientMultipartDto,
  UpdateClientMultipartDto,
} from './dto/client-multipart.dto';

@ApiTags(ApiTagsConst.CLIENTS)
@Controller('clients')
export class ClientsController {
  constructor(private readonly service: ClientsService) {}

  @Post()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: CreateClientMultipartDto })
  @UseInterceptors(FileFieldsInterceptor([{ name: 'logo', maxCount: 1 }]))
  @ApiOperation({
    summary: 'Create client (CMS / super-admin)',
    description:
      'Send multipart form fields with the required `logo` file. Its CDN URL is stored on the row.',
  })
  @ApiCreatedResponse({ description: 'Client created successfully' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async create(
    @Body() dto: CreateClientMultipartDto,
    @UploadedFiles()
    files?: ClientUploadedFiles,
  ) {
    const data = await this.service.create(dto, this.toClientFiles(files));
    return {
      statusCode: HttpStatus.CREATED,
      message: 'Client created successfully',
      data,
    };
  }

  @Get()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'List all clients (CMS)',
    description:
      'Returns draft, published, and archived. Filter by status or search by name. Requires Bearer token.',
  })
  @ApiOkResponse({ description: 'Paginated CMS list' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async findAll(@Query() query: ClientQueryDto) {
    const result = await this.service.findAll(query);
    return {
      statusCode: HttpStatus.OK,
      message:
        result.meta.total === 0
          ? 'No clients found'
          : 'Clients fetched successfully',
      ...result,
    };
  }

  @Get('deleted')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'List recently deleted clients (CMS trash)',
    description:
      'Soft-deleted clients only, newest first. Restore with PATCH /clients/:id/restore.',
  })
  @ApiOkResponse({ description: 'Paginated trash list' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async findDeleted(@Query() query: ClientQueryDto) {
    const result = await this.service.findDeleted(query);
    return {
      statusCode: HttpStatus.OK,
      message:
        result.meta.total === 0
          ? 'No deleted clients found'
          : 'Deleted clients fetched successfully',
      ...result,
    };
  }

  @Public()
  @Get('published')
  @ApiOperation({
    summary: 'List published clients (website)',
    description: 'Public. Only status=published. No token required.',
  })
  @ApiOkResponse({ description: 'Paginated published list' })
  async findPublished(@Query() query: ClientQueryDto) {
    const result = await this.service.findPublished(query);
    return {
      statusCode: HttpStatus.OK,
      message:
        result.meta.total === 0
          ? 'No published clients found'
          : 'Published clients fetched successfully',
      ...result,
    };
  }

  @Get(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get client by id (CMS, any status)' })
  @ApiOkResponse({ description: 'Client fetched successfully' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.service.findOne(id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Client fetched successfully',
      data,
    };
  }

  @Patch(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: UpdateClientMultipartDto })
  @UseInterceptors(FileFieldsInterceptor([{ name: 'logo', maxCount: 1 }]))
  @ApiOperation({
    summary: 'Update client (CMS / super-admin)',
    description:
      'Optional new `logo` file replaces the previous CDN object. The logo is required on a client, so it cannot be removed, only replaced.',
  })
  @ApiOkResponse({ description: 'Client updated successfully' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateClientMultipartDto,
    @UploadedFiles()
    files?: ClientUploadedFiles,
  ) {
    const data = await this.service.update(id, dto, this.toClientFiles(files));
    return {
      statusCode: HttpStatus.OK,
      message: 'Client updated successfully',
      data,
    };
  }

  @Patch(':id/restore')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Restore soft-deleted client (CMS / super-admin)',
    description:
      'Clears deletedAt so the client shows again in CMS and on the website if published.',
  })
  @ApiOkResponse({ description: 'Client restored successfully' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async restore(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.service.restore(id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Client restored successfully',
      data,
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Soft-delete client (CMS / super-admin)',
    description: 'Sets deletedAt. Hidden from CMS lists and the website.',
  })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.service.remove(id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Client deleted successfully',
    };
  }

  private toClientFiles(files?: ClientUploadedFiles): ClientFiles {
    return {
      logo: files?.logo?.[0],
    };
  }
}
