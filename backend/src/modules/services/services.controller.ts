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
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ApiTagsConst } from '../../common/constants/api-tags';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { UserRole } from '../../common/enums/user-role.enum';
import { type CdnFile } from '../../common/storage/cdn.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { QueryServicesDto } from './dto/query-services.dto';
import {
  CreateServiceMultipartDto,
  UpdateServiceMultipartDto,
} from './dto/service-multipart.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { ServicesService } from './services.service';

@ApiTags(ApiTagsConst.SERVICES)
@Controller('services')
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  @Post()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiBody({ type: CreateServiceMultipartDto })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 20 * 1024 * 1024 },
    }),
  )
  @ApiOperation({ summary: 'Create service (admin)' })
  @ApiCreatedResponse({ description: 'Service created successfully' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async create(@Body() dto: CreateServiceDto, @UploadedFile() file?: CdnFile) {
    const data = await this.servicesService.create(dto, file);
    return { statusCode: HttpStatus.CREATED, data };
  }

  @Get()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'List all services with pagination & filters (admin)',
  })
  @ApiOkResponse({ description: 'Paginated list of services' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async findAll(@Query() query: QueryServicesDto) {
    const result = await this.servicesService.findAll(query);
    return { statusCode: HttpStatus.OK, ...result };
  }

  @Get('deleted')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List recently deleted services (CMS trash)' })
  @ApiOkResponse({ description: 'Paginated trash list' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async findDeleted(@Query() query: PaginationQueryDto) {
    const result = await this.servicesService.findDeleted(query);
    return { statusCode: HttpStatus.OK, ...result };
  }

  @Public()
  @Get('public')
  @ApiOperation({
    summary:
      'List published services for dropdown (slug, title, and serviceName, public)',
  })
  @ApiOkResponse({
    description: 'Ordered list of published service slugs, titles, and names',
  })
  async findPublicDropdown() {
    const data = await this.servicesService.findPublicDropdown();
    return { statusCode: HttpStatus.OK, data };
  }

  @Public()
  @Get('public/:slug')
  @ApiOperation({
    summary: 'Get published service by slug with related services (public)',
  })
  @ApiOkResponse({ description: 'Service details with related services' })
  async findPublicBySlug(@Param('slug') slug: string) {
    const data = await this.servicesService.findPublicBySlug(slug);
    return { statusCode: HttpStatus.OK, data };
  }

  @Get(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get service by id (admin)' })
  @ApiOkResponse({ description: 'Service details' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.servicesService.findOne(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id/restore')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Restore soft-deleted service (admin)' })
  @ApiOkResponse({ description: 'Service restored successfully' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async restore(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.servicesService.restore(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiBody({ type: UpdateServiceMultipartDto })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 20 * 1024 * 1024 },
    }),
  )
  @ApiOperation({ summary: 'Update service (admin)' })
  @ApiOkResponse({ description: 'Service updated successfully' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateServiceDto,
    @UploadedFile() file?: CdnFile,
  ) {
    const data = await this.servicesService.update(id, dto, file);
    return { statusCode: HttpStatus.OK, data };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Soft-delete service (admin)' })
  @ApiOkResponse({ description: 'Service soft-deleted successfully' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.servicesService.remove(id);
    return { statusCode: HttpStatus.OK };
  }
}
