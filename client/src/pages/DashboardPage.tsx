import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Clock,
  FolderGit2,
  PenSquare,
  Search,
  User,
  UserPlus,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { fetchDashboardOverview, sendConnectionRequest } from '@/lib/api';

export function DashboardPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: fetchDashboardOverview,
  });

  const connectMutation = useMutation({
    mutationFn: sendConnectionRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['connections'] });
      queryClient.invalidateQueries({ queryKey: ['developers'] });
    },
  });

  if (!user) return null;

  const stats = data?.stats;
  const suggestions = data?.suggestions ?? [];
  const trendingPosts = data?.trendingPosts ?? [];
  const recentNotifications = data?.recentNotifications ?? [];

  const statCards = [
    {
      label: 'Projects',
      value: stats?.projectsCount ?? 0,
      icon: FolderGit2,
      to: `/u/${user.username}`,
      accent: 'text-indigo-500 bg-indigo-500/10',
    },
    {
      label: 'Blog Posts',
      value: stats?.blogsCount ?? 0,
      icon: BookOpen,
      to: '/blog',
      accent: 'text-cyan-500 bg-cyan-500/10',
    },
    {
      label: 'Connections',
      value: stats?.connectionsCount ?? 0,
      icon: Users,
      to: '/connections',
      accent: 'text-emerald-500 bg-emerald-500/10',
    },
    {
      label: 'Endorsements',
      value: stats?.endorsementsReceived ?? 0,
      icon: Award,
      to: `/u/${user.username}`,
      accent: 'text-amber-500 bg-amber-500/10',
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
      {/* Header Banner */}
      <div className="glass-card flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-7">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-indigo-500">
            Developer Workspace
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
            Welcome back, {user.name}
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            @{user.username} • Track your activity, discover peers, and publish new work.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/blog/new">
            <Button size="sm">
              <PenSquare className="h-4 w-4" />
              Write Post
            </Button>
          </Link>
          <Link to={`/u/${user.username}`}>
            <Button variant="secondary" size="sm">
              <User className="h-4 w-4" />
              My Profile
            </Button>
          </Link>
          <Link to="/discover">
            <Button variant="ghost" size="sm">
              <Search className="h-4 w-4" />
              Discover
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="glass-card flex items-center justify-between p-5 transition hover:-translate-y-0.5 hover:border-indigo-500/40"
            >
              <div>
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {card.label}
                </p>
                <p className="mt-1 text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                  {isLoading ? '—' : card.value}
                </p>
              </div>
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.accent}`}>
                <Icon className="h-5 w-5" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Main 2-column Feed */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Trending Posts + Activity Feed */}
        <div className="space-y-6 lg:col-span-7">
          <section className="glass-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                Trending Technical Posts
              </h2>
              <Link
                to="/blog"
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
              >
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {trendingPosts.length === 0 ? (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                No published articles yet. Be the first to share a technical deep dive!
              </p>
            ) : (
              <div className="space-y-3">
                {trendingPosts.map((post) => (
                  <Link
                    key={post.id}
                    to={`/blog/${post.slug}`}
                    className="block rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-4 transition hover:border-indigo-500/40 dark:border-white/10 dark:bg-zinc-950/60"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                        @{post.author?.username ?? 'author'}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-400">
                        <Clock className="h-3 w-3" />
                        {post.readingTimeMinutes} min
                      </span>
                    </div>
                    <h3 className="mt-1 text-sm font-semibold text-zinc-900 dark:text-white">
                      {post.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-zinc-500 dark:text-zinc-400">
                      {post.excerpt}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className="glass-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                Recent Activity Feed
              </h2>
              <Badge tone="indigo">
                <Bell className="h-3 w-3" />
                Live
              </Badge>
            </div>

            {recentNotifications.length === 0 ? (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Your activity feed will light up when developers connect or endorse your skills.
              </p>
            ) : (
              <div className="space-y-2.5">
                {recentNotifications.map((item) => (
                  <Link
                    key={item.id}
                    to={
                      item.type === 'CONNECTION_REQUEST'
                        ? '/connections'
                        : `/u/${item.actor.username}`
                    }
                    className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200/70 px-3.5 py-2.5 text-xs transition hover:bg-zinc-50 dark:border-white/10 dark:hover:bg-white/5"
                  >
                    <span className="text-zinc-700 dark:text-zinc-200">{item.message}</span>
                    <span className="shrink-0 font-mono text-[10px] text-zinc-400">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right: Connection Suggestions */}
        <div className="lg:col-span-5">
          <section className="glass-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                Suggested Developers
              </h2>
              <Link
                to="/discover"
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
              >
                Explore all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {suggestions.length === 0 ? (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                You&apos;ve connected with everyone on the network so far!
              </p>
            ) : (
              <div className="space-y-3">
                {suggestions.map((dev) => {
                  const initials = dev.name
                    .split(' ')
                    .map((p) => p[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase();

                  return (
                    <div
                      key={dev.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-3.5 dark:border-white/10 dark:bg-zinc-950/60"
                    >
                      <Link
                        to={`/u/${dev.username}`}
                        className="flex min-w-0 items-center gap-3"
                      >
                        {dev.avatarUrl ? (
                          <img
                            src={dev.avatarUrl}
                            alt={dev.name}
                            className="h-10 w-10 shrink-0 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-xs font-bold text-white">
                            {initials}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-zinc-900 hover:text-indigo-500 dark:text-white">
                            {dev.name}
                          </p>
                          <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                            {dev.headline || `@${dev.username}`}
                          </p>
                        </div>
                      </Link>

                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={connectMutation.isPending}
                        onClick={() => connectMutation.mutate(dev.id)}
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        Connect
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
