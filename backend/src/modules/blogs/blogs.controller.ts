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
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { ApiTagsConst } from '../../common/constants/api-tags';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { UserRole } from '../../common/enums/user-role.enum';
import { BlogsService, type BlogUploadFiles } from './blogs.service';
import {
  CreateBlogMultipartDto,
  UpdateBlogMultipartDto,
} from './dto/blog-multipart.dto';
import { CreateBlogDto } from './dto/create-blog.dto';
import { QueryBlogsDto } from './dto/query-blogs.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';

@ApiTags(ApiTagsConst.BLOGS)
@Controller('blogs')
export class BlogsController {
  constructor(private readonly blogsService: BlogsService) {}

  @Post()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: CreateBlogMultipartDto })
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'cardImage', maxCount: 1 },
      { name: 'bannerImage', maxCount: 1 },
      { name: 'contentImage', maxCount: 1 },
    ]),
  )
  @ApiOperation({ summary: 'Create blog post (admin)' })
  async create(
    @Body() dto: CreateBlogDto,
    @UploadedFiles() files?: BlogUploadFiles,
  ) {
    const data = await this.blogsService.create(dto, files);
    return { statusCode: HttpStatus.CREATED, data };
  }

  @Get()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List all blogs with pagination & filters (admin)' })
  async findAll(@Query() query: QueryBlogsDto) {
    const result = await this.blogsService.findAll(query);
    return { statusCode: HttpStatus.OK, ...result };
  }

  @Get('deleted')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List recently deleted blogs (CMS trash)' })
  async findDeleted(@Query() query: PaginationQueryDto) {
    const result = await this.blogsService.findDeleted(query);
    return { statusCode: HttpStatus.OK, ...result };
  }

  @Public()
  @Get('public')
  @ApiOperation({ summary: 'List published blogs (public card summary)' })
  @ApiOkResponse({
    description:
      'Paginated published blogs with id, slug, title, category, blogDate, shortDescription, cardImageUrl, bannerImageUrl, contentImageUrl',
  })
  async findPublished(@Query() query: QueryBlogsDto) {
    const result = await this.blogsService.findAllPublic(query);
    return { statusCode: HttpStatus.OK, ...result };
  }

  @Public()
  @Get('public/:slug')
  @ApiOperation({
    summary: 'Get published blog by slug with related blogs (public)',
  })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'page', required: false, type: Number })
  async findPublishedBySlug(
    @Param('slug') slug: string,
    @Query('limit') limit?: string,
    @Query('page') page?: string,
  ) {
    const data = await this.blogsService.findPublishedBySlugWithRelated(
      slug,
      limit ? parseInt(limit, 10) : undefined,
      page ? parseInt(page, 10) : undefined,
    );
    return { statusCode: HttpStatus.OK, data };
  }

  @Get(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get blog by id (admin)' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.blogsService.findOne(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id/restore')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Restore soft-deleted blog (admin)' })
  async restore(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.blogsService.restore(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiBody({ type: UpdateBlogMultipartDto })
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'cardImage', maxCount: 1 },
      { name: 'bannerImage', maxCount: 1 },
      { name: 'contentImage', maxCount: 1 },
    ]),
  )
  @ApiOperation({ summary: 'Update blog (admin)' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateBlogDto,
    @UploadedFiles() files?: BlogUploadFiles,
  ) {
    const data = await this.blogsService.update(id, dto, files);
    return { statusCode: HttpStatus.OK, data };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Soft-delete blog (admin)' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.blogsService.remove(id);
    return { statusCode: HttpStatus.OK };
  }
}
