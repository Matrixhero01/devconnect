import { useMutation } from '@tanstack/react-query';
import { AlertCircle, ArrowRight, Loader2, Lock, Mail, Sparkles } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AuthShell } from '@/components/auth/AuthShell';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/context/AuthContext';
import { loginUser } from '@/lib/api';

const OAUTH_ERRORS: Record<string, string> = {
  invalid_oauth_state: 'GitHub sign-in session expired. Please try again.',
  github_not_configured: 'GitHub OAuth keys are not configured on the server yet.',
  github_token_failed: 'GitHub rejected the login code. Check GITHUB_CLIENT_SECRET and callback URL.',
  github_profile_failed: 'Could not fetch your GitHub profile. Please try again.',
  github_email_unavailable: 'Could not read a verified email from your GitHub account.',
  github_oauth_failed: 'GitHub sign-in failed. Please try again.',
};

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { setUser } = useAuth();

  const redirectTo = (location.state as { from?: string } | null)?.from || '/dashboard';
  const oauthError = searchParams.get('error');

  const mutation = useMutation({
    mutationFn: loginUser,
    onSuccess: (user) => {
      setUser(user);
      navigate(redirectTo, { replace: true });
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    mutation.mutate({ email, password });
  };

  const fillDemoUser = () => {
    setEmail('aarav@devconnect.dev');
    setPassword('DemoPass123!');
  };

  const errorMessage =
    mutation.error instanceof Error
      ? mutation.error.message
      : oauthError
        ? OAUTH_ERRORS[oauthError] || 'Authentication failed'
        : null;

  return (
    <AuthShell
      title="Welcome back to DevConnect"
      subtitle="Sign in to manage your portfolio, blogs, and developer network"
      footerText="New to DevConnect?"
      footerLinkText="Create an account"
      footerLinkTo="/register"
    >
      {errorMessage && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-600 dark:text-rose-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          icon={<Mail className="h-4 w-4" />}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <Input
          label="Password"
          type="password"
          required
          autoComplete="current-password"
          placeholder="Enter your password"
          icon={<Lock className="h-4 w-4" />}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <Button type="submit" className="w-full" size="lg" disabled={mutation.isPending}>
          {mutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing in...
            </>
          ) : (
            <>
              Sign in
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      <div className="mt-4 rounded-xl border border-dashed border-zinc-200 bg-zinc-50/70 p-3 dark:border-white/10 dark:bg-white/[0.02]">
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">
            <span className="font-medium text-zinc-700 dark:text-zinc-300">Sample Account:</span>{' '}
            <code className="font-mono text-[11px]">aarav@devconnect.dev</code>
          </div>
          <button
            type="button"
            onClick={fillDemoUser}
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/10 px-2.5 py-1 text-xs font-medium text-indigo-600 transition hover:bg-indigo-500/20 dark:text-indigo-300"
          >
            <Sparkles className="h-3 w-3" />
            Autofill
          </button>
        </div>
      </div>
    </AuthShell>
  );
}
