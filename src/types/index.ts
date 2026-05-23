export type UserRole = "User" | "Vendor" | "Admin";

export interface ApiErrorDetails {
  errorCode?: string;
  errorMessage: string;
  stackTrace?: string;
  validationErrors?: Record<string, string[]>;
}

export interface GenericResponse<T> {
  success: boolean;
  message: string;
  statusCode: number;
  data: T;
  error?: ApiErrorDetails;
  timestamp: string;
}

export interface ApiErrorResponse {
  success?: boolean;
  message?: string;
  statusCode?: number;
  error?: ApiErrorDetails;
  timestamp?: string;
}

export interface JwtTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  tokenType: "Bearer" | string;
}

export interface User {
  id: string;
  email: string;
  fullName: string | null;
  role: UserRole;
  isEmailVerified?: boolean;
  createdAt?: string;
  lastLoginAt?: string | null;
}

export interface TokenResponse extends JwtTokens {
  user: User;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload extends LoginCredentials {
  confirmPassword: string;
  fullName?: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  email: string;
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export type ProfileType = "Free" | "Basic" | "Pro";
export type SubscriptionPlan = "Free" | "Plus" | "Premium" | "PlusTrial";
export type PaymentStatus = "Pending" | "Success" | "Failed" | "Refunded";
export type SetupIntent = "personal" | "business";

export interface ProfileResponseDto {
  id: string;
  userId: string;
  name: string;
  profileType: ProfileType | number;
  subscriptionId?: string | null;
  companyName?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
  status: string | number;
  createdAt: string;
  updatedAt: string;
  isOwner: boolean;
  memberRole?: string | null;
}

export interface CreateProfilePayload {
  userId: string;
  name: string;
  profileType: 0 | 1 | 2;
  companyName?: string;
  bio?: string;
  avatarFile?: File | null;
}

export interface SetupPlan {
  id: "basic" | "pro" | "ultra" | "enterprise";
  label: string;
  backendPlan: 0 | 1 | 2 | null;
  price: number | null;
  description: string;
  features: string[];
  isPopular?: boolean;
  isDisabled?: boolean;
}

export interface PayOSCheckoutResponse {
  checkoutUrl: string;
  paymentLinkId: string;
  orderCode: number;
  amount: number;
  status: string;
}

export interface CreateCheckoutLinkPayload {
  profileId: string;
  amount: number;
  currency: "VND";
  subscriptionPlanId: 1 | 2;
  description?: string;
}

export interface CreateSubscriptionPayload {
  profileId: string;
  plan: 0;
  isRecurring: boolean;
}

export interface SubscriptionResponseDto {
  id: string;
  profileId: string;
  profileName?: string | null;
  userEmail?: string | null;
  plan: SubscriptionPlan | number;
  quotaPostsPerMonth: number;
  quotaAIContentPerDay: number;
  quotaAIImagesPerDay: number;
  quotaPlatforms: number;
  quotaAccounts: number;
  analysisLevel: number;
  quotaAdBudgetMonthly: number;
  quotaAdCampaigns: number;
  startDate: string;
  endDate?: string | null;
  isActive: boolean;
  createdAt: string;
  payOSOrderCode?: string | null;
  payOSPaymentLinkId?: string | null;
}

export interface PaymentResponseDto {
  id: string;
  userId: string;
  userEmail?: string | null;
  subscriptionId?: string | null;
  amount: number;
  currency: string;
  status: PaymentStatus | number;
  paymentMethod?: string | null;
  transactionId?: string | null;
  invoiceUrl?: string | null;
  createdAt: string;
}

export interface PagedResult<T> {
  data: T[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export interface DashboardStatsResponse {
  teamsCount: number;
  brandsCount: number;
  pendingApprovalsCount: number;
  totalContents: number;
  membersCount: number;
  scheduledPostsCount: number;
}

export interface TeamResponse {
  id: string;
  profileId: string;
  name: string;
  description?: string | null;
  createdAt: string;
  status: string | number;
  membersCount: number;
  userRole?: string | null;
}

export interface TeamMemberResponseDto {
  id: string;
  teamId: string;
  userId: string;
  role: string;
  permissions: string[];
  joinedAt: string;
  isActive: boolean;
  userEmail: string;
  canApproveContent?: boolean;
  CanApproveContent?: boolean;
}

export interface CreateTeamPayload {
  profileId: string;
  Name: string;
  Description?: string;
  BrandIds?: string[];
}

export interface UpdateTeamPayload {
  profileId?: string;
  Name?: string;
  Description?: string;
  Status?: string | number;
}

export interface CreateTeamMemberPayload {
  TeamId: string;
  UserId: string;
  Role: string;
  Permissions?: string[];
}

export interface UpdateTeamMemberPayload {
  TeamId?: string;
  Role?: string;
  Permissions?: string[];
  IsActive?: boolean;
}

export interface TeamStatsResponse {
  membersCount: number;
  activeMembersCount?: number;
  brandsCount?: number;
  pendingApprovalsCount?: number;
  contentsCount?: number;
}

export interface UpdateProfilePayload {
  Name?: string;
  ProfileType?: 0 | 1 | 2;
  CompanyName?: string;
  Bio?: string;
  AvatarUrl?: string;
  AvatarFile?: File | null;
}

export interface ChangePasswordPayload {
  CurrentPassword: string;
  NewPassword: string;
  ConfirmPassword: string;
}

export interface SessionDto {
  id: string;
  createdAt: string;
  expiresAt: string;
  userAgent?: string | null;
  ipAddress?: string | null;
  isActive: boolean;
}

export interface BrandResponseDto {
  id: string;
  userId: string;
  name: string;
  description?: string | null;
  logoUrl?: string | null;
  slogan?: string | null;
  usp?: string | null;
  targetAudience?: string | null;
  profileId?: string | null;
  createdAt: string;
  updatedAt: string;
  productsCount: number;
  contentsCount: number;
}

export interface CreateBrandPayload {
  profileId: string;
  name: string;
  description?: string;
  logoUrl?: string;
  slogan?: string;
  usp?: string;
  targetAudience?: string;
  websiteUrl?: string;
  industry?: string;
}

export interface UpdateBrandPayload {
  profileId: string;
  name?: string;
  description?: string;
  logoUrl?: string;
  slogan?: string;
  usp?: string;
  targetAudience?: string;
  websiteUrl?: string;
  industry?: string;
}

export interface UploadFileResponse {
  fileName: string;
  url: string;
}

export interface ProductResponseDto {
  id: string;
  brandId: string;
  name: string;
  description?: string | null;
  price?: number | null;
  images?: string[] | null;
  createdAt: string;
  updatedAt: string;
}

export interface ContentResponseDto {
  id: string;
  profileId: string;
  brandId: string;
  brandName?: string | null;
  productId?: string | null;
  adType: string;
  title?: string | null;
  textContent: string;
  imageUrl?: string | null;
  videoUrl?: string | null;
  styleDescription?: string | null;
  contextDescription?: string | null;
  representativeCharacter?: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  externalPostId?: string | null;
  publishedAt?: string | null;
}

export interface ApprovalResponseDto {
  id: string;
  contentId: string;
  approverProfileId?: string | null;
  approverUserId: string;
  status: string;
  notes?: string | null;
  approvedAt?: string | null;
  createdAt: string;
  contentTitle?: string | null;
  brandName?: string | null;
  brandId?: string | null;
  approverEmail?: string | null;
  approverName?: string | null;
  content?: ContentResponseDto | null;
}

export interface CreateApprovalPayload {
  ContentId: string;
  ApproverId: string;
  Notes?: string;
}

export interface UpdateApprovalPayload {
  Status: ContentStatus;
  Notes?: string;
}

export type ContentAdType = 0 | 1 | 2;
export type ContentStatus =
  | "Draft"
  | "PendingApproval"
  | "Approved"
  | "Rejected"
  | "Published";

export interface CreateContentPayload {
  profileId: string;
  brandId: string;
  productId?: string;
  adType: ContentAdType;
  title?: string;
  textContent: string;
  imageUrl?: string;
  videoUrl?: string;
  styleDescription?: string;
  contextDescription?: string;
  representativeCharacter?: string;
  publishImmediately?: boolean;
  integrationId?: string;
}

export interface UpdateContentPayload {
  profileId: string;
  title?: string;
  textContent?: string;
  adType?: ContentAdType;
  productId?: string;
  imageUrl?: string;
  videoUrl?: string;
  styleDescription?: string;
  contextDescription?: string;
  representativeCharacter?: string;
  status?: ContentStatus;
}

export interface ContentCalendarResponseDto {
  id: string;
  contentId: string;
  contentTitle: string;
  brandId: string;
  brandName: string;
  scheduledDate: string;
  scheduledTime?: string | null;
  timezone: string;
  status: string;
  integrationIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ScheduleContentPayload {
  profileId: string;
  contentId: string;
  scheduledDate: string;
  scheduledTime: string;
  timezone: string;
  integrationIds: string[];
}

export interface UpdateSchedulePayload {
  profileId: string;
  scheduleId: string;
  scheduledDate: string;
  scheduledTime?: string | null;
}

export interface PostListItemDto {
  id: string;
  contentId: string;
  integrationId: string;
  externalPostId?: string | null;
  publishedAt: string;
  status: string;
  isDeleted: boolean;
  link?: string | null;
  contentTitle?: string | null;
  brandName?: string | null;
  integrationPlatform?: string | null;
  integrationAccountName?: string | null;
}

export interface SocialTargetDto {
  id: string;
  providerTargetId: string;
  name: string;
  type: string;
  category?: string | null;
  profilePictureUrl?: string | null;
  isActive: boolean;
}

export interface SocialAccountDto {
  id: string;
  profileId: string;
  provider: string;
  providerUserId: string;
  isActive: boolean;
  expiresAt?: string | null;
  createdAt: string;
  updatedAt: string;
  targets: SocialTargetDto[];
}

export interface SocialAccountWithTargetsDto {
  socialAccount: SocialAccountDto;
  targets: SocialTargetDto[];
}

export interface SocialIntegrationDto {
  id: string;
  socialAccountId: string;
  profileId: string;
  brandId: string;
  externalId: string;
  name: string;
  platform: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  socialAccountName?: string | null;
  brandName?: string | null;
  profileName?: string | null;
}

export interface AvailableTargetDto {
  providerTargetId: string;
  name: string;
  type: string;
  category?: string | null;
  profilePictureUrl?: string | null;
  isActive: boolean;
}

export interface AuthUrlResponse {
  authUrl: string;
  state: string;
}

export interface SocialCallbackResponse {
  socialAccount: SocialAccountDto;
  availableTargets: AvailableTargetDto[];
  message: string;
  isReAuth: boolean;
}

export interface LinkSocialTargetsPayload {
  profileId: string;
  provider: string;
  providerTargetIds: string[];
  brandId: string;
}

export interface AdCampaignResponse {
  id: string;
  profileId: string;
  brandId: string;
  brandName?: string | null;
  adAccountId: string;
  facebookCampaignId?: string | null;
  name: string;
  objective?: string | null;
  budget?: number | null;
  startDate?: string | null;
  endDate?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  totalImpressions: number;
  totalClicks: number;
  totalSpend: number;
  ctr: number;
  activeAds: number;
  pausedAds: number;
  metrics?: AdCampaignMetrics | null;
  adSets?: AdSetResponse[];
}

export interface AdCampaignMetrics {
  totalImpressions: number;
  totalClicks: number;
  totalSpend: number;
  ctr: number;
  activeAds: number;
  pausedAds: number;
}

export interface CreateAdCampaignPayload {
  profileId: string;
  brandId: string;
  adAccountId: string;
  name: string;
  objective: string;
  budget: number;
  startDate?: string;
  endDate?: string;
}

export interface AdSetResponse {
  id: string;
  campaignId: string;
  campaignName?: string | null;
  facebookAdSetId?: string | null;
  name: string;
  targeting?: string | null;
  dailyBudget?: number | null;
  startDate?: string | null;
  endDate?: string | null;
  status?: string | null;
  createdAt: string;
  metrics?: AdCampaignMetrics | null;
  ads: AdResponse[];
}

export interface CreateAdSetPayload {
  profileId: string;
  campaignId: string;
  name: string;
  targeting: string;
  dailyBudget: number;
  startDate?: string;
  endDate?: string;
}

export interface AdCreativePreview {
  title?: string | null;
  textContent: string;
  imageUrl?: string | null;
  videoUrl?: string | null;
  adType: string;
}

export interface AdCreativeResponse {
  id: string;
  name?: string | null;
  contentId?: string | null;
  adAccountId: string;
  creativeId?: string | null;
  callToAction?: string | null;
  facebookPostId?: string | null;
  createdAt: string;
  contentPreview?: AdCreativePreview | null;
}

export interface CreateAdCreativeFromContentPayload {
  profileId: string;
  contentId: string;
  adAccountId: string;
  callToAction: string;
  linkUrl: string;
  adName?: string;
}

export interface AdResponse {
  id: string;
  adSetId: string;
  creativeId: string;
  adId?: string | null;
  status?: string | null;
  name?: string | null;
  adSetName?: string | null;
  pageName?: string | null;
  createdAt: string;
  metrics?: AdMetrics | null;
}

export interface AdMetrics {
  impressions: number;
  clicks: number;
  spend: number;
  ctr: number;
  engagement: number;
  estimatedRevenue: number;
  lastUpdated: string;
}

export interface CreateAdPayload {
  profileId: string;
  adSetId: string;
  creativeId: string;
  status: "PAUSED" | "ACTIVE";
}

export interface AdPerformanceResponse {
  adId: string;
  adName: string;
  impressions: number;
  clicks: number;
  engagement: number;
  ctr: number;
  spend: number;
  estimatedRevenue: number;
  reportDate: string;
  rawData?: string | null;
}

export interface AdAccountDto {
  id: string;
  name: string;
  accountId: string;
  currency: string;
  timezone: string;
  status: string;
}

export interface DashboardActivityItem {
  id: string;
  title: string;
  channel: string;
  status: string;
  date: string;
  kind: "content" | "post" | "schedule";
}

export interface DashboardAnalyticsPoint {
  label: string;
  posts: number;
  interactions: number;
}

export interface DashboardOverview {
  stats: DashboardStatsResponse;
  subscription: SubscriptionResponseDto;
  brands: PagedResult<BrandResponseDto>;
  contents: PagedResult<ContentResponseDto>;
  posts: PagedResult<PostListItemDto>;
  schedules: ContentCalendarResponseDto[];
  socialConnections: SocialAccountWithTargetsDto[];
  campaigns: PagedResult<AdCampaignResponse>;
  unreadNotifications: number;
  activities: DashboardActivityItem[];
  analytics: DashboardAnalyticsPoint[];
  isUsingAnalyticsMock: boolean;
}
