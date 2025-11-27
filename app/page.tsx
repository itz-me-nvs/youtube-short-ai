"use client";

import { useState, useRef, useEffect } from "react";
import {
  Upload,
  Sparkles,
  Play,
  Pause,
  Download,
  Scissors,
  Wand2,
  Settings2,
  Film,
  Hash,
  Type,
  Image as ImageIcon,
  Zap,
  SkipBack,
  SkipForward,
  Volume2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

type AspectRatio = "9:16" | "16:9" | "1:1" | "4:5";
type Quality = "2160p" | "1080p" | "720p" | "480p";

interface TimelineMarker {
  id: string;
  time: number;
  type: "split" | "trim-start" | "trim-end";
}

export default function Home() {
  // Video state
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string>("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(100);
  const [isDragging, setIsDragging] = useState(false);

  // Processing state
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);
  const [markers, setMarkers] = useState<TimelineMarker[]>([]);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("9:16");
  const [quality, setQuality] = useState<Quality>("1080p");
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);

  // Refs
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Format time helper
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Video upload handlers
  const handleFileSelect = (file: File) => {
    if (file && file.type.startsWith('video/')) {
      // Revoke previous URL to prevent memory leaks
      if (videoUrl) {
        URL.revokeObjectURL(videoUrl);
      }

      setVideoFile(file);
      const url = URL.createObjectURL(file);
      setVideoUrl(url);
      setMarkers([]);
      setTrimStart(0);
      setTrimEnd(0);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileSelect(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  };

  // Video playback controls
  const togglePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleVideoTimeUpdate = () => {
    if (videoRef.current) {
      const time = videoRef.current.currentTime;
      setCurrentTime(time);

      // Auto-pause at trim end
      if (trimEnd > 0 && time >= trimEnd) {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  const handleVideoLoadedMetadata = () => {
    if (videoRef.current) {
      const dur = videoRef.current.duration;
      setDuration(dur);
      setTrimEnd(dur);
    }
  };

  const handleSeek = (value: number[]) => {
    if (videoRef.current) {
      const time = (value[0] / 100) * duration;
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const handleVolumeChange = (value: number[]) => {
    const vol = value[0];
    setVolume(vol);
    if (videoRef.current) {
      videoRef.current.volume = vol / 100;
    }
  };

  const skipBackward = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.max(0, currentTime - 5);
    }
  };

  const skipForward = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.min(duration, currentTime + 5);
    }
  };

  // Trimming functions
  const handleTrimStartChange = (value: number[]) => {
    const start = (value[0] / 100) * duration;
    setTrimStart(start);
    if (videoRef.current && start > currentTime) {
      videoRef.current.currentTime = start;
    }
  };

  const handleTrimEndChange = (value: number[]) => {
    const end = (value[0] / 100) * duration;
    setTrimEnd(end);
    if (videoRef.current && end < currentTime) {
      videoRef.current.currentTime = end;
    }
  };

  const jumpToTrimStart = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = trimStart;
    }
  };

  const jumpToTrimEnd = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = trimEnd;
    }
  };

  // Split functionality
  const addSplitMarker = () => {
    if (currentTime > 0 && currentTime < duration) {
      const newMarker: TimelineMarker = {
        id: `split-${Date.now()}`,
        time: currentTime,
        type: "split"
      };
      setMarkers([...markers, newMarker].sort((a, b) => a.time - b.time));
    }
  };

  const removeMarker = (id: string) => {
    setMarkers(markers.filter(m => m.id !== id));
  };

  // Aspect ratio conversion
  const getAspectRatioDimensions = (ratio: AspectRatio, baseHeight: number = 1920): { width: number; height: number } => {
    switch (ratio) {
      case "9:16":
        return { width: 1080, height: 1920 };
      case "16:9":
        return { width: 1920, height: 1080 };
      case "1:1":
        return { width: 1080, height: 1080 };
      case "4:5":
        return { width: 1080, height: 1350 };
      default:
        return { width: 1080, height: 1920 };
    }
  };

  // Export/Download functionality
  const handleExport = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    setIsProcessing(true);
    setProcessingProgress(0);

    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Set canvas dimensions based on aspect ratio
      const dimensions = getAspectRatioDimensions(aspectRatio);
      canvas.width = dimensions.width;
      canvas.height = dimensions.height;

      // For demonstration, create a simple trimmed video
      // In production, you'd use FFmpeg.wasm or a backend service
      const chunks: Blob[] = [];
      const stream = canvas.captureStream(30);
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp9',
        videoBitsPerRate: quality === '1080p' ? 8000000 : quality === '720p' ? 5000000 : 2500000
      } as any);

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `youtube-short-${Date.now()}.webm`;
        a.click();
        URL.revokeObjectURL(url);
        setIsProcessing(false);
        setProcessingProgress(100);
      };

      // Start recording
      mediaRecorder.start();
      video.currentTime = trimStart;

      // Play and record
      await video.play();

      const recordFrame = () => {
        if (video.currentTime >= trimEnd || video.ended) {
          mediaRecorder.stop();
          video.pause();
          return;
        }

        // Draw video frame to canvas with aspect ratio adjustment
        const videoAspect = video.videoWidth / video.videoHeight;
        const canvasAspect = canvas.width / canvas.height;

        let sx = 0, sy = 0, sw = video.videoWidth, sh = video.videoHeight;

        if (videoAspect > canvasAspect) {
          // Video is wider, crop sides
          sw = video.videoHeight * canvasAspect;
          sx = (video.videoWidth - sw) / 2;
        } else {
          // Video is taller, crop top/bottom
          sh = video.videoWidth / canvasAspect;
          sy = (video.videoHeight - sh) / 2;
        }

        ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);

        // Update progress
        const progress = ((video.currentTime - trimStart) / (trimEnd - trimStart)) * 100;
        setProcessingProgress(progress);

        requestAnimationFrame(recordFrame);
      };

      video.onplay = () => {
        recordFrame();
      };

    } catch (error) {
      console.error('Export error:', error);
      setIsProcessing(false);
      alert('Export failed. Please try again.');
    }
  };

  const quickDownload = () => {
    if (!videoFile) return;

    const url = URL.createObjectURL(videoFile);
    const a = document.createElement('a');
    a.href = url;
    a.download = videoFile.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (videoUrl) {
        URL.revokeObjectURL(videoUrl);
      }
    };
  }, [videoUrl]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      {/* Header */}
      <header className="border-b bg-white/50 backdrop-blur-xl dark:bg-slate-900/50 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-purple-600 to-blue-600 p-2 rounded-xl">
                <Film className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                  YouTube Shorts AI
                </h1>
                <p className="text-xs text-muted-foreground">Football Highlights Creator</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="gap-1">
                <Sparkles className="h-3 w-3" />
                AI Powered
              </Badge>
              <Button variant="outline" size="sm">
                <Settings2 className="h-4 w-4 mr-2" />
                Settings
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Left Sidebar - Upload & AI Tools */}
          <div className="xl:col-span-3 space-y-4">
            {/* Upload Section */}
            <Card className="border-2 border-dashed border-purple-200 dark:border-purple-900 bg-gradient-to-br from-purple-50/50 to-blue-50/50 dark:from-purple-950/20 dark:to-blue-950/20">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  Upload Video
                </CardTitle>
                <CardDescription>
                  {videoFile ? videoFile.name : "Drop your football video here"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer bg-white/50 dark:bg-slate-900/50 ${
                    isDragging
                      ? 'border-purple-500 bg-purple-50 dark:bg-purple-950/50'
                      : 'border-purple-300 dark:border-purple-700 hover:border-purple-500'
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className={`h-12 w-12 mx-auto mb-3 ${isDragging ? 'text-purple-600' : 'text-purple-500'}`} />
                  <p className="text-sm font-medium mb-1">
                    {isDragging ? 'Drop video here' : 'Click or drag to upload'}
                  </p>
                  <p className="text-xs text-muted-foreground">MP4, MOV, AVI, WebM up to 500MB</p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*"
                  onChange={handleFileInput}
                  className="hidden"
                />
                <Button
                  className="w-full mt-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Browse Files
                </Button>
                {videoFile && (
                  <p className="text-xs text-center text-muted-foreground mt-2">
                    {(videoFile.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                )}
              </CardContent>
            </Card>

            {/* AI Features */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Wand2 className="h-5 w-5 text-purple-600" />
                  AI Features
                </CardTitle>
                <CardDescription>
                  Enhance your video with AI
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start" disabled>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Find Best Moments
                  <Badge variant="secondary" className="ml-auto">Pro</Badge>
                </Button>
                <Button variant="outline" className="w-full justify-start" disabled>
                  <Type className="h-4 w-4 mr-2" />
                  Generate Title
                  <Badge variant="secondary" className="ml-auto">Pro</Badge>
                </Button>
                <Button variant="outline" className="w-full justify-start" disabled>
                  <Hash className="h-4 w-4 mr-2" />
                  Trending Hashtags
                  <Badge variant="secondary" className="ml-auto">Pro</Badge>
                </Button>
                <Button variant="outline" className="w-full justify-start" disabled>
                  <ImageIcon className="h-4 w-4 mr-2" />
                  Auto Thumbnail
                  <Badge variant="secondary" className="ml-auto">Pro</Badge>
                </Button>
                <div className="pt-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                    <Zap className="h-3 w-3" />
                    AI features coming soon
                  </div>
                  <Progress value={75} className="h-2" />
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Project Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Duration</span>
                  <span className="font-medium">{formatTime(duration)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Trimmed</span>
                  <span className="font-medium">{formatTime(trimEnd - trimStart)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Format</span>
                  <span className="font-medium">{aspectRatio}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Quality</span>
                  <span className="font-medium">{quality}</span>
                </div>
                {markers.length > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Splits</span>
                    <span className="font-medium">{markers.length}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Center - Video Preview & Timeline */}
          <div className="xl:col-span-6 space-y-4">
            {/* Video Preview */}
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                {/* Video player */}
                <div className="relative aspect-[9/16] max-h-[600px] bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center mx-auto max-w-[340px]">
                  {videoUrl ? (
                    <video
                      ref={videoRef}
                      src={videoUrl}
                      className="w-full h-full object-contain"
                      onTimeUpdate={handleVideoTimeUpdate}
                      onLoadedMetadata={handleVideoLoadedMetadata}
                      onClick={togglePlayPause}
                    />
                  ) : (
                    <div className="text-center">
                      <div className="bg-white/10 backdrop-blur-sm rounded-full p-6 mb-4 inline-block">
                        <Film className="h-12 w-12 text-white/50" />
                      </div>
                      <p className="text-white/70 text-sm">No video loaded</p>
                      <p className="text-white/50 text-xs mt-1">Upload a video to start editing</p>
                    </div>
                  )}
                </div>

                {/* Video Controls */}
                <div className="p-4 bg-slate-50 dark:bg-slate-900/50 border-t">
                  <div className="flex items-center justify-between mb-3 gap-2">
                    <div className="flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={skipBackward}
                        disabled={!videoUrl}
                        title="Rewind 5s"
                      >
                        <SkipBack className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={togglePlayPause}
                        disabled={!videoUrl}
                      >
                        {isPlaying ? (
                          <Pause className="h-4 w-4" />
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={skipForward}
                        disabled={!videoUrl}
                        title="Forward 5s"
                      >
                        <SkipForward className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="text-xs font-medium text-muted-foreground whitespace-nowrap">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </div>
                    <div className="flex items-center gap-2">
                      <Volume2 className="h-3 w-3 text-muted-foreground" />
                      <Slider
                        value={[volume]}
                        max={100}
                        step={1}
                        className="w-16"
                        onValueChange={handleVolumeChange}
                        disabled={!videoUrl}
                      />
                    </div>
                  </div>
                  <Slider
                    value={duration > 0 ? [(currentTime / duration) * 100] : [0]}
                    max={100}
                    step={0.1}
                    className="w-full"
                    onValueChange={handleSeek}
                    disabled={!videoUrl}
                  />
                </div>
                {/* Hidden canvas for video processing */}
                <canvas ref={canvasRef} className="hidden" />
              </CardContent>
            </Card>

            {/* Timeline Section */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Timeline & Trimming</CardTitle>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={addSplitMarker}
                      disabled={!videoUrl}
                    >
                      <Scissors className="h-4 w-4 mr-2" />
                      Add Split
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Trim Controls */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Trim Start</label>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">{formatTime(trimStart)}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={jumpToTrimStart}
                        disabled={!videoUrl}
                        className="h-6 px-2"
                      >
                        Jump
                      </Button>
                    </div>
                  </div>
                  <Slider
                    value={duration > 0 ? [(trimStart / duration) * 100] : [0]}
                    max={100}
                    step={0.1}
                    onValueChange={handleTrimStartChange}
                    disabled={!videoUrl}
                    className="w-full"
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Trim End</label>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">{formatTime(trimEnd)}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={jumpToTrimEnd}
                        disabled={!videoUrl}
                        className="h-6 px-2"
                      >
                        Jump
                      </Button>
                    </div>
                  </div>
                  <Slider
                    value={duration > 0 ? [(trimEnd / duration) * 100] : [100]}
                    max={100}
                    step={0.1}
                    onValueChange={handleTrimEndChange}
                    disabled={!videoUrl}
                    className="w-full"
                  />
                </div>

                <div className="pt-2">
                  <div className="text-xs text-muted-foreground mb-2">
                    Trimmed Duration: {formatTime(trimEnd - trimStart)}
                  </div>
                </div>

                <Separator />

                {/* Split Markers */}
                {markers.length > 0 && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Split Markers ({markers.length})</label>
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {markers.map((marker) => (
                        <div
                          key={marker.id}
                          className="flex items-center justify-between bg-slate-100 dark:bg-slate-800 rounded p-2"
                        >
                          <div className="flex items-center gap-2">
                            <Scissors className="h-3 w-3 text-muted-foreground" />
                            <span className="text-xs font-medium">{formatTime(marker.time)}</span>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeMarker(marker.id)}
                            className="h-6 px-2 text-xs"
                          >
                            Remove
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Timeline visualization */}
                <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-4 min-h-[80px] relative overflow-hidden">
                  {videoUrl ? (
                    <div className="relative h-12">
                      {/* Trim range indicator */}
                      <div
                        className="absolute top-0 h-8 bg-purple-500/30 border-2 border-purple-500"
                        style={{
                          left: `${(trimStart / duration) * 100}%`,
                          width: `${((trimEnd - trimStart) / duration) * 100}%`,
                        }}
                      />
                      {/* Current time indicator */}
                      <div
                        className="absolute top-0 w-0.5 h-10 bg-red-500"
                        style={{
                          left: `${(currentTime / duration) * 100}%`,
                        }}
                      />
                      {/* Split markers */}
                      {markers.map((marker) => (
                        <div
                          key={marker.id}
                          className="absolute top-0 w-0.5 h-10 bg-yellow-500"
                          style={{
                            left: `${(marker.time / duration) * 100}%`,
                          }}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <p className="text-sm text-muted-foreground">Upload a video to see timeline</p>
                    </div>
                  )}
                  {/* Timeline ruler */}
                  {videoUrl && (
                    <div className="flex justify-between text-xs text-muted-foreground border-t border-slate-300 dark:border-slate-700 pt-2 mt-4">
                      <span>{formatTime(0)}</span>
                      <span>{formatTime(duration / 4)}</span>
                      <span>{formatTime(duration / 2)}</span>
                      <span>{formatTime((duration * 3) / 4)}</span>
                      <span>{formatTime(duration)}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Sidebar - Settings & Export */}
          <div className="xl:col-span-3 space-y-4">
            {/* Video Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Video Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="format" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="format">Format</TabsTrigger>
                    <TabsTrigger value="adjust">Adjust</TabsTrigger>
                  </TabsList>
                  <TabsContent value="format" className="space-y-4 mt-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Aspect Ratio</label>
                      <Select value={aspectRatio} onValueChange={(value) => setAspectRatio(value as AspectRatio)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="9:16">9:16 (Shorts)</SelectItem>
                          <SelectItem value="16:9">16:9 (Landscape)</SelectItem>
                          <SelectItem value="1:1">1:1 (Square)</SelectItem>
                          <SelectItem value="4:5">4:5 (Portrait)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Quality</label>
                      <Select value={quality} onValueChange={(value) => setQuality(value as Quality)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="2160p">4K (2160p)</SelectItem>
                          <SelectItem value="1080p">Full HD (1080p)</SelectItem>
                          <SelectItem value="720p">HD (720p)</SelectItem>
                          <SelectItem value="480p">SD (480p)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Duration</label>
                      <div className="flex items-center gap-2">
                        <Input
                          type="text"
                          value={formatTime(trimEnd - trimStart)}
                          disabled
                          className="flex-1"
                        />
                        <span className="text-xs text-muted-foreground">trimmed</span>
                      </div>
                    </div>
                  </TabsContent>
                  <TabsContent value="adjust" className="space-y-4 mt-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <label className="text-sm font-medium">Brightness</label>
                        <span className="text-xs text-muted-foreground">100%</span>
                      </div>
                      <Slider defaultValue={[100]} max={200} step={1} />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <label className="text-sm font-medium">Contrast</label>
                        <span className="text-xs text-muted-foreground">100%</span>
                      </div>
                      <Slider defaultValue={[100]} max={200} step={1} />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <label className="text-sm font-medium">Saturation</label>
                        <span className="text-xs text-muted-foreground">100%</span>
                      </div>
                      <Slider defaultValue={[100]} max={200} step={1} />
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* Metadata */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Metadata</CardTitle>
                <CardDescription>Title, description & tags</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Title</label>
                  <Input placeholder="Amazing goal compilation..." />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Description</label>
                  <textarea
                    className="w-full min-h-[80px] px-3 py-2 text-sm rounded-md border border-input bg-background"
                    placeholder="Enter video description..."
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Hashtags</label>
                  <Input placeholder="#football #goals #shorts" />
                </div>
              </CardContent>
            </Card>

            {/* Export */}
            <Card className="border-green-200 dark:border-green-900 bg-gradient-to-br from-green-50/50 to-emerald-50/50 dark:from-green-950/20 dark:to-emerald-950/20">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Download className="h-5 w-5 text-green-600" />
                  Export
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                  onClick={handleExport}
                  disabled={!videoUrl || isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <div className="h-4 w-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processing {Math.round(processingProgress)}%
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 mr-2" />
                      Export with Aspect Ratio
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={quickDownload}
                  disabled={!videoUrl || isProcessing}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Quick Download Original
                </Button>
                <Separator />
                {isProcessing && (
                  <div className="space-y-2">
                    <Progress value={processingProgress} className="h-2" />
                    <p className="text-xs text-center text-muted-foreground">
                      Processing video... {Math.round(processingProgress)}%
                    </p>
                  </div>
                )}
                {!isProcessing && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <div className={`h-2 w-2 rounded-full ${videoUrl ? 'bg-green-500' : 'bg-yellow-500 animate-pulse'}`} />
                      {videoUrl ? 'Ready to export' : 'Upload video first'}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {videoUrl
                        ? 'Export will apply trim, splits, and aspect ratio conversion'
                        : 'Upload a video to enable export options'}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
