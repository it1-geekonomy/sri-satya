import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { RolesGuard } from './common/guards/roles.guard';
import { StorageModule } from './common/storage/storage.module';
import configuration from './config/configuration';
import { AuthModule } from './modules/auth/auth.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { BlogsModule } from './modules/blogs/blogs.module';
import { BlogCategoriesModule } from './modules/blog-categories/blog-categories.module';
import { CertificationsModule } from './modules/certifications/certifications.module';
import { HomeBannersModule } from './modules/home-banners/home-banners.module';
import { HomeStatsModule } from './modules/home-stats/home-stats.module';
import { TeamsModule } from './modules/teams/teams.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { ProjectCategoriesModule } from './modules/project-categories/project-categories.module';
import { UsersModule } from './modules/users/users.module';
import { LeadsContactModule } from './modules/leads-contact/leads-contact.module';
import { PrismaModule } from './prisma/prisma.module';
import { ClientsModule } from './modules/clients/clients.module';
import { LegalDocumentsModule } from './modules/legal-documents/legal-documents.module';
import { ServicesModule } from './modules/services/services.module';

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
    DashboardModule,
    UsersModule,
    BlogsModule,
    BlogCategoriesModule,
    CertificationsModule,
    HomeBannersModule,
    HomeStatsModule,
    TeamsModule,
    ProjectsModule,
    ProjectCategoriesModule,
    ClientsModule,
    LegalDocumentsModule,
    LeadsContactModule,
    ServicesModule,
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
