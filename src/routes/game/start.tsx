import { useState } from 'react';
import { useCognito } from '../../hooks/useCognito';
import { createFileRoute, useNavigate } from '@tanstack/react-router';

export const Route = createFileRoute('/game/start')({
  component: RouteComponent,
})

function RouteComponent() {
    const { user } = useCognito();
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);

    const handleStartGame = async () => {
      if (!user) return;

      const response = await fetch(`${import.meta.env.VITE_API_URL}/game/start`, {
          method: 'POST',
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${localStorage.getItem("idToken")}`
          },
          body: JSON.stringify({ userId: user.username})
      })

      if (!response.ok) {
        console.error("Error starting game", response);
        return;
      }

      const data = await response.json();

      navigate({ to: `/game/${data.gameId}/question` });

      setIsLoading(false);
    }
    
  return <div>Règles :
    <ul>
        <li>Vous devez répondre à la question</li>
        <li>Vous devez répondre à la question</li>
    </ul>
    <button className='bg-blue-500 text-white p-2 rounded-md' onClick={handleStartGame} type="button">{isLoading ? "Creating your game..." : "Start"}</button>
    </div>
}
