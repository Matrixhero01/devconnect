import type { BlogPostDTO, DashboardOverviewDTO, UserSummaryDTO } from '@devconnect/shared';
import type { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { buildDeveloperSearchItems } from '../utils/developerSearch.js';
import { notificationInclude, toNotificationDTO } from '../utils/notifications.js';

export async function getDashboardOverview(req: Request, res: Response): Promise<void> {
  const userId = req.user!.id;

  const [
    projectsCount,
    blogsCount,
    connectionsCount,
    endorsementsReceived,
    myRelations,
    recentPosts,
    recentNotifications,
  ] = await Promise.all([
    prisma.project.count({ where: { authorId: userId } }),
    prisma.blogPost.count({ where: { authorId: userId } }),
    prisma.connection.count({
      where: {
        status: 'ACCEPTED',
        OR: [{ requesterId: userId }, { recipientId: userId }],
      },
    }),
    prisma.endorsement.count({
      where: { skill: { userId } },
    }),
    prisma.connection.findMany({
      where: {
        status: { in: ['PENDING', 'ACCEPTED'] },
        OR: [{ requesterId: userId }, { recipientId: userId }],
      },
      select: { requesterId: true, recipientId: true },
    }),
    prisma.blogPost.findMany({
      where: { published: true },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            name: true,
            headline: true,
            avatarUrl: true,
            location: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 4,
    }),
    prisma.notification.findMany({
      where: { recipientId: userId },
      include: notificationInclude,
      orderBy: { createdAt: 'desc' },
      take: 6,
    }),
  ]);

  const excludeIds = new Set<string>([userId]);
  for (const rel of myRelations) {
    excludeIds.add(rel.requesterId === userId ? rel.recipientId : rel.requesterId);
  }

  const candidateUsers = await prisma.user.findMany({
    where: { id: { notIn: [...excludeIds] } },
    include: {
      skills: {
        include: { endorsements: { select: { endorserId: true } } },
      },
      _count: { select: { projects: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 4,
  });

  const suggestions = await buildDeveloperSearchItems(candidateUsers, userId);

  const trendingPosts: BlogPostDTO[] = recentPosts.map((post) => {
    const author: UserSummaryDTO = {
      id: post.author.id,
      username: post.author.username,
      name: post.author.name,
      headline: post.author.headline,
      avatarUrl: post.author.avatarUrl,
      location: post.author.location,
      skills: [],
    };
    return {
      id: post.id,
      authorId: post.authorId,
      author,
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content,
      tags: post.tags,
      published: post.published,
      readingTimeMinutes: post.readingTimeMinutes,
      createdAt: post.createdAt.toISOString(),
      updatedAt: post.updatedAt.toISOString(),
    };
  });

  const overview: DashboardOverviewDTO = {
    stats: {
      projectsCount,
      blogsCount,
      connectionsCount,
      endorsementsReceived,
    },
    suggestions,
    trendingPosts,
    recentNotifications: recentNotifications.map(toNotificationDTO),
  };

  sendSuccess(res, overview, 'Dashboard loaded');
}
