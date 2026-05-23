"use client";

import { FormEvent, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  FileImage,
  FileText,
  Loader2,
  Send,
  Upload,
  Video,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import {
  useBrandSocialIntegrations,
  useContent,
  usePublishContent,
  useUpdateContent,
} from "@/features/content/hooks/use-content";
import { useProfiles } from "@/features/dashboard/hooks/use-dashboard";
import { getApiErrorMessage } from "@/lib/api/error";
import { cn } from "@/lib/utils";
import { parseImageUrls, stripText } from "@/services/content/content-service";
import { useProfileStore } from "@/store/profile.store";
import type { ContentAdType, ContentResponseDto } from "@/types";

const inputClass =
  "h-11 w-full rounded-lg border border-[var(--outline)] bg-white px-3 text-sm outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[rgba(0,106,67,0.12)]";
const textareaClass =
  "w-full rounded-lg border border-[var(--outline)] bg-white px-3 py-2 text-sm leading-6 outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[rgba(0,106,67,0.12)]";

export default function ContentDetailPage() {
  const params = useParams<{ id: string }>();
  const contentId = params.id;
  const currentUser = useCurrentUser();
  useProfiles(currentUser.data?.id);
  const activeProfileId = useProfileStore((state) => state.activeProfileId);
  const content = useContent(contentId, activeProfileId);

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
            {content.data?.status ?? "Loading"}
          </span>
        </div>
      </header>

      {content.isLoading ? (
        <div className="mx-auto max-w-5xl px-5 py-10 text-center">
          <Loader2 className="mx-auto size-8 animate-spin text-[var(--color-primary)]" />
        </div>
      ) : content.data && activeProfileId ? (
        <ContentEditor
          key={content.data.id}
          content={content.data}
          profileId={activeProfileId}
        />
      ) : (
        <div className="mx-auto max-w-5xl px-5 py-10">
          <section className="rounded-xl border border-dashed border-[var(--outline-variant)] bg-white p-8 text-center">
            Content could not be loaded.
          </section>
        </div>
      )}
    </main>
  );
}

function ContentEditor({
  content,
  profileId,
}: {
  content: ContentResponseDto;
  profileId: string;
}) {
  const updateContent = useUpdateContent(content.id);
  const publishContent = usePublishContent();
  const integrations = useBrandSocialIntegrations(content.brandId, profileId);
  const [title, setTitle] = useState(content.title ?? "");
  const [textContent, setTextContent] = useState(content.textContent ?? "");
  const [adType, setAdType] = useState<ContentAdType>(adTypeToNumber(content.adType));
  const [styleDescription, setStyleDescription] = useState(
    content.styleDescription ?? "",
  );
  const [contextDescription, setContextDescription] = useState(
    content.contextDescription ?? "",
  );
  const [representativeCharacter, setRepresentativeCharacter] = useState(
    content.representativeCharacter ?? "",
  );
  const [videoUrl, setVideoUrl] = useState(content.videoUrl ?? "");
  const [existingImageUrls, setExistingImageUrls] = useState(
    parseImageUrls(content.imageUrl),
  );
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [integrationId, setIntegrationId] = useState("");
  const imagePreviews = useMemo(
    () => imageFiles.map((file) => URL.createObjectURL(file)),
    [imageFiles],
  );

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    updateContent.mutate({
      existingImageUrls: adType === 1 ? existingImageUrls : [],
      imageFiles: adType === 1 ? imageFiles : [],
      payload: {
        profileId,
        title: stripText(title),
        textContent: stripText(textContent),
        adType,
        videoUrl: adType === 2 ? videoUrl : undefined,
        styleDescription: stripText(styleDescription),
        contextDescription: stripText(contextDescription),
        representativeCharacter: stripText(representativeCharacter),
      },
    });
  }

  function handlePublish() {
    if (!integrationId) return;

    publishContent.mutate({
      contentId: content.id,
      integrationId,
      profileId,
    });
  }

  return (
    <form
      onSubmit={handleSave}
      className="mx-auto grid max-w-7xl gap-6 px-5 py-8 lg:grid-cols-[1fr_340px] sm:px-8"
    >
      <section className="rounded-xl border border-[var(--outline-variant)] bg-white p-6 shadow-sm">
        {updateContent.isError ? (
          <div className="mb-5 rounded-lg border border-[var(--color-error)] bg-[var(--color-error-container)] px-4 py-3 text-sm text-[var(--color-on-error-container)]">
            {getApiErrorMessage(updateContent.error)}
          </div>
        ) : null}
        {updateContent.isSuccess ? (
          <div className="mb-5 rounded-lg bg-[var(--color-secondary-container)] px-4 py-3 text-sm font-semibold text-[var(--color-primary)]">
            Content changes saved.
          </div>
        ) : null}

        <label>
          <span className="text-sm font-bold">Title</span>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className={cn(inputClass, "mt-2")}
          />
        </label>

        <label className="mt-5 block">
          <span className="text-sm font-bold">Plain text content</span>
          <textarea
            rows={16}
            value={textContent}
            onChange={(event) => setTextContent(event.target.value)}
            className={cn(textareaClass, "mt-2")}
          />
        </label>
      </section>

      <aside className="space-y-5">
        <Panel title="Format">
          <div className="grid grid-cols-3 gap-2">
            <TypeButton icon={<FileText />} label="Text" active={adType === 0} onClick={() => setAdType(0)} />
            <TypeButton icon={<FileImage />} label="Image" active={adType === 1} onClick={() => setAdType(1)} />
            <TypeButton icon={<Video />} label="Video" active={adType === 2} onClick={() => setAdType(2)} />
          </div>
        </Panel>

        <Panel title="Media">
          {adType === 1 ? (
            <>
              <label className="grid cursor-pointer place-items-center rounded-lg border-2 border-dashed border-[var(--outline)] bg-[var(--surface-container-low)] p-5 text-center text-sm font-semibold text-[var(--color-primary)]">
                <Upload className="mb-2 size-6" />
                Add images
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
              <div className="mt-3 grid grid-cols-3 gap-2">
                {[...existingImageUrls, ...imagePreviews].map((src) => (
                  <div key={src} className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt=""
                      className="aspect-square rounded-lg object-cover"
                    />
                    {existingImageUrls.includes(src) ? (
                      <button
                        type="button"
                        onClick={() =>
                          setExistingImageUrls((value) =>
                            value.filter((item) => item !== src),
                          )
                        }
                        className="absolute right-1 top-1 rounded-full bg-black/60 px-2 py-0.5 text-xs font-bold text-white"
                      >
                        x
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>
            </>
          ) : adType === 2 ? (
            <input
              value={videoUrl}
              onChange={(event) => setVideoUrl(event.target.value)}
              className={inputClass}
              placeholder="Video URL"
            />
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

        <Panel title="Actions">
          <button
            type="submit"
            disabled={updateContent.isPending}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white disabled:opacity-60"
          >
            {updateContent.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <CheckCircle2 className="size-4" />
            )}
            Save draft
          </button>

          <select
            value={integrationId}
            onChange={(event) => setIntegrationId(event.target.value)}
            className={cn(inputClass, "mt-4")}
          >
            <option value="">Select Facebook page</option>
            {integrations.data?.map((integration) => (
              <option key={integration.id} value={integration.id}>
                {integration.name || integration.socialAccountName || integration.externalId}
              </option>
            ))}
          </select>
          {publishContent.isError ? (
            <p className="mt-3 text-sm font-semibold text-[var(--color-error)]">
              {getApiErrorMessage(publishContent.error)}
            </p>
          ) : null}
          <button
            type="button"
            onClick={handlePublish}
            disabled={publishContent.isPending || !integrationId}
            className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[var(--outline)] px-5 text-sm font-bold text-[var(--color-primary)] disabled:opacity-60"
          >
            {publishContent.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Send className="size-4" />
            )}
            Publish immediately
          </button>
        </Panel>
      </aside>
    </form>
  );
}

function TypeButton({
  icon,
  label,
  active,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex h-20 flex-col items-center justify-center gap-2 rounded-lg border text-xs font-bold [&>svg]:size-5",
        active
          ? "border-[var(--color-primary)] bg-[var(--color-secondary-container)] text-[var(--color-primary)]"
          : "border-[var(--outline-variant)] bg-white text-[var(--muted-foreground)]",
      )}
    >
      {icon}
      {label}
    </button>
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

function adTypeToNumber(value: string): ContentAdType {
  if (value === "ImageText") return 1;
  if (value === "VideoText") return 2;
  return 0;
}
