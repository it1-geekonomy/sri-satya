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
import { CreateHomeStatDto } from './dto/create-home-stat.dto';
import { QueryHomeStatsDto } from './dto/query-home-stats.dto';
import { UpdateHomeStatDto } from './dto/update-home-stat.dto';
import { HomeStatsService } from './home-stats.service';

@ApiTags(ApiTagsConst.HOME_STATS)
@Roles(UserRole.ADMIN)
@Controller('home-stats')
export class HomeStatsController {
  constructor(private readonly homeStatsService: HomeStatsService) {}

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create home stat counter (admin)' })
  @ApiCreatedResponse({ description: 'Home stat created successfully' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async create(@Body() dto: CreateHomeStatDto) {
    const data = await this.homeStatsService.create(dto);
    return {
      statusCode: HttpStatus.CREATED,
      data,
    };
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'List home stats with pagination and filters (admin)',
  })
  @ApiOkResponse({ description: 'Paginated list of home stats' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  findAll(@Query() query: QueryHomeStatsDto) {
    return this.homeStatsService.findAll(query);
  }

  @Public()
  @Get('public')
  @ApiOperation({
    summary: 'List published home stats ordered for display (public)',
  })
  @ApiOkResponse({ description: 'List of published home stats' })
  async findPublic() {
    const data = await this.homeStatsService.findPublic();
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }

  @Get('deleted')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'List recently deleted home stats (CMS trash)',
  })
  @ApiOkResponse({ description: 'Paginated trash list' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  findDeleted(@Query() query: PaginationQueryDto) {
    return this.homeStatsService.findDeleted(query);
  }

  @Get(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get home stat by id (admin)' })
  @ApiOkResponse({ description: 'Home stat details' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.homeStatsService.findOne(id);
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }

  @Patch(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update home stat (admin)' })
  @ApiOkResponse({ description: 'Home stat updated successfully' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateHomeStatDto,
  ) {
    const data = await this.homeStatsService.update(id, dto);
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Soft delete home stat (admin)' })
  @ApiOkResponse({ description: 'Home stat soft-deleted successfully' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.homeStatsService.remove(id);
    return {
      statusCode: HttpStatus.OK,
    };
  }

  @Patch(':id/restore')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Restore soft-deleted home stat (admin)' })
  @ApiOkResponse({ description: 'Home stat restored successfully' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async restore(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.homeStatsService.restore(id);
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }
}
