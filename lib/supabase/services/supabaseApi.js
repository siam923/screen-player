import { createClient } from "@/lib/supabase/client";

// Create a browser client instance on demand
function getClient() {
  return createClient();
}

// ==================== SCREENS SERVICE ====================

export const screensService = {
  async getScreens() {
    const supabase = getClient();
    const { data, error } = await supabase
      .from('screens')
      .select('*')
      .order('name', { ascending: true });
    return { data, error };
  },

  async getScreenById(id) {
    const supabase = getClient();
    const { data, error } = await supabase
      .from('screens')
      .select('*')
      .eq('id', id)
      .single();
    return { data, error };
  },

  async addScreen(name) {
    const supabase = getClient();
    const { data, error } = await supabase
      .from('screens')
      .insert([{ name }])
      .select()
      .single();
    return { data, error };
  },

  async removeScreen(screenId) {
    const supabase = getClient();
    const { error } = await supabase
      .from('screens')
      .delete()
      .eq('id', screenId);
    return { success: !error, error };
  },

  async setLiveStream({ screenId, liveUrl, isLive }) {
    const supabase = getClient();
    const updates = {
      is_live: !!isLive,
      live_url: isLive ? liveUrl : null,
      last_seen: new Date().toISOString(),
    };
    const { data, error } = await supabase
      .from('screens')
      .update(updates)
      .eq('id', screenId)
      .select()
      .single();
    return { data, error };
  },

  async removeLiveStream(screenId) {
    return this.setLiveStream({ screenId, liveUrl: null, isLive: false });
  },

  async setVideoUrl({ screenId, videoUrl, assignedBy = 'system' }) {
    const supabase = getClient();
    const { data, error } = await supabase
      .from('screens')
      .update({ video_url: videoUrl, last_seen: new Date().toISOString() })
      .eq('id', screenId)
      .select()
      .single();
    if (!error) {
      await supabase.from('video_assignments').insert([
        { video_id: videoUrl, screen_id: screenId, assigned_by: assignedBy }
      ]);
    }
    return { data, error };
  },

  async clearVideoUrl(screenId) {
    const supabase = getClient();
    const { data, error } = await supabase
      .from('screens')
      .update({ video_url: null, last_seen: new Date().toISOString() })
      .eq('id', screenId)
      .select()
      .single();
    return { data, error };
  },

  async heartbeat({ screenId, status = 'online' }) {
    const supabase = getClient();
    const { data, error } = await supabase
      .from('screens')
      .update({ status, last_seen: new Date().toISOString() })
      .eq('id', screenId)
      .select()
      .single();
    return { data, error };
  },
};

// Optional: history listing
export const videoAssignmentsService = {
  async listByScreen(screenId) {
    const supabase = getClient();
    const { data, error } = await supabase
      .from('video_assignments')
      .select('*')
      .eq('screen_id', screenId)
      .order('assigned_at', { ascending: false });
    return { data, error };
  },
};