import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { RolesGuard } from './common/guards/roles.guard';
import { StorageModule } from './common/storage/storage.module';
import configuration from './config/configuration';
import { AuthModule } from './modules/auth/auth.module';
import { HomeBannersModule } from './modules/home-banners/home-banners.module';
import { HomeStatsModule } from './modules/home-stats/home-stats.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { UsersModule } from './modules/users/users.module';
import { PrismaModule } from './prisma/prisma.module';
import { ClientsModule } from './modules/clients/clients.module';
import { LegalDocumentsModule } from './modules/legal-documents/legal-documents.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      load: [configuration],
    }),
    PrismaModule,
    StorageModule,
    AuthModule,
    UsersModule,
    HomeBannersModule,
    HomeStatsModule,
    ProjectsModule,
    ClientsModule,
    LegalDocumentsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}


