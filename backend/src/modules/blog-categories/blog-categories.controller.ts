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
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { UserRole } from '../../common/enums/user-role.enum';
import {
  CreateCategoryDto,
  QueryCategoryDto,
  UpdateCategoryDto,
} from '../categories/dto/category.dto';
import { BlogCategoriesService } from './blog-categories.service';

@ApiTags(ApiTagsConst.BLOG_CATEGORIES)
@Roles(UserRole.ADMIN)
@Controller('blog-categories')
export class BlogCategoriesController {
  constructor(private readonly service: BlogCategoriesService) {}

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create blog category (admin)' })
  @ApiCreatedResponse({ description: 'Blog category created successfully' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async create(@Body() dto: CreateCategoryDto) {
    const data = await this.service.create(dto);
    return { statusCode: HttpStatus.CREATED, data };
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List blog categories (admin)' })
  @ApiOkResponse({ description: 'Paginated list of blog categories' })
  findAll(@Query() query: QueryCategoryDto) {
    return this.service.findAll(query);
  }

  @Public()
  @Get('public')
  @ApiOperation({ summary: 'List published blog categories (public)' })
  @ApiOkResponse({ description: 'List of published blog categories' })
  async findPublic() {
    const data = await this.service.findPublic();
    return { statusCode: HttpStatus.OK, data };
  }

  @Get('deleted')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List soft-deleted blog categories (CMS trash)' })
  @ApiOkResponse({ description: 'Paginated trash list' })
  findDeleted(@Query() query: PaginationQueryDto) {
    return this.service.findDeleted(query);
  }

  @Get(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get blog category by id (admin)' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.service.findOne(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update blog category (admin)' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCategoryDto,
  ) {
    const data = await this.service.update(id, dto);
    return { statusCode: HttpStatus.OK, data };
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Soft-delete blog category (admin)' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.service.remove(id);
    return { statusCode: HttpStatus.OK, message: 'Blog category deleted' };
  }

  @Patch(':id/restore')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Restore soft-deleted blog category (admin)' })
  async restore(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.service.restore(id);
    return { statusCode: HttpStatus.OK, data };
  }
}
