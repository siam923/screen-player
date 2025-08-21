"use client";
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useScreens, useSetLiveStream, useRemoveLiveStream, useAddScreen, useRemoveScreen } from '@/hooks/useScreens';
import { useSimpleVideoAssignment } from '@/hooks/useSimpleVideoAssignment';
import { Monitor, Play, Square, Radio, Plus, Trash2, ExternalLink, Copy } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export const CleanAdminDashboard = () => {
  const [liveInputs, setLiveInputs] = useState({});
  const [newScreenName, setNewScreenName] = useState('');
  
  const { data: screens, isLoading: screensLoading } = useScreens();
  const setLiveStreamMutation = useSetLiveStream();
  const removeLiveStreamMutation = useRemoveLiveStream();
  const addScreenMutation = useAddScreen();
  const removeScreenMutation = useRemoveScreen();
  
  const {
    videoInputs,
    updateVideoInput,
    assignVideo,
    removeVideo,
    isAssigning,
    isRemoving,
  } = useSimpleVideoAssignment();

  const updateLiveInput = (screenId, value) => {
    setLiveInputs(prev => ({ ...prev, [screenId]: value }));
  };

  const handleSetLiveStream = async (screenId, isLive) => {
    const liveUrl = liveInputs[screenId];
    if (isLive && !liveUrl) return;
    
    await setLiveStreamMutation.mutateAsync({
      screenId,
      liveUrl: liveUrl || '',
      isLive
    });
    
    if (isLive) {
      setLiveInputs(prev => ({ ...prev, [screenId]: '' }));
    }
  };

  const handleRemoveLiveStream = async (screenId) => {
    await removeLiveStreamMutation.mutateAsync(screenId);
  };

  const handleAddScreen = async () => {
    if (!newScreenName.trim()) return;
    
    await addScreenMutation.mutateAsync(newScreenName.trim());
    setNewScreenName('');
  };

  const handleRemoveScreen = async (screenId) => {
    if (confirm('Are you sure you want to remove this display?')) {
      await removeScreenMutation.mutateAsync(screenId);
    }
  };

  const copyDisplayUrl = (screenId, screenName) => {
    const url = `${window.location.origin}/display/${screenId}`;
    navigator.clipboard.writeText(url);
    toast({
      title: 'URL Copied!',
      description: `Display URL for ${screenName} copied to clipboard`,
    });
  };

  const getScreenVideoData = (screen) => {
    // Access the nested video data from Supabase response
    return screen.videos || null;
  };

  if (screensLoading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-7xl mx-auto space-y-6 animate-pulse">
          <div className="h-20 bg-muted rounded-lg"></div>
          <div className="h-40 bg-muted rounded-lg"></div>
          <div className="h-60 bg-muted rounded-lg"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
            Screen Play Admin
          </h1>
          <p className="text-muted-foreground mt-2">
            Simple YouTube content management - paste URLs and go live
          </p>
        </div>

        {/* Add New Display */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Add New Display
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input
                placeholder="Enter display name (e.g., Lobby Screen, Meeting Room 1)"
                value={newScreenName}
                onChange={(e) => setNewScreenName(e.target.value)}
                className="flex-1"
              />
              <Button
                onClick={handleAddScreen}
                disabled={!newScreenName.trim() || addScreenMutation.isPending}
                className="flex items-center gap-1"
              >
                <Plus className="h-4 w-4" />
                Add Display
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Display Management */}
        <div className="space-y-4">
          {screens?.map((screen) => {
            const currentVideoUrl = screen.videoUrl || '';
            
            return (
              <Card key={screen.id}>
                <CardContent className="p-6">
                  {/* Screen Header */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <Monitor className="h-6 w-6" />
                        <div>
                          <h3 className="text-lg font-semibold">{screen.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {screen.status === 'online' ? '🟢 Online' : '🔴 Offline'}
                          </p>
                        </div>
                      </div>
                      
                      {screen.isLive && (
                        <Badge className="bg-red-500 text-white animate-pulse">
                          🔴 LIVE
                        </Badge>
                      )}
                      
                      {currentVideoUrl && !screen.isLive && (
                        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                          📹 PLAYING
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => copyDisplayUrl(screen.id, screen.name)}
                        className="flex items-center gap-1"
                      >
                        <Copy className="h-3 w-3" />
                        Copy URL
                      </Button>
                      
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => window.open(`/display/${screen.id}`, '_blank')}
                        className="flex items-center gap-1"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Preview
                      </Button>
                      
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleRemoveScreen(screen.id)}
                        disabled={removeScreenMutation.isPending}
                        className="flex items-center gap-1 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-3 w-3" />
                        Remove
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Live Stream Section */}
                    <div className="p-4 border rounded-lg bg-red-50/50 dark:bg-red-950/20">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <Radio className="h-5 w-5 text-red-500" />
                          <Label className="text-base font-medium">Live Stream</Label>
                        </div>
                        <Switch
                          checked={screen.isLive || false}
                          onCheckedChange={(checked) => handleSetLiveStream(screen.id, checked)}
                          disabled={setLiveStreamMutation.isPending || removeLiveStreamMutation.isPending}
                        />
                      </div>
                      
                      {!screen.isLive ? (
                        <div className="space-y-3">
                          <Input
                            placeholder="Paste YouTube Live URL..."
                            value={liveInputs[screen.id] || ''}
                            onChange={(e) => updateLiveInput(screen.id, e.target.value)}
                          />
                          <Button
                            onClick={() => handleSetLiveStream(screen.id, true)}
                            disabled={!liveInputs[screen.id] || setLiveStreamMutation.isPending}
                            className="w-full bg-red-500 hover:bg-red-600"
                          >
                            🔴 Go Live
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div className="p-2 bg-white/50 dark:bg-gray-800/50 rounded border text-sm">
                            <strong>Live:</strong> {screen.liveUrl}
                          </div>
                          <Button
                            variant="outline"
                            onClick={() => handleRemoveLiveStream(screen.id)}
                            disabled={removeLiveStreamMutation.isPending}
                            className="w-full"
                          >
                            Stop Live Stream
                          </Button>
                        </div>
                      )}
                    </div>

                    {/* YouTube Video Section */}
                    <div className="p-4 border rounded-lg bg-blue-50/50 dark:bg-blue-950/20">
                      <div className="flex items-center gap-2 mb-4">
                        <Play className="h-5 w-5 text-blue-500" />
                        <Label className="text-base font-medium">YouTube Video</Label>
                      </div>
                      
                      <div className="space-y-3">
                        <Input
                          placeholder="Paste YouTube URL here..."
                          value={videoInputs[screen.id] || ''}
                          onChange={(e) => updateVideoInput(screen.id, e.target.value)}
                          disabled={screen.isLive}
                        />
                        
                        {/* Show current video if assigned */}
                        {currentVideoUrl && !screen.isLive && (
                          <div className="p-3 bg-green-50 dark:bg-green-950/20 border border-green-200 rounded">
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <p className="text-sm font-medium text-green-800 dark:text-green-200 mb-1">
                                  ✅ Currently Playing:
                                </p>
                                <p className="text-xs text-green-600 dark:text-green-300 font-mono break-all">
                                  {currentVideoUrl}
                                </p>
                              </div>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  navigator.clipboard.writeText(currentVideoUrl);
                                  toast({
                                    title: 'Copied!',
                                    description: 'YouTube URL copied to clipboard',
                                  });
                                }}
                                className="text-green-600 hover:text-green-800"
                              >
                                <Copy className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        )}

                        <div className="flex gap-2">
                          {currentVideoUrl && !screen.isLive && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => removeVideo(screen.id)}
                              disabled={isRemoving}
                              className="flex-1"
                            >
                              <Square className="h-3 w-3 mr-1" />
                              Clear Video
                            </Button>
                          )}
                          
                          <Button
                            size="sm"
                            onClick={() => assignVideo(screen.id)}
                            disabled={!videoInputs[screen.id] || isAssigning || screen.isLive}
                            className="flex-1"
                          >
                            <Play className="h-3 w-3 mr-1" />
                            {isAssigning ? 'Setting...' : 'Set Video'}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {screens?.length === 0 && (
          <div className="text-center py-12">
            <Monitor className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No displays configured</h3>
            <p className="text-muted-foreground mb-4">
              Add your first display to start managing content
            </p>
            <Button onClick={() => setNewScreenName('Display 1')}>
              Add First Display
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};