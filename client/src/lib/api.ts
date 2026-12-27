import type {
  ApiResponse,
  AuthUserDTO,
  BlogInputDTO,
  BlogPostDTO,
  ConnectionDTO,
  ConnectionsOverviewDTO,
  DashboardOverviewDTO,
  DeveloperProfileDTO,
  DeveloperSearchItemDTO,
  EndorseResultDTO,
  HealthStatusDTO,
  LoginInputDTO,
  NotificationDTO,
  ProjectDTO,
  ProjectInputDTO,
  RegisterInputDTO,
  UpdateProfileInputDTO,
  UploadAvatarResultDTO,
  UploadImageResultDTO,
  UserSummaryDTO,
} from '@devconnect/shared';

export const API_BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api`
  : '/api';

export function isBackendConfigured(): boolean {
  return import.meta.env.DEV || Boolean(import.meta.env.VITE_API_URL);
}

export const SOCKET_URL = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.replace(/\/$/, '')
  : 'http://localhost:5000';

export function getGitHubOAuthUrl(): string {
  return `${API_BASE}/auth/github`;
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<ApiResponse<T>> {
  const isFormData = init?.body instanceof FormData;
  let response: Response;

  try {
    response = await fetch(`${API_BASE}${path}`, {
      credentials: 'include',
      ...init,
      headers: {
        ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
        ...init?.headers,
      },
    });
  } catch {
    throw new Error(
      'Cannot connect to the DevConnect API server (port 5000). Start both servers from the project root with: npm run dev'
    );
  }

  const body = (await response.json()) as ApiResponse<T>;
  if (!response.ok || !body.success) {
    throw new Error(body.message || 'Request failed');
  }

  return body;
}

export function fetchHealthStatus(): Promise<ApiResponse<HealthStatusDTO>> {
  return apiFetch<HealthStatusDTO>('/health');
}

// Auth
export async function fetchCurrentUser(): Promise<AuthUserDTO | null> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}/auth/me`, {
      credentials: 'include',
    });
  } catch {
    return null;
  }

  if (response.status === 401) {
    return null;
  }

  const body = (await response.json()) as ApiResponse<AuthUserDTO>;
  if (!response.ok || !body.success) {
    throw new Error(body.message || 'Failed to load session');
  }

  return body.data;
}

export async function loginUser(payload: LoginInputDTO): Promise<AuthUserDTO> {
  const res = await apiFetch<AuthUserDTO>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data!;
}

export async function registerUser(payload: RegisterInputDTO): Promise<AuthUserDTO> {
  const res = await apiFetch<AuthUserDTO>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data!;
}

export async function logoutUser(): Promise<void> {
  await apiFetch<null>('/auth/logout', { method: 'POST' });
}

// Users & Search
export async function fetchDeveloperProfile(username: string): Promise<DeveloperProfileDTO> {
  const res = await apiFetch<DeveloperProfileDTO>(`/users/${encodeURIComponent(username)}`);
  return res.data!;
}

export async function updateMyProfile(
  payload: UpdateProfileInputDTO
): Promise<DeveloperProfileDTO> {
  const res = await apiFetch<DeveloperProfileDTO>('/users/me', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return res.data!;
}

export async function searchDevelopers(params: {
  q?: string;
  skill?: string;
  location?: string;
  page?: number;
  limit?: number;
}): Promise<ApiResponse<DeveloperSearchItemDTO[]>> {
  const qs = new URLSearchParams();
  if (params.q) qs.set('q', params.q);
  if (params.skill) qs.set('skill', params.skill);
  if (params.location) qs.set('location', params.location);
  if (params.page) qs.set('page', String(params.page));
  if (params.limit) qs.set('limit', String(params.limit));
  return apiFetch<DeveloperSearchItemDTO[]>(`/users?${qs.toString()}`);
}

// Uploads
export async function uploadAvatar(file: File): Promise<UploadAvatarResultDTO> {
  const formData = new FormData();
  formData.append('image', file);
  const res = await apiFetch<UploadAvatarResultDTO>('/upload/avatar', {
    method: 'POST',
    body: formData,
  });
  return res.data!;
}

export async function uploadProjectImage(file: File): Promise<UploadImageResultDTO> {
  const formData = new FormData();
  formData.append('image', file);
  const res = await apiFetch<UploadImageResultDTO>('/upload/project-image', {
    method: 'POST',
    body: formData,
  });
  return res.data!;
}

// Projects
export async function createProject(payload: ProjectInputDTO): Promise<ProjectDTO> {
  const res = await apiFetch<ProjectDTO>('/projects', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data!;
}

export async function updateProject(
  id: string,
  payload: Partial<ProjectInputDTO>
): Promise<ProjectDTO> {
  const res = await apiFetch<ProjectDTO>(`/projects/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return res.data!;
}

export async function deleteProject(id: string): Promise<void> {
  await apiFetch<null>(`/projects/${id}`, { method: 'DELETE' });
}

// Blogs
export async function fetchBlogs(params: {
  page?: number;
  limit?: number;
  search?: string;
  tag?: string;
}): Promise<ApiResponse<BlogPostDTO[]>> {
  const qs = new URLSearchParams();
  if (params.page) qs.set('page', String(params.page));
  if (params.limit) qs.set('limit', String(params.limit));
  if (params.search) qs.set('search', params.search);
  if (params.tag) qs.set('tag', params.tag);
  return apiFetch<BlogPostDTO[]>(`/blogs?${qs.toString()}`);
}

export async function fetchMyBlogs(): Promise<BlogPostDTO[]> {
  const res = await apiFetch<BlogPostDTO[]>('/blogs/mine');
  return res.data ?? [];
}

export async function fetchBlogBySlug(slug: string): Promise<BlogPostDTO> {
  const res = await apiFetch<BlogPostDTO>(`/blogs/${encodeURIComponent(slug)}`);
  return res.data!;
}

export async function createBlog(payload: BlogInputDTO): Promise<BlogPostDTO> {
  const res = await apiFetch<BlogPostDTO>('/blogs', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data!;
}

export async function updateBlog(
  id: string,
  payload: Partial<BlogInputDTO>
): Promise<BlogPostDTO> {
  const res = await apiFetch<BlogPostDTO>(`/blogs/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return res.data!;
}

export async function deleteBlog(id: string): Promise<void> {
  await apiFetch<null>(`/blogs/${id}`, { method: 'DELETE' });
}

// Connections
export async function fetchConnectionsOverview(): Promise<ConnectionsOverviewDTO> {
  const res = await apiFetch<ConnectionsOverviewDTO>('/connections');
  return res.data!;
}

export async function fetchMutualConnections(userId: string): Promise<UserSummaryDTO[]> {
  const res = await apiFetch<UserSummaryDTO[]>(`/connections/mutual/${userId}`);
  return res.data ?? [];
}

export async function sendConnectionRequest(recipientId: string): Promise<ConnectionDTO> {
  const res = await apiFetch<ConnectionDTO>(`/connections/request/${recipientId}`, {
    method: 'POST',
  });
  return res.data!;
}

export async function respondToConnection(
  connectionId: string,
  action: 'accept' | 'reject'
): Promise<ConnectionDTO> {
  const res = await apiFetch<ConnectionDTO>(`/connections/${connectionId}/respond`, {
    method: 'PATCH',
    body: JSON.stringify({ action }),
  });
  return res.data!;
}

export async function removeConnection(connectionId: string): Promise<void> {
  await apiFetch<null>(`/connections/${connectionId}`, { method: 'DELETE' });
}

// Skill Endorsements
export async function toggleSkillEndorsement(skillId: string): Promise<EndorseResultDTO> {
  const res = await apiFetch<EndorseResultDTO>(`/skills/${skillId}/endorse`, {
    method: 'POST',
  });
  return res.data!;
}

// Notifications
export async function fetchNotifications(): Promise<{
  items: NotificationDTO[];
  unreadCount: number;
}> {
  const res = await apiFetch<{ items: NotificationDTO[]; unreadCount: number }>(
    '/notifications'
  );
  return res.data!;
}

export async function markNotificationRead(id: string): Promise<void> {
  await apiFetch<null>(`/notifications/${id}/read`, { method: 'PATCH' });
}

export async function markAllNotificationsRead(): Promise<void> {
  await apiFetch<null>('/notifications/read-all', { method: 'PATCH' });
}

// Dashboard
export async function fetchDashboardOverview(): Promise<DashboardOverviewDTO> {
  const res = await apiFetch<DashboardOverviewDTO>('/dashboard');
  return res.data!;
}
