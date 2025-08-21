"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { screensService } from "@/lib/supabase/services/supabaseApi";

export function useSimpleVideoAssignment() {
  const [videoInputs, setVideoInputs] = useState({});

  const updateVideoInput = (screenId, value) => {
    setVideoInputs((prev) => ({ ...prev, [screenId]: value }));
  };

  const assignMutation = useMutation({
    mutationFn: async (args) => screensService.setVideoUrl(args),
  });

  const removeMutation = useMutation({
    mutationFn: async (screenId) => screensService.clearVideoUrl(screenId),
  });

  const assignVideo = async (screenId) => {
    const url = videoInputs[screenId];
    if (!url) return;
    await assignMutation.mutateAsync({ screenId, videoUrl: url });
  };

  const removeVideo = async (screenId) => {
    await removeMutation.mutateAsync(screenId);
  };

  return {
    videoInputs,
    updateVideoInput,
    assignVideo,
    removeVideo,
    isAssigning: assignMutation.isPending,
    isRemoving: removeMutation.isPending,
  };
}


