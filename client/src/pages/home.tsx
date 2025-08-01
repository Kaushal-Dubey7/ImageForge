import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { apiRequest } from "@/lib/queryClient";
import { generateImageSchema, type GeneratedImage, type GenerateImageRequest } from "@shared/schema";
import { Download, Image, Trash2, RotateCcw, Expand, Clock, Palette, Eye, Lightbulb, X } from "lucide-react";

export default function Home() {
  const [fullscreenImage, setFullscreenImage] = useState<GeneratedImage | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<GenerateImageRequest>({
    resolver: zodResolver(generateImageSchema),
    defaultValues: {
      prompt: "",
      size: "1024x1024",
      quality: "standard",
    },
  });

  const { data: images = [], isLoading: isLoadingImages } = useQuery<GeneratedImage[]>({
    queryKey: ["/api/images"],
  });

  const generateImageMutation = useMutation({
    mutationFn: async (data: GenerateImageRequest) => {
      const response = await apiRequest("POST", "/api/generate-image", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/images"] });
      form.reset();
      toast({
        title: "Image Generated Successfully",
        description: "Your AI-generated image is ready!",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Generation Failed",
        description: error.message || "Failed to generate image. Please try again.",
        variant: "destructive",
      });
    },
  });

  const clearHistoryMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("DELETE", "/api/images");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/images"] });
      toast({
        title: "History Cleared",
        description: "All generated images have been removed.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Clear Failed",
        description: error.message || "Failed to clear history.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: GenerateImageRequest) => {
    if (!data.prompt.trim()) {
      toast({
        title: "Prompt Required",
        description: "Please enter a description for your image.",
        variant: "destructive",
      });
      return;
    }
    generateImageMutation.mutate(data);
  };

  const handleQuickPrompt = (prompt: string) => {
    form.setValue("prompt", prompt);
  };

  const handleDownload = async (imageUrl: string, prompt: string) => {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ai-generated-${prompt.slice(0, 30).replace(/[^a-zA-Z0-9]/g, "-")}.png`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Download Started",
        description: "Your image is being downloaded.",
      });
    } catch (error) {
      toast({
        title: "Download Failed",
        description: "Could not download the image.",
        variant: "destructive",
      });
    }
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days > 1 ? "s" : ""} ago`;
  };

  return (
    <div className="min-h-screen bg-surface">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-primary text-white rounded-lg p-2">
                <Image className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">AI Image Generator</h1>
                <p className="text-sm text-gray-500">Powered by Nebius AI</p>
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-4">
              <span className="text-sm text-gray-500">Generate stunning images from text</span>
              <div className="bg-accent/10 text-accent px-3 py-1 rounded-full text-sm font-medium">
                <Lightbulb className="w-4 h-4 inline mr-1" />
                AI Powered
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Generation Form */}
        <div className="max-w-4xl mx-auto">
          <Card className="rounded-2xl shadow-lg border border-gray-200">
            <CardContent className="p-6 sm:p-8">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-3">Create Amazing Images</h2>
                <p className="text-gray-600 text-lg">Describe your vision and watch AI bring it to life</p>
              </div>

              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="prompt" className="text-sm font-medium text-gray-700">
                    Image Description
                  </Label>
                  <div className="relative">
                    <Textarea
                      id="prompt"
                      {...form.register("prompt")}
                      rows={4}
                      className="resize-none text-gray-900 placeholder-gray-500"
                      placeholder="A serene landscape with mountains reflected in a crystal-clear lake at sunset, painted in impressionist style..."
                    />
                    <div className="absolute bottom-3 right-3 text-xs text-gray-400">
                      {form.watch("prompt")?.length || 0}/500
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <span className="text-xs text-gray-500">Quick suggestions:</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 h-6 px-3 rounded-full"
                      onClick={() => handleQuickPrompt("Cyberpunk cityscape")}
                    >
                      Cyberpunk cityscape
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 h-6 px-3 rounded-full"
                      onClick={() => handleQuickPrompt("Minimalist portrait")}
                    >
                      Minimalist portrait
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 h-6 px-3 rounded-full"
                      onClick={() => handleQuickPrompt("Abstract art")}
                    >
                      Abstract art
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="size" className="text-sm font-medium text-gray-700">Image Size</Label>
                    <Select value={form.watch("size")} onValueChange={(value) => form.setValue("size", value as any)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1024x1024">Square (1024×1024)</SelectItem>
                        <SelectItem value="1792x1024">Landscape (1792×1024)</SelectItem>
                        <SelectItem value="1024x1792">Portrait (1024×1792)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="quality" className="text-sm font-medium text-gray-700">Quality</Label>
                    <Select value={form.watch("quality")} onValueChange={(value) => form.setValue("quality", value as any)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="standard">Standard</SelectItem>
                        <SelectItem value="hd">HD (Higher Cost)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex justify-center">
                  <Button
                    type="submit"
                    disabled={generateImageMutation.isPending}
                    className="bg-primary hover:bg-blue-700 text-white font-semibold py-4 px-8 rounded-xl transition-all duration-200 transform hover:scale-105 hover:shadow-lg focus:ring-4 focus:ring-primary/25 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                  >
                    {generateImageMutation.isPending ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Image className="w-5 h-5 mr-2" />
                        Generate Image
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Loading State */}
        {generateImageMutation.isPending && (
          <div className="max-w-4xl mx-auto mt-8">
            <Card className="rounded-2xl shadow-lg border border-gray-200">
              <CardContent className="p-8">
                <div className="text-center space-y-6">
                  <div className="relative mx-auto w-24 h-24">
                    <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    <div className="absolute inset-4 bg-primary/10 rounded-full flex items-center justify-center">
                      <Palette className="text-primary text-xl" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Creating your masterpiece...</h3>
                    <p className="text-gray-600">AI is analyzing your prompt and generating the perfect image</p>
                  </div>
                  <div className="bg-gray-100 rounded-full h-2 overflow-hidden">
                    <div className="bg-primary h-full w-1/3 animate-pulse"></div>
                  </div>
                  <p className="text-sm text-gray-500">This usually takes 10-15 seconds</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Image Results */}
        <div className="max-w-6xl mx-auto mt-8">
          {images.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {images.slice(0, 6).map((image, index) => (
                <Card key={image.id} className="rounded-2xl shadow-lg border border-gray-200 overflow-hidden animate-in fade-in duration-500">
                  <div className="relative group">
                    <img
                      src={image.imageUrl}
                      alt={`Generated: ${image.prompt}`}
                      className="w-full h-80 object-cover"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100">
                      <div className="space-x-3">
                        <Button
                          size="icon"
                          className="bg-white text-gray-900 p-3 rounded-full shadow-lg hover:scale-110 transition-transform"
                          onClick={() => setFullscreenImage(image)}
                        >
                          <Expand className="w-5 h-5" />
                        </Button>
                        <Button
                          size="icon"
                          className="bg-white text-gray-900 p-3 rounded-full shadow-lg hover:scale-110 transition-transform"
                          onClick={() => handleDownload(image.imageUrl, image.prompt)}
                        >
                          <Download className="w-5 h-5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-2">Generated Image #{index + 1}</h3>
                        <p className="text-sm text-gray-600 line-clamp-2">{image.prompt}</p>
                      </div>
                      <div className="ml-4">
                        <span className="bg-accent/10 text-accent px-2 py-1 rounded text-xs font-medium">
                          {image.size}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-xs text-gray-500 flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        {formatTimeAgo(image.createdAt)}
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-primary hover:text-blue-700 text-sm font-medium"
                          onClick={() => form.setValue("prompt", image.prompt)}
                        >
                          <RotateCcw className="w-3 h-3 mr-1" />
                          Regenerate
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-accent hover:text-green-600 text-sm font-medium"
                          onClick={() => handleDownload(image.imageUrl, image.prompt)}
                        >
                          <Download className="w-3 h-3 mr-1" />
                          Download
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : !isLoadingImages && !generateImageMutation.isPending ? (
            <div className="text-center py-16">
              <Card className="rounded-2xl shadow-lg border border-gray-200">
                <CardContent className="p-12">
                  <div className="mx-auto w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-6">
                    <Image className="text-primary text-3xl w-12 h-12" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">No images generated yet</h3>
                  <p className="text-gray-600 mb-6 max-w-md mx-auto">
                    Start by entering a detailed description of the image you'd like to create. The more specific you are, the better the results!
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <Lightbulb className="text-primary mb-2 w-6 h-6 mx-auto" />
                      <h4 className="font-medium text-gray-900 mb-1">Be Descriptive</h4>
                      <p className="text-sm text-gray-600">Include style, colors, mood, and details</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <Palette className="text-primary mb-2 w-6 h-6 mx-auto" />
                      <h4 className="font-medium text-gray-900 mb-1">Specify Style</h4>
                      <p className="text-sm text-gray-600">Mention art styles like "photorealistic" or "watercolor"</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <Eye className="text-primary mb-2 w-6 h-6 mx-auto" />
                      <h4 className="font-medium text-gray-900 mb-1">Set the Scene</h4>
                      <p className="text-sm text-gray-600">Describe lighting, composition, and perspective</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : null}
        </div>

        {/* Recent Generations */}
        {images.length > 0 && (
          <div className="max-w-6xl mx-auto mt-12">
            <Card className="rounded-2xl shadow-lg border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold text-gray-900">Recent Generations</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-primary hover:text-blue-700 text-sm font-medium"
                    onClick={() => clearHistoryMutation.mutate()}
                    disabled={clearHistoryMutation.isPending}
                  >
                    <Trash2 className="w-4 h-4 mr-1" />
                    Clear History
                  </Button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {images.slice(0, 12).map((image) => (
                    <div
                      key={image.id}
                      className="group cursor-pointer"
                      onClick={() => setFullscreenImage(image)}
                    >
                      <img
                        src={image.imageUrl}
                        alt={`Recent: ${image.prompt}`}
                        className="w-full h-24 object-cover rounded-lg group-hover:scale-105 transition-transform duration-200"
                      />
                      <p className="text-xs text-gray-500 mt-2 truncate">
                        {image.prompt.length > 20 ? `${image.prompt.slice(0, 20)}...` : image.prompt}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      {/* Fullscreen Modal */}
      {fullscreenImage && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4">
          <div className="relative max-w-4xl max-h-full">
            <Button
              variant="ghost"
              size="icon"
              className="absolute -top-12 right-0 text-white hover:text-gray-300"
              onClick={() => setFullscreenImage(null)}
            >
              <X className="w-6 h-6" />
            </Button>
            <img
              src={fullscreenImage.imageUrl}
              alt={`Full size: ${fullscreenImage.prompt}`}
              className="max-w-full max-h-full rounded-lg"
            />
            <div className="absolute bottom-4 left-4 right-4 bg-black/70 text-white p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{fullscreenImage.prompt}</p>
                  <p className="text-sm text-gray-300">
                    Generated with DALL-E • {fullscreenImage.size} • {fullscreenImage.quality}
                  </p>
                </div>
                <Button
                  className="bg-accent hover:bg-green-600 text-white"
                  onClick={() => handleDownload(fullscreenImage.imageUrl, fullscreenImage.prompt)}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download HD
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
