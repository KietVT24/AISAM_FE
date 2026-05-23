"use client";

import { FormEvent, useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  CalendarDays,
  FileText,
  ImageIcon,
  Loader2,
  Network,
  Package,
  Save,
  Sparkles,
  Tags,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import {
  useBrand,
  useBrandContents,
  useUpdateBrand,
} from "@/features/brand/hooks/use-brand";
import { useProfiles } from "@/features/dashboard/hooks/use-dashboard";
import { cn } from "@/lib/utils";
import { useProfileStore } from "@/store/profile.store";
import type { BrandResponseDto, ContentResponseDto } from "@/types";

const tabs = ["products", "content", "connections"] as const;
type DetailTab = (typeof tabs)[number];
const inputClass =
  "h-11 w-full rounded-lg border border-[var(--outline)] bg-white px-3 text-sm outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[rgba(0,106,67,0.12)]";
const textareaClass =
  "w-full rounded-lg border border-[var(--outline)] bg-white px-3 py-2 text-sm leading-6 outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[rgba(0,106,67,0.12)]";

export default function BrandDetailsPage() {
  const params = useParams<{ id: string }>();
  const brandId = params.id;
  const currentUser = useCurrentUser();
  useProfiles(currentUser.data?.id);
  const activeProfile = useProfileStore((state) => state.activeProfile);
  const activeProfileId = useProfileStore((state) => state.activeProfileId);
  const brand = useBrand(brandId, activeProfileId);
  const contents = useBrandContents(brandId, activeProfileId);
  const updateBrand = useUpdateBrand(brandId);
  const [activeTab, setActiveTab] = useState<DetailTab>("products");
  const [form, setForm] = useState({
    name: "",
    description: "",
    slogan: "",
    targetAudience: "",
    usp: "",
  });

  useEffect(() => {
    if (!brand.data) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setForm({
      name: brand.data.name ?? "",
      description: brand.data.description ?? "",
      slogan: brand.data.slogan ?? "",
      targetAudience: brand.data.targetAudience ?? "",
      usp: brand.data.usp ?? "",
    });
  }, [brand.data]);

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!activeProfileId || !form.name.trim()) {
      return;
    }

    updateBrand.mutate({
      payload: {
        profileId: activeProfileId,
        name: form.name.trim(),
        description: form.description,
        slogan: form.slogan,
        targetAudience: form.targetAudience,
        usp: form.usp,
      },
    });
  }

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <header className="sticky top-0 z-40 border-b border-[var(--outline-variant)] bg-[rgba(246,250,244,0.92)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link
            href="/brands"
            className="inline-flex items-center gap-2 text-sm font-bold text-[var(--color-primary)]"
          >
            <ArrowLeft className="size-4" />
            Brands
          </Link>
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--muted-foreground)]">
            <Sparkles className="size-4 text-[var(--color-primary)]" />
            {activeProfile?.name ?? "Active profile"}
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        {brand.isLoading ? (
          <LoadingBlock />
        ) : brand.isError || !brand.data ? (
          <EmptyState
            icon={<ImageIcon className="size-9" />}
            title="Brand not available"
            description="The selected brand could not be loaded for the active profile."
          />
        ) : (
          <form onSubmit={handleSave}>
            <BrandHeader brand={brand.data} />

            <div className="mt-8 grid gap-5 lg:grid-cols-[280px_1fr]">
              <aside className="space-y-4">
                <InfoPanel title="Identity settings">
                  <Field label="Brand name">
                    <input
                      required
                      maxLength={255}
                      value={form.name}
                      onChange={(event) =>
                        setForm((value) => ({ ...value, name: event.target.value }))
                      }
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Description">
                    <textarea
                      maxLength={2000}
                      rows={4}
                      value={form.description}
                      onChange={(event) =>
                        setForm((value) => ({
                          ...value,
                          description: event.target.value,
                        }))
                      }
                      className={textareaClass}
                    />
                  </Field>
                  <Field label="Slogan">
                    <input
                      maxLength={255}
                      value={form.slogan}
                      onChange={(event) =>
                        setForm((value) => ({
                          ...value,
                          slogan: event.target.value,
                        }))
                      }
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Audience">
                    <textarea
                      rows={3}
                      value={form.targetAudience}
                      onChange={(event) =>
                        setForm((value) => ({
                          ...value,
                          targetAudience: event.target.value,
                        }))
                      }
                      className={textareaClass}
                    />
                  </Field>
                  <Field label="USP">
                    <textarea
                      rows={3}
                      value={form.usp}
                      onChange={(event) =>
                        setForm((value) => ({ ...value, usp: event.target.value }))
                      }
                      className={textareaClass}
                    />
                  </Field>
                  {updateBrand.isError ? (
                    <p className="text-sm font-semibold text-[var(--color-error)]">
                      Unable to save changes.
                    </p>
                  ) : null}
                  {updateBrand.isSuccess ? (
                    <p className="text-sm font-semibold text-[var(--color-primary)]">
                      Brand changes saved.
                    </p>
                  ) : null}
                  <button
                    type="submit"
                    disabled={updateBrand.isPending || !activeProfileId}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {updateBrand.isPending ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="size-4" />
                        Save changes
                      </>
                    )}
                  </button>
                </InfoPanel>
                <InfoPanel title="Workspace metrics">
                  <MetricRow icon={<Tags />} label="Products" value={brand.data.productsCount} />
                  <MetricRow icon={<FileText />} label="Content" value={brand.data.contentsCount} />
                </InfoPanel>
              </aside>

              <section className="min-w-0">
                <div className="flex gap-2 overflow-x-auto border-b border-[var(--outline-variant)]">
                  {tabs.map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveTab(tab)}
                      className={cn(
                        "h-11 shrink-0 border-b-2 px-4 text-sm font-bold capitalize transition",
                        activeTab === tab
                          ? "border-[var(--color-primary)] text-[var(--color-primary)]"
                          : "border-transparent text-[var(--muted-foreground)]",
                      )}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                <div className="pt-5">
                  {activeTab === "products" ? (
                    <EmptyState
                      icon={<Package className="size-9" />}
                      title="No products recorded yet"
                      description="Product data is not available for this brand yet. The workspace is ready for the Product flow integration."
                    />
                  ) : null}

                  {activeTab === "content" ? (
                    <ContentPanel
                      isLoading={contents.isLoading}
                      items={contents.data?.data ?? []}
                    />
                  ) : null}

                  {activeTab === "connections" ? (
                    <EmptyState
                      icon={<Network className="size-9" />}
                      title="No social connections yet"
                      description="Connect social targets later to publish and measure brand content from this workspace."
                    />
                  ) : null}
                </div>
              </section>
            </div>
          </form>
        )}
      </section>
    </main>
  );
}

function BrandHeader({ brand }: { brand: BrandResponseDto }) {
  return (
    <section className="rounded-xl border border-[var(--outline-variant)] bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 gap-4">
          <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-[var(--surface-container-low)] text-[var(--color-primary)]">
            {brand.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={brand.logoUrl} alt="" className="size-full object-cover" />
            ) : (
              <ImageIcon className="size-8" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="break-words text-3xl font-bold">{brand.name}</h1>
              <span className="rounded-full bg-[var(--color-secondary-container)] px-3 py-1 text-xs font-bold text-[var(--color-primary)]">
                Active
              </span>
            </div>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--muted-foreground)]">
              {brand.description || "No description recorded yet."}
            </p>
            <div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold text-[var(--muted-foreground)]">
              <span className="inline-flex items-center gap-2">
                <CalendarDays className="size-4" />
                Updated {formatDate(brand.updatedAt || brand.createdAt)}
              </span>
              <span className="inline-flex items-center gap-2">
                <Users className="size-4" />
                Scoped to active profile
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ContentPanel({
  isLoading,
  items,
}: {
  isLoading: boolean;
  items: ContentResponseDto[];
}) {
  if (isLoading) {
    return <LoadingBlock />;
  }

  if (!items.length) {
    return (
      <EmptyState
        icon={<FileText className="size-9" />}
        title="No content recorded yet"
        description="Generated and scheduled content for this brand will appear here."
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--outline-variant)] bg-white">
      <div className="grid grid-cols-[1fr_auto] gap-4 border-b border-[var(--outline-variant)] bg-[var(--surface-container-low)] px-4 py-3 text-xs font-bold uppercase text-[var(--outline)]">
        <span>Content</span>
        <span>Status</span>
      </div>
      {items.map((item) => (
        <article
          key={item.id}
          className="grid grid-cols-[1fr_auto] gap-4 border-b border-[var(--outline-variant)] px-4 py-4 last:border-b-0"
        >
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">
              {item.title || item.textContent || "Untitled content"}
            </p>
            <p className="mt-1 text-xs text-[var(--muted-foreground)]">
              Updated {formatDate(item.updatedAt || item.createdAt)}
            </p>
          </div>
          <span className="h-7 rounded-full bg-[var(--surface-container-low)] px-3 py-1 text-xs font-bold text-[var(--color-primary)]">
            {item.status}
          </span>
        </article>
      ))}
    </div>
  );
}

function InfoPanel({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-[var(--outline-variant)] bg-white p-5 shadow-sm">
      <h2 className="text-sm font-bold">{title}</h2>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-xs font-bold uppercase text-[var(--outline)]">
        {label}
      </span>
      <div className="mt-2">{children}</div>
    </label>
  );
}

function MetricRow({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--muted-foreground)] [&>svg]:size-4">
        {icon}
        {label}
      </span>
      <span className="text-sm font-bold">{value}</span>
    </div>
  );
}

function EmptyState({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <section className="rounded-xl border border-dashed border-[var(--outline-variant)] bg-white p-8 text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-[var(--surface-container-low)] text-[var(--color-primary)]">
        {icon}
      </span>
      <h2 className="mt-4 text-xl font-bold">{title}</h2>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-[var(--muted-foreground)]">
        {description}
      </p>
    </section>
  );
}

function LoadingBlock() {
  return (
    <div className="rounded-xl border border-[var(--outline-variant)] bg-white p-8 text-center">
      <Loader2 className="mx-auto size-8 animate-spin text-[var(--color-primary)]" />
      <p className="mt-3 text-sm font-semibold text-[var(--muted-foreground)]">
        Loading brand workspace...
      </p>
    </div>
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
