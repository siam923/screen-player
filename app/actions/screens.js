'use server';

import { createClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';

export async function getScreens() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data, error } = await supabase
    .from('screens')
    .select('*')
    .order('name', { ascending: true });

  if (error) {
    console.error('Error fetching screens:', error);
    return { error: error.message };
  }

  return { data };
}

export async function getScreenById(id) {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data, error } = await supabase
    .from('screens')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching screen by id:', error);
    return { error: error.message };
  }

  return { data };
}

export async function addScreen(name) {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data, error } = await supabase
    .from('screens')
    .insert([{ name }])
    .select()
    .single();

  if (error) {
    console.error('Error adding screen:', error);
    return { error: error.message };
  }

  return { data };
}

export async function removeScreen(screenId) {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { error } = await supabase
    .from('screens')
    .delete()
    .eq('id', screenId);

  if (error) {
    console.error('Error removing screen:', error);
    return { error: error.message };
  }

  return { success: true };
}

export async function setLiveStream({ screenId, liveUrl, isLive }) {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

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

  if (error) {
    console.error('Error setting live stream:', error);
    return { error: error.message };
  }

  return { data };
}

export async function removeLiveStream(screenId) {
  return setLiveStream({ screenId, liveUrl: null, isLive: false });
}

export async function setVideoUrl({ screenId, videoUrl, assignedBy = 'system' }) {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data, error } = await supabase
    .from('screens')
    .update({ video_url: videoUrl, last_seen: new Date().toISOString() })
    .eq('id', screenId)
    .select()
    .single();

  if (error) {
    console.error('Error setting video url:', error);
    return { error: error.message };
  }

  // record history; best-effort
  await supabase.from('video_assignments').insert([
    { video_id: videoUrl, screen_id: screenId, assigned_by: assignedBy }
  ]);

  return { data };
}

export async function clearVideoUrl(screenId) {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data, error } = await supabase
    .from('screens')
    .update({ video_url: null, last_seen: new Date().toISOString() })
    .eq('id', screenId)
    .select()
    .single();

  if (error) {
    console.error('Error clearing video url:', error);
    return { error: error.message };
  }

  return { data };
}

export async function heartbeat(screenId, status = 'online') {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data, error } = await supabase
    .from('screens')
    .update({ status, last_seen: new Date().toISOString() })
    .eq('id', screenId)
    .select()
    .single();

  if (error) {
    console.error('Error updating screen heartbeat:', error);
    return { error: error.message };
  }

  return { data };
}


