import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CategoryCrudService,
  CategoryDelegate,
} from '../categories/category-crud.service';

@Injectable()
export class BlogCategoriesService extends CategoryCrudService {
  constructor(prisma: PrismaService) {
    super(
      prisma.blogCategory as unknown as CategoryDelegate,
      'Blog category',
    );
  }
}
