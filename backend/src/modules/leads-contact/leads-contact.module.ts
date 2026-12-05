import { Module } from '@nestjs/common';
import { LeadsContactController } from './leads-contact.controller';
import { LeadsContactService } from './leads-contact.service';

@Module({
  controllers: [LeadsContactController],
  providers: [LeadsContactService],
  exports: [LeadsContactService],
})
export class LeadsContactModule {}
