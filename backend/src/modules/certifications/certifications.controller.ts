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
  ApiBadRequestResponse,
  ApiNotFoundResponse,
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
import { CreateCertificationDto } from './dto/create-certification.dto';
import { QueryCertificationsDto } from './dto/query-certifications.dto';
import { UpdateCertificationDto } from './dto/update-certification.dto';
import { CertificationsService } from './certifications.service';

@ApiTags(ApiTagsConst.CERTIFICATIONS)
@Roles(UserRole.ADMIN)
@Controller('certifications')
export class CertificationsController {
  constructor(private readonly certificationsService: CertificationsService) {}

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create certification (admin)' })
  @ApiCreatedResponse({ description: 'Certification created successfully' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async create(@Body() dto: CreateCertificationDto) {
    const data = await this.certificationsService.create(dto);
    return {
      statusCode: HttpStatus.CREATED,
      data,
    };
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'List certifications with pagination and filters (admin)',
  })
  @ApiOkResponse({ description: 'Paginated list of certifications' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  findAll(@Query() query: QueryCertificationsDto) {
    return this.certificationsService.findAll(query);
  }

  @Public()
  @Get('public')
  @ApiOperation({
    summary: 'List published certifications ordered for display (public)',
  })
  @ApiOkResponse({ description: 'List of published certifications' })
  async findPublic() {
    const data = await this.certificationsService.findPublic();
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }

  @Get('deleted')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'List deleted certifications, newest deletion first (admin)',
  })
  @ApiOkResponse({ description: 'Paginated certification trash' })
  @ApiUnauthorizedResponse({ description: 'Admin authentication required' })
  findDeleted(@Query() query: QueryCertificationsDto) {
    return this.certificationsService.findAll({ ...query, onlyDeleted: true });
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Move a certification to trash (admin)' })
  @ApiOkResponse({ description: 'Certification moved to trash' })
  @ApiUnauthorizedResponse({ description: 'Admin authentication required' })
  @ApiBadRequestResponse({ description: 'Invalid certification UUID' })
  @ApiNotFoundResponse({
    description: 'Certification missing or already deleted',
  })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.certificationsService.remove(id);
    return { statusCode: HttpStatus.OK };
  }

  @Patch(':id/restore')
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'Restore a deleted certification with its previous publication status (admin)',
  })
  @ApiOkResponse({ description: 'Certification restored' })
  @ApiUnauthorizedResponse({ description: 'Admin authentication required' })
  @ApiBadRequestResponse({
    description: 'Invalid UUID or certification is already active',
  })
  @ApiNotFoundResponse({ description: 'Certification does not exist' })
  async restore(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.certificationsService.restore(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Get(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get certification by id (admin)' })
  @ApiOkResponse({ description: 'Certification details' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.certificationsService.findOne(id);
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }

  @Patch(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update certification (admin)' })
  @ApiOkResponse({ description: 'Certification updated successfully' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCertificationDto,
  ) {
    const data = await this.certificationsService.update(id, dto);
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }
}
