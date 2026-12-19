import type {
  ConnectionDTO,
  ConnectionsOverviewDTO,
  UserSummaryDTO,
} from '@devconnect/shared';
import type { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import { toUserSummaryDTO } from '../utils/mappers.js';
import { createAndEmitNotification } from '../utils/notifications.js';

const peerInclude = {
  skills: {
    include: {
      endorsements: { select: { endorserId: true } },
    },
  },
} as const;

async function getAcceptedConnectionUserIds(userId: string): Promise<Set<string>> {
  const rows = await prisma.connection.findMany({
    where: {
      status: 'ACCEPTED',
      OR: [{ requesterId: userId }, { recipientId: userId }],
    },
    select: { requesterId: true, recipientId: true },
  });

  const ids = new Set<string>();
  for (const row of rows) {
    ids.add(row.requesterId === userId ? row.recipientId : row.requesterId);
  }
  return ids;
}

export async function getConnectionsOverview(req: Request, res: Response): Promise<void> {
  const userId = req.user!.id;

  const rows = await prisma.connection.findMany({
    where: {
      status: { in: ['PENDING', 'ACCEPTED'] },
      OR: [{ requesterId: userId }, { recipientId: userId }],
    },
    include: {
      requester: { include: peerInclude },
      recipient: { include: peerInclude },
    },
    orderBy: { updatedAt: 'desc' },
  });

  const accepted: ConnectionDTO[] = [];
  const incoming: ConnectionDTO[] = [];
  const outgoing: ConnectionDTO[] = [];

  for (const row of rows) {
    const peerUser = row.requesterId === userId ? row.recipient : row.requester;
    const dto: ConnectionDTO = {
      id: row.id,
      requesterId: row.requesterId,
      recipientId: row.recipientId,
      status: row.status,
      peer: toUserSummaryDTO(peerUser, userId),
      createdAt: row.createdAt.toISOString(),
    };

    if (row.status === 'ACCEPTED') {
      accepted.push(dto);
    } else if (row.recipientId === userId) {
      incoming.push(dto);
    } else {
      outgoing.push(dto);
    }
  }

  const overview: ConnectionsOverviewDTO = { accepted, incoming, outgoing };
  sendSuccess(res, overview, 'Connections loaded');
}

export async function getMutualConnections(req: Request, res: Response): Promise<void> {
  const viewerId = req.user!.id;
  const targetUserId = String(req.params.userId);

  if (viewerId === targetUserId) {
    sendSuccess(res, [] as UserSummaryDTO[], 'Mutual connections loaded');
    return;
  }

  const [viewerPeers, targetPeers] = await Promise.all([
    getAcceptedConnectionUserIds(viewerId),
    getAcceptedConnectionUserIds(targetUserId),
  ]);

  const mutualIds = [...viewerPeers].filter((id) => targetPeers.has(id));
  if (mutualIds.length === 0) {
    sendSuccess(res, [] as UserSummaryDTO[], 'No mutual connections');
    return;
  }

  const users = await prisma.user.findMany({
    where: { id: { in: mutualIds } },
    include: peerInclude,
  });

  sendSuccess(
    res,
    users.map((u) => toUserSummaryDTO(u, viewerId)),
    'Mutual connections loaded'
  );
}

export async function sendConnectionRequest(req: Request, res: Response): Promise<void> {
  const requesterId = req.user!.id;
  const recipientId = String(req.params.recipientId);

  if (requesterId === recipientId) {
    throw new AppError('You cannot connect with yourself', 400);
  }

  const recipient = await prisma.user.findUnique({ where: { id: recipientId } });
  if (!recipient) {
    throw new AppError('Developer not found', 404);
  }

  const existing = await prisma.connection.findFirst({
    where: {
      OR: [
        { requesterId, recipientId },
        { requesterId: recipientId, recipientId: requesterId },
      ],
    },
  });

  if (existing) {
    if (existing.status === 'ACCEPTED') {
      throw new AppError('You are already connected with this developer', 409);
    }
    if (existing.status === 'PENDING') {
      throw new AppError('A connection request is already pending', 409);
    }
  }

  const connection = existing
    ? await prisma.connection.update({
        where: { id: existing.id },
        data: { requesterId, recipientId, status: 'PENDING' },
        include: { recipient: { include: peerInclude } },
      })
    : await prisma.connection.create({
        data: { requesterId, recipientId, status: 'PENDING' },
        include: { recipient: { include: peerInclude } },
      });

  await createAndEmitNotification({
    recipientId,
    actorId: requesterId,
    type: 'CONNECTION_REQUEST',
    message: `${req.user!.name} sent you a connection request`,
  });

  const dto: ConnectionDTO = {
    id: connection.id,
    requesterId: connection.requesterId,
    recipientId: connection.recipientId,
    status: connection.status,
    peer: toUserSummaryDTO(connection.recipient, requesterId),
    createdAt: connection.createdAt.toISOString(),
  };

  sendSuccess(res, dto, 'Connection request sent', 201);
}

export async function respondToConnectionRequest(
  req: Request,
  res: Response
): Promise<void> {
  const userId = req.user!.id;
  const id = String(req.params.id);
  const { action } = req.body as { action?: 'accept' | 'reject' };

  if (action !== 'accept' && action !== 'reject') {
    throw new AppError('action must be either "accept" or "reject"', 400);
  }

  const existing = await prisma.connection.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Connection request not found', 404);
  }
  if (existing.recipientId !== userId) {
    throw new AppError('Only the recipient can respond to this request', 403);
  }
  if (existing.status !== 'PENDING') {
    throw new AppError('This request has already been processed', 400);
  }

  const nextStatus = action === 'accept' ? 'ACCEPTED' : 'REJECTED';
  const updated = await prisma.connection.update({
    where: { id },
    data: { status: nextStatus },
    include: { requester: { include: peerInclude } },
  });

  if (nextStatus === 'ACCEPTED') {
    await createAndEmitNotification({
      recipientId: updated.requesterId,
      actorId: userId,
      type: 'CONNECTION_ACCEPTED',
      message: `${req.user!.name} accepted your connection request`,
    });
  }

  const dto: ConnectionDTO = {
    id: updated.id,
    requesterId: updated.requesterId,
    recipientId: updated.recipientId,
    status: updated.status,
    peer: toUserSummaryDTO(updated.requester, userId),
    createdAt: updated.createdAt.toISOString(),
  };

  sendSuccess(
    res,
    dto,
    nextStatus === 'ACCEPTED' ? 'Connection accepted' : 'Connection request declined'
  );
}

export async function removeConnection(req: Request, res: Response): Promise<void> {
  const userId = req.user!.id;
  const id = String(req.params.id);

  const existing = await prisma.connection.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Connection not found', 404);
  }
  if (existing.requesterId !== userId && existing.recipientId !== userId) {
    throw new AppError('You do not have permission to remove this connection', 403);
  }

  await prisma.connection.delete({ where: { id } });
  sendSuccess(res, null, 'Connection removed');
}
