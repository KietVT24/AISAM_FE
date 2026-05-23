import type {
  ContentCalendarResponseDto,
  ContentResponseDto,
  GenericResponse,
  ScheduleContentPayload,
  UpdateSchedulePayload,
} from "@/types";
import { apiDelete, apiGet, apiPost, apiPut } from "@/service/api";

interface CalendarListParams {
  profileId: string;
  brandId: string;
  limit?: number;
}

export async function fetchCalendarByBrand({
  profileId,
  brandId,
  limit = 50,
}: CalendarListParams): Promise<ContentCalendarResponseDto[]> {
  const query = new URLSearchParams({
    profileId,
    brandId,
    limit: String(limit),
  });

  const response = await apiGet<GenericResponse<ContentCalendarResponseDto[]>>(
    `/api/content-calendar/upcoming?${query.toString()}`,
  );

  return response.data;
}

export async function fetchCalendarForBrands({
  profileId,
  brandIds,
  limit = 50,
}: {
  profileId: string;
  brandIds: string[];
  limit?: number;
}): Promise<ContentCalendarResponseDto[]> {
  if (!brandIds.length) return [];

  const results = await Promise.all(
    brandIds.map((brandId) =>
      fetchCalendarByBrand({ profileId, brandId, limit }).catch(() => []),
    ),
  );

  return dedupeSchedules(results.flat()).sort(
    (a, b) => getScheduleTime(a) - getScheduleTime(b),
  );
}

export async function scheduleContent(
  payload: ScheduleContentPayload,
): Promise<ContentResponseDto> {
  const response = await apiPost<GenericResponse<ContentResponseDto>>(
    `/api/content-calendar/schedule/${payload.contentId}`,
    {
      profileId: payload.profileId,
      scheduledDate: payload.scheduledDate,
      scheduledTime: payload.scheduledTime,
      timezone: payload.timezone,
      integrationIds: payload.integrationIds,
    },
  );

  return response.data;
}

export async function updateSchedule(payload: UpdateSchedulePayload): Promise<void> {
  await apiPut<GenericResponse<unknown>>(
    `/api/content-calendar/schedule/${payload.scheduleId}`,
    {
      profileId: payload.profileId,
      scheduledDate: payload.scheduledDate,
      scheduledTime: payload.scheduledTime,
    },
  );
}

export async function cancelSchedule({
  scheduleId,
  profileId,
}: {
  scheduleId: string;
  profileId: string;
}): Promise<void> {
  await apiDelete<GenericResponse<unknown>>(
    `/api/content-calendar/schedule/${scheduleId}?profileId=${encodeURIComponent(profileId)}`,
  );
}

export function getBrowserTimezone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

export function buildScheduleDatePayload(dateKey: string) {
  return `${dateKey}T00:00:00`;
}

export function normalizeScheduleTime(value?: string | null) {
  if (!value) return "09:00:00";
  const [hours = "09", minutes = "00", seconds = "00"] = value.split(":");
  return `${hours.padStart(2, "0")}:${minutes.padStart(2, "0")}:${seconds.padStart(2, "0")}`;
}

export function getScheduleDateKey(schedule: ContentCalendarResponseDto) {
  const date = new Date(schedule.scheduledDate);
  if (Number.isNaN(date.getTime())) return "";

  return formatDateKey(date);
}

export function getScheduleTime(schedule: ContentCalendarResponseDto) {
  const date = new Date(schedule.scheduledDate);
  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
}

export function formatDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function dedupeSchedules(items: ContentCalendarResponseDto[]) {
  const byId = new Map<string, ContentCalendarResponseDto>();
  items.forEach((item) => byId.set(item.id, item));
  return Array.from(byId.values());
}
