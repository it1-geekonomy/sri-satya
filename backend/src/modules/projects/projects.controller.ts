import {
  Body,
  Controller,
  Delete,
  Get,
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
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ApiTagsConst } from '../../common/constants/api-tags';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import { CreateProjectDto } from './dto/create-project.dto';
import { QueryProjectsDto } from './dto/query-projects.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectsService, ProjectUploadFiles } from './projects.service';

const PROJECT_UPLOAD_FIELDS = [
  { name: 'cardImage', maxCount: 1 },
  { name: 'bannerImage', maxCount: 1 },
  { name: 'galleryImages', maxCount: 20 },
];

const PROJECT_FORM_PROPERTIES = {
  title: { type: 'string', example: 'National Highway Corridor Upgrade' },
  slug: { type: 'string', example: 'national-highway-corridor-upgrade' },
  category: { type: 'string', example: 'Highways & Bridges' },
  clientName: { type: 'string', example: 'NHAI' },
  location: { type: 'string', example: 'Karnataka, India' },
  serviceScope: { type: 'string', example: 'EPC / Civil Infrastructure' },
  shortDescription: { type: 'string' },
  metaTitle: { type: 'string' },
  metaDescription: { type: 'string' },
  cardImage: { type: 'string', format: 'binary' },
  bannerImage: { type: 'string', format: 'binary' },
  galleryImages: {
    type: 'array',
    items: { type: 'string', format: 'binary' },
  },
  status: {
    type: 'string',
    enum: Object.values(ContentStatus),
    default: ContentStatus.DRAFT,
  },
};

@ApiTags(ApiTagsConst.PROJECTS)
@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Public()
  @Get('public')
  @ApiOperation({ summary: 'List published projects (public)' })
  @ApiOkResponse({
    description:
      'Paginated published projects with id, title, slug, category, clientName, sector, location, completionStatus, cardImageUrl, bannerImageUrl',
  })
  findAllPublished(@Query() query: QueryProjectsDto) {
    return this.projectsService.findAllPublished(query);
  }

  @Public()
  @Get('public/:slug')
  @ApiOperation({
    summary: 'Get a published project by slug with related projects (public)',
  })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiOkResponse({ description: 'Project details with related projects' })
  async findPublishedBySlug(
    @Param('slug') slug: string,
    @Query('limit') limit?: string,
    @Query('page') page?: string,
  ) {
    const data = await this.projectsService.findPublishedBySlug(
      slug,
      limit ? parseInt(limit, 10) : undefined,
      page ? parseInt(page, 10) : undefined,
    );
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }

  @Post()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a project with image uploads (admin)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['title', 'category', 'cardImage'],
      properties: PROJECT_FORM_PROPERTIES,
    },
  })
  @ApiCreatedResponse({ description: 'Project created successfully' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  @UseInterceptors(
    FileFieldsInterceptor(PROJECT_UPLOAD_FIELDS, {
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async create(
    @Body() dto: CreateProjectDto,
    @UploadedFiles() files: ProjectUploadFiles,
  ) {
    const data = await this.projectsService.create(dto, files);
    return {
      statusCode: HttpStatus.CREATED,
      data,
    };
  }

  @Get()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List all projects (admin)' })
  @ApiOkResponse({ description: 'Paginated list of projects' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  findAll(@Query() query: QueryProjectsDto) {
    return this.projectsService.findAll(query);
  }

  @Get('deleted')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List soft-deleted projects (admin)' })
  @ApiOkResponse({ description: 'Paginated list of soft-deleted projects' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  findAllDeleted(@Query() query: QueryProjectsDto) {
    return this.projectsService.findAll({ ...query, onlyDeleted: true });
  }

  @Get(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get project by id (admin)' })
  @ApiOkResponse({ description: 'Project details' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.projectsService.findOne(id);
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }

  @Patch(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update project and/or images (admin)' })
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiBody({
    schema: {
      type: 'object',
      properties: PROJECT_FORM_PROPERTIES,
    },
  })
  @ApiOkResponse({ description: 'Project updated successfully' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  @UseInterceptors(
    FileFieldsInterceptor(PROJECT_UPLOAD_FIELDS, {
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProjectDto,
    @UploadedFiles() files: ProjectUploadFiles,
  ) {
    const data = await this.projectsService.update(id, dto, files);
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }

  @Delete(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Soft-delete project (admin)' })
  @ApiOkResponse({ description: 'Project soft-deleted successfully' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.projectsService.remove(id);
    return {
      statusCode: HttpStatus.OK,
    };
  }

  @Patch(':id/restore')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Restore soft-deleted project (admin)' })
  @ApiOkResponse({ description: 'Project restored successfully' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async restore(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.projectsService.restore(id);
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }
}
