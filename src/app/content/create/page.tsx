"use client";

import { FormEvent, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  Bot,
  CheckCircle2,
  FileImage,
  FileText,
  Loader2,
  Lock,
  Send,
  Sparkles,
  Upload,
  Video,
} from "lucide-react";
import Link from "next/link";
import { useBrands } from "@/features/brand/hooks/use-brand";
import {
  useBrandSocialIntegrations,
  useCreateContent,
} from "@/features/content/hooks/use-content";
import { useDashboardOverview } from "@/features/dashboard/hooks/use-dashboard";
import { getApiErrorMessage } from "@/lib/api/error";
import { cn } from "@/lib/utils";
import { stripText } from "@/services/content/content-service";
import { useProfileStore } from "@/store/profile.store";
import type { ContentAdType, SubscriptionResponseDto } from "@/types";

const inputClass =
  "h-11 w-full rounded-lg border border-[var(--outline)] bg-white px-3 text-sm outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[rgba(0,106,67,0.12)]";
const textareaClass =
  "w-full rounded-lg border border-[var(--outline)] bg-white px-3 py-2 text-sm leading-6 outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[rgba(0,106,67,0.12)]";

const adTypes: Array<{ label: string; value: ContentAdType; icon: typeof FileText }> = [
  { label: "Text", value: 0, icon: FileText },
  { label: "Image", value: 1, icon: FileImage },
  { label: "Video", value: 2, icon: Video },
];

export default function CreateContentPage() {
  const activeProfileId = useProfileStore((state) => state.activeProfileId);
  const activeProfile = useProfileStore((state) => state.activeProfile);
  const brands = useBrands(activeProfileId);
  const overview = useDashboardOverview(activeProfileId);
  const [mode, setMode] = useState<"manual" | "ai">("manual");
  const [brandId, setBrandId] = useState("");
  const effectiveBrandId = brandId || brands.data?.data[0]?.id || "";
  const integrations = useBrandSocialIntegrations(effectiveBrandId, activeProfileId);
  const createContent = useCreateContent();
  const [title, setTitle] = useState("");
  const [textContent, setTextContent] = useState("");
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiPreview, setAiPreview] = useState("");
  const [adType, setAdType] = useState<ContentAdType>(0);
  const [styleDescription, setStyleDescription] = useState("");
  const [contextDescription, setContextDescription] = useState("");
  const [representativeCharacter, setRepresentativeCharacter] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [publishImmediately, setPublishImmediately] = useState(false);
  const [integrationId, setIntegrationId] = useState("");
  const [showQuotaModal, setShowQuotaModal] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const imagePreviews = useMemo(
    () => imageFiles.map((file) => URL.createObjectURL(file)),
    [imageFiles],
  );
  const quotaExhausted = isAiQuotaExhausted(overview.data?.subscription);

  function generateMockPreview(ignoreQuota = false) {
    if (quotaExhausted && !ignoreQuota) {
      setShowQuotaModal(true);
      return;
    }

    setIsGenerating(true);
    window.setTimeout(() => {
      const brand = brands.data?.data.find((item) => item.id === effectiveBrandId);
      const base =
        aiPrompt ||
        contextDescription ||
        "Launch a concise campaign post for this brand.";
      setAiPreview(
        [
          `${title || "New campaign idea"}`,
          "",
          `For ${brand?.name ?? "this brand"}: ${base}`,
          "",
          styleDescription
            ? `Tone: ${styleDescription}.`
            : "Tone: clear, confident, and conversion-focused.",
          representativeCharacter
            ? `Perspective: ${representativeCharacter}.`
            : "Perspective: helpful brand voice.",
        ].join("\n"),
      );
      setIsGenerating(false);
    }, 650);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!activeProfileId || !effectiveBrandId) return;

    const body = stripText(mode === "ai" ? aiPreview : textContent);
    if (!body) return;

    createContent.mutate({
      imageFiles,
      payload: {
        profileId: activeProfileId,
        brandId: effectiveBrandId,
        adType,
        title: stripText(title),
        textContent: body,
        videoUrl: adType === 2 ? videoUrl : undefined,
        styleDescription: stripText(styleDescription),
        contextDescription: stripText(contextDescription),
        representativeCharacter: stripText(representativeCharacter),
        publishImmediately,
        integrationId: publishImmediately ? integrationId : undefined,
      },
    });
  }

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <header className="border-b border-[var(--outline-variant)] bg-[rgba(246,250,244,0.92)]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link
            href="/content"
            className="inline-flex items-center gap-2 text-sm font-bold text-[var(--color-primary)]"
          >
            <ArrowLeft className="size-4" />
            Content
          </Link>
          <span className="text-sm font-semibold text-[var(--muted-foreground)]">
            {activeProfile?.name ?? "Active profile"}
          </span>
        </div>
      </header>

      <form
        onSubmit={handleSubmit}
        className="mx-auto grid max-w-7xl gap-6 px-5 py-8 lg:grid-cols-[1fr_340px] sm:px-8"
      >
        <section className="min-w-0 rounded-xl border border-[var(--outline-variant)] bg-white p-6 shadow-sm">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setMode("manual")}
              className={modeButtonClass(mode === "manual")}
            >
              <FileText className="size-4" />
              Manual Studio
            </button>
            <button
              type="button"
              onClick={() => setMode("ai")}
              className={modeButtonClass(mode === "ai")}
            >
              <Bot className="size-4" />
              AI Preview
            </button>
          </div>

          {createContent.isError ? (
            <div className="mt-5 rounded-lg border border-[var(--color-error)] bg-[var(--color-error-container)] px-4 py-3 text-sm text-[var(--color-on-error-container)]">
              {getApiErrorMessage(createContent.error)}
            </div>
          ) : null}

          <div className="mt-6 grid gap-5">
            <label>
              <span className="text-sm font-bold">Title</span>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className={cn(inputClass, "mt-2")}
                placeholder="Campaign launch post"
              />
            </label>

            {mode === "manual" ? (
              <label>
                <span className="text-sm font-bold">Plain text content</span>
                <div className="mt-2 flex gap-2 rounded-t-lg border border-b-0 border-[var(--outline)] bg-[var(--surface-container-low)] px-3 py-2 text-xs font-semibold text-[var(--muted-foreground)]">
                  <span className="inline-flex items-center gap-1 opacity-60">
                    <Lock className="size-3" />
                    Formatting disabled
                  </span>
                </div>
                <textarea
                  required
                  rows={13}
                  value={textContent}
                  onChange={(event) => setTextContent(event.target.value)}
                  className={cn(textareaClass, "rounded-t-none")}
                  placeholder="Write a Facebook-ready caption..."
                />
              </label>
            ) : (
              <div className="space-y-5">
                <label>
                  <span className="text-sm font-bold">AI prompt</span>
                  <textarea
                    rows={5}
                    value={aiPrompt}
                    onChange={(event) => setAiPrompt(event.target.value)}
                    className={cn(textareaClass, "mt-2")}
                    placeholder="Describe what the post should communicate..."
                  />
                </label>
                <button
                  type="button"
                  onClick={() => generateMockPreview()}
                  disabled={isGenerating}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white disabled:opacity-60"
                >
                  {isGenerating ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Sparkles className="size-4" />
                  )}
                  Generate local preview
                </button>
                <label>
                  <span className="text-sm font-bold">Local preview</span>
                  <textarea
                    required
                    rows={11}
                    value={aiPreview}
                    onChange={(event) => setAiPreview(event.target.value)}
                    className={cn(textareaClass, "mt-2")}
                    placeholder="Generated preview will appear here. Edit before saving."
                  />
                </label>
              </div>
            )}
          </div>
        </section>

        <aside className="space-y-5">
          <Panel title="Workspace">
            <label>
              <span className="text-xs font-bold uppercase text-[var(--outline)]">
                Brand
              </span>
              <select
                value={effectiveBrandId}
                onChange={(event) => {
                  setBrandId(event.target.value);
                  setIntegrationId("");
                }}
                className={cn(inputClass, "mt-2")}
              >
                {brands.data?.data.map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {adTypes.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setAdType(item.value)}
                    className={cn(
                      "flex h-20 flex-col items-center justify-center gap-2 rounded-lg border text-xs font-bold",
                      adType === item.value
                        ? "border-[var(--color-primary)] bg-[var(--color-secondary-container)] text-[var(--color-primary)]"
                        : "border-[var(--outline-variant)] bg-white text-[var(--muted-foreground)]",
                    )}
                  >
                    <Icon className="size-5" />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </Panel>

          <Panel title="Media">
            {adType === 1 ? (
              <>
                <label className="grid cursor-pointer place-items-center rounded-lg border-2 border-dashed border-[var(--outline)] bg-[var(--surface-container-low)] p-5 text-center text-sm font-semibold text-[var(--color-primary)]">
                  <Upload className="mb-2 size-6" />
                  Upload images
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    multiple
                    className="sr-only"
                    onChange={(event) =>
                      setImageFiles(Array.from(event.target.files ?? []))
                    }
                  />
                </label>
                {imagePreviews.length ? (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {imagePreviews.map((src) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={src}
                        src={src}
                        alt=""
                        className="aspect-square rounded-lg object-cover"
                      />
                    ))}
                  </div>
                ) : null}
              </>
            ) : adType === 2 ? (
              <label>
                <span className="text-xs font-bold uppercase text-[var(--outline)]">
                  Video URL
                </span>
                <input
                  value={videoUrl}
                  onChange={(event) => setVideoUrl(event.target.value)}
                  className={cn(inputClass, "mt-2")}
                  placeholder="https://..."
                />
              </label>
            ) : (
              <p className="text-sm text-[var(--muted-foreground)]">
                Text-only content does not require media.
              </p>
            )}
          </Panel>

          <Panel title="Context">
            <textarea
              rows={3}
              value={styleDescription}
              onChange={(event) => setStyleDescription(event.target.value)}
              className={textareaClass}
              placeholder="Tone and style"
            />
            <textarea
              rows={3}
              value={contextDescription}
              onChange={(event) => setContextDescription(event.target.value)}
              className={cn(textareaClass, "mt-3")}
              placeholder="Campaign context"
            />
            <input
              value={representativeCharacter}
              onChange={(event) => setRepresentativeCharacter(event.target.value)}
              className={cn(inputClass, "mt-3")}
              placeholder="Representative character"
            />
          </Panel>

          <Panel title="Publish">
            <label className="flex items-center justify-between gap-3 text-sm font-bold">
              Publish immediately
              <input
                type="checkbox"
                checked={publishImmediately}
                onChange={(event) => setPublishImmediately(event.target.checked)}
                className="size-5 rounded border-[var(--outline)] text-[var(--color-primary)]"
              />
            </label>
            {publishImmediately ? (
              <select
                value={integrationId}
                onChange={(event) => setIntegrationId(event.target.value)}
                className={cn(inputClass, "mt-3")}
              >
                <option value="">Select Facebook page</option>
                {integrations.data?.map((integration) => (
                  <option key={integration.id} value={integration.id}>
                    {integration.name || integration.socialAccountName || integration.externalId}
                  </option>
                ))}
              </select>
            ) : null}
            <button
              type="submit"
              disabled={
                createContent.isPending ||
                !effectiveBrandId ||
                (publishImmediately && !integrationId)
              }
              className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {createContent.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : publishImmediately ? (
                <Send className="size-4" />
              ) : (
                <CheckCircle2 className="size-4" />
              )}
              {publishImmediately ? "Publish now" : "Confirm & Save Draft"}
            </button>
          </Panel>
        </aside>
      </form>

      {showQuotaModal ? (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-black/35 px-5">
          <section className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <Lock className="size-10 text-[var(--color-primary)]" />
            <h2 className="mt-4 text-2xl font-bold">AI quota exhausted</h2>
            <p className="mt-3 text-sm leading-6 text-[var(--muted-foreground)]">
              Your current plan has no remaining AI content quota today. You can
              continue and let the backend make the final decision.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowQuotaModal(false)}
                className="h-11 rounded-full border border-[var(--outline)] px-5 text-sm font-bold text-[var(--color-primary)]"
              >
                Not now
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowQuotaModal(false);
                  generateMockPreview(true);
                }}
                className="h-11 rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white"
              >
                Continue
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </main>
  );
}

function Panel({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-[var(--outline-variant)] bg-white p-5 shadow-sm">
      <h2 className="text-sm font-bold">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function modeButtonClass(active: boolean) {
  return cn(
    "inline-flex h-10 items-center justify-center gap-2 rounded-full border px-4 text-sm font-bold",
    active
      ? "border-[var(--color-primary)] bg-[var(--color-secondary-container)] text-[var(--color-primary)]"
      : "border-[var(--outline-variant)] bg-white text-[var(--muted-foreground)]",
  );
}

function isAiQuotaExhausted(subscription?: SubscriptionResponseDto) {
  return (subscription?.quotaAIContentPerDay ?? 0) <= 0;
}
