import type { NotificationDTO, NotificationType } from '@devconnect/shared';
import { prisma } from '../lib/prisma.js';
import { emitNotificationToUser } from '../lib/socket.js';
import { toUserSummaryDTO } from '../utils/mappers.js';

export const notificationInclude = {
  actor: {
    include: {
      skills: {
        include: { endorsements: { select: { endorserId: true } } },
      },
    },
  },
} as const;

export function toNotificationDTO(
  row: {
    id: string;
    type: NotificationType;
    message: string;
    read: boolean;
    createdAt: Date;
    actor: Parameters<typeof toUserSummaryDTO>[0];
  }
): NotificationDTO {
  return {
    id: row.id,
    type: row.type,
    message: row.message,
    read: row.read,
    actor: toUserSummaryDTO(row.actor),
    createdAt: row.createdAt.toISOString(),
  };
}

export async function createAndEmitNotification(params: {
  recipientId: string;
  actorId: string;
  type: NotificationType;
  message: string;
}): Promise<NotificationDTO> {
  const created = await prisma.notification.create({
    data: params,
    include: notificationInclude,
  });

  const dto = toNotificationDTO(created);
  emitNotificationToUser(params.recipientId, dto);
  return dto;
}
