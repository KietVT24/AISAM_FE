"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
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
import {
  useCancelSchedule,
  useCalendarSchedules,
  useScheduleContent,
  useUpdateSchedule,
} from "@/features/calendar/hooks/use-calendar";
import {
  useBrandSocialIntegrations,
  useContents,
} from "@/features/content/hooks/use-content";
import { useProfiles } from "@/features/dashboard/hooks/use-dashboard";
import { getApiErrorMessage } from "@/lib/api/error";
import { cn } from "@/lib/utils";
import {
  buildScheduleDatePayload,
  formatDateKey,
  getBrowserTimezone,
  getScheduleDateKey,
  normalizeScheduleTime,
} from "@/services/calendar/calendar-service";
import { useProfileStore } from "@/store/profile.store";
import type {
  BrandResponseDto,
  ContentCalendarResponseDto,
  ContentResponseDto,
  SocialIntegrationDto,
} from "@/types";

type CalendarView = "month" | "week" | "list";

const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const timeSlots = ["08:00", "10:00", "12:00", "14:00", "16:00", "18:00"];

export default function CalendarPage() {
  const currentUser = useCurrentUser();
  const profiles = useProfiles(currentUser.data?.id);
  const activeProfileId = useProfileStore((state) => state.activeProfileId);
  const activeProfile = useProfileStore((state) => state.activeProfile);
  const setActiveProfile = useProfileStore((state) => state.setActiveProfile);
  const brands = useBrands(activeProfileId);
  const [selectedBrandId, setSelectedBrandId] = useState("");
  const [view, setView] = useState<CalendarView>("month");
  const [cursorDate, setCursorDate] = useState(() => startOfMonth(new Date()));
  const [searchTerm, setSearchTerm] = useState("");
  const [draggedScheduleId, setDraggedScheduleId] = useState<string | null>(null);
  const [selectedSchedule, setSelectedSchedule] =
    useState<ContentCalendarResponseDto | null>(null);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const updateSchedule = useUpdateSchedule();

  const brandIds = useMemo(
    () =>
      selectedBrandId
        ? [selectedBrandId]
        : (brands.data?.data.map((brand) => brand.id) ?? []),
    [brands.data?.data, selectedBrandId],
  );

  const schedules = useCalendarSchedules({
    profileId: activeProfileId,
    brandIds,
  });

  const filteredSchedules = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return (schedules.data ?? []).filter((schedule) => {
      if (!query) return true;
      return [schedule.contentTitle, schedule.brandName, schedule.status]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query));
    });
  }, [schedules.data, searchTerm]);

  const scheduleById = useMemo(() => {
    const byId = new Map<string, ContentCalendarResponseDto>();
    filteredSchedules.forEach((schedule) => byId.set(schedule.id, schedule));
    return byId;
  }, [filteredSchedules]);

  function handleProfileChange(profileId: string) {
    const nextProfile = profiles.data?.find((profile) => profile.id === profileId);
    setActiveProfile(nextProfile ?? null);
    setSelectedBrandId("");
    setSelectedSchedule(null);
  }

  function moveCursor(direction: -1 | 1) {
    setCursorDate((current) =>
      view === "week"
        ? addDays(current, direction * 7)
        : new Date(current.getFullYear(), current.getMonth() + direction, 1),
    );
  }

  function handleDrop(dateKey: string, time?: string) {
    if (!draggedScheduleId || !activeProfileId) return;
    const schedule = scheduleById.get(draggedScheduleId);
    setDraggedScheduleId(null);

    if (!schedule || isPastDrop(dateKey, time ?? schedule.scheduledTime)) {
      return;
    }

    updateSchedule.mutate({
      profileId: activeProfileId,
      scheduleId: schedule.id,
      scheduledDate: buildScheduleDatePayload(dateKey),
      scheduledTime: normalizeScheduleTime(time ?? schedule.scheduledTime),
    });
  }

  const title = view === "week" ? formatWeekRange(cursorDate) : formatMonth(cursorDate);

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <header className="sticky top-0 z-40 border-b border-[var(--outline-variant)] bg-[rgba(246,250,244,0.94)] backdrop-blur-md">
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
              Content Calendar
            </p>
            <h1 className="mt-2 text-3xl font-bold">Scheduled Content</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted-foreground)]">
              Plan and reschedule upcoming Facebook content for{" "}
              {activeProfile?.name ?? "the active profile"} using your browser
              timezone: {getBrowserTimezone()}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsScheduleModalOpen(true)}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white"
          >
            <Plus className="size-4" />
            Schedule
          </button>
        </div>

        <section className="mt-6 grid gap-3 xl:grid-cols-[1fr_210px_260px_auto]">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[var(--outline)]" />
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search scheduled content or brand..."
              className="h-12 w-full rounded-full border border-[var(--outline)] bg-white pl-11 pr-4 text-sm outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[rgba(0,106,67,0.12)]"
            />
          </div>
          <ViewSwitcher value={view} onChange={setView} />
          <select
            value={selectedBrandId}
            onChange={(event) => setSelectedBrandId(event.target.value)}
            className="h-12 rounded-full border border-[var(--outline)] bg-white px-4 text-sm font-semibold outline-none"
          >
            <option value="">All Brands</option>
            {brands.data?.data.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </select>
          <div className="flex h-12 items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => moveCursor(-1)}
              className="grid size-10 place-items-center rounded-full border border-[var(--outline-variant)] bg-white text-[var(--color-primary)]"
              aria-label="Previous period"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => setCursorDate(new Date())}
              className="h-10 rounded-full border border-[var(--outline-variant)] bg-white px-4 text-sm font-bold text-[var(--color-primary)]"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => moveCursor(1)}
              className="grid size-10 place-items-center rounded-full border border-[var(--outline-variant)] bg-white text-[var(--color-primary)]"
              aria-label="Next period"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </section>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold">{title}</h2>
          <div className="flex items-center gap-3 text-xs font-bold text-[var(--muted-foreground)]">
            <span className="inline-flex items-center gap-2">
              <span className="size-3 rounded-full bg-[var(--color-primary)]" />
              Scheduled
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="size-3 rounded-full bg-[var(--color-secondary-container)]" />
              Facebook
            </span>
          </div>
        </div>

        {brands.isLoading || schedules.isLoading ? (
          <LoadingBlock />
        ) : !brandIds.length ? (
          <EmptyState
            title="Create a brand first"
            description="Calendar scheduling is scoped to brand workspaces under the active profile."
          />
        ) : view === "month" ? (
          <MonthCalendar
            cursorDate={cursorDate}
            schedules={filteredSchedules}
            onOpen={setSelectedSchedule}
            onDragStart={setDraggedScheduleId}
            onDrop={handleDrop}
          />
        ) : view === "week" ? (
          <WeekCalendar
            cursorDate={cursorDate}
            schedules={filteredSchedules}
            onOpen={setSelectedSchedule}
            onDragStart={setDraggedScheduleId}
            onDrop={handleDrop}
          />
        ) : (
          <ScheduleList
            schedules={filteredSchedules}
            onOpen={setSelectedSchedule}
            onDragStart={setDraggedScheduleId}
          />
        )}
      </section>

      {selectedSchedule ? (
        <ScheduleDetailModal
          schedule={selectedSchedule}
          profileId={activeProfileId ?? ""}
          onClose={() => setSelectedSchedule(null)}
        />
      ) : null}

      {isScheduleModalOpen ? (
        <ScheduleContentModal
          profileId={activeProfileId ?? ""}
          brands={brands.data?.data ?? []}
          selectedBrandId={selectedBrandId}
          onClose={() => setIsScheduleModalOpen(false)}
        />
      ) : null}
    </main>
  );
}

function MonthCalendar({
  cursorDate,
  schedules,
  onOpen,
  onDragStart,
  onDrop,
}: {
  cursorDate: Date;
  schedules: ContentCalendarResponseDto[];
  onOpen: (schedule: ContentCalendarResponseDto) => void;
  onDragStart: (scheduleId: string) => void;
  onDrop: (dateKey: string) => void;
}) {
  const days = useMemo(() => getMonthGrid(cursorDate), [cursorDate]);
  const grouped = useMemo(() => groupSchedulesByDate(schedules), [schedules]);
  const currentMonth = cursorDate.getMonth();
  const todayKey = formatDateKey(new Date());

  return (
    <section className="mt-5 overflow-hidden rounded-xl border border-[var(--outline-variant)] bg-white shadow-sm">
      <div className="grid grid-cols-7 border-b border-[var(--outline-variant)] bg-[var(--surface-container-low)]">
        {weekDays.map((day) => (
          <div key={day} className="px-3 py-3 text-xs font-bold uppercase text-[var(--muted-foreground)]">
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {days.map((day) => {
          const dateKey = formatDateKey(day);
          const daySchedules = grouped.get(dateKey) ?? [];
          const isMuted = day.getMonth() !== currentMonth;
          const isToday = dateKey === todayKey;

          return (
            <div
              key={dateKey}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => onDrop(dateKey)}
              className={cn(
                "min-h-[132px] border-b border-r border-[var(--outline-variant)] p-2",
                isMuted && "bg-[var(--surface-container-low)] text-[var(--outline)]",
                isToday && "bg-[rgba(0,106,67,0.06)]",
              )}
            >
              <div className="mb-2 flex items-center justify-between">
                <span
                  className={cn(
                    "grid size-7 place-items-center rounded-full text-sm font-bold",
                    isToday && "bg-[var(--color-primary)] text-white",
                  )}
                >
                  {day.getDate()}
                </span>
              </div>
              <div className="space-y-1.5">
                {daySchedules.slice(0, 3).map((schedule) => (
                  <SchedulePill
                    key={schedule.id}
                    schedule={schedule}
                    onOpen={onOpen}
                    onDragStart={onDragStart}
                  />
                ))}
                {daySchedules.length > 3 ? (
                  <button
                    type="button"
                    className="text-xs font-bold text-[var(--color-primary)]"
                  >
                    +{daySchedules.length - 3} more
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function WeekCalendar({
  cursorDate,
  schedules,
  onOpen,
  onDragStart,
  onDrop,
}: {
  cursorDate: Date;
  schedules: ContentCalendarResponseDto[];
  onOpen: (schedule: ContentCalendarResponseDto) => void;
  onDragStart: (scheduleId: string) => void;
  onDrop: (dateKey: string, time: string) => void;
}) {
  const days = useMemo(() => getWeekDays(cursorDate), [cursorDate]);
  const grouped = useMemo(() => groupSchedulesByDate(schedules), [schedules]);

  return (
    <section className="mt-5 overflow-x-auto rounded-xl border border-[var(--outline-variant)] bg-white shadow-sm">
      <div className="grid min-w-[980px] grid-cols-[80px_repeat(7,1fr)] border-b border-[var(--outline-variant)] bg-[var(--surface-container-low)]">
        <div />
        {days.map((day, index) => (
          <div key={formatDateKey(day)} className="px-3 py-3">
            <p className="text-xs font-bold uppercase text-[var(--muted-foreground)]">
              {weekDays[index]}
            </p>
            <p className="mt-1 text-lg font-bold">{day.getDate()}</p>
          </div>
        ))}
      </div>
      <div className="min-w-[980px]">
        {timeSlots.map((slot) => (
          <div key={slot} className="grid grid-cols-[80px_repeat(7,1fr)] border-b border-[var(--outline-variant)]">
            <div className="px-3 py-4 text-xs font-bold text-[var(--muted-foreground)]">
              {slot}
            </div>
            {days.map((day) => {
              const dateKey = formatDateKey(day);
              const daySchedules = (grouped.get(dateKey) ?? []).filter((schedule) =>
                sameHourSlot(schedule.scheduledTime, slot),
              );

              return (
                <div
                  key={`${dateKey}-${slot}`}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={() => onDrop(dateKey, slot)}
                  className="min-h-[92px] border-l border-[var(--outline-variant)] p-2"
                >
                  {daySchedules.map((schedule) => (
                    <SchedulePill
                      key={schedule.id}
                      schedule={schedule}
                      onOpen={onOpen}
                      onDragStart={onDragStart}
                    />
                  ))}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}

function ScheduleList({
  schedules,
  onOpen,
  onDragStart,
}: {
  schedules: ContentCalendarResponseDto[];
  onOpen: (schedule: ContentCalendarResponseDto) => void;
  onDragStart: (scheduleId: string) => void;
}) {
  if (!schedules.length) {
    return (
      <EmptyState
        title="No scheduled content yet"
        description="Approved content scheduled to Facebook will appear here once a date and time are selected."
      />
    );
  }

  return (
    <section className="mt-5 overflow-hidden rounded-xl border border-[var(--outline-variant)] bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-left">
          <thead className="bg-[var(--surface-container-low)]">
            <tr>
              <TableHead>Content</TableHead>
              <TableHead>Brand</TableHead>
              <TableHead>Scheduled At</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Platform</TableHead>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--outline-variant)]">
            {schedules.map((schedule) => (
              <tr
                key={schedule.id}
                draggable
                onDragStart={() => onDragStart(schedule.id)}
                onClick={() => onOpen(schedule)}
                className="cursor-pointer transition hover:bg-[var(--surface-container-low)]"
              >
                <td className="px-5 py-4">
                  <p className="max-w-[360px] truncate font-bold">
                    {schedule.contentTitle || "Untitled content"}
                  </p>
                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                    #{schedule.contentId.slice(0, 8).toUpperCase()}
                  </p>
                </td>
                <td className="px-5 py-4 text-sm font-semibold">{schedule.brandName}</td>
                <td className="px-5 py-4 text-sm">{formatScheduleDate(schedule)}</td>
                <td className="px-5 py-4">
                  <StatusBadge status={schedule.status} />
                </td>
                <td className="px-5 py-4">
                  <FacebookChip count={schedule.integrationIds.length} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function SchedulePill({
  schedule,
  onOpen,
  onDragStart,
}: {
  schedule: ContentCalendarResponseDto;
  onOpen: (schedule: ContentCalendarResponseDto) => void;
  onDragStart: (scheduleId: string) => void;
}) {
  return (
    <button
      type="button"
      draggable
      onDragStart={() => onDragStart(schedule.id)}
      onClick={() => onOpen(schedule)}
      className="block w-full rounded-lg border border-[rgba(0,106,67,0.22)] bg-[var(--color-secondary-container)] px-2 py-1.5 text-left text-[var(--color-primary)] shadow-sm"
    >
      <span className="flex items-center gap-1.5 text-[11px] font-bold">
        <Clock className="size-3" />
        {formatTime(schedule.scheduledTime)}
      </span>
      <span className="mt-0.5 block truncate text-xs font-bold">
        {schedule.contentTitle || "Untitled content"}
      </span>
      <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold">
        <CheckCircle2 className="size-3" />
        Facebook
      </span>
    </button>
  );
}

function ScheduleContentModal({
  profileId,
  brands,
  selectedBrandId,
  onClose,
}: {
  profileId: string;
  brands: BrandResponseDto[];
  selectedBrandId: string;
  onClose: () => void;
}) {
  const [brandId, setBrandId] = useState(selectedBrandId || brands[0]?.id || "");
  const [contentId, setContentId] = useState("");
  const [date, setDate] = useState(formatDateKey(new Date()));
  const [time, setTime] = useState("09:00");
  const contents = useContents({
    profileId,
    brandId,
    status: "Approved",
  });
  const integrations = useBrandSocialIntegrations(brandId, profileId);
  const scheduleContent = useScheduleContent();
  const facebookIntegrations = useMemo(
    () => filterFacebookIntegrations(integrations.data ?? []),
    [integrations.data],
  );
  const selectedContent =
    contents.data?.data.find((content) => content.id === contentId) ??
    contents.data?.data[0];
  const effectiveContentId = contentId || selectedContent?.id || "";

  function submit() {
    if (!profileId || !brandId || !effectiveContentId || !facebookIntegrations.length) {
      return;
    }

    scheduleContent.mutate(
      {
        profileId,
        contentId: effectiveContentId,
        scheduledDate: buildScheduleDatePayload(date),
        scheduledTime: normalizeScheduleTime(time),
        timezone: getBrowserTimezone(),
        integrationIds: facebookIntegrations.map((integration) => integration.id),
      },
      { onSuccess: onClose },
    );
  }

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-black/35 px-5 py-8">
      <section className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
        <header className="sticky top-0 flex items-start justify-between gap-4 border-b border-[var(--outline-variant)] bg-white p-6">
          <div>
            <h2 className="text-2xl font-bold">Schedule New Content</h2>
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">
              Times are saved in {getBrowserTimezone()}.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid size-10 place-items-center rounded-full hover:bg-[var(--surface-container-low)]"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </header>

        <div className="space-y-5 p-6">
          <Field label="Brand">
            <select
              value={brandId}
              onChange={(event) => {
                setBrandId(event.target.value);
                setContentId("");
              }}
              className="h-11 w-full rounded-lg border border-[var(--outline)] bg-white px-3 text-sm outline-none"
            >
              {brands.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Approved Content">
            <select
              value={effectiveContentId}
              onChange={(event) => setContentId(event.target.value)}
              className="h-11 w-full rounded-lg border border-[var(--outline)] bg-white px-3 text-sm outline-none"
            >
              {contents.isLoading ? (
                <option value="">Loading approved content...</option>
              ) : contents.data?.data.length ? (
                contents.data.data.map((content) => (
                  <option key={content.id} value={content.id}>
                    {content.title || content.textContent.slice(0, 80) || "Untitled content"}
                  </option>
                ))
              ) : (
                <option value="">No approved content available</option>
              )}
            </select>
          </Field>

          {selectedContent ? <ContentSummary content={selectedContent} /> : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Date">
              <input
                type="date"
                value={date}
                min={formatDateKey(new Date())}
                onChange={(event) => setDate(event.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--outline)] bg-white px-3 text-sm outline-none"
              />
            </Field>
            <Field label="Time">
              <input
                type="time"
                value={time}
                onChange={(event) => setTime(event.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--outline)] bg-white px-3 text-sm outline-none"
              />
            </Field>
          </div>

          <Field label="Platforms">
            <div className="rounded-lg border border-[var(--outline-variant)] bg-[var(--surface-container-low)] p-4">
              {integrations.isLoading ? (
                <p className="text-sm font-semibold text-[var(--muted-foreground)]">
                  Loading Facebook connections...
                </p>
              ) : facebookIntegrations.length ? (
                <div className="space-y-2">
                  {facebookIntegrations.map((integration) => (
                    <div
                      key={integration.id}
                      className="flex items-center justify-between gap-3 rounded-lg bg-white px-3 py-2"
                    >
                      <span className="text-sm font-bold">{integration.name}</span>
                      <FacebookChip count={1} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm font-semibold text-[var(--color-error)]">
                  Connect a Facebook page for this brand before scheduling.
                </p>
              )}
            </div>
          </Field>

          {scheduleContent.isError ? (
            <p className="rounded-lg bg-[var(--color-error-container)] px-3 py-2 text-sm font-semibold text-[var(--color-on-error-container)]">
              {getApiErrorMessage(scheduleContent.error)}
            </p>
          ) : null}
        </div>

        <footer className="flex flex-col gap-3 border-t border-[var(--outline-variant)] p-6 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-full border border-[var(--outline)] px-5 text-sm font-bold text-[var(--color-primary)]"
          >
            Save Draft
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={
              scheduleContent.isPending ||
              !effectiveContentId ||
              !facebookIntegrations.length ||
              isPastDrop(date, time)
            }
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white disabled:opacity-55"
          >
            {scheduleContent.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
            Confirm Schedule
          </button>
        </footer>
      </section>
    </div>
  );
}

function ScheduleDetailModal({
  schedule,
  profileId,
  onClose,
}: {
  schedule: ContentCalendarResponseDto;
  profileId: string;
  onClose: () => void;
}) {
  const cancelSchedule = useCancelSchedule();

  function cancel() {
    cancelSchedule.mutate(
      { scheduleId: schedule.id, profileId },
      { onSuccess: onClose },
    );
  }

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-black/35 px-5 py-8">
      <section className="w-full max-w-xl rounded-xl bg-white shadow-xl">
        <header className="flex items-start justify-between gap-4 border-b border-[var(--outline-variant)] p-6">
          <div>
            <div className="flex flex-wrap gap-2">
              <StatusBadge status={schedule.status} />
              <FacebookChip count={schedule.integrationIds.length} />
            </div>
            <h2 className="mt-3 text-2xl font-bold">
              {schedule.contentTitle || "Content Details"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid size-10 place-items-center rounded-full hover:bg-[var(--surface-container-low)]"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </header>

        <div className="space-y-4 p-6">
          <InfoRow label="Time" value={formatScheduleDate(schedule)} />
          <InfoRow label="Brand" value={schedule.brandName || "Not recorded"} />
          <InfoRow label="Timezone" value={schedule.timezone || getBrowserTimezone()} />
          <InfoRow label="Content ID" value={schedule.contentId} />
          <Link
            href={`/content/${schedule.contentId}`}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[var(--outline)] px-4 text-sm font-bold text-[var(--color-primary)]"
          >
            <FileText className="size-4" />
            Open Content
          </Link>
          <button
            type="button"
            onClick={cancel}
            disabled={cancelSchedule.isPending || schedule.status.toLowerCase() !== "scheduled"}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[var(--color-error)] px-4 text-sm font-bold text-[var(--color-error)] disabled:opacity-55"
          >
            {cancelSchedule.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Trash2 className="size-4" />
            )}
            Cancel Schedule
          </button>
          {cancelSchedule.isError ? (
            <p className="text-sm font-semibold text-[var(--color-error)]">
              {getApiErrorMessage(cancelSchedule.error)}
            </p>
          ) : null}
        </div>
      </section>
    </div>
  );
}

function ViewSwitcher({
  value,
  onChange,
}: {
  value: CalendarView;
  onChange: (value: CalendarView) => void;
}) {
  return (
    <div className="flex h-12 items-center rounded-full border border-[var(--outline)] bg-white p-1">
      {(["month", "week", "list"] as CalendarView[]).map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onChange(item)}
          className={cn(
            "h-full rounded-full px-4 text-xs font-bold capitalize transition",
            value === item
              ? "bg-[var(--color-secondary-container)] text-[var(--color-primary)]"
              : "text-[var(--muted-foreground)] hover:bg-[var(--surface-container-low)]",
          )}
        >
          {item}
        </button>
      ))}
    </div>
  );
}

function ContentSummary({ content }: { content: ContentResponseDto }) {
  return (
    <div className="rounded-lg border border-[var(--outline-variant)] bg-[var(--surface-container-low)] p-4">
      <p className="text-sm font-bold">{content.title || "Untitled content"}</p>
      <p className="mt-2 line-clamp-3 text-sm leading-6 text-[var(--muted-foreground)]">
        {content.textContent || "No copy recorded yet."}
      </p>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold">{label}</span>
      {children}
    </label>
  );
}

function FacebookChip({ count }: { count: number }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-secondary-container)] px-3 py-1 text-xs font-bold text-[var(--color-primary)]">
      <CheckCircle2 className="size-3.5" />
      Facebook{count > 1 ? ` x${count}` : ""}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();

  return (
    <span
      className={cn(
        "inline-flex rounded-full px-3 py-1 text-xs font-bold capitalize",
        normalized === "scheduled" &&
          "bg-[var(--color-secondary-container)] text-[var(--color-primary)]",
        normalized === "published" &&
          "bg-[var(--surface-container-high)] text-[var(--color-secondary)]",
        normalized !== "scheduled" &&
          normalized !== "published" &&
          "bg-[var(--color-error-container)] text-[var(--color-on-error-container)]",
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
        Loading calendar...
      </p>
    </section>
  );
}

function TableHead({ children }: { children: React.ReactNode }) {
  return (
    <th className="px-5 py-4 text-xs font-bold uppercase tracking-[0.08em] text-[var(--muted-foreground)]">
      {children}
    </th>
  );
}

function filterFacebookIntegrations(integrations: SocialIntegrationDto[]) {
  return integrations.filter(
    (integration) =>
      integration.isActive &&
      (integration.platform || "facebook").toLowerCase() === "facebook",
  );
}

function groupSchedulesByDate(schedules: ContentCalendarResponseDto[]) {
  const grouped = new Map<string, ContentCalendarResponseDto[]>();

  schedules.forEach((schedule) => {
    const key = getScheduleDateKey(schedule);
    if (!key) return;
    grouped.set(key, [...(grouped.get(key) ?? []), schedule]);
  });

  grouped.forEach((items, key) => {
    grouped.set(
      key,
      items.sort((a, b) => formatTime(a.scheduledTime).localeCompare(formatTime(b.scheduledTime))),
    );
  });

  return grouped;
}

function getMonthGrid(date: Date) {
  const first = startOfMonth(date);
  const start = startOfWeek(first);

  return Array.from({ length: 42 }, (_item, index) => addDays(start, index));
}

function getWeekDays(date: Date) {
  const start = startOfWeek(date);
  return Array.from({ length: 7 }, (_item, index) => addDays(start, index));
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function startOfWeek(date: Date) {
  const copy = new Date(date);
  const day = copy.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diff);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function addDays(date: Date, days: number) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function formatMonth(date: Date) {
  return new Intl.DateTimeFormat("en", {
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatWeekRange(date: Date) {
  const start = startOfWeek(date);
  const end = addDays(start, 6);
  const formatter = new Intl.DateTimeFormat("en", {
    month: "short",
    day: "2-digit",
  });

  return `${formatter.format(start)} - ${formatter.format(end)}, ${end.getFullYear()}`;
}

function formatScheduleDate(schedule: ContentCalendarResponseDto) {
  const date = new Date(schedule.scheduledDate);
  if (Number.isNaN(date.getTime())) return "Awaiting date";

  return `${new Intl.DateTimeFormat("en", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(date)} - ${formatTime(schedule.scheduledTime)}`;
}

function formatTime(value?: string | null) {
  if (!value) return "09:00";
  return value.slice(0, 5);
}

function sameHourSlot(value: string | null | undefined, slot: string) {
  const hour = Number(formatTime(value).slice(0, 2));
  const slotHour = Number(slot.slice(0, 2));
  return hour >= slotHour && hour < slotHour + 2;
}

function isPastDrop(dateKey: string, time?: string | null) {
  const value = new Date(`${dateKey}T${normalizeScheduleTime(time)}`);
  return value.getTime() < Date.now();
}
