"use client";

import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  FileImage,
  FileText,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Video,
} from "lucide-react";
import Link from "next/link";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { useBrands } from "@/features/brand/hooks/use-brand";
import { useContents } from "@/features/content/hooks/use-content";
import { useProfiles } from "@/features/dashboard/hooks/use-dashboard";
import { cn } from "@/lib/utils";
import { parseImageUrls } from "@/services/content/content-service";
import { useProfileStore } from "@/store/profile.store";
import type { ContentResponseDto } from "@/types";

const statusOptions = ["", "Draft", "Approved", "Published", "Rejected"];
const typeOptions = [
  { label: "All types", value: "" },
  { label: "Text", value: "TextOnly" },
  { label: "Image", value: "ImageText" },
  { label: "Video", value: "VideoText" },
];

export default function ContentManagementPage() {
  const currentUser = useCurrentUser();
  const profiles = useProfiles(currentUser.data?.id);
  const activeProfileId = useProfileStore((state) => state.activeProfileId);
  const activeProfile = useProfileStore((state) => state.activeProfile);
  const setActiveProfile = useProfileStore((state) => state.setActiveProfile);
  const brands = useBrands(activeProfileId);
  const [selectedBrandId, setSelectedBrandId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [status, setStatus] = useState("");
  const [adType, setAdType] = useState("");
  const effectiveBrandId = selectedBrandId || brands.data?.data[0]?.id || "";
  const contents = useContents({
    profileId: activeProfileId,
    brandId: effectiveBrandId,
    searchTerm,
    status,
    adType,
  });

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <header className="sticky top-0 z-40 border-b border-[var(--outline-variant)] bg-[rgba(246,250,244,0.92)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link href="/dashboard" className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-lg bg-[var(--color-primary)] text-white">
              <Sparkles className="size-5" />
            </span>
            <span className="text-xl font-bold text-[var(--color-primary)]">
              AISAM
            </span>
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
              Content workspace
            </p>
            <h1 className="mt-2 text-3xl font-bold">Content Management</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted-foreground)]">
              Draft, edit, and publish Facebook-ready content for{" "}
              {activeProfile?.name ?? "the active profile"}.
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

        <div className="mt-6 grid gap-3 lg:grid-cols-[1.2fr_220px_180px_180px]">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[var(--outline)]" />
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search title or body..."
              className="h-12 w-full rounded-full border border-[var(--outline)] bg-white pl-11 pr-4 text-sm outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[rgba(0,106,67,0.12)]"
            />
          </div>
          <select
            value={effectiveBrandId}
            onChange={(event) => setSelectedBrandId(event.target.value)}
            className="h-12 rounded-full border border-[var(--outline)] bg-white px-4 text-sm font-semibold outline-none"
          >
            {brands.data?.data.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="h-12 rounded-full border border-[var(--outline)] bg-white px-4 text-sm font-semibold outline-none"
          >
            {statusOptions.map((item) => (
              <option key={item || "all"} value={item}>
                {item || "All statuses"}
              </option>
            ))}
          </select>
          <select
            value={adType}
            onChange={(event) => setAdType(event.target.value)}
            className="h-12 rounded-full border border-[var(--outline)] bg-white px-4 text-sm font-semibold outline-none"
          >
            {typeOptions.map((item) => (
              <option key={item.value || "all"} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        {brands.isLoading || contents.isLoading ? (
          <LoadingBlock />
        ) : !effectiveBrandId ? (
          <EmptyState
            title="Create a brand first"
            description="Content must be scoped to a brand workspace."
          />
        ) : contents.data?.data.length ? (
          <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {contents.data.data.map((content) => (
              <ContentCard key={content.id} content={content} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No content recorded yet"
            description="Create a manual draft or generate a local AI preview to start."
          />
        )}
      </section>
    </main>
  );
}

function ContentCard({ content }: { content: ContentResponseDto }) {
  const images = parseImageUrls(content.imageUrl);
  const Icon = content.adType === "VideoText" ? Video : content.adType === "ImageText" ? FileImage : FileText;

  return (
    <article className="overflow-hidden rounded-xl border border-[var(--outline-variant)] bg-white shadow-sm transition hover:border-[var(--color-primary)]">
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <span className="grid size-11 place-items-center rounded-lg bg-[var(--surface-container-low)] text-[var(--color-primary)]">
            <Icon className="size-5" />
          </span>
          <StatusBadge status={content.status} />
        </div>
        <h2 className="mt-4 line-clamp-2 text-lg font-bold">
          {content.title || "Untitled content"}
        </h2>
        <p className="mt-2 line-clamp-4 text-sm leading-6 text-[var(--muted-foreground)]">
          {content.textContent || "No text recorded yet."}
        </p>
        {images[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={images[0]}
            alt=""
            className="mt-4 aspect-video w-full rounded-lg object-cover"
          />
        ) : null}
      </div>
      <div className="flex items-center justify-between gap-4 border-t border-[var(--outline-variant)] bg-[var(--surface-container-low)] p-4">
        <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--muted-foreground)]">
          <CalendarDays className="size-4" />
          {formatDate(content.updatedAt)}
        </span>
        <Link
          href={`/content/${content.id}`}
          className="inline-flex items-center gap-2 text-sm font-bold text-[var(--color-primary)]"
        >
          Open
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </article>
  );
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "rounded-full px-3 py-1 text-xs font-bold",
        status === "Published" && "bg-[var(--color-secondary-container)] text-[var(--color-primary)]",
        status === "Rejected" && "bg-[var(--color-error-container)] text-[var(--color-on-error-container)]",
        status !== "Published" &&
          status !== "Rejected" &&
          "bg-[var(--surface-container-low)] text-[var(--muted-foreground)]",
      )}
    >
      {status}
    </span>
  );
}

function LoadingBlock() {
  return (
    <div className="mt-6 rounded-xl border border-[var(--outline-variant)] bg-white p-8 text-center">
      <Loader2 className="mx-auto size-8 animate-spin text-[var(--color-primary)]" />
      <p className="mt-3 text-sm font-semibold text-[var(--muted-foreground)]">
        Loading content...
      </p>
    </div>
  );
}

function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <section className="mt-6 rounded-xl border border-dashed border-[var(--outline-variant)] bg-white p-8 text-center">
      <AlertCircle className="mx-auto size-10 text-[var(--color-primary)]" />
      <h2 className="mt-4 text-xl font-bold">{title}</h2>
      <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[var(--muted-foreground)]">
        {description}
      </p>
    </section>
  );
}

function formatDate(value?: string | null) {
  if (!value) return "Awaiting statistics";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}
