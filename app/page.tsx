"use client";

import { useState } from "react";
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
  Zap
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

export default function Home() {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(33);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeStep, setAnalyzeStep] = useState(0);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  const analyzeSteps = [
    { label: "Uploading video...", icon: Upload },
    { label: "Analyzing best moments...", icon: Sparkles },
    { label: "Detecting faces and objects...", icon: Zap },
    { label: "Converting to 9:16 aspect ratio...", icon: Film },
    { label: "Applying color grading...", icon: Wand2 },
    { label: "Adding spacing and effects...", icon: Settings2 },
    { label: "Finalizing output...", icon: Download }
  ];

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleVideoUpload(file);
    }
  };

  const handleVideoUpload = (file: File) => {
    setVideoFile(file);
    setIsUploading(true);
    setUploadProgress(0);

    // Simulate upload progress
    const uploadInterval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(uploadInterval);
          setIsUploading(false);
          startAnalyzing(file);
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  const startAnalyzing = (file: File) => {
    setIsAnalyzing(true);
    setAnalyzeStep(0);

    // Simulate analyzing steps
    const stepInterval = setInterval(() => {
      setAnalyzeStep((prev) => {
        if (prev >= analyzeSteps.length - 1) {
          clearInterval(stepInterval);
          setTimeout(() => {
            setIsAnalyzing(false);
            // Create object URL for the uploaded video
            setVideoUrl(URL.createObjectURL(file));
          }, 1000);
          return prev;
        }
        return prev + 1;
      });
    }, 1500);
  };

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
                  Drop your football video here
                </CardDescription>
              </CardHeader>
              <CardContent>
                <input
                  type="file"
                  id="video-upload"
                  accept="video/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <label
                  htmlFor="video-upload"
                  className="border-2 border-dashed border-purple-300 dark:border-purple-700 rounded-lg p-8 text-center hover:border-purple-500 transition-colors cursor-pointer bg-white/50 dark:bg-slate-900/50 block"
                >
                  <Upload className="h-12 w-12 mx-auto mb-3 text-purple-500" />
                  <p className="text-sm font-medium mb-1">Click to upload</p>
                  <p className="text-xs text-muted-foreground">MP4, MOV, AVI up to 500MB</p>
                </label>
                <Button
                  className="w-full mt-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                  onClick={() => document.getElementById('video-upload')?.click()}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Browse Files
                </Button>
                {videoFile && (
                  <div className="mt-3 p-3 bg-white dark:bg-slate-800 rounded-lg border">
                    <p className="text-xs font-medium truncate">{videoFile.name}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {(videoFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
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
                  <span className="font-medium">0:00</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Format</span>
                  <span className="font-medium">9:16</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Quality</span>
                  <span className="font-medium">1080p</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Center - Video Preview & Timeline */}
          <div className="xl:col-span-6 space-y-4">
            {/* Video Preview */}
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                {/* Video preview area */}
                <div className="relative aspect-[9/16] max-h-[600px] bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center mx-auto max-w-[340px]">
                  {/* Analyzing Animation */}
                  {isAnalyzing && (
                    <div className="absolute inset-0 bg-gradient-to-br from-purple-900/95 to-blue-900/95 backdrop-blur-sm flex flex-col items-center justify-center z-10 p-8">
                      <div className="relative mb-8">
                        <div className="absolute inset-0 bg-purple-500 blur-3xl opacity-50 animate-pulse" />
                        <div className="relative bg-white/10 backdrop-blur-sm rounded-full p-8 border-2 border-purple-400/50">
                          {(() => {
                            const CurrentIcon = analyzeSteps[analyzeStep].icon;
                            return <CurrentIcon className="h-16 w-16 text-white animate-pulse" />;
                          })()}
                        </div>
                      </div>

                      <div className="w-full max-w-xs space-y-6">
                        <div className="text-center">
                          <h3 className="text-white text-lg font-semibold mb-2">
                            {analyzeSteps[analyzeStep].label}
                          </h3>
                          <p className="text-white/70 text-sm">
                            Step {analyzeStep + 1} of {analyzeSteps.length}
                          </p>
                        </div>

                        <div className="space-y-3">
                          <Progress
                            value={((analyzeStep + 1) / analyzeSteps.length) * 100}
                            className="h-2"
                          />

                          <div className="space-y-2">
                            {analyzeSteps.map((step, index) => {
                              const StepIcon = step.icon;
                              return (
                                <div
                                  key={index}
                                  className={`flex items-center gap-3 text-sm transition-all duration-300 ${
                                    index < analyzeStep
                                      ? 'text-green-400'
                                      : index === analyzeStep
                                      ? 'text-white font-medium'
                                      : 'text-white/40'
                                  }`}
                                >
                                  {index < analyzeStep ? (
                                    <div className="h-5 w-5 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
                                      <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                      </svg>
                                    </div>
                                  ) : (
                                    <StepIcon className={`h-5 w-5 flex-shrink-0 ${index === analyzeStep ? 'animate-pulse' : ''}`} />
                                  )}
                                  <span className="truncate">{step.label}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Video Display (after analysis) */}
                  {videoUrl && !isAnalyzing ? (
                    <video
                      src={videoUrl}
                      className="w-full h-full object-cover"
                      controls
                    />
                  ) : !isAnalyzing && !videoUrl ? (
                    <div className="text-center">
                      <div className="bg-white/10 backdrop-blur-sm rounded-full p-6 mb-4 inline-block">
                        <Film className="h-12 w-12 text-white/50" />
                      </div>
                      <p className="text-white/70 text-sm">No video loaded</p>
                      <p className="text-white/50 text-xs mt-1">Upload a video to start editing</p>
                    </div>
                  ) : null}
                </div>

                {/* Video Controls */}
                <div className="p-4 bg-slate-50 dark:bg-slate-900/50 border-t">
                  <div className="flex items-center justify-between mb-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsPlaying(!isPlaying)}
                      disabled
                    >
                      {isPlaying ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="h-4 w-4" />
                      )}
                    </Button>
                    <div className="text-xs font-medium text-muted-foreground">
                      00:00 / 00:00
                    </div>
                    <Button variant="outline" size="sm" disabled>
                      <Scissors className="h-4 w-4" />
                    </Button>
                  </div>
                  <Slider
                    value={[progress]}
                    max={100}
                    step={1}
                    className="w-full"
                    disabled
                  />
                </div>
              </CardContent>
            </Card>

            {/* Timeline Section */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Timeline</CardTitle>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Scissors className="h-4 w-4 mr-2" />
                      Split
                    </Button>
                    <Button variant="outline" size="sm">
                      Trim
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {/* Timeline visualization */}
                <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-4 min-h-[120px] relative overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <p className="text-sm text-muted-foreground">Timeline will appear here</p>
                  </div>
                  {/* Timeline ruler */}
                  <div className="flex justify-between text-xs text-muted-foreground border-t border-slate-300 dark:border-slate-700 pt-2 mt-16">
                    <span>0:00</span>
                    <span>0:15</span>
                    <span>0:30</span>
                    <span>0:45</span>
                    <span>1:00</span>
                  </div>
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
                      <Select defaultValue="9:16">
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
                      <Select defaultValue="1080p">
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
                        <Input type="number" placeholder="60" className="flex-1" />
                        <span className="text-xs text-muted-foreground">seconds</span>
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
                <Button className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700" disabled>
                  <Download className="h-4 w-4 mr-2" />
                  Download Video
                </Button>
                <Button variant="outline" className="w-full" disabled>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Generate Short
                </Button>
                <Separator />
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <div className="h-2 w-2 rounded-full bg-yellow-500 animate-pulse" />
                    Ready to export
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Upload a video to enable export options
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
