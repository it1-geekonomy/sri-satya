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
import { ProjectCategoriesService } from './project-categories.service';

@ApiTags(ApiTagsConst.PROJECT_CATEGORIES)
@Roles(UserRole.ADMIN)
@Controller('project-categories')
export class ProjectCategoriesController {
  constructor(private readonly service: ProjectCategoriesService) {}

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create project category (admin)' })
  @ApiCreatedResponse({ description: 'Project category created successfully' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async create(@Body() dto: CreateCategoryDto) {
    const data = await this.service.create(dto);
    return { statusCode: HttpStatus.CREATED, data };
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List project categories (admin)' })
  @ApiOkResponse({ description: 'Paginated list of project categories' })
  findAll(@Query() query: QueryCategoryDto) {
    return this.service.findAll(query);
  }

  @Public()
  @Get('public')
  @ApiOperation({ summary: 'List published project categories (public)' })
  @ApiOkResponse({ description: 'List of published project categories' })
  async findPublic() {
    const data = await this.service.findPublic();
    return { statusCode: HttpStatus.OK, data };
  }

  @Get('deleted')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List soft-deleted project categories (CMS trash)' })
  @ApiOkResponse({ description: 'Paginated trash list' })
  findDeleted(@Query() query: PaginationQueryDto) {
    return this.service.findDeleted(query);
  }

  @Get(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get project category by id (admin)' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.service.findOne(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update project category (admin)' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCategoryDto,
  ) {
    const data = await this.service.update(id, dto);
    return { statusCode: HttpStatus.OK, data };
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Soft-delete project category (admin)' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.service.remove(id);
    return { statusCode: HttpStatus.OK, message: 'Project category deleted' };
  }

  @Patch(':id/restore')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Restore soft-deleted project category (admin)' })
  async restore(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.service.restore(id);
    return { statusCode: HttpStatus.OK, data };
  }
}
