import type { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import type { CreateProjectBody, UpdateProjectBody } from '../schemas/project.schema.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import { toProjectDTO } from '../utils/mappers.js';

export async function listProjects(req: Request, res: Response): Promise<void> {
  const { authorId, username } = req.query;

  const projects = await prisma.project.findMany({
    where: {
      ...(typeof authorId === 'string' && authorId ? { authorId } : {}),
      ...(typeof username === 'string' && username
        ? { author: { username: username.toLowerCase() } }
        : {}),
    },
    orderBy: { createdAt: 'desc' },
  });

  sendSuccess(res, projects.map(toProjectDTO), 'Projects loaded');
}

export async function getProjectById(req: Request, res: Response): Promise<void> {
  const project = await prisma.project.findUnique({
    where: { id: String(req.params.id) },
  });

  if (!project) {
    throw new AppError('Project not found', 404);
  }

  sendSuccess(res, toProjectDTO(project), 'Project loaded');
}

export async function createProject(req: Request, res: Response): Promise<void> {
  const body = req.body as CreateProjectBody;
  const project = await prisma.project.create({
    data: {
      authorId: req.user!.id,
      title: body.title,
      description: body.description,
      techStack: body.techStack,
      liveUrl: body.liveUrl ?? null,
      repoUrl: body.repoUrl ?? null,
      imageUrl: body.imageUrl ?? null,
    },
  });

  sendSuccess(res, toProjectDTO(project), 'Project created successfully', 201);
}

export async function updateProject(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const existing = await prisma.project.findUnique({ where: { id } });

  if (!existing) {
    throw new AppError('Project not found', 404);
  }
  if (existing.authorId !== req.user!.id) {
    throw new AppError('You do not have permission to edit this project', 403);
  }

  const body = req.body as UpdateProjectBody;
  const updated = await prisma.project.update({
    where: { id },
    data: body,
  });

  sendSuccess(res, toProjectDTO(updated), 'Project updated successfully');
}

export async function deleteProject(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const existing = await prisma.project.findUnique({ where: { id } });

  if (!existing) {
    throw new AppError('Project not found', 404);
  }
  if (existing.authorId !== req.user!.id) {
    throw new AppError('You do not have permission to delete this project', 403);
  }

  await prisma.project.delete({ where: { id } });
  sendSuccess(res, null, 'Project deleted successfully');
}
