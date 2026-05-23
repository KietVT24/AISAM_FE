"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  FileImage,
  FileText,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { useBrands } from "@/features/brand/hooks/use-brand";
import { useContent } from "@/features/content/hooks/use-content";
import { useProfiles } from "@/features/dashboard/hooks/use-dashboard";
import {
  useDeletePost,
  usePublishedPosts,
} from "@/features/posts/hooks/use-posts";
import { getApiErrorMessage } from "@/lib/api/error";
import { cn } from "@/lib/utils";
import { parseImageUrls } from "@/services/content/content-service";
import { getPostLink } from "@/services/posts/posts-service";
import { useProfileStore } from "@/store/profile.store";
import type { ContentResponseDto, PostListItemDto } from "@/types";

const statusOptions = ["", "Published", "Rejected"];
const pageSize = 20;

export default function PublishedPostsPage() {
  const currentUser = useCurrentUser();
  const profiles = useProfiles(currentUser.data?.id);
  const activeProfileId = useProfileStore((state) => state.activeProfileId);
  const activeProfile = useProfileStore((state) => state.activeProfile);
  const setActiveProfile = useProfileStore((state) => state.setActiveProfile);
  const brands = useBrands(activeProfileId);
  const [selectedBrandId, setSelectedBrandId] = useState("");
  const [platform, setPlatform] = useState("");
  const [status, setStatus] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [selectedPost, setSelectedPost] = useState<PostListItemDto | null>(null);
  const brandIds = useMemo(
    () =>
      selectedBrandId
        ? [selectedBrandId]
        : (brands.data?.data.map((brand) => brand.id) ?? []),
    [brands.data?.data, selectedBrandId],
  );
  const posts = usePublishedPosts({
    profileId: activeProfileId,
    brandIds,
    status,
    page: 1,
    pageSize: 200,
  });

  const filteredPosts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return (posts.data?.data ?? [])
      .filter((post) => !post.isDeleted)
      .filter((post) => {
        if (!platform) return true;
        return post.integrationPlatform?.toLowerCase() === platform;
      })
      .filter((post) => {
        if (!query) return true;
        return [
          post.contentTitle,
          post.brandName,
          post.integrationAccountName,
          post.externalPostId,
        ]
          .filter(Boolean)
          .some((value) => value!.toLowerCase().includes(query));
      });
  }, [platform, posts.data?.data, searchTerm]);

  const pagedPosts = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredPosts.slice(start, start + pageSize);
  }, [filteredPosts, page]);
  const pageCount = Math.max(Math.ceil(filteredPosts.length / pageSize), 1);

  function handleProfileChange(profileId: string) {
    const nextProfile = profiles.data?.find((profile) => profile.id === profileId);
    setActiveProfile(nextProfile ?? null);
    setSelectedBrandId("");
    setPage(1);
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
          <select
            value={activeProfileId ?? ""}
            onChange={(event) => handleProfileChange(event.target.value)}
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
              Published history
            </p>
            <h1 className="mt-2 text-3xl font-bold">Published Posts</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted-foreground)]">
              Monitor content successfully posted from{" "}
              {activeProfile?.name ?? "the active profile"} to connected social
              channels.
            </p>
          </div>
          <Link
            href="/content/create"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white"
          >
            <Plus className="size-4" />
            Create Content
          </Link>
        </div>

        <section className="mt-6 grid gap-3 lg:grid-cols-[1.2fr_220px_260px_180px]">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[var(--outline)]" />
            <input
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setPage(1);
              }}
              placeholder="Search content, brand, page..."
              className="h-12 w-full rounded-full border border-[var(--outline)] bg-white pl-11 pr-4 text-sm outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[rgba(0,106,67,0.12)]"
            />
          </div>
          <select
            value={selectedBrandId}
            onChange={(event) => {
              setSelectedBrandId(event.target.value);
              setPage(1);
            }}
            className="h-12 rounded-full border border-[var(--outline)] bg-white px-4 text-sm font-semibold outline-none"
          >
            <option value="">All Brands</option>
            {brands.data?.data.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </select>
          <PlatformFilter value={platform} onChange={setPlatform} />
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className="h-12 rounded-full border border-[var(--outline)] bg-white px-4 text-sm font-semibold outline-none"
          >
            {statusOptions.map((item) => (
              <option key={item || "all"} value={item}>
                {item || "All statuses"}
              </option>
            ))}
          </select>
        </section>

        {posts.isLoading || brands.isLoading ? (
          <LoadingBlock />
        ) : !brandIds.length ? (
          <EmptyState
            title="Create a brand first"
            description="Published history is scoped to brand workspaces under the active profile."
          />
        ) : pagedPosts.length ? (
          <PublishedPostsTable
            posts={pagedPosts}
            page={page}
            pageCount={pageCount}
            totalCount={filteredPosts.length}
            onPageChange={setPage}
            onOpenDetail={setSelectedPost}
          />
        ) : (
          <EmptyState
            title="No published posts yet"
            description="Create and publish content to see it here once it is live on your social platforms."
          />
        )}
      </section>

      {selectedPost && activeProfileId ? (
        <PostDetailModal
          post={selectedPost}
          profileId={activeProfileId}
          onClose={() => setSelectedPost(null)}
        />
      ) : null}
    </main>
  );
}

function PublishedPostsTable({
  posts,
  page,
  pageCount,
  totalCount,
  onPageChange,
  onOpenDetail,
}: {
  posts: PostListItemDto[];
  page: number;
  pageCount: number;
  totalCount: number;
  onPageChange: (page: number) => void;
  onOpenDetail: (post: PostListItemDto) => void;
}) {
  return (
    <section className="mt-6 overflow-hidden rounded-xl border border-[var(--outline-variant)] bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] text-left">
          <thead className="bg-[var(--surface-container-low)]">
            <tr>
              <TableHead>Content</TableHead>
              <TableHead>Platform</TableHead>
              <TableHead>Brand</TableHead>
              <TableHead>Published Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead align="right">Actions</TableHead>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--outline-variant)]">
            {posts.map((post) => (
              <tr key={post.id} className="transition hover:bg-[var(--surface-container-low)]">
                <td className="px-5 py-4">
                  <p className="max-w-[360px] truncate font-bold">
                    {post.contentTitle || "Untitled content"}
                  </p>
                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                    #{post.contentId.slice(0, 8).toUpperCase()}
                  </p>
                </td>
                <td className="px-5 py-4">
                  <PlatformChip platform={post.integrationPlatform} account={post.integrationAccountName} />
                </td>
                <td className="px-5 py-4 text-sm font-semibold">
                  {post.brandName ?? "Brand"}
                </td>
                <td className="px-5 py-4 text-sm">{formatDateTime(post.publishedAt)}</td>
                <td className="px-5 py-4">
                  <StatusBadge status={post.status} />
                </td>
                <td className="px-5 py-4">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenDetail(post)}
                      className="grid size-9 place-items-center rounded-full text-[var(--color-primary)] hover:bg-[var(--surface-container-low)]"
                      aria-label="Open post details"
                    >
                      <FileText className="size-4" />
                    </button>
                    <OriginalPostAction post={post} compact />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col gap-3 border-t border-[var(--outline-variant)] px-5 py-4 text-sm text-[var(--muted-foreground)] sm:flex-row sm:items-center sm:justify-between">
        <span>
          Showing {(page - 1) * pageSize + 1}-{Math.min(page * pageSize, totalCount)} of {totalCount} results
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onPageChange(Math.max(page - 1, 1))}
            disabled={page <= 1}
            className="h-9 rounded-full border border-[var(--outline-variant)] px-4 font-bold text-[var(--color-primary)] disabled:opacity-50"
          >
            Previous
          </button>
          <span className="rounded-full bg-[var(--surface-container-low)] px-3 py-1 font-bold">
            {page}/{pageCount}
          </span>
          <button
            type="button"
            onClick={() => onPageChange(Math.min(page + 1, pageCount))}
            disabled={page >= pageCount}
            className="h-9 rounded-full border border-[var(--outline-variant)] px-4 font-bold text-[var(--color-primary)] disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}

function PostDetailModal({
  post,
  profileId,
  onClose,
}: {
  post: PostListItemDto;
  profileId: string;
  onClose: () => void;
}) {
  const content = useContent(post.contentId, profileId);
  const deletePost = useDeletePost();

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-black/35 px-5 py-8">
      <section className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-xl">
        <header className="sticky top-0 flex items-start justify-between gap-4 border-b border-[var(--outline-variant)] bg-white p-6">
          <div>
            <h2 className="text-2xl font-bold">
              {post.contentTitle || "Post Details"}
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              <PlatformChip platform={post.integrationPlatform} account={post.integrationAccountName} />
              <StatusBadge status={post.status} />
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-[var(--surface-container-low)]"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </header>

        <div className="grid gap-6 p-6 lg:grid-cols-[1fr_260px]">
          <section className="min-w-0">
            <h3 className="text-sm font-bold">Original Content</h3>
            {content.isLoading ? (
              <div className="mt-4 rounded-lg border border-[var(--outline-variant)] p-6 text-center">
                <Loader2 className="mx-auto size-6 animate-spin text-[var(--color-primary)]" />
              </div>
            ) : content.data ? (
              <ContentPreview content={content.data} />
            ) : (
              <div className="mt-4 rounded-lg border border-dashed border-[var(--outline-variant)] p-5 text-sm text-[var(--muted-foreground)]">
                Content preview could not be loaded.
              </div>
            )}
          </section>

          <aside className="space-y-4">
            <InfoRow label="Brand" value={post.brandName ?? "Not recorded"} />
            <InfoRow label="Published Date" value={formatDateTime(post.publishedAt)} />
            <InfoRow label="Post ID" value={post.externalPostId || "Not available"} />
            <OriginalPostAction post={post} />
            <Link
              href={`/content/${post.contentId}`}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[var(--outline)] px-4 text-sm font-bold text-[var(--color-primary)]"
            >
              View Content
              <ArrowRight className="size-4" />
            </Link>
            <button
              type="button"
              onClick={() => deletePost.mutate({ postId: post.id, profileId })}
              disabled={deletePost.isPending}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[var(--color-error)] px-4 text-sm font-bold text-[var(--color-error)] disabled:opacity-60"
            >
              {deletePost.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Trash2 className="size-4" />
              )}
              Delete Post
            </button>
            {deletePost.isError ? (
              <p className="text-sm font-semibold text-[var(--color-error)]">
                {getApiErrorMessage(deletePost.error)}
              </p>
            ) : null}
            {deletePost.isSuccess ? (
              <p className="rounded-lg bg-[var(--color-secondary-container)] px-3 py-2 text-sm font-semibold text-[var(--color-primary)]">
                Post deleted.
              </p>
            ) : null}
          </aside>
        </div>
      </section>
    </div>
  );
}

function ContentPreview({ content }: { content: ContentResponseDto }) {
  const images = parseImageUrls(content.imageUrl);

  return (
    <article className="mt-4 rounded-lg border border-[var(--outline-variant)] bg-[var(--surface-container-low)] p-5">
      <p className="font-bold">{content.title || "Untitled content"}</p>
      <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[var(--muted-foreground)]">
        {content.textContent || "No text recorded yet."}
      </p>
      {images.length ? (
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {images.slice(0, 4).map((src) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={src}
              src={src}
              alt=""
              className="aspect-video rounded-lg object-cover"
            />
          ))}
        </div>
      ) : content.videoUrl ? (
        <div className="mt-4 rounded-lg bg-white p-4 text-sm font-semibold text-[var(--color-primary)]">
          Video: {content.videoUrl}
        </div>
      ) : (
        <div className="mt-4 flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
          <FileImage className="size-4" />
          No media attached.
        </div>
      )}
    </article>
  );
}

function PlatformFilter({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex h-12 items-center rounded-full border border-[var(--outline)] bg-white p-1">
      <button
        type="button"
        onClick={() => onChange("")}
        className={platformButtonClass(value === "")}
      >
        All Platforms
      </button>
      <button
        type="button"
        onClick={() => onChange("facebook")}
        className={platformButtonClass(value === "facebook")}
      >
        Facebook
      </button>
      <button
        type="button"
        disabled
        className="h-full rounded-full px-3 text-xs font-bold text-[var(--outline)]"
      >
        Instagram Dev
      </button>
    </div>
  );
}

function PlatformChip({
  platform,
  account,
}: {
  platform?: string | null;
  account?: string | null;
}) {
  const normalized = platform?.toLowerCase() ?? "facebook";

  return (
    <div>
      <span className="inline-flex items-center gap-2 rounded-full bg-[var(--color-secondary-container)] px-3 py-1 text-xs font-bold text-[var(--color-primary)]">
        <CheckCircle2 className="size-3.5" />
        {titleCase(normalized)}
      </span>
      {account ? (
        <p className="mt-1 text-xs text-[var(--muted-foreground)]">{account}</p>
      ) : null}
    </div>
  );
}

function OriginalPostAction({
  post,
  compact = false,
}: {
  post: PostListItemDto;
  compact?: boolean;
}) {
  const href = getPostLink(post);
  const className = compact
    ? "grid size-9 place-items-center rounded-full text-[var(--color-primary)] hover:bg-[var(--surface-container-low)]"
    : "inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-4 text-sm font-bold text-white";

  if (!href) {
    return (
      <span
        className={cn(
          className,
          "cursor-not-allowed bg-[var(--surface-container-high)] text-[var(--outline)] hover:bg-[var(--surface-container-high)]",
        )}
        aria-disabled="true"
        title="Original post link is unavailable"
      >
        <ExternalLink className="size-4" />
        {!compact ? "Original unavailable" : null}
      </span>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={className}
      title="View original post"
    >
      <ExternalLink className="size-4" />
      {!compact ? "View Original Post" : null}
    </a>
  );
}

function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  const isPublished = normalized === "published";

  return (
    <span
      className={cn(
        "inline-flex rounded-full px-3 py-1 text-xs font-bold",
        isPublished
          ? "bg-[var(--color-secondary-container)] text-[var(--color-primary)]"
          : "bg-[var(--color-error-container)] text-[var(--color-on-error-container)]",
      )}
    >
      {status || "Unknown"}
    </span>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-[var(--outline-variant)] bg-[var(--surface-container-low)] p-4">
      <p className="text-xs font-bold uppercase text-[var(--outline)]">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold">{value}</p>
    </div>
  );
}

function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <section className="mt-6 rounded-xl border border-dashed border-[var(--outline-variant)] bg-white p-8 text-center">
      <AlertCircle className="mx-auto size-10 text-[var(--color-primary)]" />
      <h2 className="mt-4 text-xl font-bold">{title}</h2>
      <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[var(--muted-foreground)]">
        {description}
      </p>
      <Link
        href="/content/create"
        className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white"
      >
        <Plus className="size-4" />
        Create Content
      </Link>
    </section>
  );
}

function LoadingBlock() {
  return (
    <section className="mt-6 rounded-xl border border-[var(--outline-variant)] bg-white p-8 text-center">
      <Loader2 className="mx-auto size-8 animate-spin text-[var(--color-primary)]" />
      <p className="mt-3 text-sm font-semibold text-[var(--muted-foreground)]">
        Loading published posts...
      </p>
    </section>
  );
}

function TableHead({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <th
      className={cn(
        "px-5 py-4 text-xs font-bold uppercase tracking-[0.08em] text-[var(--muted-foreground)]",
        align === "right" && "text-right",
      )}
    >
      {children}
    </th>
  );
}

function platformButtonClass(active: boolean) {
  return cn(
    "h-full rounded-full px-3 text-xs font-bold transition",
    active
      ? "bg-[var(--color-secondary-container)] text-[var(--color-primary)]"
      : "text-[var(--muted-foreground)] hover:bg-[var(--surface-container-low)]",
  );
}

function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Awaiting date";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function titleCase(value: string) {
  return value ? value.charAt(0).toUpperCase() + value.slice(1).toLowerCase() : value;
}
