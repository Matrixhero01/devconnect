import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  FolderGit2,
  Github,
  Layers,
  MapPin,
  Search,
  Sparkles,
  Terminal,
  Users,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { fetchHealthStatus, getGitHubOAuthUrl, isBackendConfigured } from '@/lib/api';

const sampleSkills = [
  { name: 'TypeScript', endorsements: 18 },
  { name: 'React', endorsements: 14 },
  { name: 'Node.js', endorsements: 12 },
  { name: 'PostgreSQL', endorsements: 9 },
];

const features = [
  {
    icon: FolderGit2,
    title: 'Project Showcase',
    desc: 'Highlight your architecture, live demos, tech stack tags, and GitHub repos.',
    tag: 'Portfolio',
    to: '/u/aaravdev',
  },
  {
    icon: BookOpen,
    title: 'Markdown Tech Blog',
    desc: 'Write technical deep dives with live Markdown preview and code syntax highlighting.',
    tag: 'Editorial',
    to: '/blog',
  },
  {
    icon: Search,
    title: 'Developer Discovery',
    desc: 'Filter engineers by skills, location, and availability with paginated search.',
    tag: 'Search',
    to: '/discover',
  },
  {
    icon: Users,
    title: 'Connections & Endorsements',
    desc: 'Send connection requests, endorse peer skills, and build trusted social proof.',
    tag: 'Network',
    to: '/discover',
  },
  {
    icon: Zap,
    title: 'Real-time Notifications',
    desc: 'Instant Socket.io alerts when someone connects with you or endorses a skill.',
    tag: 'Live Alerts',
    to: '/dashboard',
  },
  {
    icon: Layers,
    title: 'Type-Safe Monorepo',
    desc: 'Shared TypeScript contracts keep React, Express, and Prisma models in sync.',
    tag: 'Architecture',
    to: '/blog',
  },
];

export function LandingPage() {
  const [showPayload, setShowPayload] = useState(false);
  const { isAuthenticated } = useAuth();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['health'],
    queryFn: fetchHealthStatus,
    retry: 1,
  });

  const apiOnline = Boolean(data?.success);
  const dbReady = data?.data?.database === 'connected';

  return (
    <div className="relative overflow-hidden">
      {/* Ambient top glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 -z-10 flex justify-center overflow-hidden blur-3xl"
      >
        <div className="h-80 w-[44rem] rounded-full bg-gradient-to-tr from-indigo-500/25 via-cyan-400/20 to-purple-500/20 dark:from-indigo-500/20 dark:via-cyan-500/15 dark:to-transparent" />
      </div>

      {/* Subtle grid background */}
      <div className="bg-grid-pattern">
        <section className="mx-auto max-w-6xl px-4 pb-20 pt-14 sm:px-6 lg:pt-20">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Hero Copy */}
            <div className="lg:col-span-7">
              <div className="mb-5 flex flex-wrap items-center gap-2.5">
                <Badge tone="indigo">
                  <Sparkles className="h-3.5 w-3.5" />
                  Developer Portfolio &amp; Network
                </Badge>
                <Badge tone={apiOnline ? 'emerald' : isError ? 'amber' : 'neutral'}>
                  <Activity className="h-3.5 w-3.5" />
                  {isLoading
                    ? 'Connecting to Express API...'
                    : apiOnline
                      ? 'Express API Connected'
                      : 'API Offline — Start Server'}
                </Badge>
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08]">
                Where developers{' '}
                <span className="bg-gradient-to-r from-indigo-500 via-cyan-400 to-indigo-400 bg-clip-text text-transparent">
                  ship, share, and connect.
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-lg">
                Build your engineering portfolio, publish Markdown technical posts, endorse real
                skills, and grow your developer network — powered by React, Express, Prisma, and
                Socket.io.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                {isAuthenticated ? (
                  <Link to="/dashboard">
                    <Button size="lg">
                      Open Dashboard
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                ) : (
                  <>
                    <Link to="/register">
                      <Button size="lg">
                        Get Started
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                    <a
                      href={isBackendConfigured() ? getGitHubOAuthUrl() : '/login'}
                    >
                      <Button variant="secondary" size="lg">
                        <Github className="h-4 w-4" />
                        Continue with GitHub
                      </Button>
                    </a>
                  </>
                )}
                <Button
                  variant="ghost"
                  size="lg"
                  onClick={() => {
                    setShowPayload((prev) => !prev);
                    void refetch();
                  }}
                >
                  <Terminal className="h-4 w-4 text-cyan-500" />
                  {showPayload ? 'Hide API Response' : 'Inspect Live API'}
                </Button>
              </div>

              {showPayload && (
                <div className="mt-5 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-950 p-4 text-xs text-zinc-200 shadow-lg dark:border-white/10">
                  <div className="mb-2 flex items-center justify-between text-[11px] text-zinc-400">
                    <span className="font-mono">GET /api/health — Standard ApiResponse&lt;T&gt;</span>
                    <span className={dbReady ? 'text-emerald-400' : 'text-amber-400'}>
                      DB: {data?.data?.database ?? 'not_configured'}
                    </span>
                  </div>
                  <pre className="overflow-x-auto font-mono leading-relaxed text-cyan-300">
                    {JSON.stringify(
                      data ?? {
                        success: false,
                        data: null,
                        message: 'Start the Express server with: npm run dev',
                      },
                      null,
                      2
                    )}
                  </pre>
                </div>
              )}
            </div>

            {/* Right Preview Card (Developer Profile Card Preview) */}
            <div className="lg:col-span-5" id="showcase">
              <div className="glass-card relative p-6 shadow-xl dark:shadow-glow">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-lg font-bold text-white shadow-md">
                      AC
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
                          Aarav Chen
                        </h2>
                        <CheckCircle2 className="h-4 w-4 text-cyan-500" />
                      </div>
                      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        Full Stack Engineer • @aaravdev
                      </p>
                      <div className="mt-1 flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                        <MapPin className="h-3 w-3" />
                        Bengaluru, IN
                      </div>
                    </div>
                  </div>
                  <Badge tone="cyan">Open to Collab</Badge>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                  Building resilient APIs and snappy developer tools. Writing about TypeScript
                  monorepos, PostgreSQL indexing, and real-time systems.
                </p>

                {/* Skills with Endorsement Preview */}
                <div className="mt-5">
                  <div className="mb-2 flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    <span>Top Endorsed Skills</span>
                    <span className="flex items-center gap-1 text-indigo-500 dark:text-indigo-400">
                      <Award className="h-3.5 w-3.5" />
                      Endorsements
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {sampleSkills.map((skill) => (
                      <div
                        key={skill.name}
                        className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-800 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200"
                      >
                        <span>{skill.name}</span>
                        <span className="rounded-md bg-indigo-500/15 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-indigo-600 dark:text-indigo-300">
                          +{skill.endorsements}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Featured Project Preview */}
                <div className="mt-5 rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-white/10 dark:bg-zinc-950/60">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                      Featured Project
                    </span>
                    <span className="font-mono text-[11px] text-zinc-400">github.com/devconnect</span>
                  </div>
                  <h3 className="mt-1 text-sm font-semibold text-zinc-900 dark:text-white">
                    PulseMetrics — Real-Time API Observatory
                  </h3>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    Low-latency request tracing dashboard built with React Query, Express, and
                    Socket.io streams.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Features Grid */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-10 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-indigo-500">
              Platform Capabilities
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
              Built for modern software engineers
            </h2>
          </div>
          <p className="max-w-md text-sm text-zinc-500 dark:text-zinc-400">
            Showcase your work, publish technical writing, and connect with verified peers.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                to={item.to}
                className="glass-card group block p-5 transition duration-200 hover:-translate-y-0.5 hover:border-indigo-500/40 dark:hover:border-indigo-400/40"
              >
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-zinc-200 px-2.5 py-0.5 font-mono text-[11px] text-zinc-500 dark:border-white/10 dark:text-zinc-400">
                    {item.tag}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-zinc-900 transition group-hover:text-indigo-500 dark:text-white dark:group-hover:text-indigo-400">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {item.desc}
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
