"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  cancelSchedule,
  fetchCalendarForBrands,
  scheduleContent,
  updateSchedule,
} from "@/services/calendar/calendar-service";
import type {
  ContentCalendarResponseDto,
  ScheduleContentPayload,
  UpdateSchedulePayload,
} from "@/types";

export const calendarQueryKeys = {
  lists: ["calendar"] as const,
  list: (profileId?: string | null, brandIds: string[] = []) =>
    ["calendar", "list", profileId, brandIds.join(",")] as const,
};

export function useCalendarSchedules({
  profileId,
  brandIds,
}: {
  profileId?: string | null;
  brandIds: string[];
}) {
  return useQuery({
    queryKey: calendarQueryKeys.list(profileId, brandIds),
    queryFn: () =>
      fetchCalendarForBrands({
        profileId: profileId ?? "",
        brandIds,
        limit: 100,
      }),
    enabled: Boolean(profileId && brandIds.length),
    staleTime: 1000 * 60,
  });
}

export function useScheduleContent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ScheduleContentPayload) => scheduleContent(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: calendarQueryKeys.lists });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUpdateSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateSchedulePayload) => updateSchedule(payload),
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: calendarQueryKeys.lists });
      const previous = queryClient.getQueriesData<ContentCalendarResponseDto[]>({
        queryKey: calendarQueryKeys.lists,
      });

      queryClient.setQueriesData<ContentCalendarResponseDto[]>(
        { queryKey: calendarQueryKeys.lists },
        (old) =>
          old?.map((schedule) =>
            schedule.id === payload.scheduleId
              ? {
                  ...schedule,
                  scheduledDate: payload.scheduledDate,
                  scheduledTime: payload.scheduledTime ?? schedule.scheduledTime,
                }
              : schedule,
          ) ?? old,
      );

      return { previous };
    },
    onError: (_error, _payload, context) => {
      context?.previous.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: calendarQueryKeys.lists });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useCancelSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ scheduleId, profileId }: { scheduleId: string; profileId: string }) =>
      cancelSchedule({ scheduleId, profileId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: calendarQueryKeys.lists });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
