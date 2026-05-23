"use client";

import { FormEvent, Suspense, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Share2,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useBrands } from "@/features/brand/hooks/use-brand";
import {
  useCompleteSocialOAuth,
  useLinkSocialTargets,
} from "@/features/social/hooks/use-social";
import { getApiErrorMessage } from "@/lib/api/error";
import type { AvailableTargetDto } from "@/types";

const oauthStorageKey = "aisam_social_oauth";

interface CachedOAuthState {
  provider: string;
  state: string;
  profileId: string;
  returnTo: string;
  createdAt: number;
}

export default function FacebookCallbackPage() {
  return (
    <Suspense fallback={<CallbackShell><LoadingBlock message="Preparing Facebook callback..." /></CallbackShell>}>
      <FacebookCallbackContent />
    </Suspense>
  );
}

function FacebookCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const code = searchParams.get("code");
  const returnedState = searchParams.get("state");
  const oauthError = searchParams.get("error");
  const [validationTime] = useState(() => Date.now());
  const [selectedTargetIds, setSelectedTargetIds] = useState<string[]>([]);
  const [selectedBrandId, setSelectedBrandId] = useState("");
  const completeOAuth = useCompleteSocialOAuth();
  const linkTargets = useLinkSocialTargets();
  const cachedState = useMemo(() => readCachedOAuthState(), []);
  const brands = useBrands(cachedState?.profileId);
  const availableTargets = completeOAuth.data?.availableTargets ?? [];
  const targetBrandId = selectedBrandId || brands.data?.data[0]?.id || "";
  const validationError = useMemo(() => {
    if (oauthError) {
      return `Facebook authorization failed: ${oauthError}`;
    }

    if (!code || !returnedState || !cachedState) {
      return "Missing OAuth callback context. Please reconnect Facebook.";
    }

    if (
      cachedState.provider !== "facebook" ||
      cachedState.state !== returnedState ||
      validationTime - cachedState.createdAt > 1000 * 60 * 15
    ) {
      return "OAuth state mismatch. Please reconnect Facebook.";
    }

    return null;
  }, [cachedState, code, oauthError, returnedState, validationTime]);

  useEffect(() => {
    if (validationError || !code || !returnedState || !cachedState || !completeOAuth.isIdle) {
      return;
    }

    completeOAuth.mutate({
      provider: "facebook",
      profileId: cachedState.profileId,
      code,
      state: returnedState,
    });
  }, [cachedState, code, completeOAuth, returnedState, validationError]);

  function handleToggleTarget(targetId: string) {
    setSelectedTargetIds((value) =>
      value.includes(targetId)
        ? value.filter((item) => item !== targetId)
        : [...value, targetId],
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!cachedState || !completeOAuth.data || !targetBrandId) {
      return;
    }

    linkTargets.mutate(
      {
        socialAccountId: completeOAuth.data.socialAccount.id,
        payload: {
          profileId: cachedState.profileId,
          provider: "facebook",
          providerTargetIds: selectedTargetIds,
          brandId: targetBrandId,
        },
      },
      {
        onSuccess: () => {
          sessionStorage.removeItem(oauthStorageKey);
          router.push("/social-connect");
        },
      },
    );
  }

  return (
    <CallbackShell>
        <div className="mb-8">
          <p className="text-sm font-bold text-[var(--color-secondary)]">
            Target linking
          </p>
          <h1 className="mt-2 text-3xl font-bold text-[var(--color-primary)]">
            Select pages and map a brand
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted-foreground)]">
            Choose Facebook pages returned by OAuth, then attach them to a
            brand workspace.
          </p>
        </div>

        {validationError ? (
          <ErrorBlock message={validationError} />
        ) : completeOAuth.isPending ? (
          <LoadingBlock message="Completing Facebook authorization..." />
        ) : completeOAuth.isError ? (
          <ErrorBlock message={getApiErrorMessage(completeOAuth.error)} />
        ) : completeOAuth.data ? (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[var(--outline-variant)] bg-white p-6 shadow-sm"
          >
            <div className="mb-6 rounded-lg bg-[var(--color-secondary-container)] px-4 py-3 text-sm font-semibold text-[var(--color-primary)]">
              {completeOAuth.data.message || "Facebook account connected."}
            </div>

            <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
              <section>
                <h2 className="text-lg font-bold">Available Facebook pages</h2>
                <div className="mt-4 space-y-3">
                  {availableTargets.length ? (
                    availableTargets.map((target) => (
                      <TargetOption
                        key={target.providerTargetId}
                        target={target}
                        checked={selectedTargetIds.includes(target.providerTargetId)}
                        onToggle={() => handleToggleTarget(target.providerTargetId)}
                      />
                    ))
                  ) : (
                    <div className="rounded-lg border border-dashed border-[var(--outline-variant)] p-5 text-sm text-[var(--muted-foreground)]">
                      No Facebook pages were returned for this account.
                    </div>
                  )}
                </div>
              </section>

              <aside>
                <h2 className="text-lg font-bold">Brand workspace</h2>
                <select
                  value={targetBrandId}
                  onChange={(event) => setSelectedBrandId(event.target.value)}
                  className="mt-4 h-11 w-full rounded-lg border border-[var(--outline)] bg-white px-3 text-sm font-semibold outline-none"
                >
                  {brands.data?.data.map((brand) => (
                    <option key={brand.id} value={brand.id}>
                      {brand.name}
                    </option>
                  ))}
                </select>
                {!brands.data?.data.length && !brands.isLoading ? (
                  <p className="mt-3 text-sm text-[var(--muted-foreground)]">
                    Create a brand before linking Facebook pages.
                  </p>
                ) : null}
                {linkTargets.isError ? (
                  <p className="mt-4 text-sm font-semibold text-[var(--color-error)]">
                    {getApiErrorMessage(linkTargets.error)}
                  </p>
                ) : null}
                <button
                  type="submit"
                  disabled={
                    linkTargets.isPending ||
                    !selectedTargetIds.length ||
                    !targetBrandId
                  }
                  className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {linkTargets.isPending ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Linking...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="size-4" />
                      Link selected pages
                    </>
                  )}
                </button>
              </aside>
            </div>
          </form>
        ) : (
          <LoadingBlock message="Preparing Facebook callback..." />
        )}
    </CallbackShell>
  );
}

function CallbackShell({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <header className="border-b border-[var(--outline-variant)] bg-[rgba(246,250,244,0.92)]">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5 sm:px-8">
          <Link
            href="/social-connect"
            className="inline-flex items-center gap-2 text-sm font-bold text-[var(--color-primary)]"
          >
            <ArrowLeft className="size-4" />
            Social Connect
          </Link>
          <span className="text-sm font-bold text-[var(--muted-foreground)]">
            Facebook callback
          </span>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
        {children}
      </section>
    </main>
  );
}

function TargetOption({
  target,
  checked,
  onToggle,
}: {
  target: AvailableTargetDto;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-4 rounded-lg border border-[var(--outline-variant)] bg-[var(--surface-container-low)] p-4 transition hover:border-[var(--color-primary)]">
      <input
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        className="size-5 rounded border-[var(--outline)] text-[var(--color-primary)]"
      />
      <div className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-white text-[var(--color-primary)]">
        {target.profilePictureUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={target.profilePictureUrl} alt="" className="size-full object-cover" />
        ) : (
          <Share2 className="size-5" />
        )}
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-bold">{target.name || "Facebook Page"}</p>
        <p className="truncate text-xs text-[var(--muted-foreground)]">
          {target.category || target.type || target.providerTargetId}
        </p>
      </div>
    </label>
  );
}

function LoadingBlock({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-[var(--outline-variant)] bg-white p-8 text-center">
      <Loader2 className="mx-auto size-8 animate-spin text-[var(--color-primary)]" />
      <p className="mt-3 text-sm font-semibold text-[var(--muted-foreground)]">
        {message}
      </p>
    </div>
  );
}

function ErrorBlock({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-[var(--color-error)] bg-[var(--color-error-container)] p-6 text-[var(--color-on-error-container)]">
      <AlertCircle className="size-8" />
      <h2 className="mt-3 text-xl font-bold">Connection could not be completed</h2>
      <p className="mt-2 text-sm leading-6">{message}</p>
      <Link
        href="/social-connect"
        className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white"
      >
        Return to Social Connect
      </Link>
    </div>
  );
}

function readCachedOAuthState(): CachedOAuthState | null {
  if (typeof window === "undefined") return null;

  try {
    const rawValue = sessionStorage.getItem(oauthStorageKey);
    return rawValue ? (JSON.parse(rawValue) as CachedOAuthState) : null;
  } catch {
    return null;
  }
}
