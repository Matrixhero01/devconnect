import { useQuery } from '@tanstack/react-query';
import {
  BookOpen,
  Clock,
  PenSquare,
  Search,
  Tag,
  User,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { fetchBlogs, fetchMyBlogs } from '@/lib/api';

const POPULAR_TAGS = ['TypeScript', 'React', 'Architecture', 'PostgreSQL', 'Node.js'];

export function BlogListPage() {
  const { isAuthenticated } = useAuth();
  const [tab, setTab] = useState<'all' | 'mine'>('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const publicQuery = useQuery({
    queryKey: ['blogs', 'public', page, debouncedSearch, selectedTag],
    queryFn: () =>
      fetchBlogs({
        page,
        limit: 6,
        search: debouncedSearch || undefined,
        tag: selectedTag || undefined,
      }),
    enabled: tab === 'all',
  });

  const myQuery = useQuery({
    queryKey: ['blogs', 'mine'],
    queryFn: fetchMyBlogs,
    enabled: tab === 'mine' && isAuthenticated,
  });

  const posts =
    tab === 'all' ? publicQuery.data?.data ?? [] : myQuery.data ?? [];
  const meta = publicQuery.data?.meta;
  const isLoading = tab === 'all' ? publicQuery.isLoading : myQuery.isLoading;

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-indigo-500">
            Engineering Blog
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Technical Articles &amp; Deep Dives
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Share architecture notes, debugging stories, and tutorials in Markdown.
          </p>
        </div>

        <Link to="/blog/new">
          <Button>
            <PenSquare className="h-4 w-4" />
            Write Article
          </Button>
        </Link>
      </div>

      {/* Tabs + Search + Tag Filters */}
      <div className="glass-card space-y-4 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {isAuthenticated && (
            <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-100/70 p-1 dark:border-white/10 dark:bg-zinc-950/70">
              <button
                type="button"
                onClick={() => setTab('all')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                  tab === 'all'
                    ? 'bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-white'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400'
                }`}
              >
                All Published
              </button>
              <button
                type="button"
                onClick={() => setTab('mine')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                  tab === 'mine'
                    ? 'bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-white'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400'
                }`}
              >
                My Posts &amp; Drafts
              </button>
            </div>
          )}

          {tab === 'all' && (
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-zinc-400" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search articles..."
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/10 dark:bg-zinc-950/80 dark:text-zinc-100"
              />
            </div>
          )}
        </div>

        {tab === 'all' && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500">
              <Tag className="h-3.5 w-3.5" />
              Topics:
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedTag('');
                setPage(1);
              }}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                selectedTag === ''
                  ? 'bg-indigo-600 text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-white/5 dark:text-zinc-300'
              }`}
            >
              All
            </button>
            {POPULAR_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  setSelectedTag((prev) => (prev === tag ? '' : tag));
                  setPage(1);
                }}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  selectedTag === tag
                    ? 'bg-indigo-600 text-white'
                    : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-white/5 dark:text-zinc-300'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Posts List */}
      {isLoading ? (
        <div className="grid gap-5 md:grid-cols-2">
          {[1, 2, 3, 4].map((idx) => (
            <div key={idx} className="glass-card h-48 animate-pulse p-6" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-zinc-400" />
          <h2 className="mt-3 text-base font-semibold text-zinc-900 dark:text-white">
            No articles found
          </h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Try clearing your search filter or publish the first article on this topic.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {posts.map((post) => (
            <article
              key={post.id}
              className="glass-card group flex flex-col justify-between p-6 transition hover:-translate-y-0.5 hover:border-indigo-500/40"
            >
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {post.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} tone="indigo">
                        {tag}
                      </Badge>
                    ))}
                    {!post.published && <Badge tone="amber">Draft</Badge>}
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-400">
                    <Clock className="h-3 w-3" />
                    {post.readingTimeMinutes} min read
                  </span>
                </div>

                <Link to={`/blog/${post.slug}`}>
                  <h2 className="text-lg font-bold tracking-tight text-zinc-900 transition group-hover:text-indigo-500 dark:text-white dark:group-hover:text-indigo-400">
                    {post.title}
                  </h2>
                </Link>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {post.excerpt}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-zinc-200/70 pt-3.5 text-xs text-zinc-500 dark:border-white/10 dark:text-zinc-400">
                {post.author ? (
                  <Link
                    to={`/u/${post.author.username}`}
                    className="inline-flex items-center gap-2 font-medium text-zinc-700 hover:text-indigo-500 dark:text-zinc-300"
                  >
                    <User className="h-3.5 w-3.5" />
                    {post.author.name}
                  </Link>
                ) : (
                  <span />
                )}
                <span>{new Date(post.createdAt).toLocaleDateString()}</span>
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === 'all' && meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className="font-mono text-xs text-zinc-500">
            Page {meta.page} of {meta.totalPages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={page >= meta.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
