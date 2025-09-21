'use client';

import { useState, useRef } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Camera,
  Upload,
  Loader2,
  AlertCircle,
  Sparkles,
  HeartPulse,
  Flame,
  Wheat,
  Beef,
  Droplet,
} from 'lucide-react';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import {
  analyzeFoodPhoto,
  AnalyzeFoodPhotoOutput,
} from '@/ai/flows/nutrition-analyzer';
import { Progress } from '@/components/ui/progress';

export default function NutritionPage() {
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeFoodPhotoOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) {
        toast({
          variant: 'destructive',
          title: 'File too large',
          description: 'Please upload an image smaller than 4MB.',
        });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
        setResult(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!preview) {
      toast({
        variant: 'destructive',
        title: 'No image selected',
        description: 'Please upload an image to analyze.',
      });
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const analysisResult = await analyzeFoodPhoto({ photoDataUri: preview });
      setResult(analysisResult);
    } catch (e) {
      console.error(e);
      setError('Failed to analyze image. The AI may be offline or the image could not be processed. Please try again.');
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description:
          'Could not analyze the food photo. Please try another image.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };
  
  const handleClear = () => {
    setPreview(null);
    setResult(null);
    setError(null);
    if(fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-headline text-3xl font-bold tracking-tight">
          Nutrition Analyzer
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Upload a photo of your meal and let LifeLens&apos;s AI provide a
          nutritional breakdown and wellness insights.
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="flex flex-col items-center justify-center space-y-4 rounded-lg border-2 border-dashed p-8">
              {preview ? (
                <div className="relative h-64 w-full">
                  <Image
                    src={preview}
                    alt="Food preview"
                    fill
                    className="rounded-md object-contain"
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center text-center text-muted-foreground">
                  <Camera className="h-16 w-16" />
                  <p className="mt-2 font-semibold">Upload a food photo</p>
                  <p className="text-sm">Click the button below to select an image</p>
                </div>
              )}
              <Input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept="image/png, image/jpeg"
              />
              <div className="flex w-full gap-2">
                <Button onClick={handleUploadClick} className="w-full">
                  <Upload className="mr-2" /> Upload Image
                </Button>
                {preview && (
                    <Button onClick={handleAnalyze} disabled={isLoading || !preview} className="w-full">
                        {isLoading ? (
                            <Loader2 className="mr-2 animate-spin" />
                        ) : (
                            <Sparkles className="mr-2" />
                        )}
                        Analyze
                    </Button>
                )}
              </div>
               {preview && <Button variant="outline" onClick={handleClear} className="w-full">Clear Image</Button>}
            </div>

            <div className="flex flex-col justify-center">
              {isLoading && (
                <div className="flex flex-col items-center justify-center space-y-4 text-center">
                  <Loader2 className="h-12 w-12 animate-spin text-primary" />
                  <p className="font-semibold">AI is analyzing your meal...</p>
                  <p className="text-sm text-muted-foreground">This may take a moment.</p>
                </div>
              )}
              {error && (
                <div className="flex flex-col items-center justify-center space-y-4 rounded-lg border border-destructive/50 bg-destructive/10 p-6 text-center text-destructive">
                  <AlertCircle className="h-12 w-12" />
                  <h3 className="font-semibold">Analysis Error</h3>
                  <p className="text-sm">{error}</p>
                </div>
              )}
              {result && !isLoading && (
                <Card className="animate-in fade-in-50">
                  <CardHeader>
                    <CardTitle>{result.foodName}</CardTitle>
                    <CardDescription>
                      Here&apos;s the estimated nutritional information for your meal.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                       <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 font-medium">
                          <HeartPulse className="text-red-500" />
                          Health Score
                        </div>
                        <span className="font-bold">{result.healthScore}/10</span>
                      </div>
                      <Progress value={result.healthScore * 10} className="h-2" />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center gap-2"><Flame className="text-orange-500"/> Calories: <span className="font-semibold">{result.calories}</span></div>
                        <div className="flex items-center gap-2"><Beef className="text-red-600"/> Protein: <span className="font-semibold">{result.protein}g</span></div>
                        <div className="flex items-center gap-2"><Wheat className="text-yellow-500"/> Carbs: <span className="font-semibold">{result.carbohydrates}g</span></div>
                        <div className="flex items-center gap-2"><Droplet className="text-yellow-400"/> Fat: <span className="font-semibold">{result.fat}g</span></div>
                    </div>
                    
                    <div>
                        <h4 className="font-semibold">AI Suggestions</h4>
                        <p className="text-sm text-muted-foreground">{result.suggestions}</p>
                    </div>

                  </CardContent>
                </Card>
              )}
               {!isLoading && !error && !result && (
                <div className="flex h-full flex-col items-center justify-center rounded-lg border border-dashed text-center">
                  <Sparkles className="h-12 w-12 text-muted-foreground" />
                  <p className="mt-4 font-semibold text-muted-foreground">
                    Your analysis will appear here.
                  </p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
