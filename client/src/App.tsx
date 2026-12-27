import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { Suspense, lazy } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { GuestRoute } from '@/components/auth/GuestRoute';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Navbar } from '@/components/layout/Navbar';
import { RealtimeNotificationsListener } from '@/components/notifications/RealtimeNotificationsListener';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { LandingPage } from '@/pages/LandingPage';

const LoginPage = lazy(() =>
  import('@/pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('@/pages/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const DashboardPage = lazy(() =>
  import('@/pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const ProfilePage = lazy(() =>
  import('@/pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const DiscoverPage = lazy(() =>
  import('@/pages/DiscoverPage').then((m) => ({ default: m.DiscoverPage }))
);
const ConnectionsPage = lazy(() =>
  import('@/pages/ConnectionsPage').then((m) => ({ default: m.ConnectionsPage }))
);
const BlogListPage = lazy(() =>
  import('@/pages/BlogListPage').then((m) => ({ default: m.BlogListPage }))
);
const BlogDetailPage = lazy(() =>
  import('@/pages/BlogDetailPage').then((m) => ({ default: m.BlogDetailPage }))
);
const BlogEditorPage = lazy(() =>
  import('@/pages/BlogEditorPage').then((m) => ({ default: m.BlogEditorPage }))
);

function MyProfileRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={`/u/${user.username}`} replace />;
}

function PageFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-500 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300">
        <Loader2 className="h-4 w-4 animate-spin text-indigo-500" />
        Loading view...
      </div>
    </div>
  );
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <div className="flex min-h-screen flex-col bg-canvas-light text-zinc-900 dark:bg-canvas-dark dark:text-zinc-100">
            <Navbar />
            <main className="flex-1">
              <Suspense fallback={<PageFallback />}>
                <Routes>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/discover" element={<DiscoverPage />} />
                  <Route path="/blog" element={<BlogListPage />} />
                  <Route
                    path="/blog/new"
                    element={
                      <ProtectedRoute>
                        <BlogEditorPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/blog/:slug/edit"
                    element={
                      <ProtectedRoute>
                        <BlogEditorPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/blog/:slug" element={<BlogDetailPage />} />
                  <Route
                    path="/login"
                    element={
                      <GuestRoute>
                        <LoginPage />
                      </GuestRoute>
                    }
                  />
                  <Route
                    path="/register"
                    element={
                      <GuestRoute>
                        <RegisterPage />
                      </GuestRoute>
                    }
                  />
                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute>
                        <DashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/connections"
                    element={
                      <ProtectedRoute>
                        <ConnectionsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <MyProfileRedirect />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/u/:username" element={<ProfilePage />} />
                  <Route
                    path="*"
                    element={
                      <div className="mx-auto max-w-md px-4 py-20 text-center">
                        <div className="glass-card p-8">
                          <h1 className="text-xl font-bold text-zinc-900 dark:text-white">
                            Page not found
                          </h1>
                          <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                            This route doesn&apos;t exist on the frontend.
                          </p>
                          <Link
                            to="/"
                            className="mt-4 inline-flex rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-500"
                          >
                            Back to Home
                          </Link>
                        </div>
                      </div>
                    }
                  />
                </Routes>
              </Suspense>
            </main>
            <RealtimeNotificationsListener />
            <footer className="border-t border-zinc-200/80 py-6 text-center text-xs text-zinc-500 dark:border-white/10 dark:text-zinc-400">
              DevConnect • Built with React, Express, Prisma &amp; Socket.io
            </footer>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
