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
import { CreateHomeBannerDto } from './dto/create-home-banner.dto';
import { QueryHomeBannerDto } from './dto/query-home-banner.dto';
import { UpdateHomeBannerDto } from './dto/update-home-banner.dto';
import { HomeBannersService } from './home-banners.service';

@ApiTags(ApiTagsConst.HOME_BANNERS)
@Controller('home-banners')
export class HomeBannersController {
  constructor(private readonly homeBannersService: HomeBannersService) {}

  @Public()
  @Get('public')
  @ApiOperation({
    summary: 'List published home banners for hero slider (public)',
  })
  @ApiOkResponse({
    description: 'Published home banners ordered by displayOrder',
  })
  async findAllPublic() {
    const data = await this.homeBannersService.findAllPublic();
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }

  @Post()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Create home banner (admin)' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Banner image file (WebP, AVIF, JPEG, or PNG, max 5MB)',
        },
        bannerImageUrl: {
          type: 'string',
          description: 'Public image URL (optional if uploading a file)',
          example: 'https://cdn.example.com/home-banners/hero-1.webp',
        },
        displayOrder: {
          type: 'integer',
          minimum: 1,
          default: 1,
        },
        status: {
          type: 'string',
          enum: Object.values(ContentStatus),
          default: ContentStatus.DRAFT,
        },
      },
    },
  })
  @ApiCreatedResponse({
    description: 'Home banner created successfully',
  })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async create(
    @Body() dto: CreateHomeBannerDto,
    @UploadedFile() file?: CdnFile,
  ) {
    const data = await this.homeBannersService.create(dto, file);
    return {
      statusCode: HttpStatus.CREATED,
      data,
    };
  }

  @Get()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List all home banners with pagination (admin)' })
  @ApiOkResponse({ description: 'Paginated list of home banners' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async findAll(@Query() query: QueryHomeBannerDto) {
    return this.homeBannersService.findAll(query);
  }

  @Get('deleted')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'List recently deleted home banners (CMS trash)',
  })
  @ApiOkResponse({ description: 'Paginated trash list' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async findDeleted(@Query() query: PaginationQueryDto) {
    const result = await this.homeBannersService.findDeleted(query);
    return {
      statusCode: HttpStatus.OK,
      ...result,
    };
  }

  @Get(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get home banner by id (admin)' })
  @ApiOkResponse({
    description: 'Home banner details',
  })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.homeBannersService.findOne(id);
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }

  @Patch(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Update home banner (admin)' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'New banner image file (optional)',
        },
        bannerImageUrl: {
          type: 'string',
          description: 'New public image URL (optional)',
        },
        displayOrder: {
          type: 'integer',
          minimum: 1,
        },
        status: {
          type: 'string',
          enum: Object.values(ContentStatus),
        },
      },
    },
  })
  @ApiOkResponse({
    description: 'Home banner updated successfully',
  })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateHomeBannerDto,
    @UploadedFile() file?: CdnFile,
  ) {
    const data = await this.homeBannersService.update(id, dto, file);
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }

  @Patch(':id/restore')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Restore soft-deleted home banner (admin)' })
  @ApiOkResponse({ description: 'Home banner restored successfully' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async restore(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.homeBannersService.restore(id);
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }

  @Delete(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Soft delete home banner (admin)' })
  @ApiOkResponse({ description: 'Home banner soft deleted successfully' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.homeBannersService.remove(id);
    return {
      statusCode: HttpStatus.OK,
    };
  }
}
