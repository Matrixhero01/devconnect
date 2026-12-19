import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Clock,
  Pencil,
  Trash2,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { MarkdownContent } from '@/components/blog/MarkdownContent';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { deleteBlog, fetchBlogBySlug } from '@/lib/api';

export function BlogDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    data: post,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['blog', slug],
    queryFn: () => fetchBlogBySlug(slug),
    enabled: Boolean(slug),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteBlog,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blogs'] });
      navigate('/blog');
    },
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="glass-card h-96 animate-pulse p-8" />
      </div>
    );
  }

  if (isError || !post) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="glass-card p-8">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
          <h1 className="mt-3 text-xl font-bold text-zinc-900 dark:text-white">
            Article not found
          </h1>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            {error instanceof Error ? error.message : 'Unable to load this blog post.'}
          </p>
          <Link to="/blog" className="mt-5 inline-block">
            <Button variant="secondary">Back to Blog</Button>
          </Link>
        </div>
      </div>
    );
  }

  const isAuthor = Boolean(user && user.id === post.authorId);

  return (
    <article className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
      <Link
        to="/blog"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-indigo-500 dark:text-zinc-400"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to all articles
      </Link>

      <div className="glass-card p-6 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <Badge key={tag} tone="indigo">
                {tag}
              </Badge>
            ))}
            {!post.published && <Badge tone="amber">Draft</Badge>}
          </div>

          {isAuthor && (
            <div className="flex items-center gap-2">
              <Link to={`/blog/${post.slug}/edit`}>
                <Button variant="secondary" size="sm">
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                className="text-rose-500 hover:bg-rose-500/10"
                disabled={deleteMutation.isPending}
                onClick={() => {
                  if (window.confirm('Delete this article permanently?')) {
                    deleteMutation.mutate(post.id);
                  }
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </Button>
            </div>
          )}
        </div>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
          {post.title}
        </h1>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200/80 pb-5 text-xs text-zinc-500 dark:border-white/10 dark:text-zinc-400">
          {post.author && (
            <Link
              to={`/u/${post.author.username}`}
              className="flex items-center gap-3 hover:text-indigo-500"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-xs font-bold text-white">
                {post.author.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-zinc-900 dark:text-white">
                  {post.author.name}
                </p>
                <p className="text-[11px] text-zinc-500">@{post.author.username}</p>
              </div>
            </Link>
          )}

          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {new Date(post.createdAt).toLocaleDateString()}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {post.readingTimeMinutes} min read
            </span>
          </div>
        </div>

        <div className="mt-7">
          <MarkdownContent content={post.content} />
        </div>
      </div>
    </article>
  );
}
