import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CategoryCrudService,
  CategoryDelegate,
} from '../categories/category-crud.service';

@Injectable()
export class ProjectCategoriesService extends CategoryCrudService {
  constructor(prisma: PrismaService) {
    super(
      prisma.projectCategory as unknown as CategoryDelegate,
      'Project category',
    );
  }
}
