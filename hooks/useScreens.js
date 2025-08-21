"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { screensService } from "@/lib/supabase/services/supabaseApi";

export const SCREENS_QUERY_KEYS = {
  all: ["screens"],
  byId: (id) => ["screens", id],
};

export function useScreens() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: SCREENS_QUERY_KEYS.all,
    queryFn: async () => {
      const result = await screensService.getScreens();
      if (result.error) throw new Error(result.error);
      const rows = result.data || [];
      return rows.map((r) => ({
        id: r.id,
        name: r.name,
        status: r.status,
        lastSeen: r.last_seen,
        isLive: r.is_live,
        liveUrl: r.live_url,
        videoUrl: r.video_url,
      }));
    },
    staleTime: 60_000,
    gcTime: 5 * 60_000,
  });

  return { data: data || [], isLoading, error, refetch };
}

export function useScreenById(id) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: SCREENS_QUERY_KEYS.byId(id),
    queryFn: async () => {
      const result = await screensService.getScreenById(id);
      if (result.error) throw new Error(result.error);
      const r = result.data;
      if (!r) return null;
      return {
        id: r.id,
        name: r.name,
        status: r.status,
        lastSeen: r.last_seen,
        isLive: r.is_live,
        liveUrl: r.live_url,
        videoUrl: r.video_url,
      };
    },
    enabled: !!id,
    staleTime: 30_000,
    gcTime: 5 * 60_000,
  });

  return { data, isLoading, error, refetch };
}

export function useAddScreen() {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: screensService.addScreen,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SCREENS_QUERY_KEYS.all }),
  });
  return mutation;
}

export function useRemoveScreen() {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: screensService.removeScreen,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SCREENS_QUERY_KEYS.all }),
  });
  return mutation;
}

export function useSetLiveStream() {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: screensService.setLiveStream,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: SCREENS_QUERY_KEYS.all });
      if (data?.id) queryClient.invalidateQueries({ queryKey: SCREENS_QUERY_KEYS.byId(data.id) });
    },
  });
  return mutation;
}

export function useRemoveLiveStream() {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: screensService.removeLiveStream,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SCREENS_QUERY_KEYS.all }),
  });
  return mutation;
}

export function useSetVideoUrl() {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: screensService.setVideoUrl,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SCREENS_QUERY_KEYS.all }),
  });
  return mutation;
}

export function useClearVideoUrl() {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: screensService.clearVideoUrl,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SCREENS_QUERY_KEYS.all }),
  });
  return mutation;
}

export function useHeartbeat() {
  const mutation = useMutation({ mutationFn: screensService.heartbeat });
  return mutation;
}


