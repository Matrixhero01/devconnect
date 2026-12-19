/**
 * Standard API response envelope required across all DevConnect endpoints.
 */
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T | null;
  message: string;
  meta?: PaginationMeta;
}

export interface HealthStatusDTO {
  status: 'ok' | 'degraded';
  service: string;
  environment: string;
  timestamp: string;
  database: 'connected' | 'not_configured';
}

export interface SkillDTO {
  id: string;
  name: string;
  endorsementCount: number;
  endorsedByMe?: boolean;
}

export interface UserSummaryDTO {
  id: string;
  username: string;
  name: string;
  headline: string | null;
  avatarUrl: string | null;
  location: string | null;
  skills: SkillDTO[];
}

export interface UserProfileDTO extends UserSummaryDTO {
  email?: string;
  bio: string | null;
  githubUrl: string | null;
  websiteUrl: string | null;
  connectionsCount: number;
  createdAt: string;
}

export type ProfileConnectionState =
  | 'SELF'
  | 'NONE'
  | 'PENDING_SENT'
  | 'PENDING_RECEIVED'
  | 'ACCEPTED';

export interface DeveloperProfileDTO extends UserProfileDTO {
  projects: ProjectDTO[];
  connectionState: ProfileConnectionState;
  connectionId: string | null;
}

export interface UpdateProfileInputDTO {
  name?: string;
  headline?: string | null;
  bio?: string | null;
  location?: string | null;
  githubUrl?: string | null;
  websiteUrl?: string | null;
  skills?: string[];
}

export interface ProjectInputDTO {
  title: string;
  description: string;
  techStack: string[];
  liveUrl?: string | null;
  repoUrl?: string | null;
  imageUrl?: string | null;
}

export interface UploadAvatarResultDTO {
  avatarUrl: string;
  user: AuthUserDTO;
}

export interface UploadImageResultDTO {
  imageUrl: string;
}

export interface BlogInputDTO {
  title: string;
  content: string;
  excerpt?: string;
  tags: string[];
  published?: boolean;
}

export interface DeveloperSearchItemDTO extends UserSummaryDTO {
  bio: string | null;
  projectsCount: number;
  connectionsCount: number;
  connectionState: ProfileConnectionState;
  connectionId: string | null;
  mutualConnectionsCount?: number;
}

export interface ConnectionsOverviewDTO {
  accepted: ConnectionDTO[];
  incoming: ConnectionDTO[];
  outgoing: ConnectionDTO[];
}

export interface EndorseResultDTO {
  skillId: string;
  endorsementCount: number;
  endorsedByMe: boolean;
}

export interface DashboardStatsDTO {
  projectsCount: number;
  blogsCount: number;
  connectionsCount: number;
  endorsementsReceived: number;
}

export interface DashboardOverviewDTO {
  stats: DashboardStatsDTO;
  suggestions: DeveloperSearchItemDTO[];
  trendingPosts: BlogPostDTO[];
  recentNotifications: NotificationDTO[];
}

export interface ProjectDTO {
  id: string;
  authorId: string;
  title: string;
  description: string;
  techStack: string[];
  liveUrl: string | null;
  repoUrl: string | null;
  imageUrl: string | null;
  createdAt: string;
}

export interface BlogPostDTO {
  id: string;
  authorId: string;
  author?: UserSummaryDTO;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  tags: string[];
  published: boolean;
  readingTimeMinutes: number;
  createdAt: string;
  updatedAt: string;
}

export type ConnectionStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';

export interface ConnectionDTO {
  id: string;
  requesterId: string;
  recipientId: string;
  status: ConnectionStatus;
  peer: UserSummaryDTO;
  createdAt: string;
}

export type NotificationType =
  | 'CONNECTION_REQUEST'
  | 'CONNECTION_ACCEPTED'
  | 'SKILL_ENDORSED';

export interface NotificationDTO {
  id: string;
  type: NotificationType;
  message: string;
  read: boolean;
  actor: UserSummaryDTO;
  createdAt: string;
}

export interface AuthUserDTO {
  id: string;
  email: string;
  username: string;
  name: string;
  headline: string | null;
  bio: string | null;
  avatarUrl: string | null;
  location: string | null;
  githubUrl: string | null;
  websiteUrl: string | null;
  hasGithubConnected: boolean;
  createdAt: string;
}

export interface RegisterInputDTO {
  name: string;
  username: string;
  email: string;
  password: string;
}

export interface LoginInputDTO {
  email: string;
  password: string;
}

export const MAX_IMAGE_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB max image upload size
