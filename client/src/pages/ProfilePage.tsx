import type { DeveloperProfileDTO, ProjectDTO } from '@devconnect/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  Award,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  FolderGit2,
  Github,
  Globe,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  ThumbsUp,
  UserMinus,
  UserPlus,
  Users,
} from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { EditProfileModal } from '@/components/profile/EditProfileModal';
import { ProjectCard } from '@/components/profile/ProjectCard';
import { ProjectFormModal } from '@/components/profile/ProjectFormModal';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { AUTH_QUERY_KEY, useAuth } from '@/context/AuthContext';
import {
  deleteProject,
  fetchDeveloperProfile,
  fetchMutualConnections,
  removeConnection,
  respondToConnection,
  sendConnectionRequest,
  toggleSkillEndorsement,
  uploadAvatar,
} from '@/lib/api';
import { validateImageFile } from '@/utils/imageValidation';

export function ProfilePage() {
  const { username = '' } = useParams<{ username: string }>();
  const { user, isAuthenticated, setUser } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectDTO | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const profileQueryKey = ['profile', username.toLowerCase()] as const;

  const {
    data: profile,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: profileQueryKey,
    queryFn: () => fetchDeveloperProfile(username),
    enabled: Boolean(username),
  });

  const isOwner = Boolean(user && profile && user.id === profile.id);

  const mutualQuery = useQuery({
    queryKey: ['mutual-connections', profile?.id],
    queryFn: () => fetchMutualConnections(profile!.id),
    enabled: Boolean(isAuthenticated && profile && !isOwner),
  });

  const avatarMutation = useMutation({
    mutationFn: uploadAvatar,
    onSuccess: (res) => {
      setUser(res.user);
      queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: profileQueryKey });
      setActionError(null);
    },
    onError: (err) => {
      setActionError(err instanceof Error ? err.message : 'Avatar upload failed');
    },
  });

  const deleteProjectMutation = useMutation({
    mutationFn: deleteProject,
    onMutate: async (projectId) => {
      setActionError(null);
      await queryClient.cancelQueries({ queryKey: profileQueryKey });
      const previousProfile =
        queryClient.getQueryData<DeveloperProfileDTO>(profileQueryKey);

      queryClient.setQueryData<DeveloperProfileDTO>(profileQueryKey, (old) => {
        if (!old) return old;
        return {
          ...old,
          projects: old.projects.filter((project) => project.id !== projectId),
        };
      });

      return { previousProfile };
    },
    onError: (err, _projectId, context) => {
      if (context?.previousProfile) {
        queryClient.setQueryData(profileQueryKey, context.previousProfile);
      }
      setActionError(err instanceof Error ? err.message : 'Failed to delete project');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKey });
    },
  });

  const connectMutation = useMutation({
    mutationFn: sendConnectionRequest,
    onSuccess: () => {
      setActionError(null);
      queryClient.invalidateQueries({ queryKey: profileQueryKey });
      queryClient.invalidateQueries({ queryKey: ['connections'] });
      queryClient.invalidateQueries({ queryKey: ['developers'] });
    },
    onError: (err) => {
      setActionError(err instanceof Error ? err.message : 'Could not send request');
    },
  });

  const respondMutation = useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'accept' | 'reject' }) =>
      respondToConnection(id, action),
    onSuccess: () => {
      setActionError(null);
      queryClient.invalidateQueries({ queryKey: profileQueryKey });
      queryClient.invalidateQueries({ queryKey: ['connections'] });
      queryClient.invalidateQueries({ queryKey: ['developers'] });
    },
    onError: (err) => {
      setActionError(err instanceof Error ? err.message : 'Could not update request');
    },
  });

  const removeConnMutation = useMutation({
    mutationFn: removeConnection,
    onSuccess: () => {
      setActionError(null);
      queryClient.invalidateQueries({ queryKey: profileQueryKey });
      queryClient.invalidateQueries({ queryKey: ['connections'] });
      queryClient.invalidateQueries({ queryKey: ['developers'] });
    },
    onError: (err) => {
      setActionError(err instanceof Error ? err.message : 'Could not remove connection');
    },
  });

  const endorseMutation = useMutation({
    mutationFn: toggleSkillEndorsement,
    onSuccess: (result) => {
      setActionError(null);
      queryClient.setQueryData<DeveloperProfileDTO>(profileQueryKey, (old) => {
        if (!old) return old;
        return {
          ...old,
          skills: old.skills
            .map((skill) =>
              skill.id === result.skillId
                ? {
                    ...skill,
                    endorsementCount: result.endorsementCount,
                    endorsedByMe: result.endorsedByMe,
                  }
                : skill
            )
            .sort(
              (a, b) =>
                b.endorsementCount - a.endorsementCount || a.name.localeCompare(b.name)
            ),
        };
      });
    },
    onError: (err) => {
      setActionError(err instanceof Error ? err.message : 'Could not update endorsement');
    },
  });

  const handleAvatarSelected = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const validationError = validateImageFile(file);
    if (validationError) {
      setActionError(validationError);
      return;
    }
    setActionError(null);
    avatarMutation.mutate(file);
  };

  const handleDeleteProject = (project: ProjectDTO) => {
    if (!window.confirm(`Delete "${project.title}" from your showcase?`)) return;
    deleteProjectMutation.mutate(project.id);
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
        <div className="glass-card animate-pulse overflow-hidden p-6 sm:p-8">
          <div className="h-28 rounded-xl bg-zinc-200 dark:bg-white/5" />
          <div className="mt-6 flex items-center gap-4">
            <div className="h-20 w-20 rounded-2xl bg-zinc-200 dark:bg-white/10" />
            <div className="space-y-2">
              <div className="h-5 w-44 rounded bg-zinc-200 dark:bg-white/10" />
              <div className="h-4 w-64 rounded bg-zinc-200 dark:bg-white/5" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="glass-card p-8">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
          <h1 className="mt-3 text-xl font-bold text-zinc-900 dark:text-white">
            Profile not found
          </h1>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            {error instanceof Error ? error.message : 'This developer profile does not exist.'}
          </p>
          <Link to="/" className="mt-5 inline-block">
            <Button variant="secondary">Back to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  const initials = profile.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const canEndorse = !isOwner && profile.connectionState === 'ACCEPTED';
  const mutuals = mutualQuery.data ?? [];

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
      {/* Hero Profile Card */}
      <section className="glass-card overflow-hidden shadow-lg dark:shadow-glow">
        <div className="bg-grid-pattern relative h-32 border-b border-zinc-200/70 bg-gradient-to-r from-indigo-600/20 via-cyan-500/15 to-purple-500/20 dark:border-white/10 sm:h-40" />

        <div className="px-6 pb-7 sm:px-8">
          <div className="-mt-12 flex flex-col justify-between gap-5 sm:-mt-14 sm:flex-row sm:items-end">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="relative h-24 w-24 shrink-0 sm:h-28 sm:w-28">
                {profile.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt={profile.name}
                    className="h-full w-full rounded-2xl border-4 border-white object-cover shadow-md dark:border-zinc-900"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center rounded-2xl border-4 border-white bg-gradient-to-br from-indigo-600 to-cyan-500 text-2xl font-bold text-white shadow-md dark:border-zinc-900">
                    {initials}
                  </div>
                )}

                {isOwner && (
                  <>
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      onChange={handleAvatarSelected}
                    />
                    <button
                      type="button"
                      onClick={() => avatarInputRef.current?.click()}
                      disabled={avatarMutation.isPending}
                      title="Upload profile picture (max 2MB)"
                      aria-label="Upload profile picture"
                      className="absolute -bottom-1.5 -right-1.5 flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 shadow-md transition hover:bg-indigo-600 hover:text-white dark:border-white/15 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-indigo-500"
                    >
                      {avatarMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Camera className="h-4 w-4" />
                      )}
                    </button>
                  </>
                )}
              </div>

              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
                    {profile.name}
                  </h1>
                  <CheckCircle2 className="h-5 w-5 text-cyan-500" />
                  <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                    @{profile.username}
                  </span>
                </div>
                <p className="mt-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  {profile.headline || 'Developer on DevConnect'}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5">
              {isOwner ? (
                <>
                  <Button variant="secondary" size="sm" onClick={() => setEditProfileOpen(true)}>
                    <Pencil className="h-3.5 w-3.5" />
                    Edit Profile
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      setEditingProject(null);
                      setProjectModalOpen(true);
                    }}
                  >
                    <Plus className="h-4 w-4" />
                    Add Project
                  </Button>
                </>
              ) : profile.connectionState === 'ACCEPTED' ? (
                <>
                  <Badge tone="emerald">
                    <Check className="h-3.5 w-3.5" />
                    Connected
                  </Badge>
                  {profile.connectionId && (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={removeConnMutation.isPending}
                      onClick={() => removeConnMutation.mutate(profile.connectionId!)}
                    >
                      <UserMinus className="h-4 w-4" />
                      Remove
                    </Button>
                  )}
                </>
              ) : profile.connectionState === 'PENDING_SENT' ? (
                <>
                  <Badge tone="amber">
                    <Clock className="h-3.5 w-3.5" />
                    Request Sent
                  </Badge>
                  {profile.connectionId && (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={removeConnMutation.isPending}
                      onClick={() => removeConnMutation.mutate(profile.connectionId!)}
                    >
                      Cancel
                    </Button>
                  )}
                </>
              ) : profile.connectionState === 'PENDING_RECEIVED' && profile.connectionId ? (
                <>
                  <Button
                    size="sm"
                    disabled={respondMutation.isPending}
                    onClick={() =>
                      respondMutation.mutate({ id: profile.connectionId!, action: 'accept' })
                    }
                  >
                    <Check className="h-4 w-4" />
                    Accept Request
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={respondMutation.isPending}
                    onClick={() =>
                      respondMutation.mutate({ id: profile.connectionId!, action: 'reject' })
                    }
                  >
                    Decline
                  </Button>
                </>
              ) : (
                <Button
                  size="sm"
                  disabled={connectMutation.isPending}
                  onClick={() => {
                    if (!isAuthenticated) {
                      navigate('/login');
                      return;
                    }
                    connectMutation.mutate(profile.id);
                  }}
                >
                  <UserPlus className="h-4 w-4" />
                  Connect
                </Button>
              )}
            </div>
          </div>

          {actionError && (
            <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-600 dark:text-rose-300">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{actionError}</span>
              </div>
              <button
                type="button"
                onClick={() => setActionError(null)}
                className="font-semibold hover:underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {profile.bio && (
            <p className="mt-5 max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
              {profile.bio}
            </p>
          )}

          {/* Mutual Connections strip */}
          {!isOwner && mutuals.length > 0 && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-zinc-200/80 bg-zinc-50/70 px-3 py-1.5 text-xs text-zinc-600 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300">
              <Users className="h-3.5 w-3.5 text-indigo-500" />
              <span>
                {mutuals.length} mutual connection{mutuals.length > 1 ? 's' : ''}:{' '}
                {mutuals
                  .slice(0, 2)
                  .map((m) => m.name)
                  .join(', ')}
                {mutuals.length > 2 ? ` +${mutuals.length - 2} more` : ''}
              </span>
            </div>
          )}

          {/* Metadata & Links row */}
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-zinc-200/70 pt-4 text-xs text-zinc-500 dark:border-white/10 dark:text-zinc-400">
            {profile.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-indigo-500" />
                {profile.location}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-cyan-500" />
              <strong className="font-semibold text-zinc-800 dark:text-zinc-200">
                {profile.connectionsCount}
              </strong>{' '}
              connections
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              Joined {new Date(profile.createdAt).toLocaleDateString()}
            </span>
            {profile.githubUrl && (
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-zinc-700 hover:text-indigo-500 dark:text-zinc-300"
              >
                <Github className="h-3.5 w-3.5" />
                GitHub
              </a>
            )}
            {profile.websiteUrl && (
              <a
                href={profile.websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-zinc-700 hover:text-indigo-500 dark:text-zinc-300"
              >
                <Globe className="h-3.5 w-3.5" />
                Website
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Skills Grid */}
      <section className="glass-card p-6 sm:p-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white">
              Skills &amp; Endorsements
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {canEndorse
                ? 'Click any skill to endorse or remove your endorsement'
                : isOwner
                  ? 'Verified technical skills sorted by peer endorsement count'
                  : 'Connect with this developer to endorse their skills'}
            </p>
          </div>
          {isOwner && (
            <Button variant="ghost" size="sm" onClick={() => setEditProfileOpen(true)}>
              Manage Skills
            </Button>
          )}
        </div>

        {profile.skills.length === 0 ? (
          <p className="rounded-xl border border-dashed border-zinc-200 px-4 py-6 text-center text-sm text-zinc-500 dark:border-white/10 dark:text-zinc-400">
            No skills added yet.
            {isOwner && ' Click "Edit Profile" to add your core technologies.'}
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {profile.skills.map((skill) => {
              const endorsed = Boolean(skill.endorsedByMe);
              return (
                <div
                  key={skill.id}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 transition ${
                    endorsed
                      ? 'border-indigo-500/40 bg-indigo-500/10'
                      : 'border-zinc-200/80 bg-zinc-50/70 dark:border-white/10 dark:bg-zinc-950/60'
                  }`}
                >
                  <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                    {skill.name}
                  </span>

                  {canEndorse ? (
                    <button
                      type="button"
                      disabled={endorseMutation.isPending}
                      onClick={() => endorseMutation.mutate(skill.id)}
                      title={endorsed ? 'Remove endorsement' : `Endorse ${skill.name}`}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-xs font-semibold transition ${
                        endorsed
                          ? 'bg-indigo-600 text-white hover:bg-indigo-500'
                          : 'bg-indigo-500/10 text-indigo-600 hover:bg-indigo-500/20 dark:text-indigo-300'
                      }`}
                    >
                      <ThumbsUp className="h-3 w-3" />
                      {skill.endorsementCount}
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/10 px-2 py-0.5 font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-300">
                      <Award className="h-3 w-3" />
                      {skill.endorsementCount}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Projects Showcase */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white">
              Projects Showcase ({profile.projects.length})
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Shipped applications, open-source repositories, and technical experiments
            </p>
          </div>
          {isOwner && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setEditingProject(null);
                setProjectModalOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              New Project
            </Button>
          )}
        </div>

        {profile.projects.length === 0 ? (
          <div className="glass-card flex flex-col items-center justify-center p-10 text-center">
            <FolderGit2 className="h-10 w-10 text-zinc-400" />
            <h3 className="mt-3 text-sm font-semibold text-zinc-900 dark:text-white">
              No projects showcased yet
            </h3>
            <p className="mt-1 max-w-sm text-xs text-zinc-500 dark:text-zinc-400">
              {isOwner
                ? 'Add your first project with tech stack tags, a live URL, and repository link.'
                : 'This developer has not added any projects yet.'}
            </p>
            {isOwner && (
              <Button
                size="sm"
                className="mt-4"
                onClick={() => {
                  setEditingProject(null);
                  setProjectModalOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                Add Your First Project
              </Button>
            )}
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {profile.projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                isOwner={isOwner}
                onEdit={(item) => {
                  setEditingProject(item);
                  setProjectModalOpen(true);
                }}
                onDelete={handleDeleteProject}
              />
            ))}
          </div>
        )}
      </section>

      {isOwner && (
        <>
          <EditProfileModal
            open={editProfileOpen}
            onClose={() => setEditProfileOpen(false)}
            profile={profile}
          />
          <ProjectFormModal
            open={projectModalOpen}
            onClose={() => {
              setProjectModalOpen(false);
              setEditingProject(null);
            }}
            username={profile.username}
            editingProject={editingProject}
          />
        </>
      )}
    </div>
  );
}
