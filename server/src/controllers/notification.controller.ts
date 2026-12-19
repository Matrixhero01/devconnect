import type { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import { notificationInclude, toNotificationDTO } from '../utils/notifications.js';

export async function listNotifications(req: Request, res: Response): Promise<void> {
  const userId = req.user!.id;

  const [rows, unreadCount] = await prisma.$transaction([
    prisma.notification.findMany({
      where: { recipientId: userId },
      include: notificationInclude,
      orderBy: { createdAt: 'desc' },
      take: 30,
    }),
    prisma.notification.count({
      where: { recipientId: userId, read: false },
    }),
  ]);

  sendSuccess(
    res,
    {
      items: rows.map(toNotificationDTO),
      unreadCount,
    },
    'Notifications loaded'
  );
}

export async function markNotificationRead(req: Request, res: Response): Promise<void> {
  const userId = req.user!.id;
  const id = String(req.params.id);

  const existing = await prisma.notification.findUnique({ where: { id } });
  if (!existing || existing.recipientId !== userId) {
    throw new AppError('Notification not found', 404);
  }

  await prisma.notification.update({
    where: { id },
    data: { read: true },
  });

  sendSuccess(res, null, 'Notification marked as read');
}

export async function markAllNotificationsRead(
  req: Request,
  res: Response
): Promise<void> {
  const userId = req.user!.id;

  await prisma.notification.updateMany({
    where: { recipientId: userId, read: false },
    data: { read: true },
  });

  sendSuccess(res, null, 'All notifications marked as read');
}
