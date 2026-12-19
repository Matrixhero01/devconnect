import { ConnectionStatus, PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding DevConnect database...');

  const passwordHash = await bcrypt.hash('DemoPass123!', 10);

  const aarav = await prisma.user.upsert({
    where: { email: 'aarav@devconnect.dev' },
    update: {},
    create: {
      email: 'aarav@devconnect.dev',
      username: 'aaravdev',
      name: 'Aarav Chen',
      passwordHash,
      headline: 'Full Stack Engineer • TypeScript & Distributed Systems',
      bio: 'Building resilient APIs and developer tools. Writing about monorepos, PostgreSQL indexing, and real-time systems.',
      location: 'Bengaluru, IN',
      githubUrl: 'https://github.com/aaravdev',
      websiteUrl: 'https://aarav.dev',
    },
  });

  const maya = await prisma.user.upsert({
    where: { email: 'maya@devconnect.dev' },
    update: {},
    create: {
      email: 'maya@devconnect.dev',
      username: 'mayalin',
      name: 'Maya Lin',
      passwordHash,
      headline: 'Frontend Architect • React, Design Systems & Web Performance',
      bio: 'Obsessed with crisp UI micro-interactions, accessibility, and sub-100ms web experiences.',
      location: 'Singapore, SG',
      githubUrl: 'https://github.com/mayalin',
    },
  });

  const kabir = await prisma.user.upsert({
    where: { email: 'kabir@devconnect.dev' },
    update: {},
    create: {
      email: 'kabir@devconnect.dev',
      username: 'kabirrao',
      name: 'Kabir Rao',
      passwordHash,
      headline: 'Backend & DevOps Engineer • Node.js, Postgres & Cloud Infra',
      bio: 'Helping teams ship predictable backend architectures and automated CI/CD pipelines.',
      location: 'Pune, IN',
      githubUrl: 'https://github.com/kabirrao',
    },
  });

  const skillMap = new Map<string, string>();
  const userSkills: Array<{ userId: string; names: string[] }> = [
    { userId: aarav.id, names: ['TypeScript', 'React', 'Node.js', 'PostgreSQL'] },
    { userId: maya.id, names: ['React', 'Tailwind CSS', 'TypeScript', 'Accessibility'] },
    { userId: kabir.id, names: ['Node.js', 'PostgreSQL', 'Docker', 'Prisma'] },
  ];

  for (const entry of userSkills) {
    for (const name of entry.names) {
      const skill = await prisma.skill.upsert({
        where: { userId_name: { userId: entry.userId, name } },
        update: {},
        create: { userId: entry.userId, name },
      });
      skillMap.set(`${entry.userId}:${name}`, skill.id);
    }
  }

  const aaravTsSkill = skillMap.get(`${aarav.id}:TypeScript`);
  if (aaravTsSkill) {
    await prisma.endorsement.upsert({
      where: { skillId_endorserId: { skillId: aaravTsSkill, endorserId: maya.id } },
      update: {},
      create: { skillId: aaravTsSkill, endorserId: maya.id },
    });
    await prisma.endorsement.upsert({
      where: { skillId_endorserId: { skillId: aaravTsSkill, endorserId: kabir.id } },
      update: {},
      create: { skillId: aaravTsSkill, endorserId: kabir.id },
    });
  }

  await prisma.connection.upsert({
    where: { requesterId_recipientId: { requesterId: aarav.id, recipientId: maya.id } },
    update: { status: ConnectionStatus.ACCEPTED },
    create: {
      requesterId: aarav.id,
      recipientId: maya.id,
      status: ConnectionStatus.ACCEPTED,
    },
  });

  const existingProjects = await prisma.project.count({ where: { authorId: aarav.id } });
  if (existingProjects === 0) {
    await prisma.project.create({
      data: {
        authorId: aarav.id,
        title: 'PulseMetrics — Real-Time API Observatory',
        description:
          'Low-latency request tracing dashboard built with React Query, Express, and Socket.io streams.',
        techStack: ['TypeScript', 'React', 'Express', 'PostgreSQL', 'Socket.io'],
        repoUrl: 'https://github.com/aaravdev/pulsemetrics',
        liveUrl: 'https://pulsemetrics.demo.dev',
      },
    });
  }

  await prisma.blogPost.upsert({
    where: { slug: 'designing-clean-typescript-monorepos' },
    update: {},
    create: {
      authorId: aarav.id,
      title: 'Designing Clean TypeScript Monorepos with Shared Contracts',
      slug: 'designing-clean-typescript-monorepos',
      excerpt:
        'How sharing API response envelopes and DTOs between Express and React eliminates entire classes of integration bugs.',
      content: `# Designing Clean TypeScript Monorepos

When building a full-stack application, keeping your API payloads and frontend types synchronized is one of the highest-leverage engineering habits you can build.

\`\`\`ts
export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  message: string;
}
\`\`\`

By extracting DTOs into a \`@devconnect/shared\` package, both your Express controllers and TanStack Query hooks share a single source of truth.`,
      tags: ['TypeScript', 'Architecture', 'Monorepo'],
      published: true,
      readingTimeMinutes: 4,
    },
  });

  console.log('Seed completed successfully.');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
