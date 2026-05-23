"use client";

import { useState, type ReactNode } from "react";
import {
  AlertCircle,
  AtSign,
  BadgeCheck,
  BarChart3,
  Bell,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Crown,
  FileText,
  HelpCircle,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Megaphone,
  MoreVertical,
  Plus,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  Sparkles,
  Tags,
  Users,
  WalletCards,
} from "lucide-react";
import Link from "next/link";
import { useCurrentUser, useLogout } from "@/features/auth/hooks/use-auth";
import {
  useDashboardOverview,
  useProfiles,
} from "@/features/dashboard/hooks/use-dashboard";
import { cn } from "@/lib/utils";
import { useProfileStore } from "@/store/profile.store";
import type {
  DashboardActivityItem,
  DashboardAnalyticsPoint,
  DashboardOverview,
  ProfileResponseDto,
  SubscriptionResponseDto,
} from "@/types";

const navGroups = [
  {
    label: "Core",
    items: [
      { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
      { label: "Calendar", icon: CalendarDays, href: "/calendar" },
    ],
  },
  {
    label: "Content",
    items: [
      { label: "Content", icon: FileText, href: "/content" },
      { label: "Published Posts", icon: CheckCircle2, href: "/posts" },
      { label: "Brands", icon: Tags, href: "/brands" },
      { label: "Accounts", icon: AtSign, href: "/accounts" },
      { label: "Social Connect", icon: Share2, href: "/social-connect" },
    ],
  },
  {
    label: "Growth",
    items: [
      {
        label: "Ad Campaigns",
        icon: Megaphone,
        href: "/ad-campaigns",
        gate: "ads" as const,
      },
      {
        label: "Wallet",
        icon: WalletCards,
        href: "/wallet",
        gate: "paid" as const,
      },
    ],
  },
  {
    label: "Workspace",
    items: [
      {
        label: "Approval",
        icon: ShieldCheck,
        href: "/approval",
        gate: "teams" as const,
      },
      {
        label: "Teams",
        icon: Users,
        href: "/teams",
        gate: "teams" as const,
      },
      { label: "Subscription", icon: CreditCard, href: "/subscription" },
      { label: "Settings", icon: Settings, href: "/settings" },
    ],
  },
];

type Gate = "ads" | "paid" | "teams";

export default function DashboardPage() {
  const currentUser = useCurrentUser();
  const user = currentUser.data;
  const profiles = useProfiles(user?.id);
  const activeProfile = useProfileStore((state) => state.activeProfile);
  const activeProfileId = useProfileStore((state) => state.activeProfileId);
  const setActiveProfile = useProfileStore((state) => state.setActiveProfile);
  const overview = useDashboardOverview(activeProfileId);
  const logout = useLogout();
  const [upgradeGate, setUpgradeGate] = useState<Gate | null>(null);

  const plan = overview.data?.subscription;

  function handleProfileChange(profileId: string) {
    const nextProfile = profiles.data?.find((profile) => profile.id === profileId);
    setActiveProfile(nextProfile ?? null);
  }

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <DashboardSidebar
        subscription={plan}
        onLockedClick={(gate) => setUpgradeGate(gate)}
        onLogout={() => logout.mutate()}
        isLoggingOut={logout.isPending}
      />

      <section className="min-h-screen md:ml-64">
        <DashboardTopBar
          userName={user?.fullName ?? user?.email ?? "AISAM user"}
          profiles={profiles.data ?? []}
          activeProfile={activeProfile}
          activeProfileId={activeProfileId}
          unreadCount={overview.data?.unreadNotifications ?? 0}
          isProfileLoading={profiles.isLoading || currentUser.isLoading}
          onProfileChange={handleProfileChange}
        />

        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-5 pb-24 pt-6 sm:px-8 md:pb-8">
          {!profiles.isLoading && !profiles.data?.length ? (
            <EmptySetupState />
          ) : null}

          {profiles.isLoading || currentUser.isLoading ? (
            <LoadingState />
          ) : null}

          {activeProfile && overview.data ? (
            <DashboardCanvas
              overview={overview.data}
              profile={activeProfile}
              userName={user?.fullName ?? user?.email ?? "there"}
              onLockedClick={(gate) => setUpgradeGate(gate)}
            />
          ) : null}

          {overview.isLoading && activeProfile ? <LoadingState /> : null}

          {overview.isError ? (
            <div className="rounded-lg border border-[var(--color-error)] bg-[var(--color-error-container)] p-4 text-sm text-[var(--color-on-error-container)]">
              Dashboard data could not be loaded. The page will recover when the
              profile context is available.
            </div>
          ) : null}
        </div>
      </section>

      <MobileNav onLockedClick={(gate) => setUpgradeGate(gate)} subscription={plan} />
      <UpgradeModal gate={upgradeGate} onClose={() => setUpgradeGate(null)} />
    </main>
  );
}

function DashboardTopBar({
  userName,
  profiles,
  activeProfile,
  activeProfileId,
  unreadCount,
  isProfileLoading,
  onProfileChange,
}: {
  userName: string;
  profiles: ProfileResponseDto[];
  activeProfile: ProfileResponseDto | null;
  activeProfileId: string | null;
  unreadCount: number;
  isProfileLoading: boolean;
  onProfileChange: (profileId: string) => void;
}) {
  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-[var(--outline-variant)] bg-[rgba(246,250,244,0.92)] px-5 backdrop-blur-md sm:px-8">
      <div className="flex flex-1 items-center gap-4">
        <div className="relative hidden w-full max-w-md sm:block">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--outline)]" />
          <input
            type="search"
            placeholder="Search posts, brands, analytics..."
            className="h-10 w-full rounded-full border border-[var(--outline)] bg-white pl-10 pr-4 text-sm outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[rgba(0,106,67,0.12)]"
          />
        </div>
        <h1 className="text-xl font-bold text-[var(--color-primary)] sm:hidden">
          Dashboard
        </h1>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          className="relative grid size-10 place-items-center rounded-full text-[var(--color-primary)] transition hover:bg-[var(--surface-container-low)]"
          aria-label="Notifications"
        >
          <Bell className="size-5" />
          {unreadCount > 0 ? (
            <span className="absolute right-2 top-2 size-2 rounded-full bg-[var(--color-error)]" />
          ) : null}
        </button>

        <ProfileSwitcher
          profiles={profiles}
          activeProfile={activeProfile}
          activeProfileId={activeProfileId}
          isLoading={isProfileLoading}
          onProfileChange={onProfileChange}
        />

        <div className="hidden min-w-0 pl-2 lg:block">
          <p className="truncate text-sm font-bold">{userName}</p>
          <p className="truncate text-xs text-[var(--muted-foreground)]">
            {activeProfile?.name ?? "No profile selected"}
          </p>
        </div>
      </div>
    </header>
  );
}

function ProfileSwitcher({
  profiles,
  activeProfile,
  activeProfileId,
  isLoading,
  onProfileChange,
}: {
  profiles: ProfileResponseDto[];
  activeProfile: ProfileResponseDto | null;
  activeProfileId: string | null;
  isLoading: boolean;
  onProfileChange: (profileId: string) => void;
}) {
  return (
    <div className="flex items-center gap-2 rounded-full border border-[var(--outline-variant)] bg-white px-2 py-1">
      <div className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-[var(--surface-container-low)] text-xs font-bold text-[var(--color-primary)]">
        {activeProfile?.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={activeProfile.avatarUrl}
            alt=""
            className="size-full object-cover"
          />
        ) : (
          initials(activeProfile?.name ?? "AI")
        )}
      </div>
      <select
        disabled={isLoading || profiles.length === 0}
        value={activeProfileId ?? ""}
        onChange={(event) => onProfileChange(event.target.value)}
        className="h-8 max-w-[150px] border-0 bg-transparent text-sm font-semibold outline-none disabled:opacity-60 sm:max-w-[220px]"
      >
        {profiles.length === 0 ? <option>No profile</option> : null}
        {profiles.map((profile) => (
          <option key={profile.id} value={profile.id}>
            {profile.name}
          </option>
        ))}
      </select>
    </div>
  );
}

function DashboardSidebar({
  subscription,
  onLockedClick,
  onLogout,
  isLoggingOut,
}: {
  subscription?: SubscriptionResponseDto;
  onLockedClick: (gate: Gate) => void;
  onLogout: () => void;
  isLoggingOut: boolean;
}) {
  const planLabel = getPlanLabel(subscription);

  return (
    <aside className="fixed left-0 top-0 z-50 hidden h-screen w-64 flex-col gap-2 bg-[var(--surface-container)] p-4 md:flex">
      <div className="mb-6 flex items-center gap-3 px-2">
        <div className="grid size-10 place-items-center rounded-lg bg-[var(--color-primary)] text-white">
          <Sparkles className="size-5" />
        </div>
        <div>
          <p className="text-2xl font-bold text-[var(--color-primary)]">AISAM</p>
          <p className="text-xs font-semibold text-[var(--muted-foreground)]">
            {planLabel} plan
          </p>
        </div>
      </div>

      <button
        type="button"
        className="mb-4 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 text-sm font-bold text-white transition hover:bg-[var(--color-primary-container)]"
      >
        <Plus className="size-4" />
        Create Post
      </button>

      <nav className="min-h-0 flex-1 overflow-y-auto pr-1">
        <div className="space-y-6">
          {navGroups.map((group) => (
            <div key={group.label}>
              <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--outline)]">
                {group.label}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => (
                  <SidebarItem
                    key={item.label}
                    item={item}
                    subscription={subscription}
                    onLockedClick={onLockedClick}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </nav>

      <div className="mt-auto border-t border-[var(--outline-variant)] pt-3">
        <button
          type="button"
          className="flex h-10 w-full items-center gap-3 rounded-lg px-4 text-sm font-semibold text-[var(--muted-foreground)] transition hover:bg-[var(--surface-container-high)] hover:text-[var(--color-primary)]"
        >
          <HelpCircle className="size-4" />
          Help Center
        </button>
        <button
          type="button"
          onClick={onLogout}
          disabled={isLoggingOut}
          className="flex h-10 w-full items-center gap-3 rounded-lg px-4 text-sm font-semibold text-[var(--muted-foreground)] transition hover:bg-[var(--surface-container-high)] hover:text-[var(--color-error)] disabled:opacity-60"
        >
          <LogOut className="size-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}

function SidebarItem({
  item,
  subscription,
  onLockedClick,
}: {
  item: {
    label: string;
    icon: typeof LayoutDashboard;
    href: string;
    gate?: Gate;
  };
  subscription?: SubscriptionResponseDto;
  onLockedClick: (gate: Gate) => void;
}) {
  const locked = item.gate ? !hasFeature(subscription, item.gate) : false;
  const Icon = item.icon;
  const content = (
    <>
      <Icon className="size-4" />
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      {locked ? <Lock className="size-3.5 text-[var(--outline)]" /> : null}
    </>
  );

  if (locked && item.gate) {
    return (
      <button
        type="button"
        onClick={() => onLockedClick(item.gate as Gate)}
        className="flex h-10 w-full items-center gap-3 rounded-lg px-4 text-left text-sm font-semibold text-[var(--muted-foreground)] transition hover:bg-[var(--surface-container-high)]"
      >
        {content}
      </button>
    );
  }

  return (
    <Link
      href={item.href}
      className={cn(
        "flex h-10 items-center gap-3 rounded-lg px-4 text-sm font-semibold transition",
        item.href === "/dashboard"
          ? "bg-[var(--color-secondary-container)] text-[var(--color-primary)]"
          : "text-[var(--muted-foreground)] hover:bg-[var(--surface-container-high)] hover:text-[var(--color-primary)]",
      )}
    >
      {content}
    </Link>
  );
}

function DashboardCanvas({
  overview,
  profile,
  userName,
  onLockedClick,
}: {
  overview: DashboardOverview;
  profile: ProfileResponseDto;
  userName: string;
  onLockedClick: (gate: Gate) => void;
}) {
  return (
    <>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-bold text-[var(--color-secondary)]">
            {profile.name}
          </p>
          <h2 className="mt-1 text-3xl font-bold leading-tight">
            Welcome back, {firstName(userName)}
          </h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
            Here is what is happening across your brands, content, and connected
            channels today.
          </p>
        </div>
        <PlanSummary subscription={overview.subscription} />
      </div>

      <StatsGrid overview={overview} />

      <div className="grid gap-6 lg:grid-cols-3">
        <EngagementPreview
          data={overview.analytics}
          isMock={overview.isUsingAnalyticsMock}
        />
        <CampaignPanel
          overview={overview}
          onLockedClick={() => onLockedClick("ads")}
        />
      </div>

      <SocialConnections overview={overview} />

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
        <RecentActivity activities={overview.activities} />
        <QuotaPanel subscription={overview.subscription} overview={overview} />
      </div>
    </>
  );
}

function PlanSummary({ subscription }: { subscription: SubscriptionResponseDto }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-[var(--outline-variant)] bg-white px-4 py-3 shadow-sm">
      <div className="grid size-11 place-items-center rounded-lg bg-[var(--color-primary)] text-white">
        <Crown className="size-5" />
      </div>
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--outline)]">
          Active plan
        </p>
        <p className="text-lg font-bold text-[var(--color-primary)]">
          {getPlanLabel(subscription)}
        </p>
      </div>
    </div>
  );
}

function StatsGrid({ overview }: { overview: DashboardOverview }) {
  const cards = [
    {
      label: "Brands",
      value: overview.stats.brandsCount,
      helper: overview.stats.brandsCount === 0 ? "No data recorded yet" : "Active workspace brands",
      icon: Tags,
    },
    {
      label: "Total Content",
      value: overview.stats.totalContents,
      helper: overview.stats.totalContents === 0 ? "Awaiting statistics" : "Drafts and published items",
      icon: FileText,
    },
    {
      label: "Scheduled",
      value: overview.stats.scheduledPostsCount,
      helper: overview.stats.scheduledPostsCount === 0 ? "No scheduled posts yet" : "Upcoming calendar items",
      icon: CalendarDays,
    },
    {
      label: "Pending Approval",
      value: overview.stats.pendingApprovalsCount,
      helper: overview.stats.pendingApprovalsCount === 0 ? "No pending review" : "Needs team action",
      icon: ShieldCheck,
      featured: true,
    },
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <article
            key={card.label}
            className={cn(
              "rounded-xl border p-5 shadow-sm",
              card.featured
                ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                : "border-[var(--outline-variant)] bg-[var(--surface-container-low)]",
            )}
          >
            <div className="mb-4 flex items-start justify-between">
              <span
                className={cn(
                  "grid size-11 place-items-center rounded-lg",
                  card.featured
                    ? "bg-white/15 text-white"
                    : "bg-white text-[var(--color-primary)]",
                )}
              >
                <Icon className="size-5" />
              </span>
              <span
                className={cn(
                  "rounded-full px-2 py-1 text-xs font-bold",
                  card.featured
                    ? "bg-white/15 text-white"
                    : "bg-[var(--color-secondary-container)] text-[var(--color-primary)]",
                )}
              >
                Live
              </span>
            </div>
            <p className="text-3xl font-bold">{card.value}</p>
            <h3 className="mt-2 text-sm font-bold">{card.label}</h3>
            <p
              className={cn(
                "mt-1 text-xs leading-5",
                card.featured ? "text-white/78" : "text-[var(--muted-foreground)]",
              )}
            >
              {card.helper}
            </p>
          </article>
        );
      })}
    </section>
  );
}

function EngagementPreview({
  data,
  isMock,
}: {
  data: DashboardAnalyticsPoint[];
  isMock: boolean;
}) {
  const maxValue = Math.max(...data.map((item) => item.interactions), 1);

  return (
    <section className="rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-container-low)] p-6 shadow-sm lg:col-span-2">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-2xl font-bold">Engagement Overview</h3>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Post volume vs. interactions
          </p>
        </div>
        {isMock ? (
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--outline-variant)] bg-white px-3 py-1 text-xs font-bold text-[var(--color-secondary)]">
            <BarChart3 className="size-3.5" />
            Preview data
          </span>
        ) : null}
      </div>
      <div className="flex h-64 items-end justify-between gap-3">
        {data.map((item) => {
          const height = Math.max((item.interactions / maxValue) * 100, 12);

          return (
            <div key={item.label} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex h-52 w-full items-end">
                <div
                  className="w-full rounded-t-lg bg-[var(--color-secondary-container)] transition hover:bg-[var(--color-primary)]"
                  style={{ height: `${height}%` }}
                  title={`${item.interactions} interactions`}
                />
              </div>
              <span className="text-xs font-semibold text-[var(--muted-foreground)]">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function CampaignPanel({
  overview,
  onLockedClick,
}: {
  overview: DashboardOverview;
  onLockedClick: () => void;
}) {
  const locked = !hasFeature(overview.subscription, "ads");

  return (
    <section className="rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-container-low)] p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-2xl font-bold">Active Campaigns</h3>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Ads and spend snapshot
          </p>
        </div>
        {locked ? <Lock className="size-5 text-[var(--outline)]" /> : null}
      </div>

      <div className="mt-6 space-y-3">
        {locked ? (
          <LockedPreview
            title="Campaign tools are locked"
            description="Upgrade to unlock campaign creation and spend insights."
          />
        ) : overview.campaigns.data.length ? (
          overview.campaigns.data.map((campaign) => (
            <div
              key={campaign.id}
              className="flex items-center gap-4 rounded-lg bg-white p-4"
            >
              <span className="grid size-12 place-items-center rounded-lg bg-[var(--color-secondary-container)] text-[var(--color-primary)]">
                <Megaphone className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{campaign.name}</p>
                <p className="text-xs text-[var(--muted-foreground)]">
                  {campaign.activeAds} active ads
                </p>
              </div>
              <span className="text-sm font-bold text-[var(--color-primary)]">
                {formatMoney(campaign.totalSpend)}
              </span>
            </div>
          ))
        ) : (
          <EmptyInline message="No campaign data recorded yet." />
        )}
      </div>

      <button
        type="button"
        onClick={locked ? onLockedClick : undefined}
        className="mt-6 h-11 w-full rounded-lg border border-[var(--color-primary)] text-sm font-bold text-[var(--color-primary)] transition hover:bg-[var(--color-secondary-container)]"
      >
        {locked ? "Upgrade to view campaigns" : "View all campaigns"}
      </button>
    </section>
  );
}

function SocialConnections({ overview }: { overview: DashboardOverview }) {
  const connections = overview.socialConnections;

  return (
    <section className="rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-container-low)] p-6 shadow-sm">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-2xl font-bold">Social Connections</h3>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Connected accounts and linked targets
          </p>
        </div>
        <button className="h-10 rounded-lg border border-[var(--color-primary)] px-4 text-sm font-bold text-[var(--color-primary)] transition hover:bg-[var(--color-secondary-container)]">
          Manage Connections
        </button>
      </div>

      {connections.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {connections.map(({ socialAccount, targets }) => (
            <article
              key={socialAccount.id}
              className="rounded-lg border border-[var(--outline-variant)] bg-white p-4"
            >
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-[var(--color-secondary-container)] text-[var(--color-primary)]">
                  <Share2 className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-bold">
                      {titleCase(socialAccount.provider)}
                    </p>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-primary)]">
                      <BadgeCheck className="size-3.5" />
                      {socialAccount.isActive ? "Connected" : "Inactive"}
                    </span>
                  </div>
                  <p className="truncate text-xs text-[var(--muted-foreground)]">
                    {targets[0]?.name ?? socialAccount.providerUserId}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyInline message="No social accounts connected yet." />
      )}
    </section>
  );
}

function RecentActivity({ activities }: { activities: DashboardActivityItem[] }) {
  return (
    <section className="overflow-hidden rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-container-low)] shadow-sm">
      <div className="flex items-center justify-between border-b border-[var(--outline-variant)] p-6">
        <h3 className="text-2xl font-bold">Recent Activity</h3>
        <button className="text-sm font-bold text-[var(--color-primary)]">
          See History
        </button>
      </div>

      {activities.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left">
            <thead>
              <tr className="bg-[var(--surface-container-high)]/50">
                <TableHead>Content Detail</TableHead>
                <TableHead>Channel</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead align="right">Action</TableHead>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--outline-variant)]">
              {activities.map((activity) => (
                <tr
                  key={`${activity.kind}-${activity.id}`}
                  className="transition hover:bg-[var(--surface-container-high)]/35"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <span className="grid size-10 place-items-center rounded bg-[var(--surface-container-highest)] text-[var(--color-primary)]">
                        <FileText className="size-4" />
                      </span>
                      <span className="max-w-[320px] truncate text-sm font-semibold">
                        {activity.title}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm">{activity.channel}</td>
                  <td className="px-6 py-4">
                    <StatusBadge status={activity.status} />
                  </td>
                  <td className="px-6 py-4 text-sm">{formatDate(activity.date)}</td>
                  <td className="px-6 py-4 text-right">
                    <button className="grid size-9 place-items-center rounded-full hover:bg-[var(--surface-container-high)]">
                      <MoreVertical className="size-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="p-6">
          <EmptyInline message="No data recorded yet. Create content or connect a social account to start tracking activity." />
        </div>
      )}
    </section>
  );
}

function QuotaPanel({
  subscription,
  overview,
}: {
  subscription: SubscriptionResponseDto;
  overview: DashboardOverview;
}) {
  const quotaRows = [
    {
      label: "Posts this month",
      used: Math.min(overview.stats.totalContents, positiveQuota(subscription.quotaPostsPerMonth)),
      total: subscription.quotaPostsPerMonth,
    },
    {
      label: "AI content per day",
      used: 0,
      total: subscription.quotaAIContentPerDay,
    },
    {
      label: "AI images per day",
      used: 0,
      total: subscription.quotaAIImagesPerDay,
    },
    {
      label: "Accounts",
      used: overview.socialConnections.length,
      total: subscription.quotaAccounts,
    },
  ];

  return (
    <section className="rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-container-low)] p-6 shadow-sm">
      <h3 className="text-2xl font-bold">Usage Quotas</h3>
      <p className="mt-1 text-sm text-[var(--muted-foreground)]">
        Usage tracking will switch to backend counters when available.
      </p>
      <div className="mt-6 space-y-5">
        {quotaRows.map((row) => (
          <QuotaRow key={row.label} {...row} />
        ))}
      </div>
    </section>
  );
}

function QuotaRow({
  label,
  used,
  total,
}: {
  label: string;
  used: number;
  total: number;
}) {
  const unlimited = total < 0;
  const percent = unlimited || total === 0 ? 0 : Math.min((used / total) * 100, 100);

  return (
    <div>
      <div className="mb-2 flex justify-between gap-4 text-sm">
        <span className="font-semibold">{label}</span>
        <span className="text-[var(--muted-foreground)]">
          {unlimited ? "Unlimited" : `${used}/${total}`}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white">
        <div
          className="h-full rounded-full bg-[var(--color-primary)]"
          style={{ width: unlimited ? "100%" : `${percent}%` }}
        />
      </div>
    </div>
  );
}

function MobileNav({
  subscription,
  onLockedClick,
}: {
  subscription?: SubscriptionResponseDto;
  onLockedClick: (gate: Gate) => void;
}) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex h-16 items-center justify-around border-t border-[var(--outline-variant)] bg-[var(--background)] md:hidden">
      <Link href="/dashboard" className="flex flex-col items-center gap-1 text-[var(--color-primary)]">
        <LayoutDashboard className="size-5" />
        <span className="text-[10px] font-bold">Dashboard</span>
      </Link>
      <Link href="/calendar" className="flex flex-col items-center gap-1 text-[var(--muted-foreground)]">
        <CalendarDays className="size-5" />
        <span className="text-[10px]">Calendar</span>
      </Link>
      <button className="-mt-8 grid size-14 place-items-center rounded-full bg-[var(--color-primary)] text-white shadow-lg">
        <Plus className="size-6" />
      </button>
      <button
        onClick={() => {
          if (!hasFeature(subscription, "ads")) onLockedClick("ads");
        }}
        className="flex flex-col items-center gap-1 text-[var(--muted-foreground)]"
      >
        <BarChart3 className="size-5" />
        <span className="text-[10px]">Growth</span>
      </button>
      <Link href="/settings" className="flex flex-col items-center gap-1 text-[var(--muted-foreground)]">
        <Settings className="size-5" />
        <span className="text-[10px]">Settings</span>
      </Link>
    </nav>
  );
}

function UpgradeModal({
  gate,
  onClose,
}: {
  gate: Gate | null;
  onClose: () => void;
}) {
  if (!gate) {
    return null;
  }

  const copy = {
    teams: {
      title: "Team workspace is locked",
      description: "Upgrade to Pro or Ultra to collaborate with teams, approval flows, and shared brand access.",
    },
    paid: {
      title: "Paid plan required",
      description: "Upgrade your subscription to manage billing features and unlock paid workspace capabilities.",
    },
    ads: {
      title: "Growth tools are locked",
      description: "Upgrade to Ultra to preview campaign workflows, ads performance, and spend controls.",
    },
  }[gate];

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-black/35 px-5">
      <section className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <div className="grid size-12 place-items-center rounded-lg bg-[var(--color-secondary-container)] text-[var(--color-primary)]">
          <Lock className="size-6" />
        </div>
        <h2 className="mt-5 text-2xl font-bold">{copy.title}</h2>
        <p className="mt-3 text-sm leading-6 text-[var(--muted-foreground)]">
          {copy.description}
        </p>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-full border border-[var(--outline)] px-5 text-sm font-bold text-[var(--color-primary)]"
          >
            Not now
          </button>
          <Link
            href="/setup/subscription"
            onClick={onClose}
            className="inline-flex h-11 items-center justify-center rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white"
          >
            View plans
          </Link>
        </div>
      </section>
    </div>
  );
}

function EmptySetupState() {
  return (
    <section className="rounded-xl border border-[var(--outline-variant)] bg-white p-8 text-center shadow-sm">
      <AlertCircle className="mx-auto size-12 text-[var(--color-primary)]" />
      <h2 className="mt-4 text-2xl font-bold">Create your first profile</h2>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[var(--muted-foreground)]">
        The dashboard needs an active profile before it can load subscription,
        quota, and workspace metrics.
      </p>
      <Link
        href="/setup/onboarding"
        className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white"
      >
        Start setup
      </Link>
    </section>
  );
}

function LoadingState() {
  return (
    <section className="rounded-xl border border-[var(--outline-variant)] bg-white p-8 text-center shadow-sm">
      <Loader2 className="mx-auto size-10 animate-spin text-[var(--color-primary)]" />
      <p className="mt-4 text-sm font-semibold text-[var(--muted-foreground)]">
        Loading dashboard context...
      </p>
    </section>
  );
}

function EmptyInline({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-dashed border-[var(--outline-variant)] bg-white p-5 text-sm text-[var(--muted-foreground)]">
      {message}
    </div>
  );
}

function LockedPreview({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-lg border border-dashed border-[var(--outline-variant)] bg-white p-5">
      <p className="text-sm font-bold">{title}</p>
      <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
        {description}
      </p>
    </div>
  );
}

function TableHead({
  children,
  align = "left",
}: {
  children: ReactNode;
  align?: "left" | "right";
}) {
  return (
    <th
      className={cn(
        "px-6 py-4 text-xs font-bold uppercase tracking-[0.08em] text-[var(--muted-foreground)]",
        align === "right" && "text-right",
      )}
    >
      {children}
    </th>
  );
}

function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  const positive = ["published", "posted", "success", "approved"].some((item) =>
    normalized.includes(item),
  );
  const negative = ["cancel", "failed", "rejected"].some((item) =>
    normalized.includes(item),
  );

  return (
    <span
      className={cn(
        "inline-flex rounded-full px-3 py-1 text-xs font-bold",
        positive && "bg-[var(--color-primary)] text-white",
        negative &&
          "bg-[var(--color-error-container)] text-[var(--color-on-error-container)]",
        !positive &&
          !negative &&
          "bg-[var(--color-secondary-container)] text-[var(--color-on-secondary-container)]",
      )}
    >
      {status}
    </span>
  );
}

function hasFeature(subscription: SubscriptionResponseDto | undefined, gate: Gate) {
  const planValue = normalizePlan(subscription?.plan);

  if (gate === "paid") {
    return planValue > 0;
  }

  if (gate === "teams") {
    return planValue > 0;
  }

  if (gate === "ads") {
    return planValue > 0;
  }

  return true;
}

function normalizePlan(plan: SubscriptionResponseDto["plan"] | undefined): number {
  if (typeof plan === "number") {
    return plan;
  }

  if (!plan) {
    return 0;
  }

  const normalized = plan.toLowerCase();
  if (normalized === "premium") return 2;
  if (normalized === "plus" || normalized === "plustrial") return 1;
  return 0;
}

function getPlanLabel(subscription?: SubscriptionResponseDto): string {
  const plan = normalizePlan(subscription?.plan);
  if (plan >= 2) return "Ultra";
  if (plan === 1) return "Pro";
  return "Free";
}

function positiveQuota(value: number) {
  return value < 0 ? Number.MAX_SAFE_INTEGER : value;
}

function initials(value: string) {
  return value
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function firstName(value: string) {
  return value.split(" ").filter(Boolean)[0] ?? value;
}

function titleCase(value: string) {
  return value ? value.charAt(0).toUpperCase() + value.slice(1).toLowerCase() : value;
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Awaiting date";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(date);
}

function formatMoney(value: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value);
}
