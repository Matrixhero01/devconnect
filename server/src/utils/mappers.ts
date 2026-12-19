import type { ProjectDTO, SkillDTO, UserSummaryDTO } from '@devconnect/shared';
import type { Project, Skill } from '@prisma/client';

export interface SkillWithEndorsements extends Skill {
  endorsements: Array<{ endorserId: string }>;
}

export function toSkillDTO(skill: SkillWithEndorsements, viewerId?: string): SkillDTO {
  return {
    id: skill.id,
    name: skill.name,
    endorsementCount: skill.endorsements.length,
    ...(viewerId
      ? { endorsedByMe: skill.endorsements.some((e) => e.endorserId === viewerId) }
      : {}),
  };
}

export function toProjectDTO(project: Project): ProjectDTO {
  return {
    id: project.id,
    authorId: project.authorId,
    title: project.title,
    description: project.description,
    techStack: project.techStack,
    liveUrl: project.liveUrl,
    repoUrl: project.repoUrl,
    imageUrl: project.imageUrl,
    createdAt: project.createdAt.toISOString(),
  };
}

export interface UserWithSkills {
  id: string;
  username: string;
  name: string;
  headline: string | null;
  avatarUrl: string | null;
  location: string | null;
  skills: SkillWithEndorsements[];
}

export function toUserSummaryDTO(user: UserWithSkills, viewerId?: string): UserSummaryDTO {
  return {
    id: user.id,
    username: user.username,
    name: user.name,
    headline: user.headline,
    avatarUrl: user.avatarUrl,
    location: user.location,
    skills: user.skills.map((s) => toSkillDTO(s, viewerId)),
  };
}
