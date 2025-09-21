'use client';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Smile, Frown, Meh } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';

const moods = [
  { mood: 'Happy', icon: Smile, color: 'text-green-500' },
  { mood: 'Neutral', icon: Meh, color: 'text-yellow-500' },
  { mood: 'Sad', icon: Frown, color: 'text-blue-500' },
];

export function MoodCheckin() {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const { toast } = useToast();

  const handleLogMood = () => {
    toast({
      title: "Mood Logged",
      description: `You've logged your mood as ${selectedMood}. Keep going!`,
    });
    setSelectedMood(null);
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
          >
            <Icon className={`h-8 w-8 ${color}`} />
          </Button>
        ))}
      </div>
      {selectedMood && (
        <div className="space-y-2 animate-in fade-in-50 duration-500">
          <Textarea placeholder="Want to add more details? (optional)" />
          <Button className="w-full" onClick={handleLogMood}>Log Mood</Button>
        </div>
      )}
    </div>
  );
}
