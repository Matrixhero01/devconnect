import type { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import { toAuthUserDTO } from '../utils/auth.js';
import { uploadImageBuffer } from '../utils/cloudinary.js';

export async function uploadAvatar(req: Request, res: Response): Promise<void> {
  if (!req.file) {
    throw new AppError('Please select an image file to upload', 400);
  }

  const avatarUrl = await uploadImageBuffer(req.file.buffer, 'avatar');
  const updatedUser = await prisma.user.update({
    where: { id: req.user!.id },
    data: { avatarUrl },
  });

  sendSuccess(
    res,
    { avatarUrl, user: toAuthUserDTO(updatedUser) },
    'Avatar uploaded successfully'
  );
}

export async function uploadProjectImage(req: Request, res: Response): Promise<void> {
  if (!req.file) {
    throw new AppError('Please select an image file to upload', 400);
  }

  const imageUrl = await uploadImageBuffer(req.file.buffer, 'project');
  sendSuccess(res, { imageUrl }, 'Project image uploaded successfully');
}
