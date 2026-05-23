"use client";

import { useMemo } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Loader2,
  RefreshCw,
  Search,
  Share2,
} from "lucide-react";
import Link from "next/link";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { useProfiles } from "@/features/dashboard/hooks/use-dashboard";
import {
  useSocialConnections,
  useStartSocialOAuth,
} from "@/features/social/hooks/use-social";
import { getApiErrorMessage } from "@/lib/api/error";
import { useProfileStore } from "@/store/profile.store";
import type { SocialAccountWithTargetsDto, SocialTargetDto } from "@/types";

const oauthStorageKey = "aisam_social_oauth";

export default function SocialConnectPage() {
  const currentUser = useCurrentUser();
  const profiles = useProfiles(currentUser.data?.id);
  const activeProfileId = useProfileStore((state) => state.activeProfileId);
  const setActiveProfile = useProfileStore((state) => state.setActiveProfile);
  const connections = useSocialConnections(activeProfileId);
  const startOAuth = useStartSocialOAuth();
  const facebookConnection = useMemo(
    () =>
      connections.data?.find(
        (item) => item.socialAccount.provider.toLowerCase() === "facebook",
      ),
    [connections.data],
  );

  function handleConnect() {
    if (!activeProfileId) return;

    const state = crypto.randomUUID();
    sessionStorage.setItem(
      oauthStorageKey,
      JSON.stringify({
        provider: "facebook",
        state,
        profileId: activeProfileId,
        returnTo: "/social-connect",
        createdAt: Date.now(),
      }),
    );

    startOAuth.mutate(
      { provider: "facebook", profileId: activeProfileId, state },
      {
        onSuccess: (response) => {
          window.location.href = response.authUrl;
        },
      },
    );
  }

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <header className="sticky top-0 z-40 border-b border-[var(--outline-variant)] bg-[rgba(246,250,244,0.92)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-sm font-bold text-[var(--color-primary)]"
          >
            <ArrowLeft className="size-4" />
            Dashboard
          </Link>
          <div className="flex items-center gap-3">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--outline)]" />
              <input
                disabled
                placeholder="Search platforms..."
                className="h-10 w-64 rounded-full border border-[var(--outline-variant)] bg-white pl-10 pr-4 text-sm outline-none"
              />
            </div>
            <select
              value={activeProfileId ?? ""}
              onChange={(event) => {
                const nextProfile = profiles.data?.find(
                  (profile) => profile.id === event.target.value,
                );
                setActiveProfile(nextProfile ?? null);
              }}
              className="h-10 max-w-[220px] rounded-full border border-[var(--outline-variant)] bg-white px-4 text-sm font-semibold outline-none"
            >
              {profiles.data?.map((profile) => (
                <option key={profile.id} value={profile.id}>
                  {profile.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
        <div className="mb-10">
          <p className="text-sm font-bold text-[var(--color-secondary)]">
            Social Connect
          </p>
          <h1 className="mt-2 text-3xl font-bold text-[var(--color-primary)]">
            Expand your network
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted-foreground)]">
            Connect Facebook pages to brand workspaces for publishing,
            scheduling, analytics, and ad workflows.
          </p>
        </div>

        {startOAuth.isError ? (
          <div className="mb-5 rounded-lg border border-[var(--color-error)] bg-[var(--color-error-container)] px-4 py-3 text-sm text-[var(--color-on-error-container)]">
            {getApiErrorMessage(startOAuth.error)}
          </div>
        ) : null}

        {connections.isLoading || profiles.isLoading ? (
          <LoadingBlock />
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            <FacebookCard
              connection={facebookConnection}
              isConnecting={startOAuth.isPending}
              onConnect={handleConnect}
              disabled={!activeProfileId}
            />
          </div>
        )}
      </section>
    </main>
  );
}

function FacebookCard({
  connection,
  isConnecting,
  disabled,
  onConnect,
}: {
  connection?: SocialAccountWithTargetsDto;
  isConnecting: boolean;
  disabled: boolean;
  onConnect: () => void;
}) {
  const targets = connection?.targets ?? [];
  const isExpired = isTokenExpired(connection?.socialAccount.expiresAt);

  return (
    <article className="overflow-hidden rounded-2xl border border-[var(--outline-variant)] bg-white p-6 shadow-sm transition hover:border-[var(--color-primary)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="grid size-14 place-items-center rounded-2xl bg-[#1877F2] text-3xl font-black text-white shadow-lg shadow-[#1877F2]/20">
            f
          </div>
          <h2 className="mt-6 text-2xl font-bold">Facebook</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
            Link Facebook pages for content publishing and campaign workflows.
          </p>
        </div>
        {connection ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-secondary-container)] px-3 py-1 text-xs font-bold text-[var(--color-primary)]">
            <CheckCircle2 className="size-4" />
            Connected
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-container-low)] px-3 py-1 text-xs font-bold text-[var(--muted-foreground)]">
            <AlertCircle className="size-4" />
            Not connected
          </span>
        )}
      </div>

      {connection ? (
        <div className="mt-6 border-t border-[var(--outline-variant)] pt-5">
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs font-semibold text-[var(--muted-foreground)]">
              {targets.length} linked page{targets.length === 1 ? "" : "s"}
            </p>
            <button
              type="button"
              onClick={onConnect}
              disabled={isConnecting || disabled}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-[var(--outline-variant)] px-4 text-sm font-bold text-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isConnecting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <RefreshCw className="size-4" />
              )}
              {isExpired ? "Reconnect" : "Manage"}
            </button>
          </div>
          {isExpired ? (
            <p className="mt-3 rounded-lg bg-[var(--color-error-container)] px-3 py-2 text-xs font-semibold text-[var(--color-on-error-container)]">
              Facebook token may be expired. Reconnect this account before
              publishing.
            </p>
          ) : null}
          <div className="mt-4 space-y-3">
            {targets.length ? (
              targets.map((target) => <TargetRow key={target.id} target={target} />)
            ) : (
              <p className="rounded-lg border border-dashed border-[var(--outline-variant)] p-4 text-sm text-[var(--muted-foreground)]">
                Account connected. Use Manage to select pages and map them to a
                brand workspace.
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-8 flex justify-end border-t border-[var(--outline-variant)] pt-5">
          <button
            type="button"
            onClick={onConnect}
            disabled={isConnecting || disabled}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-6 text-sm font-bold text-white shadow-lg shadow-[rgba(0,106,67,0.14)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isConnecting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Connecting...
              </>
            ) : (
              <>
                <ExternalLink className="size-4" />
                Connect
              </>
            )}
          </button>
        </div>
      )}
    </article>
  );
}

function TargetRow({ target }: { target: SocialTargetDto }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-[var(--outline-variant)] bg-[var(--surface-container-low)] p-3">
      <div className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-white text-[var(--color-primary)]">
        {target.profilePictureUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={target.profilePictureUrl} alt="" className="size-full object-cover" />
        ) : (
          <Share2 className="size-5" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold">{target.name || "Facebook Page"}</p>
        <p className="truncate text-xs text-[var(--muted-foreground)]">
          {target.category || target.type || target.providerTargetId}
        </p>
      </div>
      <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-[var(--color-primary)]">
        Active
      </span>
    </div>
  );
}

function LoadingBlock() {
  return (
    <div className="rounded-xl border border-[var(--outline-variant)] bg-white p-8 text-center">
      <Loader2 className="mx-auto size-8 animate-spin text-[var(--color-primary)]" />
      <p className="mt-3 text-sm font-semibold text-[var(--muted-foreground)]">
        Loading social connections...
      </p>
    </div>
  );
}

function isTokenExpired(value?: string | null) {
  if (!value) return false;
  return new Date(value).getTime() <= Date.now() + 1000 * 60 * 5;
}
