"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Loader2,
  Lock,
  MessageSquare,
  Send,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import {
  useAppendApprovalComment,
  useApprovalTeamMembers,
  useApproveApproval,
  useApprovals,
  useCreateApproval,
  useRejectApproval,
} from "@/features/approval/hooks/use-approval";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { useBrands } from "@/features/brand/hooks/use-brand";
import { useContents } from "@/features/content/hooks/use-content";
import {
  useDashboardOverview,
  useProfiles,
} from "@/features/dashboard/hooks/use-dashboard";
import { getApiErrorMessage } from "@/lib/api/error";
import { cn } from "@/lib/utils";
import { parseApprovalNotes } from "@/services/approval/approval-service";
import { useProfileStore } from "@/store/profile.store";
import type {
  ApprovalResponseDto,
  ContentResponseDto,
  SubscriptionResponseDto,
} from "@/types";

const inputClass =
  "h-11 w-full rounded-lg border border-[var(--outline)] bg-white px-3 text-sm outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[rgba(0,106,67,0.12)] disabled:bg-[var(--surface-container-low)] disabled:text-[var(--muted-foreground)]";
const textareaClass =
  "w-full rounded-lg border border-[var(--outline)] bg-white px-3 py-2 text-sm leading-6 outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[rgba(0,106,67,0.12)] disabled:bg-[var(--surface-container-low)] disabled:text-[var(--muted-foreground)]";

export default function ApprovalManagementPage() {
  const currentUser = useCurrentUser();
  const profiles = useProfiles(currentUser.data?.id);
  const activeProfileId = useProfileStore((state) => state.activeProfileId);
  const activeProfile = useProfileStore((state) => state.activeProfile);
  const setActiveProfile = useProfileStore((state) => state.setActiveProfile);
  const overview = useDashboardOverview(activeProfileId);
  const brands = useBrands(activeProfileId);
  const [selectedBrandId, setSelectedBrandId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const effectiveBrandId = selectedBrandId || brands.data?.data[0]?.id || "";
  const contents = useContents({
    profileId: activeProfileId,
    brandId: effectiveBrandId,
  });
  const approvals = useApprovals(searchTerm, statusFilter);
  const teamMembers = useApprovalTeamMembers(activeProfileId);
  const locked = isFreePlan(overview.data?.subscription);
  const [selectedApprovalId, setSelectedApprovalId] = useState("");
  const selectedApproval =
    approvals.data?.data.find((approval) => approval.id === selectedApprovalId) ??
    approvals.data?.data[0] ??
    null;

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
              setSelectedBrandId("");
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
              Approval workspace
            </p>
            <h1 className="mt-2 text-3xl font-bold">Approval Management</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted-foreground)]">
              Route content reviews, track reviewer decisions, and keep feedback tied
              to {activeProfile?.name ?? "the active profile"}.
            </p>
          </div>
          <span className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--outline-variant)] bg-white px-4 text-sm font-bold text-[var(--color-primary)]">
            <ShieldCheck className="size-4" />
            {getPlanLabel(overview.data?.subscription)} plan
          </span>
        </div>

        <SoftGate locked={locked}>
          <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_360px]">
            <section className="space-y-6">
              <RequestPanel
                locked={locked}
                contents={contents.data?.data ?? []}
                contentsLoading={contents.isLoading}
                brands={brands.data?.data ?? []}
                selectedBrandId={effectiveBrandId}
                onBrandChange={setSelectedBrandId}
                approvers={teamMembers.members}
                approversLoading={teamMembers.isLoading}
              />

              <section className="rounded-xl border border-[var(--outline-variant)] bg-white shadow-sm">
                <div className="flex flex-col gap-3 border-b border-[var(--outline-variant)] p-5 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h2 className="text-lg font-bold">Review Queue</h2>
                    <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                      A single authorized approval moves the content to Approved.
                    </p>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      value={searchTerm}
                      disabled={locked}
                      onChange={(event) => setSearchTerm(event.target.value)}
                      className={inputClass}
                      placeholder="Search approvals"
                    />
                    <select
                      value={statusFilter}
                      disabled={locked}
                      onChange={(event) => setStatusFilter(event.target.value)}
                      className={inputClass}
                    >
                      <option value="">All statuses</option>
                      <option value="PendingApproval">Pending</option>
                      <option value="Approved">Approved</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </div>
                </div>

                <ApprovalTable
                  approvals={approvals.data?.data ?? []}
                  selectedApprovalId={selectedApproval?.id ?? ""}
                  loading={approvals.isLoading}
                  locked={locked}
                  onSelect={setSelectedApprovalId}
                />
              </section>
            </section>

            <CommentSidebar
              approval={selectedApproval}
              locked={locked}
              currentUserLabel={
                currentUser.data?.fullName || currentUser.data?.email || "Reviewer"
              }
            />
          </div>
        </SoftGate>
      </section>
    </main>
  );
}

function RequestPanel({
  locked,
  contents,
  contentsLoading,
  brands,
  selectedBrandId,
  onBrandChange,
  approvers,
  approversLoading,
}: {
  locked: boolean;
  contents: ContentResponseDto[];
  contentsLoading: boolean;
  brands: { id: string; name: string }[];
  selectedBrandId: string;
  onBrandChange: (brandId: string) => void;
  approvers: { userId: string; userEmail: string; role: string }[];
  approversLoading: boolean;
}) {
  const createApproval = useCreateApproval();
  const [contentId, setContentId] = useState("");
  const [approverId, setApproverId] = useState("");
  const [notes, setNotes] = useState("");

  const selectedContent = useMemo(
    () => contents.find((content) => content.id === contentId),
    [contentId, contents],
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked || !contentId || !approverId) return;

    createApproval.mutate(
      {
        ContentId: contentId,
        ApproverId: approverId,
        Notes: notes.trim(),
      },
      {
        onSuccess: () => {
          setNotes("");
        },
      },
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-[var(--outline-variant)] bg-white p-5 shadow-sm"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold">Request Review</h2>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Uses the generic approval creation endpoint and marks the selected
            content as pending in the workspace flow.
          </p>
        </div>
        <Send className="size-5 text-[var(--color-primary)]" />
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <label>
          <span className="text-sm font-bold">Brand</span>
          <select
            value={selectedBrandId}
            disabled={locked}
            onChange={(event) => onBrandChange(event.target.value)}
            className={cn(inputClass, "mt-2")}
          >
            {brands.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="text-sm font-bold">Content</span>
          <select
            value={contentId}
            disabled={locked || contentsLoading}
            onChange={(event) => setContentId(event.target.value)}
            className={cn(inputClass, "mt-2")}
          >
            <option value="">
              {contentsLoading ? "Loading content..." : "Select content"}
            </option>
            {contents.map((content) => (
              <option key={content.id} value={content.id}>
                {content.title || content.textContent.slice(0, 48)}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="text-sm font-bold">Approver</span>
          <select
            value={approverId}
            disabled={locked || approversLoading}
            onChange={(event) => setApproverId(event.target.value)}
            className={cn(inputClass, "mt-2")}
          >
            <option value="">
              {approversLoading ? "Loading approvers..." : "Select approver"}
            </option>
            {approvers.map((approver) => (
              <option key={approver.userId} value={approver.userId}>
                {approver.userEmail} ({approver.role})
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="mt-4 block">
        <span className="text-sm font-bold">Reviewer notes</span>
        <textarea
          rows={3}
          value={notes}
          disabled={locked}
          onChange={(event) => setNotes(event.target.value)}
          className={cn(textareaClass, "mt-2")}
          placeholder="Add context for the reviewer"
        />
      </label>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-[var(--muted-foreground)]">
          {selectedContent
            ? `${selectedContent.status} -> PendingApproval after submission`
            : "Choose content and an approver to submit."}
        </p>
        {createApproval.isError ? (
          <p className="text-sm font-semibold text-[var(--color-error)]">
            {getApiErrorMessage(createApproval.error)}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={locked || createApproval.isPending || !contentId || !approverId}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white disabled:opacity-60"
        >
          {createApproval.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Send className="size-4" />
          )}
          Request review
        </button>
      </div>
    </form>
  );
}

function ApprovalTable({
  approvals,
  selectedApprovalId,
  loading,
  locked,
  onSelect,
}: {
  approvals: ApprovalResponseDto[];
  selectedApprovalId: string;
  loading: boolean;
  locked: boolean;
  onSelect: (approvalId: string) => void;
}) {
  const approve = useApproveApproval();
  const reject = useRejectApproval();

  if (loading) {
    return (
      <div className="grid place-items-center p-10">
        <Loader2 className="size-8 animate-spin text-[var(--color-primary)]" />
      </div>
    );
  }

  if (!approvals.length) {
    return (
      <div className="p-8 text-center text-sm text-[var(--muted-foreground)]">
        No approval requests found.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="bg-[var(--surface-container-low)] text-xs uppercase text-[var(--muted-foreground)]">
          <tr>
            <th className="px-5 py-3">Content</th>
            <th className="px-5 py-3">Approver</th>
            <th className="px-5 py-3">Status</th>
            <th className="px-5 py-3">Created</th>
            <th className="px-5 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {approvals.map((approval) => (
            <tr
              key={approval.id}
              className={cn(
                "border-t border-[var(--outline-variant)]",
                approval.id === selectedApprovalId && "bg-[var(--surface-container-low)]",
              )}
            >
              <td className="px-5 py-4">
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => onSelect(approval.id)}
                  className="text-left font-bold text-[var(--foreground)] disabled:cursor-not-allowed"
                >
                  {approval.contentTitle || approval.content?.title || "Untitled content"}
                </button>
                <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                  {approval.brandName || approval.content?.brandName || "No brand"}
                </p>
              </td>
              <td className="px-5 py-4 text-[var(--muted-foreground)]">
                {approval.approverName || approval.approverEmail || approval.approverUserId}
              </td>
              <td className="px-5 py-4">
                <StatusBadge status={approval.status} />
              </td>
              <td className="px-5 py-4 text-[var(--muted-foreground)]">
                {formatDate(approval.createdAt)}
              </td>
              <td className="px-5 py-4">
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    disabled={locked || approve.isPending || approval.status === "Approved"}
                    onClick={() =>
                      approve.mutate({
                        approvalId: approval.id,
                        notes: approval.notes ?? "",
                      })
                    }
                    className="inline-flex size-9 items-center justify-center rounded-full bg-[var(--color-primary)] text-white disabled:opacity-50"
                    title="Approve"
                  >
                    <CheckCircle2 className="size-4" />
                  </button>
                  <button
                    type="button"
                    disabled={locked || reject.isPending || approval.status === "Rejected"}
                    onClick={() =>
                      reject.mutate({
                        approvalId: approval.id,
                        notes: approval.notes ?? "",
                      })
                    }
                    className="inline-flex size-9 items-center justify-center rounded-full border border-[var(--color-error)] text-[var(--color-error)] disabled:opacity-50"
                    title="Reject"
                  >
                    <XCircle className="size-4" />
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

function CommentSidebar({
  approval,
  locked,
  currentUserLabel,
}: {
  approval: ApprovalResponseDto | null;
  locked: boolean;
  currentUserLabel: string;
}) {
  const appendComment = useAppendApprovalComment();
  const [comment, setComment] = useState("");
  const comments = parseApprovalNotes(approval?.notes);

  function handleComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked || !approval || !comment.trim()) return;

    appendComment.mutate(
      {
        approvalId: approval.id,
        currentNotes: approval.notes,
        author: currentUserLabel,
        body: comment,
        status: approval.status as "Draft" | "PendingApproval" | "Approved" | "Rejected" | "Published",
      },
      {
        onSuccess: () => setComment(""),
      },
    );
  }

  return (
    <aside className="rounded-xl border border-[var(--outline-variant)] bg-white shadow-sm">
      <div className="border-b border-[var(--outline-variant)] p-5">
        <div className="flex items-center gap-2">
          <MessageSquare className="size-5 text-[var(--color-primary)]" />
          <h2 className="text-lg font-bold">Feedback</h2>
        </div>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Comment entries are appended to the approval Notes field.
        </p>
      </div>

      {approval ? (
        <div className="p-5">
          <div className="rounded-lg bg-[var(--surface-container-low)] p-4">
            <p className="text-sm font-bold">
              {approval.contentTitle || approval.content?.title || "Selected approval"}
            </p>
            <p className="mt-1 text-xs text-[var(--muted-foreground)]">
              Reviewer: {approval.approverEmail || approval.approverName || "Assigned"}
            </p>
          </div>

          <div className="mt-5 space-y-3">
            {comments.length ? (
              comments.map((item) => (
                <article
                  key={item.id}
                  className="rounded-lg border border-[var(--outline-variant)] p-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-bold">{item.author}</p>
                    <span className="text-xs text-[var(--muted-foreground)]">
                      {formatDateTime(item.timestamp)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
                    {item.body}
                  </p>
                </article>
              ))
            ) : (
              <p className="rounded-lg border border-dashed border-[var(--outline-variant)] p-4 text-sm text-[var(--muted-foreground)]">
                No feedback recorded yet.
              </p>
            )}
          </div>

          <form onSubmit={handleComment} className="mt-5">
            <textarea
              rows={4}
              value={comment}
              disabled={locked}
              onChange={(event) => setComment(event.target.value)}
              className={textareaClass}
              placeholder="Add feedback"
            />
            {appendComment.isError ? (
              <p className="mt-2 text-sm font-semibold text-[var(--color-error)]">
                {getApiErrorMessage(appendComment.error)}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={locked || appendComment.isPending || !comment.trim()}
              className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white disabled:opacity-60"
            >
              {appendComment.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <MessageSquare className="size-4" />
              )}
              Add comment
            </button>
          </form>
        </div>
      ) : (
        <div className="p-8 text-center text-sm text-[var(--muted-foreground)]">
          Select an approval to view feedback.
        </div>
      )}
    </aside>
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
        <div className="absolute inset-0 z-20 flex min-h-[520px] items-start justify-center bg-[rgba(246,250,244,0.52)] px-4 py-20 backdrop-blur-[1px]">
          <div className="max-w-md rounded-xl border border-[var(--outline-variant)] bg-white p-6 text-center shadow-xl">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-[var(--color-secondary-container)] text-[var(--color-primary)]">
              <Lock className="size-5" />
            </span>
            <h2 className="mt-4 text-xl font-bold">Team plan required</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
              Free workspaces can preview the Approval Management layout. Upgrade
              to Team or Enterprise to unlock tables, reviewer actions, and comments.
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

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold",
        status === "Approved" &&
          "bg-[var(--color-secondary-container)] text-[var(--color-primary)]",
        status === "Rejected" &&
          "bg-[var(--color-error-container)] text-[var(--color-on-error-container)]",
        status !== "Approved" &&
          status !== "Rejected" &&
          "bg-[var(--surface-container-low)] text-[var(--muted-foreground)]",
      )}
    >
      {status === "Approved" ? (
        <CheckCircle2 className="size-3" />
      ) : status === "Rejected" ? (
        <XCircle className="size-3" />
      ) : (
        <Clock3 className="size-3" />
      )}
      {status}
    </span>
  );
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
  if (plan >= 2) return "Enterprise";
  if (plan === 1) return "Team";
  return "Free";
}

function formatDate(value?: string | null) {
  if (!value) return "No date";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function formatDateTime(value?: string | null) {
  if (!value) return "Saved";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}
