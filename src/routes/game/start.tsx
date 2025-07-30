import { useCallback, useEffect, useState } from 'react';
import { useCognito } from '../../hooks/useCognito';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import type { Story } from '@/models/schemas';

export const Route = createFileRoute('/game/start')({
  component: RouteComponent,
})

function RouteComponent() {
    const { user } = useCognito();
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [stories, setStories] = useState<Story[]>([]);
    const [isStoriesLoading, setIsStoriesLoading] = useState(false);
    const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);

    const getStories = useCallback(async () => {
      setIsStoriesLoading(true);
      const response = await fetch(`${import.meta.env.VITE_API_URL}/stories`, {
        headers: {
          "Authorization": `${localStorage.getItem("accessToken")}`
        }
      })
      const data = await response.json();
      setIsStoriesLoading(false);

      return setStories(data);
    }, []);

    useEffect(() => {
      getStories();
    }, [getStories]);

    const handleStartGame = async () => {
      if (!selectedStoryId) return;

      const response = await fetch(`${import.meta.env.VITE_API_URL}/game/start`, {
          method: 'POST',
          headers: {
            "Content-Type": "application/json",
            "Authorization": `${localStorage.getItem("accessToken")}`
          },
          body: JSON.stringify({ storyId: selectedStoryId })
      })

      if (!response.ok) {
        console.error("Error starting game", response);
        return;
      }

      const data = await response.json();

      navigate({ to: `/game/${data.gameId}/question` });

      setIsLoading(false);
    }

    if (isStoriesLoading) return <div>Loading stories...</div>;
    
  return <div>Règles :
    <ul>
        <li>Vous devez répondre à la question</li>
        <li>Selected: {selectedStoryId}</li>
    </ul>
    <div className='grid gap-2'>
      {stories.map((story) => (
        <button key={story.storyId} value={story.storyId} onClick={() => setSelectedStoryId(story.storyId)} type="button" className='bg-white text-black p-2 rounded-md'>{story.excerpt}</button>
      ))}
    </div>
    <button className='bg-blue-500 text-white p-2 rounded-md' onClick={handleStartGame} type="button">{isLoading ? "Creating your game..." : "Start"}</button>
    </div>
}
