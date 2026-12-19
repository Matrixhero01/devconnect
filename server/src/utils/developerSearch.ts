import type {
  DeveloperSearchItemDTO,
  ProfileConnectionState,
} from '@devconnect/shared';
import { prisma } from '../lib/prisma.js';
import { toSkillDTO, type SkillWithEndorsements } from './mappers.js';

export interface SearchableUserRow {
  id: string;
  username: string;
  name: string;
  headline: string | null;
  bio: string | null;
  avatarUrl: string | null;
  location: string | null;
  skills: SkillWithEndorsements[];
  _count: {
    projects: number;
  };
}

export async function buildDeveloperSearchItems(
  users: SearchableUserRow[],
  viewerId?: string
): Promise<DeveloperSearchItemDTO[]> {
  if (users.length === 0) return [];

  const userIds = users.map((u) => u.id);

  // Count accepted connections per listed user
  const acceptedRows = await prisma.connection.findMany({
    where: {
      status: 'ACCEPTED',
      OR: [{ requesterId: { in: userIds } }, { recipientId: { in: userIds } }],
    },
    select: { requesterId: true, recipientId: true },
  });

  const peerSets = new Map<string, Set<string>>();
  for (const id of userIds) peerSets.set(id, new Set());
  for (const row of acceptedRows) {
    if (peerSets.has(row.requesterId)) peerSets.get(row.requesterId)!.add(row.recipientId);
    if (peerSets.has(row.recipientId)) peerSets.get(row.recipientId)!.add(row.requesterId);
  }

  let viewerPeers = new Set<string>();
  const viewerRelations = new Map<
    string,
    { id: string; state: ProfileConnectionState }
  >();

  if (viewerId) {
    const myRows = await prisma.connection.findMany({
      where: {
        OR: [{ requesterId: viewerId }, { recipientId: viewerId }],
      },
      select: { id: true, requesterId: true, recipientId: true, status: true },
    });

    for (const row of myRows) {
      const otherId = row.requesterId === viewerId ? row.recipientId : row.requesterId;
      if (row.status === 'ACCEPTED') {
        viewerPeers.add(otherId);
        viewerRelations.set(otherId, { id: row.id, state: 'ACCEPTED' });
      } else if (row.status === 'PENDING') {
        viewerRelations.set(otherId, {
          id: row.id,
          state: row.requesterId === viewerId ? 'PENDING_SENT' : 'PENDING_RECEIVED',
        });
      }
    }
  }

  return users.map((user) => {
    const userPeers = peerSets.get(user.id) ?? new Set<string>();
    let connectionState: ProfileConnectionState = 'NONE';
    let connectionId: string | null = null;
    let mutualConnectionsCount = 0;

    if (viewerId) {
      if (viewerId === user.id) {
        connectionState = 'SELF';
      } else {
        const rel = viewerRelations.get(user.id);
        if (rel) {
          connectionState = rel.state;
          connectionId = rel.id;
        }
        for (const peerId of userPeers) {
          if (viewerPeers.has(peerId)) mutualConnectionsCount += 1;
        }
      }
    }

    return {
      id: user.id,
      username: user.username,
      name: user.name,
      headline: user.headline,
      bio: user.bio,
      avatarUrl: user.avatarUrl,
      location: user.location,
      skills: user.skills
        .map((s) => toSkillDTO(s, viewerId))
        .sort((a, b) => b.endorsementCount - a.endorsementCount),
      projectsCount: user._count.projects,
      connectionsCount: userPeers.size,
      connectionState,
      connectionId,
      ...(viewerId && viewerId !== user.id ? { mutualConnectionsCount } : {}),
    };
  });
}
