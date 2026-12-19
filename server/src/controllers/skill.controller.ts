import type { EndorseResultDTO } from '@devconnect/shared';
import type { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import { createAndEmitNotification } from '../utils/notifications.js';

export async function toggleSkillEndorsement(
  req: Request,
  res: Response
): Promise<void> {
  const endorserId = req.user!.id;
  const skillId = String(req.params.skillId);

  const skill = await prisma.skill.findUnique({
    where: { id: skillId },
    include: { user: { select: { id: true, name: true } } },
  });

  if (!skill) {
    throw new AppError('Skill not found', 404);
  }

  if (skill.userId === endorserId) {
    throw new AppError('You cannot endorse your own skill', 400);
  }

  const connection = await prisma.connection.findFirst({
    where: {
      status: 'ACCEPTED',
      OR: [
        { requesterId: endorserId, recipientId: skill.userId },
        { requesterId: skill.userId, recipientId: endorserId },
      ],
    },
  });

  if (!connection) {
    throw new AppError(
      'Connect with this developer first before endorsing their skills',
      403
    );
  }

  const existing = await prisma.endorsement.findUnique({
    where: { skillId_endorserId: { skillId, endorserId } },
  });

  let endorsedByMe = false;

  if (existing) {
    await prisma.endorsement.delete({ where: { id: existing.id } });
  } else {
    await prisma.endorsement.create({
      data: { skillId, endorserId },
    });
    endorsedByMe = true;

    await createAndEmitNotification({
      recipientId: skill.userId,
      actorId: endorserId,
      type: 'SKILL_ENDORSED',
      message: `${req.user!.name} endorsed your ${skill.name} skill`,
    });
  }

  const endorsementCount = await prisma.endorsement.count({ where: { skillId } });
  const result: EndorseResultDTO = {
    skillId,
    endorsementCount,
    endorsedByMe,
  };

  sendSuccess(
    res,
    result,
    endorsedByMe ? 'Skill endorsed' : 'Endorsement removed'
  );
}
