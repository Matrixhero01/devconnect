
import type { BlogPostDTO, UserSummaryDTO } from '@devconnect/shared';
import type { Request, Response } from 'express';
import slugify from 'slugify';
import { prisma } from '../lib/prisma.js';
import type {
  CreateBlogBody,
  UpdateBlogBody,
} from '../schemas/blog.schema.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';

function calculateReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function generateExcerpt(content: string): string {
  const plainText = content
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[.*?\]\(.*?\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#>*_`~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  return plainText.slice(0, 250);
}

async function createUniqueSlug(title: string, excludeId?: string): Promise<string> {
  const baseSlug =
    slugify(title, { lower: true, strict: true, trim: true }) || 'blog-post';

  let slug = baseSlug;
  let suffix = 1;

  while (
    await prisma.blogPost.findFirst({
      where: {
        slug,
        ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
      select: { id: true },
    })
  ) {
    slug = `${baseSlug}-${suffix++}`;
  }

  return slug;
}

type BlogWithAuthor = Awaited<
  ReturnType<typeof prisma.blogPost.findUnique>
> & {
  author?: {
    id: string;
    username: string;
    name: string;
    headline: string | null;
    avatarUrl: string | null;
    location: string | null;
  };
};

function toBlogDTO(blog: NonNullable<BlogWithAuthor>): BlogPostDTO {
  const author: UserSummaryDTO | undefined = blog.author
    ? {
        id: blog.author.id,
        username: blog.author.username,
        name: blog.author.name,
        headline: blog.author.headline,
        avatarUrl: blog.author.avatarUrl,
        location: blog.author.location,
        skills: [],
      }
    : undefined;

  return {
    id: blog.id,
    authorId: blog.authorId,
    ...(author ? { author } : {}),
    title: blog.title,
    slug: blog.slug,
    excerpt: blog.excerpt,
    content: blog.content,
    tags: blog.tags,
    published: blog.published,
    readingTimeMinutes: blog.readingTimeMinutes,
    createdAt: blog.createdAt.toISOString(),
    updatedAt: blog.updatedAt.toISOString(),
  };
}

const authorInclude = {
  author: {
    select: {
      id: true,
      username: true,
      name: true,
      headline: true,
      avatarUrl: true,
      location: true,
    },
  },
} as const;

export async function listBlogs(req: Request, res: Response): Promise<void> {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(20, Math.max(1, Number(req.query.limit) || 10));
  const skip = (page - 1) * limit;

  const search =
    typeof req.query.search === 'string' ? req.query.search.trim() : '';

  const tag = typeof req.query.tag === 'string' ? req.query.tag.trim() : '';

  const where = {
    published: true,
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: 'insensitive' as const } },
            { excerpt: { contains: search, mode: 'insensitive' as const } },
            { content: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {}),
    ...(tag ? { tags: { has: tag } } : {}),
  };

  const [blogs, total] = await prisma.$transaction([
    prisma.blogPost.findMany({
      where,
      include: authorInclude,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.blogPost.count({ where }),
  ]);

  sendSuccess(
    res,
    blogs.map((blog) => toBlogDTO(blog)),
    'Blogs loaded successfully',
    200,
    {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    }
  );
}

export async function listMyBlogs(req: Request, res: Response): Promise<void> {
  const blogs = await prisma.blogPost.findMany({
    where: { authorId: req.user!.id },
    include: authorInclude,
    orderBy: { updatedAt: 'desc' },
  });

  sendSuccess(res, blogs.map((blog) => toBlogDTO(blog)), 'Your blogs loaded');
}

export async function getBlogBySlug(req: Request, res: Response): Promise<void> {
  const slug = String(req.params.slug);

  const blog = await prisma.blogPost.findUnique({
    where: { slug },
    include: authorInclude,
  });

  if (!blog || (!blog.published && blog.authorId !== req.user?.id)) {
    throw new AppError('Blog post not found', 404);
  }

  sendSuccess(res, toBlogDTO(blog), 'Blog loaded successfully');
}

export async function createBlog(req: Request, res: Response): Promise<void> {
  const body = req.body as CreateBlogBody;
  const slug = await createUniqueSlug(body.title);

  const blog = await prisma.blogPost.create({
    data: {
      authorId: req.user!.id,
      title: body.title,
      slug,
      content: body.content,
      excerpt: body.excerpt || generateExcerpt(body.content),
      tags: body.tags,
      published: body.published,
      readingTimeMinutes: calculateReadingTime(body.content),
    },
    include: authorInclude,
  });

  sendSuccess(res, toBlogDTO(blog), 'Blog created successfully', 201);
}

export async function updateBlog(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const existing = await prisma.blogPost.findUnique({ where: { id } });

  if (!existing) {
    throw new AppError('Blog post not found', 404);
  }

  if (existing.authorId !== req.user!.id) {
    throw new AppError('You do not have permission to edit this blog', 403);
  }

  const body = req.body as UpdateBlogBody;
  const content = body.content ?? existing.content;
  const title = body.title ?? existing.title;

  const updated = await prisma.blogPost.update({
    where: { id },
    data: {
      ...body,
      ...(body.title ? { slug: await createUniqueSlug(title, id) } : {}),
      ...(body.content
        ? { readingTimeMinutes: calculateReadingTime(content) }
        : {}),
      ...(body.content && body.excerpt === undefined
        ? { excerpt: generateExcerpt(content) }
        : {}),
    },
    include: authorInclude,
  });

  sendSuccess(res, toBlogDTO(updated), 'Blog updated successfully');
}

export async function deleteBlog(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);

  const existing = await prisma.blogPost.findUnique({ where: { id } });

  if (!existing) {
    throw new AppError('Blog post not found', 404);
  }

  if (existing.authorId !== req.user!.id) {
    throw new AppError('You do not have permission to delete this blog', 403);
  }

  await prisma.blogPost.delete({ where: { id } });

  sendSuccess(res, null, 'Blog deleted successfully');
}
