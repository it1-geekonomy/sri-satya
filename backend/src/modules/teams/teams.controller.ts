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
import { ContentStatus } from '../../common/enums/content-status.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import { type CdnFile } from '../../common/storage/cdn.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { QueryTeamDto } from './dto/query-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { TeamsService } from './teams.service';

const UNAUTHORIZED = {
  description: 'Missing, invalid, or expired bearer token',
};

const teamFormSchema = (required: string[]) => ({
  schema: {
    type: 'object',
    required,
    properties: {
      file: {
        type: 'string',
        format: 'binary',
        description: 'Member photo (WebP, AVIF, JPEG, or PNG, max 5MB)',
      },
      fullName: { type: 'string', maxLength: 255, example: 'Dr. A. Kumar' },
      designation: {
        type: 'string',
        maxLength: 255,
        example: 'Founder & Chairman',
      },
      teamImageUrl: {
        type: 'string',
        description: 'Public image URL (optional if uploading a file)',
      },
      displayOrder: { type: 'integer', minimum: 1, default: 1 },
      status: {
        type: 'string',
        enum: Object.values(ContentStatus),
        default: ContentStatus.DRAFT,
      },
    },
  },
});

@ApiTags(ApiTagsConst.TEAMS)
@Controller('teams')
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) {}

  @Public()
  @Get('public')
  @ApiOperation({ summary: 'List published leadership team (public)' })
  @ApiOkResponse({ description: 'Published members ordered by displayOrder' })
  async findAllPublic() {
    const data = await this.teamsService.findAllPublic();
    return { statusCode: HttpStatus.OK, data };
  }

  @Post()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Create team member (admin)' })
  @ApiBody(teamFormSchema(['fullName', 'designation']))
  @ApiCreatedResponse({ description: 'Team member created successfully' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async create(@Body() dto: CreateTeamDto, @UploadedFile() file?: CdnFile) {
    const data = await this.teamsService.create(dto, file);
    return { statusCode: HttpStatus.CREATED, data };
  }

  @Get()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'List team members with pagination, status filter, search (admin)',
  })
  @ApiOkResponse({ description: 'Paginated list of team members' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async findAll(@Query() query: QueryTeamDto) {
    const result = await this.teamsService.findAll(query);
    return { statusCode: HttpStatus.OK, ...result };
  }

  @Get('deleted')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List recently deleted team members (CMS trash)' })
  @ApiOkResponse({ description: 'Paginated trash list' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async findDeleted(@Query() query: PaginationQueryDto) {
    const result = await this.teamsService.findDeleted(query);
    return { statusCode: HttpStatus.OK, ...result };
  }

  @Get(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get team member by id (admin)' })
  @ApiOkResponse({ description: 'Team member details' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.teamsService.findOne(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Update team member (admin)' })
  @ApiBody(teamFormSchema([]))
  @ApiOkResponse({ description: 'Team member updated successfully' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTeamDto,
    @UploadedFile() file?: CdnFile,
  ) {
    const data = await this.teamsService.update(id, dto, file);
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id/restore')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Restore soft-deleted team member (admin)' })
  @ApiOkResponse({ description: 'Team member restored successfully' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async restore(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.teamsService.restore(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Delete(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Soft delete team member (admin)' })
  @ApiOkResponse({ description: 'Team member soft deleted successfully' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.teamsService.remove(id);
    return { statusCode: HttpStatus.OK };
  }
}
