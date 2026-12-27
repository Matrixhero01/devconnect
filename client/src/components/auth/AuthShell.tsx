import { AlertCircle, Code2, Github } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { getGitHubOAuthUrl, isBackendConfigured } from '@/lib/api';

interface AuthShellProps {
  title: string;
  subtitle: string;
  footerText: string;
  footerLinkText: string;
  footerLinkTo: string;
  children: ReactNode;
}

export function AuthShell({
  title,
  subtitle,
  footerText,
  footerLinkText,
  footerLinkTo,
  children,
}: AuthShellProps) {
  const [configError, setConfigError] = useState(false);

  const handleGitHubClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!isBackendConfigured()) {
      e.preventDefault();
      setConfigError(true);
    }
  };

  return (
    <div className="bg-grid-pattern relative flex min-h-[calc(100vh-8rem)] flex-col items-center px-4 py-8 sm:py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 flex justify-center overflow-hidden blur-3xl"
      >
        <div className="h-72 w-[36rem] rounded-full bg-gradient-to-tr from-indigo-500/20 via-cyan-400/15 to-transparent" />
      </div>

      <div className="my-auto w-full max-w-md">
        <div className="glass-card p-7 shadow-xl dark:shadow-glow sm:p-8">
          <div className="mb-6 text-center">
            <Link
              to="/"
              className="mx-auto mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white shadow-glow"
            >
              <Code2 className="h-5 w-5" />
            </Link>
            <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
              {title}
            </h1>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{subtitle}</p>
          </div>

          <a
            href={getGitHubOAuthUrl()}
            onClick={handleGitHubClick}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-800/80"
          >
            <Github className="h-4 w-4" />
            Continue with GitHub
          </a>

          {configError && (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-700 dark:text-amber-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Backend API URL (<code>VITE_API_URL</code>) is not set in Vercel yet. Deploy the
                server on Render/Railway, add <code>VITE_API_URL</code> in Vercel Environment
                Variables, and redeploy.
              </span>
            </div>
          )}

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-zinc-200 dark:bg-white/10" />
            <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
              or with email
            </span>
            <div className="h-px flex-1 bg-zinc-200 dark:bg-white/10" />
          </div>

          {children}

          <p className="mt-6 text-center text-xs text-zinc-500 dark:text-zinc-400">
            {footerText}{' '}
            <Link
              to={footerLinkTo}
              className="font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
            >
              {footerLinkText}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
