import type {
  AdCampaignResponse,
  BrandResponseDto,
  ContentCalendarResponseDto,
  ContentResponseDto,
  DashboardActivityItem,
  DashboardAnalyticsPoint,
  DashboardOverview,
  DashboardStatsResponse,
  GenericResponse,
  PagedResult,
  PostListItemDto,
  ProfileResponseDto,
  SocialAccountWithTargetsDto,
  SubscriptionResponseDto,
} from "@/types";
import { apiGet } from "@/service/api";

const emptyPaged = <T>(pageSize: number): PagedResult<T> => ({
  data: [],
  totalCount: 0,
  page: 1,
  pageSize,
});

const fallbackStats: DashboardStatsResponse = {
  teamsCount: 0,
  brandsCount: 0,
  pendingApprovalsCount: 0,
  totalContents: 0,
  membersCount: 0,
  scheduledPostsCount: 0,
};

const mockAnalytics: DashboardAnalyticsPoint[] = [
  { label: "W1", posts: 2, interactions: 18 },
  { label: "W2", posts: 4, interactions: 46 },
  { label: "W3", posts: 6, interactions: 71 },
  { label: "W4", posts: 3, interactions: 38 },
  { label: "W5", posts: 1, interactions: 16 },
  { label: "W6", posts: 5, interactions: 64 },
];

function fallbackSubscription(profileId: string): SubscriptionResponseDto {
  return {
    id: "fallback-free-subscription",
    profileId,
    profileName: null,
    userEmail: null,
    plan: 0,
    quotaPostsPerMonth: 5,
    quotaAIContentPerDay: 0,
    quotaAIImagesPerDay: 0,
    quotaPlatforms: 1,
    quotaAccounts: 1,
    analysisLevel: 0,
    quotaAdBudgetMonthly: 0,
    quotaAdCampaigns: 0,
    startDate: new Date().toISOString(),
    endDate: null,
    isActive: false,
    createdAt: new Date().toISOString(),
    payOSOrderCode: null,
    payOSPaymentLinkId: null,
  };
}

async function safeGet<T>(url: string, fallback: T): Promise<T> {
  try {
    const response = await apiGet<GenericResponse<T>>(url);
    return response.data ?? fallback;
  } catch {
    return fallback;
  }
}

export async function fetchProfiles(userId: string): Promise<ProfileResponseDto[]> {
  const response = await apiGet<GenericResponse<ProfileResponseDto[]>>(
    `/api/profiles/user/${userId}`,
  );

  return response.data;
}

export async function fetchDashboardOverview(
  profileId: string,
): Promise<DashboardOverview> {
  const profileQuery = `profileId=${encodeURIComponent(profileId)}`;

  const [
    subscription,
    stats,
    brands,
    contents,
    posts,
    schedules,
    socialConnections,
    campaigns,
    unreadNotifications,
  ] = await Promise.all([
    safeGet<SubscriptionResponseDto>(
      `/api/payment/subscription?${profileQuery}`,
      fallbackSubscription(profileId),
    ),
    safeGet<DashboardStatsResponse>(
      `/api/dashboard/stats?${profileQuery}`,
      fallbackStats,
    ),
    safeGet<PagedResult<BrandResponseDto>>(
      `/api/brands?${profileQuery}&page=1&pageSize=8`,
      emptyPaged<BrandResponseDto>(8),
    ),
    safeGet<PagedResult<ContentResponseDto>>(
      `/api/content?${profileQuery}&page=1&pageSize=6&sortBy=updatedAt&sortDescending=true`,
      emptyPaged<ContentResponseDto>(6),
    ),
    safeGet<PagedResult<PostListItemDto>>(
      `/api/posts?${profileQuery}&page=1&pageSize=5`,
      emptyPaged<PostListItemDto>(5),
    ),
    safeGet<ContentCalendarResponseDto[]>(
      `/api/content-calendar/upcoming?${profileQuery}&limit=5`,
      [],
    ),
    safeGet<SocialAccountWithTargetsDto[]>(
      `/api/social/accounts/me/accounts-with-targets?${profileQuery}`,
      [],
    ),
    safeGet<PagedResult<AdCampaignResponse>>(
      `/api/ad-campaigns?${profileQuery}&page=1&pageSize=3`,
      emptyPaged<AdCampaignResponse>(3),
    ),
    safeGet<number>(`/api/notifications/unread/count?${profileQuery}`, 0),
  ]);

  const derivedStats = deriveStats(stats, brands, contents, posts, schedules);

  return {
    stats: derivedStats,
    subscription,
    brands,
    contents,
    posts,
    schedules,
    socialConnections,
    campaigns,
    unreadNotifications,
    activities: buildActivities(contents, posts, schedules),
    analytics: mockAnalytics,
    isUsingAnalyticsMock: true,
  };
}

function deriveStats(
  stats: DashboardStatsResponse,
  brands: PagedResult<BrandResponseDto>,
  contents: PagedResult<ContentResponseDto>,
  posts: PagedResult<PostListItemDto>,
  schedules: ContentCalendarResponseDto[],
): DashboardStatsResponse {
  return {
    ...stats,
    brandsCount: Math.max(stats.brandsCount, brands.totalCount),
    totalContents: Math.max(
      stats.totalContents,
      contents.totalCount,
      posts.totalCount,
    ),
    scheduledPostsCount: Math.max(stats.scheduledPostsCount, schedules.length),
  };
}

function buildActivities(
  contents: PagedResult<ContentResponseDto>,
  posts: PagedResult<PostListItemDto>,
  schedules: ContentCalendarResponseDto[],
): DashboardActivityItem[] {
  const contentItems = contents.data.slice(0, 3).map((content) => ({
    id: content.id,
    title: content.title || content.textContent.slice(0, 64) || "Untitled content",
    channel: content.brandName ?? "Content",
    status: content.status,
    date: content.updatedAt,
    kind: "content" as const,
  }));

  const postItems = posts.data.slice(0, 3).map((post) => ({
    id: post.id,
    title: post.contentTitle ?? "Published post",
    channel: post.integrationPlatform ?? post.integrationAccountName ?? "Social",
    status: post.status,
    date: post.publishedAt,
    kind: "post" as const,
  }));

  const scheduleItems = schedules.slice(0, 3).map((schedule) => ({
    id: schedule.id,
    title: schedule.contentTitle || "Scheduled content",
    channel: schedule.brandName || "Calendar",
    status: schedule.status || "Scheduled",
    date: schedule.scheduledDate,
    kind: "schedule" as const,
  }));

  return [...contentItems, ...postItems, ...scheduleItems]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);
}
