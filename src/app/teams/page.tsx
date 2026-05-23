"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  Loader2,
  Lock,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import {
  useDashboardOverview,
  useProfiles,
} from "@/features/dashboard/hooks/use-dashboard";
import {
  useCreateTeam,
  useCreateTeamMember,
  useDeleteTeamMember,
  useMyTeamPermissions,
  useProfileTeams,
  useTeamMembers,
  useTeamStats,
  useUpdateTeamMember,
} from "@/features/team/hooks/use-team";
import { getApiErrorMessage } from "@/lib/api/error";
import { cn } from "@/lib/utils";
import {
  getDefaultPermissions,
  getDisplayRole,
  ROLE_PERMISSION_PRESETS,
  sanitizePermissions,
  TEAM_PERMISSIONS,
  TEAM_ROLE_OPTIONS,
} from "@/services/team/team-service";
import { useProfileStore } from "@/store/profile.store";
import type {
  SubscriptionResponseDto,
  TeamMemberResponseDto,
  TeamResponse,
} from "@/types";

const inputClass =
  "h-11 w-full rounded-lg border border-[var(--outline)] bg-white px-3 text-sm outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[rgba(0,106,67,0.12)] disabled:bg-[var(--surface-container-low)] disabled:text-[var(--muted-foreground)]";
const textareaClass =
  "w-full rounded-lg border border-[var(--outline)] bg-white px-3 py-2 text-sm leading-6 outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[rgba(0,106,67,0.12)] disabled:bg-[var(--surface-container-low)] disabled:text-[var(--muted-foreground)]";

export default function TeamManagementPage() {
  const currentUser = useCurrentUser();
  const profiles = useProfiles(currentUser.data?.id);
  const activeProfileId = useProfileStore((state) => state.activeProfileId);
  const activeProfile = useProfileStore((state) => state.activeProfile);
  const setActiveProfile = useProfileStore((state) => state.setActiveProfile);
  const overview = useDashboardOverview(activeProfileId);
  const teams = useProfileTeams(activeProfileId);
  const locked = isFreePlan(overview.data?.subscription);
  const [selectedTeamId, setSelectedTeamId] = useState("");
  const effectiveSelectedTeamId =
    selectedTeamId && teams.data?.some((team) => team.id === selectedTeamId)
      ? selectedTeamId
      : teams.data?.[0]?.id ?? "";
  const selectedTeam =
    teams.data?.find((team) => team.id === effectiveSelectedTeamId) ?? null;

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
              setSelectedTeamId("");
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
              Workspace access
            </p>
            <h1 className="mt-2 text-3xl font-bold">Team Management</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted-foreground)]">
              Manage active team members, roles, and granular permissions inside{" "}
              {activeProfile?.name ?? "the active workspace"}.
            </p>
          </div>
          <span className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--outline-variant)] bg-white px-4 text-sm font-bold text-[var(--color-primary)]">
            <ShieldCheck className="size-4" />
            {getPlanLabel(overview.data?.subscription)} plan
          </span>
        </div>

        <SoftGate locked={locked}>
          <div className="mt-6 grid gap-6 xl:grid-cols-[340px_1fr]">
            <TeamListPanel
              locked={locked}
              profileId={activeProfileId}
              teams={teams.data ?? []}
              loading={teams.isLoading}
              selectedTeamId={selectedTeam?.id ?? ""}
              onSelect={setSelectedTeamId}
            />
            <TeamDetailPanel
              locked={locked}
              profileId={activeProfileId}
              team={selectedTeam}
            />
          </div>
        </SoftGate>
      </section>
    </main>
  );
}

function TeamListPanel({
  locked,
  profileId,
  teams,
  loading,
  selectedTeamId,
  onSelect,
}: {
  locked: boolean;
  profileId?: string | null;
  teams: TeamResponse[];
  loading: boolean;
  selectedTeamId: string;
  onSelect: (teamId: string) => void;
}) {
  const createTeam = useCreateTeam(profileId);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked || !profileId || !name.trim()) return;

    createTeam.mutate(
      {
        profileId,
        Name: name.trim(),
        Description: description.trim() || undefined,
      },
      {
        onSuccess: (team) => {
          setName("");
          setDescription("");
          onSelect(team.id);
        },
      },
    );
  }

  return (
    <aside className="space-y-5">
      <form
        onSubmit={handleCreate}
        className="rounded-xl border border-[var(--outline-variant)] bg-white p-5 shadow-sm"
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">Teams</h2>
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">
              Active teams in this profile boundary.
            </p>
          </div>
          <Users className="size-5 text-[var(--color-primary)]" />
        </div>

        <div className="mt-5 space-y-3">
          <input
            value={name}
            disabled={locked || createTeam.isPending}
            onChange={(event) => setName(event.target.value)}
            className={inputClass}
            placeholder="Team name"
          />
          <textarea
            value={description}
            disabled={locked || createTeam.isPending}
            onChange={(event) => setDescription(event.target.value)}
            className={textareaClass}
            rows={3}
            placeholder="Description"
          />
          <button
            type="submit"
            disabled={locked || !profileId || !name.trim() || createTeam.isPending}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-4 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {createTeam.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Plus className="size-4" />
            )}
            Create team
          </button>
        </div>
        {createTeam.isError ? (
          <p className="mt-3 text-sm font-semibold text-[var(--destructive)]">
            {getApiErrorMessage(createTeam.error)}
          </p>
        ) : null}
      </form>

      <section className="rounded-xl border border-[var(--outline-variant)] bg-white shadow-sm">
        {loading ? (
          <div className="flex items-center gap-2 p-5 text-sm text-[var(--muted-foreground)]">
            <Loader2 className="size-4 animate-spin" />
            Loading teams...
          </div>
        ) : teams.length ? (
          <div className="divide-y divide-[var(--outline-variant)]">
            {teams.map((team) => (
              <button
                key={team.id}
                type="button"
                onClick={() => onSelect(team.id)}
                className={cn(
                  "block w-full px-5 py-4 text-left transition hover:bg-[var(--surface-container-low)]",
                  selectedTeamId === team.id &&
                    "bg-[var(--color-secondary-container)]",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold">{team.name}</p>
                    <p className="mt-1 line-clamp-2 text-sm text-[var(--muted-foreground)]">
                      {team.description || "No description"}
                    </p>
                  </div>
                  <span className="rounded-full bg-white px-2 py-1 text-xs font-bold text-[var(--color-primary)]">
                    {team.membersCount} seats
                  </span>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="p-6 text-center">
            <h3 className="font-bold">No teams yet</h3>
            <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
              Create a team to attach existing users and configure access.
            </p>
          </div>
        )}
      </section>
    </aside>
  );
}

function TeamDetailPanel({
  locked,
  profileId,
  team,
}: {
  locked: boolean;
  profileId?: string | null;
  team: TeamResponse | null;
}) {
  const members = useTeamMembers(team?.id, profileId);
  const permissions = useMyTeamPermissions(team?.id);
  const stats = useTeamStats(team?.id, profileId);
  const activeMembers = useMemo(
    () => (members.data ?? []).filter((member) => member.isActive),
    [members.data],
  );
  const [editingMember, setEditingMember] = useState<TeamMemberResponseDto | null>(
    null,
  );
  const canManage = canManageMembers(permissions.data, team?.userRole);

  if (!team) {
    return (
      <section className="rounded-xl border border-dashed border-[var(--outline-variant)] bg-white p-8 text-center">
        <h2 className="text-xl font-bold">Select a team</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[var(--muted-foreground)]">
          Team member rows and permission controls appear once a team is selected.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="rounded-xl border border-[var(--outline-variant)] bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h2 className="text-2xl font-bold">{team.name}</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--muted-foreground)]">
              {team.description || "No team description has been configured."}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <Metric label="Members" value={stats.data?.membersCount ?? team.membersCount} />
            <Metric label="Active" value={activeMembers.length} />
            <Metric label="Role" value={team.userRole ?? "Member"} compact />
          </div>
        </div>
      </div>

      <AddMemberPanel
        locked={locked}
        teamId={team.id}
        profileId={profileId}
        disabled={!canManage}
      />

      <section className="overflow-hidden rounded-xl border border-[var(--outline-variant)] bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-[var(--outline-variant)] p-5 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-lg font-bold">Active Members</h3>
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">
              Role badges use simplified labels while payloads keep native backend roles.
            </p>
          </div>
          {!canManage ? (
            <span className="rounded-full bg-[var(--surface-container-low)] px-3 py-1 text-xs font-bold text-[var(--muted-foreground)]">
              Read only
            </span>
          ) : null}
        </div>
        <MemberTable
          locked={locked}
          loading={members.isLoading}
          canManage={canManage}
          members={activeMembers}
          onEdit={setEditingMember}
          teamId={team.id}
          profileId={profileId}
        />
      </section>

      {editingMember ? (
        <MemberPermissionDialog
          member={editingMember}
          teamId={team.id}
          profileId={profileId}
          onClose={() => setEditingMember(null)}
        />
      ) : null}
    </section>
  );
}

function AddMemberPanel({
  locked,
  disabled,
  teamId,
  profileId,
}: {
  locked: boolean;
  disabled: boolean;
  teamId: string;
  profileId?: string | null;
}) {
  const createMember = useCreateTeamMember(teamId, profileId);
  const [userId, setUserId] = useState("");
  const [role, setRole] = useState("Marketer");
  const defaultPermissions = getDefaultPermissions(role);

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked || disabled || !userId.trim()) return;

    createMember.mutate(
      {
        TeamId: teamId,
        UserId: userId.trim(),
        Role: role,
        Permissions: defaultPermissions,
      },
      {
        onSuccess: () => setUserId(""),
      },
    );
  }

  return (
    <form
      onSubmit={handleAdd}
      className="rounded-xl border border-[var(--outline-variant)] bg-white p-5 shadow-sm"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold">Add Existing User</h3>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            V1 attaches a known UserId directly through the team-member endpoint.
          </p>
        </div>
        <UserPlus className="size-5 text-[var(--color-primary)]" />
      </div>
      <div className="mt-5 grid gap-3 md:grid-cols-[1fr_190px_auto]">
        <input
          value={userId}
          disabled={locked || disabled || createMember.isPending}
          onChange={(event) => setUserId(event.target.value)}
          className={inputClass}
          placeholder="UserId"
        />
        <select
          value={role}
          disabled={locked || disabled || createMember.isPending}
          onChange={(event) => setRole(event.target.value)}
          className={inputClass}
        >
          {TEAM_ROLE_OPTIONS.map((option) => (
            <option key={option.backendRole} value={option.backendRole}>
              {option.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={
            locked || disabled || !userId.trim() || createMember.isPending
          }
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {createMember.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <UserPlus className="size-4" />
          )}
          Add
        </button>
      </div>
      {disabled ? (
        <p className="mt-3 text-sm text-[var(--muted-foreground)]">
          Your current role cannot add or edit team members.
        </p>
      ) : null}
      {createMember.isError ? (
        <p className="mt-3 text-sm font-semibold text-[var(--destructive)]">
          {getApiErrorMessage(createMember.error)}
        </p>
      ) : null}
    </form>
  );
}

function MemberTable({
  locked,
  loading,
  canManage,
  members,
  onEdit,
  teamId,
  profileId,
}: {
  locked: boolean;
  loading: boolean;
  canManage: boolean;
  members: TeamMemberResponseDto[];
  onEdit: (member: TeamMemberResponseDto) => void;
  teamId: string;
  profileId?: string | null;
}) {
  const deleteMember = useDeleteTeamMember(teamId, profileId);

  if (loading) {
    return (
      <div className="flex items-center gap-2 p-6 text-sm text-[var(--muted-foreground)]">
        <Loader2 className="size-4 animate-spin" />
        Loading members...
      </div>
    );
  }

  if (!members.length) {
    return (
      <div className="p-8 text-center">
        <h4 className="font-bold">No active members</h4>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Add an existing user by UserId when seats are available.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="bg-[var(--surface-container-low)] text-xs uppercase text-[var(--muted-foreground)]">
          <tr>
            <th className="px-5 py-3">Member</th>
            <th className="px-5 py-3">Display role</th>
            <th className="px-5 py-3">Backend role</th>
            <th className="px-5 py-3">Permissions</th>
            <th className="px-5 py-3">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--outline-variant)]">
          {members.map((member) => (
            <tr key={member.id} className="align-top">
              <td className="px-5 py-4">
                <p className="font-bold">{member.userEmail || member.userId}</p>
                <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                  Joined {formatDate(member.joinedAt)}
                </p>
              </td>
              <td className="px-5 py-4">
                <RoleBadge label={getDisplayRole(member)} />
              </td>
              <td className="px-5 py-4 font-semibold">{member.role}</td>
              <td className="px-5 py-4">
                <div className="flex max-w-md flex-wrap gap-1.5">
                  {(member.permissions ?? []).slice(0, 4).map((permission) => (
                    <span
                      key={permission}
                      className="rounded-full bg-[var(--surface-container-low)] px-2 py-1 text-xs font-semibold text-[var(--muted-foreground)]"
                    >
                      {permission}
                    </span>
                  ))}
                  {(member.permissions ?? []).length > 4 ? (
                    <span className="rounded-full bg-[var(--surface-container-low)] px-2 py-1 text-xs font-semibold text-[var(--muted-foreground)]">
                      +{member.permissions.length - 4}
                    </span>
                  ) : null}
                </div>
              </td>
              <td className="px-5 py-4">
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={locked || !canManage}
                    onClick={() => onEdit(member)}
                    className="inline-flex size-9 items-center justify-center rounded-full border border-[var(--outline-variant)] text-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-50"
                    title="Edit permissions"
                  >
                    <SlidersHorizontal className="size-4" />
                  </button>
                  <button
                    type="button"
                    disabled={locked || !canManage || deleteMember.isPending}
                    onClick={() => deleteMember.mutate(member.id)}
                    className="inline-flex size-9 items-center justify-center rounded-full border border-[var(--outline-variant)] text-[var(--destructive)] disabled:cursor-not-allowed disabled:opacity-50"
                    title="Remove member"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MemberPermissionDialog({
  member,
  teamId,
  profileId,
  onClose,
}: {
  member: TeamMemberResponseDto;
  teamId: string;
  profileId?: string | null;
  onClose: () => void;
}) {
  const updateMember = useUpdateTeamMember(teamId, profileId);
  const [role, setRole] = useState(member.role);
  const [permissions, setPermissions] = useState(member.permissions ?? []);
  const allowed = ROLE_PERMISSION_PRESETS[role] ?? [];
  const sanitizedPermissions = sanitizePermissions(role, permissions);

  function togglePermission(permission: string) {
    if (!allowed.includes(permission)) return;
    setPermissions((current) =>
      current.includes(permission)
        ? current.filter((item) => item !== permission)
        : [...current, permission],
    );
  }

  function handleSave() {
    updateMember.mutate(
      {
        memberId: member.id,
        payload: {
          TeamId: teamId,
          Role: role,
          Permissions: sanitizedPermissions,
          IsActive: true,
        },
      },
      { onSuccess: onClose },
    );
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 px-4">
      <section className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold">Member Permissions</h3>
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">
              {member.userEmail || member.userId}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[var(--outline-variant)] px-4 py-2 text-sm font-bold"
          >
            Close
          </button>
        </div>

        <label className="mt-5 block">
          <span className="text-sm font-bold">Backend role</span>
          <select
            value={role}
            onChange={(event) => {
              const nextRole = event.target.value;
              setRole(nextRole);
              setPermissions((current) => sanitizePermissions(nextRole, current));
            }}
            className={cn(inputClass, "mt-2")}
          >
            {TEAM_ROLE_OPTIONS.map((option) => (
              <option key={option.backendRole} value={option.backendRole}>
                {option.label} - {option.backendRole}
              </option>
            ))}
          </select>
        </label>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TEAM_PERMISSIONS.map((permission) => {
            const enabled = allowed.includes(permission);
            const checked = sanitizedPermissions.includes(permission);
            return (
              <label
                key={permission}
                className={cn(
                  "flex min-h-14 items-center gap-3 rounded-lg border border-[var(--outline-variant)] p-3 text-sm font-semibold",
                  !enabled && "opacity-45",
                )}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={!enabled}
                  onChange={() => togglePermission(permission)}
                  className="size-4 accent-[var(--color-primary)]"
                />
                <span className="break-all">{permission}</span>
              </label>
            );
          })}
        </div>

        {updateMember.isError ? (
          <p className="mt-4 text-sm font-semibold text-[var(--destructive)]">
            {getApiErrorMessage(updateMember.error)}
          </p>
        ) : null}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-full border border-[var(--outline-variant)] px-5 text-sm font-bold"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={updateMember.isPending}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white disabled:opacity-60"
          >
            {updateMember.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Check className="size-4" />
            )}
            Save changes
          </button>
        </div>
      </section>
    </div>
  );
}

function Metric({
  label,
  value,
  compact,
}: {
  label: string;
  value: string | number;
  compact?: boolean;
}) {
  return (
    <div className="min-w-20 rounded-lg border border-[var(--outline-variant)] bg-[var(--surface-container-low)] px-3 py-2">
      <p className="text-xs font-bold uppercase text-[var(--muted-foreground)]">
        {label}
      </p>
      <p className={cn("mt-1 font-bold", compact ? "text-sm" : "text-xl")}>
        {value}
      </p>
    </div>
  );
}

function RoleBadge({ label }: { label: string }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-3 py-1 text-xs font-bold",
        label === "Admin" &&
          "bg-[var(--color-secondary-container)] text-[var(--color-primary)]",
        label === "Editor" &&
          "bg-[var(--surface-container-low)] text-[var(--color-secondary)]",
        label === "Viewer" &&
          "bg-[var(--surface-container-low)] text-[var(--muted-foreground)]",
      )}
    >
      {label}
    </span>
  );
}

function SoftGate({
  locked,
  children,
}: {
  locked: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <div className={cn(locked && "pointer-events-none select-none blur-[2px]")}>
        {children}
      </div>
      {locked ? (
        <div className="absolute inset-0 z-20 flex min-h-[560px] items-start justify-center bg-[rgba(246,250,244,0.52)] px-4 py-20 backdrop-blur-[1px]">
          <div className="max-w-md rounded-xl border border-[var(--outline-variant)] bg-white p-6 text-center shadow-xl">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-[var(--color-secondary-container)] text-[var(--color-primary)]">
              <Lock className="size-5" />
            </span>
            <h2 className="mt-4 text-xl font-bold">Team plan required</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
              Free workspaces can inspect the Team Management shell. Upgrade to
              Pro or Ultra to unlock collaborative member controls.
            </p>
            <Link
              href="/setup/subscription"
              className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white"
            >
              View plans
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function canManageMembers(permissions?: string[], role?: string | null) {
  if (role === "Vendor" || role === "TeamLeader") return true;
  const permissionSet = new Set(permissions ?? []);
  return (
    permissionSet.has("ADD_MEMBER") ||
    permissionSet.has("REMOVE_MEMBER") ||
    permissionSet.has("UPDATE_MEMBER_ROLE") ||
    permissionSet.has("UPDATE_MEMBER_PERMISSIONS")
  );
}

function formatDate(value?: string | null) {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function isFreePlan(subscription?: SubscriptionResponseDto) {
  const plan = normalizePlan(subscription?.plan);
  return plan === 0;
}

function normalizePlan(plan: SubscriptionResponseDto["plan"] | undefined) {
  if (typeof plan === "number") return plan;
  if (!plan) return 0;
  const normalized = plan.toLowerCase();
  if (normalized === "premium") return 2;
  if (normalized === "plus" || normalized === "plustrial") return 1;
  return 0;
}

function getPlanLabel(subscription?: SubscriptionResponseDto) {
  const plan = normalizePlan(subscription?.plan);
  if (plan >= 2) return "Ultra";
  if (plan === 1) return "Pro";
  return "Basic";
}
