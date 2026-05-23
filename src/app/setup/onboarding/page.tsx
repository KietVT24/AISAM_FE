"use client";

import { FormEvent, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Building2, Camera, User } from "lucide-react";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { useCreateSetupProfile } from "@/features/setup/hooks/use-setup";
import { SetupShell } from "@/features/setup/setup-shell";
import { getApiErrorMessage } from "@/lib/api/error";
import type { SetupIntent } from "@/types";

export default function OnboardingPage() {
  const currentUser = useCurrentUser();
  const createProfile = useCreateSetupProfile();
  const [name, setName] = useState("");
  const [intent, setIntent] = useState<SetupIntent>("personal");
  const [companyName, setCompanyName] = useState("");
  const [bio, setBio] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const avatarPreview = useMemo(
    () => (avatarFile ? URL.createObjectURL(avatarFile) : null),
    [avatarFile],
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!currentUser.data?.id) {
      return;
    }

    createProfile.mutate({
      userId: currentUser.data.id,
      name,
      profileType: 0,
      companyName: intent === "business" ? companyName : undefined,
      bio,
      avatarFile,
      intent,
    });
  }

  return (
    <SetupShell
      currentStep={1}
      title="Create your workspace profile"
      description="Set up the profile that will own your subscription, content, brands, and connected social accounts."
    >
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="hidden overflow-hidden rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-container-low)] lg:block">
          <div className="flex h-full min-h-[560px] flex-col justify-between p-8">
            <div>
              <p className="text-sm font-bold text-[var(--color-secondary)]">
                Forest Modernist
              </p>
              <h2 className="mt-4 max-w-sm text-3xl font-bold leading-tight text-[var(--color-primary)]">
                A focused workspace for your AI social operations.
              </h2>
              <p className="mt-4 max-w-md leading-7 text-[var(--muted-foreground)]">
                The setup profile becomes the context for plan limits, teams,
                brands, approvals, and payment activation.
              </p>
            </div>
            <div className="rounded-lg border border-[var(--outline-variant)] bg-white p-5">
              <p className="text-sm font-semibold text-[var(--foreground)]">
                Integration note
              </p>
              <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
                Personal or Business is kept as setup intent. Backend
                `ProfileType` remains tied to subscription tier.
              </p>
            </div>
          </div>
        </section>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-[var(--outline-variant)] bg-white p-6 shadow-sm sm:p-8"
        >
          {createProfile.isError ? (
            <div className="mb-5 rounded-lg border border-[var(--color-error)] bg-[var(--color-error-container)] px-4 py-3 text-sm text-[var(--color-on-error-container)]">
              {getApiErrorMessage(createProfile.error)}
            </div>
          ) : null}

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <label
              htmlFor="avatar"
              className="grid size-24 cursor-pointer place-items-center overflow-hidden rounded-full border-2 border-dashed border-[var(--outline)] bg-[var(--surface-container-low)] text-[var(--outline)]"
            >
              {avatarPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarPreview}
                  alt="Avatar preview"
                  className="size-full object-cover"
                />
              ) : (
                <Camera className="size-8" />
              )}
            </label>
            <div>
              <input
                id="avatar"
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(event) =>
                  setAvatarFile(event.target.files?.[0] ?? null)
                }
              />
              <p className="text-sm font-semibold">Profile photo</p>
              <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                Optional image for your workspace identity.
              </p>
            </div>
          </div>

          <div className="mt-8 space-y-5">
            <label className="block">
              <span className="text-sm font-semibold">Profile name</span>
              <input
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter your display name"
                className="mt-2 h-12 w-full rounded-lg border border-[var(--outline)] bg-white px-4 outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[rgba(0,106,67,0.12)]"
              />
            </label>

            <div>
              <span className="text-sm font-semibold">Workspace intent</span>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <IntentCard
                  active={intent === "personal"}
                  icon={<User className="size-6" />}
                  label="Personal"
                  description="Solo workspace"
                  onClick={() => setIntent("personal")}
                />
                <IntentCard
                  active={intent === "business"}
                  icon={<Building2 className="size-6" />}
                  label="Business"
                  description="Team or group use"
                  onClick={() => setIntent("business")}
                />
              </div>
            </div>

            {intent === "business" ? (
              <label className="block">
                <span className="text-sm font-semibold">Company name</span>
                <input
                  value={companyName}
                  onChange={(event) => setCompanyName(event.target.value)}
                  placeholder="Business or organization name"
                  className="mt-2 h-12 w-full rounded-lg border border-[var(--outline)] bg-white px-4 outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[rgba(0,106,67,0.12)]"
                />
              </label>
            ) : null}

            <label className="block">
              <div className="flex justify-between gap-4">
                <span className="text-sm font-semibold">Bio</span>
                <span className="text-xs font-semibold text-[var(--outline)]">
                  {bio.length}/160
                </span>
              </div>
              <textarea
                maxLength={160}
                value={bio}
                onChange={(event) => setBio(event.target.value)}
                placeholder="Tell us a bit about your goals..."
                rows={4}
                className="mt-2 w-full resize-none rounded-lg border border-[var(--outline)] bg-white px-4 py-3 outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[rgba(0,106,67,0.12)]"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={createProfile.isPending || currentUser.isLoading}
            className="mt-8 h-12 w-full rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white transition hover:bg-[var(--color-primary-container)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {createProfile.isPending ? "Saving profile..." : "Continue"}
          </button>
        </form>
      </div>
    </SetupShell>
  );
}

function IntentCard({
  active,
  icon,
  label,
  description,
  onClick,
}: {
  active: boolean;
  icon: ReactNode;
  label: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg border p-5 text-left transition ${
        active
          ? "border-[var(--color-primary)] bg-[var(--surface-container-low)] ring-1 ring-[var(--color-primary)]"
          : "border-[var(--outline-variant)] bg-white hover:border-[var(--color-primary)]"
      }`}
    >
      <span className="text-[var(--color-primary)]">{icon}</span>
      <span className="mt-3 block font-semibold">{label}</span>
      <span className="mt-1 block text-sm text-[var(--muted-foreground)]">
        {description}
      </span>
    </button>
  );
}
