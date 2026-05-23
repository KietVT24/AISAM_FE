"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  FileText,
  Loader2,
  Lock,
  Megaphone,
  Target,
  WalletCards,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAdAccounts, useCreateAdChain } from "@/features/ads/hooks/use-ads";
import { useBrands } from "@/features/brand/hooks/use-brand";
import {
  useBrandSocialIntegrations,
  useContents,
} from "@/features/content/hooks/use-content";
import { useDashboardOverview } from "@/features/dashboard/hooks/use-dashboard";
import { getApiErrorMessage } from "@/lib/api/error";
import { cn } from "@/lib/utils";
import { useProfileStore } from "@/store/profile.store";
import type { ContentResponseDto, SubscriptionResponseDto } from "@/types";

const inputClass =
  "h-11 w-full rounded-lg border border-[var(--outline)] bg-white px-3 text-sm outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[rgba(0,106,67,0.12)]";
const textareaClass =
  "w-full rounded-lg border border-[var(--outline)] bg-white px-3 py-2 text-sm leading-6 outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[rgba(0,106,67,0.12)]";

const steps = ["Campaign", "Ad Set", "Creative", "Review"];
const objectives = [
  "TRAFFIC",
  "ENGAGEMENT",
  "LEAD_GENERATION",
  "CONVERSIONS",
  "BRAND_AWARENESS",
  "REACH",
  "VIDEO_VIEWS",
  "MESSAGES",
];
const ctas = ["LEARN_MORE", "SHOP_NOW", "SIGN_UP", "DOWNLOAD", "GET_QUOTE"];
const countries = [
  { label: "Vietnam", value: "VN" },
  { label: "United States", value: "US" },
  { label: "Singapore", value: "SG" },
  { label: "Thailand", value: "TH" },
];
const genders = [
  { label: "All", value: "all" },
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
];

export default function CreateAdCampaignPage() {
  const router = useRouter();
  const activeProfileId = useProfileStore((state) => state.activeProfileId);
  const activeProfile = useProfileStore((state) => state.activeProfile);
  const overview = useDashboardOverview(activeProfileId);
  const brands = useBrands(activeProfileId);
  const createChain = useCreateAdChain();
  const [step, setStep] = useState(0);
  const [brandId, setBrandId] = useState("");
  const effectiveBrandId = brandId || brands.data?.data[0]?.id || "";
  const integrations = useBrandSocialIntegrations(effectiveBrandId, activeProfileId);
  const facebookIntegration = integrations.data?.find(
    (integration) => integration.platform?.toLowerCase() === "facebook",
  );
  const adAccounts = useAdAccounts(facebookIntegration?.socialAccountId, activeProfileId);
  const [adAccountId, setAdAccountId] = useState("");
  const effectiveAdAccountId = adAccountId || adAccounts.data?.[0]?.id || "";
  const contents = useContents({
    profileId: activeProfileId,
    brandId: effectiveBrandId,
    status: "Approved",
  });
  const [campaignName, setCampaignName] = useState("");
  const [objective, setObjective] = useState("TRAFFIC");
  const [dailyBudget, setDailyBudget] = useState("150000");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [adSetName, setAdSetName] = useState("");
  const [country, setCountry] = useState("VN");
  const [city, setCity] = useState("");
  const [ageMin, setAgeMin] = useState("18");
  const [ageMax, setAgeMax] = useState("45");
  const [gender, setGender] = useState("all");
  const [interests, setInterests] = useState("");
  const [contentId, setContentId] = useState("");
  const effectiveContentId = contentId || contents.data?.data[0]?.id || "";
  const [callToAction, setCallToAction] = useState("LEARN_MORE");
  const [linkUrl, setLinkUrl] = useState("https://www.facebook.com");
  const [adName, setAdName] = useState("");
  const [status, setStatus] = useState<"PAUSED" | "ACTIVE">("PAUSED");
  const locked = !hasAdsAccess(overview.data?.subscription);

  const selectedContent = useMemo(
    () => contents.data?.data.find((content) => content.id === effectiveContentId),
    [contents.data?.data, effectiveContentId],
  );

  const canContinue = validateStep(step, {
    effectiveBrandId,
    effectiveAdAccountId,
    campaignName,
    dailyBudget,
    adSetName,
    country,
    ageMin,
    ageMax,
    effectiveContentId,
    linkUrl,
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!activeProfileId || !canContinue) return;

    createChain.mutate(
      {
        campaign: {
          profileId: activeProfileId,
          brandId: effectiveBrandId,
          adAccountId: effectiveAdAccountId,
          name: campaignName.trim(),
          objective,
          budget: Number(dailyBudget),
          startDate: startDate || undefined,
          endDate: endDate || undefined,
        },
        adSet: {
          name: adSetName.trim(),
          targeting: JSON.stringify(buildTargeting({ country, city, ageMin, ageMax, gender, interests })),
          dailyBudget: Number(dailyBudget),
          startDate: startDate || undefined,
          endDate: endDate || undefined,
        },
        creative: {
          contentId: effectiveContentId,
          callToAction,
          linkUrl: linkUrl.trim(),
          adName: adName.trim() || campaignName.trim(),
        },
        ad: {
          status,
        },
      },
      {
        onSuccess: () => router.push("/ad-campaigns"),
      },
    );
  }

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <header className="border-b border-[var(--outline-variant)] bg-[rgba(246,250,244,0.92)]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link
            href="/ad-campaigns"
            className="inline-flex items-center gap-2 text-sm font-bold text-[var(--color-primary)]"
          >
            <ArrowLeft className="size-4" />
            Ad Campaigns
          </Link>
          <span className="text-sm font-semibold text-[var(--muted-foreground)]">
            {activeProfile?.name ?? "Active profile"}
          </span>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <div className="mb-6">
          <p className="text-sm font-bold text-[var(--color-secondary)]">
            Facebook campaign wizard
          </p>
          <h1 className="mt-2 text-3xl font-bold">Create Campaign</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted-foreground)]">
            Build the full hierarchy in one flow: campaign, ad set, approved
            content creative, and paused or active ad.
          </p>
        </div>

        {overview.isLoading ? (
          <LoadingBlock />
        ) : locked ? (
          <LockedState />
        ) : (
          <form
            onSubmit={handleSubmit}
            className="grid gap-6 lg:grid-cols-[1fr_340px]"
          >
            <section className="rounded-xl border border-[var(--outline-variant)] bg-white p-6 shadow-sm">
              <StepProgress step={step} />

              {createChain.isError ? (
                <div className="mt-5 rounded-lg border border-[var(--color-error)] bg-[var(--color-error-container)] px-4 py-3 text-sm text-[var(--color-on-error-container)]">
                  {getApiErrorMessage(createChain.error)}
                </div>
              ) : null}

              <div className="mt-6">
                {step === 0 ? (
                  <CampaignStep
                    brandId={effectiveBrandId}
                    brands={brands.data?.data ?? []}
                    onBrandChange={(value) => {
                      setBrandId(value);
                      setAdAccountId("");
                      setContentId("");
                    }}
                    adAccountId={effectiveAdAccountId}
                    adAccounts={adAccounts.data ?? []}
                    isAdAccountsLoading={adAccounts.isLoading}
                    hasFacebookIntegration={Boolean(facebookIntegration)}
                    onAdAccountChange={setAdAccountId}
                    campaignName={campaignName}
                    setCampaignName={setCampaignName}
                    objective={objective}
                    setObjective={setObjective}
                    dailyBudget={dailyBudget}
                    setDailyBudget={setDailyBudget}
                    startDate={startDate}
                    setStartDate={setStartDate}
                    endDate={endDate}
                    setEndDate={setEndDate}
                  />
                ) : step === 1 ? (
                  <AdSetStep
                    adSetName={adSetName}
                    setAdSetName={setAdSetName}
                    country={country}
                    setCountry={setCountry}
                    city={city}
                    setCity={setCity}
                    ageMin={ageMin}
                    setAgeMin={setAgeMin}
                    ageMax={ageMax}
                    setAgeMax={setAgeMax}
                    gender={gender}
                    setGender={setGender}
                    interests={interests}
                    setInterests={setInterests}
                  />
                ) : step === 2 ? (
                  <CreativeStep
                    contents={contents.data?.data ?? []}
                    isLoading={contents.isLoading}
                    contentId={effectiveContentId}
                    setContentId={setContentId}
                    callToAction={callToAction}
                    setCallToAction={setCallToAction}
                    linkUrl={linkUrl}
                    setLinkUrl={setLinkUrl}
                    adName={adName}
                    setAdName={setAdName}
                    status={status}
                    setStatus={setStatus}
                  />
                ) : (
                  <ReviewStep
                    campaignName={campaignName}
                    objective={objective}
                    dailyBudget={dailyBudget}
                    adSetName={adSetName}
                    country={country}
                    city={city}
                    ageMin={ageMin}
                    ageMax={ageMax}
                    gender={gender}
                    interests={interests}
                    content={selectedContent}
                    callToAction={callToAction}
                    linkUrl={linkUrl}
                    status={status}
                  />
                )}
              </div>

              <div className="mt-8 flex flex-col-reverse gap-3 border-t border-[var(--outline-variant)] pt-5 sm:flex-row sm:justify-between">
                <button
                  type="button"
                  onClick={() => setStep((value) => Math.max(value - 1, 0))}
                  disabled={step === 0 || createChain.isPending}
                  className="h-11 rounded-full border border-[var(--outline)] px-5 text-sm font-bold text-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Back
                </button>
                {step < steps.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep((value) => Math.min(value + 1, steps.length - 1))}
                    disabled={!canContinue}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Continue
                    <ArrowRight className="size-4" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!canContinue || createChain.isPending}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {createChain.isPending ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="size-4" />
                    )}
                    Create full campaign
                  </button>
                )}
              </div>
            </section>

            <aside className="space-y-5">
              <SummaryPanel
                campaignName={campaignName}
                dailyBudget={dailyBudget}
                objective={objective}
                brandName={
                  brands.data?.data.find((brand) => brand.id === effectiveBrandId)?.name
                }
                adAccountName={
                  adAccounts.data?.find((account) => account.id === effectiveAdAccountId)
                    ?.name
                }
              />
              <section className="rounded-xl border border-[var(--outline-variant)] bg-white p-5 shadow-sm">
                <h2 className="text-sm font-bold">Submission sequence</h2>
                <div className="mt-4 space-y-3 text-sm text-[var(--muted-foreground)]">
                  {["Campaign", "Ad Set", "Creative", "Ad"].map((item, index) => (
                    <div key={item} className="flex items-center gap-3">
                      <span className="grid size-7 place-items-center rounded-full bg-[var(--surface-container-low)] text-xs font-bold text-[var(--color-primary)]">
                        {index + 1}
                      </span>
                      {item}
                    </div>
                  ))}
                </div>
              </section>
            </aside>
          </form>
        )}
      </section>
    </main>
  );
}

function CampaignStep(props: {
  brandId: string;
  brands: Array<{ id: string; name: string }>;
  onBrandChange: (value: string) => void;
  adAccountId: string;
  adAccounts: Array<{ id: string; name: string; currency: string; status: string }>;
  isAdAccountsLoading: boolean;
  hasFacebookIntegration: boolean;
  onAdAccountChange: (value: string) => void;
  campaignName: string;
  setCampaignName: (value: string) => void;
  objective: string;
  setObjective: (value: string) => void;
  dailyBudget: string;
  setDailyBudget: (value: string) => void;
  startDate: string;
  setStartDate: (value: string) => void;
  endDate: string;
  setEndDate: (value: string) => void;
}) {
  return (
    <div className="grid gap-5">
      <Field label="Brand workspace *">
        <select
          value={props.brandId}
          onChange={(event) => props.onBrandChange(event.target.value)}
          className={inputClass}
        >
          {props.brands.map((brand) => (
            <option key={brand.id} value={brand.id}>
              {brand.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Facebook ad account *">
        <select
          value={props.adAccountId}
          onChange={(event) => props.onAdAccountChange(event.target.value)}
          disabled={!props.hasFacebookIntegration || props.isAdAccountsLoading}
          className={inputClass}
        >
          {!props.hasFacebookIntegration ? (
            <option value="">Connect a Facebook page for this brand first</option>
          ) : props.isAdAccountsLoading ? (
            <option value="">Loading ad accounts...</option>
          ) : props.adAccounts.length ? (
            props.adAccounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.name || account.id} ({account.currency || "currency pending"})
              </option>
            ))
          ) : (
            <option value="">No ad accounts available</option>
          )}
        </select>
      </Field>
      <Field label="Campaign name *">
        <input
          value={props.campaignName}
          onChange={(event) => props.setCampaignName(event.target.value)}
          className={inputClass}
          placeholder="Summer Sale Facebook Campaign"
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Objective *">
          <select
            value={props.objective}
            onChange={(event) => props.setObjective(event.target.value)}
            className={inputClass}
          >
            {objectives.map((item) => (
              <option key={item} value={item}>
                {formatEnum(item)}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Daily Budget (VND) *">
          <input
            type="number"
            min="1"
            value={props.dailyBudget}
            onChange={(event) => props.setDailyBudget(event.target.value)}
            className={inputClass}
          />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Start date">
          <input
            type="date"
            value={props.startDate}
            onChange={(event) => props.setStartDate(event.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="End date">
          <input
            type="date"
            value={props.endDate}
            onChange={(event) => props.setEndDate(event.target.value)}
            className={inputClass}
          />
        </Field>
      </div>
    </div>
  );
}

function AdSetStep(props: {
  adSetName: string;
  setAdSetName: (value: string) => void;
  country: string;
  setCountry: (value: string) => void;
  city: string;
  setCity: (value: string) => void;
  ageMin: string;
  setAgeMin: (value: string) => void;
  ageMax: string;
  setAgeMax: (value: string) => void;
  gender: string;
  setGender: (value: string) => void;
  interests: string;
  setInterests: (value: string) => void;
}) {
  return (
    <div className="grid gap-5">
      <Field label="Ad set name *">
        <input
          value={props.adSetName}
          onChange={(event) => props.setAdSetName(event.target.value)}
          className={inputClass}
          placeholder="Primary audience"
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Country *">
          <select
            value={props.country}
            onChange={(event) => props.setCountry(event.target.value)}
            className={inputClass}
          >
            {countries.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="City">
          <input
            value={props.city}
            onChange={(event) => props.setCity(event.target.value)}
            className={inputClass}
            placeholder="Ho Chi Minh City"
          />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Min age *">
          <input
            type="number"
            min="13"
            max="65"
            value={props.ageMin}
            onChange={(event) => props.setAgeMin(event.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Max age *">
          <input
            type="number"
            min="13"
            max="65"
            value={props.ageMax}
            onChange={(event) => props.setAgeMax(event.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Gender">
          <select
            value={props.gender}
            onChange={(event) => props.setGender(event.target.value)}
            className={inputClass}
          >
            {genders.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="Interests">
        <textarea
          rows={4}
          value={props.interests}
          onChange={(event) => props.setInterests(event.target.value)}
          className={textareaClass}
          placeholder="technology, ecommerce, fashion"
        />
      </Field>
    </div>
  );
}

function CreativeStep(props: {
  contents: ContentResponseDto[];
  isLoading: boolean;
  contentId: string;
  setContentId: (value: string) => void;
  callToAction: string;
  setCallToAction: (value: string) => void;
  linkUrl: string;
  setLinkUrl: (value: string) => void;
  adName: string;
  setAdName: (value: string) => void;
  status: "PAUSED" | "ACTIVE";
  setStatus: (value: "PAUSED" | "ACTIVE") => void;
}) {
  return (
    <div className="grid gap-5">
      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-sm font-bold">Approved content *</h2>
          <span className="rounded-full bg-[var(--surface-container-low)] px-3 py-1 text-xs font-bold text-[var(--muted-foreground)]">
            AISAM content only
          </span>
        </div>
        {props.isLoading ? (
          <div className="rounded-lg border border-[var(--outline-variant)] p-5 text-sm text-[var(--muted-foreground)]">
            Loading approved content...
          </div>
        ) : props.contents.length ? (
          <div className="grid gap-3">
            {props.contents.map((content) => (
              <button
                key={content.id}
                type="button"
                onClick={() => props.setContentId(content.id)}
                className={cn(
                  "rounded-lg border p-4 text-left transition",
                  props.contentId === content.id
                    ? "border-[var(--color-primary)] bg-[var(--color-secondary-container)]"
                    : "border-[var(--outline-variant)] bg-white hover:border-[var(--color-primary)]",
                )}
              >
                <div className="flex items-start gap-3">
                  <FileText className="mt-1 size-5 shrink-0 text-[var(--color-primary)]" />
                  <div className="min-w-0">
                    <p className="font-bold">{content.title || "Untitled content"}</p>
                    <p className="mt-1 line-clamp-2 text-sm text-[var(--muted-foreground)]">
                      {content.textContent}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-[var(--outline-variant)] p-5 text-sm text-[var(--muted-foreground)]">
            No approved content available for this brand.
          </div>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Call to action *">
          <select
            value={props.callToAction}
            onChange={(event) => props.setCallToAction(event.target.value)}
            className={inputClass}
          >
            {ctas.map((item) => (
              <option key={item} value={item}>
                {formatEnum(item)}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Initial status">
          <select
            value={props.status}
            onChange={(event) => props.setStatus(event.target.value as "PAUSED" | "ACTIVE")}
            className={inputClass}
          >
            <option value="PAUSED">Paused</option>
            <option value="ACTIVE">Active</option>
          </select>
        </Field>
      </div>
      <Field label="Destination URL *">
        <input
          value={props.linkUrl}
          onChange={(event) => props.setLinkUrl(event.target.value)}
          className={inputClass}
          placeholder="https://..."
        />
      </Field>
      <Field label="Ad name">
        <input
          value={props.adName}
          onChange={(event) => props.setAdName(event.target.value)}
          className={inputClass}
          placeholder="Optional name shown in Facebook"
        />
      </Field>
    </div>
  );
}

function ReviewStep(props: {
  campaignName: string;
  objective: string;
  dailyBudget: string;
  adSetName: string;
  country: string;
  city: string;
  ageMin: string;
  ageMax: string;
  gender: string;
  interests: string;
  content?: ContentResponseDto;
  callToAction: string;
  linkUrl: string;
  status: string;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <ReviewCard icon={Megaphone} label="Campaign" value={props.campaignName || "Not set"} />
      <ReviewCard icon={WalletCards} label="Daily Budget" value={formatMoney(Number(props.dailyBudget || 0))} />
      <ReviewCard icon={Target} label="Objective" value={formatEnum(props.objective)} />
      <ReviewCard icon={Target} label="Audience" value={`${props.country}${props.city ? ` / ${props.city}` : ""}, ${props.ageMin}-${props.ageMax}`} />
      <ReviewCard icon={FileText} label="Creative" value={props.content?.title || "Approved content"} />
      <ReviewCard icon={BadgeCheck} label="CTA / Status" value={`${formatEnum(props.callToAction)} / ${props.status}`} />
      <div className="sm:col-span-2 rounded-lg border border-[var(--outline-variant)] bg-[var(--surface-container-low)] p-4">
        <p className="text-xs font-bold uppercase text-[var(--outline)]">Destination</p>
        <p className="mt-2 break-all text-sm font-semibold">{props.linkUrl}</p>
        <p className="mt-3 text-xs text-[var(--muted-foreground)]">
          Interests: {props.interests || "No interests recorded"}
        </p>
      </div>
    </div>
  );
}

function StepProgress({ step }: { step: number }) {
  return (
    <div className="grid gap-2 sm:grid-cols-4">
      {steps.map((item, index) => (
        <div
          key={item}
          className={cn(
            "rounded-lg border px-3 py-2 text-sm font-bold",
            index <= step
              ? "border-[var(--color-primary)] bg-[var(--color-secondary-container)] text-[var(--color-primary)]"
              : "border-[var(--outline-variant)] bg-white text-[var(--muted-foreground)]",
          )}
        >
          {index + 1}. {item}
        </div>
      ))}
    </div>
  );
}

function SummaryPanel({
  campaignName,
  dailyBudget,
  objective,
  brandName,
  adAccountName,
}: {
  campaignName: string;
  dailyBudget: string;
  objective: string;
  brandName?: string;
  adAccountName?: string;
}) {
  return (
    <section className="rounded-xl border border-[var(--outline-variant)] bg-white p-5 shadow-sm">
      <h2 className="text-sm font-bold">Campaign summary</h2>
      <div className="mt-4 space-y-4">
        <SummaryRow label="Campaign" value={campaignName || "Not set"} />
        <SummaryRow label="Brand" value={brandName || "No brand"} />
        <SummaryRow label="Ad account" value={adAccountName || "No ad account"} />
        <SummaryRow label="Objective" value={formatEnum(objective)} />
        <SummaryRow label="Daily Budget" value={formatMoney(Number(dailyBudget || 0))} />
      </div>
    </section>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase text-[var(--outline)]">{label}</p>
      <p className="mt-1 text-sm font-semibold">{value}</p>
    </div>
  );
}

function ReviewCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Megaphone;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-[var(--outline-variant)] bg-[var(--surface-container-low)] p-4">
      <Icon className="size-5 text-[var(--color-primary)]" />
      <p className="mt-3 text-xs font-bold uppercase text-[var(--outline)]">{label}</p>
      <p className="mt-1 text-sm font-semibold">{value}</p>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold">{label}</span>
      {children}
    </label>
  );
}

function LockedState() {
  return (
    <section className="rounded-xl border border-[var(--outline-variant)] bg-white p-8 text-center shadow-sm">
      <Lock className="mx-auto size-12 text-[var(--color-primary)]" />
      <h2 className="mt-4 text-2xl font-bold">Upgrade required</h2>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[var(--muted-foreground)]">
        Free profiles cannot create or manage ad campaigns.
      </p>
      <Link
        href="/setup/subscription"
        className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white"
      >
        View plans
      </Link>
    </section>
  );
}

function LoadingBlock() {
  return (
    <section className="rounded-xl border border-[var(--outline-variant)] bg-white p-8 text-center shadow-sm">
      <Loader2 className="mx-auto size-10 animate-spin text-[var(--color-primary)]" />
      <p className="mt-4 text-sm font-semibold text-[var(--muted-foreground)]">
        Loading campaign context...
      </p>
    </section>
  );
}

function validateStep(
  step: number,
  values: {
    effectiveBrandId: string;
    effectiveAdAccountId: string;
    campaignName: string;
    dailyBudget: string;
    adSetName: string;
    country: string;
    ageMin: string;
    ageMax: string;
    effectiveContentId: string;
    linkUrl: string;
  },
) {
  if (step === 0) {
    return Boolean(
      values.effectiveBrandId &&
        values.effectiveAdAccountId &&
        values.campaignName.trim() &&
        Number(values.dailyBudget) > 0,
    );
  }

  if (step === 1) {
    const min = Number(values.ageMin);
    const max = Number(values.ageMax);
    return Boolean(
      values.adSetName.trim() &&
        values.country &&
        min >= 13 &&
        max <= 65 &&
        min <= max,
    );
  }

  if (step === 2) {
    return Boolean(values.effectiveContentId && isValidUrl(values.linkUrl));
  }

  return true;
}

function buildTargeting({
  country,
  city,
  ageMin,
  ageMax,
  gender,
  interests,
}: {
  country: string;
  city: string;
  ageMin: string;
  ageMax: string;
  gender: string;
  interests: string;
}) {
  const targeting: Record<string, unknown> = {
    geo_locations: {
      countries: [country],
      ...(city.trim() ? { cities: [{ name: city.trim() }] } : {}),
    },
    age_min: Number(ageMin),
    age_max: Number(ageMax),
  };

  if (gender === "male") targeting.genders = [1];
  if (gender === "female") targeting.genders = [2];

  const interestList = interests
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => ({ id: item, name: item }));

  if (interestList.length) {
    targeting.interests = interestList;
  }

  return targeting;
}

function hasAdsAccess(subscription?: SubscriptionResponseDto) {
  const plan = normalizePlan(subscription?.plan);
  return plan > 0;
}

function normalizePlan(plan: SubscriptionResponseDto["plan"] | undefined) {
  if (typeof plan === "number") return plan;
  if (!plan) return 0;
  const normalized = plan.toLowerCase();
  if (normalized === "premium") return 2;
  if (normalized === "plus" || normalized === "plustrial") return 1;
  return 0;
}

function isValidUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function formatEnum(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatMoney(value: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value);
}
