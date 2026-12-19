import type { DeveloperProfileDTO, ProfileConnectionState } from '@devconnect/shared';
import type { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import type { UpdateProfileBody } from '../schemas/user.schema.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import { buildDeveloperSearchItems } from '../utils/developerSearch.js';
import { toProjectDTO, toSkillDTO } from '../utils/mappers.js';

async function loadDeveloperProfile(
  userId: string,
  viewerId?: string
): Promise<DeveloperProfileDTO> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      skills: {
        include: {
          endorsements: { select: { endorserId: true } },
        },
      },
      projects: {
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!user) {
    throw new AppError('Developer profile not found', 404);
  }

  const connectionsCount = await prisma.connection.count({
    where: {
      status: 'ACCEPTED',
      OR: [{ requesterId: user.id }, { recipientId: user.id }],
    },
  });

  let connectionState: ProfileConnectionState = 'NONE';
  let connectionId: string | null = null;

  if (viewerId) {
    if (viewerId === user.id) {
      connectionState = 'SELF';
    } else {
      const relation = await prisma.connection.findFirst({
        where: {
          OR: [
            { requesterId: viewerId, recipientId: user.id },
            { requesterId: user.id, recipientId: viewerId },
          ],
        },
      });

      if (relation) {
        connectionId = relation.id;
        if (relation.status === 'ACCEPTED') {
          connectionState = 'ACCEPTED';
        } else if (relation.status === 'PENDING') {
          connectionState =
            relation.requesterId === viewerId ? 'PENDING_SENT' : 'PENDING_RECEIVED';
        }
      }
    }
  }

  const skills = user.skills
    .map((s) => toSkillDTO(s, viewerId))
    .sort((a, b) => b.endorsementCount - a.endorsementCount || a.name.localeCompare(b.name));

  return {
    id: user.id,
    username: user.username,
    name: user.name,
    ...(viewerId === user.id ? { email: user.email } : {}),
    headline: user.headline,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    location: user.location,
    githubUrl: user.githubUrl,
    websiteUrl: user.websiteUrl,
    connectionsCount,
    skills,
    projects: user.projects.map(toProjectDTO),
    connectionState,
    connectionId,
    createdAt: user.createdAt.toISOString(),
  };
}

export async function getProfileByUsername(req: Request, res: Response): Promise<void> {
  const usernameParam = String(req.params.username || '').toLowerCase();
  const user = await prisma.user.findUnique({
    where: { username: usernameParam },
    select: { id: true },
  });

  if (!user) {
    throw new AppError(`Developer @${usernameParam} not found`, 404);
  }

  const profile = await loadDeveloperProfile(user.id, req.user?.id);
  sendSuccess(res, profile, 'Developer profile loaded');
}

export async function updateMyProfile(req: Request, res: Response): Promise<void> {
  const userId = req.user!.id;
  const { skills, ...profileFields } = req.body as UpdateProfileBody;

  await prisma.$transaction(async (tx) => {
    if (Object.keys(profileFields).length > 0) {
      await tx.user.update({
        where: { id: userId },
        data: profileFields,
      });
    }

    if (skills !== undefined) {
      const existingSkills = await tx.skill.findMany({ where: { userId } });
      const desiredMap = new Map(skills.map((s) => [s.toLowerCase(), s]));

      const toDeleteIds = existingSkills
        .filter((s) => !desiredMap.has(s.name.toLowerCase()))
        .map((s) => s.id);

      if (toDeleteIds.length > 0) {
        await tx.skill.deleteMany({
          where: { id: { in: toDeleteIds }, userId },
        });
      }

      const existingLower = new Set(existingSkills.map((s) => s.name.toLowerCase()));
      const toCreate = skills.filter((s) => !existingLower.has(s.toLowerCase()));

      if (toCreate.length > 0) {
        await tx.skill.createMany({
          data: toCreate.map((name) => ({ userId, name })),
          skipDuplicates: true,
        });
      }
    }
  });

  const updatedProfile = await loadDeveloperProfile(userId, userId);
  sendSuccess(res, updatedProfile, 'Profile updated successfully');
}

export async function searchDevelopers(req: Request, res: Response): Promise<void> {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(24, Math.max(1, Number(req.query.limit) || 9));
  const skip = (page - 1) * limit;

  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const skill = typeof req.query.skill === 'string' ? req.query.skill.trim() : '';
  const location =
    typeof req.query.location === 'string' ? req.query.location.trim() : '';

  const where = {
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: 'insensitive' as const } },
            { username: { contains: q, mode: 'insensitive' as const } },
            { headline: { contains: q, mode: 'insensitive' as const } },
            { bio: { contains: q, mode: 'insensitive' as const } },
          ],
        }
      : {}),
    ...(skill
      ? {
          skills: {
            some: {
              name: { contains: skill, mode: 'insensitive' as const },
            },
          },
        }
      : {}),
    ...(location
      ? {
          location: { contains: location, mode: 'insensitive' as const },
        }
      : {}),
  };

  const [users, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      include: {
        skills: {
          include: {
            endorsements: { select: { endorserId: true } },
          },
        },
        _count: {
          select: { projects: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.user.count({ where }),
  ]);

  const items = await buildDeveloperSearchItems(users, req.user?.id);

  sendSuccess(res, items, 'Developers loaded', 200, {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
}
