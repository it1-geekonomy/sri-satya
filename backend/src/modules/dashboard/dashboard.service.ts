import { Injectable } from '@nestjs/common';
import { ContentStatus as PrismaContentStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview() {
    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const [
      projectsTotal,
      blogsTotal,
      leadsTotal,
      clientsTotal,
      projectStatusRows,
      blogStatusRows,
      projectCategoryRows,
      leadsLastSixMonths,
      recentLeads,
      recentProjects,
      recentBlogs,
    ] = await this.prisma.$transaction([
      this.prisma.project.count({ where: { deletedAt: null } }),
      this.prisma.blog.count({ where: { deletedAt: null } }),
      this.prisma.leadsContact.count({ where: { deletedAt: null } }),
      this.prisma.client.count({ where: { deletedAt: null } }),
      this.prisma.project.groupBy({
        by: ['status'],
        where: { deletedAt: null },
        _count: { _all: true },
        orderBy: { status: 'asc' },
      }),
      this.prisma.blog.groupBy({
        by: ['status'],
        where: { deletedAt: null },
        _count: { _all: true },
        orderBy: { status: 'asc' },
      }),
      this.prisma.project.groupBy({
        by: ['category'],
        where: { deletedAt: null },
        _count: { _all: true },
        orderBy: { _count: { category: 'desc' } },
        take: 5,
      }),
      this.prisma.leadsContact.findMany({
        where: {
          deletedAt: null,
          createdAt: { gte: sixMonthsAgo },
        },
        select: { createdAt: true },
      }),
      this.prisma.leadsContact.findMany({
        where: { deletedAt: null },
        orderBy: [{ createdAt: 'desc' }],
        take: 5,
        select: {
          id: true,
          fullName: true,
          email: true,
          createdAt: true,
        },
      }),
      this.prisma.project.findMany({
        where: { deletedAt: null },
        orderBy: [{ createdAt: 'desc' }],
        take: 3,
        select: {
          id: true,
          title: true,
          category: true,
          status: true,
        },
      }),
      this.prisma.blog.findMany({
        where: { deletedAt: null },
        orderBy: [{ createdAt: 'desc' }],
        take: 2,
        select: {
          id: true,
          title: true,
          category: true,
          status: true,
        },
      }),
    ]);

    const toStatusCounts = (
      rows: {
        status: PrismaContentStatus;
        _count?: true | { _all?: number };
      }[],
      total: number,
    ) => {
      const counts = { published: 0, draft: 0, archived: 0, total };
      for (const row of rows) {
        const count =
          typeof row._count === 'object' && row._count
            ? (row._count._all ?? 0)
            : 0;
        if (row.status === PrismaContentStatus.published) {
          counts.published = count;
        } else if (row.status === PrismaContentStatus.archived) {
          counts.archived = count;
        } else {
          counts.draft = count;
        }
      }
      return counts;
    };

    const buckets: { key: string; label: string; count: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      buckets.push({
        key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
        label: d.toLocaleDateString('en-IN', { month: 'short' }),
        count: 0,
      });
    }
    const bucketMap = new Map(buckets.map((b) => [b.key, b]));
    for (const lead of leadsLastSixMonths) {
      const d = lead.createdAt;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const bucket = bucketMap.get(key);
      if (bucket) bucket.count += 1;
    }

    return {
      counts: {
        projects: projectsTotal,
        blogs: blogsTotal,
        leadsContact: leadsTotal,
        clients: clientsTotal,
      },
      monthlyLeads: buckets,
      projectStatus: toStatusCounts(projectStatusRows, projectsTotal),
      blogStatus: toStatusCounts(blogStatusRows, blogsTotal),
      projectCategories: projectCategoryRows.map((row) => ({
        name: row.category?.trim() || 'Uncategorized',
        count:
          typeof row._count === 'object' && row._count
            ? (row._count._all ?? 0)
            : 0,
      })),
      recentLeads,
      recentProjects,
      recentBlogs,
    };
  }
}
