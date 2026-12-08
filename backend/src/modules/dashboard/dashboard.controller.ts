import { Controller, Get, HttpStatus } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ApiTagsConst } from '../../common/constants/api-tags';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { DashboardService } from './dashboard.service';

@ApiTags(ApiTagsConst.DASHBOARD)
@Roles(UserRole.ADMIN)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get aggregated CMS dashboard overview (admin)' })
  @ApiOkResponse({ description: 'Dashboard counts, charts, and recent activity' })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired bearer token',
  })
  async getOverview() {
    const data = await this.dashboardService.getOverview();
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }
}
