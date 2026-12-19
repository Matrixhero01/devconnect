import type { DeveloperSearchItemDTO } from '@devconnect/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Award,
  Check,
  Clock,
  FolderGit2,
  MapPin,
  Search,
  UserPlus,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import {
  respondToConnection,
  searchDevelopers,
  sendConnectionRequest,
} from '@/lib/api';

const QUICK_SKILLS = ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Prisma', 'Docker'];

export function DiscoverPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [qInput, setQInput] = useState('');
  const [skillInput, setSkillInput] = useState('');
  const [locationInput, setLocationInput] = useState('');
  const [filters, setFilters] = useState({ q: '', skill: '', location: '' });
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setFilters({
        q: qInput.trim(),
        skill: skillInput.trim(),
        location: locationInput.trim(),
      });
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [qInput, skillInput, locationInput]);

  const { data, isLoading } = useQuery({
    queryKey: ['developers', page, filters.q, filters.skill, filters.location],
    queryFn: () =>
      searchDevelopers({
        page,
        limit: 9,
        q: filters.q || undefined,
        skill: filters.skill || undefined,
        location: filters.location || undefined,
      }),
  });

  const connectMutation = useMutation({
    mutationFn: sendConnectionRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['developers'] });
      queryClient.invalidateQueries({ queryKey: ['connections'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const acceptMutation = useMutation({
    mutationFn: (connectionId: string) => respondToConnection(connectionId, 'accept'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['developers'] });
      queryClient.invalidateQueries({ queryKey: ['connections'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const developers = data?.data ?? [];
  const meta = data?.meta;

  const renderConnectAction = (dev: DeveloperSearchItemDTO) => {
    if (dev.connectionState === 'SELF') {
      return (
        <Link to={`/u/${dev.username}`}>
          <Button variant="secondary" size="sm">
            Your Profile
          </Button>
        </Link>
      );
    }

    if (dev.connectionState === 'ACCEPTED') {
      return (
        <Badge tone="emerald">
          <Check className="h-3.5 w-3.5" />
          Connected
        </Badge>
      );
    }

    if (dev.connectionState === 'PENDING_SENT') {
      return (
        <Badge tone="amber">
          <Clock className="h-3.5 w-3.5" />
          Pending
        </Badge>
      );
    }

    if (dev.connectionState === 'PENDING_RECEIVED' && dev.connectionId) {
      return (
        <Button
          size="sm"
          disabled={acceptMutation.isPending}
          onClick={() => acceptMutation.mutate(dev.connectionId!)}
        >
          <Check className="h-3.5 w-3.5" />
          Accept
        </Button>
      );
    }

    return (
      <Button
        size="sm"
        disabled={connectMutation.isPending}
        onClick={() => {
          if (!isAuthenticated) {
            navigate('/login');
            return;
          }
          connectMutation.mutate(dev.id);
        }}
      >
        <UserPlus className="h-3.5 w-3.5" />
        Connect
      </Button>
    );
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-indigo-500">
            Developer Directory
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Discover Engineers &amp; Builders
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Filter by skills or location, view portfolios, and grow your network.
          </p>
        </div>

        {isAuthenticated && (
          <Link to="/connections">
            <Button variant="secondary" size="sm">
              <Users className="h-4 w-4" />
              Manage Connections
            </Button>
          </Link>
        )}
      </div>

      {/* Filter Bar */}
      <div className="glass-card space-y-4 p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-zinc-400" />
            <input
              type="search"
              value={qInput}
              onChange={(e) => setQInput(e.target.value)}
              placeholder="Search name, @username, headline..."
              className="h-10 w-full rounded-xl border border-zinc-200 bg-white pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none dark:border-white/10 dark:bg-zinc-950/80 dark:text-zinc-100"
            />
          </div>

          <input
            type="text"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            placeholder="Filter by skill (e.g. TypeScript)"
            className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none dark:border-white/10 dark:bg-zinc-950/80 dark:text-zinc-100"
          />

          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-zinc-400" />
            <input
              type="text"
              value={locationInput}
              onChange={(e) => setLocationInput(e.target.value)}
              placeholder="Filter by location (e.g. Bengaluru)"
              className="h-10 w-full rounded-xl border border-zinc-200 bg-white pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none dark:border-white/10 dark:bg-zinc-950/80 dark:text-zinc-100"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-zinc-500">Quick skills:</span>
          {QUICK_SKILLS.map((skill) => (
            <button
              key={skill}
              type="button"
              onClick={() =>
                setSkillInput((prev) => (prev.toLowerCase() === skill.toLowerCase() ? '' : skill))
              }
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                skillInput.toLowerCase() === skill.toLowerCase()
                  ? 'bg-indigo-600 text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-white/5 dark:text-zinc-300'
              }`}
            >
              {skill}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid */}
      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div key={idx} className="glass-card h-60 animate-pulse p-6" />
          ))}
        </div>
      ) : developers.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Users className="mx-auto h-10 w-10 text-zinc-400" />
          <h2 className="mt-3 text-base font-semibold text-zinc-900 dark:text-white">
            No matching developers found
          </h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Try clearing a skill or location filter to broaden your search.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {developers.map((dev) => {
            const initials = dev.name
              .split(' ')
              .map((p) => p[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();

            return (
              <article
                key={dev.id}
                className="glass-card flex flex-col justify-between p-5 transition hover:-translate-y-0.5 hover:border-indigo-500/40"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <Link to={`/u/${dev.username}`} className="flex items-center gap-3">
                      {dev.avatarUrl ? (
                        <img
                          src={dev.avatarUrl}
                          alt={dev.name}
                          className="h-12 w-12 rounded-xl object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-sm font-bold text-white">
                          {initials}
                        </div>
                      )}
                      <div>
                        <h2 className="text-sm font-bold text-zinc-900 hover:text-indigo-500 dark:text-white">
                          {dev.name}
                        </h2>
                        <p className="font-mono text-[11px] text-zinc-500">@{dev.username}</p>
                      </div>
                    </Link>
                    {renderConnectAction(dev)}
                  </div>

                  <p className="mt-3 line-clamp-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    {dev.headline || 'Developer on DevConnect'}
                  </p>

                  {dev.location && (
                    <p className="mt-2 inline-flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                      <MapPin className="h-3.5 w-3.5 text-indigo-500" />
                      {dev.location}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {dev.skills.slice(0, 4).map((skill) => (
                      <span
                        key={skill.id}
                        className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] text-zinc-700 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300"
                      >
                        {skill.name}
                        {skill.endorsementCount > 0 && (
                          <span className="inline-flex items-center font-mono text-[10px] text-indigo-500">
                            <Award className="mr-0.5 h-2.5 w-2.5" />
                            {skill.endorsementCount}
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-zinc-200/70 pt-3 text-[11px] text-zinc-500 dark:border-white/10 dark:text-zinc-400">
                  <span className="inline-flex items-center gap-1">
                    <FolderGit2 className="h-3.5 w-3.5" />
                    {dev.projectsCount} projects
                  </span>
                  <span>
                    {dev.connectionsCount} connections
                    {dev.mutualConnectionsCount ? ` • ${dev.mutualConnectionsCount} mutual` : ''}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {meta && meta.totalPages > 1 && (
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
            Page {meta.page} of {meta.totalPages} ({meta.total} developers)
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
