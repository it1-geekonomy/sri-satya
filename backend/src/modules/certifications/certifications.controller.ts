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
  ApiBadRequestResponse,
  ApiBody,
  ApiConsumes,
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
import { type CdnFile } from '../../common/storage/cdn.service';
import {
  CreateCertificationMultipartDto,
  UpdateCertificationMultipartDto,
} from './dto/certification-multipart.dto';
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
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Create certification (admin)' })
  @ApiBody({ type: CreateCertificationMultipartDto })
  @ApiCreatedResponse({ description: 'Certification created successfully' })
  @ApiBadRequestResponse({
    description: 'Missing or invalid certificate image file, or invalid fields',
  })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async create(
    @Body() dto: CreateCertificationDto,
    @UploadedFile() file?: CdnFile,
  ) {
    const data = await this.certificationsService.create(dto, file);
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
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Update certification (admin)' })
  @ApiBody({ type: UpdateCertificationMultipartDto })
  @ApiOkResponse({ description: 'Certification updated successfully' })
  @ApiBadRequestResponse({
    description: 'Invalid UUID, invalid fields, or invalid image file',
  })
  @ApiNotFoundResponse({ description: 'Certification not found' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCertificationDto,
    @UploadedFile() file?: CdnFile,
  ) {
    const data = await this.certificationsService.update(id, dto, file);
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }
}
