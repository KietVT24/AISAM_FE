"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  ArrowLeft,
  Bell,
  Camera,
  CheckCircle2,
  Clock3,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import {
  useDashboardOverview,
  useProfiles,
} from "@/features/dashboard/hooks/use-dashboard";
import {
  useAccountSessions,
  useChangePasswordAndLogout,
  useDeleteActiveProfile,
  useLogoutAllSessions,
  useUpdateActiveProfile,
} from "@/features/account/hooks/use-account";
import { getApiErrorMessage } from "@/lib/api/error";
import { cn } from "@/lib/utils";
import { useProfileStore } from "@/store/profile.store";
import type { ProfileResponseDto, SessionDto } from "@/types";

const inputClass =
  "h-11 w-full rounded-lg border border-[var(--outline)] bg-white px-3 text-sm outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[rgba(0,106,67,0.12)] disabled:bg-[var(--surface-container-low)] disabled:text-[var(--muted-foreground)]";
const textareaClass =
  "w-full rounded-lg border border-[var(--outline)] bg-white px-3 py-2 text-sm leading-6 outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[rgba(0,106,67,0.12)] disabled:bg-[var(--surface-container-low)] disabled:text-[var(--muted-foreground)]";
const tabs = [
  { id: "personal", label: "Personal Information", icon: UserRound },
  { id: "security", label: "Security", icon: KeyRound },
  { id: "notifications", label: "Notifications", icon: Bell },
] as const;

type TabId = (typeof tabs)[number]["id"];

export default function AccountSettingsPage() {
  const currentUser = useCurrentUser();
  const profiles = useProfiles(currentUser.data?.id);
  const activeProfile = useProfileStore((state) => state.activeProfile);
  const activeProfileId = useProfileStore((state) => state.activeProfileId);
  const setActiveProfile = useProfileStore((state) => state.setActiveProfile);
  const overview = useDashboardOverview(activeProfileId);
  const [tab, setTab] = useState<TabId>("personal");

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
      </header>

      <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-bold text-[var(--color-secondary)]">
              Account
            </p>
            <h1 className="mt-2 text-3xl font-bold">Settings</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted-foreground)]">
              Manage workspace identity, password security, and account activity
              for {activeProfile?.name ?? "the active profile"}.
            </p>
          </div>
          <span className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--outline-variant)] bg-white px-4 text-sm font-bold text-[var(--color-primary)]">
            <ShieldCheck className="size-4" />
            {overview.data?.subscription?.isActive ? "Active" : "Workspace"} profile
          </span>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
          <aside className="h-fit rounded-xl border border-[var(--outline-variant)] bg-white p-3 shadow-sm">
            {tabs.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "flex h-12 w-full items-center gap-3 rounded-lg px-4 text-left text-sm font-bold transition",
                    tab === item.id
                      ? "bg-[var(--color-secondary-container)] text-[var(--color-primary)]"
                      : "text-[var(--muted-foreground)] hover:bg-[var(--surface-container-low)]",
                  )}
                >
                  <Icon className="size-4" />
                  {item.label}
                </button>
              );
            })}
          </aside>

          <section>
            {tab === "personal" ? (
              <PersonalPanel
                key={activeProfile?.id ?? "no-profile"}
                userName={currentUser.data?.fullName}
                userEmail={currentUser.data?.email}
                profile={activeProfile}
                userId={currentUser.data?.id}
              />
            ) : null}
            {tab === "security" ? (
              <SecurityPanel userId={currentUser.data?.id} />
            ) : null}
            {tab === "notifications" ? <NotificationsPanel /> : null}
          </section>
        </div>
      </section>
    </main>
  );
}

function PersonalPanel({
  userName,
  userEmail,
  profile,
  userId,
}: {
  userName?: string | null;
  userEmail?: string;
  profile: ProfileResponseDto | null;
  userId?: string;
}) {
  const updateProfile = useUpdateActiveProfile(userId);
  const deleteProfile = useDeleteActiveProfile(userId);
  const [name, setName] = useState(profile?.name ?? "");
  const [companyName, setCompanyName] = useState(profile?.companyName ?? "");
  const [bio, setBio] = useState(profile?.bio ?? "");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const avatarPreview = useMemo(
    () => (avatarFile ? URL.createObjectURL(avatarFile) : profile?.avatarUrl),
    [avatarFile, profile?.avatarUrl],
  );

  if (!profile) {
    return <EmptyState title="No active profile" body="Select a profile first." />;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile || !name.trim()) return;

    updateProfile.mutate({
      profileId: profile.id,
      payload: {
        Name: name.trim(),
        CompanyName: companyName,
        Bio: bio,
        AvatarFile: avatarFile,
      },
    });
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-[var(--outline-variant)] bg-white p-6 shadow-sm"
      >
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <label className="group relative grid size-32 cursor-pointer place-items-center overflow-hidden rounded-full border-4 border-white bg-[var(--surface-container-low)] shadow-sm">
            {avatarPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarPreview}
                alt="Profile avatar"
                className="size-full object-cover"
              />
            ) : (
              <UserRound className="size-12 text-[var(--muted-foreground)]" />
            )}
            <span className="absolute inset-0 grid place-items-center bg-[rgba(0,79,49,0.42)] text-xs font-bold text-white opacity-0 transition group-hover:opacity-100">
              <Camera className="mb-1 size-4" />
              Change photo
            </span>
            <input
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              className="sr-only"
              onChange={(event) => setAvatarFile(event.target.files?.[0] ?? null)}
            />
          </label>
          <div>
            <h2 className="text-2xl font-bold">Workspace Profile</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--muted-foreground)]">
              This form updates the active workspace profile. JPG, PNG, or WebP
              avatar files must stay under 5MB.
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <Field label="Core full name" value={userName ?? "Not set"} locked />
          <Field label="Email address" value={userEmail ?? "Not set" } locked />
          <label>
            <span className="text-sm font-bold">Workspace name</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={cn(inputClass, "mt-2")}
              maxLength={255}
              required
            />
          </label>
          <label>
            <span className="text-sm font-bold">Company name</span>
            <input
              value={companyName}
              onChange={(event) => setCompanyName(event.target.value)}
              className={cn(inputClass, "mt-2")}
              maxLength={255}
            />
          </label>
        </div>

        <label className="mt-5 block">
          <span className="text-sm font-bold">Bio</span>
          <textarea
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            className={cn(textareaClass, "mt-2")}
            rows={4}
            maxLength={1000}
          />
        </label>

        {updateProfile.isError ? (
          <ErrorText message={getApiErrorMessage(updateProfile.error)} />
        ) : null}
        {updateProfile.isSuccess ? (
          <SuccessText message="Workspace profile updated." />
        ) : null}

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={updateProfile.isPending || !name.trim()}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white disabled:opacity-60"
          >
            {updateProfile.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <CheckCircle2 className="size-4" />
            )}
            Save changes
          </button>
        </div>
      </form>

      <section className="rounded-xl border border-[var(--color-error)] bg-white p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-1 size-5 text-[var(--color-error)]" />
          <div>
            <h2 className="text-xl font-bold text-[var(--color-error)]">
              Danger Zone
            </h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
              This only soft-deletes the active workspace profile. It does not
              delete the global user account or stored media files.
            </p>
          </div>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-[1fr_auto]">
          <input
            value={deleteConfirm}
            onChange={(event) => setDeleteConfirm(event.target.value)}
            className={inputClass}
            placeholder={`Type ${profile.name} to confirm`}
          />
          <button
            type="button"
            disabled={
              deleteProfile.isPending || deleteConfirm.trim() !== profile.name
            }
            onClick={() => deleteProfile.mutate(profile.id)}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--color-error)] px-5 text-sm font-bold text-white disabled:opacity-60"
          >
            {deleteProfile.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Trash2 className="size-4" />
            )}
            Delete workspace
          </button>
        </div>
        {deleteProfile.isError ? (
          <ErrorText message={getApiErrorMessage(deleteProfile.error)} />
        ) : null}
      </section>
    </div>
  );
}

function SecurityPanel({ userId }: { userId?: string }) {
  const sessions = useAccountSessions();
  const changePassword = useChangePasswordAndLogout();
  const logoutAll = useLogoutAllSessions();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const passwordsMatch = newPassword === confirmPassword;

  function handlePasswordChange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!passwordsMatch || newPassword.length < 8) return;

    changePassword.mutate({
      CurrentPassword: currentPassword,
      NewPassword: newPassword,
      ConfirmPassword: confirmPassword,
    });
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handlePasswordChange}
        className="rounded-xl border border-[var(--outline-variant)] bg-white p-6 shadow-sm"
      >
        <div className="flex items-center gap-3 text-[var(--color-primary)]">
          <KeyRound className="size-5" />
          <h2 className="text-xl font-bold">Change Password</h2>
        </div>
        <div className="mt-5 space-y-4">
          <PasswordField
            label="Current password"
            value={currentPassword}
            onChange={setCurrentPassword}
          />
          <div className="grid gap-4 md:grid-cols-2">
            <PasswordField
              label="New password"
              value={newPassword}
              onChange={setNewPassword}
            />
            <PasswordField
              label="Confirm new password"
              value={confirmPassword}
              onChange={setConfirmPassword}
            />
          </div>
        </div>
        {newPassword && newPassword.length < 8 ? (
          <ErrorText message="Password must be at least 8 characters." />
        ) : null}
        {!passwordsMatch ? <ErrorText message="Passwords do not match." /> : null}
        {changePassword.isError ? (
          <ErrorText message={getApiErrorMessage(changePassword.error)} />
        ) : null}
        {changePassword.isSuccess ? (
          <SuccessText message="Password changed. Redirecting to login..." />
        ) : null}
        <button
          type="submit"
          disabled={
            changePassword.isPending ||
            !currentPassword ||
            newPassword.length < 8 ||
            !passwordsMatch
          }
          className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white disabled:opacity-60"
        >
          {changePassword.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Lock className="size-4" />
          )}
          Update password
        </button>
      </form>

      <section className="rounded-xl border border-[var(--outline-variant)] bg-white shadow-sm">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--outline-variant)] p-5">
          <div>
            <h2 className="text-xl font-bold">Login Sessions</h2>
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">
              Active sessions for this user account.
            </p>
          </div>
          <button
            type="button"
            disabled={logoutAll.isPending}
            onClick={() => logoutAll.mutate()}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--outline-variant)] px-4 text-sm font-bold text-[var(--color-error)] disabled:opacity-60"
          >
            {logoutAll.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <LogOut className="size-4" />
            )}
            Logout all
          </button>
        </div>
        {sessions.isLoading ? (
          <div className="flex items-center gap-2 p-6 text-sm text-[var(--muted-foreground)]">
            <Loader2 className="size-4 animate-spin" />
            Loading sessions...
          </div>
        ) : sessions.data?.length ? (
          <div className="divide-y divide-[var(--outline-variant)]">
            {sessions.data.map((session) => (
              <SessionRow key={session.id} session={session} userId={userId} />
            ))}
          </div>
        ) : (
          <EmptyState title="No sessions found" body="No active sessions returned." />
        )}
      </section>
    </div>
  );
}

function NotificationsPanel() {
  return (
    <section className="rounded-xl border border-[var(--outline-variant)] bg-white p-6 shadow-sm">
      <div className="flex items-center gap-3 text-[var(--color-primary)]">
        <Bell className="size-5" />
        <h2 className="text-xl font-bold">Recent Activity</h2>
      </div>
      <div className="mt-5 space-y-3">
        {[
          ["Approval required", "A campaign is ready for review.", "2 mins ago"],
          ["Post published", "Your scheduled content was published.", "1 hour ago"],
          ["Payment notice", "Subscription billing events appear here.", "Yesterday"],
        ].map(([title, body, time]) => (
          <div
            key={title}
            className="rounded-lg border border-[var(--outline-variant)] bg-[var(--surface-container-lowest)] p-4"
          >
            <div className="flex justify-between gap-4">
              <h3 className="font-bold">{title}</h3>
              <span className="text-xs text-[var(--muted-foreground)]">{time}</span>
            </div>
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">{body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Field({
  label,
  value,
}: {
  label: string;
  value: string;
  locked?: boolean;
}) {
  return (
    <label>
      <span className="text-sm font-bold">{label}</span>
      <div className="relative mt-2">
        <input value={value} readOnly className={inputClass} />
        <Lock className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
      </div>
    </label>
  );
}

function PasswordField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label>
      <span className="text-sm font-bold">{label}</span>
      <input
        type="password"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(inputClass, "mt-2")}
        autoComplete="new-password"
      />
    </label>
  );
}

function SessionRow({ session }: { session: SessionDto; userId?: string }) {
  return (
    <div className="flex items-center justify-between gap-4 p-5">
      <div className="flex min-w-0 items-center gap-4">
        <div className="grid size-11 place-items-center rounded-lg bg-[var(--color-secondary-container)] text-[var(--color-primary)]">
          <Clock3 className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate font-bold">{session.userAgent || "Unknown device"}</p>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            IP: {session.ipAddress || "Unknown"} · Expires {formatDate(session.expiresAt)}
          </p>
        </div>
      </div>
      <span className="rounded-full bg-[var(--color-secondary-container)] px-3 py-1 text-xs font-bold text-[var(--color-primary)]">
        {session.isActive ? "Active" : "Inactive"}
      </span>
    </div>
  );
}

function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-xl border border-dashed border-[var(--outline-variant)] bg-white p-8 text-center">
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mt-2 text-sm text-[var(--muted-foreground)]">{body}</p>
    </div>
  );
}

function ErrorText({ message }: { message: string }) {
  return <p className="mt-4 text-sm font-semibold text-[var(--destructive)]">{message}</p>;
}

function SuccessText({ message }: { message: string }) {
  return (
    <p className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary)]">
      <CheckCircle2 className="size-4" />
      {message}
    </p>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}
