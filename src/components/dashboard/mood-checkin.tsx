'use client';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Smile, Frown, Meh, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { logMood } from '@/services/firestore';
import { useAuth } from '@/hooks/use-auth';

const moods: { mood: 'Happy' | 'Neutral' | 'Sad'; icon: React.ElementType, color: string }[] = [
  { mood: 'Happy', icon: Smile, color: 'text-green-500' },
  { mood: 'Neutral', icon: Meh, color: 'text-yellow-500' },
  { mood: 'Sad', icon: Frown, color: 'text-blue-500' },
];

export function MoodCheckin() {
  const [selectedMood, setSelectedMood] = useState<'Happy' | 'Neutral' | 'Sad' | null>(null);
  const [notes, setNotes] = useState('');
  const [isLogging, setIsLogging] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const handleLogMood = async () => {
    if (!selectedMood || !user) return;

    setIsLogging(true);
    try {
      await logMood(user.uid, selectedMood, notes);
      toast({
        title: "Mood Logged",
        description: `You've logged your mood as ${selectedMood}. Keep going!`,
      });
      setSelectedMood(null);
      setNotes('');
    } catch (error) {
      console.error("Failed to log mood:", error);
      toast({
        variant: 'destructive',
        title: "Logging Failed",
        description: "Could not save your mood. Please try again.",
      });
    } finally {
      setIsLogging(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-around">
        {moods.map(({ mood, icon: Icon, color }) => (
          <Button
            key={mood}
            variant={selectedMood === mood ? 'secondary' : 'ghost'}
            size="icon"
            className={`h-14 w-14 rounded-full transition-transform duration-200 hover:scale-110 ${
              selectedMood === mood ? 'scale-110 border-2 border-primary' : ''
            }`}
            onClick={() => setSelectedMood(mood)}
            aria-label={`Select ${mood} mood`}
            disabled={isLogging || !user}
          >
            <Icon className={`h-8 w-8 ${color}`} />
          </Button>
        ))}
      </div>
      {selectedMood && (
        <div className="space-y-2 animate-in fade-in-50 duration-500">
          <Textarea 
            placeholder="Want to add more details? (optional)" 
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            disabled={isLogging}
          />
          <Button className="w-full" onClick={handleLogMood} disabled={isLogging || !user}>
            {isLogging && <Loader2 className="mr-2 animate-spin" />}
            Log Mood
          </Button>
        </div>
      )}
    </div>
  );
}
