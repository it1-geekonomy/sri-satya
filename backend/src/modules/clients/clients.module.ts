
import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { CdnService } from '../../common/storage/cdn.service';
import { ClientsController } from './clients.controller';
import { ClientsService } from './clients.service';

@Module({
  imports: [PrismaModule],
  controllers: [ClientsController],
  providers: [ClientsService, CdnService],
  exports: [ClientsService],
})
export class ClientsModule {}
